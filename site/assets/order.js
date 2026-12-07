(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OUT = '#082016', SCREEN = '#050a16';
  const COLORS = [
    { id: 'groen', name: 'Groen', hex: '#9be86a' }, { id: 'rood', name: 'Rood', hex: '#ff6b6b' },
    { id: 'blauw', name: 'Blauw', hex: '#5fb4ff' }, { id: 'geel', name: 'Geel', hex: '#ffd84d' }];
  const CARD_MSG = "Het was zo\'n leuk jaar met jou! Ik ben super trots op alles wat je gedaan hebt. Geniet van je nieuwe BOT.";
  const CARDS = [
    { id: 1, name: 'Sneeuw', text: CARD_MSG, bg: '#8fcbff', ink: '#0d3b6e' },
    { id: 2, name: 'Kerstboom', text: CARD_MSG, bg: '#17543a', ink: '#17543a' },
    { id: 3, name: 'Cadeautje', text: CARD_MSG, bg: '#ff6b6b', ink: '#a3262b' },
    { id: 4, name: 'Sterren', text: CARD_MSG, bg: '#0d3b2c', ink: '#0d3b2c' }];
  const CARD_IMG = {};
  CARD_IMG[1] = Object.assign(new Image(), { crossOrigin: 'anonymous', src: 'https://cdn.jsdelivr.net/gh/stormvideo95-dotcom/christmasbot-data@main/assets/card1.jpg' }); CARD_IMG[1].onload = () => { try { paintThumbs(); } catch (e) {} };
  CARD_IMG[2] = Object.assign(new Image(), { crossOrigin: 'anonymous', src: 'https://cdn.jsdelivr.net/gh/stormvideo95-dotcom/christmasbot-data@main/assets/card2.jpg' }); CARD_IMG[2].onload = () => { try { paintThumbs(); } catch (e) {} };
  CARD_IMG[3] = Object.assign(new Image(), { crossOrigin: 'anonymous', src: 'https://cdn.jsdelivr.net/gh/stormvideo95-dotcom/christmasbot-data@main/assets/card3.jpg' }); CARD_IMG[3].onload = () => { try { paintThumbs(); } catch (e) {} };
  CARD_IMG[4] = Object.assign(new Image(), { crossOrigin: 'anonymous', src: 'https://cdn.jsdelivr.net/gh/stormvideo95-dotcom/christmasbot-data@main/assets/card4.jpg' }); CARD_IMG[4].onload = () => { try { paintThumbs(); } catch (e) {} };

  const PAPERS = [{ id: 1, name: 'Rood met katjes' }, { id: 2, name: 'Kraft met teckels' }, { id: 3, name: 'Kraft met hulst' }];
  const S = { color: 'blauw', engrave: '', card: false, cardDesign: 1, cardText: CARD_MSG, cardTo: '', cardFrom: '', engOn: true, cardEdited: false, wrap: false, paper: 1, view: 'front' };
  const $ = id => document.getElementById(id);
  const hexOf = id => COLORS.find(c => c.id === id).hex;
  const eur = c => '€' + (c / 100).toFixed(2).replace('.', ',');

  /* ---------- drawing ---------- */
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))); return `rgb(${c})`; };
  function drawBot(g, o) {
    g.lineWidth = 3.6; g.strokeStyle = '#b9c3cf'; g.beginPath(); g.arc(50, 11, 6.5, 0, 7); g.stroke();
    g.lineWidth = 1.6; g.strokeStyle = OUT; g.beginPath(); g.arc(50, 11, 8.3, 0, 7); g.stroke(); g.beginPath(); g.arc(50, 11, 4.7, 0, 7); g.stroke();
    g.fillStyle = o.color; rr(g, 42.5, 16.5, 15, 11, 3.5); g.fill(); g.lineWidth = 1.8; g.stroke();
    g.fillStyle = o.color; rr(g, 9, 24, 82, 64, 17); g.fill();
    g.save(); rr(g, 9, 24, 82, 64, 17); g.clip(); g.fillStyle = shade(o.color, .35); g.fillRect(9, 24, 82, 4.5); g.fillStyle = shade(o.color, -.14); g.fillRect(9, 83, 82, 5); g.restore();
    g.lineWidth = 2.2; g.strokeStyle = OUT; rr(g, 9, 24, 82, 64, 17); g.stroke();
    g.fillStyle = SCREEN; rr(g, 18, 33, 64, 46, 9); g.fill();
    g.save(); rr(g, 18, 33, 64, 46, 9); g.clip();
    const cx = 50 + o.lx * 9, cy = 56 + o.ly * 6; g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (const s of [-1, 1]) {
      const x = cx + s * 11;
      if (o.mood === 'closed' && o.peek !== s) { g.lineWidth = 4; g.beginPath(); g.arc(x, cy - 3, 6, Math.PI * .15, Math.PI * .85); g.stroke(); }
      else if (o.mood === 'happy') { g.lineWidth = 4.2; g.beginPath(); g.arc(x, cy + 4, 6.5, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
      else { const h = Math.max(20 * (1 - o.blink), 2.4); rr(g, x - 4.6, cy - h / 2, 9.2, h, Math.min(4.6, h / 2)); g.fill(); }
    }
    g.restore(); g.lineWidth = 1.6; g.strokeStyle = shade(o.color, -.35); rr(g, 18, 33, 64, 46, 9); g.stroke();
  }
  function drawBottom(g, color, name) {
    g.fillStyle = shade(color, -.08); rr(g, 12, 18, 76, 66, 16); g.fill(); g.lineWidth = 2.2; g.strokeStyle = OUT; g.stroke();
    g.strokeStyle = shade(color, -.3); g.lineWidth = 1.2; rr(g, 17, 23, 66, 56, 12); g.stroke();
    g.fillStyle = OUT; rr(g, 41, 80.5, 18, 4.5, 2.2); g.fill();
    const none = name === null, t = none ? '' : name.trim();
    const fit = (txt, w, max, fam) => { let f = max; g.font = `${fam.replace('#', f)}`; const m = g.measureText(txt).width; if (m > w) { f = Math.max(4, f * w / m); g.font = fam.replace('#', f.toFixed(2)); } return f; };
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (t) {
      fit(t, 54, 13, '700 #px Fredoka, sans-serif');
      g.fillStyle = shade(color, .55); g.fillText(t, 50.5, 47.6);
      g.fillStyle = shade(color, -.45); g.fillText(t, 50, 47);
    } else if (!none) { fit('(hier komt de naam)', 50, 6.5, '700 #px "Nunito Sans", sans-serif'); g.fillStyle = shade(color, -.35); g.fillText('(hier komt de naam)', 50, 47); }
    fit('BOT · ictstorm.com', 44, 4.6, '800 #px "Nunito Sans", sans-serif'); g.fillStyle = shade(color, -.4); g.fillText('BOT · ictstorm.com', 50, 70);
    g.textAlign = 'start'; g.textBaseline = 'alphabetic';
  }
  function cardBg(g, id, x, y, w, h) {
    g.save(); rr(g, x, y, w, h, 5); g.clip();
    if (id === 1) { g.fillStyle = '#8fcbff'; g.fillRect(x, y, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(x + (i * 37 % w), y + (i * 23 % h), 1 + i % 3 * .6, 0, 7); g.fill(); } }
    if (id === 2) { g.fillStyle = '#e3c189'; g.fillRect(x, y, w, h); g.fillStyle = '#e3c189'; for (const [tx, s] of [[x + w * .2, 1], [x + w * .82, .8]]) { g.beginPath(); g.moveTo(tx, y + 6); g.lineTo(tx - 7 * s, y + 20 * s + 6); g.lineTo(tx + 7 * s, y + 20 * s + 6); g.fill(); } g.fillStyle = '#ffd84d'; g.beginPath(); g.arc(x + w * .2, y + 6, 1.6, 0, 7); g.fill(); }
    if (id === 3) { g.fillStyle = '#ff6b6b'; g.fillRect(x, y, w, h); g.fillStyle = '#ff8f8f'; for (let i = -h; i < w; i += 9) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); g.lineTo(x + i + h + 4, y); g.lineTo(x + i + 4, y + h); g.fill(); } g.fillStyle = '#ffd84d'; g.fillRect(x + w / 2 - 2, y, 4, h); }
    if (id === 4) { g.fillStyle = '#0d3b2c'; g.fillRect(x, y, w, h); g.fillStyle = '#ffd84d'; for (let i = 0; i < 12; i++) { const sx = x + (i * 41 % w), sy = y + (i * 29 % h); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 1 : 2.4, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } g.fill(); } }
    g.restore();
  }
  function wrapText(g, text, x, y, maxW, lh, maxLines) {
    const words = text.split(/\s+/); let line = '', lines = [];
    for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line); lines = lines.slice(0, maxLines);
    lines.forEach((l, i) => g.fillText(l, x, y + i * lh));
  }
  function drawFront(g, id, x, y, w) {
    const im = CARD_IMG[id];
    g.save(); rr(g, x, y, w, w, 3); g.clip();
    if (im && im.complete && im.naturalWidth) g.drawImage(im, x, y, w, w); else cardBg(g, id, x, y, w, w);
    g.restore(); g.lineWidth = 1.2; g.strokeStyle = OUT; rr(g, x, y, w, w, 3); g.stroke();
  }
  function miniBot(g, x, y, s) {
    g.fillStyle = '#ff6b6b'; g.strokeStyle = '#fff'; g.lineWidth = .6 * s; rr(g, x, y, 11 * s, 10 * s, 2.3 * s); g.fill(); g.stroke();
    g.fillStyle = '#111'; rr(g, x + 1.5 * s, y + 1.5 * s, 8 * s, 5.5 * s, 1 * s); g.fill();
    g.fillStyle = '#7ff'; rr(g, x + 3.1 * s, y + 3 * s, 1.5 * s, 2.3 * s, .6 * s); g.fill(); rr(g, x + 6.4 * s, y + 3 * s, 1.5 * s, 2.3 * s, .6 * s); g.fill();
  }
  function drawBack(g, id, x, y, w, to, text, from) {
    const c = CARDS[id - 1], u = w / 90;
    g.fillStyle = 'rgba(8,32,22,.18)'; rr(g, x + 2, y + 2.5, w, w, 3); g.fill();
    g.save(); rr(g, x, y, w, w, 3); g.clip();
    g.fillStyle = '#fffaf2'; g.fillRect(x, y, w, w);
    g.fillStyle = c.bg; g.fillRect(x, y, w, 6 * u); g.fillRect(x, y + w - 6 * u, w, 6 * u);
    g.restore(); g.lineWidth = 1.2; g.strokeStyle = OUT; rr(g, x, y, w, w, 3); g.stroke();
    const L = x + 12 * u, R = x + w - 12 * u;
    g.textAlign = 'start'; g.fillStyle = c.ink; g.font = `700 ${5.4 * u}px Fredoka, sans-serif`;
    g.globalAlpha = to.trim() ? 1 : .45; g.fillText(`Lieve ${to.trim() || '…'},`, L, y + 18 * u); g.globalAlpha = 1;
    g.strokeStyle = c.bg; g.globalAlpha = .35; g.lineWidth = .3;
    for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(L, y + (29 + k * 9) * u); g.lineTo(R, y + (29 + k * 9) * u); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = '#333'; g.font = `italic 600 ${4.1 * u}px "Nunito Sans", sans-serif`;
    wrapText(g, text || '…', L, y + 27.6 * u, R - L, 9 * u, 5);
    g.textAlign = 'right'; g.fillStyle = c.ink; g.font = `italic 700 ${5 * u}px Fredoka, sans-serif`;
    g.globalAlpha = from.trim() ? 1 : .45; g.fillText(`Liefs, ${from.trim() || '…'}`, R, y + 78 * u); g.globalAlpha = 1; g.textAlign = 'start';
    miniBot(g, x + w - 11 * u, y + w - 17 * u, .55 * u);
  }
  function drawCard(g, id, text, small) {
    if (small) { drawFront(g, id, 6, 6, 88); return; }
    g.save(); g.translate(30, 26); g.rotate(-.12); drawFront(g, id, -24, -22, 46); g.restore();
    drawBack(g, id, 22, 24, 72, S.cardTo, text, S.cardFrom);
  }
  const PAPER_IMG = {};
  PAPER_IMG[1] = Object.assign(new Image(), { crossOrigin: 'anonymous', src: 'https://cdn.jsdelivr.net/gh/stormvideo95-dotcom/christmasbot-data@main/assets/paper1.jpg' });
  PAPER_IMG[1].onload = () => { try { paintThumbs(); } catch (e) {} };
  PAPER_IMG[3] = Object.assign(new Image(), { crossOrigin: 'anonymous', src: 'https://cdn.jsdelivr.net/gh/stormvideo95-dotcom/christmasbot-data@main/assets/paper3.jpg' });
  PAPER_IMG[3].onload = () => { try { paintThumbs(); } catch (e) {} };
  PAPER_IMG[2] = Object.assign(new Image(), { crossOrigin: 'anonymous', src: 'https://cdn.jsdelivr.net/gh/stormvideo95-dotcom/christmasbot-data@main/assets/paper2.jpg' });
  PAPER_IMG[2].onload = () => { try { paintThumbs(); } catch (e) {} };
  function paper(g, id, x, y, w, h) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    const im = PAPER_IMG[id];
    if (im && im.complete && im.naturalWidth) { const s = Math.max(w, h); g.drawImage(im, x + (w - s) / 2, y + (h - s) / 2, s, s); g.restore(); return; }
    if (id === 1) { g.fillStyle = '#d0242b'; g.fillRect(x, y, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const sx = x + (i * 17 % w), sy = y + (i * 11 % h); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? .8 : 2, a = k * Math.PI / 5; g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } g.fill(); } }
    if (id === 2) { g.fillStyle = '#e3c189'; g.fillRect(x, y, w, h); g.fillStyle = '#e3c189'; for (let i = x - h; i < x + w; i += 8) { g.beginPath(); g.moveTo(i, y + h); g.lineTo(i + h, y); g.lineTo(i + h + 3, y); g.lineTo(i + 3, y + h); g.fill(); } }
    if (id === 3) { g.fillStyle = '#c9a272'; g.fillRect(x, y, w, h); g.fillStyle = '#b58d5c'; for (let i = 0; i < 60; i++) g.fillRect(x + (i * 13 % w), y + (i * 7 % h), 1.2, .6); }
    g.restore();
  }
  function drawWrap(g, on, id) {
    const x = 16, y = 30, w = 68, h = 54;
    g.fillStyle = 'rgba(8,32,22,.16)'; g.beginPath(); g.ellipse(50, 88, 38, 4, 0, 0, 7); g.fill();
    if (!on) {
      g.fillStyle = '#fff'; rr(g, x, y, w, h, 4); g.fill(); g.lineWidth = 1.8; g.strokeStyle = OUT; g.stroke();
      g.save(); g.translate(50, 57); g.scale(.36, .36); g.translate(-50, -55); drawBot(g, { color: hexOf(S.color), mood: 'normal', lx: 0, ly: 0, blink: 0 }); g.restore();
      g.fillStyle = OUT; g.font = '800 5px "Nunito Sans", sans-serif'; g.textAlign = 'center'; g.fillText('BOT', 50, 80); g.textAlign = 'start';
      return;
    }
    paper(g, id, x, y, w, h); g.lineWidth = 1.8; g.strokeStyle = OUT; g.strokeRect(x, y, w, h);
    const rib = id === 3 ? '#d0242b' : '#ffd84d';
    g.fillStyle = rib; g.fillRect(46, y, 8, h); g.fillRect(x, 53, w, 8); g.strokeRect(46, y, 8, h);
    g.beginPath(); g.ellipse(41, y - 3, 9, 5, -.4, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(59, y - 3, 9, 5, .4, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(50, y - 1, 3.5, 0, 7); g.fill(); g.stroke();
    if (S.card) { g.fillStyle = '#fff'; g.save(); g.translate(70, 76); g.rotate(-.2); rr(g, -9, -6, 18, 12, 2); g.fill(); g.stroke(); cardBg(g, S.cardDesign, -8, -5, 16, 5); g.restore(); }
  }

  /* ---------- canvases ---------- */
  const view = $('view'), heroC = $('heroBot');
  const dpr = () => Math.min(devicePixelRatio || 1, 2);
  function fit(c) { const r = c.getBoundingClientRect(); const d = dpr(); const W = Math.round(r.width * d), H = Math.round(r.height * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } return c.getContext('2d'); }
  function paint(c, fn) { const g = fit(c); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.scale(c.width / 100, c.height / 100); fn(g); }

  /* options */
  const colorBox = $('colors');
  try { const k = new URLSearchParams(location.search).get('kleur'); if (COLORS.some(c => c.id === k)) S.color = k; } catch (e) {}
  COLORS.forEach(c => colorBox.insertAdjacentHTML('beforeend', `<button type="button" class="opt" data-color="${c.id}" aria-pressed="${c.id === S.color}"><span class="tick" aria-hidden="true">✓</span><span class="sw" style="background:${c.hex}"></span><span class="nm">${c.name}</span></button>`));
  const cardBox = $('cards');
  CARDS.forEach(c => cardBox.insertAdjacentHTML('beforeend', `<button type="button" class="opt" data-card="${c.id}" aria-pressed="${c.id === S.cardDesign}"><span class="tick" aria-hidden="true">✓</span><canvas></canvas><span class="nm">${c.name}</span></button>`));
  const paperBox = $('papers');
  PAPERS.forEach(p => paperBox.insertAdjacentHTML('beforeend', `<button type="button" class="opt" data-paper="${p.id}" aria-pressed="${p.id === S.paper}"><span class="tick" aria-hidden="true">✓</span><canvas></canvas><span class="nm">${p.name}</span></button>`));
  function paintThumbs() {
    cardBox.querySelectorAll('canvas').forEach((c, i) => paint(c, g => { g.fillStyle = '#eef2ee'; g.fillRect(0, 0, 100, 100); drawCard(g, i + 1, '', true); }));
    paperBox.querySelectorAll('canvas').forEach((c, i) => paint(c, g => paper(g, i + 1, 0, 0, 100, 100)));
  }
  const press = (box, attr, val) => box.querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', String(b.dataset[attr] === String(val))));

  let hop = 0;
  colorBox.addEventListener('click', e => { const b = e.target.closest('[data-color]'); if (!b) return; S.color = b.dataset.color; press(colorBox, 'color', S.color); hop = 1; update(); });
  cardBox.addEventListener('click', e => { const b = e.target.closest('[data-card]'); if (!b) return; S.cardDesign = +b.dataset.card; press(cardBox, 'card', S.cardDesign);
    if (!S.cardEdited) { S.cardText = CARDS[S.cardDesign - 1].text; $('cardText').value = S.cardText; } update(); });
  paperBox.addEventListener('click', e => { const b = e.target.closest('[data-paper]'); if (!b) return; S.paper = +b.dataset.paper; press(paperBox, 'paper', S.paper); update(); });
  /* no emoji: engraving and cards can't print them */
  const EMO = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u200D\uFE0F\u20E3]|\p{Emoji_Modifier}/gu;
  ['engrave', 'cardTo', 'cardText', 'cardFrom'].forEach(id => {
    const el = $(id), msg = document.createElement('span'); msg.className = 'noemoji'; msg.setAttribute('role', 'status'); el.closest('label').after(msg); let tm;
    el.addEventListener('input', () => {
      if (!EMO.test(el.value)) return; EMO.lastIndex = 0;
      const pos = el.selectionStart, before = el.value.length; el.value = el.value.replace(EMO, ''); const p = Math.max(0, pos - (before - el.value.length)); el.setSelectionRange(p, p);
      msg.textContent = "Emoji's kunnen niet, alleen letters, cijfers en tekens."; clearTimeout(tm); tm = setTimeout(() => msg.textContent = '', 3000);
    });
  });
  $('engrave').addEventListener('input', e => { S.engrave = e.target.value; update(); });
  $('engs').addEventListener('click', e => { const b = e.target.closest('[data-eng]'); if (!b) return; S.engOn = b.dataset.eng === '1'; press($('engs'), 'eng', b.dataset.eng); $('engExtra').hidden = !S.engOn; if (S.engOn) $('engrave').focus(); update(); });
  const engName = () => S.engOn ? S.engrave.trim() : '';
  $('cardOn').addEventListener('change', e => { S.card = e.target.checked; $('cardExtra').hidden = !S.card; if (S.card) paintThumbs(); update(); });
  $('wrapOn').addEventListener('change', e => { S.wrap = e.target.checked; $('wrapExtra').hidden = !S.wrap; if (S.wrap) paintThumbs(); update(); });
  $('cardText').value = S.cardText;
  $('cardText').addEventListener('input', e => { S.cardText = e.target.value; S.cardEdited = true; update(); });
  $('cardTo').addEventListener('input', e => { S.cardTo = e.target.value; update(); });
  $('cardFrom').addEventListener('input', e => { S.cardFrom = e.target.value; update(); });

  /* ---------- stock / pre-order ---------- */
  const STOCK_MAX = 8; let stock = 8;
  const SB = 'https://zsvdzwcinwcbfiblzbot.supabase.co/rest/v1/rpc/', SBK = 'sb_publishable_an_V54P_c_nZx1bMhwLumA_3qD3laQ7';
  const rpc = (fn, body) => fetch(SB + fn, { method: 'POST', headers: { apikey: SBK, Authorization: 'Bearer ' + SBK, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
    .then(async r => { const j = await r.json().catch(() => null); if (!r.ok) throw new Error((j && (j.message || j.hint)) || 'Er ging iets mis'); return j; });
  const loadStock = () => rpc('cb_stock').then(j => { if (j && typeof j.left === 'number') { stock = j.left; renderStock(); } }).catch(() => {});
  setTimeout(loadStock, 0); setInterval(loadStock, 60000);
  const PRE_DEADLINE = new Date(2026, 11, 5, 23, 59);
  const dots = $('dots'); for (let i = 0; i < STOCK_MAX; i++) dots.insertAdjacentHTML('beforeend', '<i></i>');
  let pay = 'overschrijving';
  /* school mode: unlocked only by the school link (/school), separate from discount codes */
  let SCHOOL = false, where = '';
  const schoolDel = () => SCHOOL && where === 'school';
  /* delivery area: only Buggenhout (9255) and Laforêt (5550) */
  const norm = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function zone() {
    const pc = $('pc').value.trim(), txt = norm($('st').value + ' ' + $('ct').value);
    if (pc.length < 4) return null;
    if (pc === '9255' && /\bhamsweg\s*7\s*d\b/.test(norm($('st').value))) return { name: 'Buggenhout', eta: 'tussen 4 en 9 december' };
    if (pc === '9255' && !$('st').value.trim()) return null;
    if (pc === '5550' && txt.includes('laforet')) return { name: 'Laforêt', eta: 'rond 15 december' };
    if (pc === '5550' && !$('ct').value.trim()) return null;
    return false;
  }
  /* bpost fallback */
  let ship = '', pudo = -1, PUDOS = [];
  const SHIP = { pickup: 640, home: 810 };
  function shipCents() { return !schoolDel() && zone() === false && ship ? SHIP[ship] : 0; }
  const BPOST_ETA = '1 à 2 werkdagen na verzending';
  function etaTxt() { if (schoolDel()) return 'afgegeven op school binnen 24 à 72 uur'; const z = zone(); return z ? z.eta : BPOST_ETA; }
  function whereTxt() {
    if (schoolDel()) return 'school';
    if (zone() === false && ship === 'pickup' && PUDOS[pudo]) return `afhaalpunt ${PUDOS[pudo].name} (${PUDOS[pudo].addr})`;
    return `${$('st').value.trim()}, ${$('pc').value.trim()} ${$('ct').value.trim()}`;
  }
  function renderDeliv() {
    const z = zone(), el = $('deliv');
    el.className = 'deliv'; el.textContent = '';
    const sd = schoolDel(), noAddr = SCHOOL && where !== 'adres';
    $('schoolBox').hidden = !SCHOOL; $('addrBox').hidden = noAddr;
    $('personalBox').hidden = noAddr || !z; if (z) $('persEta').textContent = `Normaal geleverd ${z.eta}.`;
    $('shipBox').hidden = noAddr || z !== false;
    if (!noAddr && z === false) makePudos();
    const ready = sd || (!noAddr && z !== null);
    $('payWait').textContent = SCHOOL && !where ? 'Kies eerst waar je hem wilt krijgen.' : 'Vul eerst je adres in, dan zie je hoe je kunt betalen.';
    $('payWait').hidden = ready; $('pays').hidden = !ready;
    $('cashOpt').hidden = !SCHOOL; if (!SCHOOL && pay === 'cash') { pay = 'overschrijving'; press($('pays'), 'method', pay); }
    update();
  }
  /* real bpost pick-up points (OpenStreetMap via github.com/stormvideo95-dotcom/christmasbot-data) + Belgian postcode centres */
  let BP = [];
  /* newest list from GitHub (updated every Monday); the copy above is the fallback */
  (async () => { try { const ac = new AbortController(); setTimeout(() => ac.abort(), 6000);
    const r = await fetch('https://cdn.jsdelivr.net/gh/stormvideo95-dotcom/christmasbot-data@main/data/bpost_points.json', { signal: ac.signal });
    const j = await r.json(); if (Array.isArray(j) && j.length > 100 && j.every(p => Array.isArray(p) && p.length === 5 && typeof p[0] === 'number')) { BP = j; pudoKey = ''; if (!$('shipBox').hidden) makePudos(); }
  } catch (e) {} })();
  let ZC = {};
  fetch('https://cdn.jsdelivr.net/gh/stormvideo95-dotcom/christmasbot-data@main/postcodes.json').then(r => r.json()).then(j => { ZC = j; pudoKey = ''; if (!$('shipBox').hidden) makePudos(); }).catch(() => {});
  const KIND = ['Postkantoor', 'PostPunt', 'Pakjesautomaat'];
  let pudoKey = '';
  function km(a, b) { const R = 6371, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r;
    const h = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  function makePudos() {
    const pc = $('pc').value.trim(); if (pc === pudoKey) return; pudoKey = pc; pudo = -1;
    const c = ZC[pc];
    if (!c) { PUDOS = []; $('pudoMap').innerHTML = '<rect width="100" height="64" fill="#eef3ea"/><text x="50" y="33" text-anchor="middle" font-size="3.4" font-weight="800" fill="#4f6158">Onbekende postcode</text>'; $('pudoList').innerHTML = ''; return; }
    PUDOS = BP.map(p => ({ lat: p[0], lon: p[1], kind: KIND[p[2]], name: p[3], addr: p[4], d: km(c, p) })).sort((a, b) => a.d - b.d).slice(0, 4);
    const R = Math.max(PUDOS[PUDOS.length - 1].d * 1.25, .6), sx = 44 / R, sy = 28 / R, kx = 111.32 * Math.cos(c[0] * Math.PI / 180);
    PUDOS.forEach(p => { p.x = 50 + (p.lon - c[1]) * kx * sx; p.y = 32 - (p.lat - c[0]) * 110.57 * sy; p.km = p.d.toFixed(1).replace('.', ','); });
    let rings = '';
    for (const r of [R / 3, R * 2 / 3, R]) rings += `<ellipse cx="50" cy="32" rx="${(r * sx).toFixed(1)}" ry="${(r * sy).toFixed(1)}" fill="none" stroke="#cfdcc8" stroke-width=".4" stroke-dasharray="1.2 1.2"/>`;
    $('pudoMap').innerHTML = `<rect width="100" height="64" fill="#eef3ea"/>${rings}<text x="${(50 + R * sx - 1).toFixed(1)}" y="31" text-anchor="end" font-size="2.4" font-weight="800" fill="#7d8f85">${R.toFixed(1).replace('.', ',')} km</text>
      <g aria-hidden="true"><circle cx="50" cy="32" r="3.4" fill="#0b2a1f"/><path d="M47.8 32.6 50 30.4 52.2 32.6V34.4H47.8Z" fill="#fff"/></g>` +
      PUDOS.map((p, i) => `<g class="pin" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.name)}, ${p.km} km"><path d="M${p.x.toFixed(1)} ${(p.y + 4.5).toFixed(1)} l-3 -4.2 a3.6 3.6 0 1 1 6 0 Z" fill="#ff6b6b" stroke="#0b2a1f" stroke-width=".5"/><circle cx="${p.x.toFixed(1)}" cy="${(p.y - 1.4).toFixed(1)}" r="2" fill="#fff"/><text x="${p.x.toFixed(1)}" y="${(p.y - .6).toFixed(1)}" text-anchor="middle" font-size="2.6" font-weight="900" fill="#0b2a1f">${i + 1}</text></g>`).join('');
    $('pudoList').innerHTML = PUDOS.map((p, i) => `<button type="button" role="radio" aria-checked="false" data-i="${i}"><span class="n">${i + 1}</span><span><b>${esc(p.name)}</b><small>${esc(p.addr)}</small></span><span class="km">${p.km} km</span></button>`).join('');
    renderPudo();
  }
  function renderPudo() {
    $('pudoList').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', +b.dataset.i === pudo));
    $('pudoMap').querySelectorAll('.pin').forEach(g => { const on = +g.dataset.i === pudo; g.querySelector('path').setAttribute('fill', on ? '#9be86a' : '#ff6b6b'); g.setAttribute('aria-pressed', on); });
  }
  const pickPudo = e => { const t = e.target.closest('[data-i]'); if (!t) return; pudo = +t.dataset.i; renderPudo(); $('err').textContent = ''; };
  $('pudoList').addEventListener('click', pickPudo); $('pudoMap').addEventListener('click', pickPudo);
  $('pudoMap').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickPudo(e); } });
  $('ships').addEventListener('click', e => { const b = e.target.closest('[data-ship]'); if (!b) return; ship = b.dataset.ship; press($('ships'), 'ship', ship); $('pudoBox').hidden = ship !== 'pickup'; $('err').textContent = ''; update(); });
  ['st', 'pc', 'ct'].forEach(id => $(id).addEventListener('input', renderDeliv));
  $('pc').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, ''); });
  const MOBILE = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  press($('pays'), 'method', pay);
  $('pays').addEventListener('click', e => { const b = e.target.closest('[data-method]'); if (!b || b.hidden || b.disabled) return; pay = b.dataset.method; press($('pays'), 'method', pay); $('err').textContent = ''; renderStock(); update(); });
  $('schoolOpts').addEventListener('click', e => { const b = e.target.closest('[data-where]'); if (!b) return; where = b.dataset.where; press($('schoolOpts'), 'where', where); $('err').textContent = ''; renderDeliv(); });
  function renderStock() {
    const pre = stock <= 0;
    $('stockNum').textContent = `${Math.max(stock, 0)}/${STOCK_MAX}`;
    $('stockLabel').textContent = pre ? 'Uitverkocht' : stock <= 3 ? `Nog maar ${stock} over!` : 'Op voorraad';
    dots.querySelectorAll('i').forEach((d, i) => d.classList.toggle('gone', i >= stock));
    $('preBox').hidden = !pre;
    const late = new Date() > PRE_DEADLINE;
    $('preText').textContent = late ? 'Bestel je nu, dan komt hij kort na Kerstmis bij jou thuis.' : 'Bestel vóór 5 december, dan ligt hij met Kerstmis bij jou thuis.';
    $('ctaText').textContent = pre ? 'Pre-order plaatsen' : 'Bestelling plaatsen';
    $('payNote').textContent = pre
      ? 'Storm bouwt je BOT zodra je betaling binnen is.'
      : 'Je BOT komt zodra je betaling binnen is.';
  }

  let DISC = null;
  function discCents() { if (!DISC) return 0; const items = 1999 + (S.card ? 25 : 0) + (S.wrap ? 25 : 0);
    if (DISC.kind === 'percent') return Math.round(items * Math.min(DISC.value, 100) / 100); if (DISC.kind === 'amount') return Math.min(DISC.value, items); return DISC.kind === 'freeship' ? shipCents() : 0; }
  function discLabel() { return DISC.kind === 'percent' ? `${DISC.value}% korting` : DISC.kind === 'amount' ? `${eur(DISC.value)} korting` : DISC.kind === 'school' ? 'schoolmodus aan. Je kunt hem nu gratis op school laten afgeven en cash betalen' : 'gratis verzending met bpost'; }
  function totalCents() { return 1999 + (S.card ? 25 : 0) + (S.wrap ? 25 : 0) + shipCents() - discCents(); }
  function update() {
    const col = COLORS.find(c => c.id === S.color);
    $('engCount').textContent = `${S.engrave.length} / 14`;
    $('cardCount').textContent = `${S.cardText.length} / 160`;
    $('total').textContent = eur(totalCents());
    const chips = ['BOT Lite', col.name, engName() ? `Naam: ${engName()}` : (S.engOn ? null : 'Geen gravering'), S.card ? `Kaartje: ${CARDS[S.cardDesign - 1].name}${S.cardTo.trim() ? ' voor ' + S.cardTo.trim() : ''}` : null, S.wrap ? 'Ingepakt' : null].filter(Boolean);
    $('chips').innerHTML = chips.map(t => `<span class="chip">${t.replace(/[&<>]/g, '')}</span>`).join('');
    $('summary').innerHTML = [['BOT Lite · ' + col.name, 1999], engName() ? ['Gravering: ' + engName().replace(/[&<>]/g, ''), 0] : (S.engOn ? null : ['Geen gravering', null]),
      S.card ? ['Kaartje: ' + CARDS[S.cardDesign - 1].name, 25] : null, S.wrap ? ['Inpakken: ' + PAPERS[S.paper - 1].name, 25] : null,
      schoolDel() ? ['School levering', 0] : shipCents() ? ['bpost ' + (ship === 'pickup' ? 'afhaalpunt' : 'thuis'), shipCents()] : (!SCHOOL || where === 'adres') && zone() ? ['Persoonlijke levering', 0] : null,
      discCents() ? ['Korting (' + DISC.code.replace(/[&<>]/g, '') + ')', -discCents()] : null]
      .filter(Boolean).map(([l, c]) => `<div${c < 0 ? ' class="disc"' : ''}><span>${l}</span><b>${c < 0 ? '−' + eur(-c) : c ? eur(c) : c === 0 ? 'gratis' : '–'}</b></div>`).join('') + `<div class="sum"><span>Totaal</span><b>${eur(totalCents())}</b></div>`;
  }

  /* ---------- scroll: active step drives the preview ---------- */
  const steps = [...document.querySelectorAll('.step[data-view]')];
  const CAP = { front: 'Voorkant', bottom: 'Onderkant', card: 'Kaartje', wrap: 'Verpakking' };
  let active = steps[0];
  function pickActive() {
    const mid = innerHeight * .45; let best = steps[0], bd = 1e9;
    for (const s of steps) { const r = s.getBoundingClientRect(); const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid)); if (d < bd) { bd = d; best = s; } }
    if (best !== active) { active = best; turn = 1; }
    steps.forEach(s => s.classList.toggle('dim', s !== active));
    let v = active.dataset.view;
    if (v === 'card' && !S.card) v = 'card';
    S.view = v; $('cap').textContent = CAP[v];
  }
  addEventListener('scroll', pickActive, { passive: true }); addEventListener('resize', () => { pickActive(); paintThumbs(); });

  /* ---------- animation loop ---------- */
  let px = innerWidth / 2, py = innerHeight / 3, turn = 0, prev = performance.now(), blink = 0, nb = 1.8;
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true });
  const look = { lx: 0, ly: 0 };
  function lookAt(c) { const r = c.getBoundingClientRect(); const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height * .55); const d = Math.max(Math.hypot(dx, dy), 1), k = Math.min(d / 240, 1) / d; return [dx * k, dy * k]; }
  /* privacy: eyes shut on address fields, curious on e-mail */
  let focusMode = null, focusEl = null, peekT = 3, peek = 0;
  [['st', 'private'], ['pc', 'private'], ['ct', 'private'], ['em', 'curious'], ['nm', 'curious']].forEach(([id, m]) => {
    $(id).addEventListener('focus', () => { focusMode = m; focusEl = $(id); });
    $(id).addEventListener('blur', () => { focusMode = null; focusEl = null; peek = 0; });
  });
  function frame(now) {
    const dt = Math.min((now - prev) / 1000, .05); prev = now;
    nb -= dt; if (nb < 0 && blink <= 0) { blink = 1; nb = 2.2 + Math.random() * 3; }
    const bl = blink > 0 ? 1 - Math.abs(blink * 2 - 1) : 0; if (blink > 0) blink = Math.max(0, blink - dt * 7);
    const color = hexOf(S.color);
    if (focusMode === 'private' && !RM) { peekT -= dt; if (peek) { if (peekT < 0) { peek = 0; peekT = 2.5 + Math.random() * 3; } } else if (peekT < 0) { peek = Math.random() < .5 ? -1 : 1; peekT = .7; } }
    const mood = focusMode === 'private' ? 'closed' : hop > .2 ? 'happy' : 'normal';
    if (focusMode === 'curious' && focusEl) { const r = focusEl.getBoundingClientRect(); px = r.left + Math.min(r.width, 40 + focusEl.value.length * 8); py = r.top + r.height / 2; }
    const [tx, ty] = lookAt(heroC); look.lx += (tx - look.lx) * (RM ? 1 : .12); look.ly += (ty - look.ly) * (RM ? 1 : .12);
    paint(heroC, g => drawBot(g, { color, mood, peek, lx: look.lx, ly: look.ly, blink: bl }));
    if (hop > 0) hop = Math.max(0, hop - dt * .8);
    if (turn > 0) turn = Math.max(0, turn - dt * 2.6);
    const sq = RM ? 1 : 1 - Math.sin(turn * Math.PI) * .9;
    paint(view, g => {
      g.translate(50, 50); g.scale(sq, 1); g.translate(-50, -50);
      if (S.view === 'front') { g.translate(6, 8); g.scale(.88, .88); const [vx, vy] = focusMode === 'curious' ? lookAt(view) : [look.lx, look.ly]; drawBot(g, { color, mood, peek, lx: focusMode === 'curious' ? vx : look.lx, ly: focusMode === 'curious' ? vy : look.ly, blink: focusMode === 'private' ? 0 : bl }); }
      else if (S.view === 'bottom') drawBottom(g, color, S.engOn ? S.engrave : null);
      else if (S.view === 'card') { if (S.card) drawCard(g, S.cardDesign, S.cardText, false); else { g.globalAlpha = .35; drawCard(g, S.cardDesign, 'Zet het kaartje aan om je tekst te zien.', false); g.globalAlpha = 1; } }
      else drawWrap(g, S.wrap, S.paper);
    });
    requestAnimationFrame(frame);
  }

  /* ---------- submit ---------- */
  $('form').addEventListener('submit', e => {
    e.preventDefault();
    if (SCHOOL && !where) { $('err').textContent = 'Kies nog waar je hem wilt krijgen: op school of naar een adres.'; $('schoolOpts').querySelector('button').focus(); return; }
    const sd = schoolDel();
    const need = [['nm', 'je naam'], ['em', 'je e-mail']].concat(sd ? [] : [['st', 'je straat en huisnummer'], ['pc', 'je postcode'], ['ct', 'je gemeente']]);
    const miss = need.filter(([id]) => !$(id).value.trim());
    if (miss.length) { $('err').textContent = 'Vul nog in: ' + miss.map(m => m[1]).join(', ') + '.'; $(miss[0][0]).focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($('em').value.trim())) { $('err').textContent = 'Dat e-mailadres klopt niet. Kijk het even na.'; $('em').focus(); return; }
    if (!sd && zone() === null) { $('err').textContent = 'Vul je adres volledig in.'; $('pc').focus(); return; }
    if (!sd && zone() === false && !ship) { $('err').textContent = 'Kies hoe bpost hem mag leveren: afhaalpunt of thuis.'; $('ships').querySelector('button').focus(); return; }
    if (!sd && zone() === false && ship === 'pickup' && pudo < 0) { $('err').textContent = 'Kies nog een afhaalpunt op de kaart.'; $('pudoList').querySelector('button').focus(); return; }
    if (!pay) { $('err').textContent = 'Kies nog hoe je wilt betalen.'; $('pays').querySelector('button').focus(); return; }
    $('err').textContent = '';
    const btn = $('form').querySelector('button[type=submit]'); btn.disabled = true; const label = $('ctaText').textContent; $('ctaText').textContent = 'Even geduld…';
    const z = zone();
    const order = { model: 'lite', color: S.color, engraving: engName(), card: S.card, card_design: S.cardDesign, card_text: S.cardText, card_to: S.cardTo, card_from: S.cardFrom,
      wrap: S.wrap, wrap_paper: S.paper, customer_name: $('nm').value, email: $('em').value, street: $('st').value, postcode: $('pc').value, city: $('ct').value,
      discount_code: DISC ? DISC.code : '', payment: SCHOOL && pay === 'cash' ? 'cash' : 'overschrijving', school_key: SCHOOL ? 'SCHOOL' : '',
      delivery: sd ? 'school' : z ? 'personal' : ship === 'pickup' ? 'bpost_pickup' : 'bpost_home', pickup_point: !sd && ship === 'pickup' && PUDOS[pudo] ? `${PUDOS[pudo].name}, ${PUDOS[pudo].addr}` : '' };
    rpc('cb_place_order', { o: order }).then(res => {
      const wasPre = !!res.preorder;
      $('code').textContent = res.code;
      $('okTitle').textContent = wasPre ? 'Bedankt voor je pre-order!' : 'Bedankt voor je bestelling!';
      $('okText').textContent = `${wasPre ? 'Pre-order' : 'Bestelling'} van ${eur(res.total_cents)}. Levering naar ${whereTxt()}, ${etaTxt()}. Bewaar je bestelnummer.`;
      steps.forEach(s => s.hidden = true); $('ok').hidden = false; hop = 1;
      LAST = res; loadStock();
      if (res.payment === 'cash') { CASH = res.total_cents; $('payPanel').hidden = true; $('payLater').hidden = true; $('cashPanel').hidden = false; $('cashAmt').textContent = eur(res.total_cents); placed(); return; }
      showPay(res);
      if (PAYOK) { $('payPanel').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); $('paidBtn').focus({ preventScroll: true }); }
      else placed();
    }).catch(err => {
      const msg = err && err.message ? err.message : 'Er ging iets mis';
      if (/kortingscode/i.test(msg)) { DISC = null; $('promo').disabled = false; $('promoBtn').textContent = 'Toepassen'; promoMsg(msg + '.', 'no'); update(); }
      $('err').textContent = msg + '. Probeer het nog eens.';
    }).finally(() => { btn.disabled = false; $('ctaText').textContent = label; });
  });
  let CASH = 0;
  /* ---------- bank transfer: EPC QR + copy buttons ---------- */
  let PAYOK = false;
  const fmtIban = v => v.replace(/(.{4})/g, '$1 ').trim();
  function showPay(res) {
    const iban = String(res.pay_iban || ''), name = String(res.pay_name || ''), ref = String(res.pay_ref || ''), cents = Number(res.total_cents);
    PAYOK = /^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban) && name.length > 1 && /^\+\+\+\d{3}\/\d{4}\/\d{5}\+\+\+$/.test(ref) && cents > 0;
    $('payPanel').hidden = !PAYOK; $('payLater').hidden = PAYOK;
    if (!PAYOK) return;
    const amount = (cents / 100).toFixed(2);
    $('payPanel').classList.toggle('mobile', MOBILE);
    const rows = [['Naam', name, name], ['Rekeningnummer', fmtIban(iban), iban], ['Bedrag', eur(cents), amount.replace('.', ',')], ['Mededeling', ref, ref]];
    const box = $('payRows'); box.textContent = '';
    rows.forEach(([label, show, copy]) => {
      const r = document.createElement('div'); r.className = 'prow';
      const t = document.createElement('div'); const s = document.createElement('small'); s.textContent = label; const b = document.createElement('b'); b.textContent = show; t.append(s, b);
      const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = 'Kopieer'; btn.setAttribute('aria-label', label + ' kopiëren');
      btn.addEventListener('click', async () => { try { await navigator.clipboard.writeText(copy); btn.textContent = 'Gekopieerd ✓'; btn.classList.add('ok'); setTimeout(() => { btn.textContent = 'Kopieer'; btn.classList.remove('ok'); }, 2000); } catch (e) { btn.textContent = 'Lukt niet'; } });
      r.append(t, btn); box.append(r);
    });
    // EPC "SEPA credit transfer" QR (version 002): read by Belgian banking apps
    const epc = ['BCD', '002', '1', 'SCT', '', name.slice(0, 70), iban, 'EUR' + amount, '', '', ref].join('\n');
    try { qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; const q = qrcode(0, 'M'); q.addData(epc, 'Byte'); q.make();
      const c = $('payQr'), g = c.getContext('2d'), n = q.getModuleCount(), m = 4, sz = c.width, px = sz / (n + m * 2);
      g.fillStyle = '#fff'; g.fillRect(0, 0, sz, sz); g.fillStyle = '#000';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect(Math.floor((x + m) * px), Math.floor((y + m) * px), Math.ceil(px), Math.ceil(px));
    } catch (e) { $('payQrWrap').hidden = true; }
  }
  /* ---------- discount code ---------- */
  function promoMsg(t, cls) { const m = $('promoMsg'); m.textContent = t; m.className = 'promomsg' + (cls ? ' ' + cls : ''); }
  function setSchool(on) { SCHOOL = on; if (!on) { where = ''; press($('schoolOpts'), 'where', ''); } renderDeliv(); }
  let quiet = false;
  function applyPromo() {
    if (DISC) { DISC = null; $('promo').value = ''; $('promo').disabled = false; $('promoBtn').textContent = 'Toepassen'; promoMsg(''); update(); return; }
    const code = $('promo').value.trim().toUpperCase(); if (!code) { $('promo').focus(); return; }
    $('promoBtn').disabled = true;
    rpc('cb_check_code', { p_code: code }).then(j => {
      if (!j || !j.valid) { promoMsg('Deze code werkt niet. Kijk hem even na.', 'no'); return; }
      if (j.kind === 'school') { $('promo').value = ''; promoMsg('✓ Schoolmodus staat aan. Heb je nog een kortingscode? Vul hem hier in.', 'ok'); setSchool(true); if (!quiet) $('schoolBox').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); return; }
      DISC = j; $('promo').value = j.code; $('promo').disabled = true; $('promoBtn').textContent = 'Verwijderen';
      promoMsg(`✓ Code ${j.code}: ${discLabel()}` + (j.kind === 'freeship' && zone() ? ' (je levering is al gratis)' : ''), 'ok');
      update();
    }).catch(() => promoMsg('Even geen verbinding. Probeer het zo nog eens.', 'no')).finally(() => { $('promoBtn').disabled = false; });
  }
  $('promoBtn').addEventListener('click', () => { quiet = false; applyPromo(); });
  /* the school link (/school) turns on school mode; the discount field stays free for any other code.
     ?code=XYZ still fills in and applies a normal code (old ?code=SCHOOL links also open school mode) */
  setTimeout(() => { try { const sp = new URLSearchParams(location.search), q = (sp.get('code') || '').toUpperCase();
    if (/^\/school\/?$/i.test(location.pathname) || sp.has('school') || q === 'SCHOOL') setSchool(true);
    if (q && q !== 'SCHOOL' && /^[A-Z0-9]{3,20}$/.test(q)) { $('promo').value = q; quiet = true; applyPromo(); } } catch (e) {} }, 0);
  $('promo').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); quiet = false; applyPromo(); } });
  /* ---------- order placed: BOT goes into its box ---------- */
  let animStart = 0, animOn = false;
  let LAST = null;
  $('paidBtn').addEventListener('click', () => {
    const b = $('paidBtn'); b.classList.add('done'); b.firstChild.textContent = 'Bedankt! ';
    if (LAST) rpc('cb_claim_paid', { p_code: LAST.code, p_ref: LAST.pay_ref }).catch(() => {});
    placed(true);
  });
  function placed(paid) {
    $('celTitle').textContent = paid ? 'Bedankt voor je betaling!' : 'Bestelling geplaatst!';
    $('celebrate').hidden = false; $('celClose').hidden = true; $('celText').textContent = 'Je BOT gaat in zijn doosje…'; document.body.style.overflow = 'hidden';
    setTimeout(() => { $('celText').textContent = (paid ? 'Storm kijkt je betaling na en maakt je BOT klaar.' : CASH ? `Betaal ${eur(CASH)} cash aan Storm, buiten de school.` : PAYOK ? 'Nu nog betalen met je bank-app.' : 'Je krijgt de betaalgegevens binnen 24 uur per mail.') + ` Verwachte levering: ${etaTxt()}.`; $('celClose').firstChild.textContent = 'Verder '; $('celClose').hidden = false; $('celClose').focus(); }, RM ? 0 : 3700);
    animStart = performance.now(); animOn = true; requestAnimationFrame(boxFrame);
  }
  $('celClose').addEventListener('click', () => { $('celebrate').hidden = true; animOn = false; document.body.style.overflow = ''; $('ok').scrollIntoView({ block: 'center' }); });
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3);
  const bounce = t => { t = Math.min(Math.max(t, 0), 1); const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; };
  const seg = (t, a, b) => (t - a) / (b - a);
  function boxFrame(now) {
    const t = RM ? 9 : (now - animStart) / 1000, color = hexOf(S.color);
    const KR = '#c9a272', KD = '#a8804f', BX = 20, BW = 60, BT = 56, BH = 32;
    paint($('boxAnim'), g => {
      // floor shadow
      const hopY = t > 3.1 ? -Math.abs(Math.sin((t - 3.1) * 7)) * 3 * Math.max(0, 1 - (t - 3.1) / 1.2) : 0;
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(50, 92, 34, 3.5, 0, 0, 7); g.fill();
      g.save(); g.translate(0, hopY);
      // box back (inside)
      g.fillStyle = KD; rr(g, BX + 3, BT - 6, BW - 6, 10, 2); g.fill();
      // BOT drops in (0.3 → 1.1s)
      const drop = bounce(seg(t, .35, 1.15)), by = -30 + drop * 62;
      if (t < 1.6) { g.save(); g.beginPath(); g.rect(0, -50, 100, BT + 50); g.clip(); g.translate(30, by); g.scale(.4, .4);
        drawBot(g, { color, mood: 'happy', lx: 0, ly: 0, blink: 0 }); g.restore(); }
      // box front
      g.fillStyle = KR; rr(g, BX, BT, BW, BH, 3); g.fill(); g.lineWidth = 1.6; g.strokeStyle = OUT; g.stroke();
      g.fillStyle = KD; g.fillRect(BX + 2, BT + 2, BW - 4, 1.4);
      // lid falls (1.3 → 1.9s)
      const lid = bounce(seg(t, 1.3, 1.95)), ly = -20 + lid * (BT - 6 + 20);
      if (t > 1.3) { g.fillStyle = KR; rr(g, BX - 3, ly, BW + 6, 9, 2.5); g.fill(); g.lineWidth = 1.6; g.strokeStyle = OUT; g.stroke(); g.fillStyle = KD; g.fillRect(BX - 1, ly + 6.5, BW + 2, 1.2); }
      const closed = t > 1.95;
      if (closed) {
        const top = BT - 6, h = BH + 6;
        if (S.wrap) {
          // paper sweeps over (2.0 → 2.6s), then ribbon
          const w = ease(seg(t, 2.0, 2.6)) * (BW + 6);
          g.save(); g.beginPath(); g.rect(BX - 3, top, w, h); g.clip(); paper(g, S.paper, BX - 3, top, BW + 6, h); g.restore();
          if (w > 0) { g.lineWidth = 1.6; g.strokeStyle = OUT; g.strokeRect(BX - 3, top, w, h); }
          const r = ease(seg(t, 2.6, 2.9));
          if (r > 0) { g.fillStyle = '#ffd84d'; g.fillRect(50 - 2.5, top, 5, h * r); g.fillRect(BX - 3, top + h / 2 - 2.5, (BW + 6) * r, 5);
            g.save(); g.translate(50, top); g.scale(r, r); g.fillStyle = '#ffd84d'; g.strokeStyle = '#d9a900'; g.lineWidth = .8;
            for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 6, -4, 6, 4, sx * .5, 0, 7); g.fill(); g.stroke(); }
            g.beginPath(); g.arc(0, -2, 2.6, 0, 7); g.fill(); g.stroke(); g.restore(); }
        } else {
          // tape strip + label
          const r = ease(seg(t, 2.0, 2.4));
          g.fillStyle = 'rgba(255,240,200,.85)'; g.fillRect(50 - 5, top, 10, (h * .45) * r);
          if (t > 2.4) { g.fillStyle = '#fff'; rr(g, 38, BT + 14, 24, 10, 2); g.fill(); g.lineWidth = 1; g.strokeStyle = OUT; g.stroke();
            g.fillStyle = OUT; g.font = '700 5px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('BOT', 50, BT + 21); g.textAlign = 'start'; }
        }
        // card lands on top (2.9 → 3.3s)
        if (S.card && t > 2.9) { const c = bounce(seg(t, 2.9, 3.35)); g.save(); g.translate(68, -20 + c * (top - 6 + 20)); g.rotate(.18); drawFront(g, S.cardDesign, -9, -9, 18); g.restore(); }
      }
      g.restore();
      // sparkles at the end
      if (t > 3.1) { const k = Math.min((t - 3.1) / .8, 1); g.globalAlpha = 1 - Math.max(0, (t - 4.4) / 1.2);
        g.fillStyle = '#ffd84d'; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 - Math.PI / 2, d = 10 + k * 28, sx = 50 + Math.cos(a) * d * 1.2, sy = 46 + Math.sin(a) * d * .7;
          g.beginPath(); for (let j = 0; j < 10; j++) { const rr2 = j % 2 ? 1 : 2.6, b = j * Math.PI / 5 - Math.PI / 2; g.lineTo(sx + Math.cos(b) * rr2, sy + Math.sin(b) * rr2); } g.fill(); }
        g.globalAlpha = 1; }
    });
    if (animOn && !RM && t < 6) requestAnimationFrame(boxFrame);
  }

  renderStock(); update(); pickActive(); requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(paintThumbs);
})();
