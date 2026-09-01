<script lang="ts">
  import {
    DAYS,
    MEAL_SLOTS,
    type Day,
    type MealSlot,
    type PlannedMeal
  } from '$lib/types';
  import { mealPlan, removePlannedMeal, movePlannedMeal, clearPlan } from '$lib/stores/mealplan';
  import SelectRecipeModal from '$lib/components/SelectRecipeModal.svelte';

  let activeTarget: { day: Day; slot: MealSlot } | null = $state(null);

  function mealsFor(list: PlannedMeal[], day: Day, slot: MealSlot): PlannedMeal[] {
    return list.filter((m) => m.day === day && m.slot === slot);
  }

  function onClear() {
    if ($mealPlan.length && confirm('Clear the entire weekly plan?')) clearPlan();
  }

  function move(entry: PlannedMeal, day: Day, slot: MealSlot) {
    movePlannedMeal(entry.id, day, slot);
  }
</script>

<svelte:head>
  <title>Meal Planner · RecipeWeek</title>
</svelte:head>

<div class="section-title">
  <h1>Weekly meal plan</h1>
  {#if $mealPlan.length}
    <button class="btn btn-sm btn-danger" onclick={onClear}>Clear week</button>
  {/if}
</div>

<div class="board">
  <div class="corner"></div>
  {#each MEAL_SLOTS as slot (slot)}
    <div class="col-head">{slot}</div>
  {/each}

  {#each DAYS as day (day)}
    <div class="row-head">{day}</div>
    {#each MEAL_SLOTS as slot (slot)}
      <div class="cell">
        {#each mealsFor($mealPlan, day, slot) as entry (entry.id)}
          <div class="meal-card">
            <div class="meal-card-header">
              <a href={`/recipe/${entry.recipe.id}`} class="meal-title">{entry.recipe.title}</a>
              <button
                type="button"
                class="remove-btn"
                onclick={() => removePlannedMeal(entry.id)}
                aria-label="Remove meal"
              >×</button>
            </div>
            {#if entry.recipe.image}
              <img src={entry.recipe.image} alt={entry.recipe.title} class="meal-thumb" loading="eager" />
            {/if}
            <select
              class="move"
              aria-label="Move meal"
              onchange={(e) => {
                const [d, s] = (e.currentTarget as HTMLSelectElement).value.split('|');
                move(entry, d as Day, s as MealSlot);
                (e.currentTarget as HTMLSelectElement).selectedIndex = 0;
              }}
            >
              <option value="">Move…</option>
              {#each DAYS as d (d)}
                {#each MEAL_SLOTS as s (s)}
                  {#if !(d === day && s === slot)}
                    <option value={`${d}|${s}`}>{d} · {s}</option>
                  {/if}
                {/each}
              {/each}
            </select>
          </div>
        {/each}

        <button
          type="button"
          class="add-meal-btn"
          onclick={() => (activeTarget = { day, slot })}
        >
          + Find recipe
        </button>
      </div>
    {/each}
  {/each}
</div>

{#if activeTarget}
  <SelectRecipeModal
    day={activeTarget.day}
    slot={activeTarget.slot}
    onclose={() => (activeTarget = null)}
  />
{/if}

<style>
  .board {
    display: grid;
    grid-template-columns: 100px repeat(3, 1fr);
    gap: 12px;
    margin-top: 12px;
  }

  .corner {
    background: transparent;
  }

  .col-head {
    font-weight: 700;
    text-align: center;
    padding: 10px;
    background: var(--surface);
    border-radius: 10px;
    border: 1px solid var(--border);
    color: var(--text);
  }

  .row-head {
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px;
    background: var(--surface);
    border-radius: 10px;
    border: 1px solid var(--border);
  }

  .cell {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    min-height: 90px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .meal-card {
    background: #f9fafb;
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 8px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .meal-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 6px;
  }

  .meal-title {
    font-weight: 600;
    font-size: 0.85rem;
    color: var(--text);
    line-height: 1.3;
  }

  .meal-title:hover {
    color: var(--accent);
  }

  .meal-thumb {
    width: 100%;
    height: 60px;
    object-fit: cover;
    border-radius: 6px;
  }

  .remove-btn {
    border: none;
    background: #fee2e2;
    color: #ef4444;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    cursor: pointer;
    font-size: 14px;
    line-height: 1;
    flex-shrink: 0;
  }

  .remove-btn:hover {
    background: #fca5a5;
    color: #b91c1c;
  }

  .move {
    font-size: 0.72rem;
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 3px 6px;
    background: #fff;
    color: var(--muted);
  }

  .add-meal-btn {
    border: 1px dashed #d1d5db;
    background: transparent;
    color: var(--muted);
    font-size: 0.8rem;
    font-weight: 600;
    padding: 6px;
    border-radius: 8px;
    cursor: pointer;
    margin-top: auto;
    transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  }

  .add-meal-btn:hover {
    background: #f3f4f6;
    border-color: var(--accent);
    color: var(--accent);
  }

  @media (max-width: 768px) {
    .board {
      grid-template-columns: 70px repeat(3, 1fr);
    }
  }
</style>