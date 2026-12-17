/* Settings, onboarding, lock, configuration editors, backup, audit */
'use strict';
(function () {
const A = App, esc = A.esc, $ = A.$;
const S = () => A.S.settings;

/* ---------- onboarding ---------- */
A.views.onboard = () => {
  A.title('Welcome'); const co = S().company;
  const html = `<div class="hero"><div class="brand">${A.logo(52)}<h2>Yaana</h2></div><p class="tag">Smart transport management</p><p>Trips, expenses, diesel, drivers, payments and truck papers in one place.</p></div>
  <form class="f" id="ob"><div class="fld"><label>Business name <span class="req">*</span></label><input name="name" required value="${esc(co.name)}" placeholder="Shree Ganesh Roadlines"></div>
  <div class="fld"><label>Your name</label><input name="owner" placeholder="Owner name" value="${esc((S().google && S().google.name) || '')}"></div>
  <div class="fld"><label>How do you run your business? (pick all that apply)</label><div class="chips" data-multi="models">${A.lists.models.map(m => `<button type="button" class="${co.models.includes(m) ? 'on' : ''}" data-v="${esc(m)}">${esc(m)}</button>`).join('')}</div></div>
  <div class="fld"><label>State</label><input name="state" value="${esc(co.state)}"></div>
  <div class="actions"><button class="btn pri" data-mode="fresh">Start with my data</button><button class="btn" type="button" data-mode="demo">Explore with sample data</button></div>
  <p class="note">You can change everything later in Settings. Tax and compliance options (GST, TDS, e-invoice) are set up with your CA in Settings → Business & tax.</p></form>`;
  $('#app').innerHTML = html; const f = $('#ob'); const models = co.models.slice();
  f.querySelectorAll('[data-multi] button').forEach(b => b.onclick = () => { const i = models.indexOf(b.dataset.v); if (i < 0) models.push(b.dataset.v); else models.splice(i, 1); b.classList.toggle('on'); });
  const go = demo => { const fd = Object.fromEntries(new FormData(f)); if (!fd.name && !demo) { A.toast('Please type your business name'); return; } co.name = fd.name || 'Demo Roadlines'; co.state = fd.state; co.models = models.length ? models : ['Own-fleet transportation']; S().onboarded = true;
    A.ensureBasics(fd.owner, !demo); if (demo) A.demo.load(true); A.saveNow(); A.tab('home'); };
  f.onsubmit = e => { e.preventDefault(); go(false); }; f.querySelector('[data-mode=demo]').onclick = () => go(true);
};
A.ensureBasics = (owner, accounts) => {
  if (accounts !== false && !A.all('accounts').length) [['Office cash', 'Office cash'], ['Bank account', 'Bank account'], ['UPI', 'UPI account']].forEach(([n, t]) => A.upsert('accounts', { name: n, type: t, opening: 0, openingDate: A.today() }, true));
  if (!A.all('users').length && owner) { const u = A.upsert('users', { name: owner, role: 'Owner / Admin', active: true }, true); S().currentUser = u.id; }
};

/* ---------- lock screen / users ---------- */
A.needsLock = () => A.all('users').some(u => u.pin && u.active !== false) && !A.sessionUser;
A.logout = () => { A.sessionUser = null; S().currentUser = ''; try { sessionStorage.removeItem('tbm_user'); } catch (e) { } A.stack = [['lock']]; A.render(); };
A.views.lock = () => {
  A.title('Who is using the app?'); const us = A.all('users').filter(u => u.active !== false);
  const html = `<div class="lock"><div style="width:100%;max-width:420px"><h2 style="font-size:26px;margin-bottom:12px">Tap your name</h2><div class="picker">${us.map(u => `<button class="row" data-u="${u.id}"><span class="ic" style="--tc:${A.icCol(u.role === 'Driver' ? 'truck' : 'user')}">${A.ic(u.role === 'Driver' ? 'truck' : 'user')}</span><span class="tx"><b>${esc(u.name)}</b><small>${esc(u.role)}</small></span></button>`).join('')}</div><div id="pinbox"></div></div></div>`;
  $('#app').innerHTML = html;
  $('#app').querySelectorAll('[data-u]').forEach(b => b.onclick = () => {
    const u = A.get('users', b.dataset.u); if (!u.pin) return A.signIn(u);
    let pin = ''; const box = $('#pinbox'); const gEmail = A.google && A.google.linked() ? A.S.settings.google.email : '';
    const canReset = gEmail && ((u.email || '').toLowerCase() === gEmail || (!A.all('users').some(x => (x.email || '').toLowerCase() === gEmail) && u.role === 'Owner / Admin'));
    const draw = () => { box.innerHTML = `<p style="margin-top:18px">PIN for ${esc(u.name)}</p><div class="dots">${[0, 1, 2, 3].map(i => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join('')}</div><div class="pinpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-k="${k}" aria-label="${k === '⌫' ? 'Delete' : k}">${k}</button>`).join('')}</div>${canReset ? '<button class="link" type="button" id="fgp">Forgot PIN? Sign in with Google</button>' : ''}`; const fg = box.querySelector('#fgp'); if (fg) fg.onclick = () => { A.S.settings.currentUser = u.id; A.forgotPin(); }; box.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { const k = x.dataset.k; if (k === '⌫') pin = pin.slice(0, -1); else pin += k; if (pin.length === 4) { if (pin === String(u.pin)) return A.signIn(u); A.toast('Wrong PIN'); pin = ''; } draw(); }); };
    draw();
  });
  if (us.length === 1) { const b = $('#app [data-u]'); if (b) { b.click(); b.closest('.picker').hidden = true; $('#app h2').textContent = 'Welcome back'; } }
};
A.signIn = u => { A.sessionUser = u.id; S().currentUser = u.id; try { sessionStorage.setItem('tbm_user', u.id); } catch (e) { } A.audit('Signed in', 'users', u); A.saveNow(); A.tab('home'); if (A.google && u.role !== 'Driver') setTimeout(() => A.google.autoBackup(), 250); };

/* ---------- settings hub ---------- */
const adminOnly = () => { const m = A.me(); return !m || m.role === 'Owner / Admin'; };
A.views.settings = () => {
  A.title('Settings'); if (!adminOnly()) return `<div class="card">Only the owner can change settings.</div>`;
  const items = [['Business & tax profile', 'office', ['setCompany']], ['Appearance', 'palette', ['setTheme']], ['Expense categories', 'list', ['setCats']], ['Custom fields', 'plus', ['setFields']], ['Approval rules', 'check', ['setRules']], ['Reminders', 'clock', ['setReminders']], ['Lists & dropdowns', 'list', ['setLists']], ['Simple or full mode', 'grid', ['setModules']], ['Import a list (trucks, drivers…)', 'upload', ['import']], ['Users & roles', 'key', ['list', 'users']], ['Backup (Google Drive, file, sync)', 'cloud', ['backup']], ['Activity log', 'history', ['audit']], ['Help & how it works', 'note', ['help']]];
  return `<div class="card" style="padding:4px 10px">${items.map(([l, i, go]) => `<button class="row" data-go='${esc(JSON.stringify(go))}'><span class="ic" style="--tc:${A.icCol(i)}">${A.ic(i)}</span><span class="tx"><b>${esc(l)}</b></span></button>`).join('')}</div>
  <p class="note">Version 1.0 · data saved on this phone${S().sync.enabled ? ' and synced to Supabase' : ''}.</p>`;
};
const simpleForm = (title, fields, obj, onSave) => {
  A.title(title);
  $('#app').innerHTML = `<form class="f" id="sf">${fields.map(f => A.fieldHtml(f, obj)).join('')}<div class="savebar"><button type="button" class="btn" onclick="App.back()">Cancel</button><button class="btn pri">${A.ic('check')} Save</button></div></form>`;
  const form = $('#sf');
  form.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const ch = b.closest('[data-chips]'); if (ch) { obj[ch.dataset.chips] = b.dataset.v; ch.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); } const mu = b.closest('[data-multi]'); if (mu) { const k = mu.dataset.multi; obj[k] = obj[k] || []; const i = obj[k].indexOf(b.dataset.v); if (i < 0) obj[k].push(b.dataset.v); else obj[k].splice(i, 1); b.classList.toggle('on'); } });
  form.addEventListener('change', e => { const f = fields.find(x => x.k === e.target.name); if (!f) return; obj[f.k] = f.t === 'bool' ? e.target.checked : f.t === 'money' ? A.toPaise(e.target.value) : f.t === 'num' ? (e.target.value === '' ? '' : +e.target.value) : e.target.value; if (fields.some(x => x.show)) { const y = scrollY; simpleForm(title, fields, obj, onSave); scrollTo(0, y); } });
  form.onsubmit = e => { e.preventDefault(); onSave(obj); A.audit('Changed settings', 'settings', null, title); A.saveNow(); A.toast('Saved'); A.applyTheme(); A.back(); };
};
A.views.setCompany = () => { const co = JSON.parse(JSON.stringify(S().company)); co.fyStartMonth = S().fyStartMonth; co.dateFmt = S().dateFmt; co.branches = S().branches.join(', ');
  simpleForm('Business & tax profile', [
    { k: 'name', l: 'Business name', t: 'text' }, { k: 'entity', l: 'Legal structure', t: 'select', o: A.lists.entity }, { k: 'models', l: 'Business models', t: 'multi', o: A.lists.models },
    { k: 'address', l: 'Registered address', t: 'area' }, { k: 'state', l: 'State', t: 'text' }, { k: 'pan', l: 'PAN', t: 'text', upper: true },
    { k: 'gstReg', l: 'GST registered', t: 'bool' }, { k: 'gstin', l: 'GSTIN(s)', t: 'text', show: r => r.gstReg, help: 'Separate several with commas' },
    { k: 'gta', l: 'Operates as Goods Transport Agency (issues consignment notes)', t: 'bool', show: r => r.gstReg },
    { k: 'gstOption', l: 'Default GST option on freight invoices', t: 'select', o: A.lists.gstMode, show: r => r.gstReg, help: 'Your CA must confirm the option and rate. Nothing is hard-coded.' },
    { k: 'issuesCN', l: 'Issues LR / GR / consignment notes', t: 'bool' },
    { k: 'einvoice', l: 'E-invoicing applies to us', t: 'bool', help: 'Shows IRN and acknowledgement fields on invoices. Check current threshold with your CA.' },
    { k: 'hasCA', l: 'Uses an accountant / CA', t: 'bool' }, { k: 'software', l: 'Accounting software used', t: 'select', o: ['Tally', 'Busy', 'Zoho Books', 'Excel', 'None', 'Other'] },
    { k: 'fyStartMonth', l: 'Financial year starts (month number)', t: 'num' }, { k: 'dateFmt', l: 'Date format', t: 'select', o: ['D MMM YYYY', 'DD-MM-YYYY', 'YYYY-MM-DD', 'MM-DD-YYYY'], help: 'Exports to Excel and CSV use numbers (DD-MM-YYYY) when you pick D MMM YYYY.' },
    { k: 'branches', l: 'Branches / depots', t: 'text', help: 'Separate with commas' },
  ], co, o => { S().fyStartMonth = +o.fyStartMonth || 4; S().dateFmt = o.dateFmt; S().branches = String(o.branches || '').split(',').map(s => s.trim()).filter(Boolean); delete o.fyStartMonth; delete o.dateFmt; delete o.branches; S().company = o; }); };
A.views.setTheme = () => {
  A.title('Appearance'); const t = S().theme;
  $('#app').innerHTML = `<div class="hero"><div class="brand">${A.logo(52)}<h2>Appearance</h2></div><p>Pick the colours you like. The layout stays the same.</p></div>
  <div class="card"><div class="fld"><label>Colour theme</label><div class="pals" role="group" aria-label="Colour theme">${A.PALETTES.map((p, i) => `${p.g !== (A.PALETTES[i - 1] || {}).g ? `<span class="pal-g">${esc(p.g)}</span>` : ''}<button type="button" class="pal ${t.pal === p.id ? 'on' : ''}" aria-pressed="${t.pal === p.id}" data-pal="${p.id}"><span class="sw">${p.c.map(c => `<i style="background:${c}"></i>`).join('')}</span>${esc(p.name)}<small>${esc(p.note)}</small></button>`).join('')}</div></div>
  <div class="fld"><label>Light or dark</label><p class="note">Tip: the sun or moon button at the top switches this in one tap.</p><div class="chips" id="md">${[['auto', 'Follow phone'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button type="button" class="${t.mode === k ? 'on' : ''}" data-v="${k}">${l}</button>`).join('')}</div></div>
  <div class="fld"><label>Text size</label><div class="chips" id="sz">${[['normal', 'Normal'], ['large', 'Large (easier to read)']].map(([k, l]) => `<button type="button" class="${t.size === k ? 'on' : ''}" data-v="${k}">${l}</button>`).join('')}</div></div>
  <label class="tog">Show Gujarati words under buttons<input type="checkbox" id="gu" ${t.gu !== false ? 'checked' : ''}></label>
  <p class="note">Example: Diesel <span lang="gu">ડીઝલ</span>, Advance <span lang="gu">ઉપાડ</span>. Full Gujarati and Hindi screens are planned.</p></div>`;
  const save = () => { A.applyTheme(); A.saveNow(); A.render(); };
  // light / dark is also one tap away: the sun or moon button at the top, or the menu
  $('#md').querySelectorAll('button').forEach(b => b.onclick = () => { t.mode = b.dataset.v; save(); });
  $('#app').querySelectorAll('[data-pal]').forEach(b => b.onclick = () => { t.pal = b.dataset.pal; save(); A.toast('Colour theme: ' + A.PALETTES.find(p => p.id === t.pal).name); });
  $('#sz').querySelectorAll('button').forEach(b => b.onclick = () => { t.size = b.dataset.v; save(); });
  $('#gu').onchange = e => { t.gu = e.target.checked; A.saveNow(); location.reload(); };
};
A.setSkin = () => { A.applyTheme(); A.render(); };
A.views.setCats = () => {
  A.title('Expense categories'); const cats = S().categories;
  const html = `<p class="note">Tap a category to rename it, add types, or hide ones you don't use. Types marked "not P&L" (like loan principal or GST paid) are tracked as money out but not as business expense.</p>
  ${cats.map((ct, i) => `<div class="card"><div style="display:flex;gap:10px;align-items:center"><span class="row" style="padding:0;border:0;width:auto"><span class="ic" style="--tc:${A.icCol(A.kindIcon[ct.kind] || 'grid')}">${A.ic(A.kindIcon[ct.kind] || 'grid')}</span></span><b style="flex:1">${esc(ct.name)}${ct.hidden ? ' (hidden)' : ''}</b><button class="btn sm" data-ren="${i}">Rename</button><button class="btn sm" data-hide="${i}">${ct.hidden ? 'Show' : 'Hide'}</button></div>
    <div class="chips" style="margin-top:10px">${ct.subs.map((s, j) => `<button data-sub="${i}|${j}" class="${s.hidden ? '' : 'on'}" title="Tap to change">${esc(s.name)}${s.pl === false ? ' · not P&L' : ''}${s.cash === false ? ' · non-cash' : ''}</button>`).join('')}<button data-add="${i}">+ Add type</button></div></div>`).join('')}
  <button class="btn pri full" id="newcat">${A.ic('plus')} New category</button>`;
  $('#app').innerHTML = html; const save = () => { A.saveNow(); A.render(); };
  $('#app').onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ren) { const ct = cats[b.dataset.ren]; A.ask('Rename category', `<div class="fld"><input name="n" value="${esc(ct.name)}" required></div><div class="fld"><label>Colour</label><input type="color" name="c" value="${ct.color || '#0b5d63'}"></div>`, fd => { ct.name = fd.n; ct.color = fd.c; save(); }); }
    if (b.dataset.hide) { const ct = cats[b.dataset.hide]; ct.hidden = !ct.hidden; save(); }
    if (b.dataset.add) { const ct = cats[b.dataset.add]; A.ask('Add type to ' + ct.name, `<div class="fld"><input name="n" required placeholder="e.g. RTO agent fee"></div><label class="tog"><span>Counts as business expense (P&L)</span><input type="checkbox" name="pl" checked></label>`, fd => { ct.subs.push({ name: fd.n, pl: fd.pl ? undefined : false }); save(); }); }
    if (b.dataset.sub) { const [i, j] = b.dataset.sub.split('|'); const s = cats[i].subs[j]; A.ask('Change "' + s.name + '"', `<div class="fld"><input name="n" value="${esc(s.name)}" required></div><label class="tog"><span>Counts as business expense (P&L)</span><input type="checkbox" name="pl" ${s.pl === false ? '' : 'checked'}></label><div style="height:8px"></div><label class="tog"><span>Hidden</span><input type="checkbox" name="h" ${s.hidden ? 'checked' : ''}></label>`, fd => { s.name = fd.n; s.pl = fd.pl ? undefined : false; s.hidden = !!fd.h; save(); }); }
    if (b.id === 'newcat') A.ask('New category', `<div class="fld"><label>Name</label><input name="n" required></div><div class="fld"><label>Works like</label><select name="k">${Object.keys(A.kindIcon).map(k => `<option>${k}</option>`).join('')}<option>other</option></select></div><div class="fld"><label>Colour</label><input type="color" name="c" value="#0b5d63"></div>`, fd => { cats.push({ id: A.uid(), name: fd.n, kind: fd.k, color: fd.c, subs: [{ name: fd.n }] }); save(); });
  };
};
A.views.setFields = () => {
  A.title('Custom fields'); const cf = S().customFields;
  const mods = Object.keys(A.schemas).filter(k => k !== 'users');
  const html = `<p class="note">Add your own fields to any form, e.g. "Seal number" on trips or "Kanta slip number" on expenses. A field only shows on the screen you choose.</p>
  <div class="card" style="padding:4px 10px">${cf.length ? cf.map((f, i) => `<div class="money-line"><span><b>${esc(f.label)}</b><br><small class="note">${esc(A.schemas[f.module].title)} · ${esc(f.type)}${f.options ? ' · ' + esc(f.options) : ''}${f.req ? ' · required' : ''}</small></span><button class="btn sm bad" data-del="${i}">Remove</button></div>`).join('') : '<p class="note">No custom fields yet.</p>'}</div>
  <button class="btn pri full" id="addf">${A.ic('plus')} Add field</button>`;
  $('#app').innerHTML = html;
  $('#app').querySelectorAll('[data-del]').forEach(b => b.onclick = () => A.confirm('Remove this field? Saved values stay in history.', () => { cf.splice(+b.dataset.del, 1); A.saveNow(); A.render(); }, 'Remove', true));
  $('#addf').onclick = () => A.ask('Add custom field', `<div class="fld"><label>Label</label><input name="label" required></div><div class="fld"><label>Show on</label><select name="module">${mods.map(m => `<option value="${m}">${esc(A.schemas[m].title)}</option>`).join('')}</select></div><div class="fld"><label>Type</label><select name="type"><option value="text">Short text</option><option value="area">Long text</option><option value="num">Number</option><option value="money">Currency</option><option value="date">Date</option><option value="datetime">Date and time</option><option value="select">Dropdown</option><option value="multi">Multi-select</option><option value="bool">Yes / No</option><option value="files">File</option><option value="url">URL</option><option value="ref">Link to another record</option></select></div><div class="fld"><label>Options (for dropdown / multi-select, comma separated)</label><input name="options"></div><div class="fld"><label>Links to (for "link to another record")</label><select name="ref"><option value="">—</option>${mods.map(m => `<option value="${m}">${esc(A.schemas[m].title)}</option>`).join('')}</select></div><label class="tog"><span>Required</span><input type="checkbox" name="req"></label>`, fd => { cf.push({ id: A.uid(), label: fd.label, module: fd.module, type: fd.type === 'url' ? 'text' : fd.type, options: fd.options, ref: fd.ref || undefined, req: !!fd.req }); A.saveNow(); A.render(); }, 'Add');
};
A.views.setRules = () => { const r = JSON.parse(JSON.stringify(S().rules)); r.kinds = r.receiptRequiredKinds;
  simpleForm('Approval rules', [
    { k: 'driverNeedsApproval', l: 'Driver submissions need approval', t: 'bool' },
    { k: 'expenseLimit', l: 'Expenses above this need owner approval', t: 'money' },
    { k: 'noReceiptNeedsOwner', l: 'Expense without receipt needs approval', t: 'bool' },
    { k: 'flagOverAdvance', l: 'Flag driver expense above available advance', t: 'bool' },
    { k: 'maintenanceLimit', l: 'Repair / tyre bill above this needs approval', t: 'money' },
    { k: 'creditLimitCheck', l: 'Warn when customer goes above credit limit', t: 'bool' },
    { k: 'kinds', l: 'Receipt expected for', t: 'multi', o: Object.keys(A.kindIcon) },
  ], r, o => { o.receiptRequiredKinds = o.kinds; delete o.kinds; S().rules = o; }); };
A.views.setReminders = () => { const o = { days: S().remindDays.join(', '), ageing: S().ageing.join(', '), idleDays: S().idleDays, fuelAlertPct: S().fuelAlertPct, mileageMethod: S().mileageMethod, retention: S().retention, keepOriginals: !!S().keepOriginals };
  simpleForm('Reminders & calculations', [
    { k: 'days', l: 'Remind before document expiry (days)', t: 'text', help: 'e.g. 30, 15, 7 — these are your reminders, not legal grace periods' },
    { k: 'ageing', l: 'Ageing buckets (days)', t: 'text', help: 'e.g. 30, 60, 90' },
    { k: 'idleDays', l: 'Alert when truck idle for (days)', t: 'num' },
    { k: 'fuelAlertPct', l: 'Fuel alert when mileage differs by (%)', t: 'num' },
    { k: 'mileageMethod', l: 'Mileage method', t: 'select', o: ['full-to-full', 'period'] },
    { k: 'keepOriginals', l: 'Keep original photo as well as compressed copy', t: 'bool' },
    { k: 'retention', l: 'Record retention policy (confirm with CA)', t: 'area' },
  ], o, x => { const nums = s => String(s).split(',').map(v => parseInt(v, 10)).filter(v => v > 0).sort((a, b) => b - a); S().remindDays = nums(x.days).length ? nums(x.days) : [30, 15, 7]; S().ageing = nums(x.ageing).reverse(); if (!S().ageing.length) S().ageing = [30, 60, 90]; S().idleDays = +x.idleDays || 5; S().fuelAlertPct = +x.fuelAlertPct || 15; S().mileageMethod = x.mileageMethod; S().retention = x.retention; S().keepOriginals = x.keepOriginals; }); };
A.views.setLists = () => {
  A.title('Lists & dropdowns'); const keys = ['tripStatuses', 'paymentMethods', 'docTypes', 'bodyTypes', 'fuelTypes', 'vendorTypes', 'incomeTypes', 'serviceItems', 'roles'];
  const names = { tripStatuses: 'Trip statuses', paymentMethods: 'Payment methods', docTypes: 'Document types', bodyTypes: 'Body types', fuelTypes: 'Fuel types', vendorTypes: 'Vendor types', incomeTypes: 'Income types', serviceItems: 'Service items', roles: 'Roles (fixed)' };
  $('#app').innerHTML = keys.map(k => `<div class="card"><b>${names[k]}</b><div class="chips" style="margin-top:8px">${(S().lists[k] || A.lists[k]).map(v => `<span class="chip">${esc(v)}</span>`).join(' ')}</div>${k !== 'roles' ? `<button class="btn sm" style="margin-top:10px" data-ed="${k}">Edit list</button>` : ''}</div>`).join('');
  $('#app').querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { const k = b.dataset.ed; A.ask('Edit ' + names[k], `<p class="note">One item per line. Existing records keep their old values.</p><div class="fld"><textarea name="t" style="min-height:240px">${esc((S().lists[k] || A.lists[k]).join('\n'))}</textarea></div><button type="button" class="btn sm" data-reset>Reset to default</button>`, fd => { S().lists[k] = fd.t.split('\n').map(s => s.trim()).filter(Boolean); A.saveNow(); A.render(); }); const r = document.querySelector('[data-reset]'); if (r) r.onclick = () => { delete S().lists[k]; A.saveNow(); A.closeModal(); A.render(); }; });
};

/* ---------- simple / full mode ---------- */
A.views.setModules = () => {
  A.title('Simple or full mode'); const m = A.S.settings.modules = A.S.settings.modules || {};
  const items = [['tyres', 'Tyre-by-tyre tracking', 'Serial numbers, positions, cost per km'], ['schedules', 'Service plans', 'Reminders every X km or days'], ['creditNotes', 'Credit / debit notes', 'Adjust customer invoices'], ['taxRecords', 'Tax records', 'GST, TDS and tax payments — mostly for your CA'], ['cashbook', 'Cashbook entries list', 'Transfers and EMI list in the menu']];
  const all = items.every(([k]) => m[k] !== false);
  $('#app').innerHTML = `<p class="note">Hide what you don't use. Nothing is deleted; switch on any time.</p><div class="actions" style="margin-bottom:12px"><button class="btn ${!all ? 'pri' : ''}" id="simp">Simple mode</button><button class="btn ${all ? 'pri' : ''}" id="full">Full mode</button></div>
  <div class="card">${items.map(([k, l, h]) => `<label class="tog" style="margin-bottom:8px"><span>${esc(l)}<br><small class="note">${esc(h)}</small></span><input type="checkbox" data-m="${k}" ${m[k] !== false ? 'checked' : ''}></label>`).join('')}</div>`;
  const save = () => { A.saveNow(); A.render(); };
  $('#app').querySelectorAll('[data-m]').forEach(x => x.onchange = () => { m[x.dataset.m] = x.checked; save(); });
  $('#simp').onclick = () => { items.forEach(([k]) => m[k] = false); save(); }; $('#full').onclick = () => { items.forEach(([k]) => m[k] = true); save(); };
};

/* ---------- bulk import ---------- */
A.importSpecs = {
  vehicles: { l: 'Trucks', cols: ['Truck number', 'Make & model', 'Odometer km', 'Driver name'], ex: 'GJ05AB1234, Tata Signa 3518, 182000, Suresh Yadav', make: c => { const r = { reg: String(c[0] || '').toUpperCase().replace(/\s/g, ''), make: c[1] || '', odo: +String(c[2] || '').replace(/\D/g, '') || null, ownership: 'Owned', status: 'Active', fuel: 'Diesel' }; if (c[3]) { let d = A.all('drivers').find(x => x.name.toLowerCase() === c[3].toLowerCase()); if (!d) d = A.upsert('drivers', { name: c[3], kind: 'Driver', status: 'Active' }); r.defaultDriverId = d.id; } return r.reg ? r : null; }, dup: r => A.all('vehicles').some(v => v.reg === r.reg) },
  drivers: { l: 'Drivers & helpers', cols: ['Name', 'Mobile', 'Truck number', 'Driver or Helper'], ex: 'Suresh Yadav, 9712000001, GJ05AB1234', make: c => { const r = { name: c[0], mobile: (c[1] || '').replace(/\s/g, ''), kind: /helper/i.test(c[3] || '') ? 'Helper' : 'Driver', status: 'Active' }; const v = c[2] && A.all('vehicles').find(x => x.reg === c[2].toUpperCase().replace(/\s/g, '')); if (v) r.vehicleId = v.id; return r.name ? r : null; }, dup: r => A.all('drivers').some(d => d.name.toLowerCase() === r.name.toLowerCase()), after: r => { if (r.vehicleId && r.kind === 'Driver') { const v = A.get('vehicles', r.vehicleId); if (v && !v.defaultDriverId) { v.defaultDriverId = r.id; A.upsert('vehicles', v, true); } } } },
  customers: { l: 'Customers', cols: ['Business name', 'Mobile', 'GSTIN', 'Credit days'], ex: 'Gujarat Textiles Pvt Ltd, 9898000001, 24AAACG1234B1Z2, 30', make: c => { const r = { name: c[0], mobile: c[1] || '', gstin: (c[2] || '').toUpperCase(), creditDays: +c[3] || 30 }; const g = A.gstInfo(r.gstin); if (g) Object.assign(r, { pan: g.pan, state: g.state }); return r.name ? r : null; }, dup: r => A.all('customers').some(x => x.name.toLowerCase() === r.name.toLowerCase()) },
  vendors: { l: 'Vendors (pump, garage…)', cols: ['Name', 'Type', 'Mobile', 'GSTIN'], ex: 'Highway Fuels Kamrej, Fuel station, 9825000001', make: c => { const types = A.lists.vendorTypes; const r = { name: c[0], vtype: types.find(t => t.toLowerCase().includes(String(c[1] || '').toLowerCase().split(' ')[0])) || 'Other supplier', mobile: c[2] || '', gstin: (c[3] || '').toUpperCase() }; const g = A.gstInfo(r.gstin); if (g) Object.assign(r, g); return r.name ? r : null; }, dup: r => A.all('vendors').some(x => x.name.toLowerCase() === r.name.toLowerCase()) },
};
A.views.import = (which) => {
  A.title('Import a list'); const k = which || A.importK || 'vehicles'; A.importK = k; const sp = A.importSpecs[k];
  $('#app').innerHTML = `<p class="note">Copy rows from Excel, Google Sheets or a WhatsApp message and paste below. One item per line; separate columns with commas or tabs. Only the first column is needed.</p>
  <div class="tabs">${Object.entries(A.importSpecs).map(([x, s]) => `<button class="${x === k ? 'on' : ''}" data-k="${x}">${esc(s.l)}</button>`).join('')}</div>
  <div class="card"><b>Columns:</b> ${sp.cols.map(esc).join(' · ')}<p class="note">Example: ${esc(sp.ex)}</p><div class="fld"><textarea id="imp_t" style="min-height:200px" placeholder="${esc(sp.ex)}"></textarea></div><div id="imp_prev"></div><div class="actions"><button class="btn" id="imp_check">Check</button><button class="btn pri" id="imp_go">Import</button></div></div>`;
  $('#app').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { A.importK = b.dataset.k; A.render(); });
  const parse = () => $('#imp_t').value.split(/\r?\n/).map(l => l.split(/\t|,/).map(x => x.trim())).filter(c => c[0] && !/^(truck number|name|business name)$/i.test(c[0])).map(c => sp.make(c)).filter(Boolean);
  $('#imp_check').onclick = () => { const rows = parse(); $('#imp_prev').innerHTML = `<p class="note">${rows.length} found · ${rows.filter(sp.dup).length} already exist and will be skipped</p>${rows.slice(0, 8).map(r => `<div class="chip" style="margin:2px">${esc(r.reg || r.name)}</div>`).join('')}`; };
  $('#imp_go').onclick = () => { const rows = parse(); let n = 0, skip = 0; rows.forEach(r => { if (sp.dup(r)) { skip++; return; } const saved = A.upsert(k, r, true); if (sp.after) sp.after(saved); n++; }); A.audit('Imported', k, null, n + ' ' + sp.l); A.saveNow(); A.toast(n + ' added' + (skip ? ', ' + skip + ' skipped (already there)' : '')); $('#imp_t').value = ''; $('#imp_prev').innerHTML = ''; };
};

/* ---------- audit ---------- */
A.views.audit = () => { A.title('Activity log'); const L = A.S.audit.slice(0, 300); return `<p class="note">Every create, change, approval and delete is recorded. Deleted records can be restored from their history page.</p><div class="card scroll"><table class="stack"><thead><tr><th>When</th><th>Who</th><th>What</th><th>Details</th></tr></thead><tbody>${L.map(a => `<tr ${a.recId && A.schemas[a.coll] ? `data-go='${esc(JSON.stringify(['detail', a.coll, a.recId]))}'` : ''}><td>${esc(A.fdt(a.ts.slice(0, 16)))}</td><td>${esc(a.user)}</td><td>${esc(a.action)} ${esc(A.schemas[a.coll] ? A.schemas[a.coll].one.toLowerCase() : a.coll)}<br><small>${esc(a.label)}</small></td><td><small>${esc(a.detail)}</small></td></tr>`).join('')}</tbody></table></div>`; };

/* ---------- backup & sync ---------- */
A.views.backup = () => {
  A.title('Backup'); const sy = S().sync; const st = A.sync ? A.sync.status : {};
  const size = A.lastSaveSize || JSON.stringify(A.S).length; const stg = A.storage || {};
  const html = `${A.googleCard ? A.googleCard() : ''}<details class="card adv2"${S().sync.enabled ? ' open' : ''}><summary><b>Cloud sync for several phones</b><small>Optional. Owner, accountant and drivers share live data through your own Supabase database.</small></summary><p class="note">Keeps every phone in your business up to date and backs up your data and receipt photos. Set up your free Supabase project first (see the setup guide that came with the app).</p>
    <form class="f" id="syf"><div class="fld"><label>Supabase project URL</label><input name="url" value="${esc(sy.url)}" placeholder="https://xxxx.supabase.co"></div>
    <div class="fld"><label>Supabase anon (public) key</label><input name="key" value="${esc(sy.key)}" autocomplete="off"></div>
    <div class="fld"><label>Your login email</label><input name="email" type="email" value="${esc(sy.email)}"></div>
    <div class="fld"><label>Password</label><input name="pw" type="password" autocomplete="current-password"></div>
    <div class="actions"><button class="btn pri">${A.ic('cloud')} ${sy.enabled ? 'Reconnect' : 'Connect & sync'}</button>${sy.enabled ? '<button type="button" class="btn" id="syn">Sync now</button><button type="button" class="btn bad" id="soff">Turn off</button>' : ''}</div></form>
    <p class="note">Status: <b>${esc(st.text || (sy.enabled ? 'connected' : 'not connected'))}</b>${sy.lastPull ? ' · last sync ' + esc(A.fdt(sy.lastPull.slice(0, 16))) : ''}${sy.role ? ' · your cloud role: ' + esc(sy.role) : ''}</p>
    ${(S().conflicts || []).length ? `<button class="btn full" onclick="App.nav('conflicts')">${S().conflicts.length} sync conflict(s) to review</button>` : ''}</details>
  ${sy.enabled && /Owner/.test(sy.role || '') ? `<div class="card"><h3>Give staff access on their phone</h3><p class="note">1. They open this app on their phone, enter the same Supabase URL and key, their own email and a password, and press Connect once. 2. Then add them here. Drivers only see their own trips and expenses.</p>
    <form class="f" id="mem"><div class="fld"><label>Their email</label><input name="email" type="email" required></div><div class="fld"><label>Role</label><select name="role">${A.lists.roles.map(r => `<option>${esc(r)}</option>`).join('')}</select></div><div class="fld"><label>Driver profile (for drivers)</label><select name="drv"><option value="">—</option>${A.all('drivers').map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></div><div class="actions"><button class="btn pri">Give access</button><button type="button" class="btn bad" id="revoke">Remove access</button></div></form></div>` : ''}
  <div class="card"><h3>Backup file (offline)</h3><p class="note">Download everything as one file to this phone. Keep it safe, for example on WhatsApp or a pen drive. Bill photos are included.</p><div class="actions"><button class="btn pri" id="bk">Download backup</button><button class="btn" id="rs">${A.ic('upload')} Restore from backup</button></div><input type="file" id="rsf" accept=".json,application/json" hidden></div>
  <div class="card"><h3>Export for your CA</h3><p class="note">All transactions as spreadsheets (CSV / Excel) from Reports → Transaction register, GST summary and TDS summary.</p><button class="btn" onclick="App.nav('reports')">Open reports</button></div>
  <div class="card"><h3>Storage on this phone</h3><p class="note">Entries use about ${A.num(size / 1024, 0)} KB.${stg.quota ? ` The app uses ${A.num(stg.usage / 1048576, 1)} MB in total (with photos). Free for the app: ${A.num((stg.quota - stg.usage) / 1048576, 0)} MB.` : ''} ${stg.persisted ? 'The phone keeps this storage even when space runs low.' : stg.persisted === false ? 'The phone may clear this storage if space runs very low, so keep backups.' : ''} ${A.storageOk === false || (A.lowSpace && A.lowSpace()) ? '<b class="neg">Phone storage is almost full. Free up space and back up now.</b>' : ''}</p>
  <button class="btn bad" id="wipe">Erase all data on this phone</button></div>`;
  $('#app').innerHTML = html; if (A.bindGoogleCard) A.bindGoogleCard();
  $('#syf').onsubmit = async e => { e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target)); Object.assign(sy, { url: fd.url.trim().replace(/\/$/, ''), key: fd.key.trim(), email: fd.email.trim() }); A.saveNow(); A.toast('Connecting…'); const ok = await A.sync.connect(fd.pw); A.toast(ok ? 'Connected and synced' : A.sync.status.text); A.render(); };
  const mf = $('#mem'); if (mf) { mf.onsubmit = async e => { e.preventDefault(); const fd = Object.fromEntries(new FormData(mf)); try { await A.sync.init(); const { data, error } = await A.sync.client.rpc('tbm_add_member', { p_company: sy.companyId, p_email: fd.email, p_role: fd.role, p_driver_id: fd.drv || null }); A.toast(error ? error.message : data); } catch (err) { A.toast(err.message); } };
    $('#revoke').onclick = async () => { const em = mf.email.value; if (!em) return A.toast('Type their email first'); try { await A.sync.init(); const { data, error } = await A.sync.client.rpc('tbm_revoke_member', { p_company: sy.companyId, p_email: em }); A.toast(error ? error.message : data); } catch (err) { A.toast(err.message); } }; }
  const sn = $('#syn'); if (sn) sn.onclick = async () => { await A.sync.run(true); A.toast(A.sync.status.text); A.render(); };
  const so = $('#soff'); if (so) so.onclick = () => { sy.enabled = false; A.saveNow(); A.render(); };
  $('#bk').onclick = async () => { A.toast('Preparing backup…'); const files = await A.files.all().catch(() => []); const enc = await Promise.all(files.map(f => new Promise(r => { const fr = new FileReader(); fr.onload = () => r({ id: f.id, name: f.name, type: f.type, data: fr.result }); fr.onerror = () => r(null); fr.readAsDataURL(f.blob); }))); const data = JSON.stringify({ app: 'yaana', version: 1, at: new Date().toISOString(), data: A.S, files: enc.filter(Boolean) }); A.download('Yaana backup ' + A.today() + '.json', data, 'application/json'); };
  $('#rs').onclick = () => $('#rsf').click();
  $('#rsf').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const j = JSON.parse(await f.text()); if (!['yaana', 'truck-khata'].includes(j.app)) throw new Error('Not a Yaana backup'); A.confirm('Replace everything on this phone with this backup from ' + A.fdt(j.at.slice(0, 16)) + '?', async () => { A.S = A.normalize(j.data); for (const x of j.files || []) { const blob = await (await fetch(x.data)).blob(); await A.files.put({ id: x.id, name: x.name, type: x.type, blob }).catch(() => { }); } A.saveNow(); A.applyTheme(); A.toast('Backup restored'); A.tab('home'); }, 'Restore'); } catch (err) { A.toast('Could not read backup: ' + err.message); } };
  $('#wipe').onclick = () => A.confirm('Erase ALL data on this phone? Download a backup first.', async () => { try { localStorage.removeItem(A.LS); } catch (e) { } try { await A.KV.del('data'); } catch (e) { } try { indexedDB.deleteDatabase('tbm_files'); } catch (e) { } location.reload(); }, 'Erase everything', true);
};

