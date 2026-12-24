  (() => {
    'use strict';
    const pmGallery = document.querySelector('.pm-gallery');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (pmGallery) {
      // Editable 3-column creative gallery data: [heightClass, altText, mediaUrl]
      const pmColumns = [
        { duration: 24, delay: -6, shots: [
            ['tall', 'Performance marketing campaign reel', 'https://cdn.shopify.com/videos/c/o/v/59f7492b994e4d6788cf05113440bad0.mp4'],
            ['short', 'One Mangalsutra every occasion creative', 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/One_Mangalsutra_Every_Occasion_From_everyday_wear_to_office_elegance_and_special_celebra_2.jpg?v=1796972476'],
            ['', 'Fresh fabrics lint remover D2C ad', 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Say_Goodbye_to_Lint_Hello_to_Fresh_Fabrics_Give_your_favourite_clothes_a_fresh_new_look_w.webp?v=1796972411'],
            ['tall', 'Activewear performance apparel campaign', 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Built_to_perform._Styled_to_stand_out._Your_outfit_should_match_your_ambition._From_intense_w.webp?v=1796972294']
          ]
        },
        { duration: 29, delay: -12, shots: [
            ['', 'One Mangalsutra office elegance creative', 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/One_Mangalsutra_Every_Occasion_From_everyday_wear_to_office_elegance_and_special_celebra_1.jpg?v=1796972474'],
            ['tall', 'D2C conversion video creative', 'https://cdn.shopify.com/videos/c/o/v/31f86e3b5ed84e55b28f4086e69d956f.mp4'],
            ['short', 'Smart cleaning D2C product ad', 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Let_Dirt_Meet_Its_Match_Cleaning_just_got_smarter_faster_and_easier_Introducing_the_Trian.webp?v=1796972337'],
            ['', 'Social performance creative card', 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/925366115_18137333362819684_1644344850241655847_n.webp?v=1796972001']
          ]
        },
        { duration: 22, delay: -9, shots: [
            ['short', 'One Mangalsutra special celebration ad', 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/One_Mangalsutra_Every_Occasion_From_everyday_wear_to_office_elegance_and_special_celebra.jpg?v=1796972473'],
            ['tall', 'Paid social performance reel ad', 'https://cdn.shopify.com/videos/c/o/v/90ba819384a048f393bc920bdaf7ff4c.mp4'],
            ['tall', 'Poshtik fresh grains D2C campaign', 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Your_Grains._Your_Choice._Your_Freshness_Pehle_order_phir_grinding_With_Poshtik_choos.webp?v=1796972242']
          ]
        }
      ];

      const isVideoUrl = (src) => /\.mp4(?:[?#]|$)/i.test(src);
      const createGalleryMedia = (alt, src) => {
        if (isVideoUrl(src)) {
          const video = document.createElement('video');
          video.src = src;
          video.muted = true;
          video.defaultMuted = true;
          video.loop = true;
          video.playsInline = true;
          video.preload = 'metadata';
          video.setAttribute('aria-label', alt);
          video.setAttribute('muted', '');
          video.setAttribute('playsinline', '');
          video.setAttribute('webkit-playsinline', '');
          return video;
        }
        const image = document.createElement('img');
        image.loading = 'lazy';
        image.decoding = 'async';
        image.alt = alt;
        image.src = src;
        return image;
      };

      pmColumns.forEach(({ duration, delay, shots }) => {
        const col = document.createElement('div');
        const track = document.createElement('div');
        const group = document.createElement('div');
        col.className = 'pm-gallery-col';
        track.className = 'pm-gallery-track';
        group.className = 'pm-gallery-group';
        track.style.setProperty('--duration', `${duration}s`);
        track.style.setProperty('--delay', `${delay}s`);

        shots.forEach(([size, alt, src]) => {
          const shot = document.createElement('div');
          shot.className = `pm-shot ${size}`.trim();
          shot.append(createGalleryMedia(alt, src));
          group.append(shot);
        });

        const clone = group.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('img').forEach((image) => { image.alt = ''; });
        clone.querySelectorAll('video').forEach((video) => {
          video.removeAttribute('aria-label');
          video.muted = true;
          video.defaultMuted = true;
          video.loop = true;
          video.playsInline = true;
        });
        track.append(group, clone);
        col.append(track);
        pmGallery.append(col);
      });

      const pmVideos = [...pmGallery.querySelectorAll('video')];
      const setPmVideosPlaying = (shouldPlay) => {
        pmVideos.forEach((video) => {
          if (shouldPlay && !reduceMotion) {
            const p = video.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } else {
            video.pause();
          }
        });
      };

      if (pmVideos.length) {
        if ('IntersectionObserver' in window) {
          const pmVideoObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => setPmVideosPlaying(entry.isIntersecting));
          }, { rootMargin: '160px 0px', threshold: 0.01 });
          pmVideoObserver.observe(pmGallery);
        } else {
          setPmVideosPlaying(true);
        }
      }
    }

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
