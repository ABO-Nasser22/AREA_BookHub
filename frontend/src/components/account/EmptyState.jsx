import { Link } from '../../context/RouterContext';
import styles from './EmptyState.module.css';

/**
 * Reusable empty-state block with optional CTA link or action button.
 */
export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  compact = false,
}) {
  return (
    <div className={`${styles.wrap} ${compact ? styles.compact : ''}`}>
      {Icon && (
        <div className={styles.iconCircle} aria-hidden="true">
          <Icon size={compact ? 20 : 24} />
        </div>
      )}
      <div className={styles.copy}>
        <h3 className={styles.title}>{title}</h3>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {actionLabel && actionTo && (
        <Link to={actionTo} className={styles.cta}>
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button type="button" onClick={onAction} className={styles.cta}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
