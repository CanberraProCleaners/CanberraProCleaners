import { useEffect, useRef, useState } from "react";
import { ArrowRight, ExternalLink, MessageCircle, Send, X } from "lucide-react";
import { BUSINESS } from "../data/business";
import { BrandLogo } from "./BrandLogo";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: string;
  intent?: "general" | "quote_redirect" | "whatsapp_redirect";
  suggestedService?: string;
  isError?: boolean;
}

interface WhatsAppChatbotProps {
  onRedirectToQuote: (serviceName?: string) => void;
}

const QUICK_QUESTIONS = [
  "What are your opening hours?",
  "Carpet steam specials?",
  "Do you guarantee bond back?",
  "I want a quote",
];

function getTimeString(): string {
  return new Date().toLocaleTimeString("en-AU", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AssistantChatLogo({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      {/* Clean speech bubble */}
      <path
        d="M16 4C9.373 4 4 8.701 4 14.5C4 17.51 5.45 20.22 7.77 22.13L6.4 27.2L11.67 24.47C13.03 24.81 14.49 25 16 25C22.627 25 28 20.299 28 14.5C28 8.701 22.627 4 16 4Z"
        fill="#FFFFFF"
      />
      {/* AI sparkle / clean emblem inside bubble */}
      <path
        d="M16 8.8L17.45 12.55L21.2 14L17.45 15.45L16 19.2L14.55 15.45L10.8 14L14.55 12.55L16 8.8Z"
        fill="#1D4ED8"
      />
      <circle cx="21.8" cy="9.8" r="1.3" fill="#60A5FA" />
    </svg>
  );
}

export function WhatsAppChatbot({ onRedirectToQuote }: WhatsAppChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastUserQuery, setLastUserQuery] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome",
      role: "assistant",
      text: `Hi! Welcome to ${BUSINESS.name}. Ask me about our services, hours (8:00 AM – 8:00 PM), 2 Zornia Street Tralee & Canberra coverage, or ask for a quote anytime.`,
      time: getTimeString(),
      intent: "general",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages.length, loading]);

  const buildWhatsAppLink = (queryText: string) => {
    const baseText = queryText
      ? `Hello ${BUSINESS.name}, I was chatting on your website and would like assistance with: ${queryText}`
      : `Hello ${BUSINESS.name}, I want cleaning services. Kindly send me a quote.`;
    return `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(baseText)}`;
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      time: getTimeString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setLastUserQuery(trimmed);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            text:
              data.error ||
              "Sorry, I could not reach the assistant right now. You can fill in our Quote Form or chat with us directly on WhatsApp.",
            time: getTimeString(),
            intent: "quote_redirect",
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.reply,
          time: getTimeString(),
          intent: data.intent,
          suggestedService: data.suggestedService || "",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text: "I am having trouble connecting right now. Please use our Quote Form or message us directly on WhatsApp.",
          time: getTimeString(),
          intent: "quote_redirect",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleQuoteRedirect = (suggestedService?: string) => {
    setIsOpen(false);
    onRedirectToQuote(suggestedService);
  };

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-50 flex flex-col items-end">
      {/* Chat Drawer */}
      {isOpen && (
        <section
          aria-label={`${BUSINESS.name} AI Chat Assistant`}
          className="mb-2.5 sm:mb-3 w-[calc(100vw-1.5rem)] sm:w-[376px] max-h-[min(540px,calc(100dvh-5.5rem))] bg-white border border-blue-100 rounded-2xl shadow-2xl shadow-blue-950/25 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#0B2545] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="shrink-0 rounded-xl ring-2 ring-[#60A5FA]">
                <BrandLogo size={36} variant="white" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-sm font-bold leading-tight truncate text-white">
                  {BUSINESS.name}
                </h3>
                <p className="text-[11px] text-blue-200 truncate tabular-nums">
                  AI Chat Assistant · 8:00 AM – 8:00 PM
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <a
                href={buildWhatsAppLink(lastUserQuery)}
                target="_blank"
                rel="noopener noreferrer"
                title="Open in WhatsApp"
                aria-label="Open conversation in WhatsApp"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#4ADE80] hover:bg-white/10 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-blue-100 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3 bg-[#F3F7FD]"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              const showActions =
                !isUser && (msg.intent === "quote_redirect" || msg.intent === "whatsapp_redirect");

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-xs ${
                      isUser
                        ? "bg-[#1D4ED8] text-white rounded-br-sm"
                        : "bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm"
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <span
                      className={`block mt-1 text-[10px] tabular-nums text-right ${
                        isUser ? "text-blue-100" : "text-slate-400"
                      }`}
                    >
                      {msg.time}
                    </span>
                  </div>

                  {showActions && (
                    <div className="mt-2 flex flex-wrap gap-2 max-w-[90%]">
                      {msg.isError && lastUserQuery && (
                        <button
                          type="button"
                          onClick={() => sendMessage(lastUserQuery)}
                          disabled={loading}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B2545] bg-white hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors cursor-pointer shadow-xs"
                        >
                          Try again
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleQuoteRedirect(msg.suggestedService)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer shadow-xs"
                      >
                        Go to Quote Form
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <a
                        href={buildWhatsAppLink(lastUserQuery)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors shadow-xs"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Chat on WhatsApp
                      </a>
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start">
                <div className="bg-white border border-slate-200/80 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-slate-500">
                  Typing...
                </div>
              </div>
            )}

            {messages.length <= 2 && !loading && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="px-2.5 py-1.5 text-xs font-medium text-[#0B2545] bg-white hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors cursor-pointer text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Redirect Footer */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => handleQuoteRedirect()}
              className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              Open Quote Form
            </button>
            <a
              href={buildWhatsAppLink(lastUserQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#15803D] hover:underline"
            >
              WhatsApp {BUSINESS.phoneDisplay}
            </a>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleFormSubmit}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question or request a quote..."
              aria-label="Type your message"
              className="flex-1 min-w-0 h-11 sm:h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-11 h-11 sm:w-10 sm:h-10 shrink-0 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* Clean Bottom-Right AI Chat Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close AI chat assistant" : "Open AI chat assistant"}
        className="inline-flex items-center gap-2 h-11 px-4 rounded-full bg-[#1D4ED8] hover:bg-[#0B2545] text-white font-semibold text-sm shadow-lg shadow-blue-950/20 border border-white/20 transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4" />
            <span className="whitespace-nowrap">Close</span>
          </>
        ) : (
          <>
            <AssistantChatLogo className="w-5 h-5 shrink-0" />
            <span className="whitespace-nowrap">AI Chat</span>
          </>
        )}
      </button>
    </div>
  );
}
