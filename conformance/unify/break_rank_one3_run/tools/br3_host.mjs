// Campaign 131, BREAK-RANK-ONE-3 (conformance/unify/BREAK_RANK_ONE3_STAKE.md, frozen 2026-12-11, with amendment 1): the Node host. It holds what
// the stake gives the host: the bars, the fits, the gates' readers, the plants of the readers and the branch tables. The carrier,
// the six copies, the starts, the form and the requests are holon-kernel-ref/examples/br3ref.rs (the referee stage); the answers
// are lane R's, gate_s1x/mr1_run.mjs on the WebAssembly kernel (copies bound by digest under break_rank_one1_run/tools).
//
// usage (D is the data directory; every table is `<key> <hex words>` a line):
//   node br3_host.mjs gzero <D>            G-ZERO from pin.tab, zero.tab; plant P1 from zerop.tab; writes <D>/gamma.txt
//   node br3_host.mjs grung <D>            G-RUNG from rungs.txt; plant P6 from rungs_p6.txt; writes <D>/eps.txt
//   node br3_host.mjs gturn <D>            G-TURN on R0..R3, Q34, Q14 request files; plants P3 (p3.req) and P3b (tokens plus 1)
//   node br3_host.mjs gbits <D>            G-BITS: bits.ref.tab against R2.tab; plant P2: bits_p2.ref.tab must differ
//   node br3_host.mjs draw [16]             BREAK-RANK-ONE-1's 32 drawn modes, or the first 16 of them
//   node br3_host.mjs p4draw <D>           the split drawn modes included at rung 3 (for plant P4's requests; amendment 2)
//   node br3_host.mjs gone <D>             G-ONE-EXP on every fitted rate; plant P4 from P4.tab
//   node br3_host.mjs read <D> [--plant p7|p8|p9]    lines Q, S, F and what is printed beside; writes <D>/rates_<tag>.tsv
// exit 0: the gate green and its plants convicted, or the read printed; 1: red, or a plant not convicted
import { createReadStream, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createInterface } from 'node:readline';

// the staked box is L = 12 with 1,296 modes; BR3_L, BR3_MODES, BR3_DRAW and BR3_PIN_ANY (the keystone's seven figures are L = 12's) are for checks of this host off the staked point
const L = Number(process.env.BR3_L ?? 12), NM = Number(process.env.BR3_MODES ?? 1296), f = 1 / (2 * L), n = 4 * L, EPS = 2 ** -52, H = 2 / 512, T = 512;
const zR = (5 * n * EPS) / H, zW = n * EPS * T, zRate = n * EPS, FLOOR = 3 * f;
const XLO = 1 / 512, XHI = 1 / 16, WORLD = 0.050;
const STRENGTHS = [['3/4', Math.log(4)], ['1/2', Math.log(2)], ['1/4', Math.log(4 / 3)]];
// BREAK-RANK-ONE-1's 32 drawn modes (splitmix64, seed 0x131), as its host prints them
const DRAW = process.env.BR3_DRAW ? process.env.BR3_DRAW.split(',').map(Number) : (() => { let st = 0x131n; const M = (1n << 64n) - 1n; const next = () => { st = (st + 0x9E3779B97F4A7C15n) & M; let z = st; z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M; z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M; return z ^ (z >> 31n); }; const pick = new Set(); while (pick.size < 32) pick.add(Number(next() % 1296n)); return [...pick].sort((a, b) => a - b); })();

