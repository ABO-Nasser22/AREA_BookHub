import {
  CalendarDays,
  Image,
  LayoutGrid,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import styles from './HobbySubnav.module.css';

const HOBBY_TABS = [
  { to: '/hobby-hub', label: 'Overview', icon: Sparkles, exact: true },
  { to: '/hobby-hub/workshops', label: 'Workshops', icon: CalendarDays },
  { to: '/hobby-hub/clubs', label: 'Clubs', icon: Users },
  { to: '/hobby-hub/tables', label: 'Tables', icon: LayoutGrid },
  { to: '/hobby-hub/showcase', label: 'Showcase', icon: Image },
];

/**
 * Horizontal sub-navigation inside Hobby Hub (scrollable tab bar on mobile).
 */
export default function HobbySubnav() {
  const { pathname } = useRouter();

  const isActive = (tab) =>
    tab.exact
      ? pathname === '/hobby-hub' || pathname === '/hobby-hub/'
      : pathname.startsWith(tab.to);

  return (
    <nav className={styles.navWrap} aria-label="Hobby Hub sections">
      <div className={styles.tabList}>
        {HOBBY_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={active ? 'page' : undefined}
              className={`${styles.tab} ${active ? styles.tabActive : ''}`}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
