import HowItWorks from '../components/sell/HowItWorks';
import SellHero from '../components/sell/SellHero';
import SellWizard from '../components/sell/SellWizard';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import styles from './SellPages.module.css';

/**
 * /sell (and /sell-a-book) — Community book selling & donation landing page.
 */
export function SellLandingPage() {
  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className={styles.page}>
      <SellHero onHowItWorksClick={scrollToHowItWorks} />
      <HowItWorks />
    </div>
  );
}

/**
 * /sell/new — Protected multi-step wizard for listing or editing a book submission.
 */
export function SellWizardPage() {
  const { searchParams } = useRouter();
  const { sellerListings } = useAuth();

  const editId = searchParams.get('edit');
  const existingListing = editId
    ? sellerListings.find((item) => item.id === editId) || null
    : null;

  const prefill = {
    isbn: searchParams.get('isbn') || '',
    title: searchParams.get('title') || '',
    author: searchParams.get('author') || '',
    category: searchParams.get('category') || '',
  };

  return (
    <div className={styles.wizardPage}>
      <SellWizard
        key={existingListing?.id || `${prefill.title}-${prefill.isbn}`}
        prefill={prefill}
        existingListing={existingListing}
      />
    </div>
  );
}
