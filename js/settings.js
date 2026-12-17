/* Yaana 3 settings, app lock, first-run setup and help. */
'use strict';
(function () {
const A = App, esc = A.esc, $ = A.$, go = A.go;
const S = () => A.S.settings;
const item = (icon, title, value, to) => A.row({ icon, title, sub: esc(value), to });
const THEMES = [['auto', 'Follow phone', 'Light by day, dark when your phone is dark'], ['light', 'Light', ''], ['dark', 'Dark', '']];
const LANGS = [[true, 'English with Gujarati words', 'Small Gujarati words under buttons and headings'], [false, 'English only', '']];
const SIZES = [['normal', 'Normal', ''], ['large', 'Large', 'Easier to read']];

/* ---------- hub ---------- */
A.views.settings = () => {
  A.title('Settings'); const s = S(), g = s.google, co = s.company;
  const types = s.expTypes.filter(t => !t.hidden).map(t => t.name);
  return `${A.sec('Business')}<div class="cd l">${item('bank', 'Business details', [co.name || 'Not added', co.gstin ? 'GSTIN ' + co.gstin : ''].filter(Boolean).join(' · '), ['business'])}${item('list', 'Expense types', types.slice(0, 3).join(', ') + (types.length > 3 ? ` and ${types.length - 3} more` : ''), ['expTypes'])}</div>
  ${A.sec('Appearance')}<div class="cd l">${item('sun', 'Theme', (THEMES.find(x => x[0] === s.theme.mode) || THEMES[0])[1] + (s.theme.mode === 'auto' ? ' (light or dark)' : ''), ['theme'])}</div>
  ${A.sec('Language and text')}<div class="cd l">${item('globe', 'Language', A.guOn() ? LANGS[0][1] : LANGS[1][1], ['language'])}${item('text', 'Text size', s.theme.size === 'large' ? 'Large' : 'Normal', ['textSize'])}</div>
  ${A.sec('Safety')}<div class="cd l">${item('cloud', 'Backup', g.email ? `Google Drive on · last backup ${g.lastBackup ? A.timeAgo(g.lastBackup) : 'not yet'}` : 'Google Drive off · download a backup file', ['backup'])}${item('lock', 'App lock (PIN)', s.pin ? 'On' : 'Off', ['pinSettings'])}</div>
  ${A.sec('About')}<div class="cd l">${item('help', 'Help', 'How to use Yaana', ['help'])}</div>
  <p class="note">Yaana 3.0 · your data is saved on this phone.</p>`;
};

/* ---------- business details ---------- */
A.views.business = () => {
  A.title('Business details'); const co = S().company, s = S();
  $('#app').innerHTML = `<form class="f" id="bf">
  <div class="fl"><label for="b1">Business name</label><input class="in" id="b1" name="name" value="${esc(co.name)}" required></div>
  <div class="fl"><label for="b2">Owner name</label><input class="in" id="b2" name="owner" value="${esc(co.owner)}"></div>
  <div class="fl"><label for="b3">Mobile</label><input class="in" id="b3" name="phone" type="tel" value="${esc(co.phone)}"><span class="hint">Shown on trip bills you share.</span></div>
  <div class="fl"><label for="b4">GSTIN (optional)</label><input class="in" id="b4" name="gstin" value="${esc(co.gstin)}" autocapitalize="characters"></div>
  <div class="fl"><label for="b5">Address (optional)</label><textarea class="in" id="b5" name="address">${esc(co.address)}</textarea></div>
  ${A.sec('Starting balances')}
  <p class="note" style="margin-top:-4px">What you had on the day you started using Yaana. Later entries are added and taken away automatically.</p>
  <div class="grid2"><div class="fl"><label for="b6">Cash in hand ₹</label><input class="in" id="b6" name="cash" inputmode="decimal" value="${A.inVal(s.openingCash)}"></div><div class="fl"><label for="b7">Bank and UPI ₹</label><input class="in" id="b7" name="bank" inputmode="decimal" value="${A.inVal(s.openingBank)}"></div></div>
  <div class="bar"><button class="btn" type="button" onclick="App.back()">Cancel</button><button class="btn p">${A.ic('check')} Save</button></div></form>`;
  $('#bf').onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); if (!f.name.trim()) return A.toast('Type the business name.');
    Object.assign(co, { name: f.name.trim(), owner: f.owner.trim(), phone: f.phone.trim(), gstin: f.gstin.trim().toUpperCase(), address: f.address.trim() }); s.openingCash = A.toPaise(f.cash); s.openingBank = A.toPaise(f.bank);
    A.saveNow(); A.toast('Saved'); A.back(); };
};

