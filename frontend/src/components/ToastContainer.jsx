import { CheckCircle2, X } from 'lucide-react';
import { useArea } from '../context/AreaContext';
import styles from './ToastContainer.module.css';

export default function ToastContainer() {
  const { toasts, dismissToast } = useArea();

  if (toasts.length === 0) return null;

  return (
    <div className={styles.container} role="region" aria-label="Notifications">
      {toasts.map((toast) => (
        <div key={toast.id} className={styles.toast} role="status">
          <CheckCircle2 size={18} className={styles.icon} />
          <span className={styles.message}>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className={styles.closeBtn}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
