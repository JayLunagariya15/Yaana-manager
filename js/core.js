/* Transport Business & Fleet Expense Manager — core: utils, config, schemas, store */
'use strict';
var App = window.App = window.App || {};

/* ---------- utilities ---------- */
App.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
App.pad = n => String(n).padStart(2, '0');
App.dstr = d => d.getFullYear() + '-' + App.pad(d.getMonth() + 1) + '-' + App.pad(d.getDate());
App.today = () => App.dstr(new Date());
App.addDays = (s, n) => { const d = App.pd(s) || new Date(); d.setDate(d.getDate() + n); return App.dstr(d); };
App.pd = s => { if (!s) return null; const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/); if (!m) return null; return new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)); };
App.daysBetween = (a, b) => Math.round((App.pd(b) - App.pd(a)) / 86400000);
App.fdateNum = s => { const d = App.pd(s); if (!d) return ''; const f = (App.S && App.S.settings.dateFmt) || 'DD-MM-YYYY'; const D = App.pad(d.getDate()), M = App.pad(d.getMonth() + 1), Y = d.getFullYear(); return f === 'YYYY-MM-DD' ? `${Y}-${M}-${D}` : f === 'MM-DD-YYYY' ? `${M}-${D}-${Y}` : `${D}-${M}-${Y}`; };
App.MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
App.fdate = s => { const d = App.pd(s); if (!d) return ''; const f = (App.S && App.S.settings.dateFmt) || 'D MMM YYYY'; if (f === 'D MMM YYYY') return d.getDate() + ' ' + App.MON[d.getMonth()] + ' ' + d.getFullYear(); const D = App.pad(d.getDate()), M = App.pad(d.getMonth() + 1), Y = d.getFullYear(); return f === 'YYYY-MM-DD' ? `${Y}-${M}-${D}` : f === 'MM-DD-YYYY' ? `${M}-${D}-${Y}` : `${D}-${M}-${Y}`; };
App.fdt = s => { if (!s) return ''; const d = App.pd(s); return App.fdate(s) + (String(s).includes('T') ? ' ' + App.pad(d.getHours()) + ':' + App.pad(d.getMinutes()) : ''); };
App.esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
App.toPaise = v => { if (v === '' || v == null) return 0; const n = parseFloat(String(v).replace(/[,₹\s]/g, '')); return isFinite(n) ? Math.round(n * 100) : 0; };
App.fromPaise = p => (p || 0) / 100;
App._nf = null;
App.money = p => { if (!App._nf) { try { App._nf = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }); } catch (e) { App._nf = { format: x => '₹' + x.toFixed(2) }; } } return App._nf.format((p || 0) / 100); };
App.money0 = p => { const s = App.money(p); return s.replace(/\.00$/, ''); };
App.num = (n, d = 1) => (n == null || !isFinite(n)) ? '—' : Number(n).toLocaleString('en-IN', { maximumFractionDigits: d });
App.sum = (arr, f) => arr.reduce((a, x) => a + (f ? f(x) : x) || 0, 0);
App.mask = v => { v = String(v || ''); return v.length <= 4 ? v : '•••• ' + v.slice(-4); };
App.monthKey = s => String(s || '').slice(0, 7);
App.fyStart = (s) => { const d = App.pd(s) || new Date(); const m = (App.S ? App.S.settings.fyStartMonth : 4) - 1; const y = d.getMonth() >= m ? d.getFullYear() : d.getFullYear() - 1; return App.dstr(new Date(y, m, 1)); };
App.fyLabel = s => { const st = App.pd(App.fyStart(s)); return 'FY ' + st.getFullYear() + '-' + String(st.getFullYear() + 1).slice(2); };
App.inRange = (d, from, to) => (!from || d >= from) && (!to || d <= to);

/* ---------- default catalogue (Indian transport business) ---------- */
// pl: counts in profit & loss; cash: is a cash outflow
const C = (name, kind, subs, extra) => ({ id: App.uid(), name, kind, subs: subs.map(s => typeof s === 'string' ? { name: s } : s), ...(extra || {}) });
App.defaultCategories = () => [
  C('Fuel & energy', 'fuel', ['Diesel', 'Petrol', 'CNG', 'LNG', 'Electric charging', 'AdBlue / DEF', 'Engine oil', 'Coolant', 'Grease & lubricants', 'Fuel additives', 'Bulk depot fuel', 'Fuel card fees'], { color: '#e07a1f' }),
  C('Toll & road charges', 'toll', ['National highway toll', 'State highway toll', 'Expressway toll', 'Bridge toll', 'Tunnel toll', 'FASTag low-balance fee', 'Toll plaza parking', 'Other road user charge'], { color: '#2f6fd6' }),
  C('Driver & staff', 'staff', ['Driver salary', 'Helper / cleaner salary', 'Daily allowance (bhatta)', 'Night allowance', 'Outstation allowance', 'Trip allowance', 'Food allowance', 'Accommodation', 'Bonus / incentive', 'Overtime', 'Reimbursement', 'Staff welfare', 'Recruitment / verification', 'Training', 'Uniform / safety equipment', 'Staff medical / insurance', 'Statutory employment payment'], { color: '#8a4fd1' }),
  C('Loading & unloading', 'cargo', ['Loading labour', 'Unloading labour', 'Crane / forklift', 'Hamali', 'Packaging', 'Pallet charges', 'Weighbridge / kanta', 'Cargo handling', 'Warehouse handling', 'Transshipment', 'Labour contractor', 'Waiting / detention', 'Other cargo fee'], { color: '#0f9a8a' }),
  C('Repairs & maintenance', 'repair', ['Engine repair', 'Gearbox repair', 'Clutch', 'Brake system', 'Suspension', 'Steering', 'Radiator / cooling', 'Electrical work', 'Battery', 'Alternator / starter', 'AC repair', 'Body repair', 'Chassis work', 'Welding', 'Hydraulic system', 'Cabin repair', 'Breakdown / roadside repair', 'Preventive service', 'General servicing', 'Inspection / diagnostics', 'Labour charges', 'Towing / recovery'], { color: '#c4392f' }),
  C('Tyres & wheels', 'tyre', ['New tyre', 'Retreading', 'Tube', 'Flap', 'Puncture', 'Wheel balancing', 'Alignment', 'Wheel / rim', 'Tyre rotation', 'Tyre repair', 'Scrap / disposal'], { color: '#555f6d' }),
  C('Roadside & operating', 'road', ['Parking', 'Truck stand', 'Weighbridge', 'State / local entry fee (official)', 'Route permit / temporary permission', 'Checkpost official fee', 'Washing', 'Cleaning', 'Water', 'Minor consumables', 'Safety equipment', 'Reflective tape', 'Fire extinguisher', 'First-aid kit', 'Emergency roadside purchase', 'Other trip cash expense'], { color: '#b8860b' }),
  C('Insurance', 'insurance', ['Third-party motor insurance', 'Comprehensive / own damage', 'Goods-in-transit cover', 'Public liability / business', 'Driver accident cover', 'Claim excess', 'Surveyor charges', 'Claim towing / repair', 'Endorsement charges'], { color: '#3c8d3c' }),
  C('Permits, tax & compliance', 'permit', ['State vehicle tax', 'National permit fee', 'State permit / authorization', 'Fitness certificate fee', 'PUC certificate fee', 'Registration fee', 'Road tax', 'Green tax', 'Weighment / inspection fee', 'Licence fee', 'Government challan / penalty', 'Other official fee'], { color: '#6b4f2a' }),
  C('Finance & loan', 'finance', [{ name: 'Truck loan EMI principal', pl: false }, 'Loan interest', 'Lease / rental payment', 'Hypothecation fee', 'Processing fee', 'Bank charges', 'Overdraft interest', 'Late payment charge', { name: 'Depreciation (non-cash)', cash: false }, 'Other financing cost'], { color: '#1f4e79' }),
  C('Office & admin', 'office', ['Office rent', 'Electricity', 'Internet / telephone', 'Office staff salary', 'Accountant / CA fees', 'Legal fees', 'Software / subscription', 'Printing / stationery', 'Bank charges', 'Office travel', 'Marketing', 'Broker / commission', 'Agent charges', 'Security', 'Office maintenance', 'Other administration'], { color: '#7a7a7a' }),
  C('Tax & adjustments', 'tax', [{ name: 'GST paid on purchases', pl: false }, { name: 'GST payable / collected', pl: false }, { name: 'TDS deducted / deposited', pl: false }, { name: 'Income-tax payment', pl: false }, 'Professional tax', { name: 'Other tax payment', pl: false }, { name: 'Refund / reversal', pl: false }], { color: '#4a4a8a' }),
];
App.lists = {
  ownership: ['Owned', 'Leased', 'Attached', 'Hired (single trip)', 'Subcontracted'],
  vehicleStatus: ['Active', 'Inactive', 'Under repair', 'Sold', 'Retired'],
  bodyTypes: ['Open body', 'Container', 'Trailer', 'Tipper', 'Tanker', 'Refrigerated', 'Flatbed', 'Car carrier', 'Other'],
  fuelTypes: ['Diesel', 'Petrol', 'CNG', 'LNG', 'Electric'],
  docTypes: ['Registration Certificate (RC)', 'Fitness certificate', 'Motor insurance', 'PUC certificate', 'National permit', 'State permit / authorization', 'Road tax / vehicle tax', 'FASTag details', 'Loan / hypothecation', 'Purchase invoice', 'Driving licence', 'Driver ID / verification', 'Company GST certificate', 'Company PAN', 'Other'],
  docStatus: ['Required', 'Uploaded', 'Pending verification', 'Verified', 'Rejected', 'Missing', 'Expired', 'Archived'],
  tripStatuses: ['Draft', 'Booked', 'Vehicle assigned', 'Advance issued', 'Loading pending', 'Loaded / dispatched', 'In transit', 'At checkpoint / halt', 'Delivery reached', 'Delivered', 'POD pending', 'POD received', 'Expense settlement pending', 'Customer invoice pending', 'Partially paid', 'Closed', 'Cancelled / disputed'],
  paymentMethods: ['Cash', 'UPI', 'NEFT', 'RTGS', 'IMPS', 'Bank transfer', 'Cheque', 'Credit / debit card', 'Fuel card', 'FASTag wallet', 'Vendor credit', 'Other'],
  paidBy: ['Driver cash advance', 'Driver own money (reimburse)', 'Owner cash', 'Company bank / UPI', 'Fuel card', 'Vendor credit', 'FASTag account'],
  accountTypes: ['Office cash', 'Driver cash', 'Bank account', 'UPI account', 'FASTag wallet', 'Fuel card / prepaid', 'Petty cash'],
  vendorTypes: ['Fuel station', 'Garage / mechanic', 'Tyre dealer', 'Spare parts supplier', 'Truck owner / attached vehicle', 'Labour contractor', 'Broker', 'Insurance company', 'Finance company', 'Other supplier'],
  incomeTypes: ['Freight - per trip', 'Freight - per tonne', 'Freight - per km', 'Monthly / fixed contract', 'Return-load income', 'Detention / waiting charges', 'Loading / unloading recovery', 'Fuel surcharge', 'Other agreed charges', 'Brokerage / commission income', 'Other business income'],
  rateTypes: ['Per trip', 'Per tonne', 'Per km', 'Fixed contract'],
  legTypes: ['Outbound loaded', 'Return loaded', 'Return empty', 'Multi-stop', 'Part-load', 'Transshipment'],
  roles: ['Owner / Admin', 'Accountant', 'Fleet Manager', 'Dispatcher', 'Driver', 'Cashier', 'Auditor / Read-only'],
  entity: ['Proprietorship', 'Partnership', 'LLP', 'Private limited company', 'Other'],
  models: ['Own-fleet transportation', 'Attached / market vehicles', 'Transport broker / commission agent', 'Mixed fleet'],
  gstRates: ['5', '18'],
  gstMode: ['Not applicable', 'Forward charge', 'Reverse charge (recipient pays)'],
  approval: ['Pending', 'Approved', 'Rejected', 'Clarification needed'],
  payStatus: ['Paid', 'Unpaid', 'Partially paid', 'Reimbursed'],
  receiptStatus: ['Uploaded', 'Pending verification', 'Verified', 'Missing', 'Illegible', 'Duplicate'],
  moneyKinds: ['Transfer between accounts', 'Cash withdrawal', 'Cash deposit', 'FASTag recharge', 'Fuel card top-up', 'Owner capital in', 'Owner personal withdrawal', 'Loan received', 'Loan EMI payment', 'Other income', 'Other payment', 'Refund received', 'Refund paid'],
  advanceKinds: ['Advance given', 'Cash returned by driver', 'Reimbursement paid to driver', 'Recovered from salary'],
  woTypes: ['Preventive service', 'Breakdown', 'Repair', 'Inspection', 'Accident repair'],
  serviceItems: ['Engine oil', 'Oil filter', 'Air filter', 'Fuel filter', 'Brake inspection', 'Coolant', 'Battery', 'Tyres', 'Alignment', 'General service'],
  tyreStatus: ['In stock', 'Fitted', 'Removed', 'Retread', 'Scrapped'],
  taxKinds: ['GST payment', 'TDS deposit', 'Advance tax', 'Self-assessment tax', 'Professional tax', 'Other tax'],
  billKinds: ['Hired truck charges', 'Purchase on credit', 'Service on credit', 'Brokerage payable', 'Other'],
  chequeStatus: ['Not a cheque', 'Issued', 'Deposited', 'Cleared', 'Bounced'],
};

