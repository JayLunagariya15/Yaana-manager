/* UI engine: icons, theme, router, files, forms, lists, modal */
'use strict';
(function () {
const A = App, $ = s => document.querySelector(s), esc = A.esc;
A.$ = $;

/* ---------- icons ---------- */
const P = {
  cash: 'M3 7h18v10H3zM12 15a3 3 0 100-6 3 3 0 000 6zM6 10v4M18 10v4',  sun: 'M12 4V2M12 22v-2M4.9 4.9 3.5 3.5M20.5 20.5l-1.4-1.4M4 12H2M22 12h-2M4.9 19.1l-1.4 1.4M20.5 3.5l-1.4 1.4M12 16a4 4 0 100-8 4 4 0 000 8z', moon: 'M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z', phone: 'M7 2h10v20H7zM11 18h2',  menu: 'M4 7h16M4 12h10M4 17h16', khata: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3', chev: 'M9 6l6 6-6 6', back: 'M15 5l-7 7 7 7',
  home: 'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z', truck: 'M3 6h11v10H3zM14 9h4l3 3v4h-7zM7 20a2 2 0 100-4 2 2 0 000 4zM17 20a2 2 0 100-4 2 2 0 000 4',
  route: 'M6 20a2 2 0 100-4 2 2 0 000 4zM18 8a2 2 0 100-4 2 2 0 000 4zM6 16V9a4 4 0 014-4h2M18 8v7a4 4 0 01-4 4h-2', wallet: 'M3 7h15a3 3 0 013 3v8a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 7l12-4v4M16 14h2',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', fuel: 'M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M3 21h12M14 9h2a2 2 0 012 2v5a2 2 0 004 0V8l-3-3M7 8h4',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0', people: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M16 4a4 4 0 010 7M22 21a7 7 0 00-5-6.7',
  store: 'M3 9l2-5h14l2 5M3 9h18v2a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0zM5 13v8h14v-8', invoice: 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6',
  in: 'M12 3v12M7 10l5 5 5-5M4 21h16', out: 'M12 21V9M7 14l5-5 5 5M4 3h16', note: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
  hand: 'M7 11V6a2 2 0 014 0v5M11 10V4a2 2 0 014 0v7M15 9a2 2 0 014 0v5a7 7 0 01-7 7h-1a6 6 0 01-5-3l-3-5a2 2 0 013-2l2 2', doc: 'M6 2h9l5 5v15H6zM14 2v6h6',
  wrench: 'M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z', clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  tyre: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 15a3 3 0 100-6 3 3 0 000 6zM12 3v6M12 15v6M3 12h6M15 12h6', bank: 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18',
  swap: 'M7 4l-4 4 4 4M3 8h14M17 20l4-4-4-4M21 16H7', tax: 'M19 5L5 19M7 9a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z',
  key: 'M15 7a4 4 0 11-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0115 7z', chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
  check: 'M5 12l5 5L20 7', x: 'M6 6l12 12M18 6L6 18', cam: 'M3 8h4l2-3h6l2 3h4v12H3zM12 17a4 4 0 100-8 4 4 0 000 8z', cloud: 'M7 18a5 5 0 01-.5-10A6 6 0 0118 9a4.5 4.5 0 01-1 9z',
  toll: 'M4 21V8M20 21V8M2 8h20M4 4h16v4H4zM8 12h8', alert: 'M12 3l10 18H2zM12 10v5M12 18v.5', list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  history: 'M3 12a9 9 0 109-9 9 9 0 00-7 3.3M3 4v5h5M12 7v5l3 2', box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  office: 'M4 21V5l8-3 8 3v16M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4', road: 'M8 3L4 21M16 3l4 18M12 5v3M12 11v3M12 17v3', finance: 'M12 2v20M17 6H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16', lock: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4', plus: 'M12 5v14M5 12h14', edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3', link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  pin: 'M12 21s7-6 7-11a7 7 0 00-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z', palette: 'M12 3a9 9 0 000 18c1 0 2-.8 2-2 0-1.5 1-2 2-2h2a3 3 0 003-3c0-6-4-11-9-11zM7.5 11h.01M10 7h.01M15 7h.01'
};
A.ic = (n, cls) => `<svg class="i ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.grid}"/></svg>`;
/* one colour per kind of icon, used as a soft tint behind it (both appearances) */
A.icColor = { fuel: '#D9542B', toll: '#0F8A7E', user: '#7A4CC2', box: '#B7791F', wrench: '#C2410C', tyre: '#4B5D73', road: '#9A6B16', shield: '#2563C9', doc: '#6D4FD1', finance: '#BE3A5F', office: '#3F6BB8', tax: '#8E5A2B',
  wallet: '#2E6FD0', in: '#2E8A55', out: '#C2364A', hand: '#C77A12', cam: '#8A44C9', route: '#0E8C7F', invoice: '#3557C4', swap: '#0E7490', truck: '#B45309', clock: '#0B83A6', check: '#2E8A55', note: '#6B7280',
  key: '#A16207', history: '#64748B', upload: '#2F7BD8', people: '#C0397E', store: '#8B4FCF', bank: '#2552B8', chart: '#0A74A8', alert: '#D2352F', gear: '#5B6478', cloud: '#2F86C9', palette: '#C0397E', grid: '#5B6BB5', link: '#3557C4', lock: '#5B6478', list: '#5B6BB5', plus: '#2E8A55', home: '#24305E', khata: '#8E5A2B' };
A.icColor.cash = '#2E8A55';
A.icCol = n => A.icColor[n] || '#5B6BB5';
A.kindIcon = { fuel: 'fuel', toll: 'toll', staff: 'user', cargo: 'box', repair: 'wrench', tyre: 'tyre', road: 'road', insurance: 'shield', permit: 'doc', finance: 'finance', office: 'office', tax: 'tax' };
A.catColor = id => (A.catOf(id) || {}).color || 'var(--ac)';

/* ---------- theme ---------- */
A.SKINS = [
  { id: 'heritage', name: 'Heritage', note: 'Indigo and saffron, Martel numbers, Gujarati labels under English.', c: ['#24305E', '#E2952B', '#9E3B2F', '#EEF0F5', '#fff'], font: 'Martel' },
];
A.PALETTES = [
  { id: 'emerald', name: 'Graphite and emerald', c: ['#1F2A2E', '#0F7A62', '#8FD3BF', '#F3F5F4'] },
];
A.applyTheme = () => {
  const t = A.S.settings.theme, r = document.documentElement; t.skin = 'heritage'; if (t.gu == null) t.gu = true;
  t.pal = 'emerald'; // the app has one colour theme
  r.setAttribute('data-skin', 'heritage'); r.setAttribute('data-pal', t.pal); r.style.removeProperty('--ac'); r.style.removeProperty('--acInk');
  if (t.mode === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', t.mode);
  r.setAttribute('data-size', t.size);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = (A.PALETTES.find(p => p.id === t.pal) || A.PALETTES[0]).c[0];
};
/* Gujarati sub-labels shown under the English ones (Settings → Appearance can turn them off) */
A.logo = (px = 52) => `<svg class="ylogo" viewBox="0 0 512 512" width="${px}" height="${px}" aria-hidden="true"><rect width="512" height="512" rx="112" style="fill:var(--sf)"/><path d="M0 452 ${Array.from({ length: 38 }, (_, i) => `L${7 + 14 * i} 464 L${14 + 14 * i} 452`).join(' ')} V400 H512 V512 H0 Z" style="fill:var(--hd)"/><rect x="70" y="150" width="250" height="170" rx="14" fill="#fff"/><line x1="195" y1="150" x2="195" y2="320" stroke-width="10" style="stroke:var(--hd)"/><g stroke-width="7" stroke-linecap="round" opacity=".7" style="stroke:var(--hd)"><line x1="95" y1="195" x2="175" y2="195"/><line x1="95" y1="230" x2="175" y2="230"/><line x1="95" y1="265" x2="160" y2="265"/><line x1="215" y1="195" x2="295" y2="195"/><line x1="215" y1="230" x2="295" y2="230"/><line x1="215" y1="265" x2="280" y2="265"/></g><path d="M332 200 H400 L446 250 V320 H332 Z" style="fill:var(--hd)"/><path d="M350 214 H394 L426 250 H350 Z" style="fill:var(--sf)"/><rect x="60" y="318" width="392" height="20" rx="6" style="fill:var(--hd)"/><circle cx="140" cy="350" r="36" stroke-width="16" style="fill:var(--sf);stroke:var(--hd)"/><circle cx="388" cy="350" r="36" stroke-width="16" style="fill:var(--sf);stroke:var(--hd)"/></svg>`;
A.GU = {
  'Home': 'ઘર', 'Trips': 'ટ્રીપ', 'Expenses': 'ખર્ચ', 'Fleet': 'ગાડીઓ', 'More': 'વધુ',
  'Add expense': 'ખર્ચ ઉમેરો', 'Fuel / diesel': 'ડીઝલ', 'Add fuel': 'ડીઝલ', 'Snap a bill': 'બિલ ફોટો', 'Repeat a trip': 'ફરી ટ્રીપ', 'New trip': 'નવી ટ્રીપ',
  'Money received': 'જમા', 'Receive payment': 'જમા', 'Give advance': 'ઉપાડ', 'Pay vendor': 'ચૂકવણી', 'Upload document': 'કાગળ', 'Upload POD': 'POD ફોટો',
  'Move money': 'ફેરબદલ', 'FASTag recharge': 'ફાસ્ટેગ', 'Create invoice': 'બિલ બનાવો', 'Settle driver': 'હિસાબ',
  'Invoices': 'બિલ', 'Credit notes': 'જમા નોંધ', 'Vendor bills': 'ખરીદી બિલ', 'Vendor payments': 'ચૂકવણી', 'Customers': 'ગ્રાહક', 'Vendors': 'વેપારી',
  'Drivers & helpers': 'ડ્રાઇવર', 'Driver advances': 'ઉપાડ', 'Documents': 'કાગળો', 'Maintenance': 'રિપેર', 'Service plan': 'સર્વિસ', 'Tyres': 'ટાયર',
  'Reports': 'રિપોર્ટ', 'Alerts': 'યાદી', 'Settings': 'સેટિંગ્સ', 'Users & roles': 'યુઝર', 'Backup & sync': 'બેકઅપ', 'Activity log': 'નોંધ',
  'Import a list': 'યાદી ઉમેરો', 'Simple / full mode': 'સરળ મોડ', 'Appearance': 'દેખાવ', 'Accounts': 'ખાતાં', 'Tax records': 'ટેક્સ',
  'Fuel & energy': 'ડીઝલ', 'Toll & road charges': 'ટોલ', 'Driver & staff': 'પગાર, ભથ્થું', 'Loading & unloading': 'હમાલી', 'Repairs & maintenance': 'રિપેર',
  'Tyres & wheels': 'ટાયર', 'Roadside & operating': 'રસ્તા ખર્ચ', 'Insurance': 'વીમો', 'Permits, tax & compliance': 'પરમિટ, RTO', 'Finance & loan': 'લોન', 'Office & admin': 'ઓફિસ', 'Tax & adjustments': 'ટેક્સ',
  'Quick add': 'ઝડપી ઉમેરો', 'Quick actions': 'ઝડપી કામ', 'Needs attention': 'ધ્યાન આપો', 'Money': 'પૈસા', 'People': 'લોકો',
  'Cash + bank + UPI': 'રોકડ, બેંક', 'Customers owe you': 'લેણું', 'You owe vendors': 'દેણું', 'Driver advances out': 'ઉપાડ બાકી', 'Active trips': 'ચાલુ ટ્રીપ',
  'Trucks free': 'ખાલી ગાડી', 'Cash & bank': 'રોકડ, બેંક', 'FASTag & toll': 'ફાસ્ટેગ', 'Approvals': 'મંજૂરી', 'Trips completed': 'પૂરી ટ્રીપ', 'Under repair': 'રિપેરમાં',
  'Diesel': 'ડીઝલ', 'Expense': 'ખર્ચ', 'Money in': 'જમા', 'Advance': 'ઉપાડ', 'Bill photo': 'બિલ ફોટો', 'Khata': 'ખાતું', 'Fuel & mileage': 'ડીઝલ, એવરેજ', 'FASTag': 'ફાસ્ટેગ', 'Fleet tools': 'ગાડીનાં કામ', 'Fuel this month': 'ડીઝલ', 'Toll this month': 'ટોલ', 'Net cash this month': 'રોકડ બચત', 'Documents expiring': 'કાગળ પૂરા થાય', 'Cash view': 'રોકડ હિસાબ', 'Details': 'વિગત',
};
A.guOn = () => A.S && A.S.settings.theme.gu !== false;
A.addGu = root => {
  if (!root || !A.guOn()) return;
  root.querySelectorAll('.tile>span:not(.gu-done),.kpi:not(.hero)>span:first-child:not(.gu-done),.sec:not(.gu-done)').forEach(el => {
    const node = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (!node) return;
    const key = node.textContent.trim().replace(/\s*\(\d+\)$/, ''); const g = A.GU[key]; el.classList.add('gu-done'); if (!g) return;
    const s = document.createElement('small'); s.className = 'gu'; s.lang = 'gu'; s.textContent = g; node.after(s);
  });
};
A.accents = ['#0b5d63', '#1f4e79', '#2f6fd6', '#6b3fa0', '#b42318', '#c8371e', '#d9822b', '#b8860b', '#1d7a3a', '#2a2a2a'];

/* ---------- toast / modal ---------- */
let tT; A.toast = (m) => { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(tT); tT = setTimeout(() => t.style.display = 'none', 2600); };
A.modal = (html, onMount) => { $('#sheet').innerHTML = html; $('#modal').classList.add('on'); A.addGu($('#sheet')); if (onMount) onMount($('#sheet')); if (A.syncBack) A.syncBack(); };
A.closeModal = () => { $('#modal').classList.remove('on'); $('#sheet').innerHTML = ''; if (A.syncBack) A.syncBack(); };
A.confirm = (msg, yes, label, danger) => A.modal(`<h2>${esc(msg)}</h2><div class="actions"><button class="btn" data-x>Cancel</button><button class="btn ${danger ? 'bad' : 'pri'}" data-y>${esc(label || 'Yes')}</button></div>`, el => { el.querySelector('[data-x]').onclick = A.closeModal; el.querySelector('[data-y]').onclick = () => { A.closeModal(); yes(); }; });
A.ask = (title, fieldsHtml, onOk, okLabel) => A.modal(`<h2>${esc(title)}</h2><form class="f" id="askf">${fieldsHtml}<div class="actions"><button type="button" class="btn" data-x>Cancel</button><button class="btn pri">${esc(okLabel || 'Save')}</button></div></form>`, el => { el.querySelector('[data-x]').onclick = A.closeModal; el.querySelector('form').onsubmit = ev => { ev.preventDefault(); const fd = Object.fromEntries(new FormData(ev.target)); if (onOk(fd, el) !== false) A.closeModal(); }; });
document.addEventListener('click', e => { if (e.target.id === 'modal') A.closeModal(); });

/* ---------- router ---------- */
A.stack = [['home']];
A.nav = (...v) => { A.stack.push(v); A.render(); window.scrollTo(0, 0); };
A.replace = (...v) => { A.stack[A.stack.length - 1] = v; A.render(); };
A.tab = v => { A.stack = [[v]]; A.render(); window.scrollTo(0, 0); };
A.back = () => { if (A.stack.length > 1) A.stack.pop(); A.render(); };
A.views = {};
A.render = () => {
  const [v, ...args] = A.stack[A.stack.length - 1];
  const fn = A.views[v] || A.views.home; const main = $('#app');
  if (A.closeDrawer) A.closeDrawer();
  const sub = A.stack.length > 1, bare = v === 'lock' || v === 'onboard' || v === 'welcome' || ((v === 'setPin' || v === 'gRestore') && (args[0] === 'new' || args[0] === 'reset'));
  $('#back').hidden = !sub; $('#menu').hidden = sub || bare;
  $('#back').innerHTML = A.ic(v === 'form' ? 'x' : 'back'); $('#back').setAttribute('aria-label', v === 'form' ? 'Close without saving' : 'Back');
  $('#hact').innerHTML = ''; if (A.syncModeBtn) A.syncModeBtn(); $('#mode').hidden = bare;
  try { const out = fn(...args); if (typeof out === 'string') main.innerHTML = out; }
  catch (err) { console.error(err); main.innerHTML = `<div class="card"><b>Something went wrong on this screen.</b><p class="note">${esc(err.message)}</p><button class="btn pri" onclick="App.tab('home')">Go home</button></div>`; }
  const u = A.me(); const r0 = A.stack[0][0]; const root = { home: 'home', trips: 'trips', khata: 'khata', expenses: 'khata', accounts: 'khata', approvals: 'khata', fleet: 'fleet' }[r0] || '';
  const isDrv = u && u.role === 'Driver'; const kb = document.querySelector('#nav button[data-v=khata]'); if (kb) kb.hidden = !!isDrv;
  document.querySelectorAll('#nav button').forEach(b => { const on = b.dataset.v === root; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  $('#who').textContent = u ? u.name + ' · ' + u.role.split(' ')[0] : (A.S.settings.company.name || '');
  let bad = false; try { bad = !bare && A.calc.alerts().some(a => a.level === 'bad'); } catch (e) { }
  $('#bell').classList.toggle('dot', bad); $('#bell').hidden = bare;
  document.body.classList.toggle('bare', bare);
  document.body.classList.toggle('isform', v === 'form');
  if (A.syncBack) A.syncBack();
  A.addGu(main);
  main.querySelectorAll('.hero .big, .kpi b, .hh-big').forEach(el => { if (/^[−\-+ ]*₹[\d,]+\.00$/.test(el.textContent.trim())) el.textContent = el.textContent.replace('.00', ''); });
  main.querySelectorAll('table').forEach(tb => { if (tb.tHead && !tb.querySelector('tbody tr')) { const n = document.createElement('p'); n.className = 'note pad'; n.textContent = 'No entries yet.'; const w = tb.closest('.tablewrap, .tbl') || tb; w.replaceWith(n); } else if (tb.classList.contains('stack') && tb.querySelectorAll('thead th').length <= 3) tb.classList.add('few'); });
  main.querySelectorAll('table.stack').forEach(tb => { const h = [...tb.querySelectorAll('thead th')].map(x => x.textContent); tb.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (!td.dataset.l && h[i]) td.dataset.l = h[i]; })); });
};
/* ---------- phone back button ----------
   Android's back button walks the browser history. We keep one extra history entry while there is
   somewhere to go back to inside the app (an open sheet, the menu, a sub-page or another tab), so back
   closes or steps back instead of leaving. On Home with nothing open, back leaves the app as usual. */
(function () {
  let armed = false, skip = 0, t = 0;
  const top = () => (A.stack[A.stack.length - 1] || ['home']);
  const isBare = () => { const [v, a] = top(); return v === 'lock' || v === 'onboard' || v === 'welcome' || ((v === 'setPin' || v === 'gRestore') && (a === 'new' || a === 'reset')); };
  const modalOn = () => { const m = $('#modal'); return !!(m && m.classList.contains('on')); };
  const drawerOn = () => { const d = $('#drawer'); return !!(d && !d.hidden); };
  const needed = () => modalOn() || drawerOn() || (!isBare() && (A.stack.length > 1 || top()[0] !== 'home'));
  const sync = () => { t = 0; const n = needed();
    try { if (n && !armed) { history.pushState({ yaana: 1 }, ''); armed = true; }
      else if (!n && armed) { armed = false; skip++; history.back(); } } catch (e) { } };
  A.syncBack = () => { if (!t) t = setTimeout(sync, 0); };
  window.addEventListener('popstate', () => {
    if (skip) { skip--; return; }
    armed = false;
    if (modalOn()) A.closeModal();
    else if (drawerOn()) A.closeDrawer();
    else if (A.stack.length > 1) { A.draft = null; A.back(); }
    else if (!isBare() && top()[0] !== 'home') A.tab('home');
    A.syncBack();
  });
})();
A.title = (t, hide) => { $('#ttl').textContent = hide ? '' : t; document.title = t + ' · Yaana'; };
A.go = arr => A.nav(...arr);

/* ---------- attachments (IndexedDB) ---------- */
const IDB = { db: null };
IDB.open = () => new Promise((res, rej) => { if (IDB.db) return res(IDB.db); let r; try { r = indexedDB.open('tbm_files', 1); } catch (e) { return rej(e); } r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }); r.onsuccess = () => { IDB.db = r.result; res(IDB.db); }; r.onerror = () => rej(r.error); });
IDB.put = o => IDB.open().then(db => new Promise((res, rej) => { const t = db.transaction('f', 'readwrite'); t.objectStore('f').put(o); t.oncomplete = () => res(o); t.onerror = () => rej(t.error); }));
IDB.get = id => IDB.open().then(db => new Promise(res => { const q = db.transaction('f').objectStore('f').get(id); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }));
IDB.all = () => IDB.open().then(db => new Promise(res => { const q = db.transaction('f').objectStore('f').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }));
IDB.keys = () => IDB.open().then(db => new Promise(res => { const q = db.transaction('f').objectStore('f').getAllKeys(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }));
A.files = IDB;
A.memFiles = {};
const compress = file => new Promise(res => {
  if (!/^image\//.test(file.type)) return res(file);
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { const max = 1600, s = Math.min(1, max / Math.max(img.width, img.height)); const cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); cv.toBlob(b => res(b && b.size < file.size ? b : file), 'image/jpeg', .72); };
  img.onerror = () => { URL.revokeObjectURL(url); res(file); }; img.src = url;
});
A.addFiles = async fileList => {
  const out = [];
  for (const f of fileList) {
    const blob = await compress(f); const meta = { id: A.uid(), name: f.name || 'photo.jpg', type: blob.type || f.type, size: blob.size, at: new Date().toISOString() };
    const rec = Object.assign({}, meta, { blob }); if (A.S.settings.keepOriginals && blob !== f) rec.original = f;
    try { await IDB.put(rec); } catch (e) { A.memFiles[meta.id] = rec; }
    A.S.settings.fileIndex = A.S.settings.fileIndex || []; A.S.settings.fileIndex.unshift(meta); meta._dirty = 1;
    out.push(meta);
  }
  A.save(); return out;
};
A.fileUrl = async id => { const r = A.memFiles[id] || await IDB.get(id).catch(() => null); if (r && r.blob) return URL.createObjectURL(r.blob); if (A.sync && A.sync.fetchFile) return A.sync.fetchFile(id); return null; };
A.fillThumbs = root => root.querySelectorAll('[data-fid]').forEach(async el => { const m = (A.S.settings.fileIndex || []).find(x => x.id === el.dataset.fid) || {}; if (/image/.test(m.type || 'image')) { const u = await A.fileUrl(el.dataset.fid); if (u) el.style.backgroundImage = `url("${u}")`; } });
A.viewFile = async id => {
  const m = (A.S.settings.fileIndex || []).find(x => x.id === id) || { name: 'File' }; const u = await A.fileUrl(id);
  if (!u) return A.toast('File is not on this phone yet');
  A.modal(`<h2>${esc(m.name)}</h2>${/image/.test(m.type) ? `<img src="${u}" alt="" style="width:100%;border-radius:14px">` : `<p>PDF document · ${A.num((m.size || 0) / 1024, 0)} KB</p><a class="btn pri full" href="${u}" target="_blank" rel="noopener">Open PDF</a>`}<div class="actions" style="margin-top:12px"><button class="btn" data-x>Close</button><button class="btn" data-dl>Save to phone</button></div><p class="note">Linked to: ${esc(A.fileLinks(id).map(l => A.schemas[l[0]].one + ' ' + A.schemas[l[0]].label(l[1])).join(', ') || 'nothing yet')}</p>`, el => { el.querySelector('[data-x]').onclick = A.closeModal; el.querySelector('[data-dl]').onclick = async () => { const r = A.memFiles[id] || await IDB.get(id); if (r) A.download(m.name, r.blob, m.type); }; });
};
A.fileLinks = id => { const out = []; Object.keys(A.schemas).forEach(c => A.all(c).forEach(r => { A.schemas[c].fields.filter(f => f.t === 'files').forEach(f => { if ((r[f.k] || []).some(x => x.id === id)) out.push([c, r]); }); })); return out; };

/* downloads (works in browsers; inside Claude uses the downloads capability) */
A.download = async (name, data, type) => {
  const blob = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain' });
  try { if (window.claude && window.claude.use) { const d = await window.claude.use('downloads'); if (d) { await d.save({ filename: name, data: blob }); return; } } } catch (e) { }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); } catch (e) { A.toast('Download blocked here — use Copy instead'); }
};
A.copy = async text => { try { await navigator.clipboard.writeText(text); A.toast('Copied'); } catch (e) { A.modal(`<h2>Copy this</h2><textarea style="width:100%;height:50vh">${esc(text)}</textarea><button class="btn full" data-x>Close</button>`, el => el.querySelector('[data-x]').onclick = A.closeModal); } };

