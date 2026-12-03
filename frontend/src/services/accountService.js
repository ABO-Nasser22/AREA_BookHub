import { BOOKS } from '../data/catalog';
import {
  ADMIN_ENV_EMAILS,
  isAdminRole,
  normalizeRole,
  ROLES,
} from '../config/roles';
import { hashPassword, verifyPasswordHash } from '../utils/crypto';

const ACCOUNTS_KEY = 'area_accounts_db_v1';
const SESSION_KEY = 'area_auth_session_v1';
export const SYSTEM_ADMIN_EMAIL = ADMIN_ENV_EMAILS[ROLES.SYSTEM_ADMIN];
export const LIBRARY_ADMIN_EMAIL = ADMIN_ENV_EMAILS[ROLES.LIBRARY_ADMIN];
export const HUB_ADMIN_EMAIL = ADMIN_ENV_EMAILS[ROLES.HUB_ADMIN];
export const PUBLIC_SIGNUP_ROLES = [ROLES.CLIENT, ROLES.PROVIDER];

/**
 * @typedef {'Confirmed' | 'Pending' | 'Cancelled'} BookingStatus
 * @typedef {'orders' | 'borrowed' | 'reserved'} LendingTab
 * @typedef {'Delivered' | 'In Transit' | 'Processing' | 'Borrowed' | 'Overdue' | 'Returned' | 'Ready for Pickup' | 'Pending' | 'Cancelled'} OrderStatus
 */

/**
 * @typedef {Object} NotificationPreferences
 * @property {boolean} bookingReminders
 * @property {boolean} dueDateAlerts
 * @property {boolean} newArrivals
 * @property {boolean} hobbyEvents
 */

/**
 * @typedef {Object} ReaderCardInfo
 * @property {string} memberId
 * @property {string} joinDate
 * @property {'Active' | 'Pending' | 'Suspended'} status
 * @property {string} tier
 * @property {string} homeBranch
 * @property {number} borrowLimit
 */

/**
 * @typedef {Object} UserAccount
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} phone
 * @property {string} avatarColor
 * @property {string} avatarUrl
 * @property {string} userType
 * @property {ReaderCardInfo} readerCard
 * @property {NotificationPreferences} preferences
 */

/**
 * @typedef {Object} SpaceBookingItem
 * @property {string} id
 * @property {string} locationId
 * @property {string} locationName
 * @property {string} spotName
 * @property {string} dateStr
 * @property {string} dateLabel
 * @property {number} startHour
 * @property {number} duration
 * @property {string} timeRange
 * @property {number} seats
 * @property {number} total
 * @property {BookingStatus} status
 * @property {string} notes
 * @property {string} createdAt
 */

/**
 * @typedef {Object} BookOrderRecord
 * @property {string} id
 * @property {string} orderRef
 * @property {LendingTab} category
 * @property {string} title
 * @property {string} author
 * @property {string} coverTone
 * @property {string} coverAccent
 * @property {string} format
 * @property {string} orderedDate
 * @property {string} [dueDate]
 * @property {string} [returnedDate]
 * @property {string} [pickupUntil]
 * @property {number} total
 * @property {OrderStatus} status
 * @property {number} renewalsLeft
 * @property {string[]} trackingSteps
 */

/**
 * @typedef {Object} SavedBookItem
 * @property {string} id
 * @property {string} title
 * @property {string} author
 * @property {string} category
 * @property {string} coverTone
 * @property {string} coverAccent
 * @property {number} buyPrice
 */

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

function formatOffsetDate(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return {
    iso: date.toISOString().slice(0, 10),
    label: date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  };
}

function getBookMeta(bookId) {
  return BOOKS.find((b) => b.id === bookId) || BOOKS[0];
}

