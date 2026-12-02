import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Save,
  Send,
} from 'lucide-react';
import { useArea } from '../../context/AreaContext';
import { useAuth } from '../../context/AuthContext';
import { Link } from '../../context/RouterContext';
import {
  AREA_DROPOFF_BRANCHES,
  computeSuggestedPriceRange,
  CREDIT_BONUS_PERCENT,
  sellService,
} from '../../services/sellService';
import ConditionSelector from './ConditionSelector';
import DeliveryOptions from './DeliveryOptions';
import IsbnLookup from './IsbnLookup';
import PriceSuggestion from './PriceSuggestion';
import WizardStepper from './WizardStepper';
import styles from './SellWizard.module.css';

const WIZARD_STEPS = [
  { id: 'book', label: 'Find the book' },
  { id: 'condition', label: 'Condition & photos' },
  { id: 'offer', label: 'Your offer' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'review', label: 'Review & submit' },
];

function createInitialForm(user, prefill = {}) {
  return {
    isbn: prefill.isbn || '',
    title: prefill.title || '',
    author: prefill.author || '',
    publisher: prefill.publisher || '',
    publishYear: prefill.publishYear || '',
    coverUrl: prefill.coverUrl || '',
    condition: 'Very Good',
    language: 'English',
    edition: '',
    category: prefill.category || 'Fiction',
    quantity: 1,
    damageFlags: [],
    damageNotes: '',
    photos: [],
    askingPrice: '14',
    payoutType: 'credit',
    deliveryMethod: 'dropoff',
    branchName: AREA_DROPOFF_BRANCHES[0],
    address: '',
    phone: user?.phone || '',
    pickupSlot: '',
    acceptedTerms: false,
  };
}

/**
 * Multi-step Sell / Donate Book Wizard with validation, draft auto-save,
 * edit support, and confirmation screen.
 */
