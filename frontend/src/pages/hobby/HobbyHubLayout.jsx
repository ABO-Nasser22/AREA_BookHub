import HobbySubnav from '../../components/hobby/HobbySubnav';
import styles from './HobbyHubLayout.module.css';

/**
 * Shared container shell for all /hobby-hub/* routes.
 */
export default function HobbyHubLayout({ children }) {
  return (
    <div className={styles.page}>
      <HobbySubnav />
      {children}
    </div>
  );
}
