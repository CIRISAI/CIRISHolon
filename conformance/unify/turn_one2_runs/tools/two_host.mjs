// TURN-ONE-2 (conformance/unify/TURN_ONE2_STAKE.md, frozen at be0fad90; amendment 1): the host's gates, plants and lines. Built on
// TURN-ONE-1's one_host.mjs (55399a7f): its helpers, turn vectors, G-ZERO, G-HEAVY, G-FORM-PIN, G-PLACE and canon are kept as they
// were; the kernel cells are the 12 eigen-start cells X<car><lam> at the standing read (S/), each start one level's right vector.
// Every read is of tables the driver wrote; this host runs nothing.
//   node two_host.mjs vec <car O|F> <sigma-code h|1|2> <lam 1|s> [mean|x3] [bits] | vecaxis | vecplus | vecall | fcells | premodes
//   node two_host.mjs gcount <log> | gzero <dir> <L> | gheavy <dir> <L> | greplay <log> | gpin <log> | gpin2 <root> <rec-root>
//   node two_host.mjs gturn <dir> <L> | gray <dir> <L> | gbits <dir> <L> | gvec <root> | gplace <dir21> | gconv <root>
//   node two_host.mjs gcells <root> [--plant one|start|form] <start-table>    G-ONE-P, G-FORM-P on the 12 eigen-start cells
//   node two_host.mjs lines <root> [--plant box|hit|cross]                    the twelve lines, from the kernel's level rates
//   node two_host.mjs beside <root> | gsecond <log> | canon <dir>
//   node one_host.mjs canon <dir>
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const U = 2 ** -52;

const BOXES = [15, 21, 27]; // amendment 1: lane R refuses L > 32
const NMODES = { 15: 72, 21: 108, 27: 108, 33: 180 };
const STR = [['3/4', '34', 0.75], ['1/2', '12', 0.5], ['1/4', '14', 0.25]];
const SIG = { h: 0.5, 1: 1, 2: 2 };
// HAND-5 level 4: lambda = 1, and lambda* = 0.946455 by HAND-6's interpolation between 0.90 and 0.95
const X1 = [0.021411882388725895, 0.020993026489482414, 0.021704879734873256];
const X90 = [0.02197180406669597, 0.021563627940629666, 0.02223492264197635], X95 = [0.02170449513350105, 0.02129060273027114, 0.021982463309751187];
const LSTAR = 0.946455, FR = (LSTAR - 0.90) / 0.05;
const XS = X90.map((x, i) => x + FR * (X95[i] - x));
const mean3 = (a) => (a[0] + a[1] + a[2]) / 3;
const xOf = (lam, extra) => { const X = lam === 's' ? XS : X1; return extra === 'mean' ? mean3(X) : extra === 'x3' ? 3 * X[0] : X[0]; };
// the turn vectors as written in the stake (positions in operator order)
const POS = { O: [0, 4, 7, 11, 13], F: [0, 4, 5, 9, 10, 14] };
const AXISPOS = { 0: [0, 4, 7, 11, 13], 1: [1, 3, 5, 9, 12], 2: [2, 6, 8, 10, 14] };
const VC = [[0, 3], [1, 3], [2, 6], [1, 3], [0, 3], [1, 3], [2, 3], [0, 6], [2, 3], [1, 3], [2, 3], [0, 3], [1, 6], [0, 3], [2, 3]];
const vecOf = (pos, e) => Array.from({ length: 15 }, (_, i) => (pos.includes(i) ? e : 0));
const PHI = 9 / 7;
// line Q (KEYSTONE1_STAKE.md): m_2/m_3 against H, m_1/m_2 against N
const QH = [['up', 3.26e-3], ['down', 2.13e-2], ['charged leptons', 5.887e-2], ['neutrinos', 0.1787]];
const QN = [['up', 2.87e-6 / 1.45e-3], ['down', 0.65e-5 / 1.29e-4], ['charged leptons', 2.6935e-6 / 5.6745e-4], ['neutrinos', 0.0447 / 0.1787]];
const QHZ = [['up', 3.68e-3], ['down', 1.877e-2], ['charged leptons', 5.887e-2]];
const QNZ = [['up', 7.04e-6 / 3.56e-3], ['down', 1.54e-5 / 3.06e-4], ['charged leptons', 2.77713e-6 / 5.85042e-4]];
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
const median = (v) => { const s = [...v].filter(Number.isFinite).sort((a, b) => a - b), m = s.length; return m === 0 ? NaN : m % 2 ? s[(m - 1) / 2] : 0.5 * (s[m / 2 - 1] + s[m / 2]); };
const lsq = (xs, ys) => { let sx = 0, sy = 0, sxx = 0, sxy = 0; const m = xs.length; for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; } return (m * sxy - sx * sy) / (m * sxx - sx * sx); };
const G = (F, a, b) => { const xs = [], ys = []; for (let t = a; t <= b; t++) { xs.push(t); ys.push(Math.log(F[t - 1])); } return -lsq(xs, ys); };
const lines = (p) => readFileSync(p, 'utf8').split('\n').filter(Boolean);
const kv = (line) => { const i = line.indexOf(' '); return [line.slice(0, i), line.slice(i + 1)]; };
const table = (p) => { const m = new Map(); for (const line of lines(p)) { const [k, rest] = kv(line); const [, key, st] = k.split('|'); if (!m.has(key)) m.set(key, []); m.get(key)[Number(st)] = rest.trim().split(' ').map(fx); } return m; };
const canon = (text) => createHash('sha256').update(text.split('\n').filter(Boolean).sort().map((l) => l + '\n').join('')).digest('hex');
// one rate over a window [a, T], halves split at the middle
const oneRate = (F, zRate, a, T) => { const mid = Math.round((a + T) / 2); const g = G(F, a, T), x = G(F, a, mid), y = G(F, mid, T); return g > zRate && Math.abs(x - y) <= 0.125 * Math.max(Math.abs(x), Math.abs(y)); };
const cGamma = (t, L) => { const c = 1 - Math.sqrt(1 - t); return -Math.log((1 - 3 * c / L) ** 2 + 3 * t / (L * L)); };
// the form's lev rows: key -> { rates (6, ascending), conv, w: 6 levels x 7 (6 content weights, weight on b) }
const flev = (p) => new Map(lines(p).map((l) => { const w = l.split(' '); return [w[0], { rates: w.slice(1, 7).map(fx), conv: w[7] === '1', w: [0, 1, 2, 3, 4, 5].map((j) => w.slice(8 + 7 * j, 15 + 7 * j).map(fx)) }]; }));
const label = (w7) => { let b = 0; for (let i = 1; i < 6; i++) if (w7[i] > w7[b]) b = i; return b; }; // 0 pair1 even, 1 pair1 odd, 2 pair2 even, 3 pair2 odd, 4 middle, 5 edge
const heavyIdx = (v) => { let b = 0; for (let j = 1; j < 6; j++) if (v.w[j][6] > v.w[b][6]) b = j; return b; };
const KCELLS = []; for (const car of ['O', 'F']) for (const sg of ['h', '1', '2']) for (const [, sfx] of STR) KCELLS.push({ car, sg, sfx, tag: `K${car}${sg}x${sfx}` });
const FCELLS = []; for (const car of ['O', 'F']) for (const sg of ['h', '1', '2']) for (const lam of ['1', 's']) FCELLS.push({ car, sg, lam, extra: '-', tag: `${car}${sg}${lam}` });
const FBESIDE = [{ car: 'F', sg: '1', lam: '1', extra: 'x3', tag: 'F1x3' }, { car: 'O', sg: '1', lam: '1', extra: 'mean', tag: 'O1m' }, { car: 'F', sg: '1', lam: '1', extra: 'mean', tag: 'F1m' },
  { car: 'O', sg: '1', lam: 's', extra: 'mean', tag: 'O1sm' }, { car: 'F', sg: '1', lam: 's', extra: 'mean', tag: 'F1sm' }];
