import {
  Calendar,
  Clock,
  MapPin,
  Palette,
  User,
} from 'lucide-react';
import { Link } from '../../context/RouterContext';
import StatusBadge from '../account/StatusBadge';
import styles from './WorkshopCard.module.css';

/**
 * Workshop card supporting grid and list layouts.
 */
export default function WorkshopCard({ workshop, layout = 'grid' }) {
  const isFull = workshop.seatsLeft === 0;
  const isAlmostFull = workshop.seatsLeft > 0 && workshop.seatsLeft <= 3;

  const seatStatus = isFull
    ? 'Full'
    : isAlmostFull
      ? `${workshop.seatsLeft} left`
      : `${workshop.seatsLeft} seats left`;

  const seatTone = isFull ? 'danger' : isAlmostFull ? 'pending' : 'confirmed';

  return (
    <article
      className={`${styles.card} ${layout === 'list' ? styles.cardList : ''}`}
    >
      <div
        className={styles.cover}
        style={{
          background: workshop.coverGradient,
          color: workshop.coverAccent,
        }}
      >
        <div className={styles.coverTop}>
          <span className={styles.categoryPill}>{workshop.category}</span>
          <div className={styles.coverBadges}>
            {workshop.isNew && <StatusBadge status="New" tone="info" />}
            {workshop.format === 'Online' && (
              <StatusBadge status="Online" tone="info" />
            )}
          </div>
        </div>

        <div className={styles.coverBottom}>
          <Palette size={24} className={styles.coverIcon} aria-hidden="true" />
          <span className={styles.skillTag}>{workshop.skillLevel}</span>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.metaTop}>
          <StatusBadge status={seatStatus} tone={seatTone} />
          <span className={styles.ageTag}>{workshop.ageGroup}</span>
        </div>

        <h3 className={styles.title}>
          <Link to={`/hobby-hub/workshops/${workshop.id}`} className={styles.titleLink}>
            {workshop.title}
          </Link>
        </h3>

        <p className={styles.host}>
          <User size={14} aria-hidden="true" />
          <span>Hosted by {workshop.host}</span>
        </p>

        <div className={styles.details}>
          <p className={styles.detailRow}>
            <Calendar size={14} aria-hidden="true" />
            <span>
              {workshop.dateLabel} · {workshop.time}
            </span>
          </p>
          <p className={styles.detailRow}>
            <Clock size={14} aria-hidden="true" />
            <span>{workshop.duration}</span>
          </p>
          <p className={styles.detailRow}>
            <MapPin size={14} aria-hidden="true" />
            <span>{workshop.location}</span>
          </p>
        </div>

        <div className={styles.footer}>
          <span className={styles.price}>
            {workshop.price === 0 ? 'Free' : `$${workshop.price}`}
          </span>

          <Link
            to={`/hobby-hub/workshops/${workshop.id}`}
            className={isFull ? styles.waitlistBtn : styles.reserveBtn}
          >
            {isFull ? 'Join Waitlist' : 'View & Reserve'}
          </Link>
        </div>
      </div>
    </article>
  );
}
