export interface GoogleFormQuotePayload {
  referenceId: string;
  name: string;
  mobile: string;
  email: string;
  address: string;
  service: string;
  preferredDay: string;
  notes?: string;
}

/**
 * Paste your Google Form "Get pre-filled link" URL here (or set VITE_GOOGLE_FORM_PREFILL_URL).
 * Use placeholder values NAME, MOBILE, EMAIL, ADDRESS, SERVICE, DAY, REF when generating the pre-filled link.
 */
export const GOOGLE_FORM_PREFILL_URL =
  (import.meta.env.VITE_GOOGLE_FORM_PREFILL_URL as string | undefined)?.trim() || "";

interface ParsedGoogleFormConfig {
  actionUrl: string;
  entryMap: Partial<Record<keyof GoogleFormQuotePayload, string>>;
}

function matchFieldKey(placeholder: string): keyof GoogleFormQuotePayload | null {
  const token = placeholder.trim().toLowerCase();
  if (!token) return null;
  if (token === "name" || token.includes("full name") || token.includes("customer")) return "name";
  if (token === "mobile" || token.includes("phone") || token.includes("tel")) return "mobile";
  if (token === "email" || token.includes("mail")) return "email";
  if (token === "address" || token.includes("suburb") || token.includes("street")) return "address";
  if (token === "service" || token.includes("clean")) return "service";
  if (token === "day" || token.includes("preferred") || token.includes("date")) return "preferredDay";
  if (token === "ref" || token.includes("reference") || token.includes("id")) return "referenceId";
  if (token === "notes" || token.includes("note") || token.includes("message")) return "notes";
  return null;
}

export function parseGoogleFormPrefillUrl(prefillUrl: string): ParsedGoogleFormConfig | null {
  if (!prefillUrl) return null;
  try {
    const parsed = new URL(prefillUrl.trim());
    if (!parsed.hostname.endsWith("docs.google.com") || !parsed.pathname.includes("/forms/")) {
      return null;
    }

    const actionPath = parsed.pathname
      .replace(/\/viewform\/?$/, "/formResponse")
      .replace(/\/prefill\/?$/, "/formResponse");
    const finalPath = actionPath.endsWith("/formResponse")
      ? actionPath
      : `${actionPath.replace(/\/+$/, "")}/formResponse`;

    const actionUrl = `${parsed.origin}${finalPath}`;
    const entryMap: Partial<Record<keyof GoogleFormQuotePayload, string>> = {};
    const orderedEntries: string[] = [];

    for (const [key, value] of parsed.searchParams.entries()) {
      if (!key.startsWith("entry.")) continue;
      orderedEntries.push(key);
      const matched = matchFieldKey(value);
      if (matched && !entryMap[matched]) {
        entryMap[matched] = key;
      }
    }

    // Fallback positional mapping if user entered arbitrary values in order
    if (Object.keys(entryMap).length === 0 && orderedEntries.length >= 6) {
      const defaultOrder: (keyof GoogleFormQuotePayload)[] = [
        "name",
        "mobile",
        "email",
        "address",
        "service",
        "preferredDay",
        "referenceId",
      ];
      defaultOrder.forEach((field, idx) => {
        if (orderedEntries[idx]) {
          entryMap[field] = orderedEntries[idx];
        }
      });
    }

    if (Object.keys(entryMap).length === 0) {
      return null;
    }

    return { actionUrl, entryMap };
  } catch {
    return null;
  }
}

export async function submitQuoteToGoogleForm(payload: GoogleFormQuotePayload): Promise<boolean> {
  const config = parseGoogleFormPrefillUrl(GOOGLE_FORM_PREFILL_URL);
  if (!config) {
    return false;
  }

  const body = new URLSearchParams();
  for (const [field, entryKey] of Object.entries(config.entryMap)) {
    if (!entryKey) continue;
    const rawValue = payload[field as keyof GoogleFormQuotePayload];
    if (rawValue !== undefined && rawValue !== null) {
      body.append(entryKey, String(rawValue));
    }
  }

  try {
    await fetch(config.actionUrl, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: body.toString(),
      keepalive: true,
    });
    return true;
  } catch {
    return false;
  }
}
