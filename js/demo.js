/* Sample data so every screen can be explored. Clearly labelled as sample. */
'use strict';
(function () {
const A = App;
A.demo = {};
A.demo.load = (silent) => {
  const go = () => {
    const d = n => A.addDays(A.today(), n); const P = r => Math.round(r * 100);
    const S = A.S.settings; if (!S.company.name || S.company.name === 'Demo Roadlines') S.company.name = 'Shree Sai Roadlines (sample)';
    S.company.models = ['Own-fleet transportation', 'Attached / market vehicles']; S.company.gstReg = true; S.company.gstin = '24ABCDE1234F1Z5'; S.company.gta = true; S.company.gstOption = 'Reverse charge (recipient pays)'; S.company.issuesCN = true; S.onboarded = true; S.modules = { tyres: true, creditNotes: true, taxRecords: true, schedules: true, cashbook: true };
    const cat = k => S.categories.find(c => c.kind === k).id;
    const up = (c, r) => A.upsert(c, r, true);
    // accounts: reuse the empty starter accounts made at setup instead of adding duplicates
    const upAcc = r => { const ex = A.all('accounts').find(a => a.type === r.type && !a.opening && !a._demoUsed); if (ex) { ex._demoUsed = 1; return A.upsert('accounts', Object.assign(ex, r), true); } return up('accounts', r); };
    const cash = upAcc( { name: 'Office cash', type: 'Office cash', opening: P(40000), openingDate: d(-75) });
    const bank = upAcc( { name: 'HDFC current', type: 'Bank account', opening: P(650000), openingDate: d(-75), number: '50200012345678', issuer: 'HDFC Bank' });
    const upi = upAcc( { name: 'Business UPI', type: 'UPI account', opening: P(20000), openingDate: d(-75) });
    // vendors & customers
    const pump = up('vendors', { name: 'Highway Fuels, Kamrej', vtype: 'Fuel station', mobile: '9825000001' });
    const garage = up('vendors', { name: 'Patel Auto Garage', vtype: 'Garage / mechanic', mobile: '9825000002', gstin: '24AAAPP1111A1Z1' });
    const tyreD = up('vendors', { name: 'Surat Tyre House', vtype: 'Tyre dealer', mobile: '9825000003' });
    const att = up('vendors', { name: 'Ramesh Transport (attached)', vtype: 'Truck owner / attached vehicle', mobile: '9825000004', pan: 'ABCPR1234K', tds: true, entityType: 'Individual / HUF', vehicleCount: 14, tdsSection: '393(1) contractor (old 194C)', tdsRate: 1, bank: 'SBI 3012xxxx4410' });
    const c1 = up('customers', { name: 'Gujarat Textiles Pvt Ltd', contact: 'Mehul Shah', mobile: '9898000001', gstin: '24AAACG1234B1Z2', creditDays: 30, creditLimit: P(500000), state: 'Gujarat', gstReg: 'Yes', payTerms: 'Credit', tdsDeducts: true });
    const c2 = up('customers', { name: 'Mumbai Steel Traders', contact: 'Arif Khan', mobile: '9898000002', gstin: '27AAACM5678C1Z3', creditDays: 15, state: 'Maharashtra', gstReg: 'Yes', payTerms: 'Credit' });
    const c3 = up('customers', { name: 'Ahmedabad Agro Foods', contact: 'Kiran Patel', mobile: '9898000003', creditDays: 45, state: 'Gujarat', gstReg: 'No', payTerms: 'Credit' });
    // drivers
    const dr1 = up('drivers', { kind: 'Driver', name: 'Suresh Yadav', mobile: '9712000001', licence: 'GJ0520110012345', licClass: 'HGMV', licExpiry: d(24), salaryType: 'Fixed monthly', salary: P(22000), bhattaType: 'Daily', bhatta: P(400), status: 'Active', joinDate: d(-700) });
    const dr2 = up('drivers', { kind: 'Driver', name: 'Mahesh Chauhan', mobile: '9712000002', licence: 'GJ0520150067890', licClass: 'HGMV', licExpiry: d(400), salaryType: 'Per trip', salary: P(3500), bhattaType: 'Daily', bhatta: P(350), status: 'Active' });
    const dr3 = up('drivers', { kind: 'Driver', name: 'Gurpreet Singh', mobile: '9712000003', licence: 'PB1020090011111', licClass: 'HGMV', licExpiry: d(220), salaryType: 'Fixed monthly', salary: P(24000), status: 'Active' });
    const hl = up('drivers', { kind: 'Helper', name: 'Raju Vasava', mobile: '9712000004', salaryType: 'Fixed monthly', salary: P(11000), status: 'Active' });
    // trucks
    const v1 = up('vehicles', { reg: 'GJ05AB1234', code: 'T-1', ownership: 'Owned', status: 'Active', make: 'Tata', model: 'Signa 3518', body: 'Open body', fuel: 'Diesel', year: 2021, payload: 25, axle: '10 wheel', odo: 176000, expKmpl: 4.2, bs: 'BS-VI', permitType: 'National permit', onLoan: true, defaultDriverId: dr1.id, lender: 'Tata Capital', emi: P(62000), emiDay: 5, loanEnd: d(700), purchaseValue: P(3600000) });
    const v2 = up('vehicles', { reg: 'GJ05CD5678', code: 'T-2', ownership: 'Owned', status: 'Active', make: 'Ashok Leyland', model: '3520', body: 'Container', fuel: 'Diesel', year: 2022, payload: 28, odo: 116000, expKmpl: 4.0, bs: 'BS-VI', permitType: 'National permit', onLoan: true, defaultDriverId: dr2.id, lender: 'HDFC Bank', emi: P(71000), emiDay: 10 });
    const v3 = up('vehicles', { reg: 'GJ19XY9012', code: 'T-3', ownership: 'Owned', status: 'Active', make: 'Eicher', model: 'Pro 6028', body: 'Trailer', fuel: 'Diesel', year: 2019, payload: 30, odo: 299000, expKmpl: 3.8, bs: 'BS-IV', permitType: 'National permit', defaultDriverId: dr3.id });
    dr1.vehicleId = v1.id; dr2.vehicleId = v2.id; dr3.vehicleId = v3.id;
    const tag1 = up('accounts', { name: 'FASTag GJ05AB1234', type: 'FASTag wallet', vehicleId: v1.id, opening: P(3000), openingDate: d(-75), lowAlert: P(2000) });
    const tag2 = up('accounts', { name: 'FASTag GJ05CD5678', type: 'FASTag wallet', vehicleId: v2.id, opening: P(5000), openingDate: d(-75), lowAlert: P(2000) });
    const drvCash = up('accounts', { name: 'Driver cash (petty)', type: 'Petty cash', opening: P(10000), openingDate: d(-75) });
    // documents
    const doc = (vid, type, num, exp, extra) => up('documents', Object.assign({ forType: 'Truck', vehicleId: vid, type, number: num, issue: A.addDays(exp, -365), expiry: exp, docStatus: 'Verified' }, extra || {}));
    doc(v1.id, 'Motor insurance', 'POL/2026/88812', d(12), { insurer: 'ICICI Lombard', coverage: 'Comprehensive', premium: P(68000) }); doc(v1.id, 'PUC certificate', 'PUC123456', d(-3)); doc(v1.id, 'Fitness certificate', 'FC/GJ05/7781', d(160)); doc(v1.id, 'National permit', 'NP/GJ/2025/1180', d(240)); doc(v1.id, 'Registration Certificate (RC)', 'GJ05AB1234', d(3000));
    doc(v2.id, 'Motor insurance', 'POL/2026/90011', d(200), { insurer: 'New India Assurance', coverage: 'Comprehensive' }); doc(v2.id, 'PUC certificate', 'PUC778899', d(28)); doc(v2.id, 'Fitness certificate', 'FC/GJ05/9921', d(300)); doc(v2.id, 'National permit', 'NP/GJ/2025/3311', d(90));
    doc(v3.id, 'Motor insurance', 'POL/2026/12001', d(140)); doc(v3.id, 'PUC certificate', 'PUC556677', d(60)); doc(v3.id, 'Fitness certificate', 'FC/GJ19/1102', d(9));
    // schedules
    up('schedules', { item: 'Engine oil', everyKm: 25000, everyDays: 120, lastDate: d(-100), lastOdo: 155000, vehicleId: v1.id });
    up('schedules', { item: 'General service', everyKm: 40000, everyDays: 180, lastDate: d(-60), lastOdo: 100000, vehicleId: v2.id });
    up('schedules', { item: 'Brake inspection', everyDays: 90, lastDate: d(-85) });
    // trips with expenses
    const fuelCat = cat('fuel'), tollCat = cat('toll'), staff = cat('staff'), cargo = cat('cargo'), road = cat('road');
    let odo = { [v1.id]: 176000, [v2.id]: 116000, [v3.id]: 299000 }; const base = {};
    const mkTrip = (o) => {
      const v = o.v, km = o.km, start = odo[v.id], end = start + km; odo[v.id] = end;
      const t = up('trips', { no: A.nextNo('TRP'), bookingDate: o.day, status: o.status, customerId: o.cust.id, origin: o.from, dest: o.to, legType: o.leg || 'Outbound loaded', vehicleMode: 'Owned', vehicleId: v.id, driverId: o.drv.id, helperId: o.helper ? hl.id : '', consignor: o.cust.name, consignee: o.consignee || 'Consignee at ' + o.to, goods: o.goods, qty: o.qty, unit: 'Tonne', rateType: o.rateType || 'Per trip', rate: o.rate ? P(o.rate) : null, freight: P(o.freight), plannedKm: km, loadDate: o.day + 'T09:00', planDelivery: A.addDays(o.day, Math.ceil(km / 400)), startOdo: start, endOdo: c.DONE.includes(o.status) ? end : null, loadedKm: o.leg === 'Return empty' ? 0 : km, emptyKm: o.leg === 'Return empty' ? km : 0, lrNo: 'LR-' + (1000 + Math.floor(Math.random() * 900)), ewbNo: '3410' + Math.floor(Math.random() * 1e8), ewbValid: A.addDays(o.day, Math.ceil(km / 200)) + 'T23:59', deliveredAt: c.DONE.includes(o.status) ? A.addDays(o.day, Math.ceil(km / 400)) + 'T16:00' : '', podDate: ['POD received', 'Closed', 'Partially paid', 'Customer invoice pending'].includes(o.status) ? A.addDays(o.day, Math.ceil(km / 400) + 1) : '' });
      const ex = (k, sub, amt, day, extra) => up('expenses', Object.assign({ catId: k, sub, amount: P(amt), date: A.addDays(o.day, day), vehicleId: v.id, tripId: t.id, driverId: o.drv.id, paidBy: 'Driver cash advance', status: 'Approved', approvedBy: 'Owner', payStatus: 'Paid', receiptStatus: 'Missing' }, extra || {}));
      if (o.adv) up('advances', { kind: 'Advance given', date: o.day, driverId: o.drv.id, tripId: t.id, amount: P(o.adv), accountId: cash.id, mode: 'Cash', purpose: 'Trip advance' });
      // fuel: tank is full at trip start (baseline on first trip), part-fill on the way, full refill at the end
      const litres = Math.round(km / (v.expKmpl * (0.92 + Math.random() * 0.14)));
      if (!base[v.id]) { base[v.id] = 1; ex(fuelCat, 'Diesel', 120 * 92, -1, { tripId: '', qty: 120, rate: P(92), unit: 'Litre', odo: start, fullTank: true, station: 'Highway Fuels, Kamrej', vendorId: pump.id, paidBy: 'Company bank / UPI', accountId: bank.id, mode: 'UPI', buyer: 'Company account' }); }
      const mid = Math.round(litres * 0.45);
      ex(fuelCat, 'Diesel', mid * 92, 1, { qty: mid, rate: P(92), unit: 'Litre', odo: start + Math.round(km * 0.5), fullTank: false, station: 'IOCL, Vapi', buyer: 'Driver' });
      if (c.DONE.includes(o.status)) ex(fuelCat, 'Diesel', (litres - mid) * 92, Math.ceil(km / 400), { qty: litres - mid, rate: P(92), unit: 'Litre', odo: end, fullTank: true, station: 'Highway Fuels, Kamrej', vendorId: pump.id, paidBy: 'Company bank / UPI', accountId: bank.id, mode: 'UPI', receiptStatus: 'Uploaded', buyer: 'Company account' });
      if (o.toll) ex(tollCat, 'National highway toll', o.toll, 0, { paidBy: 'FASTag account', accountId: v.id === v1.id ? tag1.id : tag2.id, plaza: 'Bhilad Toll Plaza', txnId: 'FT' + Math.floor(Math.random() * 1e9), mode: 'FASTag wallet', driverId: '' });
      ex(staff, 'Daily allowance (bhatta)', Math.ceil(km / 400) * 400, 1);
      if (o.load) ex(cargo, 'Loading labour', o.load, 0, { paidBy: 'Driver cash advance' });
      if (o.unload) ex(cargo, 'Unloading labour', o.unload, Math.ceil(km / 400), { recoverable: true });
      ex(road, 'Parking', 150, 1);
      return t;
    };
    const c = A.calc;
    const t1 = mkTrip({ day: d(-58), status: 'Closed', cust: c1, from: 'Surat', to: 'Mumbai (Bhiwandi)', v: v1, drv: dr1, km: 290, goods: 'Fabric rolls', qty: 18, freight: 42000, adv: 8000, toll: 1450, load: 1200, unload: 1400, helper: true });
    const t2 = mkTrip({ day: d(-55), status: 'Closed', cust: c2, from: 'Mumbai', to: 'Surat', leg: 'Return loaded', v: v1, drv: dr1, km: 290, goods: 'Steel coils', qty: 24, rateType: 'Per tonne', rate: 1300, freight: 31200, adv: 5000, toll: 1450, load: 1500 });
    const t3 = mkTrip({ day: d(-40), status: 'Partially paid', cust: c1, from: 'Surat', to: 'Delhi (Narela)', v: v2, drv: dr2, km: 1180, goods: 'Sarees', qty: 15, freight: 118000, adv: 25000, toll: 6800, load: 1500, unload: 2000 });
    const t4 = mkTrip({ day: d(-30), status: 'Closed', cust: c3, from: 'Ahmedabad', to: 'Pune', v: v3, drv: dr3, km: 660, goods: 'Rice bags', qty: 28, freight: 61000, adv: 12000, toll: 3900, load: 1800, unload: 1800 });
    const t5 = mkTrip({ day: d(-16), status: 'POD received', cust: c2, from: 'Surat', to: 'Nagpur', v: v1, drv: dr1, km: 850, goods: 'Machinery parts', qty: 12, freight: 76000, adv: 15000, toll: 4700, load: 1200 });
    const t6 = mkTrip({ day: d(-9), status: 'Delivered', cust: c1, from: 'Surat', to: 'Jaipur', v: v3, drv: dr3, km: 940, goods: 'Fabric', qty: 20, freight: 88000, adv: 18000, toll: 5200, load: 1400 });
    const t7 = mkTrip({ day: d(-2), status: 'In transit', cust: c3, from: 'Ahmedabad', to: 'Indore', v: v2, drv: dr2, km: 400, goods: 'Groundnut oil', qty: 22, freight: 39000, adv: 9000, toll: 2100, load: 1000 });
    [v1, v2, v3].forEach(v => { v.odo = odo[v.id]; });
    // hired truck trip
    const th = up('trips', { no: A.nextNo('TRP'), bookingDate: d(-12), status: 'Customer invoice pending', customerId: c2.id, origin: 'Vapi', dest: 'Mumbai', vehicleMode: 'Hired (single trip)', hireVendorId: att.id, hireAmount: P(16000), goods: 'Chemicals (drums)', qty: 9, freight: P(21000), plannedKm: 180, lrNo: 'LR-2210', deliveredAt: d(-11) + 'T15:00', podDate: d(-10) });
    up('vendorBills', { vendorId: att.id, kind: 'Hired truck charges', tripId: th.id, amount: P(16000), date: d(-12), no: 'HIRE-' + th.no, approval: 'Approved', tdsSection: '393(1) contractor (old 194C)', tdsRate: 1 });
    // driver claims: one pending (own money), one rejected
    up('expenses', { catId: road, sub: 'Emergency roadside purchase', amount: P(1850), date: d(-1), vehicleId: v2.id, tripId: t7.id, driverId: dr2.id, paidBy: 'Driver own money (reimburse)', status: 'Pending', approvalWhy: 'Submitted by driver; No receipt attached', payStatus: 'Paid', receiptStatus: 'Missing', notes: 'Tyre air hose replaced near Godhra', createdBy: 'Mahesh Chauhan' });
    up('expenses', { catId: staff, sub: 'Food allowance', amount: P(900), date: d(-2), vehicleId: v2.id, tripId: t7.id, driverId: dr2.id, paidBy: 'Driver cash advance', status: 'Pending', approvalWhy: 'Submitted by driver', payStatus: 'Paid', createdBy: 'Mahesh Chauhan' });
    // settlements on closed trips
    [t1, t2, t4].forEach(t => { const b = c.driver(t.driverId, t.id); if (b.balance > 0) up('advances', { kind: 'Cash returned by driver', date: A.addDays(t.bookingDate, 4), driverId: t.driverId, tripId: t.id, amount: b.balance, accountId: cash.id, mode: 'Cash', purpose: 'Trip settlement' }); else if (b.balance < 0) up('advances', { kind: 'Reimbursement paid to driver', date: A.addDays(t.bookingDate, 4), driverId: t.driverId, tripId: t.id, amount: -b.balance, accountId: cash.id, mode: 'Cash', purpose: 'Trip settlement' }); });
    // invoices & receipts
    const inv = (t, day) => up('invoices', { no: A.nextNo('INV'), date: day, customerId: t.customerId, tripId: t.id, incomeType: 'Freight - per trip', freight: t.freight, gstMode: 'Reverse charge (recipient pays)', dueDate: A.addDays(day, (A.get('customers', t.customerId).creditDays || 30)) });
    const i1 = inv(t1, d(-55)), i2 = inv(t2, d(-52)), i3 = inv(t3, d(-35)), i4 = inv(t4, d(-26)), i5 = inv(t5, d(-12)), ih = inv(th, d(-10));
    up('receipts', { date: d(-30), customerId: c1.id, invoiceId: i1.id, amount: P(41160), tds: P(840), accountId: bank.id, mode: 'NEFT', ref: 'UTR88812' });
    up('receipts', { date: d(-40), customerId: c2.id, invoiceId: i2.id, amount: P(31200), accountId: bank.id, mode: 'RTGS', ref: 'UTR11223' });
    up('receipts', { date: d(-20), customerId: c1.id, invoiceId: i3.id, amount: P(60000), accountId: bank.id, mode: 'NEFT', ref: 'UTR55501' });
    up('receipts', { date: d(-6), customerId: c3.id, invoiceId: i4.id, amount: P(61000), accountId: upi.id, mode: 'UPI', ref: 'UPI332211' });
    // repairs, tyres, EMI, recharge, office
    const wo = up('workOrders', { no: A.nextNo('WO'), vehicleId: v3.id, type: 'Repair', complaint: 'Clutch slipping on gradient', garageId: garage.id, dateIn: d(-22), dateOut: d(-20), odo: 299700, parts: P(18500), labour: P(4500), status: 'Completed', nextOdo: 340000, warranty: '6 months on clutch plate' });
    up('expenses', { catId: cat('repair'), sub: 'Clutch', amount: P(23000), partsAmt: P(18500), labourAmt: P(4500), date: d(-20), vehicleId: v3.id, vendorId: garage.id, workOrderId: wo.id, paidBy: 'Vendor credit', payStatus: 'Unpaid', status: 'Approved', approvedBy: 'Owner', invoiceNo: 'PAG/778', gstAmt: P(3508), gstin: garage.gstin, itc: 'Review by CA' });
    up('vendorPayments', { date: d(-8), vendorId: garage.id, amount: P(10000), accountId: bank.id, mode: 'UPI', ref: 'UPI99001' });
    up('workOrders', { no: A.nextNo('WO'), vehicleId: v2.id, type: 'Preventive service', complaint: 'Scheduled service + brake check', garageId: garage.id, dateIn: d(0), odo: odo[v2.id], status: 'Open' });
    ['FL', 'FR', 'R1-LO', 'R1-LI'].forEach((pos, i) => up('tyres', { serial: 'MRF' + (55120 + i), brand: 'MRF', model: 'Steel Muscle', size: '295/80 R22.5', purchaseDate: d(-200), cost: P(28500), vendorId: tyreD.id, status: 'Fitted', vehicleId: v1.id, position: pos, fitDate: d(-200), fitOdo: 150000, retreads: i === 3 ? 1 : 0, retreadCost: i === 3 ? P(7000) : 0 }));
    up('tyres', { serial: 'APL90011', brand: 'Apollo', size: '295/80 R22.5', status: 'In stock', cost: P(26000), purchaseDate: d(-10), vendorId: tyreD.id });
    [d(-55), d(-25)].forEach(day => { up('moneyTx', { kind: 'Loan EMI payment', date: day, fromAcc: bank.id, amount: P(62000), principal: P(47500), interest: P(14500), vehicleId: v1.id, mode: 'Bank transfer', reconciled: true }); up('moneyTx', { kind: 'Loan EMI payment', date: A.addDays(day, 5), fromAcc: bank.id, amount: P(71000), principal: P(54000), interest: P(17000), vehicleId: v2.id, mode: 'Bank transfer' }); });
    up('moneyTx', { kind: 'FASTag recharge', date: d(-60), fromAcc: bank.id, toAcc: tag1.id, amount: P(20000), mode: 'UPI', reconciled: true });
    up('moneyTx', { kind: 'FASTag recharge', date: d(-42), fromAcc: bank.id, toAcc: tag2.id, amount: P(15000), mode: 'UPI' });
    up('moneyTx', { kind: 'Cash withdrawal', date: d(-45), fromAcc: bank.id, toAcc: cash.id, amount: P(60000), mode: 'Cheque', ref: '000145', chequeStatus: 'Cleared' });
    const off = cat('office'); [[-50, 'Office rent', 15000], [-20, 'Office rent', 15000], [-18, 'Accountant / CA fees', 5000], [-12, 'Internet / telephone', 1200]].forEach(([dd, sub, a]) => up('expenses', { catId: off, sub, amount: P(a), date: d(dd), paidBy: 'Company bank / UPI', accountId: bank.id, mode: 'UPI', status: 'Approved', payStatus: 'Paid', recurring: sub === 'Office rent', receiptStatus: 'Missing' }));
    [[-35, dr1], [-35, dr3], [-5, dr1], [-5, dr3]].forEach(([dd, dr]) => up('expenses', { catId: staff, sub: 'Driver salary', amount: dr.salary, date: d(dd), driverId: dr.id, vehicleId: dr.vehicleId, paidBy: 'Company bank / UPI', accountId: bank.id, mode: 'NEFT', status: 'Approved', payStatus: 'Paid' }));
    up('expenses', { catId: cat('insurance'), sub: 'Comprehensive / own damage', amount: P(68000), date: d(-70), vehicleId: v1.id, paidBy: 'Company bank / UPI', accountId: bank.id, vendorId: '', status: 'Approved', payStatus: 'Paid', invoiceNo: 'POL/2026/88812' });
    up('taxRecords', { kind: 'TDS deposit', date: d(-14), period: 'Last month', amount: P(160), challan: 'CIN 0510308 00123', section: '194C', accountId: bank.id, reviewed: false });
    // users
    if (!A.all('users').length) { const o = up('users', { name: 'Owner', role: 'Owner / Admin', active: true }); S.currentUser = o.id; }
    up('users', { name: 'Mahesh Chauhan', role: 'Driver', driverId: dr2.id, pin: '1234', active: true });
    up('users', { name: 'Accounts – Neha', role: 'Accountant', pin: '2222', active: true });
    A.audit('Loaded sample data', 'settings', null, 'Sample business with 3 trucks'); A.saveNow(); A.applyTheme(); A.tab('home'); if (!A.preview) A.toast('Sample data loaded — explore freely');
  };
  if (silent) go(); else A.confirm('Add sample trucks, trips and expenses so you can try the app? You can erase them later from Backup.', go, 'Add sample data');
};
})();
