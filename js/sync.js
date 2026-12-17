/* Supabase sync: offline-first queue, push dirty records, pull changes, never silently overwrite */
'use strict';
(function () {
const A = App; const Y = A.sync = { status: { text: 'not connected', cls: '' }, client: null, busy: false };
const LIB = 'vendor/supabase.js';
const BUCKET = 'tbm-files';
const SKIP_SETTINGS = ['sync', 'currentUser'];
const setStatus = (text, cls) => { Y.status = { text, cls }; const d = document.getElementById('sync'); if (d) { d.className = cls || ''; d.title = 'Sync: ' + text; } };

const loadLib = () => new Promise((res, rej) => { if (window.supabase && window.supabase.createClient) return res(); const s = document.createElement('script'); s.src = LIB; s.onload = res; s.onerror = () => rej(new Error('Could not load Supabase library (offline?)')); document.head.appendChild(s); });
Y.init = async () => {
  const sy = A.S.settings.sync; if (!sy.url || !sy.key) return false;
  await loadLib(); if (!Y.client) Y.client = window.supabase.createClient(sy.url, sy.key, { auth: { persistSession: true, storageKey: 'tbm_auth' } });
  return true;
};
Y.connect = async password => {
  const sy = A.S.settings.sync;
  try {
    if (!sy.url || !sy.key || !sy.email) throw new Error('Fill in URL, key and email');
    Y.client = null; await Y.init(); setStatus('signing in…', 'busy');
    let { data, error } = await Y.client.auth.signInWithPassword({ email: sy.email, password });
    if (error && /invalid/i.test(error.message)) { const r = await Y.client.auth.signUp({ email: sy.email, password }); if (r.error) throw r.error; if (!r.data.session) throw new Error('Account created. Open the confirmation email, then press Connect again.'); data = r.data; }
    else if (error) throw error;
    await Y.ensureCompany(); sy.enabled = true; A.saveNow(); await Y.run(true); return true;
  } catch (e) { setStatus(e.message || String(e), 'err'); return false; }
};
Y.ensureCompany = async () => {
  const sy = A.S.settings.sync; const { data: u } = await Y.client.auth.getUser(); if (!u || !u.user) throw new Error('Not signed in');
  const { data: mem, error } = await Y.client.from('tbm_members').select('company_id, role, driver_id').eq('user_id', u.user.id);
  if (error) throw new Error('Database not set up yet — run the SQL setup script in Supabase (' + error.message + ')');
  if (mem && mem.length) { sy.companyId = mem[0].company_id; sy.role = mem[0].role; sy.driverId = mem[0].driver_id || ''; return; }
  const { data: cid, error: e2 } = await Y.client.rpc('tbm_create_company', { p_name: A.S.settings.company.name || 'My transport business' });
  if (e2) throw e2; sy.companyId = cid; sy.role = 'Owner / Admin';
  A.COLLS.forEach(c => A.S[c].forEach(r => r._dirty = 1)); (A.S.settings.fileIndex || []).forEach(m => m._dirty = 1); Y.settingsHash = '';
};
const clean = r => { const o = Object.assign({}, r); delete o._dirty; return o; };
const settingsPayload = () => { const s = JSON.parse(JSON.stringify(A.S.settings)); SKIP_SETTINGS.forEach(k => delete s[k]); (s.fileIndex || []).forEach(m => delete m._dirty); return s; };

Y.run = async force => {
  const sy = A.S.settings.sync; if (!sy.enabled || Y.busy) return; if (!navigator.onLine) { setStatus('offline — will sync later', ''); return; }
  Y.busy = true; setStatus('syncing…', 'busy');
  try {
    await Y.init(); const { data: s } = await Y.client.auth.getSession(); if (!s || !s.session) throw new Error('Signed out — reconnect in Backup & sync');
    if (!sy.companyId) await Y.ensureCompany();
    const cid = sy.companyId;
    // 1. upload files first so records never point to missing files
    for (const m of (A.S.settings.fileIndex || []).filter(x => x._dirty)) {
      const f = A.memFiles[m.id] || await A.files.get(m.id).catch(() => null);
      if (f && f.blob) { const { error } = await Y.client.storage.from(BUCKET).upload(cid + '/' + m.id, f.blob, { upsert: true, contentType: m.type || 'application/octet-stream' }); if (error && !/exists/i.test(error.message)) throw error; }
      delete m._dirty;
    }
    // 2. pull remote changes
    let since = sy.lastPull || '1970-01-01T00:00:00Z', more = true, maxTs = since, pulled = 0;
    const conflicts = A.S.settings.conflicts = A.S.settings.conflicts || [];
    while (more) {
      const { data, error } = await Y.client.from('tbm_records').select('coll,id,data,deleted,updated_at').eq('company_id', cid).gt('updated_at', since).order('updated_at').limit(500);
      if (error) throw error;
      data.forEach(row => {
        if (row.updated_at > maxTs) maxTs = row.updated_at; pulled++;
        if (row.coll === '_settings') { if (!Y.settingsDirty() || !/Owner/.test(sy.role || '')) { const keep = {}; SKIP_SETTINGS.forEach(k => keep[k] = A.S.settings[k]); A.S.settings = Object.assign(A.defaultSettings(), row.data, keep); Y.settingsHash = JSON.stringify(settingsPayload()); } return; }
        if (!A.S[row.coll]) return; const arr = A.S[row.coll]; const i = arr.findIndex(r => r.id === row.id); const remote = Object.assign(row.data, { deleted: row.deleted });
        if (i < 0) { arr.push(remote); return; }
        const local = arr[i];
        if (local._dirty) { if (JSON.stringify(clean(local)) !== JSON.stringify(remote) && row.coll !== 'audit') conflicts.unshift({ at: new Date().toISOString(), coll: row.coll, id: row.id, remote, by: remote.updatedBy || remote.createdBy || '' }); return; }
        arr[i] = remote;
      });
      more = data.length === 500; since = maxTs;
    }
    // 3. push local changes
    const rows = [];
    // link this phone's login to the right person and role
    if (!sy.linkedUser && sy.role && !/Owner/.test(sy.role)) {
      let u = A.all('users').find(x => (sy.driverId && x.driverId === sy.driverId) || (x.mobile && x.mobile === sy.email));
      if (!u) u = A.upsert('users', { name: sy.email, mobile: sy.email, role: sy.role, driverId: sy.driverId || '', active: true });
      A.S.settings.currentUser = u.id; A.sessionUser = u.id; try { sessionStorage.setItem('tbm_user', u.id); } catch (e) { } sy.linkedUser = u.id;
    }
    const allowed = /Driver/.test(sy.role || '') ? ['expenses', 'trips', 'advances', 'audit'] : /Auditor/.test(sy.role || '') ? [] : A.COLLS;
    A.COLLS.filter(c => allowed.includes(c)).forEach(c => A.S[c].forEach(r => { if (r._dirty) rows.push({ company_id: cid, coll: c, id: r.id, data: clean(r), deleted: !!r.deleted }); }));
    for (let i = 0; i < rows.length; i += 200) { const { error } = await Y.client.from('tbm_records').upsert(rows.slice(i, i + 200), { onConflict: 'company_id,coll,id' }); if (error) throw error; }
    A.COLLS.filter(c => allowed.includes(c)).forEach(c => A.S[c].forEach(r => { delete r._dirty; }));
    if (Y.settingsDirty() && /Owner/.test(sy.role || 'Owner')) { const { error } = await Y.client.from('tbm_records').upsert([{ company_id: cid, coll: '_settings', id: 'main', data: settingsPayload(), deleted: false }], { onConflict: 'company_id,coll,id' }); if (error) throw error; Y.settingsHash = JSON.stringify(settingsPayload()); }
    sy.lastPull = maxTs; if (conflicts.length > 200) conflicts.length = 200;
    A.writeData(JSON.stringify(A.S));
    setStatus('synced ' + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + (rows.length || pulled ? ` (${rows.length} up, ${pulled} down)` : ''), 'ok');
    if (pulled && !document.querySelector('#mf')) A.render();
  } catch (e) { console.warn(e); setStatus(e.message || String(e), 'err'); }
  Y.busy = false;
};
Y.settingsDirty = () => JSON.stringify(settingsPayload()) !== Y.settingsHash;
let T; Y.schedule = () => { if (!A.S.settings.sync.enabled) return; clearTimeout(T); T = setTimeout(() => Y.run(), 4000); };
Y.fetchFile = async id => {
  const sy = A.S.settings.sync; if (!sy.enabled) return null;
  try { await Y.init(); const { data, error } = await Y.client.storage.from(BUCKET).download(sy.companyId + '/' + id); if (error) return null; const m = (A.S.settings.fileIndex || []).find(x => x.id === id) || {}; await A.files.put({ id, name: m.name, type: m.type, blob: data }).catch(() => { }); return URL.createObjectURL(data); } catch (e) { return null; }
};
Y.start = () => {
  const sy = A.S.settings.sync; if (!sy.enabled) { setStatus('not connected', ''); return; }
  Y.settingsHash = Y.settingsHash == null ? '' : Y.settingsHash; Y.run();
  window.addEventListener('online', () => Y.run()); setInterval(() => Y.run(), 90000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) Y.run(); });
};

/* conflicts screen */
A.views.conflicts = () => { A.title('Sync conflicts'); const L = A.S.settings.conflicts || [];
  return `<p class="note">These records were changed on two phones at the same time. Your phone's version was kept; the other version is saved here so nothing is lost.</p>` + (L.length ? L.map((x, i) => `<div class="card"><b>${A.esc(A.schemas[x.coll] ? A.schemas[x.coll].one + ': ' + A.schemas[x.coll].label(x.remote) : x.coll)}</b><p class="note">Other version by ${A.esc(x.by)} · ${A.esc(A.fdt(x.at.slice(0, 16)))}</p><div class="actions"><button class="btn sm" onclick="App.useRemote(${i})">Use other version</button><button class="btn sm" onclick="App.S.settings.conflicts.splice(${i},1);App.saveNow();App.render()">Keep mine</button></div></div>`).join('') : A.empty('check', 'No conflicts.')); };
A.useRemote = i => { const x = A.S.settings.conflicts[i]; const r = Object.assign({}, x.remote); r.id = x.id; A.upsert(x.coll, r); A.audit('Conflict resolved', x.coll, r, 'Used other phone\'s version'); A.S.settings.conflicts.splice(i, 1); A.saveNow(); A.render(); };
})();
