<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { RecipeSummary } from '$lib/types';
  import { customEvents } from '$lib/actions/customEvents';

  interface Props {
    recipe: RecipeSummary;
    favorite?: boolean;
    onfavorite?: (recipe: RecipeSummary) => void;
    onview?: (id: string) => void;
    actions?: Snippet;
  }

  let { recipe, favorite = false, onfavorite, onview, actions }: Props = $props();

  let el: HTMLElement | undefined = $state();

  // Pass data into the Stencil component via its properties (not attributes).
  $effect(() => {
    const node = el as unknown as Record<string, unknown>;
    if (!node) return;
    node.recipeId = recipe.id;
    node.recipeTitle = recipe.title;
    node.image = recipe.image;
    node.category = recipe.category ?? '';
    node.area = recipe.area ?? '';
    node.favorite = favorite;
  });

  const handlers = {
    favoriteToggle: () => onfavorite?.(recipe),
    viewDetails: (e: CustomEvent<{ id: string }>) => onview?.(e.detail.id)
  };
</script>

<recipe-card
  bind:this={el}
  recipe-id={recipe.id}
  recipe-title={recipe.title}
  image={recipe.image}
  category={recipe.category ?? ''}
  area={recipe.area ?? ''}
  favorite={favorite}
  use:customEvents={handlers}
>
  {#if actions}
    <div slot="actions">
      {@render actions()}
    </div>
  {/if}
</recipe-card>
 