/* ---------- value formatting ---------- */
A.fmtVal = (f, v, r) => {
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '';
  if (f.sens && !A.canSens()) return A.mask(v);
  switch (f.t) {
    case 'money': return A.money(v);
    case 'date': return A.fdate(v); case 'datetime': return A.fdt(v);
    case 'bool': return v ? 'Yes' : 'No';
    case 'ref': return A.refLabel(f.r, v);
    case 'cat': return A.catName(v);
    case 'num': return A.num(v, 2);
    case 'pin': return '••••';
    case 'files': return v.length + ' file(s)';
    case 'multi': return Array.isArray(v) ? v.join(', ') : String(v);
    case 'month': { const d = A.pd(v + '-01'); return d ? d.toLocaleString('en-IN', { month: 'short', year: 'numeric' }) : String(v); }
    default: return String(v);
  }
};

/* ---------- forms ---------- */
const fieldsOf = (c) => A.schemas[c].fields.concat((A.S.settings.customFields || []).filter(cf => cf.module === c).map(cf => ({ k: 'cf_' + cf.id, l: cf.label, t: cf.type, o: cf.options ? cf.options.split(',').map(s => s.trim()).filter(Boolean) : undefined, r: cf.ref, custom: true, req: cf.req })));
A.fieldsOf = fieldsOf;
const optsOf = f => typeof f.o === 'function' ? f.o() : (f.o || []);
const isReq = (f, r) => typeof f.req === 'function' ? f.req(r) : !!f.req;
const inputHtml = (f, r, c) => {
  const v = r[f.k], id = 'f_' + f.k, ph = f.ph ? ` placeholder="${esc(f.ph)}"` : '';
  switch (f.t) {
    case 'money': return `<input id="${id}" name="${f.k}" inputmode="decimal" autocomplete="off" value="${v || v === 0 ? A.fromPaise(v) : ''}" placeholder="₹ 0">`;
    case 'num': case 'pin': return `<input id="${id}" name="${f.k}" inputmode="${f.t === 'pin' ? 'numeric' : 'decimal'}" ${f.t === 'pin' ? 'maxlength="4" type="password" autocomplete="new-password"' : 'type="number" step="' + (f.step || 'any') + '"'} value="${esc(v)}"${ph}>`;
    case 'date': return `<input id="${id}" name="${f.k}" type="date" value="${esc(v)}">`;
    case 'time': return `<input id="${id}" name="${f.k}" type="time" value="${esc(v)}">`;
    case 'month': return `<input id="${id}" name="${f.k}" type="month" value="${esc(v)}">`;
    case 'datetime': return `<input id="${id}" name="${f.k}" type="datetime-local" value="${esc(v)}">`;
    case 'area': return `<textarea id="${id}" name="${f.k}"${ph}>${esc(v)}</textarea>`;
    case 'bool': return `<label class="tog" for="${id}"><span>${esc(A.lab(f, r))}</span><input id="${id}" name="${f.k}" type="checkbox" ${v ? 'checked' : ''}></label>`;
    case 'select': return `<select id="${id}" name="${f.k}"><option value="">Choose…</option>${optsOf(f).map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    case 'multi': return `<div class="chips" data-multi="${f.k}">${optsOf(f).map(o => `<button type="button" class="${(v || []).includes(o) ? 'on' : ''}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    case 'chips': return `<div class="chips" data-chips="${f.k}">${optsOf(f).map(o => `<button type="button" class="${o === v ? 'on' : ''}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    case 'ref': {
      const items = A.all(f.r).filter(x => !f.filter || f.filter(x, r));
      const quick = ['vehicles', 'drivers', 'customers', 'vendors', 'accounts'].includes(f.r) && A.can(f.r, 'edit');
      if (f.r === 'vehicles' && items.length && items.length <= 6) return `<div class="trkrow"><div class="chips trk" data-chips="${f.k}" ${isReq(f, r) ? '' : 'data-clear="1"'} role="group" aria-label="${esc(f.l)}">${items.map(x => `<button type="button" class="${x.id === v ? 'on' : ''}" aria-pressed="${x.id === v}" data-v="${x.id}">${esc(A.plateText ? A.plateText(x.reg) : x.reg)}</button>`).join('')}</div>${quick ? `<button type="button" class="btn sm" data-quick="${f.r}" data-k="${f.k}" aria-label="Add new truck">${A.ic('plus')}</button>` : ''}</div>`;
      return `<div style="display:flex;gap:8px"><select id="${id}" name="${f.k}" style="flex:1"><option value="">${items.length ? 'Choose…' : 'None yet'}</option>${items.map(x => `<option value="${x.id}" ${x.id === v ? 'selected' : ''}>${esc(A.schemas[f.r].label(x))}</option>`).join('')}</select>${quick ? `<button type="button" class="btn sm" data-quick="${f.r}" data-k="${f.k}" aria-label="Add new">${A.ic('plus')}</button>` : ''}</div>`;
    }
    case 'cat': return `<div class="catrow" role="group" aria-label="${esc(f.l)}">${A.S.settings.categories.filter(x => !x.hidden || x.id === v).map(x => `<button type="button" class="cc ${x.id === v ? 'on' : ''}" style="--tc:${A.icCol(A.kindIcon[x.kind] || 'grid')}" aria-pressed="${x.id === v}" data-cat="${x.id}">${A.ic(A.kindIcon[x.kind] || 'grid')}<span>${esc(x.name)}</span>${A.guOn() && A.GU[x.name] ? `<small class="gu" lang="gu">${A.GU[x.name]}</small>` : ''}</button>`).join('')}</div>`;
    case 'sub': { const cat = A.catOf(r.catId); if (!cat) return '<p class="note">Pick a category first</p>'; const all = cat.subs.filter(s => !s.hidden); let list = all; if (all.length > 8 && !A.subMore[cat.id]) { list = all.slice(0, 6); if (v && !list.some(s => s.name === v)) list.push(all.find(s => s.name === v) || { name: v }); } return `<div class="chips" data-chips="${f.k}">${list.map(s => `<button type="button" class="${s.name === v ? 'on' : ''}" data-v="${esc(s.name)}">${esc(s.name)}</button>`).join('')}${list.length < all.length ? `<button type="button" data-moresub="${cat.id}" style="border-style:dashed">+ ${all.length - list.length} more types</button>` : ''}</div>`; }
    case 'files': return `<div class="thumbs">${(v || []).map(x => `<div class="th" data-fid="${x.id}" data-open="${x.id}">${/image/.test(x.type) ? '' : 'PDF'}<button type="button" data-unlink="${x.id}" aria-label="Remove">×</button></div>`).join('')}</div><div class="actions" style="margin-top:8px"><button type="button" class="btn sm" data-addfile="${f.k}">${A.ic('cam')} Take / add photo or PDF</button><button type="button" class="btn sm" data-linkfile="${f.k}">${A.ic('link')} Use saved file</button></div>`;
    default: return `<input id="${id}" name="${f.k}" type="${f.t === 'tel' ? 'tel' : f.t === 'email' ? 'email' : 'text'}" value="${esc(v)}"${ph}${f.upper ? ' style="text-transform:uppercase"' : ''}>`;
  }
};
A.fieldHtml = (f, r, c) => {
  if (f.show && !f.show(r)) return '';
  if (f.sens && !A.canSens()) return `<div class="fld"><label>${esc(f.l)}</label><input value="${esc(A.mask(r[f.k]))}" disabled></div>`;
  if (f.t === 'bool') return `<div class="fld" data-k="${f.k}">${inputHtml(f, r, c)}</div>`;
  return `<div class="fld ${f.big ? 'big' : ''}" data-k="${f.k}"><label for="f_${f.k}">${esc(A.lab(f, r))}${isReq(f, r) ? ' <span class="req">*</span>' : ''}</label>${inputHtml(f, r, c)}${f.help ? `<div class="help">${esc(f.help)}</div>` : ''}</div>`;
};
/* generic form; opts: {title, onSave(rec), prefill, hook} */
A.draft = null;
A.views.form = (c, id, prefill) => {
  const sch = A.schemas[c]; const editing = id && A.get(c, id);
  if (!A.draft || A.draft._c !== c || A.draft._id !== (id || '')) {
    const base = editing ? JSON.parse(JSON.stringify(editing)) : {};
    if (!editing) fieldsOf(c).forEach(f => { if (f.def !== undefined) base[f.k] = typeof f.def === 'function' ? f.def() : f.def; });
    Object.assign(base, prefill || {});
    if (A.hooks[c] && A.hooks[c].init) A.hooks[c].init(base, !editing);
    A.draft = Object.assign(base, { _c: c, _id: id || '' });
  }
  const r = A.draft; A.title((editing ? 'Edit ' : 'New ') + sch.one.toLowerCase());
  const fs = fieldsOf(c); const isAdv = f => typeof f.adv === 'function' ? f.adv(r) : f.adv; const pre = c === 'expenses' && !r.catId; const main = pre ? fs.filter(f => f.k === 'catId' || (f.k === 'files' && (r.files || []).length)) : fs.filter(f => !isAdv(f)), adv = pre ? [] : fs.filter(isAdv);
  const dup = c === 'expenses' && r.amount && A.calc.dupOf(r);
  const html = `<form class="f ${pre ? 'pre' : ''}" id="mf" novalidate>${pre ? '<p class="note lead">Tap what the money was spent on.</p>' : ''}${A.hooks[c] && A.hooks[c].top ? A.hooks[c].top(r) : ''}
    ${main.map(f => A.fieldHtml(f, r, c)).join('')}
    ${adv.filter(f => !f.show || f.show(r)).length ? `<details class="adv" ${A.advOpen[c] || adv.some(f => (!f.show || f.show(r)) && f.req && !r[f.k]) ? 'open' : ''} ontoggle="App.advOpen['${c}']=this.open"><summary>More details (optional) · ${adv.filter(f => !f.show || f.show(r)).length} fields</summary>${adv.map(f => A.fieldHtml(f, r, c)).join('')}</details>` : ''}
    ${dup ? `<div class="card" style="border-color:var(--warn)"><b class="chip warn">Possible duplicate</b><p class="note">A similar expense already exists: ${esc(A.schemas.expenses.label(dup))} on ${A.fdate(dup.date)}.</p></div>` : ''}
    <div class="savebar" ${pre ? 'hidden' : ''}><button class="btn pri full" id="savebtn">${A.ic('check')} Save ${esc(sch.one.toLowerCase())}</button></div></form>`;
  $('#app').innerHTML = html; A.bindForm(c, $('#mf'));
};
const readInput = (f, el) => {
  if (f.t === 'money') return el.value === '' ? null : A.toPaise(el.value);
  if (f.t === 'num') return el.value === '' ? null : parseFloat(el.value);
  if (f.t === 'bool') return el.checked;
  if (f.upper) return el.value.toUpperCase().replace(/\s+/g, f.k === 'reg' ? '' : ' ').trim();
  return el.value;
};
A.bindForm = (c, form) => {
  const r = A.draft, fs = fieldsOf(c); const F = k => fs.find(f => f.k === k);
  const rerender = () => { const y = window.scrollY; A.render(); window.scrollTo(0, y); };
  A.fillThumbs(form);
  const cr = form.querySelector('.catrow'), con = cr && cr.querySelector('.cc.on'); if (con) cr.scrollLeft = con.offsetLeft - 16;
  form.addEventListener('input', e => {
    const el = e.target, f = F(el.name); if (!f) return; r[f.k] = readInput(f, el);
    if (A.hooks[c] && A.hooks[c].onInput) { const changed = A.hooks[c].onInput(r, f.k); (changed || []).forEach(k => { const inp = form.querySelector('#f_' + k); const ff = F(k); if (inp && ff) inp.value = ff.t === 'money' ? (r[k] == null ? '' : A.fromPaise(r[k])) : (r[k] == null ? '' : r[k]); }); }
  });
  form.addEventListener('change', e => { const f = F(e.target.name); if (f && (['select', 'ref', 'bool', 'date', 'month'].includes(f.t) || ['goodsValue', 'vehicleCount', 'everyKm', 'everyDays', 'ewbNo'].includes(f.k))) { r[f.k] = readInput(f, e.target); if (A.hooks[c] && A.hooks[c].onInput) A.hooks[c].onInput(r, f.k); rerender(); } });
  form.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) { const th = e.target.closest('[data-open]'); if (th) A.viewFile(th.dataset.open); return; }
    if (b.dataset.cancel !== undefined) { A.draft = null; A.back(); return; }
    if (b.dataset.cat) { r.catId = b.dataset.cat; r.sub = ''; const cat = A.catOf(r.catId); if (cat.subs.length === 1) r.sub = cat.subs[0].name; if (A.hooks[c] && A.hooks[c].onInput) A.hooks[c].onInput(r, 'catId'); rerender(); return; }
    if (b.dataset.recat !== undefined) { r.catId = ''; r.sub = ''; rerender(); return; }
    if (b.dataset.moresub) { A.subMore[b.dataset.moresub] = 1; rerender(); return; }
    const chips = b.closest('[data-chips]'); if (chips) { r[chips.dataset.chips] = chips.dataset.clear && r[chips.dataset.chips] === b.dataset.v ? '' : b.dataset.v; if (A.hooks[c] && A.hooks[c].onInput) A.hooks[c].onInput(r, chips.dataset.chips); rerender(); return; }
    const multi = b.closest('[data-multi]'); if (multi) { const k = multi.dataset.multi; r[k] = r[k] || []; const i = r[k].indexOf(b.dataset.v); if (i < 0) r[k].push(b.dataset.v); else r[k].splice(i, 1); b.classList.toggle('on'); return; }
    if (b.dataset.unlink) { e.stopPropagation(); Object.keys(r).forEach(k => { if (Array.isArray(r[k])) r[k] = r[k].filter(x => !(x && x.id === b.dataset.unlink)); }); rerender(); return; }
    if (b.dataset.addfile) { A.pickFiles(async metas => { r[b.dataset.addfile] = (r[b.dataset.addfile] || []).concat(metas); if (c === 'expenses' && !r.receiptStatus) r.receiptStatus = 'Uploaded'; rerender(); }); return; }
    if (b.dataset.linkfile) { A.pickSaved(meta => { r[b.dataset.linkfile] = (r[b.dataset.linkfile] || []).filter(x => x.id !== meta.id).concat([meta]); rerender(); }); return; }
    if (b.dataset.quick) { A.quickAdd(b.dataset.quick, rec => { r[b.dataset.k] = rec.id; rerender(); }); return; }
  });
  form.addEventListener('submit', e => { e.preventDefault(); A.saveDraft(c); });
};
A.pickFiles = cb => { const p = $('#filepick'); p.value = ''; p.onchange = async () => { if (!p.files.length) return; A.toast('Saving file…'); const m = await A.addFiles([...p.files]); cb(m); }; p.click(); };
A.pickSaved = cb => {
  const list = (A.S.settings.fileIndex || []).slice(0, 60);
  A.modal(`<h2>Pick a saved file</h2>${list.length ? `<div class="thumbs">${list.map(m => `<div class="th" data-fid="${m.id}" data-pick="${m.id}">${/image/.test(m.type) ? '' : 'PDF'}</div>`).join('')}</div>` : '<p class="empty">No saved files yet</p>'}<button class="btn full" style="margin-top:14px" data-x>Close</button>`, el => { A.fillThumbs(el); el.querySelector('[data-x]').onclick = A.closeModal; el.querySelectorAll('[data-pick]').forEach(t => t.onclick = () => { A.closeModal(); cb(list.find(m => m.id === t.dataset.pick)); }); });
};
A.quickAdd = (c, cb) => {
  const sch = A.schemas[c]; const r = {}; sch.fields.forEach(f => { if (f.def !== undefined) r[f.k] = typeof f.def === 'function' ? f.def() : f.def; });
  const fs = sch.fields.filter(f => ['name', 'reg', 'mobile', 'type', 'kind', 'vtype', 'opening'].includes(f.k) && ['text', 'tel', 'money', 'num', 'select', 'chips'].includes(f.t)).slice(0, 4);
  A.ask('Add ' + sch.one.toLowerCase(), '<p class="note">Quick add — fill the rest later from its page.</p>' + fs.map(f => `<div class="fld"><label>${esc(f.l)}</label>${f.t === 'select' || f.t === 'chips' ? `<select name="${f.k}">${optsOf(f).map(o => `<option ${o === r[f.k] ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>` : `<input name="${f.k}" ${f.t === 'money' ? 'inputmode="decimal"' : ''} ${['name', 'reg'].includes(f.k) ? 'required' : ''}>`}</div>`).join(''), fd => {
    fs.forEach(f => { r[f.k] = f.t === 'money' ? A.toPaise(fd[f.k]) : (f.upper ? String(fd[f.k] || '').toUpperCase().replace(/\s+/g, '') : fd[f.k]); });
    if (c === 'vehicles' && A.all('vehicles').some(v => v.reg === r.reg)) { A.toast('That truck number already exists'); return false; }
    const rec = A.upsert(c, r); cb(rec);
  });
};
A.saveDraft = c => {
  const r = A.draft, fs = fieldsOf(c), errs = [];
  document.querySelectorAll('#mf .fld.err').forEach(x => x.classList.remove('err'));
  fs.forEach(f => { if ((!f.show || f.show(r)) && isReq(f, r) && (r[f.k] == null || r[f.k] === '' || (Array.isArray(r[f.k]) && !r[f.k].length))) errs.push(f); });
  if (c === 'vehicles' && r.reg && A.all('vehicles').some(v => v.reg === r.reg && v.id !== r._id)) { A.toast('Truck ' + r.reg + ' already exists'); return; }
  if (errs.length) { errs.forEach(f => { const el = document.querySelector(`#mf [data-k="${f.k}"]`); if (el) el.classList.add('err'); }); const first = document.querySelector('#mf .fld.err'); if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' }); A.toast('Please fill: ' + errs.map(f => f.l).join(', ')); return; }
  const hook = A.hooks[c] || {};
  const rec = Object.assign({}, r); delete rec._c; delete rec._id; if (r._id) rec.id = r._id;
  fs.filter(f => f.auto && !rec[f.k]).forEach(f => rec[f.k] = A.nextNo(f.auto));
  if (hook.beforeSave && hook.beforeSave(rec, !r._id) === false) return;
  const saved = A.upsert(c, rec);
  if (hook.afterSave) hook.afterSave(saved, !r._id);
  A.draft = null; A.toast(A.schemas[c].one + ' saved');
  A.stack.pop(); if (hook.after) hook.after(saved); else if (!r._id) A.nav('detail', c, saved.id); else A.render();
};
A.lab = (f, r) => (f.lf && f.lf(r)) || f.l;
A.hooks = {}; A.advOpen = {}; A.subMore = {};

/* ---------- lists & rows ---------- */
A.rowHtml = (c, r, extra) => {
  const sch = A.schemas[c]; const e = extra || {};
  const accIc = t => /FASTag/.test(t) ? 'toll' : /Fuel/.test(t) ? 'fuel' : /UPI/.test(t) ? 'swap' : /cash/i.test(t) ? 'cash' : 'bank';
  const icon = c === 'expenses' ? (A.kindIcon[A.catKind(r.catId)] || 'wallet') : c === 'accounts' ? accIc(r.type || '') : sch.icon;
  const color = A.icCol(icon);
  return `<button class="row" data-go='${esc(JSON.stringify(e.go || ['detail', c, r.id]))}'><span class="ic" style="--tc:${color}">${A.ic(icon)}</span><span class="tx"><b>${esc(e.label || sch.label(r))}</b><small>${esc(e.sub != null ? e.sub : sch.sub(r))}</small></span>${e.amt != null || e.chip ? `<span class="rt">${e.amt != null ? `<span class="amt ${e.cls || ''}">${esc(e.amt)}</span>` : ''}${e.chip ? `<span class="chip ${e.chipCls || ''}">${esc(e.chip)}</span>` : ''}</span>` : ''}</button>`;
};
A.statusChip = s => ({ Approved: 'good', Pending: 'warn', Rejected: 'bad', 'Clarification needed': 'warn' }[s] || '');
A.rowExtra = (c, r) => {
  if (c === 'expenses' && r.quick) return { amt: '', label: 'Bill photo · ' + A.fdate(r.date), sub: 'Tap to add amount and category', chip: 'Add details', chipCls: 'warn', go: ['form', 'expenses', r.id] };
  if (c === 'expenses') { const veh = A.refLabel('vehicles', r.vehicleId).split(' · ')[0]; const nob = !(r.files || []).length && r.status === 'Approved'; return { label: r.sub || A.catName(r.catId), sub: [A.fdate(r.date).replace(/ \d{4}$/, ''), veh, nob ? 'no bill photo' : ''].filter(Boolean).join(', '), amt: A.money0(r.amount), chip: r.status !== 'Approved' ? r.status : '', chipCls: A.statusChip(r.status) }; }
  if (c === 'trips') { const p = A.calc.trip(r); return { amt: A.money0(p.contribution), cls: p.contribution >= 0 ? 'pos' : 'neg', sub: (r.status || '') + ' · ' + A.fdate(r.bookingDate) + (r.vehicleId ? ' · ' + A.refLabel('vehicles', r.vehicleId) : '') }; }
  if (c === 'invoices') { const o = A.calc.invOutstanding(r); return { amt: A.money0(A.calc.invTotal(r)), chip: o > 0 ? 'Due ' + A.money0(o) : 'Paid', chipCls: o > 0 ? (A.calc.invDue(r) < A.today() ? 'bad' : 'warn') : 'good' }; }
  if (c === 'vendorBills') { const o = A.calc.billOutstanding(r); return { amt: A.money0(A.calc.billTotal(r)), chip: o > 0 ? 'Due ' + A.money0(o) : 'Paid', chipCls: o > 0 ? 'warn' : 'good' }; }
  if (c === 'customers') { const o = A.calc.custOutstanding(r.id); return { amt: o ? A.money0(o) : '', cls: o > 0 ? 'neg' : '', go: ['party', 'customers', r.id] }; }
  if (c === 'vendors') { const o = A.calc.vendorPayable(r.id); return { amt: o ? A.money0(o) : '', go: ['party', 'vendors', r.id] }; }
  if (c === 'vehicles') { const s = A.calc.vehicleState(r.id); return { chip: s, chipCls: s === 'Available' ? 'good' : /maint|Break/.test(s) ? 'bad' : 'ac', go: ['vehicle', r.id] }; }
  if (c === 'drivers') { const d = A.calc.driver(r.id); return { amt: d.balance ? A.money0(Math.abs(d.balance)) : '', sub: (r.kind || '') + ' · ' + (r.mobile || '') + (d.balance > 0 ? ' · holds cash' : d.balance < 0 ? ' · to be paid' : ''), go: ['driverLedger', r.id] }; }
  if (c === 'accounts') return { amt: A.money0(A.calc.accBalance(r.id)), go: ['account', r.id] };
  if (c === 'documents') { const n = A.calc.daysLeft(r.expiry); return { chip: r.docStatus === 'Archived' ? 'Archived' : n == null ? r.docStatus : n < 0 ? 'Expired' : n <= 30 ? n + ' days left' : 'Valid', chipCls: r.docStatus === 'Archived' ? '' : n != null && n < 0 ? 'bad' : n != null && n <= 30 ? 'warn' : 'good' }; }
  if (['receipts', 'vendorPayments', 'advances', 'moneyTx', 'taxRecords', 'creditNotes'].includes(c)) return { amt: A.money0(r.amount) };
  if (c === 'workOrders') return { chip: r.status, chipCls: r.status === 'Completed' ? 'good' : 'warn' };
  if (c === 'tyres') return { amt: A.num(A.calc.tyreKm(r), 0) + ' km' };
  return {};
};
A.bindRows = () => { }; // navigation is handled by one delegated listener below
document.addEventListener('click', e => { const el = e.target.closest('#app [data-go]'); if (!el || e.defaultPrevented) return; e.preventDefault(); A.draft = null; A.go(JSON.parse(el.dataset.go)); });
A.empty = (icon, text, btn) => `<div class="empty">${A.ic(icon)}<p>${esc(text)}</p>${btn || ''}</div>`;

/* generic list view: list(c, preset) */
A.listState = {};
A.views.list = (c, preset) => {
  const sch = A.schemas[c]; A.title(sch.title);
  if (!A.can(c, 'view')) return `<div class="card">You don't have access to ${esc(sch.title)}.</div>`;
  const st = A.listState[c] = A.listState[c] || { q: '', tab: preset || 'All' };
  if (preset && st._preset !== preset) { st.tab = preset; st._preset = preset; }
  const tabs = (A.listTabs[c] || (() => ({ All: () => true })))();
  let rows = A.all(c).filter(tabs[st.tab] || (() => true));
  const me = A.me(); if (me && me.role === 'Driver') rows = rows.filter(r => !r.driverId || r.driverId === me.driverId);
  if (st.q) { const q = st.q.toLowerCase(); rows = rows.filter(r => JSON.stringify(r).toLowerCase().includes(q) || sch.label(r).toLowerCase().includes(q)); }
  rows.sort((a, b) => String(b.date || b.bookingDate || b.dateIn || b.updatedAt || '').localeCompare(String(a.date || a.bookingDate || a.dateIn || a.updatedAt || '')));
  const total = ['expenses', 'receipts', 'vendorPayments', 'advances', 'taxRecords', 'moneyTx'].includes(c) ? A.sum(rows, r => r.amount || 0) : null;
  const shown = rows.slice(0, st.limit || 80);
  return `${Object.keys(tabs).length > 1 ? `<div class="tabs">${Object.keys(tabs).map(t => `<button class="${t === st.tab ? 'on' : ''}" onclick="App.listState['${c}'].tab='${esc(t)}';App.render()">${esc(t)}</button>`).join('')}</div>` : ''}
    <input class="search" type="search" placeholder="Search ${esc(sch.title.toLowerCase())}…" value="${esc(st.q)}" oninput="App.listState['${c}'].q=this.value;clearTimeout(App._qt);App._qt=setTimeout(()=>{App.render();const s=document.querySelector('.search');s.focus();s.setSelectionRange(s.value.length,s.value.length)},350)">
    ${total != null ? `<p class="note">${rows.length} entries · total <b>${A.money(total)}</b></p>` : `<p class="note">${rows.length} ${rows.length === 1 ? 'entry' : 'entries'}</p>`}
    <div class="card" style="padding:4px 10px">${shown.length ? shown.map(r => A.rowHtml(c, r, A.rowExtra(c, r))).join('') : A.empty(sch.icon, 'Nothing here yet.')}</div>
    ${rows.length > shown.length ? `<button class="btn full" onclick="App.listState['${c}'].limit=${(st.limit || 80) + 80};App.render()">Show more</button>` : ''}
    ${A.can(c, 'edit') || (c === 'expenses' && me && me.role === 'Driver') ? `<button class="btn pri full" style="margin-top:10px" onclick="App.nav('form','${c}')">${A.ic('plus')} Add ${esc(sch.one.toLowerCase())}</button>` : ''}`;
};
A.listTabs = {
  expenses: () => ({ All: () => true, 'To fill': e => e.quick, Pending: e => e.status === 'Pending' || e.status === 'Clarification needed', 'No bill': e => !(e.files || []).length && e.status !== 'Rejected', missing: e => !(e.files || []).length && (A.S.settings.rules.receiptRequiredKinds || []).includes(A.catKind(e.catId)) && e.status !== 'Rejected', 'This month': e => A.monthKey(e.date) === A.monthKey(A.today()), Unpaid: e => e.payStatus === 'Unpaid' || e.payStatus === 'Partially paid', Rejected: e => e.status === 'Rejected' }),
  invoices: () => ({ All: () => true, Unpaid: i => A.calc.invOutstanding(i) > 0, Overdue: i => A.calc.invOutstanding(i) > 0 && A.calc.invDue(i) < A.today(), Paid: i => A.calc.invOutstanding(i) <= 0 }),
  vendorBills: () => ({ All: () => true, Unpaid: b => A.calc.billOutstanding(b) > 0, Paid: b => A.calc.billOutstanding(b) <= 0 }),
  documents: () => ({ All: d => d.docStatus !== 'Archived', Expiring: d => d.expiry && A.calc.daysLeft(d.expiry) <= 30 && d.docStatus !== 'Archived', 'To verify': d => d.docStatus === 'Pending verification' || d.docStatus === 'Uploaded', Missing: d => d.docStatus === 'Missing' || !(d.files || []).length, Archived: d => d.docStatus === 'Archived' }),
  workOrders: () => ({ Open: w => w.status !== 'Completed', All: () => true, Completed: w => w.status === 'Completed' }),
  tyres: () => ({ All: () => true, Fitted: t => t.status === 'Fitted', 'In stock': t => t.status === 'In stock', Removed: t => ['Removed', 'Scrapped', 'Retread'].includes(t.status) }),
  drivers: () => ({ All: () => true, Drivers: d => d.kind !== 'Helper', Helpers: d => d.kind === 'Helper', Inactive: d => d.status === 'Inactive' }),
  advances: () => ({ All: () => true, Given: a => a.kind === 'Advance given', Returned: a => a.kind !== 'Advance given' }),
  moneyTx: () => ({ All: () => true, Transfers: m => /Transfer|withdrawal|deposit|recharge|top-up/i.test(m.kind), 'Not matched': m => !m.reconciled, EMI: m => m.kind === 'Loan EMI payment' }),
};

/* generic detail */
A.views.detail = (c, id) => {
  const sch = A.schemas[c], r = A.get(c, id); if (!r) return A.empty('alert', 'This record was not found.');
  A.title(sch.one);
  const fs = fieldsOf(c).filter(f => f.t !== 'files' && (!f.show || f.show(r)));
  const files = fieldsOf(c).filter(f => f.t === 'files' && (r[f.k] || []).length);
  const extra = A.hooks[c] && A.hooks[c].detail ? A.hooks[c].detail(r) : '';
  const hist = A.S.audit.filter(a => a.recId === id).slice(0, 12);
  const canEdit = A.can(c, 'edit') || (c === 'expenses' && A.me() && A.me().role === 'Driver' && r.status !== 'Approved' && r.createdBy === A.me().name);
  const h = `<div class="hero"><p>${esc(sch.one)}${r.deleted ? ' · deleted' : ''}</p><h2>${esc(sch.label(r))}</h2>${r.amount ? `<div class="big">${A.money(r.amount)}</div>` : ''}</div>
    ${extra}
    <div class="card"><dl class="dl">${fs.map(f => { const v = A.fmtVal(f, r[f.k], r); return v ? `<dt>${esc(A.lab(f, r))}</dt><dd>${esc(v)}</dd>` : ''; }).join('')}</dl></div>
    ${files.map(f => `<div class="sec">${esc(f.l)}</div><div class="card"><div class="thumbs">${r[f.k].map(x => `<div class="th" data-fid="${x.id}" data-open="${x.id}">${/image/.test(x.type) ? '' : 'PDF'}</div>`).join('')}</div></div>`).join('')}
    <div class="actions">${canEdit && !r.deleted ? `<button class="btn pri" onclick="App.draft=null;App.nav('form','${c}','${id}')">${A.ic('edit')} Edit</button>` : ''}${A.can(c, 'edit') && !r.deleted ? `<button class="btn bad" id="del">${A.ic('trash')} Delete</button>` : ''}${r.deleted && A.can(c, 'edit') ? `<button class="btn" onclick="App.restore('${c}','${id}');App.render()">Restore</button>` : ''}</div>
    <div class="sec">History</div><div class="card">${hist.length ? hist.map(a => `<div class="money-line"><span>${esc(a.action)} by ${esc(a.user)}<br><small class="note">${esc(a.detail)}</small></span><b style="font-weight:600;font-size:13px">${esc(A.fdt(a.ts.slice(0, 16)))}</b></div>`).join('') : '<p class="note">Created ' + esc(A.fdt((r.createdAt || '').slice(0, 16))) + ' by ' + esc(r.createdBy || '') + '</p>'}</div>`;
  $('#app').innerHTML = h; A.fillThumbs($('#app')); A.bindRows($('#app'));
  $('#app').querySelectorAll('[data-open]').forEach(t => t.onclick = () => A.viewFile(t.dataset.open));
  const d = $('#del'); if (d) d.onclick = () => A.confirm('Delete this ' + sch.one.toLowerCase() + '?', () => { A.remove(c, id); A.toast('Deleted (kept in history)'); A.back(); }, 'Delete', true);
  if (A.hooks[c] && A.hooks[c].bindDetail) A.hooks[c].bindDetail(r);
};

/* small helpers for screens */
A.lines = (pairs, totalLabel, total) => pairs.filter(p => p).map(([l, v, cls]) => `<div class="money-line"><span>${esc(l)}</span><b class="${cls || ''}">${esc(v)}</b></div>`).join('') + (totalLabel ? `<div class="money-line tot"><span>${esc(totalLabel)}</span><b class="${total && total.cls || ''}">${esc(total.v)}</b></div>` : '');
A.bars = (items, color) => { const max = Math.max(1, ...items.map(i => Math.abs(i.v))); return items.map(i => `<div class="bar"><span class="lb">${esc(i.l)}</span><span class="tr"><span class="fl" style="width:${Math.max(2, Math.abs(i.v) / max * 100)}%;background:${i.c || color || 'var(--ac)'}"></span></span><span class="v">${esc(i.t || A.money0(i.v))}</span></div>`).join(''); };
})();
