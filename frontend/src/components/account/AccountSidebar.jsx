import {
  BookOpen,
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Palette,
  Settings,
  Tag,
  Users,
} from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import styles from './AccountSidebar.module.css';

export const ACCOUNT_NAV_ITEMS = [
  { to: '/account', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/account/card', label: "Reader's Card", icon: CreditCard },
  { to: '/account/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/account/workshops', label: 'My Workshops', icon: Palette },
  { to: '/account/clubs', label: 'My Clubs', icon: Users },
  { to: '/account/tables', label: 'My Table Bookings', icon: LayoutGrid },
  { to: '/account/orders', label: 'Orders & Lendings', icon: BookOpen },
  { to: '/account/sales', label: 'My Listings', icon: Tag },
  { to: '/account/settings', label: 'Settings', icon: Settings },
];

/**
 * Responsive account sub-navigation: vertical sidebar on desktop,
 * horizontal scrollable tabs on mobile.
 */
export default function AccountSidebar({
  user,
  initials,
  activeBookingCount = 0,
  workshopCount = 0,
  clubCount = 0,
  tableCount = 0,
  overdueCount = 0,
  offerReadyCount = 0,
  onSignOut,
}) {
  const { pathname } = useRouter();

  const isActive = (item) =>
    item.exact ? pathname === item.to : pathname.startsWith(item.to);

  return (
    <aside className={styles.aside} aria-label="Account sections">
      <div className={styles.profileSnippet}>
        {user?.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className={styles.avatarImg}
          />
        ) : (
          <div
            className={`${styles.avatarCircle} ${
              styles[`tone_${user?.avatarColor || 'sage'}`]
            }`}
            aria-hidden="true"
          >
            {initials}
          </div>
        )}
        <div className={styles.profileText}>
          <p className={styles.name}>{user?.name}</p>
          <p className={styles.memberId}>{user?.readerCard?.memberId}</p>
        </div>
      </div>

      <nav className={styles.nav} aria-label="Account navigation">
        {ACCOUNT_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          const count =
            item.to === '/account/bookings'
              ? activeBookingCount
              : item.to === '/account/workshops'
                ? workshopCount
                : item.to === '/account/clubs'
                  ? clubCount
                  : item.to === '/account/tables'
                    ? tableCount
                    : item.to === '/account/orders' && overdueCount > 0
                      ? overdueCount
                      : item.to === '/account/sales' && offerReadyCount > 0
                        ? offerReadyCount
                        : 0;

          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`${styles.navItem} ${active ? styles.navItemActive : ''}`}
            >
              <Icon size={17} aria-hidden="true" />
              <span className={styles.navLabel}>{item.label}</span>
              {count > 0 && (
                <span
                  className={`${styles.pill} ${
                    item.to === '/account/orders' ? styles.pillDanger : ''
                  }`}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {onSignOut && (
        <button type="button" onClick={onSignOut} className={styles.signOutBtn}>
          <LogOut size={16} aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      )}
    </aside>
  );
}
