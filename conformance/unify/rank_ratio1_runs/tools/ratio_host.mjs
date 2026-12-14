// RANK-RATIO-1 (conformance/unify/RANK_RATIO1_STAKE.md): the host's gates, plants and lines. Built on MIRROR-1's host
// (conformance/unify/mirror1_run/tools/mirror_host.mjs). Every read is of tables the driver wrote; this host runs nothing.
//   node ratio_host.mjs gcount <log>                 G-COUNT and P-COUNT, from the referee's printed counts
//   node ratio_host.mjs gzero <dir> <L>              G-ZERO (and P-ZERO on the box of 21); writes <dir>/gamma.txt
//   node ratio_host.mjs gheavy <dir> <L>             G-HEAVY and P-HEAVY
//   node ratio_host.mjs geven <dir> <L>              G-EVEN (and P-EVEN on the box of 21)
//   node ratio_host.mjs gturn <dir> <L>              G-TURN (and P-TURN on the box of 21)
//   node ratio_host.mjs gbits <dir> <L>              G-BITS and P-BITS
//   node ratio_host.mjs greplay <dir21>              G-REPLAY and P-REPLAY
//   node ratio_host.mjs gpin <log>                   G-FORM-PIN and P-FORM-PIN, from the digests the driver printed
//   node ratio_host.mjs gcells <root>                G-ONE, P-ONE, G-SAME, P-SAME, G-FORM, P-FORM
//   node ratio_host.mjs lines <root> [--plant tau|rho|sigma|cross]   the eight lines, or one line plant on all of them
//   node ratio_host.mjs canon <dir>                  the canonical digest of every table in <dir>, for the second read
// <root> holds L15, L21, L27. exit 0: green with its plants convicted, or the lines printed; 1 otherwise.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const U = 2 ** -52, T = 512, HALF = 288;
const BOXES = [15, 21, 27];
const NMODES = { 9: 0, 15: 72, 18: 0, 21: 108, 27: 108 };
const STR = [['3/4', '34', 0.75], ['1/2', '12', 0.5], ['1/4', '14', 0.25]];
const turns = (L) => [0, 1, 2].map((j) => (21 * 2 ** j) / (1024 * L));
// the cell's tag: MIRROR-1's names where MIRROR-1 ran the cell, the same names on every box
const tag = (j, sfx) => (sfx === '12' ? `C${j}` : j === 1 ? `C${sfx}` : `C${j}x${sfx}`);
const PHI = 1.125 ** 3, LNPHI = Math.log(PHI);
const D_TAU = LNPHI / Math.log(2), D_RHO = 0.54803, D_SIGMA = 1.39079; // section 2, fixed at the freeze
const NAMES = ['b', 'o_1', 'o_2', 'e_1', 'e_2', 'e_3'];
const LINES = [['E3O2', 5, 2], ['E3O1', 5, 1], ['E2O2', 4, 2], ['E2O1', 4, 1]];
// the measured R (section 2): [set, sector, lo, hi] for reading A; reading B squares the edges
const BANDS = [
  ['record point', 'up', 0.70630, 0.78462], ['record point', 'down', 3.1110, 3.3805], ['record point', 'charged leptons', 0.092827, 0.094519],
  ['Standard Model', 'up', 0.57806, 0.63792], ['Standard Model', 'down', 2.2818, 2.4523], ['Standard Model', 'charged leptons', 0.079960, 0.081299],
];
const CANON = {
  C0: 'c84823b67a0b77e7f0ac49a074352eddc177c67628db679190094a50fef694cf', C1: 'aa3f613c63ec8e8717b2599afab5d9c305638b9567194d896f9a213ebc7623bc',
  C2: '8f8d0064b370eff31b3f297dac735bb60a1ca21d4edb600469f5fb87ce2f363f', C34: '51d6177791c94a5b82035a80e912b2e8775389805cbff54b7abab58804be1c50',
  C14: '7e227a23e86857bb483728b08d0a054c39193f4e498e4b53644674887bd2d129',
};
const dv = new DataView(new ArrayBuffer(8));
const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const hx = (x) => { dv.setFloat64(0, x); return dv.getBigUint64(0).toString(16); };
const e = (x, d = 4) => (Number.isFinite(x) ? x.toExponential(d) : String(x));
const f = (x, d = 5) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length; return m === 0 ? NaN : m % 2 ? s[(m - 1) / 2] : 0.5 * (s[m / 2 - 1] + s[m / 2]); };
const lsq = (xs, ys) => { let sx = 0, sy = 0, sxx = 0, sxy = 0; const m = xs.length; for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; } return (m * sxy - sx * sy) / (m * sxx - sx * sx); };
const lsqLine = (xs, ys) => { const b = lsq(xs, ys); const mx = xs.reduce((a, c) => a + c, 0) / xs.length, my = ys.reduce((a, c) => a + c, 0) / ys.length; return [my - b * mx, b]; };
const G = (F, a = 64, b = T) => { const xs = [], ys = []; for (let t = a; t <= b; t++) { xs.push(t); ys.push(Math.log(F[t - 1])); } return -lsq(xs, ys); };
const lines = (p) => readFileSync(p, 'utf8').split('\n').filter(Boolean);
const kv = (line) => { const i = line.indexOf(' '); return [line.slice(0, i), line.slice(i + 1)]; };
const table = (p) => { const m = new Map(); for (const line of lines(p)) { const [k, rest] = kv(line); const [, key, st] = k.split('|'); if (!m.has(key)) m.set(key, []); m.get(key)[Number(st)] = rest.trim().split(' ').map(fx); } return m; };
const canon = (text) => createHash('sha256').update(text.split('\n').filter(Boolean).sort().map((l) => l + '\n').join('')).digest('hex');
const oneRate = (F, zRate) => { const g = G(F), a = G(F, 64, HALF), b = G(F, HALF, T); return g > zRate && Math.abs(a - b) <= 0.125 * Math.max(Math.abs(a), Math.abs(b)); };
const cGamma = (t, L) => { const c = 1 - Math.sqrt(1 - t); return -Math.log((1 - 3 * c / L) ** 2 + 3 * t / (L * L)); };
const solve3 = (A, b) => { const M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < 3; i++) { let p = i; for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = 0; r < 3; r++) if (r !== i) { const q = M[r][i] / M[i][i]; for (let k = i; k < 4; k++) M[r][k] -= q * M[i][k]; } } return [0, 1, 2].map((i) => M[i][3] / M[i][i]); };
// the joint fit ln R = a + rho ln Gamma + sigma ln L, and the L1 norms of its weights (the zero cells' derivation)
const joint = (pts) => { const X = pts.map(([g, L]) => [1, Math.log(g), Math.log(L)]); const A = [0, 1, 2].map((i) => [0, 1, 2].map((j) => X.reduce((s, r) => s + r[i] * r[j], 0)));
  const fit = (y) => solve3(A, [0, 1, 2].map((i) => X.reduce((s, r, k) => s + r[i] * y[k], 0)));
  const w = pts.map((_, k) => fit(pts.map((__, q) => (q === k ? 1 : 0)))); const norm = (i) => w.reduce((s, c) => s + Math.abs(c[i]), 0);
  return { fit, dRho: LNPHI * norm(1), dSigma: LNPHI * norm(2) }; };
