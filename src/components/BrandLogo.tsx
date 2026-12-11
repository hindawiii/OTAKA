import type { CSSProperties } from "react";

type BrandLogoProps = {
  size?: "sm" | "lg";
  as?: "span" | "h1";
  className?: string;
};

export default function BrandLogo({ size = "sm", as = "span", className = "" }: BrandLogoProps) {
  const isLg = size === "lg";
  const Tag = as;

  const wrapStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: isLg ? 12 : 9,
    direction: "ltr",
    lineHeight: 1,
    margin: 0,
    flexShrink: 0,
  };

  const textColStyle: CSSProperties = {
    display: "inline-flex",
    flexDirection: "column",
    alignItems: isLg ? "center" : "flex-start",
    justifyContent: "center",
    gap: isLg ? 4 : 2,
    paddingTop: isLg ? 0 : 1,
  };

  const wordStyle: CSSProperties = {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 800,
    fontSize: isLg ? "clamp(2.15rem, 6vw, 2.8rem)" : "1.12rem",
    lineHeight: 0.95,
    letterSpacing: isLg ? "-0.035em" : "-0.025em",
    background: "linear-gradient(135deg, #FF6B6B 0%, #FFE66D 52%, #4ECDC4 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    display: "inline-block",
  };

  const jpStyle: CSSProperties = {
    fontFamily: "'Noto Sans JP', sans-serif",
    fontWeight: 700,
    fontSize: isLg ? "0.78rem" : "0.54rem",
    lineHeight: 1,
    letterSpacing: isLg ? "0.2em" : "0.24em",
    paddingInlineStart: isLg ? 0 : 1,
    color: "rgba(203, 213, 225, 0.82)",
    WebkitTextFillColor: "rgba(203, 213, 225, 0.82)",
    textTransform: "uppercase",
  };

  const iconSize = isLg ? 36 : 28;

  return (
    <Tag className={className} style={wrapStyle} dir="ltr">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        style={{ flexShrink: 0, display: "block" }}
      >
        <defs>
          <linearGradient id="otkMarkGrad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF6B6B" />
            <stop offset="52%" stopColor="#FFE66D" />
            <stop offset="100%" stopColor="#4ECDC4" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="28"
          height="28"
          rx="9"
          fill="rgba(255,255,255,0.06)"
          stroke="url(#otkMarkGrad)"
          strokeWidth="2"
        />
        <path
          d="M11 21.5L16.2 9.5L21.5 21.5"
          stroke="url(#otkMarkGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9.5 18.5L22.5 13.5"
          stroke="#FFE66D"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span style={textColStyle}>
        <span style={wordStyle}>OTAKA</span>
        <span style={jpStyle} aria-hidden="true">オタカ</span>
      </span>
    </Tag>
  );
}
