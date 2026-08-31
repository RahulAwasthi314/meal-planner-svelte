<script lang="ts">
  import { goto } from '$app/navigation';
  import { addRecipe } from '$lib/stores/myrecipes';
  import type { Recipe } from '$lib/types';
  import RecipeForm from '$lib/components/RecipeForm.svelte';

  function handleSubmit(data: Omit<Recipe, 'id' | 'custom'>) {
    const id = addRecipe(data);
    goto(`/recipe/${id}`);
  }
</script>

<svelte:head>
  <title>New Recipe · RecipeWeek</title>
</svelte:head>

<div class="section-title">
  <h1>Create a recipe</h1>
</div>

<RecipeForm submitLabel="Create recipe" onsubmit={handleSubmit} oncancel={() => goto('/my-recipes')} />
 