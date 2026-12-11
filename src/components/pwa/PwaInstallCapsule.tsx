import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download, MoreVertical, Share, Smartphone, X } from "lucide-react";
import {
  dismissInstallCapsulePermanently,
  getDeferredInstallPrompt,
  isInstallCapsuleEligible,
  isIosDevice,
  isStandaloneApp,
  snoozeInstallCapsule,
  subscribePwaState,
  triggerNativeInstall,
} from "@/lib/pwa";

type PwaInstallCapsuleProps = {
  suppress?: boolean;
  guideOpen?: boolean;
  onGuideClose?: () => void;
};

export default function PwaInstallCapsule({
  suppress = false,
  guideOpen = false,
  onGuideClose,
}: PwaInstallCapsuleProps) {
  const [eligible, setEligible] = useState(false);
  const [readyToShow, setReadyToShow] = useState(false);
  const [closing, setClosing] = useState(false);
  const [hasNativePrompt, setHasNativePrompt] = useState(false);
  const [internalGuideOpen, setInternalGuideOpen] = useState(false);

  const isGuideVisible = guideOpen || internalGuideOpen;
  const ios = typeof window !== "undefined" ? isIosDevice() : false;

  useEffect(() => {
    const sync = () => {
      setEligible(isInstallCapsuleEligible());
      setHasNativePrompt(Boolean(getDeferredInstallPrompt()));
    };
    sync();
    const unsub = subscribePwaState(sync);
    const timer = window.setTimeout(() => {
      setReadyToShow(true);
    }, 2200);
    return () => {
      unsub();
      window.clearTimeout(timer);
    };
  }, []);

  const handleCloseAnimated = (mode: "later" | "exit") => {
    setClosing(true);
    window.setTimeout(() => {
      if (mode === "later") snoozeInstallCapsule();
      else dismissInstallCapsulePermanently();
      setEligible(false);
      setClosing(false);
    }, 220);
  };

  const handleInstallClick = async () => {
    if (getDeferredInstallPrompt()) {
      const outcome = await triggerNativeInstall();
      if (outcome === "accepted") {
        setEligible(false);
        return;
      }
      if (outcome === "dismissed") {
        handleCloseAnimated("later");
        return;
      }
    }
    setInternalGuideOpen(true);
  };

  const closeGuide = () => {
    setInternalGuideOpen(false);
    onGuideClose?.();
  };

  if (typeof document === "undefined") return null;

  const showCapsule = eligible && readyToShow && !suppress && !isStandaloneApp();

  return (
    <>
      {showCapsule &&
        createPortal(
          <aside
            className={`ogd-pwa-capsule ${closing ? "is-leaving" : ""}`}
            role="region"
            aria-label="تثبيت تطبيق OTAKA"
            dir="rtl"
          >
            <div className="ogd-pwa-cap-brand">
              <img
                src="/pwa-192x192.png"
                alt=""
                width={26}
                height={26}
                className="ogd-pwa-cap-icon"
              />
              <span className="ogd-pwa-cap-title">تطبيق OTAKA</span>
            </div>

            <div className="ogd-pwa-cap-actions">
              <button
                type="button"
                className="ogd-pwa-btn-install"
                onClick={() => void handleInstallClick()}
                aria-label={hasNativePrompt ? "تثبيت التطبيق" : "تثبيت OTAKA"}
              >
                <Download size={13} />
                <span>تثبيت</span>
              </button>
              <button
                type="button"
                className="ogd-pwa-btn-later"
                onClick={() => handleCloseAnimated("later")}
              >
                لاحقاً
              </button>
              <button
                type="button"
                className="ogd-pwa-btn-exit"
                onClick={() => handleCloseAnimated("exit")}
                aria-label="خروج"
                title="خروج"
              >
                خروج
              </button>
            </div>
          </aside>,
          document.body,
        )}

      {isGuideVisible &&
        createPortal(
          <div className="ogd-pwa-guide-backdrop" onClick={closeGuide}>
            <div
              className="ogd-pwa-guide-card"
              role="dialog"
              aria-modal="true"
              aria-label="خطوات تثبيت تطبيق OTAKA"
              dir="rtl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ogd-pwa-guide-head">
                <div className="ogd-pwa-guide-title">
                  <Smartphone size={18} color="#4ecdc4" />
                  <span>تثبيت OTAKA على جهازك</span>
                </div>
                <button
                  type="button"
                  className="ogd-pwa-guide-close"
                  onClick={closeGuide}
                  aria-label="إغلاق"
                >
                  <X size={16} />
                </button>
              </div>

              {ios ? (
                <ol className="ogd-pwa-guide-steps">
                  <li>
                    <span className="ogd-pwa-step-badge">1</span>
                    <span>
                      اضغط على زر المشاركة <Share size={14} style={{ display: "inline", verticalAlign: "middle" }} /> في شريط متصفح Safari بالأسفل.
                    </span>
                  </li>
                  <li>
                    <span className="ogd-pwa-step-badge">2</span>
                    <span>اختر «إضافة إلى الشاشة الرئيسية» ثم اضغط «إضافة».</span>
                  </li>
                </ol>
              ) : (
                <ol className="ogd-pwa-guide-steps">
                  <li>
                    <span className="ogd-pwa-step-badge">1</span>
                    <span>
                      افتح قائمة المتصفح <MoreVertical size={14} style={{ display: "inline", verticalAlign: "middle" }} /> في أعلى الشاشة.
                    </span>
                  </li>
                  <li>
                    <span className="ogd-pwa-step-badge">2</span>
                    <span>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</span>
                  </li>
                </ol>
              )}

              <div className="ogd-pwa-guide-actions">
                <button
                  type="button"
                  className="ogd-pwa-guide-ok"
                  onClick={closeGuide}
                >
                  فهمت
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
