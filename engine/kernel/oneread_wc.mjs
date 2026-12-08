// ONE-READ-1's host on the WC tier (conformance/omega/one_read1/RUN_PLAN.md, section 6), in two passes, each on its own certified
// kernel and bound to its digest (ONE-READ-1 amendment 5, item 3's table):
//   --pass kind0: G1, G5 with its CORNERS rows and N2 at 6 u, G6 (e), G7's chi = 0 and origin rows, R2, section 8's upkeep and
//     campaign 139, on SPEC_WC amendment 1's letter's kernel (f1265311): the axis, carrier 3 TABLE, the width scale.
//   --pass op: G1-op, G5-op with N2 at 129 u, and the operator form beside section 8's upkeep, on SPEC_WC amendment 2's letter's
//     kernel (1fb73fe3, outcome (a), read with amendment 3): kind 1 (wc_kind, wc_bmat), the read as one host-written bloch(n, e).
//     Its carrier values are the kind0 pass's committed outputs (--carrier, default the pass's tier_WC_kind0.json), never re-read.
//
// The stake's rows read on WC, in the stake's order, each printed with its bar and the bar's citation (the stake
// conformance/omega/ONE_READ1_STAKE.md and its amendments 1 to 4; no bar is taken from a number a run printed):
//   G1 (section 6), G1-op (amendment 1, 2b; on WC through amendment 2, section 3), G5 and N2 (section 6; amendment 2, sections 1
//   and 4), G5-op and N2 at 129 u (amendment 2), G6 (e) (section 6; amendment 4, item 1), G7 at chi = 0 and the origin
//   (section 6), R2 (section 7), section 8's upkeep and campaign 139.
// The rows read in kind 1 (ONE-READ-1 amendment 2, sections 1 and 3): G1-op, G5-op with N2 at 129 u, and the operator form beside
// section 8's upkeep on HALF16. The matrices come from the referee (oneread_wc_ref bmats, words_pins_a2::Bmats::form's path in
// kernel mode); the host writes their bits and never forms one. G5's CORNERS rows are kind 0 runs (amendment 2, section 4).
//
// The order of the read (ONE-READ-1 amendment 5, item 6): each session's call log is replayed on the referee when the session
// closes; a return differing in any bit, or a refusal, stops the host before any row is printed (tier_WC_STOP.txt). Rows are held
// until every session has passed. Each log's sha256 is taken on its uncompressed text; the log is then kept gzipped.
//
// Two modes.
//   --dry (the default): every built row's procedure at points off the stake's grid, borrowed from SPEC_WC amendment 1's own
//     scripts (the script axes 22, 37 and 67 degrees from axis_bits; node-law h = 3/512 with delta = 1.5 h; the width scales 0.7
//     and 1.3; WC's standing delta = h = 0.02, a = 0.01). Every call to the kernel is logged, and the log is replayed on WC's
//     referee (holon-kernel-ref words.rs, Words, kernel mode) by `oneread_wc_ref replay`; every return must agree in every bit.
//     The values printed are not stake rows and no bar is applied to them.
//   --staked: the stake's points. Refused (exit 3) unless --lead-word <commit or note> names the lead's ruling that the tier is
//     certified for ONE-READ-1's rows; the host never decides that itself.
//
// usage: node oneread_wc.mjs --pass kind0|op --ref <oneread_wc_ref binary> [--dry | --staked --lead-word <text>] [--kernel kernel.wasm]
//        [--carrier <the kind0 pass's json>, op only]
//        [--rows oneread_wc_rows.json] [--logs <dir for the call logs>] [--out <record dir>] [--only G1,G5,...]
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, openSync, writeSync, closeSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { instantiate, WC, hex, rentRun, fallTo } from './wclib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const STAKED = argv.includes('--staked');
const LEAD_WORD = opt('--lead-word');
if (STAKED && !LEAD_WORD) {
  console.error('oneread_wc: --staked reads the stake\'s points; refused without --lead-word naming the lead\'s ruling that WC is certified for these rows (RUN_PLAN.md, the rule)');
  process.exit(3);
}
const REF = opt('--ref');
if (!REF) { console.error('oneread_wc: --ref <oneread_wc_ref binary> is required (the referee replay and the node rates)'); process.exit(2); }
const wasmPath = opt('--kernel', join(here, 'kernel.wasm'));
// ONE-READ-1 amendment 5, item 3: each pass on its own certified kernel, bound by sha256; any other digest is refused before any
// call (plant A5-P1).
const PASS = opt('--pass');
const DIGESTS = {
  kind0: { sha: '539bbb3a0b38d6cd1d6ef6aa1ef57037650cfafc0d37506a22ab0c4185bd480d', letter: "SPEC_WC amendment 1's letter at f1265311" },
  op: { sha: '6fe2bdea1fb6065e066af32f7a619c9dc76b053cf0f4b3bcd61c799878f368b8', letter: "SPEC_WC amendment 2's letter at 1fb73fe3" },
};
if (!(PASS in DIGESTS)) { console.error('oneread_wc: --pass kind0 | op is required (ONE-READ-1 amendment 5, item 3: two kernels, two passes)'); process.exit(2); }
const WC_DIGEST = DIGESTS[PASS].sha;
const KDIGEST = createHash('sha256').update(readFileSync(wasmPath)).digest('hex');
if (KDIGEST !== WC_DIGEST) {
  console.error(`oneread_wc: kernel ${wasmPath} has sha256 ${KDIGEST}; the ${PASS} pass reads on ${DIGESTS[PASS].letter}, ${WC_DIGEST}; refused (ONE-READ-1 amendment 5, item 3)`);
  process.exit(4);
}
const ourRows = JSON.parse(readFileSync(opt('--rows', join(here, 'oneread_wc_rows.json')), 'utf8'));
const wcRows = JSON.parse(readFileSync(join(here, 'wca_rows.json'), 'utf8'));
const outDir = opt('--out', join(here, '../../conformance/omega/one_read1'));
const logDir = opt('--logs', join(here, 'build', 'oneread_wc_logs'));
const ONLY = opt('--only') ? new Set(opt('--only').split(',')) : null;
mkdirSync(logDir, { recursive: true });
mkdirSync(outDir, { recursive: true });

const fromHex = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(s), true); return d.getFloat64(0, true); };
const U = 2 ** -53;
const HALF16 = 0, CORNERS = 1, TABLE = 3;

