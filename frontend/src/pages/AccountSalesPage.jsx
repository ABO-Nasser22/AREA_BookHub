import { useMemo, useState } from 'react';
import { BookCheck, Coins, Plus, Search, Tag, Wallet } from 'lucide-react';
import AccountLayout from '../components/account/AccountLayout';
import {
  AccountErrorState,
  AccountSkeleton,
} from '../components/account/AccountSkeleton';
import EmptyState from '../components/account/EmptyState';
import ListingCard from '../components/sell/ListingCard';
import { useArea } from '../context/AreaContext';
import { useAuth } from '../context/AuthContext';
import { Link, useRouter } from '../context/RouterContext';
import styles from './AccountSalesPage.module.css';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
];

const ACTIVE_STATUSES = new Set([
  'Submitted',
  'Under Review',
  'Offer Ready',
  'Accepted',
  'Shipped/Received',
]);

const COMPLETED_STATUSES = new Set(['Paid', 'Rejected', 'Cancelled']);

/**
 * /account/sales — My Listings seller dashboard with summary metrics,
 * offer responses, filters, search, loading skeletons, empty & error states.
 */
export default function AccountSalesPage() {
  const {
    sellerListings,
    sellerSummary,
    salesLoading,
    salesError,
    refreshSales,
    cancelSellListing,
    respondToSellOffer,
  } = useAuth();
  const { notify } = useArea();
  const { navigate } = useRouter();

  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return sellerListings.filter((item) => {
      if (tab === 'active' && !ACTIVE_STATUSES.has(item.status)) return false;
      if (tab === 'completed' && !COMPLETED_STATUSES.has(item.status)) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.author.toLowerCase().includes(q) ||
          item.referenceCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [sellerListings, tab, query]);

  return (
    <AccountLayout
      title="My Listings"
      subtitle="Track book quotes, accept AREA offers, print shipping slips, and manage your store credit."
      headerAction={
        <Link to="/sell/new" className={styles.primaryCta}>
          <Plus size={15} aria-hidden="true" />
          <span>Sell a Book</span>
        </Link>
      }
    >
      {/* Seller Summary Card */}
      <section className={styles.summaryGrid} aria-label="Seller summary">
        <div className={styles.statCard}>
          <span className={styles.statIcon} aria-hidden="true">
            <BookCheck size={18} />
          </span>
          <div>
            <p className={styles.statLabel}>Books Sold</p>
            <p className={styles.statValue}>{sellerSummary.totalBooksSold}</p>
          </div>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statIcon} aria-hidden="true">
            <Wallet size={18} />
          </span>
          <div>
            <p className={styles.statLabel}>Total Earned</p>
            <p className={styles.statValue}>${sellerSummary.totalEarned.toFixed(2)}</p>
          </div>
        </div>

        <div className={`${styles.statCard} ${styles.statCardHighlight}`}>
          <span className={styles.statIcon} aria-hidden="true">
            <Coins size={18} />
          </span>
          <div>
            <p className={styles.statLabel}>Store Credit Balance</p>
            <p className={styles.statValue}>
              ${sellerSummary.storeCreditBalance.toFixed(2)}
            </p>
          </div>
        </div>
      </section>

      {salesError && (
        <AccountErrorState
          message={salesError}
          onRetry={() => refreshSales()}
        />
      )}

      <section className={styles.listCard} aria-label="Submitted book listings">
        <div className={styles.controlsRow}>
          <div className={styles.tabBar} role="tablist" aria-label="Listing status filter">
            {FILTER_TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={`${styles.tabBtn} ${active ? styles.tabBtnActive : ''}`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className={styles.searchWrap}>
            <Search size={15} className={styles.searchIcon} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, author, or ref..."
              aria-label="Search your listings"
              className={styles.searchInput}
            />
          </div>
        </div>

        {salesLoading ? (
          <AccountSkeleton rows={3} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Tag}
            title={
              query.trim()
                ? 'No listings match your search'
                : 'No book listings yet'
            }
            description="Submit a book from your shelf to receive a quote for cash or +15% AREA store credit."
            actionLabel="Sell a Book"
            actionTo="/sell/new"
          />
        ) : (
          <div className={styles.listStack}>
            {filtered.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onEdit={(id) => navigate(`/sell/new?edit=${encodeURIComponent(id)}`)}
                onCancel={async (id) => {
                  await cancelSellListing(id);
                  notify('Listing cancelled');
                }}
                onAcceptOffer={async (id) => {
                  await respondToSellOffer(id, 'accepted');
                  notify('Offer accepted! Prepare your book for drop-off or shipping.');
                }}
                onDeclineOffer={async (id) => {
                  await respondToSellOffer(id, 'declined');
                  notify('Offer declined');
                }}
              />
            ))}
          </div>
        )}
      </section>
    </AccountLayout>
  );
}
