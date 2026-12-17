/* Yaana 3 screen framework: icons, navigation, phone back button, menu, sheets, photos. */
'use strict';
(function () {
const A = App, $ = A.$, esc = A.esc;

/* ---------- icons ---------- */
const P = {
  menu: 'M4 7h16M4 12h16M4 17h16', bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0', home: 'M3 11l9-7 9 7v9h-6v-6H9v6H3z',
  route: 'M6 19a2 2 0 100-4 2 2 0 000 4zM18 9a2 2 0 100-4 2 2 0 000 4zM6 15V9a4 4 0 014-4h4M18 9v6a4 4 0 01-4 4h-4',
  money: 'M3 6h18v12H3zM12 15a3 3 0 100-6 3 3 0 000 6zM6 9v.01M18 15v.01', truck: 'M2 6h12v10H2zM14 10h4l3 3v3h-7zM6 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z',
  plus: 'M12 5v14M5 12h14', down: 'M6 9l6 6 6-6', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', back: 'M15 5l-7 7 7 7', chev: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6L6 18', check: 'M5 12l5 5 9-10',
  fuel: 'M4 20V5a1 1 0 011-1h8a1 1 0 011 1v15M3 20h12M14 9h2a2 2 0 012 2v5a1.5 1.5 0 003 0V8l-3-3M7 8h4', toll: 'M4 20V9h16v11M2 9h20M8 9V5h8v4M9 14h6',
  hand: 'M8 13V6a1.5 1.5 0 013 0v5M11 11V4.5a1.5 1.5 0 013 0V11M14 11V6a1.5 1.5 0 013 0v7a7 7 0 01-7 7 6 6 0 01-5-3l-2-4a1.5 1.5 0 012.5-1.5L8 13',
  in: 'M12 4v12M7 11l5 5 5-5M5 20h14', out: 'M12 20V8M7 13l5-5 5 5M5 4h14', wrench: 'M14.5 5.5a4 4 0 005 5L11 19a2.1 2.1 0 01-3-3l8.5-8.5a4 4 0 01-2-2z',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', dots: 'M5 12h.01M12 12h.01M19 12h.01', cam: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16a3.5 3.5 0 100-7 3.5 3.5 0 000 7z',
  chart: 'M4 20V11M10 20V5M16 20v-8M22 20H2', gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1',
  cloud: 'M7 18a4 4 0 01-.5-8A6 6 0 0118 9a4 4 0 01-1 9z', help: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9a2.5 2.5 0 015 .5c0 2-2.5 2-2.5 4M12 17h.01',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0', doc: 'M7 3h7l5 5v13H7zM14 3v5h5',
  alert: 'M12 4l9 16H3zM12 10v4M12 17h.01', sun: 'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  text: 'M4 19l5-14 5 14M6 14h6M15 19l3-8 3 8M16 16.5h4', globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', people: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 11a3 3 0 100-6M22 21a6 6 0 00-5-6',
  share: 'M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  bank: 'M3 10h18L12 4zM5 10v8M9 10v8M15 10v8M19 10v8M3 20h18', cal: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4', phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2',
  tyre: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8zM12 3v5M12 16v5M3 12h5M16 12h5', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', history: 'M3 12a9 9 0 103-6.7L3 8M3 3v5h5M12 7v5l3 2', upload: 'M12 16V4M7 9l5-5 5 5M5 20h14', download: 'M12 4v12M7 11l5 5 5-5M5 20h14',
};
A.ic = (n, cls) => `<svg class="i ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.dots}"/></svg>`;
const TONE = { fuel: ['#B54708', '#F6A66B'], toll: ['#0E7490', '#67D4EA'], user: ['#7A4B00', '#F5C26B'], wrench: ['#9A3412', '#F7A27A'], box: ['#5B4BB7', '#B3A8F5'], doc: ['#475467', '#B5BFCC'],
  people: ['#1D6FB8', '#86BEF2'], tyre: ['#344054', '#C1C9D4'], truck: ['#0B5A48', '#7FD8BC'], route: ['#0B5A48', '#7FD8BC'], in: ['#1D6FB8', '#86BEF2'], out: ['#9A1C10', '#FF9E94'],
  hand: ['#7A4B00', '#F5C26B'], money: ['#7A4B00', '#F5C26B'], chart: ['#1D6FB8', '#86BEF2'], bank: ['#0B5A48', '#7FD8BC'], cloud: ['#0E7490', '#67D4EA'], lock: ['#475467', '#B5BFCC'],
  sun: ['#7A4B00', '#F5C26B'], globe: ['#1D6FB8', '#86BEF2'], text: ['#5B4BB7', '#B3A8F5'], list: ['#B54708', '#F6A66B'], alert: ['#B42318', '#FF8A80'], help: ['#475467', '#B5BFCC'], cam: ['#0B5A48', '#7FD8BC'] };
A.tone = (n, level) => { const t = level === 'bad' ? ['#B42318', '#FF8A80'] : level === 'warn' ? ['#7A4B00', '#F5C26B'] : TONE[n] || ['#475467', '#B5BFCC']; return `--tc:light-dark(${t[0]},${t[1]})`; };
A.icon = (n, level) => `<span class="ic" style="${A.tone(n, level)}">${A.ic(n)}</span>`;
A.typeIcon = name => ((A.S.settings.expTypes.find(t => t.name === name) || {}).icon) || 'dots';
A.logo = (px = 52) => `<svg class="ylogo" viewBox="0 0 512 512" width="${px}" height="${px}" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#0F7A62"/><path d="M0 452 ${Array.from({ length: 38 }, (_, i) => `L${7 + 14 * i} 464 L${14 + 14 * i} 452`).join(' ')} V400 H512 V512 H0 Z" fill="#1F2A2E"/><rect x="70" y="150" width="250" height="170" rx="14" fill="#fff"/><line x1="195" y1="150" x2="195" y2="320" stroke-width="10" stroke="#1F2A2E"/><g stroke-width="7" stroke-linecap="round" opacity=".7" stroke="#1F2A2E"><line x1="95" y1="195" x2="175" y2="195"/><line x1="95" y1="230" x2="175" y2="230"/><line x1="95" y1="265" x2="160" y2="265"/><line x1="215" y1="195" x2="295" y2="195"/><line x1="215" y1="230" x2="295" y2="230"/><line x1="215" y1="265" x2="280" y2="265"/></g><path d="M332 200 H400 L446 250 V320 H332 Z" fill="#1F2A2E"/><path d="M350 214 H394 L426 250 H350 Z" fill="#8FD3BF"/><rect x="60" y="318" width="392" height="20" rx="6" fill="#1F2A2E"/><circle cx="140" cy="350" r="36" stroke-width="16" fill="#8FD3BF" stroke="#1F2A2E"/><circle cx="388" cy="350" r="36" stroke-width="16" fill="#8FD3BF" stroke="#1F2A2E"/></svg>`;

/* ---------- small html helpers ---------- */
/* Gujarati shown under or beside English labels. Turned off in Settings → Language. */
A.GU = {"Home": "મુખ્ય", "Trips": "ટ્રીપ", "Money": "પૈસા", "Trucks": "ગાડીઓ", "Alerts": "સૂચના", "Settings": "સેટિંગ", "Help": "મદદ", "Backup": "બેકઅપ", "Business details": "ધંધાની વિગત", "Expense types": "ખર્ચના પ્રકાર", "Expenses": "ખર્ચ", "All expenses": "બધા ખર્ચ", "Drivers": "ડ્રાઇવર", "Parties": "પાર્ટી", "Reports": "રિપોર્ટ", "Theme": "થીમ", "Language": "ભાષા", "Text size": "અક્ષરનું કદ", "App lock (PIN)": "એપ લોક", "App lock PIN": "એપ લોક", "Set a new PIN": "નવો PIN", "Welcome": "સ્વાગત", "Set up": "શરૂઆત", "Restore your data": "ડેટા પાછો લાવો", "New trip": "નવી ટ્રીપ", "Edit trip": "ટ્રીપ સુધારો", "Add expense": "ખર્ચ ઉમેરો", "Edit expense": "ખર્ચ સુધારો", "Money received": "જમા", "Edit money received": "જમા સુધારો", "Driver advance": "ડ્રાઇવર ઉપાડ", "Edit driver money": "ઉપાડ સુધારો", "Add driver": "ડ્રાઇવર ઉમેરો", "Edit driver": "ડ્રાઇવર સુધારો", "Add party": "પાર્ટી ઉમેરો", "Edit party": "પાર્ટી સુધારો", "Add truck": "ગાડી ઉમેરો", "Edit truck": "ગાડી સુધારો", "Expense":"ખર્ચ","New party":"નવી પાર્ટી","New driver":"નવો ડ્રાઇવર","Party name":"પાર્ટીનું નામ","Driver name":"ડ્રાઇવરનું નામ","Choose party":"પાર્ટી","Period":"સમય","Lock app": "એપ લોક કરો", "Set an app lock": "એપ લોક રાખો", "Business": "ધંધો", "Appearance": "દેખાવ", "Language and text": "ભાષા અને અક્ષર", "Safety": "સલામતી", "About": "માહિતી", "Needs attention": "ધ્યાન આપો", "Running trips": "ચાલુ ટ્રીપ", "On the way now": "રસ્તામાં", "Recent trips": "તાજેતરની ટ્રીપ", "Recent expenses": "તાજેતરના ખર્ચ", "Starting balances": "શરૂઆતની સિલક", "History": "જૂની એન્ટ્રી", "Papers": "કાગળો", "Trip hisaab": "હિસાબ", "Bilty and POD photos": "બિલ્ટીના ફોટા", "To collect from parties": "લેણું", "New": "નવું", "Amount": "રકમ", "Freight": "ભાડું", "Date": "તારીખ", "Driver": "ડ્રાઇવર", "Truck": "ગાડી", "Truck number": "ગાડી નંબર", "From": "ક્યાંથી", "To": "ક્યાં સુધી", "Party (who pays the freight)": "પાર્ટી", "Party name": "પાર્ટીનું નામ", "From party": "કઈ પાર્ટી", "Bilty no.": "બિલ્ટી નં.", "Goods": "માલ", "Weight": "વજન", "Status": "સ્થિતિ", "Notes": "નોંધ", "Note": "નોંધ", "Note (UTR or cheque no.)": "નોંધ", "Paid by": "કોણે ચૂકવ્યા", "Litres": "લિટર", "Km reading": "કિમી રીડિંગ", "What for?": "શેના માટે?", "How": "કેવી રીતે", "Advance came by": "ઉપાડ કેવી રીતે", "Advance received": "મળેલ ઉપાડ", "Earlier balance": "જૂની બાકી", "For which trip": "કઈ ટ્રીપ માટે", "Hired truck number": "ભાડાની ગાડીનો નંબર", "Make and model": "કંપની અને મોડલ", "Mobile": "મોબાઇલ", "Name": "નામ", "Usual driver": "કાયમી ડ્રાઇવર", "Driving licence valid till": "લાઇસન્સ ક્યાં સુધી", "What happened": "શું થયું", "Which driver": "કયો ડ્રાઇવર", "Valid till": "ક્યાં સુધી માન્ય", "Cash in hand": "રોકડ", "Bank and UPI": "બેંક", "Cash": "રોકડ", "UPI / bank": "બેંક", "Cheque": "ચેક", "On the way": "રસ્તામાં", "Delivered": "પહોંચી ગયું", "Gave advance": "ઉપાડ આપ્યો", "He returned money": "પાછા આપ્યા", "Paid what we owed": "બાકી ચૂકવ્યા", "No truck": "ગાડી વગર", "Hired truck": "ભાડાની ગાડી", "Driver (from advance)": "ડ્રાઇવરે", "Retired": "વેચી દીધી", "Diesel": "ડીઝલ", "Toll": "ટોલ", "Bhatta": "ભથ્થું", "Repair": "રિપેર", "Loading": "લોડિંગ", "RTO / police": "RTO / પોલીસ", "Salary": "પગાર", "Tyre": "ટાયર", "Truck hire": "ગાડી ભાડું", "Other": "અન્ય", "Insurance": "વીમો", "Fitness": "ફિટનેસ", "Permit": "પરમિટ", "Road tax": "રોડ ટેક્સ", "Profit this month": "આ મહિનાનો નફો", "Freight earned": "ભાડું", "Spent": "ખર્ચ", "Mileage": "એવરેજ", "Trip profit": "ટ્રીપનો નફો", "Still to collect": "બાકી લેણું", "Received from party": "પાર્ટીએ આપ્યા", "Advance at booking": "બુકિંગ ઉપાડ", "Save": "સેવ", "Save changes": "સેવ", "Save trip": "સેવ", "Save expense": "સેવ", "Save truck": "સેવ", "Save driver": "સેવ", "Save party": "સેવ", "Mark as delivered": "પહોંચી ગયું", "Received": "જમા", "Monthly profit": "મહિનાનો નફો", "Truck profit": "ગાડીનો નફો", "Expenses by type": "પ્રકાર પ્રમાણે ખર્ચ", "Party dues": "પાર્ટીનું લેણું", "Driver balances": "ડ્રાઇવરનો હિસાબ"};
A.gu = s => A.guOn() && s ? `<span class="gu" lang="gu">${s}</span>` : '';
A.guFor = en => { if (!A.guOn() || typeof en !== 'string') return ''; const k = en.replace(/\s*₹$/, '').replace(/\s*\(optional\)$/, '').trim(); return A.GU[k] || ''; };
A.guIn = en => { const g = A.guFor(en); return g ? ` <span class="gu inl" lang="gu">${g}</span>` : ''; };
A.guBelow = en => A.gu(A.guFor(en));
A.go = arr => `data-go='${esc(JSON.stringify(arr))}'`;
A.sec = (title, link) => `<div class="sec"><span>${title}${A.guIn(String(title).split(' · ')[0])}</span>${link || ''}</div>`;
A.secLink = (label, to) => `<button type="button" ${A.go(to)}>${esc(label)}</button>`;
A.row = ({ icon, level, title, sub, right, rightCls, to, extra }) => `<button type="button" class="row" ${to ? A.go(to) : ''}>${icon ? A.icon(icon, level) : ''}<span class="tx"><b>${title}${A.guIn(title)}</b>${sub ? `<span class="mu">${sub}</span>` : ''}</span>${right != null ? `<span class="am ${rightCls || ''}">${right}</span>` : ''}${extra || ''}${to ? A.ic('chev', 'chev') : ''}</button>`;
A.empty = (icon, text, btn) => `<div class="cd empty">${A.ic(icon)}<p class="note">${esc(text)}</p>${btn ? `<div style="margin-top:12px">${btn}</div>` : ''}</div>`;
A.title = t => { $('#ttl').innerHTML = esc(t) + A.guIn(t); document.title = t + ' · Yaana'; };
A.hact = html => { $('#hact').innerHTML = html || ''; };
A.call = m => m ? `<a class="btn" href="tel:${esc(String(m).replace(/[^\d+]/g, ''))}">${A.ic('phone')} Call</a>` : '';

/* ---------- toast and sheets ---------- */
let tt; A.toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); };
A.modal = (html, onMount) => { $('#sheet').innerHTML = html; $('#modal').classList.add('on'); if (onMount) onMount($('#sheet')); const f = $('#sheet').querySelector('input,select,textarea,button'); if (f && f.tagName !== 'BUTTON') f.focus(); A.syncBack(); };
A.closeModal = () => { $('#modal').classList.remove('on'); $('#sheet').innerHTML = ''; A.syncBack(); };
document.addEventListener('click', e => { if (e.target.id === 'modal') A.closeModal(); });
A.confirm = (msg, yes, label, danger, detail) => A.modal(`<h2>${esc(msg)}</h2>${detail ? `<p class="note">${esc(detail)}</p>` : ''}<div class="acts"><button class="btn" type="button" data-x>Cancel</button><button class="btn ${danger ? 'd' : 'p'}" type="button" data-y>${esc(label || 'Yes')}</button></div>`, el => { el.querySelector('[data-x]').onclick = A.closeModal; el.querySelector('[data-y]').onclick = () => { A.closeModal(); yes(); }; });
A.ask = (title, fieldsHtml, onOk, okLabel) => A.modal(`<h2>${esc(title)}${A.guIn(title)}</h2><form class="f" id="askf">${fieldsHtml}<div class="acts"><button type="button" class="btn" data-x>Cancel</button><button class="btn p">${esc(okLabel || 'Save')}</button></div></form>`, el => { el.querySelector('[data-x]').onclick = A.closeModal; el.querySelector('form').onsubmit = ev => { ev.preventDefault(); const fd = Object.fromEntries(new FormData(ev.target)); if (onOk(fd, el) !== false) A.closeModal(); }; });
A.share = async (txt, done) => { try { if (navigator.share) { await navigator.share({ text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(txt); A.toast(done || 'Copied. Paste it in WhatsApp or SMS.'); } catch (e) { A.modal(`<h2>Copy this text</h2><textarea class="in" style="min-height:220px" readonly>${esc(txt)}</textarea><button class="btn full" data-x>Close</button>`, el => el.querySelector('[data-x]').onclick = A.closeModal); } };

/* ---------- photos ---------- */
A.pickFiles = cb => { const p = $('#filepick'); p.value = ''; p.onchange = async () => { if (!p.files.length) return; A.toast('Saving…'); cb(await A.addFiles([...p.files])); }; p.click(); };
A.thumbs = ids => (ids || []).length ? `<div class="thumbs">${ids.map(id => `<button type="button" class="th" data-fid="${esc(id)}" aria-label="Open photo">${/pdf/.test(A.fileMeta(id).type) ? 'PDF' : ''}</button>`).join('')}</div>` : '';
A.fillThumbs = root => root.querySelectorAll('[data-fid]').forEach(async el => { if (!el.onclick) el.onclick = () => A.viewFile(el.dataset.fid); if (/pdf/.test(A.fileMeta(el.dataset.fid).type)) return; const u = await A.fileUrl(el.dataset.fid); if (u) el.style.backgroundImage = `url("${u}")`; });
A.viewFile = async id => {
  const m = A.fileMeta(id), u = await A.fileUrl(id); if (!u) return A.toast('This photo is not on this phone. Restore it from Google Drive backup.');
  A.modal(`${/pdf/.test(m.type) ? `<h2>PDF</h2><a class="btn p full" href="${u}" target="_blank" rel="noopener">Open PDF</a>` : `<img src="${u}" alt="Photo" style="width:100%;border-radius:14px">`}<div class="acts"><button class="btn" type="button" data-x>Close</button><a class="btn" href="${u}" download="${esc(m.name)}">${A.ic('download')} Save to phone</a></div>`, el => el.querySelector('[data-x]').onclick = A.closeModal);
};

/* ---------- router ---------- */
A.stack = [['home']]; A.views = {}; A.draft = null;
const BARE = ['lock', 'welcome', 'onboard'];
const FORMS = ['tripForm', 'expForm', 'recForm', 'advForm', 'truckForm', 'driverForm', 'partyForm', 'paper', 'business'];
A.isBare = () => { const [v, a] = A.stack[A.stack.length - 1]; return BARE.includes(v) || ((v === 'setPin' || v === 'gRestore') && (a === 'new' || a === 'reset')); };
A.nav = (...v) => { A.stack.push(v); A.render(); window.scrollTo(0, 0); };
A.replace = (...v) => { A.stack[A.stack.length - 1] = v; A.render(); };
A.tab = v => { A.draft = null; A.stack = [[v]]; A.render(); window.scrollTo(0, 0); };
A.back = () => { A.draft = null; if (A.stack.length > 1) A.stack.pop(); else if (A.stack[0][0] !== 'home') A.stack = [['home']]; A.render(); };
const ROOT = { home: 'home', trips: 'trips', money: 'money', trucks: 'trucks' };
A.render = () => {
  const [v, ...args] = A.stack[A.stack.length - 1]; const main = $('#app');
  A.closeDrawer(true);
  const bare = A.isBare(), sub = A.stack.length > 1;
  document.body.classList.toggle('bare', bare); document.body.classList.toggle('isform', FORMS.includes(v));
  $('#back').hidden = !sub; $('#menu').hidden = sub || bare;
  $('#back').innerHTML = A.ic(FORMS.includes(v) ? 'x' : 'back'); $('#back').setAttribute('aria-label', FORMS.includes(v) ? 'Close without saving' : 'Back');
  A.hact(''); A.title('Yaana');
  try { const out = (A.views[v] || A.views.home)(...args); if (typeof out === 'string') main.innerHTML = out; }
  catch (err) { console.error(err); main.innerHTML = `<div class="cd"><b>Something went wrong on this screen.</b><p class="note">${esc(err.message)}</p><button class="btn p" type="button" onclick="App.tab('home')">Go to Home</button></div>`; }
  const r = ROOT[A.stack[0][0]] || '';
  document.querySelectorAll('#nav button').forEach(b => { const on = b.dataset.v === r; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  A.updateBadge();
  main.querySelectorAll('[data-go]').forEach(b => { if (!b.onclick) b.onclick = () => { const g = JSON.parse(b.dataset.go); A.draft = null; if (g[0] === 'tab') A.tab(g[1]); else A.nav(...g); }; });
  A.fillThumbs(main); A.syncBack();
};
A.updateBadge = () => { const n = A.isBare() ? 0 : A.calc.unseen().length, b = $('#badge'); b.hidden = !n; b.textContent = n > 9 ? '9+' : n; $('#bell').hidden = A.isBare(); $('#bell').setAttribute('aria-label', n ? `Alerts, ${n} new` : 'Alerts'); };

/* ---------- bottom-sheet picker: replaces every phone dropdown (select.in) ---------- */
(function () {
  const P = () => $('#picker');
  A.pickerOn = () => !P().hidden;
  let cur = null;
  const labelOf = sel => { const l = sel.id && document.querySelector(`label[for="${sel.id}"],label[for="${sel.id}_b"]`); return l ? (l.firstChild && l.firstChild.nodeType === 3 ? l.firstChild.textContent : l.textContent).replace(/\s*₹$/, '').trim() : 'Choose'; };
  const info = (coll, id) => {
    const C = A.calc, r = A.get(coll, id); if (!r) return null;
    if (coll === 'parties') { const d = C.party(id).due; return { ini: A.initials(r.name), sub: d > 0 ? A.money(d) + ' to collect' : (r.mobile || 'Nothing due'), bad: d > 0, find: r.mobile || '' }; }
    if (coll === 'drivers') { const b = C.driver(id).balance; return { ini: A.initials(r.name), sub: b > 0 ? 'Holds ' + A.money(b) : b < 0 ? 'You owe him ' + A.money(-b) : (r.mobile || 'Settled'), bad: b < 0, find: r.mobile || '' }; }
    if (coll === 'trucks') return { ini: A.ic('truck'), sub: r.model || '', find: r.model || '' };
    return null;
  };
  const opts = sel => [...sel.options].map(o => ({ v: o.value, t: o.textContent, i: sel.dataset.pick && o.value && o.value !== '__new' ? info(sel.dataset.pick, o.value) : null }));
  const face = sel => {
    const o = opts(sel).find(x => x.v === sel.value) || { v: '', t: 'Choose' };
    const ph = o.v === '' && /^choose/i.test(o.t);
    const av = o.i ? `<span class="pk-av">${o.i.ini}</span>` : '';
    return `${av}<span class="pk-tx"><b class="${ph ? 'ph' : ''}">${esc(o.t)}</b>${o.i && o.i.sub ? `<small class="${o.i.bad ? 'bad' : ''}">${esc(o.i.sub)}</small>` : ''}</span>${A.ic('down', 'pk-chev')}`;
  };
  A.enhance = root => (root || document).querySelectorAll('select.in:not([data-enh])').forEach(sel => {
    sel.dataset.enh = '1'; sel.hidden = true; sel.tabIndex = -1;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'in pk-f'; b.id = (sel.id || 'sel' + Math.random().toString(36).slice(2)) + '_b';
    const lab = sel.id && document.querySelector(`label[for="${sel.id}"]`); if (lab) lab.htmlFor = b.id;
    b.setAttribute('aria-haspopup', 'dialog'); b.innerHTML = face(sel); b._sel = sel;
    b.addEventListener('click', e => { e.stopPropagation(); A.openPicker(sel, b); });
    sel.addEventListener('change', () => { b.innerHTML = face(sel); });
    sel.after(b);
  });
  const row = (o, on) => {
    if (o.v === '__new') return `<button type="button" class="pk-o pk-new" data-v="__new"><span class="pk-av">${A.ic('plus')}</span><span class="pk-tx"><b>${esc(o.t.replace(/^\+\s*/, ''))}</b></span></button>`;
    const av = o.i ? `<span class="pk-av">${o.i.ini}</span>` : '';
    return `<button type="button" class="pk-o${on ? ' on' : ''}" role="option" aria-selected="${on}" data-v="${esc(o.v)}" data-s="${esc((o.t + ' ' + (o.i ? o.i.find : '')).toLowerCase())}">${av}<span class="pk-tx"><b>${esc(o.t)}</b>${o.i && o.i.sub ? `<small class="${o.i.bad ? 'bad' : ''}">${esc(o.i.sub)}</small>` : ''}</span>${on ? A.ic('check', 'pk-ck') : ''}</button>`;
  };
  A.openPicker = (sel, btn) => {
    cur = { sel, btn };
    const all = opts(sel), lab = labelOf(sel), ch = all.find(o => o.v === '' && /^choose/i.test(o.t)), title = ch ? ch.t : lab, add = all.filter(o => o.v === '__new');
    const list = all.filter(o => o.v !== '__new' && !(o.v === '' && /^choose/i.test(o.t)));
    const many = list.length > 6;
    P().innerHTML = `<div class="pk-bg" data-close></div><div class="pk-s" role="dialog" aria-modal="true" aria-label="${esc(title)}"><span class="pk-h" aria-hidden="true"></span>
      <div class="pk-top"><h2>${esc(title)}${A.guIn(lab.replace(/\s*\(.*\)$/, '')) || A.guIn(lab)}</h2><button type="button" class="link" data-close>Close</button></div>
      ${many ? `<label class="pk-q">${A.ic('search')}<input type="search" placeholder="Search" aria-label="Search ${esc(title)}" autocomplete="off"></label>` : ''}
      <div class="pk-l" role="listbox" aria-label="${esc(title)}">${add.map(o => row(o)).join('')}${list.map(o => row(o, o.v === sel.value)).join('')}<p class="note pk-none" hidden>Nothing matches.</p></div></div>`;
    P().hidden = false; document.body.classList.add('pk-open');
    const q = P().querySelector('.pk-q input');
    if (q) q.oninput = () => { const s = q.value.trim().toLowerCase(); let n = 0; P().querySelectorAll('.pk-o[data-s]').forEach(el => { const ok = !s || el.dataset.s.includes(s); el.hidden = !ok; if (ok) n++; }); P().querySelector('.pk-none').hidden = n > 0; };
    P().querySelectorAll('[data-close]').forEach(el => el.onclick = () => A.closePicker());
    P().querySelectorAll('.pk-o').forEach(el => el.onclick = () => { const v = el.dataset.v; A.closePicker(true); sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true })); if (document.contains(btn)) btn.innerHTML = face(sel); });
    P().onkeydown = e => { if (e.key === 'Escape') A.closePicker(); };
    (P().querySelector('.pk-o.on') || P().querySelector('.pk-o')).focus({ preventScroll: true });
    const on = P().querySelector('.pk-o.on'); if (on) on.scrollIntoView({ block: 'center' });
    A.syncBack();
  };
  A.closePicker = picked => { if (P().hidden) return; P().hidden = true; P().innerHTML = ''; document.body.classList.remove('pk-open'); if (cur && cur.btn && !picked) cur.btn.focus(); cur = null; A.syncBack(); };
  new MutationObserver(() => A.enhance()).observe(document.body, { childList: true, subtree: true });
})();

/* ---------- phone back button: step back inside the app, leave only from Home ---------- */
(function () {
  let armed = false, skip = 0, t = 0;
  const top = () => A.stack[A.stack.length - 1] || ['home'];
  const modalOn = () => $('#modal').classList.contains('on'), drawerOn = () => !$('#drawer').hidden;
  const needed = () => A.pickerOn() || modalOn() || drawerOn() || (!A.isBare() && (A.stack.length > 1 || top()[0] !== 'home'));
  const sync = () => { t = 0; const n = needed(); try { if (n && !armed) { history.pushState({ yaana: 1 }, ''); armed = true; } else if (!n && armed) { armed = false; skip++; history.back(); } } catch (e) { } };
  A.syncBack = () => { if (!t) t = setTimeout(sync, 0); };
  window.addEventListener('popstate', () => {
    if (skip) { skip--; return; }
    armed = false;
    if (A.pickerOn()) A.closePicker(); else if (modalOn()) A.closeModal(); else if (drawerOn()) A.closeDrawer();
    else if (A.stack.length > 1 || (!A.isBare() && top()[0] !== 'home')) A.back();
    A.syncBack();
  });
})();

/* ---------- menu ---------- */
A.openDrawer = () => {
  const co = A.S.settings.company, d = $('#drawer'), pin = !!A.S.settings.pin;
  const item = (icon, t, s, act) => `<button class="dr-i" type="button" data-act="${act}">${A.ic(icon)}<span><b>${t}${A.guIn(t)}</b><small>${s}</small></span></button>`;
  d.innerHTML = `<aside class="dr" aria-label="Menu"><div class="dr-h"><span class="dr-av">${esc(A.initials(co.name))}</span><span><b>${esc(co.name || 'Yaana')}</b><small>${esc(co.owner || 'Owner')}</small></span><button class="ib dr-x" type="button" aria-label="Close menu">${A.ic('x')}</button></div>
  <nav>${item('gear', 'Settings', 'Business, theme, language, backup', 'settings')}${item('help', 'Help', 'How to use Yaana', 'help')}${item('lock', pin ? 'Lock app' : 'Set an app lock', pin ? 'Needs your PIN to open' : 'Protect the app with a PIN', 'lock')}</nav>
  <p class="dr-f">Yaana 3.0 · works without internet</p></aside>`;
  d.hidden = false;
  d.onclick = e => { if (e.target === d || e.target.closest('.dr-x')) return A.closeDrawer(); const b = e.target.closest('[data-act]'); if (!b) return; A.closeDrawer(); const a = b.dataset.act;
    if (a === 'lock') { if (A.S.settings.pin) A.lockNow(); else A.nav('setPin', 'change'); } else A.nav(a); };
  d.querySelector('.dr-x').focus(); A.syncBack();
};
A.closeDrawer = quiet => { const d = $('#drawer'); if (d.hidden) return; d.hidden = true; d.innerHTML = ''; if (!quiet) { $('#menu').focus(); A.syncBack(); } };
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#modal').classList.contains('on')) A.closeModal(); else A.closeDrawer(); } });
})();
