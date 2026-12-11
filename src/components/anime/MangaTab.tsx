import { useEffect, useState } from "react";
import { BookOpen, Flame, Search, Star, Tag } from "lucide-react";
import { fetchTrendingManga, type AniMedia } from "@/lib/anilist";
import {
  SectionHeader,
  ExternalButton,
  LoadingShimmer,
  ErrorState,
} from "./AnimeShared";

const MANGA_PLATFORMS = [
  {
    name: "MANGA Plus by SHUEISHA",
    color: "#d32f2f",
    url: "https://mangaplus.shueisha.co.jp/",
    mark: "MP",
    desc: "أحدث الفصول مجاناً وبشكل رسمي (One Piece, JJK)",
  },
  {
    name: "VIZ Media — Shonen Jump",
    color: "#1976d2",
    url: "https://www.viz.com/shonenjump",
    mark: "VZ",
    desc: "قراءة أول وآخر الفصول مجاناً",
  },
  {
    name: "Webtoons",
    color: "#00a850",
    url: "https://www.webtoons.com/",
    mark: "WT",
    desc: "أعمال مانهوا وويبتون مجانية بالكامل",
  },
  {
    name: "ComiXology — Free",
    color: "#f57c00",
    url: "https://www.amazon.com/comixology",
    mark: "CX",
    desc: "إصدارات وفصول مختارة مجاناً",
  },
];

const GENRES = [
  { id: "", label: "الكل" },
  { id: "Action", label: "أكشن" },
  { id: "Romance", label: "رومانسي" },
  { id: "Comedy", label: "كوميدي" },
  { id: "Fantasy", label: "فانتازيا" },
  { id: "Horror", label: "رعب" },
  { id: "Sci-Fi", label: "خيال علمي" },
  { id: "Slice of Life", label: "حياة يومية" },
  { id: "Sports", label: "رياضة" },
];

export default function MangaTab() {
  const [manga, setManga] = useState<AniMedia[] | null>(null);
  const [genre, setGenre] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = (g: string) => {
    setLoading(true);
    setError(false);
    fetchTrendingManga(12, g || undefined)
      .then(setManga)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(genre);
  }, [genre]);

  return (
    <div className="ams-tab-content">
      <SectionHeader
        icon={<BookOpen size={18} color="#34d399" />}
        title="منصات القراءة الرسمية"
        subtitle="قراءة مباشرة من الناشر الأصلي"
      />
      <div className="ams-platforms">
        {MANGA_PLATFORMS.map((p) => (
          <a
            key={p.name}
            href={p.url}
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
            <div className="ams-platform-cta">فتح</div>
          </a>
        ))}
      </div>

      <SectionHeader icon={<Search size={18} color="#00d9ff" />} title="ابحث عن مانجا" />
      <div className="ams-search-row">
        <input
          className="ams-search-input"
          placeholder="مثال: One Piece, Chainsaw Man..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <ExternalButton
          href={`https://mangaplus.shueisha.co.jp/search_result?keyword=${encodeURIComponent(
            search || "manga",
          )}`}
        >
          بحث
        </ExternalButton>
      </div>

      <SectionHeader icon={<Tag size={18} color="#a78bfa" />} title="تصفّح حسب التصنيف" />
      <div className="ams-cat-bar wrap">
        {GENRES.map((g) => (
          <button
            key={g.id || "all"}
            type="button"
            className={`ams-cat-pill ${genre === g.id ? "active" : ""}`}
            onClick={() => setGenre(g.id)}
          >
            {g.label}
          </button>
        ))}
      </div>

      <SectionHeader icon={<Flame size={18} color="#f59e0b" />} title="الأكثر رواجاً" subtitle="مصدر البيانات: AniList" />
      {loading && <LoadingShimmer count={6} />}
      {error && <ErrorState onRetry={() => load(genre)} />}
      {manga && !loading && (
        <div className="ams-seasonal-grid">
          {manga.map((m) => (
            <a
              key={m.id}
              href={m.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ams-seasonal-card"
            >
              <img
                src={m.coverImage.large}
                alt={m.title.english || m.title.romaji}
                loading="lazy"
              />
              <div className="ams-seasonal-info">
                <div className="ams-seasonal-title">
                  {m.title.english || m.title.romaji}
                </div>
                <div className="ams-seasonal-meta" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span>{m.format || "MANGA"}</span>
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
