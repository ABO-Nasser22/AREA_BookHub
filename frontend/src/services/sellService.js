import { BOOKS } from '../data/catalog';

const SELL_DB_KEY = 'area_sell_listings_v1';
const SELL_DRAFT_KEY = 'area_sell_draft_v1';

/**
 * @typedef {'Submitted' | 'Under Review' | 'Offer Ready' | 'Accepted' | 'Shipped/Received' | 'Paid' | 'Rejected' | 'Cancelled'} ListingStatus
 * @typedef {'Like New' | 'Very Good' | 'Good' | 'Acceptable'} BookCondition
 * @typedef {'cash' | 'credit'} PayoutType
 * @typedef {'dropoff' | 'pickup' | 'mail'} DeliveryMethod
 */

/**
 * @typedef {Object} Offer
 * @property {string} id
 * @property {number} cashAmount
 * @property {number} creditAmount
 * @property {string} reviewerNote
 * @property {string} expiresAt
 * @property {'accepted' | 'declined'} [decision]
 * @property {string} [respondedAt]
 */

/**
 * @typedef {Object} ListingPhoto
 * @property {string} id
 * @property {string} name
 * @property {string} dataUrl
 */

/**
 * @typedef {Object} Listing
 * @property {string} id
 * @property {string} referenceCode
 * @property {string} sellerEmail
 * @property {string} isbn
 * @property {string} title
 * @property {string} author
 * @property {string} publisher
 * @property {string} publishYear
 * @property {string} coverUrl
 * @property {string} coverTone
 * @property {string} coverAccent
 * @property {BookCondition} condition
 * @property {string} language
 * @property {string} edition
 * @property {string} category
 * @property {number} quantity
 * @property {string[]} damageFlags
 * @property {string} damageNotes
 * @property {ListingPhoto[]} photos
 * @property {number} askingPrice
 * @property {{ min: number, max: number, recommended: number }} suggestedRange
 * @property {PayoutType} payoutType
 * @property {number} creditBonusPercent
 * @property {DeliveryMethod} deliveryMethod
 * @property {string} branchName
 * @property {string} address
 * @property {string} phone
 * @property {string} pickupSlot
 * @property {ListingStatus} status
 * @property {string} submittedAt
 * @property {string} updatedAt
 * @property {Offer} [offer]
 */

/**
 * @typedef {Object} SellerSummary
 * @property {number} totalBooksSold
 * @property {number} totalEarned
 * @property {number} storeCreditBalance
 * @property {number} activeCount
 * @property {number} offerReadyCount
 */

export const CREDIT_BONUS_PERCENT = 15;

export const CONDITION_GRADES = [
  {
    value: 'Like New',
    summary: 'Crisp spine, clean pages, looks unread.',
    multiplier: 1.25,
  },
  {
    value: 'Very Good',
    summary: 'Light shelf wear, no markings or torn pages.',
    multiplier: 1.0,
  },
  {
    value: 'Good',
    summary: 'Gentle reading wear, intact binding, clean margins.',
    multiplier: 0.78,
  },
  {
    value: 'Acceptable',
    summary: 'Readable copy with noticeable wear or light notes.',
    multiplier: 0.55,
  },
];

export const DAMAGE_FLAGS = [
  'Light pencil notes or highlighting',
  'Minor spine crease',
  'Corner or cover scuffing',
  'Previous owner inscription',
  'Water ripple on edge',
  'Missing dust jacket',
];

export const SELL_CATEGORIES = [
  'Fiction',
  'Novels',
  'Science',
  'Academic',
  'Art & Craft',
  'Magazines',
  'Poetry & Essays',
  'Biography',
];

export const AREA_DROPOFF_BRANCHES = [
  'Central Oakwood Library — 214 Elmwood Ave',
  'Riverside Mezzanine Reading Hub — 88 Canal Walk',
  'Old Town Heritage Archive — 17 Lantern Square',
  'Cedar Lane Community Study — 402 Cedar Lane',
];

export const PICKUP_TIME_SLOTS = [
  'Morning (9:00 AM – 12:00 PM)',
  'Midday (12:00 PM – 3:00 PM)',
  'Afternoon (3:00 PM – 6:00 PM)',
  'Evening (6:00 PM – 8:00 PM)',
];

