(() => {
  'use strict';
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // 1. Header contrast state over blue hero
  const siteNav = document.querySelector('.nav');
  const hero = document.getElementById('exp-hero');
  if (siteNav && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      siteNav.classList.toggle('nav-over-contact', entry.isIntersecting);
    }, { threshold: 0.08 }).observe(hero);
  }

  // 2. Scroll reveal observer
  const reveals = [...document.querySelectorAll('.exp-reveal')];
  const revealIfVisible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 1.05 && r.bottom > -20) {
      el.classList.add('visible');
      return true;
    }
    return false;
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('visible'));
  } else {
    const revObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });
    reveals.forEach((el) => {
      if (!revealIfVisible(el)) revObs.observe(el);
    });
    window.addEventListener('hashchange', () => {
      requestAnimationFrame(() => reveals.forEach((el) => revealIfVisible(el)));
    });
  }

  // 3. Interactive Hero Variant Switcher (Control vs Variant B)
  const heroStates = {
    control: {
      cvr: '2.60%',
      cvrDelta: 'Baseline store CVR',
      atc: '9.1%',
      atcDelta: 'Baseline ATC rate',
      conf: '50%',
      confDelta: 'Control traffic split',
      scenario: 'Control A: Dense paragraph description & buried reviews below the fold',
      tag: 'Baseline Cohort',
      line: 'M10 92 L70 86 135 84 205 79 275 76 345 72 410 69',
      area: 'M10 92 L70 86 135 84 205 79 275 76 345 72 410 69 V102 H10 Z'
    },
    variant: {
      cvr: '3.42%',
      cvrDelta: '+31.5% illustrative lift',
      atc: '11.8%',
      atcDelta: '+2.7 pts ATC gain',
      conf: '98.4%',
      confDelta: 'Winner threshold met',
      scenario: 'Variant B: Scannable benefit bar, trust proof & sticky mobile ATC',
      tag: 'Illustrative Win',
      line: 'M10 92 L70 78 135 68 205 52 275 39 345 25 410 14',
      area: 'M10 92 L70 78 135 68 205 52 275 39 345 25 410 14 V102 H10 Z'
    }
  };
  const heroBtns = [...document.querySelectorAll('[data-hero-variant]')];
  const heroLine = document.getElementById('expHeroLine');
  const heroArea = document.getElementById('expHeroArea');
  const heroLab = document.querySelector('.exp-lab');
  // Briefly dim the changing values so the swap reads as an update, not a jump.
  const flashSwap = (el) => {
    if (!el) return;
    el.classList.add('is-swapping');
    clearTimeout(el._swapT);
    el._swapT = setTimeout(() => el.classList.remove('is-swapping'), 160);
  };
  const setText = (sel, txt) => {
    const el = document.querySelector(sel);
    if (el) el.textContent = txt;
  };
  heroBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.heroVariant;
      const cfg = heroStates[mode];
      if (!cfg) return;
      heroBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      setText('[data-lab-cvr]', cfg.cvr);
      setText('[data-lab-cvr-delta]', cfg.cvrDelta);
      setText('[data-lab-atc]', cfg.atc);
      setText('[data-lab-atc-delta]', cfg.atcDelta);
      setText('[data-lab-conf]', cfg.conf);
      setText('[data-lab-conf-delta]', cfg.confDelta);
      setText('[data-lab-scenario]', cfg.scenario);
      setText('[data-lab-tag]', cfg.tag);
      // Set both the attribute (Safari) and the CSS d property (animates in Chrome/Firefox).
      if (heroLine) { heroLine.setAttribute('d', cfg.line); heroLine.style.d = `path("${cfg.line}")`; }
      if (heroArea) { heroArea.setAttribute('d', cfg.area); heroArea.style.d = `path("${cfg.area}")`; }
      flashSwap(heroLab);
    });
  });

  // 4. Interactive A/B Testing Showcase Switcher
  const abCases = {
    pdp: {
      category: 'Product Page Experiment',
      title: 'Above-the-Fold Value & Proof Hierarchy',
      outcome: 'Primary Goal: Add-to-Cart Rate',
      hypothesis: 'Paid Meta shoppers decide within 5 seconds. Surfacing verified rating counts, scannable outcome bullets, and delivery ETAs directly above the ATC button cuts mobile hesitation.',
      ctrlCta: 'Plain Add to Cart',
      ctrlNote: 'Long paragraph copy above button; social proof buried below fold.',
      varCta: 'Sticky ATC + Benefit Badges',
      varNote: 'Scannable 3-bullet benefit bar, rating pill beside price, and persistent mobile CTA.',
      guardrail: 'Return rate & page LCP < 2.1s'
    },
    cart: {
      category: 'Slide-Out Cart Experiment',
      title: 'Free Shipping Meter & 1-Click Upsell Drawer',
      outcome: 'Primary Goal: Average Order Value',
      hypothesis: 'Showing real-time proximity to a free-shipping tier with paired low-friction add-ons inside an AJAX cart drawer increases units per transaction.',
      ctrlCta: 'Redirect to /cart Page',
      ctrlNote: 'Full page navigation breaks browsing momentum and hides cross-sells.',
      varCta: 'Progress Bar + 1-Tap Add',
      varNote: 'Instant slide drawer with live shipping threshold progress and express checkout.',
      guardrail: 'Cart-to-checkout initiation rate'
    },
    collection: {
      category: 'Collection Discovery Experiment',
      title: 'Benefit Filter Pills & Quick-Add Cards',
      outcome: 'Primary Goal: PDP Click-Through Rate',
      hypothesis: 'Letting first-time visitors filter collections by skin concern, size, or goal instead of generic tags reduces bounce on paid collection traffic.',
      ctrlCta: 'Sidebar Dropdown Filters',
      ctrlNote: 'Filters hidden inside modal menu on mobile with identical product tiles.',
      varCta: 'Horizontal Outcome Chips',
      varNote: 'Sticky 1-tap concern pills, clear bestseller tag, and quick variant swatch selector.',
      guardrail: 'Bounce rate on paid collection sessions'
    }
  };
  const abTabs = [...document.querySelectorAll('[data-ab-case]')];
  const abBoard = document.querySelector('.exp-ab-board');
  abTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cfg = abCases[tab.dataset.abCase];
      if (!cfg || tab.getAttribute('aria-pressed') === 'true') return;
      abTabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      flashSwap(abBoard);
      // In the mobile swipe row, bring the tapped tab fully into view without moving the page.
      const row = tab.parentElement;
      if (row && row.scrollWidth > row.clientWidth) {
        const r = row.getBoundingClientRect(), t = tab.getBoundingClientRect();
        row.scrollBy({ left: (t.left + t.width / 2) - (r.left + r.width / 2), behavior: 'smooth' });
      }
      setText('[data-ab-category]', cfg.category);
      setText('[data-ab-title]', cfg.title);
      setText('[data-ab-outcome]', cfg.outcome);
      setText('[data-ab-hypothesis]', cfg.hypothesis);
      setText('[data-ab-ctrl-cta]', cfg.ctrlCta);
      setText('[data-ab-ctrl-note]', cfg.ctrlNote);
      setText('[data-ab-var-cta]', cfg.varCta);
      setText('[data-ab-var-note]', cfg.varNote);
      setText('[data-ab-guardrail]', cfg.guardrail);
    });
  });

  // 5. Contact Form Modal & Direct FormSubmit / WhatsApp / Email Dispatch
  const CONTACT_CONFIG = {
    endpoint: 'https://formsubmit.co/ajax/blueslagtech@gmail.com',
    whatsappNumber: '919589642003',
    email: 'blueslagtech@gmail.com',
    subject: 'New Blueslag Experimentation & CRO Inquiry'
  };

  const normalizeWebsite = (raw) => {
    const value = (raw || '').trim();
    if (!value) return '';
    if (value.startsWith('@')) {
      const handle = value.slice(1).trim().replace(/^\/+/, '');
      return handle ? `https://instagram.com/${handle}` : '';
    }
    if (/^https?:\/\//i.test(value)) return value;
    return `https://${value.replace(/^\/+/, '')}`;
  };

  const validateField = (input) => {
    const name = input.getAttribute('name');
    const value = input.value.trim();
    if (name === 'name') return value.length >= 2 ? '' : 'Please enter your full name.';
    if (name === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? '' : 'Please enter a valid work email address.';
    if (name === 'phone' && value) {
      const digits = value.replace(/\D/g, '');
      return digits.length >= 7 && digits.length <= 15 ? '' : 'Please enter a valid WhatsApp or phone number.';
    }
    if (name === 'website' && value) {
      const normalized = normalizeWebsite(value);
      try {
        const parsed = new URL(normalized);
        if (parsed.hostname.includes('.')) {
          input.value = normalized;
          return '';
        }
      } catch (_) {}
      return 'Enter a valid website URL (e.g. yourstore.com) or @instagram.';
    }
    return '';
  };

  const buildBriefText = (data) => [
    'Hi Blueslag team, I would like a CRO & Experimentation audit.',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    data.phone ? `WhatsApp: ${data.phone}` : '',
    data.service ? `Service: ${data.service}` : '',
    data.website ? `Store / IG: ${data.website}` : ''
  ].filter(Boolean).join('\n');

  const getDirectUrls = (data) => {
    const text = buildBriefText(data);
    return {
      waHref: `https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`,
      mailHref: `mailto:${CONTACT_CONFIG.email}?subject=${encodeURIComponent(`${CONTACT_CONFIG.subject} — ${data.name}`)}&body=${encodeURIComponent(text)}`
    };
  };

  const bindContactForm = (form) => {
    if (!form || form.dataset.contactBound === '1') return;
    const shell = form.closest('.contact-form-shell');
    const submitBtn = form.querySelector('button[type="submit"]');
    if (!shell || !submitBtn) return;
    form.dataset.contactBound = '1';
    form.noValidate = true;

    const originalBtnHtml = submitBtn.innerHTML;
    const inputs = [...form.querySelectorAll('input[name]:not([name="_gotcha"]), select[name]')];
    inputs.forEach((input) => {
      const field = input.closest('.contact-field');
      if (!field) return;
      const errEl = document.createElement('span');
      errEl.className = 'contact-field-error';
      errEl.setAttribute('aria-live', 'polite');
      field.append(errEl);
      input.addEventListener('input', () => {
        field.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
        errEl.textContent = '';
      });
    });

    const statusBox = document.createElement('div');
    statusBox.className = 'contact-form-status';
    statusBox.hidden = true;
    form.querySelector('.contact-submit')?.before(statusBox);

    const successBox = document.createElement('div');
    successBox.className = 'contact-success';
    successBox.hidden = true;
    shell.append(successBox);

    const showSuccess = (data, deliveredViaApi) => {
      const { waHref, mailHref } = getDirectUrls(data);
      successBox.replaceChildren();
      const badge = document.createElement('div');
      badge.className = 'contact-success-badge';
      badge.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5 9.5 17 19 7.5"/></svg>';
      const title = document.createElement('h4');
      title.className = 'contact-success-title';
      title.textContent = deliveredViaApi ? `Thanks, ${data.name}!` : `Brief ready, ${data.name}!`;
      const copy = document.createElement('p');
      copy.className = 'contact-success-copy';
      copy.textContent = deliveredViaApi
        ? 'Your CRO audit inquiry has been sent to our team. We will get back shortly — or connect directly on WhatsApp.'
        : 'Tap WhatsApp or Email below to send your pre-filled CRO inquiry directly to our team.';
      const summary = document.createElement('div');
      summary.className = 'contact-success-summary';
      [
        ['Email', data.email],
        ['Service', data.service || 'Conversion Rate Optimization'],
        ['WhatsApp', data.phone],
        ['Website', data.website]
      ].filter(([, val]) => Boolean(val)).forEach(([k, v]) => {
        const row = document.createElement('div');
        row.className = 'contact-success-row';
        const s = document.createElement('span');
        s.textContent = k;
        const st = document.createElement('strong');
        st.textContent = v;
        row.append(s, st);
        summary.append(row);
      });
      const actions = document.createElement('div');
      actions.className = 'contact-success-actions';
      const waBtn = document.createElement('a');
      waBtn.className = 'btn';
      waBtn.style.background = '#024977';
      waBtn.href = waHref;
      waBtn.target = '_blank';
      waBtn.rel = 'noopener noreferrer';
      waBtn.textContent = 'Chat on WhatsApp ↗';
      const mailBtn = document.createElement('a');
      mailBtn.className = 'btn light';
      mailBtn.href = mailHref;
      mailBtn.textContent = 'Send via Email';
      actions.append(waBtn, mailBtn);
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'contact-reset-btn';
      resetBtn.textContent = 'Send another inquiry';
      resetBtn.addEventListener('click', () => {
        form.reset();
        statusBox.hidden = true;
        successBox.hidden = true;
        form.hidden = false;
      });
      successBox.append(badge, title, copy, summary, actions, resetBtn);
      form.hidden = true;
      successBox.hidden = false;
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      statusBox.hidden = true;
      const honeypot = form.querySelector('input[name="_gotcha"]');
      if (honeypot && honeypot.value.trim()) {
        showSuccess({ name: 'there', email: '' }, true);
        return;
      }
      let firstInvalid = null;
      inputs.forEach((input) => {
        const field = input.closest('.contact-field');
        const errEl = field?.querySelector('.contact-field-error');
        const msg = validateField(input);
        if (msg) {
          if (!firstInvalid) firstInvalid = input;
          field?.classList.add('is-invalid');
          input.setAttribute('aria-invalid', 'true');
          if (errEl) errEl.textContent = msg;
        }
      });
      if (firstInvalid) { firstInvalid.focus(); return; }

      const data = {
        name: form.elements.name?.value.trim() || '',
        email: form.elements.email?.value.trim() || '',
        phone: form.elements.phone?.value.trim() || '',
        service: form.elements.service?.value.trim() || 'Conversion Rate Optimization',
        website: normalizeWebsite(form.elements.website?.value || ''),
        source: 'Experimentation Page Popup Form'
      };
      if (window.location.protocol === 'file:') {
        showSuccess(data, false);
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending inquiry...';
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 9000);
      try {
        const res = await fetch(CONTACT_CONFIG.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            name: data.name,
            email: data.email,
            phone: data.phone || 'Not provided',
            service: data.service,
            website: data.website || 'Not provided',
            source: data.source,
            pageUrl: window.location.href,
            _subject: `${CONTACT_CONFIG.subject} (${data.name})`,
            _replyto: data.email,
            _template: 'table'
          }),
          signal: controller.signal
        });
        const json = await res.json().catch(() => null);
        if (res.ok && json?.success !== false && json?.success !== 'false') {
          showSuccess(data, true);
          return;
        }
        statusBox.textContent = 'Submission could not be completed automatically. Tap below to send directly:';
        const links = document.createElement('div');
        links.className = 'contact-form-status-actions';
        const { waHref, mailHref } = getDirectUrls(data);
        const w = document.createElement('a'); w.href = waHref; w.target = '_blank'; w.rel = 'noopener noreferrer'; w.textContent = 'Send via WhatsApp ↗';
        const m = document.createElement('a'); m.href = mailHref; m.textContent = 'Send via Email';
        links.append(w, m);
        statusBox.append(links);
        statusBox.hidden = false;
      } catch (_) {
        showSuccess(data, false);
      } finally {
        clearTimeout(timeoutId);
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    });
  };

  const modal = document.getElementById('contact-modal');
  if (modal) {
    const closeBtn = modal.querySelector('.contact-modal-close');
    const firstInput = modal.querySelector('#exp-modal-name');
    const serviceSelect = modal.querySelector('#exp-modal-service');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastTrigger = null;
    let closeTimer = 0;

    bindContactForm(modal.querySelector('.contact-form'));

    const openModal = (trigger) => {
      clearTimeout(closeTimer);
      lastTrigger = trigger || document.activeElement;
      if (trigger?.dataset?.service && serviceSelect) serviceSelect.value = trigger.dataset.service;
      if (document.body) { const portal = (document.getElementById('exp-portal') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'exp-portal', className: 'exp-page' }))); if (modal.parentElement !== portal) portal.append(modal); }
      modal.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => modal.classList.add('is-open'));
      if (firstInput) firstInput.focus({ preventScroll: true });
    };

    const closeModal = () => {
      modal.classList.remove('is-open');
      document.documentElement.style.overflow = '';
      clearTimeout(closeTimer);
      const finish = () => {
        modal.hidden = true;
        if (lastTrigger && typeof lastTrigger.focus === 'function' && lastTrigger.offsetParent !== null) {
          lastTrigger.focus({ preventScroll: true });
        }
      };
      if (reduce) finish();
      else closeTimer = setTimeout(finish, 260);
    };

    const getFocusable = () => [...modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')];
    document.addEventListener('click', (event) => {
      const trigger = event.target instanceof Element ? event.target.closest('[data-contact-popup-trigger]') : null;
      if (!trigger) return;
      openModal(trigger);
    });
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
    modal.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable.length) return;
      if (event.shiftKey && document.activeElement === focusable[0]) {
        event.preventDefault();
        focusable[focusable.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
        event.preventDefault();
        focusable[0].focus();
      }
    });
  }
})();