/* ---------- help ---------- */
A.views.help = () => {
  A.title('Help');
  const H = [
    ['Getting started', 'grid', [
      ['What should I add first?', 'Add your trucks, then your drivers, then customers. You can type them one by one, or paste a list from Excel or WhatsApp in Menu → Settings → Import a list. After that, create your first trip or add an expense.'],
      ['Can I try the app before entering my data?', 'Yes. On the first screen choose "Explore with sample data". It loads a sample business with 3 trucks and 8 trips. To start fresh later, use Menu → Backup → Erase all data on this phone, then set up again.'],
      ['The app has too many options', 'Menu → Settings → Simple or full mode hides tyres, service plans, credit notes and tax records. Nothing is deleted; switch them back on any time.'],
    ]],
    ['Trips', 'route', [
      ['How does a trip move forward?', 'Open the trip and tap the saffron "Mark as…" button: Booked → Vehicle assigned → Loaded → In transit → Delivered → POD received → Invoice → Closed. The bar under the bilty shows how far it has gone.'],
      ['Hisaab, Payment and Papers tabs', 'Hisaab shows freight minus diesel, toll, driver and other costs, so you see the trip profit. Payment shows invoices, money received and what is still due. Papers holds the bilty, e-way bill and POD photos.'],
      ['Same route again?', 'On Trips tap "Repeat an earlier trip", or open an old trip and tap "Repeat this trip". Customer, route, truck and rate are filled in for you.'],
      ['Share the bilty', 'Open the trip and tap "Share bilty" to send its details on WhatsApp or SMS.'],
    ]],
    ['Expenses and money', 'wallet', [
      ['Fastest way to add an expense', 'Home → Diesel or Expense. Pick what it was for, type the amount, pick the truck and who paid, then tap Save. Short of time? Tap "Bill photo" now and fill in the details later.'],
      ['What counts as profit?', 'Trip profit = freight billed (without GST) minus approved costs on that trip: diesel, toll, driver, loading, hired truck and other costs. Office costs, EMI principal and depreciation are shown separately.'],
      ['Why is my expense "Pending"?', 'Approval rules in Settings decide. Driver entries, big amounts, missing bills, or spending more than the driver\'s advance need the owner to approve. Pending expenses do not count in totals until approved.'],
      ['Driver advance and settlement', 'Give advance → the driver adds expenses → you approve → Settle. The app tells you whether the driver returns cash or you pay the driver.'],
      ['Khata: who owes whom', 'The Khata tab shows money in hand, what customers owe you (lena), what you owe vendors (dena) and cash with drivers. Tap any line to see the full ledger.'],
      ['FASTag recharge vs toll', 'A recharge only moves money from bank to the FASTag wallet; it is not an expense. Only the toll taken at each plaza is an expense. Import your FASTag statement to add tolls quickly.'],
      ['Loan EMI', 'Record it in Khata → Move money → Loan EMI payment, and split principal and interest. Only the interest counts as expense.'],
    ]],
    ['Trucks and papers', 'truck', [
      ['Paper reminders', 'Add insurance, PUC, fitness, permit and road tax with their expiry date (Fleet → Upload a renewed paper). The rings turn saffron 30 days before expiry and red when expired, and Home lists what needs attention.'],
      ['Mileage', 'When filling diesel, tick "Filled the tank full" and type the odometer. Mileage = km between two full tanks ÷ litres filled. Wrong or missing odometer readings are flagged.'],
    ]],
    ['Login, PIN and backup', 'cloud', [
      ['Where is my data kept?', 'On this phone, inside the app. Everything works without internet. With Google sign-in, a copy also goes to your own Google Drive every day.'],
      ['Sign in with Google and PIN', 'Sign in once with Google, then choose a 4-digit PIN. After that you open the app with the PIN, even without internet.'],
      ['Forgot my PIN', 'On the PIN screen tap "Forgot PIN? Sign in with Google". Sign in with the same Google account and choose a new PIN.'],
      ['Google Drive backup', 'It runs once a day when you open the app with internet. Entries go to the folder "Yaana Backups" (last 7 days kept) and bill photos to "Photos". Menu → Backup shows the last backup and has "Back up now".'],
      ['New phone or phone reset', 'Install Yaana, tap "Sign in with Google" with the same account, and choose the latest backup. Entries and bill photos come back, and your PIN stays the same.'],
      ['Backup without Google', 'Menu → Backup → Download backup saves one file with everything, photos included. Keep it on WhatsApp or Google Drive. "Restore from backup" brings it back.'],
      ['Owner, accountant and drivers on separate phones', 'Each phone keeps its own data. To share live data, turn on "Cloud sync for several phones" in Menu → Backup (needs a free Supabase setup). Drivers then see only their own trips and expenses.'],
      ['Several people on one phone', 'Menu → Settings → Users and roles: add each person with a PIN. When the app opens, each person taps their name and types their own PIN.'],
    ]],
    ['Appearance', 'palette', [
      ['Light or dark', 'Tap the sun or moon button at the top. The menu also has Light, Dark and Phone (follows your phone\'s setting).'],
      ['Bigger text, Gujarati words', 'Menu → Settings → Appearance has large text, and a switch for the Gujarati words under the buttons.'],
    ]],
    ['Tax and your CA', 'tax', [
      ['GST, TDS and e-way bill', 'The app stores numbers, dates and documents and reminds you. It does not decide tax rates, file returns or create e-way bills. Your CA confirms your GST option, TDS sections and rates.'],
      ['Reports for the CA', 'Menu → Reports for CA has 30 reports, including Profit and loss, GST summary, TDS summary and Transaction register. Each one downloads as Excel or CSV, or can be printed as a PDF.'],
    ]],
  ];
  return `<div class="hero"><div class="brand">${A.logo(52)}<h2>How Yaana works</h2></div><p>Tap a question to see the answer.</p></div>
  ${H.map(([sec, ic, qs]) => `<div class="sec"><span class="ic help-ic" style="--tc:${A.icCol(ic)}">${A.ic(ic)}</span>${esc(sec)}</div>${qs.map(([q, a]) => `<details class="card help"><summary><b>${esc(q)}</b></summary><p>${esc(a)}</p></details>`).join('')}`).join('')}
  <p class="note center" style="margin-top:18px">Yaana: smart transport management</p>`;
};
})();
