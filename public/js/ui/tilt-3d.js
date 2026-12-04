/* ==========================================================================
   3D Card Tilt & Cursor-Following Spotlight Engine (Desktop Pointer Only)
   Automatically disables on touch devices, narrow viewports, or reduced motion.
   ========================================================================== */

function canAnimate3D() {
  return (
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !window.matchMedia('(pointer: coarse)').matches &&
    window.innerWidth >= 900
  );
}

export function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow || !canAnimate3D()) return;

  let targetX = -999;
  let targetY = -999;
  let rafPending = false;

  const update = () => {
    rafPending = false;
    glow.style.transform = `translate3d(${targetX - 220}px, ${targetY - 220}px, 0)`;
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      glow.classList.add('is-active');
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    glow.classList.remove('is-active');
  });
}

export function refreshTiltTargets() {
  const targets = document.querySelectorAll('.js-tilt');
  if (!canAnimate3D()) return;

  targets.forEach((el) => {
    if (el.dataset.tiltBound === 'true') return;
    el.dataset.tiltBound = 'true';

    const maxTilt = Number(el.dataset.tiltMax || 5);

    el.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const xRatio = (e.clientX - rect.left) / rect.width;
      const yRatio = (e.clientY - rect.top) / rect.height;

      const rotateY = (xRatio - 0.5) * maxTilt * 2;
      const rotateX = (0.5 - yRatio) * maxTilt * 2;

      el.style.setProperty('--shine-x', `${(xRatio * 100).toFixed(1)}%`);
      el.style.setProperty('--shine-y', `${(yRatio * 100).toFixed(1)}%`);
      el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}
