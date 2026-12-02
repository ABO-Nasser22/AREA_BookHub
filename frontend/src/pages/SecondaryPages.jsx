import { useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Paintbrush,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import { useArea } from '../context/AreaContext';
import { useAuth } from '../context/AuthContext';
import { useHobby } from '../context/HobbyContext';
import { Link, useRouter } from '../context/RouterContext';
import { HOBBY_VENUES } from '../data/catalog';
import styles from './SecondaryPages.module.css';

export function HobbyHubPage() {
  const { notify } = useArea();

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Hobby Hub</h1>
        <p className={styles.subtitle}>
          Neighborhood studios stocked with watercolor brushes, embroidery hoops,
          and yarn — ready for quiet creative hours.
        </p>
      </div>

      <div className={styles.grid}>
        {HOBBY_VENUES.map((venue) => (
          <article key={venue.id} className={styles.card}>
            <div>
              <div className={styles.badgeRow}>
                {venue.hobbies.map((h) => (
                  <span key={h} className={styles.badge}>
                    {h}
                  </span>
                ))}
              </div>
              <h2 className={styles.cardTitle}>{venue.name}</h2>
              <p className={styles.meta}>
                <MapPin size={14} />
                <span>{venue.address} · {venue.openingHours}</span>
              </p>
              <p className={styles.desc}>{venue.description}</p>
            </div>
            <div className={styles.cardFooter}>
              <span className={styles.price}>From ${venue.hourlyPrice}/hr</span>
              <button
                type="button"
                onClick={() =>
                  notify(`Interest noted for ${venue.name}. Full hobby studio booking coming soon!`)
                }
                className={styles.primaryBtn}
              >
                <Paintbrush size={14} />
                <span>Reserve Studio</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function SellBookPage() {
  const { listings, addListing, notify } = useArea();
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState('Good');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || !price) {
      notify('Please fill in title, author, and price.');
      return;
    }
    addListing({
      title: title.trim(),
      author: author.trim(),
      price: Number(price),
      condition,
      description: description.trim(),
    });
    setTitle('');
    setAuthor('');
    setPrice('');
    setDescription('');
    notify(`"${title.trim()}" listed for sale`);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Sell Your Books</h1>
        <p className={styles.subtitle}>
          Give well-loved editions a second home in the neighborhood library.
        </p>
      </div>

      <div className={styles.twoCol}>
        <form onSubmit={handleSubmit} className={styles.formCard}>
          <h2 className={styles.sectionHeading}>
            <Tag size={18} />
            <span>Create a Listing</span>
          </h2>
          <label className={styles.field}>
            <span>Book Title</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., The Poetics of Space"
            />
          </label>
          <label className={styles.field}>
            <span>Author</span>
            <input
              type="text"
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g., Gaston Bachelard"
            />
          </label>
          <div className={styles.fieldRow}>
            <label className={styles.field}>
              <span>Price ($)</span>
              <input
                type="number"
                min="1"
                step="0.5"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="14.00"
              />
            </label>
            <label className={styles.field}>
              <span>Condition</span>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
              >
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Well-loved">Well-loved</option>
              </select>
            </label>
          </div>
          <label className={styles.field}>
            <span>Short Description</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notes on edition, binding, or margin condition..."
            />
          </label>
          <button type="submit" className={styles.primaryBtn}>
            Publish Listing
          </button>
        </form>

        <div className={styles.card}>
          <h2 className={styles.sectionHeading}>Your Active Listings</h2>
          {listings.length === 0 ? (
            <p className={styles.emptyText}>
              You haven&apos;t listed any books yet. Use the form to add your first edition.
            </p>
          ) : (
            <div className={styles.listStack}>
              {listings.map((item) => (
                <div key={item.id} className={styles.listItem}>
                  <div>
                    <p className={styles.itemTitle}>{item.title}</p>
                    <p className={styles.itemSub}>
                      {item.author} · {item.condition}
                    </p>
                  </div>
                  <span className={styles.price}>${item.price.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CartPage() {
  const { cart, removeFromCart, checkoutCart, notify } = useArea();
  const { isAuthenticated } = useAuth();
  const { reserveHobbyTable } = useHobby();
  const { navigate } = useRouter();
  const [checkedOutRef, setCheckedOutRef] = useState('');

  const total = cart.reduce((sum, item) => {
    if (item.kind === 'book-buy' || item.kind === 'hobby-supply') {
      return sum + item.unitPrice * (item.quantity || 1);
    }
    if (item.kind === 'book-borrow') {
      return sum + item.weeklyPrice * item.weeks;
    }
    if (item.kind === 'reading-space') {
      return sum + item.hourlyPrice * item.hours * item.seats;
    }
    if (item.kind === 'hobby-table') {
      return sum + item.total;
    }
    return sum;
  }, 0);

  const handleCheckout = async () => {
    if (isAuthenticated) {
      const tableItems = cart.filter((item) => item.kind === 'hobby-table');
      for (const tb of tableItems) {
        await reserveHobbyTable({
          tableTypeId: tb.tableTypeId,
          tableTypeName: tb.tableTypeName,
          studioName: tb.studioName,
          dateStr: tb.dateStr,
          dateLabel: tb.dateLabel,
          startHour: tb.startHour,
          duration: tb.duration,
          partySize: tb.partySize,
          addOnIds: tb.addOnIds || [],
          addOnLabels: tb.addOnLabels || [],
          total: tb.total,
          notes: tb.notes || '',
        });
      }
    }
    const ref = checkoutCart();
    setCheckedOutRef(ref);
    notify(`Order ${ref} confirmed!`);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Cart</h1>
        <p className={styles.subtitle}>
          Review your books, lending reservations, and reading space bookings.
        </p>
      </div>

      {checkedOutRef ? (
        <div className={styles.confirmCard}>
          <CheckCircle2 size={36} className={styles.confirmIcon} />
          <h2 className={styles.cardTitle}>Order Confirmed</h2>
          <p className={styles.desc}>
            Reference <strong>{checkedOutRef}</strong> has been saved to your account.
          </p>
          <div className={styles.confirmBtns}>
            <button
              type="button"
              onClick={() => navigate('/account')}
              className={styles.primaryBtn}
            >
              View My Account
            </button>
            <Link to="/books" className={styles.secondaryBtn}>
              Browse More Books
            </Link>
          </div>
        </div>
      ) : cart.length === 0 ? (
        <div className={styles.emptyCard}>
          <ShoppingBag size={28} className={styles.emptyIcon} />
          <h2 className={styles.cardTitle}>Your cart is empty</h2>
          <p className={styles.desc}>
            Explore our catalog of books or reserve a quiet reading space.
          </p>
          <div className={styles.confirmBtns}>
            <Link to="/books" className={styles.primaryBtn}>
              Browse Books
            </Link>
            <Link to="/reading-spaces" className={styles.secondaryBtn}>
              Reading Spaces
            </Link>
          </div>
        </div>
      ) : (
        <div className={styles.twoCol}>
          <div className={styles.listStack}>
            {cart.map((item) => {
              const itemTotal =
                item.kind === 'book-buy' || item.kind === 'hobby-supply'
                  ? item.unitPrice * (item.quantity || 1)
                  : item.kind === 'book-borrow'
                    ? item.weeklyPrice * item.weeks
                    : item.kind === 'hobby-table'
                      ? item.total
                      : item.hourlyPrice * item.hours * item.seats;

              return (
                <div key={item.id} className={styles.cartItem}>
                  <div>
                    <span className={styles.badge}>
                      {item.kind === 'book-buy'
                        ? 'Purchase'
                        : item.kind === 'hobby-supply'
                          ? 'Hobby Supply'
                          : item.kind === 'hobby-table'
                            ? 'Hobby Table'
                            : item.kind === 'book-borrow'
                              ? 'Borrow & Reserve'
                              : 'Reading Space'}
                    </span>
                    <p className={styles.itemTitle}>
                      {item.kind === 'reading-space'
                        ? `${item.locationName} · ${item.spotName}`
                        : item.title}
                    </p>
                    <p className={styles.itemSub}>
                      {(item.kind === 'book-buy' || item.kind === 'hobby-supply') &&
                        `${item.author} · ${item.condition || 'New'} · Qty ${item.quantity || 1}`}
                      {item.kind === 'book-borrow' &&
                        `${item.author} · ${item.format} · ${item.startDate} – ${item.endDate}`}
                      {item.kind === 'reading-space' &&
                        `${item.dateLabel} · ${item.timeRange} · ${item.seats} reader${item.seats > 1 ? 's' : ''}`}
                      {item.kind === 'hobby-table' &&
                        `${item.dateLabel} · ${item.timeRange} · ${item.partySize} makers`}
                    </p>
                  </div>
                  <div className={styles.cartRight}>
                    <span className={styles.price}>${itemTotal.toFixed(2)}</span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label="Remove item"
                      className={styles.removeBtn}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={styles.summaryCard}>
            <h2 className={styles.sectionHeading}>Order Summary</h2>
            <div className={styles.summaryRow}>
              <span>Items</span>
              <span>{cart.length}</span>
            </div>
            <div className={`${styles.summaryRow} ${styles.summaryTotal}`}>
              <span>Total</span>
              <strong>${total.toFixed(2)}</strong>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className={styles.primaryBtn}
              style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
            >
              Complete Reservation &amp; Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AccountPage() {
  const { bookings, orders, cancelBooking, notify } = useArea();

  return (
    <div className={styles.page}>
      <div className={styles.accountTop}>
        <div>
          <h1 className={styles.title}>Account</h1>
          <p className={styles.subtitle}>
            Manage your reader&apos;s card, reading space reservations, and book orders.
          </p>
        </div>
        <div className={styles.authLinks}>
          <Link to="/auth?mode=signin" className={styles.secondaryBtn}>
            Sign In
          </Link>
          <Link to="/auth?mode=signup" className={styles.primaryBtn}>
            Sign Up
          </Link>
        </div>
      </div>

      <div className={styles.twoCol}>
        <section className={styles.card}>
          <h2 className={styles.sectionHeading}>
            <CalendarCheck size={18} />
            <span>Reading Space Bookings</span>
          </h2>
          {bookings.length === 0 ? (
            <p className={styles.emptyText}>
              No reading space reservations yet.{' '}
              <Link to="/reading-spaces" className={styles.inlineLink}>
                Book a space
              </Link>
              .
            </p>
          ) : (
            <div className={styles.listStack}>
              {bookings.map((b) => (
                <div key={b.id} className={styles.listItem}>
                  <div>
                    <p className={styles.itemTitle}>
                      {b.locationName} · {b.spotName}
                    </p>
                    <p className={styles.itemSub}>
                      {b.dateLabel} · {b.timeRange} · {b.seats} reader
                      {b.seats > 1 ? 's' : ''}
                    </p>
                    <span
                      className={`${styles.statusTag} ${
                        b.status === 'Cancelled' ? styles.statusCancelled : ''
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div className={styles.cartRight}>
                    <span className={styles.price}>${b.total.toFixed(2)}</span>
                    {b.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => {
                          cancelBooking(b.id);
                          notify('Booking cancelled');
                        }}
                        className={styles.cancelLink}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className={styles.card}>
          <h2 className={styles.sectionHeading}>
            <BookOpen size={18} />
            <span>Book Orders &amp; Lendings</span>
          </h2>
          {orders.length === 0 ? (
            <p className={styles.emptyText}>
              No book orders yet.{' '}
              <Link to="/books" className={styles.inlineLink}>
                Explore Books
              </Link>
              .
            </p>
          ) : (
            <div className={styles.listStack}>
              {orders.map((o) => (
                <div key={o.id} className={styles.listItem}>
                  <div>
                    <p className={styles.itemTitle}>{o.title}</p>
                    <p className={styles.itemSub}>{o.detail}</p>
                    <span className={styles.statusTag}>{o.status}</span>
                  </div>
                  <span className={styles.price}>${o.total.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