const dv = new DataView(new ArrayBuffer(8));
const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const hx = (x) => { dv.setFloat64(0, x); return dv.getBigUint64(0).toString(16); };
const e = (x, d = 6) => x.toExponential(d);
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length; return m === 0 ? NaN : m % 2 ? s[(m - 1) / 2] : 0.5 * (s[m / 2 - 1] + s[m / 2]); };
const slope = (xs, ys) => { let sx = 0, sy = 0, sxx = 0, sxy = 0; const m = xs.length; for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; } const b = (m * sxy - sx * sy) / (m * sxx - sx * sx); return [b, (sy - b * sx) / m]; };
// rate_fit: minus the least-squares slope of ln F over beats a .. b (F[t - 1] is beat t)
const G = (F, a = 64, b = 512) => { const xs = [], ys = []; for (let t = a; t <= b; t++) { xs.push(t); ys.push(Math.log(F[t - 1])); } return -slope(xs, ys)[0]; };
async function each(file, fn) { const rl = createInterface({ input: createReadStream(file), crlfDelay: Infinity }); for await (const line of rl) { if (line) fn(line); } }
const kv = (line) => { const i = line.indexOf(' '); return [line.slice(0, i), line.slice(i + 1)]; };
const vals = (rest) => rest.trim().split(' ').map(fx);

const cmd = process.argv[2], D = process.argv[3];
const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : null;
const gammas = () => readFileSync(`${D}/gamma.txt`, 'utf8').split('\n').filter(Boolean).map((l) => fx(l.split(' ')[1]));
const epsStar = () => fx(readFileSync(`${D}/eps.txt`, 'utf8').split('\n')[0].split(' ')[1]);
// <tag>.req.ref: tag mode eps gamma dE1..dE5 D x T_form rho_form rate_0..rate_5
const refs = (tag) => new Map(readFileSync(`${D}/${tag}.req.ref`, 'utf8').split('\n').filter(Boolean).map((l) => { const w = l.trim().split(' '), v = w.slice(2).map(fx); return [Number(w[1]), { eps: v[0], gamma: v[1], D: v[7], Tform: v[9], rhoForm: v[10], form: v.slice(11, 17) }]; }));
// the fitted rates of a tag: mode -> [G of start 0 .. 5], the half-window rates, and the weights left on the six sectors
async function rates(tag) {
  const out = new Map();
  await each(`${D}/${tag}.tab`, (line) => { const [k, rest] = kv(line); const [, mi, i] = k.split('|'); const v = vals(rest), F = v.slice(0, T); const m = out.get(Number(mi)) ?? { g: [], ga: [], gb: [], sec: [], one: [] }; m.g[i] = G(F); m.ga[i] = G(F, 64, 288); m.gb[i] = G(F, 288, 512); m.sec[i] = v.slice(T + 1, T + 7); m.one[i] = -Math.log(F[0]); out.set(Number(mi), m); });
  return out;
}