/* ---------- expense types ---------- */
A.views.expTypes = () => {
  A.title('Expense types'); const list = S().expTypes;
  A.hact(`<button class="hbtn" type="button" id="addt">${A.ic('plus')} Add</button>`);
  setTimeout(() => {
    $('#addt').onclick = () => A.ask('New expense type', `<div class="fl"><label for="tn">Name</label><input class="in" id="tn" name="n" required placeholder="EMI"></div>`, fd => { const n = fd.n.trim(); if (!n) return false; if (list.some(t => t.name.toLowerCase() === n.toLowerCase())) { A.toast('That type already exists.'); return false; } list.push({ id: A.uid(), name: n, icon: 'dots' }); A.saveNow(); A.render(); }, 'Add');
    $('#app').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const t = list[+b.dataset.t];
      A.ask('Change “' + t.name + '”', `<div class="fl"><label for="tn">Name</label><input class="in" id="tn" name="n" value="${esc(t.name)}" required></div><label class="tog">Show it when adding an expense<input type="checkbox" name="show" ${t.hidden ? '' : 'checked'}></label>`, fd => {
        const n = fd.n.trim(); if (!n) return false; if (n !== t.name) { if (list.some(x => x !== t && x.name.toLowerCase() === n.toLowerCase())) { A.toast('That name is already used.'); return false; } A.all('expenses').forEach(e => { if (e.type === t.name) e.type = n; }); t.name = n; }
        t.hidden = !fd.show; A.saveNow(); A.render(); }); });
  });
  return `<p class="note">These are the buttons on the Add expense screen. Tap one to rename or hide it. Renaming also updates old expenses.</p>
  <div class="cd l">${list.map((t, i) => `<button type="button" class="row" data-t="${i}">${A.icon(t.icon)}<span class="tx"><b>${esc(t.name)}</b>${t.hidden ? '<span class="mu">Hidden</span>' : ''}</span>${A.ic('edit', 'chev')}</button>`).join('')}</div>`;
};

/* ---------- one-choice pages ---------- */
const choice = (title, opts, cur, set, note) => {
  A.title(title);
  setTimeout(() => $('#app').querySelectorAll('input[type=radio]').forEach(r => r.onchange = () => { set(opts[+r.value][0]); A.saveNow(); A.applyTheme(); A.render(); A.toast('Saved'); }));
  return `<div class="cd l" role="radiogroup" aria-label="${esc(title)}">${opts.map(([v, l, s], i) => `<label class="opt"><input type="radio" name="o" value="${i}" ${v === cur ? 'checked' : ''}><span>${esc(l)}${s ? `<small>${esc(s)}</small>` : ''}</span></label>`).join('')}</div>${note ? `<p class="note">${note}</p>` : ''}`;
};
A.views.theme = () => choice('Theme', THEMES, S().theme.mode, v => S().theme.mode = v);
A.views.language = () => choice('Language', LANGS, A.guOn(), v => S().theme.gu = v, 'Full Gujarati screens can be added later if you need them.');
A.views.textSize = () => choice('Text size', SIZES, S().theme.size === 'large' ? 'large' : 'normal', v => S().theme.size = v);

