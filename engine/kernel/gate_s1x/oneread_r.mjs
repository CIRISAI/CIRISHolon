// ONE-READ-1's host on lane R (conformance/omega/one_read1/RUN_PLAN.md, section 6), against SPEC_S1X amendments 2 to 6: lane R's
// letter (a) at 7123266b; amendment 5's sxr_kread (its kernel half at 2135a4e6, c71871ba, ef961e52); amendment 6's sxr_axis
// (frozen at 845d1195, its build owed).
//
// The stake's rows read on lane R, in the stake's order, each printed with its bar and the bar's citation (the stake
// conformance/omega/ONE_READ1_STAKE.md and its amendments 2, 3 and 4; no bar is taken from a number a run printed):
//   G4 (AS1 at L = 12, place 0, d = +3: (Gamma, 0, 0) on every mode, Gamma_1, the untouched classes), G4-op (sxr_kread), G6 (d),
//   section 7's floor 4 class sweep (four axes x four widths), section 8's campaign 131 (i) the width ramp, (ii) the turned axis
//   and its control, (iii) the plane's speed d.
// Per class state and width: VEC <- psi_lc, sxr_pure; per beat [sxr_axis(n_t)], sxr_read(0, sigma2_t, h_t) or
// sxr_kread(sigma2_t, c0, s1), sxr_walk(), sxr_fid(); then `fit` (the frozen rate_fit over beats 64 to 512 and amendment 2 (d2)'s
// e_G, done by the referee on the returned fidelities). Gamma = (4 G(h/2) - G(h)) / h. Every state, sigma2, weight and turned axis
// is bits from the referee (oneread_r_ref prep, weights; amendment 6 section 2: the host never forms one).
//
// Engines.
//   kernel (the default; kernel/kernel.wasm or --kernel <wasm>): every call on a fresh instance per session, logged with its
//     return, then replayed on lane R's referee (ApiR, kernel mode) by `oneread_r_ref run --check`, bit for bit.
//   --referee: the same call sequence executed on ApiR only.
//   --dry (the default): amendments 5's and 6's off-point (L = 9, V-C, place 1, d = +1, h = 3/512, the diagonal axis, the first
//     three modes off the cone; the sweep's axes (0.6, 0, 0.8) and (2, 2, 1)/3 at h in {3/512, 5/512}; the ramp at eta = 0.3; the
//     turn at eps = 3e-3 about (1, 2, -3)/sqrt 14 and (2, 1, 0)/sqrt 5; d in {0, +1}). The values printed are not stake rows and
//     no bar is applied to them.
//   --staked: the stake's points. Refused (exit 3) without --lead-word naming the lead's ruling that the lane is certified for them.
// Campaign 131 (ii) calls sxr_axis, which neither the kernel nor ApiR has until amendment 6 is built: it runs only when the kernel
// exports sxr_axis and the referee takes it; otherwise it is printed as unbuilt.
//
// usage: node oneread_r.mjs --ref <oneread_r_ref binary> [--dry | --staked --lead-word <text>] [--kernel <wasm> | --referee]
//        [--only G4,G4op,F4,C131] [--modes N] [--chunk M] [--logs <dir>] [--out <record dir>]
//        [--resume] [--tmp <dir>] [--verify-sessions <lo>-<hi>]
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const STAKED = argv.includes('--staked');
const LEAD_WORD = opt('--lead-word');
if (STAKED && !LEAD_WORD) {
  console.error('oneread_r: --staked reads the stake\'s points; refused without --lead-word naming the lead\'s ruling that lane R is certified for these rows');
  process.exit(3);
}
const REF = opt('--ref');
if (!REF) { console.error('oneread_r: --ref <oneread_r_ref binary> is required'); process.exit(2); }
const REFEREE_ONLY = argv.includes('--referee');
const WASM = REFEREE_ONLY ? null : opt('--kernel', join(here, '..', 'kernel.wasm'));
const ONLY = opt('--only') ? new Set(opt('--only').split(',')) : null;
const CHUNK = +opt('--chunk', '8');
const RESUME = argv.includes('--resume');
const VERIFY_ARG = opt('--verify-sessions');
const VERIFY = VERIFY_ARG ? (() => { const m = /^(\d+)-(\d+)$/.exec(VERIFY_ARG); if (!m) { console.error('oneread_r: --verify-sessions expects <lo>-<hi>'); process.exit(2); } return { lo: +m[1], hi: +m[2], verified: 0 }; })() : null;
const logDir = opt('--logs', join(here, '..', 'build', 'oneread_r_logs'));
const outDir = opt('--out', join(here, '../../../conformance/omega/one_read1'));
const tmpDir = opt('--tmp', logDir);
for (const d of [logDir, outDir, tmpDir]) mkdirSync(d, { recursive: true });
// ONE-READ-1 amendment 5, item 3: lane R's rows on lane R's own certified kernel, bound by sha256. The rows that need nothing past
// SPEC_S1X amendment 5 on its letter's kernel (a6237fef); campaign 131 (ii) on amendment 6's letter's (dc3ee788), bound in
// one_read1/LETTERS.md. Any other digest is refused before any call (exit 4).
const LANE_R_A5 = '7a6214de8c4accbfddfb90930a930ce4e3977d5f864faac030c981bd49f1cf6c';
const LANE_R_A6 = 'c2e47b50e4a8f8f1c08c69c3264b9803445fe1c45b1aa3f4a334fd6d08bb1502'; // SPEC_S1X amendment 6's letter, dc3ee788 (one_read1/LETTERS.md)
const KDIGEST = WASM ? createHash('sha256').update(readFileSync(WASM)).digest('hex') : null;
if (WASM && KDIGEST !== LANE_R_A5 && KDIGEST !== LANE_R_A6) {
  console.error(`oneread_r: kernel ${WASM} has sha256 ${KDIGEST}; lane R's certified kernel is ${LANE_R_A5} (SPEC_S1X amendment 5's letter, a6237fef)${LANE_R_A6 ? ' or ' + LANE_R_A6 : ''}; refused (ONE-READ-1 amendment 5, item 3)`);
  process.exit(4);
}
const MOD = WASM ? new WebAssembly.Module(readFileSync(WASM)) : null;
const KEXP = MOD ? new Set(WebAssembly.Module.exports(MOD).map((e) => e.name)) : new Set();
if (MOD) for (const fn of ['sxr_subs', 'sxr_block', 'sxr_pure', 'sxr_walk', 'sxr_read', 'sxr_kread', 'sxr_fid', 'sx_refusals']) if (!KEXP.has(fn)) throw new Error(`the kernel has no ${fn}`);
// (ii) only on amendment 6's letter's kernel (item 3); the rows that need nothing past amendment 5 only on amendment 5's
const HAVE_AXIS = MOD ? KEXP.has('sxr_axis') && LANE_R_A6 !== null && KDIGEST === LANE_R_A6 : false;
const ON_A5 = !MOD || KDIGEST === LANE_R_A5;

