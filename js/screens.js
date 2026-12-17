/* Main screens: home, trips, expenses, fleet, more, approvals, settlement, ledgers, accounts, FASTag */
'use strict';
(function () {
const A = App, c = A.calc, esc = A.esc, $ = A.$;
const monthFrom = () => A.today().slice(0, 8) + '01';
const catByKind = k => A.S.settings.categories.find(x => x.kind === k);
A.fuelPrefill = extra => { const f = catByKind('fuel'); const v = A.all('vehicles').find(v => v.id === (extra || {}).vehicleId); return Object.assign({ catId: f && f.id, sub: v && v.fuel && f.subs.some(s => s.name === v.fuel) ? v.fuel : 'Diesel', unit: v && /CNG|LNG/.test(v.fuel || '') ? 'Kg' : 'Litre' }, extra || {}); };
const firstAcc = re => (A.all('accounts').find(a => re.test(a.type)) || {}).id || '';

/* quick actions (FAB + home) */
A.quick = () => {
  const me = A.me(), drv = me && me.role === 'Driver';
  const q = [
    { l: 'Add expense', i: 'wallet', col: '#d9822b', go: ['form', 'expenses'] },
    { l: 'Fuel / diesel', i: 'fuel', col: '#c4392f', go: ['form', 'expenses', '', A.fuelPrefill()] },
    { l: 'Snap a bill', i: 'cam', col: '#0f9a8a', act: 'snap' },
    { l: 'Repeat a trip', i: 'history', col: '#1f4e79', act: 'repeat', hide: drv },
    { l: 'New trip', i: 'route', col: '#2f6fd6', go: ['form', 'trips'], hide: drv },
    { l: 'Money received', i: 'in', col: '#1d7a3a', go: ['form', 'receipts'], hide: drv },
    { l: 'Give advance', i: 'hand', col: '#8a4fd1', go: ['form', 'advances'], hide: drv },
    { l: 'Pay vendor', i: 'out', col: '#6b4f2a', go: ['form', 'vendorPayments'], hide: drv },
    { l: 'Upload document', i: 'doc', col: '#0f9a8a', go: ['form', 'documents'] },
    { l: 'Move money', i: 'swap', col: '#1f4e79', go: ['form', 'moneyTx'], hide: drv },
    { l: 'FASTag recharge', i: 'toll', col: '#555f6d', go: ['form', 'moneyTx', '', { kind: 'FASTag recharge', fromAcc: firstAcc(/Bank|UPI/), toAcc: firstAcc(/FASTag/) }], hide: drv },
  ];
  return q.filter(x => !x.hide);
};
A.tilesHtml = arr => `<div class="tiles">${arr.map(t => `<button class="tile" style="--tc:${A.icCol(t.i)}" ${t.act ? `data-act="${t.act}"` : `data-go='${esc(JSON.stringify(t.go))}'`}>${A.ic(t.i)}<span>${esc(t.l)}</span></button>`).join('')}</div>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; A.closeModal(); if (b.dataset.act === 'snap') A.snapBill(); if (b.dataset.act === 'repeat') A.repeatPicker(); });
document.addEventListener('DOMContentLoaded', () => {
  $('#menu').onclick = () => A.openDrawer();
  A.snapBill = (extra) => A.pickFiles(m => { const me = A.me(); const r = Object.assign({ quick: true, files: m, date: A.today(), amount: 0, status: 'Pending', approvalWhy: 'Photo only — details to add', paidBy: me && me.role === 'Driver' ? 'Driver cash advance' : ((A.S.settings.last || {}).paidBy || 'Company bank / UPI'), driverId: me && me.driverId || '' }, extra || {}); if (r.driverId && !r.vehicleId) { const d = A.get('drivers', r.driverId); if (d) r.vehicleId = d.vehicleId || ''; } if (r.vehicleId && !r.tripId) { const t = A.all('trips').find(t => t.vehicleId === r.vehicleId && A.calc.isActiveTrip(t)); if (t) r.tripId = t.id; } A.upsert('expenses', r); A.toast('Bill saved. Add the amount any time from Expenses → To fill'); A.render(); });
  A.repeatPicker = () => { const seen = {}; const list = A.all('trips').sort((a, b) => (b.bookingDate || '').localeCompare(a.bookingDate || '')).filter(t => { const k = t.customerId + '|' + t.origin + '|' + t.dest; if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, 10); A.modal(`<h2>Repeat which trip?</h2>${list.length ? `<div class="card" style="padding:4px 10px">${list.map(t => `<button class="row" data-rep="${t.id}"><span class="ic" style="--tc:${A.icCol('route')}">${A.ic('route')}</span><span class="tx"><b>${esc(t.origin + ' → ' + t.dest)}</b><small>${esc(A.refLabel('customers', t.customerId) + ' · ' + A.money0(t.freight) + ' · ' + (A.refLabel('vehicles', t.vehicleId) || t.vehicleMode || ''))}</small></span></button>`).join('')}</div>` : '<p class="empty">No trips yet.</p>'}<button class="btn full" data-x>Close</button>`, el => { el.querySelector('[data-x]').onclick = A.closeModal; el.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => { A.closeModal(); A.repeatTrip(A.get('trips', b.dataset.rep)); }); }); };
  A.repeatTrip = t => { const keep = ['customerId', 'origin', 'dest', 'legType', 'vehicleMode', 'vehicleId', 'hireVendorId', 'hireAmount', 'driverId', 'helperId', 'consignor', 'consignee', 'loadAddr', 'delAddr', 'goods', 'qty', 'unit', 'rateType', 'rate', 'plannedKm', 'freight', 'commission']; const p = {}; keep.forEach(k => { if (t[k] != null && t[k] !== '') p[k] = t[k]; }); if (p.vehicleId && A.calc.vehicleState(p.vehicleId) !== 'Available') { A.toast('Note: ' + A.refLabel('vehicles', p.vehicleId) + ' is ' + A.calc.vehicleState(p.vehicleId).toLowerCase()); } A.draft = null; A.nav('form', 'trips', '', p); };
  $('#back').onclick = () => { A.draft = null; A.back(); };
  $('#bell').onclick = () => A.nav('alerts');
});

/* ---------- HOME ---------- */
A.alertHtml = a => `<button class="alert" data-go='${esc(JSON.stringify(a.go))}'><span class="dot" style="background:var(--${a.level === 'bad' ? 'bad' : a.level === 'warn' ? 'warn' : 'ac'})"></span><span>${esc(a.text)}</span></button>`;
A.views.alerts = () => { A.title('Alerts & reminders'); const al = c.alerts(); const g = {}; al.forEach(a => (g[a.group] = g[a.group] || []).push(a)); return al.length ? Object.entries(g).map(([k, v]) => `<div class="sec">${esc(k)} (${v.length})</div><div class="card" style="padding:2px 12px">${v.map(A.alertHtml).join('')}</div>`).join('') : A.empty('check', 'Nothing needs attention right now.'); };
A.views.tab = v => { A.tab(v); };

/* driver home */
A.views.driverHome = () => {
  const me = A.me(), d = A.get('drivers', me.driverId); A.title('Hi ' + (me.name || '').split(' ')[0]);
  if (!d) return `<div class="card">Your login is not linked to a driver profile yet. Ask the owner to link it in Users & roles.</div>`;
  const bal = c.driver(d.id); const trips = A.all('trips').filter(t => t.driverId === d.id && !c.CLOSED.includes(t.status)).sort((a, b) => (b.bookingDate || '').localeCompare(a.bookingDate || ''));
  const mine = A.all('expenses').filter(e => e.driverId === d.id).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 10);
  return `<section class="hh"><p class="hh-hi">Namaste, ${esc((me.name || '').split(' ')[0])} ji</p><button class="hh-main" data-go='${esc(JSON.stringify(['driverLedger', d.id]))}'><span class="hh-l">${bal.balance >= 0 ? 'Company cash with you' : 'Company owes you'}${A.guOn() ? ' <small class="gu" lang="gu">' + (bal.balance >= 0 ? 'તમારી પાસે' : 'તમને મળવાના') + '</small>' : ''}</span><b class="hh-big">${A.money0(Math.abs(bal.balance))}</b></button><div class="hh-split"><span><span class="hh-l">Advance</span><b>${A.money0(bal.issued)}</b></span><span><span class="hh-l">Spent, approved</span><b>${A.money0(bal.approvedTotal)}</b></span></div>${bal.pending ? `<p class="hh-l" style="margin:8px 0 0">${A.money0(bal.pending)} waiting for approval</p>` : ''}</section><div class="zig zig-card"></div>
  ${A.tilesHtml([{ l: 'Add expense', i: 'wallet', col: '#d9822b', go: ['form', 'expenses', '', { driverId: d.id, tripId: (trips[0] || {}).id || '', vehicleId: (trips[0] || {}).vehicleId || d.vehicleId || '', paidBy: 'Driver cash advance' }] }, { l: 'Fuel', i: 'fuel', col: '#c4392f', go: ['form', 'expenses', '', A.fuelPrefill({ driverId: d.id, tripId: (trips[0] || {}).id || '', vehicleId: (trips[0] || {}).vehicleId || d.vehicleId || '', paidBy: 'Driver cash advance', buyer: 'Driver' })] }, { l: 'Snap a bill', i: 'cam', col: '#0f9a8a', act: 'snap' }])}
  <div class="sec">My trips</div><div class="tcs">${trips.length ? trips.map(A.tripCard).join('') : '<div class="card"><p class="note">No trips assigned.</p></div>'}</div>
  <div class="sec">My expenses</div><div class="card list">${mine.length ? mine.map(e => A.rowHtml('expenses', e, A.rowExtra('expenses', e))).join('') : '<p class="note">Nothing yet.</p>'}</div>
  <button class="btn full ghost" onclick="App.nav('form','advances','',{driverId:'${d.id}',kind:'Advance given',purpose:'Advance request'})">${A.ic('hand')} Request advance</button><p class="note">Requests are recorded for the owner to approve and pay.</p>`;
};

/* ---------- TRIPS ---------- */
const FLOW = ['Booked', 'Vehicle assigned', 'Loaded / dispatched', 'In transit', 'Delivered', 'POD received', 'Customer invoice pending', 'Closed'];
A.hooks.trips = {
  onInput: (r, k) => { const out = [];
    if (['rate', 'qty', 'plannedKm', 'rateType'].includes(k) && /tonne|km/.test(r.rateType || '')) { const f = c.tripFreight(Object.assign({}, r, { freight: 0 })); if (f) { r.freight = f; out.push('freight'); } }
    if ((k === 'ewbNo' || k === 'plannedKm') && r.ewbNo && r.plannedKm && !r.ewbValid) { const days = Math.max(1, Math.ceil(r.plannedKm / 200)); r.ewbValid = A.addDays((r.loadDate || A.today()).slice(0, 10), days - 1) + 'T23:59'; out.push('ewbValid'); }
    if (out.length) return out;
    if (k === 'vehicleId' && r.vehicleId) { const v = A.get('vehicles', r.vehicleId); if (v && !r.driverId && v.defaultDriverId) r.driverId = v.defaultDriverId; if (v && !r.startOdo) r.startOdo = c.currentOdo(v.id) || null; if (v && v.ownership && !r._modeSet) r.vehicleMode = v.ownership; } if (k === 'vehicleMode') r._modeSet = 1; if (k === 'customerId') { const cu = A.get('customers', r.customerId); if (cu && cu.creditLimit) { const o = c.custOutstanding(cu.id); if (o > cu.creditLimit && A.S.settings.rules.creditLimitCheck) A.toast('Warning: ' + cu.name + ' is above credit limit (' + A.money0(o) + ')'); } } return []; },
  beforeSave: r => { delete r._modeSet; if (r.legType === 'Return empty') { r.freight = null; r.loadedKm = 0; } if (c.noTruck(r.vehicleMode)) { r.vehicleId = ''; r.driverId = ''; } if (!r.consignor && r.customerId) r.consignor = A.refLabel('customers', r.customerId); if (!r.vehicleMode) r.vehicleMode = 'Owned'; if (!r.freight) { const f = c.tripFreight(r); if (f) r.freight = f; } if (r.endOdo && r.startOdo && r.endOdo < r.startOdo) { A.toast('End odometer is less than start odometer'); return false; } },
  afterSave: t => {
    if (t.hireAmount && t.hireVendorId) { const b = A.all('vendorBills').find(b => b.tripId === t.id && b.kind === 'Hired truck charges'); const nb = Object.assign(b || {}, { vendorId: t.hireVendorId, kind: 'Hired truck charges', tripId: t.id, vehicleId: t.vehicleId || '', amount: t.hireAmount, date: b ? b.date : (t.bookingDate || A.today()), no: b ? b.no : 'HIRE-' + (t.no || ''), approval: b ? b.approval : 'Approved' }); A.upsert('vendorBills', nb, !!b); }
    if (t.vehicleId && t.endOdo) { const v = A.get('vehicles', t.vehicleId); if (v && (!v.odo || t.endOdo > v.odo)) { v.odo = t.endOdo; A.upsert('vehicles', v, true); } }
  },
  after: t => A.nav('trip', t.id),
};

/* ---------- EXPENSES ---------- */
A.views.expenses = () => { A.listState.expenses = A.listState.expenses || { q: '', tab: 'All' }; const h = A.views.list('expenses'); A.title('Expenses'); return `${A.tilesHtml(A.quick().slice(0, 2).concat([{ l: 'Approvals', i: 'check', col: '#1f4e79', go: ['approvals'] }]))}<div style="height:12px"></div>` + h; };
A.hooks.expenses = {
  init: (r, isNew) => { if (!isNew) return; const me = A.me(); if (me && me.role === 'Driver') { r.driverId = r.driverId || me.driverId; r.paidBy = r.paidBy && /Driver/.test(r.paidBy) ? r.paidBy : 'Driver cash advance'; } A.hooks.expenses.onInput(r, 'paidBy'); if (r.tripId) A.hooks.expenses.onInput(r, 'tripId'); if (r.vehicleId) A.hooks.expenses.onInput(r, 'vehicleId'); },
  onInput: (r, k) => {
    const ch = [];
    if ((k === 'days' || k === 'driverId' || k === 'sub') && r.days && r.driverId) { const d = A.get('drivers', r.driverId); if (d && d.bhatta && (!d.bhattaType || d.bhattaType === 'Daily')) { r.amount = Math.round(r.days * d.bhatta); ch.push('amount'); } }
    if (k === 'catId' && A.catKind(r.catId) === 'toll' && !/Driver/.test(r.paidBy || '')) { r.paidBy = 'FASTag account'; A.hooks.expenses.onInput(r, 'paidBy'); }
    if (k === 'catId' && ['repair', 'tyre'].includes(A.catKind(r.catId)) && !r.payStatus) r.payStatus = 'Paid';
    if ((k === 'qty' || k === 'rate') && r.qty && r.rate) { r.amount = Math.round(r.qty * r.rate); ch.push('amount'); }
    if (k === 'amount' && r.qty && r.amount && A.catKind(r.catId) === 'fuel') { r.rate = Math.round(r.amount / r.qty); ch.push('rate'); }
    if (k === 'tripId' && r.tripId) { const t = A.get('trips', r.tripId); if (t) { r.vehicleId = r.vehicleId || t.vehicleId || ''; r.driverId = r.driverId || t.driverId || ''; } }
    if (k === 'vehicleId' && r.vehicleId && !r.driverId) { const v = A.get('vehicles', r.vehicleId); if (v && v.defaultDriverId) r.driverId = v.defaultDriverId; }
    if (k === 'vehicleId' && r.vehicleId && !r.tripId) { const t = A.all('trips').find(t => t.vehicleId === r.vehicleId && c.isActiveTrip(t)); if (t) r.tripId = t.id; }
    if (k === 'paidBy' || (k === 'vehicleId' && r.paidBy === 'FASTag account')) {
      const m = { 'Company bank / UPI': /Bank|UPI/, 'Owner cash': /Office cash|Petty/, 'Fuel card': /Fuel/, 'FASTag account': /FASTag/ }[r.paidBy];
      if (m) { const accs = A.all('accounts').filter(a => m.test(a.type)); const lastA = accs.find(a => a.id === (A.S.settings.last || {}).accountId); const pick = accs.find(a => a.vehicleId && a.vehicleId === r.vehicleId) || lastA || accs[0]; if (pick && (!r.accountId || !m.test((A.get('accounts', r.accountId) || {}).type))) r.accountId = pick.id; }
      if (r.paidBy === 'Vendor credit') r.payStatus = 'Unpaid'; else if (r.payStatus === 'Unpaid' && r.paidBy !== 'Vendor credit') r.payStatus = 'Paid';
      r.mode = r.mode || { 'Company bank / UPI': 'UPI', 'Owner cash': 'Cash', 'Fuel card': 'Fuel card', 'FASTag account': 'FASTag wallet', 'Driver cash advance': 'Cash', 'Driver own money (reimburse)': 'Cash' }[r.paidBy] || '';
    }
    return ch;
  },
  top: r => { const me = A.me(); const k = A.catKind(r.catId); const hint = k === 'finance' && /EMI|interest/i.test(r.sub || '') ? `<p class="note"><b>Tip:</b> for a truck EMI use Cash & bank → Move money → Loan EMI payment, so principal and interest are split correctly.</p>` : k === 'tax' ? `<p class="note"><b>Tip:</b> GST / TDS payments are better recorded in Tax records for your CA.</p>` : ''; return hint + (r.status && r._id ? `<p class="note">Status: <span class="chip ${A.statusChip(r.status)}">${esc(r.status)}</span>${me && me.role !== 'Owner / Admin' && r.status === 'Approved' ? ' · editing sends it for approval again' : ''}</p>` : ''); },
  beforeSave: (r, isNew) => {
    const a = c.approvalFor(r); const me = A.me();
    const wasApproved = !isNew && (A.get('expenses', r.id) || {}).status === 'Approved';
    if (isNew || !r.status || (wasApproved && me && me.role !== 'Owner / Admin') || r.status === 'Clarification needed') { r.status = a.status; r.approvalWhy = a.status === 'Pending' ? a.why.join('; ') : ''; if (a.status === 'Approved') { r.approvedBy = me ? me.name : 'Owner'; r.approvedAt = new Date().toISOString(); } }
    delete r.quick; if (r.approvalWhy === 'Photo only — details to add') { r.status = ''; const a2 = c.approvalFor(r); r.status = a2.status; r.approvalWhy = a2.status === 'Pending' ? a2.why.join('; ') : ''; }
    r.receiptStatus = (r.files || []).length ? (r.receiptStatus === 'Verified' ? 'Verified' : 'Uploaded') : 'Missing';
    if (A.catKind(r.catId) === 'fuel') { const v = A.get('vehicles', r.vehicleId); r.unit = v && /CNG|LNG/.test(v.fuel || '') ? 'Kg' : v && /Electric/.test(v.fuel || '') ? 'kWh' : 'Litre'; if (r.qty && r.amount && !r.rate) r.rate = Math.round(r.amount / r.qty); r.buyer = /^Driver/.test(r.paidBy || '') ? 'Driver' : r.paidBy === 'Owner cash' ? 'Owner' : 'Company account'; }
    r.mode = { 'Company bank / UPI': 'UPI', 'Owner cash': 'Cash', 'Fuel card': 'Fuel card', 'FASTag account': 'FASTag wallet', 'Driver cash advance': 'Cash', 'Driver own money (reimburse)': 'Cash', 'Vendor credit': 'Vendor credit' }[r.paidBy] || r.mode || '';
    if (r.paidBy === 'Driver cash advance' || r.paidBy === 'Driver own money (reimburse)') r.accountId = '';
    const v = r.vehicleId && A.get('vehicles', r.vehicleId); if (v && r.odo && v.odo && r.odo < v.odo - 50 && A.catKind(r.catId) === 'fuel') A.toast('Note: odometer is lower than the truck\'s last reading');
  },
  afterSave: e => { const me = A.me(); if (!me || me.role !== 'Driver') { A.S.settings.last = Object.assign(A.S.settings.last || {}, { paidBy: e.paidBy, accountId: e.accountId || (A.S.settings.last || {}).accountId }); } if (e.vehicleId && e.odo) { const v = A.get('vehicles', e.vehicleId); if (v && (!v.odo || e.odo > v.odo)) { v.odo = e.odo; A.upsert('vehicles', v, true); } } if (e.status === 'Pending') A.toast('Sent for approval: ' + (e.approvalWhy || '')); },
  detail: e => {
    const canAp = A.can('approve') || A.can('expenses', 'edit') && (A.me() || {}).role === 'Owner / Admin' || !A.me();
    const k = A.catKind(e.catId); const mil = k === 'fuel' && e.qty ? `<p class="note">${A.num(e.qty, 2)} ${esc(e.unit || 'L')} × ${A.money(e.rate || (e.amount / e.qty))}${e.odo ? ' · odometer ' + A.num(e.odo, 0) : ''}${e.fullTank ? ' · full tank' : ' · partial fill'}</p>` : '';
    return `<div class="card"><p>Approval: <span class="chip ${A.statusChip(e.status)}">${esc(e.status || '')}</span> ${e.approvedBy ? 'by ' + esc(e.approvedBy) : ''}</p>${e.approvalWhy ? `<p class="note">Why it needed approval: ${esc(e.approvalWhy)}</p>` : ''}${e.reviewNote ? `<p class="note">Note from approver: ${esc(e.reviewNote)}</p>` : ''}${mil}
    ${canAp && e.status !== 'Approved' ? `<div class="actions"><button class="btn good" data-ap="Approved">${A.ic('check')} Approve</button><button class="btn" data-ap="Clarification needed">Ask question</button><button class="btn bad" data-ap="Rejected">${A.ic('x')} Reject</button></div>` : ''}
    ${(e.files || []).length && e.receiptStatus !== 'Verified' && canAp ? `<button class="btn sm" style="margin-top:8px" data-verify>${A.ic('check')} Mark receipt as verified</button>` : ''}</div>`;
  },
  bindDetail: e => {
    document.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => A.decide('expenses', e.id, b.dataset.ap));
    const v = document.querySelector('[data-verify]'); if (v) v.onclick = () => { e.receiptStatus = 'Verified'; A.upsert('expenses', e); A.render(); };
  },
};
A.decide = (coll, id, st) => {
  const done = note => { const r = A.get(coll, id); const me = A.me(); if (coll === 'expenses') { r.status = st; r.reviewNote = note || ''; r.approvedBy = me ? me.name : 'Owner'; r.approvedAt = new Date().toISOString(); } else r.approval = st; A.upsert(coll, r); A.audit(st, coll, r, note || ''); A.toast(st); A.render(); };
  if (st === 'Approved') return done(''); A.ask(st === 'Rejected' ? 'Reason for rejecting' : 'What do you want to ask?', `<div class="fld"><textarea name="n" required></textarea></div>`, fd => done(fd.n), st === 'Rejected' ? 'Reject' : 'Send');
};
A.views.approvals = () => {
  A.title('Approvals');
  const ex = A.all('expenses').filter(e => !e.quick && (e.status === 'Pending' || e.status === 'Clarification needed')).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const bills = A.all('vendorBills').filter(b => b.approval === 'Pending');
  const h = `<p class="note">Approved expenses count in trip, truck and monthly totals. Pending ones do not.</p>
  ${ex.length ? ex.map(e => `<div class="card"><div style="display:flex;justify-content:space-between;gap:10px"><b>${esc(A.schemas.expenses.label(e))}</b><b>${A.money0(e.amount)}</b></div><p class="note">${A.fdate(e.date)} · ${esc(e.createdBy || '')} · ${esc(e.paidBy || '')}${e.tripId ? ' · ' + esc(A.refLabel('trips', e.tripId)) : ''}<br>${esc(e.approvalWhy || '')}${e.status === 'Clarification needed' ? ' · question asked: ' + esc(e.reviewNote || '') : ''}</p><div class="thumbs">${(e.files || []).map(x => `<div class="th" data-fid="${x.id}" data-open="${x.id}"></div>`).join('') || '<span class="chip warn">No receipt</span>'}</div><div class="actions" style="margin-top:10px"><button class="btn good sm" data-d="${e.id}|Approved">Approve</button><button class="btn sm" data-d="${e.id}|Clarification needed">Ask</button><button class="btn bad sm" data-d="${e.id}|Rejected">Reject</button><button class="btn sm" onclick="App.nav('detail','expenses','${e.id}')">Open</button></div></div>`).join('') : A.empty('check', 'No expenses waiting for approval.')}
  ${bills.length ? `<div class="sec">Vendor bills waiting</div>` + bills.map(b => `<div class="card"><b>${esc(A.schemas.vendorBills.label(b))}</b> · ${A.money0(c.billTotal(b))}<div class="actions" style="margin-top:8px"><button class="btn good sm" data-b="${b.id}|Approved">Approve</button><button class="btn bad sm" data-b="${b.id}|Rejected">Reject</button></div></div>`).join('') : ''}`;
  $('#app').innerHTML = h; A.fillThumbs($('#app'));
  $('#app').querySelectorAll('[data-open]').forEach(x => x.onclick = () => A.viewFile(x.dataset.open));
  $('#app').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const [id, s] = b.dataset.d.split('|'); A.decide('expenses', id, s); });
  $('#app').querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const [id, s] = b.dataset.b.split('|'); A.decide('vendorBills', id, s); });
};

/* ---------- DRIVER SETTLEMENT ---------- */
A.views.settle = tripId => {
  const t = A.get('trips', tripId); if (!t || !t.driverId) return A.empty('alert', 'This trip has no driver.');
  A.title('Settle ' + (t.no || 'trip')); const d = c.driver(t.driverId, t.id); const dr = A.get('drivers', t.driverId) || {};
  const exps = A.all('expenses').filter(e => e.tripId === t.id && e.driverId === t.driverId && /^Driver/.test(e.paidBy || ''));
  const h = `<div class="hero"><p>${esc(dr.name || '')} · ${esc(t.no || '')}</p><h2>${d.balance > 0 ? 'Driver returns' : d.balance < 0 ? 'Pay the driver' : 'All settled'}</h2><div class="big">${A.money(Math.abs(d.balance))}</div></div>
  <div class="card">${A.lines([['Advance given', A.money(d.issued)], ['Paid from advance (approved)', '− ' + A.money(d.spentAdv)], ['Paid from own money (approved)', '− ' + A.money(d.spentOwn)], ['Cash already returned', '− ' + A.money(d.returned)], ['Reimbursement already paid', '+ ' + A.money(d.reimb)], d.salary && ['Recovered from salary', '− ' + A.money(d.salary)]], d.balance >= 0 ? 'Balance to return to company' : 'Reimbursement payable to driver', { v: A.money(Math.abs(d.balance)) })}
  ${d.pendingCount ? `<p class="note"><b>${d.pendingCount} claim(s) worth ${A.money0(d.pending)} are still waiting for approval.</b> Approve or reject them first for a final settlement.</p>` : ''}${d.disputed ? `<p class="note">${d.disputed} claim(s) were rejected and are not counted.</p>` : ''}</div>
  <div class="sec">Driver claims</div><div class="card" style="padding:4px 10px">${exps.length ? exps.map(e => A.rowHtml('expenses', e, A.rowExtra('expenses', e))).join('') : '<p class="note">No driver claims on this trip.</p>'}</div>
  <div class="actions">${d.balance > 0 ? `<button class="btn pri" data-s="Cash returned by driver">Driver returned ${A.money0(d.balance)}</button><button class="btn" data-s="Recovered from salary">Adjust in salary</button>` : ''}${d.balance < 0 ? `<button class="btn pri" data-s="Reimbursement paid to driver">Pay driver ${A.money0(-d.balance)}</button>` : ''}<button class="btn" data-partial>Partial settlement</button><button class="btn" id="cp">Copy settlement slip</button></div>
  ${d.balance === 0 && !d.pendingCount ? `<button class="btn good full" style="margin-top:10px" id="close">${A.ic('check')} Mark settlement done</button>` : ''}`;
  $('#app').innerHTML = h; A.bindRows($('#app'));
  const rec = (kind, amt) => { A.upsert('advances', { kind, amount: amt, driverId: t.driverId, tripId: t.id, date: A.today(), accountId: kind === 'Recovered from salary' ? '' : firstAcc(/Office cash|Petty/) || firstAcc(/Bank|UPI/), mode: 'Cash', purpose: 'Trip settlement ' + (t.no || '') }); A.toast('Settlement recorded'); A.render(); };
  $('#app').querySelectorAll('[data-s]').forEach(b => b.onclick = () => rec(b.dataset.s, Math.abs(d.balance)));
  $('#app').querySelector('[data-partial]').onclick = () => A.ask('Partial settlement', `<div class="fld"><label>What happened?</label><select name="k">${A.lists.advanceKinds.slice(1).map(k => `<option>${k}</option>`).join('')}</select></div><div class="fld"><label>Amount</label><input name="a" inputmode="decimal" required></div>`, fd => rec(fd.k, A.toPaise(fd.a)));
  $('#cp').onclick = () => A.copy(`TRIP SETTLEMENT\n${A.S.settings.company.name || ''}\nTrip: ${t.no} (${t.origin} → ${t.dest})\nDriver: ${dr.name}\nDate: ${A.fdate(A.today())}\n\nAdvance given: ${A.money(d.issued)}\nExpenses approved: ${A.money(d.approvedTotal)}\n${exps.filter(c.isApproved).map(e => ' - ' + (e.sub || '') + ' ' + A.money(e.amount)).join('\n')}\nCash returned: ${A.money(d.returned)}\nReimbursed: ${A.money(d.reimb)}\n${d.balance >= 0 ? 'Balance to return' : 'Payable to driver'}: ${A.money(Math.abs(d.balance))}\n\nDriver sign: __________   Owner sign: __________`);
  const cl = $('#close'); if (cl) cl.onclick = () => { t.status = c.tripInvoices(t.id).every(i => c.invOutstanding(i) <= 0) && c.tripInvoices(t.id).length ? 'Closed' : 'Customer invoice pending'; A.upsert('trips', t); A.toast('Trip: ' + t.status); A.back(); };
};
A.views.driverLedger = id => {
  const d = A.get('drivers', id); if (!d) return A.empty('alert', 'Not found'); A.title(d.name); const b = c.driver(id);
  const trips = A.all('trips').filter(t => t.driverId === id).sort((a, b) => (b.bookingDate || '').localeCompare(a.bookingDate || ''));
  const adv = A.all('advances').filter(a => a.driverId === id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const lic = d.licExpiry ? c.daysLeft(d.licExpiry) : null;
  return `<div class="hero"><p>${esc(d.kind || 'Driver')} · ${esc(d.mobile || '')}${d.vehicleId ? ' · ' + esc(A.refLabel('vehicles', d.vehicleId)) : ''}</p><h2>${esc(d.name)}</h2><p>${b.balance > 0 ? 'Holds company cash' : b.balance < 0 ? 'Company owes driver' : 'Fully settled'}</p><div class="big">${A.money(Math.abs(b.balance))}</div></div>
  ${lic != null ? `<div class="card"><span class="chip ${lic < 0 ? 'bad' : lic < 30 ? 'warn' : 'good'}">Licence ${lic < 0 ? 'expired' : 'valid ' + lic + ' days'}</span> ${esc(A.canSens() ? d.licence || '' : A.mask(d.licence))} ${esc(d.licClass || '')}</div>` : ''}
  <div class="actions"><button class="btn pri" onclick="App.nav('form','advances','',{driverId:'${id}'})">${A.ic('hand')} Give advance</button><button class="btn" onclick="App.nav('form','expenses','',{driverId:'${id}',catId:'${(catByKind('staff') || {}).id}',sub:'Driver salary'})">Pay salary</button><button class="btn" onclick="App.draft=null;App.nav('form','drivers','${id}')">${A.ic('edit')} Edit profile</button></div>
  <div class="sec">Trips (${trips.length})</div><div class="card" style="padding:4px 10px">${trips.slice(0, 20).map(t => { const s = c.driver(id, t.id); return A.rowHtml('trips', t, { go: s.issued || s.approvedTotal ? ['settle', t.id] : ['trip', t.id], sub: (t.status || '') + ' · ' + A.fdate(t.bookingDate), amt: s.balance ? A.money0(Math.abs(s.balance)) : 'Settled', cls: s.balance ? 'neg' : 'pos' }); }).join('') || '<p class="note">No trips.</p>'}</div>
  <div class="sec">Advance entries</div><div class="card" style="padding:4px 10px">${adv.map(a => A.rowHtml('advances', a, A.rowExtra('advances', a))).join('') || '<p class="note">None.</p>'}</div>`;
};

/* ---------- FLEET ---------- */
A.vPeriod = 'month';
A.views.vehicle = id => {
  const v = A.get('vehicles', id); if (!v) return A.empty('alert', 'Truck not found'); A.title(A.plateText(v.reg));
  const per = { month: [monthFrom(), A.today(), 'This month'], fy: [A.fyStart(A.today()), A.today(), A.fyLabel(A.today())], all: ['', '', 'All time'] }; const [f, t] = per[A.vPeriod];
  const s = c.vehicle(id, f, t), m = c.mileage(id), state = c.vehicleState(id);
  const docs = c.liveDocs().filter(d => d.vehicleId === id); const svc = c.serviceDue().filter(x => x.v.id === id);
  const trips = A.all('trips').filter(x => x.vehicleId === id).sort((a, b) => (b.bookingDate || '').localeCompare(a.bookingDate || '')).slice(0, 8);
  const exps = A.all('expenses').filter(e => e.vehicleId === id).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 10);
  const tyres = A.all('tyres').filter(x => x.vehicleId === id && x.status === 'Fitted');
  const wo = A.all('workOrders').filter(w => w.vehicleId === id).sort((a, b) => (b.dateIn || '').localeCompare(a.dateIn || '')).slice(0, 5);
  const need = ['Registration Certificate (RC)', 'Fitness certificate', 'Motor insurance', v.fuel !== 'Electric' && 'PUC certificate', v.permitType !== 'State permit' && v.permitType !== 'Not needed (local)' && 'National permit', v.permitType === 'State permit' && 'State permit / authorization', 'Road tax / vehicle tax'].filter(Boolean).filter(dt => !docs.some(d => d.type === dt));
  const k = (l, v2, cls) => `<div class="kpi"><span>${esc(l)}</span><b class="${cls || ''}">${esc(v2)}</b></div>`;
  return `<div class="plate big">${esc(A.plateText(v.reg))}</div><div class="tk static"><span class="tk-h"><span><b class="tk-m">${esc([v.make, v.model].filter(Boolean).join(' ') || 'Truck')}</b><small>${esc([v.body, v.code, v.ownership].filter(Boolean).join(', '))}</small></span><span class="tk-s">${esc(state)}</span></span><span class="tk-g"><span><small>Odometer</small><b>${A.num(c.currentOdo(id), 0)} km</b></span><span><small>Mileage</small><b>${m.avg ? A.num(m.avg, 1) : '—'}</b></span><span><small>Driver</small><b>${esc((A.refLabel('drivers', v.defaultDriverId) || '—').split(' ')[0])}</b></span></span></div>
  <div class="tabs">${Object.entries(per).map(([k2, p]) => `<button class="${A.vPeriod === k2 ? 'on' : ''}" onclick="App.vPeriod='${k2}';App.render()">${esc(p[2])}</button>`).join('')}</div>
  <div class="kpis">${k('Income', A.money0(s.income))}${k('Expenses', A.money0(s.expense))}${k('Contribution', A.money0(s.contribution), s.contribution >= 0 ? 'pos' : 'neg')}${k('Distance', A.num(s.km, 0) + ' km')}${k('Cost per km', s.perKm ? A.money(Math.round(s.perKm)) : '—')}${k('Average mileage', m.avg ? A.num(m.avg, 2) + ' km/' + (/CNG|LNG/.test(v.fuel || '') ? 'kg' : 'L') : '—')}${k('Fuel', A.num(s.fuelQty, 0) + ' · ' + A.money0(s.fuelCost))}${k('Toll', A.money0(s.toll))}${k('Maintenance', A.money0(s.maint))}${k('Trips', s.trips)}${v.emi ? k('EMI', A.money0(v.emi) + (v.emiDay ? ' on ' + v.emiDay + 'th' : '')) : ''}${k('Downtime', c.downtimeDays(id, f, t) + ' days')}</div>
  <p class="note">Financing (EMI principal), depreciation and office overheads are not included in contribution. Mileage method: ${esc(m.method)}.</p>
  ${m.flags.length ? `<div class="card" style="border-color:var(--warn)"><b>Fuel checks</b>${m.flags.slice(-4).map(x => `<p class="note">${A.fdate(x.e.date)} · ${esc(x.msg)}</p>`).join('')}</div>` : ''}
  <div class="sec">Add for this truck</div>${A.tilesHtml([{ l: 'Fuel', i: 'fuel', col: '#c4392f', go: ['form', 'expenses', '', A.fuelPrefill({ vehicleId: id, driverId: v.defaultDriverId || '' })] }, { l: 'Expense', i: 'wallet', col: '#d9822b', go: ['form', 'expenses', '', { vehicleId: id }] }, { l: 'New trip', i: 'route', col: '#2f6fd6', go: ['form', 'trips', '', { vehicleId: id, driverId: v.defaultDriverId || '', vehicleMode: v.ownership || 'Owned' }] }, { l: 'Document', i: 'doc', col: '#0f9a8a', go: ['form', 'documents', '', { forType: 'Truck', vehicleId: id }] }, { l: 'Repair / service', i: 'wrench', col: '#6b4f2a', go: ['form', 'workOrders', '', { vehicleId: id, odo: c.currentOdo(id) || null }] }, A.S.settings.modules.tyres !== false && { l: 'Tyre', i: 'tyre', col: '#555f6d', go: ['form', 'tyres', '', { vehicleId: id, fitOdo: c.currentOdo(id) || null, fitDate: A.today() }] }].filter(Boolean))}
  <div class="sec">Documents <a onclick="App.nav('form','documents','',{forType:'Truck',vehicleId:'${id}'})">Add</a></div><div class="card" style="padding:4px 10px">${docs.map(d => A.rowHtml('documents', d, A.rowExtra('documents', d))).join('')}${need.length ? `<p class="note">Not uploaded yet: ${esc(need.join(', '))}</p>` : ''}</div>
  <div class="sec">Service due</div><div class="card">${svc.length ? svc.map(x => `<div class="money-line"><span>${esc(x.s.item)}</span><b class="${x.overdue ? 'neg' : x.due ? '' : 'pos'}">${x.kmLeft != null ? A.num(x.kmLeft, 0) + ' km' : ''}${x.kmLeft != null && x.daysLeft != null ? ' · ' : ''}${x.daysLeft != null ? x.daysLeft + ' days' : ''}</b></div>`).join('') : '<p class="note">No service plan. <a onclick="App.nav(\'form\',\'schedules\',\'\',{vehicleId:\'' + id + '\'})">Add one</a></p>'}</div>
  <div class="sec">Recent trips</div><div class="card" style="padding:4px 10px">${trips.map(x => A.rowHtml('trips', x, Object.assign(A.rowExtra('trips', x), { go: ['trip', x.id] }))).join('') || '<p class="note">No trips.</p>'}</div>
  <div class="sec">Recent expenses <a onclick="App.listState.expenses={q:'${esc(v.reg)}',tab:'All'};App.nav('list','expenses')">All</a></div><div class="card" style="padding:4px 10px">${exps.map(e => A.rowHtml('expenses', e, A.rowExtra('expenses', e))).join('') || '<p class="note">None.</p>'}</div>
  <div class="sec">Repairs</div><div class="card" style="padding:4px 10px">${wo.map(w => A.rowHtml('workOrders', w, A.rowExtra('workOrders', w))).join('') || '<p class="note">None.</p>'}</div>
  <div class="sec">Tyres fitted (${tyres.length})</div><div class="card" style="padding:4px 10px">${tyres.map(x => A.rowHtml('tyres', x, A.rowExtra('tyres', x))).join('') || '<p class="note">Tyre tracking is optional.</p>'}</div>
  <div class="actions"><button class="btn" onclick="App.draft=null;App.nav('form','vehicles','${id}')">${A.ic('edit')} Edit truck</button><button class="btn" onclick="App.nav('detail','vehicles','${id}')">All details</button><button class="btn" onclick="App.nav('report','vehicleSheet','${id}')">Cost sheet</button></div>`;
};
A.hooks.vehicles = { after: v => A.nav('vehicle', v.id) };
A.hooks.workOrders = {
  afterSave: w => {
    const total = A.woTotal(w);
    if (w.status === 'Completed' && total > 0 && !A.all('expenses').some(e => e.workOrderId === w.id)) {
      const cat = catByKind('repair'); const sub = w.type === 'Preventive service' ? 'Preventive service' : w.type === 'Breakdown' ? 'Breakdown / roadside repair' : w.type === 'Inspection' ? 'Inspection / diagnostics' : 'General servicing';
      const e = { catId: cat.id, sub, amount: total, partsAmt: w.parts || null, labourAmt: w.labour || null, date: w.dateOut || A.today(), vehicleId: w.vehicleId, tripId: w.tripId || '', vendorId: w.garageId || '', workOrderId: w.id, odo: w.odo || null, paidBy: 'Vendor credit', payStatus: 'Unpaid', files: w.files || [], notes: 'From work order ' + (w.no || '') };
      const a = c.approvalFor(e); e.status = a.status; e.approvalWhy = a.why.join('; '); A.upsert('expenses', e); A.toast('Repair cost added to expenses (' + e.status + ')');
    }
    if (w.status === 'Completed' && !w._schedDone) { A.updateSchedules(w); w._schedDone = 1; }
    const v = A.get('vehicles', w.vehicleId); if (v) { const open = w.status !== 'Completed'; if (open && v.status === 'Active') { v.status = 'Under repair'; A.upsert('vehicles', v, true); } if (!open && v.status === 'Under repair' && !A.all('workOrders').some(x => x.vehicleId === v.id && x.status !== 'Completed')) { v.status = 'Active'; A.upsert('vehicles', v, true); } }
  },
  beforeSave: w => { if (w.parts || w.labour) w.cost = (w.parts || 0) + (w.labour || 0); if (w.status === 'Completed' && !w.dateOut) w.dateOut = A.today(); if (!w.odo && w.vehicleId) w.odo = c.currentOdo(w.vehicleId) || null; },
  detail: w => { const ex = A.all('expenses').filter(e => e.workOrderId === w.id); const days = A.daysBetween(w.dateIn, w.dateOut || A.today()); return `<div class="card">${A.lines([w.parts && ['Parts', A.money(w.parts)], w.labour && ['Labour', A.money(w.labour)], ['Downtime', days + ' day(s)']], 'Total', { v: A.money(A.woTotal(w)) })}${w.status !== 'Completed' ? `<button class="btn good full" style="margin-top:10px" onclick="App.completeWO('${w.id}')">${A.ic('check')} Repair done — truck is back</button>` : ''}${''}${ex.length ? '<p class="note">Linked expense: ' + ex.map(e => esc(e.status)).join(', ') + '</p>' : '<p class="note">An expense is created automatically when the work order is marked Completed.</p>'}</div>`; },
};
A.hooks.documents = {
  onInput: (r, k) => { if (['issue', 'type', 'vehicleId'].includes(k) && r.issue && (!r.expiry || r._sugg === r.expiry)) { const e = A.suggestExpiry(r); if (e) { r.expiry = e; r._sugg = e; if (/National permit/.test(r.type || '') && !r.authExpiry) { const d = A.pd(r.issue); d.setFullYear(d.getFullYear() + 1); d.setDate(d.getDate() - 1); r.authExpiry = A.dstr(d); } return ['expiry']; } } if (k === 'type' && /PUC/.test(r.type || '') && (A.get('vehicles', r.vehicleId) || {}).fuel === 'Electric') A.toast('Electric trucks do not need a PUC certificate'); return []; },
  beforeSave: r => { delete r._sugg; },
  afterSave: (d, isNew) => { if (!isNew) return; A.all('documents').filter(x => x.id !== d.id && x.type === d.type && (x.vehicleId || '') === (d.vehicleId || '') && (x.driverId || '') === (d.driverId || '') && x.docStatus !== 'Archived' && (x.expiry || '') < (d.expiry || '9999')).forEach(x => { x.docStatus = 'Archived'; A.upsert('documents', x); }); },
  init: (r, isNew) => { if (isNew && !r.forType) r.forType = 'Truck'; },
};
A.hooks.tyres = { beforeSave: r => { const old = A.get('tyres', r.id); if (old && old.vehicleId !== r.vehicleId) { r.moves = (old.moves || []).concat([{ date: A.today(), from: old.vehicleId || '', to: r.vehicleId || '', odo: old.removeOdo || c.currentOdo(old.vehicleId) }]); } }, detail: t => `<div class="card">${A.lines([['Kilometres run', A.num(c.tyreKm(t), 0) + ' km'], ['Cost per km', c.tyreKm(t) ? A.money(Math.round(((t.cost || 0) + (t.retreadCost || 0)) / c.tyreKm(t))) : '—'], ['Moves between trucks', (t.moves || []).length]])}${(t.moves || []).map(m => `<p class="note">${A.fdate(m.date)} · ${esc(A.refLabel('vehicles', m.from) || 'stock')} → ${esc(A.refLabel('vehicles', m.to) || 'stock')}</p>`).join('')}</div>` };

/* ---------- invoices / receipts / parties ---------- */
A.hooks.invoices = {
  top: r => { const cu = A.get('customers', r.customerId) || {}; const t = A.get('trips', r.tripId) || {}; const w = []; if (r.gstMode === 'Reverse charge (recipient pays)' && !cu.gstin) w.push('Reverse charge needs the customer to be GST-registered (or a factory, company, firm or society). This customer has no GSTIN — check with your CA.'); if (A.S.settings.company.issuesCN && r.tripId && !t.lrNo) w.push('This trip has no LR / consignment note number. A GTA invoice should show it.'); if (!A.S.settings.company.gstReg) w.push('You are not GST-registered, so this is a plain bill without GST.'); return w.map(x => `<p class="note" style="color:var(--warn)"><b>Note:</b> ${esc(x)}</p>`).join(''); },
  init: (r, isNew) => { if (!isNew) return; if (r.tripId) { const t = A.get('trips', r.tripId); if (t) { r.customerId = r.customerId || t.customerId; r.freight = r.freight || c.tripFreight(t); r.incomeType = t.legType === 'Return loaded' ? 'Return-load income' : ({ 'Per tonne': 'Freight - per tonne', 'Per km': 'Freight - per km', 'Fixed contract': 'Monthly / fixed contract' }[t.rateType] || 'Freight - per trip'); } } },
  onInput: (r, k) => { if (k === 'customerId' || k === 'date') { const cu = A.get('customers', r.customerId); if (cu && r.date) r.dueDate = A.addDays(r.date, +cu.creditDays || 0); } return []; },
  beforeSave: r => { const cu = A.get('customers', r.customerId); if (cu && cu.creditLimit && A.S.settings.rules.creditLimitCheck && c.custOutstanding(cu.id) + c.invTotal(r) > cu.creditLimit) A.toast('Note: customer is now above credit limit'); if (!r.dueDate && cu) r.dueDate = A.addDays(r.date, +cu.creditDays || 0); },
  afterSave: (i, isNew) => { if (isNew && i.tripId) { const t = A.get('trips', i.tripId); if (t && ['Delivered', 'POD received', 'POD pending', 'Customer invoice pending'].includes(t.status)) { t.status = 'Customer invoice pending'; A.upsert('trips', t, true); } } },
  detail: i => `<div class="card">${A.lines([['Taxable value', A.money(c.invTaxable(i))], ['GST', A.money(c.invGst(i))], ['Invoice total', A.money(c.invTotal(i))], ['Credit / debit notes', A.money(c.invNotes(i.id))], ['Received (incl. TDS)', A.money(c.invPaid(i.id))]], 'Outstanding', { v: A.money(c.invOutstanding(i)), cls: c.invOutstanding(i) > 0 ? 'neg' : 'pos' })}<p class="note">Due ${A.fdate(c.invDue(i))}${i.gstMode === 'Reverse charge (recipient pays)' ? ' · GST payable by recipient under reverse charge' : ''}</p><div class="actions"><button class="btn pri" onclick="App.nav('form','receipts','',{customerId:'${i.customerId}',invoiceId:'${i.id}'})">${A.ic('in')} Receive payment</button><button class="btn" onclick="App.nav('form','creditNotes','',{customerId:'${i.customerId}',invoiceId:'${i.id}'})">Credit note</button><button class="btn" onclick="App.printInvoice('${i.id}')">Copy invoice text</button></div></div>`,
};
A.printInvoice = id => { const i = A.get('invoices', id), co = A.S.settings.company, cu = A.get('customers', i.customerId) || {}, t = A.get('trips', i.tripId) || {}, v = A.get('vehicles', t.vehicleId) || {};
  A.copy(`${co.gta ? 'GTA ' : ''}TAX INVOICE\n${co.name}\n${co.address || ''}\nGSTIN: ${co.gstin || '-'}  PAN: ${co.pan || '-'}\n\nInvoice: ${i.no}   Date: ${A.fdate(i.date)}\nBill to: ${cu.name}\n${cu.address || ''}\nGSTIN: ${cu.gstin || '-'}\n\nConsignment note (LR): ${t.lrNo || '-'}\nConsignor: ${t.consignor || '-'}   Consignee: ${t.consignee || '-'}\nGoods: ${t.goods || '-'}   Gross weight: ${t.qty || '-'} ${t.unit || ''}\nVehicle: ${v.reg || t.hiredReg || '-'}\nFrom: ${t.origin || '-'}   To: ${t.dest || '-'}\nE-way bill: ${t.ewbNo || '-'}\n\nFreight: ${A.money(i.freight)}\nOther charges: ${A.money(i.extra)}\nDiscount: ${A.money(i.discount)}\nTaxable value: ${A.money(c.invTaxable(i))}\nGST (${i.gstMode}${i.gstRate ? ' ' + i.gstRate + '%' : ''}): ${A.money(c.invGst(i))}\nTOTAL: ${A.money(c.invTotal(i))}\nPerson liable to pay GST: ${i.gstMode === 'Reverse charge (recipient pays)' ? 'Recipient (' + (cu.gstin || cu.name) + ')' : i.gstMode === 'Forward charge' ? 'Supplier (' + (co.gstin || co.name) + ')' : 'Not applicable'}\n${i.irn ? 'IRN: ' + i.irn + '\n' : ''}Due date: ${A.fdate(c.invDue(i))}`); };
A.hooks.receipts = { beforeSave: r => {
    A._split = null; if (r.invoiceId) return; const open = A.all('invoices').filter(i => i.customerId === r.customerId && c.invOutstanding(i) > 0).sort((a2, b) => (a2.date || '').localeCompare(b.date || '')); if (!open.length) return;
    let left = (r.amount || 0) + (r.tds || 0); const parts = []; for (const i of open) { if (left <= 0) break; const take = Math.min(left, c.invOutstanding(i)); parts.push([i.id, take]); left -= take; }
    r.invoiceId = parts[0][0]; r.amount = parts[0][1] - (r.tds || 0); if (r.amount < 0) { r.tds = parts[0][1]; r.amount = 0; } A._split = { rest: parts.slice(1), left, base: r }; },
  init: (r, isNew) => { if (!isNew) return; A.pickAccForMode(r); if (r.invoiceId && !r.amount) { const i = A.get('invoices', r.invoiceId); if (i) { r.amount = c.invOutstanding(i); r.customerId = i.customerId; } } r.accountId = r.accountId || firstAcc(/Bank|UPI/); }, onInput: (r, k) => { if (k === 'mode') A.pickAccForMode(r); if (k === 'invoiceId' && r.invoiceId) { const i = A.get('invoices', r.invoiceId); if (i) { r.amount = c.invOutstanding(i); return ['amount']; } } return []; },
  afterSave: (rc, isNew) => { if (isNew && A._split) { const sp = A._split; A._split = null; sp.rest.forEach(([iid, amt]) => { A.upsert('receipts', { date: rc.date, customerId: rc.customerId, invoiceId: iid, amount: amt, accountId: rc.accountId, mode: rc.mode, ref: rc.ref, notes: 'Auto-split from one payment', files: rc.files }); A.hooks.receipts.closeTrip(iid); }); if (sp.left > 0) A.upsert('receipts', { date: rc.date, customerId: rc.customerId, amount: sp.left, accountId: rc.accountId, mode: rc.mode, ref: rc.ref, notes: 'Advance / extra — not against any invoice' }); if (sp.rest.length || sp.left > 0) A.toast('Payment split across ' + (sp.rest.length + 1) + ' invoice(s)' + (sp.left > 0 ? ' + advance' : '')); } A.hooks.receipts.closeTrip(rc.invoiceId); },
  closeTrip: invId => { const i = A.get('invoices', invId); if (i && i.tripId) { const t = A.get('trips', i.tripId); if (t && !c.CLOSED.includes(t.status) && c.DONE.includes(t.status)) { const due = A.sum(c.tripInvoices(t.id), c.invOutstanding); t.status = due > 0 ? 'Partially paid' : (t.status === 'Expense settlement pending' ? t.status : 'Closed'); A.upsert('trips', t, true); } } } };
A.hooks.advances = { init: (r, isNew) => { if (isNew && !r.accountId) r.accountId = firstAcc(/Office cash|Petty/) || firstAcc(/Bank|UPI/); if (isNew && r.driverId && !r.tripId) A.hooks.advances.onInput(r, 'driverId'); }, onInput: (r, k) => { if (k === 'driverId' && r.driverId) { const t = A.all('trips').filter(t => t.driverId === r.driverId && c.isActiveTrip(t)).sort((a, b) => (b.bookingDate || '').localeCompare(a.bookingDate || ''))[0]; r.tripId = t ? t.id : ''; } return []; }, beforeSave: r => { const a = A.get('accounts', r.accountId) || {}; r.mode = /cash/i.test(a.type || 'cash') ? 'Cash' : /UPI/.test(a.type) ? 'UPI' : 'Bank transfer'; }, after: a => A.nav('driverLedger', a.driverId) };
A.hooks.vendorPayments = { onInput: (r, k) => { if (k === 'mode') A.pickAccForMode(r); if (k === 'billId' && r.billId) { const b = A.get('vendorBills', r.billId); if (b) { r.amount = c.billOutstanding(b); return ['amount']; } } return []; }, init: (r, isNew) => { if (isNew) A.pickAccForMode(r); } };
A.hooks.vendorBills = { onInput: (r, k) => { if (k === 'vendorId') { const v = A.get('vendors', r.vendorId); if (v && v.tds) { r.tdsSection = r.tdsSection || v.tdsSection || ''; r.tdsRate = r.tdsRate || v.tdsRate || null; } if (v && /Truck owner/.test(v.vtype || '') && !r._kindSet) r.kind = 'Hired truck charges'; } if (k === 'kind') r._kindSet = 1; return []; }, init: (r, isNew) => { if (isNew && r.vendorId) A.hooks.vendorBills.onInput(r, 'vendorId'); }, beforeSave: r => { delete r._kindSet; }, detail: b => `<div class="card">${A.lines([['Amount', A.money(b.amount)], ['GST', A.money(b.gstAmt)], b.tdsRate && ['TDS to deduct (' + (b.tdsSection || '') + ' ' + b.tdsRate + '%) — accountant to confirm', A.money(Math.round((b.amount || 0) * b.tdsRate / 100))], ['Paid', A.money(c.billPaid(b.id))]], 'Outstanding', { v: A.money(c.billOutstanding(b)) })}<button class="btn pri full" onclick="App.nav('form','vendorPayments','',{vendorId:'${b.vendorId}',billId:'${b.id}',tds:${b.tdsRate ? Math.round((b.amount || 0) * b.tdsRate / 100) : 0}})">${A.ic('out')} Pay this bill</button></div>` };
A.hooks.moneyTx = { onInput: (r, k) => { if ((k === 'principal' || k === 'interest') && r.kind === 'Loan EMI payment') { r.amount = (r.principal || 0) + (r.interest || 0); return ['amount']; } if (k === 'vehicleId' && r.kind === 'Loan EMI payment') { const v = A.get('vehicles', r.vehicleId); if (v && v.emi && !r.amount) { r.amount = v.emi; return ['amount']; } } return []; }, beforeSave: r => { if (c.mkHasFrom(r.kind) && c.mkHasTo(r.kind) && r.fromAcc && r.fromAcc === r.toAcc) { A.toast('From and To accounts are the same'); return false; } if (r.kind === 'Loan EMI payment' && !r.principal && !r.interest) A.toast('Tip: split EMI into principal and interest for correct profit'); } };
A.hooks.users = { afterSave: u => { if (u.active === false && A.S.settings.currentUser === u.id) { A.S.settings.currentUser = ''; A.save(); } } };

A.views.party = (coll, id) => {
  const p = A.get(coll, id); if (!p) return A.empty('alert', 'Not found'); A.title(p.name); const cust = coll === 'customers';
  const rows = []; const add = (date, text, dr, cr, go) => rows.push({ date, text, dr, cr, go });
  if (p.opening) add('', 'Opening balance', cust ? p.opening : 0, cust ? 0 : p.opening);
  if (cust) { A.all('invoices').filter(i => i.customerId === id).forEach(i => add(i.date, 'Invoice ' + (i.no || ''), c.invTotal(i), 0, ['detail', 'invoices', i.id])); A.all('receipts').filter(r => r.customerId === id && r.chequeStatus !== 'Bounced').forEach(r => { add(r.date, 'Received' + (r.ref ? ' · ' + r.ref : ''), 0, r.amount, ['detail', 'receipts', r.id]); if (r.tds) add(r.date, 'TDS deducted by customer', 0, r.tds, ['detail', 'receipts', r.id]); }); A.all('creditNotes').filter(n => n.customerId === id).forEach(n => add(n.date, n.kind.split(' (')[0], c.noteSign(n) > 0 ? n.amount : 0, c.noteSign(n) < 0 ? n.amount : 0, ['detail', 'creditNotes', n.id])); }
  else { A.all('vendorBills').filter(b => b.vendorId === id && b.approval !== 'Rejected').forEach(b => add(b.date, 'Bill ' + (b.no || '') + ' · ' + b.kind, 0, c.billTotal(b), ['detail', 'vendorBills', b.id])); A.all('expenses').filter(e => e.vendorId === id && e.status !== 'Rejected' && (e.payStatus === 'Unpaid' || e.paidBy === 'Vendor credit') && e.payStatus !== 'Paid').forEach(e => add(e.date, 'On credit · ' + (e.sub || ''), 0, e.amount, ['detail', 'expenses', e.id])); A.all('vendorPayments').filter(x => x.vendorId === id).forEach(x => { add(x.date, 'Paid' + (x.ref ? ' · ' + x.ref : ''), x.amount, 0, ['detail', 'vendorPayments', x.id]); if (x.tds) add(x.date, 'TDS deducted', x.tds, 0, ['detail', 'vendorPayments', x.id]); }); }
  rows.sort((a, b) => (a.date || '').localeCompare(b.date || '')); let run = 0; rows.forEach(r => { run += cust ? r.dr - r.cr : r.cr - r.dr; r.bal = run; });
  const out = cust ? c.custOutstanding(id) : c.vendorPayable(id);
  const age = cust ? c.receivableAgeing().filter(x => x.i.customerId === id) : c.payableAgeing().filter(x => x.b.vendorId === id); const bk = {}; age.forEach(x => bk[x.bucket] = (bk[x.bucket] || 0) + x.out);
  A.partyRows = rows;
  return `<div class="hero"><p>${cust ? 'Customer' : esc(p.vtype || 'Vendor')} · ${esc(p.mobile || '')}</p><h2>${esc(p.name)}</h2><p>${cust ? 'They owe you' : 'You owe them'}</p><div class="big">${A.money0(out)}</div></div>
  <div class="actions">${cust ? `<button class="btn pri" onclick="App.nav('form','receipts','',{customerId:'${id}'})">${A.ic('in')} Receive money</button><button class="btn" onclick="App.nav('form','invoices','',{customerId:'${id}'})">New invoice</button>` : `<button class="btn pri" onclick="App.nav('form','vendorPayments','',{vendorId:'${id}'})">${A.ic('out')} Pay</button><button class="btn" onclick="App.nav('form','vendorBills','',{vendorId:'${id}'})">Add bill</button>`}<button class="btn" onclick="App.partyStatement('${coll}','${id}')">Statement</button><button class="btn" onclick="App.draft=null;App.nav('form','${coll}','${id}')">${A.ic('edit')} Edit</button></div>
  ${Object.keys(bk).length ? `<div class="sec">Ageing</div><div class="card">${A.bars(c.buckets().filter(b => bk[b]).map(b => ({ l: b, v: bk[b], c: /Not/.test(b) ? 'var(--good)' : 'var(--warn)' })))}</div>` : ''}
  <div class="sec">Ledger</div><div class="card scroll"><table class="stack"><thead><tr><th>Date</th><th>Details</th><th class="n">${cust ? 'Debit' : 'Paid'}</th><th class="n">${cust ? 'Credit' : 'Billed'}</th><th class="n">Balance</th></tr></thead><tbody>${rows.map(r => `<tr data-go='${esc(JSON.stringify(r.go || ['party', coll, id]))}' style="cursor:pointer"><td>${A.fdate(r.date)}</td><td>${esc(r.text)}</td><td class="n">${r.dr ? A.money(r.dr) : ''}</td><td class="n">${r.cr ? A.money(r.cr) : ''}</td><td class="n">${A.money(r.bal)}</td></tr>`).join('')}</tbody></table></div>
  <div class="card"><dl class="dl">${A.fieldsOf(coll).filter(f => f.t !== 'files').map(f => { const v = A.fmtVal(f, p[f.k], p); return v ? `<dt>${esc(f.l)}</dt><dd>${esc(v)}</dd>` : ''; }).join('')}</dl></div>`;
};
A.partyStatement = (coll, id) => { const p = A.get(coll, id); const rows = A.partyRows || []; const csv = 'Date,Details,Debit,Credit,Balance\n' + rows.map(r => [A.fdate(r.date), '"' + r.text.replace(/"/g, '""') + '"', A.fromPaise(r.dr), A.fromPaise(r.cr), A.fromPaise(r.bal)].join(',')).join('\n'); A.modal(`<h2>Statement · ${esc(p.name)}</h2><div class="actions"><button class="btn pri" data-dl>Download CSV</button><button class="btn" data-cp>Copy</button><button class="btn" data-x>Close</button></div>`, el => { el.querySelector('[data-x]').onclick = A.closeModal; el.querySelector('[data-cp]').onclick = () => A.copy(csv); el.querySelector('[data-dl]').onclick = () => A.download('Statement ' + p.name.replace(/[^\w ]/g, '') + '.csv', csv, 'text/csv'); }); };

/* ---------- accounts ---------- */
A.views.accounts = () => {
  A.title('Cash, bank & UPI'); const accs = A.all('accounts'); const g = {}; accs.forEach(a => { const k = /FASTag/.test(a.type) ? 'FASTag' : /Fuel/.test(a.type) ? 'Fuel card' : /cash/i.test(a.type) ? 'Cash' : 'Bank & UPI'; g[k] = (g[k] || 0) + c.accBalance(a.id); });
  return `<div class="kpis">${Object.entries(g).map(([k, v]) => `<div class="kpi"><span>${esc(k)}</span><b>${A.money0(v)}</b></div>`).join('')}</div><div style="height:12px"></div>
  <div class="card" style="padding:4px 10px">${accs.length ? accs.map(a => A.rowHtml('accounts', a, A.rowExtra('accounts', a))).join('') : A.empty('bank', 'Add your cash box, bank account, UPI and FASTag wallets.')}</div>
  <div class="actions"><button class="btn pri" onclick="App.nav('form','accounts')">${A.ic('plus')} Add account</button><button class="btn" onclick="App.nav('form','moneyTx')">${A.ic('swap')} Move money</button><button class="btn" onclick="App.nav('list','moneyTx')">Cashbook entries</button></div>
  <p class="note">Moving money between your own accounts (or recharging FASTag) is never counted as income or expense.</p>`;
};
A.views.account = id => {
  const a = A.get('accounts', id); if (!a) return A.empty('alert', 'Not found'); A.title(a.name); const L = c.accLedger(id).reverse();
  const closings = (A.S.settings.cashClosings || []).filter(x => x.acc === id).slice(0, 5);
  return `<div class="hero"><p>${esc(a.type)}${a.number ? ' · ' + esc(A.canSens() ? a.number : A.mask(a.number)) : ''}</p><h2>${esc(a.name)}</h2><div class="big">${A.money(c.accBalance(id))}</div></div>
  <div class="actions"><button class="btn pri" onclick="App.nav('form','moneyTx','',{fromAcc:'${id}'})">${A.ic('swap')} Move money</button>${/cash/i.test(a.type) ? `<button class="btn" id="closing">Daily cash closing</button>` : ''}<button class="btn" onclick="App.draft=null;App.nav('form','accounts','${id}')">${A.ic('edit')} Edit</button></div>
  ${closings.length ? `<div class="sec">Cash closings</div><div class="card">${closings.map(x => `<div class="money-line"><span>${A.fdate(x.date)} · counted ${A.money(x.counted)}</span><b class="${x.diff ? 'neg' : 'pos'}">${x.diff ? 'Difference ' + A.money(x.diff) : 'Matched'}</b></div>`).join('')}</div>` : ''}
  <div class="sec">Statement</div><div class="card scroll"><table class="stack"><thead><tr><th>Date</th><th>Details</th><th class="n">In</th><th class="n">Out</th><th class="n">Balance</th></tr></thead><tbody>${L.slice(0, 200).map(r => `<tr data-go='${esc(JSON.stringify(['detail', r.src[0], r.src[1]]))}'><td>${A.fdate(r.date)}</td><td>${esc(r.text)}</td><td class="n pos">${r.inn ? A.money(r.inn) : ''}</td><td class="n neg">${r.out ? A.money(r.out) : ''}</td><td class="n">${A.money(r.bal)}</td></tr>`).join('')}</tbody></table>${L.length ? '' : '<p class="note">No entries yet.</p>'}</div>`;
};
document.addEventListener('click', e => { if (e.target.id === 'closing') { const id = A.stack[A.stack.length - 1][1]; const book = c.accBalance(id); A.ask('Daily cash closing', `<p>Book balance: <b>${A.money(book)}</b></p><div class="fld"><label>Cash counted now</label><input name="n" inputmode="decimal" required></div>`, fd => { const counted = A.toPaise(fd.n); (A.S.settings.cashClosings = A.S.settings.cashClosings || []).unshift({ acc: id, date: A.today(), counted, book, diff: counted - book, by: (A.me() || {}).name || 'Owner' }); A.audit('Cash closing', 'accounts', A.get('accounts', id), 'Counted ' + A.money(counted) + ' vs book ' + A.money(book)); A.save(); A.render(); }); } });

/* ---------- FASTag & toll ---------- */
A.views.fastag = () => {
  A.title('FASTag & toll'); const tolls = A.all('expenses').filter(e => A.catKind(e.catId) === 'toll' && e.status !== 'Rejected').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const tags = A.all('accounts').filter(a => /FASTag/.test(a.type)); const un = tolls.filter(e => !e.tripId);
  const recharges = A.all('moneyTx').filter(m => m.kind === 'FASTag recharge');
  return `<div class="kpis">${tags.map(a => `<button class="kpi" data-go='["account","${a.id}"]'><span>${esc(a.name)}</span><b class="${a.lowAlert && c.accBalance(a.id) < a.lowAlert ? 'neg' : ''}">${A.money0(c.accBalance(a.id))}</b></button>`).join('') || '<div class="kpi"><span>No FASTag wallet</span><b>Add one in accounts</b></div>'}<div class="kpi"><span>Tolls recorded</span><b>${A.money0(A.sum(tolls, e => e.amount))}</b></div><div class="kpi"><span>Recharged</span><b>${A.money0(A.sum(recharges, m => m.amount))}</b></div></div>
  <p class="note">A recharge only moves money into the FASTag wallet. Only actual toll deductions are counted as expenses, so nothing is counted twice.</p>
  <div class="actions"><button class="btn pri" onclick="App.nav('form','moneyTx','',{kind:'FASTag recharge'})">Recharge</button><button class="btn" onclick="App.nav('form','expenses','',{catId:'${(catByKind('toll') || {}).id}',sub:'National highway toll',paidBy:'FASTag account'})">Add toll</button><button class="btn" id="imp">${A.ic('upload')} Import statement</button><button class="btn" id="match">Auto-match to trips</button></div>
  <div class="sec">Not linked to a trip (${un.length})</div><div class="card" style="padding:4px 10px">${un.slice(0, 50).map(e => A.rowHtml('expenses', e, { amt: A.money0(e.amount), sub: A.fdt(e.date + (e.time ? 'T' + e.time : '')) + ' · ' + (e.plaza || '') + ' · ' + (e.txnId || '') })).join('') || '<p class="note">All tolls are linked to trips.</p>'}</div>
  <div class="sec">All toll deductions</div><div class="card" style="padding:4px 10px">${tolls.slice(0, 60).map(e => A.rowHtml('expenses', e, { amt: A.money0(e.amount), sub: A.fdate(e.date) + ' · ' + (e.plaza || '') + (e.tripId ? ' · ' + A.refLabel('trips', e.tripId) : ' · not matched') })).join('') || '<p class="note">None yet.</p>'}</div>`;
};
A.matchTolls = () => { let n = 0; A.all('expenses').filter(e => A.catKind(e.catId) === 'toll' && !e.tripId && e.vehicleId).forEach(e => { const t = A.all('trips').find(t => t.vehicleId === e.vehicleId && (t.loadDate || t.bookingDate || '').slice(0, 10) <= e.date && e.date <= ((t.deliveredAt || '').slice(0, 10) || A.addDays(t.loadDate || t.bookingDate, 6))); if (t) { e.tripId = t.id; e.driverId = e.driverId || t.driverId || ''; A.upsert('expenses', e); n++; } }); return n; };
document.addEventListener('click', e => {
  if (e.target.closest('#match')) { const n = A.matchTolls(); A.toast(n + ' toll(s) linked to trips'); A.render(); }
  if (e.target.closest('#imp')) A.ask('Import FASTag statement', `<p class="note">Paste rows copied from your bank's FASTag statement (CSV). Columns: date, vehicle number, toll plaza, transaction ID, amount, type (Debit/Credit). Dates as DD-MM-YYYY or YYYY-MM-DD.</p><div class="fld"><textarea name="t" style="min-height:180px" placeholder="15-12-2026 10:22,GJ05AB1234,Bhilad Toll Plaza,TX88812,465,Debit"></textarea></div>`, fd => {
    const tollCat = catByKind('toll'); let add = 0, skip = 0, rech = 0;
    fd.t.split(/\r?\n/).map(l => l.split(/,|\t/).map(s => s.trim())).filter(r => r.length >= 5).forEach(r => {
      let [d, reg, plaza, tx, amt, typ] = r; const m = d.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/); const date = m ? `${m[3]}-${A.pad(m[2])}-${A.pad(m[1])}` : d.slice(0, 10); const time = (d.match(/(\d{1,2}:\d{2})/) || [])[1] || '';
      const amount = A.toPaise(amt); if (!amount || /date/i.test(d)) return;
      if (A.all('expenses').some(e => e.txnId && e.txnId === tx) || A.all('moneyTx').some(m2 => m2.ref && m2.ref === tx)) { skip++; return; }
      const v = A.all('vehicles').find(v => v.reg === String(reg).toUpperCase().replace(/\s/g, ''));
      const acc = A.all('accounts').find(a => /FASTag/.test(a.type) && (!a.vehicleId || (v && a.vehicleId === v.id)));
      if (/credit|recharge/i.test(typ || '')) { A.upsert('moneyTx', { kind: 'FASTag recharge', date, amount, toAcc: acc ? acc.id : '', ref: tx, vehicleId: v ? v.id : '', notes: 'Imported — set "from" account' }); rech++; return; }
      A.upsert('expenses', { catId: tollCat.id, sub: /express/i.test(plaza) ? 'Expressway toll' : 'National highway toll', amount, date, time: time && A.pad(time.split(':')[0]) + ':' + time.split(':')[1], vehicleId: v ? v.id : '', plaza, txnId: tx, paidBy: 'FASTag account', accountId: acc ? acc.id : '', mode: 'FASTag wallet', payStatus: 'Paid', status: 'Approved', approvalWhy: 'Imported from FASTag statement', receiptStatus: 'Verified' }); add++;
    });
    const n = A.matchTolls(); A.toast(`${add} toll(s) added, ${rech} recharge(s), ${skip} duplicate(s) skipped, ${n} matched to trips`); A.render();
  }, 'Import');
});

