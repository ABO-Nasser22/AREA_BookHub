import { useState } from 'react';
import {
  BellPlus,
  CalendarPlus,
  CheckCircle2,
  Minus,
  Plus,
} from 'lucide-react';
import { useArea } from '../../context/AreaContext';
import { useAuth } from '../../context/AuthContext';
import { useHobby } from '../../context/HobbyContext';
import { Link, useRouter } from '../../context/RouterContext';
import { downloadCalendarEvent } from '../../services/hobbyService';
import StatusBadge from '../account/StatusBadge';
import styles from './SeatPicker.module.css';

/**
 * Interactive seat reservation & waitlist flow for a workshop detail page.
 */
export default function SeatPicker({ workshop }) {
  const { isAuthenticated } = useAuth();
  const { notify } = useArea();
  const {
    reserveWorkshop,
    joinWaitlist,
    waitlistedWorkshopIds,
    registrations,
  } = useHobby();
  const { pathname, search, navigate } = useRouter();

  const [seats, setSeats] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const isFull = workshop.seatsLeft === 0;
  const isWaitlisted = waitlistedWorkshopIds.includes(workshop.id);
  const existingReg = registrations.find(
    (r) => r.workshopId === workshop.id && r.status !== 'Cancelled'
  );
  const maxSeats = Math.max(1, Math.min(4, workshop.seatsLeft));

  const redirectToSignIn = () => {
    notify('Please sign in to reserve your seat', 'info');
    navigate(
      `/auth?mode=signin&redirect=${encodeURIComponent(`${pathname}${search || ''}`)}`
    );
  };

  const handleReserve = async () => {
    if (!isAuthenticated) {
      redirectToSignIn();
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const record = await reserveWorkshop(workshop, seats);
      setConfirmed(record);
      notify(`Seat${seats > 1 ? 's' : ''} confirmed for ${workshop.title}`);
    } catch (err) {
      setError(err.message || 'Could not complete your reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinWaitlist = async () => {
    if (!isAuthenticated) {
      redirectToSignIn();
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await joinWaitlist(workshop.id);
      notify(`Added to waitlist for ${workshop.title}`);
    } catch (err) {
      setError(err.message || 'Could not join the waitlist.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddToCalendar = () => {
    downloadCalendarEvent({
      title: workshop.title,
      dateISO: workshop.dateISO,
      startTimeLabel: workshop.time,
      durationHours: workshop.durationHours,
      location: `${workshop.location} (${workshop.address})`,
      description: `Hosted by ${workshop.host}. ${workshop.description}`,
    });
    notify('Calendar event (.ics) downloaded');
  };

  if (confirmed) {
    return (
      <div className={styles.confirmBox} aria-live="polite">
        <div className={styles.confirmIcon} aria-hidden="true">
          <CheckCircle2 size={28} />
        </div>
        <StatusBadge status="Confirmed" tone="confirmed" />
        <h3 className={styles.confirmTitle}>Seat Reserved!</h3>
        <p className={styles.confirmRef}>
          Booking Reference: <strong>{confirmed.bookingRef}</strong>
        </p>
        <p className={styles.confirmMeta}>
          {confirmed.seats} seat{confirmed.seats > 1 ? 's' : ''} ·{' '}
          {confirmed.dateLabel} at {confirmed.time}
        </p>

        <div className={styles.confirmActions}>
          <button
            type="button"
            onClick={handleAddToCalendar}
            className={styles.secondaryBtn}
          >
            <CalendarPlus size={15} aria-hidden="true" />
            <span>Add to calendar</span>
          </button>
          <Link to="/account/workshops" className={styles.primaryBtn}>
            View in My Workshops
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.box}>
      <div className={styles.headerRow}>
        <div>
          <span className={styles.price}>
            {workshop.price === 0 ? 'Free' : `$${workshop.price}`}
          </span>
          <span className={styles.perSeat}>
            {workshop.price === 0 ? ' · Community hosted' : ' per seat'}
          </span>
        </div>

        <StatusBadge
          status={
            isFull
              ? 'Full'
              : workshop.seatsLeft <= 3
                ? `Almost full · ${workshop.seatsLeft} left`
                : `${workshop.seatsLeft} of ${workshop.seatsTotal} open`
          }
          tone={isFull ? 'danger' : workshop.seatsLeft <= 3 ? 'pending' : 'confirmed'}
        />
      </div>

      {existingReg && (
        <div className={styles.alreadyBox}>
          <p>
            You already have <strong>{existingReg.seats}</strong> seat
            {existingReg.seats > 1 ? 's' : ''} reserved (Ref:{' '}
            <strong>{existingReg.bookingRef}</strong>).
          </p>
          <Link to="/account/workshops" className={styles.inlineLink}>
            Manage in My Workshops
          </Link>
        </div>
      )}

      {isFull ? (
        <div className={styles.waitlistWrap} aria-live="polite">
          <p className={styles.waitlistText}>
            This studio table is currently full. Join the waitlist and we will
            notify you right away if a seat opens.
          </p>
          {isWaitlisted ? (
            <div className={styles.waitlistJoined}>
              <StatusBadge status="Waitlisted" tone="info" />
              <span>You are on the priority waitlist for this workshop.</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleJoinWaitlist}
              className={styles.waitlistBtn}
            >
              <BellPlus size={16} aria-hidden="true" />
              <span>{submitting ? 'Joining…' : 'Join Waitlist'}</span>
            </button>
          )}
        </div>
      ) : (
        <>
          <div className={styles.stepperRow}>
            <div>
              <p className={styles.stepperLabel}>Number of seats</p>
              <p className={styles.stepperSub}>Max {maxSeats} per booking</p>
            </div>

            <div className={styles.stepperControls}>
              <button
                type="button"
                aria-label="Decrease seats"
                disabled={seats <= 1}
                onClick={() => setSeats((s) => Math.max(1, s - 1))}
                className={styles.stepBtn}
              >
                <Minus size={14} />
              </button>
              <span className={styles.stepVal}>{seats}</span>
              <button
                type="button"
                aria-label="Increase seats"
                disabled={seats >= maxSeats}
                onClick={() => setSeats((s) => Math.min(maxSeats, s + 1))}
                className={styles.stepBtn}
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className={styles.totalRow}>
            <span>Total</span>
            <strong>
              {workshop.price === 0 ? 'Free' : `$${(workshop.price * seats).toFixed(2)}`}
            </strong>
          </div>

          {error && (
            <p className={styles.errorText} role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={handleReserve}
            className={styles.primaryBtn}
          >
            {submitting
              ? 'Reserving seat…'
              : isAuthenticated
                ? 'Reserve a seat'
                : 'Sign in to reserve a seat'}
          </button>
        </>
      )}
    </div>
  );
}