/* ---------- backup ---------- */
A.views.backup = () => {
  A.title('Backup');
  const kb = n => n > 1048576 ? A.num(n / 1048576, 1) + ' MB' : A.num(n / 1024, 0) + ' KB';
  $('#app').innerHTML = `${A.googleCard()}
  <div class="cd f"><h3>Backup file</h3><p class="note">Save one file with all entries and photos. Keep it in WhatsApp or Google Drive. You can restore it on any phone.</p>
    <div class="acts col"><button class="btn" type="button" id="dl">${A.ic('download')} Download backup</button><button class="btn" type="button" id="rf">${A.ic('upload')} Restore from file</button></div></div>
  <div class="cd"><div class="ln"><span>Space used on this phone</span><b id="used">…</b></div><p class="note" id="keep"></p></div>
  <div class="cd f"><h3>Erase everything</h3><p class="note">Deletes all entries and photos from this phone. Download a backup first.</p><button class="btn d" type="button" id="wipe">${A.ic('trash')} Erase all data on this phone</button></div>`;
  A.bindGoogleCard();
  A.keepStorage().then(st => { const u = $('#used'); if (u) u.textContent = st.usage ? kb(st.usage) + (st.quota ? ' of ' + kb(st.quota) : '') : 'Not known'; const k = $('#keep'); if (k) k.textContent = st.persisted ? 'Your phone will keep this data even when space runs low.' : 'Your phone may clear this data if space runs very low. Keep backups.'; });
  $('#dl').onclick = A.downloadBackup;
  $('#rf').onclick = () => { const p = $('#restorepick'); p.value = ''; p.onchange = () => p.files[0] && A.restoreFile(p.files[0]); p.click(); };
  $('#wipe').onclick = () => A.confirm('Erase all data on this phone?', () => A.confirm('Are you sure? This cannot be undone.', async () => {
    const f = await A.files.keys().catch(() => []); for (const id of f) await A.files.remove(id);
    const g = Object.assign({}, S().google); A.S = A.blank(); A.S.settings.google = Object.assign(A.S.settings.google, { clientId: g.clientId }); await A.saveNow(); A.markUnlocked(); A.stack = [['welcome']]; A.render(); A.toast('All data erased'); }, 'Erase', true), 'Erase', true);
};
const toDataUrl = blob => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(''); r.readAsDataURL(blob); });
A.downloadBackup = async () => {
  A.toast('Preparing backup…');
  const photos = {}; for (const f of await A.files.all().catch(() => [])) if (f.blob) photos[f.id] = await toDataUrl(f.blob);
  const blob = new Blob([JSON.stringify({ app: 'yaana', version: 3, at: new Date().toISOString(), data: A.S, photos })], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `Yaana backup ${A.today()}.json`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); A.toast('Backup downloaded');
};
A.restoreFile = file => {
  const r = new FileReader();
  r.onload = () => { let j; try { j = JSON.parse(r.result); } catch (e) { return A.toast('This file is not a Yaana backup.'); }
    const data = j && j.data ? j.data : j; if (!data || !data.settings) return A.toast('This file is not a Yaana backup.');
    A.confirm('Replace everything on this phone with this backup?', async () => {
      const g = Object.assign({}, S().google); A.S = A.normalize(data); if (!A.S.settings.google.email) Object.assign(A.S.settings.google, g);
      for (const [id, url] of Object.entries(j.photos || {})) { try { const b = await (await fetch(url)).blob(); await A.files.put({ id, name: '', type: b.type, size: b.size, blob: b }); } catch (e) { } }
      A.S.settings.onboarded = true; await A.saveNow(); A.applyTheme(); A.markUnlocked(); A.tab('home'); A.toast('Backup restored'); }, 'Restore', true); };
  r.readAsText(file);
};

