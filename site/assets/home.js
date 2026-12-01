(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OUT = '#082016', SCREEN = '#050a16';
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))); return `rgb(${c})`; };

  function drawBot(g, o) {
    const t = o.t;
    g.lineWidth = 3.6; g.strokeStyle = '#b9c3cf'; g.beginPath(); g.arc(50, 11, 6.5, 0, 7); g.stroke();
    g.lineWidth = 1.6; g.strokeStyle = OUT; g.beginPath(); g.arc(50, 11, 8.3, 0, 7); g.stroke(); g.beginPath(); g.arc(50, 11, 4.7, 0, 7); g.stroke();
    g.fillStyle = o.color; rr(g, 42.5, 16.5, 15, 11, 3.5); g.fill(); g.lineWidth = 1.8; g.stroke();
    g.fillStyle = o.color; rr(g, 9, 24, 82, 64, 17); g.fill();
    g.save(); rr(g, 9, 24, 82, 64, 17); g.clip();
    g.fillStyle = shade(o.color, .35); g.fillRect(9, 24, 82, 4.5);
    g.fillStyle = shade(o.color, -.14); g.fillRect(9, 83, 82, 5);
    g.restore();
    g.lineWidth = 2.2; g.strokeStyle = OUT; rr(g, 9, 24, 82, 64, 17); g.stroke();
    g.fillStyle = SCREEN; rr(g, 18, 33, 64, 46, 9); g.fill();
    g.save(); rr(g, 18, 33, 64, 46, 9); g.clip();
    const cx = 50 + o.lx * 9, cy = 56 + o.ly * 6;
    g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (const s of [-1, 1]) {
      const x = cx + s * 11;
      if (o.mood === 'happy') { g.lineWidth = 4.2; g.beginPath(); g.arc(x, cy + 4, 6.5, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
      else if (o.mood === 'sleepy') { rr(g, x - 6.5, cy + 1, 13, 3.2, 1.6); g.fill(); }
      else if (o.mood === 'love') {
        const z = 6.5 + Math.sin(t * 7) * .7; g.fillStyle = '#ff6b8a';
        g.beginPath(); g.moveTo(x, cy + z); g.bezierCurveTo(x - z * 1.6, cy - z * .2, x - z * .6, cy - z * 1.4, x, cy - z * .45);
        g.bezierCurveTo(x + z * .6, cy - z * 1.4, x + z * 1.6, cy - z * .2, x, cy + z); g.fill(); g.fillStyle = '#fff';
      } else if (o.mood === 'dizzy') {
        g.lineWidth = 2; g.beginPath();
        for (let a = 0; a < 12; a += .25) { const r = a * .62, ang = a + t * 6 * s; const px = x + Math.cos(ang) * r, py = cy + Math.sin(ang) * r; a ? g.lineTo(px, py) : g.moveTo(px, py); }
        g.stroke();
      } else if (o.mood === 'wow') { g.beginPath(); g.arc(x, cy, 7.5, 0, 7); g.fill(); g.fillStyle = SCREEN; g.beginPath(); g.arc(x + o.lx * 2, cy + o.ly * 2, 3.4, 0, 7); g.fill(); g.fillStyle = '#fff'; }
      else { const h = Math.max(20 * (1 - o.blink), 2.4); rr(g, x - 4.6, cy - h / 2, 9.2, h, Math.min(4.6, h / 2)); g.fill(); }
    }
    if (o.mood === 'sleepy') { g.font = '700 7px Fredoka, sans-serif'; g.fillText('z', 68, 44); g.font = '700 10px Fredoka, sans-serif'; g.fillText('Z', 72, 41 - Math.sin(t * 2) * 1.5); }
    g.restore();
    g.lineWidth = 1.6; g.strokeStyle = shade(o.color, -.35); rr(g, 18, 33, 64, 46, 9); g.stroke();
    if (o.hat) {
      g.save(); g.translate(17, 27); g.rotate(-.42);
      g.fillStyle = '#d0242b'; g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-4, -26, 14, -24); g.quadraticCurveTo(10, -12, 12, 0); g.closePath(); g.fill();
      g.lineWidth = 1.8; g.strokeStyle = OUT; g.stroke();
      g.fillStyle = '#fff'; rr(g, -15, -3.5, 30, 8, 4); g.fill(); g.stroke();
      g.beginPath(); g.arc(15, -24, 4.2, 0, 7); g.fill(); g.stroke();
      g.restore();
    }
  }

  function drawProp(g, prop, t) {
    g.fillStyle = 'rgba(255,255,255,.85)'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round'; g.lineWidth = 3;
    if (prop === 'snow') for (let i = 0; i < 9; i++) { const x = (i * 37 + 11) % 100, y = ((i * 23 + t * 9) % 112) - 6; g.beginPath(); g.arc(x, y, 1.6 + (i % 3) * .7, 0, 7); g.fill(); }
    if (prop === 'arrows') { const w = Math.sin(t * 2) * 2; for (const s of [-1, 1]) { const x = 50 + s * (44 + w); g.beginPath(); g.moveTo(x - s * 4, 50); g.lineTo(x, 55); g.lineTo(x - s * 4, 60); g.stroke(); } }
    if (prop === 'shake') for (const s of [-1, 1]) for (const k of [0, 1]) { const x = 50 + s * (45 - k * 4); g.globalAlpha = .9 - k * .35; g.beginPath(); g.moveTo(x, 44 + k * 4); g.lineTo(x, 66 - k * 4); g.stroke(); g.globalAlpha = 1; }
    if (prop === 'moon') { g.fillStyle = '#ffd84d'; g.beginPath(); g.arc(82, 15, 8, 0, 7); g.fill(); g.fillStyle = '#17543a'; g.beginPath(); g.arc(78, 12, 7, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)'; [[14, 14], [28, 6], [8, 34], [93, 40]].forEach(([x, y], i) => { g.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 1.5 + i)); g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); }); g.globalAlpha = 1; }
  }

  const bots = [];
  const mainCanvas = document.getElementById('main');
  bots.push({ el: mainCanvas, color: '#5fb4ff', mood: 'normal', base: 'normal', hat: true, main: true, lx: 0, ly: 0, blink: 0, nb: 1.5 });
  document.querySelectorAll('.card canvas').forEach(c => bots.push({ el: c, color: c.dataset.c, bg: c.dataset.bg, mood: c.dataset.mood, base: c.dataset.mood, prop: c.dataset.prop, lx: 0, ly: 0, blink: 0, nb: 1 + Math.random() * 3 }));

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    bots.forEach(b => { const r = b.el.getBoundingClientRect(); b.el.width = Math.round(r.width * d); b.el.height = Math.round(r.height * d); });
  }
  addEventListener('resize', size); size();

  let px = innerWidth / 2, py = innerHeight * .3, lastMove = performance.now(), lastVx = 0, flips = [];
  let override = null, overrideUntil = 0;
  const tip = document.getElementById('tip');
  const setOverride = (m, ms) => { override = m; overrideUntil = performance.now() + ms; };
  addEventListener('pointermove', e => {
    const now = performance.now(), vx = e.clientX - px;
    if (now - lastMove > 6000 && override === 'sleepy') setOverride('wow', 700);
    if (Math.abs(vx) > 14) {
      if (lastVx && Math.sign(vx) !== Math.sign(lastVx)) { flips.push(now); flips = flips.filter(f => now - f < 900); if (flips.length >= 4) { setOverride('dizzy', 1800); flips = []; tip.textContent = 'Woeps… duizelig!'; } }
      lastVx = vx;
    }
    px = e.clientX; py = e.clientY; lastMove = now;
  }, { passive: true });

  const botBtn = document.getElementById('bot');
  botBtn.addEventListener('click', () => {
    setOverride('love', 1800); tip.textContent = 'Hij vindt je leuk!';
    botBtn.classList.remove('hop'); void botBtn.offsetWidth; if (!RM) botBtn.classList.add('hop');
  });
  document.querySelectorAll('.moods button').forEach(b => b.addEventListener('click', () => {
    setOverride(b.dataset.mood, 2600);
    document.querySelectorAll('.moods button').forEach(x => x.setAttribute('aria-pressed', x === b));
    setTimeout(() => b.setAttribute('aria-pressed', 'false'), 2600);
  }));
  const orderCta = document.getElementById('orderCta');
  document.querySelectorAll('.sw').forEach(s => s.addEventListener('click', () => {
    bots[0].color = s.dataset.c; setOverride('happy', 1200);
    document.querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', x === s));
    orderCta.href = '/bestellen?kleur=' + s.dataset.k;
  }));

  let prev = performance.now();
  function frame(now) {
    const dt = Math.min((now - prev) / 1000, .05); prev = now; const t = now / 1000;
    if (override && now > overrideUntil) { override = null; tip.textContent = 'Beweeg je muis en hij kijkt mee. Schud je muis heen en weer.'; }
    if (!override && now - lastMove > 6000) { override = 'sleepy'; overrideUntil = Infinity; tip.textContent = 'Hij slaapt… beweeg je muis om hem wakker te maken.'; }
    for (const b of bots) {
      const r = b.el.getBoundingClientRect(); if (!r.width) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height * .55;
      const dx = px - cx, dy = py - cy, k = 1 / Math.max(Math.hypot(dx, dy), 1) * Math.min(Math.hypot(dx, dy) / 220, 1);
      const tx = dx * k, ty = dy * k;
      const ease = RM ? 1 : .14; b.lx += (tx - b.lx) * ease; b.ly += (ty - b.ly) * ease;
      b.nb -= dt; if (b.nb < 0 && b.blink <= 0) { b.blink = 1; b.nb = 2.2 + Math.random() * 3; }
      const blink = b.blink > 0 ? 1 - Math.abs(b.blink * 2 - 1) : 0; if (b.blink > 0) b.blink = Math.max(0, b.blink - dt * 7);
      const mood = b.main ? (override || 'normal') : (override === 'dizzy' || override === 'love' || override === 'happy' ? override : b.base === 'look' ? 'normal' : b.base);
      const g = b.el.getContext('2d'), W = b.el.width, H = b.el.height;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
      if (b.bg) { g.fillStyle = b.bg; g.fillRect(0, 0, W, H); }
      if (b.main) { g.scale(W / 100, H / 100); }
      else { g.scale(W / 100, H / 100); drawProp(g, b.prop, RM ? 0 : t); g.translate(50, 54); g.scale(.72, .72); g.translate(-50, -50); }
      drawBot(g, { color: b.color, mood, lx: b.lx, ly: b.ly, blink, t: RM ? 0 : t, hat: b.hat });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
})();
