export interface Ingredient {
  name: string;
  measure: string;
}

/** Normalized recipe summary used in listings. */
export interface RecipeSummary {
  id: string;
  title: string;
  image: string;
  category?: string;
  area?: string;
  /** True for recipes created locally by the user. */
  custom?: boolean;
}

/** Full recipe detail. */
export interface Recipe extends RecipeSummary {
  instructions: string;
  ingredients: Ingredient[];
  tags: string[];
  youtube?: string;
  source?: string;
}

export const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
] as const;

export type Day = (typeof DAYS)[number];

export const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Dinner'] as const;
export type MealSlot = (typeof MEAL_SLOTS)[number];

/** A single planned meal entry. */
export interface PlannedMeal {
  id: string;
  day: Day;
  slot: MealSlot;
  recipe: RecipeSummary;
}
 