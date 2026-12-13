// MIRROR-1 (conformance/unify/MIRROR1_STAKE.md): the host's gates and the reader of lines O, V and B.
//   node mirror_host.mjs gzero <dir>     G-ZERO and plant P1; writes <dir>/gamma.txt
//   node mirror_host.mjs geven <dir>     G-EVEN and plant P2
//   node mirror_host.mjs gturn <dir>     G-TURN and plant P3
//   node mirror_host.mjs gbits <dir>     G-BITS and plant P4
//   node mirror_host.mjs read <dir> [--plant p5|p6|p7|p8]   G-ONE, then the lines; or one plant alone
// exit 0: the gate green and its plant convicted, or the lines printed, or the plant convicted; 1 otherwise
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
// the staked box is L = 21 with 108 mirror modes; MIR_L, MIR_MODES and MIR_EPS are for checks of this host off the staked point
const L = Number(process.env.MIR_L ?? 21), NM = Number(process.env.MIR_MODES ?? 108), n = 4 * L, EPS = 2 ** -52, T = 512;
const zW = n * EPS * T, zRate = n * EPS, EVEN = 4 * n * EPS, SPLIT = 100 * EVEN, HALF = 288;
const TURNS = (process.env.MIR_EPS ?? '0.0009765625,0.001953125,0.00390625').split(',').map(Number);
const STR = [['3/4', '34'], ['1/2', '12'], ['1/4', '14']];
// the 5 runs of a branch: [tag suffix, turn index, strength index]
const RUNS = [['0', 0, 1], ['1', 1, 1], ['2', 2, 1], ['34', 1, 0], ['14', 1, 2]];
const dv = new DataView(new ArrayBuffer(8));
const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const hx = (x) => { dv.setFloat64(0, x); return dv.getBigUint64(0).toString(16); };
const e = (x, d = 3) => x.toExponential(d);
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length; return m === 0 ? NaN : m % 2 ? s[(m - 1) / 2] : 0.5 * (s[m / 2 - 1] + s[m / 2]); };
const lsq = (xs, ys) => { let sx = 0, sy = 0, sxx = 0, sxy = 0; const m = xs.length; for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; } return (m * sxy - sx * sy) / (m * sxx - sx * sx); };
const G = (F, a = 64, b = T) => { const xs = [], ys = []; for (let t = a; t <= b; t++) { xs.push(t); ys.push(Math.log(F[t - 1])); } return -lsq(xs, ys); };
const lines = (f) => readFileSync(f, 'utf8').split('\n').filter(Boolean);
const kv = (line) => { const i = line.indexOf(' '); return [line.slice(0, i), line.slice(i + 1)]; };
// a table: mode key -> start -> the series' values
const table = (f) => { const m = new Map(); for (const line of lines(f)) { const [k, rest] = kv(line); const [, key, st] = k.split('|'); if (!m.has(key)) m.set(key, []); m.get(key)[Number(st)] = rest.trim().split(' ').map(fx); } return m; };
const cmd = process.argv[2], D = process.argv[3];
const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : null;
const done = (ok) => process.exit(ok ? 0 : 1);

