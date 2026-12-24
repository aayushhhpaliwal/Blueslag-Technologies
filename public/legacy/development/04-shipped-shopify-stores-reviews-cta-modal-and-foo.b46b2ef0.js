(() => {
  'use strict';
  // Editable Contact Form Delivery Configuration (FormSubmit AJAX; emails every inquiry)
  const CONTACT_CONFIG = {
    endpoint: 'https://formsubmit.co/ajax/blueslagtech@gmail.com',
    whatsappNumber: '919589642003',
    email: 'blueslagtech@gmail.com',
    subject: 'New Blueslag Shopify Inquiry'
  };

  const form = document.querySelector('#contact-modal .contact-form');
  if (!form || form.dataset.contactBound === '1') return;
  const shell = form.closest('.contact-form-shell');
  const submitBtn = form.querySelector('button[type="submit"]');
  if (!shell || !submitBtn) return;
  form.dataset.contactBound = '1';
  form.noValidate = true;
  const originalBtnHtml = submitBtn.innerHTML;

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
        if (new URL(normalized).hostname.includes('.')) {
          input.value = normalized;
          return '';
        }
      } catch (_) {}
      return 'Enter a valid store URL (e.g. yourstore.com).';
    }
    return '';
  };

  const buildBriefText = (data) => [
    "Hi Blueslag team, I'd like to discuss a Shopify project.",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    data.phone ? `WhatsApp: ${data.phone}` : '',
    data.service ? `Scope: ${data.service}` : '',
    data.website ? `Store: ${data.website}` : ''
  ].filter(Boolean).join('\n');

  const getDirectUrls = (data) => {
    const text = buildBriefText(data);
    return {
      waHref: `https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`,
      mailHref: `mailto:${CONTACT_CONFIG.email}?subject=${encodeURIComponent(`${CONTACT_CONFIG.subject} — ${data.name}`)}&body=${encodeURIComponent(text)}`
    };
  };

  const inputs = [...form.querySelectorAll('input[name]:not([name="_gotcha"]), select[name]')];
  inputs.forEach((input) => {
    const field = input.closest('.contact-field');
    if (!field) return;
    const errorEl = document.createElement('span');
    errorEl.className = 'contact-field-error';
    errorEl.setAttribute('aria-live', 'polite');
    field.append(errorEl);
    const clearError = () => {
      field.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      errorEl.textContent = '';
    };
    input.addEventListener('input', clearError);
    input.addEventListener('change', clearError);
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
    submitBtn.innerHTML = loading ? 'Sending brief...' : originalBtnHtml;
  };

  const makeLink = (href, text, className) => {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = text;
    if (className) link.className = className;
    if (href.startsWith('https://wa.me/')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    return link;
  };

  const showErrorBanner = (message, data) => {
    const { waHref, mailHref } = getDirectUrls(data);
    const text = document.createElement('div');
    text.textContent = message;
    const links = document.createElement('div');
    links.className = 'contact-form-status-actions';
    links.append(makeLink(waHref, 'Send via WhatsApp ↗'), makeLink(mailHref, 'Send via Email'));
    statusBox.replaceChildren(text, links);
    statusBox.hidden = false;
  };

  const showSuccess = (data, delivered) => {
    const { waHref, mailHref } = getDirectUrls(data);
    const title = document.createElement('h4');
    title.className = 'contact-success-title';
    title.textContent = delivered ? `Thanks, ${data.name}!` : `Brief ready, ${data.name}!`;
    const copy = document.createElement('p');
    copy.className = 'contact-success-copy';
    copy.textContent = delivered
      ? 'Your Shopify brief has been sent to our team. We will get back to you shortly, or connect right away on WhatsApp.'
      : 'Tap WhatsApp or Email below to send your pre-filled Shopify brief directly to our team.';
    const actions = document.createElement('div');
    actions.className = 'contact-success-actions';
    actions.append(
      makeLink(waHref, 'Chat on WhatsApp ↗', 'btn contact-wa-link'),
      makeLink(mailHref, 'Send via Email', 'btn contact-mail-link')
    );
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'contact-reset-btn';
    resetBtn.textContent = 'Send another inquiry';
    resetBtn.addEventListener('click', () => {
      form.reset();
      statusBox.hidden = true;
      successBox.hidden = true;
      form.hidden = false;
      form.querySelector('input[name="name"]')?.focus();
    });
    successBox.replaceChildren(title, copy, actions, resetBtn);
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
      field?.classList.toggle('is-invalid', Boolean(message));
      if (message) {
        if (!firstInvalid) firstInvalid = input;
        input.setAttribute('aria-invalid', 'true');
      } else {
        input.removeAttribute('aria-invalid');
      }
      if (errorEl) errorEl.textContent = message;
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
      website: normalizeWebsite(form.elements.website?.value || '')
    };

    if (!CONTACT_CONFIG.endpoint || window.location.protocol === 'file:') {
      showSuccess(data, false);
      return;
    }

    setLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch(CONTACT_CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone || 'Not provided',
          service: data.service || 'Not specified',
          website: data.website || 'Not provided',
          source: 'Shopify Page Popup Form',
          pageUrl: window.location.href,
          _subject: `${CONTACT_CONFIG.subject} (${data.name})`,
          _replyto: data.email,
          _template: 'table'
        }),
        signal: controller.signal
      });
      let result = null;
      try { result = await response.json(); } catch (_) {}
      if (result && typeof result.message === 'string' && /activat/i.test(result.message)) {
        console.info('FormSubmit activation required for', CONTACT_CONFIG.email, '- check that inbox for the activation email.');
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
})();