/* ---------- module schemas (drives forms + lists) ---------- */
// field: k key, l label, t type, req, o options (array|string list name|fn), r ref coll, show fn, sens, help, def
const L = n => () => (App.S.settings.lists[n] || App.lists[n]);
App.schemas = {
  vehicles: { title: 'Trucks', one: 'Truck', icon: 'truck', label: r => r.reg + (r.code ? ' · ' + r.code : ''), sub: r => [r.make, r.model, r.body].filter(Boolean).join(' · '),
    fields: [
      { k: 'reg', l: 'Registration number', t: 'text', req: true, ph: 'GJ05AB1234', upper: true },
      { k: 'code', l: 'Nickname / fleet code', t: 'text' },
      { k: 'ownership', l: 'Ownership', t: 'select', o: L('ownership'), def: 'Owned' },
      { k: 'vendorId', l: 'Attached vehicle owner (vendor)', t: 'ref', r: 'vendors', show: r => r.ownership && r.ownership !== 'Owned' },
      { k: 'status', l: 'Status', t: 'select', o: L('vehicleStatus'), def: 'Active' },
      { k: 'make', l: 'Make & model', t: 'text', ph: 'Tata Signa 3518…' }, { k: 'model', l: 'Model', t: 'text' },
      { k: 'vclass', l: 'Vehicle class', t: 'text', ph: 'HGV / MGV / LGV' },
      { k: 'body', l: 'Body type', t: 'select', o: L('bodyTypes') },
      { k: 'fuel', l: 'Fuel type', t: 'select', o: L('fuelTypes'), def: 'Diesel' },
      { k: 'year', l: 'Manufacturing year', t: 'num' },
      { k: 'gvw', l: 'GVW / laden weight (kg)', t: 'num' }, { k: 'payload', l: 'Payload capacity (tonne)', t: 'num' },
      { k: 'axle', l: 'Axle configuration', t: 'text', ph: '6x2, 10 wheel…' },
      { k: 'odo', l: 'Current odometer (km)', t: 'num' },
      { k: 'expKmpl', l: 'Expected mileage (km per litre/kg)', t: 'num', help: 'Used for fuel alerts' },
      { k: 'chassis', l: 'Chassis number', t: 'text', sens: true }, { k: 'engine', l: 'Engine number', t: 'text', sens: true },
      { k: 'purchaseDate', l: 'Purchase date', t: 'date' }, { k: 'purchaseValue', l: 'Purchase value', t: 'money' },
      { k: 'lender', l: 'Loan / lease lender', t: 'text' }, { k: 'emi', l: 'Monthly EMI', t: 'money' }, { k: 'emiDay', l: 'EMI due day of month', t: 'num' },
      { k: 'loanEnd', l: 'Loan end date', t: 'date' },
      { k: 'defaultDriverId', l: 'Default driver', t: 'ref', r: 'drivers' },
      { k: 'branch', l: 'Branch / depot', t: 'select', o: () => App.S.settings.branches },
      { k: 'notes', l: 'Notes', t: 'area' }, { k: 'files', l: 'Photos', t: 'files' },
    ] },
  drivers: { title: 'Drivers & helpers', one: 'Person', icon: 'user', label: r => r.name, sub: r => [r.kind, r.mobile].filter(Boolean).join(' · '),
    fields: [
      { k: 'kind', l: 'Type', t: 'select', o: ['Driver', 'Helper'], def: 'Driver' },
      { k: 'name', l: 'Full name', t: 'text', req: true }, { k: 'mobile', l: 'Mobile number', t: 'tel' },
      { k: 'address', l: 'Address', t: 'area' }, { k: 'emergency', l: 'Emergency contact', t: 'text' },
      { k: 'licence', l: 'Driving licence number', t: 'text', sens: true, show: r => r.kind !== 'Helper' },
      { k: 'licClass', l: 'Licence class', t: 'text', show: r => r.kind !== 'Helper' },
      { k: 'licExpiry', l: 'Licence expiry', t: 'date', show: r => r.kind !== 'Helper' },
      { k: 'joinDate', l: 'Joining date', t: 'date' },
      { k: 'salaryType', l: 'Salary arrangement', t: 'select', o: ['Fixed monthly', 'Per trip', 'Daily'] },
      { k: 'salary', l: 'Salary amount', t: 'money', sens: true },
      { k: 'bhattaType', l: 'Bhatta (allowance)', t: 'select', o: ['Daily', 'Per trip', 'Fixed', 'None'] },
      { k: 'bhatta', l: 'Bhatta amount', t: 'money' },
      { k: 'vehicleId', l: 'Assigned truck', t: 'ref', r: 'vehicles' },
      { k: 'status', l: 'Status', t: 'select', o: ['Active', 'Inactive'], def: 'Active' },
      { k: 'bank', l: 'Bank / UPI for payment', t: 'text', sens: true },
      { k: 'notes', l: 'Notes', t: 'area' }, { k: 'files', l: 'ID / verification documents', t: 'files' },
    ] },
  customers: { title: 'Customers', one: 'Customer', icon: 'people', label: r => r.name, sub: r => [r.contact, r.mobile].filter(Boolean).join(' · '),
    fields: [
      { k: 'name', l: 'Business name', t: 'text', req: true }, { k: 'contact', l: 'Contact person', t: 'text' },
      { k: 'mobile', l: 'Mobile', t: 'tel' }, { k: 'email', l: 'Email', t: 'email' },
      { k: 'address', l: 'Billing address', t: 'area' }, { k: 'state', l: 'State', t: 'text' },
      { k: 'gstin', l: 'GSTIN', t: 'text', upper: true }, { k: 'pan', l: 'PAN', t: 'text', upper: true, sens: true },
      { k: 'creditDays', l: 'Credit period (days)', t: 'num', def: 30 }, { k: 'creditLimit', l: 'Credit limit', t: 'money' },
      { k: 'rates', l: 'Agreed rates', t: 'area' }, { k: 'terms', l: 'Payment terms', t: 'text' },
      { k: 'opening', l: 'Opening balance (they owe you)', t: 'money' },
      { k: 'notes', l: 'Notes', t: 'area' }, { k: 'files', l: 'Documents', t: 'files' },
    ] },
  vendors: { title: 'Vendors & suppliers', one: 'Vendor', icon: 'store', label: r => r.name, sub: r => [r.vtype, r.mobile].filter(Boolean).join(' · '),
    fields: [
      { k: 'name', l: 'Name', t: 'text', req: true }, { k: 'vtype', l: 'Vendor type', t: 'select', o: L('vendorTypes') },
      { k: 'contact', l: 'Contact person', t: 'text' }, { k: 'mobile', l: 'Mobile', t: 'tel' }, { k: 'address', l: 'Address', t: 'area' },
      { k: 'gstin', l: 'GSTIN', t: 'text', upper: true }, { k: 'pan', l: 'PAN', t: 'text', upper: true, sens: true },
      { k: 'entityType', l: 'Payee entity type (for TDS)', t: 'select', o: ['Individual / HUF', 'Firm / company', 'Other'] },
      { k: 'bank', l: 'Bank details', t: 'area', sens: true }, { k: 'terms', l: 'Payment terms', t: 'text' },
      { k: 'opening', l: 'Opening balance (you owe them)', t: 'money' },
      { k: 'tds', l: 'TDS may apply (accountant to confirm)', t: 'bool' },
      { k: 'tdsSection', l: 'Default TDS section', t: 'text', ph: '194C', show: r => r.tds }, { k: 'tdsRate', l: 'Default TDS rate %', t: 'num', step: '0.01', show: r => r.tds },
      { k: 'tdsDecl', l: 'TDS exemption / declaration reference', t: 'text', show: r => r.tds },
      { k: 'notes', l: 'Notes', t: 'area' }, { k: 'files', l: 'Documents', t: 'files' },
    ] },
  trips: { title: 'Trips', one: 'Trip', icon: 'route', label: r => (r.no || 'Trip') + ' · ' + (r.origin || '?') + ' → ' + (r.dest || '?') + (r.legType === 'Return empty' ? ' (empty)' : ''), sub: r => App.refLabel('customers', r.customerId) || r.legType || '',
    fields: [
      { k: 'no', l: 'Trip number', t: 'text', auto: 'TRP' },
      { k: 'bookingDate', l: 'Booking date', t: 'date', def: () => App.today() },
      { k: 'status', l: 'Status', t: 'select', o: L('tripStatuses'), def: 'Booked' },
      { k: 'legType', l: 'Trip type', t: 'chips', o: L('legTypes'), def: 'Outbound loaded', req: true },
      { k: 'customerId', l: 'Customer', t: 'ref', r: 'customers', req: r => r.legType !== 'Return empty', show: r => r.legType !== 'Return empty' },
      { k: 'origin', l: 'From (origin)', t: 'text', req: true }, { k: 'dest', l: 'To (destination)', t: 'text', req: true },
      { k: 'parentTripId', l: 'Linked outbound trip (for return / part-load)', t: 'ref', r: 'trips', show: r => r.legType && r.legType !== 'Outbound loaded' },
      { k: 'vehicleMode', l: 'Vehicle used', t: 'chips', o: L('ownership'), def: 'Owned', req: true },
      { k: 'vehicleId', l: 'Truck', t: 'ref', r: 'vehicles', req: r => !App.calc.noTruck(r.vehicleMode), show: r => !App.calc.noTruck(r.vehicleMode) },
      { k: 'hiredReg', l: 'Hired truck number', t: 'text', upper: true, ph: 'MH04AB1234', req: r => App.calc.noTruck(r.vehicleMode), show: r => App.calc.noTruck(r.vehicleMode) },
      { k: 'hireVendorId', l: 'Hired from (truck owner / carrier)', t: 'ref', r: 'vendors', show: r => App.calc.hiredMode(r.vehicleMode), req: r => App.calc.hiredMode(r.vehicleMode) },
      { k: 'hireAmount', l: 'Agreed hire cost', t: 'money', show: r => App.calc.hiredMode(r.vehicleMode), req: r => App.calc.hiredMode(r.vehicleMode), help: 'Becomes a vendor bill (payable)' },
      { k: 'commission', l: 'Brokerage / commission paid', t: 'money' },
      { k: 'driverId', l: 'Driver', t: 'ref', r: 'drivers', filter: d => d.kind !== 'Helper', show: r => !App.calc.noTruck(r.vehicleMode) },
      { k: 'helperId', l: 'Helper', t: 'ref', r: 'drivers', filter: d => d.kind === 'Helper' },
      { k: 'consignor', l: 'Consignor', t: 'text' }, { k: 'consignee', l: 'Consignee', t: 'text' },
      { k: 'loadAddr', l: 'Loading address', t: 'area' }, { k: 'delAddr', l: 'Delivery address', t: 'area' },
      { k: 'route', l: 'Planned route / stops', t: 'area', help: 'One stop per line' },
      { k: 'goods', l: 'Goods description', t: 'text', show: r => r.legType !== 'Return empty' }, { k: 'qty', l: 'Quantity / weight', t: 'num' }, { k: 'unit', l: 'Unit', t: 'select', o: ['Tonne', 'Kg', 'Packages', 'Litre', 'Trip'], def: 'Tonne' },
      { k: 'rateType', l: 'Freight rate type', t: 'select', o: L('rateTypes'), def: 'Per trip' },
      { k: 'rate', l: 'Rate', t: 'money', show: r => r.rateType && r.rateType !== 'Per trip' && r.rateType !== 'Fixed contract' },
      { k: 'plannedKm', l: 'Planned distance (km)', t: 'num' },
      { k: 'freight', l: 'Agreed freight (before GST)', t: 'money', req: r => r.legType !== 'Return empty' && !(r.rate && r.rateType && r.rateType !== 'Per trip'), show: r => r.legType !== 'Return empty', help: 'Per tonne or per km? Set the rate in More details' },
      { k: 'advanceReceived', l: 'Advance received from customer', t: 'money' },
      { k: 'loadDate', l: 'Loading date & time', t: 'datetime' }, { k: 'planDelivery', l: 'Planned delivery date', t: 'date' },
      { k: 'deliveredAt', l: 'Delivered on', t: 'datetime' },
      { k: 'startOdo', l: 'Start odometer', t: 'num' }, { k: 'endOdo', l: 'End odometer', t: 'num' },
      { k: 'loadedKm', l: 'Loaded km', t: 'num' }, { k: 'emptyKm', l: 'Empty km', t: 'num' },
      { k: 'lrNo', l: 'LR / GR / consignment note no.', t: 'text' },
      { k: 'ewbNo', l: 'E-way bill number', t: 'text' }, { k: 'ewbValid', l: 'E-way bill valid until', t: 'datetime' },
      { k: 'ewbVehicleLog', l: 'E-way bill vehicle (Part-B) changes', t: 'area' },
      { k: 'invoiceRef', l: 'Reference (PO / goods invoice / challan)', t: 'text' }, { k: 'poRef', l: 'Customer PO / reference', t: 'text' },
      { k: 'podDate', l: 'POD received on', t: 'date' }, { k: 'podFiles', l: 'Proof of delivery (POD)', t: 'files' },
      { k: 'instructions', l: 'Instructions / notes', t: 'area' }, { k: 'files', l: 'Trip documents (LR, e-way bill…)', t: 'files' },
    ] },
  invoices: { title: 'Freight invoices', one: 'Invoice', icon: 'invoice', label: r => (r.no || 'Invoice') + ' · ' + App.refLabel('customers', r.customerId), sub: r => App.fdate(r.date) + ' · ' + App.money(App.calc.invTotal(r)),
    fields: [
      { k: 'no', l: 'Invoice number', t: 'text', auto: 'INV' }, { k: 'date', l: 'Invoice date', t: 'date', def: () => App.today() },
      { k: 'customerId', l: 'Customer', t: 'ref', r: 'customers', req: true },
      { k: 'tripId', l: 'Trip', t: 'ref', r: 'trips' },
      { k: 'incomeType', l: 'Income type', t: 'select', o: L('incomeTypes'), def: 'Freight - per trip' },
      { k: 'freight', l: 'Freight amount', t: 'money', req: true }, { k: 'extra', l: 'Additional charges (detention, loading…)', t: 'money' },
      { k: 'discount', l: 'Discount', t: 'money' },
      { k: 'gstMode', l: 'GST', t: 'select', o: L('gstMode'), def: () => (App.S.settings.company.gstReg && App.S.settings.company.gstOption) || 'Not applicable', help: 'Option & rate must be confirmed by your CA' },
      { k: 'gstRate', l: 'GST rate %', t: 'select', o: L('gstRates'), show: r => r.gstMode === 'Forward charge' },
      { k: 'dueDate', l: 'Due date', t: 'date' },
      { k: 'irn', l: 'E-invoice IRN', t: 'text', show: () => App.S.settings.company.einvoice }, { k: 'ackNo', l: 'Ack number / date', t: 'text', show: () => App.S.settings.company.einvoice },
      { k: 'notes', l: 'Notes', t: 'area' }, { k: 'files', l: 'Invoice copy', t: 'files' },
    ] },
  receipts: { title: 'Money received', one: 'Receipt', icon: 'in', label: r => App.refLabel('customers', r.customerId) || 'Receipt', sub: r => App.fdate(r.date) + ' · ' + App.money(r.amount),
    fields: [
      { k: 'date', l: 'Date', t: 'date', def: () => App.today() }, { k: 'customerId', l: 'From customer', t: 'ref', r: 'customers', req: true },
      { k: 'invoiceId', l: 'Against invoice (blank = advance)', t: 'ref', r: 'invoices', filter: (x, r) => !r.customerId || x.customerId === r.customerId },
      { k: 'amount', l: 'Amount received', t: 'money', req: true },
      { k: 'tds', l: 'TDS deducted by customer', t: 'money' },
      { k: 'accountId', l: 'Received into', t: 'ref', r: 'accounts', req: true },
      { k: 'mode', l: 'Payment method', t: 'select', o: L('paymentMethods'), def: 'UPI' },
      { k: 'ref', l: 'UPI / UTR / cheque number', t: 'text' }, { k: 'chequeStatus', l: 'Cheque status', t: 'select', o: L('chequeStatus'), show: r => r.mode === 'Cheque' },
      { k: 'notes', l: 'Notes', t: 'area' }, { k: 'files', l: 'Payment proof', t: 'files' },
    ] },
  creditNotes: { title: 'Credit / debit notes', one: 'Note', icon: 'note', label: r => r.kind + ' · ' + App.refLabel('customers', r.customerId), sub: r => App.fdate(r.date) + ' · ' + App.money(r.amount),
    fields: [
      { k: 'kind', l: 'Type', t: 'select', o: ['Credit note (reduces due)', 'Debit note (increases due)'], def: 'Credit note (reduces due)' },
      { k: 'date', l: 'Date', t: 'date', def: () => App.today() }, { k: 'customerId', l: 'Customer', t: 'ref', r: 'customers', req: true },
      { k: 'invoiceId', l: 'Invoice', t: 'ref', r: 'invoices', filter: (x, r) => !r.customerId || x.customerId === r.customerId },
      { k: 'amount', l: 'Amount (before GST)', t: 'money', req: true }, { k: 'reason', l: 'Reason', t: 'text' }, { k: 'files', l: 'Copy', t: 'files' },
    ] },
  expenses: { title: 'Expenses', one: 'Expense', icon: 'wallet', label: r => (r.sub || App.catName(r.catId)) + (r.vehicleId ? ' · ' + App.refLabel('vehicles', r.vehicleId) : ''), sub: r => App.fdate(r.date) + ' · ' + App.money(r.amount) + ' · ' + (r.status || ''),
    fields: [
      { k: 'catId', l: 'What for?', t: 'cat', req: true },
      { k: 'sub', l: 'Type', t: 'sub', req: true },
      { k: 'qty', l: 'Quantity', t: 'num', show: r => App.catKind(r.catId) === 'fuel', step: '0.01' },
      { k: 'unit', l: 'Unit', t: 'select', o: ['Litre', 'Kg', 'kWh'], def: 'Litre', show: r => App.catKind(r.catId) === 'fuel' },
      { k: 'rate', l: 'Rate per unit', t: 'money', show: r => App.catKind(r.catId) === 'fuel' },
      { k: 'amount', l: 'Amount', t: 'money', req: true, big: true },
      { k: 'date', l: 'Date', t: 'date', def: () => App.today() }, { k: 'time', l: 'Time', t: 'time' },
      { k: 'vehicleId', l: 'Truck', t: 'ref', r: 'vehicles', req: r => ['fuel', 'toll', 'repair', 'tyre', 'permit'].includes(App.catKind(r.catId)) && !/Licence fee|Other official/.test(r.sub || '') },
      { k: 'tripId', l: 'Trip', t: 'ref', r: 'trips', filter: (t, r) => !r.vehicleId || t.vehicleId === r.vehicleId },
      { k: 'driverId', l: 'Driver / helper', t: 'ref', r: 'drivers' },
      { k: 'odo', l: 'Odometer reading', t: 'num', show: r => ['fuel', 'repair', 'tyre'].includes(App.catKind(r.catId)) },
      { k: 'fullTank', l: 'Full tank fill', t: 'bool', show: r => App.catKind(r.catId) === 'fuel', def: true },
      { k: 'station', l: 'Fuel station / place', t: 'text', show: r => App.catKind(r.catId) === 'fuel' },
      { k: 'buyer', l: 'Fuel bought by', t: 'select', o: ['Driver', 'Owner', 'Company account'], show: r => App.catKind(r.catId) === 'fuel' },
      { k: 'plaza', l: 'Toll plaza', t: 'text', show: r => App.catKind(r.catId) === 'toll' }, { k: 'txnId', l: 'FASTag transaction ID', t: 'text', show: r => App.catKind(r.catId) === 'toll' },
      { k: 'workOrderId', l: 'Work order', t: 'ref', r: 'workOrders', show: r => ['repair', 'tyre'].includes(App.catKind(r.catId)) },
      { k: 'partsAmt', l: 'Parts amount', t: 'money', show: r => App.catKind(r.catId) === 'repair' }, { k: 'labourAmt', l: 'Labour amount', t: 'money', show: r => App.catKind(r.catId) === 'repair' },
      { k: 'authority', l: 'Authority / office', t: 'text', show: r => App.catKind(r.catId) === 'permit' || /official|challan|permit|entry|checkpost/i.test(r.sub || '') },
      { k: 'officialReceipt', l: 'Official receipt number', t: 'text', show: r => App.catKind(r.catId) === 'permit' || /official|challan|permit|entry|checkpost/i.test(r.sub || '') },
      { k: 'paidBy', l: 'Who paid?', t: 'chips', o: L('paidBy'), def: () => (App.S.settings.last || {}).paidBy || 'Company bank / UPI' },
      { k: 'accountId', l: 'Paid from account', t: 'ref', r: 'accounts', show: r => !/Driver|Vendor credit/.test(r.paidBy || '') },
      { k: 'mode', l: 'Payment method', t: 'select', o: L('paymentMethods') },
      { k: 'vendorId', l: 'Paid to (vendor / payee)', t: 'ref', r: 'vendors' },
      { k: 'payStatus', l: 'Payment status', t: 'select', o: L('payStatus'), def: 'Paid' },
      { k: 'files', l: 'Bill / receipt photo', t: 'files', camera: true },
      { k: 'receiptStatus', l: 'Receipt status', t: 'select', o: L('receiptStatus') },
      { k: 'invoiceNo', l: 'Bill / invoice number', t: 'text', adv: true }, { k: 'invoiceDate', l: 'Bill date', t: 'date', adv: true },
      { k: 'gstin', l: 'Supplier GSTIN', t: 'text', upper: true, adv: true }, { k: 'gstAmt', l: 'GST in this bill', t: 'money', adv: true },
      { k: 'itc', l: 'Input tax credit (for CA review)', t: 'select', o: ['Review by CA', 'Eligible', 'Not eligible'], adv: true },
      { k: 'recoverable', l: 'Recover from customer', t: 'bool', adv: true }, { k: 'inFreight', l: 'Already included in freight rate', t: 'bool', adv: true },
      { k: 'recurring', l: 'Recurring monthly expense', t: 'bool', adv: true },
      { k: 'branch', l: 'Branch / depot', t: 'select', o: () => App.S.settings.branches, adv: true },
      { k: 'location', l: 'Location', t: 'text', adv: true },
      { k: 'notes', l: 'Notes', t: 'area' },
    ] },
  advances: { title: 'Driver advances', one: 'Advance entry', icon: 'hand', label: r => r.kind + ' · ' + App.refLabel('drivers', r.driverId), sub: r => App.fdate(r.date) + ' · ' + App.money(r.amount),
    fields: [
      { k: 'kind', l: 'What happened?', t: 'chips', o: L('advanceKinds'), def: 'Advance given' },
      { k: 'date', l: 'Date', t: 'date', def: () => App.today() },
      { k: 'driverId', l: 'Driver', t: 'ref', r: 'drivers', req: true }, { k: 'tripId', l: 'Trip', t: 'ref', r: 'trips', filter: (t, r) => !r.driverId || t.driverId === r.driverId },
      { k: 'amount', l: 'Amount', t: 'money', req: true, big: true },
      { k: 'accountId', l: 'From / into account', t: 'ref', r: 'accounts', show: r => r.kind !== 'Recovered from salary' },
      { k: 'mode', l: 'Payment method', t: 'select', o: L('paymentMethods'), def: 'Cash' },
      { k: 'purpose', l: 'Purpose', t: 'text' }, { k: 'files', l: 'Driver acknowledgement / proof', t: 'files' },
    ] },
  documents: { title: 'Document vault', one: 'Document', icon: 'doc', label: r => r.type + (r.number ? ' · ' + r.number : ''), sub: r => (r.vehicleId ? App.refLabel('vehicles', r.vehicleId) : r.driverId ? App.refLabel('drivers', r.driverId) : 'Company') + (r.expiry ? ' · expires ' + App.fdate(r.expiry) : ''),
    fields: [
      { k: 'forType', l: 'Belongs to', t: 'chips', o: ['Truck', 'Driver', 'Company'], def: 'Truck' },
      { k: 'vehicleId', l: 'Truck', t: 'ref', r: 'vehicles', show: r => r.forType === 'Truck' },
      { k: 'driverId', l: 'Driver', t: 'ref', r: 'drivers', show: r => r.forType === 'Driver' },
      { k: 'type', l: 'Document type', t: 'select', o: L('docTypes'), req: true },
      { k: 'number', l: 'Document number', t: 'text' }, { k: 'authority', l: 'Issued by', t: 'text' },
      { k: 'issue', l: 'Issue / start date', t: 'date' }, { k: 'expiry', l: 'Expiry date', t: 'date' },
      { k: 'insurer', l: 'Insurer', t: 'text', show: r => /insurance/i.test(r.type || '') }, { k: 'coverage', l: 'Coverage type', t: 'text', show: r => /insurance/i.test(r.type || '') },
      { k: 'idv', l: 'Insured declared value', t: 'money', show: r => /insurance/i.test(r.type || '') }, { k: 'premium', l: 'Premium', t: 'money', show: r => /insurance/i.test(r.type || '') },
      { k: 'claimNo', l: 'Claim number & status', t: 'text', show: r => /insurance/i.test(r.type || '') },
      { k: 'docStatus', l: 'Status', t: 'select', o: L('docStatus'), def: 'Uploaded' },
      { k: 'files', l: 'Scan / photo / PDF', t: 'files', camera: true }, { k: 'notes', l: 'Notes', t: 'area' },
    ] },
  workOrders: { title: 'Maintenance work orders', one: 'Work order', icon: 'wrench', label: r => (r.no || 'WO') + ' · ' + App.refLabel('vehicles', r.vehicleId), sub: r => (r.type || '') + ' · ' + (r.status || '') + ' · ' + App.money(App.woTotal(r)),
    fields: [
      { k: 'no', l: 'Work order number', t: 'text', auto: 'WO' },
      { k: 'vehicleId', l: 'Truck', t: 'ref', r: 'vehicles', req: true }, { k: 'type', l: 'Work type', t: 'select', o: L('woTypes'), def: 'Repair' },
      { k: 'complaint', l: 'What is the problem / work?', t: 'text', ph: 'Clutch slipping, oil change…' }, { k: 'garageId', l: 'Garage / service centre', t: 'ref', r: 'vendors' },
      { k: 'cost', l: 'Total bill amount', t: 'money', help: 'Or fill parts and labour separately in More details' },
      { k: 'tripId', l: 'Happened during trip', t: 'ref', r: 'trips', filter: (t, r) => !r.vehicleId || t.vehicleId === r.vehicleId },
      { k: 'dateIn', l: 'Date in', t: 'date', def: () => App.today() }, { k: 'dateOut', l: 'Date out', t: 'date' },
      { k: 'odo', l: 'Odometer', t: 'num' }, { k: 'partsList', l: 'Parts used', t: 'area', help: 'One part per line' },
      { k: 'parts', l: 'Parts cost', t: 'money' }, { k: 'labour', l: 'Labour cost', t: 'money' },
      { k: 'warranty', l: 'Warranty', t: 'text' }, { k: 'nextDate', l: 'Next service due date', t: 'date' }, { k: 'nextOdo', l: 'Next service due at km', t: 'num' },
      { k: 'status', l: 'Status', t: 'select', o: ['Open', 'Waiting for parts', 'Completed'], def: 'Open' },
      { k: 'files', l: 'Invoice / job card', t: 'files', camera: true }, { k: 'notes', l: 'Notes', t: 'area' },
    ] },
  schedules: { title: 'Service schedules', one: 'Schedule', icon: 'clock', label: r => r.item + ' · ' + (r.vehicleId ? App.refLabel('vehicles', r.vehicleId) : 'All trucks'), sub: r => [r.everyKm ? 'every ' + App.num(r.everyKm, 0) + ' km' : '', r.everyDays ? 'every ' + r.everyDays + ' days' : ''].filter(Boolean).join(' or '),
    fields: [
      { k: 'vehicleId', l: 'Truck (blank = every truck)', t: 'ref', r: 'vehicles' }, { k: 'item', l: 'Service item', t: 'select', o: L('serviceItems'), req: true },
      { k: 'everyKm', l: 'Every (km)', t: 'num' }, { k: 'everyDays', l: 'Every (days)', t: 'num' }, { k: 'engineHours', l: 'Every (engine hours)', t: 'num' },
      { k: 'lastDate', l: 'Last done on', t: 'date' }, { k: 'lastOdo', l: 'Last done at km', t: 'num' },
    ] },
  tyres: { title: 'Tyres', one: 'Tyre', icon: 'tyre', label: r => (r.serial || 'Tyre') + ' · ' + [r.brand, r.size].filter(Boolean).join(' '), sub: r => (r.status || '') + (r.vehicleId ? ' · ' + App.refLabel('vehicles', r.vehicleId) + ' ' + (r.position || '') : ''),
    fields: [
      { k: 'serial', l: 'Serial number', t: 'text', req: true }, { k: 'brand', l: 'Brand', t: 'text' }, { k: 'model', l: 'Model', t: 'text' }, { k: 'size', l: 'Size', t: 'text' },
      { k: 'purchaseDate', l: 'Purchase date', t: 'date' }, { k: 'cost', l: 'Cost', t: 'money' }, { k: 'vendorId', l: 'Dealer', t: 'ref', r: 'vendors' },
      { k: 'status', l: 'Status', t: 'select', o: L('tyreStatus'), def: 'Fitted' },
      { k: 'vehicleId', l: 'Fitted on truck', t: 'ref', r: 'vehicles' }, { k: 'position', l: 'Axle / position', t: 'text', ph: 'Front left, 2nd axle outer…' },
      { k: 'fitDate', l: 'Fitment date', t: 'date' }, { k: 'fitOdo', l: 'Fitment odometer', t: 'num' },
      { k: 'removeDate', l: 'Removal date', t: 'date' }, { k: 'removeOdo', l: 'Removal odometer', t: 'num' }, { k: 'removeReason', l: 'Reason for removal', t: 'text' },
      { k: 'retreads', l: 'Times retreaded', t: 'num' }, { k: 'retreadCost', l: 'Total retread cost', t: 'money' },
      { k: 'warranty', l: 'Warranty', t: 'text' }, { k: 'condition', l: 'Tread / condition', t: 'text' }, { k: 'files', l: 'Invoice', t: 'files' },
    ] },
  accounts: { title: 'Cash, bank & UPI accounts', one: 'Account', icon: 'bank', label: r => r.name, sub: r => r.type + ' · ' + App.money(App.calc.accBalance(r.id)),
    fields: [
      { k: 'name', l: 'Account name', t: 'text', req: true }, { k: 'type', l: 'Type', t: 'select', o: L('accountTypes'), req: true },
      { k: 'opening', l: 'Opening balance', t: 'money' }, { k: 'openingDate', l: 'Opening balance date', t: 'date', def: () => App.today() },
      { k: 'number', l: 'Account / wallet number', t: 'text', sens: true }, { k: 'issuer', l: 'Bank / issuer', t: 'text' },
      { k: 'vehicleId', l: 'Truck (for FASTag / fuel card)', t: 'ref', r: 'vehicles', show: r => /FASTag|Fuel/.test(r.type || '') },
      { k: 'driverId', l: 'Driver (for driver cash)', t: 'ref', r: 'drivers', show: r => r.type === 'Driver cash' },
      { k: 'lowAlert', l: 'Low balance alert below', t: 'money' }, { k: 'notes', l: 'Notes', t: 'area' },
    ] },
  moneyTx: { title: 'Cashbook entries', one: 'Money entry', icon: 'swap', label: r => r.kind, sub: r => App.fdate(r.date) + ' · ' + App.money(r.amount),
    fields: [
      { k: 'kind', l: 'What is this?', t: 'select', o: L('moneyKinds'), req: true, def: 'Transfer between accounts' },
      { k: 'date', l: 'Date', t: 'date', def: () => App.today() },
      { k: 'fromAcc', l: 'From account', t: 'ref', r: 'accounts', show: r => App.calc.mkHasFrom(r.kind) },
      { k: 'toAcc', l: 'To account', t: 'ref', r: 'accounts', show: r => App.calc.mkHasTo(r.kind) },
      { k: 'amount', l: 'Amount', t: 'money', req: true, big: true },
      { k: 'principal', l: 'Principal part', t: 'money', show: r => r.kind === 'Loan EMI payment' }, { k: 'interest', l: 'Interest part', t: 'money', show: r => r.kind === 'Loan EMI payment' },
      { k: 'vehicleId', l: 'Truck', t: 'ref', r: 'vehicles' },
      { k: 'mode', l: 'Method', t: 'select', o: L('paymentMethods') }, { k: 'ref', l: 'UPI / UTR / cheque number', t: 'text' },
      { k: 'chequeStatus', l: 'Cheque status', t: 'select', o: L('chequeStatus'), show: r => r.mode === 'Cheque' },
      { k: 'reconciled', l: 'Matched with bank statement', t: 'bool' }, { k: 'notes', l: 'Notes', t: 'area' }, { k: 'files', l: 'Proof', t: 'files' },
    ] },
  vendorBills: { title: 'Vendor bills', one: 'Vendor bill', icon: 'invoice', label: r => (r.no || 'Bill') + ' · ' + App.refLabel('vendors', r.vendorId), sub: r => App.fdate(r.date) + ' · ' + App.money(App.calc.billTotal(r)),
    fields: [
      { k: 'vendorId', l: 'Vendor', t: 'ref', r: 'vendors', req: true }, { k: 'kind', l: 'Bill type', t: 'select', o: L('billKinds'), def: 'Purchase on credit' },
      { k: 'catId', l: 'Expense category', t: 'cat', show: r => r.kind !== 'Hired truck charges' }, { k: 'sub', l: 'Type', t: 'sub', show: r => r.kind !== 'Hired truck charges' },
      { k: 'no', l: 'Bill number', t: 'text' }, { k: 'date', l: 'Bill date', t: 'date', def: () => App.today() }, { k: 'dueDate', l: 'Due date', t: 'date' },
      { k: 'tripId', l: 'Trip', t: 'ref', r: 'trips' }, { k: 'vehicleId', l: 'Truck', t: 'ref', r: 'vehicles' },
      { k: 'amount', l: 'Amount before GST', t: 'money', req: true }, { k: 'gstAmt', l: 'GST', t: 'money' },
      { k: 'tdsSection', l: 'TDS section (accountant)', t: 'text', ph: 'e.g. 194C' }, { k: 'tdsRate', l: 'TDS rate % (accountant)', t: 'num', step: '0.01' },
      { k: 'approval', l: 'Approval', t: 'select', o: L('approval'), def: 'Approved' },
      { k: 'notes', l: 'Notes', t: 'area' }, { k: 'files', l: 'Bill copy', t: 'files', camera: true },
    ] },
  vendorPayments: { title: 'Vendor payments', one: 'Vendor payment', icon: 'out', label: r => App.refLabel('vendors', r.vendorId), sub: r => App.fdate(r.date) + ' · ' + App.money(r.amount),
    fields: [
      { k: 'date', l: 'Date', t: 'date', def: () => App.today() }, { k: 'vendorId', l: 'Vendor', t: 'ref', r: 'vendors', req: true },
      { k: 'billId', l: 'Against bill (blank = advance)', t: 'ref', r: 'vendorBills', filter: (x, r) => !r.vendorId || x.vendorId === r.vendorId },
      { k: 'amount', l: 'Amount paid', t: 'money', req: true }, { k: 'tds', l: 'TDS deducted', t: 'money' },
      { k: 'accountId', l: 'Paid from', t: 'ref', r: 'accounts', req: true }, { k: 'mode', l: 'Method', t: 'select', o: L('paymentMethods'), def: 'Bank transfer' },
      { k: 'ref', l: 'UPI / UTR / cheque number', t: 'text' }, { k: 'notes', l: 'Notes', t: 'area' }, { k: 'files', l: 'Payment proof', t: 'files' },
    ] },
  taxRecords: { title: 'GST / TDS / tax records', one: 'Tax record', icon: 'tax', label: r => r.kind + (r.period ? ' · ' + r.period : ''), sub: r => App.fdate(r.date) + ' · ' + App.money(r.amount),
    fields: [
      { k: 'kind', l: 'Type', t: 'select', o: L('taxKinds'), req: true }, { k: 'date', l: 'Payment date', t: 'date', def: () => App.today() },
      { k: 'period', l: 'Tax period', t: 'text', ph: 'Apr 2026 / Q1 FY26-27' }, { k: 'amount', l: 'Amount', t: 'money', req: true },
      { k: 'challan', l: 'Challan / CIN / reference', t: 'text' }, { k: 'section', l: 'Section (TDS)', t: 'text' },
      { k: 'partyType', l: 'Related party type', t: 'select', o: ['None', 'Customer', 'Vendor'] },
      { k: 'certRef', l: 'TDS certificate reference', t: 'text' },
      { k: 'accountId', l: 'Paid from', t: 'ref', r: 'accounts' }, { k: 'reviewed', l: 'Reviewed by CA', t: 'bool' },
      { k: 'notes', l: 'Notes', t: 'area' }, { k: 'files', l: 'Challan / return copy', t: 'files' },
    ] },
  users: { title: 'Users & roles', one: 'User', icon: 'key', label: r => r.name, sub: r => r.role + (r.active === false ? ' · access revoked' : ''),
    fields: [
      { k: 'name', l: 'Name', t: 'text', req: true }, { k: 'mobile', l: 'Mobile / email', t: 'text' },
      { k: 'role', l: 'Role', t: 'select', o: L('roles'), req: true, def: 'Driver' },
      { k: 'driverId', l: 'Linked driver profile', t: 'ref', r: 'drivers', show: r => r.role === 'Driver' },
      { k: 'pin', l: '4-digit PIN for this phone', t: 'pin' }, { k: 'active', l: 'Access allowed', t: 'bool', def: true },
      { k: 'approvalLimit', l: 'Can approve up to', t: 'money' },
    ] },
};

