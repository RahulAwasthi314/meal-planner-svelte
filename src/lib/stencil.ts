import { browser } from '$app/environment';

let registered = false;

// Comprehensive polyfill / guard for browser performance entries to prevent extension VM errors on undefined startTime
if (browser && typeof window !== 'undefined' && window.performance) {
  try {
    const sanitize = (list: any[]) => {
      if (!Array.isArray(list)) return [];
      return list.map((item) => {
        if (!item || typeof item !== 'object') {
          return { startTime: 0, duration: 0, entryType: 'mark', name: '' };
        }
        if (typeof item.startTime === 'undefined') {
          try {
            Object.defineProperty(item, 'startTime', { value: 0, writable: true, configurable: true });
          } catch {
            item.startTime = 0;
          }
        }
        return item;
      });
    };

    const origGetEntries = performance.getEntries;
    if (origGetEntries) {
      performance.getEntries = function () {
        try {
          return sanitize(origGetEntries.call(this));
        } catch {
          return [];
        }
      };
    }

    const origGetEntriesByType = performance.getEntriesByType;
    if (origGetEntriesByType) {
      performance.getEntriesByType = function (type: string) {
        try {
          return sanitize(origGetEntriesByType.call(this, type));
        } catch {
          return [];
        }
      };
    }

    const origGetEntriesByName = performance.getEntriesByName;
    if (origGetEntriesByName) {
      performance.getEntriesByName = function (name?: string, type?: string) {
        try {
          return sanitize(origGetEntriesByName.call(this, name as string, type as string));
        } catch {
          return [];
        }
      };
    }
  } catch {
    // Ignore if performance object is frozen
  }
}

/**
 * Registers the Stencil custom elements from the published npm package.
 * Safe to call multiple times; only runs once, in the browser.
 */
export async function registerRecipeComponents(): Promise<void> {
  if (!browser || registered) return;
  registered = true;
  await import('stencil-component-lib-rahulawasthi314/dist/components/recipe-card.js');
  await import('stencil-component-lib-rahulawasthi314/dist/components/recipe-search-bar.js');
  await import('stencil-component-lib-rahulawasthi314/dist/components/recipe-tag.js');

  // Inject shadow DOM styles into recipe-search-bar so search bar is on top and dropdowns are below
  if (typeof document !== 'undefined') {
    const applyStyles = () => {
      document.querySelectorAll('recipe-search-bar').forEach((el) => {
        if (el.shadowRoot && !el.shadowRoot.querySelector('style[data-layout-style]')) {
          const style = document.createElement('style');
          style.setAttribute('data-layout-style', 'true');
          style.textContent = `
            .bar {
              display: grid !important;
              grid-template-columns: 1fr auto !important;
              gap: 12px !important;
              background: #ffffff !important;
              padding: 16px !important;
              border-radius: 16px !important;
              box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06) !important;
            }

            .field {
              grid-column: 1 !important;
              grid-row: 1 !important;
              margin: 0 !important;
            }

            input {
              height: 46px !important;
              box-sizing: border-box !important;
            }

            .submit {
              grid-column: 2 !important;
              grid-row: 1 !important;
              background: var(--accent, #e8563f) !important;
              color: #ffffff !important;
              border: none !important;
              padding: 0 24px !important;
              border-radius: 10px !important;
              font-weight: 600 !important;
              font-size: 0.95rem !important;
              cursor: pointer !important;
              height: 46px !important;
              white-space: nowrap !important;
              transition: background 0.15s ease, transform 0.1s ease !important;
              box-shadow: 0 2px 6px rgba(232, 86, 63, 0.2) !important;
            }

            .submit:hover {
              background: #c8412c !important;
            }

            .filters {
              grid-column: 1 / -1 !important;
              grid-row: 2 !important;
              display: flex !important;
              gap: 12px !important;
              width: 100% !important;
            }
          `;
          el.shadowRoot.appendChild(style);
        }
      });
    };

    const observer = new MutationObserver(applyStyles);
    observer.observe(document.body, { childList: true, subtree: true });
    applyStyles();
  }
}