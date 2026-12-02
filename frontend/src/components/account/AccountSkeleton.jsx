import { AlertCircle, RefreshCw } from 'lucide-react';
import styles from './AccountSkeleton.module.css';

/**
 * Loading skeleton placeholder matching AREA card & list rhythm.
 */
export function AccountSkeleton({ rows = 3, variant = 'list' }) {
  if (variant === 'card') {
    return (
      <div className={styles.cardSkeleton} aria-busy="true" aria-label="Loading card">
        <div className={`${styles.bone} ${styles.lineShort}`} />
        <div className={`${styles.bone} ${styles.lineTitle}`} />
        <div className={`${styles.bone} ${styles.lineMedium}`} />
        <div className={`${styles.bone} ${styles.barcode}`} />
      </div>
    );
  }

  return (
    <div className={styles.stack} aria-busy="true" aria-label="Loading items">
      {Array.from({ length: rows }, (_, idx) => (
        <div key={idx} className={styles.rowSkeleton}>
          <div className={`${styles.bone} ${styles.thumb}`} />
          <div className={styles.rowText}>
            <div className={`${styles.bone} ${styles.lineTitle}`} />
            <div className={`${styles.bone} ${styles.lineMedium}`} />
            <div className={`${styles.bone} ${styles.lineShort}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Accessible error banner with retry action for account lists.
 */
export function AccountErrorState({ message, onRetry }) {
  return (
    <div className={styles.errorWrap} role="alert">
      <div className={styles.errorIcon} aria-hidden="true">
        <AlertCircle size={20} />
      </div>
      <div className={styles.errorCopy}>
        <p className={styles.errorTitle}>We couldn&apos;t load this section</p>
        <p className={styles.errorMsg}>
          {message || 'Something went wrong while fetching your library records.'}
        </p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className={styles.retryBtn}>
          <RefreshCw size={14} />
          <span>Try again</span>
        </button>
      )}
    </div>
  );
}
