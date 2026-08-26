// Simple in-memory + sessionStorage cache for read-only catalog data.
// Reduces redundant database calls when navigating between pages.

const PREFIX = 'cache:';
const DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

type Entry<T> = { data: T; expires: number };

const mem = new Map<string, Entry<unknown>>();

export function getCached<T>(key: string): T | null {
  const now = Date.now();

  const memEntry = mem.get(key);
  if (memEntry && memEntry.expires > now) return memEntry.data as T;

  try {
    const raw = sessionStorage.getItem(PREFIX + key);
    if (raw) {
      const parsed = JSON.parse(raw) as Entry<T>;
      if (parsed.expires > now) {
        mem.set(key, parsed);
        return parsed.data;
      }
      sessionStorage.removeItem(PREFIX + key);
    }
  } catch {
    // sessionStorage may be unavailable (private mode) — fall through
  }
  return null;
}

export function setCached<T>(key: string, data: T, ttl = DEFAULT_TTL): void {
  const entry: Entry<T> = { data, expires: Date.now() + ttl };
  mem.set(key, entry);
  try {
    sessionStorage.setItem(PREFIX + key, JSON.stringify(entry));
  } catch {
    // ignore quota / availability errors
  }
}

export function invalidate(keyPrefix: string): void {
  for (const k of mem.keys()) {
    if (k.startsWith(keyPrefix)) mem.delete(k);
  }
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const sk = sessionStorage.key(i);
      if (sk && sk.startsWith(PREFIX + keyPrefix)) sessionStorage.removeItem(sk);
    }
  } catch {
    // ignore
  }
}
