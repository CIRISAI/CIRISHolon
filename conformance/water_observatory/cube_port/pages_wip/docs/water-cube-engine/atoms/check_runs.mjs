// The runs behind the ranges of the water cube page's molecules.
//   node check_runs.mjs
// It reads the logs of runs.sh (runs/<name>.txt: a log a start of runs.list and of runs_long.list) against the page's
// ranges (docs/water-cube/cube-molecules.js: RANGES) and its words (docs/water-cube/index.html), and stops with exit
// code 1 when a line fails. docs/water-cube/smoke.mjs prints the same lines as its item 7f.
//   1. Every start of the lists has a finished log, begun as its list says, with as many windows as it asks.
//   2. Each corner of each ice's range is a run in which every oxygen kept its site in every window.
//   3. The lighter ice VII the page refuses: the run its note names lost oxygens from their sites, as many as the
//      note says.
//   4. Each point of the water's line, and each corner above it, is a run in which no 27th part of the box was ever
//      empty and, at every reading, one group held more molecules than all the others together.
//   5. Each point of the steam's line is a run in which no group ever held half the molecules. In the long runs no
//      clump stays and grows: the largest group of some window of the run's second half is smaller than the largest
//      group of some window of its first half.
//   6. Each corner of the air's range is a run in which no group ever held half the molecules, and each kind's mean
//      speed is the temperature's, sqrt(8 k T / pi m), to within four standard deviations of the mean of that many
//      molecules (a standard deviation is sqrt(3 pi / 8 - 1) of the mean speed, over the root of their number).
//   7. The numbers the page's words give for the hydrogens of ice VII are the logs'.
//   8. The one fluid over the critical point: each corner of its range is a run begun as the page begins it, and at
//      each end of its temperatures the weight that parts the two starts was begun from both. Where a state was begun
//      from the liquid and from the gas, the two come to one pressure: over the second half of their windows the two
//      means differ by under three of their errors (an error is the scatter of four parts of that half over two).
// A group: molecules whose centres lie within 3.5 angstroms of another of the group (groups, in cube-atoms.js). An
// oxygen off its site, a hydrogen turned: CrystalWatch, in cube-atoms.js, read from each window's mean places.
import fs from 'node:fs';

