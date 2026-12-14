// TURN-SPREAD-1 (conformance/unify/TURN_SPREAD1_STAKE.md, frozen; amendment 1): the host's gates, plants and line. Built on
// RANK-RATIO-1's host (rank_ratio1_runs/tools/ratio_host.mjs). Every read is of tables the driver wrote; this host runs nothing.
//   node spread_host.mjs epsv <L> <i> <S> <o>        the three sizes of a cell as IEEE bits `b0,b1,b2` (S: 1, h, q, 0 for s = 1, 1/2, 1/4, 0)
//   node spread_host.mjs eps1 <L> <i>                eps_i(L) as IEEE bits
//   node spread_host.mjs cells                       the cell list, one line `<i> <S> <o> <sfx> <tag>`
//   node spread_host.mjs images <ref> <L> <p>        the image modes `n1 n2 n3` of a .ref's modes, turned p places
//   node spread_host.mjs gcount <log>                G-COUNT and P-COUNT
//   node spread_host.mjs gzero <dir> <L>             G-ZERO (P-ZERO on the box of 21); writes <dir>/gamma.txt
//   node spread_host.mjs gheavy <dir> <L>            G-HEAVY and P-HEAVY
//   node spread_host.mjs greplay <dir21>             G-REPLAY and P-REPLAY
//   node spread_host.mjs gpin <log>                  G-FORM-PIN and P-FORM-PIN
//   node spread_host.mjs gturn <dir> <L>             G-TURN (P-TURN on the box of 21)
//   node spread_host.mjs gplace <dir> <L>            G-PLACE (P-PLACE on the box of 21)
//   node spread_host.mjs gbits <dir> <L>             G-BITS and P-BITS
//   node spread_host.mjs gconv <log>                 amendment 1's P-CONV, from the counts the form printed
//   node spread_host.mjs gcells <root> [--plant one|form|agree|same]   G-ONE, G-FORM, G-AGREE, G-SAME, the form's convergence
//   node spread_host.mjs line <root> [--plant r1|r2|n]                  the line TS
//   node spread_host.mjs hand <root>                 the hand's view, printed beside
//   node spread_host.mjs canon <dir>                 the canonical digest of every table in <dir>
// <root> holds L15, L21, L27. exit 0: green with its plants convicted, or the line printed; 1 otherwise.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const U = 2 ** -52, T = 512, HALF = 288;
const BOXES = [15, 21, 27];
const NMODES = { 9: 0, 15: 72, 18: 0, 21: 108, 27: 108 };
const STR = [['3/4', '34', 0.75], ['1/2', '12', 0.5], ['1/4', '14', 0.25]];
const SPR = [['1', 1], ['h', 0.5], ['q', 0.25], ['0', 0]];
const SVAL = Object.fromEntries(SPR);
// HAND-5's level-4 values (hand5_runs/ELECTRON_staked_lam1.txt) and the spread a_j = X_j / mean - 1
const X = [0.021411882388725895, 0.020993026489482414, 0.021704879734873256];
const MEAN = (X[0] + X[1] + X[2]) / 3;
const A = X.map((x) => x / MEAN - 1);
const epsI = (L, i) => (21 * 2 ** (i - 16)) / L;
const sizes = (L, i, S, o) => [0, 1, 2].map((j) => epsI(L, i) * (1 + SVAL[S] * A[(j + o) % 3]));
const tagOf = (i, S, o, sfx) => (S === '0' ? `T${i}s0x${sfx}` : `T${i}s${S}o${o}x${sfx}`);
const CELLS = []; for (const i of [0, 1, 2]) for (const [, sfx] of STR) for (const [S] of SPR) for (const o of S === '0' ? [0] : [0, 1, 2]) CELLS.push({ i, S, o, sfx, tag: tagOf(i, S, o, sfx) });
const PHI = 9 / 7;
// RANK-RATIO-1's nine box-21 canonical digests (rank_ratio1_runs/logs/canon1_L21.txt)
const CANON = {
  C0: 'c84823b67a0b77e7f0ac49a074352eddc177c67628db679190094a50fef694cf', C0x34: 'b2fd6ed459420db1980904505bc04b24d52f71dc00cfa9667b610af0e9e2f51c',
  C0x14: 'f11b30b00c9c227d136e7d06336895e49dedf1c35c711a4ab225eb9239206822', C1: 'aa3f613c63ec8e8717b2599afab5d9c305638b9567194d896f9a213ebc7623bc',
  C34: '51d6177791c94a5b82035a80e912b2e8775389805cbff54b7abab58804be1c50', C14: '7e227a23e86857bb483728b08d0a054c39193f4e498e4b53644674887bd2d129',
  C2: '8f8d0064b370eff31b3f297dac735bb60a1ca21d4edb600469f5fb87ce2f363f', C2x34: 'f13a9310be8c1c0b46158ea120b35291c309f0f8a8431f88fdf72ff423aa1eaa',
  C2x14: 'a0544a082d3d4c330645285cfdb949edd97af8892d5c7b9fcd4c541afa9de9ad',
};
const dv = new DataView(new ArrayBuffer(8));
const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const hx = (x) => { dv.setFloat64(0, x); return dv.getBigUint64(0).toString(16); };
const e = (x, d = 4) => (Number.isFinite(x) ? x.toExponential(d) : String(x));
const f = (x, d = 5) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length; return m === 0 ? NaN : m % 2 ? s[(m - 1) / 2] : 0.5 * (s[m / 2 - 1] + s[m / 2]); };
const lsq = (xs, ys) => { let sx = 0, sy = 0, sxx = 0, sxy = 0; const m = xs.length; for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; } return (m * sxy - sx * sy) / (m * sxx - sx * sx); };
const G = (F, a = 64, b = T) => { const xs = [], ys = []; for (let t = a; t <= b; t++) { xs.push(t); ys.push(Math.log(F[t - 1])); } return -lsq(xs, ys); };
const lines = (p) => readFileSync(p, 'utf8').split('\n').filter(Boolean);
const kv = (line) => { const i = line.indexOf(' '); return [line.slice(0, i), line.slice(i + 1)]; };
const table = (p) => { const m = new Map(); for (const line of lines(p)) { const [k, rest] = kv(line); const [, key, st] = k.split('|'); if (!m.has(key)) m.set(key, []); m.get(key)[Number(st)] = rest.trim().split(' ').map(fx); } return m; };
const canon = (text) => createHash('sha256').update(text.split('\n').filter(Boolean).sort().map((l) => l + '\n').join('')).digest('hex');
const oneRate = (F, zRate) => { const g = G(F), a = G(F, 64, HALF), b = G(F, HALF, T); return g > zRate && Math.abs(a - b) <= 0.125 * Math.max(Math.abs(a), Math.abs(b)); };
const cGamma = (t, L) => { const c = 1 - Math.sqrt(1 - t); return -Math.log((1 - 3 * c / L) ** 2 + 3 * t / (L * L)); };
// the form's levels of a cell: key -> { rates: six ascending, conv }
const flev = (p) => new Map(lines(p).map((l) => { const w = l.split(' '); return [w[0], { rates: w.slice(1, 7).map(fx), conv: w[7] === '1' }]; }));
const rOf = (g) => g[0] / median(g.slice(1, 5));
const band = (r) => (r < 0.1 ? 0 : r <= 0.5 ? 1 : 2);
const BANDS = ['under 0.1', '0.1 to 0.5', 'over 0.5'];
const cmd = process.argv[2];
const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : null;
const done = (ok) => process.exit(ok ? 0 : 1);
const say = (s) => console.log(s);