function createDemoAccountData() {
  const tomorrow = formatOffsetDate(2);
  const nextWeek = formatOffsetDate(6);
  const lastWeek = formatOffsetDate(-8);
  const orderedRecent = formatOffsetDate(-3);
  const orderedPast = formatOffsetDate(-16);
  const dueSoon = formatOffsetDate(5);
  const overdueDate = formatOffsetDate(-3);
  const returnedDate = formatOffsetDate(-11);
  const holdExpiry = formatOffsetDate(4);

  const b1 = getBookMeta('book-watercolor');
  const b2 = getBookMeta('book-craft-q14');
  const b3 = getBookMeta('book-cosmos');
  const b4 = getBookMeta('book-architecture');
  const b5 = getBookMeta('book-novelist');
  const b6 = getBookMeta('book-botanical');
  const b7 = getBookMeta('book-orchard');
  const b8 = getBookMeta('book-stitch');

  return {
    account: {
      id: 'usr-clara-01',
      name: 'Clara Vance',
      email: 'clara@area.library',
      phone: '(555) 284-1940',
      avatarColor: 'sage',
      avatarUrl: '',
      userType: 'client',
      readerCard: {
        memberId: 'AREA-2025-0842',
        joinDate: 'March 14, 2025',
        status: 'Active',
        tier: 'Neighborhood Reader',
        homeBranch: 'Central Oakwood Library',
        borrowLimit: 8,
      },
      preferences: {
        bookingReminders: true,
        dueDateAlerts: true,
        newArrivals: true,
        hobbyEvents: false,
      },
    },
    password: 'reader123',
    bookings: [
      {
        id: 'bk-demo-101',
        locationId: 'loc-oakwood',
        locationName: 'Central Oakwood Library',
        spotName: 'Window Nook',
        dateStr: tomorrow.iso,
        dateLabel: tomorrow.label,
        startHour: 10,
        duration: 2,
        timeRange: '10:00 AM – 12:00 PM',
        seats: 2,
        total: 16,
        status: 'Confirmed',
        notes: 'Near the south arched window if free.',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'bk-demo-102',
        locationId: 'loc-riverside',
        locationName: 'Riverside Mezzanine Reading Hub',
        spotName: 'Quiet Desk',
        dateStr: nextWeek.iso,
        dateLabel: nextWeek.label,
        startHour: 14,
        duration: 3,
        timeRange: '2:00 PM – 5:00 PM',
        seats: 1,
        total: 27,
        status: 'Pending',
        notes: 'Awaiting mezzanine desk confirmation.',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'bk-demo-103',
        locationId: 'loc-heritage',
        locationName: 'Old Town Heritage Archive',
        spotName: 'Group Table',
        dateStr: lastWeek.iso,
        dateLabel: lastWeek.label,
        startHour: 11,
        duration: 2,
        timeRange: '11:00 AM – 1:00 PM',
        seats: 3,
        total: 54,
        status: 'Cancelled',
        notes: '',
        createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
      },
    ],
    orders: [
      {
        id: 'ord-demo-201',
        orderRef: 'AREA-482190',
        category: 'orders',
        title: b2.title,
        author: b2.author,
        coverTone: b2.coverTone,
        coverAccent: b2.coverAccent,
        format: 'Print Issue · New',
        orderedDate: orderedRecent.label,
        total: 12,
        status: 'In Transit',
        renewalsLeft: 0,
        trackingSteps: [
          'Order placed at AREA Oakwood Desk',
          'Wrapped in kraft paper & ribbon',
          'Out for neighborhood courier delivery',
        ],
      },
      {
        id: 'ord-demo-202',
        orderRef: 'AREA-471044',
        category: 'orders',
        title: b1.title,
        author: b1.author,
        coverTone: b1.coverTone,
        coverAccent: b1.coverAccent,
        format: 'Hardcover · New',
        orderedDate: orderedPast.label,
        total: 24,
        status: 'Delivered',
        renewalsLeft: 0,
        trackingSteps: [
          'Order confirmed',
          'Dispatched from Oakwood Bindery',
          'Delivered to front porch',
        ],
      },
      {
        id: 'ord-demo-301',
        orderRef: 'LND-90312',
        category: 'borrowed',
        title: b4.title,
        author: b4.author,
        coverTone: b4.coverTone,
        coverAccent: b4.coverAccent,
        format: 'Physical Lending · 2 weeks',
        orderedDate: orderedPast.label,
        dueDate: overdueDate.label,
        total: 14,
        status: 'Overdue',
        renewalsLeft: 1,
        trackingSteps: [
          'Checked out at Central Oakwood Library',
          'Due date passed — please renew or return to desk',
        ],
      },
      {
        id: 'ord-demo-302',
        orderRef: 'LND-90488',
        category: 'borrowed',
        title: b3.title,
        author: b3.author,
        coverTone: b3.coverTone,
        coverAccent: b3.coverAccent,
        format: 'Physical Lending · 2 weeks',
        orderedDate: orderedRecent.label,
        dueDate: dueSoon.label,
        total: 10,
        status: 'Borrowed',
        renewalsLeft: 2,
        trackingSteps: [
          'Checked out at Riverside Mezzanine',
          `Due back by ${dueSoon.label}`,
        ],
      },
      {
        id: 'ord-demo-303',
        orderRef: 'LND-89201',
        category: 'borrowed',
        title: b5.title,
        author: b5.author,
        coverTone: b5.coverTone,
        coverAccent: b5.coverAccent,
        format: 'Physical Lending · 1 week',
        orderedDate: formatOffsetDate(-22).label,
        dueDate: formatOffsetDate(-15).label,
        returnedDate: returnedDate.label,
        total: 3,
        status: 'Returned',
        renewalsLeft: 0,
        trackingSteps: [
          'Checked out at Cedar Lane Study',
          `Returned cleanly on ${returnedDate.label}`,
        ],
      },
      {
        id: 'ord-demo-401',
        orderRef: 'RSV-11820',
        category: 'reserved',
        title: b6.title,
        author: b6.author,
        coverTone: b6.coverTone,
        coverAccent: b6.coverAccent,
        format: 'Physical Hold · Oakwood Desk',
        orderedDate: orderedRecent.label,
        pickupUntil: holdExpiry.label,
        total: 6,
        status: 'Ready for Pickup',
        renewalsLeft: 0,
        trackingSteps: [
          'Hold placed in neighborhood catalog',
          `Ready at Central Oakwood pickup shelf until ${holdExpiry.label}`,
        ],
      },
      {
        id: 'ord-demo-402',
        orderRef: 'RSV-11904',
        category: 'reserved',
        title: b7.title,
        author: b7.author,
        coverTone: b7.coverTone,
        coverAccent: b7.coverAccent,
        format: 'Physical Hold · Queue #2',
        orderedDate: formatOffsetDate(-1).label,
        total: 3,
        status: 'Pending',
        renewalsLeft: 0,
        trackingSteps: [
          'Hold request confirmed',
          'Waiting for current reader return (position #2)',
        ],
      },
    ],
    wishlist: [
      {
        id: b1.id,
        title: b1.title,
        author: b1.author,
        category: b1.category,
        coverTone: b1.coverTone,
        coverAccent: b1.coverAccent,
        buyPrice: b1.buyPrice,
      },
      {
        id: b6.id,
        title: b6.title,
        author: b6.author,
        category: b6.category,
        coverTone: b6.coverTone,
        coverAccent: b6.coverAccent,
        buyPrice: b6.buyPrice,
      },
      {
        id: b8.id,
        title: b8.title,
        author: b8.author,
        category: b8.category,
        coverTone: b8.coverTone,
        coverAccent: b8.coverAccent,
        buyPrice: b8.buyPrice,
      },
    ],
  };
}

