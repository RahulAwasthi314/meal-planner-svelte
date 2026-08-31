<script lang="ts">
  import { favorites } from '$lib/stores/favorites';
  import RecipeGrid from '$lib/components/RecipeGrid.svelte';
</script>

<svelte:head>
  <title>Favorites · RecipeWeek</title>
</svelte:head>

<div class="section-title">
  <h1>Favorites</h1>
</div>

{#if $favorites.length === 0}
  <div class="empty">
    <h2>No favorites yet</h2>
    <p>Find some recipes you like and click the heart icon to save them here.</p>
    <a class="btn btn-primary" href="/">Discover recipes</a>
  </div>
{:else}
  <RecipeGrid recipes={$favorites} />
{/if}