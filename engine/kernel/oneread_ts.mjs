// ONE-READ-1's host on the TS tier (conformance/omega/one_read1/RUN_PLAN.md, section 6), written against SPEC_TS (frozen at
// 8b8c76ff; the exports of section 5, the memory of section 4). TS's kernel does not exist when this is written (step 2 of 8,
// the referee in two modes, is certified at 219764a9): the kernel engine of this host is UNRUN.
//
// The stake's rows read on TS, in the stake's order, each printed with its bar and the bar's citation (the stake
// conformance/omega/ONE_READ1_STAKE.md and its amendments 1, 2 and 4; no bar is taken from a number a run printed):
//   G2 (the eight read moments, offset 1 EXACT, A_phys(10|01)), G2-op (kind 1), G3 (the dilated net against the instrument's,
//   A4 EXACT, A5), G3-op, G6 (c), G7's p edges (EXACT on kind 0; kind 1 beside), R1 (section 7), section 8's excess per decay and
//   floor 2's unit X. The rows that read a matrix the tier does not export (G3's and G6 (c)'s |Theta U^-1 Theta^-1 - U|) are named
//   as the referee's.
//
// Engines.
//   kernel (--kernel <wasm>): the WebAssembly kernel, tables written into OM, SV, H byte for byte, every call logged; the log is
//     then replayed on TS's referee (Ts, kernel mode) by `oneread_ts_ref run --check`. UNRUN until TS's kernel exists.
//   referee (--dry, the default): the same call sequence executed on TS's referee in kernel mode (`oneread_ts_ref run`), at points
//     off the stake's grid only; the host's arithmetic (Richardson, ratios, a_lim) runs on the returns. Every call must be
//     accepted. The values printed are not stake rows and no bar is applied to them.
//   --staked: the stake's points. Refused (exit 3) without --lead-word naming the lead's ruling that TS is certified for these rows.
//
// usage: node oneread_ts.mjs --ref <oneread_ts_ref binary> [--dry | --kernel kernel.wasm] [--staked --lead-word <text>]
//        [--tables <dir>] [--logs <dir>] [--out <record dir>] [--only G2,G3,G7,R1,S8] [--plant P7|P8|P10]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const STAKED = argv.includes('--staked');
const LEAD_WORD = opt('--lead-word');
if (STAKED && !LEAD_WORD) {
  console.error('oneread_ts: --staked reads the stake\'s points; refused without --lead-word naming the lead\'s ruling that TS is certified for these rows');
  process.exit(3);
}
const REF = opt('--ref');
if (!REF) { console.error('oneread_ts: --ref <oneread_ts_ref binary> is required'); process.exit(2); }
const KERNEL = opt('--kernel');
const PLANT = opt('--plant');
let A5P2_DONE = false;
// ONE-READ-1 amendment 7, section 2.2: TS's rows on TS's certified kernel, bound by sha256 in one_read1/TS_NOT_D.md (TS's
// outcome (d) excluded; checked by oneread_ts_notd.sh). TS's letter, (a) or (c), moves no row (amendment 7, section 2.3).
const TS_DIGEST = '06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24';
const KDIGEST = KERNEL ? createHash('sha256').update(readFileSync(KERNEL)).digest('hex') : null;
if (KERNEL && KDIGEST !== TS_DIGEST) {
  console.error(`oneread_ts: kernel ${KERNEL} has sha256 ${KDIGEST}; ${TS_DIGEST ? "TS's certified kernel is " + TS_DIGEST : "TS's letter is not committed, so no TS kernel digest is bound"}; refused (ONE-READ-1 amendment 5, item 3)`);
  process.exit(4);
}
const tabDir = opt('--tables', join(here, 'build', 'oneread_ts_tables'));
const logDir = opt('--logs', join(here, 'build', 'oneread_ts_logs'));
const outDir = opt('--out', join(here, '../../conformance/omega/one_read1'));
const ONLY = opt('--only') ? new Set(opt('--only').split(',')) : null;
for (const d of [tabDir, logDir, outDir]) mkdirSync(d, { recursive: true });

const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const hex = (x) => '0x' + f64bits(x).toString(16).padStart(16, '0');
const fromHex = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(s), true); return d.getFloat64(0, true); };
const U = 2 ** -53;

// ------------------------------------------------------------------------------------------------ the frozen constants (referee bits)
const C = JSON.parse(execFileSync(REF, ['consts'], { encoding: 'utf8' }));
const SOURCE_SHARE = fromHex(C.source_share), EQ = fromHex(C.eq), K_WASHOUT = fromHex(C.washout_k);
const FRAME_LADDER = C.frame_ladder.map(fromHex);

