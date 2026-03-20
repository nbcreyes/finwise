import { useEffect, useState, useRef } from 'react';
import { Bell, Check, Trash2, AlertCircle, Target, PieChart, TrendingDown, Zap } from 'lucide-react';
import api from '../../api/axios';
import styles from './NotificationPanel.module.css';

const TYPE_ICONS = {
  anomaly: AlertCircle,
  rule_triggered: Zap,
  goal_completed: Target,
  budget_alert: PieChart,
  low_balance: TrendingDown,
  forecast_warning: TrendingDown,
};

const SEVERITY_COLORS = {
  info: 'var(--accent)',
  medium: 'var(--yellow)',
  high: 'var(--red)',
  critical: 'var(--red)',
};

const timeAgo = (date) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

const NotificationPanel = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const ref = useRef(null);

  const load = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data.notifications);
      setUnreadCount(res.data.data.unreadCount);
    } catch {}
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleOpen = () => {
    setOpen((p) => !p);
    if (!open && unreadCount > 0) {
      api.patch('/notifications/read-all').then(() => {
        setUnreadCount(0);
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      }).catch(() => {});
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    await api.delete(`/notifications/${id}`).catch(() => {});
    setNotifications((prev) => prev.filter((n) => n._id !== id));
  };

  return (
    <div className={styles.wrapper} ref={ref}>
      <button className={styles.bell} onClick={handleOpen}>
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className={styles.badge}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>Notifications</span>
            {notifications.length > 0 && (
              <button
                className={styles.clearAll}
                onClick={async () => {
                  await Promise.all(
                    notifications.map((n) => api.delete(`/notifications/${n._id}`))
                  ).catch(() => {});
                  setNotifications([]);
                  setUnreadCount(0);
                }}
              >
                Clear all
              </button>
            )}
          </div>

          <div className={styles.list}>
            {notifications.length === 0 && (
              <div className={styles.empty}>
                <Bell size={24} className={styles.emptyIcon} />
                <p>No notifications</p>
              </div>
            )}

            {notifications.map((n) => {
              const Icon = TYPE_ICONS[n.type] || AlertCircle;
              const color = SEVERITY_COLORS[n.severity] || 'var(--accent)';
              return (
                <div
                  key={n._id}
                  className={[styles.item, !n.isRead ? styles.unread : ''].join(' ')}
                >
                  <div className={styles.itemIcon} style={{ color }}>
                    <Icon size={15} />
                  </div>
                  <div className={styles.itemContent}>
                    <p className={styles.itemTitle}>{n.title}</p>
                    <p className={styles.itemMsg}>{n.message}</p>
                    <span className={styles.itemTime}>{timeAgo(n.createdAt)}</span>
                  </div>
                  <button
                    className={styles.deleteBtn}
                    onClick={(e) => handleDelete(n._id, e)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;