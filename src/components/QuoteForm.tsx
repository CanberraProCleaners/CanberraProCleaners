import { useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { BUSINESS, SERVICES_LIST } from "../data/business";
import { deliverQuoteRequest } from "../utils/formDelivery";

interface QuoteFormProps {
  selectedService: string;
  onServiceChange: (service: string) => void;
  focusTrigger: number;
}

const PREFERRED_DAYS = [
  "Today (same day)",
  "Tomorrow",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function QuoteForm({ selectedService, onServiceChange, focusTrigger }: QuoteFormProps) {
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [preferredDay, setPreferredDay] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (focusTrigger > 0) {
      nameInputRef.current?.focus();
    }
  }, [focusTrigger]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setConfirmation(null);

    const trimmedName = name.trim();
    const trimmedMobile = mobile.trim();
    const trimmedEmail = email.trim();
    const trimmedAddress = address.trim();

    if (!trimmedName || !trimmedMobile || !trimmedEmail || !trimmedAddress || !selectedService || !preferredDay) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    const digitsOnly = trimmedMobile.replace(/\D/g, "");
    if (digitsOnly.length < 8) {
      setErrorMsg("Please enter a valid Australian phone or mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await deliverQuoteRequest({
        name: trimmedName,
        mobile: trimmedMobile,
        email: trimmedEmail,
        address: trimmedAddress,
        service: selectedService,
        preferredDay,
      });

      setConfirmation({
        referenceId: result.referenceId,
        message:
          "Thank you! Your quote request has been submitted. We will call you shortly between 8:00 AM and 8:00 PM with an exact price.",
      });
      setName("");
      setMobile("");
      setEmail("");
      setAddress("");
      setPreferredDay("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : `Sorry, we could not send that. Please call ${BUSINESS.phoneDisplay} or message us on WhatsApp.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="quote-form"
      className="bg-white text-[#0B2545] rounded-xl p-4 sm:p-6 shadow-[0_12px_32px_rgba(11,37,69,0.18)] border border-[#DCE6F2] scroll-mt-20 w-full"
    >
      <h2 className="font-display text-[1.28rem] sm:text-[1.35rem] font-bold text-[#0B2545] leading-tight mb-3.5">
        Get a quote
      </h2>

      {confirmation ? (
        <div
          role="status"
          className="mt-3 rounded-lg bg-[#F3F7FD] border border-blue-200 p-4 text-[#0B2545] space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#14723a] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm text-[#14723a]">{confirmation.message}</p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                Reference: {confirmation.referenceId}
              </p>
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-[#1D4ED8] bg-white border border-blue-200 rounded-md hover:bg-blue-50 cursor-pointer"
            >
              Send another quote
            </button>
          </div>
        </div>
      ) : (
        <form
          name="quote"
          method="POST"
          data-netlify="true"
          netlify-honeypot="bot-field"
          onSubmit={handleSubmit}
          noValidate
        >
          <input type="hidden" name="form-name" value="quote" />
          <input type="hidden" name="bot-field" value="" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-2.5">
            <label className="block font-semibold text-[0.84rem] text-[#0B2545]">
              Full name
              <input
                ref={nameInputRef}
                name="name"
                type="text"
                required
                autoComplete="name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full min-h-[44px] sm:min-h-[40px] mt-1 px-3 py-2 border border-[#C3D3E6] rounded-md text-base sm:text-sm font-normal bg-white text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15"
              />
            </label>

            <label className="block font-semibold text-[0.84rem] text-[#0B2545]">
              Mobile number
              <input
                name="mobile"
                type="tel"
                required
                autoComplete="tel"
                placeholder="04xx xxx xxx"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="block w-full min-h-[44px] sm:min-h-[40px] mt-1 px-3 py-2 border border-[#C3D3E6] rounded-md text-base sm:text-sm font-normal bg-white text-slate-900 tabular-nums focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15"
              />
            </label>

            <label className="block font-semibold text-[0.84rem] text-[#0B2545]">
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full min-h-[44px] sm:min-h-[40px] mt-1 px-3 py-2 border border-[#C3D3E6] rounded-md text-base sm:text-sm font-normal bg-white text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15"
              />
            </label>

            <label className="block font-semibold text-[0.84rem] text-[#0B2545]">
              Address (street &amp; suburb)
              <input
                name="address"
                type="text"
                required
                autoComplete="street-address"
                placeholder="e.g. 12 Smith St, Belconnen"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="block w-full min-h-[44px] sm:min-h-[40px] mt-1 px-3 py-2 border border-[#C3D3E6] rounded-md text-base sm:text-sm font-normal bg-white text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15"
              />
            </label>

            <label className="block font-semibold text-[0.84rem] text-[#0B2545]">
              Service
              <select
                name="service"
                required
                value={selectedService}
                onChange={(e) => onServiceChange(e.target.value)}
                className="block w-full min-h-[44px] sm:min-h-[40px] mt-1 px-3 py-2 border border-[#C3D3E6] rounded-md text-base sm:text-sm font-normal bg-white text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15"
              >
                <option value="">Select a service</option>
                {SERVICES_LIST.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </label>

            <label className="block font-semibold text-[0.84rem] text-[#0B2545]">
              Preferred day
              <select
                name="preferredDay"
                required
                value={preferredDay}
                onChange={(e) => setPreferredDay(e.target.value)}
                className="block w-full min-h-[44px] sm:min-h-[40px] mt-1 px-3 py-2 border border-[#C3D3E6] rounded-md text-base sm:text-sm font-normal bg-white text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15"
              >
                <option value="">Select a day</option>
                {PREFERRED_DAYS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] mt-3.5 bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white font-semibold py-2.5 px-6 rounded-md text-base transition-colors cursor-pointer"
          >
            {submitting ? "Sending..." : "Get a quote"}
          </button>

          {errorMsg && (
            <p role="status" className="mt-2.5 text-sm font-semibold text-[#b3261e]">
              {errorMsg}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
