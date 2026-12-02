import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  Clock,
  MapPin,
  Sparkles,
  User,
} from 'lucide-react';
import EmptyState from '../../components/account/EmptyState';
import StatusBadge from '../../components/account/StatusBadge';
import { HobbySkeletonGrid } from '../../components/hobby/HobbySkeleton';
import SeatPicker from '../../components/hobby/SeatPicker';
import WorkshopCard from '../../components/hobby/WorkshopCard';
import { useHobby } from '../../context/HobbyContext';
import { Link } from '../../context/RouterContext';
import { BOOKS } from '../../data/catalog';
import HobbyHubLayout from './HobbyHubLayout';
import styles from './WorkshopDetailPage.module.css';

export default function WorkshopDetailPage({ workshopId }) {
  const { workshops, loading } = useHobby();
  const workshop = workshops.find((w) => w.id === workshopId);

  if (loading) {
    return (
      <HobbyHubLayout>
        <HobbySkeletonGrid count={3} />
      </HobbyHubLayout>
    );
  }

  if (!workshop) {
    return (
      <HobbyHubLayout>
        <EmptyState
          icon={Calendar}
          title="Workshop not found"
          description="This session may have ended or moved. Explore all upcoming AREA workshops."
          actionLabel="Back to Workshops"
          actionTo="/hobby-hub/workshops"
        />
      </HobbyHubLayout>
    );
  }

  const similar = workshops
    .filter((w) => w.id !== workshop.id && (w.category === workshop.category || w.format === workshop.format))
    .slice(0, 3);
  const relatedBook = BOOKS.find((b) => b.id === workshop.relatedBookId);

  return (
    <HobbyHubLayout>
      <div className={styles.stack}>
        <Link to="/hobby-hub/workshops" className={styles.backLink}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to all workshops</span>
        </Link>

        {/* Banner */}
        <section
          className={styles.heroBanner}
          style={{
            background: workshop.coverGradient,
            color: workshop.coverAccent,
          }}
        >
          <div className={styles.heroPills}>
            <span className={styles.catPill}>{workshop.category}</span>
            <span className={styles.skillPill}>{workshop.skillLevel}</span>
            {workshop.format === 'Online' && (
              <StatusBadge status="Online" tone="info" />
            )}
            {workshop.isNew && <StatusBadge status="New" tone="info" />}
          </div>
          <h1 className={styles.heroTitle}>{workshop.title}</h1>
          <p className={styles.heroMeta}>
            <span>
              <Calendar size={15} aria-hidden="true" /> {workshop.dateLabel} · {workshop.time}
            </span>
            <span>
              <Clock size={15} aria-hidden="true" /> {workshop.duration}
            </span>
            <span>
              <MapPin size={15} aria-hidden="true" /> {workshop.location}
            </span>
          </p>
        </section>

        {/* Two-column Detail + SeatPicker */}
        <div className={styles.twoCol}>
          <div className={styles.mainCol}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>About this Workshop</h2>
              <p className={styles.prose}>{workshop.description}</p>
              <div className={styles.metaGrid}>
                <div>
                  <span className={styles.metaLabel}>Age group</span>
                  <strong>{workshop.ageGroup}</strong>
                </div>
                <div>
                  <span className={styles.metaLabel}>Format</span>
                  <strong>{workshop.format}</strong>
                </div>
                <div>
                  <span className={styles.metaLabel}>Skill level</span>
                  <strong>{workshop.skillLevel}</strong>
                </div>
              </div>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>What&apos;s Included</h2>
              <ul className={styles.checkList}>
                {workshop.whatsIncluded.map((item) => (
                  <li key={item}>
                    <Check size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <h3 className={styles.subHeading}>What to Bring</h3>
              <ul className={styles.bulletList}>
                {workshop.whatToBring.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Session Rhythm</h2>
              <ol className={styles.scheduleList}>
                {workshop.schedule.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>
                <User size={18} aria-hidden="true" />
                <span>Meet Your Host · {workshop.host}</span>
              </h2>
              <p className={styles.hostRole}>{workshop.hostRole}</p>
              <p className={styles.prose}>{workshop.hostBio}</p>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>
                <MapPin size={18} aria-hidden="true" />
                <span>Studio Location</span>
              </h2>
              <p className={styles.prose}>
                <strong>{workshop.location}</strong> — {workshop.address}
              </p>
              <div className={styles.mapPlaceholder}>
                <Sparkles size={18} aria-hidden="true" />
                <div>
                  <strong>Neighborhood Map · {workshop.location}</strong>
                  <p>
                    {workshop.format === 'Online'
                      ? 'Hosted online in the AREA Video Salon. Meeting link arrives in your booking confirmation.'
                      : '5-minute walk from Oakwood tram stop · Bike racks and step-free entry at courtyard gate.'}
                  </p>
                </div>
              </div>
            </section>

            {relatedBook && (
              <section className={styles.bookPairCard}>
                <BookOpen size={18} aria-hidden="true" />
                <div className={styles.bookPairText}>
                  <span>Companion Book on AREA Shelves</span>
                  <strong>
                    {relatedBook.title} by {relatedBook.author}
                  </strong>
                </div>
                <Link to="/books" className={styles.bookPairBtn}>
                  View Book
                </Link>
              </section>
            )}
          </div>

          <aside className={styles.sideCol}>
            <SeatPicker workshop={workshop} />
          </aside>
        </div>

        {similar.length > 0 && (
          <section className={styles.similarSection} aria-label="Similar workshops">
            <h2 className={styles.similarTitle}>Similar Workshops You Might Love</h2>
            <div className={styles.similarGrid}>
              {similar.map((item) => (
                <WorkshopCard key={item.id} workshop={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </HobbyHubLayout>
  );
}
