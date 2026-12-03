import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  LayoutGrid,
  MapPin,
  Phone,
  Sparkles,
  Wrench,
} from 'lucide-react';
import CategoryChips from '../../components/hobby/CategoryChips';
import {
  HobbyErrorState,
  HobbySkeletonGrid,
} from '../../components/hobby/HobbySkeleton';
import HubHero from '../../components/hobby/HubHero';
import { useHobby } from '../../context/HobbyContext';
import { Link } from '../../context/RouterContext';
import { BOOKS } from '../../data/catalog';
import {
  AVAILABLE_EQUIPMENT,
  BOOK_LOVERS_PICKS,
} from '../../data/hobbyData';
import HobbyHubLayout from './HobbyHubLayout';
import styles from './HobbyOverviewPage.module.css';

/**
 * /hobby-hub — ERD-backed Hobby Hub overview showcasing Hobby_Hubs, Hobby_Categories,
 * Listed_Bookings, Rooms, Available_Equipment, and related Books.
 */
export default function HobbyOverviewPage() {
  const {
    categories,
    hubs,
    rooms,
    listedBookings,
    loading,
    error,
    refreshHobbyHub,
  } = useHobby();

  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredListings = useMemo(() => {
    if (selectedCategory === 'All') return listedBookings;
    return listedBookings.filter((lb) =>
      (lb.Hobby_Category_IDs || []).includes(selectedCategory)
    );
  }, [listedBookings, selectedCategory]);

  const filteredHubs = useMemo(() => {
    if (selectedCategory === 'All') return hubs;
    return hubs.filter((h) => (h.Hobby_Category_IDs || []).includes(selectedCategory));
  }, [hubs, selectedCategory]);

  const picksWithBooks = BOOK_LOVERS_PICKS.map((pick) => ({
    ...pick,
    book: BOOKS.find((b) => b.id === pick.bookId) || BOOKS[0],
  }));

  return (
    <HobbyHubLayout>
      <div className={styles.stack}>
        <HubHero
          hubCount={hubs.length}
          roomCount={rooms.length}
          equipmentCount={AVAILABLE_EQUIPMENT.length}
        />

        {/* Hobby_Category Chips */}
        <section className={styles.section} aria-label="Filter by Hobby Category">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>
                <Sparkles size={20} className={styles.titleIcon} aria-hidden="true" />
                <span>Browse by Hobby Category</span>
              </h2>
              <p className={styles.sectionSub}>
                Filter AREA Hobby Hubs and studio table listings by discipline.
              </p>
            </div>
          </div>
          <CategoryChips
            includeAll
            selectedCategory={selectedCategory}
            onSelect={(catId) => setSelectedCategory(catId)}
          />
        </section>

        {error && (
          <HobbyErrorState message={error} onRetry={() => refreshHobbyHub()} />
        )}

        {/* Studio Rooms (Listed_Bookings) */}
        <section className={styles.section} aria-label="Available Hobby Room Listings">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Studio Room Listings</h2>
              <p className={styles.sectionSub}>
                Hourly hobby rooms offered across our neighborhood Hobby Hubs.
              </p>
            </div>
            <Link to="/hobby-hub/rooms" className={styles.seeAllLink}>
              <span>Reserve now</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <HobbySkeletonGrid count={3} />
          ) : (
            <div className={styles.threeCol}>
              {filteredListings.map((lb) => (
                <article key={lb.Listing_ID} className={styles.hubCard}>
                  <div className={styles.hubCardBody}>
                    <span className={styles.bannerKicker}>
                      <LayoutGrid size={13} aria-hidden="true" />
                      <span>{lb.Room_Name}</span>
                    </span>
                    <h3 className={styles.hubCardTitle}>{lb.Type}</h3>
                    <p className={styles.hubCardMeta}>{lb.Hub_Name}</p>
                    <p className={styles.bannerDesc}>{lb.Description}</p>
                  </div>

                  <div className={styles.hubCardFooter}>
                    <span className={styles.hubCardStats}>
                      <strong>{lb.Available_Places}</strong> places ·{' '}
                      <strong>${lb.Price_per_hour}/hr</strong>
                    </span>
                    <Link
                      to={`/hobby-hub/rooms?listing=${encodeURIComponent(lb.Listing_ID)}`}
                      className={styles.bannerBtn}
                    >
                      <span>Reserve Room</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Hobby Hubs Directory (Hub + Available_Equipment) */}
        <section className={styles.section} aria-label="AREA Hobby Hubs">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Neighborhood Hobby Hubs</h2>
              <p className={styles.sectionSub}>
                Verified studios with opening hours, rooms, and shared equipment.
              </p>
            </div>
          </div>

          <div className={styles.threeCol}>
            {filteredHubs.map((hub) => {
              const hubRooms = rooms.filter((r) => r.Hub_ID === hub.Hub_ID);
              const hubEquip = AVAILABLE_EQUIPMENT.filter((e) => e.Hub_ID === hub.Hub_ID);
              const hubCats = categories.filter((c) =>
                (hub.Hobby_Category_IDs || []).includes(c.Category_ID)
              );
              return (
                <article key={hub.Hub_ID} className={styles.hubCard}>
                  <div className={styles.hubCardBody}>
                    <span className={styles.bannerKicker}>
                      <MapPin size={13} aria-hidden="true" />
                      <span>{hub.Location}</span>
                    </span>
                    <h3 className={styles.hubCardTitle}>{hub.Hub_Name}</h3>
                    <p className={styles.bannerDesc}>{hub.Summary}</p>
                    <p className={styles.hubCardInfoLine}>
                      <Clock size={13} aria-hidden="true" />
                      <span>{hub.Opening_Hours}</span>
                    </p>
                    <p className={styles.hubCardInfoLine}>
                      <Phone size={13} aria-hidden="true" />
                      <span>{hub.Phone}</span>
                    </p>
                    <p className={styles.hubCardInfoLine}>
                      <Wrench size={13} aria-hidden="true" />
                      <span>
                        {hubRooms.length} room(s) · {hubEquip.length} equipment kit(s)
                      </span>
                    </p>
                    <p className={styles.hubCardCats}>
                      {hubCats.map((c) => c.Name).join(' · ')}
                    </p>
                  </div>

                  <div className={styles.hubCardFooter}>
                    <Link
                      to={`/hobby-hub/rooms${
                        selectedCategory !== 'All'
                          ? `?category=${encodeURIComponent(selectedCategory)}`
                          : ''
                      }`}
                      className={styles.bannerBtn}
                    >
                      <span>Reserve at Hub</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Book Lovers' Studio Picks */}
        <section className={styles.section} aria-label="Book lovers picks">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Book Lovers&apos; Studio Picks</h2>
              <p className={styles.sectionSub}>
                Pair studio sessions with craft and reference titles from our library catalog.
              </p>
            </div>
            <Link to="/books" className={styles.seeAllLink}>
              <span>Open Books Catalog</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className={styles.picksGrid}>
            {picksWithBooks.map((pick) => (
              <article key={pick.hobbyId} className={styles.pickCard}>
                <div
                  className={styles.bookSpine}
                  style={{
                    backgroundColor: pick.book.coverTone,
                    color: pick.book.coverAccent,
                  }}
                >
                  <span className={styles.bookTag}>{pick.hobbyLabel}</span>
                  <h3 className={styles.bookTitle}>{pick.book.title}</h3>
                  <span className={styles.bookAuthor}>{pick.book.author}</span>
                </div>

                <div className={styles.pickBody}>
                  <div>
                    <p className={styles.pickSummary}>{pick.book.summary}</p>
                    <p className={styles.pickNote}>
                      <BookOpen size={14} aria-hidden="true" />
                      <span>{pick.note}</span>
                    </p>
                  </div>

                  <div className={styles.pickLinks}>
                    <Link
                      to={`/books?tab=borrow&search=${encodeURIComponent(pick.book.title)}`}
                      className={styles.bookLink}
                    >
                      View in Books
                    </Link>
                    <Link
                      to={`/hobby-hub/rooms?category=${encodeURIComponent(pick.hobbyId)}`}
                      className={styles.wsLink}
                    >
                      Reserve Hobby Room
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Final AREA Signature Banner */}
        <section className={styles.signatureBanner} aria-label="Reserve hobby room CTA">
          <div className={styles.signatureCopy}>
            <span className={styles.signatureKicker}>AREA HOBBY HUB</span>
            <h2 className={styles.signatureTitle}>Ready for quiet studio hours?</h2>
            <p className={styles.signatureSub}>
              Pick a room, reserve hourly places, and add easels, watercolors, or calligraphy
              tools straight from our shared studio inventory.
            </p>
          </div>
          <div className={styles.signatureActions}>
            <Link to="/hobby-hub/rooms" className={styles.signaturePrimary}>
              Reserve Hobby Room
            </Link>
            <Link to="/books" className={styles.signatureSecondary}>
              Browse Books
            </Link>
          </div>
        </section>
      </div>
    </HobbyHubLayout>
  );
}
