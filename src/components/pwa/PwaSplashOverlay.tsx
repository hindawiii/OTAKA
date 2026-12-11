import { useEffect, useState } from "react";
import BrandLogo from "../BrandLogo";

const SPLASH_SHOWN_KEY = "otk:pwa-splash-shown:v1";

export default function PwaSplashOverlay() {
  const [phase, setPhase] = useState<"hidden" | "show" | "fade">("hidden");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (window.sessionStorage.getItem(SPLASH_SHOWN_KEY) === "1") return;
      window.sessionStorage.setItem(SPLASH_SHOWN_KEY, "1");
    } catch {
      /* ignore storage errors */
    }

    setPhase("show");
    const tFade = window.setTimeout(() => setPhase("fade"), 520);
    const tHide = window.setTimeout(() => setPhase("hidden"), 860);
    return () => {
      window.clearTimeout(tFade);
      window.clearTimeout(tHide);
    };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      className={`ogd-pwa-splash ${phase === "fade" ? "is-fading" : ""}`}
      aria-hidden="true"
    >
      <div className="ogd-pwa-splash-aura" />
      <div className="ogd-pwa-splash-inner">
        <BrandLogo size="lg" />
        <div className="ogd-pwa-splash-bar">
          <span className="ogd-pwa-splash-fill" />
        </div>
      </div>
    </div>
  );
}
