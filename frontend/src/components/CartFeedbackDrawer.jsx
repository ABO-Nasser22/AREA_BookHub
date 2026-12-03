import { useEffect, useRef } from 'react';
import { ArrowRight, CheckCircle2, ShoppingBag, X } from 'lucide-react';
import { useArea } from '../context/AreaContext';
import { useRouter } from '../context/RouterContext';
import styles from './CartFeedbackDrawer.module.css';

/**
 * Accessible immediate feedback drawer / bottom sheet triggered whenever any
 * "Add to cart" button or icon is clicked (Part B #1).
 */
export default function CartFeedbackDrawer() {
  const { cartFeedback, dismissCartFeedback } = useArea();
  const { navigate } = useRouter();
  const viewCartRef = useRef(null);

  useEffect(() => {
    if (!cartFeedback) return undefined;
    const focusTimer = setTimeout(() => {
      viewCartRef.current?.focus();
    }, 30);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        dismissCartFeedback();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [cartFeedback, dismissCartFeedback]);

  if (!cartFeedback) return null;

  return (
    <div
      className={styles.wrapper}
      role="region"
      aria-label="Added to cart confirmation"
      aria-live="polite"
    >
      <div className={styles.sheet}>
        <div className={styles.topRow}>
          <span className={styles.statusIcon} aria-hidden="true">
            <CheckCircle2 size={18} />
          </span>
          <div className={styles.copy}>
            <p className={styles.kicker}>Added to cart ({cartFeedback.cartCount} in bag)</p>
            <p className={styles.title}>
              {cartFeedback.title} × {cartFeedback.quantity}
            </p>
            {cartFeedback.providerName && (
              <p className={styles.meta}>Source: {cartFeedback.providerName}</p>
            )}
          </div>
          <button
            type="button"
            onClick={dismissCartFeedback}
            aria-label="Dismiss cart confirmation"
            className={styles.closeBtn}
          >
            <X size={16} />
          </button>
        </div>

        <div className={styles.actions}>
          <button
            ref={viewCartRef}
            type="button"
            onClick={() => {
              dismissCartFeedback();
              navigate('/cart');
            }}
            className={styles.primaryBtn}
          >
            <ShoppingBag size={15} aria-hidden="true" />
            <span>View cart</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={dismissCartFeedback}
            className={styles.secondaryBtn}
          >
            Continue shopping
          </button>
        </div>
      </div>
    </div>
  );
}
