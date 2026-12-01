import {
  ArrowDown,
  ArrowRight,
  BookMarked,
  BookOpen,
  LampDesk,
  Leaf,
  MapPin,
  Paintbrush,
  Palette,
  ShoppingBag,
  Sparkles,
  Tag,
} from 'lucide-react';
import libraryHeroImg from '../assets/library-hero.jpg';
import { Link } from '../context/RouterContext';
import styles from './HomePage.module.css';

const SERVICES = [
  {
    title: 'Read Online',
    description: 'Open digital books instantly from your personal shelf.',
    to: '/books?tab=read',
    icon: BookOpen,
    tone: 'amber',
    cta: 'Open digital shelf',
  },
  {
    title: 'Buy Books',
    description: 'Browse new releases and curated second-hand editions.',
    to: '/books?tab=buy',
    icon: ShoppingBag,
    tone: 'amber',
    cta: 'Browse editions',
  },
  {
    title: 'Borrow & Reserve',
    description: 'Reserve physical or digital copies for a set lending period.',
    to: '/books?tab=borrow',
    icon: BookMarked,
    tone: 'sage',
    cta: 'Reserve a copy',
  },
  {
    title: 'Book a Reading Space',
    description: 'Find and reserve a quiet reading place by the hour.',
    to: '/reading-spaces',
    icon: LampDesk,
    tone: 'amber',
    cta: 'Explore spaces',
  },
  {
    title: 'Reserve a Hobby Space',
    description: 'Choose a creative space, date, time, and available tools.',
    to: '/hobby-hub',
    icon: Paintbrush,
    tone: 'sage',
    cta: 'Visit Hobby Hub',
  },
  {
    title: 'Sell Your Books',
    description: 'List books for sale with your price, description, and condition.',
    to: '/sell-a-book',
    icon: Tag,
    tone: 'amber',
    cta: 'List a book',
  },
];

const ABOUT_PILLARS = [
  {
    title: 'Books',
    description: 'Digital reads, new arrivals, and second-hand shelves curated for curious minds.',
    icon: BookOpen,
    to: '/books',
    accent: 'amber',
  },
  {
    title: 'Quiet Spaces',
    description: 'Sunlit library tables, window nooks, and reading desks reserved by the hour.',
    icon: LampDesk,
    to: '/reading-spaces',
    accent: 'brown',
  },
  {
    title: 'Hobby Tools',
    description: 'Neighborhood craft rooms stocked with embroidery hoops, brushes, and yarn.',
    icon: Palette,
    to: '/hobby-hub',
    accent: 'sage',
  },
];

export default function HomePage() {
  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <img
          src={libraryHeroImg}
          alt="Warm wooden library interior with tall bookshelves, green armchairs, long reading table, and sunlit arched windows"
          width={1600}
          height={960}
          className={styles.heroImage}
        />
        <div className={styles.heroScrim} aria-hidden="true" />
        <div className={styles.heroScrimBottom} aria-hidden="true" />

        <div className={styles.heroContent}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              <Leaf size={14} className={styles.eyebrowIcon} />
              <span>A HOME FOR CURIOUS MINDS</span>
            </p>
            <h1 className={styles.heroTitle}>AREA</h1>
            <p className={styles.heroSubtitle}>Read · Learn · Grow</p>
            <p className={styles.heroDesc}>
              Between the pages and beyond the shelves. A cozy space for books,
              ideas, and the things that make you, you.
            </p>
            <div className={styles.heroActions}>
              <a href="#what-would-you-like-to-do" className={styles.heroCta}>
                <span>Find your space</span>
                <ArrowDown size={16} />
              </a>
            </div>
          </div>

          <p className={styles.heroFooterNote}>
            <MapPin size={14} className={styles.eyebrowIcon} />
            <span>Good stories start in good spaces.</span>
          </p>
        </div>
      </section>

      {/* Services Section */}
      <section id="what-would-you-like-to-do" className={styles.servicesSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Sparkles size={20} className={styles.titleIcon} />
            <span>What would you like to do?</span>
          </h2>
          <p className={styles.sectionSubtitle}>
            Whether you are here to read, borrow, study, or create, choose where to begin.
          </p>
        </div>

        <div className={styles.servicesGrid}>
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <Link key={service.title} to={service.to} className={styles.serviceCard}>
                <div>
                  <div
                    className={`${styles.serviceIconWrap} ${service.tone === 'sage'
                        ? styles.serviceIconSage
                        : styles.serviceIconAmber
                      }`}
                  >
                    <Icon size={20} />
                  </div>
                  <h3 className={styles.serviceTitle}>{service.title}</h3>
                  <p className={styles.serviceDesc}>{service.description}</p>
                </div>

                <span className={styles.serviceCta}>
                  <span>{service.cta}</span>
                  <ArrowRight size={14} className={styles.serviceArrow} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* About AREA Section */}
      <section className={styles.aboutSection}>
        <div className={styles.aboutInner}>
          <div className={styles.aboutIntro}>
            <h2 className={styles.aboutTitle}>About AREA</h2>
            <p className={styles.aboutDesc}>
              AREA connects readers, local libraries, hobby enthusiasts, venue
              providers, and independent book sellers in one warm neighborhood
              platform. Whether you want to curl up with a digital title, reserve
              a quiet study table, or spend an afternoon crafting with
              ready-to-use tools, everything is organized in one place.
            </p>
          </div>

          <div className={styles.pillarsGrid}>
            {ABOUT_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Link key={pillar.title} to={pillar.to} className={styles.pillarCard}>
                  <div
                    className={`${styles.pillarVisual} ${pillar.accent === 'sage'
                      ? styles.pillarSage
                      : pillar.accent === 'brown'
                        ? styles.pillarBrown
                        : styles.pillarAmber
                      }`}
                  >
                    <Icon size={28} />
                  </div>
                  <h3 className={styles.pillarTitle}>{pillar.title}</h3>
                  <p className={styles.pillarDesc}>{pillar.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
