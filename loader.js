/* loader.js: "Power-up" intro. Runs immediately (no dependencies).
   The question-mark bulb from the Border View logo draws itself, a voltmeter counts to 240V
   while the page loads, the filament strikes (flicker + sparks), and a flash of light opens the site. */
(function () {
  var D = document, root = D.documentElement, ld = D.getElementById('ld');
  if (!ld) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var V = D.getElementById('ldV'), S = D.getElementById('ldS'), BAR = D.getElementById('ldBar');
  var t0 = performance.now(), MIN = reduce ? 300 : 2300, loaded = false, p = 0, struck = false;
  var labels = [[0, 'Checking circuits'], [0.34, 'Testing connections'], [0.68, 'Powering up']];

  requestAnimationFrame(function () { ld.classList.add('go'); });
  addEventListener('load', function () { loaded = true; });
  setTimeout(function () { loaded = true; }, 5200);            // never hold the visitor hostage
  ld.addEventListener('click', function () { loaded = true; MIN = 0; });

  function tick(now) {
    var el = now - t0;
    var target = loaded ? 1 : Math.min(0.92, el / 2600);
    p += (target - p) * (loaded ? 0.12 : 0.06);
    if (loaded && el >= MIN && p > 0.995) p = 1;
    var v = Math.round(240 * p);
    V.textContent = (v < 10 ? '00' : v < 100 ? '0' : '') + v;
    BAR.style.transform = 'scaleX(' + p + ')';
    for (var i = labels.length - 1; i >= 0; i--) if (p >= labels[i][0]) { S.textContent = labels[i][1]; break; }
    if (p >= 1 && !struck) { struck = true; strike(); return; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function strike() {
    S.textContent = 'Lights on';
    if (reduce) { finish(0); return; }
    ld.classList.add('strike');
    setTimeout(sparks, 380);
    setTimeout(function () { ld.classList.add('on'); }, 820);
    finish(1180);
  }

  function finish(delay) {
    setTimeout(function () {
      root.classList.remove('is-loading'); root.classList.add('is-ready');
      ld.classList.add('out');
      window.__bveReady = true;
      D.dispatchEvent(new Event('bve:ready'));
      setTimeout(function () { ld.remove(); }, 1100);
    }, delay);
  }

  // ---- spark burst from the filament ----
  function sparks() {
    var cv = D.getElementById('ldSparks'); if (!cv) return;
    var dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; var ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    var svg = ld.querySelector('.ld-logo').getBoundingClientRect();
    var cx = svg.left + svg.width * (262 / 512), cy = svg.top + svg.height * (215 / 512);
    var P = [];
    for (var i = 0; i < 70; i++) {
      var a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 9;
      P.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: 1, d: 0.012 + Math.random() * 0.02 });
    }
    (function frame() {
      ctx.clearRect(0, 0, W, H);
      var alive = 0;
      ctx.lineCap = 'round';
      for (var i = 0; i < P.length; i++) {
        var q = P[i]; if (q.life <= 0) continue; alive++;
        var px = q.x, py = q.y;
        q.vy += 0.22; q.vx *= 0.985; q.x += q.vx; q.y += q.vy; q.life -= q.d;
        ctx.strokeStyle = 'rgba(255,236,120,' + Math.max(0, q.life) + ')';
        ctx.lineWidth = 2 * q.life + 0.4;
        ctx.beginPath(); ctx.moveTo(px - q.vx * 1.6, py - q.vy * 1.6); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
      if (alive) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
    })();
  }
})();
