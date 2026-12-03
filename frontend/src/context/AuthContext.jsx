import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { BOOKS } from '../data/catalog';
import { accountService } from '../services/accountService';
import { sellService } from '../services/sellService';
import { useArea } from './AreaContext';

const AuthContext = createContext(null);

function normalizeCartOrder(order) {
  const matchedBook = BOOKS.find(
    (b) => b.title.toLowerCase() === (order.title || '').toLowerCase()
  );
  const isBorrow = order.kind === 'book-borrow';
  return {
    id: order.id,
    orderRef: order.orderRef || 'AREA-NEW',
    category: isBorrow ? 'borrowed' : 'orders',
    title: order.title,
    author: order.author || matchedBook?.author || 'AREA Catalog',
    coverTone: matchedBook?.coverTone || '#526B40',
    coverAccent: matchedBook?.coverAccent || '#DCE7CE',
    format: order.detail || (isBorrow ? 'Lending' : 'Purchase'),
    orderedDate: new Date(order.createdAt || Date.now()).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    dueDate: isBorrow
      ? new Date(Date.now() + 14 * 86400000).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : undefined,
    total: order.total ?? 0,
    status: isBorrow ? 'Borrowed' : 'Processing',
    renewalsLeft: isBorrow ? 2 : 0,
    trackingSteps: [
      'Placed via AREA BookHub Cart',
      isBorrow ? 'Ready for pickup / active lending' : 'Preparing at Oakwood Desk',
    ],
    fromAreaCart: true,
  };
}

