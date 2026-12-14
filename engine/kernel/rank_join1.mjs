// RANK-JOIN-1 (conformance/unify/RANK_JOIN1_STAKE.md) on lane W, under its amendment 1 (fcd2e8ea): the gates, then the read's lane
// outputs, then the host. The lane's numbers are lanew_run.mjs's (the kernel's bits); the tables are wframes' (the frozen instrument's
// Ticks::new); the closed forms are this host's, checked against the referee's (lanew_ref arith) in G-ARITH.
// usage (LANEW_TARGET names the cargo target directory holding wframes and lanew_ref):
//   node rank_join1.mjs gates <scratch_dir> <out_dir>              the five gates and their plants; exit 0 green
//   node rank_join1.mjs lane  <scratch_dir> <reads_dir> <gates.txt> <first_heat3 GA.txt>   the read's raw lane outputs
//   node rank_join1.mjs host  <reads_dir> <gates.txt> <first_heat3 GA.txt>                the read and the branch from raw.jsonl
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { walkRoot, bits, unbits, kernelSha } from './lanew_run.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const TGT = process.env.LANEW_TARGET;
if (!TGT) { console.error('rank_join1: set LANEW_TARGET to the cargo target directory'); process.exit(2); }
const WFRAMES = join(TGT, 'release/examples/wframes');
const REF = join(TGT, 'release/examples/lanew_ref');
const INSTRUMENT = '9d2bfc20 (frozen crate 2, engine/kernel/frozen/two_sector1/baryo)';
const letter = (() => { const l = readFileSync(join(here, 'LANE_W_LOG.md'), 'utf8').match(/^LANE W LETTER: .*$/m); return l ? l[0] : 'LANE W LETTER: none recorded'; })();

// ---- the host's closed forms (frame.rs's, transcribed)
const PL = 1.220890e19, C = 2.99792458e8, MPC = 3.0857e22, LP = 1.616255e-35, HC = 1.66;
const hh = (g) => HC * Math.sqrt(g);
const nMeas = (() => { const n = C / ((67.4 * 1.0e3 / MPC) * LP); return n / Math.sqrt(0.685); })();
const lightestMev = (N) => PL * Math.pow(3.0 / (8.0 * Math.PI), 0.25) / Math.sqrt(N) * 1.0e12;
const tStar = (n, g = 228.75) => PL / Math.sqrt(HC * Math.sqrt(g) * n);
const nAt = (t, g = 228.75) => PL * PL / (HC * Math.sqrt(g) * t * t);
const joining = (g, v) => Math.sqrt(3.0 / (8.0 * Math.PI)) * Math.pow(PL / v, 4) / (HC * Math.sqrt(g));
const washoutK = (mt, g, s2, w, v) => w * (mt * 1.0e-12) * PL / (8.0 * Math.PI * HC * Math.sqrt(g) * v * v * s2);
const MS = 0.782187e-12, S2 = 0.9996, MD = 104.574;
const M1 = lightestMev(nMeas) * 1e-12;
const G0 = MD * MD * S2 / MS;
const K_E = 2.02450, K_HI = 4.04901;
const READER = { c: 4.83e-3, y: 0.535, h: hh(228.75), d: 8.92e-3, eta: 6.1e-10, scale: 1.0 };
const MONO = [K_E, 2.4, 2.8642, 3.4, K_HI];
const sig = (x, n) => Number(x).toPrecision(n);
const fmtE = (x, d) => x.toExponential(d).replace(/e\+?/, 'e'); // Rust {:.de}
const rx = (K) => S2 * S2 * Math.pow(2.86423 / K, 2);
// the identity at a read point: r_join (the joining relation at m_D(K)) against sin^4(beta)(m1/(K m*))^2
const identity = (e) => {
  const mdK = Math.sqrt(e.K * e.T * MS / S2);
  return Math.abs((joining(228.75, mdK) / e.n / nMeas) / (S2 * S2 * Math.pow(M1 / (e.K * MS), 2)) - 1);
};

