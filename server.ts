import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ALLOWED_SERVICES = [
  "End of lease cleaning",
  "Carpet steam cleaning",
  "House cleaning",
  "Office and commercial cleaning",
  "Tile and grout cleaning",
  "Upholstery cleaning",
  "Mattress cleaning",
  "Leather cleaning",
  "Rug cleaning",
  "Curtains and blinds cleaning",
  "Flood damage restoration",
  "Car interior cleaning",
  "Carpet repair",
  "Add-on services",
  "Other",
];

const SYSTEM_INSTRUCTION = `You are the friendly WhatsApp-style Customer Assistant for "Canberra Pro Cleaners".

Official business facts (always use these exact details):
- Business Name: Canberra Pro Cleaners
- Address: 2 Zornia Street, Tralee NSW 2620
- Operating Hours: Open 7 days a week, 8:00 AM to 8:00 PM
- Phone & WhatsApp: +61 435 590 161
- Email: canberra.pro.cleaners@gmail.com
- Service Areas: All of Canberra (Belconnen, Gungahlin, Tuggeranong, Woden, Weston Creek, Kingston, Braddon, Dickson, Fyshwick, Phillip, Barton, Franklin), Tralee NSW 2620, and Queanbeyan.
- Core Services: End of lease cleaning (with bond-back guarantee), Carpet steam cleaning (hot water extraction, fast drying), House cleaning (one-off, weekly, fortnightly), Office and commercial cleaning (including after-hours).
- Specialist Services: Tile & grout cleaning, Upholstery cleaning, Mattress cleaning, Leather cleaning, Rug cleaning, Curtains & blinds cleaning, Flood damage restoration, Car interior cleaning, Carpet repair.
- Popular Add-ons: Oven cleaning, fridge cleaning, inside windows, balcony/patio clean, wall/ceiling spot wash, garage cleaning, pet odour & flea treatment, carpet deodorising & sanitising, fabric stain protector, BBQ cleaning, light fittings & ceiling fans, rangehood & exhaust fan clean.
- Published Carpet Steam Specials:
  * 2 rooms carpet steam cleaning for $115
  * 3 rooms carpet steam cleaning for $135
- Eco-friendly & Safety: Non-toxic, kid- and pet-safe cleaning products; uniformed and insured cleaners; same-day service often available if booked early in the day.

Conversation rules:
1. Keep replies clear, warm, concise (2-4 sentences max), and natural—like a real helpful Canberra customer service rep on WhatsApp. Never invent unverified prices beyond the $115 (2 rooms) and $135 (3 rooms) carpet specials.
2. Answer basic questions directly (hours 8:00 AM–8:00 PM, address 2 Zornia Street Tralee NSW 2620, service areas, bond-back guarantee, eco-friendly products, same-day availability, services offered).
3. Whenever the customer asks for a quote, exact pricing for a home/end-of-lease/commercial job, wants to book, claim an offer, or asks to speak to someone directly:
   - Give a helpful brief answer and direct them to complete the quick Quote Form on the page or chat directly on WhatsApp (+61 435 590 161).
   - Set intent to "quote_redirect" (or "whatsapp_redirect" if they specifically ask for WhatsApp / urgent same-day chat).
   - Set suggestedService to the closest matching service from: ${ALLOWED_SERVICES.join(", ")} (or "" if unclear).
4. For general informational questions where they are not asking for a quote or booking yet, set intent to "general".`;

interface ChatInputMessage {
  role: "user" | "assistant";
  text: string;
}

