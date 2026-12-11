export type SocialStatusId = "online" | "watching" | "challenging" | "studying" | "busy";

export const SOCIAL_STATUS_OPTIONS: {
  id: SocialStatusId;
  label: string;
  color: string;
}[] = [
  { id: "online", label: "متصل الآن", color: "#22C55E" },
  { id: "watching", label: "أشاهد أنمي", color: "#4ECDC4" },
  { id: "challenging", label: "في تحدّي الساحة", color: "#FBBF24" },
  { id: "studying", label: "أدرس اليابانية", color: "#A78BFA" },
  { id: "busy", label: "مشغول حالياً", color: "#94A3B8" },
];

export type CoverMode = "single" | "dual" | "auto";

export type ProfileMediaConfig = {
  avatarUrl: string | null;
  coverPrimary: string;
  coverSecondary: string;
  coverMode: CoverMode;
};

export type TopFavoritesState = {
  anime: string[];
  characters: string[];
};

export type ProfileIdentityDetails = {
  title: string;
  quickNote: string;
  languages: string;
  interests: string;
  city: string;
};

export const OTK_PROFILE_SYNC_EVENT = "otk:profile-sync";

function emitProfileSync(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OTK_PROFILE_SYNC_EVENT));
}

const COVER_KEY = "ogd:cover";
const COVER_SECOND_KEY = "ogd:cover-2";
const COVER_MODE_KEY = "ogd:cover-mode";
const AVATAR_KEY = "ogd:avatar";
const STATUS_KEY = "ogd:social-status:v1";
const TOP_FAVORITES_KEY = "ogd:top-favorites:v1";
const DISPLAY_NAME_KEY = "ogd:display-name:v1";
const IDENTITY_KEY = "ogd:profile-identity:v1";

export const DEFAULT_IDENTITY_DETAILS: ProfileIdentityDetails = {
  title: "صائد الكانجي · متابع أنمي",
  quickNote: "",
  languages: "العربية · اليابانية N5 · الإنجليزية",
  interests: "الأنمي، المانجا، تعلم اليابانية، الرسم",
  city: "",
};

export const DEFAULT_TOP_FAVORITES: TopFavoritesState = {
  anime: ["Attack on Titan", "One Piece", "Fullmetal Alchemist"],
  characters: ["ليفاي أكرمان", "مونكي دي لوفي", "كاكاشي هاتاكي"],
};

export const POPULAR_ANIME_PRESETS = [
  "Attack on Titan",
  "One Piece",
  "Fullmetal Alchemist",
  "Naruto Shippuden",
  "Death Note",
  "Hunter x Hunter",
  "Demon Slayer",
  "Jujutsu Kaisen",
  "Vinland Saga",
  "Steins;Gate",
  "Frieren",
  "Chainsaw Man",
];

export const POPULAR_CHAR_PRESETS = [
  "ليفاي أكرمان",
  "مونكي دي لوفي",
  "كاكاشي هاتاكي",
  "إدوارد إلريك",
  "زورو",
  "غون فريكس",
  "إيتاتشي أوتشيها",
  "غوجو ساتورو",
  "فرييرين",
  "روي موستانغ",
  "تانجيرو كامادو",
  "L",
];

export function loadProfileMedia(): ProfileMediaConfig {
  if (typeof window === "undefined") {
    return { avatarUrl: null, coverPrimary: "", coverSecondary: "", coverMode: "single" };
  }
  const coverPrimary = window.localStorage.getItem(COVER_KEY) || "";
  const coverSecondary = window.localStorage.getItem(COVER_SECOND_KEY) || "";
  const savedMode = window.localStorage.getItem(COVER_MODE_KEY);
  let coverMode: CoverMode = "single";
  if (savedMode === "auto") coverMode = "auto";
  else if (savedMode === "dual" || (coverPrimary && coverSecondary && savedMode !== "single")) {
    coverMode = "dual";
  }

  return {
    avatarUrl: window.localStorage.getItem(AVATAR_KEY),
    coverPrimary,
    coverSecondary,
    coverMode,
  };
}

export function saveProfileMedia(next: ProfileMediaConfig): void {
  if (typeof window === "undefined") return;
  try {
    if (next.avatarUrl) window.localStorage.setItem(AVATAR_KEY, next.avatarUrl);
    else window.localStorage.removeItem(AVATAR_KEY);

    if (next.coverPrimary) window.localStorage.setItem(COVER_KEY, next.coverPrimary);
    else window.localStorage.removeItem(COVER_KEY);

    if (next.coverSecondary) window.localStorage.setItem(COVER_SECOND_KEY, next.coverSecondary);
    else window.localStorage.removeItem(COVER_SECOND_KEY);

    window.localStorage.setItem(COVER_MODE_KEY, next.coverMode);
    emitProfileSync();
  } catch {
    /* ignore storage quota limits */
  }
}

export function loadSocialStatus(): SocialStatusId {
  if (typeof window === "undefined") return "online";
  const raw = window.localStorage.getItem(STATUS_KEY) as SocialStatusId | null;
  return SOCIAL_STATUS_OPTIONS.some((s) => s.id === raw) ? raw! : "online";
}

