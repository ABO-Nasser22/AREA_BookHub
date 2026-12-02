import { ArrowDown, BookPlus, Sparkles } from 'lucide-react';
import { Link } from '../../context/RouterContext';
import styles from './SellHero.module.css';

/**
 * Editorial hero banner for the /sell landing page.
 */
export default function SellHero({ onHowItWorksClick }) {
  return (
    <section className={styles.hero} aria-label="Sell or donate books">
      <div className={styles.orbLeft} aria-hidden="true" />
      <div className={styles.orbRight} aria-hidden="true" />

      <div className={styles.inner}>
        <p className={styles.eyebrow}>
          <Sparkles size={14} aria-hidden="true" />
          <span>AREA Neighborhood Exchange</span>
        </p>

        <h1 className={styles.title}>Give your books a second story</h1>

        <p className={styles.subtitle}>
          Turn well-loved editions on your shelf into neighborhood reads—with fair
          quotes, free branch drop-off or courier pickup, and an extra 15% bonus
          when you choose AREA store credit.
        </p>

        <div className={styles.actions}>
          <Link to="/sell/new" className={styles.primaryBtn}>
            <BookPlus size={17} aria-hidden="true" />
            <span>Sell a Book</span>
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
            <span>How it works</span>
            <ArrowDown size={15} aria-hidden="true" />
          </a>
        </div>

        <dl className={styles.stats}>
          <div>
            <dt>Store Credit Bonus</dt>
            <dd>+15%</dd>
          </div>
          <div>
            <dt>Review Turnaround</dt>
            <dd>24–48 hrs</dd>
          </div>
          <div>
            <dt>Neighborhood Branches</dt>
            <dd>4 Hubs</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
