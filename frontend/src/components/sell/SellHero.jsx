import { ArrowDown, BookPlus, Sparkles } from 'lucide-react';
import { Link } from '../../context/RouterContext';
import styles from './SellHero.module.css';

/**
 * Editorial hero banner for /sell grounded strictly in Listed_Book & Book entities.
 */
export default function SellHero({ onHowItWorksClick }) {
  return (
    <section className={styles.hero} aria-label="List your books">
      <div className={styles.orbLeft} aria-hidden="true" />
      <div className={styles.orbRight} aria-hidden="true" />

      <div className={styles.inner}>
        <p className={styles.eyebrow}>
          <Sparkles size={14} aria-hidden="true" />
          <span>AREA Neighborhood Exchange</span>
        </p>

        <h1 className={styles.title}>Give your books a second story</h1>

        <p className={styles.subtitle}>
          List books you own directly in the AREA catalog as a Private seller.
          Set your sale price, available quantity, and optional weekly lending rate.
        </p>

        <div className={styles.actions}>
          <Link to="/sell/new" className={styles.primaryBtn}>
            <BookPlus size={17} aria-hidden="true" />
            <span>List a Book</span>
          </Link>
          <a
            href="#how-it-works"
            onClick={(e) => {
              if (onHowItWorksClick) {
                e.preventDefault();
                onHowItWorksClick();
              }
            }}
            className={styles.secondaryBtn}
          >
            <span>How listing works</span>
            <ArrowDown size={15} aria-hidden="true" />
          </a>
        </div>

        <dl className={styles.stats}>
          <div>
            <dt>Provider Type</dt>
            <dd>Client / Private</dd>
          </div>
          <div>
            <dt>Formats</dt>
            <dd>Physical &amp; Digital</dd>
          </div>
          <div>
            <dt>Lending Option</dt>
            <dd>Weekly Rent</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
