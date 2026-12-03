import { Edit3, PauseCircle, PlayCircle, Trash2 } from 'lucide-react';
import StatusBadge from '../account/StatusBadge';
import styles from './ListingCard.module.css';

function getInitials(title) {
  return (title || 'BK')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

/**
 * Seller Listed_Book card for /account/sales with ERD-aligned actions:
 * Edit, Toggle Status (Available <-> Paused), and deferred-commit Remove with Undo.
 */
export default function ListingCard({
  listing,
  pendingRemoval = false,
  onEdit,
  onToggleStatus,
  onRemove,
}) {
  return (
    <article
      className={styles.card}
      style={pendingRemoval ? { opacity: 0.62, borderStyle: 'dashed' } : undefined}
    >
      <div className={styles.topRow}>
        <div
          className={styles.coverFallback}
          style={{
            background: listing.coverTone || 'var(--area-sage-dark)',
            color: listing.coverAccent || 'var(--area-text-inverse)',
          }}
          aria-hidden="true"
        >
          <span className={styles.spine} />
          <span>{getInitials(listing.Title)}</span>
        </div>

        <div className={styles.main}>
          <div className={styles.titleLine}>
            <div>
              <h3 className={styles.title}>{listing.Title}</h3>
              <p className={styles.author}>
                {listing.Author} · {listing.Digital_or_Physical} · {listing.Category_Name}
              </p>
            </div>
            <StatusBadge status={pendingRemoval ? 'cancelling...' : listing.Status} />
          </div>

          <div className={styles.metaRow}>
            <span>Listing_ID: {listing.Listing_ID}</span>
            <span>Qty: {listing.Quantity}</span>
            <span>Price: ${Number(listing.Price || 0).toFixed(2)}</span>
            <span>
              {listing.Rent_Capability
                ? `Rent: $${Number(listing.Rent_Price_Per_Week || 0).toFixed(2)}/wk`
                : 'Purchase only'}
            </span>
          </div>

          {listing.Description && (
            <p className={styles.author} style={{ marginTop: 4 }}>
              {listing.Description}
            </p>
          )}
        </div>
      </div>

      <div className={styles.actionsRow}>
        <button
          type="button"
          disabled={pendingRemoval}
          onClick={() => onEdit?.(listing.Listing_ID)}
          className={styles.secondaryBtn}
        >
          <Edit3 size={14} aria-hidden="true" />
          <span>Edit</span>
        </button>

        <button
          type="button"
          disabled={pendingRemoval || Number(listing.Quantity) === 0}
          onClick={() => onToggleStatus?.(listing)}
          className={styles.secondaryBtn}
        >
          {listing.Status === 'Available' ? (
            <>
              <PauseCircle size={14} aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <PlayCircle size={14} aria-hidden="true" />
              <span>Activate</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={pendingRemoval}
          onClick={() => onRemove?.(listing)}
          className={styles.dangerBtn}
        >
          <Trash2 size={14} aria-hidden="true" />
          <span>{pendingRemoval ? 'Removing…' : 'Remove'}</span>
        </button>
      </div>
    </article>
  );
}
