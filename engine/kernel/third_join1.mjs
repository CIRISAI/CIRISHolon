// THIRD-JOIN-1 line J (conformance/unify/THIRD_JOIN1_STAKE.md, frozen at 13a8fe73), forked from rank_join1.mjs: the closed loop of
// join52.rs with the cell width placed as cell_width.rs places it, on lane W of S1X at letter (a) (kernel 488faa8a, SPEC_S1X_AMEND8).
// The walk's roots are the kernel's bits (lanew_run.mjs walkRoot) on wframes' tables (the frozen instrument's Ticks::new); the loop and
// its closed forms are this host's, checked against the referee (lanew_ref arith_at) in G-ARITH; the referee is lanew_ref.
// usage (LANEW_TARGET names the cargo target directory holding wframes and lanew_ref):
//   node third_join1.mjs gates <scratch_dir> <gates_out.txt>           every line-J gate and plant; exit 0 when the line is green
//   node third_join1.mjs lane  <scratch_dir> <raw.jsonl> <GATES.txt>   the four read loops and their further passes, the kernel's raw outputs
//   node third_join1.mjs host  <raw.jsonl> <GATES.txt> <READ_J.txt>    the read from the raw outputs: line J's branch and the numbers beside
//   node third_join1.mjs locate <scratch_dir> <LOCATE_raw.jsonl> <LOCATE.txt>   amendment 1: the closing cell a_J, its margin, G-LOC, P-L
//   node third_join1.mjs locm   <scratch_dir> <LOCM_raw.jsonl> <LOCM.txt>       amendment 2: the reader's coefficient m_a at four cells, G-M1, G-MY, G-LOC-M, P-LM, P-MD
//   node third_join1.mjs locm4  <scratch_dir> <LOCM4_raw.jsonl> <LOCM4.txt>     amendment 4: the same read at the cell's own length 4 sqrt(ln 2) / 3, with amendment 2's gates and plants
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { walkRoot, bits, unbits, kernelSha } from './lanew_run.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const TGT = process.env.LANEW_TARGET;
if (!TGT) { console.error('third_join1: set LANEW_TARGET to the cargo target directory'); process.exit(2); }
if (!kernelSha.startsWith('488faa8a')) { console.error(`third_join1: kernel.wasm ${kernelSha} is not lane W's certified 488faa8a`); process.exit(2); }
const WFRAMES = join(TGT, 'release/examples/wframes');
const REF = join(TGT, 'release/examples/lanew_ref');
const letter = (() => { const l = readFileSync(join(here, 'LANE_W_LOG.md'), 'utf8').match(/^LANE W LETTER: .*$/m); return l ? l[0] : 'LANE W LETTER: none recorded'; })();

// ---- the host's closed forms (frame.rs's, transcribed as in rank_join1.mjs)
const PL = 1.220890e19, CL = 2.99792458e8, MPC = 3.0857e22, LP = 1.616255e-35, HC = 1.66;
const nMeas = (() => { const n = CL / ((67.4 * 1.0e3 / MPC) * LP); return n / Math.sqrt(0.685); })();
const lightestMev = (N) => PL * Math.pow(3.0 / (8.0 * Math.PI), 0.25) / Math.sqrt(N) * 1.0e12;
const tStar = (n, g) => PL / Math.sqrt(HC * Math.sqrt(g) * n);
const joining = (g, v) => Math.sqrt(3.0 / (8.0 * Math.PI)) * Math.pow(PL / v, 4) / (HC * Math.sqrt(g));
const washoutK = (mt, g, s2, w, v) => w * (mt * 1.0e-12) * PL / (8.0 * Math.PI * HC * Math.sqrt(g) * v * v * s2);
const nuSum = (m) => m + Math.sqrt(m * m + 7.49e-5 * 1e6) + Math.sqrt(m * m + 2.513e-3 * 1e6);

// ---- the stake's constants (section 2)
const Y_H = 0.5773502691896258;
const CC = 4.83e-3, D = 8.92e-3, ETA = 6.1e-10, G = 228.75, S2 = 0.9996, V = 174.0;
// amendment 2: the reader's coefficient is CM * CC; one everywhere but in `locm`. MD is plant P-MD: the multiplier on d.
let CM = 1.0, MD = false;
const SCAN_READ = [1.0, 1.0e10, 1400], SCAN_PIN = [1.0, 1.0e9, 1200];
const A_READ = [1.0, 1.08333, 1.23667, 2.0];
const EDGE_LO = 1.08333, EDGE_HI = 1.23667;
const STOP_READ = 1e-6, PASSES_READ = 60, CONV_BAR = 1e-6; // CONV_BAR is G-CONV's own literal, apart from the loop's stop
const sig = (x, n) => Number(x).toPrecision(n);
const fmtE = (x, d) => x.toExponential(d).replace(/e\+?/, 'e'); // Rust {:.de}

// ---- the walk's root: kernel (lane W) or referee (kernel or platform mode), cached in process
const tablesFor = (dir, K) => {
  const pre = 'k' + bits(K);
  if (!existsSync(join(dir, pre + '_t128.bin'))) execFileSync(WFRAMES, ['ladder', dir, pre, String(K), '32,64,128'], { stdio: ['ignore', 'pipe', 'inherit'] });
  return pre;
};
const memo = new Map();
const reader = (y, a, g) => ({ c: MD ? CC : CC * CM, y, h: HC * Math.sqrt(g), d: MD ? D * CM : D, eta: ETA, scale: a });
function rawRoot(dir, mode, K, y, a, scan, g = G) {
  const key = [mode, bits(K), bits(y), bits(a), scan.join(','), bits(g), bits(CM), MD].join('|');
  if (memo.has(key)) return memo.get(key);
  const pre = tablesFor(dir, K);
  const rd = reader(y, a, g);
  let raw;
  if (mode === 'kernel') raw = walkRoot(dir, pre, { ...rd, scan });
  else {
    const args = ['root', dir, pre, ...[rd.c, rd.y, rd.h, rd.d, rd.eta, rd.scale].map(String), ...scan.map(String)];
    if (mode === 'platform') args.push('--platform');
    raw = JSON.parse(execFileSync(REF, args).toString());
  }
  memo.set(key, raw);
  return raw;
}
const FIELDS = ['nroots', 'imax', 'amax', 'kstar', 'nmax', 'a_digest', 'fscan_digest'];
const sameBits = (k, r) => !k.refused && FIELDS.every((f) => String(r[f]) === String(k[f])) && JSON.stringify(r.roots) === JSON.stringify(k.roots);
// the largest root of a raw output: n', kappa, n_direct
const largest = (raw) => {
  if (!raw || raw.refused || !raw.nroots) return null;
  const q = raw.roots[raw.nroots - 1].map(unbits);
  return { n: q[0], kappa: q[1], ndirect: q[3] };
};