export default function SellWizard({ prefill = {}, existingListing = null }) {
  const { user, submitSellListing, updateSellListing } = useAuth();
  const { notify } = useArea();

  const isEditing = Boolean(existingListing);
  const hasPrefill = Boolean(prefill.title || prefill.author || prefill.isbn);

  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState(() => {
    if (existingListing) {
      return {
        ...createInitialForm(user),
        ...existingListing,
        askingPrice: String(existingListing.askingPrice || '14'),
        acceptedTerms: true,
      };
    }
    if (!hasPrefill && user?.email) {
      const savedDraft = sellService.loadDraft(user.email);
      if (savedDraft?.data) {
        return { ...createInitialForm(user), ...savedDraft.data };
      }
    }
    return createInitialForm(user, prefill);
  });

  const [restoredDraft, setRestoredDraft] = useState(() => {
    if (existingListing || hasPrefill || !user?.email) return false;
    return Boolean(sellService.loadDraft(user.email)?.data);
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedRecord, setConfirmedRecord] = useState(null);

  useEffect(() => {
    if (existingListing || confirmedRecord || !user?.email) return;
    sellService.saveDraft(user.email, {
      step,
      data: formData,
      savedAt: new Date().toISOString(),
    });
  }, [formData, step, user?.email, existingListing, confirmedRecord]);

  const updateFields = (patch) => {
    setFormData((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(patch).forEach((k) => {
        delete next[k];
      });
      return next;
    });
  };

  const validateStep = (targetStep) => {
    const next = {};
    if (targetStep === 0) {
      if (!formData.title.trim()) next.title = 'Please enter the book title.';
      if (!formData.author.trim()) next.author = 'Please enter the author name.';
    } else if (targetStep === 1) {
      if (!formData.condition) next.condition = 'Please choose a condition grade.';
      if (!formData.language.trim()) next.language = 'Please enter the language.';
    } else if (targetStep === 2) {
      const num = Number(formData.askingPrice);
      if (!formData.askingPrice || Number.isNaN(num) || num <= 0) {
        next.askingPrice = 'Please enter an asking price greater than $0.';
      }
    } else if (targetStep === 3) {
      if (
        (formData.deliveryMethod === 'pickup' ||
          formData.deliveryMethod === 'mail') &&
        !formData.address.trim()
      ) {
        next.address = 'Please enter a street address for pickup or mail label.';
      }
      if (!formData.phone.trim()) {
        next.phone = 'Please provide a contact phone number.';
      }
    } else if (targetStep === 4) {
      if (!formData.acceptedTerms) {
        next.acceptedTerms =
          'Please confirm the condition guidelines and submission terms.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((prev) => Math.min(WIZARD_STEPS.length - 1, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setErrors({});
    setStep((prev) => Math.max(0, prev - 1));
  };

  const handleResetDraft = () => {
    if (user?.email) sellService.clearDraft(user.email);
    setFormData(createInitialForm(user));
    setStep(0);
    setErrors({});
    setRestoredDraft(false);
    notify('Draft cleared');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validateStep(4)) return;

    const suggestedRange = computeSuggestedPriceRange({
      condition: formData.condition,
      category: formData.category,
    });

    const payload = {
      isbn: formData.isbn.trim(),
      title: formData.title.trim(),
      author: formData.author.trim(),
      publisher: formData.publisher.trim(),
      publishYear: formData.publishYear.trim(),
      coverUrl: formData.coverUrl.trim(),
      condition: formData.condition,
      language: formData.language.trim(),
      edition: formData.edition.trim(),
      category: formData.category,
      quantity: Number(formData.quantity) || 1,
      damageFlags: formData.damageFlags || [],
      damageNotes: formData.damageNotes.trim(),
      photos: formData.photos || [],
      askingPrice: Number(formData.askingPrice),
      suggestedRange,
      payoutType: formData.payoutType,
      deliveryMethod: formData.deliveryMethod,
      branchName: formData.branchName,
      address: formData.address.trim(),
      phone: formData.phone.trim(),
      pickupSlot: formData.pickupSlot,
    };

    setSubmitting(true);
    try {
      if (isEditing && existingListing) {
        await updateSellListing(existingListing.id, payload);
        notify('Listing updated');
        setConfirmedRecord({
          ...existingListing,
          ...payload,
        });
      } else {
        const created = await submitSellListing(payload);
        notify(`Listing ${created.referenceCode} submitted!`);
        setConfirmedRecord(created);
      }
    } catch (err) {
      setSubmitError(err.message || 'Could not submit your listing.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRecord) {
    const qty = confirmedRecord.quantity || 1;
    const baseTotal = Number(confirmedRecord.askingPrice || 0) * qty;
    const payoutDisplay =
      confirmedRecord.payoutType === 'credit'
        ? `$${(baseTotal * (1 + CREDIT_BONUS_PERCENT / 100)).toFixed(2)} Store Credit (+${CREDIT_BONUS_PERCENT}%)`
        : `$${baseTotal.toFixed(2)} Cash`;

    return (
      <section className={styles.confirmCard} aria-live="polite">
        <div className={styles.confirmIcon} aria-hidden="true">
          <CheckCircle2 size={36} />
        </div>
        <p className={styles.confirmKicker}>
          {isEditing ? 'Listing Updated' : 'Submission Confirmed'}
        </p>
        <h2 className={styles.confirmTitle}>
          {confirmedRecord.title}
        </h2>
        <p className={styles.confirmRef}>
          Reference: <strong>{confirmedRecord.referenceCode}</strong>
        </p>
        <p className={styles.confirmDesc}>
          Our branch curators review submissions within 24–48 hours. Estimated payout:{' '}
          <strong>{payoutDisplay}</strong>. Track review progress or accept quotes from
          your Seller Ledger.
        </p>

        <div className={styles.nextStepsBox}>
          <h3>Next Steps</h3>
          <ul>
            <li>Wait for curator review (notification sent when an offer is ready).</li>
            <li>
              {confirmedRecord.deliveryMethod === 'dropoff'
                ? `Bring your book to ${confirmedRecord.branchName}.`
                : confirmedRecord.deliveryMethod === 'pickup'
                  ? 'Keep your parcel ready for your selected courier pickup window.'
                  : 'Print your prepaid mail label directly from My Listings.'}
            </li>
          </ul>
        </div>

        <div className={styles.confirmActions}>
          <Link to="/account/sales" className={styles.primaryBtn}>
            View My Listings
          </Link>
          <button
            type="button"
            onClick={() => {
              setConfirmedRecord(null);
              setFormData(createInitialForm(user));
              setStep(0);
              setRestoredDraft(false);
            }}
            className={styles.secondaryBtn}
          >
            Sell Another Book
          </button>
        </div>
      </section>
    );
  }

  const baseTotal = (Number(formData.askingPrice) || 0) * (Number(formData.quantity) || 1);
  const creditEstimate = (baseTotal * (1 + CREDIT_BONUS_PERCENT / 100)).toFixed(2);

  return (
    <form noValidate onSubmit={handleSubmit} className={styles.wizardCard}>
      <div className={styles.topRow}>
        <div>
          <p className={styles.kicker}>
            {isEditing ? `Editing ${existingListing.referenceCode}` : 'Sell or Donate a Book'}
          </p>
          <h1 className={styles.title}>{WIZARD_STEPS[step].label}</h1>
        </div>

        {!isEditing && (
          <div className={styles.draftMeta}>
            <span className={styles.draftBadge}>
              <Save size={13} aria-hidden="true" />
              <span>{restoredDraft ? 'Draft restored' : 'Draft auto-saved'}</span>
            </span>
            <button
              type="button"
              onClick={handleResetDraft}
              className={styles.resetLink}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Start fresh</span>
            </button>
          </div>
        )}
      </div>

      <WizardStepper
        steps={WIZARD_STEPS}
        currentStep={step}
        onStepSelect={(idx) => {
          setErrors({});
          setStep(idx);
        }}
      />

      <div className={styles.stepStage} aria-live="polite">
        {step === 0 && (
          <IsbnLookup
            data={formData}
            errors={errors}
            onChange={updateFields}
          />
        )}

        {step === 1 && (
          <ConditionSelector
            data={formData}
            errors={errors}
            onChange={updateFields}
          />
        )}

        {step === 2 && (
          <PriceSuggestion
            data={formData}
            errors={errors}
            onChange={updateFields}
          />
        )}

        {step === 3 && (
          <DeliveryOptions
            data={formData}
            errors={errors}
            onChange={updateFields}
          />
        )}

        {step === 4 && (
          <div className={styles.reviewWrap}>
            <div className={styles.summaryGrid}>
              <div className={styles.summaryBlock}>
                <h3>Book Details</h3>
                <p><strong>{formData.title}</strong></p>
                <p>{formData.author}</p>
                {formData.isbn && <p>ISBN: {formData.isbn}</p>}
                <p>
                  {formData.category} · {formData.language}
                  {formData.edition ? ` · ${formData.edition}` : ''}
                </p>
              </div>

              <div className={styles.summaryBlock}>
                <h3>Condition &amp; Photos</h3>
                <p>Grade: <strong>{formData.condition}</strong> (Qty {formData.quantity})</p>
                <p>
                  Wear notes:{' '}
                  {formData.damageFlags.length > 0
                    ? formData.damageFlags.join(', ')
                    : 'None flagged'}
                </p>
                {formData.damageNotes && <p>“{formData.damageNotes}”</p>}
                <p>{formData.photos.length} photo(s) attached</p>
              </div>

              <div className={styles.summaryBlock}>
                <h3>Offer &amp; Payout</h3>
                <p>Asking price: <strong>${Number(formData.askingPrice).toFixed(2)}</strong> / copy</p>
                <p>
                  Payout:{' '}
                  <strong>
                    {formData.payoutType === 'credit'
                      ? `Store Credit (~$${creditEstimate}, +${CREDIT_BONUS_PERCENT}% bonus)`
                      : `Cash (~$${baseTotal.toFixed(2)})`}
                  </strong>
                </p>
              </div>

              <div className={styles.summaryBlock}>
                <h3>Delivery</h3>
                <p>
                  Method:{' '}
                  <strong>
                    {formData.deliveryMethod === 'dropoff'
                      ? 'Drop-off at AREA'
                      : formData.deliveryMethod === 'pickup'
                        ? 'Courier Pickup'
                        : 'Mail-in'}
                  </strong>
                </p>
                <p>
                  {formData.deliveryMethod === 'dropoff'
                    ? formData.branchName
                    : formData.address}
                </p>
                <p>Phone: {formData.phone}</p>
                {formData.pickupSlot && <p>Slot: {formData.pickupSlot}</p>}
              </div>
            </div>

            <label className={styles.termsLabel}>
              <input
                type="checkbox"
                checked={formData.acceptedTerms}
                onChange={(e) => updateFields({ acceptedTerms: e.target.checked })}
              />
              <span>
                I confirm this book matches AREA&apos;s condition guidelines and
                contains no missing pages or severe water damage.
              </span>
            </label>
            {errors.acceptedTerms && (
              <p className={styles.errorText} role="alert">
                {errors.acceptedTerms}
              </p>
            )}

            {submitError && (
              <p className={styles.errorAlert} role="alert">
                {submitError}
              </p>
            )}
          </div>
        )}
      </div>

      <div className={styles.navBar}>
        {step > 0 ? (
          <button
            type="button"
            onClick={handleBack}
            className={styles.secondaryBtn}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back</span>
          </button>
        ) : (
          <Link to="/sell" className={styles.secondaryBtn}>
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Sell Guide</span>
          </Link>
        )}

        {step < WIZARD_STEPS.length - 1 ? (
          <button
            type="button"
            onClick={handleNext}
            className={styles.primaryBtn}
          >
            <span>Continue</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className={styles.primaryBtn}
          >
            <Send size={15} aria-hidden="true" />
            <span>
              {submitting
                ? 'Submitting…'
                : isEditing
                  ? 'Save Changes'
                  : 'Submit Listing'}
            </span>
          </button>
        )}
      </div>
    </form>
  );
}
