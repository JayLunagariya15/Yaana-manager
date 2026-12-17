/* Google sign-in + PIN, and Google Drive backup / restore.
   - Sign in with Google once (needs internet). The app then opens with a 4-digit PIN, offline.
   - Daily automatic backup to the user's own Google Drive, folder "Yaana Backups".
     Entries go in one file per day (last 7 kept). Bill photos are uploaded once each to "Photos".
   - Permission used: drive.file (the app can only see files it created), plus name and email.
   Google needs a "Web application" OAuth client ID for the address the app runs on (see README.md, Step 2). */
'use strict';
(function () {
const A = App, $ = A.$, esc = A.esc;
const G = A.google = { token: null, tokenExp: 0, busy: false, status: '' };
const SCOPE_DRIVE = 'https://www.googleapis.com/auth/drive.file';
const SCOPES = 'openid email profile ' + SCOPE_DRIVE;
const DRIVE = 'https://www.googleapis.com/drive/v3/files', UP = 'https://www.googleapis.com/upload/drive/v3/files';
const ROOT = 'Yaana Backups', PHOTOS = 'Photos', PREFIX = 'Yaana backup ';
const OLD_ROOT = 'Yaana Backups', OLD_PREFIX = 'Yaana backup '; // earlier name, still restorable
const isBk = n => n.startsWith(PREFIX) || n.startsWith(OLD_PREFIX);
const bkDate = n => n.replace(PREFIX, '').replace(OLD_PREFIX, '').replace('.json', '');
G.cfg = () => A.S.settings.google;
G.validId = id => /^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/i.test(String(id || '').trim());
G.clientId = () => [(window.TK_CONFIG && window.TK_CONFIG.googleClientId) || '', G.cfg().clientId || ''].map(x => String(x).trim()).find(G.validId) || '';
G.linked = () => !!G.cfg().email;
G.ready = () => !!G.clientId();
const q = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

/* ---------- sign-in ---------- */
G.loadLib = () => new Promise((res, rej) => {
  if (window.google && google.accounts && google.accounts.oauth2) return res();
  if (navigator.onLine === false) return rej(new Error('No internet. Connect to the internet and try again.'));
  const old = document.getElementById('gsi'); if (old) { old.addEventListener('load', () => res()); old.addEventListener('error', () => rej(new Error('Could not reach Google. Check the internet and try again.'))); return; }
  const s = document.createElement('script'); s.id = 'gsi'; s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
  s.onload = () => res(); s.onerror = () => { s.remove(); rej(new Error('Could not reach Google. Check the internet and try again.')); };
  document.head.appendChild(s);
});
G.preload = () => { if (G.linked() && G.ready() && navigator.onLine !== false) G.loadLib().catch(() => { }); };
// Must be called from a tap (Google opens a small sign-in window).
G.getToken = (pick) => new Promise(async (res, rej) => {
  if (G.token && Date.now() < G.tokenExp - 60000) return res(G.token);
  if (!G.ready()) return rej(new Error('Google sign-in is not set up yet. Add your Google client ID in Settings → Google Drive backup.'));
  try { await G.loadLib(); } catch (e) { return rej(e); }
  const tc = google.accounts.oauth2.initTokenClient({
    client_id: G.clientId(), scope: SCOPES, include_granted_scopes: true,
    callback: r => {
      if (!r || r.error) return rej(new Error(r && r.error === 'access_denied' ? 'Google access was not allowed.' : 'Google sign-in failed. Try again.'));
      G.driveOk = google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE_DRIVE);
      G.token = r.access_token; G.tokenExp = Date.now() + (Number(r.expires_in) || 3600) * 1000; res(G.token);
    },
    error_callback: e => rej(new Error(e && e.type === 'popup_closed' ? 'The Google window was closed before finishing.' : e && e.type === 'popup_failed_to_open' ? 'The Google window could not open. Allow pop-ups for this app and try again.' : 'Google sign-in failed. Try again.')),
  });
  const o = { prompt: pick ? 'select_account' : '' }; if (!pick && G.cfg().email) o.login_hint = G.cfg().email;
  tc.requestAccessToken(o);
});
G.signIn = async () => {
  const t = await G.getToken(true);
  const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + t } });
  if (!r.ok) throw new Error('Could not read your Google account. Try again.');
  const u = await r.json(); if (!u.email) throw new Error('Google did not share the email address. Try again.');
  return { email: u.email.toLowerCase(), name: u.name || u.email, picture: u.picture || '' };
};
G.link = info => { const c = G.cfg(); if (c.email && c.email !== info.email) { c.folderId = ''; c.photoFolderId = ''; c.uploaded = {}; c.lastBackup = ''; } Object.assign(c, info, { skipped: false }); A.saveNow(); };
G.signOut = () => {
  const c = G.cfg();
  try { if (G.token && window.google && google.accounts) google.accounts.oauth2.revoke(G.token, () => { }); } catch (e) { }
  G.token = null; Object.assign(c, { email: '', name: '', picture: '', folderId: '', photoFolderId: '', uploaded: {}, lastBackup: '', lastError: '' }); A.saveNow();
};

