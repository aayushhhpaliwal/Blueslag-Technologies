(function () {
  'use strict';
  var sec = document.getElementById('idea-board');
  if (!sec || sec.dataset.ibReady === '1') return;
  sec.dataset.ibReady = '1';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = window.matchMedia('(max-width: 760px)');

  /* ---------- Part 1: the board ---------- */
  var board = sec.querySelector('#cr-ib-board');
  var items = board ? Array.prototype.slice.call(board.querySelectorAll('[data-ib-item]')) : [];
  var tidyBtn = sec.querySelector('[data-ib-tidy]');
  var hint = sec.querySelector('[data-ib-hint]');
  var z = 10;
  var front = function (it) { z += 1; it.style.setProperty('--z', String(z)); };
  var ping = function (it) { it.classList.remove('is-pinged'); void it.offsetWidth; it.classList.add('is-pinged'); };
  var resetOffsets = function (it) { it.style.setProperty('--dx', '0px'); it.style.setProperty('--dy', '0px'); };

  if (hint && !window.matchMedia('(pointer: fine)').matches) hint.textContent = 'Tap a card · tap a note';

  items.forEach(function (it) {
    var id = null, sx = 0, sy = 0, bx = 0, by = 0, moved = false, lim = null;
    it.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('button, .cr-ib-reply')) return;
      id = e.pointerId; moved = false; sx = e.clientX; sy = e.clientY;
      bx = parseFloat(it.style.getPropertyValue('--dx')) || 0;
      by = parseFloat(it.style.getPropertyValue('--dy')) || 0;
      var br = board.getBoundingClientRect(), ir = it.getBoundingClientRect();
      var mx = ir.width * 0.35, my = ir.height * 0.25;
      lim = { x0: br.left - ir.left - mx, x1: br.right - ir.right + mx, y0: br.top - ir.top - my, y1: br.bottom - ir.bottom + my };
      front(it);
      try { it.setPointerCapture(id); } catch (err) { /* ignore */ }
    });
    it.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      if (!moved) { moved = true; it.classList.add('is-dragging'); closeReplies(); }
      dx = Math.max(lim.x0, Math.min(lim.x1, dx));
      dy = Math.max(lim.y0, Math.min(lim.y1, dy));
      it.style.setProperty('--dx', (bx + dx).toFixed(1) + 'px');
      it.style.setProperty('--dy', (by + dy).toFixed(1) + 'px');
    });
    var end = function (e) {
      if (e.pointerId !== id) return;
      id = null;
      it.classList.remove('is-dragging');
      if (moved && hint) hint.textContent = 'Nice. Now shuffle it or tidy it up';
    };
    it.addEventListener('pointerup', end);
    it.addEventListener('pointercancel', end);
    it.addEventListener('click', function (e) {
      if (e.target.closest('button, .cr-ib-reply') || moved) { moved = false; return; }
      front(it); ping(it);
    });
  });

  /* prompt notes: tap for a studio reply */
  var closeReplies = function () {
    board.querySelectorAll('.cr-ib-reply').forEach(function (r) { r.remove(); });
    board.querySelectorAll('.cr-ib-note').forEach(function (n) { n.setAttribute('aria-expanded', 'false'); });
  };
  var replyTimer = 0;
  board.querySelectorAll('.cr-ib-note').forEach(function (note) {
    note.addEventListener('click', function () {
      var it = note.closest('[data-ib-item]');
      var wasOpen = note.getAttribute('aria-expanded') === 'true';
      clearTimeout(replyTimer);
      closeReplies();
      if (wasOpen) return;
      front(it); ping(it);
      note.setAttribute('aria-expanded', 'true');
      var rep = document.createElement('div');
      rep.className = 'cr-ib-reply';
      rep.setAttribute('role', 'status');
      var who = document.createElement('b'); who.textContent = 'Blueslag studio';
      var dots = document.createElement('span'); dots.className = 'cr-ib-dots'; dots.setAttribute('aria-hidden', 'true');
      dots.innerHTML = '<i></i><i></i><i></i>';
      rep.append(who, dots);
      rep.style.left = note.offsetLeft + 'px';
      rep.style.top = (note.offsetTop + note.offsetHeight + 10) + 'px';
      note.after(rep);
      replyTimer = setTimeout(function () {
        if (!rep.isConnected) return;
        dots.remove();
        rep.append(document.createTextNode(note.dataset.ibReply || 'On it.'));
      }, reduce ? 0 : 900);
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.cr-ib-note, .cr-ib-reply')) closeReplies();
  });

  /* tidy and shuffle */
  var clearLayout = function (it) { ['--x', '--y', '--w', '--r'].forEach(function (v) { it.style.removeProperty(v); }); };
  var setTidy = function (on) {
    if (tidyBtn) tidyBtn.setAttribute('aria-pressed', String(on));
    board.classList.toggle('is-tidy', on);
    closeReplies();
    items.forEach(function (it, i) {
      resetOffsets(it);
      if (!on) { clearLayout(it); return; }
      var x, y, w;
      if (narrow.matches) {
        if (i < 3) { w = 30; x = 2 + i * 33; y = 2; } else { w = 42; x = 4 + (i - 3) * 50; y = 46; }
      } else { w = 16; x = 1 + i * 17.6; y = 6; }
      it.style.setProperty('--x', String(x)); it.style.setProperty('--y', String(y));
      it.style.setProperty('--w', String(w)); it.style.setProperty('--r', '0');
    });
    // put cards in reading order: storefront first looks odd, so keep DOM order
  };
  if (tidyBtn) tidyBtn.addEventListener('click', function () {
    var on = tidyBtn.getAttribute('aria-pressed') !== 'true';
    setTidy(on);
    if (hint) hint.textContent = on ? 'All tidy. Hit shuffle for chaos' : 'Drag the cards · tap a note';
  });
  var shuffle = function () {
    setTidy(false);
    var bh = board.clientHeight || 1;
    var slots = items.map(function (_, i) { return i; });
    for (var i = slots.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = slots[i]; slots[i] = slots[j]; slots[j] = t; }
    items.forEach(function (it, i) {
      var w = parseFloat(getComputedStyle(it).getPropertyValue('--w')) || 18;
      var ih = it.offsetHeight / bh * 100;
      var span = Math.max(0, 100 - w);
      var x = narrow.matches
        ? (slots[i] % 2 ? 100 - w - Math.random() * 12 : Math.random() * 12)
        : slots[i] * span / Math.max(1, items.length - 1) + (Math.random() * 6 - 3);
      var y = narrow.matches
        ? (slots[i] < 3 ? Math.random() * 10 : 46 + Math.random() * 8) + (slots[i] === 4 ? 10 : 0)
        : Math.random() * Math.max(0, 82 - ih);
      it.style.setProperty('--x', Math.max(0, Math.min(span, x)).toFixed(1));
      it.style.setProperty('--y', Math.max(0, y).toFixed(1));
      it.style.setProperty('--r', (Math.random() * 18 - 9).toFixed(1));
      z += 1; it.style.setProperty('--z', String(z));
    });
    if (hint) hint.textContent = 'Shuffled. Drag them back into shape';
  };
  sec.querySelectorAll('[data-ib-shuffle]').forEach(function (b) { b.addEventListener('click', shuffle); });
  narrow.addEventListener && narrow.addEventListener('change', function () {
    var on = tidyBtn && tidyBtn.getAttribute('aria-pressed') === 'true';
    items.forEach(function (it) { clearLayout(it); resetOffsets(it); });
    if (on) setTidy(true);
  });

  /* ---------- Part 2: chaos to campaign ---------- */
  var canvas = sec.querySelector('#cr-ib-canvas');
  var chaos = sec.querySelector('.cr-ib-chaos');
  var steps = Array.prototype.slice.call(sec.querySelectorAll('[data-ib-step]'));
  var status = sec.querySelector('[data-ib-status]');
  var stickers = {};
  sec.querySelectorAll('.cr-ib-sticker').forEach(function (s) { stickers[s.dataset.s] = s; });
  // [x%, y%, rotate, scale, opacity] for each step
  var L = [{"sphere":[36,15,0,1,1],"star":[8,30,15,1,1],"flower":[50,24,-10,1,1],"scribble":[18,60,0,1,1],"note":[30,42,-8,1,1],"squiggle":[44,76,-20,1,1],"sticky":[76,16,8,1,1],"play":[9,86,0,1,1],"arrow":[50,48,40,1,1]},{"sticky":[9.7,17.7,0,0.78,1],"note":[27,17.7,0,0.58,1],"arrow":[44.3,17.7,0,0.66,1],"sphere":[9.7,41,0,0.85,1],"flower":[27,41,0,0.8,1],"star":[44.3,41,0,0.95,1],"play":[9.7,64.3,0,0.9,1],"scribble":[27,64.3,0,0.7,1],"squiggle":[44.3,64.3,0,0.7,1]},{"sticky":[67,50,-6,0.62,1],"play":[75,80,0,0.9,1],"note":[75,90,0,0.62,1],"squiggle":[90,58,-10,0.55,1],"star":[61,64,0,0.65,1],"flower":[89,82,10,0.5,1],"arrow":[46,36,30,0.9,1],"sphere":[26,26,0,0.4,0],"scribble":[26,62,0,0.4,0]},{"play":[7,90,0,0.9,1],"star":[18,84,0,0.8,1],"sphere":[28,74,0,0.8,1],"flower":[38,60,0,0.75,1],"sticky":[50,44,-4,0.7,1],"squiggle":[64,28,-10,0.6,1],"arrow":[84,10,-30,0.8,1],"note":[24,40,0,0.4,0],"scribble":[40,20,0,0.4,0]}];
  var STATUS = ['9 loose ideas on the board', 'Sorted: 3 hooks · 3 angles · 3 formats', 'Made: 1 reel, 3 hook cuts, 1 banner', 'Shipped: hook B wins. Scale it.'];
  var current = 0;
  var apply = function (n) {
    current = n;
    canvas.dataset.step = String(n);
    steps.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === n)); });
    if (status) status.textContent = STATUS[n];
    Object.keys(L[n]).forEach(function (k) {
      var s = stickers[k], v = L[n][k];
      if (!s) return;
      s.style.setProperty('--x', v[0]); s.style.setProperty('--y', v[1]); s.style.setProperty('--r', v[2]);
      s.style.setProperty('--s', v[3]); s.style.setProperty('--o', v[4]);
    });
  };
  var TICK = 3400, autoTimer = 0, userPicked = false;
  var stopAuto = function () { userPicked = true; clearInterval(autoTimer); autoTimer = 0; chaos.classList.remove('is-auto'); };
  var startAuto = function () {
    if (userPicked || reduce || autoTimer) return;
    chaos.classList.add('is-auto');
    chaos.style.setProperty('--ib-tick', TICK + 'ms');
    autoTimer = setInterval(function () { apply((current + 1) % steps.length); }, TICK);
  };
  var pauseAuto = function () { clearInterval(autoTimer); autoTimer = 0; chaos.classList.remove('is-auto'); };
  steps.forEach(function (b, i) {
    b.addEventListener('click', function () { stopAuto(); apply(i); });
    b.addEventListener('mouseenter', function () { if (window.matchMedia('(hover: hover)').matches) { stopAuto(); apply(i); } });
  });
  if (canvas && chaos) {
    apply(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) startAuto(); else pauseAuto(); });
      }, { threshold: 0.35 }).observe(chaos);
    }
  }

  /* ---------- reels play only while visible ---------- */
  var vids = Array.prototype.slice.call(sec.querySelectorAll('[data-ib-video]'));
  if ('IntersectionObserver' in window && !reduce) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { v.pause(); }
      });
    }, { threshold: 0.3 });
    vids.forEach(function (v) { v.muted = true; vio.observe(v); });
  }
})();