// ---- the closed loop (section 2): K from m, the root, r, the lightest mass; stop at |r/r_prev - 1| < stop
function closedLoop(rootAt, { y, a, g = G, stop, passes, rOf = (n) => joining(g, V) / n / nMeas }) {
  const ps = [];
  let m = 2.24, rPrev = NaN;
  for (let pass = 1; pass <= passes; pass++) {
    const K = washoutK(m, g, S2, 2.0, V);
    const rt = rootAt(K);
    if (!rt) return { status: 'NO-ROOT', ps, K };
    const r = rOf(rt.n);
    const mNext = lightestMev(r * nMeas);
    ps.push({ pass, m, K, ...rt, r, mNext, resid: Math.abs(rt.ndirect / rt.n - 1) });
    if (Math.abs(r / rPrev - 1) < stop) return { status: 'stopped', ps };
    rPrev = r; m = mNext;
  }
  return { status: 'not stopped', ps };
}
const contraction = (ps) => {
  let q = 0;
  for (let k = 1; k + 1 < ps.length; k++) { const d0 = Math.abs(ps[k].r - ps[k - 1].r); if (d0 > 1e-5) q = Math.max(q, Math.abs(ps[k + 1].r - ps[k].r) / d0); }
  return q;
};
// one further pass after the stop, at the last pass's lightest mass
function furtherPass(rootAt, last, g = G) {
  const K = washoutK(last.mNext, g, S2, 2.0, V);
  const rt = rootAt(K);
  if (!rt) return { status: 'NO-ROOT', K };
  const r = joining(g, V) / rt.n / nMeas;
  return { K, ...rt, r, move: Math.abs(r / last.r - 1), resid: Math.abs(rt.ndirect / rt.n - 1) };
}
const aLabel = (a) => String(a);
const pline = (p, g = G) => `pass ${p.pass}: m = ${sig(p.m, 10)} meV  K = ${sig(p.K, 10)}  n' = ${fmtE(p.n, 9)}  kappa = ${fmtE(p.kappa, 6)}  r = ${sig(p.r, 12)}  T* = ${fmtE(tStar(p.n, g), 6)} GeV  lightest ${sig(p.mNext, 8)} meV  residual ${fmtE(p.resid, 2)}`;

// a read loop at (y_H, a) on a root source; with its further pass and q, e_J
function readLoop(rootAt, a, stop = STOP_READ) {
  const L = closedLoop(rootAt, { y: Y_H, a, stop, passes: PASSES_READ });
  const last = L.ps[L.ps.length - 1];
  const fp = L.status === 'stopped' ? furtherPass(rootAt, last) : null;
  const q = contraction(L.ps);
  return { a, ...L, last, fp, q, eJ: 2e-4 / (1 - q), rc: last ? last.r : NaN };
}
const ax = (pts) => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p0, p1] = [pts[i], pts[i + 1]];
    if ((p0.rc - 1) * (p1.rc - 1) <= 0) {
      const t = (0 - Math.log(p0.rc)) / (Math.log(p1.rc) - Math.log(p0.rc));
      return { a: Math.exp(Math.log(p0.a) + t * (Math.log(p1.a) - Math.log(p0.a))), between: [p0.a, p1.a] };
    }
  }
  return null;
};