/* ---------- app lock ---------- */
A.views.pinSettings = () => {
  A.title('App lock (PIN)'); const on = !!S().pin;
  setTimeout(() => { const off = $('#pinoff'); if (off) off.onclick = () => A.confirm('Turn off the app lock?', () => { S().pin = ''; A.saveNow(); A.render(); A.toast('App lock is off'); }, 'Turn off', true, 'Anyone with this phone can then open Yaana.'); });
  return `<div class="cd f"><p class="note">${on ? 'Yaana asks for your 4-digit PIN each time it opens.' : 'Ask for a 4-digit PIN each time Yaana opens, so others using this phone can’t see your accounts.'}</p>
  <div class="acts"><button class="btn p" type="button" ${go(['setPin', 'change'])}>${A.ic('lock')} ${on ? 'Change PIN' : 'Turn on app lock'}</button>${on ? '<button class="btn d" type="button" id="pinoff">Turn off</button>' : ''}</div>
  ${on && S().google.email ? `<p class="note">Forgot the PIN? On the lock screen tap “Forgot PIN” and sign in with ${esc(S().google.email)}.</p>` : on ? '<p class="note">Turn on Google Drive backup so you can reset the PIN if you forget it.</p>' : ''}</div>`;
};
A.markUnlocked = () => { try { sessionStorage.setItem('y_unlocked', '1'); } catch (e) { } A.unlocked = true; };
A.needsLock = () => { if (!S().pin) return false; if (A.unlocked) return false; try { return sessionStorage.getItem('y_unlocked') !== '1'; } catch (e) { return true; } };
A.unlock = () => { A.markUnlocked(); A.tab('home'); if (A.google) setTimeout(() => A.google.autoBackup(), 300); };
A.lockNow = () => { A.unlocked = false; try { sessionStorage.removeItem('y_unlocked'); } catch (e) { } A.stack = [['lock']]; A.render(); };
A.views.lock = () => {
  A.title('Yaana'); let pin = '', tries = 0; const co = S().company;
  const draw = () => {
    $('#app').innerHTML = `<div class="lock">${A.logo(56)}<h2>${esc(co.name || 'Yaana')}</h2><p class="note">Type your 4-digit PIN</p>
    <div class="dots">${[0, 1, 2, 3].map(i => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join('')}</div>
    <div class="pin">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button type="button" data-k="${k}" aria-label="${k === '⌫' ? 'Delete' : k}">${k}</button>`).join('')}</div>
    ${S().google.email ? '<button type="button" class="link" id="forgot">Forgot PIN? Sign in with Google</button>' : '<p class="note">Forgot the PIN? Reinstall Yaana and restore your backup file.</p>'}</div>`;
    $('#app').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === '⌫') pin = pin.slice(0, -1); else if (pin.length < 4) pin += k;
      if (pin.length === 4) { if (pin === S().pin) return A.unlock(); tries++; pin = ''; A.toast(tries > 2 ? 'Wrong PIN. Forgot it? Use Sign in with Google.' : 'Wrong PIN. Try again.'); } draw(); });
    const f = $('#forgot'); if (f) f.onclick = A.forgotPin;
  };
  draw();
};

/* ---------- first-run setup ---------- */
A.views.onboard = () => {
  A.title('Set up'); const co = S().company;
  $('#app').innerHTML = `<div class="brand" style="margin-top:16px">${A.logo(48)}<h2>Set up Yaana</h2></div>
  <form class="f cd" id="ob"><div class="fl"><label for="o1">Business name</label><input class="in" id="o1" name="name" value="${esc(co.name)}" placeholder="Shree Transport" required></div>
  <div class="fl"><label for="o2">Your name</label><input class="in" id="o2" name="owner" value="${esc(co.owner)}"></div>
  <div class="fl"><label for="o3">Mobile (optional)</label><input class="in" id="o3" name="phone" type="tel" value="${esc(co.phone)}"></div>
  <button class="btn p full" name="mode" value="empty">Start</button><button class="btn full" name="mode" value="demo" type="submit">Explore with sample data first</button></form>`;
  $('#ob').onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); const demo = e.submitter && e.submitter.value === 'demo';
    if (!f.name.trim()) return A.toast('Type your business name.');
    Object.assign(co, { name: f.name.trim(), owner: f.owner.trim(), phone: f.phone.trim() }); S().onboarded = true; A.saveNow(); A.markUnlocked();
    if (demo) A.demo.load(); else { A.tab('home'); A.toast('Welcome! Add your first truck from the Trucks tab.'); } };
};

/* ---------- help ---------- */
A.views.help = () => {
  A.title('Help');
  const Q = [
    ['Getting started', [['What should I add first?', 'Add your trucks in the Trucks tab, then add a trip from Home or Trips. Drivers and parties can be added right inside the trip form with “+ Add new”.'],
      ['Can I try it with sample data?', 'Yes. On the first setup screen tap “Explore with sample data”. To start fresh later: Settings → Backup → Erase all data on this phone.'],
      ['Does it work without internet?', 'Yes. Everything is saved on this phone. Internet is only needed for Google Drive backup.']]],
    ['Trips', [['How do I add a trip?', 'Tap New trip. Choose the truck (the driver fills in), the party who pays, from, to, freight and date. Bilty no., goods, weight and advance are under “More”.'],
      ['What is trip profit?', 'Freight minus the expenses added to that trip. Expenses for a truck are added to its running trip automatically.'],
      ['A hired truck did the trip', 'In the trip form pick “Hired truck” and type its number. Add what you pay its owner as an expense of type “Truck hire” on that trip.'],
      ['How do I close a trip?', 'Open the trip and tap “Mark as delivered”. Then record the money when the party pays.']]],
    ['Money', [['How are party dues worked out?', 'Freight of their trips, minus advance and money received. If a payment is not for a particular trip, it is used for their oldest unpaid trips first.'],
      ['How does a driver advance work?', 'Give an advance from Home or Money. Expenses he pays with it (Paid by: Driver) come out of it. His page shows what he still has, or what you owe him, with buttons to settle.'],
      ['Cash in hand and bank are wrong', 'Tap either box on the Money page and enter what you had when you started using Yaana. Everything after that is worked out from your entries.'],
      ['Where are reports?', 'Money → Reports: monthly profit, trip profit, truck profit, expenses by type, party dues and driver balances. Each one downloads as Excel or prints as PDF.']]],
    ['Trucks and papers', [['How do paper alerts work?', 'Open a truck and tap a paper (insurance, PUC, fitness, permit, road tax, RC). Add the date it is valid till and a photo. You get an alert 30 days before it ends.'],
      ['How is mileage worked out?', 'Add litres and the km reading each time you fill diesel. After two fills Yaana shows km per litre.']]],
    ['Alerts', [['What does the red number on the bell mean?', 'New alerts you have not seen. Opening Alerts clears it. An alert stays in the list until it is sorted out, like renewing the paper or getting paid.']]],
    ['Backup and safety', [['How do I keep my data safe?', 'Settings → Backup. Sign in with Google for a daily copy in your own Drive, or download a backup file and keep it in WhatsApp or Drive.'],
      ['New phone?', 'Install Yaana, tap Sign in with Google, then Restore. Or use Settings → Backup → Restore from file.'],
      ['How do I lock the app?', 'Settings → App lock (PIN). Then Yaana asks for your PIN each time it opens. Menu → Lock app locks it right away.']]],
  ];
  return Q.map(([g, items]) => A.sec(g) + items.map(([q, a]) => `<details class="help"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')).join('');
};
})();
