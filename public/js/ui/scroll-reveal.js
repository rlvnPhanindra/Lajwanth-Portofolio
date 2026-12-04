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

  const reveals = Array.from(document.querySelectorAll('.reveal:not(.is-visible)'));
  if (!reveals.length) return;

  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
    );
  }

  reveals.forEach((el) => revealObserver.observe(el));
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
