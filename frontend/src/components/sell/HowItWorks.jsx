import { useState } from 'react';
import {
  ArrowRight,
  BadgeDollarSign,
  BookCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Leaf,
  Library,
  Repeat,
  X,
  XCircle,
} from 'lucide-react';
import { Link } from '../../context/RouterContext';
import styles from './HowItWorks.module.css';

const STEPS = [
  {
    step: '01',
    title: 'Identify the Book',
    description:
      'Pick a matching title from our catalog or enter Title, Author, Book Category, Format, and Description.',
    icon: BookCheck,
  },
  {
    step: '02',
    title: 'Set Price & Quantity',
    description:
      'Specify your Listed_Book Price, copies available, and active Status for neighborhood readers.',
    icon: BadgeDollarSign,
  },
  {
    step: '03',
    title: 'Enable Weekly Rent (Optional)',
    description:
      'Turn on Rent_Capability and set a weekly rate if readers may also borrow your copy.',
    icon: Repeat,
  },
  {
    step: '04',
    title: 'Appear in Catalog Sources',
    description:
      'Your Listed_Book appears under "Where to get it" alongside neighborhood libraries.',
    icon: Library,
  },
];

const BENEFITS = [
  {
    title: 'Direct Private Seller Listings',
    description: 'Publish Listed_Books straight to the shared catalog without middlemen.',
    icon: BadgeDollarSign,
  },
  {
    title: 'Sell or Lend Copies',
    description: 'Set purchase Price, Rent_Capability, and Rent_Price_Per_Week in one listing.',
    icon: Repeat,
  },
  {
    title: 'Edit or Pause Anytime',
    description: 'Adjust Quantity, Price, or Status directly from Account > My Listings.',
    icon: BookCheck,
  },
  {
    title: 'Shared & Eco-Friendly',
    description: 'Keep neighborhood books circulating instead of sitting unread.',
    icon: Leaf,
  },
];

const ACCEPTED_ITEMS = [
  'Readable paperbacks and hardcovers with accurate copy descriptions',
  'Fiction, Novels, Science, Academic, Art & Craft, and Magazines',
  'Digital titles with a valid reader resource URL when Digital or Both',
];

const NOT_ACCEPTED_ITEMS = [
  'Unreadable copies with missing pages or damaged bindings',
  'Entries lacking accurate Author or Book Category details',
];

const FAQS = [
  {
    q: 'How are my listings displayed to buyers and borrowers?',
    a: 'Every active Listed_Book appears under "Where to get it" in Borrow & Reserve grouped by Provider, labeled "Private seller", showing Quantity, Status, Price, and Rent_Price_Per_Week.',
  },
  {
    q: 'Where do I describe my book’s condition?',
    a: 'Include copy notes (like spine wear or margin pencil notes) right inside the Book Description field.',
  },
  {
    q: 'Can I pause or remove a listing later?',
    a: 'Yes. Open Account > My Listings to edit Price or Quantity, toggle Status between Available and Paused, or remove a listing with undo protection.',
  },
];

/**
 * Explanatory section for /sell aligned with Book & Listed_Book entities.
 */
export default function HowItWorks() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className={styles.sections}>
      <section id="how-it-works" className={styles.block} aria-labelledby="sell-steps-title">
        <div className={styles.blockHeader}>
          <p className={styles.kicker}>Simple 4-Step Flow</p>
          <h2 id="sell-steps-title" className={styles.blockTitle}>
            How Private Seller listings work
          </h2>
          <p className={styles.blockSub}>
            Built directly on AREA&apos;s shared Book and Listed_Book catalog.
          </p>
        </div>

        <div className={styles.stepsGrid}>
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.step} className={styles.stepCard}>
                <div className={styles.stepTop}>
                  <span className={styles.stepIcon} aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className={styles.stepNum}>{item.step}</span>
                </div>
                <h3 className={styles.cardTitle}>{item.title}</h3>
                <p className={styles.cardDesc}>{item.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className={styles.block} aria-labelledby="sell-benefits-title">
        <div className={styles.blockHeader}>
          <p className={styles.kicker}>Why Readers List on AREA</p>
          <h2 id="sell-benefits-title" className={styles.blockTitle}>
            Built for neighborhood readers
          </h2>
        </div>

        <div className={styles.benefitsGrid}>
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className={styles.benefitCard}>
                <span className={styles.benefitIcon} aria-hidden="true">
                  <Icon size={18} />
                </span>
                <div>
                  <h3 className={styles.benefitTitle}>{b.title}</h3>
                  <p className={styles.cardDesc}>{b.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className={styles.guidelinesGrid} aria-label="Listing guidelines">
        <div className={`${styles.guideCard} ${styles.guideAccept}`}>
          <h3 className={styles.guideHeading}>
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>What fits our catalog</span>
          </h3>
          <ul className={styles.guideList}>
            {ACCEPTED_ITEMS.map((item) => (
              <li key={item}>
                <Check size={15} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${styles.guideCard} ${styles.guideReject}`}>
          <h3 className={styles.guideHeading}>
            <XCircle size={18} aria-hidden="true" />
            <span>Not accepted</span>
          </h3>
          <ul className={styles.guideList}>
            {NOT_ACCEPTED_ITEMS.map((item) => (
              <li key={item}>
                <X size={15} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.block} aria-labelledby="sell-faq-title">
        <div className={styles.blockHeader}>
          <p className={styles.kicker}>FAQ</p>
          <h2 id="sell-faq-title" className={styles.blockTitle}>
            Common questions
          </h2>
        </div>

        <div className={styles.faqList}>
          {FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.q} className={styles.faqItem}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? -1 : idx)}
                  className={styles.faqTrigger}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={16}
                    className={`${styles.faqChevron} ${expanded ? styles.faqChevronOpen : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {expanded && <div className={styles.faqPanel}>{item.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      <section className={styles.ctaBanner}>
        <div className={styles.ctaContent}>
          <h2 className={styles.ctaTitle}>Ready to list a book?</h2>
          <p className={styles.ctaSub}>
            Publish a Listed_Book in minutes and manage it from your account.
          </p>
        </div>
        <Link to="/sell/new" className={styles.ctaBtn}>
          <span>Start Listing</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
