(() => {
  const SB = 'https://zsvdzwcinwcbfiblzbot.supabase.co/rest/v1/rpc/', SBK = 'sb_publishable_an_V54P_c_nZx1bMhwLumA_3qD3laQ7';
  const rpc = (fn, body) => fetch(SB + fn, { method: 'POST', headers: { apikey: SBK, Authorization: 'Bearer ' + SBK, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(async r => { const j = await r.json().catch(() => null); if (!r.ok) throw new Error((j && j.message) || 'Fout'); return j; });
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const eur = c => '€' + (c / 100).toFixed(2).replace('.', ',');
  const HEX = { groen: '#9be86a', rood: '#ff6b6b', blauw: '#5fb4ff', geel: '#ffd84d' };
  const CARD = ['', 'Sneeuw', 'Kerstboom', 'Cadeautje', 'Sterren'], PAPER = ['', 'Rood met katjes', 'Kraft met teckels', 'Kraft met hulst'];
  const DEL = { personal: 'Persoonlijke levering (gratis)', bpost_pickup: 'bpost afhaalpunt', bpost_home: 'bpost thuis', school: 'Op school afgeven (gratis)' };
  const STAT = ['nieuw', 'betaald', 'verzonden', 'geleverd', 'geannuleerd'];
  let key = '', orders = [], filter = 'alle';
  try { key = sessionStorage.getItem('cbk') || ''; } catch (e) {}
  // quick-login link: /admin#k=<key>. The part after # never reaches the server; it is removed from the address bar right away.
  if (location.hash.startsWith('#k=')) { try { key = decodeURIComponent(location.hash.slice(3)); } catch (e) {} history.replaceState(null, '', location.pathname); }

  async function load() {
    try { orders = await rpc('cb_orders_list', { p_key: key }); $('login').hidden = true; $('app').hidden = false; $('linkBtn').hidden = false; $('outBtn').hidden = false; try { sessionStorage.setItem('cbk', key); } catch (e) {} render(); loadCodes(); loadPay(); }
    catch (e) { $('lerr').textContent = 'Verkeerde sleutel of geen verbinding.'; $('login').hidden = false; $('app').hidden = true; }
  }
  function render() {
    const live = orders.filter(o => o.status !== 'geannuleerd');
    const n = s => live.filter(o => o.status === s).length;
    $('stats').innerHTML = [[live.length, 'bestellingen'], [n('nieuw'), 'nog te betalen'], [n('betaald'), 'betaald, nog te bouwen'], [live.filter(o => !o.preorder).length + '/8', 'voorraad verkocht'], [eur(live.filter(o => ['betaald', 'verzonden', 'geleverd'].includes(o.status)).reduce((a, o) => a + o.total_cents, 0)), 'ontvangen']]
      .map(([b, s]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
    const rows = orders.filter(o => filter === 'alle' || o.status === filter);
    $('list').innerHTML = rows.length ? rows.map(o => `
      <article class="o">
        <header><span class="code">${esc(o.order_code)}</span><span class="pill s-${esc(o.status)}">${esc(o.status)}</span>${o.preorder ? '<span class="pill pre">pre-order</span>' : ''}${o.paid_claimed_at && o.status === 'nieuw' ? '<span class="pill claim">klant zegt: betaald</span>' : ''}
          <span class="when">${esc(new Date(o.created_at).toLocaleString('nl-BE', { dateStyle: 'medium', timeStyle: 'short' }))}</span></header>
        <div class="grid">
          <div><small>Klant</small>${esc(o.customer_name)}<br><a class="mail" href="mailto:${esc(o.email)}?subject=${encodeURIComponent('Je Christmas BOT ' + o.order_code)}">${esc(o.email)}</a></div>
          <div><small>Adres</small>${esc(o.street)}<br>${esc(o.postcode)} ${esc(o.city)}</div>
          <div><small>Levering</small>${esc(DEL[o.delivery] || o.delivery || '–')}${o.pickup_point ? '<br>' + esc(o.pickup_point) : ''}${o.delivery === 'school' && o.note ? '<br>Klas: <b>' + esc(o.note) + '</b>' : ''}</div>
          <div><small>BOT</small><span class="dot" style="background:${HEX[o.color] || '#ccc'}"></span>BOT Lite · ${esc(o.color)}<br>Gravering: ${o.engraving ? '<b>' + esc(o.engraving) + '</b>' : 'geen'}</div>
          <div><small>Kaartje</small>${o.card ? esc(CARD[o.card_design] || '') + '<br>Aan: ' + esc(o.card_to || '–') + ' · Van: ' + esc(o.card_from || '–') + '<br><i>' + esc(o.card_text || '') + '</i>' : 'nee'}</div>
          <div><small>Inpakken</small>${o.wrap ? esc(PAPER[o.wrap_paper] || '') : 'nee'}</div>
          <div><small>Mededeling</small>${o.pay_ref ? '<span class="ref">' + esc(o.pay_ref) + '</span>' : '–'}<br><small style="margin-top:6px">Betaling</small>${o.payment === 'cash' ? '<b>cash, buiten de school</b>' : o.pay_channel === 'whatsapp' ? 'betaallink via WhatsApp<br>' + esc(o.phone || '') + ' <a class="mail" target="_blank" rel="noopener" href="https://wa.me/32' + esc(String(o.phone || '').replace(/^0/, '')) + '?text=' + encodeURIComponent('Hoi ' + o.customer_name + '! Hier is de betaallink voor je Christmas BOT ' + o.order_code + ' (' + eur(o.total_cents) + '): ') + '">Open WhatsApp</a>' : o.pay_channel === 'mail' ? 'betaallink via mail' : o.pay_channel === 'qr' ? 'QR / overschrijving' : esc(o.payment || '')}</div>
          <div><small>Totaal</small><span class="total">${eur(o.total_cents)}</span>${o.shipping_cents ? '<br>waarvan verzending ' + eur(o.shipping_cents) : ''}${o.discount_cents ? '<br>korting ' + esc(o.discount_code) + ': −' + eur(o.discount_cents) : ''}</div>
        </div>
        <div class="act"><label>Status <select data-id="${o.id}">${STAT.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label></div>
      </article>`).join('') : '<p class="empty">Nog geen bestellingen hier.</p>';
  }
  $('lf').addEventListener('submit', e => { e.preventDefault(); key = $('key').value.trim(); $('lerr').textContent = ''; load(); });
  $('refresh').addEventListener('click', load);
  document.querySelector('.bar').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; document.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); });
  $('list').addEventListener('change', async e => { const s = e.target.closest('select[data-id]'); if (!s) return;
    try { await rpc('cb_order_set_status', { p_key: key, p_id: +s.dataset.id, p_status: s.value }); const o = orders.find(x => x.id == s.dataset.id); if (o) o.status = s.value; render(); }
    catch (err) { alert('Opslaan mislukt'); } });
  /* payout details: only the last 4 digits ever come back to this page */
  async function loadPay() { try { const s = await rpc('cb_pay_settings_get', { p_key: key });
    $('payState').innerHTML = s.set ? `<span class="ok-msg">✓ Ingesteld:</span> ${esc(s.name)} · rekening eindigt op <b>${esc(s.iban_end)}</b>` : 'Nog niet ingesteld: klanten krijgen dan de melding dat de betaalgegevens per mail komen.'; } catch (e) {} }
  $('pf').addEventListener('submit', async e => { e.preventDefault();
    try { await rpc('cb_pay_settings_save', { p_key: $('p_key').value, p_name: $('p_name').value, p_iban: $('p_iban').value }); $('pf').reset(); loadPay(); }
    catch (err) { $('payState').innerHTML = '<span style="color:#b3261e;font-weight:800">' + esc(/wrong key/.test(err.message) ? 'Verkeerde sleutel, niets gewijzigd' : (err.message || 'Opslaan mislukt')) + '</span>'; } });
  $('linkBtn').addEventListener('click', async () => {
    const link = location.origin + '/admin#k=' + encodeURIComponent(key), m = $('linkMsg');
    try { await navigator.clipboard.writeText(link); m.textContent = '✓ Gekopieerd. Bewaar deze link als bladwijzer op je eigen gsm of computer. Deel hem met niemand: wie de link heeft, ziet je bestellingen.'; }
    catch (e) { m.textContent = 'Kopiëren lukte niet. Je link is: ' + link; }
    m.hidden = false; });
  $('outBtn').addEventListener('click', () => { try { sessionStorage.removeItem('cbk'); } catch (e) {} key = ''; location.replace(location.pathname); });
  /* discount codes */
  let codes = [];
  const kindTxt = c => c.kind === 'percent' ? c.value + '% korting' : c.kind === 'amount' ? eur(c.value) + ' korting' : c.kind === 'school' ? 'schoolmodus (school levering + cash)' : 'gratis verzending';
  async function loadCodes() { try { codes = await rpc('cb_discount_list', { p_key: key }); } catch (e) { codes = []; } renderCodes(); }
  function renderCodes() {
    $('codes').innerHTML = codes.length ? codes.map(c => `<div class="crow${c.active ? '' : ' off'}"><b>${esc(c.code)}</b><span>${esc(kindTxt(c))}</span><span>${c.uses}${c.max_uses ? ' / ' + c.max_uses : ''} keer gebruikt</span>
      <button type="button" data-code="${esc(c.code)}">${c.active ? 'Uitzetten' : 'Aanzetten'}</button></div>`).join('') : '<p class="hintc">Nog geen codes.</p>';
  }
  $('cf').addEventListener('submit', async e => { e.preventDefault();
    const kind = $('c_kind').value, raw = +$('c_val').value || 0, max = $('c_max').value ? +$('c_max').value : null;
    const value = kind === 'amount' ? Math.round(raw * 100) : kind === 'percent' ? Math.min(100, Math.round(raw)) : 0;
    try { await rpc('cb_discount_save', { p_key: key, p_code: $('c_code').value.trim().toUpperCase(), p_kind: kind, p_value: value, p_max_uses: max, p_active: true }); $('cf').reset(); loadCodes(); }
    catch (err) { $('codes').insertAdjacentHTML('afterbegin', '<p class="err">Opslaan mislukt: code moet 3 tot 20 tekens zijn.</p>'); } });
  $('codes').addEventListener('click', async e => { const b = e.target.closest('[data-code]'); if (!b) return; const c = codes.find(x => x.code === b.dataset.code);
    try { await rpc('cb_discount_save', { p_key: key, p_code: c.code, p_kind: c.kind, p_value: c.value, p_max_uses: c.max_uses, p_active: !c.active }); loadCodes(); } catch (err) {} });
  if (key) load();
})();
