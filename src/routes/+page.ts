import type { PageLoad } from './$types';
import { getRandomRecipes, listCategories, listAreas } from '$lib/api/mealdb';
import type { RecipeSummary } from '$lib/types';

export const load: PageLoad = async ({ fetch }) => {
  try {
    const [recipes, categories, areas] = await Promise.all([
      getRandomRecipes(8, fetch),
      listCategories(fetch),
      listAreas(fetch)
    ]);
    return { recipes, categories, areas, apiError: false };
  } catch {
    // The recipe API may be unreachable (offline / network restrictions).
    // Render the page anyway so the rest of the app stays usable.
    return {
      recipes: [] as RecipeSummary[],
      categories: [] as string[],
      areas: [] as string[],
      apiError: true
    };
  }
};
 