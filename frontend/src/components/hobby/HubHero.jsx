import { ArrowRight, Leaf, Palette, Users } from 'lucide-react';
import { Link } from '../../context/RouterContext';
import styles from './HubHero.module.css';

/**
 * Editorial hero banner for the Hobby Hub landing view.
 */
export default function HubHero({
  workshopCount = 10,
  clubCount = 7,
  tableCount = 4,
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
          Discover small-group workshops, join neighborhood hobby clubs, reserve
          a stocked craft table, and share what you have made alongside the
          books that inspire it.
        </p>

        <div className={styles.actions}>
          <Link to="/hobby-hub/workshops" className={styles.primaryBtn}>
            <Palette size={16} aria-hidden="true" />
            <span>Explore Workshops</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/hobby-hub/clubs" className={styles.secondaryBtn}>
            <Users size={16} aria-hidden="true" />
            <span>Join a Club</span>
          </Link>
        </div>

        <dl className={styles.stats}>
          <div className={styles.statItem}>
            <dt>Upcoming workshops</dt>
            <dd>{workshopCount}</dd>
          </div>
          <div className={styles.statItem}>
            <dt>Active clubs</dt>
            <dd>{clubCount}</dd>
          </div>
          <div className={styles.statItem}>
            <dt>Studio table types</dt>
            <dd>{tableCount}</dd>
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
            <circle cx="110" cy="110" r="88" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1.5" strokeDasharray="4 6" />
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
            <span className={styles.visualKicker}>This week at Oakwood</span>
            <p className={styles.visualHeading}>
              Watercolor, slow stitch &amp; evening tea salons
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