const cmd = process.argv[2];
const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : null;
const done = (ok) => process.exit(ok ? 0 : 1);
const say = (s) => console.log(s);
const A = process.argv;

// TURN-ONE-2: the 12 eigen-start cells (standing read, sigma = 1) and the forms they start from
const XCELLS = []; for (const car of ['O', 'F']) for (const lam of ['1', 's']) XCELLS.push({ car, lam, tag: `X${car}${lam}`, form: `${car}1${lam}` });
const TS0 = 512, TS1 = 4096; // the standing read's window
const bP = (L) => 16 * L * U + 2 * 216 * U * 1e-3 * 30;
// the vec columns of a lev row written with vec=1: per level x (12), residual, plant residual; then 6 spinors (24)
// amendment 3: the vec tail, 22 a level: x (12), residual, steps, z (re, im), the five other levels' residuals here, the assigned record index
const fvec = (p) => new Map(lines(p).map((l) => { const w = l.split(' '); const b = 50, at = (k, i) => w[b + 22 * k + i]; return [w[0], { res: [0, 1, 2, 3, 4, 5].map((k) => fx(at(k, 12))), steps: [0, 1, 2, 3, 4, 5].map((k) => Number(at(k, 13))), cross: [0, 1, 2, 3, 4, 5].map((k) => [0, 1, 2, 3, 4].map((i) => fx(at(k, 16 + i)))), assign: [0, 1, 2, 3, 4, 5].map((k) => Number(at(k, 21))), dk: w[b + 22 * 6 + 24] }]; }));
const crossAt = (v, k, j) => v.cross[k][j < k ? j : j - 1]; // the residual of level j's vector at level k
const FORMS36 = (car) => FCELLS.filter((c) => c.car === car);
// the kernel's level rates at one cell: key -> [{ one, G }] x 6 (start i = level i in rate order)
const levelRates = (p, L, plantOne) => { const t = table(p), out = new Map();
  for (const [key, r] of t) { out.set(key, r.map((F0) => { let F = F0.slice(0, TS1); if (plantOne) { const g0 = G(F, TS0, TS1); F = Array.from({ length: TS1 }, (_, i) => Math.exp(-g0 * (i + 1) * (i + 1) / 2048)); } return { one: oneRate(F, 4 * L * U, TS0, TS1), G: G(F, TS0, TS1) }; })); }
  return out; };

