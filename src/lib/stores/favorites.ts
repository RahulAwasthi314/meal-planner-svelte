import { derived } from 'svelte/store';
import type { RecipeSummary } from '$lib/types';
import { persisted } from './persisted';

const store = persisted<RecipeSummary[]>('rf:favorites', []);

export const favorites = { subscribe: store.subscribe };

/** A set of favorite ids for O(1) membership checks. */
export const favoriteIds = derived(store, ($f) => new Set($f.map((r) => r.id)));

export function toggleFavorite(recipe: RecipeSummary): void {
  store.update((list) => {
    const exists = list.some((r) => r.id === recipe.id);
    return exists ? list.filter((r) => r.id !== recipe.id) : [...list, recipe];
  });
}

export function removeFavorite(id: string): void {
  store.update((list) => list.filter((r) => r.id !== id));
}

export function isFavorite(list: RecipeSummary[], id: string): boolean {
  return list.some((r) => r.id === id);
}
 