const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const hex = (x) => '0x' + f64bits(x).toString(16).padStart(16, '0');
const fromHex = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(s), true); return d.getFloat64(0, true); };
const ref = (args) => execFileSync(REF, args, { encoding: 'utf8', maxBuffer: 1 << 30 });

// ------------------------------------------------------------------------------------------------ the citations and bars
const ST = 'ONE_READ1_STAKE.md', A2 = 'ONE_READ1_AMEND2.md', A3 = 'ONE_READ1_AMEND3.md', A4 = 'ONE_READ1_AMEND4.md';
const EPS = 2 ** -52;
const BAR = {
  zeroRef: { v: 3.543e-13, cite: `${ST} section 6, G4: the other two classes at most 3.543e-13 (the referee's bar)` },
  zR: { f: (n, h) => (5 * n * EPS) / h, cite: `${A3}: on the kernel, |Gamma| <= z_R = 5 n eps / h, n = 4L, eps = 2^-52` },
  g4: { v: 5e-8, banked: 1.194707e-1, cite: `${ST} section 6, G4: (Gamma, 0, 0) on 1296 of 1296 modes; Gamma_1 = 1.194707e-1 within 5e-8 absolute` },
  g4op: { cite: `${A2} (d2): G4-op Gamma_1 against the instrument's within e_first = (4 e_G(h/2) + e_G(h)) / h, against the banked 1.194707e-1 within e_first + 5e-8; the count (Gamma, 0, 0) as G4` },
  g6d: { cite: `${ST} section 6, G6 (d): the two untouched classes of floor 4 (T1, T2) at the record's read, at most 3.543e-13; on the kernel z_R (${A3})` },
  f4: { cite: `${ST} section 7: floor 4's class (four axes x four widths at L = 12, place 0, d = +3); rank one on three copies, a theorem (MOVING-READ-1 T1, T2), read by G6 (d)'s bar at each point` },
  c131: { cite: `${ST} section 8, campaign 131 (reported, no outcome staked); ${A4} item 2: T_b = 512, the turn about (1, -1, 0)/sqrt 2, the control about (1, 1, -2)/sqrt 6 at 1e-2, which fails if an untouched class reads above 3.543e-13 on the referee (z_R on the kernel) on any mode` },
};

