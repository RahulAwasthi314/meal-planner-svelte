import type { Action } from 'svelte/action';

type Handlers = Record<string, (event: CustomEvent) => void>;

/**
 * Svelte action that attaches listeners for custom (camelCase) DOM events.
 * This is the reliable way to handle Stencil component events, whose names
 * (e.g. `favoriteToggle`) are case-sensitive and not covered by Svelte's
 * built-in `on*` attributes.
 *
 * Usage: <recipe-card use:customEvents={{ favoriteToggle: fn, viewDetails: fn }} />
 */
export const customEvents: Action<HTMLElement, Handlers> = (node, handlers = {}) => {
  let current = handlers;

  const listeners: Record<string, EventListener> = {};

  function bind(map: Handlers) {
    for (const [name, fn] of Object.entries(map)) {
      const listener = ((e: Event) => fn(e as CustomEvent)) as EventListener;
      listeners[name] = listener;
      node.addEventListener(name, listener);
    }
  }

  function unbind() {
    for (const [name, listener] of Object.entries(listeners)) {
      node.removeEventListener(name, listener);
      delete listeners[name];
    }
  }

  bind(current);

  return {
    update(next: Handlers) {
      unbind();
      current = next;
      bind(current);
    },
    destroy() {
      unbind();
    }
  };
};
 