export function AuthProvider({ children }) {
  const area = useArea();
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState('');
  const [accountBookings, setAccountBookings] = useState([]);
  const [accountOrders, setAccountOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [sellerListings, setSellerListings] = useState([]);
  const [salesLoading, setSalesLoading] = useState(false);
  const [salesError, setSalesError] = useState('');

  const loadSales = useCallback(async (email, options = {}) => {
    if (!email) return;
    setSalesLoading(true);
    setSalesError('');
    try {
      const data = await sellService.getSellerListings(email, options);
      setSellerListings(data);
    } catch (err) {
      setSalesError(err.message || 'Could not load your listings.');
    } finally {
      setSalesLoading(false);
    }
  }, []);

  const loadDashboard = useCallback(
    async (email, options = {}) => {
      if (!email) return;
      setDashboardLoading(true);
      setDashboardError('');
      try {
        const [data] = await Promise.all([
          accountService.getAccountDashboard(email, options),
          loadSales(email, options),
        ]);
        setUser(data.account);
        setAccountBookings(data.bookings);
        setAccountOrders(data.orders);
        setWishlist(data.wishlist);
      } catch (err) {
        setDashboardError(err.message || 'Could not load your account details.');
      } finally {
        setDashboardLoading(false);
      }
    },
    [loadSales]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const existing = await accountService.getSessionAccount();
        if (!active) return;
        if (existing) {
          setUser(existing);
          await loadDashboard(existing.email);
        }
      } finally {
        if (active) setAuthReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadDashboard]);

  const signIn = useCallback(
    async ({ email, password }) => {
      const signedInUser = await accountService.signIn({ email, password });
      setUser(signedInUser);
      await loadDashboard(signedInUser.email);
      return signedInUser;
    },
    [loadDashboard]
  );

  const signUp = useCallback(
    async ({ name, email, password, userType }) => {
      const createdUser = await accountService.signUp({
        name,
        email,
        password,
        userType,
      });
      setUser(createdUser);
      await loadDashboard(createdUser.email);
      return createdUser;
    },
    [loadDashboard]
  );

  const signOut = useCallback(async () => {
    await accountService.signOut();
    setUser(null);
    setAccountBookings([]);
    setAccountOrders([]);
    setWishlist([]);
    setSellerListings([]);
    setDashboardError('');
    setSalesError('');
  }, []);

  const refreshDashboard = useCallback(
    (options) => {
      if (user?.email) {
        return loadDashboard(user.email, options);
      }
      return Promise.resolve();
    },
    [user?.email, loadDashboard]
  );

  const refreshSales = useCallback(
    (options) => {
      if (user?.email) {
        return loadSales(user.email, options);
      }
      return Promise.resolve();
    },
    [user?.email, loadSales]
  );

  const submitSellListing = useCallback(
    async (payload) => {
      if (!user?.email) throw new Error('Please sign in first.');
      const created = await sellService.submitListing(user.email, payload);
      setSellerListings((prev) => [created, ...prev]);
      return created;
    },
    [user?.email]
  );

  const updateSellListing = useCallback(
    async (listingId, updates) => {
      if (!user?.email) throw new Error('Please sign in first.');
      const next = await sellService.updateListing(user.email, listingId, updates);
      setSellerListings(next);
      return next;
    },
    [user?.email]
  );

  const cancelSellListing = useCallback(
    async (listingId) => {
      if (!user?.email) return;
      const next = await sellService.cancelListing(user.email, listingId);
      setSellerListings(next);
    },
    [user?.email]
  );

  const respondToSellOffer = useCallback(
    async (listingId, decision) => {
      if (!user?.email) return;
      const next = await sellService.respondToOffer(user.email, listingId, decision);
      setSellerListings(next);
    },
    [user?.email]
  );

  const updateProfile = useCallback(
    async (updates) => {
      if (!user?.email) throw new Error('Not signed in');
      const updated = await accountService.updateProfile(user.email, updates);
      setUser(updated);
      return updated;
    },
    [user?.email]
  );

  const changePassword = useCallback(
    async (payload) => {
      if (!user?.email) throw new Error('Not signed in');
      const updated = await accountService.changePassword(user.email, payload);
      setUser(updated);
      return updated;
    },
    [user?.email]
  );

  const updatePreferences = useCallback(
    async (prefs) => {
      if (!user?.email) throw new Error('Not signed in');
      const updated = await accountService.updatePreferences(user.email, prefs);
      setUser(updated);
      return updated;
    },
    [user?.email]
  );

  const deleteAccount = useCallback(async () => {
    if (!user?.email) return;
    await accountService.deleteAccount(user.email);
    setUser(null);
    setAccountBookings([]);
    setAccountOrders([]);
    setWishlist([]);
  }, [user?.email]);

  const cancelBooking = useCallback(
    async (bookingId) => {
      if (area.bookings.some((b) => b.id === bookingId)) {
        area.cancelBooking(bookingId);
        return;
      }
      if (!user?.email) return;
      const next = await accountService.cancelBooking(user.email, bookingId);
      setAccountBookings(next);
    },
    [area, user?.email]
  );

  const rescheduleBooking = useCallback(
    async (bookingId, updates) => {
      if (!user?.email) return;
      const next = await accountService.rescheduleBooking(
        user.email,
        bookingId,
        updates
      );
      setAccountBookings(next);
    },
    [user?.email]
  );

  const renewOrder = useCallback(
    async (orderId) => {
      if (!user?.email) return;
      const next = await accountService.renewOrder(user.email, orderId);
      setAccountOrders(next);
    },
    [user?.email]
  );

  const returnOrder = useCallback(
    async (orderId) => {
      if (!user?.email) return;
      const next = await accountService.returnOrder(user.email, orderId);
      setAccountOrders(next);
    },
    [user?.email]
  );

  const addToWishlist = useCallback(
    async (book) => {
      if (!user?.email) return;
      const next = await accountService.addToWishlist(user.email, book);
      setWishlist(next);
    },
    [user?.email]
  );

  const removeFromWishlist = useCallback(
    async (bookId) => {
      if (!user?.email) return;
      const next = await accountService.removeFromWishlist(user.email, bookId);
      setWishlist(next);
    },
    [user?.email]
  );

  const loadSampleActivity = useCallback(async () => {
    if (!user?.email) return;
    const data = await accountService.loadSampleDataForUser(user.email);
    setAccountBookings(data.bookings);
    setAccountOrders(data.orders);
    setWishlist(data.wishlist);
  }, [user?.email]);

  // Merge newly booked spaces or cart orders from AreaContext so actions across the site reflect immediately
  const bookings = useMemo(() => {
    const knownIds = new Set(accountBookings.map((b) => b.id));
    const cartBookings = area.bookings.filter((b) => !knownIds.has(b.id));
    return [...cartBookings, ...accountBookings];
  }, [area.bookings, accountBookings]);

  const orders = useMemo(() => {
    const knownIds = new Set(accountOrders.map((o) => o.id));
    const cartOrders = area.orders
      .filter((o) => !knownIds.has(o.id))
      .map(normalizeCartOrder);
    return [...cartOrders, ...accountOrders];
  }, [area.orders, accountOrders]);

  const sellerSummary = useMemo(
    () => sellService.computeSellerSummary(sellerListings),
    [sellerListings]
  );

  const initials = useMemo(() => {
    if (!user?.name) return 'AR';
    const parts = user.name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [user?.name]);

  return (
    <AuthContext.Provider
      value={{
        user,
        initials,
        isAuthenticated: Boolean(user),
        authReady,
        dashboardLoading,
        dashboardError,
        bookings,
        orders,
        wishlist,
        sellerListings,
        sellerSummary,
        salesLoading,
        salesError,
        signIn,
        signUp,
        signOut,
        refreshDashboard,
        refreshSales,
        submitSellListing,
        updateSellListing,
        cancelSellListing,
        respondToSellOffer,
        updateProfile,
        changePassword,
        updatePreferences,
        deleteAccount,
        cancelBooking,
        rescheduleBooking,
        renewOrder,
        returnOrder,
        addToWishlist,
        removeFromWishlist,
        loadSampleActivity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
