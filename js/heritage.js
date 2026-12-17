/* Heritage layout: menu drawer, Home, Trips, Trip (bilty), Khata, Fleet and Menu screens.
   These replace the earlier generic screens. All numbers come from App.calc. */
'use strict';
(function () {
const A = App, c = A.calc, esc = A.esc, $ = A.$;
const gu = s => A.guOn() && s ? ` <small class="gu" lang="gu">${s}</small>` : '';
const go = arr => `data-go='${esc(JSON.stringify(arr))}'`;
const monthFrom = () => A.today().slice(0, 8) + '01';
const catByKind = k => A.S.settings.categories.find(x => x.kind === k);
const firstAcc = re => (A.all('accounts').find(a => re.test(a.type || '')) || {}).id || '';
const sd = s => { const d = A.pd(s); return d ? d.getDate() + ' ' + MON[d.getMonth()] : ''; };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
A.plateText = reg => { const m = String(reg || '').toUpperCase().replace(/\s+/g, '').match(/^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{1,4})$/); return m ? [m[1], m[2], m[3], m[4]].filter(Boolean).join(' ') : (reg || ''); };

/* large page title; the header then shows only the menu and bell */
A.pageTitle = (en, guTxt, right) => { A.title(en); if (guTxt && A.guOn()) $('#ttl').insertAdjacentHTML('beforeend', gu(guTxt)); if (right) $('#hact').innerHTML = right; return ''; };

/* ---------- menu (drawer + page) ---------- */
A.menuGroups = () => {
  const me = A.me(), admin = !me || me.role === 'Owner / Admin', mod = A.S.settings.modules || {}, can = x => A.can(x, 'view');
  const groups = [
    ['Daily work', 'રોજનું કામ', [['Trips and bilty', 'ટ્રીપ અને બિલ્ટી', 'route', ['tab', 'trips'], 'trips'], ['Expenses', 'ખર્ચ', 'wallet', ['expenses'], 'expenses'], ['Approvals', 'મંજૂરી', 'check', ['approvals'], 'expenses'], ['Driver advances', 'ઉપાડ', 'hand', ['list', 'advances'], 'advances'], ['FASTag and toll', 'ફાસ્ટેગ', 'toll', ['fastag'], 'expenses']]],
    ['Khata', 'ખાતું', [['Customers, money to collect', 'લેણું', 'people', ['list', 'customers'], 'customers'], ['Vendors, money to pay', 'દેણું', 'store', ['list', 'vendors'], 'vendors'], ['Invoices', 'બિલ', 'invoice', ['list', 'invoices'], 'invoices'], ['Money received', 'જમા', 'in', ['list', 'receipts'], 'receipts'], ['Vendor bills', 'ખરીદી બિલ', 'invoice', ['list', 'vendorBills'], 'vendorBills'], ['Vendor payments', 'ચૂકવણી', 'out', ['list', 'vendorPayments'], 'vendorPayments'], ['Credit notes', 'જમા નોંધ', 'note', ['list', 'creditNotes'], 'creditNotes'], ['Cash, bank, UPI, FASTag', 'રોકડ, બેંક', 'bank', ['accounts'], 'accounts'], ['Tax records', 'ટેક્સ', 'tax', ['list', 'taxRecords'], 'taxRecords']]],
    ['Business', 'ધંધો', [['Trucks, papers, service', 'ગાડીઓ', 'truck', ['tab', 'fleet'], 'vehicles'], ['Drivers and helpers', 'ડ્રાઇવર', 'user', ['list', 'drivers'], 'drivers'], ['Documents', 'કાગળો', 'doc', ['list', 'documents'], 'documents'], ['Maintenance', 'રિપેર', 'wrench', ['list', 'workOrders'], 'workOrders'], ['Service plan', 'સર્વિસ', 'clock', ['list', 'schedules'], 'schedules'], ['Tyres', 'ટાયર', 'tyre', ['list', 'tyres'], 'tyres'], ['Reports for CA, GST, TDS', 'રિપોર્ટ', 'chart', ['reports'], 'reports'], ['Alerts and reminders', 'યાદી', 'alert', ['alerts'], 'reports']]],
    ['Setup', 'સેટિંગ્સ', [['Settings', 'સેટિંગ્સ', 'gear', ['settings'], 'settings'], ['Appearance, light or dark', 'દેખાવ', 'palette', ['setTheme'], 'any'], ['Users and roles', 'યુઝર', 'key', ['list', 'users'], 'users'], ['Backup: Google Drive and file', 'બેકઅપ', 'cloud', ['backup'], 'settings'], ['Import a list', 'યાદી ઉમેરો', 'upload', ['import'], 'settings'], ['Simple or full mode', 'સરળ મોડ', 'grid', ['setModules'], 'settings'], ['Activity log', 'નોંધ', 'history', ['audit'], 'settings'], ['Help', 'મદદ', 'note', ['help'], 'any']]],
  ];
  const modOf = { 'Credit notes': 'creditNotes', 'Tax records': 'taxRecords', 'Service plan': 'schedules', 'Tyres': 'tyres' };
  const ok = i => i[4] === 'any' || (['settings', 'users'].includes(i[4]) ? admin || (i[0] === 'Backup: Google Drive and file' && me && me.role === 'Accountant') : can(i[4]));
  return groups.map(([g, gg, items]) => [g, gg, items.filter(i => mod[modOf[i[0]]] !== false).filter(ok)]).filter(x => x[2].length);
};
A.menuHtml = () => {
  const co = A.S.settings.company, me = A.me(), nm = co.name || 'Yaana';
  const ini = nm.split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return `<div class="mn-hd"><span class="mn-av">${esc(ini)}</span><span class="mn-co"><b>${esc(nm)}</b><small>${esc(me ? me.name + ', ' + me.role : 'Owner')}</small></span><button class="mn-x" type="button" aria-label="Close menu">${A.ic('x')}</button></div><div class="zig"></div>
  <div class="mn-bd"><div class="mn-g">Appearance</div><div class="mn-mode" role="group" aria-label="Appearance">${[['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['auto', 'Phone', 'phone']].map(([k, l, i]) => `<button type="button" data-mode="${k}" aria-pressed="${A.S.settings.theme.mode === k}" class="${A.S.settings.theme.mode === k ? 'on' : ''}">${A.ic(i)}${l}</button>`).join('')}</div>${A.menuGroups().map(([g, , items]) => `<div class="mn-g">${esc(g)}</div>${items.map(i => `<button class="mn-i" type="button" style="--tc:${A.icCol(i[2])}" ${go(i[3])}>${A.ic(i[2])}<span>${esc(i[0])}</span>${A.guOn() ? `<small lang="gu">${i[1]}</small>` : ''}</button>`).join('')}`).join('')}
  ${A.all('users').length ? `<button class="mn-i" type="button" data-logout>${A.ic('lock')}<span>Switch user or lock</span></button>` : ''}
  <p class="mn-ft">Works without internet. Your entries stay on this phone until you turn on cloud sync.</p></div>`;
};
const menuGo = g => { A.draft = null; if (g[0] === 'tab') A.tab(g[1]); else { A.stack = [g]; A.render(); window.scrollTo(0, 0); } };
A.openDrawer = () => {
  const d = $('#drawer'); d.innerHTML = `<aside class="dr" aria-label="Menu">${A.menuHtml()}</aside><button class="drx" type="button" aria-label="Close menu"></button>`;
  d.hidden = false; requestAnimationFrame(() => d.classList.add('on'));
  d.querySelector('.drx').onclick = A.closeDrawer; d.querySelector('.mn-x').onclick = A.closeDrawer;
  d.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { A.closeDrawer(); menuGo(JSON.parse(b.dataset.go)); });
  const lo = d.querySelector('[data-logout]'); if (lo) lo.onclick = () => { A.closeDrawer(); A.logout(); };
  d.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { A.setMode(b.dataset.mode); d.querySelectorAll('[data-mode]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); });
  d.querySelector('.mn-x').focus();
};
A.closeDrawer = () => { const d = $('#drawer'); if (!d || d.hidden) return; d.classList.remove('on'); d.hidden = true; d.innerHTML = ''; const m = $('#menu'); if (m && !m.hidden) m.focus(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') A.closeDrawer(); });
A.views.more = () => { A.title('Menu'); setTimeout(() => { const lo = $('#app [data-logout]'); if (lo) lo.onclick = A.logout; $('#app').querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { A.setMode(b.dataset.mode); A.render(); }); }); return `<div class="menupage">${A.menuHtml()}</div>`; };

/* ---------- appearance ---------- */
const isDark = () => { const m = A.S.settings.theme.mode; return m === 'dark' || (m !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); };
A.setMode = m => { A.S.settings.theme.mode = m; A.applyTheme(); A.saveNow(); A.syncModeBtn(); };
A.syncModeBtn = () => { const b = $('#mode'); if (!b) return; const dk = isDark(); b.innerHTML = A.ic(dk ? 'sun' : 'moon'); b.setAttribute('aria-label', dk ? 'Switch to light' : 'Switch to dark'); b.title = b.getAttribute('aria-label'); };
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#mode')) { A.setMode(isDark() ? 'light' : 'dark'); A.toast(isDark() ? 'Dark appearance on' : 'Light appearance on'); } });
if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => A.syncModeBtn && A.syncModeBtn());

/* ---------- quick add sheet ---------- */
A.openQuick = () => A.modal(`<h2>What do you want to add?</h2>${A.tilesHtml(A.quick())}<button class="btn full" style="margin-top:14px" data-x>Close</button>`, el => { el.querySelector('[data-x]').onclick = A.closeModal; el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { A.closeModal(); A.draft = null; A.go(JSON.parse(b.dataset.go)); }); });

/* ---------- HOME ---------- */
const entryList = () => {
  const L = [];
  A.all('expenses').forEach(e => L.push({ d: e.date, t: e.time, l: e.quick ? 'Bill photo, details to add' : (e.sub || A.catName(e.catId)) + (e.vehicleId ? ', ' + A.refLabel('vehicles', e.vehicleId).split(' · ')[0] : ''), a: -(e.amount || 0), go: e.quick ? ['form', 'expenses', e.id] : ['detail', 'expenses', e.id] }));
  A.all('receipts').forEach(r => L.push({ d: r.date, l: (r.mode || 'Payment') + ' from ' + (A.refLabel('customers', r.customerId) || 'customer'), a: r.amount || 0, go: ['detail', 'receipts', r.id] }));
  A.all('advances').forEach(r => L.push({ d: r.date, l: (r.kind || 'Advance') + ', ' + A.refLabel('drivers', r.driverId), a: /return|repaid|deduct/i.test(r.kind || '') ? (r.amount || 0) : -(r.amount || 0), go: ['detail', 'advances', r.id] }));
  A.all('vendorPayments').forEach(r => L.push({ d: r.date, l: 'Paid ' + (A.refLabel('vendors', r.vendorId) || 'vendor'), a: -(r.amount || 0), go: ['detail', 'vendorPayments', r.id] }));
  return L.filter(x => x.d).sort((a, b) => (b.d + (b.t || '')).localeCompare(a.d + (a.t || '')));
};
const entryRows = (list, showDate) => list.map(x => `<button class="en" ${go(x.go)}><span class="en-t">${esc(showDate ? sd(x.d) : (x.t || 'Today'))}</span><span class="en-l">${esc(x.l)}</span><b class="${x.a >= 0 ? 'pos' : 'neg'}">${x.a >= 0 ? '+ ' : '− '}${A.money0(Math.abs(x.a))}</b></button>`).join('');
A.views.home = () => {
  const me = A.me(); if (me && me.role === 'Driver') return A.views.driverHome();
  const S = A.S.settings; A.title(S.company.name || 'Yaana');
  const from = monthFrom(), to = A.today(), p = c.pnl(from, to);
  const earned = p.revenue + p.revAccrued, spent = p.totalExp, profit = earned - spent;
  const active = A.all('trips').filter(c.isActiveTrip).length;
  const mon = new Date().toLocaleString('en-IN', { month: 'long' });
  const owner = (me && me.name) || (A.all('users').find(u => u.role === 'Owner / Admin') || {}).name || '';
  const empty = !A.all('vehicles').length && !A.all('trips').length;
  const all = entryList(), today = all.filter(x => x.d === A.today());
  const al = c.alerts();
  const acts = [
    { l: 'Diesel', i: 'fuel', go: ['form', 'expenses', '', A.fuelPrefill()] },
    { l: 'Expense', i: 'wallet', go: ['form', 'expenses'] },
    { l: 'New trip', i: 'route', go: ['form', 'trips'] },
    { l: 'Money in', i: 'in', go: ['form', 'receipts'] },
    { l: 'Advance', i: 'hand', go: ['form', 'advances'] },
    { l: 'Bill photo', i: 'cam', act: 'snap' },
  ];
  return `${empty ? `<div class="card welcome"><h3>Welcome! Start in 3 steps</h3><p class="note">Add your trucks, add drivers, then create a trip or add an expense.</p><div class="actions"><button class="btn pri" ${go(['form', 'vehicles'])}>${A.ic('truck')} Add a truck</button><button class="btn" ${go(['import'])}>${A.ic('upload')} Paste a list</button><button class="btn" onclick="App.demo.load()">Try with sample data</button></div></div>` : ''}
  <section class="hh">
    <p class="hh-hi">Namaste${owner ? ', ' + esc(owner.split(' ')[0]) + ' ji' : ''}</p>
    <button class="hh-main" ${go(['report', 'pnl'])}><span class="hh-l">Profit in ${esc(mon)}${gu('નફો')}</span><b class="hh-big ${profit < 0 ? 'neg' : ''}">${A.money0(profit)}</b>${active ? `<span class="hh-chip">${active} ${active === 1 ? 'trip' : 'trips'} on the road</span>` : ''}</button>
    <div class="hh-split"><button ${go(['report', 'pnl'])}><span class="hh-l">Earned${gu('આવક')}</span><b>${A.money0(earned)}</b></button><button ${go(['report', 'cashbook'])}><span class="hh-l">Spent${gu('ખર્ચ')}</span><b>${A.money0(spent)}</b></button></div>
  </section><div class="zig zig-card"></div>
  <div class="acts">${A.tilesHtml(acts.map(x => Object.assign({ col: '' }, x)))}</div>
  <button class="link more-add" type="button" onclick="App.openQuick()">More things to add</button>
  ${A.backupNudge ? A.backupNudge() : ''}
  <div class="sec">${today.length ? "Today's entries" : 'Recent entries'}<a ${go(['expenses'])}>See all</a></div>
  <div class="card list">${(today.length ? entryRows(today.slice(0, 6)) : entryRows(all.slice(0, 5), true)) || '<p class="note pad">No entries yet. Tap Diesel or Expense above to add your first one.</p>'}</div>
  <div class="sec">Needs attention<a onclick="App.nav('alerts')">See all ${al.length}</a></div>
  <div class="card list">${al.length ? al.slice(0, 4).map(A.alertHtml).join('') : '<p class="note pad">All good. Nothing needs attention.</p>'}</div>`;
};

/* ---------- TRIPS ---------- */
const chipFor = t => c.CLOSED.includes(t.status) ? (t.status === 'Closed' ? 'good' : 'bad') : c.isActiveTrip(t) ? 'ac' : c.DONE.includes(t.status) ? 'warn' : '';
A.tripCard = t => {
  const d = A.pd(t.bookingDate || A.today()) || new Date(); const p = c.trip(t);
  const veh = A.refLabel('vehicles', t.vehicleId) || (t.hiredReg ? t.hiredReg + ' (hired)' : '');
  const meta = [veh.split(' · ')[0], A.refLabel('drivers', t.driverId) || A.refLabel('customers', t.customerId)].filter(Boolean).join(', ');
  const amt = t.legType === 'Return empty' ? 'Empty' : A.money0(p.billed);
  const due = p.custOut > 0 && c.DONE.includes(t.status);
  return `<button class="tc" ${go(['trip', t.id])}><span class="tc-d"><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></span><span class="tc-b"><span class="tc-r"><b>${esc(t.origin || '?')} to ${esc(t.dest || '?')}</b><b class="tc-a">${esc(amt)}</b></span><small class="tc-m">${esc(meta)}</small><span class="tc-f"><small>${t.lrNo ? 'Bilty ' + esc(t.lrNo) : esc(t.no || '')}</small><span class="chip ${due ? 'bad' : chipFor(t)}">${due ? esc(A.money0(p.custOut)) + ' due' : esc(t.status || '')}</span></span></span></button>`;
};
A.views.trips = () => {
  const st = A.listState._trips = A.listState._trips || { tab: 'Active', q: '' }; const me = A.me(); const canEdit = A.can('trips', 'edit');
  const T = { Active: c.isActiveTrip, 'To settle': t => c.DONE.includes(t.status) && !c.CLOSED.includes(t.status), Completed: t => t.status === 'Closed', All: () => true };
  if (A.all('trips').some(t => t.status === 'Draft')) T.Draft = t => t.status === 'Draft';
  if (!T[st.tab]) st.tab = 'Active';
  let base = A.all('trips'); if (me && me.role === 'Driver') base = base.filter(t => t.driverId === me.driverId);
  let rows = base.filter(T[st.tab]);
  if (st.q) { const q = st.q.toLowerCase(); rows = rows.filter(t => JSON.stringify(t).toLowerCase().includes(q) || A.refLabel('customers', t.customerId).toLowerCase().includes(q) || A.refLabel('vehicles', t.vehicleId).toLowerCase().includes(q)); }
  rows.sort((a, b) => (b.bookingDate || '').localeCompare(a.bookingDate || ''));
  return `${A.pageTitle('Trips', 'ટ્રીપ', canEdit ? `<button class="hbtn" type="button" onclick="App.draft=null;App.nav('form','trips')">${A.ic('plus')} New</button>` : '')}
  <div class="pills" role="group" aria-label="Show trips">${Object.keys(T).map(k => `<button type="button" class="${k === st.tab ? 'on' : ''}" aria-pressed="${k === st.tab}" onclick="App.listState._trips.tab='${k}';App.render()">${k} <small>${base.filter(T[k]).length}</small></button>`).join('')}</div>
  <input class="search" type="search" aria-label="Search trips" placeholder="Search place, customer, truck, bilty" value="${esc(st.q)}" onchange="App.listState._trips.q=this.value;App.render()">
  <div class="tcs">${rows.length ? rows.map(A.tripCard).join('') : A.empty('route', st.tab === 'Active' ? 'No trips on the road right now.' : 'No trips here.')}</div>
  ${canEdit && base.length ? `<button class="btn full ghost" type="button" style="margin-top:12px" onclick="App.repeatPicker()">${A.ic('history')} Repeat an earlier trip</button>` : ''}`;
};

/* ---------- TRIP (bilty) ---------- */
const FLOW = ['Booked', 'Vehicle assigned', 'Loaded / dispatched', 'In transit', 'Delivered', 'POD received', 'Customer invoice pending', 'Closed'];
const STAGE = { Draft: 0, Booked: 0, 'Vehicle assigned': 1, 'Advance issued': 1, 'Loading pending': 1, 'Loaded / dispatched': 2, 'In transit': 3, 'At checkpoint / halt': 3, 'Delivery reached': 4, Delivered: 4, 'POD pending': 4, 'POD received': 5, 'Expense settlement pending': 5, 'Customer invoice pending': 6, 'Partially paid': 6, Closed: 7, 'Cancelled / disputed': 7 };
A.tripTab = {};
const line = (l, g, v, cls) => `<div class="hl"><span>${esc(l)}${gu(g)}</span><b class="${cls || ''}">${esc(v)}</b></div>`;
A.views.trip = id => {
  const t = A.get('trips', id); if (!t) return A.empty('alert', 'Trip not found');
  const p = c.trip(t), me = A.me(), drv = me && me.role === 'Driver', canEdit = A.can('trips', 'edit');
  A.title(`${t.origin || '?'} to ${t.dest || '?'}`);
  const idx = STAGE[t.status] != null ? STAGE[t.status] : Math.max(0, FLOW.indexOf(t.status)); const next = FLOW[idx + 1];
  const d = t.driverId ? c.driver(t.driverId, t.id) : null;
  const ewbLeft = t.ewbValid ? (A.pd(t.ewbValid) - new Date()) / 3600000 : null;
  const pf = { tripId: t.id, vehicleId: t.vehicleId || '', driverId: t.driverId || '' };
  const paidBy = drv ? 'Driver cash advance' : 'Company bank / UPI';
  const tab = A.tripTab[id] || 'h';
  const veh = A.refLabel('vehicles', t.vehicleId).split(' · ')[0] || (t.hiredReg ? t.hiredReg + ' (hired)' : t.vehicleMode || '');
  const cust = A.refLabel('customers', t.customerId);
  const inv = c.tripInvoices(t.id);
  const qa = [
    { l: 'Add expense', i: 'wallet', go: ['form', 'expenses', '', Object.assign({ paidBy }, pf)] },
    { l: 'Add diesel', i: 'fuel', go: ['form', 'expenses', '', A.fuelPrefill(Object.assign({ paidBy }, pf))] },
    !drv && { l: 'Give advance', i: 'hand', go: ['form', 'advances', '', { tripId: t.id, driverId: t.driverId || '', accountId: firstAcc(/cash/i) }] },
    { l: 'Upload POD', i: 'cam', id: 'podbtn' },
    !drv && t.driverId && { l: 'Settle driver', i: 'check', go: ['settle', t.id] },
  ].filter(Boolean);
  const hisaab = `<div class="card hk">${t.legType === 'Return empty' ? '<p class="note">Empty return, so there is no freight. These costs belong to the outbound trip.</p>' : line(p.invoiced ? 'Freight billed' : 'Agreed freight', 'ભાડું', A.money0(p.billed))}
    ${p.recov ? line('Extra recoveries', '', '+ ' + A.money0(p.recov), 'pos') : ''}${p.notes ? line('Credit or debit notes', '', A.money0(p.notes)) : ''}
    ${p.hire ? line('Hired truck', 'ભાડે ગાડી', '− ' + A.money0(p.hire), 'neg') : ''}
    ${line('Diesel', 'ડીઝલ', '− ' + A.money0(p.fuel), 'neg')}${line('Toll', 'ટોલ', '− ' + A.money0(p.toll), 'neg')}
    ${line('Driver and loading', 'ડ્રાઇવર, હમાલી', '− ' + A.money0(p.staff + p.cargo), 'neg')}
    ${p.repairs ? line('Repairs on the way', 'રિપેર', '− ' + A.money0(p.repairs), 'neg') : ''}${p.other ? line('Other', 'અન્ય', '− ' + A.money0(p.other), 'neg') : ''}
    <div class="hl tot"><span>Profit${gu('નફો')}</span><b class="${p.contribution >= 0 ? 'pos' : 'neg'}">${A.money0(p.contribution)}</b></div>
    ${p.pendingCount ? `<p class="note">${p.pendingCount} expense(s) worth ${esc(A.money0(p.pending))} are waiting for approval and are not counted yet.</p>` : ''}
    ${p.km ? `<p class="note">${A.num(p.km, 0)} km, ${esc(A.money(Math.round(p.perKm)))} profit per km.</p>` : ''}</div>
    ${d ? `<div class="sec">Driver money${gu('ડ્રાઇવર હિસાબ')}</div><div class="card">${A.lines([['Advance given', A.money0(d.issued)], ['Approved expenses', A.money0(d.approvedTotal)], ['Waiting for approval', A.money0(d.pending)], ['Returned or paid back', A.money0(d.returned + d.reimb + d.salary)]], d.balance >= 0 ? 'Driver should return' : 'Pay to driver', { v: A.money0(Math.abs(d.balance)) })}</div>` : ''}
    <div class="sec">Expenses on this trip (${p.exps.length})</div><div class="card list">${p.exps.length ? p.exps.slice().sort((a, b) => (a.date || '').localeCompare(b.date || '')).map(e => A.rowHtml('expenses', e, A.rowExtra('expenses', e))).join('') : '<p class="note pad">No expenses yet.</p>'}</div>`;
  const recs = A.all('receipts').filter(r => inv.some(i => i.id === r.invoiceId)).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const payment = `<div class="card hk">${inv.length ? inv.map(i => line('Invoice ' + (i.no || ''), '', A.money0(c.invTotal(i)))).join('') : line('No invoice yet. Agreed freight', '', A.money0(p.billed))}
    ${t.advanceReceived ? line('Advance from customer', '', '+ ' + A.money0(t.advanceReceived), 'pos') : ''}
    ${recs.map(r => line(A.fdate(r.date).replace(/ \d{4}$/, '') + ', ' + (r.mode || 'payment'), '', '+ ' + A.money0((r.amount || 0) + (r.tds || 0)), 'pos')).join('')}
    <div class="hl tot"><span>${p.custOut > 0 ? 'Balance due' : inv.length ? 'Fully received' : 'To bill'}${gu(p.custOut > 0 ? 'બાકી' : '')}</span><b class="${p.custOut > 0 ? 'neg' : 'pos'}">${A.money0(inv.length ? p.custOut : p.billed - (t.advanceReceived || 0))}</b></div>
    ${inv.filter(i => c.invOutstanding(i) > 0 && c.invDue(i) < A.today()).map(i => `<p class="note neg">Invoice ${esc(i.no || '')} was due on ${A.fdate(c.invDue(i))}.</p>`).join('')}</div>
    <div class="sec">Cash for this trip${gu('રોકડ હિસાબ')}</div><div class="card">${A.lines([['Received from customer', A.money0(p.cashIn), 'pos'], ['Paid out for this trip', A.money0(p.cashOut), 'neg'], ['Still to pay vendors', A.money0(p.vendOut)]], 'Cash in hand from trip', { v: A.money0(p.cashNet), cls: p.cashNet >= 0 ? 'pos' : 'neg' })}</div>`;
  const files = (t.files || []).map(x => ({ x, l: 'Trip paper' })).concat((t.podFiles || []).map(x => ({ x, l: 'POD' })));
  const papers = `<div class="pp">${files.map(f => `<div class="ppi" data-fid="${f.x.id}" data-open="${f.x.id}"><span>${esc(f.l)}${/image/.test(f.x.type) ? '' : ' (PDF)'}</span></div>`).join('')}
    ${!files.length ? ['Bilty copy', 'E-way bill', 'POD'].map(l => `<div class="ppi empty"><span>${l}</span></div>`).join('') : ''}</div>
    <div class="actions"><button class="btn" type="button" id="addpaper">${A.ic('cam')} Add bilty or e-way bill photo</button><button class="btn" type="button" id="podbtn2">${A.ic('cam')} Upload POD</button></div>
    ${t.podDate ? `<p class="note">POD received on ${A.fdate(t.podDate)}.</p>` : ''}`;
  const primary = drv ? (t.podDate ? null : { l: 'Upload POD', id: 'podbtn3' })
    : t.legType !== 'Return empty' && !p.invoiced ? { l: 'Create invoice', go: ['form', 'invoices', '', { tripId: t.id, customerId: t.customerId }] }
    : p.custOut > 0 ? { l: 'Receive ' + A.money0(p.custOut), go: ['form', 'receipts', '', { customerId: t.customerId, invoiceId: (inv.find(i => c.invOutstanding(i) > 0) || {}).id || '' }] }
    : canEdit ? { l: 'Repeat this trip', id: 'repeat' } : null;
  const html = `<div class="tr-top"><span class="chip ${chipFor(t)}">${esc(t.status || '')}</span>${p.custOut > 0 ? `<span class="chip bad">${esc(A.money0(p.custOut))} due</span>` : ''}</div>
  <div class="bilty">
    <div class="bl-h"><div><b class="bl-no">${t.lrNo ? 'Bilty No. ' + esc(t.lrNo) : esc(t.no || 'Trip')}</b><small>${A.fdate(t.bookingDate)}, ${esc(t.origin || '')}</small></div><div class="bl-v">${esc(veh)}<br>${esc(A.refLabel('drivers', t.driverId) || (c.noTruck(t.vehicleMode) ? A.refLabel('vendors', t.hireVendorId) : ''))}</div></div>
    <div class="perf" aria-hidden="true"></div>
    <dl class="bl-g"><div><dt>From</dt><dd>${esc(((t.consignor || cust) && t.origin && (t.consignor || cust).includes(t.origin) ? [t.consignor || cust] : [t.consignor || cust, t.origin]).filter(Boolean).join(', '))}</dd></div><div><dt>To</dt><dd>${esc((t.consignee && t.dest && t.consignee.includes(t.dest) ? [t.consignee] : [t.consignee, t.dest]).filter(Boolean).join(', '))}</dd></div>
    <div><dt>Goods</dt><dd>${esc(t.legType === 'Return empty' ? 'Empty return' : [t.goods, t.qty ? A.num(t.qty, 2) + ' ' + (t.unit || '').toLowerCase() : ''].filter(Boolean).join(', ') || 'Not added')}</dd></div><div><dt>E-way bill</dt><dd>${esc(t.ewbNo || 'Not added')}</dd></div></dl>
    <div class="bl-s"><div class="steps">${FLOW.map((s, i) => `<i class="${i <= idx ? 'on' : ''}"></i>`).join('')}</div></div>
  </div>
  ${(canEdit || drv) && next && !c.CLOSED.includes(t.status) ? `<button class="btn pri full" id="nextstep">${A.ic('check')} Mark as ${esc(next.toLowerCase())}</button>` : ''}
  ${ewbLeft != null && c.isActiveTrip(t) && ewbLeft < 24 ? `<div class="card warnc"><b>E-way bill ${ewbLeft < 0 ? 'validity appears to have expired' : 'expires in ' + Math.round(ewbLeft) + ' hours'}</b><p class="note">${esc(t.ewbNo || '')}. Extend it on the official e-way bill portal, then update the new validity here.</p></div>` : ''}
  <div class="qa">${qa.map(q => `<button type="button" style="--tc:${A.icCol(q.i)}" ${q.go ? go(q.go) : `id="${q.id}"`}>${A.ic(q.i)}<span>${esc(q.l)}</span></button>`).join('')}</div>
  <div class="seg" role="tablist">${[['h', 'Hisaab'], !drv && ['p', 'Payment'], ['d', 'Papers']].filter(Boolean).map(([k, l]) => `<button type="button" role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-tt="${k}">${l}</button>`).join('')}</div>
  <div class="segp">${tab === 'p' && !drv ? payment : tab === 'd' ? papers : hisaab}</div>
  <details class="adv"><summary>All trip details</summary><div class="card"><dl class="dl">${A.fieldsOf('trips').filter(f => !['files', 'podFiles', 'status', 'origin', 'dest'].includes(f.k) && f.t !== 'files' && (!f.show || f.show(t))).map(f => { const v = A.fmtVal(f, t[f.k], t); return v ? `<dt>${esc(f.l)}</dt><dd>${esc(v)}</dd>` : ''; }).join('')}</dl></div>
  ${canEdit ? `<div class="actions"><button class="btn" onclick="App.draft=null;App.nav('form','trips','${t.id}')">${A.ic('edit')} Edit trip</button><button class="btn" id="chst">Change status</button><button class="btn" onclick="App.nav('detail','trips','${t.id}')">${A.ic('history')} History</button></div>` : ''}</details>
  <div class="savebar two"><button class="btn ghost" type="button" id="share">${A.ic('link')} Share bilty</button>${primary ? `<button class="btn ind" type="button" ${primary.go ? go(primary.go) : `id="${primary.id}"`}>${esc(primary.l)}</button>` : ''}</div>`;
  $('#app').innerHTML = html; A.fillThumbs($('#app'));
  const root = $('#app');
  root.querySelectorAll('[data-open]').forEach(x => x.onclick = () => A.viewFile(x.dataset.open));
  root.querySelectorAll('[data-tt]').forEach(b => b.onclick = () => { A.tripTab[id] = b.dataset.tt; A.render(); });
  const pod = () => A.pickFiles(m => { t.podFiles = (t.podFiles || []).concat(m); if (!t.podDate) t.podDate = A.today(); if (['Delivered', 'POD pending', 'Delivery reached'].includes(t.status)) t.status = 'POD received'; A.upsert('trips', t); A.toast('POD saved'); A.render(); });
  ['podbtn', 'podbtn2', 'podbtn3'].forEach(k => { const b = root.querySelector('#' + k); if (b) b.onclick = pod; });
  const ap = root.querySelector('#addpaper'); if (ap) ap.onclick = () => A.pickFiles(m => { t.files = (t.files || []).concat(m); A.upsert('trips', t); A.toast('Saved to trip papers'); A.render(); });
  const rp = root.querySelector('#repeat'); if (rp) rp.onclick = () => A.repeatTrip(t);
  root.querySelector('#share').onclick = () => A.shareText(`Bilty ${t.lrNo || t.no || ''}\n${t.origin || ''} to ${t.dest || ''}\nDate: ${A.fdate(t.bookingDate)}\nTruck: ${veh}\nDriver: ${A.refLabel('drivers', t.driverId) || '-'}\nFrom: ${t.consignor || cust || '-'}\nTo: ${t.consignee || '-'}\nGoods: ${[t.goods, t.qty ? t.qty + ' ' + (t.unit || '') : ''].filter(Boolean).join(', ') || '-'}\nE-way bill: ${t.ewbNo || '-'}\n${A.S.settings.company.name || ''}`);
  const ns = root.querySelector('#nextstep'); if (ns) ns.onclick = () => { t.status = next; if (next === 'Delivered' && !t.deliveredAt) t.deliveredAt = A.today() + 'T' + A.pad(new Date().getHours()) + ':' + A.pad(new Date().getMinutes()); A.upsert('trips', t); A.toast('Trip marked as ' + next.toLowerCase()); A.render(); };
  const ch = root.querySelector('#chst'); if (ch) ch.onclick = () => A.ask('Change trip status', `<div class="fld"><select name="s" aria-label="Status">${A.lists.tripStatuses.concat(A.S.settings.lists.tripStatuses || []).filter((v, i, a) => a.indexOf(v) === i).map(s => `<option ${s === t.status ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>`, fd => { t.status = fd.s; A.upsert('trips', t); A.render(); });
};
A.shareText = async txt => { try { if (navigator.share) { await navigator.share({ text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(txt); A.toast('Bilty copied. Paste it in WhatsApp or SMS.'); } catch (e) { A.modal(`<h2>Bilty text</h2><textarea style="width:100%;min-height:220px" readonly>${esc(txt)}</textarea><button class="btn full" data-x style="margin-top:10px">Close</button>`, el => el.querySelector('[data-x]').onclick = A.closeModal); } };

/* ---------- KHATA ---------- */
A.views.khata = () => {
  const me0 = A.me(); if (me0 && me0.role === 'Driver') { const d0 = A.get('drivers', me0.driverId); return d0 ? A.views.driverLedger(d0.id) : A.empty('lock', 'Khata is for the owner and accountant.'); }
  const accs = A.all('accounts'); const bal = a => c.accBalance(a.id);
  const cashAccs = accs.filter(a => !/FASTag|Fuel/.test(a.type || '')), cash = A.sum(cashAccs, bal);
  const recv = A.sum(A.all('customers'), x => c.custOutstanding(x.id)), pay = A.sum(A.all('vendors'), x => c.vendorPayable(x.id));
  const adv = A.sum(A.all('drivers'), d => Math.max(0, c.driver(d.id).balance));
  const pend = A.all('expenses').filter(e => e.status === 'Pending' || e.status === 'Clarification needed').length;
  const custs = A.all('customers').map(x => [x, c.custOutstanding(x.id)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const vends = A.all('vendors').map(x => [x, c.vendorPayable(x.id)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const lg = (l, g, v, sub, to, cls) => `<button class="lg" ${go(to)}><span><span class="lg-l">${esc(l)}${gu(g)}</span><small>${esc(sub)}</small></span><b class="${cls || ''}">${A.money0(v)}</b></button>`;
  const can = x => A.can(x, 'edit');
  const acts = [can('receipts') && { l: 'Money in', i: 'in', go: ['form', 'receipts'] }, can('vendorPayments') && { l: 'Pay vendor', i: 'out', go: ['form', 'vendorPayments'] }, can('advances') && { l: 'Give advance', i: 'hand', go: ['form', 'advances'] }, { l: 'Add expense', i: 'wallet', go: ['form', 'expenses'] }, can('invoices') && { l: 'Create invoice', i: 'invoice', go: ['form', 'invoices'] }, can('moneyTx') && { l: 'Move money', i: 'swap', go: ['form', 'moneyTx'] }].filter(Boolean).map(x => Object.assign({ col: '' }, x));
  return `${A.pageTitle('Khata', 'ખાતું')}
  <section class="hh"><button class="hh-main" ${go(['accounts'])}><span class="hh-l">Money in hand, bank and UPI${gu('રોકડ, બેંક')}</span><b class="hh-big ${cash < 0 ? 'neg' : ''}">${A.money0(cash)}</b></button>
    <div class="hh-accs">${accs.slice(0, 4).map(a => `<button ${go(['account', a.id])}><span>${esc(a.name)}</span><b>${A.money0(bal(a))}</b></button>`).join('')}</div></section><div class="zig zig-card"></div>
  <div class="lgs">${lg('Customers owe you', 'લેણું', recv, custs.length ? custs.length + ' customers' : 'Nothing to collect', ['report', 'receivables'], recv > 0 ? 'neg' : '')}${lg('You owe vendors', 'દેણું', pay, vends.length ? vends.length + ' vendors' : 'Nothing to pay', ['report', 'payables'])}${lg('Driver advances out', 'ઉપાડ', adv, 'Cash with drivers', ['report', 'advances'])}</div>
  <div class="acts">${A.tilesHtml(acts)}</div>
  ${pend ? `<button class="card ap" ${go(['approvals'])}><b>${pend} expense${pend > 1 ? 's' : ''} waiting for approval</b><span class="chip warn">Review</span></button>` : ''}
  ${custs.length ? `<div class="sec">Collect from${gu('લેણું')}<a ${go(['list', 'customers'])}>All customers</a></div><div class="card list">${custs.map(([x]) => A.rowHtml('customers', x, A.rowExtra('customers', x))).join('')}</div>` : ''}
  ${vends.length ? `<div class="sec">Pay to${gu('દેણું')}<a ${go(['list', 'vendors'])}>All vendors</a></div><div class="card list">${vends.map(([x]) => A.rowHtml('vendors', x, A.rowExtra('vendors', x))).join('')}</div>` : ''}
  <div class="sec">Books${gu('ચોપડા')}</div>
  <div class="card list">${[['Expenses', 'wallet', ['expenses']], ['Invoices', 'invoice', ['list', 'invoices']], ['Money received', 'in', ['list', 'receipts']], ['Vendor bills', 'invoice', ['list', 'vendorBills']], ['Vendor payments', 'out', ['list', 'vendorPayments']], ['Reports for CA', 'chart', ['reports']]].map(([l, i, to]) => `<button class="row" ${go(to)}><span class="ic" style="--tc:${A.icCol(i)}">${A.ic(i)}</span><span class="tx"><b>${esc(l)}</b></span>${A.ic('chev', 'chev')}</button>`).join('')}</div>`;
};

/* ---------- FLEET ---------- */
const PAPERS = [['Insurance', 'વીમો', ['Motor insurance']], ['PUC', '', ['PUC certificate']], ['Fitness', 'ફિટનેસ', ['Fitness certificate']], ['Permit', 'પરમિટ', ['National permit', 'State permit / authorization']], ['Road tax', 'ટેક્સ', ['Road tax / vehicle tax']], ['RC', '', ['Registration Certificate (RC)']]];
const paperRing = (v, docs) => PAPERS.filter(([l]) => !(l === 'PUC' && v.fuel === 'Electric') && !(l === 'Permit' && v.permitType === 'Not needed (local)')).map(([l, g, types]) => {
  const d = docs.filter(x => types.includes(x.type)).sort((a, b) => (b.expiry || '').localeCompare(a.expiry || ''))[0];
  const n = d ? c.daysLeft(d.expiry) : null;
  const k = !d ? 'none' : n == null ? 'ok' : n < 0 ? 'bad' : n <= 30 ? 'warn' : 'ok';
  const pct = !d ? 0 : n == null ? 100 : n < 0 ? 100 : Math.max(8, Math.min(100, Math.round(n / 365 * 100)));
  const yrs = n != null && n > 730 ? Math.round(n / 365) : 0;
  const left = !d ? 'Not added' : n == null ? 'No expiry' : n < 0 ? 'Expired' : n <= 60 ? n + ' days left' : yrs ? yrs + ' years left' : Math.round(n / 30) + ' months left';
  const short = !d ? '+' : n == null ? 'OK' : n < 0 ? '!' : n <= 60 ? n + 'd' : yrs ? yrs + 'y' : Math.round(n / 30) + 'm';
  return `<button class="pr ${k}" ${go(d ? ['detail', 'documents', d.id] : ['form', 'documents', '', { forType: 'Truck', vehicleId: v.id, type: types[0] }])}><span class="ring" style="--p:${pct}%"><span>${short}</span></span><span class="pr-t"><b>${esc(l)}${gu(g)}</b><small>${esc(left)}</small></span></button>`;
}).join('');
A.views.fleet = () => {
  const vs = A.all('vehicles').filter(v => !['Sold', 'Retired'].includes(v.status)); const canEdit = A.can('vehicles', 'edit');
  const st = A.listState._fleet = A.listState._fleet || {};
  const head = A.pageTitle('Trucks', 'ગાડીઓ', canEdit ? `<button class="hbtn" type="button" onclick="App.draft=null;App.nav('form','vehicles')">${A.ic('plus')} Add</button>` : '');
  const tools = `<div class="sec">Truck work${gu('ગાડીનાં કામ')}</div>${A.tilesHtml([{ l: 'Documents', i: 'doc', go: ['list', 'documents'] }, { l: 'Maintenance', i: 'wrench', go: ['list', 'workOrders'] }, A.S.settings.modules.schedules !== false && { l: 'Service plan', i: 'clock', go: ['list', 'schedules'] }, A.S.settings.modules.tyres !== false && { l: 'Tyres', i: 'tyre', go: ['list', 'tyres'] }, { l: 'Fuel & mileage', i: 'fuel', go: ['report', 'mileage'] }, { l: 'FASTag', i: 'toll', go: ['fastag'] }].filter(Boolean).map(x => Object.assign({ col: '' }, x)))}`;
  if (!vs.length) return head + A.empty('truck', 'No trucks yet. Add your first truck to track its trips, diesel and papers.', canEdit ? `<button class="btn pri" ${go(['form', 'vehicles'])}>${A.ic('plus')} Add truck</button>` : '') + tools;
  const v = vs.find(x => x.id === st.sel) || vs[0]; st.sel = v.id;
  const state = c.vehicleState(v.id), s = c.vehicle(v.id, monthFrom(), A.today()), m = c.mileage(v.id);
  const counts = {}; vs.forEach(x => { const k = c.vehicleState(x.id); counts[k] = (counts[k] || 0) + 1; });
  const docs = c.liveDocs().filter(d => d.vehicleId === v.id);
  const drvName = A.refLabel('drivers', v.defaultDriverId);
  return `${head}
  <div class="plates" role="group" aria-label="Choose truck">${vs.map(x => `<button type="button" class="plate ${x.id === v.id ? 'on' : ''}" aria-pressed="${x.id === v.id}" onclick="App.listState._fleet.sel='${x.id}';App.render()">${esc(A.plateText(x.reg))}</button>`).join('')}</div>
  <p class="note fl-c">${Object.entries(counts).map(([k, n]) => n + ' ' + k.toLowerCase()).join(', ')}</p>
  <button class="tk" ${go(['vehicle', v.id])}>
    <span class="tk-h"><span><b class="tk-m">${esc([v.make, v.model].filter(Boolean).join(' ') || A.plateText(v.reg))}</b><small>${esc([v.body, drvName].filter(Boolean).join(', ') || v.code || '')}</small></span><span class="tk-s">${esc(state)}</span></span>
    <span class="tk-g"><span><small>Month profit${gu('નફો')}</small><b class="${s.contribution < 0 ? 'neg' : ''}">${A.money0(s.contribution)}</b></span><span><small>Per km</small><b>${s.perKm ? A.money0(Math.round(s.perKm / 100) * 100) : '—'}</b></span><span><small>Mileage</small><b>${m.avg ? A.num(m.avg, 1) + ' km/' + (/CNG|LNG/.test(v.fuel || '') ? 'kg' : 'L') : '—'}</b></span></span>
    <span class="tk-o">Open truck page ${A.ic('chev')}</span>
  </button>
  <div class="sec">Papers${gu('કાગળો')}</div>
  <div class="prs">${paperRing(v, docs)}</div>
  ${canEdit || A.can('documents', 'edit') ? `<button class="btn full dash" type="button" ${go(['form', 'documents', '', { forType: 'Truck', vehicleId: v.id }])}>${A.ic('upload')} Upload a renewed paper</button>` : ''}
  ${tools}`;
};
})();
