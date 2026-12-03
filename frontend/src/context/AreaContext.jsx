import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getDefaultBookedHours } from '../data/catalog';

const STORAGE_KEY = 'area_bookhub_state_v1';
const THEME_KEY = 'area_theme_v1';

function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

const defaultState = {
  cart: [],
  bookings: [],
  orders: [],
  listings: [],
  savedBookIds: [],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return {
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      listings: Array.isArray(parsed.listings) ? parsed.listings : [],
      savedBookIds: Array.isArray(parsed.savedBookIds) ? parsed.savedBookIds : [],
    };
  } catch {
    return defaultState;
  }
}

const AreaContext = createContext(null);

export function AreaProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [theme, setTheme] = useState(loadTheme);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const notify = useCallback((message, tone = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToCart = useCallback(
    (item) => {
      setState((prev) => {
        if (item.kind === 'book-buy' || item.kind === 'hobby-supply') {
          const existing = prev.cart.find((c) => c.id === item.id);
          if (existing) {
            return {
              ...prev,
              cart: prev.cart.map((c) =>
                c.id === item.id ? { ...c, quantity: (c.quantity || 1) + 1 } : c
              ),
            };
          }
        }
        return { ...prev, cart: [...prev.cart, item] };
      });
    },
    []
  );

  const removeFromCart = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.id !== id),
    }));
  }, []);

  const confirmReadingBooking = useCallback((booking) => {
    const record = {
      ...booking,
      id: `bk-${Date.now()}`,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      bookings: [record, ...prev.bookings],
    }));
    return record;
  }, []);

  const checkoutCart = useCallback(() => {
    let ref = `AREA-${Math.floor(100000 + Math.random() * 900000)}`;
    setState((prev) => {
      if (prev.cart.length === 0) return prev;
      const newOrders = [];
      const newBookings = [];

      prev.cart.forEach((item) => {
        if (item.kind === 'reading-space') {
          newBookings.push({
            id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            locationId: item.locationId,
            locationName: item.locationName,
            spotName: item.spotName,
            dateStr: item.dateStr,
            dateLabel: item.dateLabel,
            startHour: item.startHour,
            duration: item.hours,
            timeRange: item.timeRange,
            seats: item.seats,
            total: item.hourlyPrice * item.hours * item.seats,
            notes: item.notes || '',
            status: 'Confirmed',
            createdAt: new Date().toISOString(),
          });
        } else if (item.kind === 'hobby-table') {
          newOrders.push({
            id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            orderRef: ref,
            kind: 'hobby-table',
            title: item.title,
            author: item.studioName,
            detail: `${item.dateLabel} · ${item.timeRange} · ${item.partySize} makers`,
            total: item.total,
            status: 'Confirmed',
            createdAt: new Date().toISOString(),
          });
        } else {
          const total =
            item.kind === 'book-buy' || item.kind === 'hobby-supply'
              ? item.unitPrice * (item.quantity || 1)
              : item.weeklyPrice * item.weeks;
          newOrders.push({
            id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            orderRef: ref,
            kind: item.kind,
            title: item.title,
            author: item.author,
            detail:
              item.kind === 'book-buy'
                ? `${item.condition} · Qty ${item.quantity || 1}`
                : item.kind === 'hobby-supply'
                  ? `Hobby Supply · Qty ${item.quantity || 1}`
                  : `${item.format} · ${item.startDate} – ${item.endDate}`,
            total,
            status: 'Confirmed',
            createdAt: new Date().toISOString(),
          });
        }
      });

      return {
        ...prev,
        cart: [],
        orders: [...newOrders, ...prev.orders],
        bookings: [...newBookings, ...prev.bookings],
      };
    });
    return ref;
  }, []);

  const getBookedHoursForDate = useCallback(
    (locationId, dateStr) => {
      const defaults = getDefaultBookedHours(locationId, dateStr);
      const userBooked = state.bookings
        .filter(
          (b) =>
            b.locationId === locationId &&
            b.dateStr === dateStr &&
            b.status !== 'Cancelled'
        )
        .flatMap((b) =>
          Array.from({ length: b.duration }, (_, idx) => b.startHour + idx)
        );
      return Array.from(new Set([...defaults, ...userBooked]));
    },
    [state.bookings]
  );

  const cancelBooking = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === id ? { ...b, status: 'Cancelled' } : b
      ),
    }));
  }, []);

  const addListing = useCallback((listing) => {
    const newListing = {
      ...listing,
      id: `lst-${Date.now()}`,
      status: 'Active',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      listings: [newListing, ...prev.listings],
    }));
    return newListing;
  }, []);

  const toggleSavedBook = useCallback((bookId) => {
    setState((prev) => {
      const exists = prev.savedBookIds.includes(bookId);
      return {
        ...prev,
        savedBookIds: exists
          ? prev.savedBookIds.filter((id) => id !== bookId)
          : [bookId, ...prev.savedBookIds],
      };
    });
  }, []);

  const cartCount = state.cart.reduce(
    (sum, item) =>
      sum +
      (item.kind === 'book-buy' || item.kind === 'hobby-supply'
        ? item.quantity || 1
        : 1),
    0
  );

  return (
    <AreaContext.Provider
      value={{
        cart: state.cart,
        bookings: state.bookings,
        orders: state.orders,
        listings: state.listings,
        savedBookIds: state.savedBookIds,
        cartCount,
        theme,
        toggleTheme,
        toasts,
        notify,
        dismissToast,
        addToCart,
        removeFromCart,
        confirmReadingBooking,
        checkoutCart,
        getBookedHoursForDate,
        cancelBooking,
        addListing,
        toggleSavedBook,
      }}
    >
      {children}
    </AreaContext.Provider>
  );
}

export function useArea() {
  const ctx = useContext(AreaContext);
  if (!ctx) {
    throw new Error('useArea must be used inside AreaProvider');
  }
  return ctx;
}
