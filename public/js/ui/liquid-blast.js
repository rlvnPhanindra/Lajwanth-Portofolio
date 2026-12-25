/* ==========================================================================
   Liquid Blast Engine (CSS + SVG Gooey Metaballs + Expanding Shockwave)
   - Triggered on interactive buttons, filter pills, navbar tabs, social chips,
     icon buttons, back-to-top, and the hero 3D portrait video trigger.
   - Color-matched automatically to WhatsApp, Gmail, and Dark/Light theme accents.
   - Exports triggerThemeLiquidWave(x, y) for the View-Transition theme wipe.
   ========================================================================== */

const INTERACTIVE_SELECTOR = [
  '.btn',
  '.filter-pill',
  '.nav-link',
  '.social-chip',
  '.icon-btn',
  '.portrait-trigger',
  '.back-to-top'
].join(', ');

const MAX_CONCURRENT_BURSTS = 4;
let blastLayer = null;

function ensureLayer() {
  if (blastLayer && document.body.contains(blastLayer)) return blastLayer;

  // Inject isolated SVG goo filter once (zero blur applied to page content)
  if (!document.getElementById('liquid-goo-defs')) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.id = 'liquid-goo-defs';
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';
    svg.innerHTML = `
      <defs>
        <filter id="liquid-goo" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0
                    0 1 0 0 0
                    0 0 1 0 0
                    0 0 0 20 -8"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
    `;
    document.body.appendChild(svg);
  }

  blastLayer = document.createElement('div');
  blastLayer.className = 'liquid-blast-layer';
  blastLayer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(blastLayer);
  return blastLayer;
}

function getPaletteForTarget(target) {
  if (target.closest('.btn--whatsapp')) {
    return {
      c1: '#25d366',
      c2: '#4ade80',
      c3: '#16a34a',
      ring: 'rgba(37, 211, 102, 0.72)'
    };
  }
  if (target.closest('.btn--gmail')) {
    return {
      c1: '#ea4335',
      c2: '#fb7185',
      c3: '#c5221f',
      ring: 'rgba(234, 67, 53, 0.72)'
    };
  }

  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  if (isLight) {
    return {
      c1: '#0f766e',
      c2: '#0284c7',
      c3: '#4f46e5',
      ring: 'rgba(15, 118, 110, 0.5)'
    };
  }
  return {
    c1: '#2dd4bf',
    c2: '#38bdf8',
    c3: '#818cf8',
    ring: 'rgba(45, 212, 191, 0.65)'
  };
}

export function spawnLiquidBlast(x, y, options = {}) {
  const layer = ensureLayer();

  // Keep DOM tiny if someone spam-clicks
  while (layer.children.length >= MAX_CONCURRENT_BURSTS) {
    layer.firstElementChild.remove();
  }

  const scale = options.scale || 1;
  const palette = options.palette || getPaletteForTarget(options.target || document.body);
  const dropCount = options.dropCount || (window.innerWidth < 768 ? 7 : 9);

  const burst = document.createElement('div');
  burst.className = 'liquid-burst';
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;
  burst.style.setProperty('--blast-scale', String(scale));
  burst.style.setProperty('--blast-ring', palette.ring);

  // Expanding translucent surface-tension shockwave ring
  const ring = document.createElement('span');
  ring.className = 'liquid-burst__ring';
  burst.appendChild(ring);

  // Gooey metaball droplet cluster
  const gooWrap = document.createElement('div');
  gooWrap.className = 'liquid-burst__goo';

  const core = document.createElement('span');
  core.className = 'liquid-burst__core';
  core.style.background = `radial-gradient(circle, ${palette.c1} 0%, ${palette.c2} 100%)`;
  gooWrap.appendChild(core);

  const colors = [palette.c1, palette.c2, palette.c3];
  for (let i = 0; i < dropCount; i += 1) {
    const drop = document.createElement('span');
    drop.className = 'liquid-burst__drop';

    const baseAngle = (i / dropCount) * Math.PI * 2;
    const angle = baseAngle + (Math.random() - 0.5) * 0.42;
    const dist = (30 + Math.random() * 32) * scale;
    const size = (8 + Math.random() * 9) * (scale > 1.2 ? 1.18 : 1);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const delay = Math.random() * 35;

    drop.style.width = `${size.toFixed(1)}px`;
    drop.style.height = `${size.toFixed(1)}px`;
    drop.style.background = colors[i % colors.length];
    drop.style.setProperty('--dx', `${dx.toFixed(1)}px`);
    drop.style.setProperty('--dy', `${dy.toFixed(1)}px`);
    drop.style.setProperty('--drop-delay', `${delay.toFixed(0)}ms`);

    gooWrap.appendChild(drop);
  }

  burst.appendChild(gooWrap);
  layer.appendChild(burst);

  // Trigger CSS transition on next frame for smooth 60fps launch
  requestAnimationFrame(() => {
    burst.classList.add('is-active');
  });

  setTimeout(() => {
    burst.remove();
  }, 720);
}

export function triggerThemeLiquidWave(x, y, nextTheme) {
  const layer = ensureLayer();
  const isLight = nextTheme === 'light';
  const maxR = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const wave = document.createElement('span');
  wave.className = 'liquid-theme-wave';
  wave.style.left = `${x}px`;
  wave.style.top = `${y}px`;
  wave.style.setProperty('--wave-size', `${Math.ceil(maxR * 2.1)}px`);
  wave.style.setProperty(
    '--wave-border',
    isLight ? 'rgba(15, 118, 110, 0.55)' : 'rgba(45, 212, 191, 0.65)'
  );
  wave.style.setProperty(
    '--wave-glow',
    isLight ? 'rgba(2, 132, 199, 0.22)' : 'rgba(56, 189, 248, 0.28)'
  );

  layer.appendChild(wave);
  requestAnimationFrame(() => {
    wave.classList.add('is-expanding');
  });

  setTimeout(() => {
    wave.remove();
  }, 760);
}

export function initLiquidBlast() {
  ensureLayer();

  document.addEventListener('pointerdown', (event) => {
    // Only primary click or touch tap
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const target = event.target.closest(INTERACTIVE_SELECTOR);
    if (!target || target.disabled) return;

    // Theme toggle uses its own dramatic full-screen liquid wave + mini splash
    if (target.id === 'theme-toggle') {
      spawnLiquidBlast(event.clientX, event.clientY, { target, scale: 1.15, dropCount: 10 });
      return;
    }

    // Hero 3D portrait video trigger gets a slightly larger celebratory burst
    if (target.id === 'hero-portrait-btn') {
      spawnLiquidBlast(event.clientX, event.clientY, { target, scale: 1.55, dropCount: 11 });
      return;
    }

    // Subtle crisp splash on nav tabs and compact icon buttons
    if (target.classList.contains('nav-link') || target.classList.contains('icon-btn')) {
      spawnLiquidBlast(event.clientX, event.clientY, { target, scale: 0.78, dropCount: 7 });
      return;
    }

    spawnLiquidBlast(event.clientX, event.clientY, { target, scale: 1.0, dropCount: 9 });
  }, { passive: true });

  // Keyboard accessibility support (Enter / Space)
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target.closest?.(INTERACTIVE_SELECTOR);
    if (!target || target.disabled) return;
    const rect = target.getBoundingClientRect();
    spawnLiquidBlast(rect.left + rect.width / 2, rect.top + rect.height / 2, {
      target,
      scale: target.id === 'hero-portrait-btn' ? 1.45 : 0.85,
      dropCount: 7
    });
  });
}