const tx = (g, L) => { if (!(g > 0)) return NaN; if (g > cGamma(1, L)) return Infinity; let lo = 0, hi = 1; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (cGamma(m, L) < g) lo = m; else hi = m; } return (lo + hi) / 2; };
const cmd = process.argv[2];
const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : null;
const done = (ok) => process.exit(ok ? 0 : 1);
const say = (s) => console.log(s);

if (cmd === 'gcount') {
  // the driver logs `count <L> <nocone|rule> <n>` from the referee's printed line
  const got = new Map(); for (const l of lines(process.argv[3])) { const w = l.split(' '); if (w[0] === 'count') got.set(`${w[1]} ${w[2]}`, Number(w[3])); }
  let green = true; for (const L of [9, 15, 18, 21, 27]) { const n = got.get(`${L} rule`); say(`G-COUNT box ${L}: ${n} mirror modes, against ${NMODES[L]}`); green &&= n === NMODES[L]; }
  const p = got.get('27 nocone'); const conv = p !== undefined && p !== 108;
  say(`P-COUNT (the cone exclusion dropped): the box of 27 gives ${p} (it must give 144): ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  say(`G-COUNT ${green ? 'GREEN' : 'RED'}; P-COUNT ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gzero') {
  const D = process.argv[3], L = Number(process.argv[4]), zW = 4 * L * U * T; let miss = 0, modes = 0; const out = [];
  for (const [nm, sfx] of STR) {
    const t = table(`${D}/Z${sfx}.tab`); const g = []; let bad = 0, worst = 0;
    for (const r of t.values()) { g.push(-Math.log(r[0][0])); const w = Math.max(...[1, 2, 3, 4, 5].map((s) => Math.abs(Math.log(r[s][T - 1])))); worst = Math.max(worst, w); if (w > zW) bad++; }
    say(`G-ZERO box ${L}, strength ${nm}: the 5 sector starts keep their weight at ${t.size - bad} of ${t.size} mirror modes (largest ${e(worst, 3)} against ${e(zW, 3)}); Gamma_b = ${e(median(g), 9)} (${e(Math.min(...g), 9)} to ${e(Math.max(...g), 9)})`);
    miss += bad; modes += t.size; out.push(`${nm} ${hx(median(g))} ${e(median(g), 9)}`);
  }
  let conv = true;
  if (L === 21) { const p = table(`${D}/PZ.tab`); let pbad = 0; for (const r of p.values()) if ([1, 2, 3, 4, 5].some((s) => Math.abs(Math.log(r[s][T - 1])) > zW)) pbad++; conv = pbad >= 1; say(`P-ZERO (the diluted read, strength 1/2): G-ZERO fails at ${pbad} of ${p.size} modes: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); }
  const green = miss === 0 && modes === 3 * NMODES[L];
  if (green) writeFileSync(`${D}/gamma.txt`, out.join('\n') + '\n');
  say(`G-ZERO box ${L} ${green ? 'GREEN' : 'RED'}${L === 21 ? `; P-ZERO ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv);
} else if (cmd === 'gheavy') {
  const D = process.argv[3], L = Number(process.argv[4]), bar = 4 * L * U; let green = true, conv = true;
  for (const [nm, sfx, t] of STR) {
    const tb = table(`${D}/Z${sfx}.tab`), pred = new Map(lines(`${D}/W${sfx}.txt`).map((l) => { const w = l.split(' '); return [w[0], w.slice(1).map(fx)]; }));
    let ok = 0, pok = 0, worst = 0; const wl = [], s3 = [], g = [];
    for (const [key, r] of tb) { const [w, s, F] = pred.get(key); const d = Math.abs(r[0][0] - F); worst = Math.max(worst, d); if (d <= bar) ok++; if (Math.abs(r[1][0] - F) <= bar) pok++; wl.push(w * L / 3); s3.push(3 * s * s); g.push(-Math.log(r[0][0])); }
    const spread = Math.max(...g) - Math.min(...g);
    say(`G-HEAVY box ${L}, strength ${nm}: the kernel's F_b(1) equals (1 - c w)^2 + t w^2 s^2 within ${e(bar, 3)} at ${ok} of ${tb.size} modes (largest ${e(worst, 3)}); Gamma_b's spread over the modes ${e(spread, 3)}; w L / 3 from ${f(Math.min(...wl), 12)} to ${f(Math.max(...wl), 12)}; 3 s^2 from ${f(Math.min(...s3), 12)} to ${f(Math.max(...s3), 12)}; closed form at w = 3/L, s^2 = 1/3: ${e(cGamma(t, L), 9)} against the median ${e(median(g), 9)}`);
    say(`P-HEAVY box ${L}, strength ${nm} (B_1's F(1) as b's): passes at ${pok} of ${tb.size} modes`);
    green &&= ok === tb.size && tb.size === NMODES[L] && spread <= bar; conv &&= pok === 0;
  }
  say(`G-HEAVY box ${L} ${green ? 'GREEN' : 'RED'}; P-HEAVY ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'geven') {
  const D = process.argv[3], L = Number(process.argv[4]), n = 4 * L, EVEN = 4 * n * U, SPLIT = 100 * EVEN, NM = NMODES[L];
  const check = (p, mid) => { let ok = 0, tot = 0, w = 0, small = Infinity; const ang = []; for (const line of lines(p)) { const v = line.split(' ').slice(2).map(fx); const dm = v.slice(2, 8), ev = v.slice(8, 10); tot++; w = Math.max(w, ev[0], ev[1]); const sp = Math.abs(dm[(mid + 1) % 6]); small = Math.min(small, sp); ang.push(v[10]); if (ev[0] <= EVEN && ev[1] <= EVEN && sp > SPLIT) ok++; } return { ok, tot, w, small, ang: median(ang) }; };
  let green = true, conv = true;
  for (const j of [0, 1, 2]) { const c = check(`${D}/${tag(j, '12')}.req.ref`, 3); say(`G-EVEN box ${L}, turn ${e(turns(L)[j], 7)}: the 2 pairs' levels the same within ${e(EVEN, 3)} and E_1 - E_0 over ${e(SPLIT, 3)} at ${c.ok} of ${c.tot} modes (largest difference ${e(c.w, 3)}; smallest split ${e(c.small, 3)}; median angle between u_1 and u_-1 ${e(c.ang, 4)} rad, eps L = ${f(turns(L)[j] * L, 6)})`); green &&= c.ok === c.tot && c.tot === NM; }
  if (L === 21) for (const j of [0, 1, 2]) { const c = check(`${D}/Y${j}.req.ref`, 0); say(`P-EVEN (branch Z's levels as branch C's), turn ${e(turns(L)[j], 7)}: G-EVEN fails at ${c.tot - c.ok} of ${c.tot} modes (largest difference ${e(c.w, 3)})`); conv &&= c.ok === 0 && c.tot === NM; }
  say(`G-EVEN box ${L} ${green ? 'GREEN' : 'RED'}${L === 21 ? `; P-EVEN ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv);
} else if (cmd === 'gturn') {
  const D = process.argv[3], L = Number(process.argv[4]);
  const frames = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const subs = (eps) => frames.flatMap(([a, b, c]) => [[a, 3], [b, 3], [c, 6], [b, 3], [a, 3]]).map(([ax, s]) => [hx(ax), hx(ax === 0 ? s * (1 + eps) : s)]).flat().join(' ');
  const toks = Array.from({ length: T }, (_, b) => String((54 * b) % (2 * L))).join(' ');
  const test = (line, want) => { const w = line.split(' '); const key = Number(w[0].split('|')[1]), n2 = Math.floor(key / L), n3 = key % L, sh = 3 * 2 * Math.PI / 3; const k = [0, 2 * Math.PI * n2 / L, 2 * Math.PI * n3 / L].map((x) => hx(x - sh)); return w[2] === String(L) && w[3] === k[0] && w[4] === k[1] && w[5] === k[2] && w[6] === '0' && w[10] === '15' && w.slice(11, 41).join(' ') === want && w.slice(w.length - T).join(' ') === toks; };
  let total = 0, ok = 0;
  const jobs = [...[0, 1, 2].flatMap((j) => STR.map(([, s]) => [tag(j, s), turns(L)[j]])), ...STR.map(([, s]) => [`Z${s}`, 0])];
  for (const [tg, eps] of jobs) { const want = subs(eps); let t = 0, o = 0; for (const line of lines(`${D}/${tg}.req`)) { t++; if (test(line, want)) o++; } say(`G-TURN box ${L} ${tg}: ${o} of ${t} requests carry the turn ${e(eps, 7)} to the bit, branch C's base and V-C's plane`); total += t; ok += o; }
  let conv = true;
  if (L === 21) { let p = [0, 0]; const want = subs(turns(L)[1]); for (const line of lines(`${D}/P3.req`)) { p[0]++; if (!test(line, want)) p[1]++; } conv = p[1] === p[0] && p[0] > 0; say(`P-TURN (all 3 directions turned): G-TURN fails ${p[1]} of ${p[0]}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); }
  const green = ok === total && total > 0;
  say(`G-TURN box ${L} ${green ? 'GREEN' : 'RED'}: ${total - ok} of ${total} differ${L === 21 ? `; P-TURN ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv);
} else if (cmd === 'gbits') {
  const D = process.argv[3], L = Number(process.argv[4]);
  const lane = new Map(lines(`${D}/${tag(1, '12')}.tab`).map(kv).map(([k, r]) => [k, r.trim()]));
  const ref = lines(`${D}/BT.ref.tab`).map(kv), pl = lines(`${D}/PB.ref.tab`).map(kv);
  const same = ref.filter(([k, r]) => lane.get(k) === r.trim()).length, differ = pl.filter(([k, r]) => lane.has(k) && lane.get(k) !== r.trim()).length;
  const green = same === ref.length && ref.length === 96, conv = differ === pl.length && pl.length === 96;
  say(`G-BITS box ${L}: ${same} of ${ref.length} referee series equal lane R's bit for bit; P-BITS (the turn moved by 1e-9): ${differ} of ${pl.length} differ`);
  say(`G-BITS box ${L} ${green ? 'GREEN' : 'RED'}; P-BITS ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'greplay') {
  const D = process.argv[3]; let ok = 0;
  for (const [tg, want] of Object.entries(CANON)) { const got = canon(readFileSync(`${D}/${tg}.tab`, 'utf8')); say(`G-REPLAY ${tg}: canonical ${got} ${got === want ? 'equal' : 'DIFFERS'}`); if (got === want) ok++; }
  // P-REPLAY: one bit of C1's last record flipped
  const ls = lines(`${D}/C1.tab`); const last = ls[ls.length - 1]; const w = last.split(' '); const x = BigInt('0x' + w[w.length - 1]) ^ 1n; w[w.length - 1] = x.toString(16); ls[ls.length - 1] = w.join(' ');
  const pc = canon(ls.join('\n')); const conv = pc !== CANON.C1;
  say(`P-REPLAY (one bit of C1's last record flipped): ${pc === CANON.C1 ? 'equal' : 'differs'}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  say(`G-REPLAY ${ok === 5 ? 'GREEN' : 'RED'}: ${ok} of 5 equal; P-REPLAY ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(ok === 5 && conv);
} else if (cmd === 'gpin') {
  const m = new Map(lines(process.argv[3]).map((l) => l.split(' ')).map(([a, b]) => [a, b]));
  const want = { form: '340bcadb8ea19407f75d89427556d2e1faef1e9e963b1729698d1d973410bd0e', kept: '8717115821df8a175eb9d11347489aae7f214a4a3d40d12d28de3330077863fb' };
  const green = m.get('form') === want.form && m.get('kept') === want.kept, conv = m.get('form_nq') !== want.form && m.get('kept_nq') !== want.kept;
  say(`G-FORM-PIN: sixspin_box form ${m.get('form')} (sixspin.txt ${want.form}); kept ${m.get('kept')} (kept_branch.txt ${want.kept})`);
  say(`P-FORM-PIN (the momentum count 2L + 1): form ${m.get('form_nq')}, kept ${m.get('kept_nq')}`);
  say(`G-FORM-PIN ${green ? 'GREEN' : 'RED'}; P-FORM-PIN ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gcells' || cmd === 'lines' || cmd === 'beside') {
  const ROOT = process.argv[3];
  const swap27 = plant === 'same', oneB = plant === 'one';
  // per box: the cells' rates and one-rate flags for starts 1..5, the heavy rate per strength, the form's light roots
  const box = {};
  for (const L of BOXES) {
    const D = `${ROOT}/L${L}`, zRate = 4 * L * U, gam = Object.fromEntries(lines(`${D}/gamma.txt`).map((l) => { const w = l.split(' '); return [w[0], fx(w[1])]; }));
    const cell = {};
    for (const [nm, sfx] of STR) for (const j of [0, 1, 2]) {
      const tb = table(`${D}/${tag(j, sfx)}.tab`); const rows = existsSync(`${D}/${tag(j, sfx)}.rows`) ? new Map(lines(`${D}/${tag(j, sfx)}.rows`).map((l) => { const w = l.split(' '); return [w[0], w.slice(1).map(fx)]; })) : new Map();
      const g = {}, one = {};
      for (const [key, r] of tb) {
        const ser = [...r]; if (swap27 && L === 27) [ser[4], ser[5]] = [ser[5], ser[4]]; if (oneB) ser[1] = ser[0];
        g[key] = ser.map((F) => G(F)); one[key] = ser.map((F) => oneRate(F, zRate));
      }
      cell[`${sfx}|${j}`] = { g, one, rows, keys: [...tb.keys()] };
    }
    box[L] = { gam, cell, NM: NMODES[L], keys: cell['12|0'].keys };
  }
  if (cmd === 'gcells') {
    // G-ONE
    let goneOk = true, poneFail = 0, cells = 0;
    for (const L of BOXES) for (const [nm, sfx] of STR) for (const j of [0, 1, 2]) {
      const c = box[L].cell[`${sfx}|${j}`]; const cnt = [1, 2, 4, 5].map((i) => c.keys.filter((k) => c.one[k][i]).length);
      const ok = cnt.every((n) => 2 * n > box[L].NM); goneOk &&= ok; cells++;
      say(`G-ONE box ${L}, ${tag(j, sfx)}: one rate at ${cnt.join(', ')} of ${box[L].NM} modes (o_1, o_2, e_2, e_3)${ok ? '' : ' RED'}`);
    }
    // G-SAME: the law (p at t = 1/2) and the form label at every box
    const law = (L, i) => { const ks = box[L].keys.filter((k) => [0, 1, 2].every((j) => box[L].cell[`12|${j}`].one[k][i])); const ps = ks.map((k) => lsq(turns(L).map(Math.log), [0, 1, 2].map((j) => Math.log(box[L].cell[`12|${j}`].g[k][i])))); const lo = i <= 2 ? 1.5 : 3.5, hi = i <= 2 ? 2.5 : 4.5; const n = ps.filter((p) => p > lo && p < hi).length; return { n, read: ks.length, ok: 2 * n > ks.length && ks.length > 0, med: median(ps) }; };
    // amendment 1: a level is named by its content (pair 1 even, pair 1 odd, pair 2 even, pair 2 odd, middle, edge), the class
    // of largest weight when it clears the second by theta^2, theta G-EVEN's median angle at the box and turn
    const CLS = ['p1e', 'p1o', 'p2e', 'p2o', 'mid', 'edge'];
    const GE = process.env.GEVEN_DIR ?? new URL('../logs', import.meta.url).pathname;
    const theta = {}; for (const L of BOXES) { const ls = lines(`${GE}/geven_L${L}.txt`).filter((l) => l.startsWith(`G-EVEN box ${L}, turn`)); ls.forEach((l, q) => { theta[`${L}|${q}`] = Number(l.match(/median angle between u_1 and u_-1 ([^ ]+) rad/)[1]); }); }
    const nameOf = (w, m) => { const o = w.map((x, q) => [x, q]).sort((a, b) => b[0] - a[0]); return o[0][0] - o[1][0] > m ? CLS[o[0][1]] : null; };
    const nearest = (c, k, i) => { const lr = c.rows.get(k).slice(0, 5); const x = c.g[k][i]; let b = 0; for (let q = 1; q < 5; q++) if (Math.abs(Math.log(lr[q] / x)) < Math.abs(Math.log(lr[b] / x))) b = q; return b; };
    const wOf = (c, k, q) => c.rows.get(k).slice(6 + 6 * q, 12 + 6 * q);
    const label = (L, sfx, j, i) => { const c = box[L].cell[`${sfx}|${j}`]; const m = theta[`${L}|${j}`] ** 2; const cnt = new Map(); let tot = 0;
      for (const k of c.keys) { if (!c.one[k][i] || !c.rows.has(k)) continue; let ii = i;
        if (plant === 'label' && L === 21 && sfx === '12' && j === 1 && (i === 1 || i === 2)) ii = i === 1 ? 2 : 1; // P-LABEL: o_1's and o_2's names swapped
        const nm = nameOf(wOf(c, k, nearest(c, k, ii)), m); tot++; if (nm) cnt.set(nm, (cnt.get(nm) ?? 0) + 1); }
      let best = null, bn = 0; for (const [nm, n] of cnt) if (n > bn) { best = nm; bn = n; } return 2 * bn > tot && tot > 0 ? best : '-'; };
    const same = {};
    for (const i of [1, 2, 4, 5]) {
      let ok = true; const laws = BOXES.map((L) => law(L, i)); ok &&= laws.every((x) => x.ok);
      const labs = []; for (const [, sfx] of STR) for (const j of [0, 1, 2]) { const ls = BOXES.map((L) => label(L, sfx, j, i)); labs.push(ls.join('/')); ok &&= ls[0] !== '-' && ls.every((x) => x === ls[0]); }
      same[i] = ok;
      say(`G-SAME ${NAMES[i]}: law ${BOXES.map((L, q) => `box ${L} ${laws[q].n} of ${laws[q].read} in the cell (median p ${f(laws[q].med, 3)})`).join('; ')}; form labels by cell (15/21/27) ${labs.join(' ')}: ${ok ? 'GREEN' : 'RED'}`);
    }
    // G-FORM
    let gform = true;
    for (const L of BOXES) for (const [, sfx] of STR) for (const j of [0, 1, 2]) {
      const c = box[L].cell[`${sfx}|${j}`]; const meds = [1, 2, 4, 5].map((i) => median(c.keys.filter((k) => c.one[k][i] && c.rows.has(k)).map((k) => { const lr = c.rows.get(k).slice(0, 5); const x = c.g[k][i]; return lr.reduce((b, r) => (Math.abs(Math.log(r / x)) < Math.abs(Math.log(b / x)) ? r : b), lr[0]) / x; })));
      const ok = meds.every((m) => m >= 0.875 && m <= 1.125); gform &&= ok;
      say(`G-FORM box ${L}, ${tag(j, sfx)}: the form's nearest light level over the kernel's rate, medians ${meds.map((m) => f(m, 5)).join(', ')} (o_1, o_2, e_2, e_3)${ok ? '' : ' RED'}`);
    }
    // amendment 1, section 4: the crossing cells, per box, against the order at j = 0, strength 1/2
    for (const L of BOXES) { const ord = (sfx, j) => { const c = box[L].cell[`${sfx}|${j}`]; const m = theta[`${L}|${j}`] ** 2; const cnt = new Map(); for (const k of c.keys) { if (!c.rows.has(k)) continue; const s = [0, 1, 2, 3, 4].map((q) => nameOf(wOf(c, k, q), m) ?? '-').join(','); cnt.set(s, (cnt.get(s) ?? 0) + 1); } let b = '', n = 0; for (const [s, x] of cnt) if (x > n) { b = s; n = x; } return b; };
      const ref = ord('12', 0); let cross = 0; const list = []; for (const [snm, sfx] of STR) for (const j of [0, 1, 2]) { const o = ord(sfx, j); if (o !== ref) cross++; list.push(`${snm}/j${j} ${o}`); }
      say(`crossing box ${L}: ${cross} of 9 cells order their named light levels by rate otherwise than the cell j = 0, strength 1/2 (${ref}); by cell: ${list.join('; ')}`); }
    if (plant === 'label') { say(`P-LABEL (o_1's and o_2's names swapped on the box of 21, j = 1, strength 1/2): G-SAME for o_1 ${same[1] ? 'passes' : 'fails'}, for o_2 ${same[2] ? 'passes' : 'fails'}: ${!same[1] && !same[2] ? 'CONVICTED' : 'NOT CONVICTED'}`); done(!same[1] && !same[2]); }
    if (oneB) { say(`P-ONE (o_1's series replaced by b's): ${goneOk ? 'G-ONE passes: NOT CONVICTED' : 'G-ONE fails: CONVICTED'}`); done(!goneOk); }
    if (swap27) { say(`P-SAME (e_2's and e_3's tables swapped on the box of 27): G-SAME for e_2 ${same[4] ? 'passes: NOT CONVICTED' : 'fails: CONVICTED'}`); done(!same[4]); }
    writeFileSync(`${ROOT}/same.txt`, [1, 2, 4, 5].map((i) => `${i} ${same[i] ? 1 : 0}`).join('\n') + '\n');
    say(`G-ONE ${goneOk ? 'GREEN' : 'RED'}; G-SAME ${[1, 2, 4, 5].map((i) => `${NAMES[i]} ${same[i] ? 'GREEN' : 'RED'}`).join(', ')}; G-FORM ${gform ? 'GREEN' : 'RED'}`);
    done(goneOk && gform);
  }
  // the lines
  const same = Object.fromEntries(lines(`${ROOT}/same.txt`).map((l) => l.split(' ').map(Number)));
  const gates = existsSync(`${ROOT}/GATES_GREEN`);
  const pts = []; for (const L of BOXES) for (const [, sfx] of STR) pts.push([box[L].gam[STR.find((s) => s[1] === sfx)[0]], L]);
  const J = joint(pts);
  say(`counts tried: 8 lines (4 independent: 2 readings of the pairing, E3 and E2, by 2 readings of a rate, A and B), 9 box-strength pairs, 3 sectors, 2 band sets`);
  say(`zero cells: delta_tau ${f(D_TAU, 5)}, delta_rho ${f(D_RHO, 5)}, delta_sigma ${f(D_SIGMA, 5)} (as staked); recomputed from G-ZERO's Gamma_b: delta_rho ${f(J.dRho, 5)}, delta_sigma ${f(J.dSigma, 5)}`);
  say(`Gamma_b: ${BOXES.map((L) => `box ${L} ${STR.map(([nm]) => e(box[L].gam[nm], 7)).join(', ')}`).join('; ')}`);
  const results = [];
  for (const [nm, ie, io] of LINES) {
    // entering modes and R per cell
    let notRead = !gates ? 'a gate red' : !same[ie] ? `G-SAME red for ${NAMES[ie]}` : !same[io] ? `G-SAME red for ${NAMES[io]}` : null;
    const Rc = {}, Rls = {}, tau = {}, cnts = []; const surv = {};
    for (const L of BOXES) for (const [snm, sfx] of STR) {
      const gb = box[L].gam[snm]; const cs = [0, 1, 2].map((j) => box[L].cell[`${sfx}|${j}`]);
      const one = box[L].keys.filter((k) => cs.every((c) => c.one[k][ie] && c.one[k][io]));
      const ent = one.filter((k) => cs.every((c) => c.g[k][ie] < c.g[k][io]));
      cnts.push(`box ${L} ${snm}: ${ent.length} of ${box[L].NM} enter (${one.length - ent.length} fail G_e < G_o)`);
      if (!(2 * ent.length > box[L].NM) && !notRead) notRead = `box ${L}, strength ${snm}: ${ent.length} of ${box[L].NM} modes enter`;
      const rj = [0, 1, 2].map((j) => median(ent.map((k) => cs[j].g[k][ie] * gb / cs[j].g[k][io] ** 2)));
      const sv = [0, 1, 2].map((j) => median(cs[j].keys.map((k) => cs[j].g[k][ie]))) .map((ge, j) => ge * gb / median(cs[j].keys.map((k) => cs[j].g[k][io])) ** 2);
      Rc[`${L}|${sfx}`] = rj; Rls[`${L}|${sfx}`] = median(rj); surv[`${L}|${sfx}`] = sv;
    }
    const evalLine = (Rcell, Rpair) => {
      const taus = []; for (const L of BOXES) for (const [, sfx] of STR) { const t = lsq(turns(L).map(Math.log), Rcell[`${L}|${sfx}`].map(Math.log)); tau[`${L}|${sfx}`] = t; taus.push(t); }
      const tauM = median(taus);
      const y = []; for (const L of BOXES) for (const [, sfx] of STR) y.push(Math.log(Rpair[`${L}|${sfx}`]));
      const [a, rho, sigma] = J.fit(y);
      const Rfree = median(y.map(Math.exp));
      return { taus, tauM, a, rho, sigma, Rfree };
    };
    const branchOf = (v, bandsA) => {
      if (notRead) return 'R-NOT-READ';
      if (!(Math.abs(v.tauM) < D_TAU)) return 'R-TURN';
      if (Math.abs(v.rho) < D_RHO && Math.abs(v.sigma) < D_SIGMA) return bandsA.some(([, , lo, hi]) => v.Rfree * PHI >= lo && v.Rfree / PHI <= hi) ? 'R-FREE-LANDS' : 'R-FREE-LIMIT';
      if (!(Math.abs(v.sigma) < D_SIGMA)) return 'R-BOX';
      return 'R-RATE';
    };
    const v = evalLine(Rc, Rls);
    const crossing = (Rpair, reading) => {
      const out = [];
      for (const L of BOXES) { const xs = STR.map(([snm]) => Math.log(box[L].gam[snm])), ys = STR.map(([, sfx]) => Math.log(Rpair[`${L}|${sfx}`])); const [aL, rL] = lsqLine(xs, ys);
        for (const [set, sec, lo0, hi0] of BANDS) { const [lo, hi] = reading === 'B' ? [lo0 * lo0, hi0 * hi0] : [lo0, hi0]; const mid = Math.sqrt(lo * hi);
          const gx = Math.exp((Math.log(mid) - aL) / rL), ga = Math.exp((Math.log(lo / PHI) - aL) / rL), gbb = Math.exp((Math.log(hi * PHI) - aL) / rL);
          const [g1, g2] = ga < gbb ? [ga, gbb] : [gbb, ga]; const t = tx(gx, L);
          out.push({ L, set, sec, rL, gx, g1, g2, t, beyond: gx > cGamma(1, L), lnGx: (Math.log(mid) - aL) / rL }); } }
      return out;
    };
    for (const reading of ['A', 'B']) {
      const bandsP = BANDS.filter((b) => b[0] === 'record point').map(([s, sec, lo, hi]) => (reading === 'B' ? [s, sec, lo * lo, hi * hi] : [s, sec, lo, hi]));
      const bandsS = BANDS.filter((b) => b[0] === 'Standard Model').map(([s, sec, lo, hi]) => (reading === 'B' ? [s, sec, lo * lo, hi * hi] : [s, sec, lo, hi]));
      const br = branchOf(v, bandsP), brS = branchOf(v, bandsS);
      const cr = crossing(Rls, reading);
      results.push({ nm, reading, br, brS, v, cr, cnts, Rc, Rls, tau, surv, notRead });
    }
  }
  if (plant) {
    // the line plants, signed away from the zero cell given the unplanted value (section 5)
    let conv = true, applied = 0;
    for (const r of results.filter((x) => x.reading === 'A')) {
      if (r.br === 'R-NOT-READ') { say(`plant ${plant} on ${r.nm}: the line is not read (${r.notRead}); no plant applies`); continue; }
      if (!(plant !== 'tau' && r.br === 'R-TURN')) applied++;
      const sgn = (x) => (x < 0 ? -1 : 1);
      const evalP = (Rcell, Rpair) => { const taus = []; for (const L of BOXES) for (const [, sfx] of STR) taus.push(lsq(turns(L).map(Math.log), Rcell[`${L}|${sfx}`].map(Math.log))); const y = []; for (const L of BOXES) for (const [, sfx] of STR) y.push(Math.log(Rpair[`${L}|${sfx}`])); const [a, rho, sigma] = J.fit(y); return { tauM: median(taus), rho, sigma, Rfree: median(y.map(Math.exp)) }; };
      const bandsP = BANDS.filter((b) => b[0] === 'record point');
      const brOf = (v) => (!(Math.abs(v.tauM) < D_TAU) ? 'R-TURN' : Math.abs(v.rho) < D_RHO && Math.abs(v.sigma) < D_SIGMA ? (bandsP.some(([, , lo, hi]) => v.Rfree * PHI >= lo && v.Rfree / PHI <= hi) ? 'R-FREE-LANDS' : 'R-FREE-LIMIT') : !(Math.abs(v.sigma) < D_SIGMA) ? 'R-BOX' : 'R-RATE');
      const Rc2 = {}, Rl2 = {};
      if (plant === 'tau') {
        const Dl = (2 * D_TAU + 1) * sgn(r.v.tauM);
        for (const L of BOXES) for (const [, sfx] of STR) { Rc2[`${L}|${sfx}`] = r.Rc[`${L}|${sfx}`].map((x, j) => x * (turns(L)[j] / turns(L)[1]) ** Dl); Rl2[`${L}|${sfx}`] = median(Rc2[`${L}|${sfx}`]); }
        const p = evalP(Rc2, Rl2); const ok = Math.abs(p.tauM - (r.v.tauM + Dl)) <= 1e-12 && brOf(p) === 'R-TURN'; conv &&= ok;
        say(`P-TAU on ${r.nm}: D ${f(Dl, 5)}; median tau ${f(r.v.tauM, 9)} -> ${f(p.tauM, 9)} (want ${f(r.v.tauM + Dl, 9)}); branch ${brOf(p)}: ${ok ? 'CONVICTED' : 'NOT CONVICTED'}`);
      } else {
        if (r.br === 'R-TURN') { say(`plant ${plant} on ${r.nm}: the line fires R-TURN; the plant applies to lines not R-TURN`); continue; }
        const Dl = plant === 'rho' ? (2 * D_RHO + 1) * sgn(r.v.rho) : plant === 'sigma' ? (2 * D_SIGMA + 1) * sgn(r.v.sigma) : 0;
        for (const L of BOXES) for (const [snm, sfx] of STR) { const k = `${L}|${sfx}`; const fac = plant === 'rho' ? box[L].gam[snm] ** Dl : plant === 'sigma' ? L ** Dl : 2; Rc2[k] = r.Rc[k].map((x) => x * fac); Rl2[k] = r.Rls[k] * fac; }
        const p = evalP(Rc2, Rl2);
        if (plant === 'rho') { const ok = Math.abs(p.rho - (r.v.rho + Dl)) <= 1e-12 && Math.abs(p.sigma - r.v.sigma) <= 1e-12 && !brOf(p).startsWith('R-FREE'); conv &&= ok; say(`P-RHO on ${r.nm}: D ${f(Dl, 5)}; rho ${f(r.v.rho, 9)} -> ${f(p.rho, 9)} (want ${f(r.v.rho + Dl, 9)}); sigma moves ${e(Math.abs(p.sigma - r.v.sigma), 2)}; branch ${brOf(p)}: ${ok ? 'CONVICTED' : 'NOT CONVICTED'}`); }
        if (plant === 'sigma') { const ok = Math.abs(p.sigma - (r.v.sigma + Dl)) <= 1e-12 && Math.abs(p.rho - r.v.rho) <= 1e-12 && brOf(p) === 'R-BOX'; conv &&= ok; say(`P-SIGMA on ${r.nm}: D ${f(Dl, 5)}; sigma ${f(r.v.sigma, 9)} -> ${f(p.sigma, 9)} (want ${f(r.v.sigma + Dl, 9)}); rho moves ${e(Math.abs(p.rho - r.v.rho), 2)}; branch ${brOf(p)}: ${ok ? 'CONVICTED' : 'NOT CONVICTED'}`); }
        if (plant === 'cross') { let worst = 0; for (const L of BOXES) { const xs = STR.map(([snm]) => Math.log(box[L].gam[snm])); const [a0, r0] = lsqLine(xs, STR.map(([, sfx]) => Math.log(r.Rls[`${L}|${sfx}`]))); const [a1, r1] = lsqLine(xs, STR.map(([, sfx]) => Math.log(Rl2[`${L}|${sfx}`]))); for (const [, , lo, hi] of BANDS) { const mid = Math.log(Math.sqrt(lo * hi)); worst = Math.max(worst, Math.abs(((mid - a1) / r1 - (mid - a0) / r0) - (-Math.log(2) / r0))); } } const ok = worst <= 1e-12; conv &&= ok; say(`P-CROSS on ${r.nm} (a check of the host): every printed ln Gamma_x moves by -ln 2 / rho_L within ${e(worst, 2)}: ${ok ? 'CONVICTED' : 'NOT CONVICTED'}`); }
      }
    }
    if (applied === 0) { say(`plant ${plant}: NOT APPLICABLE: no line is read, so the plant acts on no line`); done(true); }
    say(`plant ${plant}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'} on ${applied} line(s)`); done(conv);
  }
  for (const r of results) {
    say(`line ${r.nm}-${r.reading}: ${r.br}${r.notRead ? ` (${r.notRead})` : ''}; the Standard Model set gives ${r.brS}`);
    if (r.br === 'R-NOT-READ') { if (r.reading === 'A') say(`  entering: ${r.cnts.join('; ')}`); continue; }
    say(`  laws: median tau ${f(r.v.tauM, 5)} (zero cell ${f(D_TAU, 5)}); rho ${f(r.v.rho, 5)} (zero cell ${f(D_RHO, 5)}); sigma ${f(r.v.sigma, 5)} (zero cell ${f(D_SIGMA, 5)}); R_free ${e(r.v.Rfree, 4)}`);
    if (r.reading === 'A') {
      say(`  tau by box and strength: ${BOXES.map((L) => STR.map(([snm, sfx]) => `${L}/${snm} ${f(r.tau[`${L}|${sfx}`], 3)}`).join(' ')).join(' ')}`);
      say(`  R(L, t, eps): ${BOXES.map((L) => STR.map(([snm, sfx]) => `${L}/${snm} ${r.Rc[`${L}|${sfx}`].map((x) => e(x, 4)).join(',')}`).join(' ')).join(' ')}`);
      say(`  R(L, t): ${BOXES.map((L) => STR.map(([snm, sfx]) => `${L}/${snm} ${e(r.Rls[`${L}|${sfx}`], 4)} (sqrt ${e(Math.sqrt(r.Rls[`${L}|${sfx}`]), 4)}; survey's estimator ${e(median(r.surv[`${L}|${sfx}`]), 4)})`).join(' ')).join(' ')}`);
      say(`  entering: ${r.cnts.join('; ')}`);
    }
    for (const c of r.cr) say(`  crossing ${r.reading} box ${c.L} ${c.set} ${c.sec}: rho_L ${f(c.rL, 4)}, Gamma_x ${e(c.gx, 4)} (${e(c.g1, 4)} to ${e(c.g2, 4)}), t_x ${c.beyond ? 'beyond the read' : f(c.t, 5)} (the read's largest on this box ${e(cGamma(1, c.L), 5)})`);
  }
  // beside: the odd pair's second over first, e_1's law, the form's heavy level over Gamma_b
  for (const L of BOXES) {
    const c = box[L].cell['12|1']; const r21 = median(c.keys.map((k) => c.g[k][2] / c.g[k][1]));
    const ks = box[L].keys.filter((k) => [0, 1, 2].every((j) => box[L].cell[`12|${j}`].one[k][3])); const pe1 = median(ks.map((k) => lsq(turns(L).map(Math.log), [0, 1, 2].map((j) => Math.log(box[L].cell[`12|${j}`].g[k][3])))));
    const hr = c.rows.size ? median([...c.rows.values()].map((rt) => rt[5] / box[L].gam['1/2'])) : NaN;
    say(`beside box ${L}: o_2 / o_1 at the middle turn, strength 1/2: ${f(r21, 4)} (against 4); e_1's median p ${f(pe1, 3)}; the form's heavy level rate over Gamma_b ${f(hr, 5)}; median rates of o_1, o_2, e_1, e_2, e_3 at the middle cell ${[1, 2, 3, 4, 5].map((i) => e(median(c.keys.map((k) => c.g[k][i])), 3)).join(', ')}`);
  }
  done(true);
} else if (cmd === 'canon') {
  const D = process.argv[3]; for (const n of readdirSync(D).filter((x) => x.endsWith('.tab')).sort()) say(`${n} ${canon(readFileSync(`${D}/${n}`, 'utf8'))}`); done(true);
} else { console.error('unknown command'); process.exit(2); }