const SAMPLE_ISBN_CATALOG = {
  '9780143127741': {
    isbn: '9780143127741',
    title: 'Everything I Never Told You',
    author: 'Celeste Ng',
    publisher: 'Penguin Books',
    publishYear: '2015',
    category: 'Fiction',
    coverUrl: '',
  },
  '9780062316097': {
    isbn: '9780062316097',
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    publisher: 'Harper Perennial',
    publishYear: '2015',
    category: 'Science',
    coverUrl: '',
  },
  '9780385534260': {
    isbn: '9780385534260',
    title: 'The Night Circus',
    author: 'Erin Morgenstern',
    publisher: 'Anchor Books',
    publishYear: '2012',
    category: 'Novels',
    coverUrl: '',
  },
};

export const SAMPLE_ISBNS = [
  { isbn: '9780143127741', label: 'Everything I Never Told You' },
  { isbn: '9780062316097', label: 'Sapiens' },
  { isbn: '9780385534260', label: 'The Night Circus' },
];

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

export function computeSuggestedPriceRange({ condition = 'Very Good', category = 'Fiction' }) {
  const baseByCategory = {
    Academic: 22,
    'Art & Craft': 18,
    Science: 17,
    Biography: 15,
    Novels: 14,
    Fiction: 13,
    'Poetry & Essays': 12,
    Magazines: 8,
  };
  const base = baseByCategory[category] ?? 14;
  const grade = CONDITION_GRADES.find((g) => g.value === condition) || CONDITION_GRADES[1];
  const recommended = Math.max(4, Math.round(base * grade.multiplier));
  const min = Math.max(3, Math.round(recommended * 0.8));
  const max = Math.max(min + 3, Math.round(recommended * 1.25));
  return { min, max, recommended };
}

function formatShortDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function createSeedListingsForDemo() {
  const b1 = BOOKS[1];
  const b2 = BOOKS[3];
  const b3 = BOOKS[5];
  const b4 = BOOKS[6];
  const b5 = BOOKS[0];

  return [
    {
      id: 'sl-demo-101',
      referenceCode: 'SL-2026-4108',
      sellerEmail: 'clara@area.library',
      isbn: '9780143127741',
      title: b2.title,
      author: b2.author,
      publisher: 'Timber Press',
      publishYear: '2023',
      coverUrl: '',
      coverTone: b2.coverTone,
      coverAccent: b2.coverAccent,
      condition: 'Like New',
      language: 'English',
      edition: 'First Hardcover',
      category: 'Academic',
      quantity: 1,
      damageFlags: [],
      damageNotes: 'Kept in dust-free study shelf; crisp binding.',
      photos: [],
      askingPrice: 26,
      suggestedRange: { min: 21, max: 32, recommended: 27 },
      payoutType: 'credit',
      creditBonusPercent: CREDIT_BONUS_PERCENT,
      deliveryMethod: 'dropoff',
      branchName: AREA_DROPOFF_BRANCHES[0],
      address: '',
      phone: '(555) 284-1940',
      pickupSlot: '',
      status: 'Offer Ready',
      submittedAt: formatShortDate(-2),
      updatedAt: formatShortDate(0),
      offer: {
        id: 'off-101',
        cashAmount: 22,
        creditAmount: 25.3,
        reviewerNote:
          'Beautiful architectural plates! We can offer $22.00 cash or $25.30 in AREA store credit (+15%).',
        expiresAt: formatShortDate(5),
      },
    },
    {
      id: 'sl-demo-102',
      referenceCode: 'SL-2026-4091',
      sellerEmail: 'clara@area.library',
      isbn: '9780385534260',
      title: b3.title,
      author: b3.author,
      publisher: 'Meadow Editions',
      publishYear: '2022',
      coverUrl: '',
      coverTone: b3.coverTone,
      coverAccent: b3.coverAccent,
      condition: 'Very Good',
      language: 'English',
      edition: 'Illustrated Paperback',
      category: 'Art & Craft',
      quantity: 1,
      damageFlags: ['Previous owner inscription'],
      damageNotes: 'Small pencil date on flyleaf.',
      photos: [],
      askingPrice: 18,
      suggestedRange: { min: 14, max: 22, recommended: 18 },
      payoutType: 'credit',
      creditBonusPercent: CREDIT_BONUS_PERCENT,
      deliveryMethod: 'pickup',
      branchName: '',
      address: '142 Oakridge Terrace, Apt 3B',
      phone: '(555) 284-1940',
      pickupSlot: PICKUP_TIME_SLOTS[0],
      status: 'Submitted',
      submittedAt: formatShortDate(-1),
      updatedAt: formatShortDate(-1),
    },
    {
      id: 'sl-demo-103',
      referenceCode: 'SL-2026-3980',
      sellerEmail: 'clara@area.library',
      isbn: '9780062316097',
      title: b1.title,
      author: b1.author,
      publisher: 'Observatory Books',
      publishYear: '2021',
      coverUrl: '',
      coverTone: b1.coverTone,
      coverAccent: b1.coverAccent,
      condition: 'Good',
      language: 'English',
      edition: 'Paperback',
      category: 'Science',
      quantity: 1,
      damageFlags: ['Minor spine crease'],
      damageNotes: '',
      photos: [],
      askingPrice: 14,
      suggestedRange: { min: 11, max: 17, recommended: 13 },
      payoutType: 'cash',
      creditBonusPercent: CREDIT_BONUS_PERCENT,
      deliveryMethod: 'mail',
      branchName: '',
      address: '142 Oakridge Terrace, Apt 3B',
      phone: '(555) 284-1940',
      pickupSlot: '',
      status: 'Shipped/Received',
      submittedAt: formatShortDate(-6),
      updatedAt: formatShortDate(-3),
    },
    {
      id: 'sl-demo-104',
      referenceCode: 'SL-2026-3842',
      sellerEmail: 'clara@area.library',
      isbn: '9780143127742',
      title: b5.title,
      author: b5.author,
      publisher: 'Willow Press',
      publishYear: '2024',
      coverUrl: '',
      coverTone: b5.coverTone,
      coverAccent: b5.coverAccent,
      condition: 'Like New',
      language: 'English',
      edition: 'Studio Paperback',
      category: 'Art & Craft',
      quantity: 2,
      damageFlags: [],
      damageNotes: '',
      photos: [],
      askingPrice: 18,
      suggestedRange: { min: 16, max: 24, recommended: 20 },
      payoutType: 'credit',
      creditBonusPercent: CREDIT_BONUS_PERCENT,
      deliveryMethod: 'dropoff',
      branchName: AREA_DROPOFF_BRANCHES[1],
      address: '',
      phone: '(555) 284-1940',
      pickupSlot: '',
      status: 'Paid',
      submittedAt: formatShortDate(-18),
      updatedAt: formatShortDate(-12),
      offer: {
        id: 'off-104',
        cashAmount: 32,
        creditAmount: 36.8,
        reviewerNote: 'Accepted both studio copies for our Riverside shelf.',
        expiresAt: formatShortDate(-14),
        decision: 'accepted',
        respondedAt: formatShortDate(-15),
      },
    },
    {
      id: 'sl-demo-105',
      referenceCode: 'SL-2026-3711',
      sellerEmail: 'clara@area.library',
      isbn: '9780143127700',
      title: b4.title,
      author: b4.author,
      publisher: 'Beacon Hill',
      publishYear: '2018',
      coverUrl: '',
      coverTone: b4.coverTone,
      coverAccent: b4.coverAccent,
      condition: 'Acceptable',
      language: 'English',
      edition: 'Pocket Edition',
      category: 'Novels',
      quantity: 1,
      damageFlags: ['Water ripple on edge', 'Light pencil notes or highlighting'],
      damageNotes: 'Coffee ripple along outer margin of final chapter.',
      photos: [],
      askingPrice: 9,
      suggestedRange: { min: 5, max: 9, recommended: 7 },
      payoutType: 'cash',
      creditBonusPercent: CREDIT_BONUS_PERCENT,
      deliveryMethod: 'dropoff',
      branchName: AREA_DROPOFF_BRANCHES[0],
      address: '',
      phone: '(555) 284-1940',
      pickupSlot: '',
      status: 'Rejected',
      submittedAt: formatShortDate(-25),
      updatedAt: formatShortDate(-22),
      offer: {
        id: 'off-105',
        cashAmount: 0,
        creditAmount: 0,
        reviewerNote:
          'Edge moisture exceeded our lending humidity guidelines — welcome to keep or place in the neighborhood swap shelf.',
        expiresAt: formatShortDate(-20),
      },
    },
  ];
}

