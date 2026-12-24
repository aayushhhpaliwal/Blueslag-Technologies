  (() => {
    'use strict';
    const calModal = document.getElementById('calendly-modal');
    if (!calModal) return;

    const closeBtn = calModal.querySelector('.calendly-modal-close');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastTrigger = null;
    let closeTimer = 0;

    const ensureCalendlyWidget = () => {
      const widget = calModal.querySelector('.calendly-inline-widget');
      if (widget && !widget.querySelector('iframe') && window.Calendly && typeof window.Calendly.initInlineWidget === 'function') {
        window.Calendly.initInlineWidget({
          url: widget.dataset.url || 'https://calendly.com/adityavaishnav/shopify',
          parentElement: widget
        });
      }
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    };

    const getFocusable = () => [...calModal.querySelectorAll('button:not([disabled]), [href], iframe, [tabindex]:not([tabindex="-1"])')];

    const openCalendlyModal = (trigger) => {
      clearTimeout(closeTimer);
      const activeContact = document.getElementById('contact-modal');
      if (activeContact && !activeContact.hidden) {
        activeContact.classList.remove('is-open');
        activeContact.hidden = true;
      }
      lastTrigger = trigger && !trigger.closest('#contact-modal') ? trigger : null;
      if (document.body) { const portal = (document.getElementById('bs-portal') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'bs-portal', className: 'bs-page' }))); if (calModal.parentElement !== portal) portal.append(calModal); }
      calModal.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        calModal.classList.add('is-open');
        ensureCalendlyWidget();
      });
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    };

    const closeCalendlyModal = () => {
      calModal.classList.remove('is-open');
      document.documentElement.style.overflow = '';
      clearTimeout(closeTimer);
      const finish = () => {
        calModal.hidden = true;
        if (lastTrigger && typeof lastTrigger.focus === 'function' && lastTrigger.offsetParent !== null) {
          lastTrigger.focus({ preventScroll: true });
        }
      };
      if (reduceMotion) finish();
      else closeTimer = setTimeout(finish, 260);
    };

    const calScript = calModal.querySelector('script[src*="assets.calendly.com"]');
    if (calScript) {
      calScript.addEventListener('load', () => {
        if (!calModal.hidden) ensureCalendlyWidget();
      });
    }

    document.addEventListener('click', (event) => {
      const trigger = event.target instanceof Element ? event.target.closest('[data-calendly-popup-trigger]') : null;
      if (!trigger) return;
      event.preventDefault();
      openCalendlyModal(trigger);
    });

    if (closeBtn) closeBtn.addEventListener('click', closeCalendlyModal);
    calModal.addEventListener('click', (event) => {
      if (event.target === calModal) closeCalendlyModal();
    });
    calModal.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeCalendlyModal();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  })();