// ---- one K: the lane's raw output, then its reading
function reading(K, raw) {
  const e = { K, raw, status: 'read', n: NaN, kappa: NaN, resid: NaN, T: NaN, nmax: NaN, nroots: raw.nroots ?? 0 };
  if (raw.refused) { e.status = 'refused'; return e; }
  e.nmax = unbits(raw.nmax);
  if (raw.nroots === 0) { e.status = 'noroot'; return e; }
  const last = raw.roots[raw.nroots - 1].map(unbits);
  e.n = last[0]; e.kappa = last[1]; e.resid = Math.abs(last[3] / last[0] - 1);
  if (!(e.resid <= 0.01)) { e.status = 'notread'; return e; }
  e.T = tStar(e.n); e.ident = identity(e);
  return e;
}
const line = (e) => {
  const head = `K = ${sig(e.K, 8)}`;
  if (e.status === 'refused') return `${head}: REFUSED (${e.raw.refused})`;
  if (e.status === 'noroot') return `${head}: NO ROOT, n_max = ${fmtE(e.nmax, 4)}`;
  if (e.status === 'notread') return `${head}: NOT READ (largest root n* = ${fmtE(e.n, 5)}, residual ${fmtE(e.resid, 2)}), roots ${e.nroots}, n_max = ${fmtE(e.nmax, 4)}`;
  return `${head}: n* = ${fmtE(e.n, 5)}, kappa = ${fmtE(e.kappa, 5)}, T* = ${fmtE(e.T, 5)} GeV, residual ${fmtE(e.resid, 2)}, roots ${e.nroots}, n_max = ${fmtE(e.nmax, 4)}, identity ${fmtE(e.ident, 1)}`;
};
const tablesFor = (dir, K) => {
  const pre = 'k' + bits(K);
  if (!existsSync(join(dir, pre + '_t128.bin'))) execFileSync(WFRAMES, ['ladder', dir, pre, String(K), '32,64,128'], { stdio: ['ignore', 'pipe', 'inherit'] });
  return pre;
};
function laneK(dir, K, reader = READER) {
  const pre = tablesFor(dir, K);
  return walkRoot(dir, pre, reader);
}

/// Bisection of the crossing of K T*(K) - G between read points a < b with opposite signs (amendment 1 section 4.3).
function bisect(ev, G, ea, eb, say) {
  let a = ea.K, b = eb.K, fa = ea.K * ea.T - G, lo = ea, hi = eb, stopped = null;
  for (let it = 0; it < 40 && !(Math.abs(b / a - 1) < 1e-5); it++) {
    const m = Math.sqrt(a * b);
    const e = ev(m);
    if (e.status !== 'read') { stopped = e; say(`  bisection stopped: ${line(e)}`); break; }
    const fm = m * e.T - G;
    if (fa * fm <= 0) { b = m; hi = e; } else { a = m; fa = fm; lo = e; }
  }
  return { Kx: Math.sqrt(a * b), a, b, lo, hi, stopped };
}