function loadListingsDb() {
  try {
    const raw = localStorage.getItem(SELL_DB_KEY);
    if (!raw) {
      const seed = { 'clara@area.library': createSeedListingsForDemo() };
      localStorage.setItem(SELL_DB_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed['clara@area.library']) {
      parsed['clara@area.library'] = createSeedListingsForDemo();
    }
    return parsed;
  } catch {
    return { 'clara@area.library': createSeedListingsForDemo() };
  }
}

function saveListingsDb(db) {
  try {
    localStorage.setItem(SELL_DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

function getToneForCategory(category) {
  const map = {
    Academic: { tone: '#5A3E2B', accent: '#D9B99A' },
    Science: { tone: '#3B2418', accent: '#E9A14B' },
    'Art & Craft': { tone: '#526B40', accent: '#DCE7CE' },
    Magazines: { tone: '#9B5B12', accent: '#F6D1A2' },
    Fiction: { tone: '#795640', accent: '#E3F3FF' },
    Novels: { tone: '#4D91DB', accent: '#F2E8DA' },
  };
  return map[category] || { tone: '#6F8F56', accent: '#F7F1E8' };
}

export const sellService = {
  normalizeIsbn(raw) {
    return (raw || '').replace(/[^0-9Xx]/g, '').toUpperCase();
  },

  async lookupBookByIsbn(rawIsbn) {
    const isbn = this.normalizeIsbn(rawIsbn);
    if (isbn.length !== 10 && isbn.length !== 13) {
      throw new Error('Please enter a valid 10- or 13-digit ISBN.');
    }

    if (SAMPLE_ISBN_CATALOG[isbn]) {
      await delay(260);
      return {
        found: true,
        source: 'AREA Catalog',
        book: SAMPLE_ISBN_CATALOG[isbn],
      };
    }

    // Try Open Library Books API first
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(
        `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        const entry = json[`ISBN:${isbn}`];
        if (entry) {
          return {
            found: true,
            source: 'Open Library',
            book: {
              isbn,
              title: entry.title || '',
              author: (entry.authors || []).map((a) => a.name).join(', '),
              publisher: (entry.publishers || []).map((p) => p.name)[0] || '',
              publishYear: entry.publish_date || '',
              coverUrl: entry.cover?.medium || entry.cover?.small || '',
              category: 'Fiction',
            },
          };
        }
      }
    } catch {
      // Fall through to Google Books
    }

    // Fallback to Google Books API
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        const info = json.items?.[0]?.volumeInfo;
        if (info) {
          return {
            found: true,
            source: 'Google Books',
            book: {
              isbn,
              title: info.title || '',
              author: (info.authors || []).join(', '),
              publisher: info.publisher || '',
              publishYear: (info.publishedDate || '').slice(0, 4),
              coverUrl:
                info.imageLinks?.thumbnail?.replace('http://', 'https://') || '',
              category: SELL_CATEGORIES.includes(info.categories?.[0])
                ? info.categories[0]
                : 'Fiction',
            },
          };
        }
      }
    } catch {
      // Graceful offline/manual fallback
    }

    return {
      found: false,
      source: 'Manual',
      reason:
        'We could not reach a matching ISBN record automatically. You can enter the book details manually below.',
    };
  },

  loadDraft(email) {
    try {
      const key = `${SELL_DRAFT_KEY}_${(email || 'guest').toLowerCase()}`;
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  saveDraft(email, draft) {
    try {
      const key = `${SELL_DRAFT_KEY}_${(email || 'guest').toLowerCase()}`;
      localStorage.setItem(key, JSON.stringify(draft));
    } catch {
      // Ignore quota errors
    }
  },

  clearDraft(email) {
    try {
      const key = `${SELL_DRAFT_KEY}_${(email || 'guest').toLowerCase()}`;
      localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  },

  async getSellerListings(email, { simulateError = false } = {}) {
    await delay(240);
    if (simulateError) {
      throw new Error('Could not reach the seller ledger right now. Please retry.');
    }
    const key = (email || '').trim().toLowerCase();
    const db = loadListingsDb();
    return db[key] || [];
  },

  /**
   * @param {Listing[]} listings
   * @returns {SellerSummary}
   */
  computeSellerSummary(listings = []) {
    let totalBooksSold = 0;
    let totalEarned = 0;
    let storeCreditBalance = 0;
    let activeCount = 0;
    let offerReadyCount = 0;

    listings.forEach((item) => {
      if (item.status === 'Paid' || item.status === 'Accepted') {
        totalBooksSold += item.quantity || 1;
        const creditVal =
          item.offer?.creditAmount ||
          Number((item.askingPrice * (1 + CREDIT_BONUS_PERCENT / 100)).toFixed(2));
        const cashVal = item.offer?.cashAmount || item.askingPrice || 0;
        if (item.payoutType === 'credit') {
          storeCreditBalance += creditVal;
          totalEarned += creditVal;
        } else {
          totalEarned += cashVal;
        }
      }
      if (
        item.status === 'Submitted' ||
        item.status === 'Under Review' ||
        item.status === 'Offer Ready' ||
        item.status === 'Shipped/Received'
      ) {
        activeCount += 1;
      }
      if (item.status === 'Offer Ready') {
        offerReadyCount += 1;
      }
    });

    return {
      totalBooksSold,
      totalEarned: Number(totalEarned.toFixed(2)),
      storeCreditBalance: Number(storeCreditBalance.toFixed(2)),
      activeCount,
      offerReadyCount,
    };
  },

  async submitListing(email, payload) {
    await delay(300);
    const key = (email || '').trim().toLowerCase();
    const db = loadListingsDb();
    const existing = db[key] || [];
    const colors = getToneForCategory(payload.category);

    const record = {
      ...payload,
      id: `sl-${Date.now()}`,
      referenceCode: `SL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      sellerEmail: email,
      coverTone: colors.tone,
      coverAccent: colors.accent,
      creditBonusPercent: CREDIT_BONUS_PERCENT,
      status: 'Submitted',
      submittedAt: formatShortDate(0),
      updatedAt: formatShortDate(0),
    };

    db[key] = [record, ...existing];
    saveListingsDb(db);
    this.clearDraft(email);
    return record;
  },

  async updateListing(email, listingId, updates) {
    await delay(240);
    const key = (email || '').trim().toLowerCase();
    const db = loadListingsDb();
    const list = db[key] || [];
    const next = list.map((item) =>
      item.id === listingId
        ? {
            ...item,
            ...updates,
            updatedAt: formatShortDate(0),
          }
        : item
    );
    db[key] = next;
    saveListingsDb(db);
    return next;
  },

  async cancelListing(email, listingId) {
    await delay(200);
    const key = (email || '').trim().toLowerCase();
    const db = loadListingsDb();
    const list = db[key] || [];
    const next = list.map((item) =>
      item.id === listingId
        ? { ...item, status: 'Cancelled', updatedAt: formatShortDate(0) }
        : item
    );
    db[key] = next;
    saveListingsDb(db);
    return next;
  },

  async respondToOffer(email, listingId, decision) {
    await delay(240);
    const key = (email || '').trim().toLowerCase();
    const db = loadListingsDb();
    const list = db[key] || [];
    const next = list.map((item) => {
      if (item.id !== listingId) return item;
      const nextStatus = decision === 'accepted' ? 'Accepted' : 'Rejected';
      return {
        ...item,
        status: nextStatus,
        updatedAt: formatShortDate(0),
        offer: item.offer
          ? {
              ...item.offer,
              decision,
              respondedAt: formatShortDate(0),
            }
          : undefined,
      };
    });
    db[key] = next;
    saveListingsDb(db);
    return next;
  },
};