/* ---------- Drive calls ---------- */
G.req = async (url, opts = {}) => {
  const t = await G.getToken(false);
  if (G.driveOk === false) throw new Error('Google Drive permission was not given. Sign in again and tick the Google Drive box.');
  const r = await fetch(url, Object.assign({}, opts, { headers: Object.assign({ Authorization: 'Bearer ' + t }, opts.headers || {}) }));
  if (r.status === 401) { G.token = null; throw new Error('Google sign-in expired. Tap Back up now to sign in again.'); }
  if (!r.ok) { let m = ''; try { m = (await r.json()).error.message; } catch (e) { } throw Object.assign(new Error(r.status === 403 && /quota|storage/i.test(m) ? 'Your Google Drive is full. Free up space in Drive and try again.' : (m || 'Google Drive error ' + r.status)), { status: r.status }); }
  return r;
};
G.list = async (query, fields = 'files(id,name,size,modifiedTime)', orderBy) => {
  let out = [], page = '';
  do { const u = DRIVE + '?spaces=drive&pageSize=200&q=' + encodeURIComponent(query) + '&fields=' + encodeURIComponent('nextPageToken,' + fields) + (orderBy ? '&orderBy=' + encodeURIComponent(orderBy) : '') + (page ? '&pageToken=' + page : '');
    const j = await (await G.req(u)).json(); out = out.concat(j.files || []); page = j.nextPageToken || ''; } while (page);
  return out;
};
G.exists = async id => { if (!id) return false; try { const j = await (await G.req(DRIVE + '/' + id + '?fields=id,trashed')).json(); return !j.trashed; } catch (e) { if (e.status === 404) return false; throw e; } };
G.folder = async (name, parent) => {
  const found = await G.list(`mimeType='application/vnd.google-apps.folder' and name='${q(name)}' and trashed=false` + (parent ? ` and '${parent}' in parents` : ''), 'files(id,name)');
  if (found[0]) return found[0].id;
  const body = { name, mimeType: 'application/vnd.google-apps.folder' }; if (parent) body.parents = [parent];
  return (await (await G.req(DRIVE + '?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json()).id;
};
G.upload = async (meta, blob) => {
  const fd = new FormData(); fd.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' })); fd.append('file', blob);
  return (await G.req(UP + '?uploadType=multipart&fields=id,name,size', { method: 'POST', body: fd })).json();
};

/* ---------- backup ---------- */
const setStatus = (t, cls) => { G.status = t; G.statusCls = cls || ''; const el = document.getElementById('gstat'); if (el) { el.textContent = t; el.className = cls || ''; } };
// never back up automatically before setup is done (a new phone must restore first), or when the app is empty
G.hasData = () => A.COLLS.some(k => A.all(k).length);
G.due = () => { const c = G.cfg(); return A.S.settings.onboarded && !A.isBare() && G.hasData() && G.linked() && G.ready() && c.auto !== false && navigator.onLine !== false && (!c.lastBackup || Date.now() - Date.parse(c.lastBackup) > 20 * 3600 * 1000); };
G.backup = async ({ quiet } = {}) => {
  if (G.busy) return false; G.busy = true; const c = G.cfg(); c.lastTry = new Date().toISOString(); c.uploaded = c.uploaded || {};
  try {
    setStatus('Backing up to Google Drive…');
    if (!(await G.exists(c.folderId))) c.folderId = await G.folder(ROOT);
    let sent = 0;
    if (c.photos !== false) {
      if (!(await G.exists(c.photoFolderId))) { c.photoFolderId = await G.folder(PHOTOS, c.folderId); c.uploaded = {}; }
      const ids = (await (A.files.keys ? A.files.keys() : A.files.all().then(a => a.map(x => x.id))).catch(() => [])).filter(id => !c.uploaded[id]);
      for (const id of ids) {
        const f = await A.files.get(id); if (!f || !f.blob) continue;
        const res = await G.upload({ name: id + ' ' + (f.name || 'file'), parents: [c.photoFolderId], appProperties: { tkId: id } }, f.blob);
        c.uploaded[id] = res.id; sent++; setStatus(`Uploading bill photos… ${sent} of ${ids.length}`); if (sent % 5 === 0) A.saveNow();
      }
    }
    const name = PREFIX + A.today() + '.json';
    const payload = new Blob([JSON.stringify({ app: 'yaana', version: 3, at: new Date().toISOString(), data: A.S })], { type: 'application/json' });
    const same = await G.list(`name='${q(name)}' and '${c.folderId}' in parents and trashed=false`, 'files(id)');
    if (same[0]) await G.req(UP + '/' + same[0].id + '?uploadType=media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: payload });
    else await G.upload({ name, parents: [c.folderId], mimeType: 'application/json' }, payload);
    const all = (await G.list(`'${c.folderId}' in parents and trashed=false and mimeType='application/json'`, 'files(id,name)', 'name desc')).filter(x => x.name.startsWith(PREFIX));
    for (const old of all.slice(7)) await G.req(DRIVE + '/' + old.id, { method: 'DELETE' }).catch(() => { });
    c.lastBackup = new Date().toISOString(); c.lastError = ''; A.saveNow();
    setStatus('');
    if (!quiet) A.toast('Backed up to Google Drive' + (sent ? `, ${sent} new photo${sent > 1 ? 's' : ''}` : ''));
    return true;
  } catch (e) { c.lastError = e.message; A.saveNow(); setStatus(e.message, 'neg'); if (!quiet) A.toast(e.message); return false; }
  finally { G.busy = false; if (document.querySelector('[data-gcard]')) A.render(); }
};
G.autoBackup = () => { if (G.due() && !G.busy) G.backup({ quiet: true }); };

/* ---------- restore ---------- */
G.listBackups = async () => {
  const roots = await G.list(`mimeType='application/vnd.google-apps.folder' and (name='${q(ROOT)}' or name='${q(OLD_ROOT)}') and trashed=false`, 'files(id,name)');
  if (!roots.length) return [];
  const cur = roots.find(r => r.name === ROOT); if (cur) G.cfg().folderId = cur.id;
  let out = []; for (const r of roots) out = out.concat(await G.list(`'${r.id}' in parents and trashed=false and mimeType='application/json'`, 'files(id,name,size,modifiedTime)'));
  return out.filter(x => isBk(x.name)).sort((a, b) => bkDate(b.name).localeCompare(bkDate(a.name)) || (b.modifiedTime || '').localeCompare(a.modifiedTime || ''));
};
G.restore = async (file, progress) => {
  const j = await (await G.req(DRIVE + '/' + file.id + '?alt=media')).json();
  if (!j || !['yaana', 'truck-khata'].includes(j.app) || !j.data) throw new Error('This file is not a Yaana backup.');
  const me = Object.assign({}, G.cfg());
  A.S = A.normalize(j.data);
  const c = G.cfg(); Object.assign(c, { email: me.email, name: me.name, picture: me.picture, clientId: me.clientId || c.clientId, folderId: me.folderId, skipped: false });
  const map = c.uploaded || {}; const ids = Object.keys(map); let n = 0, miss = 0;
  for (const id of ids) {
    n++; if (progress) progress(n, ids.length);
    try { if (await A.files.get(id)) continue; const blob = await (await G.req(DRIVE + '/' + map[id] + '?alt=media')).blob(); await A.files.put({ id, name: '', type: blob.type, size: blob.size, blob }); }
    catch (e) { miss++; }
  }
  await A.writeData(JSON.stringify(A.S)); A.applyTheme();
  return { photos: ids.length - miss, missing: miss };
};

/* ---------- screens ---------- */
const gBtn = (id, label) => `<button class="gbtn" type="button" id="${id}"><svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.4-.4-3.5z"/></svg>${esc(label)}</button>`;
const busy = (b, on, txt) => { if (!b) return; b.disabled = on; if (txt) { if (on) { b.dataset.t = b.innerHTML; b.innerHTML = esc(txt); } else if (b.dataset.t) b.innerHTML = b.dataset.t; } };

// First screen for a new install
A.views.welcome = () => {
  A.title('Welcome');
  const ok = G.ready();
  $('#app').innerHTML = `<div class="brand" style="margin-top:20px">${A.logo(56)}<div><h2>Yaana</h2><p class="note">Smart transport management</p></div></div>
  <p style="margin:0;font-size:17px">Trips, expenses, diesel, drivers, payments and truck papers in one place. Works without internet.</p>
  <div class="cd f"><h3>Keep your data safe</h3>
  <p class="note">Sign in once with Google. Your data stays on this phone, and a copy goes to your own Google Drive every day, with bill photos.</p>
  ${ok ? gBtn('gin', 'Sign in with Google') : '<p class="note">Google sign-in is not set up in this copy of the app yet. You can turn it on later in Settings → Google Drive backup.</p>'}
  <p class="note">Yaana can only see the backup files it creates in your Drive.</p></div>
  <button class="btn full" type="button" id="gskip">Continue without Google</button>`;
  const b = $('#gin'); if (b) b.onclick = async () => {
    busy(b, true, 'Opening Google…');
    try { const info = await G.signIn(); G.link(info); busy(b, false); A.afterGoogle(info); }
    catch (e) { busy(b, false); A.toast(e.message); }
  };
  $('#gskip').onclick = () => { G.cfg().skipped = true; A.saveNow(); A.stack = [['onboard']]; A.render(); };
};
// After a successful Google sign-in on the welcome screen: offer restore, else set a PIN
A.afterGoogle = async info => {
  A.toast('Signed in as ' + info.email);
  let list = []; try { list = await G.listBackups(); } catch (e) { }
  if (list.length) { A.stack = [['gRestore', 'new']]; G._list = list; A.render(); return; }
  A.stack = [['setPin', 'new']]; A.render();
};
A.views.gRestore = mode => {
  A.title('Restore your data'); const list = G._list || [];
  $('#app').innerHTML = `<div class="cd"><h3>Your backups in Google Drive</h3><p class="note">Signed in as ${esc(G.cfg().email)}. Restore one to get your trucks, trips, money entries and bill photos back on this phone.</p></div>
  <div class="cd l">${list.slice(0, 7).map((f, i) => `<button type="button" class="row" data-f="${i}">${A.icon('cloud')}<span class="tx"><b>${esc(A.fdate(bkDate(f.name)))}${i === 0 ? ' (latest)' : ''}</b><span class="mu">${A.timeAgo(f.modifiedTime) ? 'Saved ' + esc(A.timeAgo(f.modifiedTime)) + ' · ' : ''}${A.num(Math.max(1, (+f.size || 0) / 1024), 0)} KB</span></span></button>`).join('')}</div>
  <p id="rprog" class="note"></p>
  ${mode === 'new' ? '<button class="btn full" type="button" id="fresh">Start fresh instead</button>' : ''}`;
  $('#app').querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
    const f = list[+b.dataset.f];
    const go = async () => {
      const p = $('#rprog'); $('#app').querySelectorAll('button').forEach(x => x.disabled = true); p.textContent = 'Restoring…';
      try {
        const r = await G.restore(f, (n, t) => { p.textContent = `Getting bill photos ${n} of ${t}…`; });
        A.toast('Restored' + (r.missing ? `. ${r.missing} photo(s) could not be downloaded.` : ''));
        A.S.settings.onboarded = true; A.saveNow();
        if (!A.S.settings.pin) { A.stack = [['setPin', 'new']]; A.render(); return; }
        A.unlock();
      } catch (e) { p.textContent = e.message; $('#app').querySelectorAll('button').forEach(x => x.disabled = false); }
    };
    if (mode === 'new' && !A.all('trips').length && !A.all('trucks').length) go();
    else A.confirm('Replace everything on this phone with the backup from ' + A.fdate(bkDate(f.name)) + '?', go, 'Restore', true);
  });
  const fr = $('#fresh'); if (fr) fr.onclick = () => { A.stack = [['setPin', 'new']]; A.render(); };
};
// Set (or reset) the 4-digit PIN for the signed-in person
A.views.setPin = mode => {
  A.title(mode === 'reset' ? 'Set a new PIN' : 'App lock PIN');
  let first = '', pin = '';
  const draw = () => {
    $('#app').innerHTML = `<div class="lock"><h2>${first ? 'Type the PIN again' : 'Choose a 4-digit PIN'}</h2>
    <p class="note">${first ? 'To make sure it is right.' : 'You will type this PIN to open Yaana on this phone. It works without internet.'}</p>
    <div class="dots">${[0, 1, 2, 3].map(i => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join('')}</div>
    <div class="pin">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button type="button" data-k="${k}" aria-label="${k === '⌫' ? 'Delete' : k}">${k}</button>`).join('')}</div>
    ${mode === 'new' && A.S.settings.onboarded === false ? '<button type="button" class="link" id="nopin">Skip, no PIN</button>' : ''}</div>`;
    const np = $('#nopin'); if (np) np.onclick = () => { A.stack = [['onboard']]; A.render(); };
    $('#app').querySelectorAll('[data-k]').forEach(x => x.onclick = () => {
      const k = x.dataset.k; if (k === '⌫') pin = pin.slice(0, -1); else if (pin.length < 4) pin += k;
      if (pin.length === 4) {
        if (!first) { first = pin; pin = ''; }
        else if (pin !== first) { A.toast('The PINs did not match. Try again.'); first = ''; pin = ''; }
        else return save(pin);
      }
      draw();
    });
  };
  const save = p => {
    A.S.settings.pin = p; A.saveNow(); A.toast('PIN saved'); A.markUnlocked();
    if (!A.S.settings.onboarded) { if (!A.S.settings.company.owner && G.cfg().name) A.S.settings.company.owner = G.cfg().name; A.stack = [['onboard']]; A.render(); return; }
    if (mode === 'change') { A.back(); return; }
    A.unlock();
  };
  draw();
};
A.forgotPin = async () => {
  try { const info = await G.signIn(); if (info.email !== G.cfg().email) return A.toast('Please use the Google account this app was set up with: ' + G.cfg().email); A.stack = [['setPin', 'reset']]; A.render(); }
  catch (e) { A.toast(e.message); }
};

/* Google Drive card for the Backup screen */
A.googleCard = () => {
  const c = G.cfg(); const ago = c.lastBackup ? A.timeAgo(c.lastBackup) : 'never';
  if (!G.linked()) return `<div class="cd f" data-gcard><h3>Google Drive backup</h3><p class="note">Sign in with Google to save a copy of everything, including bill photos, to your own Google Drive every day.</p>
    ${G.ready() ? gBtn('glink', 'Sign in with Google') : `<p class="note">Google sign-in needs a one-time setup (README.md, Step 2). Then paste the client ID here. It ends with .apps.googleusercontent.com.</p><form class="f" id="gcid"><div class="fl"><label for="cid">Google client ID</label><input class="in" id="cid" name="cid" value="${esc(c.clientId)}" placeholder="123456789-abc.apps.googleusercontent.com" autocomplete="off" autocapitalize="off" spellcheck="false">${c.clientId && !G.validId(c.clientId) ? '<span class="hint neg">This is not a client ID. Copy the Client ID of a Web application client from Google Cloud → Google Auth Platform → Clients.</span>' : ''}</div><button class="btn p">Save</button></form>`}</div>`;
  return `<div class="cd f" data-gcard><h3>Google Drive backup</h3>
    <div class="gacc">${c.picture ? `<img src="${esc(c.picture)}" alt="" referrerpolicy="no-referrer">` : `<span class="dr-av">${esc((c.name || c.email)[0].toUpperCase())}</span>`}<span><b>${esc(c.name || '')}</b><span class="mu">${esc(c.email)}</span></span></div>
    <div class="ln"><span>Last backup</span><b class="${c.lastBackup && Date.now() - Date.parse(c.lastBackup) < 2 * 864e5 ? 'pos' : 'neg'}">${esc(ago)}</b></div>
    <p class="note ${G.statusCls || ''}" id="gstat">${esc(G.status || (c.lastError ? 'Last try failed: ' + c.lastError : ''))}</p>
    <label class="tog"><span>Back up automatically every day</span><input type="checkbox" id="gauto" ${c.auto !== false ? 'checked' : ''}></label>
    <label class="tog"><span>Include bill photos</span><input type="checkbox" id="gph" ${c.photos !== false ? 'checked' : ''}></label>
    <div class="acts"><button class="btn p" type="button" id="gnow" ${G.busy ? 'disabled' : ''}>${A.ic('cloud')} Back up now</button><button class="btn" type="button" id="grest">${A.ic('history')} Restore from Drive</button></div>
    <button class="link" type="button" id="gout">Sign out of Google</button>
    <p class="note">Backups are in your Google Drive, folder "${ROOT}". The last 7 days are kept.</p></div>`;
};
A.bindGoogleCard = () => {
  const c = G.cfg();
  const gl = $('#glink'); if (gl) gl.onclick = async () => { busy(gl, true, 'Opening Google…'); try { const info = await G.signIn(); G.link(info); A.toast('Signed in as ' + info.email); await G.backup(); } catch (e) { A.toast(e.message); } busy(gl, false); A.render(); };
  const cf = $('#gcid'); if (cf) cf.onsubmit = e => { e.preventDefault(); const v = cf.cid.value.trim(); if (v && !G.validId(v)) { A.toast('That is not a Google client ID. It must end with .apps.googleusercontent.com'); return; } c.clientId = v; A.saveNow(); A.toast(v ? 'Saved. Now tap Sign in with Google.' : 'Cleared'); A.render(); };
  const ga = $('#gauto'); if (ga) ga.onchange = () => { c.auto = ga.checked; A.saveNow(); };
  const gp = $('#gph'); if (gp) gp.onchange = () => { c.photos = gp.checked; A.saveNow(); };
  const gn = $('#gnow'); if (gn) gn.onclick = () => { gn.disabled = true; G.backup(); };
  const gr = $('#grest'); if (gr) gr.onclick = async () => { gr.disabled = true; try { G._list = await G.listBackups(); if (!G._list.length) A.toast('No backups found in Google Drive yet.'); else A.nav('gRestore', 'replace'); } catch (e) { A.toast(e.message); } gr.disabled = false; };
  const go = $('#gout'); if (go) go.onclick = () => A.confirm('Sign out of Google on this phone? Your data stays on the phone. Daily Drive backup stops until you sign in again.', () => { G.signOut(); A.render(); }, 'Sign out');
};
A.timeAgo = iso => { const s = (Date.now() - Date.parse(iso)) / 1000; if (!(s >= 0)) return ''; if (s < 90) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' hours ago'; const d = Math.round(s / 86400); return d === 1 ? 'yesterday' : d + ' days ago'; };

/* Home reminder card */
A.backupNudge = () => {
  const c = G.cfg(); if (!A.all('trips').length && !A.all('expenses').length) return '';
  if (G.linked()) {
    if (c.lastBackup && Date.now() - Date.parse(c.lastBackup) < 2 * 864e5) return '';
    return `<div class="cd" style="display:flex;align-items:center;gap:12px">${A.icon('cloud', 'warn')}<span class="tx" style="flex:1"><b>${c.lastBackup ? 'Last backup ' + esc(A.timeAgo(c.lastBackup)) : 'Not backed up yet'}</b><span class="mu" style="display:block">${esc(c.email)}</span></span><button class="btn p" type="button" onclick="this.disabled=true;App.google.backup().then(()=>App.render())">Back up</button></div>`;
  }
  if (c.nudgeOff) return '';
  return `<div class="cd" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">${A.icon('cloud')}<span style="flex:1 1 160px"><b>Keep a copy in Google Drive</b><span class="mu" style="display:block">Daily backup with bill photos</span></span><span style="display:flex;gap:6px"><button class="btn p" type="button" onclick="App.nav('backup')">Turn on</button><button class="link" type="button" onclick="App.S.settings.google.nudgeOff=true;App.saveNow();App.render()">Not now</button></span></div>`;
};
window.addEventListener('online', () => G.preload());
})();