/* ---------- MORE ---------- */
A.pickAccForMode = r => { const re = r.mode === 'Cash' ? /cash/i : r.mode === 'UPI' ? /UPI|Bank/ : /Bank/; const cur = A.get('accounts', r.accountId); if (cur && re.test(cur.type || '')) return; const pref = r.mode === 'UPI' ? A.all('accounts').find(a => /UPI/.test(a.type)) : null; const a = pref || A.all('accounts').find(x => re.test(x.type || '')); r.accountId = a ? a.id : ''; };
/* fill state / PAN / entity from GSTIN */
['customers', 'vendors'].forEach(cl => { A.hooks[cl] = Object.assign(A.hooks[cl] || {}, { beforeSave: r => { if (r.gstReg === 'No') r.gstin = ''; const g = A.gstInfo(r.gstin); if (g) { r.pan = r.pan || g.pan; r.state = g.state; if (cl === 'vendors') r.entityType = g.entityType; } else if (r.gstin && r.gstin.length > 3) A.toast('GSTIN looks incomplete — saved as typed');
    if (cl === 'vendors') { if (r.pan && !r.entityType) { const t = String(r.pan).toUpperCase()[3]; r.entityType = t === 'P' || t === 'H' ? 'Individual / HUF' : 'Firm / company'; }
      if (/Truck owner/.test(r.vtype || '')) { const exempt = r.vehicleCount > 0 && r.vehicleCount <= 10 && r.declReceived && r.pan; r.tds = !exempt; if (exempt) A.toast('No TDS needed: owns 10 or fewer trucks, PAN and declaration on file (accountant to confirm)'); }
      else if (/Broker|Labour/.test(r.vtype || '') && r.tds == null) r.tds = true;
      if (r.tds && !r.tdsSection) r.tdsSection = '393(1) contractor (old 194C)'; if (r.tds && !r.tdsRate) r.tdsRate = r.entityType === 'Individual / HUF' ? 1 : 2; if (r.tds && !r.pan) A.toast('No PAN: TDS will be at a higher rate — collect PAN'); } }, after: x => A.nav('party', cl, x.id) }); });
