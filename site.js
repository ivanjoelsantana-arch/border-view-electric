/* site.js: Border View Electric page behaviour. Runs after GSAP, ScrollTrigger, Lenis, SplitType and premium2.js. */
(function () {
  var D = document, root = D.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover = matchMedia('(hover:hover)').matches;
  var lenis = window.__lenis || null;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var $ = function (s, c) { return (c || D).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); };

  // ---------- hold scroll while the loader runs ----------
  if (!window.__bveReady && lenis) lenis.stop();
  function onReady(fn) { if (window.__bveReady) fn(); else D.addEventListener('bve:ready', fn, { once: true }); }
  onReady(function () { if (lenis) lenis.start(); if (hasGsap) ScrollTrigger.refresh(); });

  // ---------- nav ----------
  var top = $('#nav-wrap'), nav = $('#nav'), mbar = $('#mbar');
  function onScroll() {
    var y = window.scrollY;
    top.classList.toggle('scrolled', y > 40);
    nav.classList.toggle('solid', y > 40);
    if (mbar) mbar.classList.toggle('show', y > innerHeight * 0.8);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // anchor links glide with Lenis
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var t = id === '#top' ? 0 : $(id); if (t === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(t, { offset: -84, duration: 1.4 });
      else if (t === 0) scrollTo({ top: 0, behavior: 'smooth' });
      else t.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // ---------- generic "in view" observer for highlighters, visuals, switches ----------
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target;
      if (t.classList.contains('hl')) setTimeout(function () { t.classList.add('on'); }, 250);
      else t.classList.add(t.classList.contains('sw') ? 'on' : 'in');
      io.unobserve(t);
    });
  }, { rootMargin: '0px 0px -14% 0px', threshold: 0.2 });
  $$('.hl, .ob-vis, .sw').forEach(function (n) { io.observe(n); });

  // ---------- hero: circuit traces + cursor spotlight ----------
  (function circuit() {
    var cv = $('#circuit'); if (!cv) return;
    var ctx = cv.getContext('2d'), dim = D.createElement('canvas'), lit = D.createElement('canvas'), tmp = D.createElement('canvas');
    var W, H, dpr, traces = [], pulses = [], mx = -999, my = -999, tx, ty, visible = true, t0 = performance.now();
    var CELL = 30, YEL = '255,232,75';
    function build() {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = cv.clientWidth; H = cv.clientHeight;
      [cv, dim, lit, tmp].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; });
      traces = [];
      var cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL), n = Math.round((W * H) / 26000);
      var dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
      for (var k = 0; k < n; k++) {
        var gx = Math.floor(Math.random() * cols), gy = Math.floor(Math.random() * rows);
        var d = [0, 2, 4, 6][Math.floor(Math.random() * 4)], pts = [[gx * CELL, gy * CELL]], len = 4 + Math.floor(Math.random() * 12);
        for (var s = 0; s < len; s++) {
          if (Math.random() < 0.28) d = (d + (Math.random() < 0.5 ? 1 : 7)) % 8;
          var run = 1 + Math.floor(Math.random() * 3);
          gx += dirs[d][0] * run; gy += dirs[d][1] * run;
          pts.push([gx * CELL, gy * CELL]);
        }
        var L = 0; for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        traces.push({ p: pts, L: L });
      }
      paint(dim.getContext('2d'), 'rgba(150,165,235,0.10)', 'rgba(150,165,235,0.16)');
      paint(lit.getContext('2d'), 'rgba(' + YEL + ',0.85)', 'rgba(' + YEL + ',1)');
      pulses = [];
      for (var q = 0; q < Math.min(18, traces.length); q++) pulses.push(newPulse(Math.random()));
      tx = W * 0.72; ty = H * 0.45; if (mx < -900) { mx = tx; my = ty; }
    }
    function paint(c, line, via) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      c.lineWidth = 1.3; c.lineJoin = 'round'; c.strokeStyle = line; c.fillStyle = via;
      traces.forEach(function (t) {
        c.beginPath(); t.p.forEach(function (pt, i) { i ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1]); }); c.stroke();
        var e = t.p[t.p.length - 1], b = t.p[0];
        c.beginPath(); c.arc(e[0], e[1], 3, 0, 7); c.fill();
        c.beginPath(); c.arc(b[0], b[1], 2.2, 0, 7); c.stroke();
      });
    }
    function newPulse(at) { var t = traces[Math.floor(Math.random() * traces.length)]; return { t: t, d: (at || 0) * t.L, v: 70 + Math.random() * 120 }; }
    function pointAt(t, d) {
      for (var i = 1; i < t.p.length; i++) {
        var a = t.p[i - 1], b = t.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l];
        d -= l;
      }
      return t.p[t.p.length - 1];
    }
    var last = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible) { last = now; return; }
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!hover || mx < -900) { var tt = (now - t0) / 1000; tx = W * (0.68 + Math.sin(tt * 0.35) * 0.2); ty = H * (0.45 + Math.sin(tt * 0.53) * 0.25); }
      mx += (tx - mx) * 0.09; my += (ty - my) * 0.09;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(dim, 0, 0);
      // spotlight: bright traces masked by a soft radial
      var tc = tmp.getContext('2d'); tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = 'source-over';
      tc.clearRect(0, 0, tmp.width, tmp.height); tc.drawImage(lit, 0, 0);
      tc.globalCompositeOperation = 'destination-in';
      var R = Math.max(220, Math.min(W, H) * 0.34) * dpr, g = tc.createRadialGradient(mx * dpr, my * dpr, 0, mx * dpr, my * dpr, R);
      g.addColorStop(0, 'rgba(0,0,0,0.95)'); g.addColorStop(0.45, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      tc.fillStyle = g; tc.fillRect(0, 0, tmp.width, tmp.height);
      ctx.drawImage(tmp, 0, 0);
      // pulses of current travelling along the traces
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round';
      pulses.forEach(function (p, i) {
        if (!reduce) p.d += p.v * dt;
        if (p.d > p.t.L + 40) { pulses[i] = newPulse(0); return; }
        var head = pointAt(p.t, Math.min(p.d, p.t.L)), tail = pointAt(p.t, Math.max(0, p.d - 46));
        var gr = ctx.createLinearGradient(tail[0], tail[1], head[0], head[1]);
        gr.addColorStop(0, 'rgba(' + YEL + ',0)'); gr.addColorStop(1, 'rgba(' + YEL + ',0.9)');
        ctx.strokeStyle = gr; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(tail[0], tail[1]); ctx.lineTo(head[0], head[1]); ctx.stroke();
        if (p.d <= p.t.L) { ctx.fillStyle = 'rgba(' + YEL + ',1)'; ctx.shadowColor = 'rgba(' + YEL + ',1)'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(head[0], head[1], 2.2, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
      });
    }
    build(); requestAnimationFrame(frame);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 200); });
    var hero = $('.hero');
    hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = cv.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (mx < -900) { mx = tx; my = ty; } });
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(hero);
  })();

  // ---------- objections: index + rail + the bulb that lights up ----------
  (function objections() {
    var links = $$('[data-oi]'), obs = $$('[data-ob]'), fill = $('#oiFill'), list = $('.obj-list'), bulb = $('[data-bulb]');
    if (bulb) new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting) return; o.disconnect();
      bulb.classList.add('lit'); setTimeout(function () { bulb.classList.add('on'); }, 1500);
    }, { threshold: 0.6 }).observe(bulb);
    if (!list) return;
    function update() {
      var mid = innerHeight * 0.42, active = 0;
      obs.forEach(function (o, i) { if (o.getBoundingClientRect().top < mid) active = i; });
      links.forEach(function (l, i) { l.classList.toggle('on', i === active); });
      var r = list.getBoundingClientRect(), p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      if (fill) fill.style.transform = 'scaleY(' + p + ')';
    }
    addEventListener('scroll', update, { passive: true }); update();
  })();

  // ---------- call card: Calling... then Connected ----------
  (function callCard() {
    var card = $('[data-call]'); if (!card) return;
    var st = $('[data-state]', card), tm = $('[data-time]', card), timer = null, cycle = null;
    function run() {
      clearInterval(timer); card.classList.remove('live'); st.textContent = 'Calling'; tm.textContent = '00:00';
      var dots = 0, ring = setInterval(function () { dots = (dots + 1) % 4; st.textContent = 'Calling' + '.'.repeat(dots); }, 380);
      setTimeout(function () {
        clearInterval(ring); card.classList.add('live'); st.textContent = 'Connected';
        var s = 0; timer = setInterval(function () { s++; tm.textContent = '00:' + (s < 10 ? '0' : '') + s; }, 1000);
      }, 1900);
    }
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { run(); cycle = setInterval(run, 9000); }
      else { clearInterval(cycle); clearInterval(timer); }
    }, { threshold: 0.4 }).observe(card);
  })();

  // ---------- GSAP scroll work ----------
  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    var mm = gsap.matchMedia();

    // hero photo parallax
    gsap.to('.hm-frame img', { '--py': '60px', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // services: horizontal pan, pinned (desktop)
    mm.add('(min-width: 901px)', function () {
      var track = $('#svcTrack'), prog = $('#svcProg');
      var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
      gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: '.svc-pin', start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.6, invalidateOnRefresh: true,
          onUpdate: function (self) { if (prog) prog.style.transform = 'scaleX(' + self.progress + ')'; },
        },
      });
    });

    // process line charges up
    gsap.to('#procFill', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.proc-row', start: 'top 75%', end: 'top 30%', scrub: true } });

    // parallax plates
    gsap.fromTo('#shopImg', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.shopband', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('#finalImg', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true } });

    // objections sheet rises a touch as it arrives
    gsap.fromTo('.obj', { y: 60 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.obj', start: 'top bottom', end: 'top 40%', scrub: true } });

    addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  // ---------- reviews: auto-rotating, draggable, infinite ----------
  (function carousel() {
    var rv = $('#rv'), track = $('#rvTrack'); if (!rv || !track) return;
    $$('.rc', track).forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); track.appendChild(k); });
    var x = 0, v = 0, speed = reduce ? 0 : 0.045, cur = speed, half = 0, dragging = false, sx = 0, sxOff = 0, lx = 0, lt = 0, moved = 0, hovering = false, seen = true, prev = performance.now();
    function measure() { half = track.scrollWidth / 2; }
    measure(); addEventListener('resize', measure); addEventListener('load', measure);
    function wrap() { if (half) { while (x <= -half) x += half; while (x > 0) x -= half; } }
    (function loop(now) {
      requestAnimationFrame(loop);
      var dt = Math.min(64, now - prev); prev = now;
      if (!seen) return;
      if (!dragging) {
        cur += ((hovering ? 0 : speed) - cur) * 0.05;
        x -= cur * dt;
        if (Math.abs(v) > 0.002) { x += v * dt; v *= Math.pow(0.94, dt / 16); } else v = 0;
      }
      wrap(); track.style.transform = 'translate3d(' + x + 'px,0,0)';
    })(prev);
    rv.addEventListener('pointerdown', function (e) {
      dragging = true; moved = 0; sx = lx = e.clientX; sxOff = x; lt = performance.now(); v = 0;
      rv.classList.add('drag'); rv.setPointerCapture(e.pointerId);
    });
    rv.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var now = performance.now();
      x = sxOff + (e.clientX - sx); moved = Math.max(moved, Math.abs(e.clientX - sx));
      v = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
    });
    function end() { if (!dragging) return; dragging = false; rv.classList.remove('drag'); v = Math.max(-2.5, Math.min(2.5, v)); }
    rv.addEventListener('pointerup', end); rv.addEventListener('pointercancel', end);
    rv.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    if (hover) { rv.addEventListener('mouseenter', function () { hovering = true; }); rv.addEventListener('mouseleave', function () { hovering = false; }); }
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }).observe(rv);
  })();

  // ---------- footer: extra floating particles over the engine aurora ----------
  setTimeout(function () {
    var fx = $('.foot .footfx'); if (!fx || reduce) return;
    for (var i = 0; i < 34; i++) {
      var d = D.createElement('div'); d.className = 'dot fl';
      var s = 2 + Math.random() * 4;
      d.style.cssText = 'left:' + (Math.random() * 100).toFixed(1) + '%;width:' + s.toFixed(1) + 'px;height:' + s.toFixed(1) + 'px;' +
        '--rise:' + (180 + Math.random() * 420).toFixed(0) + 'px;--dx:' + (Math.random() * 60 - 30).toFixed(0) + 'px;' +
        'animation-duration:' + (9 + Math.random() * 10).toFixed(1) + 's;animation-delay:' + (-Math.random() * 14).toFixed(1) + 's';
      fx.appendChild(d);
    }
  }, 300);

  // ---------- quote form: validate, then hand off to the visitor's email app ----------
  (function form() {
    var f = $('#qform'); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var F = f.elements, name = F.name.value.trim(), phone = F.phone.value.trim(), ok = true;
      [F.name, F.phone].forEach(function (el) { var bad = !el.value.trim(); el.classList.toggle('bad', bad); if (bad) ok = false; });
      if (!ok) { (name ? F.phone : F.name).focus(); return; }
      var type = (f.querySelector('input[name=type]:checked') || {}).value || 'Not sure';
      var body = 'Name: ' + name + '\nPhone: ' + phone + '\nEmail: ' + F.email.value.trim() + '\nJob type: ' + type + '\n\nWhat I need:\n' + F.msg.value.trim() + '\n';
      location.href = 'mailto:' + (window.BVE && BVE.email) + '?subject=' + encodeURIComponent('Quote request: ' + type + ' job (' + name + ')') + '&body=' + encodeURIComponent(body);
      f.classList.add('sent');
    });
    $$('input, textarea', f).forEach(function (el) { el.addEventListener('input', function () { el.classList.remove('bad'); }); });
  })();

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
