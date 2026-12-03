import { ArrowRight, BookOpen, LayoutGrid, Leaf } from 'lucide-react';
import { Link } from '../../context/RouterContext';
import styles from './HubHero.module.css';

/**
 * Editorial hero banner for the Hobby Hub landing view grounded in Hubs, Rooms,
 * Listed_Bookings, and Available_Equipment.
 */
export default function HubHero({
  hubCount = 3,
  roomCount = 4,
  equipmentCount = 8,
}) {
  return (
    <section className={styles.hero} aria-label="Hobby Hub introduction">
      <div className={styles.organicBlobA} aria-hidden="true" />
      <div className={styles.organicBlobB} aria-hidden="true" />

      <div className={styles.copy}>
        <p className={styles.eyebrow}>
          <Leaf size={14} aria-hidden="true" />
          <span>AREA HOBBY HUB · CREATIVE COMMONS</span>
        </p>

        <h1 className={styles.title}>Quiet tables, creative hands.</h1>

        <p className={styles.subtitle}>
          Reserve craft rooms across AREA Hobby Hubs, book hourly places with
          shared studio equipment, and pair your creative session with books
          from our catalog.
        </p>

        <div className={styles.actions}>
          <Link to="/hobby-hub/tables" className={styles.primaryBtn}>
            <LayoutGrid size={16} aria-hidden="true" />
            <span>Reserve a Hobby Table</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/books" className={styles.secondaryBtn}>
            <BookOpen size={16} aria-hidden="true" />
            <span>Browse Craft Books</span>
          </Link>
        </div>

        <dl className={styles.stats}>
          <div className={styles.statItem}>
            <dt>Hobby Hubs</dt>
            <dd>{hubCount}</dd>
          </div>
          <div className={styles.statItem}>
            <dt>Studio Rooms</dt>
            <dd>{roomCount}</dd>
          </div>
          <div className={styles.statItem}>
            <dt>Available Equipment</dt>
            <dd>{equipmentCount}</dd>
          </div>
        </dl>
      </div>

      <div className={styles.visualCard} aria-hidden="true">
        <div className={styles.visualInner}>
          <svg
            viewBox="0 0 220 220"
            className={styles.botanicalSvg}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="110"
              cy="110"
              r="88"
              stroke="currentColor"
              strokeOpacity="0.16"
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />
            <path
              d="M110 176C110 176 112 104 156 62C122 68 92 98 88 144C86 112 72 86 52 72C54 114 78 148 110 176Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M110 176V52"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div className={styles.visualCaption}>
            <span className={styles.visualKicker}>Hourly Studio Access</span>
            <p className={styles.visualHeading}>
              Easels, watercolor sets, looms &amp; tabletop rooms
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