// ------------------------------------------------------------------------------------------------ points
const R2 = Math.SQRT1_2, R3 = 1 / Math.sqrt(3), R6 = 1 / Math.sqrt(6), R14 = 1 / Math.sqrt(14), R5 = 1 / Math.sqrt(5);
const DIAG = [R3, R3, R3];
const PT = STAKED
  ? {
      base: { l: 12, place: 0, d: 3, axis: DIAG, h: 2 / 512, modes: +opt('--modes', '0') },
      sweep: { axes: [DIAG, [0, 0, 1], [R2, R2, 0], [1 / 3, 2 / 3, 2 / 3]], hs: [1 / 512, 2 / 512, 4 / 512, 16 / 512] },
      etas: [0.1, 0.5], turns: [[1e-3, [R2, -R2, 0], 'turn'], [1e-2, [R2, -R2, 0], 'turn'], [1e-2, [R6, R6, -2 * R6], 'control']], ds: [0, 2],
    }
  : {
      base: { l: 9, place: 1, d: 1, axis: DIAG, h: 3 / 512, modes: +opt('--modes', '3') },
      sweep: { axes: [[0.6, 0, 0.8], [2 / 3, 2 / 3, 1 / 3]], hs: [3 / 512, 5 / 512] },
      etas: [0.3], turns: [[3e-3, [R14, 2 * R14, -3 * R14], 'w_A'], [3e-3, [2 * R5, R5, 0], 'w_B']], ds: [0, 1],
    };
// in --dry no call is at ONE-READ-1's staked point; the referee's prep refuses it as well (exit 3)
function guard(p) {
  if (!STAKED && p.l === 12 && p.place === 0) throw new Error('a staked point refused in --dry');
}

// ------------------------------------------------------------------------------------------------ the referee's inputs
let prepKey = null, prepVal = null;
function prep(p, eps = 0, w = null) {
  guard(p);
  const key = JSON.stringify([p.l, p.place, p.d, p.axis, p.modes, eps, w]);
  if (key === prepKey) return prepVal;
  prepKey = null; prepVal = null;
  const args = ['prep', '--l', String(p.l), '--place', String(p.place), '--d', String(p.d), '--axis', p.axis.join(','), '--modes', String(p.modes)];
  if (eps) args.push('--eps', String(eps), '--turn', w.join(','));
  if (STAKED) args.push('--staked');
  prepVal = JSON.parse(ref(args));
  prepKey = key;
  return prepVal;
}
const weights = {};
function wts(h) {
  const k = hex(h);
  return (weights[k] ??= JSON.parse(ref(['weights', '--h', k])));
}

