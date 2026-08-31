<script lang="ts">
  import type { Ingredient, Recipe } from '$lib/types';
  import { untrack } from 'svelte';

  interface Props {
    initial?: Partial<Recipe>;
    submitLabel?: string;
    onsubmit: (data: Omit<Recipe, 'id' | 'custom'>) => void;
    oncancel?: () => void;
  }

  let { initial = {}, submitLabel = 'Save recipe', onsubmit, oncancel }: Props = $props();

  let title = $state(untrack(() => initial.title ?? ''));
  let image = $state(untrack(() => initial.image ?? ''));
  let category = $state(untrack(() => initial.category ?? ''));
  let area = $state(untrack(() => initial.area ?? ''));
  let tags = $state(untrack(() => (initial.tags ?? []).join(', ')));
  let instructions = $state(untrack(() => initial.instructions ?? ''));
  let ingredients: Ingredient[] = $state(
    untrack(() => initial.ingredients && initial.ingredients.length
      ? initial.ingredients.map((i) => ({ ...i }))
      : [{ name: '', measure: '' }])
  );

  let errors: Record<string, string> = $state({});
  let submitted = $state(false);

  function addIngredient() {
    ingredients = [...ingredients, { name: '', measure: '' }];
  }

  function removeIngredient(index: number) {
    ingredients = ingredients.filter((_, i) => i !== index);
    if (ingredients.length === 0) ingredients = [{ name: '', measure: '' }];
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = 'Title is required.';
    else if (title.trim().length < 3) next.title = 'Title must be at least 3 characters.';

    if (image.trim() && !/^https?:\/\/.+/i.test(image.trim())) {
      next.image = 'Image must be a valid http(s) URL.';
    }

    const filled = ingredients.filter((i) => String(i.name ?? '').trim() || String(i.measure ?? '').trim());
    if (filled.length === 0) {
      next.ingredients = 'Add at least one ingredient.';
    } else {
      const invalidAmount = filled.some((i) => {
        const valStr = String(i.measure ?? '').trim();
        return !valStr || isNaN(Number(valStr)) || Number(valStr) <= 0;
      });
      if (invalidAmount) {
        next.ingredients = 'Amount must be a valid positive number (e.g. 1, 2.5, 200) for all listed ingredients.';
      }
    }

    if (!instructions.trim()) next.instructions = 'Instructions are required.';
    else if (instructions.trim().length < 10) next.instructions = 'Please add more detailed instructions.';

    errors = next;
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    submitted = true;
    if (!validate()) return;

    onsubmit({
      title: title.trim(),
      image: image.trim(),
      category: category.trim() || undefined,
      area: area.trim() || undefined,
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      instructions: instructions.trim(),
      ingredients: ingredients
        .filter((i) => String(i.name ?? '').trim())
        .map((i) => ({
          name: String(i.name ?? '').trim(),
          measure: String(i.measure ?? '').trim()
        }))
    });
  }

  // Re-validate live once the user has attempted a submit.
  $effect(() => {
    if (submitted) {
      // reference fields so the effect re-runs on change
      void [title, image, instructions, ingredients];
      validate();
    }
  });
</script>

<form class="card-surface" onsubmit={handleSubmit} novalidate>
  <div class="field">
    <label for="title">Title *</label>
    <input id="title" class="input" bind:value={title} placeholder="Grandma's lasagna" />
    {#if errors.title}<div class="error">{errors.title}</div>{/if}
  </div>

  <div class="row">
    <div class="field">
      <label for="category">Category</label>
      <input id="category" class="input" bind:value={category} placeholder="Pasta" />
    </div>
    <div class="field">
      <label for="area">Cuisine</label>
      <input id="area" class="input" bind:value={area} placeholder="Italian" />
    </div>
  </div>

  <div class="field">
    <label for="image">Image URL</label>
    <input id="image" class="input" bind:value={image} placeholder="https://…" />
    {#if errors.image}<div class="error">{errors.image}</div>{/if}
  </div>

  <div class="field">
    <label for="tags">Tags (comma separated)</label>
    <input id="tags" class="input" bind:value={tags} placeholder="comfort, dinner" />
  </div>

  <div class="field">
    <div class="ing-head">
      <span class="ing-label">Ingredients *</span>
      <button type="button" class="btn btn-sm" onclick={addIngredient}>+ Add ingredient</button>
    </div>
    {#each ingredients as ing, i (i)}
      <div class="ing-row">
        <input
          class="input"
          placeholder="Ingredient"
          bind:value={ingredients[i].name}
          aria-label="Ingredient name"
        />
        <input
          type="number"
          step="any"
          min="0"
          class="input measure"
          placeholder="Amount (e.g. 2)"
          bind:value={ingredients[i].measure}
          aria-label="Ingredient measure"
        />
        <button
          type="button"
          class="btn btn-sm btn-danger"
          onclick={() => removeIngredient(i)}
          aria-label="Remove ingredient"
        >×</button>
      </div>
    {/each}
    {#if errors.ingredients}<div class="error">{errors.ingredients}</div>{/if}
  </div>

  <div class="field">
    <label for="instructions">Instructions *</label>
    <textarea
      id="instructions"
      class="textarea"
      rows="8"
      bind:value={instructions}
      placeholder="Describe the steps, one per line…"
    ></textarea>
    {#if errors.instructions}<div class="error">{errors.instructions}</div>{/if}
  </div>

  <div class="form-actions">
    {#if oncancel}
      <button type="button" class="btn" onclick={oncancel}>Cancel</button>
    {/if}
    <button type="submit" class="btn btn-primary">{submitLabel}</button>
  </div>
</form>

<style>
  .row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .ing-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  .ing-label {
    font-weight: 600;
    font-size: 0.9rem;
  }

  .ing-row {
    display: grid;
    grid-template-columns: 1fr 140px 40px;
    gap: 8px;
    margin-bottom: 8px;
  }

  .measure {
    width: 100%;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 8px;
  }

  @media (max-width: 560px) {
    .row {
      grid-template-columns: 1fr;
    }
  }
</style>
 