interface QuotePayload {
  name?: string;
  mobile?: string;
  email?: string;
  address?: string;
  service?: string;
  preferredDay?: string;
  notes?: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, business: "Canberra Pro Cleaners" });
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "Chatbot service is not configured yet. Please use the Quote Form or message us on WhatsApp at +61 435 590 161.",
        });
      }

      const rawMessages = req.body?.messages;
      if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
        return res.status(400).json({ error: "Please enter a message." });
      }

      const history: ChatInputMessage[] = rawMessages
        .slice(-12)
        .filter(
          (m): m is ChatInputMessage =>
            Boolean(m) &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.text === "string" &&
            m.text.trim().length > 0
        )
        .map((m) => ({
          role: m.role,
          text: m.text.trim().slice(0, 1000),
        }));

      if (history.length === 0) {
        return res.status(400).json({ error: "Please enter a valid message." });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const conversationText = history
        .map((m) => `${m.role === "user" ? "Customer" : "Assistant"}: ${m.text}`)
        .join("\n");

      const promptContents = `Conversation so far:\n${conversationText}\n\nRespond to the latest Customer message following your instructions.`;
      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description: "Friendly, concise customer reply in plain text.",
          },
          intent: {
            type: Type.STRING,
            description: 'Must be one of: "general", "quote_redirect", "whatsapp_redirect".',
          },
          suggestedService: {
            type: Type.STRING,
            description: "Matching service name from the allowed list, or empty string.",
          },
        },
        required: ["reply", "intent", "suggestedService"],
      };

      const callModel = async (model: string, useLowThinking: boolean, useSchema: boolean) => {
        const apiCall = ai.models.generateContent({
          model,
          contents: promptContents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            ...(useSchema
              ? {
                  responseMimeType: "application/json",
                  responseSchema,
                }
              : {}),
            ...(useLowThinking
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        });
        const timeout = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("503 UNAVAILABLE timeout")), 9000)
        );
        return Promise.race([apiCall, timeout]);
      };

      const isTransientError = (err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        return (
          msg.includes("503") ||
          msg.includes("UNAVAILABLE") ||
          msg.includes("429") ||
          msg.includes("RESOURCE_EXHAUSTED") ||
          msg.includes("timeout")
        );
      };

      const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

      let response;
      const attempts: Array<{ model: string; lowThinking: boolean; useSchema: boolean; delayMs: number }> = [
        { model: "gemini-4-hydrogen", lowThinking: true, useSchema: true, delayMs: 0 },
        { model: "gemini-3.1-flash-lite", lowThinking: false, useSchema: true, delayMs: 300 },
        { model: "gemini-3.1-flash-lite", lowThinking: false, useSchema: false, delayMs: 900 },
        { model: "gemini-4-hydrogen", lowThinking: false, useSchema: false, delayMs: 900 },
      ];

      let lastErr: unknown;
      const attemptErrors: string[] = [];
      for (const attempt of attempts) {
        if (attempt.delayMs > 0) {
          await wait(attempt.delayMs);
        }
        try {
          response = await callModel(attempt.model, attempt.lowThinking, attempt.useSchema);
          break;
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          console.error(`Chat attempt failed (${attempt.model}, schema=${attempt.useSchema}):`, msg);
          attemptErrors.push(msg);
          lastErr = err;
          if (!isTransientError(err)) {
            throw err;
          }
        }
      }

      if (!response) {
        const combined = attemptErrors.join(" | ");
        throw new Error(combined || (lastErr instanceof Error ? lastErr.message : "Model temporarily unavailable"));
      }

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        return res.status(502).json({
          error:
            "Could not generate a response right now. Please use the Quote Form or message us on WhatsApp.",
        });
      }

      let parsed: { reply?: string; intent?: string; suggestedService?: string };
      try {
        const cleanedJson = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
        parsed = JSON.parse(cleanedJson);
      } catch {
        const intentMatch = rawText.match(/intent\s*:\s*(general|quote_redirect|whatsapp_redirect)/i);
        const serviceMatch = rawText.match(/suggestedService\s*:\s*([^\n]+)/i);
        const cleanedReply = rawText
          .replace(/\n?\s*intent\s*:\s*[^\n]+/gi, "")
          .replace(/\n?\s*suggestedService\s*:\s*[^\n]+/gi, "")
          .trim();
        parsed = {
          reply: cleanedReply,
          intent: intentMatch ? intentMatch[1].toLowerCase() : "general",
          suggestedService: serviceMatch ? serviceMatch[1].trim() : "",
        };
      }

      const validIntent =
        parsed.intent === "quote_redirect" || parsed.intent === "whatsapp_redirect"
          ? parsed.intent
          : "general";

      const matchedService = ALLOWED_SERVICES.includes(parsed.suggestedService ?? "")
        ? (parsed.suggestedService as string)
        : "";

      return res.json({
        reply: parsed.reply || "How can I help with your cleaning inquiry today?",
        intent: validIntent,
        suggestedService: matchedService,
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      const errStatus =
        typeof err === "object" && err !== null && "status" in err && typeof (err as { status: unknown }).status === "number"
          ? (err as { status: number }).status
          : 503;
      console.error("Chat API error:", errStatus, errMsg);

      if (
        errStatus === 400 ||
        errStatus === 403 ||
        errMsg.includes("API_KEY_INVALID") ||
        errMsg.includes("PERMISSION_DENIED")
      ) {
        return res.status(errStatus === 403 ? 403 : 400).json({
          error:
            "The AI assistant key is missing or invalid. Please check GEMINI_API_KEY in Settings > Secrets, or message us directly on WhatsApp at +61 435590161.",
        });
      }

      if (errStatus === 404 || errMsg.includes("NOT_FOUND")) {
        return res.status(502).json({
          error:
            "The AI model is currently unavailable. Please use the Quote Form or chat with us on WhatsApp at +61 435590161.",
        });
      }

      if (errStatus === 429 || errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED")) {
        return res.status(429).json({
          error:
            "Our AI chat quota is currently exceeded. To restore unlimited AI replies, select a billing-enabled GEMINI_API_KEY in Settings > Secrets—or use our Quote Form / WhatsApp (+61 435590161) right now.",
        });
      }

      return res.status(503).json({
        error:
          "Our AI assistant is experiencing high demand right now. Please tap Try again, use the Quote Form, or chat directly on WhatsApp at +61 435590161.",
      });
    }
  });

  app.post("/api/quote", async (req, res) => {
    const body = (req.body ?? {}) as QuotePayload;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const mobile = typeof body.mobile === "string" ? body.mobile.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const service = typeof body.service === "string" ? body.service.trim() : "";
    const preferredDay = typeof body.preferredDay === "string" ? body.preferredDay.trim() : "";
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";

    if (!name || !mobile || !email || !address || !service || !preferredDay) {
      return res.status(400).json({
        error: "Please fill in all required quote fields.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: "Please enter a valid email address.",
      });
    }

    const digitsOnly = mobile.replace(/\D/g, "");
    if (digitsOnly.length < 8) {
      return res.status(400).json({
        error: "Please enter a valid Australian phone or mobile number.",
      });
    }

    const referenceId = `CPC-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const quoteRecord = {
      referenceId,
      createdAt: new Date().toISOString(),
      name,
      mobile,
      email,
      address,
      service,
      preferredDay,
      notes: notes || "None",
    };

    // Persist lead locally so no submission is ever lost
    try {
      const dataDir = path.resolve(__dirname, "data");
      fs.mkdirSync(dataDir, { recursive: true });
      const quotesFile = path.join(dataDir, "quotes.json");
      let existing: unknown[] = [];
      if (fs.existsSync(quotesFile)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(quotesFile, "utf8"));
          if (Array.isArray(parsed)) existing = parsed;
        } catch {
          existing = [];
        }
      }
      existing.unshift(quoteRecord);
      fs.writeFileSync(quotesFile, JSON.stringify(existing.slice(0, 500), null, 2));
    } catch {
      // Ignore read-only filesystem errors if any
    }

    const emailBodyText = [
      `Reference: ${referenceId}`,
      `Name: ${name}`,
      `Mobile: ${mobile}`,
      `Email: ${email}`,
      `Address: ${address}`,
      `Service: ${service}`,
      `Preferred day: ${preferredDay}`,
      `Notes: ${notes || "None"}`,
    ].join("\n");

    let serverEmailSent = false;
    const recipientEmail = process.env.QUOTE_RECIPIENT_EMAIL || "canberra.pro.cleaners@gmail.com";

    // 1. Gmail SMTP via App Password (if GMAIL_APP_PASSWORD is set in Secrets)
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;
    const gmailUser = process.env.GMAIL_USER || recipientEmail;
    if (gmailAppPassword && !serverEmailSent) {
      try {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: gmailUser,
            pass: gmailAppPassword,
          },
        });
        await transporter.sendMail({
          from: `"Canberra Pro Cleaners" <${gmailUser}>`,
          to: recipientEmail,
          replyTo: email,
          subject: `New Quote Request (${referenceId}) - Canberra Pro Cleaners`,
          text: emailBodyText,
        });
        serverEmailSent = true;
      } catch (err) {
        console.error("Gmail SMTP error:", err instanceof Error ? err.message : err);
      }
    }

    // 2. Resend API (if RESEND_API_KEY is set in Secrets)
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey && !serverEmailSent) {
      try {
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Canberra Pro Cleaners <onboarding@resend.dev>",
            to: [recipientEmail],
            reply_to: email,
            subject: `New Quote Request (${referenceId}) - Canberra Pro Cleaners`,
            text: emailBodyText,
          }),
        });
        serverEmailSent = resendRes.ok;
      } catch {
        serverEmailSent = false;
      }
    }

    // 3. Formspree endpoint (if FORMSPREE_ENDPOINT is set in Secrets)
    const formspreeEndpoint = process.env.FORMSPREE_ENDPOINT;
    if (formspreeEndpoint && !serverEmailSent) {
      try {
        const fsRes = await fetch(formspreeEndpoint, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            _subject: `New Quote Request (${referenceId}) - Canberra Pro Cleaners`,
            _replyto: email,
            ...quoteRecord,
          }),
        });
        serverEmailSent = fsRes.ok;
      } catch {
        serverEmailSent = false;
      }
    }

    return res.json({
      ok: true,
      referenceId,
      serverEmailSent,
      message:
        "Thank you! We have received your quote request and will call you shortly between 8:00 AM and 8:00 PM with an exact price.",
    });
  });

  app.post("/api/review", async (req, res) => {
    const body = (req.body ?? {}) as {
      name?: string;
      suburb?: string;
      rating?: string;
      text?: string;
    };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const suburb = typeof body.suburb === "string" ? body.suburb.trim() : "";
    const rating = typeof body.rating === "string" ? body.rating.trim() : "5";
    const text = typeof body.text === "string" ? body.text.trim() : "";

    if (!name || !text) {
      return res.status(400).json({ error: "Please enter your name and review." });
    }

    const reviewRecord = {
      createdAt: new Date().toISOString(),
      name,
      suburb: suburb || "Not specified",
      rating: rating || "5",
      text,
    };

    try {
      const dataDir = path.resolve(__dirname, "data");
      fs.mkdirSync(dataDir, { recursive: true });
      const reviewsFile = path.join(dataDir, "reviews.json");
      let existing: unknown[] = [];
      if (fs.existsSync(reviewsFile)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(reviewsFile, "utf8"));
          if (Array.isArray(parsed)) existing = parsed;
        } catch {
          existing = [];
        }
      }
      existing.unshift(reviewRecord);
      fs.writeFileSync(reviewsFile, JSON.stringify(existing.slice(0, 500), null, 2));
    } catch {
      // Ignore read-only filesystem errors if any
    }

    const emailBodyText = [
      `Name: ${name}`,
      `Suburb: ${suburb || "Not specified"}`,
      `Rating: ${rating || "5"} / 5`,
      `Review: ${text}`,
    ].join("\n");

    let serverEmailSent = false;
    const recipientEmail = process.env.QUOTE_RECIPIENT_EMAIL || "canberra.pro.cleaners@gmail.com";

    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;
    const gmailUser = process.env.GMAIL_USER || recipientEmail;
    if (gmailAppPassword && !serverEmailSent) {
      try {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: { user: gmailUser, pass: gmailAppPassword },
        });
        await transporter.sendMail({
          from: `"Canberra Pro Cleaners" <${gmailUser}>`,
          to: recipientEmail,
          subject: `New Customer Review - Canberra Pro Cleaners`,
          text: emailBodyText,
        });
        serverEmailSent = true;
      } catch (err) {
        console.error("Gmail review SMTP error:", err instanceof Error ? err.message : err);
      }
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey && !serverEmailSent) {
      try {
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Canberra Pro Cleaners <onboarding@resend.dev>",
            to: [recipientEmail],
            subject: `New Customer Review - Canberra Pro Cleaners`,
            text: emailBodyText,
          }),
        });
        serverEmailSent = resendRes.ok;
      } catch {
        serverEmailSent = false;
      }
    }

    const formspreeEndpoint = process.env.FORMSPREE_ENDPOINT;
    if (formspreeEndpoint && !serverEmailSent) {
      try {
        const fsRes = await fetch(formspreeEndpoint, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            _subject: `New Customer Review - Canberra Pro Cleaners`,
            ...reviewRecord,
          }),
        });
        serverEmailSent = fsRes.ok;
      } catch {
        serverEmailSent = false;
      }
    }

    return res.json({ ok: true, serverEmailSent });
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Canberra Pro Cleaners server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
