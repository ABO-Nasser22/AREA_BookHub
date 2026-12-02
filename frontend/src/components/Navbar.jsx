import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  ChevronDown,
  LogOut,
  Moon,
  Palette,
  ShoppingBag,
  Sun,
  Tag,
  User,
} from 'lucide-react';
import areaLogo from '../assets/area-logo.jpg';
import { useArea } from '../context/AreaContext';
import { useAuth } from '../context/AuthContext';
import { Link, useRouter } from '../context/RouterContext';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/books', label: 'Books' },
  { to: '/reading-spaces', label: 'Reading Spaces' },
  { to: '/hobby-hub', label: 'Hobby Hub', icon: Palette },
  { to: '/sell', label: 'Sell a Book' },
];

export default function Navbar() {
  const { pathname, navigate } = useRouter();
  const { cartCount, theme, toggleTheme, notify } = useArea();
  const { user, initials, isAuthenticated, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOut();
    notify('Signed out of AREA');
    if (pathname.startsWith('/account')) {
      navigate('/account');
    }
  };

  const transparent = isHome && !scrolled;

  const isActive = (to) => {
    if (to === '/') return pathname === '/';
    if (to === '/sell') {
      return pathname.startsWith('/sell');
    }
    return pathname.startsWith(to);
  };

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
            width={52}
            height={52}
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
            const NavIcon = item.icon;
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
                {NavIcon && <NavIcon size={15} aria-hidden="true" />}
                <span>{item.label}</span>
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

          {isAuthenticated ? (
            <div className={styles.userMenuWrap} ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Open user menu"
                className={`${styles.userTrigger} ${
                  transparent ? styles.userTriggerLight : ''
                }`}
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className={styles.userAvatarImg}
                  />
                ) : (
                  <span
                    className={`${styles.userInitials} ${
                      styles[`tone_${user?.avatarColor || 'sage'}`]
                    }`}
                    aria-hidden="true"
                  >
                    {initials}
                  </span>
                )}
                <span className={styles.userName}>{user?.name?.split(' ')[0]}</span>
                <ChevronDown
                  size={14}
                  className={`${styles.chevron} ${menuOpen ? styles.chevronOpen : ''}`}
                  aria-hidden="true"
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Account menu"
                  className={styles.dropdown}
                >
                  <div className={styles.dropdownHeader}>
                    <p className={styles.dropdownName}>{user?.name}</p>
                    <p className={styles.dropdownEmail}>{user?.email}</p>
                  </div>

                  <Link
                    to="/account"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className={styles.dropdownItem}
                  >
                    <User size={15} aria-hidden="true" />
                    <span>My Account</span>
                  </Link>
                  <Link
                    to="/account/bookings"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className={styles.dropdownItem}
                  >
                    <CalendarCheck size={15} aria-hidden="true" />
                    <span>My Bookings</span>
                  </Link>
                  <Link
                    to="/account/workshops"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className={styles.dropdownItem}
                  >
                    <Palette size={15} aria-hidden="true" />
                    <span>My Workshops</span>
                  </Link>
                  <Link
                    to="/account/orders"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className={styles.dropdownItem}
                  >
                    <BookOpen size={15} aria-hidden="true" />
                    <span>My Orders</span>
                  </Link>
                  <Link
                    to="/account/sales"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className={styles.dropdownItem}
                  >
                    <Tag size={15} aria-hidden="true" />
                    <span>My Listings</span>
                  </Link>

                  <div className={styles.dropdownDivider} />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className={`${styles.dropdownItem} ${styles.dropdownSignOut}`}
                  >
                    <LogOut size={15} aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/auth?mode=signup" className={styles.signUpBtn}>
              Sign Up
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
