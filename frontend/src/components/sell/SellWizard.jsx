import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Save,
  Search,
  Send,
} from 'lucide-react';
import { useArea } from '../../context/AreaContext';
import { useAuth } from '../../context/AuthContext';
import { Link } from '../../context/RouterContext';
import {
  LISTED_BOOK_STATUSES,
  SELL_BOOK_CATEGORIES,
  sellService,
} from '../../services/sellService';
import WizardStepper from './WizardStepper';
import styles from './SellWizard.module.css';

const WIZARD_STEPS = [
  { id: 'book', label: 'Book Details' },
  { id: 'terms', label: 'Listing Terms' },
  { id: 'review', label: 'Review & Publish' },
];

function createInitialForm(prefill = {}) {
  return {
    Book_ID: prefill.bookId || '',
    Title: prefill.title || '',
    Author: prefill.author || '',
    Category_Name: prefill.category || SELL_BOOK_CATEGORIES[0].Category_Name,
    Digital_or_Physical: 'Physical',
    URL: '',
    Description: '',
    Price: '15',
    Quantity: 1,
    Status: 'Available',
    Rent_Capability: false,
    Rent_Price_Per_Week: '4',
    acceptedTerms: false,
  };
}

/**
 * 3-Step Sell / List Book Wizard mapped strictly to Book + Listed_Book under Provider(type='user').
 */