/* ---------- permissions ---------- */
App.perms = {
  'Owner / Admin': '*',
  'Accountant': ['expenses', 'invoices', 'receipts', 'creditNotes', 'accounts', 'moneyTx', 'vendorBills', 'vendorPayments', 'taxRecords', 'customers', 'vendors', 'advances', 'documents', 'reports', 'approve', 'sens', 'trips:view', 'vehicles:view', 'drivers:view'],
  'Fleet Manager': ['vehicles', 'drivers', 'documents', 'workOrders', 'schedules', 'tyres', 'expenses', 'trips:view', 'reports', 'approve', 'vendors'],
  'Dispatcher': ['trips', 'customers', 'documents', 'expenses', 'vehicles:view', 'drivers:view', 'advances'],
  'Driver': ['own'],
  'Cashier': ['advances', 'receipts', 'vendorPayments', 'moneyTx', 'accounts', 'expenses', 'trips:view', 'drivers:view', 'customers:view', 'vendors:view'],
  'Auditor / Read-only': ['view'],
};
App.can = (what, mode) => {
  const u = App.me(); if (!u) return true; const p = App.perms[u.role] || [];
  if (p === '*') return true;
  if (p.includes('view')) return mode === 'view' || what === 'reports';
  if (u.role === 'Driver') return ['trips', 'expenses', 'advances', 'documents'].includes(what) && (mode === 'view' || what === 'expenses');
  return p.includes(what) || (mode === 'view' && p.includes(what + ':view'));
};
App.canSens = () => { const u = App.me(); return !u || u.role === 'Owner / Admin' || u.role === 'Accountant'; };
App.me = () => App.S && App.S.users.find(u => u.id === App.S.settings.currentUser && !u.deleted);

