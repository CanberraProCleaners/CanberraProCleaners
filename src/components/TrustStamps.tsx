interface StampProps {
  size?: number;
  variant?: "light" | "dark";
}

export function SatisfactionStamp({ size = 84, variant = "light" }: StampProps) {
  const ring = variant === "dark" ? "#93C5FD" : "#1D4ED8";
  const innerBg = variant === "dark" ? "#16427A" : "#EFF6FF";
  const textFill = variant === "dark" ? "#FFFFFF" : "#0B2545";
  const accent = variant === "dark" ? "#60A5FA" : "#1D4ED8";

  return (
    <div className="inline-flex items-center gap-3">
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="100% Satisfaction Guarantee Stamp"
        className="shrink-0"
      >
        <circle cx="50" cy="50" r="46" fill={innerBg} stroke={ring} strokeWidth="2.5" strokeDasharray="4 2" />
        <circle cx="50" cy="50" r="39" stroke={ring} strokeWidth="1.5" />
        <path
          d="M50 18L52.6 23.4L58.5 24.2L54.2 28.4L55.2 34.3L50 31.5L44.8 34.3L45.8 28.4L41.5 24.2L47.4 23.4L50 18Z"
          fill={accent}
        />
        <text
          x="50"
          y="53"
          textAnchor="middle"
          fill={textFill}
          fontSize="16"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          100%
        </text>
        <text
          x="50"
          y="66"
          textAnchor="middle"
          fill={textFill}
          fontSize="7.4"
          fontWeight="700"
          letterSpacing="0.7"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          SATISFACTION
        </text>
        <text
          x="50"
          y="76"
          textAnchor="middle"
          fill={accent}
          fontSize="6.8"
          fontWeight="700"
          letterSpacing="0.8"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          GUARANTEE
        </text>
      </svg>
    </div>
  );
}

export function AustralianAuthorisedStamp({ size = 84, variant = "light" }: StampProps) {
  const ring = variant === "dark" ? "#93C5FD" : "#1D4ED8";
  const innerBg = variant === "dark" ? "#16427A" : "#EFF6FF";
  const textFill = variant === "dark" ? "#FFFFFF" : "#0B2545";
  const accent = variant === "dark" ? "#60A5FA" : "#1D4ED8";

  return (
    <div className="inline-flex items-center gap-3">
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Australian Authorised Stamp"
        className="shrink-0"
      >
        <circle cx="50" cy="50" r="46" fill={innerBg} stroke={ring} strokeWidth="2.5" strokeDasharray="4 2" />
        <circle cx="50" cy="50" r="39" stroke={ring} strokeWidth="1.5" />
        {/* Shield & Checkmark */}
        <path
          d="M50 20L63 25V34C63 41.5 57.4 47.8 50 50C42.6 47.8 37 41.5 37 34V25L50 20Z"
          stroke={accent}
          strokeWidth="2.2"
          fill="none"
        />
        <path
          d="M44.5 34.5L48.5 38.5L56 30.5"
          stroke={textFill}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="50"
          y="63"
          textAnchor="middle"
          fill={textFill}
          fontSize="7.4"
          fontWeight="800"
          letterSpacing="0.6"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          AUSTRALIAN
        </text>
        <text
          x="50"
          y="74"
          textAnchor="middle"
          fill={accent}
          fontSize="7"
          fontWeight="700"
          letterSpacing="0.7"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          AUTHORISED
        </text>
      </svg>
    </div>
  );
}
