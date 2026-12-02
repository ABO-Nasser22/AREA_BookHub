import { Coins, Sparkles, Wallet } from 'lucide-react';
import {
  computeSuggestedPriceRange,
  CREDIT_BONUS_PERCENT,
} from '../../services/sellService';
import styles from './PriceSuggestion.module.css';

/**
 * Step 3: Asking price with condition-based suggested range and Cash vs Store Credit payout choice.
 */
export default function PriceSuggestion({ data, errors = {}, onChange }) {
  const suggested = computeSuggestedPriceRange({
    condition: data.condition,
    category: data.category,
  });

  const numericPrice = Number(data.askingPrice) || 0;
  const qty = Number(data.quantity) || 1;
  const baseTotal = numericPrice * qty;
  const creditTotal = Number(
    (baseTotal * (1 + CREDIT_BONUS_PERCENT / 100)).toFixed(2)
  );

  return (
    <div className={styles.wrap}>
      <div className={styles.suggestBanner}>
        <div>
          <p className={styles.suggestKicker}>
            <Sparkles size={14} aria-hidden="true" />
            <span>Suggested for {data.condition || 'Very Good'} · {data.category}</span>
          </p>
          <p className={styles.suggestRange}>
            ${suggested.min}.00 – ${suggested.max}.00 per copy
          </p>
          <p className={styles.suggestNote}>
            Recommended asking price: <strong>${suggested.recommended}.00</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChange({ askingPrice: String(suggested.recommended) })}
          className={styles.applyBtn}
        >
          Use ${suggested.recommended}.00
        </button>
      </div>

      <label className={styles.field}>
        <span>Your asking price per copy ($) *</span>
        <input
          type="number"
          min="1"
          step="0.5"
          value={data.askingPrice}
          onChange={(e) => onChange({ askingPrice: e.target.value })}
          placeholder={String(suggested.recommended)}
          aria-invalid={Boolean(errors.askingPrice)}
          aria-describedby={errors.askingPrice ? 'sell-err-price' : undefined}
          required
        />
        {errors.askingPrice && (
          <span id="sell-err-price" className={styles.errorText} role="alert">
            {errors.askingPrice}
          </span>
        )}
      </label>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Choose your payout method *</legend>
        <div className={styles.payoutGrid} role="radiogroup" aria-label="Payout method">
          <button
            type="button"
            role="radio"
            aria-checked={data.payoutType === 'credit'}
            onClick={() => onChange({ payoutType: 'credit' })}
            className={`${styles.payoutCard} ${
              data.payoutType === 'credit' ? styles.payoutSelected : ''
            }`}
          >
            <div className={styles.payoutTop}>
              <span className={styles.payoutTitle}>
                <Coins size={17} aria-hidden="true" />
                <span>AREA Store Credit</span>
              </span>
              <span className={styles.bonusBadge}>+{CREDIT_BONUS_PERCENT}% Bonus</span>
            </div>
            <p className={styles.payoutAmount}>
              Est. ${creditTotal.toFixed(2)}
            </p>
            <p className={styles.payoutDesc}>
              Instant credit for books, lendings, and quiet reading space hours.
            </p>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={data.payoutType === 'cash'}
            onClick={() => onChange({ payoutType: 'cash' })}
            className={`${styles.payoutCard} ${
              data.payoutType === 'cash' ? styles.payoutSelected : ''
            }`}
          >
            <div className={styles.payoutTop}>
              <span className={styles.payoutTitle}>
                <Wallet size={17} aria-hidden="true" />
                <span>Direct Cash Payout</span>
              </span>
            </div>
            <p className={styles.payoutAmount}>
              Est. ${baseTotal.toFixed(2)}
            </p>
            <p className={styles.payoutDesc}>
              Settled to your preferred payout method within 2 business days of check-in.
            </p>
          </button>
        </div>
      </fieldset>
    </div>
  );
}
