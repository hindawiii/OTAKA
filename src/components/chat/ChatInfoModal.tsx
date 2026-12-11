import {
  Bell,
  BellOff,
  Copy,
  Image as ImageIcon,
  Link2,
  Pin,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  UserPlus,
  X,
} from "lucide-react";
import type {
  GroupJoinPolicy,
  GroupJoinRequest,
  GroupMember,
  GroupMeta,
} from "@/lib/group-settings";
import type { ChatMeta, ChatMsg } from "./ChatConversation";
import type { VaultTab } from "./MediaGalleryDrawer";

type ChatInfoModalProps = {
  open: boolean;
  chat: ChatMeta;
  statusText: string;
  groupMeta: GroupMeta | null;
  activeMessagesCount: number;
  activePinnedCount: number;
  mediaGalleryItems: ChatMsg[];
  linkTotalCount: number;
  starredCount: number;
  isPinned: boolean;
  isGroupAdmin: boolean;
  activePolicy: GroupJoinPolicy;
  activeInviteCode: string;
  pendingRequests: GroupJoinRequest[];
  inviteableFriends: GroupMember[];
  resolvedMembers: GroupMember[];
  invitePickerOpen: boolean;
  onToggleInvitePicker: () => void;
  onClose: () => void;
  onOpenVault: (tab: VaultTab) => void;
  onTogglePin: () => void;
  onToggleMute: () => void;
  onOpenSearch: () => void;
  onCopyGroupInvite: (mode: "link" | "code") => void;
  onRegenerateGroupCode: () => void;
  onToggleGroupPolicy: () => void;
  onApproveRequest: (req: GroupJoinRequest) => void;
  onDeclineRequest: (req: GroupJoinRequest) => void;
  onInviteFriend: (friend: GroupMember) => void;
  getSenderPalette: (name?: string, fallbackBg?: string) => { bg: string; text: string };
  formatRelativeRequestTime: (ts: number) => string;
};

