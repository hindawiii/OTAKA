import { useEffect, useState, type ReactNode } from "react";
import { AlertCircle, ArrowUpLeft, CheckCircle2 } from "lucide-react";
import { formatCountdown } from "@/lib/anilist";

export function CountdownTimer({ seconds }: { seconds: number }) {
  const [s, setS] = useState(seconds);
  useEffect(() => {
    setS(seconds);
    const id = setInterval(() => setS((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(id);
  }, [seconds]);
  return <span className="ams-countdown">{formatCountdown(s)}</span>;
}

export function SectionHeader({
  icon,
  title,
  subtitle,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="ams-section-header">
      <div className="ams-section-title">
        {icon && <span className="ams-section-icon" style={{ display: "inline-flex", alignItems: "center" }}>{icon}</span>}
        <h3>{title}</h3>
      </div>
      {subtitle && <p className="ams-section-sub">{subtitle}</p>}
    </div>
  );
}

export function ExternalButton({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`ams-ext-btn ams-ext-${variant}`}
    >
      {children}
      <ArrowUpLeft size={14} className="ams-ext-arrow" />
    </a>
  );
}

export function LegalBadge() {
  return (
    <div className="ams-legal-badge" title="جميع الروابط تشير إلى منصات رسمية ومرخصة">
      <CheckCircle2 size={14} />
      <span>مصادر رسمية</span>
    </div>
  );
}

export function LoadingShimmer({ count = 4 }: { count?: number }) {
  return (
    <div className="ams-shimmer-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="ams-shimmer-card" />
      ))}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="ams-error">
      <p style={{ display: "inline-flex", alignItems: "center", gap: 6, margin: 0 }}>
        <AlertCircle size={16} />
        <span>تعذّر تحميل البيانات من AniList</span>
      </p>
      {onRetry && (
        <div>
          <button onClick={onRetry}>إعادة المحاولة</button>
        </div>
      )}
    </div>
  );
}
