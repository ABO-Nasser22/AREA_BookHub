import {
  BookOpen,
  Home,
  LampDesk,
  Paintbrush,
  ShoppingBag,
  User,
} from 'lucide-react';
import { useArea } from '../context/AreaContext';
import { Link, useRouter } from '../context/RouterContext';
import styles from './MobileBottomNav.module.css';

const BOTTOM_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/books', label: 'Books', icon: BookOpen },
  { to: '/reading-spaces', label: 'Spaces', icon: LampDesk },
  { to: '/hobby-hub', label: 'Hobby', icon: Paintbrush },
  { to: '/cart', label: 'Cart', icon: ShoppingBag, showBadge: true },
  { to: '/account', label: 'Account', icon: User },
];

export default function MobileBottomNav() {
  const { pathname } = useRouter();
  const { cartCount } = useArea();

  const isActive = (to) =>
    to === '/' ? pathname === '/' : pathname.startsWith(to);

  return (
    <nav className={styles.bottomNav} aria-label="Mobile bottom navigation">
      <div className={styles.inner}>
        {BOTTOM_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`${styles.item} ${active ? styles.itemActive : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <span className={styles.iconWrap}>
                <Icon size={19} strokeWidth={active ? 2.2 : 1.8} />
                {item.showBadge && cartCount > 0 && (
                  <span className={styles.badge}>{cartCount}</span>
                )}
              </span>
              <span className={styles.label}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
