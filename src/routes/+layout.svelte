<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { registerRecipeComponents } from '$lib/stencil';
  import { favorites } from '$lib/stores/favorites';
  import { mealPlan } from '$lib/stores/mealplan';

  let { children } = $props();

  onMount(() => {
    registerRecipeComponents();
  });

  const nav = [
    { href: '/', label: 'Discover' },
    { href: '/favorites', label: 'Favorites' },
    { href: '/planner', label: 'Meal Planner' },
    { href: '/my-recipes', label: 'My Recipes' }
  ];

  function isActive(href: string, path: string): boolean {
    return href === '/' ? path === '/' : path.startsWith(href);
  }
</script>

<div class="app">
  <header class="topbar">
    <div class="container bar">
      <a class="brand" href="/">
        <span>Recipe Finder | Meal Planner</span>
      </a>
      <nav>
        {#each nav as item (item.href)}
          <a
            class="nav-link"
            class:active={isActive(item.href, $page.url.pathname)}
            href={item.href}
          >
            {item.label}
            {#if item.href === '/favorites' && $favorites.length}
              <span class="badge">{$favorites.length}</span>
            {/if}
            {#if item.href === '/planner' && $mealPlan.length}
              <span class="badge">{$mealPlan.length}</span>
            {/if}
          </a>
        {/each}
      </nav>
    </div>
  </header>

  <main class="container content">
    {@render children()}
  </main>

  <footer class="footer">
    <div class="container">
      Built with Svelte 5, SvelteKit &amp; StencilJS · <strong>Rahul Awasthi</strong> · Recipe data from
      <a href="https://www.themealdb.com" target="_blank" rel="noreferrer">TheMealDB</a>
    </div>
  </footer>
</div>

<style>
  .app {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .topbar {
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 0;
    z-index: 20;
  }

  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 62px;
    gap: 16px;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 800;
    font-size: 1.15rem;
  }

  .logo {
    font-size: 1.4rem;
  }

  nav {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
  }

  .nav-link {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 10px;
    font-weight: 600;
    color: var(--muted);
    transition: background 0.15s ease, color 0.15s ease;
  }

  .nav-link:hover {
    background: #f3f4f6;
    color: var(--text);
  }

  .nav-link.active {
    color: var(--accent);
    background: #fdeae6;
  }

  .badge {
    background: var(--accent);
    color: #fff;
    font-size: 0.72rem;
    font-weight: 700;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 999px;
    display: inline-grid;
    place-items: center;
  }

  .content {
    flex: 1;
    padding-top: 28px;
    padding-bottom: 48px;
  }

  .footer {
    border-top: 1px solid var(--border);
    background: var(--surface);
    padding: 20px 0;
    color: var(--muted);
    font-size: 0.88rem;
    text-align: center;
  }

  .footer a {
    color: var(--accent);
    font-weight: 600;
  }
</style>
 