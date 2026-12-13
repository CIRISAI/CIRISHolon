// Campaigns 129 and 131, ODD-PLACE-1 (conformance/unify/ODD_PLACE1_STAKE.md): the Node host. It holds the bars, the gates' readers and
// the branch tables. The carrier, the six copies, the sector and class starts and the requests are the referee stage's
// (holon-kernel-ref/examples/br3ref.rs, `zero` and `pin` with `place=` and `shift=`); the answers are lane R's, gate_s1x/mr1_run.mjs
// on the WebAssembly kernel (copies bound by digest under break_rank_one1_run/tools).
//
// usage (every table is `<key> <hex words>` a line; sectors are named by the start: a block built at place 1 holds the start's
// sector s on its own sites of sum s + 3, and this host relabels):
//   node odd_host.mjs gtoken <place> <shift> <both> <requests>.. [--plant <requests>]   G-TOKEN on each file; plant PT: every request must fail
//   node odd_host.mjs gsector <S.tab> <O.tab> <B.tab> <gamma.txt> --plant <PS.tab>     G-SECTOR and G-SHIFT; plant PS
//   node odd_host.mjs gkept <OK.tab> --plant <PK.tab>                                   G-KEPT; plant PK
//   node odd_host.mjs gbits <lane table> <referee table> --plant <referee table of the plant>   G-BITS; plant PB
//   node odd_host.mjs liner <O.tab> <gamma.txt> [--plant pr]                            line R, or its plant alone
//   node odd_host.mjs beside <O.tab> <OK.tab> <B.tab> <BK.tab> <gamma.txt>             what is printed beside
// exit 0: the gate green and its plant convicted, or the line printed; 1: red, or a plant not convicted
import { createReadStream, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

// the staked box is L = 12 with 1,296 modes; ODD_L and ODD_MODES are for checks of this host off the staked point
const L = Number(process.env.ODD_L ?? 12), NM = Number(process.env.ODD_MODES ?? 1296), n = 4 * L, EPS = 2 ** -52, H = 2 / 512, T = 512;
const zR = (5 * n * EPS) / H, zW = n * EPS * T, zG = 1.4e-14 * (n / 48), RBAR = 1e-12, KEY = 1.194707e-1;
const NAMES = ['3/4', '1/2', '1/4'];
const dv = new DataView(new ArrayBuffer(8));
const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const e = (x, d = 6) => x.toExponential(d);
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length; return m === 0 ? NaN : m % 2 ? s[(m - 1) / 2] : 0.5 * (s[m / 2 - 1] + s[m / 2]); };
const slope = (xs, ys) => { let sx = 0, sy = 0, sxx = 0, sxy = 0; const m = xs.length; for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; } return (m * sxy - sx * sy) / (m * sxx - sx * sx); };
// BREAK-RANK-ONE-3's rate_fit: minus the least-squares slope of ln F over beats 64 .. 512
const G = (F) => { const xs = [], ys = []; for (let t = 64; t <= T; t++) { xs.push(t); ys.push(Math.log(F[t - 1])); } return -slope(xs, ys); };
async function each(file, fn) { const rl = createInterface({ input: createReadStream(file), crlfDelay: Infinity }); for await (const line of rl) { if (line) fn(line); } }
const kv = (line) => { const i = line.indexOf(' '); return [line.slice(0, i), line.slice(i + 1)]; };
const vals = (rest) => rest.trim().split(' ').map(fx);
const args = process.argv.slice(3), pi = args.indexOf('--plant'), plant = pi < 0 ? [] : args.slice(pi + 1), main = pi < 0 ? args : args.slice(0, pi);
const cmd = process.argv[2];

// the read sectors, by the start's labels, of every mode-strength of a table of sector starts: key `Z|<hi>|<mode>|<s>`
async function sectors(file, place) {
  const sets = new Map(), g = Array.from({ length: 6 }, () => [[], [], []]); let count = 0;
  await each(file, (line) => { const [k, rest] = kv(line); const [, hi, mi, sb] = k.split('|'); const s = (Number(sb) + 3 * place) % 6; const v = vals(rest); count++; const key = `${hi}|${mi}`; if (!sets.has(key)) sets.set(key, []); if (Math.abs(Math.log(v[T - 1])) > zW) sets.get(key).push(s); g[s][hi].push(-Math.log(v[0])); });
  const tally = new Map(); for (const set of sets.values()) { const nm = `{${set.sort((a, b) => a - b).join(',')}}`; tally.set(nm, (tally.get(nm) ?? 0) + 1); }
  return { sets, tally, g, count };
}
const show = (tally) => [...tally.entries()].sort((a, b) => b[1] - a[1]).map(([nm, c]) => `${nm} on ${c}`).join(', ');
const gammas = (file) => readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => fx(l.split(' ')[1]));
// a table of class starts: key `A|<hi>|<mode>|<l>`; after the series the weights on psi_0, psi_1, psi_2, then the block's B_3 and B_0
async function classes(file, place) {
  const w0 = [], w3 = [], rate = new Map();
  await each(file, (line) => { const [k, rest] = kv(line); const [, hi, mi, l] = k.split('|'); const v = vals(rest); rate.set(`${hi}|${mi}|${l}`, G(v.slice(0, T))); if (hi === '0' && l === '0') { w0.push(place ? v[T + 3] : v[T + 4]); w3.push(place ? v[T + 4] : v[T + 3]); } });
  const a = [[], [], []]; for (const mi of [...rate.keys()].filter((k) => k.startsWith('0|') && k.endsWith('|0')).map((k) => k.split('|')[1])) for (const l of [0, 1, 2]) a[l].push((4 * rate.get(`1|${mi}|${l}`) - rate.get(`0|${mi}|${l}`)) / H);
  return { w0, w3, a };
}
const kept = (w) => Math.abs(Math.log(2 * w)) <= zW;
const range = (v, d = 6) => `${Math.min(...v).toFixed(d)} to ${Math.max(...v).toFixed(d)}`;

