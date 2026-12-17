/* Yaana 3 sample business for trying the app. */
'use strict';
(function () {
const A = App;
A.demo = { load() {
  const d = n => A.addDays(A.today(), n), P = r => Math.round(r * 100), S = A.S;
  const dr = [['Mahesh Chauhan', '9825012345', d(200)], ['Ramesh Patel', '9824098765', d(16)], ['Suresh Yadav', '9898011122', d(400)]].map(([name, mobile, licenceExpiry]) => A.put('drivers', { name, mobile, licenceExpiry }));
  const tk = [['GJ05CD5678', 'Tata 1618', 0, { Insurance: d(6), PUC: d(120), Fitness: d(300), Permit: d(500), 'Road tax': d(700), RC: '' }],
    ['GJ15AT2211', 'Ashok Leyland 2518', 1, { Insurance: d(210), PUC: d(18), Fitness: d(90), Permit: d(400) }],
    ['GJ01KT9087', 'Eicher Pro 3015', 2, { Insurance: d(330), PUC: d(150), Fitness: d(600), Permit: d(250), 'Road tax': d(900) }]]
    .map(([reg, model, i, pp]) => { const papers = {}; Object.entries(pp).forEach(([k, v]) => papers[k] = { expiry: v, files: [] }); return A.put('trucks', { reg: A.plate(reg), model, driverId: dr[i].id, papers }); });
  const pt = [['Gujarat Textiles Pvt Ltd', '9876500011'], ['Patel Textiles', '9876500022'], ['Shiv Chemicals', '9876500033'], ['Krishna Fabrics', '9876500044']].map(([name, mobile]) => A.put('parties', { name, mobile, gstin: '', opening: 0 }));
  const trip = (ti, pi, from, to, day, freight, status, extra) => A.put('trips', Object.assign({ truckId: tk[ti].id, driverId: tk[ti].driverId, partyId: pt[pi].id, from, to, date: d(day), freight: P(freight), lrNo: 'LR-' + (1400 + Math.abs(day)), goods: 'Cloth bales', weight: '15 tonne', advance: 0, advanceMode: 'Cash', notes: '', status, deliveredOn: status === 'Delivered' ? d(day + 3) : '', files: [] }, extra || {}));
  const T = [trip(0, 3, 'Surat', 'Mumbai', -40, 32000, 'Delivered'), trip(2, 1, 'Ahmedabad', 'Jaipur', -38, 58000, 'Delivered'), trip(1, 2, 'Vapi', 'Indore', -30, 41000, 'Delivered'),
    trip(0, 0, 'Surat', 'Ludhiana', -24, 96000, 'Delivered'), trip(2, 3, 'Surat', 'Kolkata', -15, 88000, 'Delivered'), trip(1, 2, 'Vapi', 'Pune', -5, 46000, 'On the way', { goods: 'Chemical drums' }),
    trip(0, 0, 'Surat', 'Delhi', -3, 118000, 'On the way', { advance: P(20000), advanceMode: 'UPI / bank' })];
  const exp = (ti, trip, type, amt, day, paidBy, extra) => A.put('expenses', Object.assign({ type, amount: P(amt), truckId: tk[ti].id, tripId: trip ? trip.id : '', driverId: tk[ti].driverId, paidBy, litres: '', km: '', date: d(day), files: [], note: '' }, extra || {}));
  let km = [121000, 84500, 56200];
  T.forEach((t, i) => { const ti = tk.findIndex(x => x.id === t.truckId), base = A.days(A.today(), t.date), f = t.freight / 100, r = v => Math.round(v / 10) * 10;
    const d1 = r(f * .13), d2 = r(f * .10);
    km[ti] += 120; exp(ti, t, 'Diesel', d1, base, 'UPI / bank', { litres: Math.round(d1 / 92), km: km[ti] });
    km[ti] += Math.round(d1 / 92 * 3.6); exp(ti, t, 'Diesel', d2, base + 1, 'Driver', { litres: Math.round(d2 / 92), km: km[ti] });
    km[ti] += Math.round(d2 / 92 * 3.6);
    exp(ti, t, 'Toll', r(f * .045), base + 1, 'UPI / bank'); exp(ti, t, 'Bhatta', r(f * .02), base + 2, 'Driver');
    if (i % 3 === 0) exp(ti, t, 'Loading', 1200, base, 'Cash'); });
  exp(1, null, 'Repair', 8600, -12, 'Cash', { note: 'Clutch plate' }); exp(0, null, 'Salary', 18000, -16, 'UPI / bank'); exp(2, null, 'Tyre', 22500, -20, 'UPI / bank');
  const rec = (pi, t, amt, day, mode) => A.put('receipts', { partyId: pt[pi].id, tripId: t ? t.id : '', amount: P(amt), mode, date: d(day), note: '' });
  rec(3, T[0], 32000, -33, 'UPI / bank'); rec(2, T[2], 41000, -20, 'Cheque'); rec(0, T[3], 96000, -10, 'UPI / bank'); rec(3, T[4], 60000, -4, 'Cash');
  // advances: Mahesh keeps 4,200 with him, you owe Ramesh 1,500, Suresh is settled
  [[0, 4200, -26], [1, -1500, -6], [2, 0, -16]].forEach(([i, keep, day]) => { const spent = A.calc.driver(dr[i].id).spent, give = Math.max(0, spent + P(keep));
    A.put('advances', { driverId: dr[i].id, kind: 'Given', amount: give, mode: 'Cash', date: d(day), tripId: '' });
    const left = A.calc.driver(dr[i].id).balance - P(keep); if (left > 0) A.put('advances', { driverId: dr[i].id, kind: 'Returned', amount: left, mode: 'Cash', date: d(day + 4), tripId: '' }); else if (left < 0) A.put('advances', { driverId: dr[i].id, kind: 'Given', amount: -left, mode: 'Cash', date: d(day + 2), tripId: '' }); });
  S.settings.openingCash = P(150000); S.settings.openingBank = P(350000); S.settings.onboarded = true; S.settings.demo = true;
  if (!S.settings.company.name) S.settings.company.name = 'Shree Transport';
  A.saveNow(); A.tab('home'); A.toast('Sample data loaded. Explore freely.');
} };
})();