if (cmd === 'gzero') {
  // (i) the keystone through the new stage: AS1's three-copy class rates at h and h/2, a(h) = (4 G(h/2) - G(h)) / h
  const pin = new Map(); let sec3 = [Infinity, -Infinity];
  await each(`${D}/pin.tab`, (line) => { const [k, rest] = kv(line); const v = vals(rest); pin.set(k, G(v.slice(0, T))); const p = k.split('|'); if (p[1] === '0' && p[3] === '0') { sec3 = [Math.min(sec3[0], v[T + 3]), Math.max(sec3[1], v[T + 3])]; } });
  let n1 = 0, modes = 0, zmax = 0, gmin = Infinity, gmax = -Infinity;
  for (const mi of [...pin.keys()].filter((k) => k.startsWith('A|0|') && k.endsWith('|0')).map((k) => k.split('|')[2])) { modes++; const a = [0, 1, 2].map((l) => (4 * pin.get(`A|1|${mi}|${l}`) - pin.get(`A|0|${mi}|${l}`)) / H); gmin = Math.min(gmin, a[0]); gmax = Math.max(gmax, a[0]); zmax = Math.max(zmax, Math.abs(a[1]), Math.abs(a[2])); if ((e(a[0]) === '1.194707e-1' || process.env.BR3_PIN_ANY) && Math.abs(a[1]) <= zR && Math.abs(a[2]) <= zR) n1++; }
  console.log(`G-ZERO (i): (1.194707e-1, <= z_R, <= z_R) on ${n1} of ${modes} modes; Gamma_1 in [${e(gmin)}, ${e(gmax)}]; largest |a(h)| of the other two classes ${e(zmax, 3)} (z_R ${e(zR, 3)})`);
  console.log(`printed beside: the weight of AS1's psi_0 on sector 3 after 512 beats (h = 2/512), over the modes: ${sec3[0].toFixed(6)} to ${sec3[1].toFixed(6)}`);
  // (ii) the five unread sector starts keep their weight at the three strengths; Gamma_b(s) from one beat of b
  const sector = async (file) => { const bad = new Map(), gb = [[], [], []]; let worst = 0, count = 0; await each(file, (line) => { const [k, rest] = kv(line); const [, hi, mi, s] = k.split('|'); const v = vals(rest); if (s === '0') { gb[hi].push(-Math.log(v[0])); return; } count++; const w = Math.abs(Math.log(v[T - 1])); worst = Math.max(worst, w); const key = `${hi}|${mi}`; if (!bad.has(key)) bad.set(key, false); if (!(w <= zW)) bad.set(key, true); }); return { bad, gb, worst, count }; };
  const z = await sector(`${D}/zero.tab`);
  const okModes = [...z.bad.values()].filter((b) => !b).length;
  console.log(`G-ZERO (ii): the sector starts B_1 .. B_5 keep their weight, |ln F(512)| <= z_W ${e(zW, 3)}, on ${okModes} of ${z.bad.size} mode-strengths (${z.count} starts); largest ${e(z.worst, 3)}`);
  const lines = STRENGTHS.map(([nm], hi) => { const g = median(z.gb[hi]); console.log(`Gamma_b(${nm}) = ${e(g)} (median of ${z.gb[hi].length} modes; ${e(Math.min(...z.gb[hi]))} to ${e(Math.max(...z.gb[hi]))})`); return `${nm} ${hx(g)} ${e(g, 9)}`; });
  const green = n1 === modes && modes === NM && okModes === z.bad.size && z.bad.size === 3 * NM;
  const zp = await sector(`${D}/zerop.tab`);
  const failP = [...zp.bad.values()].filter((b) => b).length;
  console.log(`plant P1 (the diluted read, strength 1/2): part (ii) fails on ${failP} of ${zp.bad.size} modes; largest |ln F(512)| ${e(zp.worst, 3)}`);
  const conv = failP === zp.bad.size && zp.bad.size === NM;
  if (green) writeFileSync(`${D}/gamma.txt`, lines.join('\n') + '\n');
  console.log(`G-ZERO ${green ? 'GREEN' : 'RED'}; plant P1 ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  process.exit(green && conv ? 0 : 1);
} else if (cmd === 'grung') {
  const rd = (file) => readFileSync(file, 'utf8').split('\n').filter((l) => l.startsWith('rung ')).map((l) => { const w = l.split(' '); return { j: Number(w[1]), bits: w[5], med: Number(w[8]), target: Number(w[10]) }; });
  const check = (rows) => rows.filter((r) => r.j <= 3).map((r) => Math.abs(r.med / r.target - 1) <= FLOOR);
  const rows = rd(`${D}/rungs.txt`), ok = check(rows);
  // amendment 2: the median is over the modes the turn splits; the counts and the unsplit modes' largest |D| are printed
  for (const l of readFileSync(`${D}/rungs.txt`, 'utf8').split('\n')) { if (l.startsWith('br3ref rungs: split') || (l.startsWith('unsplit ') && Number(l.split(' ')[1]) <= 3)) console.log(l.startsWith('unsplit ') ? `rung ${l.split(' ')[1]}: the unsplit modes' largest |D| ${l.split(' ').pop()}` : l); }
  for (const r of rows) console.log(`rung ${r.j}: median x over the split modes ${e(r.med)} against ${e(r.target)} (${r.j <= 3 ? `off by ${e(Math.abs(r.med / r.target - 1), 2)}, bar 3f = ${FLOOR}` : 'reported beside'})`);
  const p = check(rd(`${D}/rungs_p6.txt`));
  const green = ok.length === 4 && ok.every(Boolean), conv = p.length === 4 && p.every((x) => !x);
  if (green) writeFileSync(`${D}/eps.txt`, `eps_* ${rows.find((r) => r.j === 0).bits}\n`);
  console.log(`G-RUNG ${green ? 'GREEN' : 'RED'}: ${ok.filter(Boolean).length} of 4 staked rungs; plant P6 (eps_* doubled) fails ${p.filter((x) => !x).length} of 4: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  process.exit(green && conv ? 0 : 1);
} else if (cmd === 'gturn') {
  // every request's carrier is T(eps_j) to the bit and its plane is V-C's: rebuild the 15 sizes and the 512 tokens
  const es = epsStar();
  const frames = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const subs = (eps) => frames.flatMap(([a, b, c]) => [[a, 3], [b, 3], [c, 6], [b, 3], [a, 3]]).map(([ax, s]) => [hx(ax), hx(ax === 0 ? s * (1 + eps) : s)]).flat().join(' ');
  const toks = Array.from({ length: T }, (_, b) => String((2 * 27 * b) % (2 * L))).join(' ');
  const test = (line, want, shift) => { const w = line.split(' '); const got = w.slice(11, 41).join(' '); let tk = w.slice(w.length - T); if (shift) tk = tk.map((t) => String((Number(t) + 1) % (2 * L))); return w[10] === '15' && got === want && tk.join(' ') === toks; };
  let total = 0, ok = 0, p3b = [0, 0];
  for (const [tag, j] of [['R0', 0], ['R1', 1], ['R2', 2], ['R3', 3], ['Q34', 2], ['Q14', 2], ['X6', 6], ['X8', 8]]) {
    const want = subs(es * 2 ** j); let t = 0, o = 0;
    await each(`${D}/${tag}.req`, (line) => { t++; if (test(line, want, false)) o++; if (tag === 'R2') { p3b[0]++; if (!test(line, want, true)) p3b[1]++; } });
    console.log(`G-TURN ${tag}: ${o} of ${t} requests on T(eps_${j}) to the bit with V-C's plane`); total += t; ok += o;
  }
  let p3 = [0, 0]; const want2 = subs(es * 4);
  await each(`${D}/p3.req`, (line) => { p3[0]++; if (!test(line, want2, false)) p3[1]++; });
  const green = ok === total && total > 0, conv = p3[1] === p3[0] && p3[0] > 0 && p3b[1] === p3b[0] && p3b[0] > 0;
  console.log(`G-TURN ${green ? 'GREEN' : 'RED'}: ${total - ok} of ${total} differ; plant P3 (all three directions turned) fails ${p3[1]} of ${p3[0]}; plant P3b (the plane one half-cell over) fails ${p3b[1]} of ${p3b[0]}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  process.exit(green && conv ? 0 : 1);
} else if (cmd === 'gbits') {
  const want = new Set(DRAW.slice(0, 16)), lane = new Map();
  // amendment 2, section 5: the 16 drawn modes, split or not, so lane R answers the gate's own request file (bits.tab)
  await each(`${D}/bits.tab`, (line) => { const [k, rest] = kv(line); if (want.has(Number(k.split('|')[1]))) lane.set(k, rest.trim()); });
  const cmp = async (file) => { let same = 0, tot = 0; await each(file, (line) => { const [k, rest] = kv(line); tot++; if (lane.get(k) === rest.trim()) same++; }); return [same, tot]; };
  const [same, tot] = await cmp(`${D}/bits.ref.tab`), [sameP, totP] = await cmp(`${D}/bits_p2.ref.tab`);
  const green = same === 96 && tot === 96, conv = sameP === 0 && totP === 96;
  console.log(`G-BITS ${green ? 'GREEN' : 'RED'}: ${same} of ${tot} referee series (kernel mode) equal to lane R's bit for bit; plant P2 (the referee's turn moved by 1e-9): ${totP - sameP} of ${totP} differ: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  process.exit(green && conv ? 0 : 1);
} else if (cmd === 'draw') {
  console.log(DRAW.slice(0, Number(process.argv[3] ?? 32)).join(','));
} else if (cmd === 'p4draw') {
  const g = gammas()[1], r = refs('R3');
  // amendment 2, section 5: the requests hold the split modes only, so the plant's modes are the split drawn modes in range
  console.log(DRAW.filter((m) => { if (!r.has(m)) return false; const x = Math.abs(r.get(m).D) / g; return x >= XLO && x <= XHI; }).slice(0, 16).join(','));
} else if (cmd === 'gone' || cmd === 'read') {
  const gam = gammas(), g12 = gam[1];
  const tags = [['R0', 1], ['R1', 1], ['R2', 1], ['R3', 1], ['Q34', 0], ['Q14', 2]];
  const data = {};
  for (const [tag] of tags) { const r = refs(tag), rt = await rates(tag); data[tag] = [...rt.keys()].sort((a, b) => a - b).map((mi) => ({ mi, x: Math.abs(r.get(mi).D) / g12, ref: r.get(mi), ...rt.get(mi) })); }
  // amendment 1: a mode is included at a rung and strength when its x is in range and each of its five light starts is one
  // rate (the two halves of the window within 3f of each other); the excluded are counted by reason
  const halves = (m) => [1, 2, 3, 4, 5].every((i) => Math.abs(m.ga[i] - m.gb[i]) <= FLOOR * Math.max(m.ga[i], m.gb[i]));
  const inRange = (tag) => data[tag].filter((m) => m.x >= XLO && m.x <= XHI);
  const incl = (tag) => inRange(tag).filter(halves);
  if (cmd === 'gone') {
    let green = true;
    for (const [tag] of tags) { const r = inRange(tag), o = incl(tag).length; const d = r.filter(halves).map((m) => Math.max(...[1, 2, 3, 4, 5].map((i) => Math.abs(m.ga[i] - m.gb[i]) / Math.max(m.ga[i], m.gb[i])))); if (!(2 * o > r.length)) green = false; console.log(`G-ONE-EXP ${tag}: ${o} of ${r.length} modes in range are one rate on all 5 light starts (the two halves of the window within 3f = ${FLOOR}); ${r.length - o} are not and are left out; ${data[tag].length - r.length} modes outside x in [1/512, 1/16]; among the included the halves differ by ${e(median(d), 2)} at the median, ${e(Math.max(...d), 2)} at most`); }
    const p4 = [...(await rates('P4')).values()], failP = p4.filter((m) => !halves(m)).length;
    const conv = failP === p4.length && p4.length === 13;   // amendment 2, section 5: 13 modes in place of 16
    console.log(`G-ONE-EXP ${green ? 'GREEN' : 'RED'}: the one-rate modes are ${green ? 'more than half of the modes in range at every rung and strength' : 'half or fewer of the modes in range at a rung or strength'}; plant P4 (the weak read, h = 2/512): ${failP} of ${p4.length} modes fail: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
    process.exit(green && conv ? 0 : 1);
  }
  if (plant) console.log(`PLANT ${plant} applied to the reader`);
  const light = (m) => { let g = [1, 2, 3, 4, 5].map((i) => m.g[i]); if (plant === 'p8') { const i = g.indexOf(Math.min(...g)); g[i] /= 20; } return g; };
  const notRead = (ms) => ms.flatMap((m) => light(m).some((v) => !Number.isFinite(v) || v <= zRate) ? [m.mi] : []);
  const sum = (v) => v.reduce((a, b) => a + b, 0);
  // line Q: the exponent in the read's rate, at rung 2, mode by mode
  if (!plant || plant === 'p9') {
    const by = (tag) => new Map(incl(tag).map((m) => [m.mi, m]));
    const q34 = by('Q34'), q12 = by('R2'), q14 = by('Q14');
    const all3 = (t) => [...t.values()].filter((m) => q34.has(m.mi) && q12.has(m.mi) && q14.has(m.mi));
    const nr = [...notRead(all3(q34)), ...notRead(all3(q12)), ...notRead(all3(q14))];
    const lg = gam.map(Math.log), lgp = plant === 'p9' ? [lg[2], lg[1], lg[0]] : lg;
    const qs = [...q12.keys()].filter((mi) => q34.has(mi) && q14.has(mi)).map((mi) => slope(lgp, [q34, q12, q14].map((t) => Math.log(sum(light(t.get(mi))))))[0]);
    const fro = qs.filter((q) => q > -1.5 && q < -0.5).length, dir = qs.filter((q) => q > 0.5 && q < 1.5).length;
    const br = nr.length ? 'Q-NOT-READ' : fro === qs.length ? 'Q-FROZEN' : dir === qs.length ? 'Q-DIRECT' : 'Q-OTHER';
    console.log(`line Q (rung 2, strengths 3/4, 1/2, 1/4; ${qs.length} included modes): q median ${median(qs).toFixed(4)}, from ${Math.min(...qs).toFixed(4)} to ${Math.max(...qs).toFixed(4)}; ${fro} in (-1.5, -0.5), ${dir} in (0.5, 1.5), ${qs.length - fro - dir} elsewhere${nr.length ? `; not read at modes ${[...new Set(nr)].slice(0, 12).join(' ')}` : ''}`);
    console.log(`BRANCH line Q: ${br}`);
  }
  // lines S and F: strength 1/2, the included modes of rungs 0 .. 3
  const pts = [];
  for (const [j, tag] of ['R0', 'R1', 'R2', 'R3'].entries()) for (const m of incl(tag)) { const g = light(m); pts.push({ j, mi: m.mi, x: m.x, g, T: sum(g), rho: Math.min(...g) / Math.max(...g), ref: m.ref, sec: m.sec }); }
  const nrS = pts.filter((p) => p.g.some((v) => !Number.isFinite(v) || v <= zRate));
  if (!plant || plant === 'p7') {
    const Tp = (p) => (plant === 'p7' ? p.T * g12 / Math.abs(p.ref.D) : p.T);
    const [pS, c] = slope(pts.map((p) => Math.log(p.x)), pts.map((p) => Math.log(Tp(p))));
    const br = nrS.length ? 'S-NOT-READ' : pS > 1.5 && pS < 2.5 ? 'S-SECOND' : 'S-OTHER';
    console.log(`line S (strength 1/2; ${pts.length} included mode-rungs of ${4 * NM}): p = ${pS.toFixed(4)}; T Gamma_b / D^2 median ${median(pts.map((p) => p.T * g12 / p.ref.D ** 2)).toFixed(4)} (the form's straight line: 35/3 = 11.6667)${nrS.length ? `; not read: ${nrS.length} mode-rungs, the first mode ${nrS[0].mi} rung ${nrS[0].j}` : ''}`);
    console.log(`BRANCH line S: ${br}`);
    if (plant) process.exit(0);
    const [p2, c2] = slope(pts.map((p) => Math.log(p.x)), pts.map((p) => Math.log(Math.max(...p.g) / g12)));
    console.log(`printed beside (arithmetic on the fit of the largest light rate over Gamma_b, exponent ${p2.toFixed(4)}): x at which it equals a measured second mass over third: ${[3.7e-3, 1.9e-2, 5.9e-2].map((r) => `${r} at x = ${Math.exp((Math.log(r) - c2) / p2).toFixed(4)}`).join('; ')}`);
  }
  if (!plant || plant === 'p8') {
    const inForm = pts.filter((p) => Math.abs(p.rho - p.ref.rhoForm) <= FLOOR * p.ref.rhoForm).length;
    const world = [0, 1, 2, 3].filter((j) => { const r = pts.filter((p) => p.j === j); return r.length > 0 && r.every((p) => p.rho <= WORLD); });
    const br = nrS.length ? 'F-NOT-READ' : inForm === pts.length ? 'F-FORM' : world.length ? 'F-WORLD' : 'F-BETWEEN';
    console.log(`line F (strength 1/2; ${pts.length} included mode-rungs): rho median ${median(pts.map((p) => p.rho)).toFixed(4)}, from ${Math.min(...pts.map((p) => p.rho)).toFixed(4)} to ${Math.max(...pts.map((p) => p.rho)).toFixed(4)}; rho_form median ${median(pts.map((p) => p.ref.rhoForm)).toFixed(4)}; rho / rho_form median ${median(pts.map((p) => p.rho / p.ref.rhoForm)).toFixed(4)}; within 3f of the form's: ${inForm}; at or under ${WORLD}: ${pts.filter((p) => p.rho <= WORLD).length}; the rest: ${pts.filter((p) => !(Math.abs(p.rho - p.ref.rhoForm) <= FLOOR * p.ref.rhoForm) && p.rho > WORLD).length}; largest |rho / rho_form - 1| ${e(Math.max(...pts.map((p) => Math.abs(p.rho / p.ref.rhoForm - 1))), 3)}`);
    console.log(`BRANCH line F: ${br}`);
  }
  if (plant) process.exit(0);
  // printed beside, deciding no line
  for (const j of [0, 1, 2, 3]) {
    const r = pts.filter((p) => p.j === j); if (!r.length) continue;
    const each5 = [0, 1, 2, 3, 4].map((i) => median(r.map((p) => [...p.g].sort((a, b) => a - b)[i] / p.ref.form[1 + i])).toFixed(4));
    const secs = [0, 1, 2, 3, 4, 5].map((s) => e(median(r.flatMap((p) => [1, 2, 3, 4, 5].map((i) => p.sec[i][s]))), 2));
    console.log(`beside, rung ${j}: ${r.length} included modes; median x ${e(median(r.map((p) => p.x)), 4)}; T / T_form median ${median(r.map((p) => p.T / p.ref.Tform)).toFixed(4)} (${Math.min(...r.map((p) => p.T / p.ref.Tform)).toFixed(4)} to ${Math.max(...r.map((p) => p.T / p.ref.Tform)).toFixed(4)}); each light rate over the form's, rising: ${each5.join(' ')}; light rates over the largest, median: ${[0, 1, 2, 3].map((i) => median(r.map((p) => { const s = [...p.g].sort((a, b) => a - b); return s[i] / s[4]; })).toFixed(4)).join(' ')} 1; a light start's weight on sectors 0 .. 5 after 512 beats, median: ${secs.join(' ')}`);
  }
  for (const [tag, j] of [['X6', 6], ['X8', 8]]) {
    if (!existsSync(`${D}/${tag}.tab`)) continue;
    const r = refs(tag), rt = await rates(tag); const ms = [...rt.keys()].map((mi) => ({ x: Math.abs(r.get(mi).D) / g12, ...rt.get(mi) }));
    const srt = ms.map((m) => [1, 2, 3, 4, 5].map((i) => m.g[i]).sort((a, b) => a - b));
    console.log(`beside, rung ${j} (toward the crossover, ${ms.length} drawn modes): median x ${median(ms.map((m) => m.x)).toFixed(4)}; light rates over Gamma_b(1/2), rising, median: ${[0, 1, 2, 3, 4].map((i) => e(median(srt.map((s) => s[i] / g12)), 3)).join(' ')}; smallest over largest, median ${median(srt.map((s) => s[0] / s[4])).toFixed(4)}; the read vector's fitted rate over Gamma_b, median ${e(median(ms.map((m) => m.g[0] / g12)), 3)}; halves of the window, largest difference ${e(Math.max(...ms.flatMap((m) => [1, 2, 3, 4, 5].map((i) => Math.abs(m.ga[i] - m.gb[i]) / Math.max(m.ga[i], m.gb[i])))), 2)}`);
  }
  for (const [tag] of tags) writeFileSync(`${D}/rates_${tag}.tsv`, 'mode\tx\tD\tG_b\tG_1\tG_2\tG_3\tG_4\tG_5\trho_form\tT_form\n' + data[tag].map((m) => [m.mi, e(m.x, 9), e(m.ref.D, 9), ...m.g.map((v) => e(v, 9)), e(m.ref.rhoForm, 9), e(m.ref.Tform, 9)].join('\t')).join('\n') + '\n');
} else {
  console.error('unknown command'); process.exit(2);
}