if (cmd === 'epsv') {
  const [L, i, S, o] = [Number(process.argv[3]), Number(process.argv[4]), process.argv[5], Number(process.argv[6])];
  say(sizes(L, i, S, o).map(hx).join(','));
} else if (cmd === 'epsj') {
  const [L, i, S, o] = [Number(process.argv[3]), Number(process.argv[4]), process.argv[5], Number(process.argv[6])];
  say(JSON.stringify(sizes(L, i, S, o)));
} else if (cmd === 'epsrot') {
  // G-PLACE's image sizes e'_a = e_((a + p) mod 3), as bits (`j` as JSON)
  const [L, i, S, o, p] = [Number(process.argv[3]), Number(process.argv[4]), process.argv[5], Number(process.argv[6]), Number(process.argv[7])];
  const s = sizes(L, i, S, o), r = [0, 1, 2].map((a) => s[(a + p) % 3]); say(process.argv[8] === 'j' ? JSON.stringify(r) : r.map(hx).join(','));
} else if (cmd === 'epsplus') {
  // P-BITS: each size moved by 1e-9
  const [L, i, S, o] = [Number(process.argv[3]), Number(process.argv[4]), process.argv[5], Number(process.argv[6])];
  say(sizes(L, i, S, o).map((x) => hx(x + 1e-9)).join(','));
} else if (cmd === 'handj') {
  const o = Number(process.argv[3]); say(JSON.stringify([0, 1, 2].map((j) => X[(j + o) % 3])));
} else if (cmd === 'eps1') {
  say(hx(epsI(Number(process.argv[3]), Number(process.argv[4]))));
} else if (cmd === 'cells') {
  for (const c of CELLS) say(`${c.i} ${c.S} ${c.o} ${c.sfx} ${c.tag}`);
} else if (cmd === 'images') {
  const L = Number(process.argv[4]), p = Number(process.argv[5]);
  const keys = [...new Set(lines(process.argv[3]).map((l) => Number(l.split(' ')[1])))];
  for (const key of keys) { const n = [Math.floor(key / (L * L)), Math.floor(key / L) % L, key % L]; say([0, 1, 2].map((a) => n[(a + p) % 3]).join(' ')); }
} else if (cmd === 'gcount') {
  const got = new Map(); for (const l of lines(process.argv[3])) { const w = l.split(' '); if (w[0] === 'count') got.set(`${w[1]} ${w[2]}`, Number(w[3])); }
  let green = true; for (const L of BOXES) { const n = got.get(`${L} rule`); say(`G-COUNT box ${L}: ${n} mirror modes, against ${NMODES[L]}`); green &&= n === NMODES[L]; }
  const p = got.get('27 nocone'); const conv = p !== undefined && p !== 108;
  say(`P-COUNT (the cone exclusion dropped): the box of 27 gives ${p} (it must give 144): ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  say(`G-COUNT ${green ? 'GREEN' : 'RED'}; P-COUNT ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gzero') {
  const D = process.argv[3], L = Number(process.argv[4]), zW = 4 * L * U * T; let miss = 0, modes = 0; const out = [];
  for (const [nm, sfx] of STR) {
    const t = table(`${D}/Z${sfx}.tab`); const g = []; let bad = 0, worst = 0;
    for (const r of t.values()) { g.push(-Math.log(r[0][0])); const w = Math.max(...[1, 2, 3, 4, 5].map((s) => Math.abs(Math.log(r[s][T - 1])))); worst = Math.max(worst, w); if (w > zW) bad++; }
    say(`G-ZERO box ${L}, strength ${nm}: the 5 sector starts keep their weight at ${t.size - bad} of ${t.size} mirror modes (largest ${e(worst, 3)} against ${e(zW, 3)}); Gamma_b = ${e(median(g), 9)}`);
    miss += bad; modes += t.size; out.push(`${nm} ${hx(median(g))} ${e(median(g), 9)}`);
  }
  let conv = true;
  if (L === 21) { const p = table(`${D}/PZ.tab`); let pbad = 0; for (const r of p.values()) if ([1, 2, 3, 4, 5].some((s) => Math.abs(Math.log(r[s][T - 1])) > zW)) pbad++; conv = pbad === p.size && p.size > 0; say(`P-ZERO (the diluted read, strength 1/2): G-ZERO fails at ${pbad} of ${p.size} modes: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); }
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
    say(`G-HEAVY box ${L}, strength ${nm}: F_b(1) = (1 - c w)^2 + t w^2 s^2 within ${e(bar, 3)} at ${ok} of ${tb.size} modes (largest ${e(worst, 3)}); Gamma_b's spread ${e(spread, 3)}; w L / 3 ${f(Math.min(...wl), 12)} to ${f(Math.max(...wl), 12)}; 3 s^2 ${f(Math.min(...s3), 12)} to ${f(Math.max(...s3), 12)}; closed form ${e(cGamma(t, L), 9)} against the median ${e(median(g), 9)}`);
    say(`P-HEAVY box ${L}, strength ${nm} (B_1's F(1) as b's): passes at ${pok} of ${tb.size} modes`);
    green &&= ok === tb.size && tb.size === NMODES[L] && spread <= bar; conv &&= pok === 0;
  }
  say(`G-HEAVY box ${L} ${green ? 'GREEN' : 'RED'}; P-HEAVY ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'greplay') {
  const D = process.argv[3]; let ok = 0, pe = 0;
  for (const [tg, want] of Object.entries(CANON)) {
    const got = canon(readFileSync(`${D}/${tg}.tab`, 'utf8')); say(`G-REPLAY ${tg}: canonical ${got} ${got === want ? 'equal' : 'DIFFERS'}`); if (got === want) ok++;
    const pg = canon(readFileSync(`${D}/PR/${tg}.tab`, 'utf8')); if (pg === want) pe++; say(`P-REPLAY ${tg} (eps doubled): canonical ${pg} ${pg === want ? 'equal' : 'differs'}`);
  }
  const conv = pe === 0;
  say(`G-REPLAY ${ok === 9 ? 'GREEN' : 'RED'}: ${ok} of 9 equal; P-REPLAY ${pe} of 9 equal: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(ok === 9 && conv);
} else if (cmd === 'gpin') {
  const m = new Map(lines(process.argv[3]).map((l) => l.split(' ')).map(([a, b]) => [a, b]));
  const want = { form: '340bcadb8ea19407f75d89427556d2e1faef1e9e963b1729698d1d973410bd0e', kept: '8717115821df8a175eb9d11347489aae7f214a4a3d40d12d28de3330077863fb' };
  const green = m.get('form') === want.form && m.get('kept') === want.kept, conv = m.get('form_nq') !== want.form && m.get('kept_nq') !== want.kept;
  say(`G-FORM-PIN: sixspin_axes form ${m.get('form')} (sixspin.txt ${want.form}); kept ${m.get('kept')} (kept_branch.txt ${want.kept})`);
  say(`P-FORM-PIN (the momentum count 2L + 1): form ${m.get('form_nq')}, kept ${m.get('kept_nq')}`);
  say(`G-FORM-PIN ${green ? 'GREEN' : 'RED'}; P-FORM-PIN ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gturn') {
  const D = process.argv[3], L = Number(process.argv[4]);
  const frames = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const subs = (ev) => frames.flatMap(([a, b, c]) => [[a, 3], [b, 3], [c, 6], [b, 3], [a, 3]]).map(([ax, s]) => [hx(ax), hx(s * (1 + ev[ax]))]).flat().join(' ');
  const toks = Array.from({ length: T }, (_, b) => String((54 * b) % (2 * L))).join(' ');
  const test = (line, want) => { const w = line.split(' '); const key = Number(w[0].split('|')[1]), n2 = Math.floor(key / L), n3 = key % L, sh = 3 * 2 * Math.PI / 3; const k = [0, 2 * Math.PI * n2 / L, 2 * Math.PI * n3 / L].map((x) => hx(x - sh)); return w[2] === String(L) && w[3] === k[0] && w[4] === k[1] && w[5] === k[2] && w[6] === '0' && w[10] === '15' && w.slice(11, 41).join(' ') === want && w.slice(w.length - T).join(' ') === toks; };
  let total = 0, ok = 0, cells = 0;
  for (const c of CELLS) { const want = subs(sizes(L, c.i, c.S, c.o)); let t = 0, o = 0; for (const line of lines(`${D}/${c.tag}.req`)) { t++; if (test(line, want)) o++; } total += t; ok += o; cells++; if (o !== t) say(`G-TURN box ${L} ${c.tag}: ${t - o} of ${t} differ`); }
  for (const [, sfx] of STR) { const want = subs([0, 0, 0]); for (const line of lines(`${D}/Z${sfx}.req`)) { total++; if (test(line, want)) ok++; } }
  let conv = true;
  if (L === 21) { let p = [0, 0]; const want = subs(sizes(L, 2, '1', 0)); for (const line of lines(`${D}/PT.req`)) { p[0]++; if (!test(line, want)) p[1]++; } conv = p[1] === p[0] && p[0] > 0; say(`P-TURN (the spread one axis over, a_(j+1) on axis j, cell T2s1o0x12): G-TURN fails ${p[1]} of ${p[0]}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); }
  const green = ok === total && total > 0;
  say(`G-TURN box ${L} ${green ? 'GREEN' : 'RED'}: ${cells} cells and the 3 G-ZERO tables, ${total - ok} of ${total} requests differ${L === 21 ? `; P-TURN ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv);
} else if (cmd === 'gplace') {
  // <dir>/GP<p>.req.lev (place p, mirror modes, sizes e), GI<p>.req.lev (place 0, image modes, sizes turned p places),
  // GP<p>.flev and GI<p>.flev (the form's rates), and on 21 PP1.req.lev and PP1.flev (place 0, image modes, sizes not turned)
  const D = process.argv[3], L = Number(process.argv[4]), b = 16 * L * U;
  const rl = (p) => { const m = new Map(); for (const l of lines(p)) { const w = l.split(' '); m.set(Number(w[1]), { E: w.slice(2, 8).map(fx), v: w.slice(8, 26).map(fx) }); } return m; };
  const img = (key, p) => { const n = [Math.floor(key / (L * L)), Math.floor(key / L) % L, key % L]; const m = [0, 1, 2].map((a) => n[(a + p) % 3]); return m[0] * L * L + m[1] * L + m[2]; };
  const wrap = (d) => { let x = d % (2 * Math.PI); if (x > Math.PI) x -= 2 * Math.PI; if (x < -Math.PI) x += 2 * Math.PI; return Math.abs(x); };
  const cmp = (P, I, Fp, Fi, p) => { let ok = 0, n = 0, wE = 0, wV = 0, wF = 0;
    for (const [key, a] of P) { const q = I.get(img(key, p)); n++; if (!q) continue; let good = true;
      for (let j = 0; j < 6; j++) { const dE = wrap(a.E[j] - q.E[j]); wE = Math.max(wE, dE); if (!(dE <= b)) good = false; for (let c = 0; c < 3; c++) { const dV = Math.abs(q.v[3 * j + c] - a.v[3 * j + (c + p) % 3]); wV = Math.max(wV, dV); if (!(dV <= b)) good = false; } }
      const fa = Fp.get(String(key)), fi = Fi.get(String(img(key, p))); if (!fa || !fi) good = false; else for (let j = 0; j < 6; j++) { const dF = Math.abs(fa.rates[j] - fi.rates[j]); wF = Math.max(wF, dF); if (!(dF <= b)) good = false; }
      if (good) ok++; }
    return { ok, n, wE, wV, wF }; };
  let green = true, conv = true;
  for (const p of [1, 2]) { const r = cmp(rl(`${D}/GP${p}.req.lev`), rl(`${D}/GI${p}.req.lev`), flev(`${D}/GP${p}.flev`), flev(`${D}/GI${p}.flev`), p);
    say(`G-PLACE box ${L}, p = ${p}: place ${p} at k against place 0 at k'_a = k_(a+${p}) with the sizes turned ${p} places: ${r.ok} of ${r.n} modes within ${e(b, 3)} (largest: levels ${e(r.wE, 3)}, spin vectors ${e(r.wV, 3)}, form rates ${e(r.wF, 3)})`);
    green &&= r.ok === r.n && r.n === NMODES[L]; }
  if (L === 21) { const r = cmp(rl(`${D}/GP1.req.lev`), rl(`${D}/PP1.req.lev`), flev(`${D}/GP1.flev`), flev(`${D}/PP1.flev`), 1); conv = r.ok * 2 <= r.n;
    say(`P-PLACE (place 1 against place 0 at k' with the sizes not turned): passes at ${r.ok} of ${r.n} modes: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); }
  say(`G-PLACE box ${L} ${green ? 'GREEN' : 'RED'}${L === 21 ? `; P-PLACE ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv);
} else if (cmd === 'gbits') {
  const D = process.argv[3], L = Number(process.argv[4]);
  const lane = new Map(lines(`${D}/T1s1o0x12.tab`).map(kv).map(([k, r]) => [k, r.trim()]));
  const ref = lines(`${D}/BT.ref.tab`).map(kv), pl = lines(`${D}/PB.ref.tab`).map(kv);
  const same = ref.filter(([k, r]) => lane.get(k) === r.trim()).length, differ = pl.filter(([k, r]) => lane.has(k) && lane.get(k) !== r.trim()).length;
  const green = same === ref.length && ref.length === 96, conv = differ === pl.length && pl.length === 96;
  say(`G-BITS box ${L}: ${same} of ${ref.length} referee series equal lane R's bit for bit; P-BITS (the three sizes each moved by 1e-9): ${differ} of ${pl.length} differ`);
  say(`G-BITS box ${L} ${green ? 'GREEN' : 'RED'}; P-BITS ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gconv') {
  const m = new Map(lines(process.argv[3]).map((l) => l.split(' ')).map(([a, b, c]) => [a, [Number(b), Number(c)]]));
  const [t, n] = m.get('true'), [p, pn] = m.get('plant'); const conv = p < pn;
  say(`amendment 1's bar at box 21, T2s1o0x12: ${t} of ${n} modes converged; P-CONV (the bar over 2^20): ${p} of ${pn}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv);
} else if (cmd === 'gcells' || cmd === 'line' || cmd === 'hand') {
  const R = process.argv[3];
  if (cmd === 'hand') {
    for (const L of BOXES) for (const o of [0, 1, 2]) { const p = `${R}/L${L}/H${o}.flev`; if (!existsSync(p)) continue; const F = flev(p); const rs = [], g = [[], [], [], [], [], []]; let cv = 0;
      for (const v of F.values()) { rs.push(rOf(v.rates)); v.rates.forEach((x, j) => g[j].push(x)); if (v.conv) cv++; }
      say(`hand's view box ${L}, o = ${o}, strength 1/2, sizes X turned ${o}: r ${e(median(rs), 4)}; light levels ${g.slice(0, 5).map((x) => e(median(x), 3)).join(' ')}; the largest rate ${e(median(g[5]), 3)}; converged ${cv} of ${F.size}`); }
    done(true);
  }
  // per box: the form's levels and the kernel's rates at every cell
  const box = {};
  for (const L of BOXES) {
    const D = `${R}/L${L}`, zR = 4 * L * U, cells = {};
    for (const c of CELLS) {
      const F = flev(`${D}/${c.tag}.flev`);
      if (plant === 'form' && L === 21 && c.tag === 'T1s1o0x12') { for (const [k, v] of flev(`${D}/PF.flev`)) F.set(k, v); }
      const tb = existsSync(`${D}/${c.tag}.tab`) ? table(`${D}/${c.tag}.tab`) : new Map();
      const one = [0, 0, 0, 0, 0], ks = [], gr = [[], [], [], [], []], rk = [], rf = [];
      for (const [key, r] of tb) {
        const ser = [1, 2, 3, 4, 5].map((s) => { if (plant === 'one' && s === 1) { const g0 = G(r[1]); return Array.from({ length: T }, (_, t) => Math.exp(-g0 * (t + 1) * (t + 1) / 256)); } return r[s]; });
        const isOne = ser.map((F0) => oneRate(F0, zR)); isOne.forEach((x, j) => { if (x) one[j]++; });
        if (isOne.every(Boolean)) { const Gs = ser.map((F0) => G(F0)).sort((a, b) => a - b); const fv = F.get(key); if (!fv) continue; for (let j = 0; j < 5; j++) gr[j].push(fv.rates[j] / Gs[j]); rk.push(rOf(Gs)); }
      }
      for (const v of F.values()) rf.push(rOf(v.rates));
      cells[c.tag] = { ...c, F, one, gform: gr.map(median), nboth: gr[0].length, rk: gr[0].length * 2 > NMODES[L] ? median(rk) * (plant === 'agree' ? PHI ** 3 : 1) : NaN, r: median(rf), conv: [...F.values()].filter((v) => v.conv).length, nf: F.size };
    }
    box[L] = cells;
  }
  if (cmd === 'gcells') {
    let gOne = true, gForm = true, gAgree = true, gConv = true; const oneFail = [0, 0, 0, 0, 0]; let formBad = 0, agreeBad = 0, convBad = 0, nCells = 0;
    let fmin = Infinity, fmax = -Infinity, amin = Infinity, amax = -Infinity;
    for (const L of BOXES) for (const c of Object.values(box[L])) {
      nCells++;
      c.one.forEach((n, j) => { if (!(n * 2 > NMODES[L])) { oneFail[j]++; gOne = false; } });
      const fok = c.gform.every((x) => x >= 0.875 && x <= 1.125); if (!fok) { formBad++; gForm = false; } for (const x of c.gform) { fmin = Math.min(fmin, x); fmax = Math.max(fmax, x); }
      if (c.S !== '0') { const q = c.r / c.rk; const aok = q >= 7 / 9 && q <= 9 / 7; if (!aok) { agreeBad++; gAgree = false; } if (Number.isFinite(q)) { amin = Math.min(amin, q); amax = Math.max(amax, q); } }
      if (c.conv !== c.nf || c.nf !== NMODES[L]) { convBad++; gConv = false; }
    }
    say(`G-ONE: ${gOne ? 'GREEN' : 'RED'}; cells where a light start is one rate at not more than half of the modes, by start: ${oneFail.join(', ')} of ${nCells}`);
    say(`G-FORM: ${gForm ? 'GREEN' : 'RED'}; the medians of g_i / G_(i) by rank lie from ${f(fmin)} to ${f(fmax)}; ${formBad} of ${nCells} cells outside [0.875, 1.125]`);
    say(`G-AGREE: ${gAgree ? 'GREEN' : 'RED'}; r / r_k from ${f(amin)} to ${f(amax)} at the 243 line cells; ${agreeBad} outside [7/9, 9/7]`);
    say(`the form's convergence (amendment 1): ${gConv ? 'every mode of every cell converged' : `${convBad} cells with a mode not converged`}`);
    // G-SAME: each rank's order in the turn at t = 1/2, s = 1, o = 0, per box; its cell bounded by the half-integers
    let gSame = true; const sameFail = [];
    for (let j = 0; j < 5; j++) {
      const cellsOf = BOXES.map((L) => { const Fs = [0, 1, 2].map((i) => box[L][tagOf(i, '1', 0, '12')].F); const ps = [];
        for (const key of Fs[0].keys()) { const ys = Fs.map((F0, i) => { let g = F0.get(key).rates[j]; if (plant === 'same' && L === 27 && j === 0) g *= epsI(L, i) / epsI(L, 0); return Math.log(g); }); ps.push(lsq([0, 1, 2].map((i) => Math.log(epsI(L, i))), ys)); }
        return { p: median(ps), cell: Math.round(median(ps)) }; });
      const same = cellsOf.every((x) => x.cell === cellsOf[0].cell); if (!same) { gSame = false; sameFail.push(`g_${j + 1}`); }
      say(`G-SAME g_${j + 1}: order in the turn ${cellsOf.map((x) => f(x.p, 3)).join(', ')} on 15, 21, 27 (cells ${cellsOf.map((x) => x.cell).join(', ')}): ${same ? 'the same' : 'DIFFERS'}`);
    }
    say(`G-SAME: ${gSame ? 'GREEN' : `RED (${sameFail.join(', ')})`}`);
    const green = gOne && gForm && gAgree && gSame && gConv;
    if (plant) {
      const conv = plant === 'one' ? oneFail[0] === nCells : plant === 'form' ? !gForm : plant === 'agree' ? agreeBad === 243 : plant === 'same' ? sameFail.includes('g_1') : false;
      say(`plant ${plant}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv);
    }
    say(`GCELLS ${green ? 'GREEN' : 'RED'}`); done(green);
  }
  // the line TS
  const D_OF = {}, groups = [];
  for (const L of BOXES) for (const [, sfx] of STR) for (const i of [0, 1, 2]) for (const o of [0, 1, 2]) {
    const b = 16 * L * U, F0 = box[L][tagOf(i, '0', 0, sfx)].F, Fs = ['q', 'h', '1'].map((S) => box[L][tagOf(i, S, o, sfx)].F);
    const ns = [], d1 = []; let read = 0;
    for (const key of F0.keys()) {
      const g0 = F0.get(key).rates, r0 = rOf(g0), gm0 = median(g0.slice(1, 5));
      const Ds = Fs.map((F, k) => { let g = [...F.get(key).rates]; if (plant === 'r1') g[0] /= 20; if (plant === 'r2') g[0] = 0.3 * median(g.slice(1, 5)); const gm = median(g.slice(1, 5)); const D = Math.log(rOf(g)) - Math.log(r0); const dD = b * (1 / g[0] + 1 / gm + 1 / g0[0] + 1 / gm0); return { D, dD }; });
      if (Ds.every((x) => Math.abs(x.D) > x.dD) && (Ds.every((x) => x.D > 0) || Ds.every((x) => x.D < 0))) { read++; ns.push(lsq([0.25, 0.5, 1].map(Math.log), Ds.map((x, k) => Math.log(Math.abs(x.D) * (plant === 'n' ? [0.25, 0.5, 1][k] : 1))))); }
      d1.push(Ds[2].D);
    }
    groups.push({ L, sfx, i, o, read, n: median(ns), d1: median(d1) });
  }
  const rCell = (L, c) => { let r = box[L][c.tag].r; if (plant === 'r1' && c.S !== '0') { const v = [...box[L][c.tag].F.values()].map((x) => { const g = [...x.rates]; g[0] /= 20; return rOf(g); }); r = median(v); } if (plant === 'r2' && c.S !== '0') r = 0.3; return r; };
  const all = []; for (const L of BOXES) for (const c of CELLS) all.push({ L, ...c, r: rCell(L, c) });
  const nmed = median(groups.map((g) => g.n));
  const nCount = { zero: 0, first: 0, second: 0, other: 0 }; for (const g of groups) { if (Math.abs(g.n) < 0.5) nCount.zero++; else if (g.n > 0.5 && g.n < 1.5) nCount.first++; else if (g.n > 1.5 && g.n < 2.5) nCount.second++; else nCount.other++; }
  const gatesGreen = existsSync(`${R}/GATES_GREEN`);
  const notRead = [];
  if (!gatesGreen) notRead.push('the gates are not green');
  for (const L of BOXES) for (const c of Object.values(box[L])) { for (const v of c.F.values()) { if (!v.rates.slice(0, 5).every((x) => Number.isFinite(x) && x > 4 * L * U)) { notRead.push(`box ${L} ${c.tag}: a level not finite or under the bar`); break; } } if (c.conv !== c.nf) notRead.push(`box ${L} ${c.tag}: ${c.nf - c.conv} modes not converged`); }
  for (const g of groups) if (!(g.read * 2 > NMODES[g.L])) notRead.push(`box ${g.L} strength ${g.sfx} rung ${g.i} o ${g.o}: D read at ${g.read} of ${NMODES[g.L]}`);
  const cross = [];
  for (const L of BOXES) for (const i of [0, 1, 2]) for (const [S] of SPR) for (const o of S === '0' ? [0] : [0, 1, 2]) { const bs = STR.map(([, sfx]) => band(all.find((x) => x.L === L && x.tag === tagOf(i, S, o, sfx)).r)); if (new Set(bs).size > 1) cross.push(`box ${L} rung ${i} s ${S} o ${o}: bands ${bs.join(', ')}`); }
  const s0 = all.filter((x) => x.S === '0'), s1 = all.filter((x) => x.S === '1');
  let br;
  if (notRead.length) br = 'NOT-READ';
  else if (cross.length) br = 'R-NOT-READ';
  else if (s0.every((x) => x.r > 0.1) && s1.every((x) => x.r < 0.1) && nmed > 1.5 && nmed < 2.5) br = 'TWO-SCALE';
  else if (s0.every((x) => x.r > 0.1) && s1.every((x) => x.r < 0.1) && nmed > 0.5 && nmed < 1.5) br = 'FIRST';
  else if (all.every((x) => x.r > 0.5)) br = 'ONE-SCALE';
  else br = 'BETWEEN';
  const bandCount = [0, 0, 0]; for (const x of all) bandCount[band(x.r)]++;
  const edge = all.filter((x) => [0.1, 0.5].some((b0) => x.r > b0 / PHI && x.r < b0 * PHI)).length;
  if (plant) {
    let conv;
    if (plant === 'r1') conv = br !== 'ONE-SCALE'; else if (plant === 'r2') conv = br === 'BETWEEN';
    else { const un = Number(readFileSync(`${R}/NMED`, 'utf8')); conv = Math.abs(nmed - (un + 1)) <= 1e-12; say(`P-N: planted n_med ${nmed}, unplanted ${un}`); }
    say(`plant ${plant}: the line fires ${br}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv);
  }
  writeFileSync(`${R}/NMED`, String(nmed));
  say(`line TS: ${br}`);
  for (const x of notRead.slice(0, 20)) say(`  NOT-READ: ${x}`);
  for (const x of cross.slice(0, 40)) say(`  R-NOT-READ: ${x}`);
  say(`r: ${bandCount[0]} cells under 0.1, ${bandCount[1]} from 0.1 to 0.5, ${bandCount[2]} over 0.5, of ${all.length}; ${edge} within a factor phi of a band's edge`);
  say(`r at s = 0 (27 cells): ${e(Math.min(...s0.map((x) => x.r)), 5)} to ${e(Math.max(...s0.map((x) => x.r)), 5)}; at s = 1 (81 cells): ${e(Math.min(...s1.map((x) => x.r)), 5)} to ${e(Math.max(...s1.map((x) => x.r)), 5)}`);
  say(`n_med ${f(nmed, 6)}; groups by the cell of n: |n| < 0.5 ${nCount.zero}, (0.5, 1.5) ${nCount.first}, (1.5, 2.5) ${nCount.second}, elsewhere ${nCount.other}, of ${groups.length}`);
  say(`D(1), the median over the modes, at the 81 groups: ${e(Math.min(...groups.map((g) => g.d1)), 4)} to ${e(Math.max(...groups.map((g) => g.d1)), 4)} (ln phi = ${f(Math.log(PHI), 6)}); modes read ${Math.min(...groups.map((g) => g.read))} to ${Math.max(...groups.map((g) => g.read))}`);
  say('cell table: box tag r r_k G-FORM-by-rank one-rate-counts');
  for (const L of BOXES) for (const c of Object.values(box[L])) say(`  ${L} ${c.tag} r ${e(c.r, 6)} r_k ${e(c.rk, 6)} form/kernel ${c.gform.map((x) => f(x, 4)).join(' ')} one ${c.one.join(' ')}`);
  say('group table: box strength rung o n D(1) read');
  for (const g of groups) say(`  ${g.L} ${g.sfx} ${g.i} ${g.o} n ${f(g.n, 5)} D(1) ${e(g.d1, 4)} read ${g.read}`);
  done(true);
} else if (cmd === 'canon') {
  const D = process.argv[3]; for (const n of readdirSync(D).filter((x) => x.endsWith('.tab')).sort()) say(`${n} ${canon(readFileSync(`${D}/${n}`, 'utf8'))}`);
} else { console.error('unknown command'); process.exit(2); }
