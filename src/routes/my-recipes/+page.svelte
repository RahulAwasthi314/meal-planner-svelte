<script lang="ts">
  import { goto } from '$app/navigation';
  import { myRecipes, deleteRecipe } from '$lib/stores/myrecipes';
  import { favoriteIds, toggleFavorite } from '$lib/stores/favorites';
  import RecipeCard from '$lib/components/RecipeCard.svelte';

  function onDelete(id: string, title: string) {
    if (confirm(`Delete “${title}”?`)) deleteRecipe(id);
  }
</script>

<svelte:head>
  <title>My Recipes · RecipeWeek</title>
</svelte:head>

<div class="section-title">
  <h1>My recipes</h1>
  <a class="btn btn-primary" href="/my-recipes/new">+ New recipe</a>
</div>

{#if $myRecipes.length === 0}
  <div class="empty">
    <h2>You haven't created any recipes</h2>
    <p>Add your own recipes and plan them into your week.</p>
    <a class="btn btn-primary" href="/my-recipes/new">Create your first recipe</a>
  </div>
{:else}
  <div class="grid">
    {#each $myRecipes as recipe (recipe.id)}
      <RecipeCard
        recipe={{ id: recipe.id, title: recipe.title, image: recipe.image, category: recipe.category, area: recipe.area }}
        favorite={$favoriteIds.has(recipe.id)}
        onfavorite={(r) => toggleFavorite(r)}
        onview={(id) => goto(`/recipe/${id}`)}
      >
        {#snippet actions()}
          <div class="mine">
            <a class="btn btn-sm" href={`/my-recipes/${recipe.id}/edit`}>Edit</a>
            <button class="btn btn-sm btn-danger" onclick={() => onDelete(recipe.id, recipe.title)}>Delete</button>
          </div>
        {/snippet}
      </RecipeCard>
    {/each}
  </div>
{/if}

<style>
  .mine {
    display: flex;
    gap: 8px;
  }
</style>
 