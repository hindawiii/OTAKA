import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, KeyRound, Lock, Mail, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { isSupabaseConfigured } from "@/lib/supabase-status";
import BrandLogo from "./BrandLogo";
import "./otaku-go.css";

type Tab = "login" | "register";

export default function OtakuGoAuth() {
  const [tab, setTab] = useState<Tab>("login");
  const navigate = useNavigate();
  const { user } = useAuth();
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    if (user) void navigate({ to: "/dashboard", replace: true });
  }, [user, navigate]);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  const [pupilOffset, setPupilOffset] = useState(0);
  const [typing, setTyping] = useState(false);
  const [smile, setSmile] = useState(false);
  const [surprised, setSurprised] = useState(false);
  const [coverActive, setCoverActive] = useState(false);
  const [shake, setShake] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [regLoading, setRegLoading] = useState(false);

  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusedPasswords = useRef<Set<string>>(new Set());

  const starsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = starsRef.current;
    if (!container) return;
    const created: HTMLElement[] = [];
    for (let i = 0; i < 80; i++) {
      const star = document.createElement("div");
      star.className = "og-star";
      star.style.left = Math.random() * 100 + "%";
      star.style.top = Math.random() * 100 + "%";
      star.style.setProperty("--duration", Math.random() * 3 + 2 + "s");
      star.style.setProperty("--opacity", String(Math.random() * 0.8 + 0.2));
      star.style.animationDelay = Math.random() * 5 + "s";
      container.appendChild(star);
      created.push(star);
    }
    const colors = ["#FF6B6B", "#4ECDC4", "#FFE66D", "#FF8E8E", "#45B7D1"];
    for (let i = 0; i < 15; i++) {
      const p = document.createElement("div");
      p.className = "og-particle";
      p.style.left = Math.random() * 100 + "%";
      p.style.bottom = "-10px";
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      p.style.animationDelay = Math.random() * 8 + "s";
      p.style.animationDuration = Math.random() * 4 + 6 + "s";
      document.body.appendChild(p);
      created.push(p);
    }
    return () => created.forEach((el) => el.remove());
  }, []);

  const triggerTyping = (length: number) => {
    setPupilOffset(Math.min(length * 0.5, 4));
    setSmile(length > 0);
    setTyping(true);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => setTyping(false), 300);
  };

  const onPasswordFocus = (id: string) => {
    focusedPasswords.current.add(id);
    setCoverActive(true);
  };
  const onPasswordBlur = (id: string) => {
    focusedPasswords.current.delete(id);
    if (focusedPasswords.current.size === 0) setCoverActive(false);
  };
  const onPasswordInput = (val: string) => {
    setSurprised(val.length > 0);
  };

  const switchTab = (t: Tab) => {
    setFeedback("");
    setTab(t);
    setSurprised(t === "register");
    focusedPasswords.current.clear();
    setCoverActive(false);
  };

  const doShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (loginLoading) return;
    setFeedback("");
    if (!loginEmail.trim() || !loginPassword.trim()) {
      doShake();
      setFeedback("يرجى إدخال البريد الإلكتروني وكلمة المرور.");
      return;
    }
    if (!isSupabaseConfigured()) {
      doShake();
      setFeedback("خدمة تسجيل الدخول السحابية غير مفعّلة في وضع المعاينة الحالي.");
      return;
    }
    setLoginLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: loginEmail.trim(), password: loginPassword });
      if (error) {
        doShake();
        setFeedback("تعذّر الدخول. تحقق من البريد وكلمة المرور.");
        return;
      }
      await navigate({ to: "/dashboard", replace: true });
    } catch {
      setFeedback("تعذّر الاتصال. حاول مرة أخرى.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (regLoading) return;
    setFeedback("");
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim() || !regConfirm.trim()) {
      doShake();
      setFeedback("يرجى ملء جميع الحقول.");
      return;
    }
    if (regPassword !== regConfirm) {
      doShake();
      setFeedback("كلمتا المرور غير متطابقتين.");
      return;
    }
    if (!isSupabaseConfigured()) {
      doShake();
      setFeedback("خدمة إنشاء الحساب السحابية غير مفعّلة في وضع المعاينة الحالي.");
      return;
    }
    setRegLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: regEmail.trim(),
        password: regPassword,
        options: { emailRedirectTo: `${window.location.origin}/auth`, data: { display_name: regName.trim() } },
      });
      if (error) {
        doShake();
        setFeedback("تعذّر إنشاء الحساب. تحقق من البيانات وكلمة المرور.");
        return;
      }
      if (data.session) await navigate({ to: "/dashboard", replace: true });
      else setFeedback("راجع بريدك الإلكتروني لتأكيد الحساب قبل تسجيل الدخول.");
    } catch {
      setFeedback("تعذّر الاتصال. حاول مرة أخرى.");
    } finally {
      setRegLoading(false);
    }
  };

  const forgotPassword = async () => {
    if (!loginEmail.trim()) {
      setFeedback("أدخل بريدك الإلكتروني أولاً لاستعادة كلمة المرور.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setFeedback("استعادة كلمة المرور تتطلب تفعيل الاتصال السحابي.");
      return;
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(loginEmail.trim(), {
        redirectTo: `${window.location.origin}/auth`,
      });
      setFeedback(error ? "تعذّر إرسال الرابط. حاول مجدداً." : "إذا كان البريد مسجلاً، فستصلك تعليمات الاستعادة.");
    } catch {
      setFeedback("تعذّر الاتصال. حاول مرة أخرى.");
    }
  };

  const socialLogin = async () => {
    setFeedback("");
    if (!isSupabaseConfigured()) {
      setFeedback("تسجيل الدخول عبر Google يتطلب تفعيل الاتصال السحابي.");
      return;
    }
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth` },
      });
      if (error) setFeedback("تعذّر تسجيل الدخول عبر Google. حاول مجدداً.");
    } catch {
      setFeedback("تعذّر الاتصال بخدمة Google. حاول مجدداً.");
    }
  };

  const mouthClass = surprised ? "og-mouth surprised" : smile ? "og-mouth smile" : "og-mouth";
  const pupilStyle = { transform: `translate(calc(-50% + ${pupilOffset}px), -50%)` };
  const eyebrowStyle = { top: coverActive ? "28px" : "32px" };

  return (
    <div dir="rtl" lang="ar" className="og-root">
      <div className="og-stars" ref={starsRef} />
      <div className="og-shooting-star" style={{ ["--top" as never]: "10%", ["--left" as never]: "80%", ["--delay" as never]: "0s" } as React.CSSProperties} />
      <div className="og-shooting-star" style={{ ["--top" as never]: "30%", ["--left" as never]: "60%", ["--delay" as never]: "2s" } as React.CSSProperties} />
      <div className="og-shooting-star" style={{ ["--top" as never]: "50%", ["--left" as never]: "90%", ["--delay" as never]: "4s" } as React.CSSProperties} />

      <div className="og-container">
        <div style={{ marginBottom: 10 }}>
          <BrandLogo size="lg" as="h1" />
        </div>
        <p className="og-logo-subtitle">تعلّم اللغات ومتابعة الأنمي في مكان واحد</p>

        <div className={`og-anime-character ${typing ? "character-typing" : ""}`}>
          <div className="og-hair">
            <div className="og-hair-strand-left" />
            <div className="og-hair-strand-right" />
          </div>
          <div className="og-accessory" />
          <div className="og-character-head">
            <div className="og-eyebrow left" style={eyebrowStyle} />
            <div className="og-eyebrow right" style={eyebrowStyle} />
            <div className="og-eye-container">
              <div className="og-eye">
                <div className={`og-eye-cover ${coverActive ? "active" : ""}`} />
                <div className="og-pupil" style={pupilStyle} />
                <div className="og-eye-shine" />
                <div className="og-eye-shine-small" />
              </div>
              <div className="og-eye">
                <div className={`og-eye-cover ${coverActive ? "active" : ""}`} />
                <div className="og-pupil" style={pupilStyle} />
                <div className="og-eye-shine" />
                <div className="og-eye-shine-small" />
              </div>
            </div>
            <div className="og-blush left" />
            <div className="og-blush right" />
            <div className={mouthClass} />
          </div>
          <div className="og-hands">
            <div className={`og-hand ${coverActive ? "show" : ""}`} />
            <div className={`og-hand ${coverActive ? "show" : ""}`} />
          </div>
        </div>

        <div className={`og-card ${shake ? "shake" : ""}`}>
          <div className="og-tabs">
            <button className={`og-tab ${tab === "login" ? "active" : ""}`} onClick={() => switchTab("login")}>
              تسجيل الدخول
            </button>
            <button className={`og-tab ${tab === "register" ? "active" : ""}`} onClick={() => switchTab("register")}>
              إنشاء حساب
            </button>
          </div>

          <div className="og-form-container">
            {tab === "login" && (
              <form className="og-form active" onSubmit={handleLogin}>
                <div className="og-input-group">
                  <label className="og-input-label">البريد الإلكتروني</label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon"><Mail size={16} /></span>
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="name@example.com"
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        triggerTyping(e.target.value.length);
                      }}
                    />
                  </div>
                </div>
                <div className="og-input-group">
                  <label className="og-input-label">كلمة المرور</label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon"><Lock size={16} /></span>
                    <input
                      type={showLoginPw ? "text" : "password"}
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        onPasswordInput(e.target.value);
                      }}
                      onFocus={() => !showLoginPw && onPasswordFocus("loginPw")}
                      onBlur={() => onPasswordBlur("loginPw")}
                    />
                    <button
                      type="button"
                      className="og-password-toggle"
                      aria-label={showLoginPw ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                      onClick={() => {
                        const next = !showLoginPw;
                        setShowLoginPw(next);
                        if (next) onPasswordBlur("loginPw");
                        else if (document.activeElement?.tagName === "INPUT") onPasswordFocus("loginPw");
                      }}
                    >
                      {showLoginPw ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loginLoading} className={`og-submit-btn ${loginLoading ? "loading" : ""}`}>
                  <span className="og-btn-text">تسجيل الدخول</span>
                  <div className="og-loading-spinner" />
                </button>
              </form>
            )}

            {tab === "register" && (
              <form className="og-form active" onSubmit={handleRegister}>
                <div className="og-input-group">
                  <label className="og-input-label">الاسم الظاهر</label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon"><User size={16} /></span>
                    <input
                      type="text"
                      placeholder="الاسم داخل الساحة"
                      value={regName}
                      onChange={(e) => {
                        setRegName(e.target.value);
                        triggerTyping(e.target.value.length);
                      }}
                    />
                  </div>
                </div>
                <div className="og-input-group">
                  <label className="og-input-label">البريد الإلكتروني</label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon"><Mail size={16} /></span>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={regEmail}
                      onChange={(e) => {
                        setRegEmail(e.target.value);
                        triggerTyping(e.target.value.length);
                      }}
                    />
                  </div>
                </div>
                <div className="og-input-group">
                  <label className="og-input-label">كلمة المرور</label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon"><Lock size={16} /></span>
                    <input
                      type={showRegPw ? "text" : "password"}
                      placeholder="••••••••"
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        onPasswordInput(e.target.value);
                      }}
                      onFocus={() => !showRegPw && onPasswordFocus("regPw")}
                      onBlur={() => onPasswordBlur("regPw")}
                    />
                    <button
                      type="button"
                      className="og-password-toggle"
                      aria-label={showRegPw ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                      onClick={() => {
                        const next = !showRegPw;
                        setShowRegPw(next);
                        if (next) onPasswordBlur("regPw");
                      }}
                    >
                      {showRegPw ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
                <div className="og-input-group">
                  <label className="og-input-label">تأكيد كلمة المرور</label>
                  <div className="og-input-wrapper">
                    <span className="og-input-icon"><KeyRound size={16} /></span>
                    <input
                      type={showRegConfirm ? "text" : "password"}
                      placeholder="••••••••"
                      value={regConfirm}
                      onChange={(e) => {
                        setRegConfirm(e.target.value);
                        onPasswordInput(e.target.value);
                      }}
                      onFocus={() => !showRegConfirm && onPasswordFocus("regConfirm")}
                      onBlur={() => onPasswordBlur("regConfirm")}
                    />
                    <button
                      type="button"
                      className="og-password-toggle"
                      aria-label={showRegConfirm ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                      onClick={() => {
                        const next = !showRegConfirm;
                        setShowRegConfirm(next);
                        if (next) onPasswordBlur("regConfirm");
                      }}
                    >
                      {showRegConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={regLoading} className={`og-submit-btn ${regLoading ? "loading" : ""}`}>
                  <span className="og-btn-text">إنشاء الحساب</span>
                  <div className="og-loading-spinner" />
                </button>
              </form>
            )}
          </div>

          {feedback && <p role="status" className="px-6 py-3 text-center text-sm text-foreground">{feedback}</p>}
          <div className="og-divider"><span>أو</span></div>

          <div className="og-social-login">
            <button className="og-social-btn" onClick={socialLogin}>
              المتابعة عبر Google
            </button>
          </div>

          <div className="og-forgot-password">
            <a href="#" onClick={(e) => { e.preventDefault(); forgotPassword(); }}>نسيت كلمة المرور؟</a>
          </div>
        </div>

        <div className="og-welcome-msg">
          <span>OTAKA</span> — مجتمع تعلّم اللغات ومتابعة الأنمي
        </div>
      </div>
    </div>
  );
}
