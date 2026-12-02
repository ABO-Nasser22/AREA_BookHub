import { Building2, Mail, Truck } from 'lucide-react';
import {
  AREA_DROPOFF_BRANCHES,
  PICKUP_TIME_SLOTS,
} from '../../services/sellService';
import styles from './DeliveryOptions.module.css';

const METHODS = [
  {
    id: 'dropoff',
    title: 'Drop-off at AREA',
    desc: 'Bring your book to any neighborhood branch desk—zero fees.',
    icon: Building2,
  },
  {
    id: 'pickup',
    title: 'Courier pickup',
    desc: 'Free local courier pickup from your doorstep in a chosen time slot.',
    icon: Truck,
  },
  {
    id: 'mail',
    title: 'Mail-in',
    desc: 'Print a prepaid shipping label from My Listings and drop at the post.',
    icon: Mail,
  },
];

/**
 * Step 4: Delivery method, address/branch, phone, and optional preferred pickup slot.
 */
export default function DeliveryOptions({ data, errors = {}, onChange }) {
  const needsAddress = data.deliveryMethod === 'pickup' || data.deliveryMethod === 'mail';

  return (
    <div className={styles.wrap}>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>How would you like to send your book? *</legend>
        <div className={styles.methodGrid} role="radiogroup" aria-label="Delivery method">
          {METHODS.map((method) => {
            const Icon = method.icon;
            const selected = data.deliveryMethod === method.id;
            return (
              <button
                key={method.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange({ deliveryMethod: method.id })}
                className={`${styles.methodCard} ${selected ? styles.methodSelected : ''}`}
              >
                <span className={styles.iconCircle} aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className={styles.methodTitle}>{method.title}</span>
                <span className={styles.methodDesc}>{method.desc}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {data.deliveryMethod === 'dropoff' && (
        <label className={styles.field}>
          <span>Preferred AREA Drop-off Branch *</span>
          <select
            value={data.branchName}
            onChange={(e) => onChange({ branchName: e.target.value })}
          >
            {AREA_DROPOFF_BRANCHES.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
        </label>
      )}

      {needsAddress && (
        <label className={styles.field}>
          <span>
            {data.deliveryMethod === 'pickup'
              ? 'Pickup street address *'
              : 'Return / sender street address *'}
          </span>
          <input
            type="text"
            value={data.address}
            onChange={(e) => onChange({ address: e.target.value })}
            placeholder="142 Oakridge Terrace, Apt 3B"
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? 'sell-err-addr' : undefined}
            required
          />
          {errors.address && (
            <span id="sell-err-addr" className={styles.errorText} role="alert">
              {errors.address}
            </span>
          )}
        </label>
      )}

      <div className={styles.twoCol}>
        <label className={styles.field}>
          <span>Contact phone number *</span>
          <input
            type="tel"
            value={data.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
            placeholder="(555) 284-1940"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'sell-err-phone' : undefined}
            required
          />
          {errors.phone && (
            <span id="sell-err-phone" className={styles.errorText} role="alert">
              {errors.phone}
            </span>
          )}
        </label>

        <label className={styles.field}>
          <span>
            Preferred time slot{' '}
            {data.deliveryMethod === 'pickup' ? '(recommended)' : '(optional)'}
          </span>
          <select
            value={data.pickupSlot}
            onChange={(e) => onChange({ pickupSlot: e.target.value })}
          >
            <option value="">Flexible / Any time</option>
            {PICKUP_TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
