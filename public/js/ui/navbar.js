/* ==========================================================================
   Sticky Glass Navigation, Bulletproof Scrollspy, Progress Bar & Mobile Drawer
   ========================================================================== */

export function initNavbar() {
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const progressBar = document.getElementById('scroll-progress');
  const desktopLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
  const drawerLinks = drawer ? Array.from(drawer.querySelectorAll('.nav-link')) : [];
  const allSectionLinks = [...desktopLinks, ...drawerLinks];

  const sectionIds = ['about', 'skills', 'experience', 'projects', 'education', 'credentials', 'contact'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  let clickLockUntil = 0;

  function setDrawerOpen(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    document.body.classList.toggle('drawer-open', open);
  }

  function setActiveSection(activeId) {
    allSectionLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('is-active', Boolean(activeId && target === activeId));
    });
  }

  allSectionLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const target = link.getAttribute('href')?.replace('#', '') || '';
      if (target) {
        setActiveSection(target);
        clickLockUntil = performance.now() + 750;
      }
      if (drawer && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  });

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const currentlyOpen = drawer.classList.contains('is-open');
      setDrawerOpen(!currentlyOpen);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 900 && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  }

  let ticking = false;
  function updateOnScroll() {
    ticking = false;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (performance.now() < clickLockUntil) return;

    const triggerY = Math.max(240, Math.round(window.innerHeight * 0.42));
    let currentId = '';

    for (const sec of sections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= triggerY && rect.bottom > 100) {
        currentId = sec.id;
      }
    }

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 36) {
      currentId = 'contact';
    }

    setActiveSection(currentId);
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateOnScroll);
      }
    },
    { passive: true }
  );
  updateOnScroll();
}