// ------------------------------------------------------------------------------------------------ the citations and bars
const ST = 'ONE_READ1_STAKE.md', A1 = 'ONE_READ1_AMEND1.md', A2 = 'ONE_READ1_AMEND2.md', A4 = 'ONE_READ1_AMEND4.md';
const BAR = {
  g2_moments: { v: 2e-3, cite: `${ST} section 6, G2: the eight read moments within 0.2 % of the offsets 0, 1/3, 2/3, 1, 1, 4/3, 5/3, 2` },
  g2_off1: { cite: `${ST} section 6, G2: the two sectors at offset 1 differ by 0, EXACT (on kind 0 by construction, SPEC_TS section 12)` },
  g2_aphys: { v: 1e-4, banked: 1.152116e-3, cite: `${ST} section 6, G2: FRAME-WORDS-1's A_phys(10|01) = +1.152116e-3 within 1e-4 relative` },
  op: { cite: `${A1} 2b with ${A2} section 2's bound 6 Y (E N_r + 12 u N_t), E = 64 u, per kind-0 trace, carried as ${A1} 2b carries it; Y, N_r, N_t from TS's referee replaying the tier's log (ONE_READ1_AMEND5.md item 5)` },
  g3_dil: { v: 1.6e-8, cite: `${ST} section 6, G3: the dilated net per decay against sector_walk's within 1.6e-8 relative` },
  g3_cpt: { cite: `${ST} section 6, G3 and G6 (c): |Theta U^-1 Theta^-1 - U| = 0, EXACT: a matrix the tier does not export; read on the referee (one_read1_baryo plants, dilated_read)` },
  g3_a4: { cite: `${ST} section 6, G3: FRAME-DERIVE-1's A4 net 0.0, EXACT, all widths equal` },
  g3_a5: { v: 1e-6, rev: -4.390388e-9, fwd: 3.602721e-5, cite: `${ST} section 6, G3: A5's -4.390388e-9 and +3.602721e-5 within 1e-6 relative` },
  g7_edges: { cite: `${ST} section 6, G7: p = 0 and p = 1, net per decay 0, EXACT (kind 0, ${A1} 2c)` },
  r1: { v: 2e-3, x: 1e-12, cite: `${ST} section 7, R1: excess over the unit at each read moment equals its offset within 0.2 %; |X| > 1e-12` },
  s8: { cite: `${ST} section 8: the excess per decay by bias_scan's a_lim (${A4} item 3: R = 2 f(512) - f(256), f = n net); floor 2's unit X; reported, no outcome staked` },
};

// ------------------------------------------------------------------------------------------------ points
const GRID_P = [0.05, 0.15, 0.3, 0.5, 0.7, 0.85];
const GRID_KAPPA2 = [0.00895, 0.0358, 0.1432];
const GRID_KAPPA3 = [0.5, 1, 3];
const GRID_K3 = [10, 30, 100];
const STAKED_K = [...GRID_K3, K_WASHOUT];
const STAKED_KAPPA = [...GRID_KAPPA2, ...GRID_KAPPA3];
// In --dry no point may use a staked K, kappa or p (SPEC_TS section 7's rule); p = 0, 1 and 0.5 are taken only with a drawn K.
function guard(K, p, kappa) {
  if (STAKED) return;
  if (STAKED_K.includes(K) || STAKED_KAPPA.includes(kappa) || (GRID_P.includes(p) && p !== 0.5)) throw new Error(`a staked point (K ${K}, p ${p}, kappa ${kappa}) refused in --dry`);
}
const DRY_K = 17, DRY_P = 0.4, DRY_KAPPA2 = 0.05, DRY_KAPPA3 = 0.7; // RUN_PLAN.md's off-grid points (conformance/omega/one_read1/runplan_offgrid.txt on omega/one-read1-run: r1 0.4 0.05 17, excess 17 0.4 0.7)
const PTS = STAKED
  ? {
      g2: { K: K_WASHOUT, p: 0.5, kappa: 0.0358 },
      g3dil: [[10, 0.5, 1], [30, 0.3, 3], [100, 0.15, 0.5]], // dilated_read.rs's three points
      a45: { K: K_WASHOUT, p: 0.5, kappa: 0.0358 },
      edges: GRID_K3.flatMap((K) => GRID_KAPPA3.flatMap((kappa) => [0, 1].map((p) => [K, p, kappa]))),
      r1: GRID_P.flatMap((p) => GRID_KAPPA2.map((kappa) => [p, kappa])), r1K: K_WASHOUT,
      s8: GRID_K3.flatMap((K) => GRID_P.flatMap((p) => GRID_KAPPA3.map((kappa) => [K, p, kappa]))),
    }
  : {
      g2: { K: DRY_K, p: DRY_P, kappa: DRY_KAPPA2 },
      g3dil: [[DRY_K, DRY_P, DRY_KAPPA3]],
      a45: { K: DRY_K, p: 0.5, kappa: DRY_KAPPA2 },
      edges: [[DRY_K, 0, DRY_KAPPA3], [DRY_K, 1, DRY_KAPPA3]],
      r1: [[DRY_P, DRY_KAPPA2]], r1K: DRY_K,
      s8: [[DRY_K, DRY_P, DRY_KAPPA3]],
    };

