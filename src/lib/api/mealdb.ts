import type { Ingredient, Recipe, RecipeSummary } from '$lib/types';

const BASE = 'https://www.themealdb.com/api/json/v1/1';

/** Raw meal shape returned by TheMealDB. */
interface RawMeal {
  idMeal: string;
  strMeal: string;
  strCategory?: string;
  strArea?: string;
  strInstructions?: string;
  strMealThumb?: string;
  strTags?: string | null;
  strYoutube?: string | null;
  strSource?: string | null;
  [key: string]: string | null | undefined;
}

interface MealsResponse {
  meals: RawMeal[] | null;
}

async function getJson<T>(url: string, fetchFn: typeof fetch = fetch): Promise<T> {
  const res = await fetchFn(url);
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

function toSummary(meal: RawMeal): RecipeSummary {
  return {
    id: meal.idMeal,
    title: meal.strMeal,
    image: meal.strMealThumb ?? '',
    category: meal.strCategory || undefined,
    area: meal.strArea || undefined
  };
}

function extractIngredients(meal: RawMeal): Ingredient[] {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = (meal[`strIngredient${i}`] ?? '').toString().trim();
    const measure = (meal[`strMeasure${i}`] ?? '').toString().trim();
    if (name) {
      ingredients.push({ name, measure });
    }
  }
  return ingredients;
}

function toRecipe(meal: RawMeal): Recipe {
  return {
    ...toSummary(meal),
    instructions: meal.strInstructions ?? '',
    ingredients: extractIngredients(meal),
    tags: (meal.strTags ?? '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    youtube: meal.strYoutube || undefined,
    source: meal.strSource || undefined
  };
}

/** Search recipes by free-text name. */
export async function searchRecipes(query: string, fetchFn?: typeof fetch): Promise<RecipeSummary[]> {
  const data = await getJson<MealsResponse>(
    `${BASE}/search.php?s=${encodeURIComponent(query)}`,
    fetchFn
  );
  return (data.meals ?? []).map(toSummary);
}

/** Filter recipes by category. */
export async function filterByCategory(category: string, fetchFn?: typeof fetch): Promise<RecipeSummary[]> {
  const data = await getJson<MealsResponse>(
    `${BASE}/filter.php?c=${encodeURIComponent(category)}`,
    fetchFn
  );
  return (data.meals ?? []).map(toSummary);
}

/** Filter recipes by area/cuisine. */
export async function filterByArea(area: string, fetchFn?: typeof fetch): Promise<RecipeSummary[]> {
  const data = await getJson<MealsResponse>(
    `${BASE}/filter.php?a=${encodeURIComponent(area)}`,
    fetchFn
  );
  return (data.meals ?? []).map(toSummary);
}

/** Look up a single full recipe by id. */
export async function getRecipe(id: string, fetchFn?: typeof fetch): Promise<Recipe | null> {
  const data = await getJson<MealsResponse>(`${BASE}/lookup.php?i=${encodeURIComponent(id)}`, fetchFn);
  const meal = data.meals?.[0];
  return meal ? toRecipe(meal) : null;
}

/** Fetch a set of recipes for the landing page. */
export async function getRandomRecipes(count = 8, fetchFn?: typeof fetch): Promise<RecipeSummary[]> {
  try {
    const data = await getJson<MealsResponse>(`${BASE}/search.php?s=`, fetchFn);
    const meals = data.meals ?? [];
    if (meals.length > 0) {
      // Shuffle slightly and return count items
      const shuffled = [...meals].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, count).map(toSummary);
    }
  } catch {
    // Fall back to random.php calls if search fails
  }

  const results = await Promise.all(
    Array.from({ length: count }, () =>
      getJson<MealsResponse>(`${BASE}/random.php`, fetchFn).then((d) => d.meals?.[0])
    )
  );
  const seen = new Set<string>();
  const summaries: RecipeSummary[] = [];
  for (const meal of results) {
    if (meal && !seen.has(meal.idMeal)) {
      seen.add(meal.idMeal);
      summaries.push(toSummary(meal));
    }
  }
  return summaries;
}

/** List available categories. */
export async function listCategories(fetchFn?: typeof fetch): Promise<string[]> {
  const data = await getJson<{ meals: { strCategory: string }[] | null }>(
    `${BASE}/list.php?c=list`,
    fetchFn
  );
  return Array.from(new Set((data.meals ?? []).map((m) => m.strCategory))).sort();
}

/** List available areas/cuisines. */
export async function listAreas(fetchFn?: typeof fetch): Promise<string[]> {
  const data = await getJson<{ meals: { strArea: string }[] | null }>(
    `${BASE}/list.php?a=list`,
    fetchFn
  );
  return Array.from(new Set((data.meals ?? []).map((m) => m.strArea))).sort();
}
 