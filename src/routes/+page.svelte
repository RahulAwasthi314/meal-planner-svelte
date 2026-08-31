<script lang="ts">
  import type { PageData } from './$types';
  import type { RecipeSummary } from '$lib/types';
  import { searchRecipes, filterByCategory, filterByArea, getRandomRecipes } from '$lib/api/mealdb';
  import { customEvents } from '$lib/actions/customEvents';
  import RecipeGrid from '$lib/components/RecipeGrid.svelte';
  import { untrack } from 'svelte';

  let { data }: { data: PageData } = $props();

  let recipes: RecipeSummary[] = $state(untrack(() => data.recipes));
  let loading = $state(false);
  let error = $state(
    untrack(() => data.apiError ? 'Could not reach the recipe service. Check your connection and try again.' : '')
  );
  let heading = $state('Discover recipes');

  let category = $state('');
  let area = $state('');

  async function run(label: string, fn: () => Promise<RecipeSummary[]>) {
    loading = true;
    error = '';
    heading = label;
    try {
      recipes = await fn();
      if (recipes.length === 0) error = 'No recipes found. Try a different search or filter.';
    } catch (e) {
      error = e instanceof Error ? e.message : 'Something went wrong.';
      recipes = [];
    } finally {
      loading = false;
    }
  }

  function handleSearch(e: CustomEvent<{ query: string }>) {
    const query = e.detail.query.trim();
    category = '';
    area = '';
    if (!query) {
      run('Discover recipes', () => getRandomRecipes(8));
      return;
    }
    run(`Results for “${query}”`, () => searchRecipes(query));
  }

  function handleCategory(value: string) {
    category = value;
    area = '';
    if (!value) {
      run('Discover recipes', () => getRandomRecipes(8));
      return;
    }
    run(`Category: ${value}`, () => filterByCategory(value));
  }

  function handleArea(value: string) {
    area = value;
    category = '';
    if (!value) {
      run('Discover recipes', () => getRandomRecipes(8));
      return;
    }
    run(`Cuisine: ${value}`, () => filterByArea(value));
  }
</script>

<svelte:head>
  <title>Discover · RecipeWeek</title>
</svelte:head>

<section class="hero">
  <h1>Find something delicious to cook</h1>
  <p>Search thousands of recipes, save your favorites, and plan your whole week.</p>

  <recipe-search-bar
    placeholder="Search recipes, e.g. 'chicken'..."
    use:customEvents={{ search: handleSearch }}
  >
    <select
      slot="filters"
      class="select filter"
      aria-label="Filter by category"
      value={category}
      onchange={(e) => handleCategory((e.currentTarget as HTMLSelectElement).value)}
    >
      <option value="">All categories</option>
      {#each data.categories as c (c)}
        <option value={c}>{c}</option>
      {/each}
    </select>

    <select
      slot="filters"
      class="select filter"
      aria-label="Filter by cuisine"
      value={area}
      onchange={(e) => handleArea((e.currentTarget as HTMLSelectElement).value)}
    >
      <option value="">All cuisines</option>
      {#each data.areas as a (a)}
        <option value={a}>{a}</option>
      {/each}
    </select>
  </recipe-search-bar>
</section>

<div class="section-title">
  <h2>{heading}</h2>
</div>

{#if loading}
  <div class="empty">Loading recipes…</div>
{:else if error}
  <div class="empty">{error}</div>
{:else}
  <RecipeGrid {recipes} />
{/if}

<style>
  .hero {
    text-align: center;
    margin-bottom: 24px;
  }

  .hero h1 {
    font-size: clamp(1.6rem, 4vw, 2.4rem);
  }

  .hero p {
    color: var(--muted);
    margin: 0 auto 22px;
    max-width: 520px;
  }

  .hero :global(recipe-search-bar) {
    display: block;
    max-width: 720px;
    margin: 0 auto;
    text-align: left;
  }

  .filter {
    flex: 1;
    min-width: 140px;
  }
</style>