// ------------------------------------------------------------------------------------------------ tables (the referee writes them)
const TS_MAXF = 1 << 20, TS_R = 15;
// TS ruling 2: 1,048,561. Plant TP29 (--plant TP29) moves the bound to MAXF and must turn TSGH red.
const TS_BOUND = PLANT === 'TP29' ? TS_MAXF : TS_MAXF - TS_R;
const tsAdmit = (m) => Number.isInteger(m) && m >= 1 && m <= TS_BOUND;
// TS ruling 2's host line TSGH on this host (amendment 7, section 2.2): --tsgh <file above> <file at the bound>, tables in tsframes'
// format (u64 m first); the first must be refused and the second admitted by the same tsAdmit the staked path uses. No kernel call.
if (argv.includes('--tsgh')) {
  const i = argv.indexOf('--tsgh'); const [fa, fb] = [argv[i + 1], argv[i + 2]];
  const mOf = (f) => Number(readFileSync(f).readBigUInt64LE(0));
  const va = tsAdmit(mOf(fa)) ? 'admitted' : 'refused', vb = tsAdmit(mOf(fb)) ? 'admitted' : 'refused';
  const ok = va === 'refused' && vb === 'admitted';
  console.log(`TSGH (ONE-READ-1's TS host) bound ${TS_BOUND}${PLANT ? ', plant ' + PLANT : ''}: m = ${mOf(fa)} ${va}, m = ${mOf(fb)} ${vb} (want refused, admitted): ${ok ? 'GREEN' : 'RED'}`);
  process.exit(ok ? 0 : 1);
}
const tables = {};
function table(K, edges, n, variant = 'plain') {
  const name = `${K === K_WASHOUT ? 'washout' : K}_${edges}${n}_${variant}`;
  if (name in tables) return tables[name];
  const path = join(tabDir, name + '.bin');
  const args = ['table', '--k', K === K_WASHOUT ? 'washout' : String(K), '--edges', edges, '--n', String(n), '--variant', variant, '--out', path];
  if (STAKED) args.push('--staked');
  const r = JSON.parse(execFileSync(REF, args, { encoding: 'utf8' }));
  // TS ruling 2 (the research lead, 2026-12-08; ONE_READ1_TS_RULING2.md item 3): the instrument's domain is 1 <= m <= MAXF - 15;
  // a table above it is refused before any kernel call, with a line naming the file and m.
  if (!tsAdmit(r.m)) throw new Error(`TS host refused ${path}: m = ${r.m} outside 1 to ${TS_BOUND} (TS ruling 2)`);
  tables[name] = { name, path, m: r.m, decays: fromHex(r.decays), fnv: r.fnv };
  return tables[name];
}