const cmd = process.argv[2];
if (cmd === 'gates') {
  const dir = process.argv[3], out = process.argv[4];
  mkdirSync(dir, { recursive: true }); mkdirSync(out, { recursive: true });
  const log = []; const say = (s) => { console.log(s); log.push(s); };
  const red = [];
  const ev = (K, rd = READER) => { const raw = laneK(dir, K, rd); const e = reading(K, raw); return e; };
  say(`kernel.wasm ${kernelSha}; ${letter}; instrument ${INSTRUMENT}`);
  // G-ARITH
  {
    const tPin = tStar(1.68561e4), tNeed = 174 * 174 / M1;
    const host = {
      m_D_K: [0.601 * 174, '104.574'], K_1: [MD * MD * S2 / tPin / MS, '0.74466'], m_D_J: [174 * Math.pow(1.92861, 0.25), '205.050'],
      m_D_band_lo: [174 * Math.pow(1.92861 / 2, 0.25), '172.426'], m_D_band_hi: [174 * Math.pow(2 * 1.92861, 0.25), '243.847'],
      r_R1: [1.92861 * Math.pow(174 / 104.574, 4), '14.78'], T_need_174: [tNeed, '1.35139e16'], T_pin: [tPin, '1.87674e16'],
      r_record: [(tPin / tNeed) * (tPin / tNeed), '1.92861'], K_lo: [(M1 / MS) * S2 / Math.SQRT2, '2.02450'], G0: [G0, '1.39754e16'],
      n_threshold: [nAt(G0 / K_E), '1.24587e5'], T_threshold: [G0 / K_E, null], m1_over_mstar: [M1 / MS, null],
      'plant_T_4.76e4_hSM': [tStar(4.76e4, 106.75), '1.3512e16'], plant_T_pin_hSM: [tStar(1.68561e4, 106.75), null],
    };
    const ref = Object.fromEntries(execFileSync(REF, ['arith']).toString().trim().split('\n').map((l) => l.split(' ')).map(([k, v]) => [k, Number(v)]));
    let bad = 0;
    for (const [k, [v, want]] of Object.entries(host)) {
      const r = ref[k];
      const nsig = want ? want.replace(/e.*/, '').replace(/[-.]/g, '').replace(/^0+/, '').length : 6;
      const hs = sig(v, nsig), rs = sig(r, nsig);
      const ok = hs === rs && (want === null || Number(hs) === Number(want));
      if (!ok) bad++;
      say(`G-ARITH ${k}: host ${hs}, referee ${rs}${want ? ', stake ' + want : ' (printed beside, amendment 2)'}: ${ok ? 'ok' : 'RED'}`);
    }
    const pa = sig(host['plant_T_4.76e4_hSM'][0], 5), pr = sig(ref['plant_T_4.76e4_hSM'], 5), pb = sig(host.plant_T_pin_hSM[0], 5), pbr = sig(ref.plant_T_pin_hSM, 5);
    const plantOk = pa === '1.3512e+16' && pr === pa && pb !== '1.8767e+16' && pbr !== '1.8767e+16';
    say(`G-ARITH plant (g* = 106.75 in T*, h = 17.1511): T(4.76e4) host ${pa}, referee ${pr}; T(1.68561e4) host ${pb}, referee ${pbr} (off 1.8767e16): ${plantOk ? 'convicts' : 'MISSED'}`);
    if (bad || !plantOk) red.push('G-ARITH');
  }
  // G-PIN (first half)
  const k1 = washoutK(2.24, 228.75, 0.9996, 2.0, 174.0);
  const pin = ev(k1);
  say(`G-PIN K = k1 = washout_k(2.24, 228.75, 0.9996, 2, 174) = ${k1} (bits ${bits(k1)})`);
  say(`G-PIN ${line(pin)}`);
  for (const t of pin.raw.tables || []) say(`G-PIN table ${t.name}: m ${t.m}, sha256 ${t.sha256}, fnv ${t.fnv}`);
  const pinPrinted = pin.status === 'read' && fmtE(pin.n, 5) === '1.68561e4' && fmtE(pin.kappa, 5) === '3.58211e-2' && fmtE(pin.T, 4) === '1.8767e16' && fmtE(pin.T, 5) === '1.87674e16';
  say(`G-PIN printed: n* ${pin.status === 'read' ? fmtE(pin.n, 5) : '-'} (1.68561e4), kappa ${pin.status === 'read' ? fmtE(pin.kappa, 5) : '-'} (3.58211e-2), T* ${pin.status === 'read' ? fmtE(pin.T, 4) + ' and ' + fmtE(pin.T, 5) : '-'} (1.8767e16, 1.87674e16): ${pinPrinted ? 'ok' : 'RED'}`);
  const refLine = JSON.parse(execFileSync(REF, ['root', dir, 'k' + bits(k1), ...[READER.c, READER.y, READER.h, READER.d, READER.eta, READER.scale].map(String)]).toString());
  const fields = ['nroots', 'imax', 'amax', 'kstar', 'nmax', 'a_digest', 'fscan_digest'];
  const same = fields.every((f) => String(refLine[f]) === String(pin.raw[f])) && JSON.stringify(refLine.roots) === JSON.stringify(pin.raw.roots);
  say(`G-PIN bit for bit against the referee in kernel mode (every root, nmax, kstar, amax, imax, the A and FSCAN digests): ${same ? 'equal' : 'DIFFER'}`);
  const k64 = ev(64.2);
  const pinPlant = !(k64.status === 'read' && fmtE(k64.n, 5) === '1.68561e4' && fmtE(k64.kappa, 5) === '3.58211e-2' && fmtE(k64.T, 4) === '1.8767e16');
  say(`G-PIN plant K = 64.2: ${line(k64)}: ${pinPlant ? 'misses, convicts' : 'MISSED'}`);
  if (!pinPrinted || !same || !pinPlant) red.push('G-PIN (first half)');
  const identPts = [pin];
  // G-READER
  {
    const rows = [['tan beta 45', { ...READER, y: 0.421 }, '2.8506e16', 4, null], ['tan beta 55', { ...READER, y: 0.732 }, '1.2099e16', 4, null], ['2c', { ...READER, c: 9.66e-3 }, '1.17e16', 2, '1.1667e16']];
    let ok = true;
    for (const [nm, rd, want, d, rec] of rows) {
      const e = ev(k1, rd);
      const got = e.status === 'read' ? fmtE(e.T, d) : 'none';
      const o = got === want; ok &&= o;
      say(`G-READER ${nm}: ${line(e)}; T* ${got} against ${want}${rec ? ` (the record ${rec}: ${e.status === 'read' ? fmtE(e.T, 4) : '-'})` : ''}: ${o ? 'ok' : 'RED'}`);
    }
    const e = ev(k1, { ...READER, c: 2.415e-3 });
    const pl = e.status === 'read' && pin.status === 'read' && e.T > pin.T;
    say(`G-READER plant c halved: ${line(e)}; T* above the primary's: ${pl ? 'convicts' : 'MISSED'}`);
    if (!ok || !pl) red.push('G-READER');
  }
  // G-MONO
  const mono = MONO.map((K) => ev(K));
  {
    for (const e of mono) say(`G-MONO ${line(e)}`);
    const rd = mono.filter((e) => e.status === 'read');
    const bad = mono.some((e) => e.status === 'notread' || e.status === 'refused');
    const inc = rd.every((e, i) => i === 0 || e.T >= rd[i - 1].T);
    for (let i = 1; i < rd.length; i++) if (rd[i].K * rd[i].T < rd[i - 1].K * rd[i - 1].T) say(`G-MONO beside: K T* decreases from K = ${rd[i - 1].K} to ${rd[i].K}`);
    say(`G-MONO T*(K) non-decreasing over the ${rd.length} read points (no-root points ${mono.length - rd.length - mono.filter((e) => e.status !== 'read' && e.status !== 'noroot').length}): ${!bad && inc ? 'ok' : 'RED'}; n_max(2.02450) = ${mono[0].status === 'refused' ? '-' : fmtE(mono[0].nmax, 4)}`);
    if (bad || !inc) red.push('G-MONO');
    identPts.push(...rd);
  }
  // G-IDENT
  {
    const crossing = (mD) => {
      const G = mD * mD * S2 / MS;
      const [ea, eb] = [mono[1], mono[3]];
      if (ea.status !== 'read' || eb.status !== 'read') return { none: true, why: 'an end not read' };
      const ga = ea.K * ea.T - G, gb = eb.K * eb.T - G;
      if (!(ga * gb < 0)) return { none: true, why: `no sign change (g = ${fmtE(ga, 3)}, ${fmtE(gb, 3)})` };
      const pts = [];
      const b = bisect((K) => { const e = ev(K); if (e.status === 'read') pts.push(e); return e; }, G, ea, eb, say);
      return { ...b, pts };
    };
    const c = crossing(205.050 / 0.9998);
    if (c.pts) identPts.push(...c.pts);
    const ok = !c.none && !c.stopped && sig(c.Kx, 5) === '2.8642' && sig(rx(c.Kx), 4) === '0.9992';
    say(`G-IDENT m_D = 205.050/0.9998: ${c.none ? c.why : `K_x = ${sig(c.Kx, 8)} (prints ${sig(c.Kx, 5)}; |K_x/2.8642 - 1| = ${fmtE(Math.abs(c.Kx / 2.8642 - 1), 2)}), r_x = ${sig(rx(c.Kx), 4)}`}: ${ok ? 'ok' : 'RED'}`);
    const worst = Math.max(...identPts.filter((e) => e.status === 'read').map((e) => e.ident));
    const idOk = worst <= 1e-9;
    say(`G-IDENT identity r_join = sin^4(beta)(m1/m~)^2 at ${identPts.length} read points: worst relative ${fmtE(worst, 2)} (bar 1e-9): ${idOk ? 'ok' : 'RED'}`);
    const p = crossing(174);
    const plOk = p.none ? p.why.startsWith('no sign change') : (sig(p.Kx, 5) !== '2.8642' && sig(rx(p.Kx), 6) !== '1.92861');
    say(`G-IDENT plant m_D = 174: ${p.none ? p.why : `K_x = ${sig(p.Kx, 8)}, r_x = ${sig(rx(p.Kx), 6)}`}: ${plOk ? 'convicts' : 'MISSED'}`);
    if (!ok || !idOk || !plOk) red.push('G-IDENT');
  }
  say(red.length ? `RANK-JOIN-1 GATES RED (G-PIN's first half; its G-A half is FIRST-HEAT-3's): ${red.join('; ')}` : 'RANK-JOIN-1 GATES GREEN (G-PIN\'s first half; its G-A half is FIRST-HEAT-3\'s)');
  writeFileSync(join(out, 'GATES.txt'), log.join('\n') + '\n');
  process.exit(red.length ? 1 : 0);
}

