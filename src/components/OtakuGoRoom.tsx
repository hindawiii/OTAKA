import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
  BookOpen,
  Compass,
  Palette,
  Languages,
  MessageSquare,
  BarChart3,
  ListChecks,
  HelpCircle,
  ShieldCheck,
  Users,
  Pencil,
  Image as ImageIcon,
  Target,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ArenaSectionIcon } from "./SectionIcons";
import { AppShellBottomNav, AppShellHeader } from "./shared/AppShellNav";
import LanguageRoomContent from "./rooms/LanguageRoomContent";
import WelcomeRoomContent from "./rooms/WelcomeRoomContent";
import DrawingRoomContent from "./rooms/DrawingRoomContent";
import "./otaku-go-dashboard.css";
import "./otaku-go-room.css";
import "./rooms/language-room.css";
import "./rooms/special-rooms.css";

export type RoomId = "jp" | "en" | "ar" | "welcome" | "drawing";

type RoomMeta = {
  id: RoomId;
  badgeText: string;
  Icon: LucideIcon;
  title: string;
  shortTitle: string;
  desc: string;
  statNum: string;
  statLabel: string;
  color: string;
  colorAlt: string;
  tabs: { Icon: LucideIcon; label: string }[];
};

export const ROOMS: Record<RoomId, RoomMeta> = {
  jp: {
    id: "jp",
    badgeText: "あ",
    Icon: BookOpen,
    title: "تعلم اليابانية",
    shortTitle: "اليابانية",
    desc: "هيراغانا · كاتاكانا · أرقام · جسيمات وقواعد N5",
    statNum: "89",
    statLabel: "متعلم",
    color: "#E74C3C",
    colorAlt: "#C0392B",
    tabs: [
      { Icon: Languages, label: "الأحرف" },
      { Icon: MessageSquare, label: "الجمل" },
      { Icon: BookOpen, label: "القواعد" },
      { Icon: BarChart3, label: "مستواي" },
    ],
  },
  en: {
    id: "en",
    badgeText: "En",
    Icon: Languages,
    title: "تعلم الإنجليزية",
    shortTitle: "الإنجليزية",
    desc: "أبجدية · صوتيات مركّبة · ضمائر · أزمنة CEFR A1-A2",
    statNum: "56",
    statLabel: "متعلم",
    color: "#3498DB",
    colorAlt: "#2980B9",
    tabs: [
      { Icon: Languages, label: "الأحرف" },
      { Icon: MessageSquare, label: "الجمل" },
      { Icon: BookOpen, label: "القواعد" },
      { Icon: BarChart3, label: "مستواي" },
    ],
  },
  ar: {
    id: "ar",
    badgeText: "ع",
    Icon: BookOpen,
    title: "العربية الفصحى",
    shortTitle: "الفصحى",
    desc: "الحروف وأشكالها · الحركات والتنوين · ضمائر ونحو",
    statNum: "43",
    statLabel: "متعلم",
    color: "#27AE60",
    colorAlt: "#1E8449",
    tabs: [
      { Icon: Languages, label: "الأحرف" },
      { Icon: MessageSquare, label: "الجمل" },
      { Icon: BookOpen, label: "القواعد" },
      { Icon: BarChart3, label: "مستواي" },
    ],
  },
  welcome: {
    id: "welcome",
    badgeText: "01",
    Icon: Compass,
    title: "استقبال الجدد",
    shortTitle: "الاستقبال",
    desc: "دليل البداية · تحديد المسار · قواعد الساحة · نظرة عامة",
    statNum: "124",
    statLabel: "نشط",
    color: "#FF6B6B",
    colorAlt: "#FF8E8E",
    tabs: [
      { Icon: ListChecks, label: "الدليل" },
      { Icon: HelpCircle, label: "المسار" },
      { Icon: ShieldCheck, label: "القواعد" },
      { Icon: Users, label: "المجتمع" },
    ],
  },
  drawing: {
    id: "drawing",
    badgeText: "Art",
    Icon: Palette,
    title: "تعلم الرسم",
    shortTitle: "الرسم",
    desc: "دروس الرسم · المعرض · التحديات · تتبع التقدم",
    statNum: "67",
    statLabel: "رسام",
    color: "#9B59B6",
    colorAlt: "#8E44AD",
    tabs: [
      { Icon: Pencil, label: "الدروس" },
      { Icon: ImageIcon, label: "المعرض" },
      { Icon: Target, label: "التحديات" },
      { Icon: BarChart3, label: "مستواي" },
    ],
  },
};