// ------------------------------------------------------------------------------------------------ the engine: a session of calls
// lane R's slot (SPEC_S1X amendment 2, section 3): HR = 0x1FC0000; SUBS at HR + 0x100, VEC at HR + 0x3000
const HR = 0x1FC0000;
// Detach a substring from V8's parent string (prevents SlicedString from retaining megabyte stdout buffers across sessions).
const detach = (s) => Buffer.from(s, 'utf8').toString('utf8');
const runsFile = join(tmpDir, `${STAKED ? 'tier_R' : 'host_r_dry'}_runs_${process.pid}.jsonl`);
if (!VERIFY) writeFileSync(runsFile, '');
let runCount = 0, runCalls = 0, runDiffer = 0, runRefused = 0, runAllOk = true;
const badRuns = [];
function recordRun(r) {
  appendFileSync(runsFile, JSON.stringify(r) + '\n');
  runCount++;
  runCalls += r.calls;
  if (r.differ !== null) runDiffer += r.differ;
  runRefused += r.refused;
  if (!r.ok) { runAllOk = false; badRuns.push(r); }
}
function stop(r) {
  const base = STAKED ? 'tier_R' : 'host_r_dry';
  const t = [`=== ONE-READ-1 on lane R: STOPPED by the replay check before any row was printed (ONE_READ1_AMEND5.md item 6); nothing computed is a row`,
    `kernel sha256 ${KDIGEST}; session ${r.name}: ${r.calls} calls, refused ${r.refused}, returns differing ${r.differ}; log sha256 ${r.sha256}`, ...r.tail];
  console.log(t.join('\n'));
  writeFileSync(join(outDir, base + '_STOP.txt'), t.join('\n') + '\n');
  process.exit(1);
}
let SEQ = 0;
class Session {
  constructor(sname, tryResume) {
    this.name = sname;
    this.resuming = tryResume && MOD !== null && existsSync(join(logDir, this.name + '.log.gz'));
    this.lines = [];
    this.fits = new Map();
    this.K = (MOD && !this.resuming) ? new WebAssembly.Instance(MOD, {}).exports : null;
  }
  put(addr, words) { const d = new DataView(this.K.memory.buffer); words.forEach((w, i) => d.setBigUint64(addr + 8 * i, BigInt(w), true)); }
  // one call: written to the log; on the kernel, executed now and its return logged beside it
  c(line, kfn) {
    const i = this.lines.length;
    if (this.K && kfn) { const r = kfn(this.K); this.lines.push(`${line} = ${r}`); } else this.lines.push(line);
    return i;
  }
  subs(P) { return this.c(`subs ${P.subs.length} ${P.subs.flat().join(' ')}`, (K) => { this.put(HR + 0x100, P.subs.flat()); return K.sxr_subs(P.subs.length); }); }
  block(P, k) { return this.c(`block ${P.l} ${k.join(' ')} ${P.place} ${P.axis.join(' ')}`, (K) => K.sxr_block(P.l, fromHex(k[0]), fromHex(k[1]), fromHex(k[2]), P.place, fromHex(P.axis[0]), fromHex(P.axis[1]), fromHex(P.axis[2]))); }
  vec(psi) { return this.c(`vec ${psi.join(' ')}`, (K) => { this.put(HR + 0x3000, psi); return '-'; }); }
  pure() { return this.c('pure', (K) => K.sxr_pure()); }
  read(s2, h) { return this.c(`read 0 ${s2} ${hex(h)}`, (K) => K.sxr_read(0, s2, h)); }
  kread(s2, w, h) { return this.c(`kread ${s2} ${w.c0} ${w.s1} ${hex(h)}`, (K) => K.sxr_kread(s2, fromHex(w.c0), fromHex(w.s1))); }
  axis(n) { return this.c(`axis ${n.join(' ')}`, (K) => K.sxr_axis(fromHex(n[0]), fromHex(n[1]), fromHex(n[2]))); }
  walk() { return this.c('walk', (K) => K.sxr_walk()); }
  fid() { return this.c('fid', (K) => hex(K.sxr_fid())); }
  fit() { return this.c('fit', null); }
  verifyAgainstDisk() {
    this.c('refusals', (K) => K.sx_refusals());
    const freshBuf = Buffer.from(this.lines.join('\n') + '\n', 'utf8');
    this.lines = null;
    this.K = null;
    const gzPath = join(logDir, this.name + '.log.gz');
    const rawPath = join(logDir, this.name + '.log');
    let diskBuf, src;
    if (existsSync(gzPath)) { diskBuf = gunzipSync(readFileSync(gzPath)); src = this.name + '.log.gz'; }
    else if (existsSync(rawPath)) { diskBuf = readFileSync(rawPath); src = this.name + '.log'; }
    else throw new Error(`verify ${this.name}: neither ${gzPath} nor ${rawPath} exists`);
    const freshSha = createHash('sha256').update(freshBuf).digest('hex');
    const diskSha = createHash('sha256').update(diskBuf).digest('hex');
    const match = Buffer.compare(freshBuf, diskBuf) === 0;
    process.stderr.write(`verify ${this.name}: fresh ${freshBuf.length} B sha256 ${freshSha} vs ${src} ${diskBuf.length} B sha256 ${diskSha} -> ${match ? 'MATCH' : 'MISMATCH'}\n`);
    if (!match) {
      let off = 0;
      const lim = Math.min(freshBuf.length, diskBuf.length);
      while (off < lim && freshBuf[off] === diskBuf[off]) off++;
      console.error(`verify ${this.name}: FIRST BYTE MISMATCH at offset ${off}`);
      process.exit(1);
    }
    return { name: this.name, bytes: freshBuf.length, sha256: freshSha, src };
  }
  exec() {
    this.c('refusals', (K) => K.sx_refusals());
    const nCalls = this.lines.length;
    const isKernel = MOD !== null;
    let replayPath, sha256, cleanupTmp = false;
    if (this.resuming) {
      const gzPath = join(logDir, this.name + '.log.gz');
      const raw = gunzipSync(readFileSync(gzPath));
      sha256 = createHash('sha256').update(raw).digest('hex');
      const text = raw.toString('utf8');
      const diskLines = text.endsWith('\n') ? text.slice(0, -1).split('\n') : text.split('\n');
      if (diskLines.length !== nCalls) {
        throw new Error(`resume ${this.name}: disk log has ${diskLines.length} lines, expected ${nCalls}`);
      }
      for (let i = 0; i < nCalls; i++) {
        const dl = diskLines[i];
        const eq = dl.indexOf(' = ');
        const lhs = eq >= 0 ? dl.slice(0, eq) : dl;
        if (lhs !== this.lines[i]) {
          throw new Error(`resume ${this.name}: call ${i + 1} mismatch: disk "${lhs.slice(0, 60)}" vs expected "${this.lines[i].slice(0, 60)}"`);
        }
        if (this.lines[i] !== 'fit' && eq < 0) {
          throw new Error(`resume ${this.name}: call ${i + 1} missing kernel return in disk log`);
        }
      }
      this.lines = null;
      replayPath = join(tmpDir, this.name + '.resume.log');
      writeFileSync(replayPath, raw);
      cleanupTmp = true;
    } else {
      const path = join(logDir, this.name + '.log');
      const raw = Buffer.from(this.lines.join('\n') + '\n', 'utf8');
      this.lines = null;
      this.K = null;
      sha256 = createHash('sha256').update(raw).digest('hex');
      writeFileSync(path, raw);
      replayPath = path;
    }
    let out, ok = true;
    try {
      out = ref(['run', '--log', replayPath, '--check']);
    } catch (e) {
      out = String(e.stdout ?? '');
      ok = false;
    } finally {
      if (cleanupTmp && existsSync(replayPath)) unlinkSync(replayPath);
    }
    const tail = [];
    let resIdx = 0;
    let lastVal = '';
    const trimmed = out.trim();
    let pos = 0;
    while (pos <= trimmed.length) {
      const nl = trimmed.indexOf('\n', pos);
      const end = nl === -1 ? trimmed.length : nl;
      const line = trimmed.slice(pos, end);
      if (line.startsWith('replay:') || line.startsWith('  call')) {
        tail.push(detach(line));
      } else if (line.length > 0) {
        const eq = line.indexOf(' = ');
        const val = eq >= 0 ? line.slice(eq + 3) : line;
        if (line.startsWith('fit = ')) {
          const sp = val.indexOf(' ');
          this.fits.set(resIdx, { g: fromHex(val.slice(0, sp)), eg: fromHex(val.slice(sp + 1)) });
        }
        if (resIdx === nCalls - 1) lastVal = detach(val);
        resIdx++;
      }
      if (nl === -1) break;
      pos = nl + 1;
    }
    out = null;
    if (resIdx !== nCalls) throw new Error(`${this.name}: the referee returned ${resIdx} of ${nCalls}`);
    const refused = Number(lastVal);
    const differ = isKernel ? +(/; (\d+) returns differ/.exec(tail[0] ?? '') ?? [0, -1])[1] : 0;
    ok &&= refused === 0 && differ === 0;
    if (!this.resuming) {
      const raw = readFileSync(replayPath);
      writeFileSync(replayPath + '.gz', gzipSync(raw, { level: 9 }));
      unlinkSync(replayPath);
    }
    const r = { name: this.name, calls: nCalls, refused, differ: isKernel ? differ : null, ok, tail, log: this.name + '.log', sha256 };
    process.stderr.write(`session ${r.name}: ${r.calls} calls, refused ${refused}, differ ${r.differ}, sha256 ${sha256}${this.resuming ? ' (resumed)' : ''}\n`);
    // ONE-READ-1 amendment 5, item 6: a return differing in any bit, or a refusal, stops the read before any row is printed
    if (!ok) stop(r);
    return r;
  }
  fitOf(i) {
    const v = this.fits.get(i);
    if (!v) throw new Error(`${this.name}: missing fit result at call ${i}`);
    return v;
  }
}

