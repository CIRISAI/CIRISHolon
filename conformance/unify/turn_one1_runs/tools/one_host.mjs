// TURN-ONE-1 (conformance/unify/TURN_ONE1_STAKE.md, frozen): the host's gates, plants and lines. Built on TURN-SPREAD-1's
// spread_host.mjs. Every read is of tables the driver wrote; this host runs nothing.
//   node one_host.mjs vec <car O|F> <sigma-code h|1|2> <lam 1|s> [mean|x3] [bits]   the 15-entry turn (JSON, or IEEE bits)
//   node one_host.mjs vecaxis <p> <sigma-code> <lam> [bits]   T-ONE turned on axis p (G-PLACE)
//   node one_host.mjs kcells                              the 72 holding cells: `<car> <sg> <sfx> <tag>`
//   node one_host.mjs fcells                              the 48 line cells and the beside cells: `<car> <sg> <lam> <extra> <tag>`
//   node one_host.mjs premodes <ref> <L> <p>              the modes m with m_p = 0, m_(p+1) = n2, m_(p+2) = n3 of a mirror .ref
//   node one_host.mjs gcount <log> | gzero <dir> <L> | gheavy <dir> <L> | greplay <dir21> | gpin <log>
//   node one_host.mjs gturn <dir> <L> | gplace <dir21> | gbits <dir> <L> | gconv <root>
//   node one_host.mjs gcells <root> [--plant one|form|forms]      G-ONE, G-FORM (holding), G-FORM-S (standing)
//   node one_host.mjs lines <root> [--plant box|hit|cross]        the twelve lines
//   node one_host.mjs canon <dir>
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const U = 2 ** -52;
const COUNT_BOXES = [15, 21, 27, 33]; // G-COUNT, read on four boxes before amendment 1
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

