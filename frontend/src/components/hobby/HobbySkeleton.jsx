import { AlertCircle, RefreshCw } from 'lucide-react';
import styles from './HobbySkeleton.module.css';

/**
 * Grid or list skeleton loader for Hobby Hub cards.
 */
export function HobbySkeletonGrid({ count = 6 }) {
  return (
    <div className={styles.grid} aria-busy="true" aria-label="Loading Hobby Hub content">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className={styles.card}>
          <div className={`${styles.bone} ${styles.cover}`} />
          <div className={styles.body}>
            <div className={`${styles.bone} ${styles.pill}`} />
            <div className={`${styles.bone} ${styles.title}`} />
            <div className={`${styles.bone} ${styles.line}`} />
            <div className={`${styles.bone} ${styles.lineShort}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Accessible error panel with retry action.
 */
export function HobbyErrorState({ message, onRetry }) {
  return (
    <div className={styles.errorBox} role="alert">
      <div className={styles.errorIcon} aria-hidden="true">
        <AlertCircle size={22} />
      </div>
      <div>
        <h3 className={styles.errorTitle}>Unable to load this section</h3>
        <p className={styles.errorMsg}>
          {message || 'Please check your connection and try again.'}
        </p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className={styles.retryBtn}>
          <RefreshCw size={15} />
          <span>Try again</span>
        </button>
      )}
    </div>
  );
}
