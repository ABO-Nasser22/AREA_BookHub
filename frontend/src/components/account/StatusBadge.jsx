import styles from './StatusBadge.module.css';

const TONE_MAP = {
  confirmed: 'confirmed',
  active: 'confirmed',
  delivered: 'confirmed',
  returned: 'confirmed',
  accepted: 'confirmed',
  paid: 'confirmed',
  pending: 'pending',
  processing: 'pending',
  'in transit': 'pending',
  'due soon': 'pending',
  submitted: 'pending',
  'under review': 'pending',
  cancelled: 'danger',
  overdue: 'danger',
  suspended: 'danger',
  rejected: 'danger',
  declined: 'danger',
  reserved: 'info',
  'ready for pickup': 'info',
  borrowed: 'info',
  'offer ready': 'info',
  shipped: 'info',
  received: 'info',
  'shipped/received': 'info',
  info: 'info',
};

/**
 * Semantic status pill harmonizing with AREA light and dark themes.
 */
export default function StatusBadge({ status, tone }) {
  const normalized = (tone || TONE_MAP[(status || '').toLowerCase()] || 'info');
  return (
    <span className={`${styles.badge} ${styles[normalized] || styles.info}`}>
      <span className={styles.dot} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
