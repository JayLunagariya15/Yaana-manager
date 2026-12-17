/* Yaana 3 core: data, storage on the phone, helpers.
   Money is stored in paise (whole numbers) so sums never drift. Dates are 'YYYY-MM-DD'. */
'use strict';
window.App = window.App || {};
(function () {
const A = window.App;
A.$ = s => document.querySelector(s);
A.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
A.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
A.pad = n => String(n).padStart(2, '0');
A.iso = d => d.getFullYear() + '-' + A.pad(d.getMonth() + 1) + '-' + A.pad(d.getDate());
A.today = () => A.iso(new Date());
A.pd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
A.addDays = (s, n) => { const d = A.pd(s) || new Date(); d.setDate(d.getDate() + n); return A.iso(d); };
A.days = (from, to) => { const a = A.pd(from), b = A.pd(to || A.today()); return a && b ? Math.round((b - a) / 864e5) : 0; };
A.MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
A.MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
A.fdate = s => { const d = A.pd(s); return d ? d.getDate() + ' ' + A.MON[d.getMonth()] + ' ' + d.getFullYear() : ''; };
A.sdate = s => { const d = A.pd(s); return d ? d.getDate() + ' ' + A.MON[d.getMonth()] : ''; };
A.fdateNum = s => { const d = A.pd(s); return d ? A.pad(d.getDate()) + '-' + A.pad(d.getMonth() + 1) + '-' + d.getFullYear() : ''; };
A.monthStart = (s) => (s || A.today()).slice(0, 8) + '01';
/* money: paise in, text out */
A.rs = p => Math.round((p || 0) / 100);
A.money = p => { const r = A.rs(p); return (r < 0 ? '−₹' : '₹') + Math.abs(r).toLocaleString('en-IN'); };
A.toPaise = v => { const n = parseFloat(String(v == null ? '' : v).replace(/[,₹\s]/g, '')); return isFinite(n) ? Math.round(n * 100) : 0; };
A.inVal = p => p ? String(Math.round(p) / 100).replace(/\.0+$/, '') : '';
A.num = (n, d = 0) => (+n || 0).toLocaleString('en-IN', { maximumFractionDigits: d, minimumFractionDigits: d });
A.litres = v => (+v || 0).toLocaleString('en-IN', { maximumFractionDigits: 1 });
A.sum = (arr, f) => arr.reduce((t, x) => t + (+f(x) || 0), 0);
A.plate = reg => { const m = String(reg || '').toUpperCase().replace(/[\s-]+/g, '').match(/^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{1,4})$/); return m ? [m[1], m[2], m[3], m[4]].filter(Boolean).join(' ') : String(reg || '').toUpperCase(); };
A.initials = s => String(s || 'Y').split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();

/* ---------- data shape ---------- */
A.COLLS = ['trucks', 'drivers', 'parties', 'trips', 'expenses', 'receipts', 'advances'];
A.PAPERS = ['Insurance', 'PUC', 'Fitness', 'Permit', 'Road tax', 'RC'];
A.EXP_TYPES = () => [
  { id: 'diesel', name: 'Diesel', icon: 'fuel' }, { id: 'toll', name: 'Toll', icon: 'toll' }, { id: 'bhatta', name: 'Bhatta', icon: 'user' },
  { id: 'repair', name: 'Repair', icon: 'wrench' }, { id: 'loading', name: 'Loading', icon: 'box' }, { id: 'rto', name: 'RTO / police', icon: 'doc' },
  { id: 'salary', name: 'Salary', icon: 'people' }, { id: 'tyre', name: 'Tyre', icon: 'tyre' }, { id: 'hire', name: 'Truck hire', icon: 'truck' },
  { id: 'other', name: 'Other', icon: 'dots' }];
A.defaults = () => ({
  company: { name: '', owner: '', phone: '', gstin: '', address: '' },
  theme: { mode: 'auto', size: 'normal', gu: true },
  pin: '', onboarded: false, openingCash: 0, openingBank: 0, seen: {}, files: [], last: {},
  expTypes: A.EXP_TYPES(),
  google: { email: '', name: '', picture: '', lastBackup: '', lastTry: '', lastError: '', auto: true, photos: true, folderId: '', photoFolderId: '', uploaded: {}, skipped: false, clientId: '' },
});
A.blank = () => { const s = { v: 3, settings: A.defaults() }; A.COLLS.forEach(c => s[c] = []); return s; };
A.normalize = s => {
  if (!s) return A.blank();
  if (!s.v || s.v < 3) s = A.migrate(s);
  const d = A.defaults();
  A.COLLS.forEach(c => { if (!Array.isArray(s[c])) s[c] = []; });
  s.settings = Object.assign(d, s.settings || {});
  ['company', 'theme', 'google'].forEach(k => s.settings[k] = Object.assign(A.defaults()[k], s.settings[k] || {}));
  if (!Array.isArray(s.settings.expTypes) || !s.settings.expTypes.length) s.settings.expTypes = A.EXP_TYPES();
  s.v = 3; return s;
};

/* ---------- carry over data from Yaana 1–2 ---------- */
A.migrate = o => {
  const s = A.blank(), os = o.settings || {}, st = s.settings;
  const live = c => (o[c] || []).filter(r => !r.deleted);
  st.company.name = (os.company || {}).name || '';
  st.company.address = (os.company || {}).address || ''; st.company.gstin = (os.company || {}).gstin || '';
  const owner = live('users').find(u => u.role === 'Owner / Admin') || live('users')[0];
  if (owner) { st.company.owner = owner.name || ''; st.company.phone = owner.mobile || ''; if (owner.pin) st.pin = String(owner.pin); }
  if (os.theme) { st.theme.mode = os.theme.mode || 'auto'; st.theme.size = os.theme.size || 'normal'; st.theme.gu = os.theme.gu !== false; }
  if (os.google) Object.assign(st.google, os.google);
  st.onboarded = !!os.onboarded || live('trips').length > 0 || live('vehicles').length > 0;
  st.files = (os.fileIndex || []).map(f => ({ id: f.id, name: f.name, type: f.type, size: f.size }));
  const cats = {}; (os.categories || []).forEach(c => cats[c.id] = c.kind);
  const typeOf = e => { const k = cats[e.catId] || '', sub = (e.sub || '').toLowerCase();
    if (k === 'fuel' || /diesel|fuel|cng|adblue|def/.test(sub)) return 'Diesel'; if (k === 'toll' || /toll|fastag/.test(sub)) return 'Toll';
    if (/salary/.test(sub)) return 'Salary'; if (k === 'staff' || /bhatta|allowance|food/.test(sub)) return 'Bhatta';
    if (k === 'repair') return 'Repair'; if (k === 'tyre') return 'Tyre'; if (k === 'cargo') return 'Loading';
    if (k === 'permit' || k === 'road' && /police|rto|challan|fine|penalty/.test(sub)) return 'RTO / police';
    if (/hire|market vehicle/.test(sub)) return 'Truck hire'; return 'Other'; };
  const docType = t => ({ 'Motor insurance': 'Insurance', 'PUC certificate': 'PUC', 'Fitness certificate': 'Fitness', 'National permit': 'Permit', 'State permit / authorization': 'Permit', 'Road tax / vehicle tax': 'Road tax', 'Registration Certificate (RC)': 'RC' }[t]);
  const docs = live('documents');
  s.trucks = live('vehicles').map(v => { const papers = {};
    docs.filter(d => d.vehicleId === v.id && docType(d.type)).forEach(d => { const k = docType(d.type), ex = d.authExpiry || d.expiry || ''; if (!papers[k] || (ex > (papers[k].expiry || ''))) papers[k] = { expiry: ex, files: (d.files || []).map(f => f.id || f) }; });
    return { id: v.id, reg: A.plate(v.reg), model: [v.make, v.model].filter(Boolean).join(' '), driverId: v.defaultDriverId || '', papers, sold: ['Sold', 'Retired'].includes(v.status) }; });
  s.drivers = live('drivers').map(d => ({ id: d.id, name: d.name || '', mobile: d.mobile || '', licenceExpiry: d.licExpiry || '', salary: d.salary || 0, bhatta: d.bhatta || 0 }));
  s.parties = live('customers').map(c => ({ id: c.id, name: c.name || '', mobile: c.mobile || '', gstin: c.gstin || '', opening: c.opening || 0 }));
  const done = ['Delivered', 'POD pending', 'POD received', 'Expense settlement pending', 'Customer invoice pending', 'Partially paid', 'Closed', 'Delivery reached'];
  s.trips = live('trips').filter(t => t.status !== 'Draft' && t.status !== 'Cancelled / disputed').map(t => ({ id: t.id, truckId: t.vehicleId || '', hiredReg: t.vehicleId ? '' : (t.hiredReg || ''), driverId: t.driverId || '', partyId: t.customerId || '', from: t.origin || '', to: t.dest || '', date: t.bookingDate || t.loadDate && t.loadDate.slice(0, 10) || A.today(), freight: t.legType === 'Return empty' ? 0 : (t.freight || 0), lrNo: t.lrNo || '', goods: t.goods || '', weight: t.qty ? (t.qty + ' ' + (t.unit || '')).trim() : '', advance: t.advanceReceived || 0, notes: t.instructions || '', status: done.includes(t.status) ? 'Delivered' : 'On the way', deliveredOn: (t.deliveredAt || '').slice(0, 10), files: (t.files || []).concat(t.podFiles || []).map(f => f.id || f) }));
  const pb = v => /^Driver/.test(v || '') ? 'Driver' : /cash/i.test(v || '') ? 'Cash' : 'UPI / bank';
  s.expenses = live('expenses').filter(e => e.status !== 'Rejected').map(e => ({ id: e.id, type: typeOf(e), amount: e.amount || 0, truckId: e.vehicleId || '', tripId: e.tripId || '', driverId: e.driverId || '', paidBy: pb(e.paidBy), litres: typeOf(e) === 'Diesel' ? (e.qty || '') : '', km: e.odo || '', date: e.date || A.today(), files: (e.files || []).map(f => f.id || f), note: e.notes || '' }));
  const invTrip = {}; live('invoices').forEach(i => invTrip[i.id] = i.tripId);
  s.receipts = live('receipts').map(r => ({ id: r.id, partyId: r.customerId || '', tripId: invTrip[r.invoiceId] || '', amount: (r.amount || 0) + (r.tds || 0), mode: r.mode === 'Cash' ? 'Cash' : r.mode === 'Cheque' ? 'Cheque' : 'UPI / bank', date: r.date || A.today(), note: r.notes || '' }));
  s.advances = live('advances').filter(a => a.kind !== 'Recovered from salary').map(a => ({ id: a.id, driverId: a.driverId || '', tripId: a.tripId || '', amount: a.amount || 0, kind: a.kind === 'Cash returned by driver' ? 'Returned' : a.kind === 'Reimbursement paid to driver' ? 'Paid' : 'Given', mode: 'Cash', date: a.date || A.today() }));
  const accs = live('accounts'); st.openingCash = A.sum(accs.filter(a => /cash/i.test(a.type || '')), a => a.opening); st.openingBank = A.sum(accs.filter(a => /Bank|UPI/.test(a.type || '')), a => a.opening);
  st.migratedFrom = 2; return s;
};

/* ---------- storage: IndexedDB on the phone, localStorage if not available ---------- */
const KEY = 'yaana3', OLDKEY = 'data', LS = 'yaana3', OLDLS = 'tbm_data_v1';
A.KV = {
  db: null,
  open() { return new Promise((res, rej) => { if (A.KV.db) return res(A.KV.db); let r; try { r = indexedDB.open('tbm_store', 1); } catch (e) { return rej(e); } r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { A.KV.db = r.result; res(A.KV.db); }; r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked')); }); },
  async get(k) { const db = await A.KV.open(); return new Promise((res, rej) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
  async set(k, v) { const db = await A.KV.open(); return new Promise((res, rej) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error || new Error('aborted')); }); },
};
A.useIDB = typeof indexedDB !== 'undefined';
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
A.loadAsync = async () => {
  let raw = null;
  if (A.useIDB) {
    try { raw = await A.KV.get(KEY); if (!raw) raw = await A.KV.get(OLDKEY); }
    catch (e) { A.useIDB = false; }
  }
  if (!raw) raw = lsGet(LS) || lsGet(OLDLS);
  let s = null; try { s = raw ? JSON.parse(raw) : null; } catch (e) { s = null; }
  return A.normalize(s);
};
A.writeData = str => {
  const fail = () => { A.storageOk = false; if (A.toast) A.toast('Could not save. Phone storage is full. Free up space and download a backup.'); };
  if (A.useIDB) return A.KV.set(KEY, str).then(() => { A.storageOk = true; }).catch(() => { try { localStorage.setItem(LS, str); A.storageOk = true; } catch (e) { fail(); } });
  try { localStorage.setItem(LS, str); A.storageOk = true; } catch (e) { fail(); }
  return Promise.resolve();
};
A.rev = 0;
A.saveNow = () => { A.rev++; return A.writeData(JSON.stringify(A.S)); };
A.storage = { persisted: null, usage: 0, quota: 0 };
A.keepStorage = async () => {
  try { if (navigator.storage && navigator.storage.persist) { A.storage.persisted = await navigator.storage.persisted(); if (!A.storage.persisted) A.storage.persisted = await navigator.storage.persist(); } } catch (e) { }
  try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); A.storage.usage = e.usage || 0; A.storage.quota = e.quota || 0; } } catch (e) { }
  return A.storage;
};

/* ---------- records ---------- */
A.all = c => A.S[c] || [];
A.get = (c, id) => id ? A.all(c).find(r => r.id === id) : null;
A.put = (c, r) => { const list = A.S[c]; if (!r.id) r.id = A.uid(); const i = list.findIndex(x => x.id === r.id); r.updated = new Date().toISOString(); if (i < 0) { r.created = r.updated; list.push(r); } else list[i] = r; A.saveNow(); return r; };
A.del = (c, id) => { A.S[c] = A.all(c).filter(r => r.id !== id); A.saveNow(); };
A.name = (c, id) => { const r = A.get(c, id); return !r ? '' : c === 'trucks' ? A.plate(r.reg) : r.name || ''; };
A.truckLabel = t => t.truckId ? A.name('trucks', t.truckId) : (t.hiredReg ? A.plate(t.hiredReg) + ' (hired)' : 'No truck');

/* ---------- photos and PDFs (kept on the phone in IndexedDB) ---------- */
const IDB = A.files = { db: null };
IDB.open = () => new Promise((res, rej) => { if (IDB.db) return res(IDB.db); let r; try { r = indexedDB.open('tbm_files', 1); } catch (e) { return rej(e); } r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }); r.onsuccess = () => { IDB.db = r.result; res(IDB.db); }; r.onerror = () => rej(r.error); });
IDB.put = o => IDB.open().then(db => new Promise((res, rej) => { const t = db.transaction('f', 'readwrite'); t.objectStore('f').put(o); t.oncomplete = () => res(o); t.onerror = () => rej(t.error); }));
IDB.get = id => IDB.open().then(db => new Promise(res => { const q = db.transaction('f').objectStore('f').get(id); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }));
IDB.all = () => IDB.open().then(db => new Promise(res => { const q = db.transaction('f').objectStore('f').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }));
IDB.keys = () => IDB.open().then(db => new Promise(res => { const q = db.transaction('f').objectStore('f').getAllKeys(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }));
IDB.remove = id => IDB.open().then(db => new Promise(res => { const t = db.transaction('f', 'readwrite'); t.objectStore('f').delete(id); t.oncomplete = () => res(); t.onerror = () => res(); }));
A.memFiles = {};
const compress = file => new Promise(res => {
  if (!/^image\//.test(file.type)) return res(file);
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { const s = Math.min(1, 1600 / Math.max(img.width, img.height)); const cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); cv.toBlob(b => res(b && b.size < file.size ? b : file), 'image/jpeg', .72); };
  img.onerror = () => { URL.revokeObjectURL(url); res(file); }; img.src = url;
});
A.addFiles = async list => {
  const out = [];
  for (const f of list) {
    const blob = await compress(f), meta = { id: A.uid(), name: f.name || 'photo.jpg', type: blob.type || f.type, size: blob.size };
    try { await IDB.put(Object.assign({ blob }, meta)); } catch (e) { A.memFiles[meta.id] = Object.assign({ blob }, meta); }
    A.S.settings.files.unshift(meta); out.push(meta.id);
  }
  A.saveNow(); return out;
};
A.fileMeta = id => A.S.settings.files.find(x => x.id === id) || { id, name: 'File', type: 'image/jpeg' };
A.fileUrl = async id => { const r = A.memFiles[id] || await IDB.get(id).catch(() => null); return r && r.blob ? URL.createObjectURL(r.blob) : null; };

/* ---------- appearance ---------- */
A.isDark = () => { const m = A.S.settings.theme.mode; return m === 'dark' || (m !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); };
A.applyTheme = () => {
  const t = A.S.settings.theme, r = document.documentElement;
  if (t.mode === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', t.mode);
  r.setAttribute('data-size', t.size === 'large' ? 'large' : 'normal');
  r.classList.toggle('nogu', t.gu === false);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = A.isDark() ? '#0E1214' : '#ffffff';
};
A.guOn = () => A.S.settings.theme.gu !== false;
})();
