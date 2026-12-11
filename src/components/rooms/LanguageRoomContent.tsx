import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  FileText,
  Lightbulb,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  Volume2,
} from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import type { RoomId } from "../OtakuGoRoom";
import { speak } from "@/lib/speak";
import type { SpeakLang } from "@/lib/speak";
import LanguageQuizModal from "./LanguageQuizModal";
import {
  askLanguageCoach,
  generateLanguageContent,
  type CoachReply,
  type GenItem,
} from "@/lib/language.functions";
import {
  LANGUAGE_CURRICULA,
  getRoomCurriculumTotals,
} from "./language-curriculum";
import {
  clearRoomProgress,
  computeMasterySummary,
  loadRoomProgress,
  loadRoomQuizScores,
  markItemPracticed,
  saveRoomProgress,
  type LearnRoomId,
  type QuizScores,
  type RoomProgressState,
} from "@/lib/language-progress";

type AiKind = "word" | "sentence" | "grammar" | "example";

const AI_KIND_LABELS: { id: AiKind; label: string }[] = [
  { id: "word", label: "مفردات" },
  { id: "sentence", label: "جمل" },
  { id: "grammar", label: "قواعد" },
  { id: "example", label: "أمثلة" },
];

function AiGenerator({
  roomId,
  color,
  colorAlt,
  lang,
}: {
  roomId: LearnRoomId;
  color: string;
  colorAlt: string;
  lang: SpeakLang;
}) {
  const gen = useServerFn(generateLanguageContent);
  const [kind, setKind] = useState<AiKind>("grammar");
  const [items, setItems] = useState<GenItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await gen({ data: { lang: roomId, kind, level, count: 6 } });
      if (res.error) setError(res.error);
      setItems((prev) => [...res.items, ...prev].slice(0, 60));
    } catch {
      setError("تعذر التوليد");
    } finally {
      setLoading(false);
    }
  };

  const levelLabels: Record<typeof level, string> = {
    beginner: "مبتدئ",
    intermediate: "متوسط",
    advanced: "متقدم",
  };

  return (
    <div className="lr-ai" style={{ borderColor: `${color}38` }}>
      <div className="lr-ai-head">
        <div className="lr-ai-title" style={{ color }}>
          <Sparkles size={16} /> استوديو التمارين الذكي
        </div>
        <div className="lr-ai-levels">
          {(["beginner", "intermediate", "advanced"] as const).map((l) => (
            <button
              key={l}
              type="button"
              className={`lr-ai-level ${level === l ? "active" : ""}`}
              onClick={() => setLevel(l)}
              style={
                level === l
                  ? {
                      background: `linear-gradient(135deg, ${color}, ${colorAlt})`,
                      color: "#fff",
                      borderColor: "transparent",
                    }
                  : undefined
              }
            >
              {levelLabels[l]}
            </button>
          ))}
        </div>
      </div>

      <div className="lr-ai-kinds" role="tablist" aria-label="نوع التمارين الذكية">
        {AI_KIND_LABELS.map((k) => (
          <button
            key={k.id}
            type="button"
            role="tab"
            aria-selected={kind === k.id}
            className={`lr-ai-kind ${kind === k.id ? "active" : ""}`}
            onClick={() => setKind(k.id)}
            style={
              kind === k.id
                ? {
                    borderColor: `${color}55`,
                    background: `${color}1e`,
                    color,
                  }
                : undefined
            }
          >
            {k.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="lr-ai-generate"
        onClick={load}
        disabled={loading}
        style={{ background: `linear-gradient(135deg, ${color}, ${colorAlt})` }}
      >
        {loading ? (
          <>
            <Loader2 size={16} className="lr-spin" /> جارٍ التوليد...
          </>
        ) : (
          <>
            <Sparkles size={16} /> توليد المزيد
          </>
        )}
      </button>
      {error && <div className="lr-ai-error">{error}</div>}
      {items.length > 0 && (
        <div className="lr-ai-list">
          {items.map((it, i) => (
            <button
              key={i}
              type="button"
              className="lr-ai-item"
              onClick={() => speak(it.native, lang)}
              style={{ borderColor: `${color}33` }}
            >
              <div className="lr-ai-row">
                <div className="lr-ai-native" style={{ color }}>
                  {it.native}
                </div>
                <Volume2 size={14} style={{ color, flexShrink: 0 }} />
              </div>
              {it.translit && <div className="lr-ai-translit">{it.translit}</div>}
              <div className="lr-ai-meaning">{it.meaning}</div>
              {it.example && (
                <div className="lr-ai-example">
                  <FileText size={13} style={{ flexShrink: 0 }} />
                  <span>{it.example}</span>
                </div>
              )}
              {it.note && (
                <div className="lr-ai-note">
                  <Lightbulb size={13} style={{ flexShrink: 0 }} />
                  <span>{it.note}</span>
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LanguageCoach({
  roomId,
  color,
  colorAlt,
  lang,
}: {
  roomId: LearnRoomId;
  color: string;
  colorAlt: string;
  lang: SpeakLang;
}) {
  const askSrv = useServerFn(askLanguageCoach);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState<CoachReply | null>(null);

  const submit = async () => {
    const q = question.trim();
    if (!q || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await askSrv({ data: { lang: roomId, question: q } });
      if (res.error) setError(res.error);
      setReply(res.reply || null);
    } catch {
      setError("تعذر الاتصال بمساعد اللغة حالياً");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lr-coach" style={{ borderColor: `${color}44` }}>
      <div className="lr-ai-title" style={{ color, marginBottom: 10 }}>
        <MessageSquare size={16} />
        <span>اسأل مساعد اللغة</span>
      </div>
      <div className="lr-coach-row">
        <input
          className="lr-coach-input"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void submit();
          }}
          placeholder="اسأل عن قاعدة، معنى كلمة، أو الفرق بين تعبيرين..."
        />
        <button
          type="button"
          className="lr-coach-send"
          onClick={() => void submit()}
          disabled={loading || !question.trim()}
          aria-label="إرسال السؤال"
          style={{ background: `linear-gradient(135deg, ${color}, ${colorAlt})` }}
        >
          {loading ? <Loader2 size={16} className="lr-spin" /> : <Send size={16} />}
        </button>
      </div>
      {error && <div className="lr-ai-error">{error}</div>}
      {reply && (
        <div className="lr-coach-reply" style={{ borderColor: `${color}33` }}>
          <p className="lr-coach-answer">{reply.answer}</p>
          {reply.example && (
            <button
              type="button"
              className="lr-grammar-example lr-clickable"
              onClick={() => speak(reply.example || "", lang)}
            >
              <span className="lr-grammar-native" style={{ color }}>
                {reply.example}
              </span>
              <Volume2 size={14} style={{ color }} />
            </button>
          )}
          {reply.translit && (
            <div className="lr-ai-translit" style={{ marginTop: 6 }}>
              {reply.translit}
            </div>
          )}
          {reply.tip && (
            <div className="lr-ai-note" style={{ marginTop: 6 }}>
              <Lightbulb size={13} style={{ flexShrink: 0 }} />
              <span>{reply.tip}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function LanguageRoomContent({
  roomId,
  tab,
  color,
  colorAlt,
}: {
  roomId: RoomId;
  tab: number;
  color: string;
  colorAlt: string;
}) {
  const [quizOpen, setQuizOpen] = useState(false);
  const [scriptIdx, setScriptIdx] = useState(0);
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [grammarIdx, setGrammarIdx] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const isLearnRoom = roomId === "jp" || roomId === "en" || roomId === "ar";
  const learnRoomId: LearnRoomId = isLearnRoom ? roomId : "jp";

  const [progress, setProgress] = useState<RoomProgressState>(() =>
    loadRoomProgress(learnRoomId),
  );
  const [quizScores, setQuizScores] = useState<QuizScores>(() =>
    loadRoomQuizScores(learnRoomId),
  );

  // Reload room progress and reset sub-tabs whenever switching rooms
  useEffect(() => {
    if (!isLearnRoom) return;
    setScriptIdx(0);
    setSentenceIdx(0);
    setGrammarIdx(0);
    setConfirmReset(false);
    setProgress(loadRoomProgress(learnRoomId));
    setQuizScores(loadRoomQuizScores(learnRoomId));
  }, [isLearnRoom, learnRoomId]);

  const curriculum = LANGUAGE_CURRICULA[learnRoomId];
  const totals = useMemo(() => getRoomCurriculumTotals(learnRoomId), [learnRoomId]);
  const practicedSet = useMemo(() => new Set(progress.practicedIds), [progress.practicedIds]);

  const mastery = useMemo(
    () => computeMasterySummary(learnRoomId, progress, totals, quizScores),
    [learnRoomId, progress, totals, quizScores],
  );

  if (!isLearnRoom) return null;

  const lang = curriculum.lang;

  const practiceAndSpeak = (itemId: string, textToSpeak: string) => {
    speak(textToSpeak, lang);
    setProgress((prev) => {
      const next = markItemPracticed(prev, itemId);
      if (next !== prev) saveRoomProgress(learnRoomId, next);
      return next;
    });
  };

  const handleCloseQuiz = () => {
    setQuizOpen(false);
    setQuizScores(loadRoomQuizScores(learnRoomId));
  };

  const handleResetProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setProgress(clearRoomProgress(learnRoomId));
    setConfirmReset(false);
  };

  const quizBanner =
    roomId === "jp" || roomId === "en" ? (
      <button
        type="button"
        className="lr-quiz-banner"
        onClick={() => setQuizOpen(true)}
        style={{
          background: `linear-gradient(135deg, ${color}22, ${colorAlt}18)`,
          borderColor: `${color}44`,
        }}
      >
        <Trophy size={18} style={{ color, flexShrink: 0 }} />
        <span className="lr-quiz-banner-text">
          {roomId === "jp"
            ? "ساحة ألعاب اليابانية — 3 تحديات تفاعلية للحفظ والنطق"
            : "ساحة ألعاب الإنجليزية — 3 تحديات تفاعلية للمفردات والجمل"}
        </span>
        <span
          className="lr-quiz-banner-badge"
          style={{ color, borderColor: `${color}44`, background: `${color}18` }}
        >
          <Sparkles size={14} />
          <span>ابدأ اللعب</span>
        </span>
      </button>
    ) : null;

  const quizModal =
    quizOpen && (roomId === "jp" || roomId === "en") ? (
      <LanguageQuizModal
        roomId={roomId}
        color={color}
        colorAlt={colorAlt}
        onClose={handleCloseQuiz}
      />
    ) : null;

  if (tab === 0) {
    const activeScript = curriculum.scriptGroups[scriptIdx] ?? curriculum.scriptGroups[0];
    const doneInGroup = activeScript.items.filter((it) => practicedSet.has(it.id)).length;

    return (
      <div className="lr-section">
        {quizBanner}

        <div className="lr-subtabs" role="tablist" aria-label="أقسام الأحرف والأرقام">
          {curriculum.scriptGroups.map((group, idx) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={scriptIdx === idx}
              className={`lr-subtab ${scriptIdx === idx ? "active" : ""}`}
              onClick={() => setScriptIdx(idx)}
              style={
                scriptIdx === idx
                  ? {
                      background: `linear-gradient(135deg, ${color}, ${colorAlt})`,
                      color: "#fff",
                    }
                  : undefined
              }
            >
              {group.label}
            </button>
          ))}
        </div>

        <div className="lr-curriculum-meta">
          <span>{curriculum.standardLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums" style={{ color }}>
            المتدرَّب: {doneInGroup} / {activeScript.items.length}
          </span>
        </div>
        <p className="lr-subtitle">{activeScript.subtitle}</p>

        <div className="lr-chars-grid">
          {activeScript.items.map((c) => {
            const practiced = practicedSet.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                className={`lr-char-card lr-clickable ${practiced ? "practiced" : ""}`}
                style={{
                  borderColor: practiced ? color : `${color}40`,
                  background: practiced ? `${color}16` : undefined,
                }}
                onClick={() => practiceAndSpeak(c.id, c.speakText ?? c.ch)}
                title="استمع وتثبيت التعلّم"
              >
                <div className="lr-char-glyph" style={{ color }}>
                  {c.ch}
                </div>
                <div className="lr-char-romaji">{c.romaji}</div>
                {c.sub && <div className="lr-char-sub">{c.sub}</div>}
                {c.badge && (
                  <div className="lr-char-note" style={{ color }}>
                    {c.badge}
                  </div>
                )}
                {practiced ? (
                  <CheckCircle2 size={12} className="lr-speak-icon" style={{ color }} />
                ) : (
                  <Volume2 size={12} className="lr-speak-icon" style={{ color }} />
                )}
              </button>
            );
          })}
        </div>

        {quizModal}
      </div>
    );
  }

  if (tab === 1) {
    const activeSent = curriculum.sentenceGroups[sentenceIdx] ?? curriculum.sentenceGroups[0];
    const doneInGroup = activeSent.items.filter((it) => practicedSet.has(it.id)).length;

    return (
      <div className="lr-section">
        {quizBanner}

        <div className="lr-subtabs" role="tablist" aria-label="أقسام الجمل اليومية">
          {curriculum.sentenceGroups.map((group, idx) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={sentenceIdx === idx}
              className={`lr-subtab ${sentenceIdx === idx ? "active" : ""}`}
              onClick={() => setSentenceIdx(idx)}
              style={
                sentenceIdx === idx
                  ? {
                      background: `linear-gradient(135deg, ${color}, ${colorAlt})`,
                      color: "#fff",
                    }
                  : undefined
              }
            >
              {group.label}
            </button>
          ))}
        </div>

        <div className="lr-curriculum-meta">
          <span>{activeSent.label}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums" style={{ color }}>
            المتدرَّب: {doneInGroup} / {activeSent.items.length}
          </span>
        </div>
        <p className="lr-subtitle">{activeSent.subtitle}</p>

        <div className="lr-sent-list">
          {activeSent.items.map((s) => {
            const practiced = practicedSet.has(s.id);
            return (
              <button
                key={s.id}
                type="button"
                className={`lr-sent-card lr-clickable ${practiced ? "practiced" : ""}`}
                style={{
                  borderColor: practiced ? color : `${color}40`,
                  background: practiced ? `${color}14` : undefined,
                }}
                onClick={() => practiceAndSpeak(s.id, s.native)}
              >
                <div className="lr-sent-row">
                  <div className="lr-sent-native" style={{ color }}>
                    {s.native}
                  </div>
                  <span className="lr-item-icons">
                    {practiced && <CheckCircle2 size={15} style={{ color }} />}
                    <Volume2 size={16} style={{ color, flexShrink: 0 }} />
                  </span>
                </div>
                {s.translit && <div className="lr-sent-trans">{s.translit}</div>}
                <div className="lr-sent-meaning">{s.meaning}</div>
              </button>
            );
          })}
        </div>

        {quizModal}
      </div>
    );
  }

  if (tab === 2) {
    const activeGrammar = curriculum.grammarGroups[grammarIdx] ?? curriculum.grammarGroups[0];
    const doneInGroup = activeGrammar.items.filter((it) => practicedSet.has(it.id)).length;

    return (
      <div className="lr-section">
        {quizBanner}

        <div className="lr-subtabs" role="tablist" aria-label="أقسام القواعد اللغوية">
          {curriculum.grammarGroups.map((group, idx) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={grammarIdx === idx}
              className={`lr-subtab ${grammarIdx === idx ? "active" : ""}`}
              onClick={() => setGrammarIdx(idx)}
              style={
                grammarIdx === idx
                  ? {
                      background: `linear-gradient(135deg, ${color}, ${colorAlt})`,
                      color: "#fff",
                    }
                  : undefined
              }
            >
              {group.label}
            </button>
          ))}
        </div>

        <div className="lr-curriculum-meta">
          <BookOpen size={14} style={{ color }} />
          <span>{activeGrammar.label}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums" style={{ color }}>
            المتدرَّب: {doneInGroup} / {activeGrammar.items.length}
          </span>
        </div>
        <p className="lr-subtitle">{activeGrammar.subtitle}</p>

        <div className="lr-grammar-list">
          {activeGrammar.items.map((g) => {
            const practiced = practicedSet.has(g.id);
            return (
              <div
                key={g.id}
                className={`lr-grammar-card ${practiced ? "practiced" : ""}`}
                style={{
                  borderColor: practiced ? color : `${color}40`,
                }}
              >
                <div className="lr-sent-row" style={{ marginBottom: 6 }}>
                  <div className="lr-grammar-title" style={{ color, marginBottom: 0 }}>
                    {g.title}
                  </div>
                  {practiced && <CheckCircle2 size={15} style={{ color, flexShrink: 0 }} />}
                </div>
                <div className="lr-grammar-explain">{g.explain}</div>
                <button
                  type="button"
                  className="lr-grammar-example lr-clickable"
                  onClick={() => practiceAndSpeak(g.id, g.example)}
                >
                  <span className="lr-grammar-native" style={{ color }}>
                    {g.example}
                  </span>
                  <Volume2 size={14} style={{ color, flexShrink: 0 }} />
                </button>
                {g.translit && <div className="lr-grammar-translit">{g.translit}</div>}
                <div className="lr-grammar-meaning">{g.meaning}</div>
              </div>
            );
          })}
        </div>

        <h3 className="lr-title" style={{ color, marginTop: 18 }}>
          محادثة قصيرة للتطبيق
        </h3>
        <div className="lr-dialogue">
          {curriculum.dialogues.map((d, i) => (
            <button
              key={i}
              type="button"
              className={`lr-bubble lr-bubble-${i % 2} lr-clickable`}
              onClick={() => speak(d.native, lang)}
            >
              <div className="lr-who" style={{ color }}>
                {d.who} <Volume2 size={12} />
              </div>
              <div className="lr-bubble-native">{d.native}</div>
              <div className="lr-bubble-meaning">{d.meaning}</div>
            </button>
          ))}
        </div>

        <LanguageCoach roomId={learnRoomId} color={color} colorAlt={colorAlt} lang={lang} />
        <AiGenerator roomId={learnRoomId} color={color} colorAlt={colorAlt} lang={lang} />
        {quizModal}
      </div>
    );
  }

  return (
    <div className="lr-section">
      {quizBanner}

      <div className="lr-mastery-card" style={{ borderColor: `${color}40` }}>
        <div className="lr-mastery-top">
          <div>
            <div className="lr-mastery-kicker">{curriculum.standardLabel}</div>
            <h3 className="lr-mastery-level" style={{ color }}>
              {mastery.levelLabel}
            </h3>
            <div className="lr-mastery-sub tabular-nums">
              <span>عناصر متدرَّب عليها: {mastery.practicedTotal}</span>
              {roomId !== "ar" && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>مجموع أعلى النقاط: {mastery.quizBestTotal}</span>
                </>
              )}
            </div>
          </div>
          <div className="lr-mastery-score tabular-nums" style={{ color }}>
            {mastery.overallPercent}%
          </div>
        </div>

        <div className="lr-level-list">
          {mastery.axes.map((axis) => (
            <div key={axis.id} className="lr-level-row">
              <div className="lr-level-head">
                <span>{axis.label}</span>
                <span className="lr-level-metrics tabular-nums">
                  <span className="lr-level-detail">{axis.detail}</span>
                  <span aria-hidden="true">·</span>
                  <span style={{ color }}>{axis.percent}%</span>
                </span>
              </div>
              <div className="lr-level-bar">
                <div
                  className="lr-level-fill"
                  style={{
                    width: `${axis.percent}%`,
                    background: `linear-gradient(90deg, ${color}, ${colorAlt})`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="lr-mastery-foot">
          <span className="lr-mastery-hint">
            يُحدَّث مستواك تلقائياً عند الاستماع للحروف والجمل والقواعد وألعاب التدريب.
          </span>
          {mastery.practicedTotal > 0 && (
            <div className="lr-reset-wrap">
              {confirmReset ? (
                <>
                  <button
                    type="button"
                    className="lr-reset-btn confirm"
                    onClick={handleResetProgress}
                  >
                    تأكيد التصفير
                  </button>
                  <button
                    type="button"
                    className="lr-reset-btn"
                    onClick={() => setConfirmReset(false)}
                  >
                    إلغاء
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="lr-reset-btn"
                  onClick={handleResetProgress}
                >
                  <RotateCcw size={13} />
                  <span>إعادة ضبط</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {quizModal}
    </div>
  );
}