export function saveSocialStatus(status: SocialStatusId): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STATUS_KEY, status);
    emitProfileSync();
  } catch {
    /* ignore */
  }
}

export function loadCustomDisplayName(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(DISPLAY_NAME_KEY) || "";
}

export function saveCustomDisplayName(name: string): void {
  if (typeof window === "undefined") return;
  try {
    const cleaned = name.trim();
    if (cleaned) window.localStorage.setItem(DISPLAY_NAME_KEY, cleaned);
    else window.localStorage.removeItem(DISPLAY_NAME_KEY);
    emitProfileSync();
  } catch {
    /* ignore */
  }
}

export function loadProfileIdentity(): ProfileIdentityDetails {
  if (typeof window === "undefined") return DEFAULT_IDENTITY_DETAILS;
  try {
    const raw = window.localStorage.getItem(IDENTITY_KEY);
    if (!raw) return DEFAULT_IDENTITY_DETAILS;
    const parsed = JSON.parse(raw) as Partial<ProfileIdentityDetails>;
    return {
      title: parsed.title ?? DEFAULT_IDENTITY_DETAILS.title,
      quickNote: parsed.quickNote ?? DEFAULT_IDENTITY_DETAILS.quickNote,
      languages: parsed.languages ?? DEFAULT_IDENTITY_DETAILS.languages,
      interests: parsed.interests ?? DEFAULT_IDENTITY_DETAILS.interests,
      city: parsed.city ?? DEFAULT_IDENTITY_DETAILS.city,
    };
  } catch {
    return DEFAULT_IDENTITY_DETAILS;
  }
}

export function saveProfileIdentity(next: ProfileIdentityDetails): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(IDENTITY_KEY, JSON.stringify(next));
    emitProfileSync();
  } catch {
    /* ignore */
  }
}

function sanitizeStringArray(arr: unknown, fallback: string[]): string[] {
  if (!Array.isArray(arr)) return fallback;
  const cleaned = arr
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
  return cleaned;
}

export function loadTopFavorites(): TopFavoritesState {
  if (typeof window === "undefined") return DEFAULT_TOP_FAVORITES;
  try {
    const raw = window.localStorage.getItem(TOP_FAVORITES_KEY);
    if (!raw) return DEFAULT_TOP_FAVORITES;
    const parsed = JSON.parse(raw) as Partial<TopFavoritesState>;
    const hasAnime = Array.isArray(parsed?.anime);
    const hasChars = Array.isArray(parsed?.characters);
    if (!hasAnime && !hasChars) return DEFAULT_TOP_FAVORITES;
    return {
      anime: hasAnime
        ? sanitizeStringArray(parsed.anime, DEFAULT_TOP_FAVORITES.anime)
        : DEFAULT_TOP_FAVORITES.anime,
      characters: hasChars
        ? sanitizeStringArray(parsed.characters, DEFAULT_TOP_FAVORITES.characters)
        : DEFAULT_TOP_FAVORITES.characters,
    };
  } catch {
    return DEFAULT_TOP_FAVORITES;
  }
}

export function saveTopFavorites(state: TopFavoritesState): void {
  if (typeof window === "undefined") return;
  try {
    const normalized: TopFavoritesState = {
      anime: sanitizeStringArray(state.anime, []),
      characters: sanitizeStringArray(state.characters, []),
    };
    window.localStorage.setItem(TOP_FAVORITES_KEY, JSON.stringify(normalized));
    emitProfileSync();
  } catch {
    /* ignore */
  }
}

export function fileToCompressedDataUrl(file: File, maxDim = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const rawUrl = String(reader.result || "");
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function computeProfileCompleteness(params: {
  hasAvatar: boolean;
  hasCover: boolean;
  hasCustomBio: boolean;
  hasPinnedQuote: boolean;
  hasTopFavorites: boolean;
  hasTracking: boolean;
}): { percent: number; completedSteps: number; totalSteps: number; nextHint: string } {
  const checks = [
    { done: params.hasAvatar, hint: "أضف صورة شخصية" },
    { done: params.hasCover, hint: "اختر غلافاً شخصياً" },
    { done: params.hasCustomBio, hint: "اكتب نبذتك الخاصة" },
    { done: params.hasTopFavorites, hint: "حدّد قائمة الأنمي والشخصيات المفضلة" },
    { done: params.hasPinnedQuote, hint: "ثبّت مقولة أنمي في ملفك" },
    { done: params.hasTracking, hint: "أضف عملاً لقائمة المتابعة" },
  ];
  const completedSteps = checks.filter((c) => c.done).length;
  const percent = Math.round((completedSteps / checks.length) * 100);
  const firstPending = checks.find((c) => !c.done);
  return {
    percent,
    completedSteps,
    totalSteps: checks.length,
    nextHint: firstPending ? firstPending.hint : "ملفك مكتمل وجاهز بالكامل",
  };
}
