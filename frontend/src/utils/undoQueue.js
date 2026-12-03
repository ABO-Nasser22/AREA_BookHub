/**
 * Framework-agnostic Deferred-Commit Undo Manager (Part B #4).
 *
 * Guarantees no soft-delete columns or shadow DB tables are needed:
 * - While an action is in the ~8s undo window, it stays pending (`isPending(key) === true`)
 *   and the UI renders `"cancelling..."` without mutating DB state yet.
 * - Clicking Undo cancels the timer and restores the item immediately.
 * - Letting the timer expire OR calling `flushAll()` (tab close / sign-out) commits `onCommit()`.
 */

export function createUndoManager({ defaultDelayMs = 8000 } = {}) {
  const entries = new Map();
  const listeners = new Set();

  function emit() {
    const snapshot = Array.from(entries.values()).map(({ key, label, expiresAt }) => ({
      key,
      label,
      expiresAt,
    }));
    listeners.forEach((fn) => fn(snapshot));
  }

  function subscribe(listener) {
    listeners.add(listener);
    listener(Array.from(entries.values()).map(({ key, label, expiresAt }) => ({ key, label, expiresAt })));
    return () => listeners.delete(listener);
  }

  async function commitKey(key) {
    const entry = entries.get(key);
    if (!entry) return;
    clearTimeout(entry.timerId);
    entries.delete(key);
    emit();
    if (typeof entry.commit === 'function') {
      await entry.commit();
    }
  }

  function schedule({ key, label, commit, delayMs = defaultDelayMs }) {
    if (!key || entries.has(key)) return null;
    const expiresAt = Date.now() + delayMs;
    const timerId = setTimeout(() => {
      commitKey(key).catch(() => {});
    }, delayMs);

    entries.set(key, { key, label, commit, timerId, expiresAt });
    emit();
    return key;
  }

  function undo(key) {
    const entry = entries.get(key);
    if (!entry) return false;
    clearTimeout(entry.timerId);
    entries.delete(key);
    emit();
    return true;
  }

  function isPending(key) {
    return entries.has(key);
  }

  function getSnapshot() {
    return Array.from(entries.values()).map(({ key, label, expiresAt }) => ({
      key,
      label,
      expiresAt,
    }));
  }

  async function flushAll() {
    const keys = Array.from(entries.keys());
    await Promise.all(keys.map((k) => commitKey(k)));
  }

  return {
    schedule,
    undo,
    isPending,
    getSnapshot,
    flushAll,
    subscribe,
  };
}
