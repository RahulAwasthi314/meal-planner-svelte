<script lang="ts">
  import { DAYS, MEAL_SLOTS, type Day, type MealSlot, type RecipeSummary } from '$lib/types';
  import { assignMeal } from '$lib/stores/mealplan';

  interface Props {
    recipe: RecipeSummary;
    onclose: () => void;
  }

  let { recipe, onclose }: Props = $props();

  let day: Day = $state(DAYS[0]);
  let slot: MealSlot = $state(MEAL_SLOTS[0]);

  function confirm() {
    assignMeal(day, slot, recipe);
    onclose();
  }
</script>

<div
  class="overlay"
  role="button"
  tabindex="0"
  aria-label="Close dialog"
  onclick={onclose}
  onkeydown={(e) => e.key === 'Escape' && onclose()}
>
  <div
    class="dialog"
    role="dialog"
    aria-modal="true"
    aria-label="Add to meal plan"
    tabindex="-1"
    onclick={(e) => e.stopPropagation()}
    onkeydown={() => {}}
  >
    <h3>Add to meal plan</h3>
    <p class="sub">{recipe.title}</p>

    <div class="field">
      <label for="plan-day">Day</label>
      <select id="plan-day" class="select" bind:value={day}>
        {#each DAYS as d (d)}
          <option value={d}>{d}</option>
        {/each}
      </select>
    </div>

    <div class="field">
      <label for="plan-slot">Meal</label>
      <select id="plan-slot" class="select" bind:value={slot}>
        {#each MEAL_SLOTS as s (s)}
          <option value={s}>{s}</option>
        {/each}
      </select>
    </div>

    <div class="actions">
      <button class="btn" onclick={onclose}>Cancel</button>
      <button class="btn btn-primary" onclick={confirm}>Add</button>
    </div>
  </div>
</div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    display: grid;
    place-items: center;
    z-index: 50;
    padding: 20px;
  }

  .dialog {
    background: #fff;
    border-radius: 16px;
    padding: 24px;
    width: 100%;
    max-width: 380px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  }

  .sub {
    margin: 0 0 18px;
    color: var(--muted);
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 8px;
  }
</style>
 