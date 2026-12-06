interface BrandLogoProps {
  size?: number;
  variant?: "navy" | "white";
  className?: string;
}

export function BrandLogo({ size = 44, variant = "navy", className = "" }: BrandLogoProps) {
  const bg = variant === "navy" ? "#0B2545" : "#FFFFFF";
  const strokeMain = variant === "navy" ? "#FFFFFF" : "#0B2545";
  const accentBlue = variant === "navy" ? "#60A5FA" : "#1D4ED8";
  const softArc = variant === "navy" ? "#93C5FD" : "#3B82F6";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="48" height="48" rx="12" fill={bg} />
      <path
        d="M9 23L24 10L39 23"
        stroke={strokeMain}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 21.5V34.5H35V21.5"
        stroke={strokeMain}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M24 17.5L26.1 22.1L30.8 24.2L26.1 26.3L24 31L21.9 26.3L17.2 24.2L21.9 22.1L24 17.5Z"
        fill={accentBlue}
      />
      <circle cx="34" cy="14" r="2" fill={softArc} />
      <circle cx="38" cy="9.5" r="1.2" fill={softArc} />
    </svg>
  );
}