const SYSTEM_ADMIN_SEED = {
  email: SYSTEM_ADMIN_EMAIL,
  name: 'Clara Bennett',
  role: 'system_admin',
  salt: 'afe8805bba460b22aaabd8f0c6396058',
  hash: '1762bf07e19270973555259d70cc328503391e7c60e413a9380aedb5224ecdf8',
};

export function seedSystemAdmin(db) {
  let mutated = false;
  // Remove any legacy/duplicate system_administrator or other system_admin accounts
  for (const [k, rec] of Object.entries(db)) {
    const r = rec?.account?.role || rec?.account?.userType;
    if (
      k === 'systemadmin@aiche.org' ||
      r === 'system_administrator' ||
      (r === 'system_admin' && k !== SYSTEM_ADMIN_EMAIL)
    ) {
      delete db[k];
      mutated = true;
    }
  }

  // Idempotent seed: only create if missing; never duplicate on repeated runs
  if (!db[SYSTEM_ADMIN_EMAIL]) {
    db[SYSTEM_ADMIN_EMAIL] = {
      account: {
        id: 'usr-sysadmin-01',
        name: SYSTEM_ADMIN_SEED.name,
        email: SYSTEM_ADMIN_SEED.email,
        phone: '(555) 201-4400',
        avatarColor: 'brown',
        avatarUrl: '',
        role: SYSTEM_ADMIN_SEED.role,
        userType: SYSTEM_ADMIN_SEED.role,
        emailVerified: true,
        readerCard: {
          memberId: 'AREA-ADMIN-0001',
          joinDate: 'January 1, 2025',
          status: 'Active',
          tier: 'System Administrator',
          homeBranch: 'Central Oakwood Library',
          borrowLimit: 20,
        },
        preferences: {
          bookingReminders: false,
          dueDateAlerts: false,
          newArrivals: false,
          hobbyEvents: false,
        },
      },
      passwordSalt: SYSTEM_ADMIN_SEED.salt,
      passwordHash: SYSTEM_ADMIN_SEED.hash,
      bookings: [],
      orders: [],
      wishlist: [],
    };
    mutated = true;
  }
  // Idempotent seed for env-configured Library Admin and Hub Admin accounts
  if (!db[LIBRARY_ADMIN_EMAIL]) {
    const { salt, hash } = hashPassword('library123');
    db[LIBRARY_ADMIN_EMAIL] = {
      account: {
        id: 'usr-libadmin-01',
        name: 'Hannah Okafor',
        email: LIBRARY_ADMIN_EMAIL,
        phone: '(555) 284-2210',
        avatarColor: 'sage',
        avatarUrl: '',
        role: ROLES.LIBRARY_ADMIN,
        userType: ROLES.LIBRARY_ADMIN,
        assignedLibraryId: 'lib-oakwood',
        emailVerified: true,
        readerCard: {
          memberId: 'AREA-LIB-0001',
          joinDate: 'January 15, 2025',
          status: 'Active',
          tier: 'Library Administrator',
          homeBranch: 'Central Oakwood Library',
          borrowLimit: 12,
        },
        preferences: {
          bookingReminders: true,
          dueDateAlerts: true,
          newArrivals: true,
          hobbyEvents: false,
        },
      },
      passwordSalt: salt,
      passwordHash: hash,
      bookings: [],
      orders: [],
      wishlist: [],
    };
    mutated = true;
  }

  if (!db[HUB_ADMIN_EMAIL]) {
    const { salt, hash } = hashPassword('hub123');
    db[HUB_ADMIN_EMAIL] = {
      account: {
        id: 'usr-hubadmin-01',
        name: 'Leila Mansour',
        email: HUB_ADMIN_EMAIL,
        phone: '(555) 284-3390',
        avatarColor: 'amber',
        avatarUrl: '',
        role: ROLES.HUB_ADMIN,
        userType: ROLES.HUB_ADMIN,
        assignedHubIds: ['hub-willow', 'hub-riverside'],
        emailVerified: true,
        readerCard: {
          memberId: 'AREA-HUB-0001',
          joinDate: 'February 1, 2025',
          status: 'Active',
          tier: 'Hub Administrator',
          homeBranch: 'Willow Stitch & Watercolor Atelier',
          borrowLimit: 10,
        },
        preferences: {
          bookingReminders: true,
          dueDateAlerts: false,
          newArrivals: false,
          hobbyEvents: true,
        },
      },
      passwordSalt: salt,
      passwordHash: hash,
      bookings: [],
      orders: [],
      wishlist: [],
    };
    mutated = true;
  }

  return mutated;
}

