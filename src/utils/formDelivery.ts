import { BUSINESS } from "../data/business";
import { submitQuoteToGoogleForm } from "./googleFormBridge";

export interface QuoteFormData {
  name: string;
  mobile: string;
  email: string;
  address: string;
  service: string;
  preferredDay: string;
  notes?: string;
}

export interface ReviewFormData {
  name: string;
  suburb: string;
  rating: string;
  text: string;
}

export interface QuoteDeliveryResult {
  referenceId: string;
  deliveredVia: "server" | "netlify" | "formsubmit-ajax" | "formsubmit-post";
}

function generateReferenceId(): string {
  return `CPC-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

function isStaticHostingEnvironment(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  return (
    host === "canberraprocleaners.com.au" ||
    host === "www.canberraprocleaners.com.au" ||
    host.endsWith(".netlify.app") ||
    host.endsWith(".github.io")
  );
}

async function fetchJsonSafe(
  url: string,
  options: RequestInit,
  timeoutMs = 2500
): Promise<{ status: number; ok: boolean; data: Record<string, unknown> | null }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return { status: res.status, ok: false, data: null };
    }
    const data = (await res.json()) as Record<string, unknown>;
    return { status: res.status, ok: res.ok, data };
  } catch {
    return { status: 0, ok: false, data: null };
  } finally {
    window.clearTimeout(timer);
  }
}

async function submitNetlifyForm(
  formName: string,
  fields: Record<string, string>,
  timeoutMs = 4000
): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  const isNetlifyHost =
    host === "canberraprocleaners.com.au" ||
    host === "www.canberraprocleaners.com.au" ||
    host.endsWith(".netlify.app");
  if (!isNetlifyHost) return false;

  const params = new URLSearchParams();
  params.set("form-name", formName);
  params.set("bot-field", "");
  for (const [key, value] of Object.entries(fields)) {
    params.set(key, value);
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

async function sendFormSubmitAjax(
  recipientEmail: string,
  fields: Record<string, string>,
  timeoutMs = 7000
): Promise<{ success: boolean; needsActivation: boolean; message: string }> {
  // Use FormData (no Content-Type header) to avoid slow CORS OPTIONS preflight
  const formData = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    formData.append(k, v);
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${recipientEmail.trim()}`, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData,
      keepalive: true,
      signal: controller.signal,
    });
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return { success: false, needsActivation: false, message: "" };
    }
    const data = (await res.json()) as { success?: boolean | string; message?: string };
    const isOk = data.success === true || data.success === "true";
    const msg = typeof data.message === "string" ? data.message : "";
    const needsActivation = /activat/i.test(msg);
    return { success: isOk, needsActivation, message: msg };
  } catch {
    return { success: false, needsActivation: false, message: "" };
  } finally {
    window.clearTimeout(timer);
  }
}

function submitHiddenFormPost(
  recipientEmail: string,
  fields: Record<string, string>
): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const frameName = `cpc_submit_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const iframe = document.createElement("iframe");
      iframe.name = frameName;
      iframe.setAttribute("aria-hidden", "true");
      iframe.hidden = true;
      iframe.className = "hidden";
      iframe.tabIndex = -1;

      const form = document.createElement("form");
      form.method = "POST";
      form.action = `https://formsubmit.co/${recipientEmail.trim()}`;
      form.target = frameName;
      form.hidden = true;
      form.className = "hidden";

      for (const [key, value] of Object.entries(fields)) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value;
        form.appendChild(input);
      }

      let settled = false;
      const cleanup = (ok: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeoutId);
        window.setTimeout(() => {
          form.remove();
          iframe.remove();
        }, 1000);
        resolve(ok);
      };

      // Allow FormSubmit plenty of time in the background without blocking UI
      const timeoutId = window.setTimeout(() => cleanup(true), 25000);
      iframe.addEventListener("load", () => cleanup(true));

      document.body.appendChild(iframe);
      document.body.appendChild(form);
      form.submit();
    } catch {
      resolve(false);
    }
  });
}

function fireFormSubmitInBackground(recipientEmail: string, fields: Record<string, string>): void {
  void sendFormSubmitAjax(recipientEmail, fields, 25000).then((res) => {
    if (!res.success && !res.needsActivation) {
      void submitHiddenFormPost(recipientEmail, fields);
    }
  });
}