// ------------------------------------------------------------------------------------------------ the engine: a session of calls
// SPEC_TS section 4: the slot at HEADTS = 0x20D0000; OUT0 at +0x100, OUT1 at +0x180; OM, SV, H at +0x10000, +0x810000, +0x1010000.
const HEADTS = 0x20D0000, OUT0 = HEADTS + 0x100, OUT1 = HEADTS + 0x180, OM = HEADTS + 0x10000, SV = HEADTS + 0x810000, H = HEADTS + 0x1010000;
const SIG = { ts_init: ['', ''], ts_frames: ['if', 'i'], ts_params: ['fffiii', 'i'], ts_sector: ['i', 'f'], ts_net: ['ii', 'f'], ts_sixteen: ['ii', 'f'], ts_word: ['i', 'f'], ts_refusals: ['', 'i'] };
class Session {
  constructor(name) { this.name = name; this.lines = []; this.res = []; this.kernel = null; }
  enc(fn, args) { const [a] = SIG[fn]; return fn + args.map((v, i) => ' ' + (a[i] === 'f' ? hex(v) : String(v | 0))).join(''); }
  // kernel: execute now; referee: queue. Returns the call's index.
  // the referee's bound inputs for the last walk call (ONE-READ-1 amendment 5, item 5); no kernel call
  bound() { const i = this.lines.length; this.lines.push('bound'); if (this.kernel) this.res.push(null); return i; }
  b(i) { const w = this.res[i].split(' '); return { b1: fromHex(w[0]), b2: fromHex(w[1]), Y: fromHex(w[2]), nr: +w[3], nt: +w[4] }; }
  c(fn, ...args) {
    const i = this.lines.length;
    const line = this.enc(fn, args);
    if (this.kernel) {
      const r = this.kernel.x[fn](...args);
      const [, rt] = SIG[fn];
      this.res.push(rt === '' ? '-' : rt === 'f' ? hex(r) : String(r));
      this.lines.push(`${line} = ${this.res[i]}`);
    } else this.lines.push(line);
    return i;
  }
  load(t) {
    const i = this.lines.length;
    if (this.kernel) {
      const b = readFileSync(t.path);
      const u = new Uint8Array(this.kernel.x.memory.buffer);
      const m = t.m;
      u.set(b.subarray(16, 16 + 8 * m), OM); u.set(b.subarray(16 + 8 * m, 16 + 16 * m), SV); u.set(b.subarray(16 + 16 * m, 16 + 24 * m), H);
      this.res.push(`${m} ${hex(t.decays)}`);
      this.lines.push(`table ${t.path} = ${this.res[i]}`);
    } else this.lines.push(`table ${t.path}`);
    return i;
  }
  // one walk's setup: the table, ts_frames, ts_params
  setup(t, p, kappa, kind = 0, tOdd = 0) {
    this.load(t);
    this.c('ts_frames', t.m, t.decays);
    this.c('ts_params', p, kappa, tOdd, kind, 1, 1);
  }
  exec() {
    this.refIdx = this.c('ts_refusals');
    const path = join(logDir, this.name + '.log');
    if (this.kernel) {
      let text = this.lines.join('\n') + '\n';
      // ONE-READ-1 amendment 5, plant A5-P2: one return bit flipped in the first operator-form (kind 1) session's log; its replay
      // check must fail, and the host must then print no row (item 6's stop)
      if (PLANT === 'A5P2' && !A5P2_DONE && /kind1/.test(this.name)) {
        const i = this.lines.findIndex((l) => l.startsWith('ts_sixteen ') || l.startsWith('ts_word ') || l.startsWith('ts_net '));
        const [lhs, ret] = this.lines[i].split(' = ');
        const flipped = '0x' + (BigInt(ret) ^ 1n).toString(16).padStart(16, '0');
        const ls = this.lines.slice(); ls[i] = lhs + ' = ' + flipped; text = ls.join('\n') + '\n';
        A5P2_DONE = true; console.error(`plant A5-P2: session ${this.name} call ${i + 1}: ${ret} -> ${flipped}`);
      }
      writeFileSync(path, text);
      this.sha256 = createHash('sha256').update(text).digest('hex');
      this.ncalls = this.lines.length;
      let out, done = true;
      try { out = execFileSync(REF, ['run', '--log', path, '--check'], { encoding: 'utf8', maxBuffer: 1 << 30 }); } catch (err) { out = String(err.stdout ?? ''); done = false; }
      const rows = out.trim().split('\n');
      const tail = rows.filter((l) => l.startsWith('replay:') || l.startsWith('  call'));
      this.res = rows.filter((l) => !l.startsWith('replay:') && !l.startsWith('  call')).map((l) => l.slice(l.indexOf(' = ') + 3));
      if (this.res.length !== this.lines.length) throw new Error('the referee returned ' + this.res.length + ' of ' + this.lines.length);
      this.replayOk = done && / 0 returns differ/.test(tail[0] ?? '') && this.res[this.refIdx] === '0';
      execFileSync('gzip', ['-f', '-n', path]);
      console.error(`session ${this.name}: ${this.ncalls} calls, replay ${this.replayOk ? 'equal' : 'DIFFERS or refused'}, sha256 ${this.sha256}`);
      return { ok: this.replayOk, name: this.name, calls: this.ncalls, sha256: this.sha256, log: path + '.gz', out: tail.join(' | ') + `; ${this.res[this.refIdx]} refused` };
    }
    writeFileSync(path, this.lines.join('\n') + '\n');
    const out = execFileSync(REF, ['run', '--log', path], { encoding: 'utf8', maxBuffer: 1 << 30 });
    this.res = out.trim().split('\n').map((l) => l.slice(l.indexOf(' = ') + 3));
    this.replayOk = null;
    if (this.res.length !== this.lines.length) throw new Error('the referee returned ' + this.res.length + ' of ' + this.lines.length);
    const refused = Number(this.res[this.refIdx]);
    return { ok: refused === 0, out: `${this.lines.length} calls on Ts (kernel mode), ${refused} refused` };
  }
  f(i) { return fromHex(this.res[i]); }
}
function session(name) {
  const s = new Session(name);
  if (KERNEL) {
    const mod = new WebAssembly.Module(readFileSync(KERNEL));
    if (WebAssembly.Module.imports(mod).length) throw new Error('the kernel imports; SPEC_TS section 12 allows none');
    s.kernel = { x: new WebAssembly.Instance(mod, {}).exports };
    for (const fn of Object.keys(SIG)) if (typeof s.kernel.x[fn] !== 'function') throw new Error(`the kernel has no ${fn} (SPEC_TS section 5)`);
  }
  s.c('ts_init');
  return s;
}

