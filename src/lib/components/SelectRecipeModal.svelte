<script lang="ts">
  import { onMount } from 'svelte';
  import type { Day, MealSlot, RecipeSummary } from '$lib/types';
  import { getRandomRecipes, searchRecipes } from '$lib/api/mealdb';
  import { myRecipes } from '$lib/stores/myrecipes';
  import { assignMeal } from '$lib/stores/mealplan';

  interface Props {
    day: Day;
    slot: MealSlot;
    onclose: () => void;
  }

  let { day, slot, onclose }: Props = $props();

  let query = $state('');
  let recipes: RecipeSummary[] = $state([]);
  let loading = $state(true);

  onMount(async () => {
    try {
      recipes = await getRandomRecipes(8);
    } catch {
      recipes = [];
    } finally {
      loading = false;
    }
  });

  async function handleSearch() {
    if (!query.trim()) {
      loading = true;
      recipes = await getRandomRecipes(8);
      loading = false;
      return;
    }
    loading = true;
    try {
      recipes = await searchRecipes(query.trim());
    } catch {
      recipes = [];
    } finally {
      loading = false;
    }
  }

  function pick(recipe: RecipeSummary) {
    assignMeal(day, slot, recipe);
    onclose();
  }
</script>

<div
  class="overlay"
  role="button"
  tabindex="0"
  onclick={onclose}
  onkeydown={(e) => e.key === 'Escape' && onclose()}
>
  <div
    class="dialog"
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    onclick={(e) => e.stopPropagation()}
    onkeydown={() => {}}
  >
    <div class="dialog-header">
      <div>
        <h3>Add to {day} · {slot}</h3>
        <p class="sub">Select a recipe to add to your plan</p>
      </div>
      <button class="close-icon" onclick={onclose}>×</button>
    </div>

    <form class="search-box" onsubmit={(e) => { e.preventDefault(); handleSearch(); }}>
      <input
        type="search"
        class="input"
        placeholder="Search recipes..."
        bind:value={query}
      />
      <button type="submit" class="btn btn-primary">Search</button>
    </form>

    {#if $myRecipes.length > 0 && !query}
      <div class="section-label">My Created Recipes</div>
      <div class="picker-grid">
        {#each $myRecipes as item (item.id)}
          <button type="button" class="recipe-item" onclick={() => pick(item)}>
            {#if item.image}
              <img src={item.image} alt={item.title} class="thumb" loading="eager" />
            {:else}
              <div class="thumb-ph">🍳</div>
            {/if}
            <span class="item-title">{item.title}</span>
          </button>
        {/each}
      </div>
    {/if}

    <div class="section-label">{query ? 'Search Results' : 'Suggested Recipes'}</div>
    {#if loading}
      <div class="loading">Loading recipes...</div>
    {:else if recipes.length === 0}
      <div class="empty-msg">No recipes found. Try another search.</div>
    {:else}
      <div class="picker-grid">
        {#each recipes as item (item.id)}
          <button type="button" class="recipe-item" onclick={() => pick(item)}>
            {#if item.image}
              <img src={item.image} alt={item.title} class="thumb" loading="eager" />
            {:else}
              <div class="thumb-ph">🍽️</div>
            {/if}
            <span class="item-title">{item.title}</span>
          </button>
        {/each}
      </div>
    {/if}

    <div class="actions">
      <button class="btn" onclick={onclose}>Cancel</button>
    </div>
  </div>
</div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.5);
    backdrop-filter: blur(3px);
    display: grid;
    place-items: center;
    z-index: 100;
    padding: 20px;
  }

  .dialog {
    background: #fff;
    border-radius: 20px;
    padding: 24px;
    width: 100%;
    max-width: 520px;
    max-height: 85vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    overflow: hidden;
  }

  .dialog-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;
  }

  .dialog-header h3 {
    margin: 0;
    font-size: 1.25rem;
  }

  .sub {
    margin: 2px 0 0;
    color: var(--muted);
    font-size: 0.88rem;
  }

  .close-icon {
    border: none;
    background: transparent;
    font-size: 1.5rem;
    cursor: pointer;
    line-height: 1;
    color: var(--muted);
  }

  .search-box {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
  }

  .section-label {
    font-size: 0.8rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--muted);
    margin: 12px 0 8px;
  }

  .picker-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 10px;
    overflow-y: auto;
    max-height: 320px;
    padding-right: 4px;
  }

  .recipe-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 8px;
    background: #fff;
    cursor: pointer;
    transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .recipe-item:hover {
    transform: translateY(-2px);
    border-color: var(--accent);
    box-shadow: 0 4px 12px rgba(232, 86, 63, 0.15);
  }

  .thumb {
    width: 100%;
    height: 80px;
    object-fit: cover;
    border-radius: 8px;
    margin-bottom: 6px;
  }

  .thumb-ph {
    width: 100%;
    height: 80px;
    display: grid;
    place-items: center;
    font-size: 2rem;
    background: #f3f4f6;
    border-radius: 8px;
    margin-bottom: 6px;
  }

  .item-title {
    font-size: 0.82rem;
    font-weight: 600;
    line-height: 1.2;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .loading, .empty-msg {
    padding: 24px;
    text-align: center;
    color: var(--muted);
    font-size: 0.9rem;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid var(--border);
  }
</style>
