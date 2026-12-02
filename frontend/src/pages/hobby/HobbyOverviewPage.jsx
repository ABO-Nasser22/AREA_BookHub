import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Heart,
  LampDesk,
  Sparkles,
} from 'lucide-react';
import CategoryChips from '../../components/hobby/CategoryChips';
import ClubCard from '../../components/hobby/ClubCard';
import {
  HobbyErrorState,
  HobbySkeletonGrid,
} from '../../components/hobby/HobbySkeleton';
import HubHero from '../../components/hobby/HubHero';
import WorkshopCard from '../../components/hobby/WorkshopCard';
import { useArea } from '../../context/AreaContext';
import { useAuth } from '../../context/AuthContext';
import { useHobby } from '../../context/HobbyContext';
import { Link, useRouter } from '../../context/RouterContext';
import { BOOKS } from '../../data/catalog';
import { BOOK_LOVERS_PICKS, HOBBY_TABLE_TYPES } from '../../data/hobbyData';
import HobbyHubLayout from './HobbyHubLayout';
import styles from './HobbyOverviewPage.module.css';

export default function HobbyOverviewPage() {
  const { navigate } = useRouter();
  const { isAuthenticated } = useAuth();
  const { notify } = useArea();
  const {
    workshops,
    clubs,
    showcaseProjects,
    joinedClubIds,
    loading,
    error,
    refreshHobbyHub,
    toggleClubMembership,
  } = useHobby();

  const featuredWorkshops = workshops.slice(0, 3);
  const popularClubs = [...clubs]
    .sort((a, b) => b.memberCount - a.memberCount)
    .slice(0, 3);
  const communityHighlights = showcaseProjects
    .filter((p) => p.status === 'Published')
    .slice(0, 4);

  const handleToggleClub = async (club) => {
    if (!isAuthenticated) {
      notify('Please sign in to join a hobby club', 'info');
      navigate(`/auth?mode=signin&redirect=${encodeURIComponent('/hobby-hub')}`);
      return;
    }
    const joined = await toggleClubMembership(club.id);
    notify(joined ? `Joined ${club.name}` : `Left ${club.name}`);
  };

  return (
    <HobbyHubLayout>
      <div className={styles.stack}>
        <HubHero
          workshopCount={workshops.length || 10}
          clubCount={clubs.length || 7}
          tableCount={HOBBY_TABLE_TYPES.length}
        />

        {/* Category Chips */}
        <section className={styles.section} aria-label="Browse by hobby">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Explore by Craft &amp; Interest</h2>
              <p className={styles.sectionSub}>
                Jump straight into workshops tailored to your favorite creative medium.
              </p>
            </div>
          </div>
          <CategoryChips
            onSelect={(cat) =>
              navigate(`/hobby-hub/workshops?category=${encodeURIComponent(cat)}`)
            }
          />
        </section>

        {error && (
          <HobbyErrorState message={error} onRetry={() => refreshHobbyHub()} />
        )}

        {/* Featured Upcoming Workshops */}
        <section className={styles.section} aria-label="Upcoming workshops">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Upcoming Workshops</h2>
              <p className={styles.sectionSub}>
                Small-group sessions led by resident makers, illustrators, and writers.
              </p>
            </div>
            <Link to="/hobby-hub/workshops" className={styles.seeAllLink}>
              <span>All workshops</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <HobbySkeletonGrid count={3} />
          ) : (
            <div className={styles.threeCol}>
              {featuredWorkshops.map((ws) => (
                <WorkshopCard key={ws.id} workshop={ws} />
              ))}
            </div>
          )}
        </section>

        {/* Reserve a Hobby Table Banner */}
        <section className={styles.tableBanner} aria-label="Reserve a Hobby Table">
          <div className={styles.tableBannerCopy}>
            <span className={styles.bannerKicker}>
              <LampDesk size={14} aria-hidden="true" />
              <span>DROP-IN STUDIO TABLES</span>
            </span>
            <h2 className={styles.bannerTitle}>
              Need an oak workbench or sunlit easel for the afternoon?
            </h2>
            <p className={styles.bannerDesc}>
              Reserve a Craft Table, Art Studio Nook, Game Table, or Group Table
              by the hour — with optional starter supply kits and herbal tea.
            </p>
          </div>
          <Link to="/hobby-hub/tables" className={styles.bannerBtn}>
            <span>Reserve a Hobby Table</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>

        {/* Popular Clubs */}
        <section className={styles.section} aria-label="Popular hobby clubs">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Neighborhood Clubs</h2>
              <p className={styles.sectionSub}>
                Weekly and bi-weekly circles where neighbors stitch, sketch, write, and play together.
              </p>
            </div>
            <Link to="/hobby-hub/clubs" className={styles.seeAllLink}>
              <span>Explore all clubs</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <HobbySkeletonGrid count={3} />
          ) : (
            <div className={styles.threeCol}>
              {popularClubs.map((club) => (
                <ClubCard
                  key={club.id}
                  club={club}
                  joined={joinedClubIds.includes(club.id)}
                  onToggleJoin={handleToggleClub}
                />
              ))}
            </div>
          )}
        </section>

        {/* Community Highlights */}
        <section className={styles.section} aria-label="Community showcase highlights">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Community Highlights</h2>
              <p className={styles.sectionSub}>
                Recent pages, stitches, prints, and small pieces shared by AREA members.
              </p>
            </div>
            <Link to="/hobby-hub/showcase" className={styles.seeAllLink}>
              <span>Open showcase</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className={styles.highlightsGrid}>
            {communityHighlights.map((item) => (
              <Link
                key={item.id}
                to="/hobby-hub/showcase"
                className={styles.highlightCard}
              >
                <div
                  className={styles.highlightVisual}
                  style={{ background: item.coverGradient }}
                >
                  <span className={styles.highlightTag}>{item.hobbyTag}</span>
                </div>
                <div className={styles.highlightBody}>
                  <h3 className={styles.highlightTitle}>{item.title}</h3>
                  <div className={styles.highlightMeta}>
                    <span>by {item.author}</span>
                    <span className={styles.highlightLikes}>
                      <Heart size={12} aria-hidden="true" /> {item.likes}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Book Lovers' Picks */}
        <section className={styles.section} aria-label="Book lovers picks">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>
                <BookOpen size={20} className={styles.titleIcon} aria-hidden="true" />
                <span>Book Lovers&apos; Picks</span>
              </h2>
              <p className={styles.sectionSub}>
                Every craft table pairs naturally with a companion volume from our shelves.
              </p>
            </div>
            <Link to="/books" className={styles.seeAllLink}>
              <span>Browse full library</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className={styles.picksGrid}>
            {BOOK_LOVERS_PICKS.map((pick) => {
              const book = BOOKS.find((b) => b.id === pick.bookId);
              if (!book) return null;
              return (
                <div key={pick.bookId} className={styles.pickCard}>
                  <div
                    className={styles.bookSpine}
                    style={{
                      backgroundColor: book.coverTone,
                      color: book.coverAccent,
                    }}
                  >
                    <span className={styles.bookTag}>{pick.hobby}</span>
                    <strong className={styles.bookTitle}>{book.title}</strong>
                    <span className={styles.bookAuthor}>{book.author}</span>
                  </div>

                  <div className={styles.pickBody}>
                    <p className={styles.pickSummary}>{book.summary}</p>
                    <p className={styles.pickNote}>
                      <CalendarDays size={13} aria-hidden="true" />
                      <span>{pick.pairingNote}</span>
                    </p>
                    <div className={styles.pickLinks}>
                      <Link
                        to={`/books?tab=${book.modes.includes('read') ? 'read' : 'buy'}`}
                        className={styles.bookLink}
                      >
                        Open in Books
                      </Link>
                      <Link
                        to={`/hobby-hub/workshops/${pick.workshopId}`}
                        className={styles.wsLink}
                      >
                        View Workshop
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Final Signature Gradient CTA Banner */}
        <section className={styles.signatureBanner} aria-label="Join the Hobby Hub">
          <div className={styles.signatureCopy}>
            <span className={styles.signatureKicker}>
              <Sparkles size={14} aria-hidden="true" />
              <span>YOUR SEAT IS WAITING</span>
            </span>
            <h2 className={styles.signatureTitle}>
              Bring a curiosity, leave with something made by hand.
            </h2>
            <p className={styles.signatureSub}>
              Browse upcoming workshops, reserve a quiet studio table, or share
              your latest work in the neighborhood showcase.
            </p>
          </div>
          <div className={styles.signatureActions}>
            <Link to="/hobby-hub/workshops" className={styles.signaturePrimary}>
              Browse Workshops
            </Link>
            <Link to="/hobby-hub/showcase" className={styles.signatureSecondary}>
              View Showcase
            </Link>
          </div>
        </section>
      </div>
    </HobbyHubLayout>
  );
}