// ------------------------------------------------------------------------------------------------ the citations and bars
const ST = 'ONE_READ1_STAKE.md', A1 = 'ONE_READ1_AMEND1.md', A2 = 'ONE_READ1_AMEND2.md', A4 = 'ONE_READ1_AMEND4.md', A6 = 'ONE_READ1_AMEND6.md';
const BAR = {
  g1_rho: { v: 1e-12, banked: 0.113704892949, cite: `${ST} section 6, G1: rho_ss = 0.113704892949 within 1e-12` },
  g1_frac: { v: 5e-6, banked: 0.07873, cite: `${ST} section 6, G1: |rent/rho_ss - 0.07873| < 5e-6` },
  g1_half: { v: 41, cite: `${ST} section 6, G1: half at beat 41` },
  g1_f5: { v: 2e-6, banked: 0.333334, cite: `${ST} section 6, G1: F(5) = 0.333334 within 2e-6` },
  g1_f10: { v: 2e-6, banked: 0.666666, cite: `${ST} section 6, G1: F(10) = 0.666666 within 2e-6` },
  g5_n1: { cite: `${ST} section 6, G5 (NODES-READ-1 N1): 1 node with G = 0; smallest other 3.5 at 6 nodes; G and its count read at half a unit in the record's last printed figure (NODES_READ1_RUN.txt prints G to 6 decimals), the rule of ${A2} section 4` },
  g5_n2: { v: 6 * U, cite: `${A2} section 1: K and |Gamma| at 6 u = 6.661e-16 (kind 0), for h <= 5/512` },
  g5_rates: { v: 5e-8, cite: `${A2} section 4: the node rates against the record's lines, half a unit in the fifth printed figure, 5e-8 absolute (NODES_READ1_RUN.txt)` },
  g5_n3: { v: 700, cite: `${ST} section 6, G5 (N3): smallest of the 35 over the q = 0.05 mean above 700; ${A2} section 4` },
  g5_n4: { lo: 15, hi: 17, cite: `${ST} section 6, G5 (N4): ratios in [15, 17]` },
  g5_n5: { v: 2.1e-3, cite: `${ST} section 6, G5 (N5): spread below 2.1e-3` },
  g1op_rho: { car: 8.076e-13, cite: `${A6} item 1 (WC's counts, E'_1 = 42 u): G1-op rho_ss, operator against carrier, sqrt 3 E'_1 / a = 8.076e-13; against the banked 0.113704892949, 1e-12 + 8.076e-13 (${A2} section 3, the triangle inequality)` },
  g1op_frac: { car: 6.303e-13, cite: `${A6} item 1 (E'_1 = 42 u): G1-op rent/rho_ss, sqrt 3 E'_1 (1 + r/a) / rho_ss = 6.303e-13; against the banked 0.07873, 5e-6 + 6.303e-13 (${A2} section 3)` },
  g1op_int: { cite: `${A2} section 2's table, ${A6} item 1: G1-op half, tenth, hundredth, the same integers as the carrier; the half at beat 41 (${ST} section 6, G1)` },
  g1op_f5: { car: 8.553e-7, cite: `${A2} section 2's table: G1-op F(5), 8.553e-7 against the carrier; against the banked 0.333334, 2e-6 + 8.553e-7 (section 3)` },
  g1op_f10: { car: 1.069e-6, cite: `${A2} section 2's table: G1-op F(10), 1.069e-6 against the carrier; against the banked 0.666666, 2e-6 + 1.069e-6 (section 3)` },
  g5op: { car: 1.462e-14, rec: 5e-8, cite: `${A2} section 2's table and section 4: G5-op, the eight node rates against kind 0 on WC, 2 sqrt 3 x 38 u = 1.462e-14; against the banked (printed to 5 figures), 5e-8 + 1.462e-14 (section 3)` },
  g5op_n2: { v: 129 * U, cite: `${A2} section 1: K and |Gamma| at 129 u = 1.432e-14 (kind 1)` },
  s8op: { cite: `${ST} section 8 and RUN_PLAN.md section 2 ("C, O beside"): the operator form beside the upkeep, kind 1 (${A2} section 3); reported, no outcome staked` },
  g5_corners: { rent: 1e-15, rho: 1e-14, cite: `${ST} section 6, G5: WC CORNERS states 0 and 1, rent below 1e-15, |rho_ss - 1| < 1e-14; kind 0 runs (${A2} section 4)` },
  g6e: { floor: 2e-6, k: 10, cite: `${ST} section 6, G6 (e); ${A4} item 1: places 1 to 14, G-THM's bar max(2e-6, 10 rem) (held_charge1.rs bar_of)` },
  g7_d: { v: 1e-12, cite: `${ST} section 6, G7: chi = 0, |D_k(15)| < 1e-12 at every mode` },
  g7_rent: { v: 1e-15, cite: `${ST} section 6, G7: chi = 0, rent below 1e-15 at every mode` },
  g7_origin: { rent: 1e-15, rho: 1e-14, cite: `${ST} section 6, G7: the origin at every (chi, h), rent below 1e-15, |rho_ss - 1| < 1e-14` },
  r2: { cite: `${ST} section 7, R2: shareable iff rem(D_k(15)) < |D_k(15)|/100; edge below 1 % of the mean |D|; CLASS-BROKEN on (i) a shareable mode failing G6 (e)'s identity or (ii) a mode not shareable at or above 1 % of the mean |D|; thirds per orbit only` },
  s8_upkeep: { cite: `${ST} section 8: reported, no outcome staked` },
  c139: { cite: `${ST} section 8, campaign 139: C_p, C_n, C_16, R1 = C_16/C_p, N1 = C_n/C_p under {0, 5, 10} on CORNERS; reported, no outcome staked` },
};

// the stake's grid (section 7), every point refused in --dry
const GRID_CHI = [15, 30, 45, 60, 75, 90];
const GRID_H = [0.005, 0.01, 0.02, 0.04, 0.08];
const GRID_S = [0.5, 1, 2];
const LADDER = { t1: [512, 1024, 2048], t2: [1024, 2048, 4096] }; // held_charge::Ladder::staked() (level 0)

// ------------------------------------------------------------------------------------------------ axes and tables (referee bits)
const AX = Object.fromEntries(ourRows.axes.map((a) => [a.label, [fromHex(a.n0), fromHex(a.n2), a.role]]));
const axis = (label) => {
  if (!(label in AX)) throw new Error('no axis ' + label + ' in the rows file');
  if (!STAKED && !label.startsWith('dry')) throw new Error(`axis ${label} is a staked axis; refused in --dry`);
  return AX[label];
};
const mat = (a) => a.map((r) => r.map(fromHex));
const NODES_G = mat(wcRows.nodes45_g), HELD_G = mat(wcRows.held108_g);
if (ourRows.held108_k_digest !== wcRows.held108_digest) throw new Error(`HELD108's k digest ${ourRows.held108_k_digest} is not the tier's ${wcRows.held108_digest}`);
const ORBITS = ourRows.held_orbits;

