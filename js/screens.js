/* Yaana 3 main screens: Home, Trips, Trip, Money, Parties, Drivers, Trucks, Alerts, Expenses. */
'use strict';
(function () {
const A = App, C = A.calc, esc = A.esc, $ = A.$, go = A.go;
const tl = (icon, label, gu, to) => `<button type="button" class="tl" ${go(to)}>${A.icon(icon)}${label}${A.gu(gu)}</button>`;
const alertRow = (a, dot) => A.row({ icon: a.icon, level: a.level, title: esc(a.title), sub: esc(a.sub), to: a.go, extra: dot ? '<span class="dot" aria-label="New"></span>' : '' });

/* ---------- trip card ---------- */
A.tripPill = t => { const p = C.trip(t); return t.status !== 'Delivered' ? '<span class="pill">On the way</span>' : p.due > 0 ? `<span class="pill r">${A.money(p.due)} due</span>` : (t.freight ? '<span class="pill n">Paid</span>' : '<span class="pill n">Delivered</span>'); };
A.tripCard = t => { const d = A.pd(t.date) || new Date();
  return `<button type="button" class="cd tc" ${go(['trip', t.id])}><span class="dt"><b>${d.getDate()}</b><small>${A.MON[d.getMonth()]}</small></span><span class="bd">
  <span class="r1"><b>${esc(t.from || '?')} → ${esc(t.to || '?')}</b><span class="am">${t.freight ? A.money(t.freight) : ''}</span></span>
  <span class="mu">${esc(A.name('parties', t.partyId) || 'No party')}</span>
  <span class="r3"><span class="mu">${esc(A.truckLabel(t))}${t.driverId ? ' · ' + esc(A.name('drivers', t.driverId).split(' ')[0]) : ''}</span>${A.tripPill(t)}</span></span></button>`; };

/* ---------- HOME ---------- */
A.views.home = () => {
  const S = A.S.settings; A.title(S.company.name || 'Yaana');
  const p = C.period(A.monthStart(), A.today()), al = C.alerts(), running = A.all('trips').filter(t => t.status !== 'Delivered').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const mon = A.MONTHS[new Date().getMonth()];
  const start = !A.all('trucks').length && !A.all('trips').length;
  return `<button type="button" class="hero" ${go(['report', 'monthly'])}><span class="l">Profit this month · ${mon}${A.guIn('Profit this month')}</span><span class="big ${p.profit < 0 ? 'neg' : ''}">${A.money(p.profit)}</span>
    <span class="sp"><span><small>Freight earned${A.guIn('Freight earned')}</small><b>${A.money(p.earned)}</b></span><span><small>Spent${A.guIn('Spent')}</small><b>${A.money(p.spent)}</b></span></span></button>
  <div class="grid4">${tl('route', 'New trip', 'નવી ટ્રીપ', ['tripForm'])}${tl('fuel', 'Expense', 'ખર્ચ', ['expForm'])}${tl('in', 'Received', 'જમા', ['recForm'])}${tl('hand', 'Advance', 'ઉપાડ', ['advForm'])}</div>
  ${start ? `<div class="cd"><b>Start in 3 steps</b><p class="note">Add your trucks, then your drivers, then your first trip.</p><div class="acts" style="margin-top:10px"><button class="btn p" type="button" ${go(['truckForm'])}>${A.ic('truck')} Add a truck</button><button class="btn" type="button" onclick="App.demo.load()">Try sample data</button></div></div>` : ''}
  ${A.backupNudge ? A.backupNudge() : ''}
  ${al.length ? A.sec('Needs attention', A.secLink(`See all ${al.length}`, ['alerts'])) + `<div class="cd l">${al.slice(0, 2).map(a => alertRow(a)).join('')}</div>` : ''}
  ${A.sec('Running trips', A.secLink('All trips', ['tab', 'trips']))}
  ${running.length ? running.slice(0, 3).map(A.tripCard).join('') : A.empty('route', 'No trips on the road right now.')}`;
};

/* ---------- TRIPS ---------- */
A.tripsTab = 'run';
A.views.trips = () => {
  A.title('Trips');
  const all = A.all('trips').slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const run = all.filter(t => t.status !== 'Delivered'), del = all.filter(t => t.status === 'Delivered');
  const list = A.tripsTab === 'run' ? run : A.tripsTab === 'del' ? del : all;
  const chip = (k, l) => `<button type="button" class="${A.tripsTab === k ? 'on' : ''}" aria-pressed="${A.tripsTab === k}" onclick="App.tripsTab='${k}';App.render()">${l}</button>`;
  return `<div class="ch" role="group" aria-label="Show trips">${chip('run', 'On the way · ' + run.length)}${chip('del', 'Delivered · ' + del.length)}${chip('all', 'All')}</div>
  ${list.length ? list.map(A.tripCard).join('') : A.empty('route', A.tripsTab === 'run' ? 'No trips on the road right now.' : 'No trips here yet.')}
  <button type="button" class="btn p fab" ${go(['tripForm'])}>${A.ic('plus')} New trip</button>`;
};

/* ---------- TRIP PAGE ---------- */
A.views.trip = id => {
  const t = A.get('trips', id); if (!t) return A.empty('route', 'This trip was deleted.');
  const p = C.trip(t), party = A.get('parties', t.partyId);
  A.title(`${t.from || '?'} → ${t.to || '?'}`);
  A.hact(`<button class="ib" type="button" aria-label="Share trip" id="tshare">${A.ic('share')}</button><button class="ib" type="button" aria-label="Edit trip" ${go(['tripForm', t.id])}>${A.ic('edit')}</button>`);
  const lines = Object.entries(p.byType).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="ln"><span>${esc(k)}</span><span class="am neg">− ${A.money(v).replace('₹', '₹')}</span></div>`).join('');
  const recs = A.all('receipts').filter(r => r.tripId === t.id);
  const bottom = t.status !== 'Delivered' ? `<button class="btn p" type="button" id="deliver">${A.ic('check')} Mark as delivered${A.guIn('Mark as delivered')}</button>`
    : p.due > 0 ? `<button class="btn p" type="button" ${go(['recForm', '', { partyId: t.partyId, tripId: t.id, amount: p.due }])}>${A.ic('in')} Receive ${A.money(p.due)}</button>` : '';
  const html = `<div class="cd kv"><div><small>Party</small><b>${esc(party ? party.name : 'Not added')}</b></div><div><small>Bilty no.</small><b>${esc(t.lrNo || '—')}</b></div>
    <div><small>Truck</small><b>${esc(A.truckLabel(t))}</b></div><div><small>Driver</small><b>${esc(A.name('drivers', t.driverId) || '—')}</b></div>
    <div><small>Started</small><b>${A.fdate(t.date)}</b></div><div><small>Status</small>${t.status === 'Delivered' ? `<span class="pill n">Delivered${t.deliveredOn ? ' ' + A.sdate(t.deliveredOn) : ''}</span>` : '<span class="pill">On the way</span>'}</div>
    ${t.goods || t.weight ? `<div style="grid-column:1/-1"><small>Goods</small><b>${esc([t.goods, t.weight].filter(Boolean).join(', '))}</b></div>` : ''}</div>
  ${A.sec('Trip hisaab')}
  <div class="cd l"><div class="ln"><span>Freight</span><span class="am">${A.money(t.freight)}</span></div>${lines || '<div class="ln"><span class="mu">No expenses yet</span><span></span></div>'}
    <div class="ln t"><span>Trip profit</span><span class="am ${p.profit < 0 ? 'neg' : 'pos'}">${A.money(p.profit)}</span></div></div>
  <div class="cd l"><div class="ln"><span>Received from party</span><span class="am">${A.money(p.received)}</span></div>
    <div class="ln t"><span>${p.due > 0 ? 'Still to collect' : 'Fully received'}</span><span class="am ${p.due > 0 ? 'neg' : 'pos'}">${A.money(p.due)}</span></div></div>
  <div class="grid2"><button class="btn" type="button" ${go(['expForm', '', { tripId: t.id, truckId: t.truckId, driverId: t.driverId }])}>${A.ic('fuel')} Add expense${A.guIn('Expense')}</button><button class="btn" type="button" ${go(['recForm', '', { partyId: t.partyId, tripId: t.id }])}>${A.ic('in')} Received${A.guIn('Received')}</button></div>
  ${p.exps.length ? A.sec(`Expenses (${p.exps.length})`) + `<div class="cd l">${p.exps.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(e => A.expRow(e)).join('')}</div>` : ''}
  ${recs.length || t.advance ? A.sec('Money received') + `<div class="cd l">${t.advance ? A.row({ icon: 'in', title: 'Advance at booking', sub: A.fdate(t.date), right: A.money(t.advance), to: ['tripForm', t.id] }) : ''}${recs.map(A.recRow).join('')}</div>` : ''}
  ${A.sec('Bilty and POD photos')}<div class="cd">${A.thumbs(t.files) || '<p class="note">No photos yet.</p>'}<button class="photo" type="button" id="addph" style="margin-top:10px;width:100%">${A.ic('cam')} Add bilty or POD photo</button></div>
  ${t.notes ? `<div class="cd"><small class="mu">Notes</small><p style="margin:4px 0 0">${esc(t.notes)}</p></div>` : ''}
  ${bottom ? `<div class="bar">${bottom}</div><div style="height:64px"></div>` : ''}`;
  $('#app').innerHTML = html;
  const dv = $('#deliver'); if (dv) dv.onclick = () => { t.status = 'Delivered'; t.deliveredOn = A.today(); A.put('trips', t); A.toast('Marked as delivered'); A.render(); };
  $('#addph').onclick = () => A.pickFiles(ids => { t.files = (t.files || []).concat(ids); A.put('trips', t); A.toast('Photo saved to this trip'); A.render(); });
  $('#tshare').onclick = () => A.share(A.tripText(t));
};
A.tripText = t => { const co = A.S.settings.company, p = C.trip(t);
  return [co.name, co.gstin ? 'GSTIN ' + co.gstin : '', '', `Trip: ${t.from} → ${t.to}`, t.lrNo ? 'Bilty no.: ' + t.lrNo : '', 'Date: ' + A.fdate(t.date), 'Truck: ' + A.truckLabel(t), t.goods ? 'Goods: ' + [t.goods, t.weight].filter(Boolean).join(', ') : '',
    '', 'Freight: ' + A.money(t.freight), p.received ? 'Received: ' + A.money(p.received) : '', p.due ? 'Balance due: ' + A.money(p.due) : 'Fully paid', co.phone ? '\nContact: ' + co.owner + ' ' + co.phone : ''].filter((x, i, a) => x || (a[i - 1] && i < a.length - 1)).join('\n'); };
A.paidLabel = e => e.paidBy === 'Driver' ? ((A.name('drivers', e.driverId) || 'Driver').split(' ')[0] + ' paid') : e.paidBy;
A.expRow = (e, showTruck) => A.row({ icon: A.typeIcon(e.type), title: esc(e.type) + (e.litres ? ` · ${A.litres(e.litres)} L` : ''), sub: esc([A.sdate(e.date), showTruck && e.truckId ? A.name('trucks', e.truckId) : '', A.paidLabel(e)].filter(Boolean).join(' · ')), right: A.money(e.amount), to: ['expForm', e.id] });
A.recRow = r => A.row({ icon: 'in', title: esc(A.name('parties', r.partyId) || 'Money received'), sub: esc([A.sdate(r.date), r.mode].join(' · ')), right: A.money(r.amount), rightCls: 'pos', to: ['recForm', r.id] });
A.advRow = a => A.row({ icon: a.kind === 'Returned' ? 'in' : 'hand', title: esc({ Given: 'Advance given', Returned: 'Returned by driver', Paid: 'Paid to driver' }[a.kind] || 'Advance'), sub: esc([A.sdate(a.date), a.mode].join(' · ')), right: (a.kind === 'Returned' ? '− ' : '') + A.money(a.amount), to: ['advForm', a.id] });

/* ---------- MONEY ---------- */
A.views.money = () => {
  A.title('Money'); const b = C.balances();
  const parties = A.all('parties').map(p => [p, C.party(p.id)]).filter(x => x[1].due > 0).sort((a, b) => b[1].due - a[1].due);
  const drivers = A.all('drivers').map(d => [d, C.driver(d.id)]).filter(x => x[1].balance !== 0).sort((a, b) => Math.abs(b[1].balance) - Math.abs(a[1].balance));
  const pRow = ([p, P]) => { const age = P.oldest ? A.days(P.oldest.date) : 0; return A.row({ title: esc(p.name), sub: P.open.length ? `${P.open.length} trip${P.open.length > 1 ? 's' : ''} · ${age} days` : 'Earlier balance', right: A.money(P.due), rightCls: age > 30 ? 'neg' : '', to: ['party', p.id] }); };
  return `<div class="grid2"><button type="button" class="cd" style="text-align:left" id="setbal"><span class="mu">Cash in hand${A.guBelow('Cash in hand')}</span><span class="am" style="font-size:20px;display:block">${A.money(b.cash)}</span></button>
    <button type="button" class="cd" style="text-align:left" id="setbal2"><span class="mu">Bank and UPI${A.guBelow('Bank and UPI')}</span><span class="am" style="font-size:20px;display:block">${A.money(b.bank)}</span></button></div>
  ${A.sec('To collect from parties · ' + A.money(C.toCollect()), A.secLink('All parties', ['parties']))}
  <div class="cd l">${parties.length ? parties.slice(0, 4).map(pRow).join('') : '<p class="note" style="padding:12px 0">Nothing to collect. Every party has paid.</p>'}</div>
  ${A.sec('Drivers', A.secLink('All drivers', ['drivers']))}
  <div class="cd l">${drivers.length ? drivers.slice(0, 4).map(([d, D]) => A.row({ title: esc(d.name), sub: D.balance > 0 ? 'Has from advance' : 'You owe him', right: A.money(Math.abs(D.balance)), rightCls: D.balance < 0 ? 'neg' : '', to: ['driver', d.id] })).join('') : '<p class="note" style="padding:12px 0">No money with drivers.</p>'}</div>
  <div class="grid2"><button class="btn" type="button" ${go(['recForm'])}>${A.ic('in')} Received</button><button class="btn" type="button" ${go(['advForm'])}>${A.ic('hand')} Advance</button></div>
  <div class="cd l">${A.row({ icon: 'list', title: 'All expenses', sub: 'Diesel, toll, repairs and more', to: ['expenses'] })}${A.row({ icon: 'chart', title: 'Reports', sub: 'Profit, trips, trucks, parties', to: ['reports'] })}</div>`;
};
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#setbal,#setbal2'); if (!b) return; const s = A.S.settings;
  A.ask('Starting balances', `<p class="note">Enter what you had on the day you started using Yaana. Entries after that are added and taken away automatically.</p><div class="fl"><label for="oc">Cash in hand ₹</label><input class="in" id="oc" name="c" inputmode="decimal" value="${A.inVal(s.openingCash)}"></div><div class="fl"><label for="ob">Bank and UPI ₹</label><input class="in" id="ob" name="b" inputmode="decimal" value="${A.inVal(s.openingBank)}"></div>`, fd => { s.openingCash = A.toPaise(fd.c); s.openingBank = A.toPaise(fd.b); A.saveNow(); A.render(); }); });

/* ---------- PARTIES ---------- */
A.views.parties = () => {
  A.title('Parties'); A.hact(`<button class="hbtn" type="button" ${go(['partyForm'])}>${A.ic('plus')} Add</button>`);
  const list = A.all('parties').map(p => [p, C.party(p.id)]).sort((a, b) => b[1].due - a[1].due || a[0].name.localeCompare(b[0].name));
  return list.length ? `<div class="cd l">${list.map(([p, P]) => A.row({ icon: 'people', title: esc(p.name), sub: esc(p.mobile || (P.open.length ? P.open.length + ' unpaid trips' : 'No dues')), right: P.due ? A.money(P.due) : '', rightCls: P.due > 0 ? 'neg' : 'pos', to: ['party', p.id] })).join('')}</div>`
    : A.empty('people', 'No parties yet. A party is who you carry goods for and who pays the freight.', `<button class="btn p" type="button" ${go(['partyForm'])}>${A.ic('plus')} Add party</button>`);
};
A.views.party = id => {
  const p = A.get('parties', id); if (!p) return A.empty('people', 'This party was deleted.');
  const P = C.party(id); A.title(p.name); A.hact(`<button class="ib" type="button" aria-label="Edit party" ${go(['partyForm', id])}>${A.ic('edit')}</button>`);
  const trips = A.all('trips').filter(t => t.partyId === id).sort((a, b) => (b.date || '').localeCompare(a.date || '')), recs = A.all('receipts').filter(r => r.partyId === id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const stmt = () => [p.name, '', ...trips.slice().reverse().map(t => `${A.fdate(t.date)}  ${t.from} → ${t.to}  ${A.money(t.freight)}${C.trip(t).due ? '  (due ' + A.money(C.trip(t).due) + ')' : ''}`), '', `Total due: ${A.money(P.due)}`, A.S.settings.company.name].join('\n');
  setTimeout(() => { const s = $('#pshare'); if (s) s.onclick = () => A.share(stmt()); });
  return `<div class="cd"><span class="mu">${P.due >= 0 ? 'To collect' : 'Paid in advance'}</span><span class="am ${P.due > 0 ? 'neg' : 'pos'}" style="font-size:28px;display:block">${A.money(Math.abs(P.due))}</span>${p.gstin ? `<p class="note">GSTIN ${esc(p.gstin)}</p>` : ''}</div>
  <div class="acts"><button class="btn p" type="button" ${go(['recForm', '', { partyId: id }])}>${A.ic('in')} Received</button>${A.call(p.mobile)}<button class="btn" type="button" id="pshare">${A.ic('share')} Statement</button></div>
  ${A.sec(`Trips (${trips.length})`, A.secLink('New trip', ['tripForm', '', { partyId: id }]))}${trips.length ? trips.map(A.tripCard).join('') : A.empty('route', 'No trips for this party yet.')}
  ${recs.length ? A.sec('Money received') + `<div class="cd l">${recs.map(A.recRow).join('')}</div>` : ''}`;
};

/* ---------- DRIVERS ---------- */
A.views.drivers = () => {
  A.title('Drivers'); A.hact(`<button class="hbtn" type="button" ${go(['driverForm'])}>${A.ic('plus')} Add</button>`);
  const list = A.all('drivers').slice().sort((a, b) => a.name.localeCompare(b.name));
  return list.length ? `<div class="cd l">${list.map(d => { const D = C.driver(d.id); return A.row({ icon: 'user', title: esc(d.name), sub: D.balance > 0 ? 'Has from advance' : D.balance < 0 ? 'You owe him' : esc(d.mobile || 'Settled'), right: D.balance ? A.money(Math.abs(D.balance)) : '', rightCls: D.balance < 0 ? 'neg' : '', to: ['driver', d.id] }); }).join('')}</div>`
    : A.empty('user', 'No drivers yet.', `<button class="btn p" type="button" ${go(['driverForm'])}>${A.ic('plus')} Add driver</button>`);
};
A.views.driver = id => {
  const d = A.get('drivers', id); if (!d) return A.empty('user', 'This driver was deleted.');
  const D = C.driver(id); A.title(d.name); A.hact(`<button class="ib" type="button" aria-label="Edit driver" ${go(['driverForm', id])}>${A.ic('edit')}</button>`);
  const hist = A.all('advances').filter(a => a.driverId === id).map(a => ({ d: a.date, h: A.advRow(a) })).concat(A.all('expenses').filter(e => e.paidBy === 'Driver' && e.driverId === id).map(e => ({ d: e.date, h: A.expRow(e) }))).sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  const lic = d.licenceExpiry ? A.days(A.today(), d.licenceExpiry) : null;
  return `<div class="cd"><span class="mu">${D.balance > 0 ? 'Has from advance' : D.balance < 0 ? 'You owe him' : 'All settled'}</span><span class="am ${D.balance < 0 ? 'neg' : ''}" style="font-size:28px;display:block">${A.money(Math.abs(D.balance))}</span>
    <p class="note">Given ${A.money(D.given)} · spent ${A.money(D.spent)} · returned ${A.money(D.returned)}</p>${lic != null ? `<p class="note ${lic <= 30 ? 'neg' : ''}">Licence ${lic < 0 ? 'expired' : 'valid till'} ${A.fdate(d.licenceExpiry)}</p>` : ''}</div>
  <div class="acts"><button class="btn p" type="button" ${go(['advForm', '', { driverId: id, kind: 'Given' }])}>${A.ic('hand')} Give advance</button>
    ${D.balance > 0 ? `<button class="btn" type="button" ${go(['advForm', '', { driverId: id, kind: 'Returned', amount: D.balance }])}>${A.ic('in')} Got money back</button>` : ''}
    ${D.balance < 0 ? `<button class="btn" type="button" ${go(['advForm', '', { driverId: id, kind: 'Paid', amount: -D.balance }])}>${A.ic('out')} Pay him ${A.money(-D.balance)}</button>` : ''}${A.call(d.mobile)}</div>
  ${A.sec('History')}${hist.length ? `<div class="cd l">${hist.map(x => x.h).join('')}</div>` : A.empty('history', 'No advances or driver expenses yet.')}`;
};

/* ---------- TRUCKS ---------- */
const paperPill = (k, p) => p.left == null ? '' : p.left < 0 ? `<span class="pill r">${k}: expired</span>` : p.left <= 30 ? `<span class="pill ${p.left <= 7 ? 'r' : 'a'}">${k}: ${p.left} days</span>` : `<span class="pill n">${k} ok</span>`;
const paperTag = p => p.left == null ? '<span class="pill a">Add</span>' : p.left < 0 ? '<span class="pill r">Expired</span>' : p.left <= 30 ? `<span class="pill ${p.left <= 7 ? 'r' : 'a'}">${p.left} days</span>` : '<span class="pill n">OK</span>';
A.views.trucks = () => {
  A.title('Trucks'); A.hact(`<button class="ib" type="button" aria-label="Add truck" ${go(['truckForm'])}>${A.ic('plus')}</button>`);
  const ts = A.all('trucks').filter(t => !t.sold);
  if (!ts.length) return A.empty('truck', 'No trucks yet. Add your trucks to track their trips, diesel and papers.', `<button class="btn p" type="button" ${go(['truckForm'])}>${A.ic('plus')} Add truck</button>`);
  return ts.map(t => { const m = C.truck(t.id, A.monthStart(), A.today()), mil = C.mileage(t.id);
    const ps = A.PAPERS.map(k => [k, C.paper(t, k)]).filter(x => x[1].left != null).sort((a, b) => a[1].left - b[1].left);
    const missing = A.PAPERS.length - ps.length;
    const pills = ps.filter(x => x[1].left <= 30).map(x => paperPill(...x)).join('') + (ps.some(x => x[1].left <= 30) ? '' : ps.length ? '<span class="pill n">Papers ok</span>' : '') + (missing ? `<span class="pill a">${missing} paper${missing > 1 ? 's' : ''} not added</span>` : '');
    return `<button type="button" class="cd" style="text-align:left;width:100%;display:flex;flex-direction:column;gap:10px" ${go(['truck', t.id])}>
      <span style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="plate">${esc(A.plate(t.reg))}</span><span class="mu">${esc(t.model || '')}</span></span>
      <span class="grid2"><span><span class="mu" style="display:block">Profit this month</span><span class="am ${m.profit < 0 ? 'neg' : ''}">${A.money(m.profit)}</span></span><span><span class="mu" style="display:block">Mileage</span><span class="am">${mil ? A.num(mil, 1) + ' km/l' : '—'}</span></span></span>
      <span class="pps">${pills}</span></button>`; }).join('') + '<p class="note">Tap a truck for its papers, trips and expenses. Paper dates create the alerts.</p>';
};
A.views.truck = id => {
  const t = A.get('trucks', id); if (!t) return A.empty('truck', 'This truck was deleted.');
  A.title(A.plate(t.reg)); A.hact(`<button class="ib" type="button" aria-label="Edit truck" ${go(['truckForm', id])}>${A.ic('edit')}</button>`);
  const m = C.truck(id, A.monthStart(), A.today()), mil = C.mileage(id), run = C.runningTrip(id);
  const trips = A.all('trips').filter(x => x.truckId === id).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
  const exps = A.all('expenses').filter(e => e.truckId === id).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 6);
  return `<div class="cd kv"><div><small>Model</small><b>${esc(t.model || '—')}</b></div><div><small>Driver</small><b>${esc(A.name('drivers', t.driverId) || '—')}</b></div>
    <div><small>Profit this month</small><b class="am ${m.profit < 0 ? 'neg' : ''}">${A.money(m.profit)}</b></div><div><small>Mileage</small><b class="am">${mil ? A.num(mil, 1) + ' km/l' : '—'}</b></div></div>
  ${run ? A.sec('On the way now') + A.tripCard(run) : ''}
  ${A.sec('Papers')}<div class="cd l">${A.PAPERS.map(k => { const p = C.paper(t, k); return A.row({ icon: 'doc', level: p.left != null && p.left <= 7 ? 'bad' : p.left != null && p.left <= 30 ? 'warn' : '', title: k, sub: p.expiry ? 'Valid till ' + A.fdate(p.expiry) : 'Tap to add the date and a photo', extra: paperTag(p), to: ['paper', id, k] }); }).join('')}</div>
  ${A.sec('Recent trips', A.secLink('New trip', ['tripForm', '', { truckId: id }]))}${trips.length ? trips.map(A.tripCard).join('') : A.empty('route', 'No trips yet.')}
  ${A.sec('Recent expenses', A.secLink('Add', ['expForm', '', { truckId: id }]))}${exps.length ? `<div class="cd l">${exps.map(e => A.expRow(e)).join('')}</div>` : A.empty('fuel', 'No expenses yet.')}`;
};

/* ---------- ALERTS ---------- */
A.views.alerts = () => {
  A.title('Alerts'); const all = C.alerts(), seen = A.S.settings.seen;
  if (!A._alertsNew || A._alertsAt !== A.stack.length) { A._alertsNew = new Set(all.filter(a => !seen[a.id]).map(a => a.id)); A._alertsAt = A.stack.length; }
  // opening this page clears the red number on the bell
  all.forEach(a => seen[a.id] = 1); Object.keys(seen).forEach(k => { if (!all.some(a => a.id === k)) delete seen[k]; }); A.saveNow();
  const nw = all.filter(a => A._alertsNew.has(a.id)), old = all.filter(a => !A._alertsNew.has(a.id));
  if (nw.length) A.hact(`<button class="hbtn" type="button" onclick="App._alertsNew=new Set();App.render()">Mark all read</button>`);
  if (!all.length) return A.empty('check', 'All good. Nothing needs attention right now.');
  return `${nw.length ? A.sec('New · ' + nw.length) + `<div class="cd l">${nw.map(a => alertRow(a, true)).join('')}</div>` : ''}
  ${old.length ? A.sec(nw.length ? 'Seen earlier' : 'Still to sort out') + `<div class="cd l">${old.map(a => alertRow(a)).join('')}</div>` : ''}
  <p class="note">Papers and licences show here 30 days before they end. Party dues show after 30 days. An alert goes away once it is sorted out.</p>`;
};
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#bell')) { A._alertsNew = null; A.nav('alerts'); } });

/* ---------- EXPENSES ---------- */
A.expMonth = 0;
A.views.expenses = () => {
  A.title('Expenses'); A.hact(`<button class="hbtn" type="button" ${go(['expForm'])}>${A.ic('plus')} Add</button>`);
  const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - A.expMonth); const from = A.iso(d), to = A.iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));
  const list = A.all('expenses').filter(e => e.date >= from && e.date <= to).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return `<div class="cd" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px"><button class="ib" type="button" aria-label="Previous month" onclick="App.expMonth++;App.render()">${A.ic('back')}</button><b>${A.MONTHS[d.getMonth()]} ${d.getFullYear()} · ${A.money(A.sum(list, e => e.amount))}</b><button class="ib" type="button" aria-label="Next month" ${A.expMonth ? '' : 'disabled'} onclick="App.expMonth=Math.max(0,App.expMonth-1);App.render()">${A.ic('chev')}</button></div>
  ${list.length ? `<div class="cd l">${list.map(e => A.expRow(e, true)).join('')}</div>` : A.empty('fuel', 'No expenses in this month.')}`;
};
})();
