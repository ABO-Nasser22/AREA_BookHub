import { useState } from 'react';
import { Calendar, Clock, MapPin, RefreshCw, Users, X } from 'lucide-react';
import { formatHour, READING_SPACES } from '../../data/catalog';
import { useArea } from '../../context/AreaContext';
import StatusBadge from './StatusBadge';
import styles from './BookingCard.module.css';

function getUpcomingDateOptions() {
  const options = [];
  const today = new Date();
  for (let i = 1; i <= 10; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    options.push({
      iso: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    });
  }
  return options;
}

/**
 * Reading space reservation item with deferred-commit Undo cancellation (deletes Booking)
 * and Reschedule flow.
 */
export default function BookingCard({
  booking,
  onCancel,
  onReschedule,
  compact = false,
}) {
  const { scheduleUndoableAction, isPendingRemoval } = useArea();
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const cancelling = isPendingRemoval(`reading-booking:${booking.id}`);

  const dateOptions = getUpcomingDateOptions();
  const [nextDateIso, setNextDateIso] = useState(
    dateOptions[0]?.iso || booking.dateStr
  );
  const [nextStartHour, setNextStartHour] = useState(booking.startHour || 10);

  const space = READING_SPACES.find((s) => s.id === booking.locationId);
  const minHour = space?.startHour ?? 8;
  const maxHour = (space?.endHour ?? 20) - (booking.duration || 2);
  const hourChoices = Array.from(
    { length: Math.max(1, maxHour - minHour + 1) },
    (_, i) => minHour + i
  );

  const handleUndoableCancel = () => {
    scheduleUndoableAction({
      key: `reading-booking:${booking.id}`,
      label: `Booking "${booking.locationName}" cancelled`,
      commit: async () => {
        await onCancel?.(booking.id);
      },
    });
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const selectedDate = dateOptions.find((d) => d.iso === nextDateIso);
      const duration = booking.duration || 2;
      const start = Number(nextStartHour);
      await onReschedule(booking.id, {
        dateStr: nextDateIso,
        dateLabel: selectedDate?.label || nextDateIso,
        startHour: start,
        timeRange: `${formatHour(start)} – ${formatHour(start + duration)}`,
      });
      setRescheduleOpen(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <article
        className={`${styles.card} ${cancelling ? styles.cardMuted : ''} ${
          compact ? styles.cardCompact : ''
        }`}
        style={cancelling ? { opacity: 0.62, borderStyle: 'dashed' } : undefined}
      >
        <div className={styles.main}>
          <div className={styles.titleRow}>
            <h3 className={styles.title}>
              {booking.locationName}
              {booking.spotName ? ` · ${booking.spotName}` : ''}
            </h3>
            <StatusBadge status={cancelling ? 'cancelling...' : 'Normal_Booking'} />
          </div>

          <div className={styles.metaRow}>
            <span className={styles.metaChip}>
              <Calendar size={14} aria-hidden="true" />
              <span>{booking.dateLabel}</span>
            </span>
            <span className={styles.metaChip}>
              <Clock size={14} aria-hidden="true" />
              <span>{booking.timeRange}</span>
            </span>
            <span className={styles.metaChip}>
              <Users size={14} aria-hidden="true" />
              <span>
                {booking.seats} reader{booking.seats > 1 ? 's' : ''}
              </span>
            </span>
            {space?.district && (
              <span className={styles.metaChip}>
                <MapPin size={14} aria-hidden="true" />
                <span>{space.district}</span>
              </span>
            )}
          </div>
        </div>

        <div className={styles.side}>
          <span className={styles.price}>${Number(booking.total || 0).toFixed(2)}</span>
          <div className={styles.actions}>
            {onReschedule && !cancelling && (
              <button
                type="button"
                onClick={() => setRescheduleOpen(true)}
                className={styles.secondaryBtn}
              >
                <RefreshCw size={13} aria-hidden="true" />
                <span>Reschedule</span>
              </button>
            )}
            {onCancel && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleUndoableCancel}
                className={styles.cancelBtn}
              >
                {cancelling ? 'Cancelling…' : 'Cancel'}
              </button>
            )}
          </div>
        </div>
      </article>

      {rescheduleOpen && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`reschedule-title-${booking.id}`}
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) setRescheduleOpen(false);
          }}
        >
          <form onSubmit={handleRescheduleSubmit} className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <h3 id={`reschedule-title-${booking.id}`} className={styles.modalTitle}>
                  Reschedule Booking
                </h3>
                <p className={styles.modalSub}>
                  {booking.locationName} · {booking.spotName}
                </p>
              </div>
              <button
                type="button"
                className={styles.modalClose}
                aria-label="Close reschedule dialog"
                onClick={() => setRescheduleOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <label className={styles.field}>
              <span>New date</span>
              <select
                value={nextDateIso}
                onChange={(e) => setNextDateIso(e.target.value)}
              >
                {dateOptions.map((opt) => (
                  <option key={opt.iso} value={opt.iso}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>New start time</span>
              <select
                value={nextStartHour}
                onChange={(e) => setNextStartHour(Number(e.target.value))}
              >
                {hourChoices.map((h) => (
                  <option key={h} value={h}>
                    {formatHour(h)} – {formatHour(h + (booking.duration || 2))}
                  </option>
                ))}
              </select>
            </label>

            <div className={styles.modalActions}>
              <button
                type="button"
                onClick={() => setRescheduleOpen(false)}
                className={styles.secondaryBtn}
              >
                Keep Current
              </button>
              <button type="submit" disabled={busy} className={styles.primaryBtn}>
                {busy ? 'Saving…' : 'Save New Time'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
