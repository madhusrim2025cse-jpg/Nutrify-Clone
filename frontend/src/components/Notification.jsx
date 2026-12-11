import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';
import './Notification.css';

export default function Notification() {
  const { notifications, dismissNotification } = useNotification();

  if (!notifications.length) {
    return null;
  }

  return (
    <div className="toast-stack" role="region" aria-label="Notifications">
      {notifications.map((item) => {
        const Icon =
          item.type === 'success'
            ? CheckCircle2
            : item.type === 'error'
              ? AlertCircle
              : Info;

        return (
          <div key={item.id} className={`toast-item toast-${item.type}`}>
            <Icon size={18} className="toast-icon" />
            <span className="toast-message">{item.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => dismissNotification(item.id)}
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

