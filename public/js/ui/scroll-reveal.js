/* ==========================================================================
   Staggered Scroll Reveal & Floating Back-to-Top Control
   ========================================================================== */

let revealObserver = null;

export function observeReveals() {
  const groups = document.querySelectorAll('.skills-grid, .projects-featured-grid, .projects-grid, .timeline, .credentials-grid, .about-grid');
  groups.forEach((group) => {
    const items = group.querySelectorAll('.reveal');
    items.forEach((el, idx) => {
      el.style.setProperty('--reveal-index', String(idx % 6));
    });
  });

  const eduItems = Array.from(document.querySelectorAll('.edu-timeline__item:not(.is-visible)'));
  eduItems.forEach((el, idx) => {
    el.style.setProperty('--edu-index', String(idx));
  });

  const targets = [
    ...Array.from(document.querySelectorAll('.reveal:not(.is-visible)')),
    ...eduItems
  ];
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
  }

  targets.forEach((el) => revealObserver.observe(el));
}

export function initEduTimelineProgress() {
  const timelines = Array.from(document.querySelectorAll('.edu-timeline'));
  if (!timelines.length) return;

  const updateProgress = () => {
    const vh = window.innerHeight || 900;
    const anchorY = vh * 0.68;
    timelines.forEach((timeline) => {
      const rect = timeline.getBoundingClientRect();
      const raw = (anchorY - rect.top) / Math.max(1, rect.height);
      const pct = Math.max(0, Math.min(1, raw)) * 100;
      timeline.style.setProperty('--edu-progress', `${pct.toFixed(1)}%`);
    });
  };

  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();
}

export function initScrollReveal() {
  observeReveals();
}

export function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  const updateVisibility = () => {
    btn.classList.toggle('is-visible', window.scrollY > 420);
  };

  window.addEventListener('scroll', updateVisibility, { passive: true });
  updateVisibility();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
