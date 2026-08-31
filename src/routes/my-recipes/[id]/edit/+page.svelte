<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import { myRecipes, updateRecipe } from '$lib/stores/myrecipes';
  import type { Recipe } from '$lib/types';
  import RecipeForm from '$lib/components/RecipeForm.svelte';

  const id = $derived($page.params.id);
  const recipe = $derived($myRecipes.find((r) => r.id === id) ?? null);

  function handleSubmit(data: Omit<Recipe, 'id' | 'custom'>) {
    if (!recipe) return;
    updateRecipe(recipe.id, data);
    goto(`/recipe/${recipe.id}`);
  }
</script>

<svelte:head>
  <title>Edit Recipe · RecipeWeek</title>
</svelte:head>

<div class="section-title">
  <h1>Edit recipe</h1>
</div>

{#if !recipe}
  <div class="empty">
    <h2>Recipe not found</h2>
    <p>Only recipes you created can be edited.</p>
    <a class="btn btn-primary" href="/my-recipes">Back to My Recipes</a>
  </div>
{:else}
  {#key recipe.id}
    <RecipeForm
      initial={recipe}
      submitLabel="Save changes"
      onsubmit={handleSubmit}
      oncancel={() => goto(`/recipe/${recipe.id}`)}
    />
  {/key}
{/if}
 