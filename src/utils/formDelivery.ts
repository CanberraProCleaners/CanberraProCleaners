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
  deliveredVia: "server" | "formsubmit-ajax" | "formsubmit-post";
}

function generateReferenceId(): string {
  return `CPC-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

async function fetchJsonSafe(
  url: string,
  options: RequestInit,
  timeoutMs = 8000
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

async function sendFormSubmitAjax(
  recipientEmail: string,
  fields: Record<string, string>
): Promise<{ success: boolean; needsActivation: boolean; message: string }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(
      `https://formsubmit.co/ajax/${recipientEmail.trim()}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(fields),
        signal: controller.signal,
      }
    );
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

/**
 * Submits a standard FormSubmit POST inside an invisible iframe so browser CORS/origin
 * blocks never cause a false failure and first-time FormSubmit activation works automatically.
 */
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
        }, 600);
        resolve(ok);
      };

      const timeoutId = window.setTimeout(() => cleanup(true), 6000);
      iframe.addEventListener("load", () => cleanup(true));

      document.body.appendChild(iframe);
      document.body.appendChild(form);
      form.submit();
    } catch {
      resolve(false);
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

  // 1. Try Express backend first (when running full-stack)
  const serverRes = await fetchJsonSafe("/api/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (serverRes.status === 400 && serverRes.data?.error) {
    throw new Error(String(serverRes.data.error));
  }

  const referenceId =
    (typeof serverRes.data?.referenceId === "string" && serverRes.data.referenceId) ||
    generateReferenceId();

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

  if (serverRes.ok && serverRes.data?.serverEmailSent === true) {
    return { referenceId, deliveredVia: "server" };
  }

  // 2. Browser-side FormSubmit delivery (runs when server has no SMTP key OR on static GitHub Pages)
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

  const ajaxResult = await sendFormSubmitAjax(BUSINESS.email, formFields);
  if (ajaxResult.success || ajaxResult.needsActivation) {
    return { referenceId, deliveredVia: "formsubmit-ajax" };
  }

  // 3. Fallback to hidden-iframe standard FormSubmit POST
  const iframeSent = await submitHiddenFormPost(BUSINESS.email, formFields);
  if (iframeSent || serverRes.ok) {
    return { referenceId, deliveredVia: "formsubmit-post" };
  }

  throw new Error(
    `Sorry, we could not send that. Please call ${BUSINESS.phoneDisplay} or message us on WhatsApp.`
  );
}

export async function deliverReviewSubmission(payload: ReviewFormData): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return false;
  }

  const serverRes = await fetchJsonSafe("/api/review", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (serverRes.ok && serverRes.data?.serverEmailSent === true) {
    return true;
  }

  const formFields: Record<string, string> = {
    _subject: `New Customer Review - ${BUSINESS.name}`,
    _template: "table",
    _captcha: "false",
    Name: payload.name,
    Suburb: payload.suburb || "Not specified",
    Rating: payload.rating || "5",
    Review: payload.text,
  };

  const ajaxResult = await sendFormSubmitAjax(BUSINESS.email, formFields);
  if (ajaxResult.success || ajaxResult.needsActivation) {
    return true;
  }

  const iframeSent = await submitHiddenFormPost(BUSINESS.email, formFields);
  return iframeSent || serverRes.ok;
}
