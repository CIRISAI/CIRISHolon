// PLACE-MOVE-1 (conformance/unify/PLACE_MOVE1_STAKE.md, frozen at d160bcf2, moves named at a2b2fa82): the host's gates and read
// on the class weights that `br3ref cw` asks (engine/kernel/SPEC_PLACE_MOVE1.md on kernel/s1x-place-move1). Tables are lane R's
// runner's or the referee's answers: `<tag>|<mode>|<start>|<class> <w(1) .. w(T)> <the six sector weights after the last beat>`.
// usage:
//   node pm1_host.mjs gline <D> <tag> [--plant-line]     G-LINE on <tag>.req.ref
//   node pm1_host.mjs still <D> <tabA> <tabB> <which: all|unsplit|split> <reftag> [sA=0] [sB=0]   G-STILL: class-0 series of
//        start sA in table A against start sB in table B, within z_W at every beat
//   node pm1_host.mjs bits <D> <tabK> <tabR>              G-BITS: every series in tabK equal to tabR's in every bit
//   node pm1_host.mjs view <D> <tab> <reftag> <start>     the view and the branch for one strength
//   node pm1_host.mjs gzero <D> <pintab>                  G-ZERO, BREAK-RANK-ONE-3's (i): AS1's class rates a(h) = (4 G(h/2) - G(h)) / h
//        from `br3ref pin` at h = 2/512 and 1/512, 512 beats; (1.194707e-1 within 5e-8, <= z_R, <= z_R) on every mode
import { readFileSync } from 'node:fs';

const fx = (w) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + w)); return d.getFloat64(0); };
const T = 64;
const NU = 48 * 2 ** -52; // n u, n = 48
const ZW = NU * T; // 6.82e-13
const [, , cmd, D, ...rest] = process.argv;

function table(file) {
  const m = new Map();
  for (const line of readFileSync(`${D}/${file}`, 'utf8').split('\n')) {
    if (!line) continue;
    const sp = line.indexOf(' ');
    m.set(line.slice(0, sp), line.slice(sp + 1).trim().split(' '));
  }
  return m;
}
function refs(tag, plant) {
  // amendment 2: the band-+ phases omega_j = omega_0 + (E_j - E_0), tested against a line folded at 0
  const fold = (x) => Math.acos(Math.cos(x));
  const out = new Map();
  for (const l of readFileSync(`${D}/${tag}.req.ref`, 'utf8').split('\n').filter(Boolean)) {
    const w = l.trim().split(' ');
    const eps = fx(w[2]);
    const e = [0, ...w.slice(7, 12).map(fx)];
    if (plant) e[3] += 1e-6;
    const om0 = w.length > 12 ? fx(w[12]) : NaN;
    const om = e.map((x) => om0 + x);
    const Dd = e[5] / 5;
    let best = { dep: Infinity, r: 0, folded: false };
    if (eps !== 0) for (const r of [1, 3]) for (const sg of [1, -1]) for (const a of [om0, -om0]) {
      const DD = sg * 2 * Math.PI * eps * r;
      let dep = 0, folded = false;
      for (let j = 0; j < 6; j++) { const x = a + j * DD; if (x < 0 || x > Math.PI) folded = true; dep = Math.max(dep, Math.abs(fold(x) - om[j])); }
      // a fit within the bar that does not leave [0, pi] is preferred: the same phases read as the unfolded line
      const pass = dep <= 6 * NU, bpass = best.dep <= 6 * NU;
      if ((pass && !bpass) || (pass === bpass && (bpass ? (best.folded && !folded) || (best.folded === folded && dep < best.dep) : dep < best.dep))) best = { dep, r, folded };
    }
    const ratio = eps === 0 ? 0 : Math.abs(Dd) / (2 * Math.PI * eps);
    out.set(Number(w[1]), { eps, D: Dd, dep: best.dep, r: best.r, folded: best.folded, ratio, split: Math.abs(Dd) > 6 * NU || (best.folded && best.dep <= 6 * NU) });
  }
  return out;
}
const series = (tab, tag, mi, s, l) => { const v = tab.get(`${tag}|${mi}|${s}|${l}`); return v ? v.slice(0, T).map(fx) : null; };

