import type { Recipe } from '$lib/types';
import { persisted } from './persisted';
import { removeFavorite } from './favorites';
import { removePlannedMeal, mealPlan } from './mealplan';
import { get } from 'svelte/store';

const store = persisted<Recipe[]>('rf:myrecipes', []);

export const myRecipes = { subscribe: store.subscribe };

function makeId(): string {
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Create a new user-owned recipe. Returns the generated id. */
export function addRecipe(data: Omit<Recipe, 'id' | 'custom'>): string {
  const id = makeId();
  const recipe: Recipe = { ...data, id, custom: true };
  store.update((list) => [recipe, ...list]);
  return id;
}

/** Update an existing user-owned recipe. */
export function updateRecipe(id: string, data: Omit<Recipe, 'id' | 'custom'>): void {
  store.update((list) => list.map((r) => (r.id === id ? { ...data, id, custom: true } : r)));
}

/** Delete a user-owned recipe. */
export function deleteRecipe(id: string): void {
  store.update((list) => list.filter((r) => r.id !== id));
  removeFavorite(id);
  try {
    const currentPlan = get(mealPlan);
    const plannedToRemove = currentPlan.filter((m) => m.recipe.id === id);
    for (const item of plannedToRemove) {
      removePlannedMeal(item.id);
    }
  } catch {
    // Ignore if store uninitialized
  }
}

/** Read a single user recipe synchronously from a snapshot. */
export function findRecipe(list: Recipe[], id: string): Recipe | undefined {
  return list.find((r) => r.id === id);
}