// one point's class rates: per mode, per class, Gamma = (4 G(h/2) - G(h)) / h through the read (`kread`: false) or sxr_kread;
// the width per beat `hOf(hh, b)`, the axis per beat from P.axes when given
function rates(P, h, { kread = false, hOf = (hh) => hh, label }) {
  const out = [];
  for (let m0 = 0; m0 < P.modes.length; m0 += CHUNK) {
    const seq = ++SEQ;
    const sname = `${String(seq).padStart(4, '0')}_${label}`;
    if (VERIFY) {
      if (seq < VERIFY.lo) continue;
      if (seq > VERIFY.hi) {
        console.log(`verify ${VERIFY.lo}..${VERIFY.hi}: ${VERIFY.verified} sessions matched bit for bit`);
        process.exit(0);
      }
    }
    const s = new Session(sname, RESUME && !VERIFY);
    s.subs(P);
    const at = [];
    for (const md of P.modes.slice(m0, m0 + CHUNK)) {
      s.block(P, md.k);
      const cls = [];
      for (let lc = 0; lc < 3; lc++) {
        const fits = [];
        for (const hh of [h, h / 2]) {
          s.vec(md.psi[lc]);
          s.pure();
          for (let b = 0; b < 512; b++) {
            const hb = hOf(hh, b);
            if (P.axes) s.axis(P.axes[b]);
            if (kread) s.kread(P.sigma2[b], wts(hb), hb); else s.read(P.sigma2[b], hb);
            s.walk();
            s.fid();
          }
          fits.push(s.fit());
        }
        cls.push(fits);
      }
      at.push(cls);
    }
    if (VERIFY) {
      s.verifyAgainstDisk();
      VERIFY.verified++;
      if (seq === VERIFY.hi) {
        console.log(`verify ${VERIFY.lo}..${VERIFY.hi}: ${VERIFY.verified} sessions matched bit for bit`);
        process.exit(0);
      }
      continue;
    }
    const r = s.exec();
    recordRun(r);
    for (const cls of at) out.push(cls.map(([i1, i2]) => { const a = s.fitOf(i1), b = s.fitOf(i2); return { G: (4 * b.g - a.g) / h, ef: (4 * b.eg + a.eg) / h }; }));
    s.fits.clear();
  }
  return { out };
}
const zeroBar = (P, h) => (MOD ? BAR.zR.f(P.n, h) : BAR.zeroRef.v);
function classCount(rs, rc, z) {
  let n1 = 0, gmin = Infinity, gmax = 0, zmax = 0;
  for (const r of rs) {
    const o = [0, 1, 2].filter((c) => c !== rc).map((c) => r[c].G);
    if (r[rc].G > z && o.every((x) => Math.abs(x) <= z) && Math.abs(o[0] - o[1]) <= z) n1++;
    gmin = Math.min(gmin, r[rc].G); gmax = Math.max(gmax, r[rc].G); zmax = Math.max(zmax, ...o.map(Math.abs));
  }
  return { n1, gmin, gmax, zmax };
}
function perClass(rs, z) {
  return [0, 1, 2].map((c) => ({
    lo: Math.min(...rs.map((r) => Math.abs(r[c].G))), hi: Math.max(...rs.map((r) => Math.abs(r[c].G))),
    alone: rs.filter((r) => Math.abs(r[c].G) > z && [0, 1, 2].filter((x) => x !== c).every((x) => Math.abs(r[x].G) <= z)).length,
  }));
}

