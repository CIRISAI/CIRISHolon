// THE ROWS OF THE WALKS, READ: node table.mjs [prefix ...] prints a line a walk from the records that the hosts left
// under TRIAL_ROOT (the spread walks' last lines and the rings' rows.jsonl), and for the ices walked at several sides
// the density where nothing pushes across the column: the straight line through the sides' pushes, read at 0.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const S0 = (process.env.TRIAL_ROOT ?? '/root/trial') + '/tmp/', want = process.argv.slice(2), RT = (T) => 0.0083144626 * T;
const pm = (v, d) => `${v[0].toFixed(d)} +- ${v[1].toFixed(d)}`, rows = [];
for (const dir of ['gap/walk/', 'gap/critic/']) for (const f of readdirSync(S0 + dir)) { if (!f.endsWith('.txt')) continue; const last = readFileSync(S0 + dir + f, 'utf8').trim().split('\n').pop(); if (last[0] !== '{') continue; const j = JSON.parse(last); if (j.mode) rows.push(j); }
const rings = []; for (const f of ['ring/rows.jsonl', 'gap/walk/ringrows.jsonl']) if (existsSync(S0 + f)) for (const l of readFileSync(S0 + f, 'utf8').trim().split('\n')) if (l) rings.push(JSON.parse(l));
const pick = (n) => !want.length || want.some((p) => n.startsWith(p));
console.log('THE SPREAD WALKS AND THEIR CLASSICAL TWINS');
for (const j of rows.sort((x, y) => (x.name < y.name ? -1 : 1))) { if (!pick(j.name)) continue; const e = j.ear;
  // the heat of boiling of a liquid: the lone water's energy is 0; the nuclei's motion holds half the count's energy over 3 RT
  const boil = j.name.includes('liq') ? `; heat of boiling ${(-j.U[0] - (j.mode === 'sp' && e ? e.e / 2 : 0) + RT(j.T)).toFixed(2)}` : '';
  console.log(`${j.name}: ${j.mode} law ${j.law} ${j.T} K side ${j.side} ${j.ps} ps | ${pm(j.rho, 4)} g/cm3 | U ${pm(j.U, 3)} | push ${pm(j.push, 1)} MPa, by the other force ${pm(j.push2, 1)} | the spread adds ${pm(j.adds, 3)} | heats ${j.heats.map((x) => x.toFixed(1)).join(' ')} K | first by the pushes ${j.first.map((x) => x[0].toFixed(3)).join(' ')}${e ? ` | heard: count ${e.a.toFixed(3)}, energy ${e.e.toFixed(3)}, first ${e.first.toFixed(3)}; by the step's own springs ${e.own.a.toFixed(3)}, ${e.own.e.toFixed(3)}; heats ${e.heats.map((x) => x.toFixed(1)).join(' ')}` : ''}${boil}`); }
console.log('\nTHE RINGS');
for (const j of rings.sort((x, y) => (x.name < y.name ? -1 : 1))) { if (!pick(j.name)) continue; const boil = j.name.includes('liq') ? `; heat of boiling ${(-j.U[0] - (j.K[0] - 3 * RT(j.T)) + RT(j.T)).toFixed(2)}` : '';
  console.log(`${j.name}: law ${j.law} ${j.P} copies ${j.T} K side ${j.side} ${j.ps} ps less ${j.settle} | ${pm(j.rho, 4)} g/cm3 | U ${pm(j.U, 3)} | K ${pm(j.K, 3)} | push ${pm(j.push, 1)} MPa${boil}`); }
// the density where nothing pushes: groups of walks whose names differ in the side alone
console.log('\nWHERE NOTHING PUSHES ACROSS THE COLUMN (the line through the sides)');
const groups = new Map(); for (const j of [...rows, ...rings]) { const g = j.name.match(/^(.*)_s(\d{3,4})_(.*)$/); if (!g || !pick(j.name)) continue; const k = `${g[1]}_${g[3]}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(j); }
for (const [k, v] of [...groups].sort()) { if (v.length < 2) { console.log(`${k}: one side, ${v[0].side} A: ${pm(v[0].rho, 4)} at ${pm(v[0].push, 1)} MPa`); continue; }
  // least squares of the density and of the energy against the push, weights by the pushes' errors left out; the error at push 0 by the scatter of the walks' own errors carried through the line
  const n = v.length, P = v.map((j) => j.push[0]), fit = (y, ey) => { const mp = P.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n, sxx = P.reduce((a, p) => a + (p - mp) ** 2, 0), b = P.reduce((a, p, i) => a + (p - mp) * (y[i] - my), 0) / sxx, at0 = my - b * mp;
    // each walk's density error and its push's error times the slope, through the line's weights at push 0
    const wts = P.map((p) => 1 / n - mp * (p - mp) / sxx), er = Math.sqrt(wts.reduce((a, wt, i) => a + wt * wt * (ey[i] ** 2 + (b * v[i].push[1]) ** 2), 0)); return [at0, er, b]; };
  const r = fit(v.map((j) => j.rho[0]), v.map((j) => j.rho[1])), u = fit(v.map((j) => j.U[0]), v.map((j) => j.U[1]));
  console.log(`${k}: sides ${v.map((j) => j.side).join(', ')} A, pushes ${P.map((p) => p.toFixed(0)).join(', ')} MPa: ${r[0].toFixed(4)} +- ${r[1].toFixed(4)} g/cm3 and ${u[0].toFixed(3)} +- ${u[1].toFixed(3)} kJ/mol where nothing pushes; ${(1e4 * r[2]).toFixed(3)}e-4 g/cm3 a MPa`); }