export default function ChatInfoModal({
  open,
  chat,
  statusText,
  groupMeta,
  activeMessagesCount,
  activePinnedCount,
  mediaGalleryItems,
  linkTotalCount,
  starredCount,
  isPinned,
  isGroupAdmin,
  activePolicy,
  activeInviteCode,
  pendingRequests,
  inviteableFriends,
  resolvedMembers,
  invitePickerOpen,
  onToggleInvitePicker,
  onClose,
  onOpenVault,
  onTogglePin,
  onToggleMute,
  onOpenSearch,
  onCopyGroupInvite,
  onRegenerateGroupCode,
  onToggleGroupPolicy,
  onApproveRequest,
  onDeclineRequest,
  onInviteFriend,
  getSenderPalette,
  formatRelativeRequestTime,
}: ChatInfoModalProps) {
  if (!open) return null;

  return (
    <div className="ogc-confirm-backdrop" onClick={onClose}>
      <div
        className="ogc-profile-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="معلومات المحادثة"
      >
        <div className="ogc-modal-topbar">
          <span className="ogc-modal-topbar-label">
            {chat.isGroup ? "معلومات المجموعة" : "معلومات المحادثة"}
          </span>
          <button type="button" className="ogc-drawer-close" onClick={onClose} aria-label="إغلاق">
            <X size={18} />
          </button>
        </div>

        <div
          className="ogc-avatar big"
          style={chat.color ? { background: chat.color } : undefined}
        >
          {chat.avatar}
        </div>
        <div className="ogc-profile-title">{chat.name}</div>
        <div className="ogc-profile-sub">{statusText}</div>

        {(groupMeta?.description || chat.description) && (
          <p className="ogc-profile-desc">{groupMeta?.description || chat.description}</p>
        )}

        <div className="ogc-profile-stats">
          <div>
            <strong>{activeMessagesCount}</strong>
            <span>الرسائل</span>
          </div>
          <div>
            <strong>{chat.isGroup ? resolvedMembers.length : activePinnedCount}</strong>
            <span>{chat.isGroup ? "الأعضاء" : "مثبّتة"}</span>
          </div>
          <div>
            <strong>{chat.muted ? "مكتوم" : "مفعّل"}</strong>
            <span>التنبيهات</span>
          </div>
        </div>

        <div className="ogc-profile-vault-row">
          <button type="button" onClick={() => onOpenVault("media")}>
            <ImageIcon size={15} />
            <span>الوسائط ({mediaGalleryItems.length})</span>
          </button>
          <button type="button" onClick={() => onOpenVault("links")}>
            <Link2 size={15} />
            <span>الروابط ({linkTotalCount})</span>
          </button>
          <button type="button" onClick={() => onOpenVault("starred")}>
            <Star size={15} />
            <span>المفضلة ({starredCount})</span>
          </button>
          <button type="button" onClick={() => onOpenVault("pinned")}>
            <Pin size={15} />
            <span>المثبّتة ({activePinnedCount})</span>
          </button>
        </div>

        {mediaGalleryItems.length > 0 && (
          <div className="ogc-recent-media-strip">
            {mediaGalleryItems.slice(-6).map((m) => (
              <button
                key={m.id}
                type="button"
                className="ogc-recent-media-thumb"
                onClick={() => onOpenVault("media")}
              >
                <img src={m.image?.dataUrl} alt={m.text || "صورة"} />
              </button>
            ))}
          </div>
        )}

        <div className="ogc-profile-quick">
          <button type="button" onClick={onTogglePin}>
            <Pin size={15} />
            <span>{isPinned ? "إلغاء التثبيت" : "تثبيت"}</span>
          </button>
          <button type="button" onClick={onToggleMute}>
            {chat.muted ? <Bell size={15} /> : <BellOff size={15} />}
            <span>{chat.muted ? "إلغاء الكتم" : "كتم"}</span>
          </button>
          <button type="button" onClick={onOpenSearch}>
            <Search size={15} />
            <span>بحث</span>
          </button>
        </div>

        {chat.isGroup && (
          <div className="ogc-group-manage">
            <div className="ogc-manage-card">
              <div className="ogc-manage-head">
                <span>دعوة الأصدقاء والانضمام</span>
                <span className={`ogc-policy-pill ${activePolicy}`}>
                  <ShieldCheck size={12} />
                  {activePolicy === "approval" ? "قبول ذكي" : "مباشر"}
                </span>
              </div>

              {activeInviteCode && (
                <div className="ogc-invite-box">
                  <code>{activeInviteCode}</code>
                  <div className="ogc-invite-btns">
                    <button type="button" onClick={() => onCopyGroupInvite("link")}>
                      <Link2 size={14} />
                      <span>نسخ الرابط</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopyGroupInvite("code")}
                      aria-label="نسخ الرمز"
                    >
                      <Copy size={14} />
                    </button>
                    {isGroupAdmin && (
                      <button
                        type="button"
                        onClick={onRegenerateGroupCode}
                        aria-label="تجديد الرمز"
                        title="تجديد الرمز"
                      >
                        <RefreshCw size={14} />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {isGroupAdmin && (
                <label className="ogc-policy-toggle">
                  <span>تفعيل القبول الذكي (موافقة المشرف عند الانضمام)</span>
                  <input
                    type="checkbox"
                    checked={activePolicy === "approval"}
                    onChange={onToggleGroupPolicy}
                  />
                  <span className={`ogc-switch ${activePolicy === "approval" ? "on" : ""}`} />
                </label>
              )}
            </div>

            {isGroupAdmin && pendingRequests.length > 0 && (
              <div className="ogc-manage-card ogc-requests-card">
                <div className="ogc-manage-head">
                  <span>طلبات الانضمام ({pendingRequests.length})</span>
                </div>
                <div className="ogc-requests-list">
                  {pendingRequests.map((req) => (
                    <div key={req.id} className="ogc-request-row">
                      <div
                        className="ogc-member-avatar"
                        style={{ background: getSenderPalette(req.name).bg }}
                      >
                        {req.avatar}
                      </div>
                      <div className="ogc-request-info">
                        <div className="ogc-member-name">
                          {req.name}
                          <small>{formatRelativeRequestTime(req.requestedAt)}</small>
                        </div>
                        {req.note && <div className="ogc-request-note">{req.note}</div>}
                      </div>
                      <div className="ogc-request-actions">
                        <button
                          type="button"
                          className="approve"
                          onClick={() => onApproveRequest(req)}
                          aria-label={`قبول ${req.name}`}
                        >
                          قبول
                        </button>
                        <button
                          type="button"
                          className="decline"
                          onClick={() => onDeclineRequest(req)}
                          aria-label={`رفض ${req.name}`}
                        >
                          رفض
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="ogc-manage-card">
              <div className="ogc-manage-head">
                <span>الأعضاء ({resolvedMembers.length})</span>
                {isGroupAdmin && inviteableFriends.length > 0 && (
                  <button
                    type="button"
                    className="ogc-add-friend-btn"
                    onClick={onToggleInvitePicker}
                  >
                    <UserPlus size={13} />
                    <span>{invitePickerOpen ? "إغلاق" : "إضافة صديق"}</span>
                  </button>
                )}
              </div>

              {invitePickerOpen && inviteableFriends.length > 0 && (
                <div className="ogc-friend-chips">
                  {inviteableFriends.map((f) => (
                    <button
                      key={f.name}
                      type="button"
                      className="ogc-friend-chip"
                      onClick={() => onInviteFriend(f)}
                    >
                      <span
                        className="ogc-chip-av"
                        style={f.color ? { background: f.color } : undefined}
                      >
                        {f.avatar}
                      </span>
                      <span>+ {f.name}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="ogc-members">
                {resolvedMembers.map((m, i) => (
                  <div key={i} className="ogc-member">
                    <div
                      className="ogc-member-avatar"
                      style={{ background: m.color || getSenderPalette(m.name).bg }}
                    >
                      {m.avatar}
                    </div>
                    <div className="ogc-member-meta">
                      <div className="ogc-member-name">{m.name}</div>
                      {m.role && <div className="ogc-member-role">{m.role}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
