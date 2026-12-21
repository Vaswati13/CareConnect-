
import { useEffect, useState } from "react";
import axios from "axios";
import "./Notifications.css";

function Notifications({ onNotificationsUpdated }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API = "http://localhost:5000/api/notifications";

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  const fetchNotifications = async () => {
    try {
      setError("");

      const response = await axios.get(API, {
        headers: getHeaders()
      });

      setNotifications(response.data.notifications || []);
      if (onNotificationsUpdated) {
  onNotificationsUpdated();
}
    } catch (err) {
      setError("Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await axios.put(
        `${API}/${id}/read`,
        {},
        { headers: getHeaders() }
      );

      await fetchNotifications();
    } catch (err) {
      setError("Unable to update notification.");
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put(
        `${API}/read-all`,
        {},
        { headers: getHeaders() }
      );

      await fetchNotifications();
    } catch (err) {
      setError("Unable to update notifications.");
    }
  };

  if (loading) {
    return <p>Loading notifications...</p>;
  }

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <div>
          <h2>Notifications</h2>
          <p>You have {unreadCount} unread notifications.</p>
        </div>

        {unreadCount > 0 && (
          <button onClick={markAllAsRead}>
            Mark All as Read
          </button>
        )}
      </div>

      {error && <p className="notification-error">{error}</p>}

      {notifications.length === 0 ? (
        <div className="notification-empty">
          <h3>No Notifications Yet</h3>
          <p>Your updates will appear here.</p>
        </div>
      ) : (
        <div className="notification-list">
          {notifications.map((notification) => (
            <div
              className={`notification-card ${
                notification.isRead ? "read" : "unread"
              }`}
              key={notification._id}
            >
              <div>
                <h3>{notification.title}</h3>
                <p>{notification.message}</p>
                <small>
                  {new Date(notification.createdAt).toLocaleString("en-IN")}
                </small>
              </div>

              {!notification.isRead && (
                <button
                  onClick={() => markAsRead(notification._id)}
                >
                  Mark as Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
