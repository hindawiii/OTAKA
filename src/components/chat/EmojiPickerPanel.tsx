import { useCallback, useMemo, useState } from "react";
import { X } from "lucide-react";

const RECENT_EMOJIS_KEY = "ogd:recent-emojis:v1";
const DEFAULT_RECENTS = ["❤️", "🔥", "😂", "✨", "🤩", "👍", "😭", "🌸", "⚡", "🙏"];

type EmojiCategory = {
  id: string;
  label: string;
  icon: string;
  emojis: string[];
};

const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: "faces",
    label: "الوجوه",
    icon: "😊",
    emojis: [
      "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣",
      "😊", "😇", "🙂", "😉", "😌", "😍", "🥰", "😘",
      "😋", "😜", "🤪", "🤩", "🥳", "😏", "😎", "🤓",
      "🤔", "🤫", "🤭", "😮", "😲", "😳", "🥺", "😢",
      "😭", "😤", "😠", "🤯", "😴", "😵", "🫠", "🫡",
    ],
  },
  {
    id: "hearts",
    label: "المشاعر",
    icon: "❤️",
    emojis: [
      "❤️", "🩷", "🧡", "💛", "💚", "🩵", "💙", "💜",
      "🖤", "🤍", "💖", "💗", "💓", "💞", "💕", "💘",
      "💝", "❤️‍🔥", "🫶", "🤝", "🫂", "💋", "💯", "💢",
      "💥", "💫", "💦", "💨", "💤", "💭", "🗯️", "💬",
    ],
  },
  {
    id: "gestures",
    label: "الإيماءات",
    icon: "👍",
    emojis: [
      "👍", "👎", "👌", "🤌", "🤏", "✌️", "🤞", "🫰",
      "🤟", "🤘", "🤙", "👋", "🤚", "🖐️", "✋", "👏",
      "🙌", "🫶", "🙏", "💪", "🫵", "👆", "👇", "👈",
      "👉", "🫡", "✍️", "🤳", "👀", "👁️", "🧠", "👑",
    ],
  },
  {
    id: "anime",
    label: "الأنمي",
    icon: "🌸",
    emojis: [
      "🌸", "🌺", "🌹", "🌷", "🌙", "⭐", "🌟", "✨",
      "⚡", "🔥", "🌊", "❄️", "🌈", "☄️", "⛩️", "🗾",
      "🏯", "🥷", "⚔️", "🛡️", "🪄", "🔮", "🧿", "🎭",
      "🦊", "🐱", "🐉", "🦋", "🦅", "🐾", "🍣", "🍜",
      "🍡", "🍙", "🍵", "🧋", "🍱", "🎂", "🍰", "🍫",
    ],
  },
  {
    id: "fun",
    label: "الألعاب",
    icon: "🎮",
    emojis: [
      "🎮", "🕹️", "🎯", "🏆", "🥇", "🥈", "🥉", "🎖️",
      "🎨", "🖌️", "🎧", "🎵", "🎶", "🎤", "🎬", "📸",
      "📚", "📖", "✏️", "📌", "🎉", "🎊", "🎈", "🎁",
      "🚀", "🛸", "⏳", "🔔", "💡", "🔑", "💎", "✅",
    ],
  },
];

function loadRecentEmojis(): string[] {
  if (typeof window === "undefined") return DEFAULT_RECENTS;
  try {
    const raw = window.localStorage.getItem(RECENT_EMOJIS_KEY);
    if (!raw) return DEFAULT_RECENTS;
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_RECENTS;
  } catch {
    return DEFAULT_RECENTS;
  }
}

export default function EmojiPickerPanel({
  title = "الإيموجي",
  onSelect,
  onClose,
}: {
  title?: string;
  onSelect: (emoji: string) => void;
  onClose: () => void;
}) {
  const [recents, setRecents] = useState<string[]>(() => loadRecentEmojis());
  const [activeCat, setActiveCat] = useState<string>(EMOJI_CATEGORIES[0].id);

  const handlePick = useCallback(
    (emojiChar: string) => {
      const nextRecents = [emojiChar, ...recents.filter((e) => e !== emojiChar)].slice(0, 12);
      setRecents(nextRecents);
      try {
        window.localStorage.setItem(RECENT_EMOJIS_KEY, JSON.stringify(nextRecents));
      } catch {
        /* ignore storage error */
      }
      onSelect(emojiChar);
    },
    [onSelect, recents],
  );

  const visibleRecents = useMemo(() => recents.slice(0, 10), [recents]);
  const currentCategory = useMemo(
    () => EMOJI_CATEGORIES.find((c) => c.id === activeCat) ?? EMOJI_CATEGORIES[0],
    [activeCat],
  );

  return (
    <div className="ogc-emoji-panel" dir="rtl" role="region" aria-label={title}>
      <div className="ogc-emoji-panel-head">
        <span>{title}</span>
        <button
          type="button"
          className="ogc-emoji-panel-close"
          onClick={onClose}
          aria-label="إغلاق لوحة الإيموجي"
        >
          <X size={16} />
        </button>
      </div>

      <div className="ogc-emoji-recents" aria-label="الأكثر استخداماً">
        {visibleRecents.map((em) => (
          <button
            key={em}
            type="button"
            className="ogc-emoji-recent-btn"
            onClick={() => handlePick(em)}
          >
            {em}
          </button>
        ))}
      </div>

      <div className="ogc-emoji-cats" role="tablist" aria-label="تصنيفات الإيموجي">
        {EMOJI_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={activeCat === cat.id}
            className={`ogc-emoji-cat-tab ${activeCat === cat.id ? "active" : ""}`}
            onClick={() => setActiveCat(cat.id)}
          >
            <span aria-hidden="true">{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      <div className="ogc-emoji-grid-scroll">
        <div className="ogc-emoji-grid-row">
          {currentCategory.emojis.map((em) => (
            <button
              key={`${currentCategory.id}-${em}`}
              type="button"
              className="ogc-emoji-grid-btn"
              onClick={() => handlePick(em)}
            >
              {em}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
