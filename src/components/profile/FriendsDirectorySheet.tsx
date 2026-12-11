import { createPortal } from "react-dom";
import { Clock, MessagesSquare, UserCheck, UserPlus, Users, X } from "lucide-react";
import {
  getRelationship,
  type SocialGraphState,
  type SocialUserProfile,
} from "@/lib/social-graph";

type FriendsDirectorySheetProps = {
  open: boolean;
  members: SocialUserProfile[];
  socialGraph: SocialGraphState;
  onClose: () => void;
  onSelectMember: (member: SocialUserProfile) => void;
  onAddFriend: (memberId: string) => void;
  onCancelRequest: (memberId: string) => void;
  onMessageMember: (member: SocialUserProfile) => void;
};

export default function FriendsDirectorySheet({
  open,
  members,
  socialGraph,
  onClose,
  onSelectMember,
  onAddFriend,
  onCancelRequest,
  onMessageMember,
}: FriendsDirectorySheetProps) {
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="ogd-fullscreen-modal"
      role="dialog"
      aria-modal="true"
      aria-label="دليل الأصدقاء وأعضاء المجتمع"
      dir="rtl"
    >
      <div className="ogd-fs-head">
        <div className="ogd-fs-title">
          <Users size={19} />
          <h3>الأصدقاء وأعضاء OTAKA</h3>
        </div>
        <button type="button" className="ogd-fs-close" onClick={onClose} aria-label="إغلاق">
          <X size={19} />
        </button>
      </div>
      <div className="ogd-fs-body">
        <div className="ogd-friends-dir-list">
          {members.map((member) => {
            const rel = getRelationship(socialGraph, member.id);
            const initial = member.name.trim()[0]?.toUpperCase() || "أ";
            return (
              <div key={`dir-${member.id}`} className="ogd-friends-dir-row">
                <button
                  type="button"
                  className="ogd-friends-dir-main"
                  onClick={() => {
                    onClose();
                    onSelectMember(member);
                  }}
                >
                  <div
                    className="ogd-friends-dir-av"
                    style={
                      member.avatar
                        ? { backgroundImage: `url(${member.avatar})`, color: "transparent" }
                        : { background: member.color }
                    }
                  >
                    {!member.avatar && initial}
                  </div>
                  <div className="ogd-friends-dir-info">
                    <strong>{member.name}</strong>
                    <small>{member.title}</small>
                  </div>
                </button>

                <div className="ogd-friends-dir-actions">
                  {rel.friendship === "friends" ? (
                    <span className="ogd-friends-badge is-friend">
                      <UserCheck size={13} /> أصدقاء
                    </span>
                  ) : rel.friendship === "pending_sent" ? (
                    <button
                      type="button"
                      className="ogd-dir-action-btn"
                      onClick={() => onCancelRequest(member.id)}
                    >
                      <Clock size={13} /> إلغاء الطلب
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="ogd-dir-action-btn primary"
                      onClick={() => onAddFriend(member.id)}
                    >
                      <UserPlus size={13} /> إضافة صديق
                    </button>
                  )}
                  <button
                    type="button"
                    className="ogd-dir-action-btn"
                    onClick={() => {
                      onClose();
                      onMessageMember(member);
                    }}
                    aria-label={`مراسلة ${member.name}`}
                  >
                    <MessagesSquare size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
