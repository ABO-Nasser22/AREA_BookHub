import { useState } from 'react';
import { BookOpen, CheckCircle2, Info, Search } from 'lucide-react';
import { SAMPLE_ISBNS, sellService } from '../../services/sellService';
import styles from './IsbnLookup.module.css';

/**
 * Step 1: Look up book metadata by ISBN (Open Library / Google Books / catalog)
 * with graceful manual-entry fallback.
 */
export default function IsbnLookup({ data, errors = {}, onChange }) {
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupMessage, setLookupMessage] = useState('');
  const [lookupStatus, setLookupStatus] = useState('idle'); // idle | success | fallback | error

  const runLookup = async (rawCode) => {
    const code = rawCode ?? data.isbn;
    setLookupMessage('');
    setLookupStatus('idle');
    setLookingUp(true);
    try {
      const result = await sellService.lookupBookByIsbn(code);
      if (result.found && result.book) {
        onChange({
          isbn: result.book.isbn || code,
          title: result.book.title || data.title,
          author: result.book.author || data.author,
          publisher: result.book.publisher || data.publisher,
          publishYear: result.book.publishYear || data.publishYear,
          coverUrl: result.book.coverUrl || data.coverUrl,
          category: result.book.category || data.category,
        });
        setLookupStatus('success');
        setLookupMessage(`Found via ${result.source} — fields auto-filled below.`);
      } else {
        setLookupStatus('fallback');
        setLookupMessage(
          result.reason ||
            'No automatic match found. Please enter the book details manually below.'
        );
      }
    } catch (err) {
      setLookupStatus('error');
      setLookupMessage(err.message || 'Please enter a 10- or 13-digit ISBN.');
    } finally {
      setLookingUp(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.lookupBox}>
        <label htmlFor="sell-isbn-input" className={styles.lookupLabel}>
          ISBN-10 or ISBN-13 (optional)
        </label>
        <div className={styles.lookupRow}>
          <input
            id="sell-isbn-input"
            type="text"
            inputMode="numeric"
            placeholder="e.g. 9780143127741"
            value={data.isbn}
            onChange={(e) => onChange({ isbn: e.target.value })}
            className={styles.input}
          />
          <button
            type="button"
            disabled={lookingUp}
            onClick={() => runLookup()}
            className={styles.lookupBtn}
          >
            <Search size={15} aria-hidden="true" />
            <span>{lookingUp ? 'Looking up…' : 'Look up'}</span>
          </button>
        </div>

        <div className={styles.sampleRow}>
          <span className={styles.sampleLabel}>Try sample ISBN:</span>
          {SAMPLE_ISBNS.map((sample) => (
            <button
              key={sample.isbn}
              type="button"
              onClick={() => {
                onChange({ isbn: sample.isbn });
                runLookup(sample.isbn);
              }}
              className={styles.sampleChip}
            >
              {sample.isbn} ({sample.label})
            </button>
          ))}
        </div>

        {lookupMessage && (
          <p
            role="status"
            className={`${styles.feedback} ${
              lookupStatus === 'success'
                ? styles.feedbackSuccess
                : lookupStatus === 'error'
                  ? styles.feedbackError
                  : styles.feedbackInfo
            }`}
          >
            {lookupStatus === 'success' ? (
              <CheckCircle2 size={15} aria-hidden="true" />
            ) : (
              <Info size={15} aria-hidden="true" />
            )}
            <span>{lookupMessage}</span>
          </p>
        )}
      </div>

      <div className={styles.manualGrid}>
        <div className={styles.fieldsCol}>
          <label className={styles.field}>
            <span>Book Title *</span>
            <input
              type="text"
              value={data.title}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="e.g. Light in Timber Rooms"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'sell-err-title' : undefined}
              required
            />
            {errors.title && (
              <span id="sell-err-title" className={styles.errorText} role="alert">
                {errors.title}
              </span>
            )}
          </label>

          <label className={styles.field}>
            <span>Author *</span>
            <input
              type="text"
              value={data.author}
              onChange={(e) => onChange({ author: e.target.value })}
              placeholder="e.g. Kenji Sato"
              aria-invalid={Boolean(errors.author)}
              aria-describedby={errors.author ? 'sell-err-author' : undefined}
              required
            />
            {errors.author && (
              <span id="sell-err-author" className={styles.errorText} role="alert">
                {errors.author}
              </span>
            )}
          </label>

          <div className={styles.twoCol}>
            <label className={styles.field}>
              <span>Publisher</span>
              <input
                type="text"
                value={data.publisher}
                onChange={(e) => onChange({ publisher: e.target.value })}
                placeholder="e.g. Penguin Books"
              />
            </label>
            <label className={styles.field}>
              <span>Publication Year</span>
              <input
                type="text"
                inputMode="numeric"
                value={data.publishYear}
                onChange={(e) => onChange({ publishYear: e.target.value })}
                placeholder="e.g. 2021"
              />
            </label>
          </div>
        </div>

        <aside className={styles.previewBox} aria-label="Book preview">
          {data.coverUrl ? (
            <img
              src={data.coverUrl}
              alt={data.title || 'Book cover preview'}
              className={styles.coverImg}
            />
          ) : (
            <div className={styles.coverPlaceholder}>
              <BookOpen size={24} aria-hidden="true" />
              <p className={styles.previewTitle}>
                {data.title || 'Your Book Title'}
              </p>
              <p className={styles.previewAuthor}>
                {data.author || 'Author name'}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
