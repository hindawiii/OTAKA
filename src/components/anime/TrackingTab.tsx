import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Inbox,
  Loader2,
  PauseCircle,
  Play,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { SectionHeader } from "./AnimeShared";
import { useUserLists, type TrackingStatus } from "@/hooks/useUserLists";
import { recommendAnimeManga, type AnimeRecommendation } from "@/lib/ai.functions";

const STATUSES: { id: TrackingStatus | "all"; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "watching", label: "أشاهد الآن" },
  { id: "planned", label: "لاحقاً" },
  { id: "completed", label: "مكتمل" },
  { id: "dropped", label: "متوقف" },
];

export default function TrackingTab({ initialFilter }: { initialFilter?: TrackingStatus | "all" }) {
  const { items, upsert, remove, updateProgress, setStatus } = useUserLists();
  const [filter, setFilter] = useState<TrackingStatus | "all">(initialFilter || "all");
  const [showAdd, setShowAdd] = useState(false);

  const recommendSrv = useServerFn(recommendAnimeManga);
  const [pref, setPref] = useState("");
  const [recs, setRecs] = useState<AnimeRecommendation[]>([]);
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);

  useEffect(() => {
    if (initialFilter) setFilter(initialFilter);
  }, [initialFilter]);

  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.status === filter)),
    [items, filter],
  );

  const stats = useMemo(() => {
    const s = { watching: 0, planned: 0, completed: 0, dropped: 0 };
    items.forEach((i) => s[i.status]++);
    return s;
  }, [items]);

  const loadRecommendations = async () => {
    setRecLoading(true);
    setRecError(null);
    try {
      const res = await recommendSrv({
        data: {
          trackedTitles: items.map((i) => i.title),
          preference: pref,
        },
      });
      if (res.error) setRecError(res.error);
      setRecs(res.items || []);
    } catch {
      setRecError("تعذر جلب التوصيات حالياً");
    } finally {
      setRecLoading(false);
    }
  };

  return (
    <div className="ams-tab-content">
      <SectionHeader
        icon={<BookmarkCheck size={18} color="#34d399" />}
        title="قوائم المتابعة الشخصية"
        subtitle="تُحفظ تلقائياً في متصفحك وترتبط بملفك الشخصي"
      />

      <div className="ams-stats-grid">
        <div className="ams-stat-card">
          <div className="ams-stat-icon"><Play size={16} color="#38bdf8" /></div>
          <div className="ams-stat-value">{stats.watching}</div>
          <div className="ams-stat-label">أشاهد الآن</div>
        </div>
        <div className="ams-stat-card">
          <div className="ams-stat-icon"><Bookmark size={16} color="#a78bfa" /></div>
          <div className="ams-stat-value">{stats.planned}</div>
          <div className="ams-stat-label">لاحقاً</div>
        </div>
        <div className="ams-stat-card">
          <div className="ams-stat-icon"><CheckCircle2 size={16} color="#34d399" /></div>
          <div className="ams-stat-value">{stats.completed}</div>
          <div className="ams-stat-label">مكتمل</div>
        </div>
        <div className="ams-stat-card">
          <div className="ams-stat-icon"><PauseCircle size={16} color="#94a3b8" /></div>
          <div className="ams-stat-value">{stats.dropped}</div>
          <div className="ams-stat-label">متوقف</div>
        </div>
      </div>

      <section className="ams-rec-box" aria-label="توصيات مخصصة بالذكاء الاصطناعي">
        <div className="ams-rec-head">
          <div className="ams-rec-title">
            <Sparkles size={16} color="#00d9ff" />
            <span>توصيات مخصصة لذوقك</span>
          </div>
          <span className="ams-rec-hint">مبنية على قائمتك وتفضيلاتك</span>
        </div>
        <div className="ams-search-row ams-rec-search-row">
          <input
            className="ams-search-input"
            value={pref}
            onChange={(e) => setPref(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !recLoading) void loadRecommendations();
            }}
            placeholder="تفضيل اختياري (مثال: غموض نفسي، حلقات قصيرة، خيال)..."
          />
          <button
            type="button"
            className="ams-ext-btn ams-ext-primary ams-rec-submit"
            onClick={() => void loadRecommendations()}
            disabled={recLoading}
          >
            {recLoading ? <><Loader2 size={15} className="ams-spin" /> <span>جارٍ الاقتراح</span></> : <><Sparkles size={15} /> <span>اقترح لي</span></>}
          </button>
        </div>

        {recError && (
          <div className="ams-error" style={{ marginTop: 10 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <AlertCircle size={15} />
              <span>{recError}</span>
            </div>
          </div>
        )}

        {recs.length > 0 && (
          <div className="ams-rec-grid">
            {recs.map((rec, idx) => {
              const alreadySaved = items.some(
                (it) => it.title.trim().toLowerCase() === rec.title.trim().toLowerCase(),
              );
              return (
                <div key={`${rec.title}-${idx}`} className="ams-rec-card">
                  <div className="ams-rec-top">
                    <span className="ams-tag">{rec.mediaType === "manga" ? "مانجا" : "أنمي"}</span>
                    <div className="ams-news-tags">
                      {rec.tags.map((tag) => (
                        <span key={tag} className="ams-rec-genre">{tag}</span>
                      ))}
                    </div>
                  </div>
                  <h4 className="ams-rec-name">{rec.title}</h4>
                  <p className="ams-rec-reason">{rec.reason}</p>
                  <button
                    type="button"
                    disabled={alreadySaved}
                    className={`ams-rec-add ${alreadySaved ? "saved" : ""}`}
                    onClick={() =>
                      upsert({
                        id: Date.now() + idx,
                        title: rec.title,
                        cover: "",
                        status: "planned",
                        progress: 0,
                      })
                    }
                  >
                    {alreadySaved ? <><Check size={14} /> <span>في قائمتك</span></> : <><Plus size={14} /> <span>أضف لقائمتي</span></>}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="ams-cat-bar">
        {STATUSES.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`ams-cat-pill ${filter === s.id ? "active" : ""}`}
            onClick={() => setFilter(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="ams-add-btn"
        onClick={() => setShowAdd((v) => !v)}
        style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}
      >
        {showAdd ? <><X size={15} /> إلغاء</> : <><Plus size={15} /> إضافة عمل جديد</>}
      </button>

      {showAdd && (
        <AddForm
          onAdd={(it) => {
            upsert(it);
            setShowAdd(false);
          }}
        />
      )}

      {filtered.length === 0 ? (
        <div className="ams-coming">
          <div className="ams-coming-icon" style={{ display: "inline-flex" }}><Inbox size={36} color="#94a3b8" /></div>
          <h3>لا توجد أعمال في هذه القائمة</h3>
          <p>أضف أنمي أو مانجا لمتابعة الحلقات والفصول التي وصلت إليها.</p>
        </div>
      ) : (
        <div className="ams-tracking-list">
          {filtered.map((it) => (
            <div key={it.id} className="ams-tracking-item">
              {it.cover ? (
                <img src={it.cover} alt={it.title} />
              ) : (
                <div
                  aria-hidden="true"
                  style={{
                    width: 60,
                    height: 84,
                    borderRadius: 8,
                    background: "linear-gradient(135deg, rgba(233,69,96,0.35), rgba(56,189,248,0.25))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.25rem",
                    fontWeight: 800,
                    color: "#fff",
                    flexShrink: 0,
                  }}
                >
                  {it.title.trim()[0]?.toUpperCase() || "A"}
                </div>
              )}
              <div className="ams-tracking-info">
                <div className="ams-tracking-title">{it.title}</div>
                <div className="ams-tracking-meta" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span>التقدم: {it.progress}{it.total ? ` / ${it.total}` : ""}</span>
                  {it.score != null && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                      · <Star size={11} fill="#ffd166" color="#ffd166" /> {it.score}
                    </span>
                  )}
                </div>
                <div className="ams-tracking-actions">
                  <button onClick={() => updateProgress(it.id, -1)} aria-label="إنقاص حلقة">−</button>
                  <button onClick={() => updateProgress(it.id, +1)} aria-label="إضافة حلقة">+</button>
                  <select
                    value={it.status}
                    onChange={(e) => setStatus(it.id, e.target.value as TrackingStatus)}
                    aria-label="الحالة"
                  >
                    <option value="watching">أشاهد الآن</option>
                    <option value="planned">لاحقاً</option>
                    <option value="completed">مكتمل</option>
                    <option value="dropped">متوقف</option>
                  </select>
                  <button className="ams-tracking-del" onClick={() => remove(it.id)} aria-label="حذف العمل">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AddForm({
  onAdd,
}: {
  onAdd: (it: {
    id: number;
    title: string;
    cover: string;
    status: TrackingStatus;
    progress: number;
    total?: number | null;
  }) => void;
}) {
  const [title, setTitle] = useState("");
  const [cover, setCover] = useState("");
  const [total, setTotal] = useState("");
  const [status, setStatus] = useState<TrackingStatus>("watching");

  return (
    <div className="ams-add-form">
      <input
        className="ams-search-input"
        placeholder="اسم الأنمي أو المانجا"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <input
        className="ams-search-input"
        placeholder="رابط صورة الغلاف (اختياري)"
        value={cover}
        onChange={(e) => setCover(e.target.value)}
      />
      <div className="ams-add-row">
        <input
          className="ams-search-input"
          placeholder="إجمالي الحلقات"
          type="number"
          value={total}
          onChange={(e) => setTotal(e.target.value)}
        />
        <select
          className="ams-search-input"
          value={status}
          onChange={(e) => setStatus(e.target.value as TrackingStatus)}
        >
          <option value="watching">أشاهد الآن</option>
          <option value="planned">لاحقاً</option>
          <option value="completed">مكتمل</option>
          <option value="dropped">متوقف</option>
        </select>
      </div>
      <button
        className="ams-ext-btn ams-ext-primary"
        onClick={() => {
          if (!title.trim()) return;
          onAdd({
            id: Date.now(),
            title: title.trim(),
            cover: cover.trim(),
            status,
            progress: 0,
            total: total ? Number(total) : null,
          });
        }}
      >
        حفظ في القائمة
      </button>
    </div>
  );
}