// ------------------------------------------------------------------------------------------------ the procedures
const richardson2 = (f) => 2 * f[2] - f[1];
// FRAME-SIXTEEN-1's eight read moments (one_read1_baryo r1_point): rungs 32, 64, 128 on edges_tau(3n); the reference (3, 0);
// a(j, b) = 2 f_128 - f_64 with f = SOURCE_SHARE n (ex(j, b) - ex(3, 0)) / decays; the unit X = a(0, 0).
// P10's kappa ramp (SPEC_TS section 13): kappa' = kappa (1 + 0.2 j / 3) per call, the reference at j = 3's multiplier.
function moments(K, p, kappa, kind = 0) {
  guard(K, p, kappa);
  const s = session(`sixteen_K${K}_p${p}_k${kappa}_kind${kind}`);
  const kap = (j) => (PLANT === 'P10' ? kappa * (1.0 + ((0.2 * j) / 3.0)) : PLANT === 'P7' ? 2.0 * kappa : kappa);
  const idx = [32, 64, 128].map((n) => {
    const t = table(K, 'tau', 3 * n);
    const at = {};
    const bd = {};
    for (let b = 0; b < 2; b++) for (let j = 0; j < 4; j++) { s.setup(t, p, kap(j), kind); at[`${j}${b}`] = s.c('ts_sixteen', j, b); if (kind === 0) bd[`${j}${b}`] = s.bound(); }
    return { n, t, at, bd };
  });
  const run = s.exec();
  const ex = (r, j, b) => s.f(r.at[`${j}${b}`]);
  const a = (j, b) => richardson2(idx.map((r) => SOURCE_SHARE * r.n * (ex(r, j, b) - ex(r, 3, 0)) / r.t.decays));
  const X = a(0, 0);
  let worst = 0; const line = [];
  for (let b = 0; b < 2; b++) for (let j = 3; j >= 0; j--) {
    const off = b + (3 - j) / 3;
    if (off === 0) continue;
    const r = a(j, b) / X;
    worst = Math.max(worst, Math.abs(r / off - 1));
    line.push(`${off.toFixed(4)}:${r.toFixed(7)}`);
  }
  const off1 = idx.map((r) => ex(r, 0, 0) === ex(r, 3, 1));
  const ratios = {};
  for (let b = 0; b < 2; b++) for (let j = 0; j < 4; j++) ratios[`${j}${b}`] = a(j, b) / X;
  // amendment 1 2b's carrying of the per-trace bound: f = SOURCE_SHARE n dTr / decays, A = 2 f_128 - f_64, the ratio to X
  let bnd = null;
  if (kind === 0) {
    const bt = (r, j, b) => s.b(r.bd[`${j}${b}`]).b1;
    const bA = (j, b) => { const f = idx.map((r) => SOURCE_SHARE * r.n * (bt(r, j, b) + bt(r, 3, 0)) / r.t.decays); return 2 * f[2] + f[1]; };
    const bX = bA(0, 0);
    const br = {};
    for (const k of Object.keys(ratios)) br[k] = (bA(+k[0], +k[1]) + Math.abs(ratios[k]) * bX) / Math.abs(X);
    const Y = Math.max(...idx.flatMap((r) => Object.values(r.bd).map((i) => s.b(i).Y)));
    bnd = { bX, br, Y };
  }
  return { X, worst, line, off1, run, ratios, bnd, replayOk: s.replayOk };
}
// FRAME-WORDS-1's A_phys(10|01): ts_word on edges_tau(n), n in 32, 64, 128; "10" is mask 1, "01" mask 2 (SPEC_TS section 2.5)
function aphys(K, p, kappa, kind = 0) {
  guard(K, p, kappa);
  const s = session(`words_K${K}_p${p}_k${kappa}_kind${kind}`);
  const idx = [32, 64, 128].map((n) => {
    const t = table(K, 'tau', n);
    s.setup(t, p, PLANT === 'P7' ? 2.0 * kappa : kappa, kind);
    const l = s.c('ts_word', 1), lb = kind === 0 ? s.bound() : null;
    const a = s.c('ts_word', 2), ab = kind === 0 ? s.bound() : null;
    return { n, t, l, a, lb, ab };
  });
  const run = s.exec();
  const A = richardson2(idx.map((r) => SOURCE_SHARE * r.n * (s.f(r.l) - s.f(r.a)) / r.t.decays));
  let bnd = null;
  if (kind === 0) {
    const f = idx.map((r) => SOURCE_SHARE * r.n * (s.b(r.lb).b1 + s.b(r.ab).b1) / r.t.decays);
    bnd = { bA: 2 * f[2] + f[1], Y: Math.max(...idx.flatMap((r) => [s.b(r.lb).Y, s.b(r.ab).Y])) };
  }
  return { A, run, bnd, replayOk: s.replayOk };
}
// the net per decay over FRAME_LADDER (one_read1_baryo excess_point): ts_net(ER, RE) = (2, 1) on edges_geo(n); f = n net;
// a_lim = 2 f(512) - f(256), its error |R(512) - R(256)|. P8 runs the p = 1 row with ts_params(0.5, ...) (SPEC_TS section 13).
function ladderNet(K, p, kappa, kinds) {
  guard(K, p === 1 && PLANT === 'P8' ? 1 : p, kappa);
  const s = session(`net_K${K}_p${p}_k${kappa}`);
  const pp = p === 1 && PLANT === 'P8' ? 0.5 : p;
  const rows = FRAME_LADDER.map((n) => {
    const t = table(K, 'geo', n);
    const at = {};
    let bd = null;
    for (const kind of kinds) { s.setup(t, pp, kappa, kind); at[kind] = s.c('ts_net', 2, 1); if (kind === 0) bd = s.bound(); }
    return { n, t, at, bd };
  });
  const run = s.exec();
  const out = {};
  for (const kind of kinds) {
    const net = rows.map((r) => s.f(r.at[kind]));
    const f = rows.map((r, i) => r.n * net[i]);
    out[kind] = { net, aLim: 2 * f[5] - f[4], err: Math.abs((2 * f[5] - f[4]) - (2 * f[4] - f[3])) };
  }
  let bnd = null;
  if (kinds.includes(0)) {
    // per rung: (b_lepton + b_antilepton) / decays; carried through a_lim = 2 f(512) - f(256), f = n net
    const bnet = rows.map((r) => { const q = s.b(r.bd); return (q.b1 + q.b2) / r.t.decays; });
    bnd = { bnet, bLim: 2 * rows[5].n * bnet[5] + rows[4].n * bnet[4], Y: Math.max(...rows.map((r) => s.b(r.bd).Y)) };
  }
  return { out, run, bnd, replayOk: s.replayOk };
}
// A4 and A5 (frame_derive): edges_tau(64), forward, flat and reversed tables, ts_net(ER, RE) at kind 0
function a45(K, p, kappa) {
  guard(K, p, kappa);
  const s = session(`a45_K${K}`);
  const at = {};
  for (const v of ['plain', 'flat', 'reversed']) { s.setup(table(K, 'tau', 64, v), p, kappa, 0); at[v] = s.c('ts_net', 2, 1); }
  const run = s.exec();
  return { fwd: s.f(at.plain), flat: s.f(at.flat), rev: s.f(at.reversed), run };
}

