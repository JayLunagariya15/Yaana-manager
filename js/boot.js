/* Startup */
'use strict';
(function () {
const A = App;
const NAV = [['home', 'home', 'Home'], ['trips', 'route', 'Trips'], ['khata', 'khata', 'Khata'], ['fleet', 'truck', 'Fleet']];
const start = async () => {
  // Preview mode: inside the design gallery each phone runs on its own sample data and never saves
  let inFrame = false; try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }
  const hk = (location.hash || '').slice(1);
  A.preview = inFrame && !!hk;
  A.S = A.preview ? A.blank() : await A.loadAsync();
  if (A.preview) { A.saveNow = () => { }; A.save = () => { }; A.S.settings.company.name = 'Shree Sai Roadlines'; A.S.settings.onboarded = true; }
  try { A.sessionUser = sessionStorage.getItem('tbm_user'); } catch (e) { }
  if (A.sessionUser) A.S.settings.currentUser = A.sessionUser;
  A.applyTheme();
  document.getElementById('nav').innerHTML = NAV.map(([v, i, l]) => `<button data-v="${v}">${A.ic(i)}<span>${l}</span></button>`).join('');
  document.querySelectorAll('#nav button').forEach(b => b.onclick = () => { A.draft = null; A.tab(b.dataset.v); });
  if (A.preview) { A.demo.load(true); return; }
  const gc = A.S.settings.google;
  if (!A.S.settings.onboarded) A.stack = [[!gc.email && !gc.skipped ? 'welcome' : 'onboard']];
  else if (A.needsLock()) A.stack = [['lock']];
  else A.stack = [['home']];
  // A driver whose access was revoked is signed out
  const me = A.me(); if (me && me.active === false) { A.S.settings.currentUser = ''; A.stack = [['lock']]; }
  A.render();
  if (A.sync) A.sync.start();
  if (A.google) { A.google.preload();
    // daily Drive backup also runs on a tap once the Google session is still valid (no window needed)
    document.addEventListener('click', () => { const G = A.google; if (G.token && Date.now() < G.tokenExp - 60000) G.autoBackup(); }, true); }
  if (!A.preview) A.keepStorage().then(() => { if (A.lowSpace()) A.toast('Phone storage is almost full. Free up space and download a backup.'); });
  window.addEventListener('pagehide', () => A.saveNow());
  document.addEventListener('visibilitychange', () => { if (document.hidden) A.saveNow(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|claudeusercontent/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