A.completeWO = id => { const w = A.get('workOrders', id); if (!A.woTotal(w)) { A.ask('Total bill amount', `<div class="fld"><input name="a" inputmode="decimal" required></div>`, fd => { w.cost = A.toPaise(fd.a); A.completeWO(id); }); return; } w.status = 'Completed'; w.dateOut = w.dateOut || A.today(); A.hooks.workOrders.beforeSave(w); A.upsert('workOrders', w); A.hooks.workOrders.afterSave(w); A.render(); };
A.updateSchedules = w => {
  const txt = ((w.complaint || '') + ' ' + (w.type || '') + ' ' + (w.serviceItems || []).join(' ')).toLowerCase(); const items = w.serviceItems || []; const odo = w.odo || c.currentOdo(w.vehicleId);
  A.all('schedules').filter(s => (!s.vehicleId || s.vehicleId === w.vehicleId) && (items.includes(s.item) || txt.includes(String(s.item).toLowerCase().split(' ')[0]) || (w.type === 'Preventive service' && s.item === 'General service'))).forEach(s => {
    if (s.vehicleId) { s.lastDate = w.dateOut || A.today(); s.lastOdo = odo; A.upsert('schedules', s); }
    else A.upsert('schedules', { item: s.item, everyKm: s.everyKm, everyDays: s.everyDays, vehicleId: w.vehicleId, lastDate: w.dateOut || A.today(), lastOdo: odo });
  });
};

})();