if (cmd === 'gline') {
  const [tag, pl] = rest;
  const r = refs(tag, pl === '--plant-line');
  let n1 = 0, n3 = 0, bad = 0, uns = 0, worstDep = 0, nf = 0;
  for (const [, x] of r) {
    if (!x.split) { uns++; continue; }
    worstDep = Math.max(worstDep, x.dep);
    if (x.dep <= 6 * NU) { if (x.r === 1) n1++; else n3++; if (x.folded) nf++; } else bad++;
  }
  const green = bad === 0 && n1 === 378 && n3 === 54;
  console.log(`G-LINE ${tag}${pl ? ' [P-LINE]' : ''} (amendment 2, the folded line): split ${n1 + n3 + bad} (2 pi eps: ${n1}, 6 pi eps: ${n3}, off the line: ${bad}; folded: ${nf}), unsplit ${uns}; largest departure ${worstDep.toExponential(3)} against ${(6 * NU).toExponential(2)}: ${green ? 'GREEN' : 'RED'}`);
  process.exit(green ? 0 : 1);
}
if (cmd === 'still') {
  const [ta, tb, which, reftag, sa = 'sA=0', sb = 'sB=0'] = rest;
  const A = table(ta), B = table(tb), r = refs(reftag);
  const tagA = [...A.keys()][0].split('|')[0], tagB = [...B.keys()][0].split('|')[0];
  const s1 = sa.split('=')[1], s2 = sb.split('=')[1];
  let n = 0, fail = 0, worst = 0, worstAt = '';
  for (const [mi, x] of r) {
    if (which === 'unsplit' && x.split) continue;
    if (which === 'split' && !x.split) continue;
    const a = series(A, tagA, mi, s1, 0), b = series(B, tagB, mi, s2, 0);
    if (!a || !b) { console.log(`missing series at mode ${mi}`); process.exit(2); }
    n++;
    let m = 0, first = -1;
    for (let t = 0; t < T; t++) { const d = Math.abs(a[t] - b[t]); if (d > m) m = d; if (d > ZW && first < 0) first = t + 1; }
    if (m > ZW) fail++;
    if (m > worst) { worst = m; worstAt = `mode ${mi}, first beat over ${first}`; }
  }
  const green = fail === 0;
  console.log(`G-STILL ${ta} against ${tb} (${which}, starts ${s1} and ${s2}): ${n} modes, ${fail} over z_W = ${ZW.toExponential(2)}; largest ${worst.toExponential(3)} (${worstAt}): ${green ? 'GREEN' : 'RED'}`);
  process.exit(green ? 0 : 1);
}
if (cmd === 'other') {
  // amendment 1: G-STILL (ii), (iii): w_1 + w_2 <= z_W at every beat (start B_0)
  const [ta, which, reftag] = rest;
  const A = table(ta), r = refs(reftag);
  const tag = [...A.keys()][0].split('|')[0];
  let n = 0, fail = 0, worst = 0, worstAt = '';
  for (const [mi, x] of r) {
    if (which === 'unsplit' && x.split) continue;
    if (which === 'split' && !x.split) continue;
    const w1 = series(A, tag, mi, 0, 1), w2 = series(A, tag, mi, 0, 2);
    if (!w1 || !w2) { console.log(`missing series at mode ${mi}`); process.exit(2); }
    n++;
    let m = 0, first = -1;
    for (let t = 0; t < T; t++) { const v = w1[t] + w2[t]; if (v > m) m = v; if (v > ZW && first < 0) first = t + 1; }
    if (m > ZW) fail++;
    if (m > worst) { worst = m; worstAt = `mode ${mi}, first beat over ${first}`; }
  }
  const green = fail === 0;
  console.log(`G-STILL (amendment 1) ${ta} (${which}): ${n} modes, ${fail} with w_1 + w_2 over z_W = ${ZW.toExponential(2)}; largest ${worst.toExponential(3)} (${worstAt}): ${green ? 'GREEN' : 'RED'}`);
  process.exit(green ? 0 : 1);
}
if (cmd === 'forecast') {
  // beside the read, deciding nothing: the unread forecast from the referee's own band-+ phases omega_j (folded or not):
  // weight on sector s after t beats = |(1/6) sum_j e^(-i omega_j t) e^(2 pi i s j / 6)|^2; w_0 = sectors 0 and 3
  const [reftag] = rest;
  const r = new Map();
  for (const l of readFileSync(`${D}/${reftag}.req.ref`, 'utf8').split('\n').filter(Boolean)) { const w = l.trim().split(' '); const e = [0, ...w.slice(7, 12).map(fx)]; r.set(Number(w[1]), e.map((x) => fx(w[12]) + x)); }
  const ref = refs(reftag);
  const med = (v) => { const s = [...v].sort((a, b) => a - b); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  const out = { f: { n: [], c: [] }, u: { n: [], c: [] } };
  for (const [mi, x] of ref) {
    if (!x.split || x.r !== 1) continue;
    const om = r.get(mi);
    const w0 = (t) => { let tot = 0; for (const sct of [0, 3]) { let re = 0, im = 0; for (let j = 0; j < 6; j++) { const ph = -om[j] * t + 2 * Math.PI * sct * j / 6; re += Math.cos(ph); im += Math.sin(ph); } tot += (re * re + im * im) / 36; } return tot; };
    let tm = -1; for (let t = 1; t < T; t++) { if (w0(t) < w0(t - 1) && w0(t) <= w0(t + 1) && w0(t) < 0.5) { tm = t; break; } }
    const k = x.folded ? 'f' : 'u';
    if (tm > 0) { out[k].n.push(3 * tm); out[k].c.push(w0(tm)); }
  }
  for (const k of ['u', 'f']) console.log(`FORECAST ${reftag} (unread, the referee's phases) ${k === 'u' ? 'unfolded' : 'folded'} of the 378: ${out[k].n.length} move, n median ${out[k].n.length ? med(out[k].n) : 'NaN'} frames, c median ${out[k].c.length ? med(out[k].c).toExponential(3) : 'NaN'}`);
  process.exit(0);
}
if (cmd === 'leak') {
  // amendment 3, beside: the read's leak on the unsplit modes, w_1 + w_2 at the move frame n (beat n / 3), and its largest to T
  const [ta, reftag, nf] = rest;
  const A = table(ta), r = refs(reftag);
  const tag = [...A.keys()][0].split('|')[0];
  const beat = Math.round(Number(nf) / 3);
  const at = [], big = [];
  for (const [mi, x] of r) { if (x.split) continue; const w1 = series(A, tag, mi, 0, 1), w2 = series(A, tag, mi, 0, 2); at.push(w1[beat - 1] + w2[beat - 1]); big.push(Math.max(...w1.map((v, t) => v + w2[t]))); }
  const med = (v) => { const s = [...v].sort((a, b) => a - b); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  console.log(`LEAK ${ta} (the read, unsplit modes, beside): at the move frame ${nf} (beat ${beat}) median ${med(at).toExponential(3)}, largest ${Math.max(...at).toExponential(3)}; largest to T ${Math.max(...big).toExponential(3)}; the ripples' bound 5.96e-3`);
  process.exit(0);
}
if (cmd === 'copies') {
  // amendment 5, G-COPIES (read off): the weight on the six copies, the three site classes together, stays 1 within z_W
  const [ta] = rest;
  const A = table(ta);
  const tag = [...A.keys()][0].split('|')[0];
  const modes = [...new Set([...A.keys()].map((k) => Number(k.split('|')[1])))];
  let fail = 0, worst = 0, at = '';
  for (const mi of modes) {
    const s = [0, 1, 2].map((l) => A.get(`${tag}|${mi}|S|${l}`).slice(0, T).map(fx));
    let m = 0; for (let t = 0; t < T; t++) m = Math.max(m, Math.abs(1 - s[0][t] - s[1][t] - s[2][t]));
    if (m > ZW) fail++; if (m > worst) { worst = m; at = `mode ${mi}`; }
  }
  const green = fail === 0;
  console.log(`G-COPIES ${ta}: ${modes.length} modes, ${fail} with the copies' weight off 1 by more than z_W = ${ZW.toExponential(2)}; largest ${worst.toExponential(3)} (${at}): ${green ? 'GREEN' : 'RED'}`);
  process.exit(green ? 0 : 1);
}
if (cmd === 'crossing') {
  // amendment 5 (c), beside: on the 378, the class-0 half-crossing beat for site and sector classes; the site weights' largest
  // beat-by-beat difference from the sector weights
  const [ta, reftag] = rest;
  const A = table(ta), r = refs(reftag);
  const tag = [...A.keys()][0].split('|')[0];
  const cr = (v) => { for (let t = 0; t < T; t++) if (v[t] < 0.5) return t + 1; return -1; };
  let same = 0, n = 0, dmax = 0;
  for (const [mi, x] of r) {
    if (!x.split) continue;
    const S = [0, 1, 2].map((l) => A.get(`${tag}|${mi}|S|${l}`).slice(0, T).map(fx)), B = [0, 1, 2].map((l) => A.get(`${tag}|${mi}|B|${l}`).slice(0, T).map(fx));
    for (let l = 0; l < 3; l++) for (let t = 0; t < T; t++) dmax = Math.max(dmax, Math.abs(S[l][t] - B[l][t]));
    if (x.r !== 1) continue;
    n++; if (cr(S[0]) === cr(B[0])) same++;
  }
  console.log(`CROSSING ${ta} (beside, deciding nothing): on the ${n} at 2 pi eps, ${same} cross 1/2 at the same beat for site and sector classes; largest beat-by-beat |site - sector| over the 432: ${dmax.toExponential(3)}`);
  process.exit(0);
}
if (cmd === 'norm') {
  // amendment 5 (d), beside: at the move frame n (beat n / 3), the band-+ copies' total weight and the class weights raw and normalised
  const [ta, reftag, nf] = rest;
  const A = table(ta), r = refs(reftag);
  const tag = [...A.keys()][0].split('|')[0];
  const beat = Math.round(Number(nf) / 3);
  const tot = [], w0 = [], w0n = [];
  for (const [mi, x] of r) { if (!x.split || x.r !== 1) continue; const w = [0, 1, 2].map((l) => series(A, tag, mi, 0, l)[beat - 1]); const s = w[0] + w[1] + w[2]; tot.push(s); w0.push(w[0]); w0n.push(w[0] / s); }
  const med = (v) => { const s = [...v].sort((a, b) => a - b); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  console.log(`NORM ${ta} at the move frame ${nf} (beat ${beat}), the 378 (beside, deciding nothing): band-+ copies' total median ${med(tot).toFixed(6)} (smallest ${Math.min(...tot).toFixed(6)}); w_0 raw median ${med(w0).toExponential(3)}, divided by the total ${med(w0n).toExponential(3)}`);
  process.exit(0);
}
if (cmd === 'bits') {
  const [tk, tr] = rest;
  const K = table(tk), R = table(tr);
  let n = 0, diff = 0;
  for (const [k, v] of K) { const w = R.get(k); if (!w) continue; n++; if (v.slice(0, T).join(' ') !== w.slice(0, T).join(' ')) diff++; }
  const green = n === 96 && diff === 0;
  console.log(`G-BITS ${tk} against ${tr}: ${n} series, ${diff} differ in some bit: ${green ? 'GREEN' : 'RED'}`);
  process.exit(green ? 0 : 1);
}
if (cmd === 'view') {
  const [tb, reftag, start] = rest;
  const tab = table(tb), r = refs(reftag);
  const tag = [...tab.keys()][0].split('|')[0];
  const med = (v) => { if (!v.length) return NaN; const s = [...v].sort((a, b) => a - b); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  const g = { 1: { n: [], c: [], to: [0, 0, 0], none: 0 }, 3: { n: [], c: [], to: [0, 0, 0], none: 0 } };
  const fo = { u: { n: [], c: [], to: [0, 0, 0], none: 0 }, f: { n: [], c: [], to: [0, 0, 0], none: 0 } };
  let moved = 0, split = 0;
  const s = Number(start);
  for (const [mi, x] of r) {
    if (!x.split) continue;
    split++;
    const grp = x.r === 3 ? 3 : 1;
    const fk = x.folded ? 'f' : 'u';
    const w = [0, 1, 2].map((l) => series(tab, tag, mi, start, l));
    if (w.some((v) => !v)) { console.log(`missing series at mode ${mi}`); process.exit(2); }
    const old = w[s % 3];
    let tm = -1; // series index i is beat i + 1; beat 0 is the start, weight 1 on its own class
    for (let i = 0; i < T - 1; i++) {
      const prev = i === 0 ? 1 : old[i - 1];
      if (old[i] < prev && old[i] <= old[i + 1] && old[i] < 0.5) { tm = i; break; }
    }
    if (tm < 0) { g[grp].none++; fo[fk].none++; continue; }
    moved++;
    const beat = tm + 1;
    const to = [0, 1, 2].reduce((b, l) => (w[l][tm] > w[b][tm] ? l : b), 0);
    g[grp].n.push(3 * beat); g[grp].c.push(old[tm]); g[grp].to[to]++;
    fo[fk].n.push(3 * beat); fo[fk].c.push(old[tm]); fo[fk].to[to]++;
  }
  const branch = moved * 2 > split ? 'MOVE-AT-n' : 'NO-MOVE';
  const line = (k, G = g) => { const x = G[k]; return `${x.n.length} moved (${x.none} not), n median ${med(x.n)} frames, range ${Math.min(...x.n)} to ${Math.max(...x.n)}; c median ${med(x.c).toExponential(3)}, largest ${Math.max(...x.c).toExponential(3)}; to class 0/1/2: ${x.to.join('/')}`; };
  const eps = [...r.values()][0].eps;
  console.log(`VIEW ${tb} eps ${eps.toExponential(9)} start B_${start}: split modes ${split}, moved ${moved}`);
  console.log(`  the 378 at 2 pi eps: ${line(1)}`);
  console.log(`  the 54 at 6 pi eps (beside): ${line(3)}`);
  console.log(`  beside (amendment 2): unfolded ${line('u', fo)}`);
  console.log(`  beside (amendment 2): folded ${line('f', fo)}`);
  console.log(`BRANCH ${branch} n ${med(g[1].n)} c ${med(g[1].c).toExponential(3)}`);
  process.exit(0);
}
if (cmd === 'gzero') {
  const [pt] = rest;
  const TB = 512, H = 2 / 512, zR = (5 * 48 * 2 ** -52) / H;
  const slope = (xs, ys) => { const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; } return sxy / sxx; };
  const G = (F) => { const xs = [], ys = []; for (let t = 64; t <= 512; t++) { xs.push(t); ys.push(Math.log(F[t - 1])); } return -slope(xs, ys); };
  const pin = new Map();
  for (const line of readFileSync(`${D}/${pt}`, 'utf8').split('\n')) { if (!line) continue; const sp = line.indexOf(' '); pin.set(line.slice(0, sp), G(line.slice(sp + 1).trim().split(' ').slice(0, TB).map(fx))); }
  let n1 = 0, modes = 0, zmax = 0, gmin = Infinity, gmax = -Infinity;
  for (const mi of [...pin.keys()].filter((k) => k.startsWith('A|0|') && k.endsWith('|0')).map((k) => k.split('|')[2])) {
    modes++;
    const a = [0, 1, 2].map((l) => (4 * pin.get(`A|1|${mi}|${l}`) - pin.get(`A|0|${mi}|${l}`)) / H);
    gmin = Math.min(gmin, a[0]); gmax = Math.max(gmax, a[0]); zmax = Math.max(zmax, Math.abs(a[1]), Math.abs(a[2]));
    if (Math.abs(a[0] - 1.194707e-1) <= 5e-8 && Math.abs(a[1]) <= zR && Math.abs(a[2]) <= zR) n1++;
  }
  const green = n1 === modes && modes > 0;
  console.log(`G-ZERO ${pt}: (1.194707e-1 within 5e-8, <= z_R, <= z_R) on ${n1} of ${modes} modes; Gamma_1 in [${gmin.toExponential(7)}, ${gmax.toExponential(7)}]; other classes at most ${zmax.toExponential(3)} (z_R ${zR.toExponential(3)}): ${green ? 'GREEN' : 'RED'}`);
  process.exit(green ? 0 : 1);
}
console.log('unknown command'); process.exit(2);
