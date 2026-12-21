import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Bell,
  Calendar,
  Check,
  CheckCheck,
  Info,
  Ticket,
  XCircle
} from "lucide-react";
import { notificationsApi } from "../services/api";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader
} from "../components/common/StateViews";
import { formatDateTime, getApiErrorMessage } from "../utils/formatters";
import "./NotificationsPage.css";

function getNotifIcon(type) {
  switch (type) {
    case "Appointment":
      return Calendar;
    case "Queue":
      return Ticket;
    case "Cancellation":
      return XCircle;
    default:
      return Info;
  }
}

function NotificationsPage() {
  const { refreshUnreadCount } = useOutletContext();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const fetchNotifications = useCallback(async () => {
    try {
      setError("");
      const response = await notificationsApi.getMyNotifications();
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
      if (refreshUnreadCount) {
        refreshUnreadCount();
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load notifications."));
    } finally {
      setLoading(false);
    }
  }, [refreshUnreadCount]);

  useEffect(() => {
    let active = true;
    notificationsApi
      .getMyNotifications()
      .then((response) => {
        if (!active) return;
        setNotifications(response.data.notifications || []);
        setUnreadCount(response.data.unreadCount || 0);
        if (refreshUnreadCount) {
          refreshUnreadCount();
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Unable to load notifications."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshUnreadCount]);

  const markAsRead = async (id) => {
    try {
      setUpdating(true);
      await notificationsApi.markAsRead(id);
      await fetchNotifications();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to update notification."));
    } finally {
      setUpdating(false);
    }
  };

  const markAllAsRead = async () => {
    try {
      setUpdating(true);
      await notificationsApi.markAllAsRead();
      await fetchNotifications();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to mark all notifications as read."));
    } finally {
      setUpdating(false);
    }
  };

  const visibleNotifications = useMemo(
    () =>
      notifications.filter((n) => (filter === "Unread" ? !n.isRead : true)),
    [notifications, filter]
  );

  return (
    <div className="cc-page">
      <PageHeader
        title="Notifications"
        subtitle={
          unreadCount > 0
            ? `You have ${unreadCount} unread notification${
                unreadCount === 1 ? "" : "s"
              }.`
            : "All notifications are up to date."
        }
        actions={
          unreadCount > 0 && (
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              onClick={markAllAsRead}
              disabled={updating}
            >
              <CheckCheck size={16} />
              Mark All as Read
            </button>
          )
        }
      />

      <ErrorBanner message={error} onRetry={fetchNotifications} />

      <div className="cc-card cc-card-padded">
        <div className="cc-notif-toolbar">
          <div className="cc-pill-group">
            {["All", "Unread"].map((tab) => (
              <button
                type="button"
                key={tab}
                className={`cc-pill ${filter === tab ? "active" : ""}`}
                onClick={() => setFilter(tab)}
              >
                {tab}
                {tab === "Unread" && unreadCount > 0 ? ` (${unreadCount})` : ""}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading notifications..." />
        ) : visibleNotifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={
              filter === "Unread"
                ? "No unread notifications"
                : "No notifications yet"
            }
            description="Updates about appointments and queue check-ins will appear here."
          />
        ) : (
          <div className="cc-notif-list">
            {visibleNotifications.map((notif) => {
              const Icon = getNotifIcon(notif.type);
              return (
                <div
                  key={notif._id}
                  className={`cc-notif-item ${notif.isRead ? "read" : "unread"}`}
                >
                  <div className="cc-notif-icon">
                    <Icon size={18} />
                  </div>

                  <div className="cc-notif-content">
                    <div className="cc-notif-head">
                      <h3>{notif.title}</h3>
                      <span className="cc-badge cc-badge-neutral">
                        {notif.type || "General"}
                      </span>
                    </div>
                    <p>{notif.message}</p>
                    <span className="cc-notif-time">
                      {formatDateTime(notif.createdAt)}
                    </span>
                  </div>

                  {!notif.isRead && (
                    <button
                      type="button"
                      className="cc-btn cc-btn-soft cc-btn-sm"
                      onClick={() => markAsRead(notif._id)}
                      disabled={updating}
                    >
                      <Check size={14} />
                      Mark Read
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default NotificationsPage;
