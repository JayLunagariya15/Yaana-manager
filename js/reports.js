/* Yaana 3 reports: six, each downloadable as Excel or printable as PDF. */
'use strict';
(function () {
const A = App, C = A.calc, esc = A.esc, $ = A.$;
const fyStart = d => { const y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1; return y; };
const PERIODS = () => { const n = new Date(), y = fyStart(n), lm = new Date(n.getFullYear(), n.getMonth() - 1, 1);
  return [['month', 'This month', A.monthStart(), A.today()], ['last', 'Last month', A.iso(lm), A.iso(new Date(n.getFullYear(), n.getMonth(), 0))],
    ['fy', `This year (Apr ${y} – Mar ${y + 1})`, `${y}-04-01`, `${y + 1}-03-31`], ['lfy', `Last year (Apr ${y - 1} – Mar ${y})`, `${y - 1}-04-01`, `${y}-03-31`], ['all', 'All time', '', '']]; };
A.repPeriod = 'fy';
const R = {
  monthly: { t: 'Monthly profit', d: 'Freight, expenses and profit for each month', icon: 'chart', period: true },
  trips: { t: 'Trip profit', d: 'Each trip: freight, expenses, profit and what is due', icon: 'route', period: true },
  trucks: { t: 'Truck profit', d: 'Each truck: trips, freight, expenses, profit, mileage', icon: 'truck', period: true },
  expenses: { t: 'Expenses by type', d: 'Diesel, toll, repairs and the rest', icon: 'fuel', period: true },
  parties: { t: 'Party dues', d: 'What each party owes you today', icon: 'people' },
  drivers: { t: 'Driver balances', d: 'Advance each driver holds, or what you owe him', icon: 'user' },
};
const rs = p => A.rs(p);
const build = (id, from, to) => {
  const T = id;
  if (T === 'monthly') { const P = C.period(from, to), m = {};
    const key = d => (d || '').slice(0, 7); P.trips.forEach(t => { const k = key(t.date); m[k] = m[k] || { f: 0, e: 0, n: 0 }; m[k].f += t.freight || 0; m[k].n++; });
    P.exps.forEach(e => { const k = key(e.date); m[k] = m[k] || { f: 0, e: 0, n: 0 }; m[k].e += e.amount || 0; });
    const rows = Object.keys(m).sort().map(k => { const d = A.pd(k + '-01'); return [A.MONTHS[d.getMonth()] + ' ' + d.getFullYear(), m[k].n, m[k].f, m[k].e, m[k].f - m[k].e]; });
    return { cols: [['Month'], ['Trips', 'n'], ['Freight', 'm'], ['Expenses', 'm'], ['Profit', 'm']], rows, total: ['Total', P.trips.length, P.earned, P.spent, P.profit] }; }
  if (T === 'trips') { const ts = C.period(from, to).trips.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const rows = ts.map(t => { const p = C.trip(t); return [`${t.from} → ${t.to}`, A.fdate(t.date), A.truckLabel(t), A.name('parties', t.partyId), t.freight || 0, p.spent, p.profit, p.due]; });
    return { cols: [['Trip'], ['Date'], ['Truck'], ['Party'], ['Freight', 'm'], ['Expenses', 'm'], ['Profit', 'm'], ['Due', 'm']], rows, total: [ts.length + ' trips', '', '', '', A.sum(rows, r => r[4]), A.sum(rows, r => r[5]), A.sum(rows, r => r[6]), A.sum(rows, r => r[7])] }; }
  if (T === 'trucks') { const rows = A.all('trucks').map(t => { const x = C.truck(t.id, from, to), m = C.mileage(t.id); return [A.plate(t.reg), x.trips.length, x.earned, x.spent, x.profit, m ? A.num(m, 1) : '']; });
    const other = A.all('expenses').filter(e => !e.truckId && (!from || e.date >= from) && (!to || e.date <= to)); if (other.length) rows.push(['No truck (office, other)', 0, 0, A.sum(other, e => e.amount), -A.sum(other, e => e.amount), '']);
    return { cols: [['Truck'], ['Trips', 'n'], ['Freight', 'm'], ['Expenses', 'm'], ['Profit', 'm'], ['km/l', 'n']], rows, total: ['Total', A.sum(rows, r => r[1]), A.sum(rows, r => r[2]), A.sum(rows, r => r[3]), A.sum(rows, r => r[4]), ''] }; }
  if (T === 'expenses') { const ex = C.period(from, to).exps, m = {}; ex.forEach(e => { m[e.type] = m[e.type] || [0, 0]; m[e.type][0]++; m[e.type][1] += e.amount || 0; });
    const tot = A.sum(ex, e => e.amount), rows = Object.entries(m).sort((a, b) => b[1][1] - a[1][1]).map(([k, v]) => [k, v[0], v[1], tot ? Math.round(v[1] / tot * 100) + '%' : '']);
    return { cols: [['Type'], ['Entries', 'n'], ['Amount', 'm'], ['Share', 'n']], rows, total: ['Total', ex.length, tot, '100%'] }; }
  if (T === 'parties') { const rows = A.all('parties').map(p => { const P = C.party(p.id), ts = A.all('trips').filter(t => t.partyId === p.id); return [p.name, ts.length, A.sum(ts, t => t.freight) + (p.opening || 0), A.sum(A.all('receipts').filter(r => r.partyId === p.id), r => r.amount) + A.sum(ts, t => t.advance), P.due, P.oldest ? A.days(P.oldest.date) + ' days' : '']; }).sort((a, b) => b[4] - a[4]);
    return { cols: [['Party'], ['Trips', 'n'], ['Billed', 'm'], ['Received', 'm'], ['Due', 'm'], ['Oldest unpaid', 'n']], rows, total: ['Total', A.sum(rows, r => r[1]), A.sum(rows, r => r[2]), A.sum(rows, r => r[3]), A.sum(rows, r => r[4]), ''] }; }
  if (T === 'drivers') { const rows = A.all('drivers').map(d => { const D = C.driver(d.id); return [d.name, D.given, D.spent, D.returned, D.balance, D.balance > 0 ? 'Has from advance' : D.balance < 0 ? 'You owe him' : 'Settled']; });
    return { cols: [['Driver'], ['Given', 'm'], ['Spent', 'm'], ['Returned', 'm'], ['Balance', 'm'], ['']], rows, total: ['Total', A.sum(rows, r => r[1]), A.sum(rows, r => r[2]), A.sum(rows, r => r[3]), A.sum(rows, r => r[4]), ''] }; }
};
const cell = (v, t) => t === 'm' ? A.money(v) : esc(v);

A.views.reports = () => { A.title('Reports');
  return `<div class="cd l">${Object.entries(R).map(([k, r]) => A.row({ icon: r.icon, title: r.t, sub: r.d, to: ['report', k] })).join('')}</div><p class="note">Each report downloads as an Excel file for your CA, or prints as a PDF.</p>`; };
A.views.report = id => {
  const r = R[id]; if (!r) return A.empty('chart', 'Report not found.'); A.title(r.t);
  const per = PERIODS().find(p => p[0] === A.repPeriod) || PERIODS()[2], from = r.period ? per[2] : '', to = r.period ? per[3] : '';
  const d = build(id, from, to);
  setTimeout(() => { const s = $('#per'); if (s) s.onchange = () => { A.repPeriod = s.value; A.render(); }; $('#xl').onclick = () => A.toExcel(r.t, r.period ? per[1] : 'Today', d); $('#pdf').onclick = () => window.print(); });
  return `${r.period ? `<div class="fl noprint"><label for="per">Period</label><select class="in" id="per">${PERIODS().map(p => `<option value="${p[0]}" ${p[0] === per[0] ? 'selected' : ''}>${esc(p[1])}</option>`).join('')}</select></div>` : ''}
  <div class="cd"><p class="note" style="margin-bottom:8px">${esc(A.S.settings.company.name)} · ${esc(r.t)} · ${esc(r.period ? per[1] : 'as on ' + A.fdate(A.today()))}</p>
  ${d.rows.length ? `<div class="scroll"><table class="tbl"><thead><tr>${d.cols.map(c => `<th class="${c[1] ? 'r' : ''}">${esc(c[0])}</th>`).join('')}</tr></thead><tbody>${d.rows.map(row => `<tr>${row.map((v, i) => `<td data-l="${esc(d.cols[i][0])}" class="${d.cols[i][1] ? 'r' : ''} ${d.cols[i][1] === 'm' && v < 0 ? 'neg' : ''}">${cell(v, d.cols[i][1])}</td>`).join('')}</tr>`).join('')}
  <tr class="tot">${d.total.map((v, i) => `<td data-l="${esc(d.cols[i][0])}" class="${d.cols[i][1] ? 'r' : ''}">${v === '' ? '' : cell(v, d.cols[i][1])}</td>`).join('')}</tr></tbody></table></div>` : '<p class="note">Nothing in this period.</p>'}</div>
  <div class="acts noprint"><button class="btn" type="button" id="xl">${A.ic('download')} Excel</button><button class="btn" type="button" id="pdf">${A.ic('doc')} PDF / print</button></div>`;
};
const loadXlsx = () => new Promise((res, rej) => { if (window.XLSX) return res(); const s = document.createElement('script'); s.src = 'vendor/xlsx.full.min.js'; s.onload = res; s.onerror = () => rej(new Error('Excel export could not load.')); document.head.appendChild(s); });
A.toExcel = async (title, period, d) => {
  try { await loadXlsx(); } catch (e) { return A.toast(e.message); }
  const conv = (v, i) => d.cols[i][1] === 'm' && typeof v === 'number' ? rs(v) : v;
  const aoa = [[A.S.settings.company.name || 'Yaana'], [title + ' · ' + period], [], d.cols.map(c => c[0] + (c[1] === 'm' ? ' (₹)' : '')), ...d.rows.map(r => r.map(conv)), d.total.map(conv)];
  const ws = XLSX.utils.aoa_to_sheet(aoa); ws['!cols'] = d.cols.map((c, i) => ({ wch: i === 0 ? 26 : 14 }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, title.slice(0, 30));
  XLSX.writeFile(wb, `Yaana ${title} ${period}.xlsx`.replace(/[^\w .()-]/g, ' ').replace(/\s+/g, ' ')); A.toast('Excel file downloaded');
};
})();
