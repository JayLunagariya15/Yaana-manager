/* Yaana 3 forms. Each asks only what the record needs; extras sit under "More". */
'use strict';
(function () {
const A = App, C = A.calc, esc = A.esc, $ = A.$;

/* ---------- form kit ---------- */
const draft = (init) => { const key = JSON.stringify(A.stack[A.stack.length - 1]); if (!A.draft || A.draft.key !== key) A.draft = { key, rec: init(), more: false }; return A.draft; };
const fid = k => 'f_' + k;
const fl = (label, inner, hint, k) => `<div class="fl"><label${k ? ` for="${fid(k)}"` : ''}>${label}${A.guIn(label)}</label>${inner}${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
const inp = (k, v, o = {}) => `<input class="in ${o.big ? 'big' : ''}" id="${fid(k)}" name="${k}" data-k="${k}" ${o.type ? `type="${o.type}"` : ''} ${o.money ? 'inputmode="decimal" data-money="1"' : ''} ${o.num ? 'inputmode="decimal"' : ''} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.upper ? 'data-upper="1" autocapitalize="characters"' : ''} ${o.req ? 'required' : ''} value="${esc(o.money ? A.inVal(v) : v || '')}" autocomplete="off">`;
const area = (k, v) => `<textarea class="in" id="${fid(k)}" name="${k}" data-k="${k}">${esc(v || '')}</textarea>`;
const chips = (k, opts, cur, label) => `<div class="ch" role="group" aria-label="${esc(label || k)}" data-chips="${k}">${opts.map(([v, l]) => `<button type="button" data-v="${esc(v)}" class="${cur === v ? 'on' : ''}" aria-pressed="${cur === v}">${l}${A.guIn(l)}</button>`).join('')}</div>`;
const pick = (k, coll, cur, empty, addLabel) => `<select class="in" id="${fid(k)}" data-k="${k}" data-pick="${coll}"><option value="">${esc(empty)}</option>${A.all(coll).filter(r => !r.sold).slice().sort((a, b) => A.name(coll, a.id).localeCompare(A.name(coll, b.id))).map(r => `<option value="${r.id}" ${r.id === cur ? 'selected' : ''}>${esc(A.name(coll, r.id))}</option>`).join('')}<option value="__new">+ ${esc(addLabel)}</option></select>`;
const moneyMode = (k, cur, cheque) => chips(k, [['Cash', 'Cash'], ['UPI / bank', 'UPI / bank']].concat(cheque ? [['Cheque', 'Cheque']] : []), cur, 'How');
const moreBtn = (label) => `<button type="button" class="more" data-more>${A.ic('plus')} ${label}</button>`;
const bar = (saveLabel, del) => `<div class="bar">${del ? `<button class="btn d" type="button" data-del>${A.ic('trash')} Delete</button>` : `<button class="btn" type="button" data-cancel>Cancel</button>`}<button class="btn p" type="submit">${A.ic('check')} ${saveLabel}${A.guIn(saveLabel)}</button></div>`;
const quickAdd = (coll, cb) => {
  const T = { parties: ['New party', 'Party name', 'Who pays the freight'], drivers: ['New driver', 'Driver name', ''] }[coll];
  A.ask(T[0], `<div class="fl"><label for="qn">${T[1]}${A.guIn(T[1])}</label><input class="in" id="qn" name="n" required autocomplete="off"></div><div class="fl"><label for="qm">Mobile (optional)${A.guIn('Mobile')}</label><input class="in" id="qm" name="m" type="tel" autocomplete="off"></div>`, fd => { const r = A.put(coll, { name: fd.n.trim(), mobile: fd.m.trim() }); cb(r.id); }, 'Add');
};
/* binds a form: inputs write into rec; chips and pickers re-draw */
const bind = (D, redraw, onSave, onDelete) => {
  const f = $('#app form'), rec = D.rec;
  f.addEventListener('input', e => { const el = e.target, k = el.dataset.k; if (!k || el.dataset.pick) return; let v = el.value; if (el.dataset.upper) v = v.toUpperCase(); rec[k] = el.dataset.money ? A.toPaise(v) : v; });
  f.addEventListener('change', e => { const el = e.target, k = el.dataset.k; if (!k || !el.dataset.pick) return;
    if (el.value === '__new') { el.value = rec[k] || ''; quickAdd(el.dataset.pick, id => { rec[k] = id; redraw(k); }); return; }
    rec[k] = el.value; redraw(k); });
  f.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    const ch = b.closest('[data-chips]'); if (ch) { rec[ch.dataset.chips] = b.dataset.v; redraw(ch.dataset.chips); return; }
    if (b.hasAttribute('data-more')) { D.more = true; redraw(); return; }
    if (b.hasAttribute('data-cancel')) { A.back(); return; }
    if (b.hasAttribute('data-del')) { onDelete(); return; }
    if (b.hasAttribute('data-photo')) { A.pickFiles(ids => { rec.files = (rec.files || []).concat(ids); redraw(); }); return; }
    if (b.dataset.unphoto) { rec.files = (rec.files || []).filter(x => x !== b.dataset.unphoto); redraw(); return; }
  });
  f.onsubmit = e => { e.preventDefault(); if (onSave(rec) === false) return; A.draft = null; };
};
const draw = (html, D, redraw, save, del) => { const y = window.scrollY; $('#app').innerHTML = `<form class="f" novalidate>${html}</form>`; A.fillThumbs($('#app')); bind(D, redraw, save, del); window.scrollTo(0, y); };
const photos = rec => `<div class="fl"><span class="lb">Photo</span>${(rec.files || []).length ? `<div class="thumbs">${rec.files.map(id => `<span style="position:relative"><button type="button" class="th" data-fid="${esc(id)}" aria-label="Open photo">${/pdf/.test(A.fileMeta(id).type) ? 'PDF' : ''}</button><button type="button" class="ib" data-unphoto="${esc(id)}" aria-label="Remove photo" style="position:absolute;top:-12px;right:-12px;width:32px;height:32px;background:var(--card);border:1px solid var(--line)">${A.ic('x')}</button></span>`).join('')}</div>` : ''}<button type="button" class="photo" data-photo>${A.ic('cam')} ${(rec.files || []).length ? 'Add another photo' : 'Bill photo'}</button></div>`;
const need = (cond, msg, k) => { if (cond) return true; A.toast(msg); const el = k && document.getElementById(fid(k)); if (el) el.focus(); return false; };
const last = A.lastUsed = (k, v) => { const L = A.S.settings.last; if (v !== undefined) { L[k] = v; return v; } return L[k]; };
const doneTo = (fallback) => { A.draft = null; A.back(); if (fallback) A.toast(fallback); };

/* ---------- TRIP ---------- */
A.views.tripForm = (id, pre) => {
  const old = A.get('trips', id);
  const D = draft(() => { const r = old ? JSON.parse(JSON.stringify(old)) : Object.assign({ truckId: '', hiredReg: '', driverId: '', partyId: '', from: '', to: '', date: A.today(), freight: 0, lrNo: '', goods: '', weight: '', advance: 0, advanceMode: 'Cash', notes: '', status: 'On the way', files: [] }, pre || {});
    const ts = A.all('trucks').filter(t => !t.sold); if (!old && !r.truckId && !r.hiredReg) { const lt = last('truckId'); r.truckId = ts.length === 1 ? ts[0].id : (A.get('trucks', lt) ? lt : ''); }
    if (!old && r.truckId && !r.driverId) r.driverId = (A.get('trucks', r.truckId) || {}).driverId || '';
    r._hired = !r.truckId && !!r.hiredReg; return r; });
  const rec = D.rec; if (rec.lrNo || rec.goods || rec.weight || rec.advance || rec.notes || old) D.more = D.more || !!(rec.lrNo || rec.goods || rec.weight || rec.advance || rec.notes);
  A.title(old ? 'Edit trip' : 'New trip');
  const redraw = k => { if (k === 'truckId') { rec._hired = rec.truckId === '__hired'; if (rec._hired) rec.truckId = ''; else { rec.hiredReg = ''; const t = A.get('trucks', rec.truckId); if (t && t.driverId) rec.driverId = t.driverId; } } A.views.tripForm(id, pre); };
  const trucks = A.all('trucks').filter(t => !t.sold).map(t => [t.id, esc(A.plate(t.reg))]).concat([['__hired', 'Hired truck']]);
  const autoDrv = rec.truckId && rec.driverId && (A.get('trucks', rec.truckId) || {}).driverId === rec.driverId;
  const html = `${fl('Truck', chips('truckId', trucks, rec._hired ? '__hired' : rec.truckId, 'Truck') + (A.all('trucks').length ? '' : `<span class="hint">No trucks yet. Pick “Hired truck”, or add your trucks in the Trucks tab.</span>`))}
  ${rec._hired ? fl('Hired truck number', inp('hiredReg', rec.hiredReg, { upper: true, ph: 'GJ 05 AB 1234' }), 'Add what you pay its owner as an expense of type “Truck hire”.', 'hiredReg') : ''}
  ${fl('Driver', pick('driverId', 'drivers', rec.driverId, 'No driver', 'Add new driver'), autoDrv ? 'Filled in from the truck. Change it if someone else drives.' : '', 'driverId')}
  ${fl('Party (who pays the freight)', pick('partyId', 'parties', rec.partyId, 'Choose party', 'Add new party'), '', 'partyId')}
  <div class="grid2">${fl('From', inp('from', rec.from, { req: true, ph: 'Surat' }), '', 'from')}${fl('To', inp('to', rec.to, { req: true, ph: 'Delhi' }), '', 'to')}</div>
  <div class="grid2">${fl('Freight ₹', inp('freight', rec.freight, { money: true, ph: '0' }), '', 'freight')}${fl('Date', inp('date', rec.date, { type: 'date' }), '', 'date')}</div>
  ${D.more ? `<div class="grid2">${fl('Bilty no.', inp('lrNo', rec.lrNo, { ph: 'LR-1417' }), '', 'lrNo')}${fl('Weight', inp('weight', rec.weight, { ph: '15 tonne' }), '', 'weight')}</div>
    ${fl('Goods', inp('goods', rec.goods, { ph: 'Sarees' }), '', 'goods')}
    <div class="grid2">${fl('Advance received ₹', inp('advance', rec.advance, { money: true, ph: '0' }), '', 'advance')}${fl('Advance came by', moneyMode('advanceMode', rec.advanceMode))}</div>
    ${old ? fl('Status', chips('status', [['On the way', 'On the way'], ['Delivered', 'Delivered']], rec.status, 'Status')) : ''}
    ${fl('Notes', area('notes', rec.notes), '', 'notes')}` : moreBtn('More: bilty no., goods, weight, advance')}
  ${bar(old ? 'Save changes' : 'Save trip', !!old)}`;
  const save = r => {
    if (!need(r.truckId || r.hiredReg, 'Choose the truck, or type the hired truck number.') || !need(r.from.trim(), 'Type where the trip starts.', 'from') || !need(r.to.trim(), 'Type where the trip goes.', 'to')) return false;
    if (r.hiredReg) r.hiredReg = A.plate(r.hiredReg); delete r._hired; r.from = r.from.trim(); r.to = r.to.trim();
    if (r.status === 'Delivered' && !r.deliveredOn) r.deliveredOn = A.today();
    const s = A.put('trips', r); if (r.truckId) last('truckId', r.truckId); A.saveNow();
    A.draft = null; A.toast(old ? 'Trip saved' : 'Trip added'); if (old) A.back(); else A.replace('trip', s.id);
  };
  const del = () => A.confirm('Delete this trip?', () => { A.all('expenses').forEach(e => { if (e.tripId === id) e.tripId = ''; }); A.all('receipts').forEach(r => { if (r.tripId === id) r.tripId = ''; }); A.del('trips', id); A.draft = null; A.stack = A.stack.filter(s => !(s[0] === 'trip' && s[1] === id)); A.back(); A.toast('Trip deleted'); }, 'Delete', true, 'Its expenses and payments stay, without this trip.');
  draw(html, D, redraw, save, del);
};

/* ---------- EXPENSE ---------- */
A.views.expForm = (id, pre) => {
  const old = A.get('expenses', id);
  const D = draft(() => { const r = old ? JSON.parse(JSON.stringify(old)) : Object.assign({ type: '', amount: 0, truckId: '', tripId: '', driverId: '', paidBy: last('paidBy') || 'Cash', litres: '', km: '', date: A.today(), files: [], note: '' }, pre || {});
    if (!old && !r.truckId) { const ts = A.all('trucks').filter(t => !t.sold); if (ts.length === 1) r.truckId = ts[0].id; }
    r._noTruck = old ? !r.truckId : !A.all('trucks').some(t => !t.sold);
    if (!old && r.truckId && !r.tripId && !(pre && 'tripId' in pre)) { const rt = C.runningTrip(r.truckId); if (rt) r.tripId = rt.id; }
    if (!old && !r.driverId) { const tr = A.get('trips', r.tripId), tk = A.get('trucks', r.truckId); r.driverId = (tr && tr.driverId) || (tk && tk.driverId) || ''; }
    return r; });
  const rec = D.rec; D.more = D.more || !!(old && rec.note);
  A.title(old ? 'Edit expense' : 'Add expense');
  const redraw = k => { if (k === 'truckId') { rec._noTruck = rec.truckId === '__none'; if (rec._noTruck) rec.truckId = ''; const rt = C.runningTrip(rec.truckId); rec.tripId = rt ? rt.id : ''; const tk = A.get('trucks', rec.truckId); if (tk && tk.driverId && rec.paidBy !== 'Driver') rec.driverId = tk.driverId; if (rt && rt.driverId) rec.driverId = rt.driverId; } if (k === 'type') rec._t = 1; A.views.expForm(id, pre); };
  const types = A.S.settings.expTypes.filter(t => !t.hidden || t.name === rec.type);
  const trip = A.get('trips', rec.tripId);
  const tiles = `<div class="grid4" role="group" aria-label="What for?" data-chips="type">${types.map(t => `<button type="button" class="tl ${rec.type === t.name ? 'on' : ''}" aria-pressed="${rec.type === t.name}" data-v="${esc(t.name)}">${A.icon(t.icon)}<span style="font-size:13px">${esc(t.name)}</span>${A.guBelow(t.name)}</button>`).join('')}</div>`;
  const html = `${fl('What for?', tiles)}
  ${fl('Amount ₹', inp('amount', rec.amount, { money: true, big: true, ph: '0' }), '', 'amount')}
  ${fl('Truck', chips('truckId', A.all('trucks').filter(t => !t.sold || t.id === rec.truckId).map(t => [t.id, esc(A.plate(t.reg))]).concat([['__none', 'No truck']]), rec._noTruck ? '__none' : rec.truckId, 'Truck'), trip ? `Added to trip ${esc(trip.from)} → ${esc(trip.to)}. <button type="button" class="link" data-untrip>Not for this trip</button>` : '')}
  ${fl('Paid by', chips('paidBy', [['Driver', 'Driver (from advance)'], ['Cash', 'Cash'], ['UPI / bank', 'UPI / bank']], rec.paidBy, 'Paid by'))}
  ${rec.paidBy === 'Driver' ? fl('Which driver', pick('driverId', 'drivers', rec.driverId, 'Choose driver', 'Add new driver'), 'This comes out of the advance he holds.', 'driverId') : ''}
  ${rec.type === 'Diesel' ? `<div class="grid2">${fl('Litres (optional)', inp('litres', rec.litres, { num: true, ph: '152' }), '', 'litres')}${fl('Km reading (optional)', inp('km', rec.km, { num: true, ph: '125430' }), '', 'km')}</div><p class="note" style="margin-top:-6px">Litres and km reading at each fill give the truck’s mileage.</p>` : ''}
  ${photos(rec)}
  ${D.more ? `${fl('Date', inp('date', rec.date, { type: 'date' }), '', 'date')}${fl('Note', area('note', rec.note), '', 'note')}` : moreBtn(`More: date (${rec.date === A.today() ? 'today' : A.fdate(rec.date)}), note`)}
  ${bar(old ? 'Save changes' : 'Save expense', !!old)}`;
  const save = r => {
    if (!need(r.type, 'Choose what the money was for.') || !need(r.amount > 0, 'Type the amount.', 'amount')) return false;
    if (!r.truckId && !r._noTruck && !need(false, 'Choose the truck, or “No truck”.')) return false;
    if (r.paidBy === 'Driver' && !need(r.driverId, 'Choose which driver paid.', 'driverId')) return false;
    delete r._t; delete r._noTruck; A.put('expenses', r); last('paidBy', r.paidBy); A.saveNow(); doneTo(old ? 'Expense saved' : 'Expense added');
  };
  const del = () => A.confirm('Delete this expense?', () => { A.del('expenses', id); doneTo('Expense deleted'); }, 'Delete', true);
  draw(html, D, redraw, save, del);
  const u = $('[data-untrip]'); if (u) u.onclick = e => { e.preventDefault(); rec.tripId = ''; A.views.expForm(id, pre); };
};

/* ---------- MONEY RECEIVED ---------- */
A.views.recForm = (id, pre) => {
  const old = A.get('receipts', id);
  const D = draft(() => old ? JSON.parse(JSON.stringify(old)) : Object.assign({ partyId: '', tripId: '', amount: 0, mode: last('recMode') || 'UPI / bank', date: A.today(), note: '' }, pre || {}));
  const rec = D.rec; D.more = D.more || !!(old && rec.note);
  A.title(old ? 'Edit money received' : 'Money received');
  const redraw = k => { if (k === 'partyId') rec.tripId = ''; A.views.recForm(id, pre); };
  const P = rec.partyId ? C.party(rec.partyId) : null;
  const trips = rec.partyId ? A.all('trips').filter(t => t.partyId === rec.partyId && (C.trip(t).due > 0 || t.id === rec.tripId)).sort((a, b) => (a.date || '').localeCompare(b.date || '')) : [];
  const html = `${fl('From party', pick('partyId', 'parties', rec.partyId, 'Choose party', 'Add new party'), P ? (P.due > 0 ? 'They owe ' + A.money(P.due) + ' in all.' : 'Nothing due from them right now.') : '', 'partyId')}
  ${fl('Amount ₹', inp('amount', rec.amount, { money: true, big: true, ph: '0' }), '', 'amount')}
  ${fl('How', moneyMode('mode', rec.mode, true))}
  ${rec.partyId ? fl('For which trip', `<select class="in" id="${fid('tripId')}" data-k="tripId"><option value="">Oldest unpaid trips first</option>${trips.map(t => `<option value="${t.id}" ${t.id === rec.tripId ? 'selected' : ''}>${esc(A.sdate(t.date) + ' · ' + t.from + ' → ' + t.to + ' · due ' + A.money(C.trip(t).due))}</option>`).join('')}</select>`, '', 'tripId') : ''}
  ${D.more ? `${fl('Date', inp('date', rec.date, { type: 'date' }), '', 'date')}${fl('Note (UTR or cheque no.)', area('note', rec.note), '', 'note')}` : moreBtn(`More: date (${rec.date === A.today() ? 'today' : A.fdate(rec.date)}), UTR or cheque no.`)}
  ${bar(old ? 'Save changes' : 'Save', !!old)}`;
  const save = r => { if (!need(r.partyId, 'Choose the party.', 'partyId') || !need(r.amount > 0, 'Type the amount.', 'amount')) return false;
    A.put('receipts', r); last('recMode', r.mode); A.saveNow(); doneTo(old ? 'Saved' : 'Money received saved'); };
  const del = () => A.confirm('Delete this payment?', () => { A.del('receipts', id); doneTo('Deleted'); }, 'Delete', true);
  draw(html, D, redraw, save, del);
  const ts = $('#' + fid('tripId')); if (ts) ts.onchange = () => { rec.tripId = ts.value; };
};

/* ---------- DRIVER ADVANCE ---------- */
A.views.advForm = (id, pre) => {
  const old = A.get('advances', id);
  const D = draft(() => old ? JSON.parse(JSON.stringify(old)) : Object.assign({ driverId: '', kind: 'Given', amount: 0, mode: 'Cash', date: A.today(), tripId: '' }, pre || {}));
  const rec = D.rec; A.title(old ? 'Edit driver money' : 'Driver advance');
  const redraw = () => A.views.advForm(id, pre);
  const Dr = rec.driverId ? C.driver(rec.driverId) : null;
  const html = `${fl('Driver', pick('driverId', 'drivers', rec.driverId, 'Choose driver', 'Add new driver'), Dr ? (Dr.balance > 0 ? 'He has ' + A.money(Dr.balance) + ' from earlier advances.' : Dr.balance < 0 ? 'You owe him ' + A.money(-Dr.balance) + '.' : 'All settled.') : '', 'driverId')}
  ${fl('What happened', chips('kind', [['Given', 'Gave advance'], ['Returned', 'He returned money'], ['Paid', 'Paid what we owed']], rec.kind, 'What happened'))}
  ${fl('Amount ₹', inp('amount', rec.amount, { money: true, big: true, ph: '0' }), '', 'amount')}
  ${fl('How', moneyMode('mode', rec.mode))}
  ${fl('Date', inp('date', rec.date, { type: 'date' }), '', 'date')}
  ${bar(old ? 'Save changes' : 'Save', !!old)}`;
  const save = r => { if (!need(r.driverId, 'Choose the driver.', 'driverId') || !need(r.amount > 0, 'Type the amount.', 'amount')) return false; A.put('advances', r); doneTo('Saved'); };
  const del = () => A.confirm('Delete this entry?', () => { A.del('advances', id); doneTo('Deleted'); }, 'Delete', true);
  draw(html, D, redraw, save, del);
};

/* ---------- TRUCK, DRIVER, PARTY ---------- */
A.views.truckForm = id => {
  const old = A.get('trucks', id);
  const D = draft(() => old ? JSON.parse(JSON.stringify(old)) : { reg: '', model: '', driverId: '', papers: {}, sold: false });
  const rec = D.rec; A.title(old ? 'Edit truck' : 'Add truck');
  const html = `${fl('Truck number', inp('reg', rec.reg, { upper: true, req: true, ph: 'GJ 05 CD 5678' }), '', 'reg')}
  ${fl('Make and model (optional)', inp('model', rec.model, { ph: 'Tata 1618' }), '', 'model')}
  ${fl('Usual driver', pick('driverId', 'drivers', rec.driverId, 'No fixed driver', 'Add new driver'), 'Filled in for new trips and expenses of this truck.', 'driverId')}
  ${old ? `<label class="tog">Sold or not in use (hide it)<input type="checkbox" id="sold" ${rec.sold ? 'checked' : ''}></label>` : '<p class="note">Add papers (insurance, PUC, fitness, permit, road tax, RC) from the truck page after saving.</p>'}
  ${bar(old ? 'Save changes' : 'Save truck', !!old)}`;
  const save = r => { if (!need(r.reg.trim(), 'Type the truck number.', 'reg')) return false; r.reg = A.plate(r.reg);
    if (A.all('trucks').some(t => t.id !== r.id && A.plate(t.reg) === r.reg)) { A.toast('This truck is already added.'); return false; }
    const s = A.put('trucks', r); A.draft = null; A.toast(old ? 'Truck saved' : 'Truck added'); if (old) A.back(); else A.replace('truck', s.id); };
  const del = () => { const used = A.all('trips').some(t => t.truckId === id) || A.all('expenses').some(e => e.truckId === id);
    if (used) return A.toast('This truck has trips or expenses. Tick “Sold or not in use” instead.');
    A.confirm('Delete this truck?', () => { A.del('trucks', id); A.draft = null; A.tab('trucks'); A.toast('Truck deleted'); }, 'Delete', true); };
  draw(html, D, () => A.views.truckForm(id), save, del);
  const s = $('#sold'); if (s) s.onchange = () => { rec.sold = s.checked; };
};
A.views.driverForm = id => {
  const old = A.get('drivers', id);
  const D = draft(() => old ? JSON.parse(JSON.stringify(old)) : { name: '', mobile: '', licenceExpiry: '' });
  const rec = D.rec; A.title(old ? 'Edit driver' : 'Add driver');
  const html = `${fl('Name', inp('name', rec.name, { req: true }), '', 'name')}${fl('Mobile', inp('mobile', rec.mobile, { type: 'tel' }), '', 'mobile')}
  ${fl('Driving licence valid till', inp('licenceExpiry', rec.licenceExpiry, { type: 'date' }), 'You get an alert 30 days before it ends.', 'licenceExpiry')}
  ${bar(old ? 'Save changes' : 'Save driver', !!old)}`;
  const save = r => { if (!need(r.name.trim(), 'Type the driver’s name.', 'name')) return false; r.name = r.name.trim(); A.put('drivers', r); doneTo(old ? 'Driver saved' : 'Driver added'); };
  const del = () => { if (A.all('advances').some(a => a.driverId === id) || A.all('trips').some(t => t.driverId === id)) return A.toast('This driver has trips or advances, so he can’t be deleted.');
    A.confirm('Delete this driver?', () => { A.del('drivers', id); A.draft = null; A.stack = A.stack.filter(s => !(s[0] === 'driver' && s[1] === id)); A.back(); }, 'Delete', true); };
  draw(html, D, () => A.views.driverForm(id), save, del);
};
A.views.partyForm = id => {
  const old = A.get('parties', id);
  const D = draft(() => old ? JSON.parse(JSON.stringify(old)) : { name: '', mobile: '', gstin: '', opening: 0 });
  const rec = D.rec; D.more = D.more || !!(rec.gstin || rec.opening); A.title(old ? 'Edit party' : 'Add party');
  const html = `${fl('Party name', inp('name', rec.name, { req: true, ph: 'Gujarat Textiles Pvt Ltd' }), 'The business you carry goods for. They pay the freight.', 'name')}${fl('Mobile', inp('mobile', rec.mobile, { type: 'tel' }), '', 'mobile')}
  ${D.more ? `${fl('GSTIN (optional)', inp('gstin', rec.gstin, { upper: true }), '', 'gstin')}${fl('Earlier balance ₹', inp('opening', rec.opening, { money: true, ph: '0' }), 'What they already owed you before you started using Yaana.', 'opening')}` : moreBtn('More: GSTIN, earlier balance')}
  ${bar(old ? 'Save changes' : 'Save party', !!old)}`;
  const save = r => { if (!need(r.name.trim(), 'Type the party name.', 'name')) return false; r.name = r.name.trim(); A.put('parties', r); doneTo(old ? 'Party saved' : 'Party added'); };
  const del = () => { if (A.all('trips').some(t => t.partyId === id) || A.all('receipts').some(r => r.partyId === id)) return A.toast('This party has trips or payments, so it can’t be deleted.');
    A.confirm('Delete this party?', () => { A.del('parties', id); A.draft = null; A.stack = A.stack.filter(s => !(s[0] === 'party' && s[1] === id)); A.back(); }, 'Delete', true); };
  draw(html, D, () => A.views.partyForm(id), save, del);
};

/* ---------- TRUCK PAPER ---------- */
A.views.paper = (truckId, type) => {
  const t = A.get('trucks', truckId); if (!t) return A.empty('truck', 'Truck not found.');
  const D = draft(() => Object.assign({ expiry: '', files: [] }, JSON.parse(JSON.stringify((t.papers || {})[type] || {}))));
  const rec = D.rec; A.title(type + ' · ' + A.plate(t.reg));
  const html = `${fl(type === 'RC' ? 'Valid till (leave empty if it has no end date)' : 'Valid till', inp('expiry', rec.expiry, { type: 'date' }), 'You get an alert 30 days before it ends.', 'expiry')}
  ${photos(rec).replace('Bill photo', 'Photo of the paper')}
  ${bar('Save', !!((t.papers || {})[type]))}`;
  const save = r => { if (type !== 'RC' && !need(r.expiry, 'Choose the date it is valid till.', 'expiry')) return false; t.papers = t.papers || {}; t.papers[type] = { expiry: r.expiry, files: r.files || [] }; A.put('trucks', t); doneTo(type + ' saved'); };
  const del = () => A.confirm(`Remove the ${type} date and photos?`, () => { delete t.papers[type]; A.put('trucks', t); doneTo('Removed'); }, 'Remove', true);
  draw(html, D, () => A.views.paper(truckId, type), save, del);
};
})();
