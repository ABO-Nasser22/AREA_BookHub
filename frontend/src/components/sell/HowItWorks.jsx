import { useState } from 'react';
import {
  ArrowRight,
  BadgeDollarSign,
  BookCheck,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Coins,
  Leaf,
  PackageCheck,
  Sparkles,
  Truck,
  XCircle,
} from 'lucide-react';
import { Link } from '../../context/RouterContext';
import styles from './HowItWorks.module.css';

const STEPS = [
  {
    step: '01',
    title: 'List your book',
    description:
      'Enter an ISBN to auto-fill title and cover details, pick the condition grade, and add a couple of quick photos.',
    icon: BookCheck,
  },
  {
    step: '02',
    title: 'We review & quote',
    description:
      'Our branch curators check neighborhood demand and confirm your price or send a transparent counter-offer.',
    icon: ClipboardCheck,
  },
  {
    step: '03',
    title: 'Ship or drop off',
    description:
      'Drop off at any of our 4 AREA hubs, schedule a neighborhood courier pickup, or print a prepaid mail label.',
    icon: Truck,
  },
  {
    step: '04',
    title: 'Get paid or store credit',
    description:
      'Receive direct payout within 48 hours of inspection—or choose AREA store credit for an extra 15% bonus.',
    icon: Coins,
  },
];

const BENEFITS = [
  {
    title: 'Fair, transparent prices',
    description: 'Live condition-based pricing guidance with zero hidden listing fees.',
    icon: BadgeDollarSign,
  },
  {
    title: 'Free pickup & drop-off',
    description: 'Walk into any neighborhood branch or book a local courier window.',
    icon: PackageCheck,
  },
  {
    title: '15% store credit bonus',
    description: 'Stretch your payout further toward books, lendings, or quiet reading hours.',
    icon: Sparkles,
  },
  {
    title: 'Shared & eco-friendly',
    description: 'Keep physical books circulating locally instead of gathering dust.',
    icon: Leaf,
  },
];

const ACCEPTED_ITEMS = [
  'Clean paperbacks and hardcovers with intact spines',
  'Recent academic, science, art, craft, and literary fiction editions',
  'Gently read books with light pencil margin notes or minor shelf wear',
  'Independent quarterly magazines and botanical/art volumes',
];

const NOT_ACCEPTED_ITEMS = [
  'Missing pages, loose bindings, or torn covers',
  'Heavy water damage, mold, or strong smoke/storage odor',
  'Outdated exam prep manuals or damaged library discards',
  'Incomplete multi-volume sets or heavily highlighted workbooks',
];

const FAQS = [
  {
    q: 'How long do reviews and payouts take?',
    a: 'Most submissions are reviewed within 24–48 hours. Once your book is checked in at an AREA branch or received by mail, store credit is added immediately and cash payouts settle within 2 business days.',
  },
  {
    q: 'How does shipping and drop-off work?',
    a: 'You can drop off for free at Central Oakwood, Riverside Mezzanine, Old Town Heritage, or Cedar Lane. For 2+ books or local addresses, choose Courier Pickup or print a prepaid Mail-in label right from My Listings.',
  },
  {
    q: 'What happens if a book is rejected?',
    a: 'If our curators cannot accept a title for the catalog, we explain why clearly. You can reclaim it at no cost at your branch or opt to place it on our free neighborhood community swap shelf.',
  },
  {
    q: 'How should I choose the right condition grade?',
    a: 'Like New means crisp and unread; Very Good allows minor shelf rub; Good covers gentle creases or light pencil notes; Acceptable is fully readable with noticeable cover wear.',
  },
];

/**
 * Complete explanatory section for /sell: 4 steps, benefits, condition guidelines,
 * FAQ accordion, and AREA Signature CTA banner.
 */
export default function HowItWorks() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className={styles.sections}>
      {/* 4 Steps */}
      <section id="how-it-works" className={styles.block} aria-labelledby="sell-steps-title">
        <div className={styles.blockHeader}>
          <p className={styles.kicker}>Simple 4-Step Flow</p>
          <h2 id="sell-steps-title" className={styles.blockTitle}>
            How selling &amp; donating works
          </h2>
          <p className={styles.blockSub}>
            From shelf to neighborhood library in four unhurried steps.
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

      {/* Benefits */}
      <section className={styles.block} aria-labelledby="sell-benefits-title">
        <div className={styles.blockHeader}>
          <p className={styles.kicker}>Why Readers Choose AREA</p>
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

      {/* Condition Guidelines */}
      <section className={styles.block} aria-labelledby="sell-guidelines-title">
        <div className={styles.blockHeader}>
          <p className={styles.kicker}>Condition Guidelines</p>
          <h2 id="sell-guidelines-title" className={styles.blockTitle}>
            What we accept &amp; what we pass on
          </h2>
        </div>

        <div className={styles.guidelinesGrid}>
          <div className={`${styles.guideCard} ${styles.guideAccept}`}>
            <h3 className={styles.guideHeading}>
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>What we welcome</span>
            </h3>
            <ul className={styles.guideList}>
              {ACCEPTED_ITEMS.map((text) => (
                <li key={text}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={`${styles.guideCard} ${styles.guideReject}`}>
            <h3 className={styles.guideHeading}>
              <XCircle size={18} aria-hidden="true" />
              <span>What we cannot accept</span>
            </h3>
            <ul className={styles.guideList}>
              {NOT_ACCEPTED_ITEMS.map((text) => (
                <li key={text}>
                  <XCircle size={15} aria-hidden="true" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className={styles.block} aria-labelledby="sell-faq-title">
        <div className={styles.blockHeader}>
          <p className={styles.kicker}>Common Questions</p>
          <h2 id="sell-faq-title" className={styles.blockTitle}>
            Frequently asked questions
          </h2>
        </div>

        <div className={styles.faqList}>
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className={styles.faqItem}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`sell-faq-panel-${idx}`}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className={styles.faqTrigger}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`${styles.faqChevron} ${isOpen ? styles.faqChevronOpen : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div id={`sell-faq-panel-${idx}`} className={styles.faqPanel}>
                    <p>{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final AREA Signature CTA Banner */}
      <section className={styles.ctaBanner} aria-label="Start listing your books">
        <div className={styles.ctaContent}>
          <h2 className={styles.ctaTitle}>Ready to clear a shelf for new favorites?</h2>
          <p className={styles.ctaSub}>
            Look up an ISBN in seconds, upload photos, and choose cash or +15% AREA
            store credit.
          </p>
        </div>
        <Link to="/sell/new" className={styles.ctaBtn}>
          <span>Start Your Listing</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