const cmd = process.argv[2];
if (cmd === 'gates') {
  const dir = process.argv[3], outTxt = process.argv[4];
  mkdirSync(dir, { recursive: true });
  const log = []; const say = (s) => { console.log(s); log.push(s); };
  const red = [], missed = [];
  const kernelAt = (y, a, scan, g = G) => (K) => largest(rawRoot(dir, 'kernel', K, y, a, scan, g));
  const platAt = (y, a, scan, g = G) => (K) => largest(rawRoot(dir, 'platform', K, y, a, scan, g));
  say(`THIRD-JOIN-1 line J gates; kernel.wasm ${kernelSha}; ${letter}; y_H = ${Y_H}; c ${CC}, d ${D}, eta ${ETA}, g* ${G}, h = 1.66 sqrt(g*), sin^2 beta ${S2}, v ${V}; N_meas = ${fmtE(nMeas, 9)}`);

  // G-PIN-J: join52.rs's loop (stop 1e-4, 40 passes, scan 1, 1e9, 1200) at a = 1
  const pinJ = (g, tag) => {
    let ok = true;
    for (const [y, want] of [[0.600649, ['2.3752', '2.23475e4', '1.4547']], [0.671921, ['2.8870', '3.30191e4', '0.9845']]]) {
      const L = closedLoop(platAt(y, 1.0, SCAN_PIN, g), { y, a: 1.0, g, stop: 1e-4, passes: 40 });
      const p = L.ps[L.ps.length - 1];
      const got = p && L.status === 'stopped' ? [p.K.toFixed(4), fmtE(p.n, 5), p.r.toFixed(4)] : ['-', '-', '-'];
      const eq = got.every((s, i) => s === want[i]);
      ok &&= eq;
      say(`G-PIN-J${tag} (i) y = ${y}: ${L.status} at pass ${p ? p.pass : '-'} on the referee's platform roots: K = ${got[0]}  n* = ${got[1]}  r = ${got[2]} against ${want.join(', ')}: ${eq ? 'equal' : 'DIFFER'}`);
      if (!tag) {
        let all = true;
        for (const pp of L.ps) {
          const k = rawRoot(dir, 'kernel', pp.K, y, 1.0, SCAN_PIN, g), r = rawRoot(dir, 'ref', pp.K, y, 1.0, SCAN_PIN, g);
          const s = sameBits(k, r); all &&= s;
          say(`G-PIN-J (ii) y = ${y} pass ${pp.pass} K = ${sig(pp.K, 17)}: kernel n' ${k.roots ? fmtE(unbits(k.roots[k.nroots - 1][0]), 9) : '-'}, referee (kernel mode) bit for bit: ${s ? 'equal' : 'DIFFER'}`);
        }
        ok &&= all;
      }
    }
    return ok;
  };
  { const ok = pinJ(G, ''); say(`G-PIN-J: ${ok ? 'GREEN' : 'RED'}`); if (!ok) red.push('G-PIN-J'); }
  { const ok = pinJ(106.75, ' under P-G (g* = 106.75)'); say(`P-G: G-PIN-J ${ok ? 'green: MISSED' : 'red: convicts'}`); if (ok) missed.push('P-G'); }

  // G-PIN-A: the open loop, K = washout_k(2.24, ..) held, y = 0.535, a = 1 and 2, scan 1, 1e9, 1200
  {
    const K1 = washoutK(2.24, G, S2, 2.0, V);
    let ok = true;
    for (const [a, want] of [[1.0, ['1.68561e4', '1.92861']], [2.0, ['5.69518e4', '0.57081']]]) {
      const p = rawRoot(dir, 'platform', K1, 0.535, a, SCAN_PIN), lp = largest(p);
      const got = lp ? [fmtE(lp.n, 5), (joining(G, V) / lp.n / nMeas).toFixed(5)] : ['-', '-'];
      const k = rawRoot(dir, 'kernel', K1, 0.535, a, SCAN_PIN), r = rawRoot(dir, 'ref', K1, 0.535, a, SCAN_PIN);
      const s = sameBits(k, r);
      const eq = got[0] === want[0] && got[1] === want[1];
      ok &&= eq && s;
      say(`G-PIN-A a = ${a}: K = ${sig(K1, 17)}; (i) platform n* = ${got[0]}  r = ${got[1]} against ${want.join(', ')}: ${eq ? 'equal' : 'DIFFER'}; (ii) kernel and kernel-mode referee bit for bit: ${s ? 'equal' : 'DIFFER'}`);
      if (a === 2.0) {
        const rp = lp ? (joining(G, V) / (lp.n / a) / nMeas).toFixed(5) : '-';
        const conv = rp !== want[1];
        say(`P-A: r from n'/a at a = 2: r = ${rp} against 0.57081 (factor ${lp ? sig(Number(rp) / 0.57081, 6) : '-'}): ${conv ? 'convicts' : 'MISSED'}`);
        if (!conv) missed.push('P-A');
      }
    }
    say(`G-PIN-A: ${ok ? 'GREEN' : 'RED'}`); if (!ok) red.push('G-PIN-A');
  }

  // the four read loops on the kernel (y = y_H, scan 1, 1e10, 1400, stop 1e-6, 60 passes)
  const R = A_READ.map((a) => readLoop(kernelAt(Y_H, a, SCAN_READ), a));
  for (const L of R) {
    say(`read loop a = ${aLabel(L.a)}: ${L.status}${L.status === 'NO-ROOT' ? ` (K = ${sig(L.K, 10)})` : ''} after ${L.ps.length} passes`);
    for (const p of L.ps) say(`  ${pline(p)}`);
    if (L.fp) say(`  further pass: K = ${sig(L.fp.K, 10)}  n' = ${L.fp.n ? fmtE(L.fp.n, 9) : '-'}  r = ${L.fp.r ? sig(L.fp.r, 12) : '-'}  |r_next / r - 1| = ${L.fp.move !== undefined ? fmtE(L.fp.move, 3) : '-'}`);
  }
  const allStopped = R.every((L) => L.status === 'stopped' && L.fp && L.fp.status !== 'NO-ROOT');

  // G-KREF: every root of each read loop's last pass, kernel against the kernel-mode referee; platform beside
  {
    let ok = allStopped;
    for (const L of R) {
      if (!L.last) { ok = false; continue; }
      const k = rawRoot(dir, 'kernel', L.last.K, Y_H, L.a, SCAN_READ), r = rawRoot(dir, 'ref', L.last.K, Y_H, L.a, SCAN_READ), p = rawRoot(dir, 'platform', L.last.K, Y_H, L.a, SCAN_READ);
      const s = sameBits(k, r); ok &&= s;
      const kn = largest(k).n, pn = largest(p).n;
      say(`G-KREF a = ${aLabel(L.a)} K = ${sig(L.last.K, 17)}: ${k.nroots} root(s); kernel and kernel-mode referee (roots, nmax, kstar, amax, imax, A and FSCAN digests): ${s ? 'equal' : 'DIFFER'}; beside: kernel against platform mode, largest root relative ${fmtE(Math.abs(kn / pn - 1), 2)}, root counts ${k.nroots}/${p.nroots}`);
      if (L.a === EDGE_LO) {
        const kk = JSON.parse(JSON.stringify(k));
        const lastBits = kk.roots[kk.nroots - 1][0];
        kk.roots[kk.nroots - 1][0] = (BigInt('0x' + lastBits) ^ 1n).toString(16).padStart(16, '0');
        const conv = !sameBits(kk, r);
        say(`P-K: the kernel's largest root at a = ${L.a} with its last bit flipped (${lastBits} -> ${kk.roots[kk.nroots - 1][0]}): ${conv ? 'one bit differs, convicts' : 'MISSED'}`);
        if (!conv) missed.push('P-K');
      }
    }
    say(`G-KREF: ${ok ? 'GREEN' : 'RED'}`); if (!ok) red.push('G-KREF');
  }

  // G-ARITH: the host's four closed forms at each read loop's last pass against lanew_ref arith_at, 12 significant figures
  {
    const host = (p, v = V) => {
      const r = joining(G, v) / p.n / nMeas;
      return { washout_k: washoutK(p.m, G, S2, 2.0, V), r, lightest_mev: lightestMev(r * nMeas), t_star_gev: tStar(p.n, G) };
    };
    const ref = (p) => Object.fromEntries(execFileSync(REF, ['arith_at', String(p.n), String(p.m), String(G), String(S2), String(V)]).toString().trim().split('\n').map((l) => l.split(' ')).map(([k, v]) => [k, Number(v)]));
    let ok = allStopped, plantSeen = false;
    for (const L of R) {
      if (!L.last) continue;
      const h = host(L.last), rf = ref(L.last);
      for (const k of Object.keys(h)) {
        const e = sig(h[k], 12) === sig(rf[k], 12); ok &&= e;
        say(`G-ARITH a = ${aLabel(L.a)} ${k}: host ${sig(h[k], 17)}, referee ${sig(rf[k], 17)}; at 12 figures ${e ? 'equal' : 'DIFFER'}`);
      }
      if (L.a === EDGE_LO) {
        const hp = host(L.last, 246.0);
        const diff = Object.keys(hp).filter((k) => sig(hp[k], 12) !== sig(rf[k], 12));
        plantSeen = diff.length > 0;
        say(`P-H: the host's joining constant with v = 246 at a = ${L.a}: r ${sig(hp.r, 12)} against ${sig(rf.r, 12)} (ratio ${sig(hp.r / rf.r, 8)}, (174/246)^4 = ${sig(Math.pow(174 / 246, 4), 8)}); differs in ${diff.join(', ') || 'none'}: ${plantSeen ? 'convicts' : 'MISSED'}`);
      }
    }
    if (!plantSeen) missed.push('P-H');
    say(`G-ARITH: ${ok ? 'GREEN' : 'RED'}`); if (!ok) red.push('G-ARITH');
  }

  // G-RES: every root of the read loops (each pass and the further pass) against the lane's direct evaluation at it
  {
    let ok = allStopped;
    for (const L of R) {
      const rs = [...L.ps.map((p) => p.resid), ...(L.fp && L.fp.resid !== undefined ? [L.fp.resid] : [])];
      const worst = Math.max(...rs);
      const e = worst <= 1e-4; ok &&= e;
      say(`G-RES a = ${aLabel(L.a)}: |direct / n' - 1| at the last pass ${L.last ? fmtE(L.last.resid, 3) : '-'}, worst over ${rs.length} roots ${fmtE(worst, 3)} (bar 1e-4): ${e ? 'ok' : 'RED'}`);
    }
    const L = R[1];
    const pr = L.last ? Math.abs(L.last.ndirect / (1.01 * L.last.n) - 1) : NaN;
    const conv = pr > 1e-4;
    say(`P-R: the root at a = ${L.a} replaced by 1.01 n': |direct / n' - 1| = ${fmtE(pr, 4)}: ${conv ? 'above 1e-4, convicts' : 'MISSED'}`);
    if (!conv) missed.push('P-R');
    say(`G-RES: ${ok ? 'GREEN' : 'RED'}`); if (!ok) red.push('G-RES');
  }

  // G-CONV: stopped inside 60 passes, no NO-ROOT pass, the further pass moves r by less than 1e-6
  {
    let ok = true;
    for (const L of R) {
      const e = L.status === 'stopped' && L.fp && L.fp.move !== undefined && L.fp.move < CONV_BAR; ok &&= e;
      say(`G-CONV a = ${aLabel(L.a)}: ${L.status} at pass ${L.ps.length} (of at most 60); further pass |r_next / r - 1| = ${L.fp && L.fp.move !== undefined ? fmtE(L.fp.move, 3) : '-'} (bar 1e-6): ${e ? 'ok' : 'RED'}`);
    }
    const P = readLoop(kernelAt(Y_H, EDGE_LO, SCAN_READ), EDGE_LO, 1e-1);
    const conv = !(P.status === 'stopped' && P.fp && P.fp.move !== undefined && P.fp.move < CONV_BAR);
    say(`P-C: the stop at 1e-1 at a = ${EDGE_LO}: ${P.status} at pass ${P.ps.length}, r = ${sig(P.rc, 12)}; further pass |r_next / r - 1| = ${P.fp && P.fp.move !== undefined ? fmtE(P.fp.move, 3) : '-'}: ${conv ? 'above 1e-6, convicts' : 'MISSED'}`);
    if (!conv) missed.push('P-C');
    say(`G-CONV: ${ok ? 'GREEN' : 'RED'}`); if (!ok) red.push('G-CONV');
  }

  // G-MONO-J: r_c strictly decreasing over a = 1, 1.08333, 1.23667, 2; q < 1 at each
  {
    const dec = (rc) => rc.every((x, i) => i === 0 || x < rc[i - 1]);
    const rc = R.map((L) => L.rc);
    const ok = allStopped && dec(rc) && R.every((L) => L.q < 1);
    say(`G-MONO-J: r_c = ${R.map((L) => `${sig(L.rc, 10)} (a = ${aLabel(L.a)}, q = ${sig(L.q, 6)})`).join(', ')}: ${dec(rc) ? 'strictly decreasing' : 'NOT strictly decreasing'}, q < 1 at each: ${R.every((L) => L.q < 1)}: ${ok ? 'GREEN' : 'RED'}`);
    const sw = [rc[3], rc[1], rc[2], rc[0]];
    const conv = !dec(sw);
    say(`P-J: r_c at a = 1 and a = 2 exchanged: ${sw.map((x) => sig(x, 8)).join(', ')}: ${conv ? 'the order rises, convicts' : 'MISSED'}`);
    if (!conv) missed.push('P-J');
    if (!ok) red.push('G-MONO-J');
  }

  // G-EDGE-J: |r_c - 1| above e_J at each edge
  {
    let ok = allStopped, conv = true;
    for (const L of R.filter((L) => L.a === EDGE_LO || L.a === EDGE_HI)) {
      const e = Math.abs(L.rc - 1) > L.eJ; ok &&= e;
      say(`G-EDGE-J a = ${L.a}: |r_c - 1| = ${fmtE(Math.abs(L.rc - 1), 4)}, e_J = 2e-4 / (1 - q) = ${fmtE(L.eJ, 4)} (q = ${sig(L.q, 6)}): ${e ? 'above, ok' : 'RED'}`);
      const pv = 1 + L.eJ / 2, pe = Math.abs(pv - 1) > L.eJ;
      say(`P-E at a = ${L.a}: r_c replaced by 1 + e_J / 2 = ${sig(pv, 10)}: |r_c - 1| = ${fmtE(Math.abs(pv - 1), 4)}: ${pe ? 'MISSED' : 'inside its margin, convicts'}`);
      conv &&= !pe;
    }
    if (!conv) missed.push('P-E');
    say(`G-EDGE-J: ${ok ? 'GREEN' : 'RED'}`); if (!ok) red.push('G-EDGE-J');
  }
  say(red.length || missed.length ? `LINE J GATES RED (red: ${red.join(', ') || 'none'}; plants missed: ${missed.join(', ') || 'none'})` : 'LINE J GATES GREEN (every gate green, every plant convicts)');
  writeFileSync(outTxt, log.join('\n') + '\n');
  process.exit(red.length || missed.length ? 1 : 0);
}

