import { useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import styles from './OfferCard.module.css';

/**
 * Counter-offer banner displayed when a seller listing is in Offer Ready state.
 */
export default function OfferCard({
  offer,
  payoutType = 'credit',
  onAccept,
  onDecline,
}) {
  const [busy, setBusy] = useState('');

  if (!offer) return null;

  const preferredAmount =
    payoutType === 'credit' ? offer.creditAmount : offer.cashAmount;

  const handleDecision = async (decision) => {
    setBusy(decision);
    try {
      if (decision === 'accepted') {
        await onAccept?.();
      } else {
        await onDecline?.();
      }
    } finally {
      setBusy('');
    }
  };

  return (
    <div className={styles.box} role="region" aria-label="AREA counter-offer">
      <div className={styles.head}>
        <p className={styles.kicker}>
          <Sparkles size={14} aria-hidden="true" />
          <span>AREA Offer Ready · Expires {offer.expiresAt}</span>
        </p>
        <p className={styles.amount}>
          ${Number(preferredAmount).toFixed(2)}{' '}
          <span className={styles.unit}>
            {payoutType === 'credit' ? 'Store Credit (+15%)' : 'Cash'}
          </span>
        </p>
      </div>

      {offer.reviewerNote && (
        <p className={styles.note}>{offer.reviewerNote}</p>
      )}

      <div className={styles.compareRow}>
        <span>Cash option: ${Number(offer.cashAmount).toFixed(2)}</span>
        <span>·</span>
        <span>Store credit option: ${Number(offer.creditAmount).toFixed(2)}</span>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          disabled={Boolean(busy)}
          onClick={() => handleDecision('accepted')}
          className={styles.acceptBtn}
        >
          <Check size={14} aria-hidden="true" />
          <span>{busy === 'accepted' ? 'Accepting…' : 'Accept Offer'}</span>
        </button>
        <button
          type="button"
          disabled={Boolean(busy)}
          onClick={() => handleDecision('declined')}
          className={styles.declineBtn}
        >
          <X size={14} aria-hidden="true" />
          <span>{busy === 'declined' ? 'Declining…' : 'Decline'}</span>
        </button>
      </div>
    </div>
  );
}
