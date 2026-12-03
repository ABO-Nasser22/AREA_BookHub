/**
 * Centralized Date and Time utility so all expiry notices, reader checks,
 * rental durations, and due-date banners derive from a single clock that
 * can be mocked during testing.
 */

const MOCK_CLOCK_KEY = 'area_mock_clock_v1';

function readStoredMockIso() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.__AREA_MOCK_CLOCK__) {
      return String(globalThis.__AREA_MOCK_CLOCK__);
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(MOCK_CLOCK_KEY);
    }
  } catch {
    // Ignore storage access failures
  }
  return null;
}

/**
 * Returns the current Date, honoring any active mocked ISO timestamp.
 */
export function getNowDate() {
  const mocked = readStoredMockIso();
  if (mocked) {
    const parsed = new Date(mocked);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

/**
 * Returns current local/ISO calendar date YYYY-MM-DD using the central clock.
 */
export function getTodayIso() {
  const d = getNowDate();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Returns ISO date YYYY-MM-DD offset by `days` from `baseIso` (or today).
 */
export function offsetIso(days = 0, baseIso = null) {
  const base = baseIso ? new Date(`${baseIso}T12:00:00`) : getNowDate();
  const copy = new Date(base);
  copy.setDate(copy.getDate() + days);
  const y = copy.getFullYear();
  const m = String(copy.getMonth() + 1).padStart(2, '0');
  const d = String(copy.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Signed integer day difference: (toIso - fromIso) in whole calendar days.
 */
export function daysBetween(fromIso, toIso) {
  if (!fromIso || !toIso) return 0;
  const a = new Date(`${String(fromIso).slice(0, 10)}T00:00:00`);
  const b = new Date(`${String(toIso).slice(0, 10)}T00:00:00`);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Returns true if `targetIso` is within [startIso, endIso] inclusive.
 */
export function isDateWithinInclusive(targetIso, startIso, endIso) {
  if (!targetIso || !startIso || !endIso) return false;
  return targetIso >= startIso.slice(0, 10) && targetIso <= endIso.slice(0, 10);
}

/**
 * Formats YYYY-MM-DD into a human-readable short date.
 */
export function formatDateShort(iso) {
  if (!iso) return '';
  const d = new Date(`${String(iso).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Sets or clears the mocked clock for testing due-date notices and expiry.
 * Pass `null` or `''` to return to live system time.
 */
export function setMockedClock(isoStringOrNull) {
  try {
    if (!isoStringOrNull) {
      if (typeof globalThis !== 'undefined') {
        delete globalThis.__AREA_MOCK_CLOCK__;
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(MOCK_CLOCK_KEY);
      }
    } else {
      const value = String(isoStringOrNull);
      if (typeof globalThis !== 'undefined') {
        globalThis.__AREA_MOCK_CLOCK__ = value;
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(MOCK_CLOCK_KEY, value);
      }
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('area:clock-changed', { detail: { clock: isoStringOrNull || null } }));
    }
  } catch {
    // Ignore storage errors
  }
}

export function getMockedClock() {
  return readStoredMockIso();
}

export function getNowIsoTimestamp() {
  return getNowDate().toISOString();
}

if (typeof window !== 'undefined') {
  window.__AREA_CLOCK__ = {
    set: setMockedClock,
    getTodayIso,
    getMockedClock,
  };
}