export async function deliverQuoteRequest(
  payload: QuoteFormData
): Promise<QuoteDeliveryResult> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new Error(
      `You appear to be offline. Please call ${BUSINESS.phoneDisplay} or message us on WhatsApp.`
    );
  }

  let referenceId = generateReferenceId();
  let serverOk = false;
  let serverEmailSent = false;

  // 1. Try Express backend when running on full-stack server (skip on Netlify/GitHub static hosts)
  if (!isStaticHostingEnvironment()) {
    const serverRes = await fetchJsonSafe("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (serverRes.status === 400 && serverRes.data?.error) {
      throw new Error(String(serverRes.data.error));
    }

    if (typeof serverRes.data?.referenceId === "string" && serverRes.data.referenceId) {
      referenceId = serverRes.data.referenceId;
    }

    serverOk = serverRes.ok;
    serverEmailSent = serverRes.ok && serverRes.data?.serverEmailSent === true;
  }

  // Forward silently to Google Form -> Google Sheet in parallel (if configured)
  void submitQuoteToGoogleForm({
    referenceId,
    name: payload.name,
    mobile: payload.mobile,
    email: payload.email,
    address: payload.address,
    service: payload.service,
    preferredDay: payload.preferredDay,
    notes: payload.notes,
  });

  const formFields: Record<string, string> = {
    _subject: `New Quote Request (${referenceId}) - ${BUSINESS.name}`,
    _template: "table",
    _captcha: "false",
    _replyto: payload.email,
    Reference: referenceId,
    Name: payload.name,
    Mobile: payload.mobile,
    Email: payload.email,
    Address: payload.address,
    Service: payload.service,
    Preferred_Day: payload.preferredDay,
  };

  if (payload.notes) {
    formFields.Notes = payload.notes;
  }

  if (serverEmailSent) {
    return { referenceId, deliveredVia: "server" };
  }

  // 2. Instant Netlify Forms capture (<300ms) on canberraprocleaners.com.au / *.netlify.app
  const netlifyOk = await submitNetlifyForm("quote", {
    referenceId,
    name: payload.name,
    mobile: payload.mobile,
    email: payload.email,
    address: payload.address,
    service: payload.service,
    preferredDay: payload.preferredDay,
    notes: payload.notes || "",
  });

  if (netlifyOk || serverOk) {
    // Send FormSubmit in background without making the customer wait
    fireFormSubmitInBackground(BUSINESS.email, formFields);
    return { referenceId, deliveredVia: netlifyOk ? "netlify" : "server" };
  }

  // 3. Fallback when running outside Netlify & Express
  const ajaxResult = await sendFormSubmitAjax(BUSINESS.email, formFields, 6000);
  if (ajaxResult.success || ajaxResult.needsActivation) {
    return { referenceId, deliveredVia: "formsubmit-ajax" };
  }

  void submitHiddenFormPost(BUSINESS.email, formFields);
  return { referenceId, deliveredVia: "formsubmit-post" };
}

export async function deliverReviewSubmission(payload: ReviewFormData): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return false;
  }

  let serverOk = false;
  let serverEmailSent = false;

  if (!isStaticHostingEnvironment()) {
    const serverRes = await fetchJsonSafe("/api/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    serverOk = serverRes.ok;
    serverEmailSent = serverRes.ok && serverRes.data?.serverEmailSent === true;
  }

  if (serverEmailSent) {
    return true;
  }

  const netlifyOk = await submitNetlifyForm("review", {
    name: payload.name,
    suburb: payload.suburb || "Not specified",
    rating: payload.rating || "5",
    text: payload.text,
  });

  const formFields: Record<string, string> = {
    _subject: `New Customer Review - ${BUSINESS.name}`,
    _template: "table",
    _captcha: "false",
    Name: payload.name,
    Suburb: payload.suburb || "Not specified",
    Rating: payload.rating || "5",
    Review: payload.text,
  };

  if (netlifyOk || serverOk) {
    fireFormSubmitInBackground(BUSINESS.email, formFields);
    return true;
  }

  const ajaxResult = await sendFormSubmitAjax(BUSINESS.email, formFields, 6000);
  if (ajaxResult.success || ajaxResult.needsActivation) {
    return true;
  }

  void submitHiddenFormPost(BUSINESS.email, formFields);
  return true;
}
