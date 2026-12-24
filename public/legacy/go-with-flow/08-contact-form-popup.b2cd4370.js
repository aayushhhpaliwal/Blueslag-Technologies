  (() => {
    'use strict';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

    // Contact form popup modal for "Build a campaign with us" & "Let's talk" CTAs
    const modal = document.getElementById('contact-modal');
    if (!modal) return;

    const closeButton = modal.querySelector('.contact-modal-close');
    const firstInput = modal.querySelector('#modal-contact-name');
    let lastFocused = null;
    let closeTimer = 0;

    const getFocusable = () => [...modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];

    const openModal = (trigger) => {
      clearTimeout(closeTimer);
      lastFocused = trigger || document.activeElement;
      if (document.body) { const portal = (document.getElementById('bs-portal') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'bs-portal', className: 'bs-page' }))); if (modal.parentElement !== portal) portal.append(modal); }
      modal.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => modal.classList.add('is-open'));
      if (firstInput) firstInput.focus({ preventScroll: true });
    };

    const closeModal = () => {
      modal.classList.remove('is-open');
      document.documentElement.style.overflow = '';
      clearTimeout(closeTimer);
      const finishClose = () => {
        modal.hidden = true;
        if (lastFocused && typeof lastFocused.focus === 'function' && lastFocused.offsetParent !== null) {
          lastFocused.focus({ preventScroll: true });
        }
      };
      if (reduceMotion) finishClose();
      else closeTimer = setTimeout(finishClose, 260);
    };

    document.addEventListener('click', (event) => {
      const trigger = event.target instanceof Element ? event.target.closest('[data-contact-popup-trigger]') : null;
      if (!trigger) return;
      openModal(trigger);
    });
    if (closeButton) closeButton.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
    modal.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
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