// ------------------------------------------------------------------------------------------------ run and print, in the stake's order
const OUT = [];
// rows are held until every session's replay has passed (amendment 5, item 6); a stop prints no row
const say = (t = '') => { OUT.push(t); };
const J = { kernel_sha256: KDIGEST, mode: STAKED ? 'staked' : 'dry', engine: MOD ? 'kernel, replayed on ApiR (kernel mode)' : 'referee (ApiR, kernel mode)', lead_word: LEAD_WORD ?? null, rows: {}, runs: [], unbuilt: [] };
const want = (id) => !ONLY || ONLY.has(id);
const e = (x) => (x === 0 ? '0' : Math.abs(x) < 1e-3 || Math.abs(x) >= 1e4 ? x.toExponential(6) : x.toPrecision(10));
const verdict = (ok) => (STAKED ? (ok ? 'PASS' : 'FAIL') : 'dry: not judged');
const B = PT.base;
say(`=== ONE-READ-1 on lane R, engine ${J.engine}, mode ${STAKED ? 'STAKED, lead word: ' + LEAD_WORD : "DRY: amendments 5's and 6's off-point; no stake row is read; values are not stake rows"}`);
say(`kernel: ${MOD ? 'sha256 ' + KDIGEST : 'none (the referee engine)'}; bound: amendment 5's letter ${LANE_R_A5}; amendment 6's letter ${LANE_R_A6 ?? 'not committed'} (ONE_READ1_AMEND5.md item 3)`);
say(`point: L ${B.l}, V-C, place ${B.place}, d ${B.d}, axis (${B.axis.map((x) => x.toFixed(6)).join(', ')}), h ${B.h * 512}/512, ${B.modes || 'all'} modes off the cone`);

