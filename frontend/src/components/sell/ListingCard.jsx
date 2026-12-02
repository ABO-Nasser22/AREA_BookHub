import { useState } from 'react';
import {
  Edit3,
  Eye,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import ConfirmDialog from '../account/ConfirmDialog';
import StatusBadge from '../account/StatusBadge';
import OfferCard from './OfferCard';
import styles from './ListingCard.module.css';

function getInitials(title) {
  return (title || 'BK')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

/**
 * Seller submission card for My Listings (/account/sales) with actions:
 * Edit (while Submitted), Cancel, View Details, Print Shipping Label, and Offer Ready response.
 */
export default function ListingCard({
  listing,
  onEdit,
  onCancel,
  onAcceptOffer,
  onDeclineOffer,
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [labelOpen, setLabelOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const canEdit = listing.status === 'Submitted';
  const canCancel =
    listing.status === 'Submitted' ||
    listing.status === 'Under Review' ||
    listing.status === 'Offer Ready';
  const canPrintLabel =
    listing.status !== 'Rejected' && listing.status !== 'Cancelled';

  const handleConfirmCancel = async () => {
    setCancelling(true);
    try {
      await onCancel?.(listing.id);
      setCancelOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  const offerDisplay = listing.offer?.cashAmount
    ? `Offer $${listing.offer.cashAmount.toFixed(2)}`
    : `Ask $${Number(listing.askingPrice || 0).toFixed(2)}`;

  return (
    <>
      <article className={styles.card}>
        <div className={styles.topRow}>
          {listing.coverUrl ? (
            <img
              src={listing.coverUrl}
              alt={listing.title}
              className={styles.coverImg}
            />
          ) : (
            <div
              className={styles.coverFallback}
              style={{
                background: listing.coverTone || 'var(--area-sage-dark)',
                color: listing.coverAccent || 'var(--area-text-inverse)',
              }}
              aria-hidden="true"
            >
              <span className={styles.spine} />
              <span>{getInitials(listing.title)}</span>
            </div>
          )}

          <div className={styles.main}>
            <div className={styles.titleLine}>
              <div>
                <h3 className={styles.title}>{listing.title}</h3>
                <p className={styles.author}>
                  {listing.author} · {listing.condition}
                  {listing.quantity > 1 ? ` · Qty ${listing.quantity}` : ''}
                </p>
              </div>
              <StatusBadge status={listing.status} />
            </div>

            <div className={styles.metaRow}>
              <span>Ref: {listing.referenceCode}</span>
              <span>Submitted: {listing.submittedAt}</span>
              <span>
                Payout:{' '}
                {listing.payoutType === 'credit'
                  ? `Store Credit (+${listing.creditBonusPercent || 15}%)`
                  : 'Cash'}
              </span>
            </div>
          </div>

          <div className={styles.priceCol}>
            <span className={styles.price}>{offerDisplay}</span>
          </div>
        </div>

        {listing.status === 'Offer Ready' && listing.offer && (
          <OfferCard
            offer={listing.offer}
            payoutType={listing.payoutType}
            onAccept={() => onAcceptOffer?.(listing.id)}
            onDecline={() => onDeclineOffer?.(listing.id)}
          />
        )}

        {listing.status === 'Rejected' && listing.offer?.reviewerNote && (
          <p className={styles.rejectNote} role="note">
            Curator note: {listing.offer.reviewerNote}
          </p>
        )}

        <div className={styles.actionsBar}>
          <button
            type="button"
            onClick={() => setDetailsOpen(true)}
            className={styles.actionBtn}
          >
            <Eye size={14} aria-hidden="true" />
            <span>View Details</span>
          </button>

          {canEdit && onEdit && (
            <button
              type="button"
              onClick={() => onEdit(listing.id)}
              className={styles.actionBtn}
            >
              <Edit3 size={14} aria-hidden="true" />
              <span>Edit</span>
            </button>
          )}

          {canPrintLabel && (
            <button
              type="button"
              onClick={() => setLabelOpen(true)}
              className={styles.actionBtn}
            >
              <Printer size={14} aria-hidden="true" />
              <span>Print Label</span>
            </button>
          )}

          {canCancel && onCancel && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className={styles.cancelBtn}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Cancel</span>
            </button>
          )}
        </div>
      </article>

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel this book listing?"
        message={`Withdraw "${listing.title}" (${listing.referenceCode}) from AREA review?`}
        confirmLabel="Cancel listing"
        cancelLabel="Keep listing"
        busy={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelOpen(false)}
      />

      {detailsOpen && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`listing-detail-${listing.id}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailsOpen(false);
          }}
        >
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>{listing.referenceCode}</p>
                <h3 id={`listing-detail-${listing.id}`} className={styles.modalTitle}>
                  {listing.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close details dialog"
                onClick={() => setDetailsOpen(false)}
                className={styles.modalClose}
              >
                <X size={16} />
              </button>
            </div>

            <div className={styles.detailGrid}>
              <p><strong>Author:</strong> {listing.author}</p>
              {listing.isbn && <p><strong>ISBN:</strong> {listing.isbn}</p>}
              <p><strong>Condition:</strong> {listing.condition}</p>
              <p><strong>Category:</strong> {listing.category}</p>
              <p><strong>Asking Price:</strong> ${Number(listing.askingPrice).toFixed(2)}</p>
              <p><strong>Delivery:</strong> {listing.deliveryMethod}</p>
              {listing.branchName && <p><strong>Branch:</strong> {listing.branchName}</p>}
              {listing.address && <p><strong>Address:</strong> {listing.address}</p>}
              {listing.damageFlags?.length > 0 && (
                <p><strong>Wear flags:</strong> {listing.damageFlags.join(', ')}</p>
              )}
              {listing.damageNotes && (
                <p><strong>Notes:</strong> {listing.damageNotes}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {labelOpen && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`label-title-${listing.id}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLabelOpen(false);
          }}
        >
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>Prepaid AREA Drop-off / Mail Slip</p>
                <h3 id={`label-title-${listing.id}`} className={styles.modalTitle}>
                  {listing.referenceCode}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close shipping label dialog"
                onClick={() => setLabelOpen(false)}
                className={styles.modalClose}
              >
                <X size={16} />
              </button>
            </div>

            <div className={styles.shippingSlip}>
              <p className={styles.slipBrand}>AREA — Neighborhood Intake Desk</p>
              <p><strong>To:</strong> Central Oakwood Library, 214 Elmwood Ave</p>
              <p><strong>Book:</strong> {listing.title} ({listing.condition})</p>
              <p><strong>Ref:</strong> {listing.referenceCode}</p>
              <p className={styles.slipBarcode}>|||| ||| || |||| | ||| ||||</p>
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                onClick={() => window.print()}
                className={styles.printBtn}
              >
                <Printer size={15} aria-hidden="true" />
                <span>Print Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