if (cmd === 'lane' || cmd === 'host') {
  const [dir, rawPath, gatesTxt, readTxt] = cmd === 'lane' ? [process.argv[3], process.argv[4], process.argv[5], null] : [null, process.argv[3], process.argv[4], process.argv[5]];
  const green = existsSync(gatesTxt) && /^LINE J GATES GREEN/m.test(readFileSync(gatesTxt, 'utf8'));
  if (!green) { console.error(`${cmd}: not run (line J gates not green in ${gatesTxt})`); process.exit(1); }
  const recs = [], cache = new Map();
  if (cmd === 'host') for (const l of readFileSync(rawPath, 'utf8').trim().split('\n')) { const o = JSON.parse(l); cache.set(`${o.a}|${o.Kbits}`, o.raw); }
  const rootAt = (a) => (K) => {
    let raw;
    if (cmd === 'host') { raw = cache.get(`${a}|${bits(K)}`); if (!raw) throw new Error(`raw output missing at a = ${a}, K = ${K}`); }
    else { raw = walkRoot(dir, tablesFor(dir, K), { ...reader(Y_H, a, G), scan: SCAN_READ }); recs.push(JSON.stringify({ a, K, Kbits: bits(K), y: bits(Y_H), scan: SCAN_READ, raw })); }
    return largest(raw);
  };
  const R = A_READ.map((a) => readLoop(rootAt(a), a));
  if (cmd === 'lane') { writeFileSync(rawPath, recs.join('\n') + '\n'); console.log(`lane: ${recs.length} kernel roots (four read loops and their further passes) in ${rawPath}`); process.exit(0); }
  const log = []; const say = (s) => { console.log(s); log.push(s); };
  say(`THIRD-JOIN-1 line J read; kernel.wasm ${kernelSha}; ${letter}; gates GREEN (${gatesTxt})`);
  say(`reader: y = y_H = 1/sqrt 3 = ${Y_H} (join52.rs's convention: y_U enters kappa_of_n), c ${CC}, d ${D}, eta ${ETA}, g* ${G}, h = 1.66 sqrt(g*), ladder 32, 64, 128, p 0.5, kappa grid 150 on [1e-8, 2], scan 1, 1e10, 1400; unit Dirac coupling held at v = 174 in both closed forms, sin^2 beta 0.9996; N_meas = ${fmtE(nMeas, 9)} (H0 67.4, Omega_Lambda 0.685)`);
  for (const L of R) {
    say(`a = ${aLabel(L.a)}: ${L.status} after ${L.ps.length} passes`);
    for (const p of L.ps) say(`  ${pline(p)}`);
    if (L.fp) say(`  further pass: K = ${sig(L.fp.K, 10)}  r = ${sig(L.fp.r, 12)}  |r_next / r - 1| = ${fmtE(L.fp.move, 3)}`);
  }
  const ok = R.every((L) => L.status === 'stopped');
  const at = (a) => R.find((L) => L.a === a);
  let br;
  if (!ok) br = 'J-NOT-READ';
  else if (at(EDGE_LO).rc < 1) br = 'J-NARROW';
  else if (at(EDGE_HI).rc > 1) br = 'J-WIDE';
  else br = 'J-IN';
  say(`r_c(y_H, 1.08333) = ${sig(at(EDGE_LO).rc, 12)}, r_c(y_H, 1.23667) = ${sig(at(EDGE_HI).rc, 12)}`);
  say(`BRANCH ${br}`);
  say('printed beside, deciding no branch:');
  for (const L of R) {
    const p = L.last;
    say(`  a = ${aLabel(L.a)}: r_c = ${sig(L.rc, 10)}  K = ${sig(p.K, 8)}  n' = ${fmtE(p.n, 6)}  T* = ${fmtE(tStar(p.n, G), 5)} GeV  q = ${sig(L.q, 6)}  e_J = ${fmtE(L.eJ, 4)}  lightest ${sig(p.mNext, 6)} meV  sum ${sig(nuSum(p.mNext), 6)} meV  (passes ${L.ps.length})`);
  }
  const x = ax(R);
  say(`  a_x (the straight line in (ln a, ln r_c) between the read points bracketing r_c = 1): ${x ? `${sig(x.a, 6)} Planck lengths, between a = ${x.between[0]} and ${x.between[1]}` : 'outside the grid'}`);
  say(`  RANK-JOIN-1's 181.0 GeV over 174 y_H = ${sig(174 * Y_H, 6)} GeV: ${sig(181.0 / (174 * Y_H), 4)}`);
  say(`  FRAME-JOIN-1's reader figure: y = 0.535 (the tau's coupling at tan beta 50; not this stake's convention)`);
  writeFileSync(readTxt, log.join('\n') + '\n');
  process.exit(0);
}
// ---- amendment 1 (conformance/unify/THIRD_JOIN1_AMEND1.md, 931234c3): the closing cell a_J by bisection on [1.23667, 2]
//   node third_join1.mjs locate <scratch_dir> <LOCATE_raw.jsonl> <LOCATE.txt>
if (cmd === 'locate') {
  const dir = process.argv[3], rawPath = process.argv[4], outTxt = process.argv[5];
  mkdirSync(dir, { recursive: true });
  const log = []; const say = (s) => { console.log(s); log.push(s); };
  const recs = [];
  const rec = (o) => recs.push(JSON.stringify(o));
  const kernelAt = (a, tag) => (K) => { const raw = rawRoot(dir, 'kernel', K, Y_H, a, SCAN_READ); rec({ run: tag, kind: 'kernel', a, K, Kbits: bits(K), raw }); return largest(raw); };
  say(`THIRD-JOIN-1 amendment 1 (931234c3): the closing cell; kernel.wasm ${kernelSha}; ${letter}; y_H = ${Y_H}; scan 1, 1e10, 1400; stop 1e-6, 60 passes`);
  // one point: the closed loop at (y_H, a) and its four gates (G-KREF, G-ARITH, G-RES, G-CONV), as at the read points
  const point = (a, tag) => {
    const L = readLoop(kernelAt(a, tag), a);
    const why = [];
    if (!(L.status === 'stopped' && L.fp && L.fp.move !== undefined && L.fp.move < CONV_BAR)) why.push(`G-CONV (${L.status}, further pass ${L.fp && L.fp.move !== undefined ? fmtE(L.fp.move, 3) : '-'})`);
    if (L.last) {
      const k = rawRoot(dir, 'kernel', L.last.K, Y_H, a, SCAN_READ), r = rawRoot(dir, 'ref', L.last.K, Y_H, a, SCAN_READ);
      rec({ run: tag, kind: 'ref-kernel-mode', a, K: L.last.K, Kbits: bits(L.last.K), raw: r });
      if (!sameBits(k, r)) why.push('G-KREF');
      const p = L.last, hr = joining(G, V) / p.n / nMeas;
      const h = { washout_k: washoutK(p.m, G, S2, 2.0, V), r: hr, lightest_mev: lightestMev(hr * nMeas), t_star_gev: tStar(p.n, G) };
      const rf = Object.fromEntries(execFileSync(REF, ['arith_at', String(p.n), String(p.m), String(G), String(S2), String(V)]).toString().trim().split('\n').map((l) => l.split(' ')).map(([kk, v]) => [kk, Number(v)]));
      rec({ run: tag, kind: 'arith_at', a, args: [p.n, p.m, G, S2, V], ref: rf });
      const bad = Object.keys(h).filter((kk) => sig(h[kk], 12) !== sig(rf[kk], 12));
      if (bad.length) why.push(`G-ARITH (${bad.join(', ')})`);
      const worst = Math.max(...L.ps.map((q) => q.resid), ...(L.fp && L.fp.resid !== undefined ? [L.fp.resid] : []));
      if (!(worst <= 1e-4)) why.push(`G-RES (${fmtE(worst, 3)})`);
      L.worst = worst;
    } else why.push('no pass');
    L.green = why.length === 0; L.why = why;
    const p = L.last;
    say(`  ${tag} a = ${sig(a, 9)}: r_c = ${sig(L.rc, 10)}  r_c - 1 = ${fmtE(L.rc - 1, 4)}  K = ${p ? sig(p.K, 8) : '-'}  n' = ${p ? fmtE(p.n, 6) : '-'}  passes ${L.ps.length}  q = ${sig(L.q, 6)}  e_J = ${fmtE(L.eJ, 4)}  residual worst ${L.worst !== undefined ? fmtE(L.worst, 2) : '-'}  further ${L.fp && L.fp.move !== undefined ? fmtE(L.fp.move, 2) : '-'}: gates ${L.green ? 'green' : 'RED: ' + why.join('; ')}`);
    return L;
  };
  // the bisection; `wrong` keeps the half without the sign change (plant P-L)
  const bisect = (tag, wrong) => {
    say(`${tag}: bisection of r_c(y_H, a) - 1 on [1.23667, 2]${wrong ? ' keeping the half WITHOUT the sign change (plant P-L)' : ''}`);
    let lo = point(EDGE_HI, tag), hi = point(2.0, tag);
    const pts = [lo, hi];
    const within = (L) => Math.abs(L.rc - 1) <= L.eJ;
    let sLast = null, halvings = 0;
    const slope = () => { if (!within(lo) && !within(hi)) sLast = { s: Math.abs(hi.rc - lo.rc) / (hi.a - lo.a), lo: lo.a, hi: hi.a }; };
    slope();
    while (halvings < 14 && !(within(lo) && within(hi)) && pts.every((L) => L.green)) {
      const m = 0.5 * (lo.a + hi.a);
      const M = point(m, tag); pts.push(M); halvings++;
      if (!M.green) break;
      const pos = M.rc - 1 > 0;
      if (pos !== wrong) lo = M; else hi = M;
      say(`  ${tag} halving ${halvings}: bracket [${sig(lo.a, 10)}, ${sig(hi.a, 10)}], width ${fmtE(hi.a - lo.a, 3)}`);
      slope();
    }
    const allGreen = pts.every((L) => L.green);
    const loc = allGreen && lo.rc >= 1 && 1 >= hi.rc;
    say(`${tag}: ${halvings} halvings; final bracket [${sig(lo.a, 10)}, ${sig(hi.a, 10)}], r_c = ${sig(lo.rc, 10)}, ${sig(hi.rc, 10)} (r_c - 1 = ${fmtE(lo.rc - 1, 4)}, ${fmtE(hi.rc - 1, 4)}); loops ${pts.length}, all green: ${allGreen}`);
    say(`${tag}: G-LOC (every loop green; r_c(lo) >= 1 >= r_c(hi)): ${loc ? 'GREEN' : 'RED'}`);
    return { lo, hi, halvings, pts, allGreen, loc, sLast };
  };
  const B = bisect('locate', false);
  if (B.loc && B.sLast) {
    const eJ = Math.max(B.lo.eJ, B.hi.eJ);
    const aJ = 0.5 * (B.lo.a + B.hi.a);
    const eA = 0.5 * (B.hi.a - B.lo.a) + eJ / B.sLast.s;
    say(`a_J = ${sig(aJ, 10)} Planck lengths (the final bracket's midpoint)`);
    say(`s = ${sig(B.sLast.s, 8)} per Planck length (on the last bracket with both ends more than e_J from one, [${sig(B.sLast.lo, 10)}, ${sig(B.sLast.hi, 10)}])`);
    say(`e_a = half width ${fmtE(0.5 * (B.hi.a - B.lo.a), 4)} + e_J / s = ${fmtE(eJ, 4)} / ${sig(B.sLast.s, 6)} = ${fmtE(eJ / B.sLast.s, 4)}: e_a = ${fmtE(eA, 4)}`);
    say(`a_J = ${sig(aJ, 6)} +- ${fmtE(eA, 2)} Planck lengths`);
  } else say('NOT LOCATED: nothing is printed as a_J');
  say(`beside: the stake's straight line a_x = 1.27523`);
  const P = bisect('P-L', true);
  const pl = !P.loc;
  say(`P-L: final bracket's r_c - 1 = ${fmtE(P.lo.rc - 1, 4)}, ${fmtE(P.hi.rc - 1, 4)} (${Math.sign(P.lo.rc - 1) === Math.sign(P.hi.rc - 1) ? 'one sign' : 'opposite signs'}); G-LOC ${P.loc ? 'green: MISSED' : 'red: convicts'}`);
  say(B.loc && pl ? 'AMENDMENT 1: LOCATED (G-LOC green, P-L convicts)' : `AMENDMENT 1: NOT LOCATED (G-LOC ${B.loc ? 'green' : 'red'}, P-L ${pl ? 'convicts' : 'MISSED'})`);
  writeFileSync(rawPath, recs.join('\n') + '\n');
  writeFileSync(outTxt, log.join('\n') + '\n');
  process.exit(B.loc && pl ? 0 : 1);
}
// ---- amendment 2 (conformance/unify/THIRD_JOIN1_AMEND2.md, f0688875): the reader's coefficient m_a at which the join closes at a cell a
if (cmd === 'locm' || cmd === 'locm4') {
  const A4 = cmd === 'locm4';
  // amendment 4 (conformance/unify/THIRD_JOIN1_AMEND4.md, 0b7a12bf): the cell 4 sqrt(ln 2) / 3 (ClosedGroup.lean, cell_of_sixteen)
  const A_C = 4 * Math.sqrt(Math.LN2) / 3;
  const dir = process.argv[3], rawPath = process.argv[4], outTxt = process.argv[5];
  mkdirSync(dir, { recursive: true });
  const log = []; const say = (s) => { console.log(s); log.push(s); };
  const recs = [];
  const rec = (o) => recs.push(JSON.stringify(o));
  if (A4) { say(`THIRD-JOIN-1 amendment 4 (0b7a12bf): the reader's coefficient at the cell's own length a_c = 4 sqrt(ln 2) / 3 = ${A_C} (bits ${bits(A_C)})`); if (bits(A_C) !== '3ff1c2dbb6413385') { say('a_c: bits differ from 3ff1c2dbb6413385: RED'); writeFileSync(outTxt, log.join('\n') + '\n'); process.exit(1); } }
  say(`THIRD-JOIN-1 amendment 2 (f0688875): the reader's coefficient at the record's cells; kernel.wasm ${kernelSha}; ${letter}; y_H = ${Y_H}; c = ${CC} (the Standard Model's, m = 1); scan 1, 1e10, 1400; stop 1e-6, 60 passes`);
  // one point: the closed loop at the cell a with the coefficient m c (planted: m on d), under the four gates of a read point
  const point = (a, m, tag, { y = Y_H, md = false } = {}) => {
    CM = m; MD = md;
    const kernelAt = (K) => { const raw = rawRoot(dir, 'kernel', K, y, a, SCAN_READ); rec({ run: tag, kind: 'kernel', a, m, md, y, K, Kbits: bits(K), raw }); return largest(raw); };
    const L = readLoop(kernelAt, a);
    L.m = m;
    const why = [];
    if (!(L.status === 'stopped' && L.fp && L.fp.move !== undefined && L.fp.move < CONV_BAR)) why.push(`G-CONV (${L.status}, further pass ${L.fp && L.fp.move !== undefined ? fmtE(L.fp.move, 3) : '-'})`);
    if (L.last) {
      const k = rawRoot(dir, 'kernel', L.last.K, y, a, SCAN_READ), r = rawRoot(dir, 'ref', L.last.K, y, a, SCAN_READ);
      rec({ run: tag, kind: 'ref-kernel-mode', a, m, md, y, K: L.last.K, Kbits: bits(L.last.K), raw: r });
      if (!sameBits(k, r)) why.push('G-KREF');
      const p = L.last, hr = joining(G, V) / p.n / nMeas;
      const h = { washout_k: washoutK(p.m, G, S2, 2.0, V), r: hr, lightest_mev: lightestMev(hr * nMeas), t_star_gev: tStar(p.n, G) };
      const rf = Object.fromEntries(execFileSync(REF, ['arith_at', String(p.n), String(p.m), String(G), String(S2), String(V)]).toString().trim().split('\n').map((l) => l.split(' ')).map(([kk, v]) => [kk, Number(v)]));
      rec({ run: tag, kind: 'arith_at', a, m, args: [p.n, p.m, G, S2, V], ref: rf });
      const bad = Object.keys(h).filter((kk) => sig(h[kk], 12) !== sig(rf[kk], 12));
      if (bad.length) why.push(`G-ARITH (${bad.join(', ')})`);
      const worst = Math.max(...L.ps.map((q) => q.resid), ...(L.fp && L.fp.resid !== undefined ? [L.fp.resid] : []));
      if (!(worst <= 1e-4)) why.push(`G-RES (${fmtE(worst, 3)})`);
      L.worst = worst;
    } else why.push('no pass');
    L.green = why.length === 0; L.why = why;
    const p = L.last;
    say(`  ${tag} a = ${sig(a, 9)} m = ${sig(m, 10)}${md ? ' (on d)' : ''}${y !== Y_H ? ` y = ${sig(y, 12)}` : ''}: r_c = ${sig(L.rc, 10)}  r_c - 1 = ${fmtE(L.rc - 1, 4)}  K = ${p ? sig(p.K, 8) : '-'}  n' = ${p ? fmtE(p.n, 6) : '-'}  kappa = ${p ? fmtE(p.kappa, 6) : '-'}  passes ${L.ps.length}  q = ${sig(L.q, 6)}  e_J = ${fmtE(L.eJ, 4)}  residual worst ${L.worst !== undefined ? fmtE(L.worst, 2) : '-'}  further ${L.fp && L.fp.move !== undefined ? fmtE(L.fp.move, 2) : '-'}: gates ${L.green ? 'green' : 'RED (' + why.join('; ') + ')'}`);
    CM = 1.0; MD = false;
    return L;
  };
  // G-M1: the multiplier changes nothing where it is one (READ_J.txt, a = 1, pass 13)
  const L1 = point(1.0, 1.0, 'G-M1');
  const m1s = L1.last ? [sig(L1.rc, 12), sig(L1.last.K, 10), fmtE(L1.last.n, 9)] : ['-', '-', '-'];
  const gM1 = L1.green && m1s[0] === '1.73303736286' && m1s[1] === '2.176038987' && m1s[2] === '1.875832023e4';
  say(`G-M1: r_c ${m1s[0]} against 1.73303736286, K ${m1s[1]} against 2.176038987, n' ${m1s[2]} against 1.875832023e4: ${gM1 ? 'GREEN' : 'RED'}`);
  // G-MY: the multiplier sits on the reader's rate, c y^2, and nowhere else; P-MD: the multiplier on d
  const LA = point(1.0, 1.3, 'G-MY'), LB = point(1.0, 1.0, 'G-MY', { y: Y_H * Math.sqrt(1.3) });
  const dMY = Math.abs(LA.rc / LB.rc - 1);
  const gMY = LA.green && LB.green && dMY <= 1e-6;
  say(`G-MY: r_c at (1.3 c, y_H) over r_c at (c, y_H sqrt 1.3) - 1 = ${fmtE(dMY, 3)} against 1e-6: ${gMY ? 'GREEN' : 'RED'}`);
  const LD = point(1.0, 1.3, 'P-MD', { md: true });
  const dMD = Math.abs(LD.rc / LB.rc - 1);
  const pMD = !(LD.green && dMD <= 1e-6);
  say(`P-MD: the multiplier on d: r_c ${sig(LD.rc, 10)}, off the reader's by ${fmtE(dMD, 3)} against 1e-6; G-MY ${pMD ? 'red: convicts' : 'green: MISSED'}`);
  // the bisection in m at a cell; `wrong` keeps the half without the sign change (plant P-LM)
  const bisectM = (a, tag, wrong) => {
    const m0 = Math.pow(1.26919 / a, 1.2286);
    say(`${tag}: a = ${sig(a, 9)}: bisection of r_c - 1 in m on [${sig(m0 / 1.15, 8)}, ${sig(1.15 * m0, 8)}] (m_0 = ${sig(m0, 6)})${wrong ? ' keeping the half WITHOUT the sign change (plant P-LM)' : ''}`);
    let lo = point(a, m0 / 1.15, tag), hi = point(a, 1.15 * m0, tag);
    const first = lo.rc > 1 && 1 > hi.rc;
    const pts = [lo, hi];
    const within = (L) => Math.abs(L.rc - 1) <= L.eJ;
    let sLast = null, halvings = 0;
    const slope = () => { if (!within(lo) && !within(hi)) sLast = { s: Math.abs(hi.rc - lo.rc) / (hi.m - lo.m), lo: lo.m, hi: hi.m }; };
    slope();
    while (first && halvings < 12 && !(within(lo) && within(hi)) && pts.every((L) => L.green)) {
      const M = point(a, 0.5 * (lo.m + hi.m), tag); pts.push(M); halvings++;
      if (!M.green) break;
      const pos = M.rc - 1 > 0;
      if (pos !== wrong) lo = M; else hi = M;
      say(`  ${tag} halving ${halvings}: bracket [${sig(lo.m, 10)}, ${sig(hi.m, 10)}], width ${fmtE(hi.m - lo.m, 3)}`);
      slope();
    }
    const allGreen = pts.every((L) => L.green);
    const loc = allGreen && first && lo.rc >= 1 && 1 >= hi.rc;
    say(`${tag}: a = ${sig(a, 9)}: ${halvings} halvings; first bracket r_c(lo) > 1 > r_c(hi): ${first}; final bracket [${sig(lo.m, 10)}, ${sig(hi.m, 10)}], r_c - 1 = ${fmtE(lo.rc - 1, 4)}, ${fmtE(hi.rc - 1, 4)}; loops ${pts.length}, all green: ${allGreen}`);
    say(`${tag}: a = ${sig(a, 9)}: G-LOC-M: ${loc ? 'GREEN' : 'RED'}`);
    return { a, lo, hi, halvings, pts, allGreen, first, loc, sLast };
  };
  const CELLS = A4 ? [A_C] : [1.0, 0.9559, 1.08333, 1.23667];
  const located = A4 ? [{ m: 1.03155, a: 1.23667, what: "amendment 2's" }, { m: 1.21224, a: 1.08333, what: "amendment 2's" }] : [{ m: 1.0, a: 1.26919, what: "amendment 1's a_J" }];
  let mC = null;
  let nLoc = 0;
  for (const a of CELLS) {
    const B = bisectM(a, 'locm', false);
    if (B.loc && B.sLast) {
      const eJ = Math.max(B.lo.eJ, B.hi.eJ);
      const mA = 0.5 * (B.lo.m + B.hi.m);
      const eM = 0.5 * (B.hi.m - B.lo.m) + eJ / B.sLast.s;
      say(`m_a at a = ${sig(a, 9)}: ${sig(mA, 10)} (the final bracket's midpoint); s = ${sig(B.sLast.s, 8)} per unit of m (on [${sig(B.sLast.lo, 10)}, ${sig(B.sLast.hi, 10)}]); e_m = half width ${fmtE(0.5 * (B.hi.m - B.lo.m), 4)} + e_J / s = ${fmtE(eJ / B.sLast.s, 4)}: e_m = ${fmtE(eM, 4)}`);
      say(`m_a = ${sig(mA, 6)} +- ${fmtE(eM, 2)} at a cell of ${sig(a, 9)} Planck lengths`);
      located.push({ m: mA, a, what: 'located' }); nLoc++; mC = mA;
    } else say(`NOT LOCATED at a = ${sig(a, 9)}: nothing is printed as its m_a`);
  }
  located.sort((p, q) => p.m - q.m);
  say('the closing cell against the coefficient, neighbouring located points:');
  for (let i = 0; i + 1 < located.length; i++) {
    const [p, q] = [located[i], located[i + 1]];
    say(`  (m, a) = (${sig(p.m, 6)}, ${sig(p.a, 6)}) to (${sig(q.m, 6)}, ${sig(q.a, 6)}): d ln a / d ln m = ${sig(Math.log(q.a / p.a) / Math.log(q.m / p.m), 5)}`);
  }
  if (A4 && mC !== null) say(`beside, deciding nothing: X_c = m_c / (F_half F_coup) = ${sig(mC, 6)} / (0.5 x 1.53446) = ${sig(mC / (0.5 * 1.53446), 5)} (JOIN-RATE-1's F_half and F_coup)`);
  const P = bisectM(1.0, 'P-LM', true);
  const pl = !P.loc;
  say(`P-LM: final bracket's r_c - 1 = ${fmtE(P.lo.rc - 1, 4)}, ${fmtE(P.hi.rc - 1, 4)} (${Math.sign(P.lo.rc - 1) === Math.sign(P.hi.rc - 1) ? 'one sign' : 'opposite signs'}); G-LOC-M ${P.loc ? 'green: MISSED' : 'red: convicts'}`);
  const ok = gM1 && gMY && pMD && pl && nLoc === CELLS.length;
  say(`AMENDMENT ${A4 ? 4 : 2}: G-M1 ${gM1 ? 'green' : 'RED'}, G-MY ${gMY ? 'green' : 'RED'}, P-MD ${pMD ? 'convicts' : 'MISSED'}, P-LM ${pl ? 'convicts' : 'MISSED'}; located at ${nLoc} of ${CELLS.length} cells`);
  writeFileSync(rawPath, recs.join('\n') + '\n');
  writeFileSync(outTxt, log.join('\n') + '\n');
  process.exit(ok ? 0 : 1);
}
console.error('usage: node third_join1.mjs gates|lane|host|locate|locm ...');
process.exit(2);
