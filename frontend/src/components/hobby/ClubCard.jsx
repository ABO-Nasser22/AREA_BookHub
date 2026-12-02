import { Calendar, MapPin, UserCheck, UserPlus, Users } from 'lucide-react';
import { Link } from '../../context/RouterContext';
import StatusBadge from '../account/StatusBadge';
import styles from './ClubCard.module.css';

/**
 * Neighborhood hobby club card with Join / Leave toggle.
 */
export default function ClubCard({ club, joined, onToggleJoin, busy = false }) {
  return (
    <article className={styles.card}>
      <div className={styles.banner} style={{ background: club.coverGradient }}>
        <span className={styles.categoryBadge}>{club.category}</span>
        {club.isPendingApproval && (
          <StatusBadge status="Pending review" tone="pending" />
        )}
      </div>

      <div className={styles.body}>
        <h3 className={styles.title}>
          <Link to={`/hobby-hub/clubs/${club.id}`} className={styles.titleLink}>
            {club.name}
          </Link>
        </h3>

        <p className={styles.desc}>{club.description}</p>

        <div className={styles.meta}>
          <p className={styles.metaRow}>
            <Calendar size={14} aria-hidden="true" />
            <span>{club.schedule}</span>
          </p>
          <p className={styles.metaRow}>
            <MapPin size={14} aria-hidden="true" />
            <span>Next: {club.nextMeetup}</span>
          </p>
          <p className={styles.metaRow}>
            <Users size={14} aria-hidden="true" />
            <span>{club.memberCount + (joined ? 1 : 0)} members</span>
          </p>
        </div>

        <div className={styles.footer}>
          <Link to={`/hobby-hub/clubs/${club.id}`} className={styles.detailsLink}>
            View Club
          </Link>
          <button
            type="button"
            disabled={busy}
            onClick={() => onToggleJoin?.(club)}
            className={joined ? styles.leaveBtn : styles.joinBtn}
          >
            {joined ? (
              <>
                <UserCheck size={14} aria-hidden="true" />
                <span>Joined · Leave</span>
              </>
            ) : (
              <>
                <UserPlus size={14} aria-hidden="true" />
                <span>Join Club</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
