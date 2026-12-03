import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  CreditCard,
  Info,
  Palette,
  Plus,
  Sparkles,
} from 'lucide-react';
import AccountLayout from '../components/account/AccountLayout';
import {
  AccountErrorState,
  AccountSkeleton,
} from '../components/account/AccountSkeleton';
import AuthForm from '../components/account/AuthForm';
import BookingCard from '../components/account/BookingCard';
import EmptyState from '../components/account/EmptyState';
import OrderItem from '../components/account/OrderItem';
import ProfileForm from '../components/account/ProfileForm';
import ReaderCard from '../components/account/ReaderCard';
import WishlistCard from '../components/account/WishlistCard';
import { useArea } from '../context/AreaContext';
import { useAuth } from '../context/AuthContext';
import { useHobby } from '../context/HobbyContext';
import { Link, useRouter } from '../context/RouterContext';
import {
  canRoleAccessPath,
  getDashboardPathForRole,
  normalizeRole,
} from '../config/roles';
import secondaryStyles from './SecondaryPages.module.css';
import styles from './AccountPages.module.css';

const ORDER_TABS = [
  { id: 'orders', label: 'Orders' },
  { id: 'borrowed', label: 'Borrowed' },
  { id: 'reserved', label: 'Reserved' },
];

const BOOKING_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'cancelled', label: 'Cancelled' },
];

function sanitizeRedirect(raw) {
  if (!raw || typeof raw !== 'string') return '/account';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/account';
  return raw;
}

/**
 * Guards private /account/* sub-routes; redirects signed-out visitors
 * to the navigation bar's /auth sign-in page and returns them afterward.
 */
export function ProtectedAccountRoute({ children }) {
  const { authReady, isAuthenticated } = useAuth();
  const { pathname, search, navigate } = useRouter();

  useEffect(() => {
    if (authReady && !isAuthenticated) {
      const target = `${pathname}${search || ''}`;
      navigate(`/auth?mode=signin&redirect=${encodeURIComponent(target)}`, {
        replace: true,
      });
    }
  }, [authReady, isAuthenticated, pathname, search, navigate]);

  if (!authReady) {
    return (
      <div className={styles.authPage}>
        <AccountSkeleton rows={3} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return children;
}

/**
 * Sign-in / Sign-up page under /account/sign-in and /account/sign-up.
 */
export function AccountAuthPage({ initialMode = 'signin' }) {
  const { authReady, isAuthenticated, user } = useAuth();
  const { searchParams, navigate } = useRouter();
  const [mode, setMode] = useState(initialMode);

  const redirectParam = searchParams.get('redirect');
  const redirectTarget = sanitizeRedirect(redirectParam);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (authReady && isAuthenticated) {
      const role = normalizeRole(user);
      const fallback = getDashboardPathForRole(role);
      const target =
        redirectParam && canRoleAccessPath(role, redirectTarget)
          ? redirectTarget
          : fallback;
      navigate(target, { replace: true });
    }
  }, [authReady, isAuthenticated, user, redirectParam, redirectTarget, navigate]);

  const handleSwitchMode = (nextMode) => {
    setMode(nextMode);
    const suffix = redirectParam
      ? `?redirect=${encodeURIComponent(redirectParam)}`
      : '';
    navigate(
      `${nextMode === 'signup' ? '/account/sign-up' : '/account/sign-in'}${suffix}`,
      { replace: true }
    );
  };

  return (
    <div className={styles.authPage}>
      <AuthForm
        mode={mode}
        redirectNotice={
          redirectParam
            ? 'Sign in to continue to your requested account section.'
            : ''
        }
        onSwitchMode={handleSwitchMode}
        onSuccess={(account) => {
          const role = normalizeRole(account);
          const fallback = getDashboardPathForRole(role);
          const target =
            redirectParam && canRoleAccessPath(role, redirectTarget)
              ? redirectTarget
              : fallback;
          navigate(target, { replace: true });
        }}
      />
    </div>
  );
}

/**
 * Signed-out placeholder view matching the original /account layout.
 */