if (cmd === 'gzero') {
  let miss = 0, modes = 0; const out = [];
  for (const [nm, sfx] of STR) {
    const t = table(`${D}/Z${sfx}.tab`); const g = []; let bad = 0;
    for (const r of t.values()) { g.push(-Math.log(r[0][0])); if ([1, 2, 3, 4, 5].some((s) => Math.abs(Math.log(r[s][T - 1])) > zW)) bad++; }
    const worst = Math.max(...[...t.values()].flatMap((r) => [1, 2, 3, 4, 5].map((s) => Math.abs(Math.log(r[s][T - 1])))));
    console.log(`G-ZERO strength ${nm}: the 5 sector starts keep their weight at ${t.size - bad} of ${t.size} mirror modes (largest ${e(worst)} against z_W ${e(zW)}); Gamma_b = ${e(median(g), 9)} (${e(Math.min(...g), 6)} to ${e(Math.max(...g), 6)})`);
    miss += bad; modes += t.size; out.push(`${nm} ${hx(median(g))} ${e(median(g), 9)}`);
  }
  const p = table(`${D}/P1.tab`); let pbad = 0; for (const r of p.values()) if ([1, 2, 3, 4, 5].some((s) => Math.abs(Math.log(r[s][T - 1])) > zW)) pbad++;
  console.log(`plant P1 (the diluted read, strength 1/2): G-ZERO fails at ${pbad} of ${p.size} modes`);
  const green = miss === 0 && modes === 3 * NM, conv = pbad >= 1;
  if (green) writeFileSync(`${D}/gamma.txt`, out.join('\n') + '\n');
  console.log(`G-ZERO ${green ? 'GREEN' : 'RED'}; plant P1 ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'geven') {
  const check = (f, mid) => { let ok = 0, tot = 0, w = 0, small = Infinity, ang = []; for (const line of lines(f)) { const v = line.split(' ').slice(2).map(fx); const dm = v.slice(2, 8), ev = v.slice(8, 10); tot++; w = Math.max(w, ev[0], ev[1]); const sp = Math.abs(dm[(mid + 1) % 6]); small = Math.min(small, sp); ang.push(v[10]); if (ev[0] <= EVEN && ev[1] <= EVEN && sp > SPLIT) ok++; } return { ok, tot, w, small, ang: median(ang) }; };
  let green = true, conv = true;
  for (const i of [0, 1, 2]) { const c = check(`${D}/C${i}.req.ref`, 3); console.log(`G-EVEN branch C, turn ${TURNS[i]}: the levels of the 2 pairs are the same within ${e(EVEN)} and E_1 - E_0 is over ${e(SPLIT)} at ${c.ok} of ${c.tot} modes (largest difference ${e(c.w)}; smallest split ${e(c.small)}; median angle between u_1 and u_-1 ${e(c.ang)} rad)`); green &&= c.ok === c.tot && c.tot === NM; }
  for (const i of [0, 1, 2]) { const c = check(`${D}/Y${i}.req.ref`, 0); console.log(`plant P2 (branch Z's levels given as branch C's), turn ${TURNS[i]}: G-EVEN fails at ${c.tot - c.ok} of ${c.tot} modes (largest difference ${e(c.w)})`); conv &&= c.ok === 0 && c.tot === NM; }
  console.log(`G-EVEN ${green ? 'GREEN' : 'RED'}; plant P2 ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gturn') {
  const frames = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const subs = (eps) => frames.flatMap(([a, b, c]) => [[a, 3], [b, 3], [c, 6], [b, 3], [a, 3]]).map(([ax, s]) => [hx(ax), hx(ax === 0 ? s * (1 + eps) : s)]).flat().join(' ');
  const toks = Array.from({ length: T }, (_, b) => String((54 * b) % (2 * L))).join(' ');
  const test = (line, want, mid) => { const w = line.split(' '); const key = Number(w[0].split('|')[1]), n2 = Math.floor(key / L), n3 = key % L, sh = mid * 2 * Math.PI / 3; const k = [0, 2 * Math.PI * n2 / L, 2 * Math.PI * n3 / L].map((x) => hx(x - sh)); return w[2] === String(L) && w[3] === k[0] && w[4] === k[1] && w[5] === k[2] && w[6] === '0' && w[10] === '15' && w.slice(11, 41).join(' ') === want && w.slice(w.length - T).join(' ') === toks; };
  let total = 0, ok = 0;
  const jobs = [...RUNS.map(([s, ti]) => [`C${s}`, TURNS[ti], 3]), ...RUNS.map(([s, ti]) => [`Y${s}`, TURNS[ti], 0]), ...STR.map(([, s]) => [`Z${s}`, 0, 3])];
  for (const [tag, eps, mid] of jobs) { const want = subs(eps); let t = 0, o = 0; for (const line of lines(`${D}/${tag}.req`)) { t++; if (test(line, want, mid)) o++; } console.log(`G-TURN ${tag}: ${o} of ${t} requests carry the turn ${eps} to the bit, the branch's base and V-C's plane`); total += t; ok += o; }
  let p = [0, 0]; const want = subs(TURNS[1]); for (const line of lines(`${D}/P3.req`)) { p[0]++; if (!test(line, want, 3)) p[1]++; }
  const green = ok === total && total > 0, conv = p[1] === p[0] && p[0] > 0;
  console.log(`G-TURN ${green ? 'GREEN' : 'RED'}: ${total - ok} of ${total} differ; plant P3 (all 3 directions turned) fails ${p[1]} of ${p[0]}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gbits') {
  const lane = new Map(lines(`${D}/C1.tab`).map(kv).map(([k, r]) => [k, r.trim()]));
  const ref = lines(`${D}/BT.ref.tab`).map(kv), pl = lines(`${D}/P4.ref.tab`).map(kv);
  const same = ref.filter(([k, r]) => lane.get(k) === r.trim()).length, differ = pl.filter(([k, r]) => lane.has(k) && lane.get(k) !== r.trim()).length;
  console.log(`G-BITS: ${same} of ${ref.length} referee series equal lane R's bit for bit`);
  console.log(`plant P4 (the turn moved by 1e-9 in the referee's copy): ${differ} of ${pl.length} series differ from lane R's`);
  const green = same === ref.length && ref.length === 96, conv = differ === pl.length && pl.length === 96;
  console.log(`G-BITS ${green ? 'GREEN' : 'RED'}; plant P4 ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'read') {
  const gam = lines(`${D}/gamma.txt`).map((l) => fx(l.split(' ')[1]));
  const NAMES = { C: ['o_1', 'o_2', 'e_1', 'e_2', 'e_3'], Y: ['z_1', 'z_2', 'z_3', 'z_4', 'z_5'] };
  // a branch: for each of its 5 light starts, mode by mode, the 5 rates, whether read, and the orders p and q
  const branch = (letter, opts = {}) => {
    const tabs = RUNS.map(([s]) => table(`${D}/${letter}${s}.tab`));
    const eps = TURNS.map((x) => (opts.squared ? x * x : x));
    const out = [];
    for (let i = 1; i <= 5; i++) {
      const st = { name: NAMES[letter][i - 1], modes: 0, read: 0, p: [], q: [], rate: RUNS.map(() => []), cell: 0, fourth: 0, frozen: 0 };
      for (const key of tabs[0].keys()) {
        st.modes++; let one = true; const g = [];
        RUNS.forEach(([, , si], r) => { const F = tabs[r].get(key)[opts.heavy ? 0 : i]; let gg = G(F); const a = G(F, 64, HALF), b = G(F, HALF, T); if (!(gg > zRate) || !(Math.abs(a - b) <= 0.125 * Math.max(Math.abs(a), Math.abs(b)))) one = false; if (opts.gamma) gg *= gam[si] ** -2; g.push(gg); st.rate[r].push(gg); });
        if (!one) continue;
        st.read++;
        const p = lsq(eps.map(Math.log), [g[0], g[1], g[2]].map(Math.log)), q = lsq([gam[0], gam[1], gam[2]].map(Math.log), [g[3], g[1], g[4]].map(Math.log));
        st.p.push(p); st.q.push(q);
        if (p > 1.5 && p < 2.5 && q > 0.5 && q < 1.5) st.cell++;
        if (p > 3.5 && p < 4.5) st.fourth++;
        if (q > -1.5 && q < -0.5) st.frozen++;
      }
      st.direct = 2 * st.cell > st.read && st.read > 0; st.isFourth = 2 * st.fourth > st.read && st.read > 0;
      out.push(st);
    }
    return out;
  };
  const gone = (bs) => bs.flat().filter((s) => 2 * s.read > s.modes).length;
  const lineO = (c) => { const S = c.filter((s) => s.direct).map((s) => s.name); return [S.length === 0 ? 'O-NONE' : S.join(',') === 'o_1,o_2' ? 'O-PAIR' : 'O-OTHER', S]; };
  const lineV = (c) => { const n4 = c.slice(2).filter((s) => s.isFourth).length; return [n4 === 3 ? 'V-FOURTH' : n4 === 0 ? 'V-NONE' : 'V-PART', n4]; };
  const lineB = (z) => { const nb = z.filter((s) => s.direct).length; return [nb === 0 ? 'B-NONE' : nb === 1 ? 'B-ONE' : 'B-PAIR', nb]; };
  const C = branch('C'), Z = branch('Y');
  if (plant === 'p5') { const k = gone([branch('C', { heavy: true }), branch('Y', { heavy: true })]); console.log(`plant P5 (the heavy start's series read in place of each light start's): ${k} of 10 starts read at more than half of the modes: ${k === 0 ? 'CONVICTED' : 'NOT CONVICTED'}`); done(k === 0); }
  const ok = gone([C, Z]);
  for (const s of [...C, ...Z]) console.log(`G-ONE ${s.name}: read at ${s.read} of ${s.modes} modes`);
  const green = ok === 10 && C[0].modes === NM;
  console.log(`G-ONE ${green ? 'GREEN' : 'RED'}: ${ok} of 10 light starts are read at more than half of the ${NM} modes`);
  if (!green) { console.log('NOT READ: a gate is red; no line is read'); done(false); }
  const [o, S] = lineO(C), [v, n4] = lineV(C), [b, nb] = lineB(Z);
  if (plant === 'p6') { const P = branch('C', { gamma: true }); const [o2, S2] = lineO(P); const conv = o === 'O-NONE' ? P[0].frozen !== C[0].frozen : o2 !== o; console.log(`plant P6 (every rate of branch C times Gamma_b^-2): line O gives ${o2} (${S2.join(', ') || 'no start'}) against ${o}; o_1's modes with q in (-1.5, -0.5): ${P[0].frozen} against ${C[0].frozen}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv); }
  if (plant === 'p7') { const P = branch('C', { squared: true }); const [v2, m4] = lineV(P); const conv = v === 'V-NONE' ? Math.abs(median(P[2].p) / median(C[2].p) - 0.5) < 1e-9 : v2 !== v; console.log(`plant P7 (the turns' labels squared): line V gives ${v2} (${m4} fourth starts) against ${v}; e_1's median p ${median(P[2].p).toFixed(3)} against ${median(C[2].p).toFixed(3)}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv); }
  if (plant === 'p8') { const nb2 = C.filter((s) => s.direct).length; const b2 = nb2 === 0 ? 'B-NONE' : nb2 === 1 ? 'B-ONE' : 'B-PAIR'; const conv = nb2 === S.length; console.log(`plant P8 (branch C's table given to line B's reader): line B gives ${b2}, ${nb2} starts, against line O's set of ${S.length}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv); }
  console.log(`line O: ${o}: the direct-second starts on branch C are ${S.join(', ') || 'none'}`);
  console.log(`line V: ${v}: ${n4} of the even three are fourth starts`);
  console.log(`line B: ${b}: ${nb} of branch Z's 5 light starts are direct-second starts`);
  for (const [nm, bs] of [['branch C', C], ['branch Z', Z]]) for (const s of bs) console.log(`beside, ${nm}, ${s.name}: read at ${s.read} of ${s.modes}; p median ${median(s.p).toFixed(3)} (${Math.min(...s.p).toFixed(3)} to ${Math.max(...s.p).toFixed(3)}), q median ${median(s.q).toFixed(3)} (${Math.min(...s.q).toFixed(3)} to ${Math.max(...s.q).toFixed(3)}); direct-second at ${s.cell}, fourth at ${s.fourth}; median rate at the 5 runs ${s.rate.map((r) => e(median(r))).join(', ')}`);
  console.log(`beside: Gamma_b = ${gam.map((x) => e(x, 6)).join(', ')} at strengths 3/4, 1/2, 1/4`);
  const tabs = [0, 1, 2].map((r) => table(`${D}/C${r}.tab`));
  console.log(`beside, branch C: the odd pair's summed rate over the even three's, median at the 3 turns: ${tabs.map((t) => median([...t.values()].map((r) => (G(r[1]) + G(r[2])) / (G(r[3]) + G(r[4]) + G(r[5])))).toFixed(4)).join(', ')}`);
  if (existsSync(`${D}/C1.req.ref`)) { const fr = lines(`${D}/C1.req.ref`).map((l) => l.split(' ').slice(13).map(fx)); console.log(`beside, branch C, the six-level form's rates at the middle turn, medians (heavy first, light rising): ${[0, 1, 2, 3, 4, 5].map((i) => e(median(fr.map((r) => r[i])))).join(', ')}`); }
  done(true);
} else { console.error('unknown command'); process.exit(2); }