if (cmd === 'gtoken') {
  const [place, shift, both] = main.slice(0, 3).map(Number);
  const tok = (b) => { const t = (54 * b + shift) % (2 * L); return both ? `${t},${(54 * b + shift + both) % (2 * L)}` : String(t); };
  const check = async (file) => { let bad = 0, count = 0; await each(file, (line) => { const w = line.split(' '); count++; const toks = w.slice(-T); let ok = Number(w[6]) === place && Number(w[2]) === L; for (let b = 0; ok && b < T; b++) ok = toks[b] === tok(b); bad += !ok; }); return [bad, count]; };
  let green = true;
  for (const f of main.slice(3)) { const [bad, count] = await check(f); console.log(`G-TOKEN ${f.split('/').pop()}: place ${place} and the tokens ${both ? `54 b + ${shift} and 54 b + ${shift + both}` : `54 b + ${shift}`} mod ${2 * L} on ${count - bad} of ${count} requests; ${bad} differ`); green &&= bad === 0 && count > 0; }
  let conv = true;
  for (const f of plant) { const [bad, count] = await check(f); console.log(`plant PT ${f.split('/').pop()} (the plane left at 54 b): G-TOKEN fails on ${bad} of ${count} requests`); conv &&= bad === count && count > 0; }
  console.log(`G-TOKEN ${green ? 'GREEN' : 'RED'}${plant.length ? `; plant PT ${conv ? 'CONVICTED' : 'NOT CONVICTED'}` : ''}`);
  process.exit(green && conv ? 0 : 1);
} else if (cmd === 'gsector') {
  const zs = await sectors(main[0], 0), zo = await sectors(main[1], 1), zb = await sectors(main[2], 0), gam = gammas(main[3]);
  const cnt = (z, nm) => z.tally.get(nm) ?? 0;
  console.log(`G-SECTOR arm S: the read sectors are {3} on ${cnt(zs, '{3}')} of ${zs.sets.size} mode-strengths (${zs.count} starts); ${show(zs.tally)}`);
  console.log(`G-SECTOR arm O: the read sectors are {0} on ${cnt(zo, '{0}')} of ${zo.sets.size} mode-strengths (${zo.count} starts); ${show(zo.tally)}`);
  console.log(`G-SECTOR arm B: the read sectors are {0,3} on ${cnt(zb, '{0,3}')} of ${zb.sets.size} modes (${zb.count} starts); ${show(zb.tally)}`);
  const sec = cnt(zs, '{3}') === 3 * NM && zs.sets.size === 3 * NM && cnt(zo, '{0}') === 3 * NM && zo.sets.size === 3 * NM && cnt(zb, '{0,3}') === NM && zb.sets.size === NM;
  let shift = true;
  NAMES.forEach((nm, hi) => { const gs = median(zs.g[3][hi]), d = Math.abs(gs - gam[hi]); console.log(`G-SHIFT: Gamma_S(${nm}) = ${e(gs, 9)} against G-ZERO's Gamma_b ${e(gam[hi], 9)}: difference ${e(d, 3)} (bar ${e(zG, 2)})`); shift &&= d <= zG; });
  const p = await sectors(plant[0], 0), pd = Math.abs(median(p.g[3][0]) - gam[1]);
  console.log(`plant PS (the plane one half-cell over, strength 1/2): the read sectors are {3} on ${cnt(p, '{3}')} of ${p.sets.size} modes; ${show(p.tally)}; its Gamma misses Gamma_b by ${e(pd, 3)}`);
  const conv = cnt(p, '{3}') === 0 && p.sets.size === NM && pd > zG;
  console.log(`G-SECTOR ${sec ? 'GREEN' : 'RED'}; G-SHIFT ${shift ? 'GREEN' : 'RED'}; plant PS ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  process.exit(sec && shift && conv ? 0 : 1);
} else if (cmd === 'gkept') {
  const c = await classes(main[0], 1), k = c.w3.filter(kept).length, w = c.w0.filter((x) => !kept(x)).length;
  console.log(`G-KEPT arm O: psi_0 keeps its weight on the start's sector 3, abs(ln(2 w)) <= z_W ${e(zW, 3)}, on ${k} of ${c.w3.length} modes (${range(c.w3, 12)}); its weight on the start's sector 0 is worn on ${w} of ${c.w0.length} (${range(c.w0)})`);
  const green = k === NM && w === NM && c.w3.length === NM;
  const p = await classes(plant[0], 1), pk = p.w3.filter(kept).length;
  console.log(`plant PK (the read with no place): the kept weight holds on ${pk} of ${p.w3.length} modes (${range(p.w3)})`);
  const conv = pk < p.w3.length && p.w3.length === NM;
  console.log(`G-KEPT ${green ? 'GREEN' : 'RED'}; plant PK ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  process.exit(green && conv ? 0 : 1);
} else if (cmd === 'gbits') {
  const lane = new Map(); const want = new Set();
  const ref = readFileSync(main[1], 'utf8').split('\n').filter(Boolean).map(kv), pl = readFileSync(plant[0], 'utf8').split('\n').filter(Boolean).map(kv);
  for (const [k] of ref) want.add(k);
  await each(main[0], (line) => { const [k, rest] = kv(line); if (want.has(k)) lane.set(k, rest.trim()); });
  const same = ref.filter(([k, rest]) => lane.get(k) === rest.trim()).length, differ = pl.filter(([k, rest]) => lane.has(k) && lane.get(k) !== rest.trim()).length;
  console.log(`G-BITS (arm O): ${same} of ${ref.length} series equal lane R's bit for bit`);
  console.log(`plant PB (the same requests with the place written as 0): ${differ} of ${pl.length} series differ from lane R's`);
  const green = same === ref.length && ref.length === 96, conv = differ === pl.length && pl.length === 96;
  console.log(`G-BITS ${green ? 'GREEN' : 'RED'}; plant PB ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  process.exit(green && conv ? 0 : 1);
} else if (cmd === 'liner') {
  const z = await sectors(main[0], 1); let gam = gammas(main[1]);
  if (plant[0] === 'pr') gam = [gam[1], gam[2], gam[0]];
  const r = NAMES.map((nm, hi) => median(z.g[0][hi]) / gam[hi]);
  const br = r.every((x) => Math.abs(x - 1) <= RBAR) ? 'R-SAME' : r.every((x) => x > 1 + RBAR) ? 'R-FASTER' : r.every((x) => x < 1 - RBAR) ? 'R-SLOWER' : 'R-MIXED';
  const tag = plant[0] === 'pr' ? 'plant PR (Gamma_b one strength round)' : 'line R';
  console.log(`${tag}: Gamma_O / Gamma_b at strengths 3/4, 1/2, 1/4 = ${r.map((x) => x.toFixed(6)).join(', ')}`);
  console.log(`${tag}: ${br}`);
} else if (cmd === 'beside') {
  const zo = await sectors(main[0], 1), co = await classes(main[1], 1), zb = await sectors(main[2], 0), cb = await classes(main[3], 0), gam = gammas(main[4]);
  NAMES.forEach((nm, hi) => { const v = zo.g[0][hi], g = median(v); console.log(`beside: Gamma_O(${nm}) = ${e(g)} (${e(Math.min(...v))} to ${e(Math.max(...v))} over ${v.length} modes); over Gamma_b ${e(gam[hi])}: ${(g / gam[hi]).toFixed(6)}`); });
  for (const [nm, c] of [['O', co], ['B', cb]]) [0, 1, 2].forEach((l) => console.log(`beside: arm ${nm}, the class rate a(h) of psi_${l}: median ${e(median(c.a[l]))} (${e(Math.min(...c.a[l]))} to ${e(Math.max(...c.a[l]))} over ${c.a[l].length} modes)${l === 0 ? `; over the keystone's ${e(KEY)}: ${(median(c.a[0]) / KEY).toFixed(6)}` : ''}`));
  console.log(`beside: arm O, psi_0 after 512 beats at h = 2/512: on the start's sector 0 ${range(co.w0)}, on sector 3 ${range(co.w3, 12)}`);
  console.log(`beside: arm B, psi_0 after 512 beats at h = 2/512: on the start's sector 0 ${range(cb.w0)}, on sector 3 ${range(cb.w3)}`);
  console.log(`beside: arm B at strength 1/2, -ln F(1): the start B_0 ${e(median(zb.g[0][0]))}, the start B_3 ${e(median(zb.g[3][0]))} (Gamma_b ${e(gam[1])})`);
} else { console.error('unknown command'); process.exit(2); }