function SignedOutAccountView() {
  const { bookings, orders, cancelBooking, notify } = useArea();

  return (
    <div className={secondaryStyles.page}>
      <div className={secondaryStyles.accountTop}>
        <div>
          <h1 className={secondaryStyles.title}>Account</h1>
          <p className={secondaryStyles.subtitle}>
            Manage your reader&apos;s card, reading space reservations, and book orders.
          </p>
        </div>
        <div className={secondaryStyles.authLinks}>
          <Link
            to="/auth?mode=signin&redirect=/account"
            className={secondaryStyles.secondaryBtn}
          >
            Sign In
          </Link>
          <Link
            to="/auth?mode=signup&redirect=/account"
            className={secondaryStyles.primaryBtn}
          >
            Sign Up
          </Link>
        </div>
      </div>

      <div className={secondaryStyles.twoCol}>
        <section className={secondaryStyles.card}>
          <h2 className={secondaryStyles.sectionHeading}>
            <CalendarCheck size={18} />
            <span>Reading Space Bookings</span>
          </h2>
          {bookings.length === 0 ? (
            <p className={secondaryStyles.emptyText}>
              No reading space reservations yet.{' '}
              <Link to="/reading-spaces" className={secondaryStyles.inlineLink}>
                Book a space
              </Link>
              .
            </p>
          ) : (
            <div className={secondaryStyles.listStack}>
              {bookings.map((b) => (
                <div key={b.id} className={secondaryStyles.listItem}>
                  <div>
                    <p className={secondaryStyles.itemTitle}>
                      {b.locationName} · {b.spotName}
                    </p>
                    <p className={secondaryStyles.itemSub}>
                      {b.dateLabel} · {b.timeRange} · {b.seats} reader
                      {b.seats > 1 ? 's' : ''}
                    </p>
                    <span
                      className={`${secondaryStyles.statusTag} ${
                        b.status === 'Cancelled' ? secondaryStyles.statusCancelled : ''
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div className={secondaryStyles.cartRight}>
                    <span className={secondaryStyles.price}>
                      ${b.total.toFixed(2)}
                    </span>
                    {b.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => {
                          cancelBooking(b.id);
                          notify('Booking cancelled');
                        }}
                        className={secondaryStyles.cancelLink}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className={secondaryStyles.card}>
          <h2 className={secondaryStyles.sectionHeading}>
            <BookOpen size={18} />
            <span>Book Orders &amp; Lendings</span>
          </h2>
          {orders.length === 0 ? (
            <p className={secondaryStyles.emptyText}>
              No book orders yet.{' '}
              <Link to="/books" className={secondaryStyles.inlineLink}>
                Explore Books
              </Link>
              .
            </p>
          ) : (
            <div className={secondaryStyles.listStack}>
              {orders.map((o) => (
                <div key={o.id} className={secondaryStyles.listItem}>
                  <div>
                    <p className={secondaryStyles.itemTitle}>{o.title}</p>
                    <p className={secondaryStyles.itemSub}>{o.detail}</p>
                    <span className={secondaryStyles.statusTag}>{o.status}</span>
                  </div>
                  <span className={secondaryStyles.price}>${o.total.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/**
 * Main /account route: renders Signed-Out view or Signed-In Overview Dashboard.
 */
export function AccountOverviewPage() {
  const {
    user,
    isAuthenticated,
    authReady,
    bookings,
    orders,
    wishlist,
    dashboardLoading,
    dashboardError,
    refreshDashboard,
    cancelBooking,
    rescheduleBooking,
    renewOrder,
    returnOrder,
    removeFromWishlist,
    loadSampleActivity,
  } = useAuth();
  const { registrations, joinedClubIds, tableBookings } = useHobby();
  const { notify } = useArea();
  const [orderTab, setOrderTab] = useState('orders');

  const filteredOrders = useMemo(
    () => orders.filter((item) => item.category === orderTab),
    [orders, orderTab]
  );

  if (!authReady) {
    return (
      <div className={styles.authPage}>
        <AccountSkeleton rows={3} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <SignedOutAccountView />;
  }

  const hasNoActivity =
    bookings.length === 0 && orders.length === 0 && wishlist.length === 0;

  return (
    <AccountLayout
      title={`Welcome back, ${user?.name}`}
      subtitle="Manage your reader's card, quiet reading space reservations, and book orders."
      headerAction={
        <>
          {hasNoActivity && (
            <button
              type="button"
              onClick={async () => {
                await loadSampleActivity();
                notify('Sample library activity loaded');
              }}
              className={styles.secondaryCta}
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>Load Sample Activity</span>
            </button>
          )}
          <Link to="/reading-spaces" className={styles.primaryCta}>
            <Plus size={15} aria-hidden="true" />
            <span>Book a space</span>
          </Link>
        </>
      }
    >
      {dashboardError && (
        <AccountErrorState
          message={dashboardError}
          onRetry={() => refreshDashboard()}
        />
      )}

      {/* Row 1: Reader's Card + Saved Books */}
      <div className={styles.topGrid}>
        <div className={styles.cardCol}>
          {dashboardLoading ? (
            <AccountSkeleton variant="card" />
          ) : (
            <ReaderCard user={user} />
          )}
        </div>
        <div className={styles.wishlistCol}>
          {dashboardLoading ? (
            <AccountSkeleton rows={2} />
          ) : (
            <WishlistCard
              items={wishlist}
              onRemove={async (id) => {
                await removeFromWishlist(id);
                notify('Removed from saved books');
              }}
            />
          )}
        </div>
      </div>

      {/* Row 2: Reading Space Bookings */}
      <section className={styles.sectionCard} aria-label="Reading space bookings">
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>
              <CalendarCheck size={19} aria-hidden="true" />
              <span>Reading Space Bookings</span>
            </h2>
            <p className={styles.sectionSub}>
              Upcoming and recent quiet table reservations.
            </p>
          </div>
          <div className={styles.sectionActions}>
            <Link to="/account/bookings" className={styles.textLink}>
              View all ({bookings.length})
            </Link>
            <Link to="/reading-spaces" className={styles.secondaryCta}>
              Book a space
            </Link>
          </div>
        </div>

        {dashboardLoading ? (
          <AccountSkeleton rows={2} />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No reading space reservations yet"
            description="Reserve a sunlit window nook or quiet oak desk at one of our neighborhood hubs."
            actionLabel="Book a space"
            actionTo="/reading-spaces"
          />
        ) : (
          <div className={styles.listStack}>
            {bookings.slice(0, 3).map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                compact
                onCancel={async (id) => {
                  await cancelBooking(id);
                  notify('Booking cancelled');
                }}
                onReschedule={async (id, updates) => {
                  await rescheduleBooking(id, updates);
                  notify('Booking rescheduled');
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Row 3: Hobby Hub Registrations */}
      <section className={styles.sectionCard} aria-label="Hobby Hub registrations">
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>
              <Palette size={19} aria-hidden="true" />
              <span>Hobby Hub Registrations</span>
            </h2>
            <p className={styles.sectionSub}>
              Workshops, neighborhood clubs, and studio table bookings.
            </p>
          </div>
          <div className={styles.sectionActions}>
            <Link to="/account/workshops" className={styles.textLink}>
              My Workshops ({registrations.filter((r) => r.status !== 'Cancelled').length})
            </Link>
            <Link to="/hobby-hub" className={styles.secondaryCta}>
              Visit Hobby Hub
            </Link>
          </div>
        </div>

        <div className={styles.hobbySummaryGrid}>
          <Link to="/account/workshops" className={styles.hobbyStatCard}>
            <span className={styles.hobbyStatLabel}>Workshops</span>
            <strong className={styles.hobbyStatValue}>
              {registrations.filter((r) => r.status === 'Confirmed').length} upcoming
            </strong>
            <span className={styles.hobbyStatHint}>
              {registrations[0]?.title || 'Explore hands-on studio classes'}
            </span>
          </Link>

          <Link to="/account/clubs" className={styles.hobbyStatCard}>
            <span className={styles.hobbyStatLabel}>Neighborhood Clubs</span>
            <strong className={styles.hobbyStatValue}>
              {joinedClubIds.length} joined
            </strong>
            <span className={styles.hobbyStatHint}>
              Weekly stitch, sketch &amp; writing circles
            </span>
          </Link>

          <Link to="/account/tables" className={styles.hobbyStatCard}>
            <span className={styles.hobbyStatLabel}>Hobby Tables</span>
            <strong className={styles.hobbyStatValue}>
              {tableBookings.filter((t) => t.status !== 'Cancelled').length} reserved
            </strong>
            <span className={styles.hobbyStatHint}>
              {tableBookings[0]?.tableTypeName || 'Craft tables & studio nooks'}
            </span>
          </Link>
        </div>
      </section>

      {/* Row 4: Book Orders & Lendings with tabs */}
      <section className={styles.sectionCard} aria-label="Book orders and lendings">
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>
              <BookOpen size={19} aria-hidden="true" />
              <span>Book Orders &amp; Lendings</span>
            </h2>
            <p className={styles.sectionSub}>
              Track book purchases, active library lendings, and pickup holds.
            </p>
          </div>
          <Link to="/account/orders" className={styles.textLink}>
            Open full ledger
          </Link>
        </div>

        <div className={styles.tabBar} role="tablist" aria-label="Order categories">
          {ORDER_TABS.map((tab) => {
            const count = orders.filter((o) => o.category === tab.id).length;
            const active = orderTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setOrderTab(tab.id)}
                className={`${styles.tabBtn} ${active ? styles.tabBtnActive : ''}`}
              >
                <span>{tab.label}</span>
                <span className={styles.tabCount}>{count}</span>
              </button>
            );
          })}
        </div>

        {dashboardLoading ? (
          <AccountSkeleton rows={2} />
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={`No ${orderTab} items yet`}
            description="Browse our curated collection of fiction, science, craft journals, and lendings."
            actionLabel="Explore Books"
            actionTo="/books"
          />
        ) : (
          <div className={styles.listStack}>
            {filteredOrders.map((item) => (
              <OrderItem
                key={item.id}
                item={item}
                compact
                onRenew={async (id) => {
                  await renewOrder(id);
                  notify('Lending renewed for 14 days');
                }}
                onReturn={async (id) => {
                  await returnOrder(id);
                  notify('Return logged on your reader card');
                }}
              />
            ))}
          </div>
        )}
      </section>
    </AccountLayout>
  );
}

/**
 * /account/card — Dedicated Reader's Card view.
 */
export function AccountCardPage() {
  const { user, dashboardLoading, dashboardError, refreshDashboard } = useAuth();

  return (
    <AccountLayout
      title="Reader's Card"
      subtitle="Present your digital AREA card at any neighborhood reading desk or studio."
    >
      {dashboardError && (
        <AccountErrorState
          message={dashboardError}
          onRetry={() => refreshDashboard()}
        />
      )}

      {dashboardLoading ? (
        <AccountSkeleton variant="card" />
      ) : (
        <div className={styles.cardPageGrid}>
          <ReaderCard user={user} expanded />

          <section className={styles.sectionCard} aria-label="Membership details">
            <h2 className={styles.sectionTitle}>
              <CreditCard size={18} aria-hidden="true" />
              <span>Card Privileges &amp; Guidelines</span>
            </h2>
            <ul className={styles.infoList}>
              <li>
                <Info size={15} aria-hidden="true" />
                <span>
                  Borrow up to <strong>{user?.readerCard?.borrowLimit || 6} books</strong> at a
                  time for 14-day lending windows with up to 2 renewals.
                </span>
              </li>
              <li>
                <Info size={15} aria-hidden="true" />
                <span>
                  Priority quiet table check-in at{' '}
                  <strong>{user?.readerCard?.homeBranch}</strong> and partner branches.
                </span>
              </li>
              <li>
                <Info size={15} aria-hidden="true" />
                <span>
                  Complimentary entry to monthly neighborhood reading circles and ink
                  studies.
                </span>
              </li>
            </ul>
          </section>
        </div>
      )}
    </AccountLayout>
  );
}

/**
 * /account/bookings — Dedicated Reading Space Bookings page.
 */
export function AccountBookingsPage() {
  const {
    bookings,
    dashboardLoading,
    dashboardError,
    refreshDashboard,
    cancelBooking,
    rescheduleBooking,
  } = useAuth();
  const { notify } = useArea();
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    if (filter === 'upcoming') {
      return bookings.filter((b) => b.status !== 'Cancelled');
    }
    if (filter === 'cancelled') {
      return bookings.filter((b) => b.status === 'Cancelled');
    }
    return bookings;
  }, [bookings, filter]);

  return (
    <AccountLayout
      title="Reading Space Bookings"
      subtitle="Review upcoming quiet tables, reschedule hours, or release a reservation."
      headerAction={
        <Link to="/reading-spaces" className={styles.primaryCta}>
          <Plus size={15} aria-hidden="true" />
          <span>Book a space</span>
        </Link>
      }
    >
      {dashboardError && (
        <AccountErrorState
          message={dashboardError}
          onRetry={() => refreshDashboard()}
        />
      )}

      <section className={styles.sectionCard}>
        <div className={styles.tabBar} role="tablist" aria-label="Booking filter">
          {BOOKING_FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                className={`${styles.tabBtn} ${active ? styles.tabBtnActive : ''}`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {dashboardLoading ? (
          <AccountSkeleton rows={3} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title={
              filter === 'cancelled'
                ? 'No cancelled reservations'
                : 'No reading space reservations yet'
            }
            description="Find a quiet desk, sunlit window nook, or group table across four neighborhood hubs."
            actionLabel="Book a space"
            actionTo="/reading-spaces"
          />
        ) : (
          <div className={styles.listStack}>
            {filtered.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onCancel={async (id) => {
                  await cancelBooking(id);
                  notify('Booking cancelled');
                }}
                onReschedule={async (id, updates) => {
                  await rescheduleBooking(id, updates);
                  notify('Booking rescheduled');
                }}
              />
            ))}
          </div>
        )}
      </section>
    </AccountLayout>
  );
}

/**
 * /account/orders — Dedicated Book Orders & Lendings page.
 */
export function AccountOrdersPage() {
  const {
    orders,
    dashboardLoading,
    dashboardError,
    refreshDashboard,
    renewOrder,
    returnOrder,
  } = useAuth();
  const { notify } = useArea();
  const [activeTab, setActiveTab] = useState('orders');

  const items = useMemo(
    () => orders.filter((o) => o.category === activeTab),
    [orders, activeTab]
  );

  return (
    <AccountLayout
      title="Book Orders & Lendings"
      subtitle="Manage your purchased editions, active lendings, renewals, and pickup holds."
      headerAction={
        <Link to="/books" className={styles.primaryCta}>
          <BookOpen size={15} aria-hidden="true" />
          <span>Explore Books</span>
        </Link>
      }
    >
      {dashboardError && (
        <AccountErrorState
          message={dashboardError}
          onRetry={() => refreshDashboard()}
        />
      )}

      <section className={styles.sectionCard}>
        <div className={styles.tabBar} role="tablist" aria-label="Order & lending tabs">
          {ORDER_TABS.map((tab) => {
            const count = orders.filter((o) => o.category === tab.id).length;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`${styles.tabBtn} ${active ? styles.tabBtnActive : ''}`}
              >
                <span>{tab.label}</span>
                <span className={styles.tabCount}>{count}</span>
              </button>
            );
          })}
        </div>

        {dashboardLoading ? (
          <AccountSkeleton rows={3} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={`No ${activeTab} books yet`}
            description="Visit the AREA catalog to buy editions, borrow physical volumes, or place a pickup hold."
            actionLabel="Explore Books"
            actionTo="/books"
          />
        ) : (
          <div className={styles.listStack}>
            {items.map((item) => (
              <OrderItem
                key={item.id}
                item={item}
                onRenew={async (id) => {
                  await renewOrder(id);
                  notify('Lending renewed for 14 days');
                }}
                onReturn={async (id) => {
                  await returnOrder(id);
                  notify('Return logged on your reader card');
                }}
              />
            ))}
          </div>
        )}
      </section>
    </AccountLayout>
  );
}

/**
 * /account/settings — Profile & Settings page.
 */
export function AccountSettingsPage() {
  const {
    user,
    initials,
    updateProfile,
    changePassword,
    updatePreferences,
    signOut,
    deleteAccount,
  } = useAuth();
  const { notify } = useArea();
  const { navigate } = useRouter();

  return (
    <AccountLayout
      title="Profile & Settings"
      subtitle="Update your reader profile, password, notification preferences, or account status."
    >
      <ProfileForm
        user={user}
        initials={initials}
        onSaveProfile={updateProfile}
        onChangePassword={changePassword}
        onSavePreferences={updatePreferences}
        onSignOut={async () => {
          await signOut();
          notify('You have signed out');
          navigate('/account');
        }}
        onDeleteAccount={async () => {
          await deleteAccount();
          navigate('/account');
        }}
      />
    </AccountLayout>
  );
}
