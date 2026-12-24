  (() => {
    'use strict';
    const hero = document.querySelector('#home');
    if (!hero) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const orbitField = hero.querySelector('.hero-orbit-field');
    const serviceViewport = hero.querySelector('.hero-service-viewport');
    const serviceFlow = hero.querySelector('.hero-service-flow');

    // Editable inline icon set
    const iconSvgs = {
      design: '<svg viewBox="0 0 24 24"><path d="M4 20h4l11-11-4-4L4 16z"/><path d="m13.5 6.5 4 4M4 16v4h4"/></svg>',
      creative: '<svg viewBox="0 0 24 24"><path d="m4 13 12-5v10L4 13Z"/><path d="M16 10.5h3.5M16 15.5h3.5M7 14.5 8.5 20"/></svg>',
      performance: '<svg viewBox="0 0 24 24"><path d="M5 20v-7M10 20V8M15 20V4M20 20v-10"/></svg>',
      search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
      cro: '<svg viewBox="0 0 24 24"><path d="M3 5h18l-7 8v5l-4 2v-7z"/></svg>',
      sparkles: '<svg viewBox="0 0 24 24"><path d="m12 2 1.5 5.5L19 9l-5.5 1.5L12 16l-1.5-5.5L5 9l5.5-1.5zM19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7z"/></svg>',
      settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a8 8 0 0 0-1.8-1L14.4 3h-4.8l-.4 3.1a8 8 0 0 0-1.8 1l-2.4-1-2 3.4L5.1 11a7 7 0 0 0 0 2L3 14.5l2 3.4 2.4-1a8 8 0 0 0 1.8 1l.4 3.1h4.8l.4-3.1a8 8 0 0 0 1.8-1l2.4 1 2-3.4-2.1-1.5a7 7 0 0 0 .1-1Z"/></svg>',
      growth: '<svg viewBox="0 0 24 24"><path d="m4 18 6-6 4 4 6-9"/><path d="M15 7h5v5"/></svg>',
      ugc: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="14" height="12" rx="2"/><path d="m17 10 4-2v8l-4-2z"/></svg>'
    };

    const populateIcon = (holder, item) => {
      holder.dataset.fallback = item.mark;
      holder.classList.add('has-graphic');
      if (item.slug) {
        const image = document.createElement('img');
        image.src = `https://cdn.simpleicons.org/${item.slug}/${item.color.slice(1)}`;
        image.alt = '';
        image.loading = 'eager';
        image.addEventListener('error', () => {
          image.remove();
          holder.classList.remove('has-graphic');
        });
        holder.append(image);
      } else {
        holder.innerHTML = iconSvgs[item.icon];
      }
    };

    // Editable 8 floating orbit nodes
    const orbitItems = [
      { name: 'Shopify', mark: 'S', color: '#014876', slug: 'shopify', x: 7, y: 17, dx: 13, dy: 16, r: -4, side: 'left', line: -8 },
      { name: 'Meta Ads', mark: 'M', color: '#0866FF', slug: 'meta', x: 18, y: 34, dx: -14, dy: 13, r: 4, side: 'left', line: 10 },
      { name: 'Analytics', mark: 'A', color: '#025B95', icon: 'performance', x: 5, y: 53, dx: 16, dy: -12, r: -3, side: 'left', line: 5 },
      { name: 'Google Ads', mark: 'G', color: '#4285F4', slug: 'googleads', x: 86, y: 15, dx: -13, dy: 15, r: 4, side: 'right', line: 8 },
      { name: 'SEO', mark: 'SEO', color: '#014876', icon: 'search', x: 93, y: 34, dx: -16, dy: -11, r: -4, side: 'right', line: -5 },
      { name: 'CRO', mark: 'CRO', color: '#EC6485', icon: 'performance', x: 90, y: 52, dx: 13, dy: 14, r: 3, side: 'right', line: -9 },
      { name: 'UGC', mark: 'UGC', color: '#E7A24B', icon: 'ugc', x: 12, y: 83, dx: 15, dy: -13, r: -4, side: 'left', line: -12 },
      { name: 'AI Creative', mark: 'AI', color: '#025B95', icon: 'sparkles', x: 86, y: 84, dx: -14, dy: -15, r: 4, side: 'right', line: 11 }
    ];

    if (orbitField) {
      orbitItems.forEach((item, index) => {
        const node = document.createElement('span');
        node.className = 'hero-orbit-node';
        node.dataset.side = item.side;
        node.style.setProperty('--node-x', `${item.x}%`);
        node.style.setProperty('--node-y', `${item.y}%`);
        node.style.setProperty('--node-color', item.color);
        node.style.setProperty('--node-drift-x', `${item.dx * 1.65}px`);
        node.style.setProperty('--node-drift-y', `${item.dy * 1.5}px`);
        node.style.setProperty('--node-drift-x2', `${-item.dy * 1.8}px`);
        node.style.setProperty('--node-drift-y2', `${item.dx * 1.65}px`);
        node.style.setProperty('--node-drift-x3', `${-item.dx * 1.35}px`);
        node.style.setProperty('--node-drift-y3', `${-item.dy * 1.7}px`);
        node.style.setProperty('--node-rotate', `${item.r}deg`);
        node.style.setProperty('--line-angle', `${item.line}deg`);
        node.style.setProperty('--node-duration', `${16 + (index % 5) * 2.4}s`);
        node.style.setProperty('--node-delay', `${-index * 1.37}s`);

        const icon = document.createElement('span');
        icon.className = 'hero-orbit-icon';
        populateIcon(icon, item);

        const label = document.createElement('span');
        label.className = 'hero-orbit-label';
        label.textContent = item.name;

        node.append(icon, label);
        orbitField.append(node);
      });
    }

    // Editable 10-step service rail cards
    const services = [
      { name: 'Shopify Development', mark: 'S', color: '#014876', slug: 'shopify' },
      { name: 'UI/UX Design', mark: 'UI', color: '#2563EB', icon: 'design' },
      { name: 'Creative Ads', mark: 'CA', color: '#F9734D', icon: 'creative' },
      { name: 'Meta Ads', mark: 'M', color: '#0866FF', slug: 'meta' },
      { name: 'Performance Marketing', mark: 'PM', color: '#025B95', icon: 'performance' },
      { name: 'SEO', mark: 'SEO', color: '#014876', icon: 'search' },
      { name: 'CRO Optimization', mark: 'CRO', color: '#EC6485', icon: 'cro' },
      { name: 'AI Content & UGC', mark: 'AI', color: '#E6A93B', icon: 'sparkles' },
      { name: 'Store Maintenance', mark: 'SM', color: '#39A9CC', icon: 'settings' },
      { name: 'Analytics & Growth', mark: 'AG', color: '#025B95', icon: 'growth' }
    ];

    if (serviceFlow) {
      services.forEach((service, index) => {
        const card = document.createElement('li');
        card.className = 'hero-service-card';
        card.style.setProperty('--card-accent', service.color);
        card.style.setProperty('--service-delay', `${index * 55}ms`);

        const number = document.createElement('span');
        number.className = 'hero-service-number';
        number.textContent = String(index + 1);

        const icon = document.createElement('span');
        icon.className = 'hero-service-icon';
        populateIcon(icon, service);

        const name = document.createElement('span');
        name.className = 'hero-service-name';
        name.textContent = service.name;

        card.append(number, icon, name);

        if (index < services.length - 1) {
          const connector = document.createElement('span');
          connector.className = 'hero-service-connector';
          connector.setAttribute('aria-hidden', 'true');
          connector.style.setProperty('--connector-progress', '0');
          card.append(connector);
        }

        serviceFlow.append(card);
      });
    }

    // Character scatter reveal on hero H1
    const heroHeading = hero.querySelector('.hero-copy h1');
    if (heroHeading) {
      heroHeading.dataset.scatterReady = 'true';
      const accessibleText = heroHeading.textContent;
      const walker = document.createTreeWalker(heroHeading, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);

      textNodes.forEach((node) => {
        const fragment = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).filter(Boolean).forEach((token) => {
          if (/^\s+$/.test(token)) {
            fragment.append(document.createTextNode(' '));
            return;
          }
          const word = document.createElement('span');
          word.className = 'hero-heading-word';
          word.setAttribute('aria-hidden', 'true');
          [...token].forEach((character) => {
            const characterNode = document.createElement('span');
            characterNode.className = 'hero-heading-char';
            characterNode.textContent = character;
            word.append(characterNode);
          });
          fragment.append(word);
        });
        node.replaceWith(fragment);
      });
      heroHeading.setAttribute('aria-label', accessibleText);

      if (!reduceMotion) {
        const characters = [...heroHeading.querySelectorAll('.hero-heading-char')];
        characters.forEach((character, index) => {
          const angle = (index * 137.5 % 360) * Math.PI / 180;
          const distance = 58 + (index % 6) * 14;
          character.style.setProperty('--scatter-x', `${Math.cos(angle) * distance}px`);
          character.style.setProperty('--scatter-y', `${Math.sin(angle) * distance}px`);
          character.style.setProperty('--scatter-rotation', `${((index % 9) - 4) * 12}deg`);
          character.style.setProperty('--scatter-scale', String(.56 + (index % 5) * .07));
          character.style.setProperty('--scatter-delay', `${(index * 7 % characters.length) * 14}ms`);
        });
        heroHeading.style.setProperty('--scatter-duration', '0s');
        heroHeading.classList.add('hero-scatter-ready');

        const activateScatter = () => {
          heroHeading.style.setProperty('--scatter-duration', '1.15s');
          void heroHeading.offsetWidth;
          heroHeading.classList.add('hero-scatter-active');
        };
        if ('IntersectionObserver' in window) {
          let scatterFrame = 0;
          new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(scatterFrame);
            if (!entry.isIntersecting) {
              heroHeading.classList.remove('hero-scatter-active');
              return;
            }
            scatterFrame = requestAnimationFrame(activateScatter);
          }, { threshold: .25, rootMargin: '0px 0px -12% 0px' }).observe(heroHeading);
        } else {
          requestAnimationFrame(activateScatter);
        }
      }
    }

    // Fallback when GSAP is unavailable or reduced-motion is on
    window.bsOnGsapFallback = window.bsOnGsapFallback || [];
    window.bsOnGsapFallback.push(() => {
      if (!serviceFlow) return;
      serviceFlow.querySelectorAll('.hero-service-connector').forEach((connector) => {
        connector.style.setProperty('--connector-progress', '1');
      });
      if (!reduceMotion) {
        serviceFlow.classList.add('is-motion-ready');
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(([entry]) => {
            serviceFlow.classList.toggle('is-visible', entry.isIntersecting);
          }, { threshold: .2 }).observe(serviceFlow);
        } else {
          serviceFlow.classList.add('is-visible');
        }
      }
    });

    // GSAP rail animation & orbit parallax
    window.bsOnGsapReady = window.bsOnGsapReady || [];
    window.bsOnGsapReady.push(({ gsap, ScrollTrigger, isMobileViewport, finePointer }) => {
      if (serviceViewport && serviceFlow) {
        const serviceCards = [...serviceFlow.querySelectorAll('.hero-service-card')];
        const serviceConnectors = [...serviceFlow.querySelectorAll('.hero-service-connector')];

        if (isMobileViewport) {
          gsap.set(serviceCards, { autoAlpha: 0, y: 24, scale: .96 });
          gsap.set(serviceConnectors, { '--connector-progress': 1 });
          ScrollTrigger.create({
            trigger: serviceViewport,
            start: 'top 92%',
            once: true,
            onEnter: () => gsap.to(serviceCards, { autoAlpha: 1, y: 0, scale: 1, duration: .5, stagger: .05, ease: 'power2.out' })
          });
        } else {
          gsap.set(serviceCards, { autoAlpha: 0, y: 46, scale: .9, rotationX: 9, transformOrigin: '50% 100%' });
          gsap.set(serviceConnectors, { '--connector-progress': 0 });

          let lastActiveIndex = -1;
          let maxServiceScroll = Math.max(0, serviceViewport.scrollWidth - serviceViewport.clientWidth);
          const measureServiceScroll = () => {
            maxServiceScroll = Math.max(0, serviceViewport.scrollWidth - serviceViewport.clientWidth);
          };
          if ('ResizeObserver' in window) new ResizeObserver(measureServiceScroll).observe(serviceViewport);

          const updateActiveStep = (progress) => {
            const activeIndex = Math.min(serviceCards.length - 1, Math.floor(progress * serviceCards.length));
            if (activeIndex !== lastActiveIndex) {
              if (lastActiveIndex >= 0 && serviceCards[lastActiveIndex]) serviceCards[lastActiveIndex].classList.remove('is-process-active');
              if (serviceCards[activeIndex]) serviceCards[activeIndex].classList.add('is-process-active');
              lastActiveIndex = activeIndex;
            }
            if (maxServiceScroll > 0) serviceViewport.scrollLeft = maxServiceScroll * progress;
          };

          const processTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: serviceViewport,
              start: 'top 88%',
              end: 'top 36%',
              scrub: 1.1,
              invalidateOnRefresh: true,
              onUpdate: (self) => updateActiveStep(self.progress)
            }
          });

          serviceCards.forEach((card, index) => {
            const at = index * .62;
            processTimeline.to(card, { autoAlpha: 1, y: 0, scale: 1, rotationX: 0, duration: .8, ease: 'power2.out' }, at);
            if (serviceConnectors[index]) {
              processTimeline.to(serviceConnectors[index], { '--connector-progress': 1, duration: .38, ease: 'none' }, at + .48);
            }
          });
        }
      }

      if (orbitField) {
        if (finePointer) {
          const images = [...orbitField.querySelectorAll('.hero-orbit-icon img, .hero-orbit-icon svg')];
          let pointerFrame = 0;
          let pointerX = 0;
          let pointerY = 0;

          hero.addEventListener('pointermove', (event) => {
            const bounds = hero.getBoundingClientRect();
            pointerX = (event.clientX - bounds.left) / bounds.width - .5;
            pointerY = (event.clientY - bounds.top) / bounds.height - .5;
            if (pointerFrame) return;
            pointerFrame = requestAnimationFrame(() => {
              images.forEach((image, index) => {
                const depth = 4 + (index % 4) * 2;
                image.style.setProperty('--mouse-x', `${-pointerX * depth}px`);
                image.style.setProperty('--mouse-y', `${-pointerY * depth}px`);
              });
              pointerFrame = 0;
            });
          });

          hero.addEventListener('pointerleave', () => {
            if (pointerFrame) { cancelAnimationFrame(pointerFrame); pointerFrame = 0; }
            images.forEach((image) => {
              image.style.setProperty('--mouse-x', '0px');
              image.style.setProperty('--mouse-y', '0px');
            });
          });
        }

        const mobileFactor = isMobileViewport ? 0.36 : 1;
        orbitField.querySelectorAll('.hero-orbit-node').forEach((node, index) => {
          const item = orbitItems[index];
          const side = item.side === 'left' ? -1 : 1;
          const vertical = (item.y - 50) / 50;
          gsap.to(node, {
            x: side * (72 + (index % 3) * 18) * mobileFactor,
            y: vertical * (48 + (index % 4) * 15) * mobileFactor,
            rotation: item.r + (side * 13),
            scale: .88,
            opacity: .34,
            ease: 'none',
            scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
          });
        });
      }
    });
  })();