const F = '(-?[0-9.]+(?:e[+-]?[0-9]+)?)';
const RX = {
  start: new RegExp(`^start (\\{.*\\}) \\| molecules (\\d+) \\(water, nitrogen, oxygen, argon: (\\d+), (\\d+), (\\d+), (\\d+)\\) \\| box ${F} x ${F} x ${F} A \\| density ${F} kg/m3 \\| cut ${F} A \\| an ideal gas here would press ${F} atm$`),
  win: new RegExp(`^t (\\d+) ps \\| T ${F} K \\| P ${F} atm \\(${F} of the ideal gas's\\) \\| hydrogen bonds a molecule ${F}(.*)$`),
  crystal: new RegExp(`^ \\| oxygens off their sites (\\d+) of (\\d+) \\| hydrogens turned (\\d+) of (\\d+) \\| oxygens' rms from their sites ${F} A \\(nearest site ${F} A\\)$`),
  fluid: new RegExp(`^ \\| 27 parts hold (\\d+)\\.\\.(\\d+) \\(mean ${F}\\) \\| largest group ${F}% in the stretch, ${F}% now \\| groups (\\d+)$`),
  end: new RegExp(`^end (\\d+) ps \\| T mean ${F} K \\| P mean ${F} atm \\(${F} of the ideal gas's\\) \\| hydrogen bonds a molecule ${F}\\.\\.${F}(.*)$`),
  speeds: /([a-z]+) (\d+) \((\d+)\)/g,
};
// one log, read: its start, its windows and its last line; null where a line is not one of the three
export function readLog(text) {
  const out = { start: null, wins: [], end: null, odd: 0 };
  for (const l of text.split('\n')) {
    if (!l) continue; let m;
    if ((m = RX.start.exec(l))) out.start = { asked: JSON.parse(m[1]), molecules: +m[2], counts: [+m[3], +m[4], +m[5], +m[6]], box: [+m[7], +m[8], +m[9]], density: +m[10], ideal: +m[12] };
    else if ((m = RX.win.exec(l))) { const w = { t: +m[1], T: +m[2], P: +m[3], ofIdeal: +m[4], hb: +m[5] }; let c;
      if ((c = RX.crystal.exec(m[6]))) Object.assign(w, { left: +c[1], of: +c[2], turned: +c[3], ofH: +c[4], rms: +c[5] });
      else if ((c = RX.fluid.exec(m[6]))) Object.assign(w, { lo: +c[1], hi: +c[2], big: +c[4], now: +c[5], groups: +c[6] });
      else out.odd++;
      out.wins.push(w); }
    else if ((m = RX.end.exec(l))) { out.end = { ps: +m[1], T: +m[2], P: +m[3], ofIdeal: +m[4], hbLo: +m[5], hbHi: +m[6], speeds: {} }; const at = m[7].indexOf('mean speeds');
      if (at >= 0) for (const s of m[7].slice(at).matchAll(RX.speeds)) out.end.speeds[s[1]] = [+s[2], +s[3]]; }
    else out.odd++;
  }
  return out;
}
// the lists' lines: name | the start | picoseconds | the window (4 where none is given)
export const readList = (text) => text.split('\n').filter(Boolean).map((l) => { const [name, start, ps, win] = l.split('|'); return { name, start: JSON.parse(start), ps: +ps, win: +(win || 4) }; });
const same = (a, b) => { const ka = Object.keys(a).sort(), kb = Object.keys(b).sort(); return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k]); };
const th = (v) => Math.round(v).toLocaleString('en-US');
const KIND = ['water', 'nitrogen', 'oxygen', 'argon'];
// the sentence the page gives for ice VII's hydrogens, from three runs' worst windows
export const viiSentence = (rows, of, ps) => `In runs of ${ps} picoseconds, ${rows[0][1]} of ${of} hydrogens left their bond at ${rows[0][0]} K, ${rows[1][1]} did at ${rows[1][0]} K and ${rows[2][1]} did at ${rows[2][0]} K, the heat of the Ice VII scene.`;
// the note the page gives where it refuses ice VII lighter than its range
export const viiNote = (T, rho, left, of, ps, rhoLo) => `A run of this model's ice VII at ${th(rho)} kg/m³ and ${T} K lost its crystal: ${left} of ${of} oxygens left their sites in ${ps} picoseconds. So the page shows the molecules of ice VII only from ${th(rhoLo)} kg/m³ up, where its runs held.`;

