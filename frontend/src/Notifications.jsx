import { useEffect, useState } from "react";

const API = "http://localhost:8086/api/notifications";

function Notifications() {
  const customerId = 1;

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const isRead = (item) => item.read ?? item.isRead ?? false;

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/customer/${customerId}`
      );

      if (!response.ok) {
        throw new Error("Unable to load notifications.");
      }

      const data = await response.json();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadCount = notifications.filter(
    (item) => !isRead(item)
  ).length;

  const markAsRead = async (id) => {
    try {
      setBusyId(id);
      setError("");

      const response = await fetch(`${API}/${id}/read`, {
        method: "PUT"
      });

      if (!response.ok) {
        throw new Error("Unable to mark notification as read.");
      }

      await loadNotifications();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const deleteNotification = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmDelete) return;

    try {
      setBusyId(id);
      setError("");

      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete notification.");
      }

      await loadNotifications();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString();
  };

  return (
    <div className="notification-container">

      <button
        type="button"
        className="notification-bell"
        onClick={() => setShowNotifications(!showNotifications)}
      >
        <span className="notification-bell-icon">🔔</span>
        <span>Notifications</span>

        <span className="notification-count">
          {unreadCount}
        </span>
      </button>

      {showNotifications && (
        <div className="notification-panel">

          <div className="notification-header">
            <div>
              <h3>Notifications</h3>
              <p>Stay updated with your account activity.</p>
            </div>

            <button
              type="button"
              className="notification-refresh"
              onClick={loadNotifications}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>

          <div className="notification-summary">
            <div>
              <span className="notification-summary-number">
                {notifications.length}
              </span>
              <span>Total</span>
            </div>

            <div>
              <span className="notification-summary-number">
                {unreadCount}
              </span>
              <span>Unread</span>
            </div>

            <div>
              <span className="notification-summary-number">
                {notifications.length - unreadCount}
              </span>
              <span>Read</span>
            </div>
          </div>

          {error && (
            <div className="notification-error">
              {error}
            </div>
          )}

          {loading && notifications.length === 0 && (
            <div className="notification-empty">
              Loading notifications...
            </div>
          )}

          {!loading && notifications.length === 0 && !error && (
            <div className="notification-empty">
              <span className="notification-empty-icon">🔔</span>
              <h4>No notifications yet</h4>
              <p>Your account updates will appear here.</p>
            </div>
          )}

          <div className="notification-list">
            {notifications.map((item) => (
              <div
                className={`notification-item ${
                  isRead(item)
                    ? "notification-read"
                    : "notification-unread"
                }`}
                key={item.id}
              >
                <div className="notification-item-top">
                  <div className="notification-item-title">
                    <span className="notification-item-icon">
                      {isRead(item) ? "📩" : "🔔"}
                    </span>

                    <h4>{item.title}</h4>
                  </div>

                  <span
                    className={`notification-status ${
                      isRead(item) ? "status-read" : "status-unread"
                    }`}
                  >
                    {isRead(item) ? "Read" : "Unread"}
                  </span>
                </div>

                <p className="notification-message">
                  {item.message}
                </p>

                <div className="notification-details">
                  <span>
                    {item.notificationType || "General"}
                  </span>

                  {item.createdAt && (
                    <span>{formatDate(item.createdAt)}</span>
                  )}
                </div>

                <div className="notification-actions">
                  {!isRead(item) && (
                    <button
                      type="button"
                      className="notification-read-button"
                      onClick={() => markAsRead(item.id)}
                      disabled={busyId === item.id}
                    >
                      Mark as Read
                    </button>
                  )}

                  <button
                    type="button"
                    className="notification-delete"
                    onClick={() => deleteNotification(item.id)}
                    disabled={busyId === item.id}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}
    </div>
  );
}

export default Notifications;