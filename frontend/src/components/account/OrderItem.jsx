import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CornerDownLeft,
  Package,
  RotateCw,
  Truck,
  X,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import styles from './OrderItem.module.css';

function getInitials(title) {
  return (title || 'AR')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

/**
 * Book Order / Lending / Reservation row with cover thumbnail, dates, overdue highlight,
 * and Renew / Return / Track actions.
 */
export default function OrderItem({
  item,
  onRenew,
  onReturn,
  compact = false,
}) {
  const [trackOpen, setTrackOpen] = useState(false);
  const [busyAction, setBusyAction] = useState('');

  const isOverdue = item.status === 'Overdue';
  const canRenew =
    (item.status === 'Borrowed' || item.status === 'Overdue') &&
    (item.renewalsLeft ?? 0) > 0;
  const canReturn = item.status === 'Borrowed' || item.status === 'Overdue';

  const handleRenew = async () => {
    if (!onRenew) return;
    setBusyAction('renew');
    try {
      await onRenew(item.id);
    } finally {
      setBusyAction('');
    }
  };

  const handleReturn = async () => {
    if (!onReturn) return;
    setBusyAction('return');
    try {
      await onReturn(item.id);
    } finally {
      setBusyAction('');
    }
  };

  return (
    <>
      <article
        className={`${styles.item} ${isOverdue ? styles.overdue : ''} ${
          compact ? styles.compact : ''
        }`}
      >
        <div
          className={styles.cover}
          style={{
            background: item.coverTone || 'var(--area-sage-dark)',
            color: item.coverAccent || 'var(--area-text-inverse)',
          }}
          aria-hidden="true"
        >
          <span className={styles.coverSpine} />
          <span className={styles.coverMonogram}>{getInitials(item.title)}</span>
        </div>

        <div className={styles.body}>
          <div className={styles.topLine}>
            <div>
              <h3 className={styles.title}>{item.title}</h3>
              <p className={styles.author}>
                {item.author} · {item.format}
              </p>
            </div>
            <StatusBadge status={item.status} />
          </div>

          <div className={styles.dateRow}>
            <span>Ref: {item.orderRef}</span>
            {item.orderedDate && <span>Ordered: {item.orderedDate}</span>}
            {item.dueDate && !item.returnedDate && (
              <span className={isOverdue ? styles.overdueDate : ''}>
                {isOverdue ? 'Past due: ' : 'Due: '}
                {item.dueDate}
              </span>
            )}
            {item.returnedDate && <span>Returned: {item.returnedDate}</span>}
            {item.pickupUntil && <span>Hold until: {item.pickupUntil}</span>}
          </div>

          {isOverdue && (
            <p className={styles.overdueBanner} role="note">
              <AlertCircle size={14} aria-hidden="true" />
              <span>Overdue item — please renew or return at your earliest convenience.</span>
            </p>
          )}
        </div>

        <div className={styles.rightCol}>
          <span className={styles.price}>${Number(item.total || 0).toFixed(2)}</span>
          <div className={styles.actions}>
            {canRenew && onRenew && (
              <button
                type="button"
                onClick={handleRenew}
                disabled={Boolean(busyAction)}
                className={styles.secondaryBtn}
              >
                <RotateCw size={13} aria-hidden="true" />
                <span>{busyAction === 'renew' ? 'Renewing…' : 'Renew'}</span>
              </button>
            )}
            {canReturn && onReturn && (
              <button
                type="button"
                onClick={handleReturn}
                disabled={Boolean(busyAction)}
                className={styles.secondaryBtn}
              >
                <CornerDownLeft size={13} aria-hidden="true" />
                <span>{busyAction === 'return' ? 'Returning…' : 'Return'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setTrackOpen(true)}
              className={styles.trackBtn}
            >
              <Truck size={13} aria-hidden="true" />
              <span>Track</span>
            </button>
          </div>
        </div>
      </article>

      {trackOpen && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`track-title-${item.id}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setTrackOpen(false);
          }}
        >
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>
                  <Package size={14} aria-hidden="true" />
                  <span>Reference {item.orderRef}</span>
                </p>
                <h3 id={`track-title-${item.id}`} className={styles.modalTitle}>
                  {item.title}
                </h3>
              </div>
              <button
                type="button"
                className={styles.modalClose}
                aria-label="Close tracking dialog"
                onClick={() => setTrackOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div className={styles.statusRow}>
              <span>Current Status</span>
              <StatusBadge status={item.status} />
            </div>

            <ol className={styles.timeline}>
              {(item.trackingSteps && item.trackingSteps.length > 0
                ? item.trackingSteps
                : ['Recorded in your AREA reader ledger']
              ).map((step, index) => (
                <li key={index} className={styles.timelineStep}>
                  <CheckCircle2 size={15} className={styles.stepIcon} aria-hidden="true" />
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </>
  );
}