export default function SellWizard({ prefill = {}, existingListing = null }) {
  const { user, submitSellListing, updateSellListing } = useAuth();
  const { notify } = useArea();

  const isEditing = Boolean(existingListing);
  const hasPrefill = Boolean(prefill.title || prefill.author || prefill.bookId);

  const [step, setStep] = useState(0);
  const [catalogQuery, setCatalogQuery] = useState('');
  const [formData, setFormData] = useState(() => {
    if (existingListing) {
      return {
        ...createInitialForm(),
        ...existingListing,
        Price: String(existingListing.Price ?? '15'),
        Rent_Price_Per_Week: String(existingListing.Rent_Price_Per_Week ?? '4'),
        acceptedTerms: true,
      };
    }
    const base = createInitialForm(prefill);
    if (!hasPrefill && user?.email) {
      const saved = sellService.loadDraft(user.email);
      if (saved) return { ...base, ...saved };
    }
    return base;
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedListing, setSubmittedListing] = useState(null);
  const [draftRestored] = useState(
    () => !isEditing && !hasPrefill && Boolean(user?.email && sellService.loadDraft(user.email))
  );

  const catalogMatches = useMemo(
    () => sellService.searchCatalogBooks(catalogQuery),
    [catalogQuery]
  );

  useEffect(() => {
    if (isEditing || submittedListing || !user?.email) return undefined;
    const t = setTimeout(() => {
      sellService.saveDraft(user.email, formData);
    }, 300);
    return () => clearTimeout(t);
  }, [formData, isEditing, submittedListing, user?.email]);

  const updateFields = (patch) => {
    setFormData((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(patch).forEach((k) => delete next[k]);
      return next;
    });
  };

  const validateStep = (targetStep) => {
    const errs = {};
    if (targetStep === 0) {
      if (!formData.Title.trim()) errs.Title = 'Enter the book title.';
      if (!formData.Author.trim()) errs.Author = 'Enter the author name.';
      if (!formData.Description.trim()) {
        errs.Description = 'Enter a short description (and any copy condition notes).';
      }
      if (formData.Digital_or_Physical !== 'Physical' && !formData.URL.trim()) {
        errs.URL = 'Provide the digital reader URL for soft-copy books.';
      }
    } else if (targetStep === 1) {
      const price = Number(formData.Price);
      if (!price || price < 1) errs.Price = 'Enter a valid Price ($1 or more).';
      if (Number(formData.Quantity) < 0) errs.Quantity = 'Quantity cannot be negative.';
      if (formData.Rent_Capability && Number(formData.Rent_Price_Per_Week) < 1) {
        errs.Rent_Price_Per_Week = 'Enter a weekly rental price ($1 or more).';
      }
    } else if (targetStep === 2) {
      if (!formData.acceptedTerms) {
        errs.acceptedTerms = 'Please confirm that your Book and Listed_Book details are accurate.';
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(WIZARD_STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setStep((s) => Math.max(0, s - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(2)) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = {
        ...formData,
        Price: Number(formData.Price),
        Quantity: Number(formData.Quantity),
        Rent_Price_Per_Week: formData.Rent_Capability
          ? Number(formData.Rent_Price_Per_Week)
          : 0,
      };
      if (isEditing) {
        const updated = await updateSellListing(existingListing.Listing_ID, payload);
        setSubmittedListing(updated);
        notify(`Listed_Book ${updated.Listing_ID} updated`);
      } else {
        const created = await submitSellListing(payload);
        setSubmittedListing(created);
        notify(`Listed_Book ${created.Listing_ID} published`);
      }
    } catch (err) {
      setSubmitError(err.message || 'Unable to save your Listed_Book.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedListing) {
    return (
      <div className={styles.confirmCard} aria-live="polite">
        <div className={styles.confirmIcon} aria-hidden="true">
          <CheckCircle2 size={34} />
        </div>
        <h1 className={styles.confirmTitle}>
          {isEditing ? 'Listed_Book Updated' : 'Book Listed for Neighborhood Readers'}
        </h1>
        <p className={styles.confirmSub}>
          Listing ID <strong>{submittedListing.Listing_ID}</strong> is published as{' '}
          <strong>Private seller</strong> ({submittedListing.Status}).
        </p>

        <div className={styles.confirmSummary}>
          <div>
            <span>Book</span>
            <strong>{submittedListing.Title}</strong>
          </div>
          <div>
            <span>Format</span>
            <strong>{submittedListing.Digital_or_Physical}</strong>
          </div>
          <div>
            <span>Price &amp; Quantity</span>
            <strong>
              ${Number(submittedListing.Price).toFixed(2)} · Qty {submittedListing.Quantity}
            </strong>
          </div>
          <div>
            <span>Rent Capability</span>
            <strong>
              {submittedListing.Rent_Capability
                ? `Yes ($${Number(submittedListing.Rent_Price_Per_Week).toFixed(2)}/wk)`
                : 'Purchase only'}
            </strong>
          </div>
        </div>

        <div className={styles.confirmActions}>
          <Link to="/account/sales" className={styles.primaryBtn}>
            Manage in My Listings
          </Link>
          <Link to="/books" className={styles.secondaryBtn}>
            View in Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className={styles.wizardCard} onSubmit={handleSubmit} noValidate>
      <div className={styles.topRow}>
        <div>
          <p className={styles.kicker}>
            {isEditing ? `Edit Listed_Book · ${existingListing.Listing_ID}` : 'Create Listed_Book (Provider: Client)'}
          </p>
          <h1 className={styles.title}>{WIZARD_STEPS[step].label}</h1>
        </div>

        <div className={styles.draftMeta}>
          {draftRestored && (
            <span className={styles.draftBadge}>
              <Save size={12} aria-hidden="true" />
              <span>Draft restored</span>
            </span>
          )}
          {!isEditing && (
            <button
              type="button"
              onClick={() => {
                if (user?.email) sellService.clearDraft(user.email);
                setFormData(createInitialForm());
                setErrors({});
                setStep(0);
                notify('Draft cleared');
              }}
              className={styles.resetLink}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Start fresh</span>
            </button>
          )}
        </div>
      </div>

      <WizardStepper
        steps={WIZARD_STEPS}
        currentStep={step}
        onStepSelect={(idx) => {
          if (idx <= step) setStep(idx);
        }}
      />

      <div className={styles.stepStage}>
        {step === 0 && (
          <div className={styles.formGrid}>
            <div className={styles.catalogBox}>
              <label className={styles.fieldLabel}>
                <span>Match an existing catalog Book (optional)</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Search size={16} aria-hidden="true" style={{ marginTop: 14 }} />
                  <input
                    type="search"
                    value={catalogQuery}
                    onChange={(e) => setCatalogQuery(e.target.value)}
                    placeholder="Filter catalog titles or authors..."
                    className={styles.fieldInput}
                  />
                </div>
              </label>
              <div className={styles.catalogResults}>
                {catalogMatches.map((bk) => (
                  <button
                    key={bk.id}
                    type="button"
                    onClick={() =>
                      updateFields({
                        Book_ID: bk.id,
                        Title: bk.title,
                        Author: bk.author,
                        Category_Name: bk.category,
                        Description: bk.summary,
                      })
                    }
                    className={styles.catalogChip}
                  >
                    <strong>{bk.title}</strong>
                    <span>{bk.author}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={`${styles.formGrid} ${styles.formGridTwo}`}>
              <label className={styles.fieldLabel}>
                <span>Book Title *</span>
                <input
                  type="text"
                  value={formData.Title}
                  onChange={(e) => updateFields({ Title: e.target.value })}
                  placeholder="e.g. Light in Timber Rooms"
                  className={styles.fieldInput}
                />
                {errors.Title && <span className={styles.errorText}>{errors.Title}</span>}
              </label>

              <label className={styles.fieldLabel}>
                <span>Author *</span>
                <input
                  type="text"
                  value={formData.Author}
                  onChange={(e) => updateFields({ Author: e.target.value })}
                  placeholder="e.g. Kenji Sato"
                  className={styles.fieldInput}
                />
                {errors.Author && <span className={styles.errorText}>{errors.Author}</span>}
              </label>

              <label className={styles.fieldLabel}>
                <span>Book Category *</span>
                <select
                  value={formData.Category_Name}
                  onChange={(e) => updateFields({ Category_Name: e.target.value })}
                  className={styles.fieldSelect}
                >
                  {SELL_BOOK_CATEGORIES.map((cat) => (
                    <option key={cat.Category_ID} value={cat.Category_Name}>
                      {cat.Category_Name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.fieldLabel}>
                <span>Format (Digital_or_Physical) *</span>
                <select
                  value={formData.Digital_or_Physical}
                  onChange={(e) => updateFields({ Digital_or_Physical: e.target.value })}
                  className={styles.fieldSelect}
                >
                  <option value="Physical">Physical</option>
                  <option value="Digital">Digital (Soft copy)</option>
                  <option value="Both">Both (Physical + Digital)</option>
                </select>
              </label>
            </div>

            {formData.Digital_or_Physical !== 'Physical' && (
              <label className={styles.fieldLabel}>
                <span>Book Resource URL (protected behind checkout/rental) *</span>
                <input
                  type="url"
                  value={formData.URL}
                  onChange={(e) => updateFields({ URL: e.target.value })}
                  placeholder="https://reader.area.library/books/..."
                  className={styles.fieldInput}
                />
                {errors.URL && <span className={styles.errorText}>{errors.URL}</span>}
              </label>
            )}

            <label className={styles.fieldLabel}>
              <span>Description &amp; Copy Condition Notes *</span>
              <textarea
                value={formData.Description}
                onChange={(e) => updateFields({ Description: e.target.value })}
                placeholder="Summarize the book and note any copy condition details (e.g., clean pages, minor spine wear)."
                className={styles.fieldTextarea}
              />
              {errors.Description && (
                <span className={styles.errorText}>{errors.Description}</span>
              )}
            </label>
          </div>
        )}

        {step === 1 && (
          <div className={`${styles.formGrid} ${styles.formGridTwo}`}>
            <label className={styles.fieldLabel}>
              <span>Sale Price ($) *</span>
              <input
                type="number"
                min="1"
                step="0.5"
                value={formData.Price}
                onChange={(e) => updateFields({ Price: e.target.value })}
                className={styles.fieldInput}
              />
              {errors.Price && <span className={styles.errorText}>{errors.Price}</span>}
            </label>

            <label className={styles.fieldLabel}>
              <span>Quantity in Stock *</span>
              <input
                type="number"
                min="0"
                max="50"
                value={formData.Quantity}
                onChange={(e) => updateFields({ Quantity: Number(e.target.value) })}
                className={styles.fieldInput}
              />
              {errors.Quantity && <span className={styles.errorText}>{errors.Quantity}</span>}
            </label>

            <label className={styles.fieldLabel}>
              <span>Listed_Book Status</span>
              <select
                value={formData.Status}
                onChange={(e) => updateFields({ Status: e.target.value })}
                className={styles.fieldSelect}
              >
                {LISTED_BOOK_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            <div className={styles.fieldLabel}>
              <span>Rental Option (Rent_Capability)</span>
              <label className={styles.termsLabel}>
                <input
                  type="checkbox"
                  checked={Boolean(formData.Rent_Capability)}
                  onChange={(e) => updateFields({ Rent_Capability: e.target.checked })}
                />
                <span>Allow readers to rent/borrow this listing per week</span>
              </label>
            </div>

            {formData.Rent_Capability && (
              <label className={styles.fieldLabel}>
                <span>Rent Price Per Week ($) *</span>
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  value={formData.Rent_Price_Per_Week}
                  onChange={(e) => updateFields({ Rent_Price_Per_Week: e.target.value })}
                  className={styles.fieldInput}
                />
                {errors.Rent_Price_Per_Week && (
                  <span className={styles.errorText}>{errors.Rent_Price_Per_Week}</span>
                )}
              </label>
            )}
          </div>
        )}

        {step === 2 && (
          <div className={styles.reviewWrap}>
            <div className={styles.summaryGrid}>
              <div className={styles.summaryBlock}>
                <h3>Book</h3>
                <p><strong>{formData.Title}</strong></p>
                <p>{formData.Author} · {formData.Category_Name}</p>
                <p>Format: {formData.Digital_or_Physical}</p>
                <p>{formData.Description}</p>
              </div>

              <div className={styles.summaryBlock}>
                <h3>Listed_Book (Private seller)</h3>
                <p>Price: <strong>${Number(formData.Price || 0).toFixed(2)}</strong></p>
                <p>Quantity: <strong>{formData.Quantity}</strong></p>
                <p>Status: <strong>{formData.Status}</strong></p>
                <p>
                  Rent Capability:{' '}
                  <strong>
                    {formData.Rent_Capability
                      ? `Yes · $${Number(formData.Rent_Price_Per_Week || 0).toFixed(2)}/week`
                      : 'Purchase only'}
                  </strong>
                </p>
              </div>
            </div>

            <label className={styles.termsLabel}>
              <input
                type="checkbox"
                checked={formData.acceptedTerms}
                onChange={(e) => updateFields({ acceptedTerms: e.target.checked })}
              />
              <span>
                I confirm these Book and Listed_Book details accurately represent my copies
                and may appear under &ldquo;Where to get it&rdquo; as a Private seller listing.
              </span>
            </label>
            {errors.acceptedTerms && (
              <p className={styles.errorText} role="alert">
                {errors.acceptedTerms}
              </p>
            )}
          </div>
        )}
      </div>

      {submitError && (
        <p className={styles.errorAlert} role="alert">
          {submitError}
        </p>
      )}

      <div className={styles.navBar}>
        {step > 0 ? (
          <button type="button" onClick={handleBack} className={styles.secondaryBtn}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back</span>
          </button>
        ) : (
          <Link to="/sell" className={styles.secondaryBtn}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Overview</span>
          </Link>
        )}

        {step < WIZARD_STEPS.length - 1 ? (
          <button type="button" onClick={handleNext} className={styles.primaryBtn}>
            <span>Continue</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        ) : (
          <button type="submit" disabled={submitting} className={styles.primaryBtn}>
            <Send size={15} aria-hidden="true" />
            <span>
              {submitting
                ? 'Saving…'
                : isEditing
                  ? 'Save Listed_Book'
                  : 'Publish Listed_Book'}
            </span>
          </button>
        )}
      </div>
    </form>
  );
}