// an operator-form row is printed only when every session it reads passed its replay check (kernel engine); in the referee engine
// there is no replay to pass (replayOk null)
const opRefused = (...xs) => xs.some((x) => x.replayOk === false);
function opLine(r) {
  if (r.replayOk === false) return 'REFUSED, the replay check has not passed (ONE_READ1_AMEND5.md item 5)';
  let wq = 0, at = 0;
  r.out[1].net.forEach((x, i) => { const q = Math.abs(x - r.out[0].net[i]) / r.bnd.bnet[i]; if (q > wq) { wq = q; at = i; } });
  return `Y ${e(r.bnd.Y)}; largest |op - kind 0| / bar ${e(wq)} at n ${FRAME_LADDER[at]} (|d| ${e(Math.abs(r.out[1].net[at] - r.out[0].net[at]))}, bar ${e(r.bnd.bnet[at])}) | bar ${BAR.op.cite} | ${verdict(wq <= 1)}`;
}
// ------------------------------------------------------------------------------------------------ run and print, in the stake's order
const OUT = [];
// ONE-READ-1 amendment 5, item 6: rows are held until every session's replay check has passed; then printed and written
const say = (t = '') => { OUT.push(t); };
const J = { kernel_sha256: KDIGEST, mode: STAKED ? 'staked' : 'dry', engine: KERNEL ? 'kernel' : 'referee (Ts, kernel mode)', plant: PLANT ?? null, lead_word: LEAD_WORD ?? null, rows: {}, runs: [], unbuilt: [] };
const want = (id) => !ONLY || ONLY.has(id);
const e = (x) => (x === null || x === undefined ? 'n/a' : x === 0 ? '0' : Math.abs(x) < 1e-3 || Math.abs(x) >= 1e4 ? x.toExponential(6) : x.toPrecision(10));
const verdict = (ok) => (STAKED ? (ok ? 'PASS' : 'FAIL') : 'dry: not judged');
const note = (r) => J.runs.push(r);
say(`=== ONE-READ-1 on TS, engine ${J.engine}, mode ${STAKED ? 'STAKED, lead word: ' + LEAD_WORD : 'DRY: off the stake\'s grid; no stake row is read; values are not stake rows'}${PLANT ? ', plant ' + PLANT : ''}`);
say(`kernel: ${KERNEL ? 'sha256 ' + KDIGEST : 'none (the referee engine)'}; TS's bound digest: ${TS_DIGEST ?? "none, TS's letter is not committed"} (ONE_READ1_AMEND5.md item 3)`);

