<script lang="ts">
  import { goto } from '$app/navigation';
  import type { RecipeSummary } from '$lib/types';
  import { favoriteIds, toggleFavorite } from '$lib/stores/favorites';
  import RecipeCard from './RecipeCard.svelte';
  import AddToPlanDialog from './AddToPlanDialog.svelte';

  interface Props {
    recipes: RecipeSummary[];
    showPlan?: boolean;
  }

  let { recipes, showPlan = true }: Props = $props();

  let planTarget: RecipeSummary | null = $state(null);

  function onFavorite(recipe: RecipeSummary) {
    toggleFavorite(recipe);
  }

  function onView(id: string) {
    goto(`/recipe/${id}`);
  }
</script>

<div class="grid">
  {#each recipes as recipe (recipe.id)}
    <RecipeCard
      {recipe}
      favorite={$favoriteIds.has(recipe.id)}
      onfavorite={onFavorite}
      onview={onView}
    >
      {#snippet actions()}
        {#if showPlan}
          <button class="btn btn-sm" onclick={() => (planTarget = recipe)}>+ Add to plan</button>
        {/if}
      {/snippet}
    </RecipeCard>
  {/each}
</div>

{#if planTarget}
  <AddToPlanDialog recipe={planTarget} onclose={() => (planTarget = null)} />
{/if}
 