// ------------------------------------------------------------------------------------------------ the kernel, every call logged
const SIG = {
  wc_init: ['', ''], wc_axis: ['ff', 'i'], wc_table: ['ii', 'i'], wc_gtab: ['iif', 'i'], wc_mode: ['ii', 'i'], wc_fset: ['ifff', 'i'],
  wc_flav: ['ii', 'f'], wc_wscale: ['f', 'i'], wc_carrier: ['i', 'i'], wc_params: ['fffii', 'i'], wc_reads: ['iii', 'i'],
  wc_beat: ['i', 'f'], wc_rho: ['ii', 'f'], wc_rent: ['ii', 'f'], wc_rent_set: ['i', 'f'], wc_rho_set: ['i', 'f'], wc_push: ['f', ''],
  wc_save: ['', ''], wc_load: ['', ''], wc_refusals: ['', 'i'], wc_kind: ['i', 'i'], wc_bmat: ['iif', 'i'],
};
const logs = [];
const OUT = [];
const say = (t = '') => { OUT.push(t); };
const base = (STAKED ? 'tier_WC_' : 'host_wc_dry_') + PASS;
// amendment 5, item 6: a session whose replay differs in any bit, or that was refused, stops the host before any row is printed
function stop(r) {
  const t = [`=== ONE-READ-1 on WC: STOPPED by the replay check before any row was printed (ONE_READ1_AMEND5.md item 6); nothing computed is a row`,
    `kernel sha256 ${KDIGEST}`, `session ${r.name}: ${r.calls} calls, refused ${r.refused}, replay ${r.ok ? 'equal' : 'not equal'}`, r.out];
  writeFileSync(join(outDir, base + '_STOP.txt'), t.join('\n') + '\n');
  console.error(t.join('\n'));
  process.exit(1);
}
function engine(name) {
  const k = instantiate(wasmPath);
  const w = new WC(k);
  const path = join(logDir, name + '.log');
  const fd = openSync(path, 'w');
  let buf = [], n = 0;
  const hash = createHash('sha256');
  const flush = () => { if (buf.length) { const t = buf.join('\n') + '\n'; hash.update(t); writeSync(fd, t); buf = []; } };
  const x = { memory: k.x.memory };
  for (const [fn, [a, r]] of Object.entries(SIG)) {
    const f = k.x[fn];
    x[fn] = (...args) => {
      const ret = f(...args);
      const as = args.map((v, i) => ' ' + (a[i] === 'f' ? hex(v) : String(v | 0))).join('');
      buf.push(`${fn}${as} = ${r === '' ? '-' : r === 'f' ? hex(ret) : String(ret)}`);
      n++;
      if (buf.length >= 20000) flush();
      return ret;
    };
  }
  w.x = x;
  w.close = () => {
    const refused = x.wc_refusals();
    flush(); closeSync(fd);
    const sha256 = hash.digest('hex');
    let out, ok = true;
    try { out = execFileSync(REF, ['replay', '--log', path], { encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (err) { out = String(err.stdout ?? err); ok = false; }
    execFileSync('gzip', ['-f', '-n', path]);
    const r = { name, calls: n, refused, ok: ok && refused === 0, differ: !ok, log: path + '.gz', sha256, out: out.trim() };
    logs.push(r);
    console.error(`session ${name}: ${n} calls, refused ${refused}, replay ${ok ? 'equal' : 'DIFFERS'}, sha256 ${sha256}`);
    if (!r.ok) stop(r);
  };
  return w;
}
const must = (v, what) => { if (v !== 1) throw new Error(`${what} refused`); };
function begin(w, label) {
  const [n0, n2] = axis(label);
  w.x.wc_init();
  must(w.x.wc_axis(n0, n2), 'wc_axis');
}
// WC amendment 2, section 1: kind 1's matrices from the referee's bits (oneread_wc_ref bmats), cached per axis and width
const BMC = new Map();
function bmats(label, key, args) {
  const k = label + ' ' + key;
  if (!BMC.has(k)) {
    const [n0, n2] = axis(label);
    BMC.set(k, JSON.parse(execFileSync(REF, ['bmats', '--n0', hex(n0), '--n2', hex(n2), ...args], { encoding: 'utf8', maxBuffer: 1 << 28 })));
  }
  return BMC.get(k);
}
// kind 1, stationary (amendment 2's call order: after wc_reads and any wc_wscale): wc_kind(1), then BM0's nine entries
function kind1(w, label, h) {
  must(w.x.wc_kind(1), 'wc_kind(1)');
  bmats(label, 'h ' + hex(h), ['--h', hex(h)]).bm0.forEach((x, q) => must(w.x.wc_bmat(0, q, fromHex(x)), 'wc_bmat'));
}
// kind 1, moving: before beat t, BM0 then BM1, eighteen entries
const moving1 = (label, T, s) => bmats(label, `moving ${T} ${hex(s)}`, ['--moving', String(T), '--s', hex(s)]).moving.map((r) => r.map(fromHex));
function loadTable(w, g, modes) {
  must(w.x.wc_table(g.length, modes.length), 'wc_table');
  g.forEach((row, m) => row.forEach((v, s) => must(w.x.wc_gtab(m, s, v), 'wc_gtab')));
  modes.forEach((m, i) => must(w.x.wc_mode(i, m), 'wc_mode'));
}
const richardson = (v) => (v.length === 1 ? v[0] : v.length === 2 ? 2 * v[1] - v[0] : v[0] / 3 - 2 * v[1] + 8 / 3 * v[2]);
const sumL = (xs) => xs.reduce((a, b) => a + b, 0);
const cum = (g, p) => (p >= 15 ? sumL(g) : sumL(g.slice(0, p)) + 0 * g[p]);

// ------------------------------------------------------------------------------------------------ the procedures
// RENT-CUT-1's protocol (wclib rentRun, the tier's WCG3 protocol) on HALF16, one read at place 0; with every state's rent
// at the held beat when `perState`.
function upkeepHalf16(w, label, { delta, h, a }, perState = false, kind = 0) {
  begin(w, label);
  must(w.x.wc_params(delta, h, a, 0, 1), 'wc_params');
  must(w.x.wc_carrier(HALF16), 'wc_carrier');
  const n = w.ns();
  must(w.x.wc_reads(0, n, 1), 'wc_reads');
  if (kind === 1) kind1(w, label, h);
  let maxRent = null;
  const [r] = rentRun(w, [Array.from({ length: n }, (_, i) => i)], {
    a,
    onHeld: perState ? () => { maxRent = 0; for (let i = 0; i < n; i++) maxRent = Math.max(maxRent, Math.abs(w.x.wc_rent(i, i + 1))); } : undefined,
  });
  return { rho_ss: r.rho_ss, frac: r.rent / r.rho_ss, half: fallTo(r, 0.5), tenth: fallTo(r, 0.1), hund: fallTo(r, 0.01), h1: r.h1, h2: r.h2, h3: r.h3, h4: r.h4, maxRent };
}
// HELD-READS-1's thirds (one_read1 `thirds`): HALF16 in the moving mode, one read at place p in {0, 5, 10, 15}, T = 256, 512, 1024,
// D(p) = T (P(p) - P(0)), three-point Richardson, F = D(p)/D(15).
function thirds(w, label, kind = 0) {
  const places = [0, 5, 10, 15], ts = [256, 512, 1024];
  const d = ts.map((T) => {
    const B = kind === 1 ? moving1(label, T, 1) : null;
    const P = places.map((p) => {
      begin(w, label);
      must(w.x.wc_params(0.02, 0.02, 0.0, 1, T), 'wc_params');
      must(w.x.wc_carrier(HALF16), 'wc_carrier');
      const n = w.ns();
      must(w.x.wc_reads(0, n, 1 << p), 'wc_reads');
      if (kind === 1) must(w.x.wc_kind(1), 'wc_kind(1)');
      for (let t = 0; t < T; t++) {
        if (kind === 1) B[t].forEach((x, q) => must(w.x.wc_bmat(q < 9 ? 0 : 1, q % 9, x), 'wc_bmat'));
        w.x.wc_beat(0);
      }
      return w.x.wc_rho(0, n);
    });
    return [1, 2, 3].map((pi) => T * (P[pi] - P[0]));
  });
  const r = (pi) => richardson([d[0][pi], d[1][pi], d[2][pi]]);
  return { f5: r(0) / r(2), f10: r(1) / r(2), d15: r(2) };
}
// NODES45's beat-map columns (SPEC_WC amendment 1's nodes script; gatewca_ref node_columns), mask {0}, no pump; the rates and the
// origin's K from the referee's pinned arithmetic (`oneread_wc_ref rates`).
function nodeRows(w, label, { delta, h }, kind = 0) {
  begin(w, label);
  loadTable(w, NODES_G, NODES_G.map((_, i) => i));
  must(w.x.wc_carrier(TABLE), 'wc_carrier(3)');
  must(w.x.wc_params(delta, h, 0.0, 0, 1), 'wc_params');
  must(w.x.wc_reads(0, 45, 1), 'wc_reads');
  if (kind === 1) kind1(w, label, h);
  const cols = Array.from({ length: 45 }, () => new Array(9));
  for (let j = 0; j < 3; j++) {
    const e = [0, 0, 0]; e[j] = 1;
    for (let i = 0; i < 45; i++) must(w.x.wc_fset(i, e[0], e[1], e[2]), 'wc_fset');
    w.x.wc_beat(0);
    for (let i = 0; i < 45; i++) for (let q = 0; q < 3; q++) cols[i][3 * j + q] = w.x.wc_flav(i, q);
  }
  const [n0, n2] = axis(label);
  const cpath = join(logDir, `cols_${label}_${(h * 512).toFixed(3)}_kind${kind}.json`);
  writeFileSync(cpath, JSON.stringify({ n0: hex(n0), n2: hex(n2), cols: cols.map((c) => c.map(hex)) }));
  const R = JSON.parse(execFileSync(REF, ['rates', '--cols', cpath], { encoding: 'utf8' }));
  const rate = R.rates.map(fromHex);
  const G = NODES_G.map((g) => sumL(g));
  const nodes = G.slice(0, 36);
  const zero = nodes.filter((g) => g < 1e-12).length;
  const other = nodes.filter((g) => !(g < 1e-12));
  const gmin = Math.min(...other);
  const atMin = other.filter((g) => Math.abs(g - gmin) < 5e-7).length;
  const q05 = [36, 39, 42].map((i) => rate[i]);
  const mean = sumL(q05) / 3;
  const n3 = Math.min(...rate.slice(1, 36)) / mean;
  const n4 = [0, 1, 2].map((dd) => rate[37 + 3 * dd] / rate[36 + 3 * dd]);
  const n5 = (Math.max(...q05) - Math.min(...q05)) / mean;
  return { rate, G, zero, gmin, atMin, n3, n4, n5, k0: fromHex(R.k0), gamma0: Math.abs(rate[0]) };
}
// the record's lines (NODES_READ1_RUN.txt), in NODES45's state order 0 to 35 (SPEC_WC amendment 1, section 2)
function recordLines() {
  const t = readFileSync(join(here, '../../conformance/omega/NODES_READ1_RUN.txt'), 'utf8').split('\n');
  const L = t.filter((l) => /^ {2}k\/pi = .*Gamma /.test(l)).slice(0, 36);
  if (L.length !== 36) throw new Error('NODES_READ1_RUN.txt: 36 node lines expected');
  return L.map((l) => ({ G: Number(/G = ([0-9.]+)/.exec(l)[1]), gamma: Number(/Gamma ([0-9.e+-]+)/.exec(l)[1]) }));
}
// CORNERS under a mask (WORD-COST-1's upkeep, wordcost.mjs): every state its own group; at the held beat each state's rent and
// rho, and the proton's, neutron's and sixteen's rent by wc_rent_set.
const S3 = (1 << 0) | (1 << 5) | (1 << 10);
const SETS = { p: [7, 11, 12], n: [7, 10, 12], all: Array.from({ length: 16 }, (_, i) => i) }; // wordcost.mjs setsOf(false)
const bitsOf = (set) => set.reduce((b, i) => b | (1 << i), 0);
function corners(w, label, { delta, h, a }, mask) {
  begin(w, label);
  must(w.x.wc_params(delta, h, a, 0, 1), 'wc_params');
  must(w.x.wc_carrier(CORNERS), 'wc_carrier');
  for (let i = 0; i < 16; i++) must(w.x.wc_reads(i, i + 1, mask), 'wc_reads');
  const H = {};
  const runs = rentRun(w, Array.from({ length: 16 }, (_, i) => [i]), {
    a,
    onHeld: () => {
      H.rent = Array.from({ length: 16 }, (_, i) => w.x.wc_rent(i, i + 1));
      H.rho = Array.from({ length: 16 }, (_, i) => w.x.wc_rho(i, i + 1));
      H.C = Object.fromEntries(Object.entries(SETS).map(([k, s]) => [k, w.x.wc_rent_set(bitsOf(s))]));
    },
  });
  const rho = runs.map((r) => r.rho_ss);
  return { rent: H.rent, rho, frac: H.rent.map((x, i) => x / rho[i]), fracAll: sumL(H.rent) / sumL(rho), C: H.C, R1: H.C.all / H.C.p, N1: H.C.n / H.C.p };
}
// HELD-CHARGE-1's shares at width scale s on HELD108 (one_read1 `share_scaled`, `share_point`): the moving mode at each T of the
// staked ladder, D_k(p) = T (P(p) - P(0)), Richardson on t1 and t2, places 1 to 14.
function share(w, label, s) {
  const heldModes = Array.from({ length: 108 * 16 }, (_, i) => Math.floor(i / 16));
  const ts = [...new Set([...LADDER.t1, ...LADDER.t2])].sort((x, y) => x - y);
  const tab = {};
  for (const T of ts) {
    begin(w, label);
    loadTable(w, HELD_G, heldModes);
    must(w.x.wc_carrier(TABLE), 'wc_carrier(3)');
    must(w.x.wc_params(0.02, 0.02, 0.0, 1, T), 'wc_params');
    for (let i = 0; i < 1728; i++) must(w.x.wc_reads(i, i + 1, 1 << (i % 16)), 'wc_reads');
    must(w.x.wc_wscale(s), 'wc_wscale');
    for (let t = 0; t < T; t++) w.x.wc_beat(0);
    const P = Array.from({ length: 1728 }, (_, i) => w.x.wc_rho(i, i + 1));
    tab[T] = Array.from({ length: 108 }, (_, m) => Array.from({ length: 15 }, (_, pi) => T * (P[16 * m + pi + 1] - P[16 * m])));
  }
  const comb = (tl, m, pi) => richardson(tl.map((T) => tab[T][m][pi]));
  const np = 14;
  const o = Array.from({ length: 108 }, (_, m) => {
    const d15 = comb(LADDER.t2, m, np), d15_1 = comb(LADDER.t1, m, np);
    const f = [], rem = [];
    for (let pi = 0; pi < np; pi++) { f.push(comb(LADDER.t2, m, pi) / d15); rem.push(Math.abs(f[pi] - comb(LADDER.t1, m, pi) / d15_1)); }
    return { d15, d15_1, f, rem };
  });
  const meanAbs = sumL(o.map((x) => Math.abs(x.d15))) / 108;
  let nShare = 0, nEdge = 0, nII = 0, nI = 0, worst = 0;
  const shareable = o.map((x, m) => {
    if (Math.abs(x.d15 - x.d15_1) < Math.abs(x.d15) / 100) {
      nShare++;
      const g = HELD_G[m], phi = sumL(g);
      let bad = false;
      for (let pi = 0; pi < np; pi++) {
        const r = Math.abs(x.f[pi] - cum(g, pi + 1) / phi) / Math.max(BAR.g6e.floor, BAR.g6e.k * x.rem[pi]);
        worst = Math.max(worst, r); bad ||= r > 1;
      }
      if (bad) nI++;
      return true;
    }
    if (Math.abs(x.d15) < meanAbs / 100) nEdge++; else nII++;
    return false;
  });
  let closed = 0, w5 = 0, w10 = 0;
  for (const ob of ORBITS) {
    if (ob.open || !ob.members.every((m) => shareable[m])) continue;
    closed++;
    const fo = (pi) => sumL(ob.members.map((m) => o[m].f[pi])) / ob.members.length;
    w5 = Math.max(w5, Math.abs(fo(4) - 1 / 3)); w10 = Math.max(w10, Math.abs(fo(9) - 2 / 3));
  }
  const dmax = Math.max(...o.map((x) => Math.abs(x.d15)));
  return { nShare, nEdge, nII, nI, worst, closed, norb: ORBITS.length, w5, w10, dmax, meanAbs };
}

// ------------------------------------------------------------------------------------------------ the points
const WC_STAND = { delta: 0.02, h: 0.02, a: 0.01 };
const P = STAKED
  ? {
      g1: 'record', g5: { label: 'record', delta: 3 / 512, h: 2 / 512 },
      // amendment 5, item 1: G5's CORNERS rows on the stake's grid line (six angles x five rent widths, delta 0.02, a 0.01)
      g5c: GRID_CHI.flatMap((c) => GRID_H.map((h) => [`grid${c}`, { delta: 0.02, h, a: 0.01 }])),
      g6eBeside: ['--diag', '--s', '1', '--staked'],
      g6e: [['grid60', 1], ['diag', 1]],
      g7share: GRID_S.map((s) => ['grid0', s]), g7up: GRID_H.map((h) => ['grid0', h]),
      r2: GRID_CHI.flatMap((c) => GRID_S.map((s) => [`grid${c}`, s])),
      s8: GRID_CHI.flatMap((c) => GRID_H.map((h) => [`grid${c}`, { delta: 0.02, h, a: 0.01 }]))
        .concat([[0.005, 0.02], [0.02, 0.02]].map(([a, dl]) => ['grid60', { delta: dl, h: 0.02, a }]))
        .concat([0.01, 0.04].map((dl) => ['grid60', { delta: dl, h: 0.02, a: 0.01 }])),
    }
  : {
      g1: 'dry22', g5: { label: 'dry37', delta: 4.5 / 512, h: 3 / 512 },
      g5c: ['dry22', 'dry67'].flatMap((l) => [3 / 512, 0.03].map((h) => [l, { delta: 0.02, h, a: 0.01 }])),
      // off the diagonal and off s = 1: the axis at polar 22 deg, azimuth 1 rad, against its polar form
      g6eBeside: ['--full', [Math.sin(22 * Math.PI / 180) * Math.cos(1), Math.sin(22 * Math.PI / 180) * Math.sin(1), Math.cos(22 * Math.PI / 180)].join(','), '--s', '0.7'],
      g6e: [['dry22', 0.7], ['dry67', 1.3]],
      g7share: [], g7up: [['dry67', 3 / 512]],
      r2: [],
      s8: [['dry67', { delta: 0.02, h: 3 / 512, a: 0.01 }]],
    };

// ------------------------------------------------------------------------------------------------ run and print, in the stake's order
const J = { pass: PASS, kernel_sha256: KDIGEST, mode: STAKED ? 'staked' : 'dry', lead_word: LEAD_WORD ?? null, kernel: wasmPath, rows: {}, unbuilt: [] };
const ROWS = { kind0: ['G1', 'G5', 'G6e', 'G7', 'R2', 'S8'], op: ['G1-op', 'G5-op', 'S8-op'] };
const want = (id) => ROWS[PASS].includes(id) && (!ONLY || ONLY.has(id));
// the op pass's carrier: the kind0 pass's outputs, on amendment 1's letter's kernel, in the same mode
let CAR = null;
if (PASS === 'op') {
  const cp = opt('--carrier', join(outDir, (STAKED ? 'tier_WC_' : 'host_wc_dry_') + 'kind0.json'));
  const ct = readFileSync(cp);
  CAR = JSON.parse(ct);
  if (CAR.pass !== 'kind0' || CAR.kernel_sha256 !== DIGESTS.kind0.sha || CAR.mode !== J.mode) {
    console.error(`oneread_wc: the carrier ${cp} is not the kind0 pass's ${J.mode} output on ${DIGESTS.kind0.sha}; refused`);
    process.exit(4);
  }
  J.carrier = { path: cp, sha256: createHash('sha256').update(ct).digest('hex') };
}
const e = (x) => (x === null || x === undefined ? 'n/a' : Math.abs(x) < 1e-3 || Math.abs(x) >= 1e4 ? x.toExponential(4) : x.toPrecision(10));
const verdict = (ok) => (STAKED ? (ok ? 'PASS' : 'FAIL') : 'dry: not judged');
say(`=== ONE-READ-1 on WC (kernel ${wasmPath}), mode ${STAKED ? 'STAKED, lead word: ' + LEAD_WORD : 'DRY: off the stake\'s grid; no stake row is read; values are not stake rows'}`);
say(`pass ${PASS}: kernel sha256 ${KDIGEST} (WC, ${DIGESTS[PASS].letter}; ONE-READ-1 amendment 5, item 3)`);
if (CAR) say(`the carrier values: the kind0 pass's outputs ${J.carrier.path}, sha256 ${J.carrier.sha256}`);

if (want('G1')) {
  const w = engine('g1');
  const r = upkeepHalf16(w, P.g1, WC_STAND);
  const t = thirds(w, P.g1);
  w.close();
  say(`G1 (${ST} section 6), axis ${P.g1}, HALF16 place 0, delta = h = 0.02, a = 0.01`);
  say(`  rho_ss ${e(r.rho_ss)} | bar ${BAR.g1_rho.cite} | ${verdict(Math.abs(r.rho_ss - BAR.g1_rho.banked) < BAR.g1_rho.v)}`);
  say(`  rent/rho_ss ${e(r.frac)} | bar ${BAR.g1_frac.cite} | ${verdict(Math.abs(r.frac - BAR.g1_frac.banked) < BAR.g1_frac.v)}`);
  say(`  half ${r.half} (tenth ${r.tenth}, hundredth ${r.hund}) | bar ${BAR.g1_half.cite} | ${verdict(r.half === BAR.g1_half.v)}`);
  say(`  F(5) ${e(t.f5)} | bar ${BAR.g1_f5.cite} | ${verdict(Math.abs(t.f5 - BAR.g1_f5.banked) < BAR.g1_f5.v)}`);
  say(`  F(10) ${e(t.f10)} | bar ${BAR.g1_f10.cite} | ${verdict(Math.abs(t.f10 - BAR.g1_f10.banked) < BAR.g1_f10.v)}`);
  say(`  WC against Held bit for bit at chi = 60 deg (WCG2's bars): the tier's own gate, WA2 (i) in WC_A1_RESULTS.md (f1265311); not re-read by this host`);
  J.rows.G1 = { axis: P.g1, ...r, ...t };
}
if (want('G1-op')) {
  const r = CAR.rows.G1, t = CAR.rows.G1;
  if (!r || r.axis !== P.g1) throw new Error('the carrier has no G1 row at ' + P.g1);
  const wo = engine('g1op');
  const ro = upkeepHalf16(wo, P.g1, WC_STAND, false, 1);
  const to = thirds(wo, P.g1, 1);
  wo.close();
  const dc = (a, b) => Math.abs(a - b);
  say(`G1-op (${A1} 2b; ${A2} sections 2 and 3), WC kind 1, B = bloch(n, e) from the referee's bits, the same points`);
  say(`  rho_ss ${e(ro.rho_ss)}; |op - carrier| ${e(dc(ro.rho_ss, r.rho_ss))}, |op - banked| ${e(dc(ro.rho_ss, BAR.g1_rho.banked))} | bar ${BAR.g1op_rho.cite} | ${verdict(dc(ro.rho_ss, r.rho_ss) <= BAR.g1op_rho.car && dc(ro.rho_ss, BAR.g1_rho.banked) < BAR.g1_rho.v + BAR.g1op_rho.car)}`);
  say(`  rent/rho_ss ${e(ro.frac)}; |op - carrier| ${e(dc(ro.frac, r.frac))}, |op - banked| ${e(dc(ro.frac, BAR.g1_frac.banked))} | bar ${BAR.g1op_frac.cite} | ${verdict(dc(ro.frac, r.frac) <= BAR.g1op_frac.car && dc(ro.frac, BAR.g1_frac.banked) < BAR.g1_frac.v + BAR.g1op_frac.car)}`);
  say(`  half ${ro.half}, tenth ${ro.tenth}, hundredth ${ro.hund} (carrier ${r.half}, ${r.tenth}, ${r.hund}) | bar ${BAR.g1op_int.cite} | ${verdict(ro.half === r.half && ro.tenth === r.tenth && ro.hund === r.hund && ro.half === BAR.g1_half.v)}`);
  say(`  F(5) ${e(to.f5)}; |op - carrier| ${e(dc(to.f5, t.f5))}, |op - banked| ${e(dc(to.f5, BAR.g1_f5.banked))} | bar ${BAR.g1op_f5.cite} | ${verdict(dc(to.f5, t.f5) <= BAR.g1op_f5.car && dc(to.f5, BAR.g1_f5.banked) < BAR.g1_f5.v + BAR.g1op_f5.car)}`);
  say(`  F(10) ${e(to.f10)}; |op - carrier| ${e(dc(to.f10, t.f10))}, |op - banked| ${e(dc(to.f10, BAR.g1_f10.banked))} | bar ${BAR.g1op_f10.cite} | ${verdict(dc(to.f10, t.f10) <= BAR.g1op_f10.car && dc(to.f10, BAR.g1_f10.banked) < BAR.g1_f10.v + BAR.g1op_f10.car)}`);
  J.rows['G1-op'] = { axis: P.g1, ...ro, ...to };
}

if (want('G5')) {
  const w = engine('g5');
  const r = nodeRows(w, P.g5.label, P.g5);
  w.close();
  const cs = [1, S3].map((m) => P.g5c.map(([label, pt]) => {
    const wc = engine(`g5_corners_${m}_${label}_${pt.h}`);
    const c = { label, pt, ...corners(wc, label, pt, m) };
    wc.close();
    return c;
  }));
  const rec = recordLines();
  let worstRate = 0;
  for (let i = 1; i < 36; i++) worstRate = Math.max(worstRate, Math.abs(r.rate[i] - rec[i].gamma));
  say(`G5 (${ST} section 6), axis ${P.g5.label}, delta = ${P.g5.delta * 512}/512, h = ${P.g5.h * 512}/512, NODES45, mask {0}, no pump`);
  say(`  N1: ${r.zero} node(s) with G < 1e-12; smallest other G ${r.gmin} at ${r.atMin} nodes | bar ${BAR.g5_n1.cite} | ${verdict(r.zero === 1 && Math.abs(r.gmin - 3.5) < 5e-7 && r.atMin === 6)}`);
  say(`  N2 (the origin): K ${e(r.k0)} (${(r.k0 / U).toFixed(3)} u), |Gamma| ${e(r.gamma0)} | bar ${BAR.g5_n2.cite} | ${verdict(r.k0 <= BAR.g5_n2.v && r.gamma0 <= BAR.g5_n2.v)}`);
  say(`  the node rates of states 1 to 35 against the record's lines: worst |rate - record| ${e(worstRate)} | bar ${BAR.g5_rates.cite} | ${verdict(worstRate <= BAR.g5_rates.v)}`);
  say(`  N3: smallest of 35 over the q = 0.05 mean ${e(r.n3)} | bar ${BAR.g5_n3.cite} | ${verdict(r.n3 > BAR.g5_n3.v)}`);
  say(`  N4: ratios ${r.n4.map(e).join(', ')} | bar ${BAR.g5_n4.cite} | ${verdict(r.n4.every((x) => x >= BAR.g5_n4.lo && x <= BAR.g5_n4.hi))}`);
  say(`  N5: spread ${e(r.n5)} | bar ${BAR.g5_n5.cite} | ${verdict(r.n5 < BAR.g5_n5.v)}`);
  cs.forEach((runs, k) => {
    let nOk = 0, wr = 0, wh = 0;
    for (const c of runs) {
      nOk += [0, 1].filter((i) => Math.abs(c.rent[i]) < BAR.g5_corners.rent && Math.abs(c.rho[i] - 1) < BAR.g5_corners.rho).length;
      wr = Math.max(wr, Math.abs(c.rent[0]), Math.abs(c.rent[1])); wh = Math.max(wh, Math.abs(c.rho[0] - 1), Math.abs(c.rho[1] - 1));
    }
    say(`  CORNERS ${k ? '{0, 5, 10}' : '{0}'} over ${runs.length} runs (${STAKED ? "the stake's grid line, amendment 5 item 1" : 'dry axes and widths'}): states 0 and 1 within both bars in ${nOk} of ${2 * runs.length}; largest |rent| ${e(wr)}, largest |rho_ss - 1| ${e(wh)} | bar ${BAR.g5_corners.cite} | ${verdict(nOk === 2 * runs.length)}`);
  });
  J.rows.G5 = { axis: P.g5.label, rates: r.rate.map(hex), k0: r.k0, gamma0: r.gamma0, n1: [r.zero, r.gmin, r.atMin], n3: r.n3, n4: r.n4, n5: r.n5, worstRate, corners: cs };
}
if (want('G5-op')) {
  const c5 = CAR.rows.G5;
  if (!c5 || c5.axis !== P.g5.label) throw new Error('the carrier has no G5 row at ' + P.g5.label);
  const r = { rate: c5.rates.map(fromHex), G: NODES_G.map((g) => sumL(g)) };
  // G5-op: the eight node rates of NODES-READ-1 by G (one_read1.rs, G5's banked list), in kind 1, against kind 0 and the banked
  const wo = engine('g5op');
  const ro = nodeRows(wo, P.g5.label, P.g5, 1);
  wo.close();
  const BANKED8 = [[3.5, 4.8895e-3], [4.857980, 4.8863e-3], [7.5, 4.8843e-3], [8.0, 4.8841e-3], [16.0, 4.8831e-3], [18.0, 4.8831e-3], [23.725613, 4.8830e-3], [24.0, 4.8830e-3]];
  let wCar = 0, wRec = 0;
  const eight = BANKED8.map(([gb, gam]) => {
    const i = r.G.findIndex((g, k) => k < 36 && Math.abs(g - gb) < 1e-5);
    wCar = Math.max(wCar, Math.abs(ro.rate[i] - r.rate[i])); wRec = Math.max(wRec, Math.abs(ro.rate[i] - gam));
    return { G: gb, state: i, op: hex(ro.rate[i]), carrier: hex(r.rate[i]), banked: gam };
  });
  say(`G5-op (${A1} 2b; ${A2} sections 1, 3 and 4), WC kind 1, the same point`);
  say(`  the eight node rates (states ${eight.map((x) => x.state).join(', ')}): largest |op - kind 0| ${e(wCar)}, largest |op - banked| ${e(wRec)} | bar ${BAR.g5op.cite} | ${verdict(wCar <= BAR.g5op.car && wRec <= BAR.g5op.rec + BAR.g5op.car)}`);
  say(`  N2 at 129 u (the origin, kind 1): K ${e(ro.k0)} (${(ro.k0 / U).toFixed(3)} u), |Gamma| ${e(ro.gamma0)} | bar ${BAR.g5op_n2.cite} | ${verdict(ro.k0 <= BAR.g5op_n2.v && ro.gamma0 <= BAR.g5op_n2.v)}`);
  J.rows['G5-op'] = { eight, wCar, wRec, k0: ro.k0, gamma0: ro.gamma0, rates: ro.rate.map(hex) };
}

const shares = {};
const shareAt = (label, s) => {
  const key = `${label}@${s}`;
  if (!(key in shares)) { const w = engine(`share_${label}_${s}`); shares[key] = share(w, label, s); w.close(); }
  return shares[key];
};
const shareLine = (label, s, r) => `${label}, s = ${s}: shareable ${r.nShare}; edge (below 1 % of the mean |D| ${e(r.meanAbs)}) ${r.nEdge}; R2 (ii) ${r.nII}; R2 (i) ${r.nI} (worst ratio to the bar ${e(r.worst)}); closed orbits all shareable ${r.closed} of ${r.norb}; per orbit |F_O(5) - 1/3| <= ${e(r.w5)}, |F_O(10) - 2/3| <= ${e(r.w10)}; largest |D_k(15)| ${e(r.dmax)}`;
if (want('G6e')) {
  say(`G6 (e) (${ST} section 6; ${A4} item 1), HELD108, places 1 to 14, ladders 512..2048 and 1024..4096`);
  for (const [label, s] of P.g6e) {
    const r = shareAt(label, s);
    say(`  ${shareLine(label, s, r)} | bar ${BAR.g6e.cite}: every shareable mode within it | ${verdict(r.nI === 0)}`);
    J.rows[`G6e ${label} ${s}`] = r;
  }
  // amendment 5, item 2: beside the row, not a row
  const ds = JSON.parse(execFileSync(REF, ['diagshare', ...P.g6eBeside], { encoding: 'utf8', maxBuffer: 1 << 26 }));
  say(`  beside, not a row (amendment 5, item 2): the referee's largest |F_full - F_polar| over ${ds.modes} modes and places 1 to 14, s = ${ds.s}: ${e(ds.largest_dec)}`);
  J.rows.G6eBeside = ds;
}
if (want('G7')) {
  say(`G7 (${ST} section 6)`);
  for (const [label, s] of P.g7share) {
    const r = shareAt(label, s);
    say(`  chi = 0, s = ${s}: largest |D_k(15)| ${e(r.dmax)} | bar ${BAR.g7_d.cite} | ${verdict(r.dmax < BAR.g7_d.v)}`);
    J.rows[`G7 D ${label} ${s}`] = r.dmax;
  }
  for (const [label, h] of P.g7up) {
    const w = engine(`g7_up_${label}_${h}`);
    const r = upkeepHalf16(w, label, { delta: 0.02, h, a: 0.01 }, true);
    w.close();
    say(`  ${label === 'grid0' ? 'chi = 0' : label}, h = ${h}: largest |rent| over the HALF16 modes ${e(r.maxRent)} | bar ${BAR.g7_rent.cite} | ${STAKED && label === 'grid0' ? verdict(r.maxRent < BAR.g7_rent.v) : 'dry: not judged'}`);
    J.rows[`G7 rent ${label} ${h}`] = r.maxRent;
  }
  say(`  the origin at every (chi, h): read with section 8's CORNERS runs below (states 0 and 1) | bar ${BAR.g7_origin.cite}`);
}
if (want('R2')) {
  say(`R2 (${ST} section 7), HELD108, at every (chi, s) of the grid`);
  if (!P.r2.length) say(`  dry: the procedure is G6 (e)'s, read above at the dry points; R2's count is that line's shareable, edge, (i) and (ii)`);
  for (const [label, s] of P.r2) {
    const r = shareAt(label, s);
    say(`  ${shareLine(label, s, r)} | ${BAR.r2.cite} | ${STAKED ? (r.nI === 0 && r.nII === 0 ? 'neither (i) nor (ii) fires' : 'CLASS-BROKEN fires') : 'dry'}`);
    J.rows[`R2 ${label} ${s}`] = r;
  }
}
if (want('S8')) {
  say(`Section 8 (${BAR.s8_upkeep.cite}): the upkeep rent/rho_ss on HALF16 place 0 and on CORNERS {0}, {0, 5, 10}; G7's origin; campaign 139`);
  let worstOrigin = [0, 0];
  for (const [label, pt] of P.s8) {
    const w = engine(`s8_${label}_${pt.h}_${pt.delta}_${pt.a}`);
    const hf = upkeepHalf16(w, label, pt);
    const c0 = corners(w, label, pt, 1), c3 = corners(w, label, pt, S3);
    w.close();
    for (const c of [c0, c3]) for (const i of [0, 1]) worstOrigin = [Math.max(worstOrigin[0], Math.abs(c.rent[i])), Math.max(worstOrigin[1], Math.abs(c.rho[i] - 1))];
    say(`  ${label}, h = ${pt.h}, delta = ${pt.delta}, a = ${pt.a}: HALF16 rent/rho_ss ${e(hf.frac)} (rho_ss ${e(hf.rho_ss)}, half ${hf.half}); CORNERS {0} rent/rho over the sixteen ${e(c0.fracAll)}, {0, 5, 10} ${e(c3.fracAll)}; campaign 139 under {0, 5, 10}: C_p ${e(c3.C.p)}, C_n ${e(c3.C.n)}, C_16 ${e(c3.C.all)}, R1 ${e(c3.R1)}, N1 ${e(c3.N1)}`);
    J.rows[`S8 ${label} ${pt.h} ${pt.delta} ${pt.a}`] = { half16: hf, corners0: c0, corners3: c3 };
  }
  say(`  G7, the origin (CORNERS states 0 and 1, both masks) over these points: largest |rent| ${e(worstOrigin[0])}, largest |rho_ss - 1| ${e(worstOrigin[1])} | bar ${BAR.g7_origin.cite} | ${verdict(worstOrigin[0] < BAR.g7_origin.rent && worstOrigin[1] < BAR.g7_origin.rho)}`);
  say(`  ${BAR.c139.cite}`);
}
if (want('S8-op')) {
  say(`Section 8, beside the upkeep: the operator form (kind 1) on HALF16 place 0 (${BAR.s8op.cite})`);
  for (const [label, pt] of P.s8) {
    const key = `S8 ${label} ${pt.h} ${pt.delta} ${pt.a}`;
    const hf = CAR.rows[key]?.half16;
    if (!hf) throw new Error('the carrier has no ' + key);
    const w = engine(`s8op_${label}_${pt.h}_${pt.delta}_${pt.a}`);
    const ho = upkeepHalf16(w, label, pt, false, 1);
    w.close();
    say(`  ${label}, h = ${pt.h}, delta = ${pt.delta}, a = ${pt.a}: rent/rho_ss ${e(ho.frac)} (rho_ss ${e(ho.rho_ss)}, half ${ho.half}); |op - carrier| on rent/rho_ss ${e(Math.abs(ho.frac - hf.frac))}, on rho_ss ${e(Math.abs(ho.rho_ss - hf.rho_ss))}`);
    J.rows[key + ' op'] = { half16_op: ho };
  }
}

// ------------------------------------------------------------------------------------------------ the referee replay, then the rows
// Every session was replayed when it closed and none differed or was refused (stop() exits otherwise), so the rows are printed.
const nCalls = logs.reduce((a, l) => a + l.calls, 0);
say(`=== the call logs against WC's referee (oneread_wc_ref replay: Words, kernel mode, every return bit for bit): ${logs.length} sessions, ${nCalls} calls, 0 refused, 0 differing`);
for (const l of logs) say(`  ${l.name}: ${l.calls} calls, sha256 ${l.sha256} (uncompressed), ${l.out.split('\n')[0]}`);
J.runs = logs.map(({ name, calls, refused, differ, ok, log, sha256 }) => ({ name, calls, refused, differ, ok, log, sha256, gz_bytes: statSync(log).size }));
J.replay_ok = true;
for (const u of J.unbuilt) say(`unbuilt: ${u.row}: ${u.needs} (${u.cite})`);
writeFileSync(join(outDir, base + '.txt'), OUT.join('\n') + '\n');
writeFileSync(join(outDir, base + '.json'), JSON.stringify(J, null, 1) + '\n');
console.log(OUT.join('\n'));
process.exit(0);