if (cmd === 'lane' || cmd === 'host') {
  const dir = cmd === 'lane' ? process.argv[3] : null;
  const reads = cmd === 'lane' ? process.argv[4] : process.argv[3];
  const gatesTxt = process.argv[cmd === 'lane' ? 5 : 4], gaTxt = process.argv[cmd === 'lane' ? 6 : 5];
  mkdirSync(reads, { recursive: true });
  const rawPath = join(reads, 'raw.jsonl');
  // amendment 3: a red G-MONO is not among RJ-NOT-READ's causes; every other gate must be green
  const gtxt = existsSync(gatesTxt) ? readFileSync(gatesTxt, 'utf8') : '';
  const gatesGreen = /^RANK-JOIN-1 GATES GREEN/m.test(gtxt) || /^RANK-JOIN-1 GATES RED \(.*\): G-MONO$/m.test(gtxt);
  const gaGreen = existsSync(gaTxt) && /^G-A row 1 .*: GREEN/m.test(readFileSync(gaTxt, 'utf8')) && /^G-A GREEN/m.test(readFileSync(gaTxt, 'utf8'));
  if (cmd === 'lane' && !(gatesGreen && gaGreen)) { console.error(`lane: not run (gates green ${gatesGreen}, FIRST-HEAT-3 G-A green ${gaGreen})`); process.exit(1); }
  const cache = new Map(); let gridK = null;
  if (cmd === 'host') for (const l of readFileSync(rawPath, 'utf8').trim().split('\n')) { const o = JSON.parse(l); if (o.gridK) gridK = o.gridK.map(unbits); else cache.set(o.Kbits, o.raw); }
  const recs = [];
  const ev = (K) => {
    let raw;
    if (cmd === 'host') { raw = cache.get(bits(K)); if (!raw) throw new Error('raw output missing for K = ' + K); }
    else { raw = laneK(dir, K); recs.push(JSON.stringify({ K, Kbits: bits(K), raw })); }
    return reading(K, raw);
  };
  if (cmd === 'lane') {
    gridK = execFileSync(REF, ['geom', '0.25', String(K_HI), '33']).toString().trim().split('\n').map(unbits);
    recs.push(JSON.stringify({ gridK: gridK.map(bits) }));
  }
  const log = []; const say = (s) => { if (cmd === 'host') console.log(s); log.push(s); };
  say(`kernel.wasm ${kernelSha}; ${letter}; instrument ${INSTRUMENT}; gates ${gatesGreen ? 'GREEN' : 'not green'}; FIRST-HEAT-3 G-A ${gaGreen ? 'GREEN' : 'not green'}`);
  say(`G0 = m_D^2 sin^2(beta)/m* = ${fmtE(G0, 5)} (m_D = 104.574, m* = 0.782187 meV); band [2.02450, 4.04901]`);
  // 1. the decisive root
  const e0 = ev(K_E);
  say(`decisive: ${line(e0)}`);
  if (e0.status === 'read') say(`decisive: g(2.02450) = 2.02450 T* - G0 = ${fmtE(K_E * e0.T - G0, 4)}; n* >= 1.24587e5: ${e0.n >= 1.24587e5}; T* <= 6.90311e15: ${e0.T <= 6.90311e15}`);
  // 2. the grid: the referee's 33 geomspace points joined with the five literals (37 distinct)
  const Ks = [...new Set([...gridK, ...MONO].map((k) => bits(k)))].map(unbits).sort((a, b) => a - b);
  const pts = Ks.map((K) => ev(K));
  const g = (e) => e.K * e.T - G0;
  for (const e of pts) say(`grid ${line(e)}${e.status === 'read' ? `; g = ${fmtE(g(e), 4)}` : ''}`);
  say(`grid: ${Ks.length} points, ${pts.filter((e) => e.status === 'read').length} read`);
  const rd = pts.filter((e) => e.status === 'read');
  let sMax = 0;
  for (let i = 1; i < rd.length; i++) sMax = Math.max(sMax, Math.abs(Math.log(rd[i].T / rd[i - 1].T) / Math.log(rd[i].K / rd[i - 1].K)));
  for (let i = 1; i < rd.length; i++) if (rd[i].K * rd[i].T < rd[i - 1].K * rd[i - 1].T) say(`beside: K T* decreases from K = ${sig(rd[i - 1].K, 6)} to ${sig(rd[i].K, 6)}`);
  // 3. the crossings
  const cands = [];
  for (const e of rd) if (g(e) === 0) cands.push({ Kx: e.K, a: e.K, b: e.K, lo: e, hi: e, exact: true });
  for (let i = 0; i + 1 < rd.length; i++) {
    const ga = g(rd[i]), gb = g(rd[i + 1]);
    if (ga !== 0 && gb !== 0 && ga * gb < 0) cands.push(bisect(ev, G0, rd[i], rd[i + 1], say));
  }
  const tol = 2 * (1 + sMax) * 1e-5 * G0;
  const crossings = [], jumps = [];
  for (const c of cands) {
    const qual = c.exact || (!c.stopped && c.lo.nroots === c.hi.nroots && Math.abs(g(c.lo)) + Math.abs(g(c.hi)) <= tol);
    const what = c.exact ? 'g = 0 at a read point' : c.stopped ? 'bisection stopped' : qual ? 'crossing' : 'jump of the largest root';
    say(`${what}: K_x = ${sig(c.Kx, 8)}, bracket [${sig(c.a, 9)}, ${sig(c.b, 9)}], ends: nroots ${c.lo.nroots}/${c.hi.nroots}, n* ${fmtE(c.lo.n, 5)}/${fmtE(c.hi.n, 5)}, |g| sum ${fmtE(Math.abs(g(c.lo)) + Math.abs(g(c.hi)), 2)} (bound ${fmtE(tol, 2)}); r_x = ${sig(rx(c.Kx), 4)}; T*(K_x) ~ ${fmtE(c.lo.T, 5)}`);
    (qual ? crossings : jumps).push(c);
  }
  // the identity at every read point
  const allRead = [e0, ...pts, ...cands.flatMap((c) => [c.lo, c.hi])].filter((e) => e.status === 'read');
  const worst = Math.max(...allRead.map((e) => e.ident));
  say(`identity at ${allRead.length} read points: worst relative ${fmtE(worst, 2)} (bar 1e-9): ${worst <= 1e-9 ? 'holds' : 'FAILS'}`);
  // 4. the branch
  const inBand = (c) => c.Kx >= K_E && c.Kx <= K_HI;
  const monoE = MONO.map((K) => pts.find((e) => bits(e.K) === bits(K)));
  const monoRd = monoE.filter((e) => e.status === 'read');
  const monoGreen = !monoE.some((e) => e.status === 'notread' || e.status === 'refused') && monoRd.every((e, i) => i === 0 || e.T >= monoRd[i - 1].T);
  let br, by;
  if (!gatesGreen || !gaGreen || !(worst <= 1e-9) || e0.status === 'notread' || e0.status === 'refused') { br = 'RJ-NOT-READ'; by = 'the not-read clause'; }
  else if (e0.status === 'noroot') { br = 'RJ-NO-ROOT'; by = 'the decisive point'; }
  // amendment 3: the one-root decision is not taken (G-MONO red)
  else if (false && monoGreen && !crossings.some(inBand)) { br = g(e0) > 0 ? 'RJ-MISS-HIGH' : 'RJ-JOIN-HOLDS'; by = 'the one-root decision (G-MONO green, no crossing in the band)'; }
  else {
    by = 'the grid';
    if (crossings.some(inBand)) br = 'RJ-JOIN-HOLDS';
    else if (jumps.some(inBand) || jumps.some((c) => c.a < K_HI && c.b > K_E)) br = 'RJ-NO-ROW';
    else if ((crossings.length && crossings.every((c) => c.Kx < K_E)) || (!crossings.length && pts.every((e) => e.status === 'read') && rd.every((e) => g(e) > 0))) br = 'RJ-MISS-HIGH';
    else if (crossings.length && crossings.every((c) => c.Kx > K_HI)) br = 'RJ-MISS-LOW';
    else br = 'RJ-NO-ROW';
  }
  const gridSays = crossings.some(inBand) ? 'RJ-JOIN-HOLDS' : (!crossings.length && pts.every((e) => e.status === 'read') && rd.every((e) => g(e) > 0)) || (crossings.length && crossings.every((c) => c.Kx < K_E)) ? 'RJ-MISS-HIGH' : 'other';
  // amendment 3: K T* at every read grid point, and whether it rises across the band
  {
    const band = rd.filter((e) => e.K >= K_E && e.K <= K_HI);
    for (const e of rd) say(`K T* at K = ${sig(e.K, 8)}: ${fmtE(e.K * e.T, 5)}`);
    const dec = [];
    for (let i = 1; i < band.length; i++) if (!(band[i].K * band[i].T > band[i - 1].K * band[i - 1].T)) dec.push(`[${sig(band[i - 1].K, 6)}, ${sig(band[i].K, 6)}]`);
    const decAll = [];
    for (let i = 1; i < rd.length; i++) if (!(rd[i].K * rd[i].T > rd[i - 1].K * rd[i - 1].T)) decAll.push(`[${sig(rd[i - 1].K, 6)}, ${sig(rd[i].K, 6)}]`);
    say(`K T* across the band [2.02450, 4.04901] (${band.length} read points): ${dec.length ? 'NOT increasing; it does not rise on ' + dec.join(', ') : 'increasing at every step'}; on the whole grid [0.25, 4.04901]: ${decAll.length ? 'does not rise on ' + decAll.join(', ') : 'increasing at every step'}`);
    say(`g's least read value on the band: ${fmtE(Math.min(...band.map(g)), 4)} at K = ${sig(band.reduce((m, e) => (g(e) < g(m) ? e : m)).K, 6)}`);
  }
  say(`one-root decision: not taken (amendment 3: G-MONO red); for the record ${e0.status === 'read' ? (g(e0) > 0 ? 'g(2.02450) > 0' : 'g(2.02450) <= 0') : 'not available'} (G-MONO ${monoGreen ? 'green' : 'red'}); the grid's reading: ${gridSays}`);
  say(`BRANCH ${br} (decided by ${by})`);
  if (br === 'RJ-MISS-HIGH' && e0.status === 'read') {
    say(`MISS-HIGH: keeping the join at tan beta 50 needs the coupling raised by (2.02450 m* T*(2.02450)/sin^2 beta)^(1/2)/104.574 = ${sig(Math.sqrt(K_E * MS * e0.T / S2) / MD, 4)}`);
    for (const c of crossings) say(`MISS-HIGH: r_x = ${sig(rx(c.Kx), 4)} at K_x = ${sig(c.Kx, 6)} (the horizon comes out r_x times the measured one)`);
  }
  // 5. beside: m_D = 98.71 with the tan beta 50 reader (not the stake's line)
  {
    const G2 = 98.71 * 98.71 * S2 / MS;
    const cr = [];
    for (let i = 0; i + 1 < rd.length; i++) { const ga = rd[i].K * rd[i].T - G2, gb = rd[i + 1].K * rd[i + 1].T - G2; if (ga * gb < 0 || ga === 0) cr.push(`[${sig(rd[i].K, 5)}, ${sig(rd[i + 1].K, 5)})`); }
    say(`beside, deciding nothing (not the stake's line, which is owed with R7): m_D = 98.71 GeV with the tan beta 50 reader: g's sign changes on the grid ${cr.length ? 'in ' + cr.join(', ') : 'nowhere'}, not bisected`);
  }
  if (cmd === 'lane') { writeFileSync(rawPath, recs.join('\n') + '\n'); console.log(`lane: ${recs.length - 1} K evaluated; raw outputs in ${rawPath}`); }
  else writeFileSync(join(reads, '..', 'READ.txt'), log.join('\n') + '\n');
  process.exit(0);
}
console.error('usage: node rank_join1.mjs gates|lane|host ...');
process.exit(2);