let ins = null;
if (!ON_A5) say(`G4, G4-op, G6 (d), floor 4, campaign 131 (i) and (iii): REFUSED on this kernel; they are read on amendment 5's letter's kernel (ONE_READ1_AMEND5.md item 3)`);
if (ON_A5 && (want('G4') || want('G4op'))) {
  const P = prep(B);
  const z = zeroBar(P, B.h);
  ins = rates(P, B.h, { label: 'g4' });
  if (!VERIFY) {
    const c = classCount(ins.out, P.read_class, z);
    say(`G4 (${ST} section 6), the read's class ${P.read_class}, ${ins.out.length} modes: (Gamma, 0, 0) on ${c.n1} of ${ins.out.length}; Gamma_1 in [${e(c.gmin)}, ${e(c.gmax)}]; |Gamma_1 - 1.194707e-1| at most ${e(Math.max(Math.abs(c.gmin - BAR.g4.banked), Math.abs(c.gmax - BAR.g4.banked)))} | bar ${BAR.g4.cite} | ${verdict(c.n1 === ins.out.length && Math.max(Math.abs(c.gmin - BAR.g4.banked), Math.abs(c.gmax - BAR.g4.banked)) <= BAR.g4.v)}`);
    say(`  the untouched classes at most ${e(c.zmax)}; zero bar ${e(z)} (${MOD ? BAR.zR.cite : BAR.zeroRef.cite}); ratio to z_R ${e(c.zmax / BAR.zR.f(P.n, B.h))}, to 3.543e-13 ${e(c.zmax / BAR.zeroRef.v)}`);
    J.rows.G4 = { read_class: P.read_class, ...c, z };
  }
  if (want('G4op')) {
    const op = rates(P, B.h, { kread: true, label: 'g4op' });
    if (!VERIFY) {
      const co = classCount(op.out, P.read_class, z);
      let dmax = 0, efmax = 0, worst = 0, bankedOk = true;
      op.out.forEach((r, m) => {
        const d = Math.abs(r[P.read_class].G - ins.out[m][P.read_class].G), ef = r[P.read_class].ef;
        dmax = Math.max(dmax, d); efmax = Math.max(efmax, ef); worst = Math.max(worst, d / ef);
        bankedOk &&= Math.abs(r[P.read_class].G - BAR.g4.banked) <= ef + BAR.g4.v;
      });
      say(`G4-op (${A2} (d2)), sxr_kread: (Gamma, 0, 0) on ${co.n1} of ${op.out.length}; Gamma_1 in [${e(co.gmin)}, ${e(co.gmax)}]; |op - instrument| at most ${e(dmax)}, e_first at most ${e(efmax)}, largest ratio ${e(worst)} | bar ${BAR.g4op.cite} | ${verdict(worst <= 1 && bankedOk && co.n1 === op.out.length)}`);
      J.rows.G4op = { ...co, dmax, efmax, worst, bankedOk };
    }
  }
  if (!VERIFY) {
    const c = J.rows.G4;
    say(`G6 (d) (${ST} section 6): the untouched classes at most ${e(c.zmax)} against ${e(z)} | bar ${BAR.g6d.cite} | ${verdict(c.zmax <= z)}`);
  }
  ins = null;
}
if (ON_A5 && want('F4')) {
  say(`Section 7, floor 4's class (${BAR.f4.cite})`);
  for (const axis of PT.sweep.axes) for (const h of PT.sweep.hs) {
    const p = { ...B, axis };
    const P = prep(p);
    const z = zeroBar(P, h);
    const r = rates(P, h, { label: `f4_${axis.map((x) => x.toFixed(3)).join('_')}_${h * 512}` });
    if (!VERIFY) {
      const pc = perClass(r.out, z);
      const c = classCount(r.out, P.read_class, z);
      say(`  axis (${axis.map((x) => x.toFixed(6)).join(', ')}), h ${h * 512}/512: ${pc.map((q, k) => `class ${k} |Gamma| in [${e(q.lo)}, ${e(q.hi)}], alone above the bar on ${q.alone}`).join('; ')}; zero bar ${e(z)} | ${verdict(c.n1 === r.out.length)}`);
      J.rows[`F4 ${axis.join(',')} ${h}`] = { pc, ...c, z };
    }
  }
}
if (want('C131')) {
  const a5 = ON_A5;
  say(`Section 8, campaign 131 (${BAR.c131.cite})`);
  const P0 = prep(B);
  const z = zeroBar(P0, B.h);
  for (const eta of a5 ? PT.etas : []) {
    const r = rates(P0, B.h, { hOf: (hh, b) => hh * (1.0 + (eta * b) / 512.0), label: `c131i_${eta}` });
    if (!VERIFY) {
      const pc = perClass(r.out, z);
      say(`  (i) eta ${eta}: ${pc.map((q, k) => `class ${k} |Gamma| in [${e(q.lo)}, ${e(q.hi)}], alone ${q.alone}`).join('; ')}`);
      J.rows[`C131 i ${eta}`] = pc;
    }
  }
  for (const [eps, w, tag] of PT.turns) {
    if (!HAVE_AXIS) {
      say(`  (ii) eps ${eps} about (${w.map((x) => x.toFixed(6)).join(', ')}) (${tag}): NOT READ: it is read only on SPEC_S1X amendment 6's letter's kernel (ONE_READ1_AMEND5.md item 3; the build is at 216f35f6, the letter not committed), and ApiR::sxr_axis is not on this branch; the calls are written (axis per beat from the referee's turned(t))`);
      J.unbuilt.push(`campaign 131 (ii) ${tag} eps ${eps}`);
      continue;
    }
    const P = prep(B, eps, w);
    const r = rates(P, B.h, { label: `c131ii_${tag}_${eps}` });
    if (!VERIFY) {
      const pc = perClass(r.out, z);
      say(`  (ii) eps ${eps} about (${w.map((x) => x.toFixed(6)).join(', ')}) (${tag}): ${pc.map((q, k) => `class ${k} |Gamma| in [${e(q.lo)}, ${e(q.hi)}], alone ${q.alone}`).join('; ')}`);
      J.rows[`C131 ii ${tag} ${eps}`] = pc;
    }
  }
  for (const d of a5 ? PT.ds : []) {
    let P;
    try { P = prep({ ...B, d }); } catch (err) { say(`  (iii) d ${d}: the referee refused the point (${String(err.stderr ?? err).trim().split('\n')[0]})`); continue; }
    const zz = zeroBar(P, B.h);
    const r = rates(P, B.h, { label: `c131iii_${d}` });
    if (!VERIFY) {
      const pc = perClass(r.out, zz);
      say(`  (iii) d ${d}, the read's class ${P.read_class}: ${pc.map((q, k) => `class ${k} |Gamma| in [${e(q.lo)}, ${e(q.hi)}], alone ${q.alone}`).join('; ')}`);
      J.rows[`C131 iii ${d}`] = pc;
    }
  }
}

