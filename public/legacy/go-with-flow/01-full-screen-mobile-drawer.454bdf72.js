(() => {
  'use strict';
  const siteNav = document.querySelector('.nav');
  const menu = document.getElementById('menuToggle');
  const nav = document.getElementById('navlinks');

  const setMenuOpen = (isOpen) => {
    if (!menu || !nav) return;
    nav.classList.toggle('open', isOpen);
    menu.classList.toggle('is-open', isOpen);
    menu.setAttribute('aria-expanded', String(isOpen));
  };

  const desktopNavQuery = window.matchMedia('(min-width: 1121px)');
  const fineHoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  let dropCloseTimer = 0;

  const setDropOpen = (drop, isOpen) => {
    if (!drop) return;
    drop.classList.toggle('open', isOpen);
    const toggle = drop.querySelector(':scope > button');
    if (toggle) toggle.setAttribute('aria-expanded', String(isOpen));
  };

  const closeDrops = () => {
    if (dropCloseTimer) {
      clearTimeout(dropCloseTimer);
      dropCloseTimer = 0;
    }
    if (!siteNav) return;
    siteNav.querySelectorAll('.navdrop.open').forEach((drop) => setDropOpen(drop, false));
  };

  if (menu && nav) {
    menu.addEventListener('click', () => setMenuOpen(!nav.classList.contains('open')));
    nav.querySelectorAll('a, [data-contact-popup-trigger]').forEach((item) => {
      item.addEventListener('click', () => {
        setMenuOpen(false);
        closeDrops();
        if (item instanceof HTMLElement) item.blur();
      });
    });
  }

  document.querySelectorAll('.navdrop').forEach((drop) => {
    const button = drop.querySelector(':scope > button');
    const panel = drop.querySelector(':scope > .dropdown');
    if (!button) return;

    const keepOpen = () => {
      if (!desktopNavQuery.matches || !fineHoverQuery.matches) return;
      if (dropCloseTimer) {
        clearTimeout(dropCloseTimer);
        dropCloseTimer = 0;
      }
      setDropOpen(drop, true);
    };

    const scheduleClose = () => {
      if (!desktopNavQuery.matches || !fineHoverQuery.matches) return;
      if (dropCloseTimer) clearTimeout(dropCloseTimer);
      dropCloseTimer = setTimeout(() => {
        dropCloseTimer = 0;
        setDropOpen(drop, false);
      }, 220);
    };

    drop.addEventListener('pointerenter', keepOpen);
    drop.addEventListener('pointerleave', scheduleClose);
    if (panel) {
      panel.addEventListener('pointerenter', keepOpen);
      panel.addEventListener('pointerleave', scheduleClose);
    }

    button.addEventListener('click', () => {
      const willOpen = !drop.classList.contains('open');
      closeDrops();
      setDropOpen(drop, willOpen);
    });
  });

  if (siteNav) {
    document.addEventListener('click', (event) => {
      if (event.target instanceof Node && !siteNav.contains(event.target)) {
        setMenuOpen(false);
        closeDrops();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        closeDrops();
      }
    });
  }

  // Top scroll progress bar (GPU transform + cached scroll height)
  const progressBar = document.getElementById('progress');
  if (progressBar) {
    let tick = false;
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const updateMaxScroll = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    const renderProgress = () => {
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      progressBar.style.transform = `scaleX(${ratio})`;
      tick = false;
    };
    if ('ResizeObserver' in window) new ResizeObserver(updateMaxScroll).observe(document.documentElement);
    else window.addEventListener('resize', updateMaxScroll, { passive: true });
    window.addEventListener('load', updateMaxScroll, { once: true, passive: true });
    window.addEventListener('scroll', () => {
      if (!tick) {
        requestAnimationFrame(renderProgress);
        tick = true;
      }
    }, { passive: true });
    renderProgress();
  }
  // Smooth-scroll only on explicit user clicks of internal #section links
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented) return;
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  });


  /* bs-drawer-sync: keep header + page scroll in sync with the full-screen drawer */
  try {
    const dNav = document.querySelector('.nav');
    const dDrawer = document.getElementById('navlinks');
    if (dNav && dDrawer && typeof MutationObserver !== 'undefined') {
      const dSync = () => {
        const open = dDrawer.classList.contains('open');
        dNav.classList.toggle('menu-open', open);
        document.documentElement.classList.toggle('bs-menu-open', open);
        if (!open) dDrawer.querySelectorAll('.navdrop.open').forEach((d) => {
          d.classList.remove('open');
          const b = d.querySelector(':scope > button');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
      };
      new MutationObserver(dSync).observe(dDrawer, { attributes: true, attributeFilter: ['class'] });
      window.matchMedia('(min-width: 1121px)').addEventListener('change', (e) => {
        if (e.matches) { dDrawer.classList.remove('open'); dSync(); }
      });
      dSync();
    }
  } catch (_) {}
})();
