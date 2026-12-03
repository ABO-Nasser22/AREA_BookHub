import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  LayoutGrid,
  MapPin,
  Phone,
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
 * /hobby-hub — ERD-backed Hobby Hub overview showcasing Hubs, Hobby_Categories,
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
              <h2 className={styles.sectionTitle}>Browse by Hobby Category</h2>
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

        {/* Listed_Bookings (Hobby Tables & Rooms) */}
        <section className={styles.section} aria-label="Available Hobby Table Listings">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Studio Table Listings</h2>
              <p className={styles.sectionSub}>
                Hourly rooms and worktables offered across our neighborhood Hobby Hubs.
              </p>
            </div>
            <Link to="/hobby-hub/tables" className={styles.seeAllLink}>
              <span>Reserve now</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <HobbySkeletonGrid count={3} />
          ) : (
            <div className={styles.cardsGrid3}>
              {filteredListings.map((lb) => (
                <article key={lb.Listing_ID} className={styles.tableBanner}>
                  <div className={styles.bannerCopy}>
                    <span className={styles.bannerEyebrow}>
                      <LayoutGrid size={14} aria-hidden="true" />
                      <span>{lb.Hub_Name} · {lb.Room_Name}</span>
                    </span>
                    <h3 className={styles.bannerTitle}>{lb.Type}</h3>
                    <p className={styles.bannerDesc}>
                      {lb.Description} · <strong>{lb.Available_Places}</strong> places ·{' '}
                      <strong>${lb.Price_per_hour}/hr</strong>
                    </p>
                  </div>
                  <Link
                    to={`/hobby-hub/tables?listing=${encodeURIComponent(lb.Listing_ID)}`}
                    className={styles.bannerBtn}
                  >
                    <span>Book This Table</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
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

          <div className={styles.cardsGrid3}>
            {filteredHubs.map((hub) => {
              const hubRooms = rooms.filter((r) => r.Hub_ID === hub.Hub_ID);
              const hubEquip = AVAILABLE_EQUIPMENT.filter((e) => e.Hub_ID === hub.Hub_ID);
              const hubCats = categories.filter((c) =>
                (hub.Hobby_Category_IDs || []).includes(c.Category_ID)
              );
              return (
                <article key={hub.Hub_ID} className={styles.tableBanner}>
                  <div className={styles.bannerCopy}>
                    <span className={styles.bannerEyebrow}>
                      <MapPin size={14} aria-hidden="true" />
                      <span>{hub.Location}</span>
                    </span>
                    <h3 className={styles.bannerTitle}>{hub.Hub_Name}</h3>
                    <p className={styles.bannerDesc}>{hub.Summary}</p>
                    <p className={styles.bannerDesc}>
                      <Clock size={13} aria-hidden="true" /> {hub.Opening_Hours} ·{' '}
                      <Phone size={13} aria-hidden="true" /> {hub.Phone}
                    </p>
                    <p className={styles.bannerDesc}>
                      <Wrench size={13} aria-hidden="true" /> {hubRooms.length} room(s) ·{' '}
                      {hubEquip.length} equipment kit(s) ·{' '}
                      {hubCats.map((c) => c.Name).join(', ')}
                    </p>
                  </div>
                  <Link
                    to={`/hobby-hub/tables${
                      selectedCategory !== 'All'
                        ? `?category=${encodeURIComponent(selectedCategory)}`
                        : ''
                    }`}
                    className={styles.bannerBtn}
                  >
                    <span>Reserve at Hub</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </section>

        {/* Book Lovers' Picks */}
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

          <div className={styles.booksGrid}>
            {picksWithBooks.map((pick) => (
              <Link
                key={pick.hobbyId}
                to={`/books?search=${encodeURIComponent(pick.book.title)}`}
                className={styles.bookCard}
              >
                <div
                  className={styles.bookSpineCard}
                  style={{
                    background: pick.book.coverTone,
                    color: pick.book.coverAccent,
                  }}
                  aria-hidden="true"
                >
                  <BookOpen size={20} />
                </div>
                <div className={styles.bookInfo}>
                  <span className={styles.bookTag}>Pairs with {pick.hobbyLabel}</span>
                  <h3 className={styles.bookTitle}>{pick.book.title}</h3>
                  <p className={styles.bookAuthor}>{pick.book.author}</p>
                  <p className={styles.bookNote}>{pick.note}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </HobbyHubLayout>
  );
}