function loadDatabase() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const db = raw ? JSON.parse(raw) : {};
    let mutated = !raw;
    if (!db['clara@area.library']) {
      db['clara@area.library'] = createDemoAccountData();
      mutated = true;
    }
    if (seedSystemAdmin(db)) {
      mutated = true;
    }
    if (mutated) {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(db));
    }
    return db;
  } catch {
    const demo = createDemoAccountData();
    const seed = { [demo.account.email.toLowerCase()]: demo };
    seedSystemAdmin(seed);
    return seed;
  }
}

function saveDatabase(db) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function loadSessionEmail() {
  try {
    return localStorage.getItem(SESSION_KEY) || '';
  } catch {
    return '';
  }
}

function saveSessionEmail(email) {
  try {
    if (email) {
      localStorage.setItem(SESSION_KEY, email);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function buildFreshAccountRecord({ name, email, password, userType = 'client' }) {
  const num = Math.floor(1000 + Math.random() * 9000);
  const year = new Date().getFullYear();
  const joinDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return {
    account: {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: '',
      avatarColor: 'amber',
      avatarUrl: '',
      userType,
      readerCard: {
        memberId: `AREA-${year}-${num}`,
        joinDate,
        status: 'Active',
        tier: 'Neighborhood Reader',
        homeBranch: 'Central Oakwood Library',
        borrowLimit: 6,
      },
      preferences: {
        bookingReminders: true,
        dueDateAlerts: true,
        newArrivals: false,
        hobbyEvents: true,
      },
    },
    password,
    bookings: [],
    orders: [],
    wishlist: [],
  };
}

function formatReadableNameFromEmail(email) {
  const localPart = email.split('@')[0] || 'Reader';
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export const DEMO_CREDENTIALS = {
  email: 'clara@area.library',
  password: 'reader123',
};

export const accountService = {
  getCurrentSessionEmail() {
    return loadSessionEmail();
  },

  async getSessionAccount() {
    await delay(140);
    const email = loadSessionEmail().toLowerCase();
    if (!email) return null;
    const db = loadDatabase();
    const record = db[email];
    return record ? record.account : null;
  },

  async signIn({ email, password }) {
    await delay(260);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    let record = db[key];

    if (record) {
      if (record.account?.readerCard?.status === 'Suspended') {
        throw new Error('This account has been suspended. Contact a System Administrator.');
      }
      if (record.passwordHash) {
        if (!verifyPasswordHash(password, record.passwordSalt, record.passwordHash)) {
          throw new Error('Incorrect password. Please check your credentials and try again.');
        }
      } else if (record.password && record.password !== password && password !== 'demo') {
        throw new Error('Incorrect password. For the demo account, use "reader123".');
      }
    } else {
      if (
        key === SYSTEM_ADMIN_EMAIL ||
        key === LIBRARY_ADMIN_EMAIL ||
        key === HUB_ADMIN_EMAIL
      ) {
        throw new Error('Administrator account credentials could not be verified.');
      }
      // Create a welcoming seeded profile for any new reader email signing in directly
      const seed = createDemoAccountData();
      const friendlyName = formatReadableNameFromEmail(email.trim());
      const { salt, hash } = hashPassword(password);
      record = {
        ...seed,
        account: {
          ...seed.account,
          id: `usr-${Date.now()}`,
          name: friendlyName,
          email: email.trim(),
          readerCard: {
            ...seed.account.readerCard,
            memberId: `AREA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
          },
        },
        passwordSalt: salt,
        passwordHash: hash,
      };
      delete record.password;
      db[key] = record;
      saveDatabase(db);
    }

    saveSessionEmail(key);
    return record.account;
  },

  async signUp({ name, email, password, userType = ROLES.CLIENT }) {
    await delay(280);
    const key = email.trim().toLowerCase();
    if (
      key === SYSTEM_ADMIN_EMAIL ||
      key === LIBRARY_ADMIN_EMAIL ||
      key === HUB_ADMIN_EMAIL ||
      isAdminRole(userType)
    ) {
      throw new Error(
        'Administrator accounts can only be provisioned by a System Administrator.'
      );
    }
    const safeRole = PUBLIC_SIGNUP_ROLES.includes(userType) ? userType : ROLES.CLIENT;
    const db = loadDatabase();

    if (db[key]) {
      throw new Error('An account with this email already exists. Please sign in instead.');
    }

    const { salt, hash } = hashPassword(password);
    const record = buildFreshAccountRecord({
      name,
      email,
      password: '',
      userType: safeRole,
    });
    delete record.password;
    record.passwordSalt = salt;
    record.passwordHash = hash;

    db[key] = record;
    saveDatabase(db);
    saveSessionEmail(key);
    return record.account;
  },

  async signOut() {
    await delay(100);
    saveSessionEmail('');
  },

  async getAccountDashboard(email, { simulateError = false } = {}) {
    await delay(240);
    if (simulateError) {
      throw new Error('Unable to reach the AREA library desk right now. Please try again.');
    }
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) {
      throw new Error('Account record could not be found.');
    }
    return {
      account: record.account,
      bookings: record.bookings || [],
      orders: record.orders || [],
      wishlist: record.wishlist || [],
    };
  },

  async updateProfile(email, updates) {
    await delay(220);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Session expired. Please sign in again.');

    const nextEmail = (updates.email || record.account.email).trim();
    const nextKey = nextEmail.toLowerCase();

    if (nextKey !== key && db[nextKey]) {
      throw new Error('Another account is already using that email address.');
    }

    const updatedAccount = {
      ...record.account,
      name: updates.name?.trim() || record.account.name,
      email: nextEmail,
      phone: updates.phone?.trim() ?? record.account.phone,
      avatarColor: updates.avatarColor || record.account.avatarColor,
      avatarUrl: updates.avatarUrl ?? record.account.avatarUrl,
    };

    const nextRecord = { ...record, account: updatedAccount };
    if (nextKey !== key) {
      delete db[key];
      saveSessionEmail(nextKey);
    }
    db[nextKey] = nextRecord;
    saveDatabase(db);
    return updatedAccount;
  },

  async changePassword(email, { currentPassword, newPassword }) {
    await delay(240);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Session expired.');

    if (record.passwordHash) {
      if (!verifyPasswordHash(currentPassword, record.passwordSalt, record.passwordHash)) {
        throw new Error('Current password does not match our records.');
      }
    } else if (record.password && record.password !== currentPassword) {
      throw new Error('Current password does not match our records.');
    }

    if (!newPassword || newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters long.');
    }

    const { salt, hash } = hashPassword(newPassword);
    const nextRecord = {
      ...record,
      passwordSalt: salt,
      passwordHash: hash,
      account: {
        ...record.account,
        mustChangePassword: false,
      },
    };
    delete nextRecord.password;
    db[key] = nextRecord;
    saveDatabase(db);
    return nextRecord.account;
  },

  async updatePreferences(email, preferences) {
    await delay(180);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Session expired.');

    const updatedAccount = {
      ...record.account,
      preferences: { ...record.account.preferences, ...preferences },
    };
    db[key] = { ...record, account: updatedAccount };
    saveDatabase(db);
    return updatedAccount;
  },

  async deleteAccount(email) {
    await delay(260);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    delete db[key];
    saveDatabase(db);
    saveSessionEmail('');
    return true;
  },

  async cancelBooking(email, bookingId) {
    await delay(180);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Session expired.');

    const nextBookings = (record.bookings || []).map((b) =>
      b.id === bookingId ? { ...b, status: 'Cancelled' } : b
    );
    db[key] = { ...record, bookings: nextBookings };
    saveDatabase(db);
    return nextBookings;
  },

  async rescheduleBooking(email, bookingId, updates) {
    await delay(220);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Session expired.');

    const nextBookings = (record.bookings || []).map((b) =>
      b.id === bookingId
        ? {
            ...b,
            dateStr: updates.dateStr,
            dateLabel: updates.dateLabel,
            startHour: updates.startHour,
            timeRange: updates.timeRange,
            status: 'Confirmed',
          }
        : b
    );
    db[key] = { ...record, bookings: nextBookings };
    saveDatabase(db);
    return nextBookings;
  },

  async renewOrder(email, orderId) {
    await delay(200);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Session expired.');

    const extendedDue = formatOffsetDate(14).label;
    const nextOrders = (record.orders || []).map((o) => {
      if (o.id !== orderId) return o;
      return {
        ...o,
        status: 'Borrowed',
        dueDate: extendedDue,
        renewalsLeft: Math.max(0, (o.renewalsLeft ?? 1) - 1),
        trackingSteps: [
          ...(o.trackingSteps || []),
          `Renewed for 14 days — new due date ${extendedDue}`,
        ],
      };
    });
    db[key] = { ...record, orders: nextOrders };
    saveDatabase(db);
    return nextOrders;
  },

  async returnOrder(email, orderId) {
    await delay(200);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Session expired.');

    const todayLabel = formatOffsetDate(0).label;
    const nextOrders = (record.orders || []).map((o) => {
      if (o.id !== orderId) return o;
      return {
        ...o,
        status: 'Returned',
        returnedDate: todayLabel,
        trackingSteps: [
          ...(o.trackingSteps || []),
          `Return scheduled & logged on ${todayLabel}`,
        ],
      };
    });
    db[key] = { ...record, orders: nextOrders };
    saveDatabase(db);
    return nextOrders;
  },

  async addToWishlist(email, book) {
    await delay(140);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Session expired.');

    const existing = record.wishlist || [];
    if (existing.some((item) => item.id === book.id)) {
      return existing;
    }
    const nextItem = {
      id: book.id,
      title: book.title,
      author: book.author,
      category: book.category,
      coverTone: book.coverTone,
      coverAccent: book.coverAccent,
      buyPrice: book.buyPrice ?? 0,
    };
    const nextWishlist = [nextItem, ...existing];
    db[key] = { ...record, wishlist: nextWishlist };
    saveDatabase(db);
    return nextWishlist;
  },

  async removeFromWishlist(email, bookId) {
    await delay(140);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Session expired.');

    const nextWishlist = (record.wishlist || []).filter((item) => item.id !== bookId);
    db[key] = { ...record, wishlist: nextWishlist };
    saveDatabase(db);
    return nextWishlist;
  },

  async loadSampleDataForUser(email) {
    await delay(220);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Session expired.');
    const demo = createDemoAccountData();
    db[key] = {
      ...record,
      bookings: demo.bookings,
      orders: demo.orders,
      wishlist: demo.wishlist,
    };
    saveDatabase(db);
    return {
      bookings: demo.bookings,
      orders: demo.orders,
      wishlist: demo.wishlist,
    };
  },

  requireSystemAdmin(actorEmail) {
    const key = (actorEmail || loadSessionEmail()).trim().toLowerCase();
    const db = loadDatabase();
    const actor = db[key];
    const role = actor?.account?.role || actor?.account?.userType;
    if (
      !actor ||
      role !== 'system_admin' ||
      actor.account?.readerCard?.status === 'Suspended'
    ) {
      throw new Error('Unauthorized: System Administrator privileges required.');
    }
    return actor.account;
  },

  async adminListUsers(actorEmail) {
    await delay(140);
    this.requireSystemAdmin(actorEmail);
    const db = loadDatabase();
    return Object.values(db).map((record) => ({
      ...record.account,
      bookingsCount: (record.bookings || []).length,
      ordersCount: (record.orders || []).length,
      wishlistCount: (record.wishlist || []).length,
    }));
  },

  async adminUpdateUser(actorEmail, targetEmail, updates) {
    await delay(160);
    this.requireSystemAdmin(actorEmail);
    const key = targetEmail.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Target user account not found.');

    const currentRole = record.account.role || record.account.userType;
    if (
      currentRole === 'system_admin' &&
      ((updates.userType && updates.userType !== 'system_admin') ||
        updates.status === 'Suspended')
    ) {
      const activeAdmins = Object.values(db).filter(
        (r) =>
          (r.account?.role || r.account?.userType) === 'system_admin' &&
          r.account?.readerCard?.status !== 'Suspended'
      );
      if (activeAdmins.length <= 1) {
        throw new Error('Cannot demote or suspend the only active System Administrator.');
      }
    }

    const updatedAccount = {
      ...record.account,
      name: updates.name?.trim() || record.account.name,
      phone: updates.phone !== undefined ? updates.phone.trim() : record.account.phone,
      role: updates.role || updates.userType || record.account.role || record.account.userType,
      userType: updates.userType || updates.role || record.account.userType,
      ...(updates.assignedLibraryId !== undefined
        ? { assignedLibraryId: updates.assignedLibraryId }
        : {}),
      ...(updates.assignedHubIds !== undefined
        ? { assignedHubIds: updates.assignedHubIds }
        : {}),
      readerCard: {
        ...record.account.readerCard,
        status: updates.status || record.account.readerCard.status,
        tier: updates.tier || record.account.readerCard.tier,
        homeBranch: updates.homeBranch || record.account.readerCard.homeBranch,
        borrowLimit:
          updates.borrowLimit !== undefined
            ? Number(updates.borrowLimit)
            : record.account.readerCard.borrowLimit,
      },
    };

    db[key] = { ...record, account: updatedAccount };
    saveDatabase(db);
    return updatedAccount;
  },

  async adminProvisionAccount(
    actorEmail,
    {
      name,
      email,
      phone = '',
      password = 'AreaUser!2026',
      userType = ROLES.CLIENT,
      assignedLibraryId = '',
      assignedHubIds = [],
    }
  ) {
    await delay(180);
    this.requireSystemAdmin(actorEmail);
    const key = email.trim().toLowerCase();
    const db = loadDatabase();
    if (db[key]) {
      throw new Error('An account with this email already exists.');
    }
    const canonicalRole = normalizeRole(userType);
    const { salt, hash } = hashPassword(password);
    const record = buildFreshAccountRecord({
      name,
      email,
      password: '',
      userType: canonicalRole,
    });
    delete record.password;
    record.passwordSalt = salt;
    record.passwordHash = hash;
    record.account.role = canonicalRole;
    record.account.userType = canonicalRole;
    record.account.phone = phone.trim();
    if (canonicalRole === ROLES.LIBRARY_ADMIN) {
      record.account.assignedLibraryId = assignedLibraryId || 'lib-oakwood';
      record.account.readerCard.tier = 'Library Administrator';
    } else if (canonicalRole === ROLES.HUB_ADMIN) {
      record.account.assignedHubIds =
        assignedHubIds.length > 0 ? assignedHubIds : ['hub-willow'];
      record.account.readerCard.tier = 'Hub Administrator';
    } else if (canonicalRole === ROLES.PROVIDER) {
      record.account.readerCard.tier = 'Book Provider';
    }
    db[key] = record;
    saveDatabase(db);
    return record.account;
  },

  async adminDeleteUser(actorEmail, targetEmail) {
    await delay(160);
    const actor = this.requireSystemAdmin(actorEmail);
    const key = targetEmail.trim().toLowerCase();
    if (key === actor.email.toLowerCase()) {
      throw new Error('You cannot delete your own active administrator account.');
    }
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('User account not found.');
    if ((record.account?.role || record.account?.userType) === 'system_admin') {
      throw new Error('System Administrator accounts cannot be deleted here.');
    }
    delete db[key];
    saveDatabase(db);
    return true;
  },

  async adminGetAllBookingsAndOrders(actorEmail) {
    await delay(140);
    this.requireSystemAdmin(actorEmail);
    const db = loadDatabase();
    const bookings = [];
    const orders = [];
    Object.values(db).forEach((record) => {
      const ownerName = record.account.name;
      const ownerEmail = record.account.email;
      (record.bookings || []).forEach((bk) => {
        bookings.push({ ...bk, ownerName, ownerEmail });
      });
      (record.orders || []).forEach((ord) => {
        orders.push({ ...ord, ownerName, ownerEmail });
      });
    });
    return { bookings, orders };
  },

  async adminUpdateBookingStatus(actorEmail, ownerEmail, bookingId, status) {
    await delay(140);
    this.requireSystemAdmin(actorEmail);
    const key = ownerEmail.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Booking owner account not found.');
    const nextBookings = (record.bookings || []).map((bk) =>
      bk.id === bookingId ? { ...bk, status } : bk
    );
    db[key] = { ...record, bookings: nextBookings };
    saveDatabase(db);
    return nextBookings.find((bk) => bk.id === bookingId);
  },

  async adminUpdateOrderStatus(actorEmail, ownerEmail, orderId, status) {
    await delay(140);
    this.requireSystemAdmin(actorEmail);
    const key = ownerEmail.trim().toLowerCase();
    const db = loadDatabase();
    const record = db[key];
    if (!record) throw new Error('Order owner account not found.');
    const nextOrders = (record.orders || []).map((ord) =>
      ord.id === orderId ? { ...ord, status } : ord
    );
    db[key] = { ...record, orders: nextOrders };
    saveDatabase(db);
    return nextOrders.find((ord) => ord.id === orderId);
  },
};
