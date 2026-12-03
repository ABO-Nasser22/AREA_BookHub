import { CheckCircle2, RotateCcw, X } from 'lucide-react';
import { useArea } from '../context/AreaContext';
import styles from './ToastContainer.module.css';

export default function ToastContainer() {
  const { toasts, dismissToast, pendingUndos, undoPendingAction } = useArea();

  if (toasts.length === 0 && pendingUndos.length === 0) return null;

  return (
    <div
      className={styles.container}
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {pendingUndos.map((u) => (
        <div key={u.key} className={`${styles.toast} ${styles.undoToast}`} role="status">
          <span className={styles.message}>{u.label}.</span>
          <button
            type="button"
            onClick={() => undoPendingAction(u.key)}
            className={styles.undoBtn}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Undo</span>
          </button>
        </div>
      ))}

      {toasts.map((toast) => (
        <div key={toast.id} className={styles.toast} role="status">
          <CheckCircle2 size={18} className={styles.icon} aria-hidden="true" />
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
