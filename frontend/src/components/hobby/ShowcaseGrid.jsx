import { Heart, Palette } from 'lucide-react';
import StatusBadge from '../account/StatusBadge';
import styles from './ShowcaseGrid.module.css';

/**
 * Responsive masonry gallery for member hobby projects.
 */
export default function ShowcaseGrid({
  projects = [],
  likedIds = [],
  onToggleLike,
}) {
  return (
    <div className={styles.masonry}>
      {projects.map((item) => {
        const liked = likedIds.includes(item.id);
        const totalLikes = item.likes + (liked ? 1 : 0);
        const isPending = item.status === 'Pending review';

        return (
          <article key={item.id} className={styles.card}>
            {item.imageUrl ? (
              <div className={styles.mediaWrap}>
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className={styles.photo}
                />
                {isPending && (
                  <div className={styles.pendingOverlay}>
                    <StatusBadge status="Pending review" tone="pending" />
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`${styles.placeholder} ${
                  styles[`aspect_${item.aspect || 'medium'}`]
                }`}
                style={{ background: item.coverGradient }}
              >
                <div className={styles.placeholderTop}>
                  <span className={styles.tagPill}>{item.hobbyTag}</span>
                  {isPending && (
                    <StatusBadge status="Pending review" tone="pending" />
                  )}
                </div>
                <Palette size={26} className={styles.placeholderIcon} aria-hidden="true" />
              </div>
            )}

            <div className={styles.body}>
              {item.imageUrl && (
                <div className={styles.tagRow}>
                  <span className={styles.tagInline}>{item.hobbyTag}</span>
                </div>
              )}
              <h3 className={styles.title}>{item.title}</h3>
              {item.description && (
                <p className={styles.desc}>{item.description}</p>
              )}

              <div className={styles.footer}>
                <span className={styles.author}>by {item.author}</span>
                <button
                  type="button"
                  aria-pressed={liked}
                  aria-label={`${liked ? 'Unlike' : 'Like'} ${item.title}`}
                  onClick={() => onToggleLike?.(item)}
                  className={`${styles.likeBtn} ${liked ? styles.likeBtnActive : ''}`}
                >
                  <Heart
                    size={14}
                    fill={liked ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span>{totalLikes}</span>
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