export default function OtakuGoRoom({ roomId }: { roomId: RoomId }) {
  const room = ROOMS[roomId];
  const [tab, setTab] = useState(0);

  if (!room) {
    return (
      <div className="ogd-root" dir="rtl" style={{ padding: 40, textAlign: "center" }}>
        <h2>الغرفة غير موجودة</h2>
        <Link to="/dashboard" className="ogr-back-btn">العودة للساحة</Link>
      </div>
    );
  }

  return (
    <div className="ogd-root ogr-root" dir="rtl">
      <AppShellHeader
        activeSection="square"
        rightSlot={
          <div className="ogd-smart-capsule">
            <Link to="/dashboard" search={{ section: "square" }} className="ogr-back" aria-label="رجوع إلى الساحة">
              <ChevronRight size={17} />
              <span>رجوع</span>
            </Link>
            <span className="ogd-capsule-sep" aria-hidden="true" />
            <span className="ogr-capsule-title">{room.shortTitle}</span>
          </div>
        }
      />

      <div className="ogd-main">
        <div className="ogr-workspace">
          <div className="ogr-workspace-main">
            <div
              className="ogr-header-card ogd-animate-in"
              style={{
                background: `linear-gradient(145deg, ${room.color}22, ${room.color}0a)`,
                borderColor: `${room.color}40`,
              }}
            >
              <div
                className="ogr-room-icon"
                style={{
                  background: `linear-gradient(135deg, ${room.color}, ${room.colorAlt})`,
                  fontSize: "1.2rem",
                  fontWeight: 900,
                }}
              >
                {room.id === "welcome" ? (
                  <ArenaSectionIcon active size={26} />
                ) : room.id === "drawing" ? (
                  <Palette size={25} />
                ) : (
                  room.badgeText
                )}
              </div>
              <div className="ogr-room-info">
                <h2 style={{ color: room.color }}>{room.title}</h2>
                <p>{room.desc}</p>
              </div>
              <div className="ogr-room-stats">
                <div className="ogr-stat-num" style={{ color: room.color }}>
                  {room.statNum}
                </div>
                <div className="ogr-stat-label">{room.statLabel}</div>
              </div>
            </div>

            <div className="ogr-tabs ogd-animate-in ogd-delay-1">
              {room.tabs.map((t, i) => {
                const TabIcon = t.Icon;
                return (
                  <button
                    key={t.label}
                    className={`ogr-tab ${tab === i ? "active" : ""}`}
                    onClick={() => setTab(i)}
                    style={
                      tab === i
                        ? {
                            background: `linear-gradient(135deg, ${room.color}, ${room.colorAlt})`,
                            color: "#fff",
                            borderColor: "transparent",
                            boxShadow: `0 4px 15px ${room.color}4d`,
                          }
                        : undefined
                    }
                  >
                    <TabIcon size={17} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="ogr-content ogd-animate-in ogd-delay-2">
              {roomId === "jp" || roomId === "en" || roomId === "ar" ? (
                <LanguageRoomContent roomId={roomId} tab={tab} color={room.color} colorAlt={room.colorAlt} />
              ) : roomId === "welcome" ? (
                <WelcomeRoomContent tab={tab} color={room.color} colorAlt={room.colorAlt} />
              ) : (
                <DrawingRoomContent tab={tab} color={room.color} colorAlt={room.colorAlt} />
              )}
            </div>
          </div>
        </div>
      </div>

      <AppShellBottomNav activeSection="square" />
    </div>
  );
}
