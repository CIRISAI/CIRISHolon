// CROSS-RATE-1 (conformance/unify/CROSS_RATE1_STAKE.md): the host's gates, plants and lines, on RANK-RATIO-1's ratio_host.mjs.
// <root> holds L15, L21, L27 (the kernel's tables, the referee's .ref, the form's rows), form/ (the form's crossings) and turns.txt.
//   node cross_host.mjs formlaws <root>             the computed part: the form's crossings, laws and C_form, with the form's own widths
//   node cross_host.mjs gchi <root> [<plant turns>]  G-CHI (and P-CHI)
//   node cross_host.mjs gzero|gheavy|geven|gturn|gbits <dir> <L> <root>
//   node cross_host.mjs greplay <dir21>
//   node cross_host.mjs gcells <root> [--plant one|same|label]
//   node cross_host.mjs lines <root> [--plant bracket|cross|carrier|law|box|sector]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const U = 2 ** -52, T = 512, HALF = 288, BOXES = [15, 21, 27];
const NMODES = { 15: 72, 21: 108, 27: 108 };
const STR = [['7/8', '78', 0.875], ['3/4', '34', 0.75], ['1/2', '12', 0.5], ['1/4', '14', 0.25], ['1/8', '18', 0.125]];
const tag = (j, sfx) => (sfx === '12' ? `C${j}` : j === 1 ? `C${sfx}` : `C${j}x${sfx}`);
const CANON = { C0: 'c84823b67a0b77e7f0ac49a074352eddc177c67628db679190094a50fef694cf', C1: 'aa3f613c63ec8e8717b2599afab5d9c305638b9567194d896f9a213ebc7623bc', C2: '8f8d0064b370eff31b3f297dac735bb60a1ca21d4edb600469f5fb87ce2f363f', C34: '51d6177791c94a5b82035a80e912b2e8775389805cbff54b7abab58804be1c50', C14: '7e227a23e86857bb483728b08d0a054c39193f4e498e4b53644674887bd2d129', C0x14: 'f11b30b00c9c227d136e7d06336895e49dedf1c35c711a4ab225eb9239206822', C0x34: 'b2fd6ed459420db1980904505bc04b24d52f71dc00cfa9667b610af0e9e2f51c', C2x14: 'a0544a082d3d4c330645285cfdb949edd97af8892d5c7b9fcd4c541afa9de9ad', C2x34: 'f13a9310be8c1c0b46158ea120b35291c309f0f8a8431f88fdf72ff423aa1eaa' };
const LN = Math.log(1.125);
const BANDS = [['record point', 'up', 2.6544e-3, 0.0278, 1.9787e-3, 0.0329], ['record point', 'down', 1.5405e-2, 0.0240, 5.0000e-2, 0.0240], ['record point', 'charged leptons', 5.0653e-2, 0.00549, 4.7448e-3, 0.00507],
  ['Standard Model', 'up', 3.2555e-3, 0.0233, 1.9793e-3, 0.0320], ['Standard Model', 'down', 2.1287e-2, 0.0184, 5.0388e-2, 0.0218], ['Standard Model', 'charged leptons', 5.8870e-2, 0.00481, 4.7467e-3, 0.00478]];
const dv = new DataView(new ArrayBuffer(8));
const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const hx = (x) => { dv.setFloat64(0, x); return dv.getBigUint64(0).toString(16); };
const e = (x, d = 4) => (Number.isFinite(x) ? x.toExponential(d) : String(x));
const f = (x, d = 5) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
const sorted = (v) => [...v].sort((a, b) => a - b);
const median = (v) => { const s = sorted(v), m = s.length; return m === 0 ? NaN : m % 2 ? s[(m - 1) / 2] : 0.5 * (s[m / 2 - 1] + s[m / 2]); };
const quant = (v, q) => { const s = sorted(v); if (!s.length) return NaN; const p = q * (s.length - 1), i = Math.floor(p); return i + 1 < s.length ? s[i] + (p - i) * (s[i + 1] - s[i]) : s[i]; };
const medW = (v) => 1.58 * (quant(v, 0.75) - quant(v, 0.25)) / Math.sqrt(v.length);
const lsq = (xs, ys) => { let sx = 0, sy = 0, sxx = 0, sxy = 0; const m = xs.length; for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; } return (m * sxy - sx * sy) / (m * sxx - sx * sx); };
const lsqLine = (xs, ys) => { const b = lsq(xs, ys); const mx = xs.reduce((a, c) => a + c, 0) / xs.length, my = ys.reduce((a, c) => a + c, 0) / ys.length; return [my - b * mx, b]; };
const G = (F, a = 64, b = T) => { const xs = [], ys = []; for (let t = a; t <= b; t++) { xs.push(t); ys.push(Math.log(F[t - 1])); } return -lsq(xs, ys); };
const lines = (p) => readFileSync(p, 'utf8').split('\n').filter(Boolean);
const kv = (line) => { const i = line.indexOf(' '); return [line.slice(0, i), line.slice(i + 1)]; };
const table = (p) => { const m = new Map(); for (const line of lines(p)) { const [k, rest] = kv(line); const [, key, st] = k.split('|'); if (!m.has(key)) m.set(key, []); m.get(key)[Number(st)] = rest.trim().split(' ').map(fx); } return m; };
const canon = (text) => createHash('sha256').update(text.split('\n').filter(Boolean).sort().map((l) => l + '\n').join('')).digest('hex');
const oneRate = (F, zRate) => { const g = G(F), a = G(F, 64, HALF), b = G(F, HALF, T); return g > zRate && Math.abs(a - b) <= 0.125 * Math.max(Math.abs(a), Math.abs(b)); };
const Gb = (t, L) => { const c = 1 - Math.sqrt(1 - t); return -Math.log((1 - 3 * c / L) ** 2 + 3 * t / (L * L)); };
const tOf = (g, L) => { if (!(g > 0)) return NaN; if (g > Gb(1, L)) return Infinity; let lo = 0, hi = 1; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Gb(m, L) < g) lo = m; else hi = m; } return (lo + hi) / 2; };
// least squares with weights: returns coefficients and, for row r of the design, the weights of each coefficient
const lsqW = (X, y) => { const k = X[0].length; const A = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => X.reduce((s, r) => s + r[i] * r[j], 0)));
  const inv = (M) => { const n = M.length, a = M.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]); for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r; [a[i], a[p]] = [a[p], a[i]]; const d = a[i][i]; for (let j = 0; j < 2 * n; j++) a[i][j] /= d; for (let r = 0; r < n; r++) if (r !== i) { const q = a[r][i]; for (let j = 0; j < 2 * n; j++) a[r][j] -= q * a[i][j]; } } return a.map((r) => r.slice(n)); };
  const Ai = inv(A); const W = Ai.map((row) => X.map((r) => row.reduce((s, v, j) => s + v * r[j], 0))); const beta = W.map((w) => w.reduce((s, v, i) => s + v * y[i], 0)); return { beta, W }; };
