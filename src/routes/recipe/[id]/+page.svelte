<script lang="ts">
  import { goto } from '$app/navigation';
  import type { PageData } from './$types';
  import type { Recipe, RecipeSummary } from '$lib/types';
  import { favoriteIds, toggleFavorite } from '$lib/stores/favorites';
  import { myRecipes, deleteRecipe } from '$lib/stores/myrecipes';
  import AddToPlanDialog from '$lib/components/AddToPlanDialog.svelte';

  let { data }: { data: PageData } = $props();

  // API recipes come from the loader; custom recipes come from the local store.
  const recipe = $derived<Recipe | null>(
    data.custom ? ($myRecipes.find((r) => r.id === data.id) ?? null) : data.recipe
  );

  const summary = $derived<RecipeSummary | null>(
    recipe
      ? {
          id: recipe.id,
          title: recipe.title,
          image: recipe.image,
          category: recipe.category,
          area: recipe.area
        }
      : null
  );

  let showPlan = $state(false);

  function onDelete() {
    if (!recipe) return;
    if (confirm(`Delete “${recipe.title}”? This cannot be undone.`)) {
      const targetId = recipe.id;
      deleteRecipe(targetId);
      goto('/my-recipes');
    }
  }
</script>

<svelte:head>
  <title>{recipe ? recipe.title : 'Recipe'} · RecipeWeek</title>
</svelte:head>

<a class="back" href="/" onclick={(e) => { e.preventDefault(); history.back(); }}>← Back</a>

{#if !recipe}
  <div class="empty">
    <h2>Recipe not found</h2>
    <p>This recipe may have been removed.</p>
    <a class="btn btn-primary" href="/">Back to Discover</a>
  </div>
{:else}
  <article class="detail">
    <div class="media">
      {#if recipe.image}
        <img src={recipe.image} alt={recipe.title} loading="eager" />
      {:else}
        <div class="ph">🍽️</div>
      {/if}
    </div>

    <div class="head">
      <h1>{recipe.title}</h1>
      <div class="tags">
        {#if recipe.category}<recipe-tag variant="accent">{recipe.category}</recipe-tag>{/if}
        {#if recipe.area}<recipe-tag>{recipe.area}</recipe-tag>{/if}
        {#each recipe.tags as tag (tag)}<recipe-tag variant="muted">{tag}</recipe-tag>{/each}
        {#if recipe.custom}<recipe-tag variant="success">My recipe</recipe-tag>{/if}
      </div>

      <div class="actions">
        {#if summary}
          <button
            class="btn"
            class:btn-primary={$favoriteIds.has(recipe.id)}
            onclick={() => toggleFavorite(summary)}
          >
            {$favoriteIds.has(recipe.id) ? '♥ Favorited' : '♡ Favorite'}
          </button>
        {/if}
        <button class="btn" onclick={() => (showPlan = true)}>+ Add to plan</button>
        {#if recipe.custom}
          <a class="btn" href={`/my-recipes/${recipe.id}/edit`}>Edit</a>
          <button class="btn btn-danger" onclick={onDelete}>Delete</button>
        {/if}
      </div>
    </div>

    <div class="content">
      <section class="ingredients card-surface">
        <h2>Ingredients</h2>
        <ul>
          {#each recipe.ingredients as ing (ing.name)}
            <li>
              <span class="measure">{ing.measure}</span>
              <span>{ing.name}</span>
            </li>
          {/each}
        </ul>
      </section>

      <section class="instructions">
        <h2>Instructions</h2>
        {#each recipe.instructions.split('\n').filter((p) => p.trim()) as para, i (i)}
          <p>{para}</p>
        {/each}

        {#if recipe.youtube || recipe.source}
          <div class="links">
            {#if recipe.youtube}
              <a class="btn btn-sm" href={recipe.youtube} target="_blank" rel="noreferrer">▶ Watch video</a>
            {/if}
            {#if recipe.source}
              <a class="btn btn-sm" href={recipe.source} target="_blank" rel="noreferrer">Original source</a>
            {/if}
          </div>
        {/if}
      </section>
    </div>
  </article>
{/if}

{#if showPlan && summary}
  <AddToPlanDialog recipe={summary} onclose={() => (showPlan = false)} />
{/if}

<style>
  .back {
    display: inline-block;
    margin-bottom: 16px;
    color: var(--muted);
    font-weight: 600;
  }

  .detail {
    display: grid;
    gap: 24px;
  }

  .media {
    border-radius: 18px;
    overflow: hidden;
    max-height: 380px;
    background: #f3f4f6;
  }

  .media img {
    width: 100%;
    height: 380px;
    object-fit: cover;
    display: block;
  }

  .ph {
    height: 300px;
    display: grid;
    place-items: center;
    font-size: 64px;
  }

  .head h1 {
    font-size: clamp(1.5rem, 3vw, 2.2rem);
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 10px 0 18px;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .content {
    display: grid;
    grid-template-columns: 300px 1fr;
    gap: 28px;
    align-items: start;
  }

  .ingredients ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .ingredients li {
    display: flex;
    gap: 10px;
    padding: 8px 0;
    border-bottom: 1px solid var(--border);
  }

  .ingredients li:last-child {
    border-bottom: none;
  }

  .measure {
    font-weight: 700;
    min-width: 90px;
    color: var(--accent);
  }

  .instructions p {
    margin: 0 0 14px;
  }

  .links {
    display: flex;
    gap: 10px;
    margin-top: 18px;
  }

  @media (max-width: 720px) {
    .content {
      grid-template-columns: 1fr;
    }
  }
</style>
 