if (VERIFY) {
  console.error(`verify ${VERIFY.lo}..${VERIFY.hi}: reached end of schedule after ${VERIFY.verified} sessions (last SEQ ${SEQ})`);
  process.exit(1);
}

say(`=== the calls`);
say(`  ${runCount} sessions, ${runCalls} calls${MOD ? `; replayed on ApiR (kernel mode): ${runDiffer} returns differ in any bit` : ''}; refused ${runRefused}`);
for (const r of badRuns) say(`  ${r.name}: ${r.tail.join(' | ')}`);
say(`calls: ${runAllOk ? (MOD ? 'every call accepted, every return equal to the referee\'s bit for bit' : 'every call accepted') : 'a call refused, or a return differs from the referee'}`);
if (J.unbuilt.length) say(`unbuilt: ${J.unbuilt.join('; ')}`);
const base = STAKED ? 'tier_R' : 'host_r_dry';
console.log(OUT.join('\n'));
writeFileSync(join(outDir, base + '.txt'), OUT.join('\n') + '\n');
J.runs = readFileSync(runsFile, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
writeFileSync(join(outDir, base + '.json'), JSON.stringify(J, null, 1) + '\n');
if (existsSync(runsFile)) unlinkSync(runsFile);
process.exit(runAllOk ? 0 : 1);