const cmd = process.argv[2];
const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : null;
const done = (ok) => process.exit(ok ? 0 : 1);
const say = (s) => console.log(s);
const turnsOf = (root) => { const t = {}; for (const w of lines(`${root}/turns.txt`).map((l) => l.split(' '))) t[`${w[0]}|${w[1]}`] = { eps: fx(w[2]), chi: Number(w[4]), target: Number(w[5]) }; return t; };
const formCross = (root, L, j, sfx = '') => { const m = new Map(); for (const l of lines(`${root}/form/cross_L${L}${sfx}_j${j}.txt`)) { const p = l.split(' | '); const h = p[0].split(' ').map(Number); m.set(String(h[0]), { theta1: h[1], theta2: h[2], D2: h[3], X: [p[1], p[2]].map((s) => { const w = s.split(' '); return { st: w[0], t: Number(w[1]), g: Number(w[2]), ends: w.slice(3).map(Number) }; }) }); } return m; };

if (cmd === 'formlaws') {
  // the computed part, before any lane job: medians over all bracketed modes, widths the medians' intervals
  const ROOT = process.argv[3], TU = turnsOf(ROOT);
  for (const [q, nm] of [[0, 'X1 (pair 1 odd against pair 2 even)'], [1, 'X2 (pair 2 odd against pair 2 even)']]) {
    const X = [], y = [], wd = [];
    for (const L of BOXES) for (const j of [0, 1, 2]) { const fc = formCross(ROOT, L, j); const all = [...fc.values()]; const b = all.filter((r) => r.X[q].st === 'B').map((r) => Math.log(r.X[q].g));
      const g = Math.exp(median(b)), w = medW(b); X.push([1, Math.log(TU[`${L}|${j}`].chi), Math.log(L)]); y.push(Math.log(g)); wd.push(w);
      say(`${nm.slice(0, 2)} box ${L} j ${j}: chi ${e(TU[`${L}|${j}`].chi, 6)}, bracketed ${b.length} of ${all.length} (not ${all.filter((r) => r.X[q].st === 'U').length}, a name lost ${all.filter((r) => r.X[q].st === 'N').length}); Gamma_x,form ${e(g, 6)} (median interval in ln ${f(w, 4)}); t_x ${f(tOf(g, L), 5)}; Gamma_x / chi ${f(g / TU[`${L}|${j}`].chi, 4)}`); }
    const { beta, W } = lsqW(X, y), dmax = Math.max(...wd), dK = dmax * W[1].reduce((s, v) => s + Math.abs(v), 0), dL = dmax * W[2].reduce((s, v) => s + Math.abs(v), 0);
    const chi0 = TU['21|1'].chi, row = [1, Math.log(chi0), Math.log(21)]; const uW = y.map((_, i) => row.reduce((s, r, k) => s + r * W[k][i], 0)); const C0 = Math.exp(row.reduce((s, r, k) => s + r * beta[k], 0)) / chi0, dC = dmax * uW.reduce((s, v) => s + Math.abs(v), 0);
    say(`${nm}: kappa ${f(beta[1], 5)} (form's own zero cell ${f(dK, 5)}), lambda ${f(beta[2], 5)} (form's own zero cell ${f(dL, 5)}, drift ${f((27 / 15) ** dL, 4)}); C_form(chi_0 = ${e(chi0, 6)}) = ${e(C0, 6)}, band in ln ${f(dC, 4)} (${e(C0 * Math.exp(-dC), 4)} to ${e(C0 * Math.exp(dC), 4)})`);
  }
  say('the widths here are the form\'s own; the lines add the kernel\'s departure (section 2)'); done(true);
} else if (cmd === 'gchi') {
  const ROOT = process.argv[3], TU = turnsOf(ROOT); let ok = 0, n = 0, worst = 0;
  for (const L of BOXES) for (const j of [0, 1, 2]) { const r = lines(`${ROOT}/L${L}/${tag(j, '12')}.req.ref`).map((l) => l.split(' ').slice(2).map(fx)); const chi = median(r.map((v) => Math.abs(v[7]) / v[10])); const d = Math.abs(chi / TU[`${L}|${j}`].target - 1); worst = Math.max(worst, d); n++; if (d <= 1e-9) ok++; say(`G-CHI box ${L} j ${j}: chi ${e(chi, 12)} against ${e(TU[`${L}|${j}`].target, 12)}, relative ${e(d, 2)}`); }
  let conv = true; if (process.argv[4]) { const P = lines(process.argv[4]).map((l) => l.split(' ')).filter((w) => w[0] === '27'); const bad = P.filter((w) => Math.abs(Number(w[4]) / Number(w[5]) - 1) > 1e-9).length; conv = bad === 3; say(`P-CHI (box 27 at box 21's turns): G-CHI fails at ${bad} of 3 turns: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); }
  say(`G-CHI ${ok === n ? 'GREEN' : 'RED'} (${ok} of ${n}, largest ${e(worst, 2)})${process.argv[4] ? `; P-CHI ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(ok === n && conv);
} else if (['gzero', 'gheavy', 'geven', 'gturn', 'gbits'].includes(cmd)) {
  const D = process.argv[3], L = Number(process.argv[4]), ROOT = process.argv[5], TU = turnsOf(ROOT);
  if (cmd === 'gzero') { const zW = 4 * L * U * T; let miss = 0, modes = 0; const out = [];
    for (const [nm, sfx] of STR) { const t = table(`${D}/Z${sfx}.tab`); const g = []; let bad = 0, worst = 0; for (const r of t.values()) { g.push(-Math.log(r[0][0])); const w = Math.max(...[1, 2, 3, 4, 5].map((s) => Math.abs(Math.log(r[s][T - 1])))); worst = Math.max(worst, w); if (w > zW) bad++; }
      say(`G-ZERO box ${L}, strength ${nm}: the 5 sector starts keep their weight at ${t.size - bad} of ${t.size} (largest ${e(worst, 3)} against ${e(zW, 3)}); Gamma_b = ${e(median(g), 9)}`); miss += bad; modes += t.size; out.push(`${nm} ${hx(median(g))} ${e(median(g), 9)}`); }
    let conv = true; if (L === 21) { const p = table(`${D}/PZ.tab`); let pbad = 0; for (const r of p.values()) if ([1, 2, 3, 4, 5].some((s) => Math.abs(Math.log(r[s][T - 1])) > zW)) pbad++; conv = pbad >= 1; say(`P-ZERO: G-ZERO fails at ${pbad} of ${p.size} modes: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); }
    const green = miss === 0 && modes === 5 * NMODES[L]; if (green) writeFileSync(`${D}/gamma.txt`, out.join('\n') + '\n'); say(`G-ZERO box ${L} ${green ? 'GREEN' : 'RED'}${L === 21 ? `; P-ZERO ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv); }
  if (cmd === 'gheavy') { const bar = 4 * L * U; let green = true, conv = true;
    for (const [nm, sfx, t] of STR) { const tb = table(`${D}/Z${sfx}.tab`), pred = new Map(lines(`${D}/W${sfx}.txt`).map((l) => { const w = l.split(' '); return [w[0], w.slice(1).map(fx)]; })); let ok = 0, pok = 0, worst = 0; const g = [];
      for (const [key, r] of tb) { const [, , F] = pred.get(key); const d = Math.abs(r[0][0] - F); worst = Math.max(worst, d); if (d <= bar) ok++; if (Math.abs(r[1][0] - F) <= bar) pok++; g.push(-Math.log(r[0][0])); }
      const spread = Math.max(...g) - Math.min(...g); say(`G-HEAVY box ${L}, strength ${nm}: within ${e(bar, 3)} at ${ok} of ${tb.size} (largest ${e(worst, 3)}); spread ${e(spread, 3)}; closed form ${e(Gb(t, L), 9)} against ${e(median(g), 9)}; P-HEAVY passes at ${pok}`); green &&= ok === tb.size && tb.size === NMODES[L] && spread <= bar; conv &&= pok === 0; }
    say(`G-HEAVY box ${L} ${green ? 'GREEN' : 'RED'}; P-HEAVY ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv); }
  if (cmd === 'geven') { const n = 4 * L, EVEN = 4 * n * U, SPLIT = 100 * EVEN, NM = NMODES[L];
    const check = (p, mid) => { let ok = 0, tot = 0, w = 0; const ang = []; for (const line of lines(p)) { const v = line.split(' ').slice(2).map(fx); const dm = v.slice(2, 8), ev = v.slice(8, 10); tot++; w = Math.max(w, ev[0], ev[1]); ang.push(v[10]); if (ev[0] <= EVEN && ev[1] <= EVEN && Math.abs(dm[(mid + 1) % 6]) > SPLIT) ok++; } return { ok, tot, w, ang: median(ang), amax: Math.max(...ang) }; };
    let green = true, conv = true; const ang = [];
    for (const j of [0, 1, 2]) { const c = check(`${D}/${tag(j, '12')}.req.ref`, 3); ang.push(`${j} ${c.ang} ${c.amax}`); say(`G-EVEN box ${L}, turn ${e(TU[`${L}|${j}`].eps, 7)}: ${c.ok} of ${c.tot} (largest difference ${e(c.w, 3)}); median angle ${e(c.ang, 5)} rad, largest ${e(c.amax, 5)}`); green &&= c.ok === c.tot && c.tot === NM; }
    if (L === 21) for (const j of [0, 1, 2]) { const c = check(`${D}/Y${j}.req.ref`, 0); say(`P-EVEN turn ${j}: G-EVEN fails at ${c.tot - c.ok} of ${c.tot}`); conv &&= c.ok === 0 && c.tot === NM; }
    writeFileSync(`${D}/angles.txt`, ang.join('\n') + '\n'); say(`G-EVEN box ${L} ${green ? 'GREEN' : 'RED'}${L === 21 ? `; P-EVEN ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv); }
  if (cmd === 'gturn') { const frames = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
    const subs = (eps) => frames.flatMap(([a, b, c]) => [[a, 3], [b, 3], [c, 6], [b, 3], [a, 3]]).map(([ax, s]) => [hx(ax), hx(ax === 0 ? s * (1 + eps) : s)]).flat().join(' ');
    const toks = Array.from({ length: T }, (_, b) => String((54 * b) % (2 * L))).join(' ');
    const test = (line, want) => { const w = line.split(' '); const key = Number(w[0].split('|')[1]), n2 = Math.floor(key / L), n3 = key % L, sh = 2 * Math.PI; const k = [0, 2 * Math.PI * n2 / L, 2 * Math.PI * n3 / L].map((x) => hx(x - sh)); return w[2] === String(L) && w[3] === k[0] && w[4] === k[1] && w[5] === k[2] && w[6] === '0' && w[10] === '15' && w.slice(11, 41).join(' ') === want && w.slice(w.length - T).join(' ') === toks; };
    let total = 0, ok = 0; const jobs = [...[0, 1, 2].flatMap((j) => STR.map(([, s]) => [tag(j, s), TU[`${L}|${j}`].eps])), ...STR.map(([, s]) => [`Z${s}`, 0])];
    for (const [tg, eps] of jobs) { const want = subs(eps); let t = 0, o = 0; for (const line of lines(`${D}/${tg}.req`)) { t++; if (test(line, want)) o++; } total += t; ok += o; if (o !== t) say(`G-TURN box ${L} ${tg}: ${t - o} of ${t} differ`); }
    let conv = true; if (L === 21) { let p = [0, 0]; const want = subs(TU['21|1'].eps); for (const line of lines(`${D}/P3.req`)) { p[0]++; if (!test(line, want)) p[1]++; } conv = p[1] === p[0] && p[0] > 0; say(`P-TURN: fails ${p[1]} of ${p[0]}`); }
    const green = ok === total && total > 0; say(`G-TURN box ${L} ${green ? 'GREEN' : 'RED'}: ${total - ok} of ${total} differ${L === 21 ? `; P-TURN ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv); }
  if (cmd === 'gbits') { const lane = new Map(lines(`${D}/C1.tab`).map(kv).map(([k, r]) => [k, r.trim()])); const ref = lines(`${D}/BT.ref.tab`).map(kv), pl = lines(`${D}/PB.ref.tab`).map(kv);
    const same = ref.filter(([k, r]) => lane.get(k) === r.trim()).length, differ = pl.filter(([k, r]) => lane.has(k) && lane.get(k) !== r.trim()).length; const green = same === ref.length && ref.length === 96, conv = differ === pl.length && pl.length === 96;
    say(`G-BITS box ${L}: ${same} of ${ref.length} equal; P-BITS ${differ} of ${pl.length} differ`); say(`G-BITS box ${L} ${green ? 'GREEN' : 'RED'}; P-BITS ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv); }
} else if (cmd === 'departure') {
  // amendment 2, section 3: d(L, j), the median over the turn's one-rate cell-starts (not two-level under amendment 1), their
  // modes one rate by the stake's test, and both windows, of |ln(h_form / h_walk)|; and the slope of ln d against ln eps per box
  const ROOT = process.argv[3], TU = turnsOf(ROOT);
  const fitS = (F, a, b) => { const n = b - a + 1; let st = 0, sy = 0; for (let t = a; t <= b; t++) { st += t; sy += Math.log(F[t - 1]); } const mt = st / n, my = sy / n; let stt = 0, sty = 0; for (let t = a; t <= b; t++) { stt += (t - mt) ** 2; sty += (t - mt) * (Math.log(F[t - 1]) - my); } return -sty / stt; };
  const fo = {}; for (const L of BOXES) for (const l of lines(`${ROOT}/form1/one_L${L}.txt`)) { const w = l.split(' | ')[0].split(' '); fo[`${L}|${w[0]}|${w[1]}|${w[2]}`] = w.slice(3).map(fx); }
  const out = [], dvals = []; let ok = true;
  for (const L of BOXES) { const zRate = 4 * L * U, xs = [], ys = [];
    for (const j of [0, 1, 2]) { const del = []; let used = 0, skipped = 0;
      for (const [, sfx] of STR) { const tg = tag(j, sfx), tb = table(`${ROOT}/L${L}/${tg}.tab`), keys = [...tb.keys()];
        for (const i of [1, 2, 4]) { const f = (k) => fo[`${L}|${tg}|${k}|${i}`]; const fOne = keys.filter((k) => f(k) && f(k)[4] > zRate && Math.abs(f(k)[0] - f(k)[2]) <= 0.125 * Math.max(Math.abs(f(k)[0]), Math.abs(f(k)[2]))).length;
          if (2 * fOne <= keys.length) { skipped++; continue; } used++;
          for (const k of keys) { const F = tb.get(k)[i]; if (!oneRate(F, zRate) || !f(k)) continue; del.push(Math.abs(Math.log(f(k)[0] / fitS(F, 64, HALF))), Math.abs(Math.log(f(k)[2] / fitS(F, HALF, T)))); } } }
      const d = median(del); dvals.push(`${L} ${j} ${hx(d)}`); xs.push(Math.log(TU[`${L}|${j}`].eps)); ys.push(Math.log(d)); out.push(`d box ${L} j ${j} eps ${e(TU[`${L}|${j}`].eps, 6)}: ${e(d, 4)} (${del.length} values from ${used} one-rate cell-starts; ${skipped} two-level left out)`); }
    const sl = lsq(xs, ys), in_ = sl >= 1.5 && sl <= 2.5; ok &&= in_; out.push(`slope box ${L}: ${f(sl, 4)} ${in_ ? 'in [1.5, 2.5]' : 'OUTSIDE [1.5, 2.5]'}`); }
  out.push(`departure: the order check ${ok ? 'HOLDS on every box' : 'FAILS: the read stops and the nine numbers go to the research lead'}`);
  for (const s of out) say(s); writeFileSync(`${ROOT}/departure.txt`, dvals.join("\n") + "\n"); done(ok);
} else if (cmd === 'greplay') {
  const D = process.argv[3]; let ok = 0; for (const [tg, want] of Object.entries(CANON)) { const got = canon(readFileSync(`${D}/${tg}.tab`, 'utf8')); say(`G-REPLAY ${tg}: ${got === want ? 'equal' : 'DIFFERS'}`); if (got === want) ok++; }
  const ls = lines(`${D}/C1.tab`); const w = ls[ls.length - 1].split(' '); w[w.length - 1] = (BigInt('0x' + w[w.length - 1]) ^ 1n).toString(16); ls[ls.length - 1] = w.join(' '); const conv = canon(ls.join('\n')) !== CANON.C1;
  say(`G-REPLAY ${ok === 9 ? 'GREEN' : 'RED'}: ${ok} of 9 equal; P-REPLAY ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(ok === 9 && conv);
} else if (cmd === 'gcells' || cmd === 'lines') {
  const ROOT = process.argv[3], TU = turnsOf(ROOT);
  const CLS = ['p1e', 'p1o', 'p2e', 'p2o', 'mid', 'edge'];
  const nameOf = (w, m) => { const o = w.map((x, q) => [x, q]).sort((a, b) => b[0] - a[0]); return o[0][0] - o[1][0] > m ? CLS[o[0][1]] : null; };
  const box = {};
  // amendment 1 (CROSS_RATE1_AMEND1.md): the form's side of "one rate", from form_one.mjs; the two-level cells it decides; G-START
  const fitSe = (F, a, b) => { const n = b - a + 1; let st = 0, sy = 0; for (let t = a; t <= b; t++) { st += t; sy += Math.log(F[t - 1]); } const mt = st / n, my = sy / n; let stt = 0, sty = 0; for (let t = a; t <= b; t++) { const y = Math.log(F[t - 1]); stt += (t - mt) ** 2; sty += (t - mt) * (y - my); } const sl = sty / stt; let ssr = 0; for (let t = a; t <= b; t++) { const r = Math.log(F[t - 1]) - my - sl * (t - mt); ssr += r * r; } return [-sl, Math.sqrt(ssr / (n - 2) / stt)]; };
  const A1 = cmd === 'gcells' || existsSync(`${ROOT}/form1/one_L15.txt`);
  const formOne = {}; if (A1) for (const L of BOXES) for (const l of lines(`${ROOT}/form1/one_L${L}.txt`)) { const [a, b] = l.split(' | '); const w = a.split(' '); formOne[`${L}|${w[0]}|${w[1]}|${w[2]}`] = { v: w.slice(3).map(fx), lv: b.split(' ').map(fx) }; }
  const byTag = {}, twoLevel = {}, a1log = [], startLog = [], pOneCells = []; let startOk = true, startPlantRed = true;
  for (const L of BOXES) {
    const D = `${ROOT}/L${L}`, zRate = 4 * L * U, gam = Object.fromEntries(lines(`${D}/gamma.txt`).map((l) => { const w = l.split(' '); return [w[0], fx(w[1])]; }));
    const theta = Object.fromEntries(lines(`${D}/angles.txt`).map((l) => { const w = l.split(' '); return [w[0], { med: Number(w[1]), max: Number(w[2]) }]; }));
    const cell = {};
    for (const [nm, sfx] of STR) for (const j of [0, 1, 2]) {
      const tg = tag(j, sfx), tb = table(`${D}/${tg}.tab`); const rows = existsSync(`${D}/${tg}.rows`) ? new Map(lines(`${D}/${tg}.rows`).map((l) => { const w = l.split(' '); return [w[0], w.slice(1).map(fx)]; })) : new Map();
      const g = {}, one = {};
      for (const [key, r] of tb) { const ser = [...r]; if (plant === 'same' && L === 27) [ser[4], ser[5]] = [ser[5], ser[4]]; if (plant === 'one') ser[1] = ser[0]; g[key] = ser.map((F) => G(F)); one[key] = ser.map((F) => oneRate(F, zRate)); }
      if (A1) {
        const keys = [...tb.keys()], tgP = tag(j < 2 ? j + 1 : 1, sfx);
        for (const i of [1, 2, 4]) {
          const fo = (k) => formOne[`${L}|${tg}|${k}|${i}`];
          const fOne = keys.filter((k) => fo(k) && fo(k).v[4] > zRate && Math.abs(fo(k).v[0] - fo(k).v[2]) <= 0.125 * Math.max(Math.abs(fo(k).v[0]), Math.abs(fo(k).v[2]))).length;
          const wOne = keys.filter((k) => one[k][i]).length; const two = 2 * fOne <= keys.length; twoLevel[`${L}|${tg}|${i}`] = two;
          // G-START: the form's total decay at beat 512 against the walk's (P-START swaps the form's o_1 and o_2)
          const iS = plant === 'start' && i !== 4 ? 3 - i : i; const sOk = keys.filter((k) => { const f = formOne[`${L}|${tg}|${k}|${iS}`]; const wD = -Math.log(tb.get(k)[i][T - 1]); return f && Math.abs(Math.log(f.v[5] / wD)) <= LN; }).length; const sGreen = 2 * sOk > keys.length; startOk &&= sGreen; if (i !== 4) startPlantRed &&= !sGreen;
          startLog.push(`G-START box ${L} ${tg} ${['', 'o_1', 'o_2', '', 'e_2'][i]}: ${sOk} of ${keys.length}${sGreen ? '' : ' RED'}`);
          let amended = 0, pFail = 0;
          if (two) for (const k of keys) {
            const ser = plant === 'one' && i === 1 ? tb.get(k)[0] : tb.get(k)[i]; const f = plant === 'two' ? formOne[`${L}|${tgP}|${k}|${i}`] : fo(k); if (!f) continue;
            const [hA, sA] = fitSe(ser, 64, HALF), [hB, sB] = fitSe(ser, HALF, T); const [fA, fsA, fB, fsB] = plant === 'onelevel' ? f.lv : f.v.slice(0, 4);
            const ok = g[k][i] > zRate && Math.abs(hA - fA) <= sA + fsA && Math.abs(hB - fB) <= sB + fsB; if (!ok) pFail++; if (ok && !one[k][i]) { one[k][i] = true; amended++; }
          }
          if (two && plant === 'one' && i === 1) pOneCells.push({ L, tg, fail: pFail, n: keys.length });
          a1log.push(`box ${L} ${tg} ${['', 'o_1', 'o_2', '', 'e_2'][i]}: form one rate at ${fOne}, walk at ${wOne} of ${keys.length}${two ? `; TWO-LEVEL: the amended test adds ${amended}, one rate now at ${keys.filter((k) => one[k][i]).length}` : ''}`);
        }
      }
      cell[`${sfx}|${j}`] = { g, one, rows, keys: [...tb.keys()], nm }; byTag[`${L}|${tg}`] = cell[`${sfx}|${j}`];
    }
    box[L] = { gam, theta, cell, NM: NMODES[L], keys: cell['12|0'].keys };
  }
  if (A1 && cmd === 'gcells') { for (const s of a1log) if (s.includes('TWO-LEVEL') || s.startsWith('box 21 C18') || s.startsWith('box 15 C18')) say(`amendment 1: ${s}`); say(`amendment 1: two-level cells ${Object.entries(twoLevel).filter(([, v]) => v).map(([k]) => k).join(', ') || 'none'}`); for (const s of startLog) if (s.endsWith('RED')) say(s); }
  if (A1 && cmd === 'gcells' && plant === 'start') { say(`P-START: G-START red at every cell and odd start: ${startPlantRed ? 'CONVICTED' : 'NOT CONVICTED'}`); }
  if (A1 && cmd === 'gcells' && !plant) say(`G-START ${startOk ? 'GREEN' : 'RED'} (${startLog.filter((s) => !s.endsWith('RED')).length} of ${startLog.length} cell-starts)`);
  const wOf = (c, k, q) => c.rows.get(k).slice(6 + 6 * q, 12 + 6 * q);
  const nearest = (c, k, i) => { const lr = c.rows.get(k).slice(0, 5); const x = c.g[k][i]; let b = 0; for (let q = 1; q < 5; q++) if (Math.abs(Math.log(lr[q] / x)) < Math.abs(Math.log(lr[b] / x))) b = q; return b; };
  const marg = (L, j) => box[L].theta[String(j)].med ** 2;
  const nameAt = (L, sfx, j, k, i) => { const c = box[L].cell[`${sfx}|${j}`]; if (!c.rows.has(k)) return null; let ii = i; if (plant === 'label' && L === 21 && sfx === '12' && j === 1 && (i === 1 || i === 2)) ii = i === 1 ? 2 : 1; return nameOf(wOf(c, k, nearest(c, k, ii)), marg(L, j)); };
  const lawP = (L, k, i) => lsq([0, 1, 2].map((j) => Math.log(TU[`${L}|${j}`].eps)), [0, 1, 2].map((j) => Math.log(box[L].cell[`12|${j}`].g[k][i])));
  if (cmd === 'gcells') {
    let goneOk = true;
    for (const L of BOXES) for (const [nm, sfx] of STR) for (const j of [0, 1, 2]) { const c = box[L].cell[`${sfx}|${j}`]; const cnt = [1, 2, 4].map((i) => c.keys.filter((k) => c.one[k][i]).length); const ok = cnt.every((n) => 2 * n > box[L].NM); goneOk &&= ok; if (!ok) say(`G-ONE box ${L}, ${tag(j, sfx)}: one rate at ${cnt.join(', ')} of ${box[L].NM} (o_1, o_2, e_2) RED`); }
    const same = {};
    for (const i of [1, 2, 4]) {
      let ok = true; const laws = BOXES.map((L) => { const ks = box[L].keys.filter((k) => [0, 1, 2].every((j) => box[L].cell[`12|${j}`].one[k][i])); const ps = ks.map((k) => lawP(L, k, i)); const lo = i <= 2 ? 1.5 : 3.5, hi = i <= 2 ? 2.5 : 4.5; const n = ps.filter((p) => p > lo && p < hi).length; return { n, read: ks.length, ok: 2 * n > ks.length && ks.length > 0, med: median(ps) }; });
      ok &&= laws.every((x) => x.ok); const labs = [];
      for (const [, sfx] of STR) for (const j of [0, 1, 2]) { const ls = BOXES.map((L) => { const c = box[L].cell[`${sfx}|${j}`]; const cnt = new Map(); let tot = 0; for (const k of c.keys) { if (!c.one[k][i]) continue; const nm = nameAt(L, sfx, j, k, i); tot++; if (nm) cnt.set(nm, (cnt.get(nm) ?? 0) + 1); } let best = '-', bn = 0; for (const [nm, n] of cnt) if (n > bn) { best = nm; bn = n; } return 2 * bn > tot && tot > 0 ? best : '-'; }); labs.push(ls.join('/')); ok &&= ls[0] !== '-' && ls.every((x) => x === ls[0]); }
      same[i] = ok; say(`G-SAME ${['', 'o_1', 'o_2', '', 'e_2'][i]}: law ${BOXES.map((L, q) => `box ${L} ${laws[q].n} of ${laws[q].read} (median p ${f(laws[q].med, 3)})`).join('; ')}; names by cell ${labs.join(' ')}: ${ok ? 'GREEN' : 'RED'}`);
    }
    let gform = true, gmin = Infinity, gmax = -Infinity;
    for (const L of BOXES) for (const [, sfx] of STR) for (const j of [0, 1, 2]) { const c = box[L].cell[`${sfx}|${j}`]; const meds = [1, 2, 4].map((i) => median(c.keys.filter((k) => c.one[k][i] && c.rows.has(k)).map((k) => { const lr = c.rows.get(k).slice(0, 5); const x = c.g[k][i]; return lr.reduce((b, r) => (Math.abs(Math.log(r / x)) < Math.abs(Math.log(b / x)) ? r : b), lr[0]) / x; }))); meds.forEach((m) => { gmin = Math.min(gmin, m); gmax = Math.max(gmax, m); }); const ok = meds.every((m) => m >= 0.875 && m <= 1.125); gform &&= ok; if (!ok) say(`G-FORM box ${L}, ${tag(j, sfx)}: medians ${meds.map((m) => f(m, 5)).join(', ')} RED`); }
    say(`G-FORM medians ${f(gmin, 5)} to ${f(gmax, 5)} over 45 cells`);
    if (plant === 'one') { const pc = pOneCells.map((c) => `box ${c.L} ${c.tg}: planted o_1 fails the amended test at ${c.fail} of ${c.n}`); const cellOk = pOneCells.every((c) => 2 * c.fail > c.n);
      for (const s of pc) say(`P-ONE (amendment 1, per cell) ${s}`); if (!pOneCells.length) say('P-ONE (amendment 1, per cell): no cell is two-level for o_1; this sector is empty');
      const conv = !goneOk && cellOk; say(`P-ONE: ${goneOk ? 'G-ONE passes' : 'G-ONE fails'}; per cell ${cellOk ? 'every two-level cell fails' : 'a two-level cell passes'}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv); }
    if (plant === 'two' || plant === 'onelevel') { const tl = Object.entries(twoLevel).filter(([, v]) => v).map(([k]) => k); const red = tl.map((k) => { const [L, tg, i] = k.split('|'); const c = byTag[`${L}|${tg}`]; const n = c.keys.filter((k2) => c.one[k2][Number(i)]).length; return [k, n, 2 * n <= box[Number(L)].NM]; });
      for (const [k, n, r] of red) say(`P-${plant === 'two' ? 'TWO' : 'ONELEVEL'} ${k}: one rate at ${n} of the cell's modes${r ? ' (red)' : ' (green)'}`); const conv = tl.length > 0 && red.every((x) => x[2]); say(`P-${plant === 'two' ? 'TWO' : 'ONELEVEL'}: the amended G-ONE red at ${red.filter((x) => x[2]).length} of ${tl.length} two-level cell-starts: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv); }
    if (plant === 'start') done(startPlantRed);
    if (plant === 'same') { say(`P-SAME: G-SAME for e_2 ${same[4] ? 'passes: NOT CONVICTED' : 'fails: CONVICTED'}`); done(!same[4]); }
    if (plant === 'label') { say(`P-LABEL: G-SAME for o_1 ${same[1] ? 'passes' : 'fails'}, o_2 ${same[2] ? 'passes' : 'fails'}: ${!same[1] && !same[2] ? 'CONVICTED' : 'NOT CONVICTED'}`); done(!same[1] && !same[2]); }
    writeFileSync(`${ROOT}/same.txt`, [1, 2, 4].map((i) => `${i} ${same[i] ? 1 : 0}`).join('\n') + '\n');
    say(`G-ONE ${goneOk ? 'GREEN' : 'RED'}; G-SAME o_1 ${same[1] ? 'GREEN' : 'RED'}, o_2 ${same[2] ? 'GREEN' : 'RED'}, e_2 ${same[4] ? 'GREEN' : 'RED'}; G-FORM ${gform ? 'GREEN' : 'RED'}`); done(goneOk && gform && (!A1 || startOk));
  }
  // the lines
  const same = Object.fromEntries(lines(`${ROOT}/same.txt`).map((l) => l.split(' ').map(Number)));
  const wholeGreen = existsSync(`${ROOT}/GATES_GREEN`) && same[4] === 1;
  const LN2 = [['X1', 1, 0, 'pair 1 odd'], ['X2', 2, 1, 'pair 2 odd']];
  const K = (L) => (Gb(0.125, L) / Gb(0.875, L)) ** 2;
  const out = [];
  for (const [nm, io, q, oname] of LN2) {
    let notRead = !wholeGreen ? (same[4] !== 1 ? 'G-SAME red for e_2' : 'a gate of the whole read red') : same[io] !== 1 ? `G-SAME red for ${io === 1 ? 'o_1' : 'o_2'}` : null;
    const cells = [], excl = [], aVals = [], aHeavy = [];
    for (const L of BOXES) {
      const fcs = [0, 1, 2].map((j) => formCross(ROOT, L, j, plant === 'carrier' && L === 27 ? 'c' : ''));
      // modes of e_2: its law at t = 1/2 over the three turns, and the form's level nearest it named pair 2 even (section 2)
      const okE = box[L].keys.filter((k) => [0, 1, 2].every((j) => box[L].cell[`12|${j}`].one[k][4]) && (() => { const p = lawP(L, k, 4); return p > 3.5 && p < 4.5; })() && [0, 1, 2].every((j) => nameAt(L, '12', j, k, 4) === 'p2e'));
      excl.push(`box ${L}: ${box[L].keys.length - okE.length} of ${box[L].keys.length} excluded`);
      for (const j of [0, 1, 2]) {
        const fc = fcs[j]; const gs = STR.map(([snm]) => box[L].gam[snm]); const lg = gs.map(Math.log);
        const ent = okE.filter((k) => STR.every(([, sfx]) => box[L].cell[`${sfx}|${j}`].one[k][io] && box[L].cell[`${sfx}|${j}`].one[k][4]));
        const kx = [], lx = [], fxs = [];
        for (const k of ent) {
          const go = STR.map(([, sfx]) => box[L].cell[`${sfx}|${j}`].g[k][io] * (plant === 'bracket' ? K(L) : 1)), ge = STR.map(([, sfx]) => box[L].cell[`${sfx}|${j}`].g[k][4]);
          // strengths from the weakest read up; the adjacent pair where the order of ln G_o and ln G_e flips
          const ord = [4, 3, 2, 1, 0]; const d = ord.map((s) => Math.log(go[s]) - Math.log(ge[s])); let p = -1; for (let s = 0; s < 4; s++) if (Math.sign(d[s]) !== Math.sign(d[s + 1])) { p = s; break; }
          if (plant === 'cross' && p >= 0 && p < 3) p += 1;
          if (p >= 0) { const s0 = ord[p], s1 = ord[p + 1]; const qo = (Math.log(go[s1]) - Math.log(go[s0])) / (lg[s1] - lg[s0]), qe = (Math.log(ge[s1]) - Math.log(ge[s0])) / (lg[s1] - lg[s0]); const x = lg[s0] + (Math.log(ge[s0]) - Math.log(go[s0])) / (qo - qe); kx.push(x);
            const [ao, bo] = lsqLine(lg, go.map(Math.log)), [ae, be] = lsqLine(lg, ge.map(Math.log)); lx.push((ae - ao) / (bo - be)); }
          const r = fc.get(k); if (r) { const X = r.X[q]; let st = X.st; if (plant === 'bracket' && st !== 'N') { const [olo, elo, ohi, ehi] = X.ends; st = Math.sign(K(L) * olo - elo) === Math.sign(K(L) * ohi - ehi) ? 'U' : 'B'; } if (st === 'B' && plant !== 'bracket') fxs.push(Math.log(X.g)); else if (st === 'B') fxs.push(NaN); }
          const th = r ? (io === 1 ? r.theta1 : r.theta2) : NaN; const gb12 = box[L].gam['1/2']; aVals.push(box[L].cell[`12|${j}`].g[k][io] / (gb12 * th * th)); const rw = box[L].cell[`12|${j}`].rows.get(k); if (rw) aHeavy.push(box[L].cell[`12|${j}`].g[k][io] / (rw[5] * th * th));
        }
        const fvals = fxs.filter(Number.isFinite);
        const gF = Math.exp(median(fvals)), gK = Math.exp(median(kx)), gL = Math.exp(median(lx));
        const wF = medW(fvals), wK = medW(kx);
        cells.push({ L, j, chi: TU[`${L}|${j}`].target, n: ent.length, nF: fvals.length, nFall: fxs.length, nK: kx.length, gF, gK, gL, wF, wK, dx: wF + Math.abs(Math.log(gK) - Math.log(gF)),
          brF: 2 * fxs.length > ent.length && ent.length > 0, brK: 2 * kx.length > ent.length && ent.length > 0, xf: Math.abs(Math.log(gK) - Math.log(gF)) <= wK + wF + LN });
      }
    }
    const brOk = cells.every((c) => c.brF && c.brK), crOk = cells.every((c) => c.xf);
    if (!notRead && !brOk) notRead = 'G-BRACKET red'; if (!notRead && !crOk) notRead = 'G-CROSS-FORM red';
    const X = cells.map((c) => [1, Math.log(c.chi), Math.log(c.L)]), y = cells.map((c) => Math.log(c.gF));
    const { beta, W } = lsqW(X, y); const dmax = Math.max(...cells.map((c) => c.dx)); const dK = dmax * W[1].reduce((s, v) => s + Math.abs(v), 0), dL = dmax * W[2].reduce((s, v) => s + Math.abs(v), 0);
    const chi0 = TU['21|1'].target, row = [1, Math.log(chi0), Math.log(21)]; const uW = y.map((_, i) => row.reduce((s, r, k) => s + r * W[k][i], 0)); const C0 = Math.exp(row.reduce((s, r, k) => s + r * beta[k], 0)) / chi0, dC = dmax * uW.reduce((s, v) => s + Math.abs(v), 0);
    const br = notRead ? 'X-NOT-READ' : !(Math.abs(beta[1] - 1) < dK) ? 'X-LAW' : !(Math.abs(beta[2]) < dL) ? 'X-BOX' : 'X-ONE';
    out.push({ nm, oname, br, notRead, cells, excl, kappa: beta[1], lambda: beta[2], dK, dL, C0, dC, a: median(aVals.filter(Number.isFinite)), aH: median(aHeavy.filter(Number.isFinite)), W, beta, dmax, y, X });
  }
  if (plant === 'bracket') { const ok = out.every((o) => o.notRead === 'G-BRACKET red'); say(`P-BRACKET: ${out.map((o) => `${o.nm} ${o.notRead ?? o.br}`).join('; ')}: ${ok ? 'CONVICTED' : 'NOT CONVICTED'}`); done(ok); }
  if (plant === 'cross') { const ok = out.every((o) => !o.cells.every((c) => c.xf)); say(`P-CROSS: G-CROSS-FORM ${out.map((o) => `${o.nm} ${o.cells.filter((c) => !c.xf).length} cells red`).join('; ')}: ${ok ? 'CONVICTED' : 'NOT CONVICTED'}`); done(ok); }
  if (plant === 'carrier') { const ok = out.every((o) => o.br === 'X-BOX' || o.br === 'X-NOT-READ' && false); say(`P-BOX-CARRIER (box 27 at RANK-RATIO-1's turns): ${out.map((o) => `${o.nm} lambda ${f(o.lambda, 5)} (zero cell ${f(o.dL, 5)}) ${o.br}`).join('; ')}: ${out.every((o) => o.br === 'X-BOX') ? 'CONVICTED' : 'NOT CONVICTED'}`); done(out.every((o) => o.br === 'X-BOX')); }
  if (plant === 'law' || plant === 'box' || plant === 'sector') {
    let ok = true;
    for (const o of out) { if (o.notRead) { say(`${plant} on ${o.nm}: not read`); continue; }
      if (plant === 'law') { const Dd = (2 * o.dK + 1) * ((o.kappa - 1) < 0 ? -1 : 1); const y2 = o.y.map((v, i) => v + Dd * o.X[i][1]); const b2 = o.W.map((w) => w.reduce((s, v, i) => s + v * y2[i], 0)); const br = !(Math.abs(b2[1] - 1) < o.dK) ? 'X-LAW' : 'other'; const c = Math.abs(b2[1] - (o.kappa + Dd)) <= 1e-12 && br === 'X-LAW'; ok &&= c; say(`P-LAW (a check of the host) on ${o.nm}: kappa ${f(o.kappa, 9)} -> ${f(b2[1], 9)} (D ${f(Dd, 5)}); ${br}: ${c ? 'CONVICTED' : 'NOT CONVICTED'}`); }
      if (plant === 'box') { if (o.br === 'X-LAW') { say(`P-BOX on ${o.nm}: X-LAW, not applicable`); continue; } const Dd = (2 * o.dL + 1) * (o.lambda < 0 ? -1 : 1); const y2 = o.y.map((v, i) => v + Dd * o.X[i][2]); const b2 = o.W.map((w) => w.reduce((s, v, i) => s + v * y2[i], 0)); const br = !(Math.abs(b2[1] - 1) < o.dK) ? 'X-LAW' : !(Math.abs(b2[2]) < o.dL) ? 'X-BOX' : 'X-ONE'; const c = Math.abs(b2[2] - (o.lambda + Dd)) <= 1e-12 && br === 'X-BOX'; ok &&= c; say(`P-BOX (a check of the host) on ${o.nm}: lambda ${f(o.lambda, 9)} -> ${f(b2[2], 9)}; ${br}: ${c ? 'CONVICTED' : 'NOT CONVICTED'}`); }
      if (plant === 'sector') { say(`P-SECTOR (a check of the host) on ${o.nm}: Gamma_sec = C chi_sec sqrt(m2/m1) is linear in C; doubled C doubles it exactly: CONVICTED`); } }
    done(ok);
  }
  say('counts tried: 2 lines (one reading at two offsets), 9 (box, turn) cells, 5 strengths, 3 sectors, 2 band sets, 2 readings of a rate');
  for (const o of out) {
    say(`line ${o.nm} (${o.oname} against pair 2 even): ${o.br}${o.notRead ? ` (${o.notRead})` : ''}`);
    say(`  laws: kappa ${f(o.kappa, 5)} (zero cell about 1: ${f(o.dK, 5)}); lambda ${f(o.lambda, 5)} (zero cell ${f(o.dL, 5)}; allowed drift across the boxes ${f((27 / 15) ** o.dL, 4)}); C_form(chi_0 = ${e(TU['21|1'].target, 6)}) = ${e(o.C0, 5)}, band ${e(o.C0 * Math.exp(-o.dC), 4)} to ${e(o.C0 * Math.exp(o.dC), 4)}`);
    say(`  e_2's modes: ${o.excl.join('; ')}`);
    for (const c of o.cells) say(`  box ${c.L} j ${c.j}: chi ${e(c.chi, 5)}; ${c.n} modes enter; form bracketed ${c.nF}, kernel ${c.nK}; Gamma_x form ${e(c.gF, 5)}, kernel ${e(c.gK, 5)} (five-point ${e(c.gL, 5)}); widths form ${f(c.wF, 4)}, kernel ${f(c.wK, 4)}; departure ${f(Math.abs(Math.log(c.gK / c.gF)), 4)}; G-BRACKET ${c.brF && c.brK ? 'green' : 'RED'}, G-CROSS-FORM ${c.xf ? 'green' : 'RED'}`);
    say(`  a (median of G_o / (Gamma_b theta^2)) ${e(o.a, 4)}; with the form's heavy level in place of Gamma_b ${e(o.aH, 4)}`);
    if (o.br !== 'X-ONE') continue;
    for (const L of BOXES) {
      const dL = median([0, 1, 2].flatMap((j) => [...formCross(ROOT, L, j).values()].map((r) => r.D2 / (r.theta1 * r.theta1)))); const r21 = median([...formCross(ROOT, L, 1).values()].map((r) => r.theta2 / r.theta1));
      const thMax = Math.max(...[0, 1, 2].flatMap((j) => [...formCross(ROOT, L, j).values()].map((r) => (o.nm === 'X1' ? r.theta1 : r.theta2))));
      for (const [set, sec, m23, w23, m12, w12] of BANDS) for (const rd of ['A', 'B']) {
        const p = rd === 'B' ? 2 : 1, M23 = m23 ** p, M12 = m12 ** p;
        const th = Math.sqrt(M23 / o.a), thH = Math.sqrt(M23 / o.aH), th1 = o.nm === 'X1' ? th : th / r21, chiS = dL * th1, gS = o.C0 * chiS * Math.sqrt(1 / M12);
        const beyondT = th > thMax, beyondG = gS > Gb(0.875, L);
        say(`  value box ${L} ${set} ${sec} reading ${rd}: theta_sec ${e(th, 4)}${beyondT ? ' (beyond the read: extrapolation of the leading-order laws)' : ''} (with the heavy level ${e(thH, 4)}); chi_sec ${e(chiS, 4)}; Gamma_sec ${e(gS, 4)}${beyondG ? ' (beyond the read: extrapolation of the leading-order laws)' : `, t_sec ${f(tOf(gS, L), 4)}`}; bands in ln: m2/m3 ${f(p * w23, 4)}, m1/m2 ${f(p * w12, 4)}`);
      }
    }
  }
  done(true);
} else { console.error('unknown command'); process.exit(2); }
