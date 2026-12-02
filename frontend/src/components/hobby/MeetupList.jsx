import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import styles from './MeetupList.module.css';

/**
 * Upcoming meetups schedule list for a club detail view.
 */
export default function MeetupList({ meetups = [] }) {
  if (meetups.length === 0) {
    return (
      <p className={styles.empty}>No meetups scheduled for the next two weeks.</p>
    );
  }

  return (
    <ul className={styles.list}>
      {meetups.map((m) => (
        <li key={m.id} className={styles.item}>
          <div className={styles.top}>
            <h3 className={styles.title}>{m.title}</h3>
            <span className={styles.attendees}>
              <Users size={13} aria-hidden="true" />
              <span>{m.attendees} going</span>
            </span>
          </div>
          <p className={styles.topic}>{m.topic}</p>
          <div className={styles.meta}>
            <span>
              <Calendar size={13} aria-hidden="true" /> {m.dateLabel}
            </span>
            <span>
              <Clock size={13} aria-hidden="true" /> {m.time}
            </span>
            <span>
              <MapPin size={13} aria-hidden="true" /> {m.location}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