// R: what cube-molecules.js exports. logs: name -> text. lists: the texts of the lists. page: index.html's text.
export function checkRuns({ R, logs, lists, page }) {
  const out = [], line = (ok, text) => out.push([!!ok, text]), runs = [];
  // 1
  { let bad = []; for (const text of lists) for (const e of readList(text)) { const t = logs[e.name], g = t === undefined ? null : readLog(t);
      if (!g || !g.start || !g.end || g.odd) { bad.push(`${e.name}: ${!g ? 'no log' : !g.start ? 'no start line' : !g.end ? 'not finished' : g.odd + ' line(s) not read'}`); continue; }
      const { energies, settle, ...asked } = g.start.asked;
      if (!same(asked, e.start)) bad.push(`${e.name}: begun as ${JSON.stringify(asked)}`);
      else if (g.end.ps !== e.ps || g.wins.length !== Math.round(e.ps / e.win)) bad.push(`${e.name}: ${g.wins.length} windows to ${g.end.ps} ps`);
      else runs.push({ name: e.name, d: e.start, ps: e.ps, ...g }); }
    line(bad.length === 0 && runs.length > 0, `every start of the lists has a finished log, begun as its list says: ${runs.length} runs${bad.length ? '; not so: ' + bad.join('; ') : ''}`); }
  const find = (q) => runs.filter((r) => Object.keys(q).every((k) => r.d[k] === q[k]));
  const worst = (r, k) => Math.max(...r.wins.map((w) => w[k])), least = (r, k) => Math.min(...r.wins.map((w) => w[k]));
  // 2
  for (const kind of ['Ih', 'VI', 'VII']) { const G = R.RANGES[kind], bad = [], seen = []; let turned = 0, ofH = 0, n = 0;
    for (const T of [G.tLo, G.tHi]) for (const rho of [G.rhoLo, G.rhoHi]) { const rs = find({ phase: 'ice', crystal: kind, T, rho });
      if (!rs.length) { bad.push(`no run at ${T} K and ${th(rho)} kg/m³`); continue; }
      for (const r of rs) { const off = worst(r, 'left'); n++; seen.push(r.ps); turned = Math.max(turned, worst(r, 'turned')); ofH = r.wins[0].ofH; if (off !== 0) bad.push(`${r.name}: ${off} of ${r.wins[0].of} oxygens off their sites`); } }
    line(bad.length === 0, `${R.iceName({ Ih: 2, VI: 4, VII: 5 }[kind])}: the four corners of its range (${G.tLo} K and ${G.tHi} K, ${th(G.rhoLo)} and ${th(G.rhoHi)} kg/m³) are runs of ${[...new Set(seen)].join(', ')} ps in which every oxygen kept its site in every window; at most ${turned} of ${ofH} hydrogens turned${bad.length ? '; not so: ' + bad.join('; ') : ''}`); }
  // 3
  { const G = R.RANGES.VII, L = G.lost || [], rs = find({ phase: 'ice', crystal: 'VII', T: L[0], rho: L[1] }), r = rs[0], off = r ? worst(r, 'left') : 0;
    const note = r ? viiNote(L[0], L[1], off, r.wins[0].of, r.ps, G.rhoLo) : '';
    line(r && L[1] < G.rhoLo && off > 0 && G.note === note, `the lighter ice VII the page refuses: at ${th(L[1])} kg/m³ and ${L[0]} K ${off} of ${r ? r.wins[0].of : '?'} oxygens left their sites, and the page's note says so${r && G.note !== note ? ` (the note: "${G.note}"; the log's: "${note}")` : ''}`); }
  // 4
  { const G = R.RANGES.water, pts = [...G.line, [G.tLo, G.rhoHi], [G.tHi, G.rhoHi]], bad = []; let lo = Infinity, now = Infinity, n = 0, at = '';
    for (const [T, rho] of pts) { const rs = find({ phase: 'water', T, rho }); if (!rs.length) { bad.push(`no run at ${T} K and ${th(rho)} kg/m³`); continue; }
      for (const r of rs) { const a = least(r, 'lo'), b = least(r, 'now'); n++; lo = Math.min(lo, a); if (b < now) { now = b; at = r.name; } if (!(a >= 1)) bad.push(`${r.name}: a part of the box was empty`); if (!(b > 50)) bad.push(`${r.name}: the largest group held ${b}%`); } }
    line(bad.length === 0, `water: the ${G.line.length} points of its line (${G.line.map((p) => `${p[0]} K ${th(p[1])}`).join('; ')} kg/m³) and the two corners at ${th(G.rhoHi)} kg/m³ are ${n} runs in which no 27th part of the box was ever empty (the fewest molecules in one: ${lo}) and one group held most of the molecules at every reading (the least: ${now}%, in ${at})${bad.length ? '; not so: ' + bad.join('; ') : ''}`); }
  // 5
  { const G = R.RANGES.steam, bad = []; let big = 0, n = 0;
    for (const [T, rho] of G.line) { const rs = find({ phase: 'steam', T, rho }); if (!rs.length) { bad.push(`no run at ${T} K and ${rho} kg/m³`); continue; }
      for (const r of rs) { const b = worst(r, 'big'); n++; big = Math.max(big, b); if (!(b < 50)) bad.push(`${r.name}: one group held ${b}% of the molecules`); } }
    line(bad.length === 0, `steam: the ${G.line.length} points of its line (${G.line.map((p) => `${p[0]} K ${p[1]}`).join('; ')} kg/m³) are ${n} runs in which no group ever held half the molecules (the most: ${big}%)${bad.length ? '; not so: ' + bad.join('; ') : ''}`);
    const long = runs.filter((r) => r.d.phase === 'steam' && r.ps >= 1000), bad2 = [], said = [];
    const mean = (v) => v.reduce((x, y) => x + y, 0) / v.length;
    for (const r of long) { const h = r.wins.length >> 1, one = r.wins.slice(0, h).map((w) => w.big), two = r.wins.slice(h).map((w) => w.big), a = Math.max(...one), b = Math.min(...two);
      said.push(`${r.d.T} K and ${r.d.rho} kg/m³ through ${th(r.ps)} ps: the largest group's mean was ${mean(one).toFixed(1)}% in the first half and ${mean(two).toFixed(1)}% in the second, its most ${Math.max(a, ...two)}%`); if (!(b < a)) bad2.push(`${r.name}: the largest group stayed over ${b}% in the second half, above the first half's most, ${a}%`); if (!(G.line.some((p) => p[0] === r.d.T && p[1] === r.d.rho))) bad2.push(`${r.name} is not a point of the line`); }
    line(long.length > 0 && bad2.length === 0, `steam, the long runs: no clump stays and grows (${said.join('; ')})${bad2.length ? '; not so: ' + bad2.join('; ') : ''}`); }
  // 6
  { const G = R.RANGES.air, bad = [], sd = Math.sqrt(3 * Math.PI / 8 - 1); let big = 0, n = 0, far = 0, lo = Infinity, hi = 0;
    for (const T of [G.tLo, G.tHi]) for (const atm of [G.pLo, G.pHi]) { const rs = find({ phase: 'air', T }).filter((r) => Math.abs(r.d.p / 101325 / atm - 1) < 1e-12);
      if (!rs.length) { bad.push(`no run at ${T} K and ${atm} atm`); continue; }
      n += rs.length; }
    for (const r of find({ phase: 'air' })) { const b = worst(r, 'big'); big = Math.max(big, b); lo = Math.min(lo, r.end.ofIdeal); hi = Math.max(hi, r.end.ofIdeal); if (!(b < 50)) bad.push(`${r.name}: one group held ${b}% of the molecules`);
      for (let k = 0; k < 4; k++) { if (!r.start.counts[k]) continue; const s = r.end.speeds[KIND[k]]; if (!s) { bad.push(`${r.name}: no speed for ${KIND[k]}`); continue; }
        const z = Math.abs(s[0] / s[1] - 1) / (sd / Math.sqrt(r.start.counts[k])); far = Math.max(far, z); if (!(z <= 4)) bad.push(`${r.name}: ${KIND[k]} at ${s[0]} m/s for ${s[1]}`); } }
    line(bad.length === 0 && n >= 4, `air: the four corners of its range (${G.tLo} K and ${G.tHi} K, ${G.pLo} and ${G.pHi} atm) are runs; in all ${find({ phase: 'air' }).length} runs of air no group ever held half the molecules (the most: ${big}%), each kind's mean speed is the temperature's to within ${far.toFixed(1)} standard deviations of that many molecules, and the model presses ${lo.toFixed(2)} to ${hi.toFixed(2)} of the pressure asked${bad.length ? '; not so: ' + bad.join('; ') : ''}`); }
  // 8
  { const G = R.RANGES.fluid, bad = [], said = []; let n = 0, far = 0;
    const phase = (rho) => (rho >= G.split ? 'water' : 'steam');
    for (const T of [G.tLo, G.tHi]) for (const rho of [G.rhoLo, G.rhoHi]) if (!find({ phase: phase(rho), T, rho }).length) bad.push(`no run at ${T} K and ${th(rho)} kg/m³`);
    for (const T of [G.tLo, G.tHi]) for (const from of ['water', 'steam']) if (!find({ phase: from, T, rho: G.split }).length) bad.push(`no run from the ${from === 'water' ? 'liquid' : 'gas'} at ${T} K and ${th(G.split)} kg/m³, the weight that parts the two starts`);
    const half = (r) => { const w = r.wins.slice(r.wins.length >> 1).map((x) => x.P), k = Math.floor(w.length / 4), parts = [0, 1, 2, 3].map((i) => w.slice(i * k, (i + 1) * k).reduce((x, y) => x + y, 0) / k), m = parts.reduce((x, y) => x + y, 0) / 4;
      return [m, Math.sqrt(parts.reduce((x, y) => x + (y - m) ** 2, 0) / 3) / 2]; };
    const over = runs.filter((r) => (r.d.phase === 'water' || r.d.phase === 'steam') && r.d.T >= G.tLo); n = over.length;
    for (const r of over.filter((x) => x.d.phase === 'water')) { const s = over.find((x) => x.d.phase === 'steam' && x.d.T === r.d.T && x.d.rho === r.d.rho); if (!s) continue;
      const [a, ea] = half(r), [b, eb] = half(s), z = Math.abs(a - b) / Math.hypot(ea, eb); far = Math.max(far, z); said.push(`${r.d.T} K and ${th(r.d.rho)} kg/m³: ${a.toFixed(0)} ± ${ea.toFixed(0)} atm from the liquid, ${b.toFixed(0)} ± ${eb.toFixed(0)} from the gas`); if (!(z < 3)) bad.push(`${r.name}: ${z.toFixed(1)} errors apart`); }
    line(bad.length === 0 && said.length >= 4, `the one fluid over the critical point: the four corners of its range (${G.tLo} K and ${G.tHi} K, ${th(G.rhoLo)} and ${th(G.rhoHi)} kg/m³) are among ${n} runs, the weight that parts its two starts (${th(G.split)} kg/m³) was begun from both at ${G.tLo} K and at ${G.tHi} K, and ${said.length} states begun from the liquid and from the gas come to one pressure, ${far.toFixed(1)} errors apart at the most (${said.join('; ')})${bad.length ? '; not so: ' + bad.join('; ') : ''}`); }
  // 7
  { const rows = (R.RANGES.VII.told || []).map(([T, rho]) => { const r = find({ phase: 'ice', crystal: 'VII', T, rho })[0]; return r ? [T, worst(r, 'turned'), r.wins[0].ofH, r.ps, worst(r, 'left')] : null; });
    const ok = rows.length === 3 && rows.every(Boolean) && rows.every((r) => r[4] === 0), s = ok ? viiSentence(rows, rows[0][2], rows[0][3]) : '';
    line(ok && page.includes(s), `the page's words on the hydrogens of ice VII are the runs' numbers: "${s}"`); }
  return out;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const here = (p) => new URL(p, import.meta.url), root = '../../../../../../../';
  const R = await import(here(root + 'docs/water-cube/cube-molecules.js').href), logs = {};
  for (const f of fs.readdirSync(here('runs/'))) if (f.endsWith('.txt')) logs[f.slice(0, -4)] = fs.readFileSync(here('runs/' + f), 'utf8');
  const lines = checkRuns({ R, logs, lists: ['runs.list', 'runs_long.list'].map((f) => fs.readFileSync(here(f), 'utf8')), page: fs.readFileSync(here(root + 'docs/water-cube/index.html'), 'utf8') });
  let bad = 0; for (const [ok, text] of lines) { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; }
  console.log(bad ? `${bad} line(s) fail` : 'the runs behind the molecules: all lines hold');
  process.exit(bad ? 1 : 0);
}
