/* ==========================================================================
   Theme Switcher (System Default + Liquid Wave View-Transition Wipe)
   ========================================================================== */

import { triggerThemeLiquidWave } from './liquid-blast.js?v=20261225';

const STORAGE_KEY = 'portfolio_theme_override';

function getSystemTheme() {
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light';
  }
  return 'dark';
}

function getSavedOverride() {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const sunIcon = document.getElementById('theme-icon-sun');
  const moonIcon = document.getElementById('theme-icon-moon');
  if (!toggleBtn) return;

  function applyTheme(theme, persist = false) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', normalized);
    const isLight = normalized === 'light';
    toggleBtn.setAttribute('aria-pressed', String(isLight));
    toggleBtn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    if (sunIcon && moonIcon) {
      sunIcon.style.display = isLight ? 'none' : 'block';
      moonIcon.style.display = isLight ? 'block' : 'none';
    }
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, normalized);
      } catch {
        // Ignore storage errors in private browsing modes
      }
    }
  }

  // Clear legacy auto-persisted key from older versions so returning visitors get system default
  try {
    localStorage.removeItem('portfolio_theme');
  } catch {
    // Ignore storage errors
  }

  const initial = getSavedOverride() || getSystemTheme();
  applyTheme(initial, false);

  // Follow live OS/system theme changes when the user has not manually overridden
  if (window.matchMedia) {
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const handleSystemChange = (event) => {
      if (!getSavedOverride()) {
        applyTheme(event.matches ? 'light' : 'dark', false);
      }
    };
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', handleSystemChange);
    } else if (typeof media.addListener === 'function') {
      media.addListener(handleSystemChange);
    }
  }

  toggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || getSystemTheme();
    const next = current === 'dark' ? 'light' : 'dark';

    const rect = toggleBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy)
    );

    triggerThemeLiquidWave(cx, cy, next);

    if (typeof document.startViewTransition === 'function') {
      const transition = document.startViewTransition(() => {
        applyTheme(next, true);
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${cx}px ${cy}px)`,
                `circle(${Math.ceil(endRadius)}px at ${cx}px ${cy}px)`
              ]
            },
            {
              duration: 620,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)'
            }
          );
        })
        .catch(() => {
          applyTheme(next, true);
        });
    } else {
      applyTheme(next, true);
    }
  });
}
