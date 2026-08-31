import type { Day, MealSlot, PlannedMeal, RecipeSummary } from '$lib/types';
import { persisted } from './persisted';

const store = persisted<PlannedMeal[]>('rf:mealplan', []);

export const mealPlan = { subscribe: store.subscribe };

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Assign a recipe to a specific day and meal slot. */
export function assignMeal(day: Day, slot: MealSlot, recipe: RecipeSummary): void {
  store.update((list) => [...list, { id: makeId(), day, slot, recipe }]);
}

/** Remove a planned meal by its entry id. */
export function removePlannedMeal(entryId: string): void {
  store.update((list) => list.filter((m) => m.id !== entryId));
}

/** Move a planned meal to a different day/slot. */
export function movePlannedMeal(entryId: string, day: Day, slot: MealSlot): void {
  store.update((list) => list.map((m) => (m.id === entryId ? { ...m, day, slot } : m)));
}

/** Clear the entire weekly plan. */
export function clearPlan(): void {
  store.set([]);
}

 