import { useEffect, useState } from 'react';
import { Bookmark, BookMarked, BookOpen, Search, ShoppingBag, Tag, X } from 'lucide-react';
import { useArea } from '../context/AreaContext';
import { useAuth } from '../context/AuthContext';
import { Link, useRouter } from '../context/RouterContext';
import { BOOK_CATEGORIES, BOOKS } from '../data/catalog';
import styles from './BooksPage.module.css';

const MODE_TABS = [
  { id: 'read', label: 'Read Online', icon: BookOpen },
  { id: 'buy', label: 'Buy Books', icon: ShoppingBag },
  { id: 'borrow', label: 'Borrow & Reserve', icon: BookMarked },
];

function formatDateInput(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReadableDate(date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function BooksPage() {
  const { searchParams, navigate } = useRouter();
  const { addToCart, notify, savedBookIds, toggleSavedBook } = useArea();
  const { isAuthenticated, wishlist, addToWishlist, removeFromWishlist } = useAuth();

  const tabParam = searchParams.get('tab');
  const initialTab =
    tabParam === 'buy' || tabParam === 'borrow' || tabParam === 'read'
      ? tabParam
      : 'read';

  const [mode, setMode] = useState(initialTab);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [readerBook, setReaderBook] = useState(null);
  const [readerFontSize, setReaderFontSize] = useState('md');
  const [borrowBook, setBorrowBook] = useState(null);
  const [borrowFormat, setBorrowFormat] = useState('Physical');
  const [borrowWeeks, setBorrowWeeks] = useState(2);
  const [borrowStartDate, setBorrowStartDate] = useState(() =>
    formatDateInput(new Date())
  );

  useEffect(() => {
    if (tabParam === 'read' || tabParam === 'buy' || tabParam === 'borrow') {
      setMode(tabParam);
    }
  }, [tabParam]);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    navigate(`/books?tab=${nextMode}`, { replace: true, scrollToTop: false });
  };

  const filteredBooks = BOOKS.filter((book) => {
    if (!book.modes.includes(mode)) return false;
    if (category !== 'All' && book.category !== category) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openBorrowModal = (book) => {
    setBorrowBook(book);
    setBorrowFormat(book.formats?.[0] ?? 'Physical');
    setBorrowWeeks(2);
    setBorrowStartDate(formatDateInput(new Date()));
  };

  const handleBuyBook = (book) => {
    addToCart({
      id: `buy-${book.id}-${book.condition ?? 'New'}`,
      kind: 'book-buy',
      bookId: book.id,
      title: book.title,
      author: book.author,
      condition: book.condition ?? 'New',
      unitPrice: book.buyPrice ?? 0,
      quantity: 1,
    });
    notify(`"${book.title}" added to cart`);
  };

  const handleConfirmBorrow = () => {
    if (!borrowBook || borrowBook.weeklyBorrowPrice === undefined) return;
    const parsed = new Date(`${borrowStartDate}T00:00:00`);
    const start = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
    const end = new Date(start);
    end.setDate(end.getDate() + borrowWeeks * 7);

    addToCart({
      id: `borrow-${borrowBook.id}-${Date.now()}`,
      kind: 'book-borrow',
      bookId: borrowBook.id,
      title: borrowBook.title,
      author: borrowBook.author,
      format: borrowFormat,
      startDate: formatReadableDate(start),
      endDate: formatReadableDate(end),
      weeks: borrowWeeks,
      weeklyPrice: borrowBook.weeklyBorrowPrice,
    });
    notify(`"${borrowBook.title}" reserved for ${borrowWeeks} week${borrowWeeks > 1 ? 's' : ''}`);
    setBorrowBook(null);
  };

  const isBookSaved = (bookId) => {
    if (isAuthenticated) {
      return wishlist.some((item) => item.id === bookId);
    }
    return savedBookIds.includes(bookId);
  };

  const handleToggleSave = async (book) => {
    if (isAuthenticated) {
      const alreadySaved = wishlist.some((item) => item.id === book.id);
      if (alreadySaved) {
        await removeFromWishlist(book.id);
        notify(`Removed "${book.title}" from saved books`);
      } else {
        await addToWishlist(book);
        notify(`Saved "${book.title}" to your reading list`);
      }
      return;
    }
    const alreadySaved = savedBookIds.includes(book.id);
    toggleSavedBook(book.id);
    notify(
      alreadySaved
        ? `Removed "${book.title}" from saved books`
        : `Saved "${book.title}" to your reading list`
    );
  };

  const todayStr = formatDateInput(new Date());

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Books</h1>
        <p className={styles.subtitle}>
          Read digital copies right away, purchase new or second-hand editions,
          or reserve titles for a set lending period.
        </p>
      </div>

      {/* Mode Tabs + Search */}
      <div className={styles.controlsRow}>
        <div className={styles.modeTabs} role="tablist" aria-label="Book actions">
          {MODE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleModeChange(tab.id)}
                className={`${styles.modeTab} ${active ? styles.modeTabActive : ''}`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search books, authors, or categories"
            aria-label="Search books, authors, or categories"
            className={styles.searchInput}
          />
        </div>
      </div>

      {/* Category Filters */}
      <div className={styles.categoryRow} role="group" aria-label="Book categories">
        {BOOK_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`${styles.categoryBtn} ${
              category === cat ? styles.categoryBtnActive : ''
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Book Grid */}
      {filteredBooks.length === 0 ? (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No books match your filter</p>
          <p className={styles.emptyDesc}>
            Try switching categories, changing modes, or clearing your search.
          </p>
          {(category !== 'All' || query) && (
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setQuery('');
              }}
              className={styles.resetBtn}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredBooks.map((book) => {
            const availableOnline = book.modes.includes('read');
            const saved = isBookSaved(book.id);
            return (
            <article key={book.id} className={styles.card}>
              <div>
                {/* Editorial Book Cover */}
                <div
                  className={styles.cover}
                  style={{
                    backgroundColor: book.coverTone,
                    color: book.coverAccent,
                  }}
                >
                  <div className={styles.coverSpine} aria-hidden="true" />
                  {availableOnline && (
                    <button
                      type="button"
                      onClick={() => handleToggleSave(book)}
                      aria-pressed={saved}
                      aria-label={saved ? `Remove ${book.title} from saved books` : `Save ${book.title} for online reading`}
                      title={saved ? 'Saved to reading list' : 'Save book'}
                      className={`${styles.saveCoverBtn} ${saved ? styles.saveCoverBtnActive : ''}`}
                    >
                      <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
                    </button>
                  )}
                  <div className={styles.coverContent}>
                    <span className={styles.coverTag}>{book.category}</span>
                    <p className={styles.coverTitle}>{book.title}</p>
                    <p className={styles.coverAuthor}>{book.author}</p>
                  </div>
                </div>

                <div className={styles.badges}>
                  <span className={styles.catBadge}>{book.category}</span>
                  {mode === 'buy' && book.condition && (
                    <span className={styles.conditionBadge}>{book.condition}</span>
                  )}
                  <Link
                    to={`/sell/new?title=${encodeURIComponent(book.title)}&author=${encodeURIComponent(book.author)}&category=${encodeURIComponent(book.category)}`}
                    className={styles.sellShortcut}
                  >
                    <Tag size={11} aria-hidden="true" />
                    <span>Sell this book</span>
                  </Link>
                </div>

                <h2 className={styles.bookTitle}>{book.title}</h2>
                <p className={styles.bookAuthor}>{book.author}</p>
                <p className={styles.bookSummary}>{book.summary}</p>
              </div>

              <div className={styles.cardFooter}>
                {mode === 'read' && (
                  <>
                    <span className={styles.statusAvailable}>Available online</span>
                    <div className={styles.footerActions}>
                      <button
                        type="button"
                        onClick={() => handleToggleSave(book)}
                        aria-pressed={saved}
                        aria-label={saved ? `Unsave ${book.title}` : `Save ${book.title}`}
                        className={`${styles.saveIconBtn} ${saved ? styles.saveIconBtnActive : ''}`}
                      >
                        <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
                        <span>{saved ? 'Saved' : 'Save'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setReaderBook(book)}
                        className={styles.actionBtn}
                      >
                        <BookOpen size={14} />
                        <span>Read Now</span>
                      </button>
                    </div>
                  </>
                )}

                {mode === 'buy' && book.buyPrice !== undefined && (
                  <>
                    <span className={styles.price}>
                      ${book.buyPrice.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleBuyBook(book)}
                      className={styles.actionBtn}
                    >
                      <ShoppingBag size={14} />
                      <span>Add to Cart</span>
                    </button>
                  </>
                )}

                {mode === 'borrow' && book.weeklyBorrowPrice !== undefined && (
                  <>
                    <span className={styles.price}>
                      ${book.weeklyBorrowPrice}/week
                    </span>
                    <button
                      type="button"
                      onClick={() => openBorrowModal(book)}
                      className={styles.actionBtn}
                    >
                      <BookMarked size={14} />
                      <span>Borrow &amp; Reserve</span>
                    </button>
                  </>
                )}
              </div>
            </article>
            );
          })}
        </div>
      )}

      {/* Digital Reader Modal */}
      {readerBook && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`Reading ${readerBook.title}`}
        >
          <div className={styles.readerModal}>
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.modalEyebrow}>Digital Reader</p>
                <h2 className={styles.modalTitle}>{readerBook.title}</h2>
                <p className={styles.modalAuthor}>{readerBook.author}</p>
              </div>
              <button
                type="button"
                onClick={() => setReaderBook(null)}
                aria-label="Close reader"
                className={styles.modalCloseBtn}
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.readerToolbar}>
              <span className={styles.readerLabel}>Reading size</span>
              <div className={styles.fontControls}>
                {['sm', 'md', 'lg'].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setReaderFontSize(size)}
                    className={`${styles.fontBtn} ${
                      readerFontSize === size ? styles.fontBtnActive : ''
                    }`}
                  >
                    {size.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`${styles.readerBody} ${
                readerFontSize === 'sm'
                  ? styles.readerTextSm
                  : readerFontSize === 'lg'
                    ? styles.readerTextLg
                    : styles.readerTextMd
              }`}
            >
              {readerBook.excerpt}
            </div>
          </div>
        </div>
      )}

      {/* Borrow & Reserve Modal */}
      {borrowBook && borrowBook.weeklyBorrowPrice !== undefined && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`Borrow ${borrowBook.title}`}
        >
          <div className={styles.borrowModal}>
            <div className={styles.modalHeader}>
              <div>
                <h2 className={styles.modalTitle}>{borrowBook.title}</h2>
                <p className={styles.modalAuthor}>
                  ${borrowBook.weeklyBorrowPrice}/week · Choose lending dates
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBorrowBook(null)}
                aria-label="Close borrow options"
                className={styles.modalCloseBtn}
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.borrowBody}>
              {borrowBook.formats && borrowBook.formats.length > 0 && (
                <div>
                  <p className={styles.fieldLabel}>Format</p>
                  <div className={styles.optionGrid}>
                    {borrowBook.formats.map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setBorrowFormat(fmt)}
                        className={`${styles.optionBtn} ${
                          borrowFormat === fmt ? styles.optionBtnActive : ''
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="borrow-start" className={styles.fieldLabel}>
                  Start date
                </label>
                <input
                  id="borrow-start"
                  type="date"
                  min={todayStr}
                  value={borrowStartDate}
                  onChange={(e) => setBorrowStartDate(e.target.value)}
                  className={styles.dateInput}
                />
              </div>

              <div>
                <p className={styles.fieldLabel}>Lending period</p>
                <div className={styles.weeksGrid}>
                  {[1, 2, 3, 4].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setBorrowWeeks(w)}
                      className={`${styles.optionBtn} ${
                        borrowWeeks === w ? styles.optionBtnActive : ''
                      }`}
                    >
                      {w}w
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.totalBox}>
                <span>
                  Total ({borrowWeeks} week{borrowWeeks > 1 ? 's' : ''})
                </span>
                <span className={styles.totalAmount}>
                  ${(borrowBook.weeklyBorrowPrice * borrowWeeks).toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleConfirmBorrow}
                className={styles.confirmBtn}
              >
                <ShoppingBag size={16} />
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
