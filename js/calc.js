/* Yaana 3 sums. Everything is worked out from the entries; nothing is stored twice.
   Profit = freight of trips − expenses. Party dues = opening + freight − advance − money received.
   Money received without a trip is applied to the oldest unpaid trips first. */
'use strict';
(function () {
const A = App, C = A.calc = {};
let memo = { rev: -1 };
const cache = (k, f) => { if (memo.rev !== A.rev || A.S !== memo.S) memo = { rev: A.rev, S: A.S }; if (!(k in memo)) memo[k] = f(); return memo[k]; };
const inRange = (d, from, to) => (!from || d >= from) && (!to || d <= to);

/* trips */
C.tripExp = id => A.all('expenses').filter(e => e.tripId === id);
C.dues = () => cache('dues', () => {
  const trip = {}, party = {};
  const linked = {}; A.all('receipts').forEach(r => { if (r.tripId && A.get('trips', r.tripId)) linked[r.tripId] = (linked[r.tripId] || 0) + (r.amount || 0); });
  A.all('trips').forEach(t => { trip[t.id] = { received: (t.advance || 0) + (linked[t.id] || 0) }; trip[t.id].due = Math.max(0, (t.freight || 0) - trip[t.id].received); });
  A.all('parties').forEach(p => {
    const ts = A.all('trips').filter(t => t.partyId === p.id).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    let free = A.sum(A.all('receipts').filter(r => r.partyId === p.id && !(r.tripId && A.get('trips', r.tripId))), r => r.amount);
    ts.forEach(t => { const over = trip[t.id].received - (t.freight || 0); if (over > 0) free += over; });
    let opening = Math.max(0, p.opening || 0); const take0 = Math.min(free, opening); opening -= take0; free -= take0;
    ts.forEach(t => { const take = Math.min(free, trip[t.id].due); trip[t.id].due -= take; trip[t.id].received += take; free -= take; });
    const total = (p.opening || 0) + A.sum(ts, t => t.freight) - A.sum(ts, t => t.advance) - A.sum(A.all('receipts').filter(r => r.partyId === p.id), r => r.amount);
    const open = ts.filter(t => trip[t.id].due > 0);
    party[p.id] = { due: total, openingLeft: opening, open, oldest: open[0] || null };
  });
  return { trip, party };
});
C.trip = t => {
  const exps = C.tripExp(t.id), spent = A.sum(exps, e => e.amount), d = C.dues().trip[t.id] || { received: 0, due: 0 };
  const byType = {}; exps.forEach(e => byType[e.type] = (byType[e.type] || 0) + (e.amount || 0));
  return { exps, spent, byType, profit: (t.freight || 0) - spent, received: d.received, due: d.due };
};
C.party = id => C.dues().party[id] || { due: 0, open: [], oldest: null, openingLeft: 0 };
C.toCollect = () => A.sum(A.all('parties'), p => Math.max(0, C.party(p.id).due));

/* drivers: positive balance = money the driver still holds; negative = you owe him */
C.driver = id => {
  const adv = A.all('advances').filter(a => a.driverId === id);
  const given = A.sum(adv.filter(a => a.kind !== 'Returned'), a => a.amount), returned = A.sum(adv.filter(a => a.kind === 'Returned'), a => a.amount);
  const spent = A.sum(A.all('expenses').filter(e => e.paidBy === 'Driver' && e.driverId === id), e => e.amount);
  return { given, returned, spent, balance: given - returned - spent };
};

/* cash in hand and bank / UPI */
C.balances = () => cache('bal', () => {
  const s = A.S.settings; let cash = s.openingCash || 0, bank = s.openingBank || 0;
  const add = (mode, v) => { if (mode === 'Cash') cash += v; else bank += v; };
  A.all('receipts').forEach(r => add(r.mode, r.amount || 0));
  A.all('trips').forEach(t => { if (t.advance) add(t.advanceMode || 'Cash', t.advance); });
  A.all('expenses').forEach(e => { if (e.paidBy === 'Cash') cash -= e.amount || 0; else if (e.paidBy === 'UPI / bank') bank -= e.amount || 0; });
  A.all('advances').forEach(a => add(a.mode, a.kind === 'Returned' ? (a.amount || 0) : -(a.amount || 0)));
  return { cash, bank };
});

/* profit for a period */
C.period = (from, to) => {
  const trips = A.all('trips').filter(t => inRange(t.date || '', from, to)), exps = A.all('expenses').filter(e => inRange(e.date || '', from, to));
  const earned = A.sum(trips, t => t.freight), spent = A.sum(exps, e => e.amount);
  return { trips, exps, earned, spent, profit: earned - spent };
};
C.truck = (id, from, to) => {
  const trips = A.all('trips').filter(t => t.truckId === id && inRange(t.date || '', from, to)), exps = A.all('expenses').filter(e => e.truckId === id && inRange(e.date || '', from, to));
  const earned = A.sum(trips, t => t.freight), spent = A.sum(exps, e => e.amount);
  return { trips, exps, earned, spent, profit: earned - spent };
};
C.mileage = id => {
  const fills = A.all('expenses').filter(e => e.truckId === id && e.type === 'Diesel' && +e.km > 0 && +e.litres > 0).sort((a, b) => +a.km - +b.km);
  if (fills.length < 2) return null;
  const dist = +fills[fills.length - 1].km - +fills[0].km, l = A.sum(fills.slice(1), f => +f.litres);
  return dist > 0 && l > 0 ? dist / l : null;
};
C.runningTrip = truckId => A.all('trips').filter(t => t.truckId === truckId && t.status !== 'Delivered').sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0] || null;

/* papers and alerts */
C.paper = (truck, type) => { const p = (truck.papers || {})[type]; return p && p.expiry ? { expiry: p.expiry, left: A.days(A.today(), p.expiry), files: p.files || [] } : { expiry: '', left: null, files: (p && p.files) || [] }; };
C.alerts = () => cache('alerts', () => {
  const out = [], T = A.today();
  A.all('trucks').filter(t => !t.sold).forEach(t => A.PAPERS.forEach(k => {
    const p = C.paper(t, k); if (p.left == null || p.left > 30) return;
    out.push({ id: `p:${t.id}:${k}:${p.expiry}`, icon: 'doc', level: p.left <= 7 ? 'bad' : 'warn', sort: p.left,
      title: p.left < 0 ? `${k} expired ${-p.left} day${p.left === -1 ? '' : 's'} ago` : p.left === 0 ? `${k} ends today` : `${k} ends in ${p.left} day${p.left === 1 ? '' : 's'}`,
      sub: `${A.plate(t.reg)} · ${A.sdate(p.expiry)}`, go: ['paper', t.id, k] });
  }));
  A.all('drivers').forEach(d => { if (!d.licenceExpiry) return; const n = A.days(T, d.licenceExpiry); if (n > 30) return;
    out.push({ id: `l:${d.id}:${d.licenceExpiry}`, icon: 'user', level: n <= 7 ? 'bad' : 'warn', sort: n, title: n < 0 ? `${d.name}’s licence has expired` : `${d.name}’s licence ends in ${n} day${n === 1 ? '' : 's'}`, sub: 'Ends ' + A.fdate(d.licenceExpiry), go: ['driver', d.id] }); });
  A.all('parties').forEach(p => { const P = C.party(p.id); const o = P.oldest; if (!o || P.due <= 0) return; const age = A.days(o.date, T); if (age <= 30) return;
    out.push({ id: `d:${p.id}:${o.id}`, icon: 'money', level: 'warn', sort: 100 - age / 10, title: `${p.name}: ${A.money(P.due)} unpaid`, sub: `Oldest trip ${A.sdate(o.date)} · ${age} days`, go: ['party', p.id] }); });
  return out.sort((a, b) => a.sort - b.sort);
});
C.unseen = () => C.alerts().filter(a => !A.S.settings.seen[a.id]);
})();
