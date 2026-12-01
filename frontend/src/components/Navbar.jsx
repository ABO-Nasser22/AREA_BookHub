import { useEffect, useState } from 'react';
import { Moon, ShoppingBag, Sun, User } from 'lucide-react';
import areaLogo from '../assets/area-logo.jpg';
import { useArea } from '../context/AreaContext';
import { Link, useRouter } from '../context/RouterContext';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/books', label: 'Books' },
  { to: '/reading-spaces', label: 'Reading Spaces' },
  { to: '/hobby-hub', label: 'Hobby Hub' },
];

export default function Navbar() {
  const { pathname } = useRouter();
  const { cartCount, theme, toggleTheme } = useArea();
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const transparent = isHome && !scrolled;

  const isActive = (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to));

  return (
    <header
      className={`${styles.header} ${
        transparent ? styles.headerTransparent : styles.headerSolid
      }`}
    >
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <img
            src={areaLogo}
            alt="AREA logo"
            width={40}
            height={40}
            className={styles.logo}
          />
          <div className={styles.brandText}>
            <span className={styles.brandName}>AREA</span>
            <span
              className={`${styles.brandTagline} ${
                transparent ? styles.brandTaglineLight : ''
              }`}
            >
              Online Library &amp; Hobby Hub
            </span>
          </div>
        </Link>

        <nav className={styles.desktopNav} aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`${styles.navLink} ${
                  transparent ? styles.navLinkLight : ''
                } ${
                  active
                    ? transparent
                      ? styles.navLinkLightActive
                      : styles.navLinkActive
                    : ''
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to night mode'
            }
            title={theme === 'dark' ? 'Light Mode' : 'Night Mode'}
            className={`${styles.iconBtn} ${
              transparent ? styles.iconBtnLight : ''
            }`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link
            to="/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className={`${styles.iconBtn} ${styles.desktopOnlyFlex} ${
              transparent ? styles.iconBtnLight : ''
            } ${isActive('/cart') ? styles.iconBtnActive : ''}`}
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
          </Link>

          <Link
            to="/account"
            className={`${styles.accountBtn} ${
              transparent ? styles.accountBtnLight : ''
            } ${isActive('/account') ? styles.accountBtnActive : ''}`}
          >
            <User size={16} />
            <span>Account</span>
          </Link>

          <Link to="/auth?mode=signup" className={styles.signUpBtn}>
            Sign Up
          </Link>
        </div>
      </div>
    </header>
  );
}