if (want('G2')) {
  const { K, p, kappa } = PTS.g2;
  const m0 = moments(K, p, kappa, 0), m1 = moments(K, p, kappa, 1);
  const w0 = aphys(K, p, kappa, 0), w1 = aphys(K, p, kappa, 1);
  note(m0.run); note(m1.run); note(w0.run); note(w1.run);
  say(`G2 (${ST} section 6), K ${e(K)}, p ${p}, kappa ${kappa}, FRAME-SIXTEEN-1's rungs 32, 64, 128 (edges_tau(3n))`);
  say(`  kind 0: unit X ${e(m0.X)}; excess/unit by offset ${m0.line.join(' ')}; worst departure ${(100 * m0.worst).toFixed(4)} % | bar ${BAR.g2_moments.cite} | ${verdict(m0.worst < BAR.g2_moments.v)}`);
  say(`  offset 1, ts_sixteen(0, 0) against (3, 1), bit for bit on each rung: ${m0.off1.join(', ')} | bar ${BAR.g2_off1.cite} | ${verdict(m0.off1.every(Boolean))}`);
  say(`  A_phys(10|01) (FRAME-WORDS-1's rungs edges_tau(32, 64, 128)) ${e(w0.A)} | bar ${BAR.g2_aphys.cite} | ${verdict(Math.abs(w0.A / BAR.g2_aphys.banked - 1) < BAR.g2_aphys.v)}`);
  if (opRefused(m0, m1, w0, w1)) say(`G2-op: REFUSED, a session's replay check has not passed (ONE_READ1_AMEND5.md item 5)`);
  else {
    let wr = 0, wk = '';
    for (const k of Object.keys(m0.ratios)) { if (k === '00') continue; const q = Math.abs(m1.ratios[k] - m0.ratios[k]) / m0.bnd.br[k]; if (q > wr) { wr = q; wk = k; } }
    const dX = Math.abs(m1.X - m0.X), dA = Math.abs(w1.A - w0.A);
    say(`G2-op (${A1} 2b), kind 1 against kind 0: Y ${e(m0.bnd.Y)}; unit X: |dX| ${e(dX)}, bar ${e(m0.bnd.bX)}; the seven ratios: largest |dr|/bar ${e(wr)} (moment ${wk}); Y (words) ${e(w0.bnd.Y)}; A_phys: |dA| ${e(dA)}, bar ${e(w0.bnd.bA)} | bar ${BAR.op.cite} | ${verdict(dX <= m0.bnd.bX && wr <= 1 && dA <= w0.bnd.bA)}`);
  }
  J.rows.G2 = { K, p, kappa, kind0: { X: m0.X, worst: m0.worst, off1: m0.off1, A: w0.A }, kind1: { X: m1.X, worst: m1.worst, A: w1.A } };
}
if (want('G3')) {
  say(`G3 (${ST} section 6)`);
  say(`  the CPT identity | ${BAR.g3_cpt.cite}`);
  let worstRel = [0, 0];
  for (const [K, p, kappa] of PTS.g3dil) {
    const r = ladderNet(K, p, kappa, [0, 1, 3, 4]);
    note(r.run);
    r.out[0].net.forEach((n0, i) => { for (const [k, kk] of [[3, 0], [4, 1]]) worstRel[kk] = Math.max(worstRel[kk], Math.abs((r.out[k].net[i] - n0) / n0)); });
    say(`  K ${K}, p ${p}, kappa ${kappa}: nets per decay over FRAME_LADDER, kind 0 ${r.out[0].net.map(e).join(', ')}`);
    say(`  G3-op: ${opLine(r)}`);
    J.rows[`G3 ${K} ${p} ${kappa}`] = r.out;
  }
  say(`  the dilated net against kind 0 (sector_walk's arithmetic): largest relative, kind 3 (the record's dilation) ${e(worstRel[0])}, kind 4 (the shared dilation) ${e(worstRel[1])} | bar ${BAR.g3_dil.cite}; the stake's amendments do not name the kind; read here on kind 4, the shared path | ${verdict(worstRel[1] < BAR.g3_dil.v)}`);
  const { K, p, kappa } = PTS.a45;
  const a = a45(K, p, kappa);
  note(a.run);
  say(`  A4 (K ${e(K)}, edges_tau(64), flat, p ${p}, kappa ${kappa}): net ${e(a.flat)} | bar ${BAR.g3_a4.cite} | ${verdict(a.flat === 0)}`);
  say(`  A5: reversed ${e(a.rev)}, forward ${e(a.fwd)} | bar ${BAR.g3_a5.cite} | ${verdict(Math.abs(a.rev / BAR.g3_a5.rev - 1) < BAR.g3_a5.v && Math.abs(a.fwd / BAR.g3_a5.fwd - 1) < BAR.g3_a5.v)}`);
  J.rows.A45 = a;
}
if (want('G6c')) {
  say(`G6 (c) (${ST} section 6) | ${BAR.g3_cpt.cite}. P1 (t_odd = 0.3 on kinds 3 and 4) is a TS parameter; the identity it breaks is the referee's`);
}
if (want('G7')) {
  let nz0 = 0, worst1 = 0, cases = 0, wq = 0, yG7 = 0, refusedOp = false;
  for (const [K, p, kappa] of PTS.edges) {
    const r = ladderNet(K, p, kappa, [0, 1]);
    note(r.run);
    refusedOp ||= r.replayOk === false;
    yG7 = Math.max(yG7, r.bnd.Y);
    r.out[1].net.forEach((x, i) => { wq = Math.max(wq, Math.abs(x - r.out[0].net[i]) / r.bnd.bnet[i]); });
    cases += r.out[0].net.length;
    nz0 += r.out[0].net.filter((x) => x !== 0).length;
    worst1 = Math.max(worst1, ...r.out[1].net.map(Math.abs));
  }
  say(`G7's p edges (${ST} section 6), ${cases} cases${PLANT === 'P8' ? ' (plant P8: the p = 1 rows read with ts_params(0.5, ...))' : ''}: kind 0 nonzero in ${nz0} | bar ${BAR.g7_edges.cite} | ${verdict(nz0 === 0)}`);
  say(refusedOp ? `G7-op: REFUSED, a session's replay check has not passed (ONE_READ1_AMEND5.md item 5)` : `G7-op: Y up to ${e(yG7)}; kind 1 largest |net per decay| ${e(worst1)}; largest |op - kind 0| / bar per case ${e(wq)} | bar ${BAR.op.cite} | ${verdict(wq <= 1)}`);
  J.rows.G7 = { cases, nz0, worst1 };
}
if (want('R1')) {
  say(`R1 (${ST} section 7), K ${e(PTS.r1K)}, at every floor-2 point`);
  for (const [p, kappa] of PTS.r1) {
    const m = moments(PTS.r1K, p, kappa, 0);
    note(m.run);
    say(`  p ${p}, kappa ${kappa}: X ${e(m.X)}; worst departure ${(100 * m.worst).toFixed(4)} % | bar ${BAR.r1.cite} | ${STAKED ? (m.worst < BAR.r1.v && Math.abs(m.X) > BAR.r1.x ? 'holds' : 'CLASS-BROKEN fires') : 'dry'}`);
    J.rows[`R1 ${p} ${kappa}`] = { X: m.X, worst: m.worst };
  }
}
if (want('S8')) {
  say(`Section 8 (${BAR.s8.cite})`);
  for (const [K, p, kappa] of PTS.s8) {
    const r = ladderNet(K, p, kappa, [0, 1, 4]);
    note(r.run);
    say(`  K ${K}, p ${p}, kappa ${kappa}: a_lim kind 0 ${e(r.out[0].aLim)} (err ${e(r.out[0].err)}); operator (kind 1) ${e(r.out[1].aLim)} (${r.replayOk === false ? 'REFUSED: replay not passed' : `|d| ${e(Math.abs(r.out[1].aLim - r.out[0].aLim))}, bound ${e(r.bnd.bLim)}, Y ${e(r.bnd.Y)}`}); dilated (kind 4) ${e(r.out[4].aLim)}`);
    J.rows[`S8 ${K} ${p} ${kappa}`] = r.out;
  }
  say(`  floor 2's unit X: R1's X above, at each (p, kappa)`);
}

