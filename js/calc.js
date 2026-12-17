/* Calculations — one definition used everywhere (PRD section 21) */
'use strict';
(function () {
const A = App, c = A.calc = {};
const CLOSED = ['Closed', 'Cancelled / disputed'];
const DONE = ['Delivered', 'POD pending', 'POD received', 'Expense settlement pending', 'Customer invoice pending', 'Partially paid', 'Closed', 'Cancelled / disputed'];
c.CLOSED = CLOSED; c.DONE = DONE;
c.hiredMode = m => /Attached|Hired|Subcontracted/.test(m || ''); // someone else's truck: hire cost payable
c.noTruck = m => /Hired|Subcontracted/.test(m || ''); // not in your truck list
c.isActiveTrip = t => !DONE.includes(t.status) && t.status !== 'Draft';

/* money movement kinds */
const FROM_ONLY = ['Owner personal withdrawal', 'Loan EMI payment', 'Other payment', 'Refund paid'];
const TO_ONLY = ['Owner capital in', 'Loan received', 'Other income', 'Refund received'];
c.mkHasFrom = k => !TO_ONLY.includes(k);
c.mkHasTo = k => !FROM_ONLY.includes(k);

/* invoices */
c.invTaxable = r => (r.freight || 0) + (r.extra || 0) - (r.discount || 0);
c.invGst = r => r.gstMode === 'Forward charge' ? Math.round(c.invTaxable(r) * (parseFloat(r.gstRate) || 0) / 100) : 0;
c.invTotal = r => c.invTaxable(r) + c.invGst(r);
c.noteSign = n => /^Credit/.test(n.kind) ? -1 : 1;
c.invNotes = id => A.sum(A.all('creditNotes').filter(n => n.invoiceId === id), n => c.noteSign(n) * (n.amount || 0));
c.invPaid = id => A.sum(A.all('receipts').filter(r => r.invoiceId === id && r.chequeStatus !== 'Bounced'), r => (r.amount || 0) + (r.tds || 0));
c.invOutstanding = r => c.invTotal(r) + c.invNotes(r.id) - c.invPaid(r.id);
c.invDue = r => r.dueDate || A.addDays(r.date, (A.get('customers', r.customerId) || {}).creditDays || 0);
c.custOutstanding = id => {
  const cu = A.get('customers', id) || {};
  const inv = A.all('invoices').filter(i => i.customerId === id);
  const unalloc = A.sum(A.all('receipts').filter(r => r.customerId === id && !r.invoiceId && r.chequeStatus !== 'Bounced'), r => (r.amount || 0) + (r.tds || 0));
  const notesNoInv = A.sum(A.all('creditNotes').filter(n => n.customerId === id && !n.invoiceId), n => c.noteSign(n) * (n.amount || 0));
  return (cu.opening || 0) + A.sum(inv, c.invOutstanding) - unalloc + notesNoInv;
};
/* vendor side */
c.billTotal = b => (b.amount || 0) + (b.gstAmt || 0);
c.billPaid = id => A.sum(A.all('vendorPayments').filter(p => p.billId === id), p => (p.amount || 0) + (p.tds || 0));
c.billOutstanding = b => c.billTotal(b) - c.billPaid(b.id);
c.vendorPayable = id => {
  const v = A.get('vendors', id) || {};
  const bills = A.sum(A.all('vendorBills').filter(b => b.vendorId === id && b.approval !== 'Rejected'), c.billTotal);
  const credit = A.sum(A.all('expenses').filter(e => e.vendorId === id && e.status !== 'Rejected' && (e.payStatus === 'Unpaid' || e.paidBy === 'Vendor credit') && e.payStatus !== 'Paid'), e => e.amount || 0);
  const paid = A.sum(A.all('vendorPayments').filter(p => p.vendorId === id), p => (p.amount || 0) + (p.tds || 0));
  return (v.opening || 0) + bills + credit - paid;
};

/* expenses */
c.isApproved = e => e.status === 'Approved';
c.isPL = e => A.subInfo(e.catId, e.sub).pl;
c.expCountable = e => c.isApproved(e) && c.isPL(e);
c.expCashOut = e => e.status !== 'Rejected' && A.subInfo(e.catId, e.sub).cash && e.payStatus !== 'Unpaid';

/* trips */
c.tripFreight = t => t.freight || (t.rateType === 'Per tonne' ? Math.round((t.rate || 0) * (t.qty || 0)) : t.rateType === 'Per km' ? Math.round((t.rate || 0) * (t.plannedKm || 0)) : 0);
c.tripKm = t => (t.endOdo && t.startOdo && t.endOdo > t.startOdo) ? t.endOdo - t.startOdo : ((t.loadedKm || 0) + (t.emptyKm || 0)) || t.plannedKm || 0;
c.tripInvoices = id => A.all('invoices').filter(i => i.tripId === id);
c.trip = t => {
  const inv = c.tripInvoices(t.id);
  const billed = inv.length ? A.sum(inv, i => (i.freight || 0) - (i.discount || 0)) : c.tripFreight(t);
  const recov = A.sum(inv, i => i.extra || 0);
  const notes = A.sum(inv, i => c.invNotes(i.id));
  const revenue = billed + recov + notes;
  const exps = A.all('expenses').filter(e => e.tripId === t.id);
  const ok = exps.filter(c.expCountable), pending = exps.filter(e => e.status === 'Pending' || e.status === 'Clarification needed');
  const by = k => A.sum(ok.filter(e => A.catKind(e.catId) === k), e => e.amount);
  const bills = A.all('vendorBills').filter(b => b.tripId === t.id && b.approval !== 'Rejected');
  const hire = A.sum(bills.filter(b => b.kind === 'Hired truck charges'), b => b.amount || 0);
  const otherBills = A.sum(bills.filter(b => b.kind !== 'Hired truck charges'), b => b.amount || 0);
  const fuel = by('fuel'), toll = by('toll'), staff = by('staff'), cargo = by('cargo');
  const repairs = by('repair') + by('tyre');
  const total = A.sum(ok, e => e.amount);
  const other = total - fuel - toll - staff - cargo - repairs + otherBills + (t.commission || 0);
  const direct = total + hire + otherBills + (t.commission || 0);
  const km = c.tripKm(t);
  const received = A.sum(inv, i => c.invPaid(i.id)) + (t.advanceReceived || 0);
  const custOut = A.sum(inv, c.invOutstanding);
  const vendOut = A.sum(bills, c.billOutstanding);
  const cashOut = A.sum(exps.filter(c.expCashOut), e => e.amount) + A.sum(bills, b => c.billPaid(b.id));
  return { revenue, billed, recov, notes, fuel, toll, staff, cargo, repairs, hire, other, direct, contribution: revenue - direct, km, perKm: km ? (revenue - direct) / km : null, pending: A.sum(pending, e => e.amount), pendingCount: pending.length, received, custOut, vendOut, cashIn: received, cashOut, cashNet: received - cashOut, invoiced: inv.length > 0, exps };
};

/* driver advance balance: + means driver holds company money; − means company owes driver */
c.driver = (driverId, tripId) => {
  const adv = A.all('advances').filter(a => a.driverId === driverId && (!tripId || a.tripId === tripId));
  const k = n => A.sum(adv.filter(a => a.kind === n), a => a.amount);
  const exps = A.all('expenses').filter(e => e.driverId === driverId && (!tripId || e.tripId === tripId) && /^Driver/.test(e.paidBy || ''));
  const approved = exps.filter(c.isApproved);
  const spentAdv = A.sum(approved.filter(e => e.paidBy === 'Driver cash advance'), e => e.amount);
  const spentOwn = A.sum(approved.filter(e => e.paidBy !== 'Driver cash advance'), e => e.amount);
  const issued = k('Advance given'), returned = k('Cash returned by driver'), reimb = k('Reimbursement paid to driver'), salary = k('Recovered from salary');
  const balance = issued + reimb - returned - salary - spentAdv - spentOwn;
  const pend = exps.filter(e => e.status === 'Pending' || e.status === 'Clarification needed');
  return { issued, returned, reimb, salary, spentAdv, spentOwn, approvedTotal: spentAdv + spentOwn, balance, pending: A.sum(pend, e => e.amount), pendingCount: pend.length, disputed: exps.filter(e => e.status === 'Rejected').length };
};

/* accounts */
c.accBalance = (id, upto) => {
  const a = A.get('accounts', id); if (!a) return 0;
  const ok = d => !upto || (d || '') <= upto;
  let b = a.opening || 0;
  A.all('receipts').forEach(r => { if (r.accountId === id && ok(r.date) && r.chequeStatus !== 'Bounced') b += r.amount || 0; });
  A.all('moneyTx').forEach(m => { if (!ok(m.date) || m.chequeStatus === 'Bounced') return; if (m.toAcc === id && c.mkHasTo(m.kind)) b += m.amount || 0; if (m.fromAcc === id && c.mkHasFrom(m.kind)) b -= m.amount || 0; });
  A.all('expenses').forEach(e => { if (e.accountId === id && ok(e.date) && c.expCashOut(e) && !/Driver|Vendor credit/.test(e.paidBy || '')) b -= e.amount || 0; });
  A.all('vendorPayments').forEach(p => { if (p.accountId === id && ok(p.date)) b -= p.amount || 0; });
  A.all('advances').forEach(v => { if (v.accountId !== id || !ok(v.date)) return; if (v.kind === 'Advance given' || v.kind === 'Reimbursement paid to driver') b -= v.amount || 0; if (v.kind === 'Cash returned by driver') b += v.amount || 0; });
  A.all('taxRecords').forEach(t => { if (t.accountId === id && ok(t.date)) b -= t.amount || 0; });
  return b;
};
c.accLedger = id => {
  const L = []; const add = (date, text, inn, out, src) => L.push({ date, text, inn, out, src });
  A.all('receipts').forEach(r => r.accountId === id && add(r.date, 'Received · ' + A.refLabel('customers', r.customerId), r.amount, 0, ['receipts', r.id]));
  A.all('moneyTx').forEach(m => { if (m.toAcc === id && c.mkHasTo(m.kind)) add(m.date, m.kind + (m.fromAcc ? ' from ' + A.refLabel('accounts', m.fromAcc) : ''), m.amount, 0, ['moneyTx', m.id]); if (m.fromAcc === id && c.mkHasFrom(m.kind)) add(m.date, m.kind + (m.toAcc ? ' to ' + A.refLabel('accounts', m.toAcc) : ''), 0, m.amount, ['moneyTx', m.id]); });
  A.all('expenses').forEach(e => e.accountId === id && c.expCashOut(e) && !/Driver|Vendor credit/.test(e.paidBy || '') && add(e.date, A.schemas.expenses.label(e), 0, e.amount, ['expenses', e.id]));
  A.all('vendorPayments').forEach(p => p.accountId === id && add(p.date, 'Paid · ' + A.refLabel('vendors', p.vendorId), 0, p.amount, ['vendorPayments', p.id]));
  A.all('advances').forEach(v => { if (v.accountId !== id) return; const out = v.kind === 'Advance given' || v.kind === 'Reimbursement paid to driver'; add(v.date, v.kind + ' · ' + A.refLabel('drivers', v.driverId), out ? 0 : v.amount, out ? v.amount : 0, ['advances', v.id]); });
  A.all('taxRecords').forEach(t => t.accountId === id && add(t.date, t.kind, 0, t.amount, ['taxRecords', t.id]));
  L.sort((x, y) => (x.date || '').localeCompare(y.date || ''));
  let run = (A.get('accounts', id) || {}).opening || 0; L.forEach(r => { run += (r.inn || 0) - (r.out || 0); r.bal = run; });
  return L;
};

/* fleet */
c.currentOdo = vid => {
  const v = A.get('vehicles', vid) || {}; let m = v.odo || 0;
  A.all('expenses').forEach(e => { if (e.vehicleId === vid && e.odo > m) m = e.odo; });
  A.all('trips').forEach(t => { if (t.vehicleId === vid && t.endOdo > m) m = t.endOdo; });
  A.all('workOrders').forEach(w => { if (w.vehicleId === vid && w.odo > m) m = w.odo; });
  return m;
};
c.fuelEntries = vid => A.all('expenses').filter(e => e.vehicleId === vid && A.catKind(e.catId) === 'fuel' && e.qty > 0 && /Diesel|Petrol|CNG|LNG|Electric/.test(e.sub || '') && e.status !== 'Rejected').sort((a, b) => (a.odo || 0) - (b.odo || 0) || (a.date || '').localeCompare(b.date || ''));
c.mileage = vid => {
  const F = c.fuelEntries(vid), v = A.get('vehicles', vid) || {}; const flags = [];
  let prevOdo = null; const seen = {};
  F.forEach(e => {
    if (!e.odo) flags.push({ e, msg: 'Missing odometer' });
    else if (prevOdo != null && e.odo < prevOdo) flags.push({ e, msg: 'Odometer went down' });
    else if (prevOdo != null && e.odo - prevOdo > 3000) flags.push({ e, msg: 'Very long distance between fills' });
    const key = e.date + '|' + e.amount; if (seen[key]) flags.push({ e, msg: 'Possible duplicate fuel entry' }); seen[key] = 1;
    if (e.odo) prevOdo = e.odo;
  });
  // full-tank to full-tank
  const segs = []; let last = null, litres = 0;
  F.filter(e => e.odo).forEach(e => {
    if (last) litres += e.qty || 0;
    if (e.fullTank) { if (last && e.odo > last.odo && litres > 0) segs.push({ from: last, to: e, km: e.odo - last.odo, litres, kmpl: (e.odo - last.odo) / litres }); last = e; litres = 0; }
  });
  const km = A.sum(segs, s => s.km), lit = A.sum(segs, s => s.litres);
  let avg = lit ? km / lit : null, method = 'Full tank to full tank';
  if (A.S.settings.mileageMethod === 'period' || (!segs.length && F.length > 1)) {
    const w = F.filter(e => e.odo); if (w.length > 1) { const L2 = A.sum(w.slice(1), e => e.qty || 0); if (L2) { avg = (w[w.length - 1].odo - w[0].odo) / L2; method = 'Period estimate (first to last reading)'; } }
  }
  const learned = segs.length >= 3 ? segs.slice(0, 3).map(x => x.kmpl).sort((a, b) => a - b)[1] : null; const exp = v.expKmpl || learned; const pct = A.S.settings.fuelAlertPct || 15;
  segs.forEach(s => { if (exp && Math.abs(s.kmpl - exp) / exp * 100 > pct) flags.push({ e: s.to, msg: (s.kmpl < exp ? 'Low' : 'High') + ' mileage ' + A.num(s.kmpl, 2) + ' vs expected ' + exp }); });
  return { avg, method, segs, flags, expected: exp, learned: !v.expKmpl && !!learned, litres: A.sum(F, e => e.qty || 0), cost: A.sum(F, e => e.amount || 0) };
};
c.vehicle = (vid, from, to) => {
  const R = d => A.inRange(d || '', from, to);
  const trips = A.all('trips').filter(t => t.vehicleId === vid && R(t.bookingDate));
  const tr = trips.map(c.trip);
  const exps = A.all('expenses').filter(e => e.vehicleId === vid && R(e.date) && c.expCountable(e));
  const tids = new Set(trips.map(t => t.id));
  const bills = A.all('vendorBills').filter(b => b.approval !== 'Rejected' && (b.tripId ? tids.has(b.tripId) : (b.vehicleId === vid && R(b.date))));
  const byK = k => A.sum(exps.filter(e => A.catKind(e.catId) === k), e => e.amount);
  // trip expenses entered without a truck still belong to this truck's trip
  const tripExtra = A.sum(A.all('expenses').filter(e => !e.vehicleId && e.tripId && tids.has(e.tripId) && c.expCountable(e)), e => e.amount);
  const expense = A.sum(exps, e => e.amount) + tripExtra + A.sum(bills, b => b.amount || 0) + A.sum(trips, t => t.commission || 0);
  const income = A.sum(tr, x => x.revenue);
  let km = A.sum(tr, x => x.km);
  const fuel = A.all('expenses').filter(e => e.vehicleId === vid && R(e.date) && A.catKind(e.catId) === 'fuel' && e.qty > 0 && e.status !== 'Rejected');
  if (!km && fuel.filter(e => e.odo).length > 1) { const o = fuel.filter(e => e.odo).map(e => e.odo); km = Math.max(...o) - Math.min(...o); }
  const emiInt = A.sum(A.all('moneyTx').filter(m => m.vehicleId === vid && m.kind === 'Loan EMI payment' && R(m.date)), m => m.interest || 0);
  return { trips: trips.length, income, expense, contribution: income - expense, km, perKm: km ? expense / km : null, fuelQty: A.sum(fuel, e => e.qty || 0), fuelCost: byK('fuel'), toll: byK('toll'), maint: byK('repair') + byK('tyre'), staff: byK('staff'), emiInterest: emiInt, loadedKm: A.sum(trips, t => t.loadedKm || 0), emptyKm: A.sum(trips, t => t.emptyKm || 0) };
};
c.vehicleState = vid => {
  const v = A.get('vehicles', vid) || {};
  if (['Sold', 'Retired', 'Inactive'].includes(v.status)) return v.status;
  if (A.all('workOrders').some(w => w.vehicleId === vid && w.status !== 'Completed')) return A.all('workOrders').some(w => w.vehicleId === vid && w.status !== 'Completed' && w.type === 'Breakdown') ? 'Breakdown' : 'Under maintenance';
  if (v.status === 'Under repair') return 'Under maintenance';
  const t = A.all('trips').find(t => t.vehicleId === vid && c.isActiveTrip(t));
  if (t) return ['Booked', 'Vehicle assigned', 'Advance issued', 'Loading pending'].includes(t.status) ? 'Assigned' : 'On trip';
  return 'Available';
};
c.downtimeDays = (vid, from, to) => A.sum(A.all('workOrders').filter(w => w.vehicleId === vid && A.inRange(w.dateIn, from, to)), w => Math.max(1, A.daysBetween(w.dateIn, w.dateOut || A.today()) + (w.dateOut ? 0 : 1)));
c.tyreKm = t => { const end = t.removeOdo || (t.vehicleId && t.status === 'Fitted' ? c.currentOdo(t.vehicleId) : 0); return end && t.fitOdo ? Math.max(0, end - t.fitOdo) : 0; };

/* documents: latest non-archived per subject+type */
c.liveDocs = () => {
  const m = {};
  A.all('documents').filter(d => d.docStatus !== 'Archived' && d.docStatus !== 'Rejected').forEach(d => { const k = (d.vehicleId || d.driverId || 'co') + '|' + d.type; if (!m[k] || (d.expiry || '') > (m[k].expiry || '')) m[k] = d; });
  return Object.values(m);
};
c.daysLeft = s => s ? A.daysBetween(A.today(), s) : null;

/* service due */
c.serviceDue = () => {
  const out = [];
  A.all('schedules').forEach(s => {
    const vs = s.vehicleId ? [A.get('vehicles', s.vehicleId)].filter(Boolean) : A.all('vehicles').filter(v => v.status === 'Active');
    vs.forEach(v => {
      const odo = c.currentOdo(v.id); let kmLeft = null, daysLeft = null;
      if (s.everyKm && s.lastOdo != null && s.lastOdo !== '') kmLeft = (+s.lastOdo + +s.everyKm) - odo;
      if (s.everyDays && s.lastDate) daysLeft = A.daysBetween(A.today(), A.addDays(s.lastDate, +s.everyDays));
      const due = (kmLeft != null && kmLeft <= 500) || (daysLeft != null && daysLeft <= 7);
      out.push({ s, v, kmLeft, daysLeft, due, overdue: (kmLeft != null && kmLeft < 0) || (daysLeft != null && daysLeft < 0) });
    });
  });
  A.all('workOrders').forEach(w => { if (w.nextDate || w.nextOdo) { const v = A.get('vehicles', w.vehicleId); if (!v) return; const kmLeft = w.nextOdo ? w.nextOdo - c.currentOdo(v.id) : null, daysLeft = w.nextDate ? A.daysBetween(A.today(), w.nextDate) : null; out.push({ s: { item: 'Next service (' + (w.no || 'work order') + ')' }, v, kmLeft, daysLeft, due: (kmLeft != null && kmLeft <= 500) || (daysLeft != null && daysLeft <= 7), overdue: (kmLeft != null && kmLeft < 0) || (daysLeft != null && daysLeft < 0) }); } });
  return out;
};

/* ageing */
c.bucketOf = days => { const b = A.S.settings.ageing; if (days <= 0) return 'Not due'; let lo = 1; for (const x of b) { if (days <= x) return lo + '–' + x + ' days'; lo = x + 1; } return 'Above ' + b[b.length - 1] + ' days'; };
c.buckets = () => { const b = A.S.settings.ageing; const r = ['Not due']; let lo = 1; b.forEach(x => { r.push(lo + '–' + x + ' days'); lo = x + 1; }); r.push('Above ' + b[b.length - 1] + ' days'); return r; };
c.receivableAgeing = () => A.all('invoices').map(i => ({ i, out: c.invOutstanding(i), late: A.daysBetween(c.invDue(i), A.today()) })).filter(x => x.out > 0).map(x => ({ ...x, bucket: c.bucketOf(x.late) }));
c.payableAgeing = () => A.all('vendorBills').filter(b => b.approval !== 'Rejected').map(b => ({ b, out: c.billOutstanding(b), late: A.daysBetween(b.dueDate || b.date, A.today()) })).filter(x => x.out > 0).map(x => ({ ...x, bucket: c.bucketOf(x.late) }));

/* profit & loss (accrual) + cash flow */
c.pnl = (from, to) => {
  const R = d => A.inRange(d || '', from, to);
  const inv = A.all('invoices').filter(i => R(i.date));
  const uninvoicedTrips = A.all('trips').filter(t => R(t.bookingDate) && !c.tripInvoices(t.id).length && !CLOSED.slice(1).includes(t.status) && t.status !== 'Draft');
  const revInv = A.sum(inv, c.invTaxable) + A.sum(A.all('creditNotes').filter(n => R(n.date)), n => c.noteSign(n) * (n.amount || 0));
  const revAccrued = A.sum(uninvoicedTrips, c.tripFreight);
  const exps = A.all('expenses').filter(e => R(e.date) && c.expCountable(e));
  const byCat = {}; exps.forEach(e => { const n = A.catName(e.catId) || 'Other'; byCat[n] = (byCat[n] || 0) + e.amount; });
  const bills = A.all('vendorBills').filter(b => R(b.date) && b.approval !== 'Rejected');
  bills.forEach(b => { const n = b.kind === 'Hired truck charges' ? 'Hired vehicles' : (A.catName(b.catId) || b.kind); byCat[n] = (byCat[n] || 0) + (b.amount || 0); });
  const comm = A.sum(A.all('trips').filter(t => R(t.bookingDate)), t => t.commission || 0); if (comm) byCat['Brokerage / commission'] = (byCat['Brokerage / commission'] || 0) + comm;
  const interest = A.sum(A.all('moneyTx').filter(m => R(m.date) && m.kind === 'Loan EMI payment'), m => m.interest || 0); if (interest) byCat['Loan interest (from EMI)'] = (byCat['Loan interest (from EMI)'] || 0) + interest;
  const otherInc = A.sum(A.all('moneyTx').filter(m => R(m.date) && m.kind === 'Other income'), m => m.amount);
  const totalExp = A.sum(Object.values(byCat));
  return { revInv, revAccrued, otherInc, revenue: revInv + otherInc, byCat, totalExp, profit: revInv + otherInc - totalExp, gstCollected: A.sum(inv, c.invGst) };
};
c.cashflow = (from, to) => {
  const R = d => A.inRange(d || '', from, to); let inn = 0, out = 0;
  A.all('receipts').forEach(r => { if (R(r.date) && r.chequeStatus !== 'Bounced') inn += r.amount || 0; });
  A.all('moneyTx').forEach(m => { if (!R(m.date)) return; const f = c.mkHasFrom(m.kind), t = c.mkHasTo(m.kind); if (f && !t) out += m.amount || 0; if (t && !f) inn += m.amount || 0; });
  A.all('expenses').forEach(e => { if (R(e.date) && c.expCashOut(e) && e.paidBy !== 'Driver cash advance' && e.paidBy !== 'Vendor credit') out += e.amount || 0; });
  A.all('vendorPayments').forEach(p => { if (R(p.date)) out += p.amount || 0; });
  A.all('advances').forEach(v => { if (!R(v.date)) return; if (v.kind === 'Advance given' || v.kind === 'Reimbursement paid to driver') out += v.amount || 0; if (v.kind === 'Cash returned by driver') inn += v.amount || 0; });
  A.all('taxRecords').forEach(t => { if (R(t.date)) out += t.amount || 0; });
  return { inn, out, net: inn - out };
};
c.monthly = n => {
  const out = []; const d = new Date(); d.setDate(1);
  for (let i = n - 1; i >= 0; i--) { const m = new Date(d.getFullYear(), d.getMonth() - i, 1); const from = A.dstr(m), to = A.dstr(new Date(m.getFullYear(), m.getMonth() + 1, 0)); const p = c.pnl(from, to); out.push({ label: m.toLocaleString('en-IN', { month: 'short' }), from, to, inc: p.revenue + p.revAccrued, exp: p.totalExp }); }
  return out;
};

/* duplicate check for expenses */
c.dupOf = e => A.all('expenses').find(x => x.id !== e.id && x.amount === e.amount && x.date === e.date && ((e.invoiceNo && x.invoiceNo === e.invoiceNo) || (x.vehicleId === e.vehicleId && x.sub === e.sub && x.vendorId === e.vendorId)));

/* approval rules → status for a new or edited expense */
c.approvalFor = e => {
  const r = A.S.settings.rules, u = A.me(); const why = [];
  if (u && u.role === 'Driver' && r.driverNeedsApproval) why.push('Submitted by driver');
  if (r.expenseLimit && e.amount > r.expenseLimit) why.push('Above ' + A.money0(r.expenseLimit));
  if (r.noReceiptNeedsOwner && !(e.files || []).length) why.push('No receipt attached');
  if (['repair', 'tyre'].includes(A.catKind(e.catId)) && r.maintenanceLimit && e.amount > r.maintenanceLimit) why.push('Maintenance bill above ' + A.money0(r.maintenanceLimit));
  if (r.flagOverAdvance && e.paidBy === 'Driver cash advance' && e.driverId) { const d = c.driver(e.driverId); const avail = d.issued + d.reimb - d.returned - d.salary - d.spentAdv - d.spentOwn; if (e.amount > avail) why.push('More than driver advance available (' + A.money0(Math.max(0, avail)) + ')'); }
  const canSelf = u && (u.role === 'Owner / Admin' || ((A.perms[u.role] || []).includes('approve') && (!u.approvalLimit || e.amount <= u.approvalLimit)));
  return { status: why.length && !(canSelf && !why.includes('Submitted by driver') && why.every(w => !/driver/i.test(w))) ? 'Pending' : 'Approved', why };
};

/* alerts — used on dashboard + notifications */
c.alerts = () => {
  const A2 = [], S = A.S.settings, maxD = Math.max(...S.remindDays, 0);
  const push = (level, text, go, group) => A2.push({ level, text, go, group });
  c.liveDocs().forEach(d => { if (!d.expiry) return; const n = c.daysLeft(d.expiry); if (n <= maxD) push(n < 0 ? 'bad' : n <= Math.min(...S.remindDays) ? 'warn' : 'info', `${d.type} ${n < 0 ? 'expired ' + (-n) + ' days ago' : 'expires in ' + n + ' days'} · ${d.vehicleId ? A.refLabel('vehicles', d.vehicleId) : d.driverId ? A.refLabel('drivers', d.driverId) : 'Company'}`, ['detail', 'documents', d.id], 'Documents'); });
  c.liveDocs().forEach(d => { if (!d.authExpiry) return; const n = c.daysLeft(d.authExpiry); if (n <= maxD) push(n < 0 ? 'bad' : 'warn', `National permit authorisation ${n < 0 ? 'expired' : 'due in ' + n + ' days'} · ${A.refLabel('vehicles', d.vehicleId)}`, ['detail', 'documents', d.id], 'Documents'); });
  A.all('trips').filter(c.isActiveTrip).forEach(t => { const v = A.get('vehicles', t.vehicleId), d = A.get('drivers', t.driverId); if (v && v.hazardous && d && (!d.hazEndorse || (d.hazExpiry && d.hazExpiry < A.today()))) push('bad', `${d.name} has no valid hazardous-goods endorsement for ${v.reg}`, ['trip', t.id], 'Documents'); });
  A.all('drivers').forEach(d => { if (d.hazEndorse && d.hazExpiry) { const n = c.daysLeft(d.hazExpiry); if (n <= maxD) push(n < 0 ? 'bad' : 'warn', `Hazardous endorsement of ${d.name} ${n < 0 ? 'expired' : 'expires in ' + n + ' days'}`, ['detail', 'drivers', d.id], 'Documents'); } });
  A.all('drivers').forEach(d => { if (d.licExpiry && d.status !== 'Inactive') { const n = c.daysLeft(d.licExpiry); if (n <= maxD) push(n < 0 ? 'bad' : 'warn', `Licence of ${d.name} ${n < 0 ? 'expired' : 'expires in ' + n + ' days'}`, ['detail', 'drivers', d.id], 'Documents'); } });
  c.serviceDue().filter(x => x.due).forEach(x => push(x.overdue ? 'bad' : 'warn', `${x.s.item} ${x.overdue ? 'overdue' : 'due'} · ${A.schemas.vehicles.label(x.v)}${x.kmLeft != null ? ' · ' + A.num(x.kmLeft, 0) + ' km left' : ''}`, ['vehicle', x.v.id], 'Maintenance'));
  const quick = A.all('expenses').filter(e => e.quick); if (quick.length) push('info', quick.length + ' bill photo(s) waiting for amount and category', ['list', 'expenses', 'To fill'], 'Receipts');
  const pend = A.all('expenses').filter(e => !e.quick && (e.status === 'Pending' || e.status === 'Clarification needed')); if (pend.length) push('warn', pend.length + ' expense(s) waiting for approval', ['approvals'], 'Approvals');
  const miss = A.all('expenses').filter(e => !e.quick && e.status !== 'Rejected' && !(e.files || []).length && (S.rules.receiptRequiredKinds || []).includes(A.catKind(e.catId))); if (miss.length) push('info', miss.length + ' bill(s) missing a receipt photo', ['list', 'expenses', 'missing'], 'Receipts');
  c.receivableAgeing().filter(x => x.late > 0).forEach(x => push(x.late > 60 ? 'bad' : 'warn', `${A.refLabel('customers', x.i.customerId)} owes ${A.money0(x.out)} · ${x.late} days late`, ['detail', 'invoices', x.i.id], 'Collections'));
  c.payableAgeing().filter(x => x.late >= -3).forEach(x => push(x.late > 0 ? 'warn' : 'info', `Pay ${A.refLabel('vendors', x.b.vendorId)} ${A.money0(x.out)} ${x.late > 0 ? '· ' + x.late + ' days late' : '· due soon'}`, ['detail', 'vendorBills', x.b.id], 'Payments'));
  A.all('trips').forEach(t => {
    if (['Delivered', 'POD pending'].includes(t.status) && !t.podDate) push('warn', `POD pending · ${A.schemas.trips.label(t)}`, ['trip', t.id], 'Trips');
    if (c.isActiveTrip(t) && t.planDelivery && t.planDelivery < A.today()) push('bad', `Delivery overdue · ${A.schemas.trips.label(t)}`, ['trip', t.id], 'Trips');
    if (c.isActiveTrip(t) && t.ewbValid) { const h = (A.pd(t.ewbValid) - new Date()) / 3600000; if (h < 12) push(h < 0 ? 'bad' : 'warn', `E-way bill ${h < 0 ? 'validity appears expired' : 'expires in ' + Math.max(0, Math.round(h)) + ' h'} · ${t.no}`, ['trip', t.id], 'Trips'); }
    if (['Booked', 'Vehicle assigned', 'Advance issued', 'Loading pending'].includes(t.status) && t.loadDate && A.pd(t.loadDate) < new Date(Date.now() - 6 * 3600000)) push('warn', `Trip not started on time · ${t.no}`, ['trip', t.id], 'Trips');
    if (DONE.includes(t.status) && t.driverId && !CLOSED.includes(t.status)) { const d = c.driver(t.driverId, t.id); if (d.issued && (Math.abs(d.balance) > 0 || d.pendingCount)) push('info', `Driver settlement pending · ${t.no} · ${A.refLabel('drivers', t.driverId)}`, ['settle', t.id], 'Drivers'); }
  });
  A.all('vehicles').forEach(v => {
    if (v.status !== 'Active') return;
    c.mileage(v.id).flags.slice(-2).forEach(f => push('warn', `${A.schemas.vehicles.label(v)}: ${f.msg}`, ['detail', 'expenses', f.e.id], 'Fuel'));
    if (v.emiDay && v.emi) { const d = new Date(); let due = new Date(d.getFullYear(), d.getMonth(), v.emiDay); if (due < new Date(d.getFullYear(), d.getMonth(), d.getDate())) due = new Date(d.getFullYear(), d.getMonth() + 1, v.emiDay); const n = A.daysBetween(A.today(), A.dstr(due)); if (n <= 5 && (!v.loanEnd || v.loanEnd >= A.today())) push('info', `EMI ${A.money0(v.emi)} due in ${n} days · ${v.reg}`, ['vehicle', v.id], 'Payments'); }
    const last = A.all('trips').filter(t => t.vehicleId === v.id).map(t => t.bookingDate).sort().pop();
    if (c.vehicleState(v.id) === 'Available' && (!last || A.daysBetween(last, A.today()) >= S.idleDays)) push('info', `${v.reg} idle for ${last ? A.daysBetween(last, A.today()) + ' days' : 'a while'}`, ['vehicle', v.id], 'Fleet');
  });
  A.all('accounts').forEach(a => { if (a.lowAlert && c.accBalance(a.id) < a.lowAlert) push('warn', `${a.name} low balance: ${A.money0(c.accBalance(a.id))}`, ['account', a.id], 'Accounts'); });
  const rank = { bad: 0, warn: 1, info: 2 }; return A2.sort((a, b) => rank[a.level] - rank[b.level]);
};
})();
