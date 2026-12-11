import { useEffect, useState } from "react";
import { Search, Sparkles, Star, Tv } from "lucide-react";
import { fetchSeasonalAnime, type AniMedia } from "@/lib/anilist";
import {
  SectionHeader,
  ExternalButton,
  LoadingShimmer,
  ErrorState,
} from "./AnimeShared";

const PLATFORMS = [
  { name: "Crunchyroll", color: "#f47521", url: "https://www.crunchyroll.com/search?q=", mark: "CR", desc: "مكتبة كبيرة مع خطة مجانية مدعومة بالإعلانات" },
  { name: "Netflix", color: "#e50914", url: "https://www.netflix.com/search?q=", mark: "NF", desc: "أعمال حصرية ومواسم كاملة" },
  { name: "Tubi", color: "#fa382f", url: "https://tubitv.com/search/", mark: "TB", desc: "بث مجاني بإعلانات" },
  { name: "YouTube — Muse Asia", color: "#ff0000", url: "https://www.youtube.com/@MuseAsia/videos", mark: "YT", desc: "حلقات كاملة مرخّصة ومجانية" },
];

export default function WatchTab() {
  const [seasonal, setSeasonal] = useState<AniMedia[] | null>(null);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError(false);
    fetchSeasonalAnime(12)
      .then(setSeasonal)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="ams-tab-content">
      <SectionHeader
        icon={<Tv size={18} color="#e94560" />}
        title="قناة Muse Asia الرسمية"
        subtitle="حلقات مرخصة ومجانية على YouTube"
      />
      <div className="ams-yt-frame">
        <iframe
          src="https://www.youtube.com/embed/videoseries?list=PL3_dh4HFcbNuP4WlVCQQiKwTJjGLeF4yj"
          title="Muse Asia"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
      <div style={{ textAlign: "center", marginTop: "0.75rem" }}>
        <ExternalButton href="https://www.youtube.com/@MuseAsia">
          فتح القناة على YouTube
        </ExternalButton>
      </div>

      <SectionHeader
        icon={<Search size={18} color="#00d9ff" />}
        title="أين تشاهد العمل؟"
        subtitle="أدخل اسم الأنمي للبحث المباشر عبر المنصات الرسمية"
      />
      <div className="ams-search-row">
        <input
          className="ams-search-input"
          placeholder="مثال: Demon Slayer, Jujutsu Kaisen..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="ams-platforms">
        {PLATFORMS.map((p) => {
          const q = encodeURIComponent(search || "anime");
          return (
            <a
              key={p.name}
              href={search ? `${p.url}${q}` : p.url.replace(/search.*/, "")}
              target="_blank"
              rel="noopener noreferrer"
              className="ams-platform"
              style={{ borderColor: p.color }}
            >
              <div className="ams-platform-icon" style={{ background: p.color, fontSize: "0.85rem", fontWeight: 900, color: "#fff" }}>
                {p.mark}
              </div>
              <div className="ams-platform-info">
                <div className="ams-platform-name">{p.name}</div>
                <div className="ams-platform-desc">{p.desc}</div>
              </div>
              <div className="ams-platform-cta">بحث</div>
            </a>
          );
        })}
      </div>

      <SectionHeader
        icon={<Sparkles size={18} color="#f59e0b" />}
        title="أنمي الموسم الحالي"
        subtitle="بيانات محدثة من AniList حسب الشعبية"
      />
      {loading && <LoadingShimmer count={6} />}
      {error && <ErrorState onRetry={load} />}
      {seasonal && (
        <div className="ams-seasonal-grid">
          {seasonal.map((m) => (
            <a
              key={m.id}
              href={m.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ams-seasonal-card"
            >
              <img src={m.coverImage.large} alt={m.title.english || m.title.romaji} loading="lazy" />
              <div className="ams-seasonal-info">
                <div className="ams-seasonal-title">{m.title.english || m.title.romaji}</div>
                <div className="ams-seasonal-meta" style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
                  <span>{m.format} · {m.episodes ?? "?"} حلقة</span>
                  {m.averageScore != null && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                      · <Star size={10} fill="#ffd166" color="#ffd166" /> {(m.averageScore / 10).toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