/* ---------- store ---------- */
App.COLLS = Object.keys(App.schemas).concat(['audit']);
App.LS = 'tbm_data_v1';
App.defaultSettings = () => ({
  company: { name: '', entity: 'Proprietorship', pan: '', gstReg: false, gstin: '', state: 'Gujarat', address: '', gta: false, gstOption: '', issuesCN: true, hasCA: true, software: 'Tally', models: ['Own-fleet transportation'], einvoice: false, timezone: 'Asia/Kolkata' },
  fyStartMonth: 4, dateFmt: 'D MMM YYYY', currency: 'INR', lang: 'en',
  theme: { mode: 'auto', pal: 'emerald', accent: '#1F2A2E', size: 'normal', skin: 'heritage', gu: true },
  remindDays: [30, 15, 7], ageing: [30, 60, 90],
  rules: { expenseLimit: 500000, noReceiptNeedsOwner: true, driverNeedsApproval: true, flagOverAdvance: true, maintenanceLimit: 2000000, creditLimitCheck: true, receiptRequiredKinds: ['fuel', 'repair', 'tyre'] },
  mileageMethod: 'full-to-full', idleDays: 5, fuelAlertPct: 15,
  categories: App.defaultCategories(), incomeCats: App.lists.incomeTypes.slice(), branches: ['Head office'],
  lists: {}, customFields: [], savedViews: [], retention: 'As advised by CA (commonly 8 years for tax records)',
  counters: {}, currentUser: '', last: {}, modules: { tyres: false, creditNotes: false, taxRecords: false, schedules: false, cashbook: false }, onboarded: false, google: { email: '', name: '', picture: '', lastBackup: '', lastTry: '', auto: true, photos: true, folderId: '', photoFolderId: '', uploaded: {}, skipped: false, clientId: '' }, sync: { url: '', key: '', enabled: false, lastPull: '', email: '' },
});
App.blank = () => { const s = { settings: App.defaultSettings() }; App.COLLS.forEach(c => s[c] = []); return s; };
/* Storage: entries live in IndexedDB (large, kept by the phone). Old installs are moved over from
   localStorage once. If a browser has no IndexedDB, localStorage is used as before. */
