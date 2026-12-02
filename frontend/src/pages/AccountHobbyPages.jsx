import { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Clock,
  LayoutGrid,
  MapPin,
  Palette,
  Plus,
  Users,
} from 'lucide-react';
import AccountLayout from '../components/account/AccountLayout';
import {
  AccountErrorState,
  AccountSkeleton,
} from '../components/account/AccountSkeleton';
import EmptyState from '../components/account/EmptyState';
import StatusBadge from '../components/account/StatusBadge';
import { useArea } from '../context/AreaContext';
import { useHobby } from '../context/HobbyContext';
import { Link } from '../context/RouterContext';
import { downloadCalendarEvent } from '../services/hobbyService';
import styles from './AccountHobbyPages.module.css';

export function AccountWorkshopsPage() {
  const {
    registrations,
    loading,
    error,
    refreshHobbyHub,
    cancelWorkshopRegistration,
  } = useHobby();
  const { notify } = useArea();
  const [tab, setTab] = useState('upcoming');

  const todayIso = new Date().toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    if (tab === 'upcoming') {
      return registrations.filter(
        (r) => r.status !== 'Cancelled' && r.status !== 'Completed' && r.dateISO >= todayIso
      );
    }
    return registrations.filter(
      (r) => r.status === 'Completed' || r.status === 'Cancelled' || r.dateISO < todayIso
    );
  }, [registrations, tab, todayIso]);

  return (
    <AccountLayout
      title="My Workshops"
      subtitle="Manage your upcoming Hobby Hub seats, download calendar invites, or review past sessions."
      headerAction={
        <Link to="/hobby-hub/workshops" className={styles.primaryBtn}>
          <Plus size={15} aria-hidden="true" />
          <span>Browse Workshops</span>
        </Link>
      }
    >
      {error && (
        <AccountErrorState message={error} onRetry={() => refreshHobbyHub()} />
      )}

      <section className={styles.sectionCard}>
        <div className={styles.tabBar} role="tablist" aria-label="Workshop filter">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'upcoming'}
            onClick={() => setTab('upcoming')}
            className={`${styles.tabBtn} ${tab === 'upcoming' ? styles.tabBtnActive : ''}`}
          >
            Upcoming
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'past'}
            onClick={() => setTab('past')}
            className={`${styles.tabBtn} ${tab === 'past' ? styles.tabBtnActive : ''}`}
          >
            Past &amp; Cancelled
          </button>
        </div>

        {loading ? (
          <AccountSkeleton rows={3} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Palette}
            title={
              tab === 'upcoming'
                ? 'No upcoming workshop seats'
                : 'No past or cancelled workshops'
            }
            description="Discover watercolor, visible mending, calligraphy, and writing salons in the Hobby Hub."
            actionLabel="Explore Workshops"
            actionTo="/hobby-hub/workshops"
          />
        ) : (
          <div className={styles.listStack}>
            {filtered.map((reg) => (
              <article key={reg.id} className={styles.itemCard}>
                <div className={styles.itemMain}>
                  <div className={styles.badges}>
                    <StatusBadge status={reg.status} />
                    <span className={styles.refPill}>{reg.bookingRef}</span>
                    {reg.format === 'Online' && (
                      <StatusBadge status="Online" tone="info" />
                    )}
                  </div>
                  <h3 className={styles.itemTitle}>
                    <Link to={`/hobby-hub/workshops/${reg.workshopId}`}>
                      {reg.title}
                    </Link>
                  </h3>
                  <p className={styles.itemMeta}>
                    <span>
                      <Calendar size={13} aria-hidden="true" /> {reg.dateLabel} · {reg.time}
                    </span>
                    <span>
                      <Clock size={13} aria-hidden="true" /> {reg.duration}
                    </span>
                    <span>
                      <MapPin size={13} aria-hidden="true" /> {reg.location}
                    </span>
                  </p>
                  <p className={styles.itemSub}>
                    {reg.seats} seat{reg.seats > 1 ? 's' : ''} ·{' '}
                    {reg.total === 0 ? 'Free' : `$${reg.total.toFixed(2)}`}
                  </p>
                </div>

                <div className={styles.itemActions}>
                  {reg.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => {
                        downloadCalendarEvent({
                          title: reg.title,
                          dateISO: reg.dateISO,
                          startTimeLabel: reg.time,
                          durationHours: 2,
                          location: reg.location,
                          description: `AREA Hobby Hub booking (${reg.bookingRef})`,
                        });
                        notify('Calendar invite (.ics) downloaded');
                      }}
                      className={styles.secondaryBtn}
                    >
                      <CalendarPlus size={14} aria-hidden="true" />
                      <span>Add to calendar</span>
                    </button>
                  )}
                  {reg.status === 'Confirmed' && reg.dateISO >= todayIso && (
                    <button
                      type="button"
                      onClick={async () => {
                        await cancelWorkshopRegistration(reg.id);
                        notify(`Cancelled seat for "${reg.title}"`);
                      }}
                      className={styles.dangerBtn}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AccountLayout>
  );
}

export function AccountClubsPage() {
  const {
    clubs,
    joinedClubIds,
    loading,
    error,
    refreshHobbyHub,
    toggleClubMembership,
  } = useHobby();
  const { notify } = useArea();

  const myClubs = useMemo(
    () => clubs.filter((c) => joinedClubIds.includes(c.id)),
    [clubs, joinedClubIds]
  );

  return (
    <AccountLayout
      title="My Clubs"
      subtitle="Neighborhood circles you belong to, upcoming meetups, and club proposals."
      headerAction={
        <Link to="/hobby-hub/clubs" className={styles.primaryBtn}>
          <Plus size={15} aria-hidden="true" />
          <span>Explore Clubs</span>
        </Link>
      }
    >
      {error && (
        <AccountErrorState message={error} onRetry={() => refreshHobbyHub()} />
      )}

      <section className={styles.sectionCard}>
        {loading ? (
          <AccountSkeleton rows={3} />
        ) : myClubs.length === 0 ? (
          <EmptyState
            icon={Users}
            title="You haven't joined any clubs yet"
            description="Join a knitting circle, sketchbook morning, tabletop guild, or writers' room."
            actionLabel="Browse Clubs"
            actionTo="/hobby-hub/clubs"
          />
        ) : (
          <div className={styles.listStack}>
            {myClubs.map((club) => (
              <article key={club.id} className={styles.itemCard}>
                <div className={styles.itemMain}>
                  <div className={styles.badges}>
                    <span className={styles.catPill}>{club.category}</span>
                    {club.isPendingApproval && (
                      <StatusBadge status="Pending review" tone="pending" />
                    )}
                  </div>
                  <h3 className={styles.itemTitle}>
                    <Link to={`/hobby-hub/clubs/${club.id}`}>{club.name}</Link>
                  </h3>
                  <p className={styles.itemMeta}>
                    <span>
                      <Calendar size={13} aria-hidden="true" /> {club.schedule}
                    </span>
                    <span>
                      <MapPin size={13} aria-hidden="true" /> {club.nextMeetup}
                    </span>
                  </p>
                </div>

                <div className={styles.itemActions}>
                  <Link to={`/hobby-hub/clubs/${club.id}`} className={styles.secondaryBtn}>
                    Open Club
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      await toggleClubMembership(club.id);
                      notify(`Left ${club.name}`);
                    }}
                    className={styles.dangerBtn}
                  >
                    Leave
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AccountLayout>
  );
}

export function AccountTablesPage() {
  const {
    tableBookings,
    loading,
    error,
    refreshHobbyHub,
    cancelTableBooking,
  } = useHobby();
  const { notify } = useArea();

  return (
    <AccountLayout
      title="My Table Bookings"
      subtitle="Craft tables, studio nooks, and game tables reserved across AREA studios."
      headerAction={
        <Link to="/hobby-hub/tables" className={styles.primaryBtn}>
          <Plus size={15} aria-hidden="true" />
          <span>Reserve a Table</span>
        </Link>
      }
    >
      {error && (
        <AccountErrorState message={error} onRetry={() => refreshHobbyHub()} />
      )}

      <section className={styles.sectionCard}>
        {loading ? (
          <AccountSkeleton rows={3} />
        ) : tableBookings.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="No hobby table bookings yet"
            description="Reserve a Craft Table, Art Studio Nook, Game Table, or Group Table by the hour."
            actionLabel="Reserve a Hobby Table"
            actionTo="/hobby-hub/tables"
          />
        ) : (
          <div className={styles.listStack}>
            {tableBookings.map((tb) => (
              <article key={tb.id} className={styles.itemCard}>
                <div className={styles.itemMain}>
                  <div className={styles.badges}>
                    <StatusBadge status={tb.status} />
                    <span className={styles.refPill}>{tb.bookingRef}</span>
                  </div>
                  <h3 className={styles.itemTitle}>
                    {tb.tableTypeName} · {tb.studioName}
                  </h3>
                  <p className={styles.itemMeta}>
                    <span>
                      <Calendar size={13} aria-hidden="true" /> {tb.dateLabel}
                    </span>
                    <span>
                      <Clock size={13} aria-hidden="true" /> {tb.timeRange} ({tb.duration}h)
                    </span>
                    <span>
                      <Users size={13} aria-hidden="true" /> {tb.partySize} makers
                    </span>
                  </p>
                  {tb.addOnLabels?.length > 0 && (
                    <p className={styles.itemSub}>
                      Add-ons: {tb.addOnLabels.join(', ')}
                    </p>
                  )}
                </div>

                <div className={styles.itemActions}>
                  <strong className={styles.price}>${tb.total.toFixed(2)}</strong>
                  {tb.status !== 'Cancelled' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          downloadCalendarEvent({
                            title: `${tb.tableTypeName} at ${tb.studioName}`,
                            dateISO: tb.dateStr,
                            startTimeLabel: tb.startHour,
                            durationHours: tb.duration,
                            location: tb.studioName,
                            description: `Table booking (${tb.bookingRef})`,
                          });
                          notify('Calendar invite (.ics) downloaded');
                        }}
                        className={styles.secondaryBtn}
                      >
                        <CalendarPlus size={14} aria-hidden="true" />
                        <span>Calendar</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await cancelTableBooking(tb.id);
                          notify('Table reservation cancelled');
                        }}
                        className={styles.dangerBtn}
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AccountLayout>
  );
}
