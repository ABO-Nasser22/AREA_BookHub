import { Bookmark, Trash2 } from 'lucide-react';
import { Link } from '../../context/RouterContext';
import EmptyState from './EmptyState';
import styles from './WishlistCard.module.css';

/**
 * Small Wishlist / Saved Books card for the account dashboard.
 */
export default function WishlistCard({ items, onRemove }) {
  return (
    <section className={styles.card} aria-label="Wishlist and saved books">
      <div className={styles.header}>
        <h2 className={styles.heading}>
          <Bookmark size={18} aria-hidden="true" />
          <span>Saved Books</span>
        </h2>
        <Link to="/books" className={styles.browseLink}>
          Browse catalog
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          compact
          icon={Bookmark}
          title="No saved books yet"
          description="Keep favorite volumes close by while browsing the catalog."
          actionLabel="Explore Books"
          actionTo="/books"
        />
      ) : (
        <ul className={styles.list}>
          {items.map((book) => (
            <li key={book.id} className={styles.row}>
              <div
                className={styles.swatch}
                style={{
                  background: book.coverTone || 'var(--area-sage-dark)',
                  color: book.coverAccent || 'var(--area-text-inverse)',
                }}
                aria-hidden="true"
              >
                {(book.title || 'B').slice(0, 1)}
              </div>
              <div className={styles.info}>
                <p className={styles.title}>{book.title}</p>
                <p className={styles.sub}>
                  {book.author} · ${book.buyPrice}
                </p>
              </div>
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(book.id)}
                  className={styles.removeBtn}
                  aria-label={`Remove ${book.title} from saved books`}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
