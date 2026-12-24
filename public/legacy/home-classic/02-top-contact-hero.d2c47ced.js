  (() => {
    'use strict';
    const topContact = document.querySelector('.top-contact');
    const siteNav = document.querySelector('.nav');
    if (!topContact) return;

    // Keep nav transparent while top contact hero is in view
    if (siteNav && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        siteNav.classList.toggle('nav-over-contact', entry.isIntersecting);
      }).observe(topContact);
    }

    // Editable background particle coordinates: [x%, y%, sizePx]
    const particlePositions = [
      [7, 17, 5], [18, 69, 4], [27, 35, 6], [37, 82, 4], [46, 18, 3],
      [55, 60, 5], [64, 29, 4], [73, 76, 6], [82, 43, 3], [92, 15, 5],
      [14, 43, 3], [87, 88, 4], [4, 52, 3], [11, 91, 4], [22, 10, 3],
      [31, 58, 4], [41, 39, 3], [50, 91, 5], [59, 8, 4], [68, 51, 3],
      [77, 18, 5], [85, 65, 4], [96, 78, 3], [3, 30, 4], [24, 91, 3],
      [34, 13, 5], [44, 70, 4], [62, 87, 3], [71, 93, 4], [95, 38, 5]
    ];

    const particleLayer = topContact.querySelector('.contact-particles');
    const particles = [];
    if (particleLayer) {
      particlePositions.forEach(([x, y, size], index) => {
        const particle = document.createElement('span');
        particle.className = 'contact-particle';
        particle.style.setProperty('--particle-x', `${x}%`);
        particle.style.setProperty('--particle-y', `${y}%`);
        particle.style.setProperty('--particle-size', `${size}px`);
        particle.dataset.parallaxDepth = String((index % 4 + 1) * 3);
        particleLayer.append(particle);
        particles.push(particle);
      });
    }

    // Register GSAP intro & parallax animations (executed after GSAP loads)
    window.bsOnGsapReady = window.bsOnGsapReady || [];
    window.bsOnGsapReady.push(({ gsap, ScrollTrigger, isMobileViewport, finePointer }) => {
      const globeWrap = topContact.querySelector('.contact-globe-wrap');
      const globe = topContact.querySelector('.contact-globe');
      const gridLines = topContact.querySelector('.contact-grid-lines');
      const formShell = topContact.querySelector('.contact-form-shell');

      const ambientTweens = [
        gsap.to('.contact-blob--one', {
          xPercent: 26, yPercent: 14, rotation: 32, scaleX: 1.06, scaleY: .94,
          duration: 8.5, repeat: -1, yoyo: true, ease: 'sine.inOut'
        }),
        gsap.to('.contact-blob--two', {
          xPercent: -24, yPercent: -18, rotation: -28, scaleX: .94, scaleY: 1.06,
          duration: 10.5, repeat: -1, yoyo: true, ease: 'sine.inOut'
        })
      ];
      if (globe) ambientTweens.push(gsap.to(globe, { rotation: 360, duration: 28, repeat: -1, ease: 'none', transformOrigin: '50% 50%' }));
      const reverseOrbit = topContact.querySelector('.contact-globe-orbit--reverse');
      if (reverseOrbit) ambientTweens.push(gsap.to(reverseOrbit, { rotation: '+=360', duration: 19, repeat: -1, ease: 'none', transformOrigin: '50% 50%' }));

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
          ambientTweens.forEach((tween) => (entry.isIntersecting ? tween.play() : tween.pause()));
        }, { rootMargin: '120px 0px', threshold: 0 }).observe(topContact);
      }

      const intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      intro.from(topContact.querySelector('.contact-partner-badge'), { autoAlpha: 0, y: 18, duration: .55 })
        .from(topContact.querySelector('.top-contact-copy > .lead'), { autoAlpha: 0, y: 28, duration: .65 }, '-.28')
        .from(topContact.querySelectorAll('.contact-service'), { autoAlpha: 0, y: 26, scale: .96, stagger: .1, duration: .55 }, '-.42')
        .from(topContact.querySelectorAll('.contact-stat'), { autoAlpha: 0, y: 20, stagger: .08, duration: .45 }, '-.35');

      const formIntro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      if (formShell) {
        formIntro.from(
          formShell,
          isMobileViewport
            ? { autoAlpha: 0, y: 24, duration: .7, clearProps: 'transform' }
            : { autoAlpha: 0, x: 48, rotationY: -5, duration: .9, clearProps: 'transform' }
        )
          .from(formShell.querySelectorAll('.contact-field'), { autoAlpha: 0, y: 16, stagger: .065, duration: .42 }, '-.55');
      }

      const revealTimeline = (target, timeline) => {
        if (!target) return;
        const bounds = target.getBoundingClientRect();
        const isVisible = bounds.top < window.innerHeight * .92 && bounds.bottom > 0;
        if (isVisible) {
          timeline.play(0);
          return;
        }
        const play = () => timeline.play();
        ScrollTrigger.create({ trigger: target, start: 'top 82%', onEnter: play, onEnterBack: play, once: true, invalidateOnRefresh: true });
      };

      requestAnimationFrame(() => {
        revealTimeline(topContact, intro);
        revealTimeline(formShell, formIntro);
      });

      if (finePointer && globeWrap && gridLines) {
        const moveX = gsap.quickTo(globeWrap, 'x', { duration: .7, ease: 'power3.out' });
        const moveY = gsap.quickTo(globeWrap, 'y', { duration: .7, ease: 'power3.out' });
        const moveGridX = gsap.quickTo(gridLines, 'x', { duration: .9, ease: 'power3.out' });
        const moveGridY = gsap.quickTo(gridLines, 'y', { duration: .9, ease: 'power3.out' });
        const particleMoves = particles.map((particle) => ({
          x: gsap.quickTo(particle, 'x', { duration: .8, ease: 'power3.out' }),
          y: gsap.quickTo(particle, 'y', { duration: .8, ease: 'power3.out' }),
          depth: Number(particle.dataset.parallaxDepth)
        }));

        topContact.addEventListener('pointermove', (event) => {
          const bounds = topContact.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - .5;
          const y = (event.clientY - bounds.top) / bounds.height - .5;
          moveX(x * 34);
          moveY(y * 26);
          moveGridX(x * -12);
          moveGridY(y * -8);
          particleMoves.forEach(({ x: moveParticleX, y: moveParticleY, depth }) => {
            moveParticleX(x * depth);
            moveParticleY(y * depth);
          });
        }, { passive: true });

        topContact.addEventListener('pointerleave', () => {
          moveX(0); moveY(0); moveGridX(0); moveGridY(0);
          particleMoves.forEach(({ x: moveParticleX, y: moveParticleY }) => {
            moveParticleX(0);
            moveParticleY(0);
          });
        });
      }

      if (globeWrap) gsap.to(globeWrap, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: topContact, start: 'top top', end: 'bottom top', scrub: 1.2, invalidateOnRefresh: true } });
      if (gridLines) gsap.to(gridLines, { yPercent: -9, ease: 'none', scrollTrigger: { trigger: topContact, start: 'top top', end: 'bottom top', scrub: 1.6, invalidateOnRefresh: true } });
      particles.forEach((particle, index) => {
        gsap.to(particle, { yPercent: index % 2 === 0 ? -24 : 20, ease: 'none', scrollTrigger: { trigger: topContact, start: 'top top', end: 'bottom top', scrub: 1.4 + (index % 3) * .2, invalidateOnRefresh: true } });
      });
    });

    // Editable Contact Form Delivery Configuration (supports FormSubmit, Formspree, Web3Forms, or custom Webhook)
    const CONTACT_CONFIG = {
      endpoint: 'https://formsubmit.co/ajax/blueslagtech@gmail.com',
      web3formsKey: '',
      whatsappNumber: '919589642003',
      email: 'blueslagtech@gmail.com',
      subject: 'New Blueslag Growth Inquiry'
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
      if (name === 'name') {
        return value.length >= 2 ? '' : 'Please enter your full name.';
      }
      if (name === 'email') {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? '' : 'Please enter a valid work email address.';
      }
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
      `Hi Blueslag team, I'd like to schedule a growth meeting.`,
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      data.phone ? `WhatsApp: ${data.phone}` : '',
      data.service ? `Service: ${data.service}` : '',
      data.website ? `Store / IG: ${data.website}` : ''
    ].filter(Boolean).join('\n');

    const getDirectUrls = (data) => {
      const text = buildBriefText(data);
      const waHref = `https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
      const mailHref = `mailto:${CONTACT_CONFIG.email}?subject=${encodeURIComponent(`${CONTACT_CONFIG.subject} — ${data.name}`)}&body=${encodeURIComponent(text)}`;
      return { waHref, mailHref };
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
        let errorEl = field.querySelector('.contact-field-error');
        if (!errorEl) {
          errorEl = document.createElement('span');
          errorEl.className = 'contact-field-error';
          errorEl.setAttribute('aria-live', 'polite');
          field.append(errorEl);
        }
        const clearError = () => {
          field.classList.remove('is-invalid');
          input.removeAttribute('aria-invalid');
          errorEl.textContent = '';
        };
        input.addEventListener('input', clearError);
        input.addEventListener('change', clearError);
        input.addEventListener('blur', () => {
          if (!input.value.trim()) return;
          const message = validateField(input);
          if (message) {
            field.classList.add('is-invalid');
            input.setAttribute('aria-invalid', 'true');
            errorEl.textContent = message;
          }
        });
      });

      const statusBox = document.createElement('div');
      statusBox.className = 'contact-form-status';
      statusBox.setAttribute('role', 'status');
      statusBox.setAttribute('aria-live', 'polite');
      statusBox.hidden = true;
      form.querySelector('.contact-submit')?.before(statusBox);

      const successBox = document.createElement('div');
      successBox.className = 'contact-success';
      successBox.hidden = true;
      shell.append(successBox);

      const setLoading = (loading) => {
        submitBtn.disabled = loading;
        submitBtn.setAttribute('aria-busy', String(loading));
        if (loading) {
          submitBtn.innerHTML = '<span class="contact-btn-spinner" aria-hidden="true"></span> Sending inquiry...';
        } else {
          submitBtn.innerHTML = originalBtnHtml;
        }
      };

      const showErrorBanner = (message, data) => {
        statusBox.replaceChildren();
        statusBox.className = 'contact-form-status is-error';
        const textNode = document.createElement('div');
        textNode.textContent = message;
        statusBox.append(textNode);

        if (data) {
          const { waHref, mailHref } = getDirectUrls(data);
          const links = document.createElement('div');
          links.className = 'contact-form-status-actions';
          const waLink = document.createElement('a');
          waLink.href = waHref;
          waLink.target = '_blank';
          waLink.rel = 'noopener noreferrer';
          waLink.textContent = 'Send via WhatsApp ↗';
          const mailLink = document.createElement('a');
          mailLink.href = mailHref;
          mailLink.textContent = 'Send via Email';
          links.append(waLink, mailLink);
          statusBox.append(links);
        }
        statusBox.hidden = false;
      };

      const showSuccess = (data, deliveredViaApi) => {
        const { waHref, mailHref } = getDirectUrls(data);
        successBox.replaceChildren();

        const badge = document.createElement('div');
        badge.className = 'contact-success-badge';
        badge.setAttribute('aria-hidden', 'true');
        badge.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5 9.5 17 19 7.5"/></svg>';

        const title = document.createElement('h4');
        title.className = 'contact-success-title';
        title.textContent = deliveredViaApi
          ? `Thanks, ${data.name}!`
          : `Brief ready, ${data.name}!`;

        const copy = document.createElement('p');
        copy.className = 'contact-success-copy';
        copy.textContent = deliveredViaApi
          ? 'Your growth brief has been sent to our team. We will get back to you shortly — or connect right away on WhatsApp.'
          : 'Tap WhatsApp or Email below to send your pre-filled growth brief directly to our team.';

        const summary = document.createElement('div');
        summary.className = 'contact-success-summary';
        [
          ['Email', data.email],
          ['Service', data.service || 'General Growth Consultation'],
          ['WhatsApp', data.phone],
          ['Website', data.website]
        ].filter(([, val]) => Boolean(val)).forEach(([label, val]) => {
          const row = document.createElement('div');
          row.className = 'contact-success-row';
          const labelSpan = document.createElement('span');
          labelSpan.textContent = label;
          const valueStrong = document.createElement('strong');
          valueStrong.textContent = val;
          row.append(labelSpan, valueStrong);
          summary.append(row);
        });

        const actions = document.createElement('div');
        actions.className = 'contact-success-actions';
        const waBtn = document.createElement('a');
        waBtn.className = 'btn contact-wa-link';
        waBtn.href = waHref;
        waBtn.target = '_blank';
        waBtn.rel = 'noopener noreferrer';
        waBtn.textContent = 'Chat on WhatsApp ↗';
        const mailBtn = document.createElement('a');
        mailBtn.className = 'btn light contact-mail-link';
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
          const firstField = form.querySelector('input[name="name"]');
          if (firstField) firstField.focus();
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
          const errorEl = field?.querySelector('.contact-field-error');
          const message = validateField(input);
          if (message) {
            if (!firstInvalid) firstInvalid = input;
            field?.classList.add('is-invalid');
            input.setAttribute('aria-invalid', 'true');
            if (errorEl) errorEl.textContent = message;
          } else {
            field?.classList.remove('is-invalid');
            input.removeAttribute('aria-invalid');
            if (errorEl) errorEl.textContent = '';
          }
        });

        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        const data = {
          name: form.elements.name?.value.trim() || '',
          email: form.elements.email?.value.trim() || '',
          phone: form.elements.phone?.value.trim() || '',
          service: form.elements.service?.value.trim() || '',
          website: normalizeWebsite(form.elements.website?.value || ''),
          source: form.closest('#contact-modal') ? 'Campaign Popup Form' : 'Hero Contact Form'
        };

        const activeEndpoint = CONTACT_CONFIG.web3formsKey
          ? 'https://api.web3forms.com/submit'
          : (form.dataset.endpoint || CONTACT_CONFIG.endpoint || '').trim();

        if (!activeEndpoint || window.location.protocol === 'file:') {
          if (window.location.protocol === 'file:') {
            console.info('Blueslag contact form: AJAX submission skipped on file:// preview; showing direct WhatsApp/Email dispatch.');
          }
          showSuccess(data, false);
          return;
        }

        setLoading(true);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 9000);
        try {
          const payload = {
            name: data.name,
            email: data.email,
            phone: data.phone || 'Not provided',
            service: data.service || 'Not specified',
            website: data.website || 'Not provided',
            source: data.source,
            pageUrl: window.location.href,
            _subject: `${CONTACT_CONFIG.subject} (${data.name})`,
            _replyto: data.email,
            _template: 'table'
          };
          if (CONTACT_CONFIG.web3formsKey) payload.access_key = CONTACT_CONFIG.web3formsKey;

          const response = await fetch(activeEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(payload),
            signal: controller.signal
          });

          let result = null;
          try { result = await response.json(); } catch (_) {}

          const needsFormSubmitActivation = Boolean(
            result && typeof result.message === 'string' && /activat/i.test(result.message)
          );
          if (needsFormSubmitActivation) {
            console.info('FormSubmit activation required for', CONTACT_CONFIG.email, '- check inbox or set your custom webhook endpoint in CONTACT_CONFIG.');
            showSuccess(data, false);
            return;
          }

          if (response.ok && result?.success !== false && result?.success !== 'false') {
            showSuccess(data, true);
            return;
          }

          showErrorBanner('Submission could not be completed automatically. Please try again or send directly:', data);
        } catch (err) {
          console.info('Contact form network fallback:', err?.message || err);
          showErrorBanner('Connection interrupted. Please retry or send your brief directly below:', data);
        } finally {
          clearTimeout(timeoutId);
          setLoading(false);
        }
      });
    };

    const initContactForms = () => {
      document.querySelectorAll('.contact-form').forEach(bindContactForm);
    };

    initContactForms();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initContactForms);
    }
    document.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('[data-contact-popup-trigger]')) {
        initContactForms();
      }
    });
  })();
