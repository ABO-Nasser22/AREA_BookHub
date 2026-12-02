import { useState } from 'react';
import { Calendar, Clock, MapPin, RefreshCw, Users, X } from 'lucide-react';
import { formatHour, READING_SPACES } from '../../data/catalog';
import ConfirmDialog from './ConfirmDialog';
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
 * Reading space reservation item with Cancel and Reschedule flows.
 */
export default function BookingCard({
  booking,
  onCancel,
  onReschedule,
  compact = false,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [busy, setBusy] = useState(false);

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

  const isCancelled = booking.status === 'Cancelled';

  const handleConfirmCancel = async () => {
    setBusy(true);
    try {
      await onCancel(booking.id);
      setConfirmOpen(false);
    } finally {
      setBusy(false);
    }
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
        className={`${styles.card} ${isCancelled ? styles.cardMuted : ''} ${
          compact ? styles.cardCompact : ''
        }`}
      >
        <div className={styles.main}>
          <div className={styles.titleRow}>
            <h3 className={styles.title}>
              {booking.locationName}
              {booking.spotName ? ` · ${booking.spotName}` : ''}
            </h3>
            <StatusBadge status={booking.status} />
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

          {booking.notes && !compact && (
            <p className={styles.notes}>Note: {booking.notes}</p>
          )}
        </div>

        <div className={styles.side}>
          <span className={styles.price}>${Number(booking.total || 0).toFixed(2)}</span>
          {!isCancelled && (
            <div className={styles.actions}>
              {onReschedule && (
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
                  onClick={() => setConfirmOpen(true)}
                  className={styles.cancelBtn}
                >
                  Cancel
                </button>
              )}
            </div>
          )}
        </div>
      </article>

      <ConfirmDialog
        open={confirmOpen}
        title="Cancel this reservation?"
        message={`Release your ${booking.spotName} spot at ${booking.locationName} on ${booking.dateLabel}?`}
        confirmLabel="Cancel reservation"
        cancelLabel="Keep booking"
        busy={busy}
        onConfirm={handleConfirmCancel}
        onCancel={() => setConfirmOpen(false)}
      />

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
                {dateOptions.map((d) => (
                  <option key={d.iso} value={d.iso}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>Start time ({booking.duration || 2} hr session)</span>
              <select
                value={nextStartHour}
                onChange={(e) => setNextStartHour(Number(e.target.value))}
              >
                {hourChoices.map((hr) => (
                  <option key={hr} value={hr}>
                    {formatHour(hr)} – {formatHour(hr + (booking.duration || 2))}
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
                Keep current
              </button>
              <button type="submit" disabled={busy} className={styles.primaryBtn}>
                {busy ? 'Saving…' : 'Confirm new time'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