if (cmd === 'vec') {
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
} else if (cmd === 'gcount') {
  const got = new Map(); for (const l of lines(A[3])) { const w = l.split(' '); if (w[0] === 'count') got.set(`${w[1]} ${w[2]}`, Number(w[3])); }
  let green = true; for (const L of COUNT_BOXES) { const n = got.get(`${L} rule`); say(`G-COUNT box ${L}: ${n} mirror modes, against ${NMODES[L]}`); green &&= n === NMODES[L]; }
  const p = got.get('27 nocone'); const conv = p !== undefined && p !== 108;
  say(`P-COUNT (the cone exclusion dropped): box 27 gives ${p} (it must give 144): ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  say(`G-COUNT ${green ? 'GREEN' : 'RED'}; P-COUNT ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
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
} else if (cmd === 'greplay') {
  const D = A[3]; let ok = 0, pe = 0;
  for (const [tg, want] of Object.entries(CANON)) { const got = canon(readFileSync(`${D}/${tg}.tab`, 'utf8')); if (got === want) ok++; const pg = canon(readFileSync(`${D}/PR/${tg}.tab`, 'utf8')); if (pg === want) pe++; say(`G-REPLAY ${tg}: ${got === want ? 'equal' : 'DIFFERS'}; P-REPLAY ${pg === want ? 'equal' : 'differs'}`); }
  const conv = pe === 0; say(`G-REPLAY ${ok === 9 ? 'GREEN' : 'RED'}: ${ok} of 9 equal; P-REPLAY ${pe} of 9 equal: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(ok === 9 && conv);
} else if (cmd === 'gpin') {
  const m = new Map(lines(A[3]).map((l) => l.split(' ')).map(([a, b]) => [a, b]));
  const want = { form: '340bcadb8ea19407f75d89427556d2e1faef1e9e963b1729698d1d973410bd0e', kept: '8717115821df8a175eb9d11347489aae7f214a4a3d40d12d28de3330077863fb' };
  const green = m.get('form') === want.form && m.get('kept') === want.kept, conv = m.get('form_nq') !== want.form && m.get('kept_nq') !== want.kept;
  say(`G-FORM-PIN: form ${m.get('form')}, kept ${m.get('kept')}; P-FORM-PIN: form ${m.get('form_nq')}, kept ${m.get('kept_nq')}`);
  say(`G-FORM-PIN ${green ? 'GREEN' : 'RED'}; P-FORM-PIN ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gturn') {
  const D = A[3], L = Number(A[4]);
  const subsOf = (v) => VC.map(([ax, s], i) => `${hx(ax)} ${hx(s * (1 + v[i]))}`).join(' ');
  const test = (line, want, toksLen) => { const w = line.split(' '); return w[2] === String(L) && w[6] === '0' && w[10] === '15' && w.slice(11, 41).join(' ') === want; };
  let total = 0, ok = 0;
  const check = (file, v) => { let t = 0, o = 0; for (const line of lines(file)) { t++; if (test(line, subsOf(v))) o++; } return [t, o]; };
  for (const c of KCELLS) { const [t, o] = check(`${D}/${c.tag}.req`, vecOf(POS[c.car], SIG[c.sg] * X1[0])); total += t; ok += o; if (t !== o) say(`G-TURN box ${L} ${c.tag}: ${t - o} of ${t} differ`); }
  for (const car of ['O', 'F']) { const [t, o] = check(`${D}/S/S${car}.req`, vecOf(POS[car], X1[0])); total += t; ok += o; if (t !== o) say(`G-TURN box ${L} S${car}: ${t - o} of ${t} differ`); }
  for (const [, sfx] of STR) { const [t, o] = check(`${D}/Z${sfx}.req`, vecOf([], 0)); total += t; ok += o; }
  let conv = true;
  if (L === 21) { const [t, o] = check(`${D}/PT.req`, vecOf(POS.F, X1[0])); conv = o === 0 && t > 0; say(`P-TURN (T-FRAME's factor at all 15 positions): ${t - o} of ${t} fail G-TURN: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); }
  const green = ok === total && total > 0;
  say(`G-TURN box ${L} ${green ? 'GREEN' : 'RED'}: ${total - ok} of ${total} requests differ from the written vectors${L === 21 ? `; P-TURN ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`); done(green && conv);
} else if (cmd === 'gplace') {
  const D = A[3], L = 21, bP = 16 * L * U + 2 * 216 * U * 1e-3 * 30;
  const base = { O: flev(`${D}/O11.flev`), F: flev(`${D}/F11.flev`) };
  const cmp = (P, B, p) => { let ok = 0, n = 0, worst = 0; for (const [key, v] of B) { n++; const k = Number(key), n2 = Math.floor(k / L) % L, n3 = k % L; const m = [0, 0, 0]; m[(p + 1) % 3] = n2; m[(p + 2) % 3] = n3; const q = P.get(String(m[0] * L * L + m[1] * L + m[2])); if (!q) continue; let good = true; for (let j = 0; j < 6; j++) { const d = Math.abs(q.rates[j] - v.rates[j]); worst = Math.max(worst, d); if (!(d <= bP)) good = false; } if (good) ok++; } return { ok, n, worst }; };
  let green = true;
  for (const car of ['O', 'F']) for (const p of [1, 2]) { const r = cmp(flev(`${D}/GP${car}${p}.flev`), base[car], p); say(`G-PLACE T-${car === 'O' ? 'ONE' : 'FRAME'}, p = ${p}: ${r.ok} of ${r.n} modes within ${e(bP, 3)} (largest ${e(r.worst, 3)})`); green &&= r.ok === r.n && r.n === NMODES[L]; }
  const r = cmp(flev(`${D}/PP1.flev`), base.O, 1); const conv = r.ok * 2 <= r.n;
  say(`P-PLACE (T-ONE at place 1 with the turn left on direction 0): passes at ${r.ok} of ${r.n}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  say(`G-PLACE ${green ? 'GREEN' : 'RED'}; P-PLACE ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gbits') {
  const D = A[3], L = Number(A[4]); let same = 0, n = 0, differ = 0, pn = 0;
  for (const [car, bt, pb] of [['O', 'BT', 'PB'], ['F', 'BF', 'PF']]) { const lane = new Map(lines(`${D}/K${car}1x12.tab`).map(kv).map(([k, r]) => [k, r.trim()]));
    for (const [k, r] of lines(`${D}/${bt}.ref.tab`).map(kv)) { n++; if (lane.get(k) === r.trim()) same++; }
    for (const [k, r] of lines(`${D}/${pb}.ref.tab`).map(kv)) { pn++; if (lane.has(k) && lane.get(k) !== r.trim()) differ++; } }
  const green = same === n && n === 192, conv = differ === pn && pn === 192;
  say(`G-BITS box ${L}: ${same} of ${n} referee series equal lane R's bit for bit (T-ONE and T-FRAME); P-BITS (the turn moved by 1e-9): ${differ} of ${pn} differ`);
  say(`G-BITS box ${L} ${green ? 'GREEN' : 'RED'}; P-BITS ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(green && conv);
} else if (cmd === 'gconv') {
  const R = A[3]; let bad = 0, tot = 0;
  for (const L of BOXES) { const D = `${R}/L${L}`; const files = [...FCELLS.map((c) => `${D}/${c.tag}.flev`), ...KCELLS.map((c) => `${D}/${c.tag}.flev`), `${D}/S/SO.flev`, `${D}/S/SF.flev`];
    for (const p of files) { const F = flev(p); tot++; const nc = [...F.values()].filter((v) => !v.conv).length; if (nc > 0 || F.size !== NMODES[L]) { bad++; say(`G-CONV: ${p.slice(R.length + 1)} ${nc} of ${F.size} not converged`); } } }
  const pc = flev(`${R}/L21/PC.flev`); const pn = [...pc.values()].filter((v) => v.conv).length; const conv = pn < pc.size;
  say(`P-CONV (the bar over 2^20 at L21 O11): ${pn} of ${pc.size} converge: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  say(`G-CONV ${bad === 0 ? 'GREEN' : 'RED'}: ${tot - bad} of ${tot} cells every mode converged; P-CONV ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(bad === 0 && conv);
} else if (cmd === 'gcells') {
  const R = A[3]; let gOne = true, gForm = true, gS = true, nOneBad = 0, nFormBad = 0, fmin = Infinity, fmax = -Infinity; const oneStart1 = [];
  const cellRead = (tb, F, a, T, zR, pl) => { const one = [0, 0, 0, 0, 0], gr = [[], [], [], [], []]; let both = 0;
    for (const [key, r] of tb) { let ser = [1, 2, 3, 4, 5].map((s) => r[s]);
      if (pl === 'one') { const g0 = G(r[1], a, T); ser[0] = Array.from({ length: T }, (_, t) => Math.exp(-g0 * (t + 1) * (t + 1) / 256)); }
      const isOne = ser.map((F0) => oneRate(F0, zR, a, T)); isOne.forEach((x, j) => { if (x) one[j]++; });
      if (isOne.every(Boolean)) { both++; let Gs = ser.map((F0) => G(F0, a, T)).sort((x, y) => x - y); if (pl === 'forms') Gs = Gs.map((x) => x * PHI * PHI); const fv = F.get(key); if (!fv) continue; for (let j = 0; j < 5; j++) gr[j].push(fv.rates[j] / Gs[j]); } }
    return { one, both, gform: gr.map(median) }; };
  for (const L of BOXES) { const D = `${R}/L${L}`, zR = 4 * L * U;
    for (const c of KCELLS) { const F = flev(`${D}/${c.tag}.flev`); if (plant === 'form' && L === 21 && c.tag === 'KO1x12') for (const [k, v] of flev(`${D}/PFORM.flev`)) F.set(k, v);
      const r = cellRead(table(`${D}/${c.tag}.tab`), F, 64, 512, zR, plant === 'one' ? 'one' : null);
      const oneOk = r.one.every((n) => n * 2 > NMODES[L]); if (!oneOk) { gOne = false; nOneBad++; } oneStart1.push(r.one[0] * 2 > NMODES[L]);
      const fok = r.gform.every((x) => x >= 0.875 && x <= 1.125); if (!fok) { gForm = false; nFormBad++; } r.gform.forEach((x) => { fmin = Math.min(fmin, x); fmax = Math.max(fmax, x); });
      say(`  box ${L} ${c.tag}: one-rate counts ${r.one.join(' ')}; all five at ${r.both}; g_i / G_(i) ${r.gform.map((x) => f(x, 4)).join(' ')}`); }
    for (const car of ['O', 'F']) { const F = flev(`${D}/S/S${car}.flev`); const r = cellRead(table(`${D}/S/S${car}.tab`), F, 512, 4096, zR, plant === 'forms' ? 'forms' : null);
      const ok = r.both * 2 > NMODES[L] && r.gform.every((x) => x >= 0.875 && x <= 1.125); if (!ok) gS = false;
      say(`G-FORM-S box ${L} T-${car === 'O' ? 'ONE' : 'FRAME'}: all five one rate at ${r.both} of ${NMODES[L]}; g_i / G_(i) ${r.gform.map((x) => f(x, 4)).join(' ')}: ${ok ? 'green' : 'RED'}`); } }
  say(`G-ONE ${gOne ? 'GREEN' : 'RED'}: ${nOneBad} of 72 holding cells with a light start one rate at not more than half of the modes`);
  say(`G-FORM ${gForm ? 'GREEN' : 'RED'}: the rank medians from ${f(fmin)} to ${f(fmax)}; ${nFormBad} of 72 cells outside [0.875, 1.125]`);
  say(`G-FORM-S ${gS ? 'GREEN' : 'RED'}`);
  if (plant) { const conv = plant === 'one' ? oneStart1.every((x) => !x) : plant === 'form' ? !gForm : plant === 'forms' ? !gS : false; say(`plant ${plant}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv); }
  say(`GCELLS ${gOne && gForm && gS ? 'GREEN' : 'RED'}`); done(gOne && gForm && gS);
} else if (cmd === 'lines') {
  const R = A[3]; const out = [];
  const gatesGreen = existsSync(`${R}/GATES_GREEN`);
  for (const car of ['O', 'F']) for (const lam of ['1', 's']) {
    const Fs = {}; for (const L of BOXES) Fs[L] = Object.fromEntries(['h', '1', '2'].map((sg) => [sg, flev(`${R}/L${L}/${car}${sg}${lam}.flev`)]));
    if (plant === 'cross') for (const L of BOXES) for (const v of Fs[L]['2'].values()) { const sw = [1, 0, 3, 2, 5, 4]; const w = v.w.map((_, j) => v.w[sw[j]].slice(0, 6).concat([v.w[j][6]])); v.w = w; }
    for (const ratio of ['P', 'H', 'N']) {
      let notRead = !gatesGreen; const box = {}, crossedBy = {}, expo = {};
      for (const L of BOXES) {
        const F1 = Fs[L]['1']; let crossed = 0; const vals = { h: [], 1: [], 2: [] };
        for (const key of F1.keys()) {
          const at = ['h', '1', '2'].map((sg) => Fs[L][sg].get(key));
          if (at.some((v) => !v || v.rates.slice(0, 6).some((x) => !Number.isFinite(x) || x <= 4 * L * U))) notRead = true;
          let cr = false;
          if (ratio === 'H') { const l5 = at.map((v) => label(v.w[4])), l6 = at.map((v) => label(v.w[5])); if (new Set(l5).size > 1 || new Set(l6).size > 1 || at.some((v) => heavyIdx(v) !== 5)) cr = true; }
          if (ratio === 'N') { const l1 = at.map((v) => label(v.w[0])), l2 = at.map((v) => label(v.w[1])); if (new Set(l1).size > 1 || new Set(l2).size > 1) cr = true; }
          const pIdx = (v) => { const ls = v.w.map(label); const a = ls.filter((x) => x === 3).length, b = ls.filter((x) => x === 1).length; return a === 1 && b === 1 ? [ls.indexOf(3), ls.indexOf(1)] : null; };
          if (ratio === 'P') { const ix = at.map(pIdx); if (ix.some((x) => !x) || new Set(ix.map((x) => x.join())).size > 1) cr = true; }
          if (cr) { crossed++; continue; }
          ['h', '1', '2'].forEach((sg, k) => { const v = at[k], g = v.rates; vals[sg].push(ratio === 'H' ? g[4] / g[5] : ratio === 'N' ? g[0] / g[1] : g[pIdx(v)[0]] / g[pIdx(v)[1]]); });
        }
        crossedBy[L] = crossed; box[L] = median(vals['1']);
        expo[L] = lsq(['h', '1', '2'].map((sg) => Math.log(SIG[sg])), ['h', '1', '2'].map((sg) => Math.log(median(vals[sg]))));
      }
      if (plant === 'box') { box[27] = 0.5 * (box[15] + box[21]) * PHI ** 3; } // amendment 1
      let value = median(BOXES.map((L) => box[L]));
      const targets = ratio === 'H' ? QH : ratio === 'N' ? QN : [['four', 4]];
      if (plant === 'hit' && ratio !== 'P') { value = ratio === 'H' ? 2.13e-2 : 0.65e-5 / 1.29e-4; for (const L of BOXES) box[L] = value; }
      const free = BOXES.every((L) => box[L] / value <= PHI && value / box[L] <= PHI);
      const isCrossed = BOXES.some((L) => crossedBy[L] * 2 > NMODES[L]);
      const near = (fac) => { const hits = []; for (const [s, m] of targets) for (const [rd, mm] of ratio === 'P' ? [['', m]] : [['A', m], ['B', m * m]]) if (value / mm <= fac && mm / value <= fac) hits.push(`${s}${rd ? ` (reading ${rd})` : ''}`); return hits; };
      let nearest = null; for (const [s, m] of targets) for (const [rd, mm] of ratio === 'P' ? [['', m]] : [['A', m], ['B', m * m]]) { const fac = Math.max(value / mm, mm / value); if (!nearest || fac < nearest[2]) nearest = [s, rd, fac]; }
      let br, why = '';
      if (notRead) br = 'NOT-READ';
      else if (isCrossed && plant !== 'hit') br = 'CROSSED';
      else if (!free && plant !== 'hit') br = 'BOX';
      else if (ratio === 'P') br = near(PHI).length ? 'FOUR' : 'P-OFF';
      else if (near(PHI).length) { br = 'HIT'; why = near(PHI).join(', '); }
      else if (value >= 0.5) br = 'ONE-SCALE';
      else if (near(PHI * PHI).length) { br = 'ORDER'; why = near(PHI * PHI).join(', '); }
      else br = 'AWAY';
      out.push({ car, lam, ratio, br, why, value, box, crossedBy, expo, nearest });
    }
  }
  const name = (o) => `${o.ratio}-${o.car === 'O' ? 'ONE' : 'FRAME'}-${o.lam === '1' ? '1' : 'star'}`;
  if (plant) {
    let conv;
    if (plant === 'box') { const el = out.filter((o) => o.br !== 'CROSSED' && o.br !== 'NOT-READ'); if (el.length === 0) { for (const o of out) say(`  ${name(o)}: ${o.br}`); say('plant box: NOT APPLICABLE (every line CROSSED or NOT-READ)'); done(true); } conv = el.every((o) => o.br === 'BOX'); }
    if (plant === 'hit') conv = out.filter((o) => o.ratio !== 'P').every((o) => o.br === 'HIT' && o.why.includes('down (reading A)'));
    if (plant === 'cross') conv = out.every((o) => o.br === 'CROSSED');
    for (const o of out) say(`  ${name(o)}: ${o.br} ${o.why}`);
    say(`plant ${plant}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`); done(conv);
  }
  for (const o of out) {
    say(`line ${name(o)}: ${o.br}${o.why ? ` (${o.why})` : ''}; value ${e(o.value, 5)}; boxes ${BOXES.join(", ")}: ${BOXES.map((L) => e(o.box[L], 4)).join(', ')}; crossed ${BOXES.map((L) => `${o.crossedBy[L]}/${NMODES[L]}`).join(', ')}; exponent in the turn ${BOXES.map((L) => f(o.expo[L], 3)).join(', ')}; nearest ${o.nearest[0]}${o.nearest[1] ? ` (reading ${o.nearest[1]})` : ''} at a factor ${f(o.nearest[2], 3)}`);
  }
  done(true);
} else if (cmd === 'beside') {
  // printed beside, deciding nothing: H and N by content, the beside cells, the holding strengths, the windows' share
  const R = A[3];
  const byContent = (F) => { const a = [], b = []; for (const v of F.values()) { const ls = v.w.map(label), h = heavyIdx(v); const i1 = ls.indexOf(1), i3 = ls.indexOf(3); if (i1 >= 0) a.push(v.rates[i1] / v.rates[h]); if (i1 >= 0 && i3 >= 0) b.push(v.rates[i3] / v.rates[i1]); } return [median(a), median(b)]; };
  const ratios = (F) => { const h = [], n = []; for (const v of F.values()) { h.push(v.rates[4] / v.rates[5]); n.push(v.rates[0] / v.rates[1]); } return [median(h), median(n)]; };
  for (const L of BOXES) for (const c of [...FCELLS.filter((x) => x.sg === '1'), ...FBESIDE]) { const F = flev(`${R}/L${L}/${c.tag}.flev`); const [H, N] = ratios(F), [h1, p21] = byContent(F); say(`beside box ${L} ${c.tag}: H ${e(H, 4)} N ${e(N, 4)}; by content: pair 1 odd / heavy ${e(h1, 4)}, pair 2 odd / pair 1 odd ${e(p21, 4)}`); }
  for (const L of BOXES) for (const c of KCELLS.filter((x) => x.sg === '1')) { const F = flev(`${R}/L${L}/${c.tag}.flev`); const [H, N] = ratios(F); say(`beside box ${L} ${c.tag} (holding strength ${c.sfx}): the form's H ${e(H, 4)} N ${e(N, 4)}`); }
  // the share of (1e-6, 0.5) in log that the union of HIT and ORDER windows covers
  for (const [nm, Q] of [['H', QH], ['N', QN]]) { const iv = []; for (const [, m] of Q) for (const mm of [m, m * m]) iv.push([Math.max(Math.log(mm / (PHI * PHI)), Math.log(1e-6)), Math.min(Math.log(mm * PHI * PHI), Math.log(0.5))]);
    iv.sort((x, y) => x[0] - y[0]); let cov = 0, cur = null; for (const [a, b] of iv) { if (b <= a) continue; if (!cur || a > cur[1]) { if (cur) cov += cur[1] - cur[0]; cur = [a, b]; } else cur[1] = Math.max(cur[1], b); } if (cur) cov += cur[1] - cur[0];
    say(`the union of the HIT and ORDER windows for ${nm} covers ${f(cov / (Math.log(0.5) - Math.log(1e-6)), 4)} of (1e-6, 0.5) in log`); }
  say(`measured at M_Z, beside: H ${QHZ.map(([s, m]) => `${s} ${e(m, 4)}`).join(', ')}; N ${QNZ.map(([s, m]) => `${s} ${e(m, 4)}`).join(', ')}`);
  done(true);
} else if (cmd === 'canon') {
  const D = A[3]; for (const n of readdirSync(D).filter((x) => x.endsWith('.tab')).sort()) say(`${n} ${canon(readFileSync(`${D}/${n}`, 'utf8'))}`);
} else { console.error('unknown command'); process.exit(2); }
