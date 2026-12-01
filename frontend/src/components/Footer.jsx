import areaLogo from '../assets/area-logo.jpg';
import { Link } from '../context/RouterContext';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brandCol}>
          <Link to="/" className={styles.brandRow}>
            <img
              src={areaLogo}
              alt="AREA logo"
              width={42}
              height={42}
              loading="lazy"
              className={styles.logo}
            />
            <div>
              <p className={styles.brandTitle}>AREA — Online Library &amp; Hobby Hub</p>
              <p className={styles.brandDesc}>
                A neighborhood home for books, quiet tables, and creative hands.
              </p>
            </div>
          </Link>
        </div>

        <div className={styles.linksGrid}>
          <div className={styles.linkGroup}>
            <h3 className={styles.groupTitle}>Explore</h3>
            <Link to="/" className={styles.link}>Home</Link>
            <Link to="/books" className={styles.link}>Books</Link>
            <Link to="/reading-spaces" className={styles.link}>Reading Spaces</Link>
            <Link to="/hobby-hub" className={styles.link}>Hobby Hub</Link>
          </div>

          <div className={styles.linkGroup}>
            <h3 className={styles.groupTitle}>Services</h3>
            <Link to="/books?tab=read" className={styles.link}>Read Online</Link>
            <Link to="/books?tab=buy" className={styles.link}>Buy Books</Link>
            <Link to="/books?tab=borrow" className={styles.link}>Borrow &amp; Reserve</Link>
            <Link to="/sell-a-book" className={styles.link}>Sell Your Books</Link>
          </div>

          <div className={styles.linkGroup}>
            <h3 className={styles.groupTitle}>Account</h3>
            <Link to="/cart" className={styles.link}>Cart</Link>
            <Link to="/account" className={styles.link}>My Account</Link>
            <Link to="/auth?mode=signin" className={styles.link}>Sign In</Link>
            <Link to="/auth?mode=signup" className={styles.link}>Sign Up</Link>
          </div>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <p>© {new Date().getFullYear()} AREA BookHub · Read · Learn · Grow</p>
      </div>
    </footer>
  );
}