App.KV = {
  db: null,
  open() { return new Promise((res, rej) => { if (App.KV.db) return res(App.KV.db); let r; try { r = indexedDB.open('tbm_store', 1); } catch (e) { return rej(e); } r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { App.KV.db = r.result; res(App.KV.db); }; r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked')); }); },
  async get(k) { const db = await App.KV.open(); return new Promise((res, rej) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
  async set(k, v) { const db = await App.KV.open(); return new Promise((res, rej) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error || new Error('aborted')); }); },
  async del(k) { const db = await App.KV.open(); return new Promise(res => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').delete(k); tx.oncomplete = () => res(); tx.onerror = () => res(); }); },
};
App.useIDB = typeof indexedDB !== 'undefined';
App.normalize = s => {
  const b = App.blank(); if (!s) return b;
  App.COLLS.forEach(c => { if (!Array.isArray(s[c])) s[c] = []; });
  s.settings = Object.assign(b.settings, s.settings || {});
  ['company', 'theme', 'rules', 'sync', 'google'].forEach(k => s.settings[k] = Object.assign(App.defaultSettings()[k], s.settings[k] || {}));
  if (!s.settings._fmt2) { if (s.settings.dateFmt === 'DD-MM-YYYY') s.settings.dateFmt = 'D MMM YYYY'; s.settings._fmt2 = 1; }
  return s;
};
App.load = () => { let s = null; try { const raw = localStorage.getItem(App.LS); if (raw) s = JSON.parse(raw); } catch (e) { } return App.normalize(s); };
App.loadAsync = async () => {
  if (!App.useIDB) return App.load();
  try { const v = await App.KV.get('data'); if (v) return App.normalize(JSON.parse(v)); }
  catch (e) { console.warn('IndexedDB not usable, using localStorage', e); App.useIDB = false; return App.load(); }
  const s = App.load(); // first run on IndexedDB: move old data across
  try { const raw = localStorage.getItem(App.LS); if (raw) { await App.KV.set('data', raw); localStorage.removeItem(App.LS); } } catch (e) { }
  return s;
};
App.writeData = str => {
  App.lastSaveSize = str.length;
  if (App.useIDB) return App.KV.set('data', str).then(() => { App.storageOk = true; }).catch(() => { try { localStorage.setItem(App.LS, str); App.storageOk = true; } catch (e) { App.storageOk = false; if (App.toast) App.toast('Could not save. Phone storage is full. Free up space and download a backup.'); } });
  try { localStorage.setItem(App.LS, str); App.storageOk = true; } catch (e) { App.storageOk = false; if (App.toast) App.toast('Could not save. Phone storage is full. Free up space and download a backup.'); }
  return Promise.resolve();
};
/* ask the phone not to clear our storage when space runs low, and check free space */
App.storage = { persisted: null, usage: 0, quota: 0 };
App.keepStorage = async () => {
  try { if (navigator.storage && navigator.storage.persist) { App.storage.persisted = await navigator.storage.persisted(); if (!App.storage.persisted) App.storage.persisted = await navigator.storage.persist(); } } catch (e) { }
  try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); App.storage.usage = e.usage || 0; App.storage.quota = e.quota || 0; } } catch (e) { }
  return App.storage;
};
App.lowSpace = () => { const q = App.storage.quota, u = App.storage.usage; return q > 0 && (q - u < 50 * 1024 * 1024 || u / q > 0.9); };
App._saveT = null;
App.save = () => { clearTimeout(App._saveT); App._saveT = setTimeout(App.saveNow, 150); };
App.saveNow = () => { App.writeData(JSON.stringify(App.S)); if (App.sync && App.sync.schedule) App.sync.schedule(); };
App.all = c => (App.S[c] || []).filter(r => !r.deleted);
App.get = (c, id) => id ? (App.S[c] || []).find(r => r.id === id) : null;
App.refLabel = (c, id) => { const r = App.get(c, id); return r ? App.schemas[c].label(r) : ''; };
App.catOf = id => App.S.settings.categories.find(c => c.id === id);
App.catName = id => (App.catOf(id) || {}).name || '';
App.catKind = id => (App.catOf(id) || {}).kind || '';
App.subInfo = (catId, sub) => { const c = App.catOf(catId); const s = c && c.subs.find(x => x.name === sub); return { pl: !(s && s.pl === false), cash: !(s && s.cash === false) }; };
App.nextNo = prefix => { const s = App.S.settings.counters; const fy = App.fyLabel(App.today()).slice(3); s[prefix] = (s[prefix] || 0) + 1; return prefix + '/' + fy + '/' + String(s[prefix]).padStart(4, '0'); };
App.audit = (action, c, rec, detail) => {
  const u = App.me();
  App.S.audit.unshift({ _dirty: 1, id: App.uid(), ts: new Date().toISOString(), user: u ? u.name : 'Owner', action, coll: c, recId: rec && rec.id, label: rec && App.schemas[c] ? App.schemas[c].label(rec) : '', detail: detail || '' });
  if (App.S.audit.length > 3000) App.S.audit.length = 3000;
};
App.upsert = (c, rec, silent) => {
  const now = new Date().toISOString(); const u = App.me();
  const arr = App.S[c]; const i = arr.findIndex(r => r.id === rec.id);
  if (i < 0) {
    rec.id = rec.id || App.uid(); rec.createdAt = now; rec.createdBy = u ? u.name : 'Owner'; rec.updatedAt = now; rec._dirty = 1; arr.push(rec);
    if (!silent) App.audit('Created', c, rec);
  } else {
    const old = arr[i]; const changes = Object.keys(rec).filter(k => !k.startsWith('_') && k !== 'updatedAt' && JSON.stringify(rec[k]) !== JSON.stringify(old[k])).map(k => k + ': ' + App.short(old[k]) + ' → ' + App.short(rec[k]));
    rec.updatedAt = now; rec.updatedBy = u ? u.name : 'Owner'; rec._dirty = 1; arr[i] = rec;
    if (!silent && changes.length) App.audit('Changed', c, rec, changes.join('; '));
  }
  App.save(); return rec;
};
App.short = v => { if (v == null || v === '') return '—'; if (Array.isArray(v)) return v.length + ' item(s)'; const s = typeof v === 'object' ? JSON.stringify(v) : String(v); return s.length > 40 ? s.slice(0, 40) + '…' : s; };
App.remove = (c, id) => { const r = App.get(c, id); if (!r) return; r.deleted = true; r.updatedAt = new Date().toISOString(); r._dirty = 1; App.audit('Deleted', c, r); App.save(); };
App.restore = (c, id) => { const r = App.get(c, id); if (!r) return; r.deleted = false; r.updatedAt = new Date().toISOString(); r._dirty = 1; App.audit('Restored', c, r); App.save(); };

/* ---------- simple forms: what shows by default, what was removed (fewer fields to fill) ---------- */
App.layout = {
  trips: { show: ['legType', 'customerId', 'origin', 'dest', 'vehicleMode', 'vehicleId', 'hiredReg', 'hireVendorId', 'hireAmount', 'driverId', 'freight', 'goods'], remove: ['parentTripId', 'loadedKm', 'emptyKm', 'deliveredAt', 'podDate', 'poRef'] },
  expenses: { show: ['catId', 'sub', 'qty', 'amount', 'vehicleId', 'odo', 'fullTank', 'files'], remove: ['time', 'receiptStatus', 'mode', 'buyer', 'unit', 'location', 'inFreight'] },
  vehicles: { show: ['reg', 'make', 'odo', 'defaultDriverId'], remove: ['vclass'] },
  drivers: { show: ['name', 'mobile', 'vehicleId', 'licExpiry'], remove: [] },
  customers: { show: ['name', 'mobile', 'creditDays'], remove: ['state', 'pan', 'terms', 'rates'] },
  vendors: { show: ['name', 'vtype', 'mobile'], remove: ['entityType', 'terms'] },
  invoices: { show: ['customerId', 'tripId', 'freight'], remove: [] },
  receipts: { show: ['customerId', 'amount', 'accountId'], remove: [] },
  advances: { show: ['driverId', 'amount'], remove: ['purpose', 'mode'] },
  documents: { show: ['vehicleId', 'driverId', 'type', 'expiry', 'files'], remove: [] },
  workOrders: { show: ['vehicleId', 'complaint', 'garageId', 'cost', 'files'], remove: ['partsList', 'nextDate', 'nextOdo'] },
  tyres: { show: ['serial', 'vehicleId', 'position', 'cost'], remove: [] },
  accounts: { show: ['name', 'type', 'opening', 'vehicleId', 'driverId'], remove: [] },
  moneyTx: { show: ['kind', 'fromAcc', 'toAcc', 'amount', 'principal', 'interest'], remove: [] },
  vendorBills: { show: ['vendorId', 'amount', 'files'], remove: [] },
  vendorPayments: { show: ['vendorId', 'amount', 'accountId'], remove: [] },
  taxRecords: { show: ['kind', 'amount', 'period', 'files'], remove: [] },
};
Object.entries(App.layout).forEach(([c, L]) => { const s = App.schemas[c]; s.fields = s.fields.filter(f => !L.remove.includes(f.k)); s.fields.forEach(f => { f.adv = !L.show.includes(f.k); }); });
App.woTotal = w => w.cost || ((w.parts || 0) + (w.labour || 0));

/* GSTIN → state, PAN and entity type (no need to type them) */
App.GST_STATES = { '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat', '26': 'Dadra & Nagar Haveli and Daman & Diu', '27': 'Maharashtra', '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry', '35': 'Andaman & Nicobar', '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh' };
App.gstInfo = g => {
  g = String(g || '').toUpperCase().replace(/\s/g, ''); if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(g)) return null;
  const pan = g.slice(2, 12), t = pan[3];
  return { state: App.GST_STATES[g.slice(0, 2)] || '', pan, entityType: t === 'P' || t === 'H' ? 'Individual / HUF' : (t === 'C' || t === 'F') ? 'Firm / company' : 'Other' };
};

/* Expense form: main fields depend on the category (what a correct record needs for that kind of expense) */
App.expMain = {
  _all: ['catId', 'sub', 'amount', 'date', 'paidBy', 'accountId', 'files'],
  fuel: ['vehicleId', 'tripId', 'qty', 'odo', 'fullTank', 'vendorId'],
  toll: ['vehicleId', 'tripId', 'plaza'],
  staff: ['driverId', 'tripId'],
  cargo: ['tripId', 'vehicleId', 'vendorId', 'recoverable'],
  repair: ['vehicleId', 'vendorId', 'odo', 'invoiceNo', 'payStatus'],
  tyre: ['vehicleId', 'vendorId', 'odo', 'invoiceNo', 'payStatus'],
  road: ['vehicleId', 'tripId', 'authority', 'officialReceipt'],
  insurance: ['vehicleId', 'vendorId', 'invoiceNo'],
  permit: ['vehicleId', 'authority', 'officialReceipt'],
  finance: ['vehicleId', 'vendorId'],
  office: ['vendorId', 'recurring'],
  tax: ['invoiceNo'],
};
(() => {
  const K = r => App.catKind(r.catId), F = k => App.schemas.expenses.fields.find(f => f.k === k);
  const realFuel = r => K(r) === 'fuel' && /Diesel|Petrol|CNG|LNG|Electric/.test(r.sub || '');
  App.schemas.expenses.fields.forEach(f => { f.adv = r => !App.expMain._all.concat(App.expMain[K(r)] || []).includes(f.k); });
  F('paidBy').req = true;
  F('qty').req = realFuel; F('qty').lf = r => 'Quantity (' + (/CNG|LNG/.test((App.get('vehicles', r.vehicleId) || {}).fuel || '') ? 'kg' : 'litres') + ')';
  F('odo').req = realFuel; F('odo').help = 'Needed for mileage. Look at the truck meter.';
  F('fullTank').lf = () => 'Filled the tank full';
  F('driverId').req = r => K(r) === 'staff';
  F('tripId').req = r => K(r) === 'cargo' && /Loading|Unloading|Hamali|Waiting/.test(r.sub || '');
  F('vendorId').req = r => ['repair', 'tyre'].includes(K(r));
  F('vendorId').lf = r => ({ fuel: 'Fuel station', repair: 'Garage / mechanic', tyre: 'Tyre dealer', insurance: 'Insurance company', finance: 'Bank / lender', cargo: 'Labour contractor (if any)', office: 'Paid to' }[K(r)]);
  F('plaza').req = r => K(r) === 'toll' && /toll/i.test(r.sub || ''); F('plaza').show = r => K(r) === 'toll';
  F('authority').req = r => K(r) === 'permit'; F('authority').lf = r => K(r) === 'permit' ? 'Government office / authority (RTO, police…)' : '';
  F('officialReceipt').lf = r => /challan|penalty/i.test(r.sub || '') ? 'Challan number' : '';
  F('invoiceNo').lf = r => ({ insurance: 'Policy number', tax: 'Challan / reference number', repair: 'Garage bill number', tyre: 'Bill number' }[K(r)]);
  F('payStatus').lf = r => ['repair', 'tyre'].includes(K(r)) ? 'Paid now or later?' : '';
  F('recoverable').lf = () => 'Customer will pay this back';
  F('tripId').lf = r => App.calc && r.tripId ? '' : (['fuel', 'toll', 'road'].includes(K(r)) ? 'Trip (if on a trip)' : '');
})();

/* ===== Type-based forms: each form shows what a correct record needs for its type =====
   Sources (Dec 2026): GTA GST 5% or 18% with ITC from 22 Sep 2025; TDS on contractors moved to
   s.393 Income-tax Act 2025 from 1 Apr 2026 (no TDS for transporters owning ≤10 goods carriages with
   PAN + declaration); fitness renewal 2 yrs up to 8 yrs old, then 1 yr (CMVR r.62); national permit
   5 yrs with yearly authorisation; transport licence 5 yrs; PUC validity by BS norm and age (Nov 2026);
   e-way bill generally above ₹50,000, 1 day per 200 km. Suggestions only — always check the document. */
(() => {
  const A = App, S = c => A.schemas[c], F = (c, k) => S(c).fields.find(f => f.k === k);
  const set = (c, k, p) => { const f = F(c, k); if (f) Object.assign(f, p); else console.warn('missing field', c, k); };
  const add = (c, after, f) => { const a = S(c).fields; const i = a.findIndex(x => x.k === after); a.splice(i < 0 ? a.length : i + 1, 0, f); };
  const main = (c, k, cond) => set(c, k, { adv: cond ? r => !cond(r) : false });
  const toFront = (c, keys) => { const a = S(c).fields; keys.slice().reverse().forEach(k => { const i = a.findIndex(f => f.k === k); if (i > 0) a.unshift(a.splice(i, 1)[0]); }); };
  const co = () => A.S.settings.company;

  /* ---- Trucks: ownership, loan, fuel, emission norm, permit ---- */
  const own = r => !r.ownership || r.ownership === 'Owned', leased = r => r.ownership === 'Leased';
  set('vehicles', 'ownership', { t: 'chips', adv: false });
  add('vehicles', 'ownership', { k: 'onLoan', l: 'Bought on loan?', t: 'bool', show: own, adv: false });
  set('vehicles', 'vendorId', { lf: r => leased(r) ? 'Leased from' : 'Truck owner', req: r => !own(r), adv: r => own(r) });
  add('vehicles', 'vendorId', { k: 'permitType', l: 'Permit', t: 'chips', o: ['National permit', 'State permit', 'Not needed (local)'], def: 'National permit', adv: false });
  const loanish = r => (own(r) && r.onLoan) || leased(r);
  set('vehicles', 'lender', { lf: () => 'Bank / finance company', show: r => own(r) && r.onLoan, req: r => own(r) && r.onLoan, adv: false });
  set('vehicles', 'emi', { lf: r => leased(r) ? 'Monthly lease rent' : 'Monthly EMI', show: loanish, req: loanish, adv: false });
  set('vehicles', 'emiDay', { l: 'Due on day of month', show: loanish, adv: false });
  set('vehicles', 'loanEnd', { lf: r => leased(r) ? 'Lease ends on' : 'Last EMI date', show: loanish, adv: false });
  set('vehicles', 'purchaseDate', { show: own }); set('vehicles', 'purchaseValue', { show: own });
  set('vehicles', 'fuel', { t: 'chips', adv: false });
  add('vehicles', 'fuel', { k: 'bs', l: 'Emission norm (on RC)', t: 'chips', o: ['BS-VI', 'BS-IV', 'BS-III or older'], def: 'BS-VI', show: r => r.fuel !== 'Electric', adv: false, help: 'Decides how often PUC is due' });
  set('vehicles', 'year', { adv: false, help: 'Decides fitness renewal: every 2 years up to 8 years old, then every year' });
  set('vehicles', 'body', { adv: false });
  add('vehicles', 'body', { k: 'hazardous', l: 'Carries hazardous goods (fuel, gas, chemicals)', t: 'bool', show: r => /Tanker/.test(r.body || '') || r.hazardous, adv: false });

  /* ---- Drivers: licence, hazardous endorsement, pay type ---- */
  const drv = r => r.kind !== 'Helper';
  set('drivers', 'kind', { t: 'chips', adv: false });
  set('drivers', 'licence', { req: drv, adv: false });
  set('drivers', 'licExpiry', { req: drv, help: 'Transport licences are valid 5 years at a time' });
  set('drivers', 'licClass', { adv: false, ph: 'HGMV / HTV / TRANS' });
  add('drivers', 'licClass', { k: 'hazEndorse', l: 'Has hazardous goods endorsement', t: 'bool', show: r => drv(r) && A.all('vehicles').some(v => v.hazardous), adv: false });
  add('drivers', 'hazEndorse', { k: 'hazExpiry', l: 'Hazardous endorsement valid till', t: 'date', show: r => drv(r) && r.hazEndorse, req: r => drv(r) && r.hazEndorse, adv: false });
  set('drivers', 'salaryType', { t: 'chips', def: 'Fixed monthly', adv: false });
  set('drivers', 'salary', { lf: r => ({ 'Per trip': 'Amount per trip', Daily: 'Daily wage' }[r.salaryType] || 'Monthly salary'), adv: false });
  set('drivers', 'bhattaType', { t: 'chips', def: 'Daily', adv: false });
  set('drivers', 'bhatta', { lf: r => ({ Daily: 'Bhatta per day', 'Per trip': 'Bhatta per trip', Fixed: 'Fixed bhatta per month' }[r.bhattaType] || 'Bhatta'), show: r => r.bhattaType && r.bhattaType !== 'None', adv: false });

  /* ---- Customers: GST, how they pay, TDS ---- */
  add('customers', 'mobile', { k: 'gstReg', l: 'Has a GST number?', t: 'chips', o: ['Yes', 'No'], def: 'Yes', adv: false });
  set('customers', 'gstin', { show: r => r.gstReg !== 'No', req: r => r.gstReg !== 'No', adv: false, help: 'State and PAN are read from it' });
  add('customers', 'gstin', { k: 'payTerms', l: 'How do they pay?', t: 'chips', o: ['Credit', 'Advance', 'On delivery'], def: 'Credit', adv: false });
  set('customers', 'creditDays', { show: r => r.payTerms !== 'Advance' && r.payTerms !== 'On delivery', req: r => r.payTerms === 'Credit' || !r.payTerms, adv: false });
  set('customers', 'creditLimit', { show: r => !r.payTerms || r.payTerms === 'Credit', adv: false });
  add('customers', 'creditLimit', { k: 'tdsDeducts', l: 'They deduct TDS from our bills', t: 'bool', show: r => r.gstReg !== 'No', adv: false });

  /* ---- Vendors: by type (truck owners need PAN + TDS declaration) ---- */
  const truckOwner = r => /Truck owner/.test(r.vtype || ''), contractor = r => /Truck owner|Broker|Labour/.test(r.vtype || '');
  set('vendors', 'vtype', { t: 'chips', adv: false });
  set('vendors', 'gstin', { adv: r => contractor(r) });
  set('vendors', 'pan', { show: r => contractor(r) || r.pan, req: contractor, adv: r => !contractor(r), help: 'Without PAN, TDS is deducted at a higher rate' });
  add('vendors', 'pan', { k: 'vehicleCount', l: 'How many trucks do they own?', t: 'num', show: truckOwner, req: truckOwner, adv: false });
  add('vendors', 'vehicleCount', { k: 'declReceived', l: 'Signed declaration received (owns 10 or fewer trucks)', t: 'bool', show: r => truckOwner(r) && r.vehicleCount > 0 && r.vehicleCount <= 10, adv: false });
  set('vendors', 'bank', { adv: r => !contractor(r) });
  set('vendors', 'tds', { adv: r => !contractor(r) });
  set('vendors', 'tdsSection', { adv: false }); set('vendors', 'tdsRate', { adv: false });
  set('vendors', 'tdsDecl', { show: r => truckOwner(r) && r.declReceived, l: 'Declaration date / reference' });

  /* ---- Trips: rate type, goods value → e-way bill, consignment note, multi-stop, transshipment ---- */
  const loaded = r => r.legType !== 'Return empty';
  set('trips', 'rateType', { t: 'chips', show: loaded, adv: false });
  set('trips', 'rate', { lf: r => r.rateType === 'Per km' ? 'Rate per km' : 'Rate per tonne', req: r => loaded(r) && /tonne|km/.test(r.rateType || ''), adv: false });
  set('trips', 'qty', { lf: r => r.rateType === 'Per tonne' ? 'Weight (tonnes)' : 'Gross weight / quantity', req: r => loaded(r) && r.rateType === 'Per tonne', show: loaded, adv: r => !(loaded(r) && (r.rateType === 'Per tonne' || co().issuesCN)) });
  set('trips', 'plannedKm', { req: r => loaded(r) && r.rateType === 'Per km', adv: r => !(r.rateType === 'Per km' || r.ewbNo) });
  set('trips', 'freight', { show: r => loaded(r) && r.rateType !== 'Fixed contract', req: r => loaded(r) && (!r.rateType || r.rateType === 'Per trip'), help: '' , lf: r => /tonne|km/.test(r.rateType || '') ? 'Freight (worked out from rate — you can change it)' : 'Agreed freight (before GST)' });
  add('trips', 'goods', { k: 'goodsValue', l: 'Value of goods (from customer invoice)', t: 'money', show: loaded, adv: false, help: 'Above ₹50,000 an e-way bill is usually needed' });
  set('trips', 'ewbNo', { adv: r => !(loaded(r) && ((r.goodsValue || 0) > 5000000 || r.ewbNo)) });
  set('trips', 'ewbValid', { adv: r => !(loaded(r) && ((r.goodsValue || 0) > 5000000 || r.ewbNo)), help: 'Suggested: 1 day per 200 km from Part-B entry. Check the e-way bill.' });
  set('trips', 'lrNo', { lf: () => 'LR / consignment note number', adv: r => !(loaded(r) && co().issuesCN) });
  set('trips', 'consignee', { show: loaded, adv: r => !(loaded(r) && co().issuesCN) });
  set('trips', 'consignor', { show: loaded, help: 'Leave blank if it is the customer' });
  set('trips', 'route', { lf: () => 'Stops (one per line)', show: r => r.legType === 'Multi-stop' || r.route, req: r => r.legType === 'Multi-stop', adv: r => r.legType !== 'Multi-stop' });
  set('trips', 'ewbVehicleLog', { lf: () => 'Vehicle change (new truck number, place, time)', show: r => r.legType === 'Transshipment' || r.ewbVehicleLog, adv: r => r.legType !== 'Transshipment' });
  set('trips', 'loadAddr', { show: loaded }); set('trips', 'delAddr', { show: loaded });

  /* ---- Freight invoices: GST only if registered; rate 5% or 18% when forward charge ---- */
  set('invoices', 'gstMode', { t: 'chips', show: () => co().gstReg, adv: false, help: 'Option is chosen once a year with your CA' });
  set('invoices', 'gstRate', { t: 'chips', req: r => co().gstReg && r.gstMode === 'Forward charge', show: r => co().gstReg && r.gstMode === 'Forward charge', adv: false, help: '5% without input credit, or 18% with input credit (from 22 Sep 2025)' });
  set('invoices', 'irn', { adv: false }); set('invoices', 'ackNo', { adv: false });
  set('invoices', 'dueDate', { adv: false });

  /* ---- Money received / vendor payments: method decides reference fields ---- */
  const METHODS = ['Cash', 'UPI', 'Bank transfer', 'Cheque'];
  const accFor = m => m === 'Cash' ? /cash/i : m === 'UPI' ? /UPI|Bank/ : /Bank/;
  [['receipts', 'Received into'], ['vendorPayments', 'Paid from']].forEach(([c, lab]) => {
    set(c, 'mode', { t: 'chips', o: METHODS, def: 'UPI', l: 'How?', adv: false, req: true });
    toFront(c, []); const a = S(c).fields; const mi = a.findIndex(f => f.k === 'mode'), ai = a.findIndex(f => f.k === 'accountId'); if (mi > ai) a.splice(ai, 0, a.splice(mi, 1)[0]);
    set(c, 'accountId', { l: lab, filter: (x, r) => !r.mode || accFor(r.mode).test(x.type || ''), adv: false });
    set(c, 'ref', { lf: r => ({ UPI: 'UPI reference number', 'Bank transfer': 'UTR number', Cheque: 'Cheque number' }[r.mode] || 'Reference'), show: r => r.mode !== 'Cash', req: r => r.mode === 'Cheque', adv: false });
  });
  set('receipts', 'chequeStatus', { show: r => r.mode === 'Cheque', adv: false });
  set('receipts', 'tds', { lf: () => 'TDS deducted by customer (if any)', adv: r => !((A.get('customers', r.customerId) || {}).tdsDeducts || r.tds) });
  set('vendorPayments', 'billId', { adv: r => !A.all('vendorBills').some(b => b.vendorId === r.vendorId && A.calc.billOutstanding(b) > 0) });
  set('vendorPayments', 'tds', { adv: r => !(A.get('vendors', r.vendorId) || {}).tds, lf: () => 'TDS deducted by us' });

  /* ---- Driver advances: what happened decides the account label ---- */
  set('advances', 'kind', { adv: false });
  set('advances', 'accountId', { lf: r => r.kind === 'Cash returned by driver' ? 'Returned into' : 'Given from', adv: false });
  set('advances', 'tripId', { adv: r => r.kind !== 'Advance given' });

  /* ---- Documents: fields by document type ---- */
  const T = r => r.type || '', is = re => r => re.test(T(r));
  const ins = is(/insurance/i), puc = is(/PUC/), fit = is(/Fitness/), np = is(/National permit/), sp = is(/State permit/), tax = is(/Road tax/), dl = is(/Driving licence/), rc = is(/Registration/);
  const needsExpiry = r => (ins(r) || puc(r) || fit(r) || np(r) || sp(r) || dl(r) || (tax(r) && !r.lifetime));
  toFront('documents', ['type']);
  set('documents', 'type', { t: 'select', adv: false });
  set('documents', 'number', { adv: r => /Purchase invoice|Other/.test(T(r)), lf: r => ins(r) ? 'Policy number' : puc(r) ? 'PUC certificate number' : (np(r) || sp(r)) ? 'Permit number' : rc(r) ? 'RC number' : dl(r) ? 'Licence number' : /FASTag/.test(T(r)) ? 'Tag / customer ID' : /Loan/.test(T(r)) ? 'Loan account number' : '' });
  set('documents', 'issue', { adv: r => !(ins(r) || puc(r) || fit(r) || np(r) || sp(r) || tax(r)), lf: r => ins(r) ? 'Policy start date' : puc(r) ? 'Test date' : tax(r) ? 'Paid on' : '' });
  set('documents', 'expiry', { show: r => !(tax(r) && r.lifetime), req: needsExpiry, adv: r => !needsExpiry(r), lf: r => (np(r) || sp(r)) ? 'Permit valid till' : tax(r) ? 'Tax paid till' : ins(r) ? 'Policy end date' : '', help: 'Filled in from current rules when you enter the start date — always check the date printed on the document' });
  add('documents', 'expiry', { k: 'authExpiry', l: 'Authorisation valid till (renewed every year)', t: 'date', show: np, req: np, adv: false });
  add('documents', 'authExpiry', { k: 'states', l: 'States covered', t: 'text', show: r => np(r) || sp(r), adv: false });
  add('documents', 'states', { k: 'lifetime', l: 'One-time / lifetime tax paid', t: 'bool', show: tax, adv: false });
  set('documents', 'insurer', { req: ins, adv: false }); set('documents', 'coverage', { t: 'chips', o: ['Third-party only', 'Comprehensive', 'Goods in transit'], req: ins, adv: false });
  set('documents', 'premium', { adv: false }); set('documents', 'authority', { adv: r => !(np(r) || sp(r) || fit(r)), lf: r => fit(r) ? 'Testing station / RTO' : '' });
  set('documents', 'docStatus', { adv: true });
  set('documents', 'vehicleId', { req: r => r.forType === 'Truck' || !r.forType }); set('documents', 'driverId', { req: r => r.forType === 'Driver' });

  /* ---- Work orders: by work type ---- */
  const wt = re => r => re.test(r.type || '');
  toFront('workOrders', ['type']);
  set('workOrders', 'type', { t: 'chips', adv: false });
  add('workOrders', 'complaint', { k: 'serviceItems', l: 'What was serviced?', t: 'multi', o: () => (A.S.settings.lists.serviceItems || A.lists.serviceItems), show: wt(/Preventive/), adv: false });
  set('workOrders', 'complaint', { lf: r => /Preventive/.test(r.type || '') ? 'Notes' : /Breakdown|Accident/.test(r.type || '') ? 'What happened?' : 'What is the problem?', req: r => !/Preventive|Inspection/.test(r.type || '') });
  add('workOrders', 'garageId', { k: 'location', l: 'Where did it break down?', t: 'text', show: wt(/Breakdown/), adv: false });
  add('workOrders', 'location', { k: 'claimNo', l: 'Insurance claim number', t: 'text', show: wt(/Accident/), adv: false });
  set('workOrders', 'tripId', { adv: r => !/Breakdown|Accident/.test(r.type || '') });
  set('workOrders', 'odo', { adv: r => !/Preventive/.test(r.type || ''), req: wt(/Preventive/), help: 'Needed to know when the next service is due' });

  /* ---- Tyres: by status ---- */
  toFront('tyres', ['status']);
  const st = re => r => re.test(r.status || '');
  set('tyres', 'status', { t: 'chips', adv: false });
  set('tyres', 'vehicleId', { show: r => !/In stock/.test(r.status || ''), req: st(/Fitted/), adv: false });
  set('tyres', 'position', { show: st(/Fitted/), req: st(/Fitted/), adv: false });
  set('tyres', 'fitDate', { show: r => !/In stock/.test(r.status || ''), adv: r => !/Fitted/.test(r.status || '') });
  set('tyres', 'fitOdo', { show: r => !/In stock/.test(r.status || ''), req: st(/Fitted/), adv: r => !/Fitted/.test(r.status || '') });
  ['removeDate', 'removeOdo', 'removeReason'].forEach(k => set('tyres', k, { show: st(/Removed|Scrapped|Retread/), req: st(/Removed|Scrapped/), adv: false }));
  set('tyres', 'retreads', { show: st(/Retread/), adv: false }); set('tyres', 'retreadCost', { show: r => /Retread/.test(r.status || '') || r.retreadCost, adv: r => !/Retread/.test(r.status || '') });

  /* ---- Accounts: by type ---- */
  const at = re => r => re.test(r.type || '');
  set('accounts', 'type', { t: 'chips', adv: false });
  set('accounts', 'issuer', { show: r => !/cash/i.test(r.type || ''), adv: false, lf: r => /Bank/.test(r.type || '') ? 'Bank name' : /UPI/.test(r.type || '') ? 'UPI ID / linked bank' : /FASTag/.test(r.type || '') ? 'FASTag bank' : /Fuel/.test(r.type || '') ? 'Card company' : '' });
  set('accounts', 'number', { show: r => !/cash/i.test(r.type || ''), adv: r => !/Bank|FASTag|Fuel/.test(r.type || ''), lf: r => /FASTag/.test(r.type || '') ? 'Tag ID' : 'Account / card number (last 4 digits is enough)' });
  set('accounts', 'vehicleId', { req: at(/FASTag/) }); set('accounts', 'driverId', { req: at(/Driver cash/) });
  set('accounts', 'lowAlert', { show: at(/FASTag|Fuel|cash/i), adv: r => !/FASTag|Fuel/.test(r.type || '') });

  /* ---- Money movements: kind decides which accounts can be picked ---- */
  const FROM = { 'Cash withdrawal': /Bank|UPI/, 'Cash deposit': /cash/i, 'FASTag recharge': /Bank|UPI/, 'Fuel card top-up': /Bank|UPI/ };
  const TO = { 'Cash withdrawal': /cash/i, 'Cash deposit': /Bank/, 'FASTag recharge': /FASTag/, 'Fuel card top-up': /Fuel/ };
  set('moneyTx', 'fromAcc', { filter: (x, r) => !FROM[r.kind] || FROM[r.kind].test(x.type || ''), req: r => A.calc.mkHasFrom(r.kind), lf: r => ({ 'Cash withdrawal': 'From bank', 'Cash deposit': 'From cash box', 'FASTag recharge': 'Paid from', 'Loan EMI payment': 'Paid from' }[r.kind] || '') });
  set('moneyTx', 'toAcc', { filter: (x, r) => !TO[r.kind] || TO[r.kind].test(x.type || ''), req: r => A.calc.mkHasTo(r.kind), lf: r => ({ 'Cash withdrawal': 'Into cash box', 'Cash deposit': 'Into bank', 'FASTag recharge': 'FASTag wallet', 'Fuel card top-up': 'Fuel card' }[r.kind] || '') });
  set('moneyTx', 'vehicleId', { req: r => r.kind === 'Loan EMI payment', adv: r => !/Loan|FASTag/.test(r.kind || '') });
  set('moneyTx', 'principal', { req: r => r.kind === 'Loan EMI payment' }); set('moneyTx', 'interest', { req: r => r.kind === 'Loan EMI payment', help: 'Only interest counts as an expense. See the bank\'s EMI schedule.' });
  set('moneyTx', 'notes', { lf: r => /Other|Refund|Loan received/.test(r.kind || '') ? 'What is it for?' : '', req: r => /Other income|Other payment/.test(r.kind || ''), adv: r => !/Other|Refund|Loan received/.test(r.kind || '') });
  set('moneyTx', 'ref', { adv: r => !/Transfer|recharge|top-up|EMI|Loan|Refund/.test(r.kind || '') });

  /* ---- Vendor bills: by bill type ---- */
  const bk = re => r => re.test(r.kind || '');
  toFront('vendorBills', ['kind']);
  set('vendorBills', 'kind', { t: 'chips', adv: false });
  set('vendorBills', 'tripId', { req: bk(/Hired|Brokerage/), adv: r => !/Hired|Brokerage/.test(r.kind || '') });
  set('vendorBills', 'vehicleId', { adv: r => !/Purchase|Service/.test(r.kind || '') });
  set('vendorBills', 'catId', { adv: false, req: bk(/Purchase|Service/) }); set('vendorBills', 'sub', { adv: false, req: bk(/Purchase|Service/) });
  set('vendorBills', 'no', { adv: false }); set('vendorBills', 'dueDate', { adv: false });
  set('vendorBills', 'gstAmt', { adv: r => !(A.get('vendors', r.vendorId) || {}).gstin });
  ['tdsSection', 'tdsRate'].forEach(k => set('vendorBills', k, { adv: r => !(A.get('vendors', r.vendorId) || {}).tds }));

  /* ---- Tax records: by tax type ---- */
  const tk = re => r => re.test(r.kind || '');
  set('taxRecords', 'kind', { t: 'chips' });
  set('taxRecords', 'period', { lf: r => /GST/.test(r.kind || '') ? 'Return month (e.g. Nov 2026)' : /TDS/.test(r.kind || '') ? 'Quarter (e.g. Q3 FY 2026-27)' : /Advance/.test(r.kind || '') ? 'Instalment (Jun / Sep / Dec / Mar)' : '' });
  set('taxRecords', 'challan', { lf: r => /GST/.test(r.kind || '') ? 'CPIN / CIN' : /TDS|Advance|Self/.test(r.kind || '') ? 'BSR code + challan serial number' : '', req: true, adv: false });
  set('taxRecords', 'section', { show: tk(/TDS/), req: tk(/TDS/), adv: false, ph: '393(1) — contractors (old 194C)' });
  set('taxRecords', 'accountId', { adv: false });

  /* ---- Users & service plans ---- */
  set('users', 'driverId', { req: r => r.role === 'Driver' });
  set('users', 'approvalLimit', { show: r => /Accountant|Fleet|Cashier/.test(r.role || '') });
  set('schedules', 'everyKm', { req: r => !r.everyDays, help: 'Fill km, days, or both' }); set('schedules', 'everyDays', { req: r => !r.everyKm });
  set('schedules', 'lastOdo', { req: r => !!r.everyKm }); set('schedules', 'lastDate', { req: r => !!r.everyDays });

  /* ---- Expenses: salary month and allowance days ---- */
  add('expenses', 'driverId', { k: 'period', l: 'Salary for month', t: 'month', show: r => /salary/i.test(r.sub || ''), req: r => /salary/i.test(r.sub || '') });
  add('expenses', 'period', { k: 'days', l: 'Number of days', t: 'num', show: r => /Daily allowance|Night allowance|Food allowance/.test(r.sub || ''), help: 'Amount = days × the driver\'s bhatta rate' });
  App.expMain.staff.push('period', 'days');
  S('expenses').fields.filter(f => ['period', 'days'].includes(f.k)).forEach(f => { f.adv = r => !App.expMain._all.concat(App.expMain[App.catKind(r.catId)] || []).includes(f.k); });
})();

/* Expiry suggestions from current rules (always shown as editable suggestions) */
App.suggestExpiry = r => {
  const A = App, v = A.get('vehicles', r.vehicleId) || {}, start = r.issue; if (!start) return null;
  const age = v.year ? new Date().getFullYear() - v.year : null, plus = (y, m) => { const d = A.pd(start); d.setFullYear(d.getFullYear() + y); d.setMonth(d.getMonth() + (m || 0)); d.setDate(d.getDate() - 1); return A.dstr(d); };
  const t = r.type || '';
  if (/insurance/i.test(t)) return plus(1);
  if (/Fitness/.test(t)) return age != null && age > 8 ? plus(1) : plus(2);
  if (/PUC/.test(t)) { if (v.fuel === 'Electric') return null; if (/BS-III/.test(v.bs || '')) return plus(0, 3); if (/BS-IV/.test(v.bs || '')) return plus(0, 6); if (age == null) return plus(1); return age <= 6 ? plus(2) : age <= 10 ? plus(1) : plus(0, 6); }
  if (/National permit|State permit/.test(t)) return plus(5);
  if (/Driving licence/.test(t)) return plus(5);
  return null;
};