if (cmd === 'gcount') {
  const got = new Map(); for (const l of lines(A[3])) { const w = l.split(' '); if (w[0] === 'count') got.set(`${w[1]} ${w[2]}`, Number(w[3])); }
  let green = true; for (const L of BOXES) { const n = got.get(`${L} rule`); say(`G-COUNT box ${L}: ${n} mirror modes, against ${NMODES[L]}`); green &&= n === NMODES[L]; }
  const p = got.get('27 nocone'); const conv = p !== undefined && p !== 108;
  say(`P-COUNT (the cone exclusion dropped): box 27 gives ${p} (it must give 144): ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  say(`G-COUNT ${green ? 'GREEN' : 'RED'}; P-COUNT ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'greplay') {
  // lines `<name> <digest new> <digest record>`: SO, SF (unplanted, must equal) and PSO (eps doubled, must differ)
  const m = lines(A[3]).map((l) => l.split(' ')); let ok = 0, n = 0, conv = true;
  for (const [nm, a, b] of m) { if (nm.startsWith('P')) { conv &&= a !== b; say(`P-REPLAY ${nm}: ${a === b ? 'equal' : 'differs'}`); } else { n++; if (a === b) ok++; say(`G-REPLAY ${nm}: ${a === b ? 'equal' : 'DIFFERS'} (${a})`); } }
  const green = ok === n && n === 2; say(`G-REPLAY ${green ? 'GREEN' : 'RED'}: ${ok} of ${n} equal; P-REPLAY ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gpin2') {
  // amendment 3, G-FORM-PIN's vec clause: at every mode where all six levels took zero steps, the vec=1 row's rate and weight columns
  // equal the record's row byte for byte (the convergence column excluded); beside, the largest relative difference of the rates
  const R = A[3], REC = A[4]; let green = true;
  for (const L of BOXES) for (const c of XCELLS) { const V = fvec(`${R}/L${L}/${c.form}.flev`); const a = new Map(lines(`${R}/L${L}/${c.form}.flev`).map((l) => { const w = l.split(' '); return [w[0], w]; })), b = new Map(lines(`${REC}/L${L}/${c.form}.flev`).map((l) => { const w = l.split(' '); return [w[0], w]; }));
    let z = 0, eq = 0, md = 0; for (const [key, v] of V) { const wa = a.get(key), wb = b.get(key); for (let k = 1; k <= 6; k++) md = Math.max(md, Math.abs(fx(wa[k]) - fx(wb[k])) / Math.abs(fx(wa[k])));
      if (v.steps.every((x) => x === 0)) { z++; if ([...wa.slice(1, 7), ...wa.slice(8, 50)].join(' ') === [...wb.slice(1, 7), ...wb.slice(8, 50)].join(' ')) eq++; } }
    if (eq !== z) green = false; say(`G-FORM-PIN vec box ${L} ${c.form}: ${eq} of ${z} zero-step modes equal the record byte for byte; the rates' largest relative difference from the record ${e(md, 3)}`); }
  say(`G-FORM-PIN vec ${green ? 'GREEN' : 'RED'}`); done(green);
} else if (cmd === 'gturn') {
  const D = A[3], L = Number(A[4]);
  const subsOf = (v) => VC.map(([ax, s], i) => `${hx(ax)} ${hx(s * (1 + v[i]))}`).join(' ');
  const test = (line, want) => { const w = line.split(' '); return w[2] === String(L) && w[6] === '0' && w[10] === '15' && w.slice(11, 41).join(' ') === want; };
  const check = (file, v) => { let t = 0, o = 0; for (const line of lines(file)) { t++; if (test(line, subsOf(v))) o++; } return [t, o]; };
  let total = 0, ok = 0;
  for (const c of XCELLS) { const [t, o] = check(`${D}/S/${c.tag}.req`, vecOf(POS[c.car], xOf(c.lam))); total += t; ok += o; if (t !== o) say(`G-TURN box ${L} ${c.tag}: ${t - o} of ${t} differ`); }
  for (const [, sfx] of STR) { const [t, o] = check(`${D}/Z${sfx}.req`, vecOf([], 0)); total += t; ok += o; }
  let conv = true;
  if (L === 21) { const [t, o] = check(`${D}/S/PT.req`, vecOf(POS.O, X1[0])); conv = o === 0 && t > 0; say(`P-TURN (T-FRAME's factor at all 15 positions, in place of T-ONE's): ${t - o} of ${t} fail G-TURN: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); }
  const green = ok === total && total > 0;
  say(`G-TURN box ${L} ${green ? 'GREEN' : 'RED'}: ${total - ok} of ${total} requests differ from the written vectors${L === 21 ? `; P-TURN ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv);
} else if (cmd === 'gray') {
  // G-RAY and G-EMBED from br3ref's .ray rows `<tag> <key> vmin ray emb`; plants on box 21: PRAY (xshift=1), PEMB (xconj=1)
  const D = A[3], L = Number(A[4]); let green = true, n = 0, rayBad = 0, embBad = 0, vminAll = Infinity, rayMax = 0, embMax = 0;
  const rd = (p) => lines(p).map((l) => { const w = l.split(' '); return { vmin: fx(w[2]), ray: fx(w[3]), emb: fx(w[4]) }; });
  const bR = (r) => 256 * U / r.vmin;
  for (const c of XCELLS) for (const r of rd(`${D}/S/${c.tag}.req.ray`)) { n++; vminAll = Math.min(vminAll, r.vmin); rayMax = Math.max(rayMax, r.ray); embMax = Math.max(embMax, r.emb); if (!(r.ray <= bR(r))) rayBad++; if (!(r.emb <= 2 * bR(r) + 16 * U)) embBad++; }
  green = rayBad === 0 && embBad === 0 && n === 4 * NMODES[L];
  say(`G-RAY box ${L}: ${n - rayBad} of ${n} modes within b_R (min |v| ${f(vminAll, 4)}, b_R at most ${e(256 * U / vminAll, 3)}; largest 1 - |overlap| ${e(rayMax, 3)})`);
  say(`G-EMBED box ${L}: ${n - embBad} of ${n} modes within 2 b_R + 16 ulp (largest ${e(embMax, 3)})`);
  let conv = true;
  if (L === 21) { const pr = rd(`${D}/S/PRAY.req.ray`), pe = rd(`${D}/S/PEMB.req.ray`); const rp = pr.filter((r) => r.ray <= bR(r)).length, ep = pe.filter((r) => r.emb <= 2 * bR(r) + 16 * U).length;
    const cr = rp === 0, ce = ep * 2 <= pe.length; conv = cr && ce;
    say(`P-RAY (copy J+1's spinor for copy J): G-RAY passes at ${rp} of ${pr.length}: ${cr ? 'CONVICTED' : 'NOT CONVICTED'}`);
    say(`P-EMBED (conj(x_k)): G-EMBED passes at ${ep} of ${pe.length}: ${ce ? 'CONVICTED' : 'NOT CONVICTED'}`); }
  say(`G-RAY, G-EMBED box ${L} ${green ? 'GREEN' : 'RED'}${L === 21 ? `; P-RAY, P-EMBED ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv);
} else if (cmd === 'gbits') {
  const D = A[3], L = Number(A[4]); let same = 0, n = 0, differ = 0, pn = 0;
  for (const car of ['O', 'F']) { const lane = new Map(lines(`${D}/S/X${car}1.tab`).map(kv).map(([k, r]) => [k, r.trim()]));
    for (const [k, r] of lines(`${D}/S/B${car}.ref.tab`).map(kv)) { n++; if (lane.get(k) === r.trim()) same++; }
    for (const [k, r] of lines(`${D}/S/P${car}.ref.tab`).map(kv)) { pn++; if (lane.has(k) && lane.get(k) !== r.trim()) differ++; } }
  const green = same === n && n === 192, conv = differ === pn && pn === 192;
  say(`G-BITS box ${L}: ${same} of ${n} referee series equal lane R's bit for bit (T-ONE and T-FRAME eigen-starts); P-BITS (the turn moved by 1e-9): ${differ} of ${pn} differ`);
  say(`G-BITS box ${L} ${green ? 'GREEN' : 'RED'}; P-BITS ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gvec') {
  // amendment 3: G-VEC at the 12 kernel cells, G-DISTINCT and G-ASSIGN at the 36 form cells, each carrier apart; P-VEC, P-DISTINCT,
  // P-ASSIGN on box 21 T-ONE (PD.flev: plant=dup); writes VEC_O and VEC_F, GREEN or RED
  const R = A[3]; const bar = (L) => 2 * bP(L); const st = { O: true, F: true }; let pvec = false, pdist = false, passg = false;
  for (const car of ['O', 'F']) for (const L of BOXES) for (const c of FORMS36(car)) { const V = fvec(`${R}/L${L}/${c.tag}.flev`), F = flev(`${R}/L${L}/${c.tag}.flev`); const kern = c.sg === '1';
    let vbad = 0, dbad = 0, abad = 0, worst = 0, ppass = 0, n = 0; const gaps = [], badl = [], dl = [], al = []; // amendment 6: dl, al hold what fails G-DISTINCT (mode:level's root:vector's level:residual) and G-ASSIGN (mode:level:record's level:residual)
    for (const [key, v] of V) { n++; const r = F.get(key).rates; for (let k = 0; k < 5; k++) gaps.push((r[k + 1] - r[k]) / r[k + 1]);
      if (kern) { worst = Math.max(worst, ...v.res); if (v.res.some((x) => !(x <= bar(L)))) { vbad++; v.res.forEach((x, k) => { if (!(x <= bar(L))) badl.push(`${key}:${k + 1}:${e(x, 2)}`); }); } if ([0, 1, 2, 3, 4, 5].every((k) => crossAt(v, k, (k + 1) % 6) <= bar(L))) ppass++; }
      let dOk = true; for (let k = 0; k < 6; k++) for (let j = 0; j < 6; j++) if (j !== k && !(crossAt(v, k, j) > bar(L))) { dOk = false; dl.push(`${key}:${k + 1}:${j + 1}:${e(crossAt(v, k, j), 2)}`); } if (!dOk) dbad++;
      if (v.assign.some((j, k) => j !== k)) { abad++; v.assign.forEach((j, k) => { if (j !== k) al.push(`${key}:${k + 1}:${j + 1}:${e(v.res[k], 2)}`); }); } }
    gaps.sort((a, b) => a - b);
    say(`box ${L} ${c.tag}: ${kern ? `G-VEC ${n - vbad} of ${n} modes within 2 b_P = ${e(bar(L), 3)} (largest ${e(worst, 3)})${badl.length ? ' [' + badl.join(' ') + ']' : ''}; ` : ''}G-DISTINCT ${n - dbad} of ${n}${dl.length ? ' [' + dl.join(' ') + ']' : ''}; G-ASSIGN ${n - abad} of ${n}${al.length ? ' [' + al.join(' ') + ']' : ''}; smallest neighbour gap ${e(gaps[0], 3)}`);
    if (vbad || dbad || abad || n !== NMODES[L]) st[car] = false;
    if (L === 21 && c.tag === 'O11') pvec = ppass * 2 <= n; }
  { const V = fvec(`${R}/L21/PD.flev`); let dfail = 0, afail = 0, n = 0; for (const v of V.values()) { n++; let dOk = true; for (let k = 0; k < 6; k++) for (let j = 0; j < 6; j++) if (j !== k && !(crossAt(v, k, j) > bar(21))) dOk = false; if (!dOk) dfail++; if (v.assign.some((j, k) => j !== k)) afail++; }
    pdist = dfail * 2 > n; passg = afail * 2 > n; say(`P-DISTINCT, P-ASSIGN (box 21 O11, the second level started from the first's root): G-DISTINCT fails at ${dfail} of ${n}, G-ASSIGN at ${afail} of ${n}: ${pdist ? 'CONVICTED' : 'NOT CONVICTED'}, ${passg ? 'CONVICTED' : 'NOT CONVICTED'}`); }
  say(`P-VEC (box 21 O11) ${pvec ? 'CONVICTED' : 'NOT CONVICTED'}`);
  for (const car of ['O', 'F']) writeFileSync(`${R}/VEC_${car}`, st[car] ? 'GREEN\n' : 'RED\n');
  say(`G-VEC, G-DISTINCT, G-ASSIGN: T-ONE ${st.O ? 'GREEN' : 'RED'}, T-FRAME ${st.F ? 'GREEN' : 'RED'}`);
  say(`gvec plants ${pvec && pdist && passg ? 'CONVICTED' : 'NOT CONVICTED'}`); done(pvec && pdist && passg);
} else if (cmd === 'gconv') {
  // amendment 3: every level at the 36 form cells a converged eigenpair (residual at or under 2 b_P), each carrier apart; P-CONV
  // (PC.flev: box 21 T-ONE, plant=nopolish); writes CONV_O and CONV_F
  const R = A[3]; const st = { O: true, F: true };
  const bad = (p, L) => { const V = fvec(p); const out = []; for (const [key, v] of V) v.res.forEach((x, k) => { if (!(x <= 2 * bP(L))) out.push(`${key}:${k + 1}:${e(x, 2)}:${v.steps[k]}`); }); return { out, n: V.size }; };
  for (const car of ['O', 'F']) for (const L of BOXES) for (const c of FORMS36(car)) { const r = bad(`${R}/L${L}/${c.tag}.flev`, L); if (r.out.length || r.n !== NMODES[L]) { st[car] = false; say(`G-CONV: L${L} ${c.tag} ${r.out.length} levels not converged (mode:level:residual:steps) ${r.out.join(' ')}`); } }
  const p = bad(`${R}/L21/PC.flev`, 21); const conv = p.out.length > 0;
  say(`P-CONV (box 21 O11, no level polished): ${p.out.length} levels not converged: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  for (const car of ['O', 'F']) writeFileSync(`${R}/CONV_${car}`, st[car] ? 'GREEN\n' : 'RED\n');
  say(`G-CONV: T-ONE ${st.O ? 'GREEN' : 'RED'}, T-FRAME ${st.F ? 'GREEN' : 'RED'}; P-CONV ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv);
} else if (cmd === 'gcells') {
  const R = A[3]; let gOne = true, gForm = true, nOneBad = 0, nFormBad = 0, fmin = Infinity, fmax = -Infinity;
  const read = (L, tab, Fv) => { const K = levelRates(tab, L, plant === 'one'); const one = [0, 0, 0, 0, 0, 0], q = [[], [], [], [], [], []];
    for (const [key, ls] of K) { const fv = Fv.get(key); ls.forEach((s, k) => { if (s.one) { one[k]++; if (fv) q[k].push(s.G / fv.rates[k]); } }); }
    return { one, q: q.map(median), n: K.size }; };
  if (plant === 'start') { // P-START: TURN-ONE-1's own starts (b and the walk's five light vectors) at box 21, T-ONE, lambda = 1
    const K = levelRates(A[A.indexOf('--plant') + 2], 21, false); const one = [0, 0, 0, 0, 0, 0]; for (const ls of K.values()) ls.forEach((s, k) => { if (s.one) one[k]++; });
    const passes = one.every((x) => x * 2 > K.size); say(`P-START (TURN-ONE-1's own starts, box 21, T-ONE, lambda 1): one rate at ${one.join(', ')} of ${K.size}; G-ONE-P ${passes ? 'passes' : 'red'}: ${passes ? 'NOT CONVICTED' : 'CONVICTED'}`); done(!passes); }
  for (const L of BOXES) for (const c of XCELLS) {
    let Fv = flev(`${R}/L${L}/${c.form}.flev`); if (plant === 'form' && L === 21 && c.tag === 'XO1') Fv = flev(`${R}/L21/PFORM.flev`);
    const r = read(L, `${R}/L${L}/S/${c.tag}.tab`, Fv);
    const oneOk = r.one.every((x) => x * 2 > NMODES[L]) && r.n === NMODES[L]; if (!oneOk) { gOne = false; nOneBad++; }
    const fOk = r.q.every((x) => x >= 0.875 && x <= 1.125); if (!fOk) { gForm = false; nFormBad++; } for (const x of r.q) if (Number.isFinite(x)) { fmin = Math.min(fmin, x); fmax = Math.max(fmax, x); }
    say(`  box ${L} ${c.tag}: one rate at ${r.one.join(' ')} of ${r.n}; G_k / g_k by level ${r.q.map((x) => f(x, 4)).join(' ')}`); }
  say(`G-ONE-P ${gOne ? 'GREEN' : 'RED'}: ${nOneBad} of 12 cells with a start one rate at not more than half of the modes`);
  say(`G-FORM-P ${gForm ? 'GREEN' : 'RED'}: G_k / g_k medians from ${f(fmin)} to ${f(fmax)}; ${nFormBad} of 12 cells outside [0.875, 1.125]`);
  if (plant) { const conv = plant === 'one' ? !gOne : plant === 'form' ? !gForm : false; say(`plant ${plant}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv); }
  say(`GCELLS ${gOne && gForm ? 'GREEN' : 'RED'}`); done(gOne && gForm);
} else if (cmd === 'lines') {
  const R = A[3]; const out = [];
  const gatesGreen = existsSync(`${R}/GATES_GREEN`) || plant !== null; // line plants are read with the gates taken as green
  // amendment 3: G-VEC, G-DISTINCT, G-ASSIGN and G-CONV gate their own carrier's lines; P-SCOPE reads T-ONE's G-CONV with P-CONV's planted cell
  // amendment 6: the planted cell is read, and T-ONE is red when it holds a level over 2 b_P
  const scopeRed = plant === 'scope' && [...fvec(`${R}/L21/PC.flev`).values()].some((v) => v.res.some((x) => !(x <= 2 * bP(21))));
  const carrierGreen = (car) => { if (plant === 'scope' && car === 'O') return !scopeRed; if (plant !== null && plant !== 'scope') return true; return ['VEC', 'CONV'].every((g) => existsSync(`${R}/${g}_${car}`) && readFileSync(`${R}/${g}_${car}`, 'utf8').trim() === 'GREEN'); };
  const wb = (v, j) => v.w[j][6];
  for (const car of ['O', 'F']) for (const lam of ['1', 's']) {
    const Fs = {}, K = {}; for (const L of BOXES) { Fs[L] = Object.fromEntries(['h', '1', '2'].map((sg) => [sg, flev(plant === 'scope' && L === 21 && `${car}${sg}${lam}` === 'O11' ? `${R}/L21/PC.flev` : `${R}/L${L}/${car}${sg}${lam}.flev`)])); K[L] = levelRates(`${R}/L${L}/S/X${car}${lam}.tab`, L, false); }
    if (plant === 'cross') for (const L of BOXES) for (const v of Fs[L]['2'].values()) { const sw = [1, 0, 3, 2, 5, 4]; const w = v.w.map((_, j) => v.w[sw[j]].slice(0, 6).concat([v.w[j][6]])); v.w = w; }
    for (const ratio of ['P', 'H', 'N']) {
      let notRead = !gatesGreen || !carrierGreen(car); const box = {}, fbox = {}, crossedBy = {}, enter = {}, expo = {};
      for (const L of BOXES) {
        const F1 = Fs[L]['1']; let crossed = 0, entered = 0; const vals = [], fvals = { h: [], 1: [], 2: [] };
        for (const key of F1.keys()) {
          const at = ['h', '1', '2'].map((sg) => Fs[L][sg].get(key));
          if (at.some((v) => !v || v.rates.slice(0, 6).some((x) => !Number.isFinite(x) || x <= 4 * L * U))) notRead = true;
          let cr = false;
          if (ratio === 'H') { const l5 = at.map((v) => label(v.w[4])), l6 = at.map((v) => label(v.w[5])); if (new Set(l5).size > 1 || new Set(l6).size > 1 || at.some((v) => [0, 1, 2, 3].some((j) => wb(v, j) > wb(v, 4) && wb(v, j) > wb(v, 5)))) cr = true; }
          if (ratio === 'N') { const l1 = at.map((v) => label(v.w[0])), l2 = at.map((v) => label(v.w[1])); if (new Set(l1).size > 1 || new Set(l2).size > 1) cr = true; }
          const pIdx = (v) => { const ls = v.w.map(label); const a = ls.filter((x) => x === 3).length, b = ls.filter((x) => x === 1).length; return a === 1 && b === 1 ? [ls.indexOf(3), ls.indexOf(1)] : null; };
          if (ratio === 'P') { const ix = at.map(pIdx); if (ix.some((x) => !x) || new Set(ix.map((x) => x.join())).size > 1) cr = true; }
          if (cr) { crossed++; continue; }
          const ij = ratio === 'H' ? [4, 5] : ratio === 'N' ? [0, 1] : pIdx(at[1]);
          ['h', '1', '2'].forEach((sg, k) => { const g = at[k].rates; const jj = ratio === 'P' ? pIdx(at[k]) : ij; fvals[sg].push(g[jj[0]] / g[jj[1]]); });
          const ks = K[L].get(key); if (ks && ks[ij[0]].one && ks[ij[1]].one) { entered++; vals.push(ks[ij[0]].G / ks[ij[1]].G); }
        }
        crossedBy[L] = crossed; enter[L] = entered; box[L] = median(vals); fbox[L] = median(fvals['1']);
        expo[L] = lsq(['h', '1', '2'].map((sg) => Math.log(SIG[sg])), ['h', '1', '2'].map((sg) => Math.log(median(fvals[sg]))));
      }
      if (plant === 'box') box[27] = 0.5 * (box[15] + box[21]) * PHI ** 3;
      let value = median(BOXES.map((L) => box[L])); const fvalue = median(BOXES.map((L) => fbox[L]));
      const targets = ratio === 'H' ? QH : ratio === 'N' ? QN : [['four', 4]];
      if (plant === 'hit' && ratio !== 'P') { value = ratio === 'H' ? 2.13e-2 : 0.65e-5 / 1.29e-4; for (const L of BOXES) box[L] = value; }
      const free = BOXES.every((L) => box[L] / value <= PHI && value / box[L] <= PHI);
      const isCrossed = BOXES.some((L) => crossedBy[L] * 2 > NMODES[L]);
      const few = BOXES.some((L) => enter[L] * 2 <= NMODES[L] - crossedBy[L]);
      const near = (fac) => { const hits = []; for (const [s, m] of targets) for (const [rd, mm] of ratio === 'P' ? [['', m]] : [['A', m], ['B', m * m]]) if (value / mm <= fac && mm / value <= fac) hits.push(`${s}${rd ? ` (reading ${rd})` : ''}`); return hits; };
      let nearest = null; for (const [s, m] of targets) for (const [rd, mm] of ratio === 'P' ? [['', m]] : [['A', m], ['B', m * m]]) { const fac = Math.max(value / mm, mm / value); if (!nearest || fac < nearest[2]) nearest = [s, rd, fac]; }
      let br, why = '';
      if (notRead) br = 'NOT-READ';
      else if (isCrossed && plant !== 'hit') br = 'CROSSED';
      else if (few && plant !== 'hit') br = 'FEW';
      else if (!free && plant !== 'hit') br = 'BOX';
      else if (ratio === 'P') br = near(PHI).length ? 'FOUR' : 'P-OFF';
      else if (near(PHI).length) { br = 'HIT'; why = near(PHI).join(', '); }
      else if (value >= 0.5) br = 'ONE-SCALE';
      else if (near(PHI * PHI).length) { br = 'ORDER'; why = near(PHI * PHI).join(', '); }
      else br = 'AWAY';
      out.push({ car, lam, ratio, br, why, value, fvalue, box, fbox, crossedBy, enter, expo, nearest });
    }
  }
  const name = (o) => `${o.ratio}-${o.car === 'O' ? 'ONE' : 'FRAME'}-${o.lam === '1' ? '1' : 'star'}`;
  if (plant) {
    let conv;
    if (plant === 'box') { const el = out.filter((o) => o.br !== 'CROSSED' && o.br !== 'NOT-READ'); conv = el.length > 0 && el.every((o) => o.br === 'BOX'); }
    if (plant === 'hit') conv = out.filter((o) => o.ratio !== 'P').every((o) => o.br === 'HIT' && o.why.includes('down (reading A)'));
    if (plant === 'cross') conv = out.every((o) => o.br === 'CROSSED');
    if (plant === 'scope') { const un = JSON.parse(readFileSync(`${R}/lines_unplanted.json`, 'utf8')); conv = out.filter((o) => o.car === 'O').every((o) => o.br === 'NOT-READ') && out.filter((o) => o.car === 'F').every((o) => o.br === un[name(o)]); }
    for (const o of out) say(`  ${name(o)}: ${o.br} ${o.why}`);
    say(`plant ${plant}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv);
  }
  writeFileSync(`${R}/lines_unplanted.json`, JSON.stringify(Object.fromEntries(out.map((o) => [name(o), o.br]))));
  for (const o of out) {
    say(`line ${name(o)}: ${o.br}${o.why ? ` (${o.why})` : ''}; value ${e(o.value, 5)}; boxes ${BOXES.join(', ')}: ${BOXES.map((L) => e(o.box[L], 4)).join(', ')}; entered ${BOXES.map((L) => `${o.enter[L]}/${NMODES[L] - o.crossedBy[L]}`).join(', ')}; crossed ${BOXES.map((L) => `${o.crossedBy[L]}/${NMODES[L]}`).join(', ')}; the form's value ${e(o.fvalue, 5)} (boxes ${BOXES.map((L) => e(o.fbox[L], 4)).join(', ')}); exponent in the turn (form) ${BOXES.map((L) => f(o.expo[L], 3)).join(', ')}; nearest ${o.nearest[0]}${o.nearest[1] ? ` (reading ${o.nearest[1]})` : ''} at a factor ${f(o.nearest[2], 3)}`);
  }
  done(true);
} else if (cmd === 'beside') {
  const R = A[3];
  const byContent = (F) => { const a = [], b = []; for (const v of F.values()) { const ls = v.w.map(label); const i1 = ls.indexOf(1), i3 = ls.indexOf(3); if (i1 >= 0) a.push(v.rates[i1] / v.rates[5]); if (i1 >= 0 && i3 >= 0) b.push(v.rates[i3] / v.rates[i1]); } return [median(a), median(b)]; };
  for (const L of BOXES) for (const c of XCELLS) { const F = flev(`${R}/L${L}/${c.form}.flev`), K = levelRates(`${R}/L${L}/S/${c.tag}.tab`, L, false); const q = [[], [], [], [], [], []], wbs = [[], [], [], [], [], []];
    for (const [key, ls] of K) { const v = F.get(key); ls.forEach((s, k) => { if (s.one) q[k].push(s.G / v.rates[k]); wbs[k].push(v.w[k][6]); }); }
    const [h1, p21] = byContent(F);
    say(`beside box ${L} ${c.tag}: G_k / g_k ${q.map((x) => f(median(x), 4)).join(' ')}; w_b ${wbs.map((x) => f(median(x), 3)).join(' ')}; by content (form): pair 1 odd / g_6 ${e(h1, 4)}, pair 2 odd / pair 1 odd ${e(p21, 4)}`); }
  for (const [nm, Q] of [['H', QH], ['N', QN]]) { const iv = []; for (const [, m] of Q) for (const mm of [m, m * m]) iv.push([Math.max(Math.log(mm / (PHI * PHI)), Math.log(1e-6)), Math.min(Math.log(mm * PHI * PHI), Math.log(0.5))]);
    iv.sort((x, y) => x[0] - y[0]); let cov = 0, cur = null; for (const [a, b] of iv) { if (b <= a) continue; if (!cur || a > cur[1]) { if (cur) cov += cur[1] - cur[0]; cur = [a, b]; } else cur[1] = Math.max(cur[1], b); } if (cur) cov += cur[1] - cur[0];
    say(`the union of the HIT and ORDER windows for ${nm} covers ${f(cov / (Math.log(0.5) - Math.log(1e-6)), 4)} of (1e-6, 0.5) in log`); }
  say(`measured at M_Z, beside: H ${QHZ.map(([s, m]) => `${s} ${e(m, 4)}`).join(', ')}; N ${QNZ.map(([s, m]) => `${s} ${e(m, 4)}`).join(', ')}`);
  done(true);
} else if (cmd === 'gsecond') {
  // lines `second box <L>: <a> of <n> tables equal ...` and `P-SECOND <same|differs>`
  const t = lines(A[3]); let green = true, conv = false;
  for (const l of t) { const m = l.match(/second read box (\d+): (\d+) of (\d+)/); if (m) green &&= m[2] === m[3] && Number(m[3]) === 4; if (l.startsWith('P-SECOND')) conv = l.includes('differs'); }
  say(`G-SECOND ${green ? 'GREEN' : 'RED'}; P-SECOND ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'vec') {
  const v = vecOf(POS[A[3]], SIG[A[4]] * xOf(A[5], A[6] && A[6] !== 'bits' ? A[6] : null)); say(A.includes('bits') ? v.map(hx).join(',') : JSON.stringify(v));
} else if (cmd === 'vecaxis') {
  const v = vecOf(AXISPOS[Number(A[3])], SIG[A[4]] * xOf(A[5])); say(A.includes('bits') ? v.map(hx).join(',') : JSON.stringify(v));
} else if (cmd === 'vecplus') {
  const v = vecOf(POS[A[3]], SIG[A[4]] * xOf(A[5])).map((x, i) => (POS[A[3]].includes(i) ? x + 1e-9 : 0)); say(v.map(hx).join(','));
} else if (cmd === 'vecall') {
  const e0 = SIG[A[4]] * xOf(A[5]); say(Array.from({ length: 15 }, () => hx(e0)).join(','));
} else if (cmd === 'kcells') { for (const c of KCELLS) say(`${c.car} ${c.sg} ${c.sfx} ${c.tag}`);
} else if (cmd === 'fcells') { for (const c of [...FCELLS, ...FBESIDE]) say(`${c.car} ${c.sg} ${c.lam} ${c.extra} ${c.tag}`);
} else if (cmd === 'premodes') {
  const L = Number(A[4]), p = Number(A[5]); const keys = [...new Set(lines(A[3]).map((l) => Number(l.split(' ')[1])))];
  for (const key of keys) { const n2 = Math.floor(key / L) % L, n3 = key % L; const m = [0, 0, 0]; m[p % 3] = 0; m[(p + 1) % 3] = n2; m[(p + 2) % 3] = n3; say(m.join(' ')); }
} else if (cmd === 'gzero') {
  const D = A[3], L = Number(A[4]), T = 512, zW = 4 * L * U * T; let miss = 0, modes = 0; const out = [];
  for (const [nm, sfx] of STR) { const t = table(`${D}/Z${sfx}.tab`); const g = []; let bad = 0, worst = 0;
    for (const r of t.values()) { g.push(-Math.log(r[0][0])); const w = Math.max(...[1, 2, 3, 4, 5].map((s) => Math.abs(Math.log(r[s][T - 1])))); worst = Math.max(worst, w); if (w > zW) bad++; }
    say(`G-ZERO box ${L}, strength ${nm}: the 5 sector starts keep their weight at ${t.size - bad} of ${t.size} modes (largest ${e(worst, 3)} against ${e(zW, 3)}); Gamma_b = ${e(median(g), 9)}`);
    miss += bad; modes += t.size; out.push(`${nm} ${hx(median(g))} ${e(median(g), 9)}`); }
  let conv = true;
  if (L === 21) { const p = table(`${D}/PZ.tab`); let pbad = 0; for (const r of p.values()) if ([1, 2, 3, 4, 5].some((s) => Math.abs(Math.log(r[s][T - 1])) > zW)) pbad++; conv = pbad === p.size && p.size > 0; say(`P-ZERO (the diluted read, 1/2): G-ZERO fails at ${pbad} of ${p.size}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); }
  const green = miss === 0 && modes === 3 * NMODES[L]; if (green) writeFileSync(`${D}/gamma.txt`, out.join('\n') + '\n');
  say(`G-ZERO box ${L} ${green ? 'GREEN' : 'RED'}${L === 21 ? `; P-ZERO ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv);
} else if (cmd === 'gheavy') {
  const D = A[3], L = Number(A[4]), bar = 4 * L * U; let green = true, conv = true;
  for (const [nm, sfx, t] of STR) { const tb = table(`${D}/Z${sfx}.tab`), pred = new Map(lines(`${D}/W${sfx}.txt`).map((l) => { const w = l.split(' '); return [w[0], w.slice(1).map(fx)]; }));
    let ok = 0, pok = 0, worst = 0; const g = [];
    for (const [key, r] of tb) { const [, , F] = pred.get(key); const d = Math.abs(r[0][0] - F); worst = Math.max(worst, d); if (d <= bar) ok++; if (Math.abs(r[1][0] - F) <= bar) pok++; g.push(-Math.log(r[0][0])); }
    const spread = Math.max(...g) - Math.min(...g);
    say(`G-HEAVY box ${L}, strength ${nm}: within ${e(bar, 3)} at ${ok} of ${tb.size} modes (largest ${e(worst, 3)}); Gamma_b's spread ${e(spread, 3)}; closed form ${e(cGamma(t, L), 9)}, median ${e(median(g), 9)}; P-HEAVY passes at ${pok}`);
    green &&= ok === tb.size && tb.size === NMODES[L] && spread <= bar; conv &&= pok === 0; }
  say(`G-HEAVY box ${L} ${green ? 'GREEN' : 'RED'}; P-HEAVY ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gpin') {
  const m = new Map(lines(A[3]).map((l) => l.split(' ')).map(([a, b]) => [a, b]));
  const want = { form: '340bcadb8ea19407f75d89427556d2e1faef1e9e963b1729698d1d973410bd0e', kept: '8717115821df8a175eb9d11347489aae7f214a4a3d40d12d28de3330077863fb' };
  const green = m.get('form') === want.form && m.get('kept') === want.kept, conv = m.get('form_nq') !== want.form && m.get('kept_nq') !== want.kept;
  say(`G-FORM-PIN: form ${m.get('form')}, kept ${m.get('kept')}; P-FORM-PIN: form ${m.get('form_nq')}, kept ${m.get('kept_nq')}`);
  say(`G-FORM-PIN ${green ? 'GREEN' : 'RED'}; P-FORM-PIN ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gplace') {
  const D = A[3], L = 21, bP = 16 * L * U + 2 * 216 * U * 1e-3 * 30;
  const base = { O: flev(`${D}/O11.flev`), F: flev(`${D}/F11.flev`) };
  const cmp = (P, B, p) => { let ok = 0, n = 0, worst = 0; for (const [key, v] of B) { n++; const k = Number(key), n2 = Math.floor(k / L) % L, n3 = k % L; const m = [0, 0, 0]; m[(p + 1) % 3] = n2; m[(p + 2) % 3] = n3; const q = P.get(String(m[0] * L * L + m[1] * L + m[2])); if (!q) continue; let good = true; for (let j = 0; j < 6; j++) { const d = Math.abs(q.rates[j] - v.rates[j]); worst = Math.max(worst, d); if (!(d <= bP)) good = false; } if (good) ok++; } return { ok, n, worst }; };
  let green = true;
  for (const car of ['O', 'F']) for (const p of [1, 2]) { const r = cmp(flev(`${D}/GP${car}${p}.flev`), base[car], p); say(`G-PLACE T-${car === 'O' ? 'ONE' : 'FRAME'}, p = ${p}: ${r.ok} of ${r.n} modes within ${e(bP, 3)} (largest ${e(r.worst, 3)})`); green &&= r.ok === r.n && r.n === NMODES[L]; }
  const r = cmp(flev(`${D}/PP1.flev`), base.O, 1); const conv = r.ok * 2 <= r.n;
  say(`P-PLACE (T-ONE at place 1 with the turn left on direction 0): passes at ${r.ok} of ${r.n}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  say(`G-PLACE ${green ? 'GREEN' : 'RED'}; P-PLACE ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'canon') {
  const D = A[3]; for (const n of readdirSync(D).filter((x) => x.endsWith('.tab')).sort()) say(`${n} ${canon(readFileSync(`${D}/${n}`, 'utf8'))}`);
} else { console.error('unknown command'); process.exit(2); }
