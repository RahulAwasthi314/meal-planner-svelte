import { writable, type Writable } from 'svelte/store';
import { browser } from '$app/environment';

/**
 * A writable store whose value is mirrored to localStorage (browser only).
 * Falls back to the initial value during SSR.
 */
export function persisted<T>(key: string, initial: T): Writable<T> {
  let start = initial;

  if (browser) {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      try {
        start = JSON.parse(raw) as T;
      } catch {
        start = initial;
      }
    }
  }

  const store = writable<T>(start);

  if (browser) {
    store.subscribe((value) => {
      localStorage.setItem(key, JSON.stringify(value));
    });
  }

  return store;
}
 