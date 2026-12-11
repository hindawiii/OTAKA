import { createPortal } from "react-dom";
import { Bell, CheckCheck, X } from "lucide-react";
import type { SmartNotification } from "@/lib/smart-notifications";
import { getNotifMeta } from "./notif-meta";

type NotificationsHubSheetProps = {
  open: boolean;
  notifications: SmartNotification[];
  unreadCount: number;
  onClose: () => void;
  onMarkAllRead: () => void;
  onExecuteAction: (notif: SmartNotification) => void;
  onDismiss: (id: string) => void;
};

export default function NotificationsHubSheet({
  open,
  notifications,
  unreadCount,
  onClose,
  onMarkAllRead,
  onExecuteAction,
  onDismiss,
}: NotificationsHubSheetProps) {
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div className="ogd-settings-backdrop" onClick={onClose} />
      <div
        className="ogd-settings-menu ogd-notif-hub"
        role="dialog"
        aria-label="مركز الإشعارات الذكي"
        dir="rtl"
      >
        <div className="ogd-settings-head">
          <div className="ogd-notif-head-title">
            <span>الإشعارات</span>
            {unreadCount > 0 && <span className="ogd-notif-count-pill">{unreadCount} جديد</span>}
          </div>
          <div className="ogd-notif-head-actions">
            {unreadCount > 0 && (
              <button
                type="button"
                className="ogd-notif-mark-all"
                onClick={onMarkAllRead}
                title="تحديد الكل كمقروء"
              >
                <CheckCheck size={14} />
                <span>قراءة الكل</span>
              </button>
            )}
            <button className="ogd-settings-close" onClick={onClose} aria-label="إغلاق">
              <X size={16} />
            </button>
          </div>
        </div>

        {notifications.length === 0 ? (
          <div className="ogd-notif-empty">
            <Bell size={24} />
            <p>لا توجد إشعارات حالياً — كل شيء محدث.</p>
          </div>
        ) : (
          <div className="ogd-notif-list">
            {notifications.map((n) => {
              const { Icon, tone } = getNotifMeta(n.category);
              return (
                <div key={n.id} className={`ogd-notif-row ${n.read ? "read" : "unread"}`}>
                  <button
                    type="button"
                    className="ogd-notif-open"
                    onClick={() => onExecuteAction(n)}
                  >
                    <span className={`ogd-toast-ico ${tone}`}>
                      <Icon size={16} />
                    </span>
                    <span className="ogd-notif-copy">
                      <span className="ogd-notif-row-head">
                        <strong>{n.title}</strong>
                        <small>{n.timeLabel}</small>
                      </span>
                      <span className="ogd-notif-body">{n.body}</span>
                    </span>
                    {!n.read && <span className="ogd-notif-dot" aria-label="غير مقروء" />}
                  </button>
                  <button
                    type="button"
                    className="ogd-notif-dismiss"
                    onClick={() => onDismiss(n.id)}
                    aria-label="حذف الإشعار"
                  >
                    <X size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>,
    document.body,
  );
}
