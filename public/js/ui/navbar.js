/* ==========================================================================
   Sticky Glass Navigation, HCL-Style Scroll Dock Morph, Sliding Active Pill,
   Bulletproof Scrollspy, Progress Bar & Mobile Drawer
   ========================================================================== */

export function initNavbar() {
  const header = document.getElementById('site-header');
  const hero = document.getElementById('hero');
  const navContainer = document.getElementById('primary-nav-links');
  const indicator = document.getElementById('nav-indicator');
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const progressBar = document.getElementById('scroll-progress');
  const desktopLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
  const drawerLinks = drawer ? Array.from(drawer.querySelectorAll('.nav-link')) : [];
  const allSectionLinks = [...desktopLinks, ...drawerLinks];

  const sectionIds = ['about', 'skills', 'experience', 'projects', 'education', 'credentials', 'contact'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  let clickLockUntil = 0;
  let currentActiveId = '';
  let isDocked = false;
  let syncTimer = null;

  function setDrawerOpen(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    document.body.classList.toggle('drawer-open', open);
  }

  function positionIndicator(instant = false) {
    if (!indicator || !navContainer || window.innerWidth < 900) {
      if (indicator) indicator.classList.remove('is-visible');
      return;
    }

    const activeLink = desktopLinks.find((l) => l.classList.contains('is-active'));
    if (!activeLink) {
      indicator.classList.remove('is-visible');
      return;
    }

    const x = activeLink.offsetLeft;
    const w = activeLink.offsetWidth;
    if (w <= 0) return;

    if (instant) {
      const prevTransition = indicator.style.transition;
      indicator.style.transition = 'none';
      indicator.style.transform = `translate3d(${x}px, 0, 0)`;
      indicator.style.width = `${w}px`;
      // Force reflow before restoring transition
      void indicator.offsetWidth;
      indicator.style.transition = prevTransition;
    } else {
      indicator.style.transform = `translate3d(${x}px, 0, 0)`;
      indicator.style.width = `${w}px`;
    }
    indicator.classList.add('is-visible');
  }

  function scheduleIndicatorResync() {
    positionIndicator();
    if (syncTimer) clearTimeout(syncTimer);
    // Keep indicator locked cleanly after CSS width/flex morph finishes (~400ms)
    syncTimer = setTimeout(() => {
      positionIndicator();
      syncTimer = null;
    }, 430);
    requestAnimationFrame(() => positionIndicator());
  }

  function setDockedState(nextDocked) {
    if (!header) return;
    if (window.innerWidth < 900) {
      if (isDocked) {
        isDocked = false;
        header.classList.remove('is-docked');
      }
      return;
    }
    if (nextDocked === isDocked) return;
    isDocked = nextDocked;
    header.classList.toggle('is-docked', isDocked);
    scheduleIndicatorResync();
  }

  function setActiveSection(activeId) {
    const changed = activeId !== currentActiveId;
    currentActiveId = activeId;
    allSectionLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('is-active', Boolean(activeId && target === activeId));
    });
    if (changed) {
      positionIndicator();
    }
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

  if (navContainer) {
    navContainer.addEventListener('transitionend', (e) => {
      if (e.target === navContainer || e.propertyName === 'flex-grow' || e.propertyName === 'max-width') {
        positionIndicator();
      }
    });
  }

  if (header) {
    header.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'max-width' || e.propertyName === 'height') {
        positionIndicator();
      }
    });
  }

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
  }

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 900 && drawer && drawer.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
    if (window.innerWidth < 900) {
      setDockedState(false);
    } else {
      const enterY = Math.max(260, hero ? hero.offsetHeight - 150 : 480);
      setDockedState(window.scrollY > enterY);
    }
    positionIndicator(true);
  });

  let ticking = false;
  function updateOnScroll() {
    ticking = false;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    // HCL-style morph: transition from full header to segmented glass dock past Hero (with hysteresis)
    const enterY = Math.max(260, hero ? hero.offsetHeight - 150 : 480);
    const exitY = Math.max(180, enterY - 65);
    if (window.scrollY > enterY) {
      setDockedState(true);
    } else if (window.scrollY < exitY) {
      setDockedState(false);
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
  // Ensure indicator aligns accurately after web fonts settle
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => positionIndicator(true)).catch(() => {});
  }
}
