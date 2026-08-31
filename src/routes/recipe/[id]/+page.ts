import type { PageLoad } from './$types';
import { getRecipe } from '$lib/api/mealdb';
import type { Recipe } from '$lib/types';

export const load: PageLoad = async ({ params, fetch }) => {
  // Custom (user-created) recipes live in the browser store; resolve them client-side.
  if (params.id.startsWith('custom-')) {
    return { id: params.id, custom: true, recipe: null as Recipe | null };
  }
  const recipe = await getRecipe(params.id, fetch);
  return { id: params.id, custom: false, recipe };
};
 