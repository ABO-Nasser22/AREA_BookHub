import {
  CONDITION_GRADES,
  DAMAGE_FLAGS,
  SELL_CATEGORIES,
} from '../../services/sellService';
import PhotoUploader from './PhotoUploader';
import styles from './ConditionSelector.module.css';

/**
 * Step 2: Condition grade, metadata (language, edition, category, quantity),
 * damage notes, and accessible photo upload.
 */
export default function ConditionSelector({ data, errors = {}, onChange }) {
  const toggleFlag = (flag) => {
    const current = data.damageFlags || [];
    const exists = current.includes(flag);
    onChange({
      damageFlags: exists
        ? current.filter((item) => item !== flag)
        : [...current, flag],
    });
  };

  return (
    <div className={styles.wrap}>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Book Condition *</legend>
        <div className={styles.gradeGrid} role="radiogroup" aria-label="Book condition">
          {CONDITION_GRADES.map((grade) => {
            const selected = data.condition === grade.value;
            return (
              <button
                key={grade.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange({ condition: grade.value })}
                className={`${styles.gradeCard} ${selected ? styles.gradeSelected : ''}`}
              >
                <span className={styles.gradeTitle}>{grade.value}</span>
                <span className={styles.gradeDesc}>{grade.summary}</span>
              </button>
            );
          })}
        </div>
        {errors.condition && (
          <p className={styles.errorText} role="alert">
            {errors.condition}
          </p>
        )}
      </fieldset>

      <div className={styles.metaGrid}>
        <label className={styles.field}>
          <span>Category / Genre *</span>
          <select
            value={data.category}
            onChange={(e) => onChange({ category: e.target.value })}
          >
            {SELL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span>Language *</span>
          <input
            type="text"
            value={data.language}
            onChange={(e) => onChange({ language: e.target.value })}
            placeholder="English"
            aria-invalid={Boolean(errors.language)}
          />
          {errors.language && (
            <span className={styles.errorText} role="alert">
              {errors.language}
            </span>
          )}
        </label>

        <label className={styles.field}>
          <span>Edition / Binding</span>
          <input
            type="text"
            value={data.edition}
            onChange={(e) => onChange({ edition: e.target.value })}
            placeholder="e.g. Paperback, 2nd Edition"
          />
        </label>

        <label className={styles.field}>
          <span>Quantity *</span>
          <input
            type="number"
            min={1}
            max={20}
            value={data.quantity}
            onChange={(e) =>
              onChange({ quantity: Math.max(1, Number(e.target.value) || 1) })
            }
          />
        </label>
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Wear or damage notes (optional)</legend>
        <div className={styles.flagGrid}>
          {DAMAGE_FLAGS.map((flag) => {
            const active = (data.damageFlags || []).includes(flag);
            return (
              <label key={flag} className={styles.flagChip}>
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleFlag(flag)}
                />
                <span>{flag}</span>
              </label>
            );
          })}
        </div>

        <label className={styles.field} style={{ marginTop: 10 }}>
          <span>Additional notes for our curators</span>
          <textarea
            rows={3}
            value={data.damageNotes}
            onChange={(e) => onChange({ damageNotes: e.target.value })}
            placeholder="Describe any highlighting, missing dust jacket, or inscription..."
          />
        </label>
      </fieldset>

      <PhotoUploader
        photos={data.photos || []}
        onChange={(photos) => onChange({ photos })}
      />
    </div>
  );
}
