import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  Briefcase,
  Check,
  Clock,
  Copy,
  Eye,
  Heart,
  Languages,
  Link2,
  Lock,
  MapPin,
  MessageSquare,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Tv,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { RelationshipRecord, SocialUserProfile } from "../../lib/social-graph";
import { PinnedQuotesCarousel, getAdaptiveChipTier } from "./TopFavoritesShowcase";

type FriendProfileSheetProps = {
  profile: SocialUserProfile | null;
  relationship: RelationshipRecord;
  isSelfPreview?: boolean;
  previewFriends?: SocialUserProfile[];
  onOpenPrivacy?: () => void;
  onClose: () => void;
  onAddFriend: (targetId: string) => void;
  onCancelRequest: (targetId: string) => void;
  onUnfriend: (targetId: string, alsoUnfollow: boolean) => void;
  onToggleFollow: (targetId: string) => void;
  onMessage: (profile: SocialUserProfile) => void;
};

type PreviewPerspective = "public" | "friend";

export default function FriendProfileSheet({
  profile,
  relationship,
  isSelfPreview = false,
  previewFriends = [],
  onOpenPrivacy,
  onClose,
  onAddFriend,
  onCancelRequest,
  onUnfriend,
  onToggleFollow,
  onMessage,
}: FriendProfileSheetProps) {
  const [unfriendConfirm, setUnfriendConfirm] = useState(false);
  const [copiedField, setCopiedField] = useState<"handle" | "link" | null>(null);
  const [subTab, setSubTab] = useState<"overview" | "friends" | "badges">("overview");
  const [previewRole, setPreviewRole] = useState<PreviewPerspective>("public");
  const [autoCoverSlide, setAutoCoverSlide] = useState<0 | 1>(0);
  const [previewActionHint, setPreviewActionHint] = useState<string | null>(null);

  useEffect(() => {
    setUnfriendConfirm(false);
    setCopiedField(null);
    setSubTab("overview");
    setPreviewRole("public");
    setAutoCoverSlide(0);
    setPreviewActionHint(null);
  }, [profile?.id, isSelfPreview]);

  useEffect(() => {
    if (!previewActionHint) return;
    const timer = window.setTimeout(() => setPreviewActionHint(null), 3200);
    return () => window.clearTimeout(timer);
  }, [previewActionHint]);

  useEffect(() => {
    if (
      !profile ||
      profile.coverMode !== "auto" ||
      (!profile.coverPrimary && !profile.coverSecondary)
    ) {
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setAutoCoverSlide((prev) => (prev === 0 ? 1 : 0));
    }, 6000);
    return () => window.clearInterval(timer);
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [profile, onClose]);

  if (!profile) return null;

  const initial = profile.name.trim()[0]?.toUpperCase() || "أ";
  const shareUrl = `https://otaka.app/u/${profile.handle.replace(/^@/, "")}`;

  const copyText = async (field: "handle" | "link", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1600);
    } catch {
      /* ignore clipboard unavailability */
    }
  };

  // Resolve privacy matrix cleanly for either real visitor relationship or self-preview sandbox
  const priv = profile.privacy ?? {
    locationPresenceVisibility: "friends",
    showOnlineStatus: true,
    allowMessagesFrom: "everyone",
  };

  const viewerIsFriend = isSelfPreview
    ? previewRole === "friend"
    : relationship.friendship === "friends";

  const canSeePresenceLocation =
    priv.locationPresenceVisibility === "public" ||
    (priv.locationPresenceVisibility === "friends" && viewerIsFriend);

  const canSeeOnlineDot = (priv.showOnlineStatus ?? true) && canSeePresenceLocation;

  const canMessageVisitor =
    (priv.allowMessagesFrom ?? "everyone") === "everyone" || viewerIsFriend;

  const presenceScopeLabel =
    priv.locationPresenceVisibility === "public"
      ? "عام للجميع"
      : priv.locationPresenceVisibility === "friends"
        ? "الأصدقاء فقط"
        : "مخفي تماماً";

  const pinnedQuotes = profile.pinnedQuotes ?? [];
  const simulatedRelationship: RelationshipRecord = isSelfPreview
    ? previewRole === "friend"
      ? { friendship: "friends", following: true }
      : { friendship: "none", following: false }
    : relationship;

  const isDual =
    profile.coverMode === "dual" ||
    (!profile.coverMode && Boolean(profile.coverSecondary));
  const isAuto = profile.coverMode === "auto";

  const modal = (
    <div
      className="ogd-fullscreen-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`ملف ${profile.name}`}
      dir="rtl"
    >
      <div className="ogd-fs-head">
        <div className="ogd-fs-title">
          {isSelfPreview ? <Eye size={19} /> : <Users size={19} />}
          <h3>{isSelfPreview ? "معاينة كزائر" : profile.name}</h3>
        </div>
        <button type="button" className="ogd-fs-close" onClick={onClose} aria-label="إغلاق">
          <X size={19} />
        </button>
      </div>

      <div className="ogd-fs-body ogd-visitor-body">
        {isSelfPreview && (
          <div className="ogd-visitor-banner-note" aria-label="لوحة وضع المعاينة">
            <div className="ogd-visitor-sandbox-top">
              <div className="ogd-visitor-note-copy">
                <Shield size={15} />
                <span>أنت الآن في وضع المعاينة — هكذا يظهر ملفك للآخرين</span>
              </div>
              {onOpenPrivacy && (
                <button
                  type="button"
                  className="ogd-visitor-manage-btn"
                  onClick={onOpenPrivacy}
                >
                  <SlidersHorizontal size={13} />
                  <span>تعديل الخصوصية</span>
                </button>
              )}
            </div>

            <div className="ogd-visitor-role-switch" role="tablist" aria-label="منظور المعاينة">
              <button
                type="button"
                role="tab"
                aria-selected={previewRole === "public"}
                className={previewRole === "public" ? "active" : ""}
                onClick={() => {
                  setPreviewRole("public");
                  setPreviewActionHint(null);
                }}
              >
                زائر عام (غير صديق)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewRole === "friend"}
                className={previewRole === "friend" ? "active" : ""}
                onClick={() => {
                  setPreviewRole("friend");
                  setPreviewActionHint(null);
                }}
              >
                كصديق مضاف
              </button>
            </div>

            <div className="ogd-visitor-diag-strip">
              <span className={`ogd-visitor-diag-item ${canSeePresenceLocation ? "is-open" : "is-locked"}`}>
                التواجد والموقع: <strong>{canSeePresenceLocation ? "ظاهر" : `مخفي (${presenceScopeLabel})`}</strong>
              </span>
              <span className="ogd-cap-dot" aria-hidden="true">·</span>
              <span className={`ogd-visitor-diag-item ${canSeeOnlineDot ? "is-open" : "is-locked"}`}>
                متصل الآن: <strong>{canSeeOnlineDot ? "ظاهر" : "مخفي"}</strong>
              </span>
              <span className="ogd-cap-dot" aria-hidden="true">·</span>
              <span className={`ogd-visitor-diag-item ${canMessageVisitor ? "is-open" : "is-locked"}`}>
                المراسلة: <strong>{canMessageVisitor ? "متاحة" : "للأصدقاء فقط"}</strong>
              </span>
            </div>
          </div>
        )}

        <div className="ogd-profile-header">
          <div
            className={`ogd-profile-banner ${
              isDual ? "is-dual" : isAuto ? "is-auto" : "is-single"
            }`}
          >
            {isAuto ? (
              <>
                <div
                  className={`ogd-banner-pane ogd-auto-layer ${
                    autoCoverSlide === 0 || !profile.coverSecondary ? "visible" : ""
                  }`}
                  style={
                    profile.coverPrimary
                      ? { backgroundImage: `url(${profile.coverPrimary})` }
                      : undefined
                  }
                />
                <div
                  className={`ogd-banner-pane ogd-banner-pane--secondary ogd-auto-layer ${
                    autoCoverSlide === 1 && profile.coverSecondary ? "visible" : ""
                  }`}
                  style={
                    profile.coverSecondary
                      ? { backgroundImage: `url(${profile.coverSecondary})` }
                      : undefined
                  }
                />
              </>
            ) : (
              <>
                <div
                  className="ogd-banner-pane"
                  style={
                    profile.coverPrimary
                      ? { backgroundImage: `url(${profile.coverPrimary})` }
                      : undefined
                  }
                />
                {isDual && (
                  <>
                    <span className="ogd-banner-divider" aria-hidden="true" />
                    <div
                      className="ogd-banner-pane ogd-banner-pane--secondary"
                      style={
                        profile.coverSecondary
                          ? { backgroundImage: `url(${profile.coverSecondary})` }
                          : undefined
                      }
                    />
                  </>
                )}
              </>
            )}
          </div>

          <div className="ogd-profile-hero-body">
            {canSeePresenceLocation && profile.quickNote && (
              <div className="ogd-quick-note-bubble">
                <span>{profile.quickNote}</span>
              </div>
            )}

            <div className="ogd-avatar-ring-wrap">
              <div
                className="ogd-avatar-large"
                style={
                  profile.avatar
                    ? {
                        backgroundImage: `url(${profile.avatar})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        color: "transparent",
                      }
                    : { background: profile.color, color: "#08121a" }
                }
              >
                {!profile.avatar && initial}
              </div>
            </div>

            <div className="ogd-profile-name">{profile.name}</div>
            {profile.title && <div className="ogd-profile-custom-title">{profile.title}</div>}

            <div className="ogd-profile-handle">
              {canSeeOnlineDot && (
                <>
                  <span
                    className="ogd-status-dot"
                    style={{
                      background: profile.socialStatusColor,
                      boxShadow: `0 0 8px ${profile.socialStatusColor}`,
                    }}
                    aria-hidden="true"
                  />
                  <span>{profile.socialStatusLabel}</span>
                  <span>·</span>
                </>
              )}
              <span dir="ltr">{profile.handle}</span>
              <button
                type="button"
                className="ogd-copy-inline-btn"
                onClick={() => void copyText("handle", profile.handle)}
                aria-label="نسخ اسم المستخدم"
              >
                {copiedField === "handle" ? <Check size={13} /> : <Copy size={13} />}
              </button>
            </div>

            <div className="ogd-social-capsule-bar tabular-nums">
              <span className="ogd-social-cap-item">
                <strong>{profile.friendsCount}</strong> صديق
              </span>
              <span className="ogd-cap-dot" aria-hidden="true">
                ·
              </span>
              <span className="ogd-social-cap-item">
                <strong>
                  {profile.followersCount + (!isSelfPreview && relationship.following ? 1 : 0)}
                </strong>{" "}
                متابِع
              </span>
              <span className="ogd-cap-dot" aria-hidden="true">
                ·
              </span>
              <span className="ogd-social-cap-item">
                <strong>{profile.followingCount}</strong> يتابعه
              </span>
              <span className="ogd-cap-dot" aria-hidden="true">
                ·
              </span>
              <span className="ogd-social-cap-xp">{profile.xp} XP</span>
            </div>

            {profile.mutualFriends > 0 && (
              <div className="ogd-profile-rank">
                <Users size={14} />
                <span className="tabular-nums">{profile.mutualFriends} أصدقاء مشتركين</span>
              </div>
            )}

            {profile.bio && (
              <div className="ogd-bio-box">
                <p>{profile.bio}</p>
              </div>
            )}

            {/* Visitor Interaction Actions */}
            <div className="ogd-visitor-actions">
              {simulatedRelationship.friendship === "none" && (
                <button
                  type="button"
                  className={`ogd-visitor-btn primary ${isSelfPreview ? "is-preview-btn" : ""}`}
                  onClick={() => {
                    if (isSelfPreview) {
                      setPreviewActionHint(
                        "وضع المعاينة: يضغط الزائر هنا لإرسال طلب صداقة ومتابعة نشاطك.",
                      );
                      return;
                    }
                    onAddFriend(profile.id);
                  }}
                >
                  <UserPlus size={16} />
                  <span>إضافة صديق</span>
                </button>
              )}

              {simulatedRelationship.friendship === "pending_sent" && (
                <button
                  type="button"
                  className="ogd-visitor-btn secondary"
                  onClick={() => onCancelRequest(profile.id)}
                >
                  <Clock size={16} />
                  <span>تم إرسال الطلب</span>
                </button>
              )}

              {simulatedRelationship.friendship === "friends" && (
                <button
                  type="button"
                  className={`ogd-visitor-btn friends ${isSelfPreview ? "is-preview-btn" : ""}`}
                  onClick={() => {
                    if (isSelfPreview) {
                      setPreviewActionHint(
                        "وضع المعاينة: يرى أصدقاؤك المضافون هذه الشارة مع خيار إدارة الصداقة.",
                      );
                      return;
                    }
                    setUnfriendConfirm(true);
                  }}
                >
                  <UserCheck size={16} />
                  <span>أصدقاء</span>
                </button>
              )}

              <button
                type="button"
                className={`ogd-visitor-btn ${simulatedRelationship.following ? "following" : "secondary"} ${isSelfPreview ? "is-preview-btn" : ""}`}
                onClick={() => {
                  if (isSelfPreview) {
                    setPreviewActionHint(
                      simulatedRelationship.following
                        ? "وضع المعاينة: يظهر للصديق أنه يتابعك ويمكنه إلغاء المتابعة."
                        : "وضع المعاينة: يتيح للزوار متابعة منشوراتك وتقييماتك.",
                    );
                    return;
                  }
                  onToggleFollow(profile.id);
                }}
              >
                {simulatedRelationship.following ? <Check size={16} /> : <Users size={16} />}
                <span>{simulatedRelationship.following ? "تتابعه" : "متابعة"}</span>
              </button>

              {canMessageVisitor ? (
                <button
                  type="button"
                  className={`ogd-visitor-btn message ${isSelfPreview ? "is-preview-btn" : ""}`}
                  onClick={() => {
                    if (isSelfPreview) {
                      setPreviewActionHint(
                        "وضع المعاينة: يمكن لهذا الزائر بدء محادثة مباشرة معك حسب إعداداتك.",
                      );
                      return;
                    }
                    onClose();
                    onMessage(profile);
                  }}
                >
                  <MessageSquare size={16} />
                  <span>مراسلة</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="ogd-visitor-btn locked-msg"
                  onClick={() => {
                    setPreviewActionHint(
                      isSelfPreview
                        ? "وضع المعاينة: زر المراسلة مقفل عن غير الأصدقاء حسب إعداد «من يمكنه مراسلتك»."
                        : `يقصر ${profile.name} المراسلات المباشرة على الأصدقاء فقط.`,
                    );
                  }}
                >
                  <Lock size={15} />
                  <span>للأصدقاء فقط</span>
                </button>
              )}

              <button
                type="button"
                className="ogd-visitor-btn icon-only"
                onClick={() => void copyText("link", shareUrl)}
                aria-label="نسخ رابط الملف"
                title="نسخ رابط الملف"
              >
                {copiedField === "link" ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>

            {previewActionHint && (
              <div className="ogd-visitor-action-toast" role="status">
                {previewActionHint}
              </div>
            )}

            {!isSelfPreview && relationship.friendship === "pending_sent" && relationship.following && (
              <p className="ogd-follow-auto-hint">
                تمت متابعة {profile.name} تلقائياً مع طلب الصداقة — يمكنك الضغط على «تتابعه» لإلغاء
                المتابعة.
              </p>
            )}

            {unfriendConfirm && (
              <div className="ogd-unfriend-prompt" role="alertdialog" aria-label="تأكيد إلغاء الصداقة">
                <div className="ogd-unfriend-title">
                  <UserMinus size={17} />
                  <span>هل تريد إلغاء صداقة {profile.name}؟</span>
                </div>
                <p>يمكنك اختيار إلغاء المتابعة أيضاً أو الاستمرار بمتابعة منشوراته.</p>
                <div className="ogd-unfriend-choices">
                  <button
                    type="button"
                    className="danger"
                    onClick={() => {
                      onUnfriend(profile.id, true);
                      setUnfriendConfirm(false);
                    }}
                  >
                    إلغاء الصداقة وإلغاء المتابعة
                  </button>
                  <button
                    type="button"
                    className="neutral"
                    onClick={() => {
                      onUnfriend(profile.id, false);
                      setUnfriendConfirm(false);
                    }}
                  >
                    إلغاء الصداقة فقط (تبقى المتابعة)
                  </button>
                  <button
                    type="button"
                    className="cancel"
                    onClick={() => setUnfriendConfirm(false)}
                  >
                    تراجع
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="ogd-fb-tabs" role="tablist" aria-label="أقسام ملف العضو">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "overview"}
            className={`ogd-fb-tab ${subTab === "overview" ? "active" : ""}`}
            onClick={() => setSubTab("overview")}
          >
            نظرة عامة
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "friends"}
            className={`ogd-fb-tab ${subTab === "friends" ? "active" : ""}`}
            onClick={() => setSubTab("friends")}
          >
            الأصدقاء ({profile.friendsCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "badges"}
            className={`ogd-fb-tab ${subTab === "badges" ? "active" : ""}`}
            onClick={() => setSubTab("badges")}
          >
            الأنمي والشارات
          </button>
        </div>

        {subTab === "overview" && (
          <>
            <div className="ogd-details-card">
              <div className="ogd-details-head">
                <h3>التفاصيل الشخصية</h3>
              </div>

              <div className="ogd-details-list">
                <div className="ogd-details-row">
                  <span className="ogd-details-ico">
                    <Award size={16} />
                  </span>
                  <div className="ogd-details-row-copy">
                    <span className="ogd-details-row-label">الرتبة</span>
                    <strong className="ogd-details-row-value">
                      {profile.rankTitle || "عضو متفاعل"} ·{" "}
                      <span className="tabular-nums">{profile.xp} XP</span>
                    </strong>
                  </div>
                </div>

                {profile.title && (
                  <div className="ogd-details-row">
                    <span className="ogd-details-ico">
                      <Briefcase size={16} />
                    </span>
                    <div className="ogd-details-row-copy">
                      <span className="ogd-details-row-label">اللقب</span>
                      <strong className="ogd-details-row-value">{profile.title}</strong>
                    </div>
                  </div>
                )}

                {canSeePresenceLocation && (
                  <div className="ogd-details-row">
                    <span className="ogd-details-ico">
                      <Heart size={16} />
                    </span>
                    <div className="ogd-details-row-copy">
                      <span className="ogd-details-row-label">الحالة الاجتماعية</span>
                      <strong className="ogd-details-row-value">{profile.socialStatusLabel}</strong>
                    </div>
                  </div>
                )}

                <div className="ogd-details-row">
                  <span className="ogd-details-ico">
                    <Languages size={16} />
                  </span>
                  <div className="ogd-details-row-copy">
                    <span className="ogd-details-row-label">اللغات</span>
                    <strong className="ogd-details-row-value">
                      {profile.languages.join(" · ") || "العربية"}
                    </strong>
                  </div>
                </div>

                {profile.interests && (
                  <div className="ogd-details-row">
                    <span className="ogd-details-ico">
                      <Sparkles size={16} />
                    </span>
                    <div className="ogd-details-row-copy">
                      <span className="ogd-details-row-label">الاهتمامات</span>
                      <strong className="ogd-details-row-value">{profile.interests}</strong>
                    </div>
                  </div>
                )}

                {canSeePresenceLocation && profile.city && (
                  <div className="ogd-details-row">
                    <span className="ogd-details-ico">
                      <MapPin size={16} />
                    </span>
                    <div className="ogd-details-row-copy">
                      <span className="ogd-details-row-label">المدينة / النادي</span>
                      <strong className="ogd-details-row-value">{profile.city}</strong>
                    </div>
                  </div>
                )}

                {isSelfPreview && !canSeePresenceLocation && (
                  <div className="ogd-visitor-inline-note">
                    <Lock size={14} />
                    <span>
                      الحالة الاجتماعية والمدينة مخفية في هذا المنظور ({presenceScopeLabel}).
                    </span>
                    {onOpenPrivacy && (
                      <button type="button" onClick={onOpenPrivacy}>
                        تعديل
                      </button>
                    )}
                  </div>
                )}

                <div className="ogd-details-row">
                  <span className="ogd-details-ico">
                    <Link2 size={16} />
                  </span>
                  <div className="ogd-details-row-copy">
                    <span className="ogd-details-row-label">رابط الملف</span>
                    <span className="ogd-details-link-text" dir="ltr">
                      {shareUrl}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="ogd-copy-inline-btn"
                    onClick={() => void copyText("link", shareUrl)}
                    aria-label="نسخ رابط الملف"
                  >
                    {copiedField === "link" ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="ogd-top3-grid">
              <div className="ogd-top3-card">
                <div className="ogd-top3-title">
                  <Tv size={15} />
                  <span>أفضل الأنميات</span>
                  <span className="ogd-fav-mini-count tabular-nums">
                    {profile.topAnime.length}
                  </span>
                </div>
                <ul className="ogd-fav-flow">
                  {profile.topAnime.map((title, idx) => (
                    <li
                      key={`vis-an-${title}-${idx}`}
                      className={`ogd-fav-chip ${getAdaptiveChipTier(title)}`}
                    >
                      <span className="ogd-top3-rank tabular-nums">#{idx + 1}</span>
                      <span className="ogd-fav-chip-name">{title}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="ogd-top3-card">
                <div className="ogd-top3-title">
                  <UserCheck size={15} />
                  <span>أفضل الشخصيات</span>
                  <span className="ogd-fav-mini-count tabular-nums">
                    {profile.topCharacters.length}
                  </span>
                </div>
                <ul className="ogd-fav-flow">
                  {profile.topCharacters.map((name, idx) => (
                    <li
                      key={`vis-ch-${name}-${idx}`}
                      className={`ogd-fav-chip ${getAdaptiveChipTier(name)}`}
                    >
                      <span className="ogd-top3-rank tabular-nums">#{idx + 1}</span>
                      <span className="ogd-fav-chip-name">{name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <PinnedQuotesCarousel pinnedQuotes={pinnedQuotes} readOnly />
          </>
        )}

        {subTab === "friends" && (
          <div className="ogd-details-card">
            <div className="ogd-details-head">
              <h3>شبكة الأصدقاء</h3>
              <span className="ogd-fav-mini-count tabular-nums">{profile.friendsCount} صديق</span>
            </div>

            {isSelfPreview && previewFriends.length > 0 ? (
              <div className="ogd-fb-friends-grid">
                {previewFriends.map((friend) => {
                  const fInitial = friend.name.trim()[0]?.toUpperCase() || "أ";
                  return (
                    <div key={`prev-fr-${friend.id}`} className="ogd-friend-tile is-static">
                      <div className="ogd-friend-tile-av-wrap">
                        <div
                          className="ogd-friend-tile-av"
                          style={
                            friend.avatar
                              ? {
                                  backgroundImage: `url(${friend.avatar})`,
                                  color: "transparent",
                                }
                              : { background: friend.color }
                          }
                        >
                          {!friend.avatar && fInitial}
                        </div>
                        {friend.online && <span className="ogd-friend-online-dot" />}
                      </div>
                      <div className="ogd-friend-tile-copy">
                        <strong className="ogd-friend-tile-name">{friend.name}</strong>
                        <small className="ogd-friend-tile-sub">{friend.title}</small>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="ogd-visitor-tab-note">
                {profile.mutualFriends > 0
                  ? `يجمعكما ${profile.mutualFriends} أصدقاء مشتركين داخل مجتمع OTAKA من أصل ${profile.friendsCount} صديقاً.`
                  : `يتواصل ${profile.name} مع ${profile.friendsCount} صديقاً ويحظى بمتابعة ${profile.followersCount} عضواً.`}
              </p>
            )}
          </div>
        )}

        {subTab === "badges" && (
          <div className="ogd-level-progress-card">
            <div className="ogd-level-top">
              <div>
                <span className="ogd-level-kicker">نشاط العضو والشارات</span>
                <strong className="ogd-level-rank">{profile.rankTitle || "عضو OTAKA"}</strong>
              </div>
              <span className="ogd-level-xp-pill tabular-nums">{profile.xp} XP</span>
            </div>
            <div className="ogd-level-stats-inline tabular-nums">
              <span>
                <strong>{profile.listSummary?.watching ?? 0}</strong> متابعة
              </span>
              <span>
                <strong>{profile.listSummary?.completed ?? 0}</strong> مكتمل
              </span>
              <span>
                <strong>
                  {profile.badgesSummary?.unlocked ?? 2}/{profile.badgesSummary?.total ?? 8}
                </strong>{" "}
                الأوسمة
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modal, document.body) : null;
}
