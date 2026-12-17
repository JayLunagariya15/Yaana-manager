/* Yaana 3 start-up. */
'use strict';
(async function () {
const A = App, $ = A.$;
A.S = await A.loadAsync();
const migrated = A.S.settings.migratedFrom; if (migrated) { delete A.S.settings.migratedFrom; A.saveNow(); }
A.applyTheme();
if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => A.applyTheme());
$('#menu').onclick = () => A.openDrawer();
$('#back').onclick = () => A.back();
document.querySelectorAll('#nav button').forEach(b => { b.querySelector('.ni').innerHTML = A.ic({ home: 'home', trips: 'route', money: 'money', trucks: 'truck' }[b.dataset.v]); b.onclick = () => A.tab(b.dataset.v); });
A.keepStorage();
const s = A.S.settings;
if (!s.onboarded) A.stack = [[s.google.email || s.google.skipped ? (s.google.email && !s.pin ? 'setPin' : 'onboard') : 'welcome', 'new']];
else if (A.needsLock()) A.stack = [['lock']];
else A.stack = [['home']];
A.render();
if (migrated) A.toast('Yaana is updated. Your entries were carried over.');
if (A.google) { A.google.preload(); if (!A.needsLock()) setTimeout(() => A.google.autoBackup(), 1500); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && A.google && !A.needsLock()) A.google.autoBackup(); });
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|claudeusercontent/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