let ok = true;
for (const r of J.runs) { ok &&= r.ok; }
const base = STAKED ? 'tier_ts' : KERNEL ? 'host_ts_kernel_dry' : 'host_ts_dry';
if (!ok) {
  const bad = J.runs.filter((r) => !r.ok);
  const t = [`=== ONE-READ-1 on TS: STOPPED by the replay check before any row was printed (ONE_READ1_AMEND5.md item 6); nothing computed is a row${PLANT ? ', plant ' + PLANT : ''}`,
    `kernel: ${KERNEL ? 'sha256 ' + KDIGEST : 'none'}`, ...bad.map((r) => `  ${r.name ?? '?'}: ${r.out}`)];
  writeFileSync(join(outDir, base + (PLANT ? '_' + PLANT : '') + '_STOP.txt'), t.join('\n') + '\n');
  console.log(t.join('\n'));
  process.exit(1);
}
say(`=== the calls on TS's referee`);
say(`  ${J.runs.length} sessions; ${J.runs.map((r) => r.out).join('; ')}`);
say(`calls: ${ok ? 'every call accepted (ts_refusals 0 in every session)' + (KERNEL ? ', every return equal to the referee\'s bit for bit' : '') : 'a call refused, or a return differs from the referee'}`);
const tabs = Object.values(tables).map((t) => `${t.name} m ${t.m} fnv ${t.fnv}`);
say(`tables (the frozen Ticks::new, Table::to_bytes): ${tabs.join('; ')}`);
J.tables = tables;
for (const l of OUT) console.log(l);
writeFileSync(join(outDir, base + (PLANT ? '_' + PLANT : '') + '.txt'), OUT.join('\n') + '\n');
writeFileSync(join(outDir, base + (PLANT ? '_' + PLANT : '') + '.json'), JSON.stringify(J, null, 1) + '\n');
process.exit(ok ? 0 : 1);
