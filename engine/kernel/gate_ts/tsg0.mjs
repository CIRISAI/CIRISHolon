// SPEC_TS amendment 1: TSG0 (TS's slot row and table row, on the gate build), TSG0e ($a_exp on the --ts output) and TSG0t (the
// translator before and after: lane M's and lane R's outputs sha256-equal; --ts with --slot refused).
// usage: node gate_ts/tsg0.mjs tsg0 <gate tsd binary> <work_dir> <tables_dir> [--shapes ..] [--splits ..] [--twice n]
//        node gate_ts/tsg0.mjs tsg0e <main tsd binary> <work_dir>
//        node gate_ts/tsg0.mjs tsg0t <work_dir> <old translate.mjs> <lane R kernel.wasm>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTable, MAXF, R } from '../tshost.mjs';
const here = dirname(fileURLToPath(import.meta.url)); const kdir = join(here, '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const gate = argv[0];
const M64 = 0xffffffffffffffffn;
const sm64 = (x0) => { let x = (x0 + 0x9e3779b97f4a7c15n) & M64; x = ((x ^ (x >> 30n)) * 0xbf58476d1ce4e5b9n) & M64; x = ((x ^ (x >> 27n)) * 0x94d049bb133111ebn) & M64; return x ^ (x >> 31n); };
const dv8 = new DataView(new ArrayBuffer(8));
const f64of = (u) => { dv8.setBigUint64(0, u, true); return dv8.getFloat64(0, true); };
const bitsOf = (x) => { dv8.setFloat64(0, x, true); return dv8.getBigUint64(0, true); };
const hx = (u) => '0x' + u.toString(16);
const sha = (b) => createHash('sha256').update(b).digest('hex');
const red = [];
const say = (s) => console.log(s);
const HEADTS = 0x20D0000, TS_OM = 0x20E0000, TS_SV = 0x28E0000, TS_H = 0x30E0000, SLOTB = 0x1000;

if (gate === 'tsg0') {
  const [, tsd, work, tdir] = argv; mkdirSync(work, { recursive: true });
  const shapes = opt('--shapes', '64:1,256:127,1024:0').split(',').map((s) => s.split(':').map(Number));
  const splits = opt('--splits', '1,2,5').split(',').map(Number);
  const twice = Number(opt('--twice', '2'));
  const wasm = opt('--wasm', join(kdir, 'build/tsg0/kernel_gate.wasm'));
  const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasm)), {}).exports;
  const forms = JSON.parse(readFileSync(join(here, 'tsg0/forms.json'), 'utf8')); const NF = forms.length; // op NF is +=
  const opW = (op) => (op < NF && forms[op][0].startsWith('i32') ? 4 : 8), opOff = (op) => (op < NF ? forms[op][1] : 0);
  // the two table sets: distinct contents and distinct m
  const setsSrc = ['k0_tau8', 'k1_geo16'].map((n) => loadTable(join(tdir, n + '.bin')));
  const sets = setsSrc.map((t) => { const e = t.m + R; const b = Buffer.alloc(24 * e); for (let a = 0; a < 3; a++) t.bytes.copy(b, 8 * a * e, 8 * a * t.m, 8 * (a + 1) * t.m); return { len: t.m, b }; });
  sets.forEach((s, i) => say(`TSG0 set ${i}: len ${s.len}, sha256 ${sha(s.b)}`));
  if (sets[0].len === sets[1].len) red.push('TSG0 sets have equal m');
  { const parts = [Buffer.alloc(8)]; parts[0].writeUInt32LE(2, 0); for (const s of sets) { const h = Buffer.alloc(8); h.writeUInt32LE(s.len, 0); parts.push(h, s.b); } writeFileSync(join(work, 'sets.bin'), Buffer.concat(parts)); }
  // the ops: 2048 slot walks of 1024 ops (2^21), then 2048 table walks of 1024 ops (2^21); each walk ends with its flag lines
  const NW = 2048, NOPS = 1024, seed = 0x5453_0000n;
  const ops = []; const first = [0];
  const finite = (r) => (r & 0x800FFFFFFFFFFFFFn) | ((0x3f0n + ((r >> 52n) & 0x1fn)) << 52n);
  for (let b = 0; b < NW; b++) {
    const ti = b % 2;
    for (let t = 0; t < NOPS; t++) {
      const r = sm64(seed ^ (BigInt(b) << 32n) ^ BigInt(t)), r2 = sm64(r);
      const op = Number(r % BigInt(NF + 1)), w = opW(op), K0 = opOff(op);
      const span = Math.floor((SLOTB - K0 - w) / w) + 1; const q = Number((r2 >> 8n) % BigInt(span + 2));
      const e = q === span ? 0 : q === span + 1 ? (span - 1) * w : q * w; // first and last entries drawn on purpose
      ops.push({ walk: b, kind: 0, a0: op, a1: e, v: finite(sm64(r2)), iv: Number((r2 >> 33n) & 0xffffffffn) | 0, ti, flag: false });
    }
    // the slot guard's lines: e = 0x1000, 0x1000 + 8j, misaligned
    const j = Number(sm64(BigInt(b)) % 16n);
    ops.push({ walk: b, kind: 0, a0: 0, a1: SLOTB, v: f64of(0x3ff0000000000000n), iv: 0, ti, flag: true, vb: true });
    ops.push({ walk: b, kind: 0, a0: 16 + (b % 4), a1: SLOTB + 8 * j - 0, v: 0, iv: 7, ti, flag: true }); // a store at 0x1000 + 8j
    ops.push({ walk: b, kind: 0, a0: b % 2 ? 0 : NF - 7, a1: b % 2 ? 4 : 2, v: 0, iv: 0, ti, flag: true }); // misaligned (f64 at 4, i32 at 2)
    first.push(ops.length);
  }
  const iStore0 = forms.findIndex(([f, o]) => f === 'i32.store' && o === 0);
  for (let b = NW; b < 2 * NW; b++) {
    const ti = b % 2, len = sets[ti].len;
    ops.push({ walk: b, kind: 0, a0: iStore0, a1: 0, v: 0, iv: len + 100, ti, flag: false }); // the slot's m written larger than len (TP25)
    for (let t = 1; t < NOPS; t++) {
      const r = sm64(seed ^ 0xabcdn ^ (BigInt(b) << 32n) ^ BigInt(t)); const kind = 1 + Number(r % 3n);
      const which = Number((r >> 8n) % 3n); const q = Number((r >> 16n) % BigInt(len + R + 2));
      const k = q === len + R ? 0 : q === len + R + 1 ? len + R - 1 : q;
      if (kind === 3) ops.push({ walk: b, kind, a0: Math.min(k, len - 1), a1: len, v: 0, iv: 0, ti, flag: false });
      else ops.push({ walk: b, kind, a0: which, a1: k, v: 0, iv: 0, ti, flag: false });
    }
    ops.push({ walk: b, kind: 1, a0: b % 3, a1: len + R, v: 0, iv: 0, ti, flag: true });         // e = len + 15
    ops.push({ walk: b, kind: 4, a0: TS_OM + 8 * (b % 64) + 4, v: 0, iv: 0, ti, flag: true });    // a misaligned table address
    ops.push({ walk: b, kind: 4, a0: TS_H + 8 * MAXF, v: 0, iv: 0, ti, flag: true });             // H's e = MAXF (slot guard)
    ops.push({ walk: b, kind: 6, a0: [TS_OM, TS_SV, TS_H][b % 3] + 8 * (b % 50), v: 1.5, iv: 0, ti, flag: true }); // a store into a table
    ops.push({ walk: b, kind: 5, a0: TS_SV + 16, v: 0, iv: 0, ti, flag: true });                  // an i32.load at a table address
    ops.push({ walk: b, kind: 1, a0: 0, a1: MAXF, v: 0, iv: 0, ti, flag: false });                // OM's e = MAXF reads SV[0]
    ops.push({ walk: b, kind: 1, a0: 1, a1: MAXF, v: 0, iv: 0, ti, flag: false });                // SV's e = MAXF reads H[0]
    first.push(ops.length);
  }
  const nw = 2 * NW, nops = ops.length;
  { const OPB = 32; const b = Buffer.alloc(8 + 8 * (nw + 1) + OPB * nops); b.writeBigInt64LE(BigInt(nw), 0);
    first.forEach((f, i) => b.writeBigInt64LE(BigInt(f), 8 + 8 * i)); let q = 8 + 8 * (nw + 1);
    for (const o of ops) { b.writeInt32LE(o.walk, q); b.writeInt32LE(o.kind, q + 4); b.writeInt32LE(o.a0 | 0, q + 8); b.writeInt32LE(o.a1 | 0, q + 12);
      if (typeof o.v === 'bigint') b.writeBigUInt64LE(o.v, q + 16); else b.writeDoubleLE(o.v, q + 16); b.writeInt32LE(o.iv | 0, q + 24); b.writeInt32LE(o.ti, q + 28); q += OPB; }
    writeFileSync(join(work, 'ops.bin'), b); }
  // the kernel's side: each slot walk on the kernel's one slot, from the same initial fill; the table walks with their set loaded
  const fillByte = (i) => (i * 131 + 7) & 0xff;
  const wantR = new Array(nops).fill(null); const imgs = [];
  const mem = () => new Uint8Array(K.memory.buffer);
  const loadSet = (s) => { const U = mem(); const e = s.len + R; for (const [a, base] of [[0, TS_OM], [1, TS_SV], [2, TS_H]]) U.set(s.b.subarray(8 * a * e, 8 * (a + 1) * e), base); };
  for (const ti of [0, 1]) {
    loadSet(sets[ti]);
    for (let b = 0; b < nw; b++) {
      if (b % 2 !== ti) continue;
      const U = mem(); for (let i = 0; i < SLOTB; i++) U[HEADTS + i] = fillByte(b * SLOTB + i);
      for (let q = first[b]; q < first[b + 1]; q++) {
        const o = ops[q]; if (o.flag) continue;
        let r;
        if (o.kind === 0) r = K.tsx_op(o.a0, o.a1, typeof o.v === 'bigint' ? f64of(o.v) : o.v, o.iv);
        else if (o.kind === 1) r = K.tsx_tab(o.a0, o.a1); else if (o.kind === 2) r = K.tsx_tabg(o.a0, o.a1); else if (o.kind === 3) r = K.tsx_ra(o.a0, o.a1);
        wantR[q] = bitsOf(r);
      }
      imgs[b] = Buffer.from(mem().subarray(HEADTS, HEADTS + SLOTB));
    }
  }
  say(`TSG0: ${nw} walks, ${nops} ops (${NW} slot walks of ${NOPS} drawn ops over ${NF} offset forms and +=, ${NW} table walks of ${NOPS} drawn table loads; flag lines ${ops.filter((o) => o.flag).length}, must-equal lines on OM's and SV's e = MAXF ${2 * NW})`);
  const OREC = 16;
  for (let rep = 0; rep < twice; rep++) for (const [block, grid] of shapes) for (const L of splits) {
    const outp = join(work, 'out.bin');
    const log = execFileSync(tsd, ['x0', join(work, 'sets.bin'), join(work, 'ops.bin'), outp, String(block), String(grid), String(L)], { encoding: 'utf8' });
    const ob = readFileSync(outp);
    let nd = 0, ngd = 0, ni = 0, first1 = '', firstg = '', firsti = '';
    for (let q = 0; q < nops; q++) {
      const o = ops[q]; const ret = ob.readBigUInt64LE(OREC * q), fl = ob.readUInt32LE(OREC * q + 8);
      if (o.flag) { if (!fl) { ngd++; if (!firstg) firstg = `walk ${o.walk} kind ${o.kind} a0 ${hx(BigInt(o.a0 >>> 0))} a1 ${o.a1}`; } continue; }
      if (fl || ret !== wantR[q]) { nd++; if (!first1) first1 = `walk ${o.walk} set ${o.ti} kind ${o.kind} a0 ${o.a0} a1 ${o.a1}: device ${fl ? 'FLAG' : hx(ret)} kernel ${hx(wantR[q])}`; }
    }
    const sb = ob.subarray(OREC * nops);
    for (let b = 0; b < nw; b++) if (!sb.subarray(b * SLOTB, (b + 1) * SLOTB).equals(imgs[b])) { ni++; if (!firsti) firsti = `walk ${b}`; }
    // the padding slot after the last is untouched
    let padOk = true; for (let i = 0; i < SLOTB; i++) if (sb[nw * SLOTB + i] !== fillByte(nw * SLOTB + i)) { padOk = false; break; }
    const rb = /read back: .*: equal/.test(log);
    say(`TSG0 pass ${rep + 1} shape (block ${block}, grid ${grid || 'largest'}, ${L} launch${L > 1 ? 'es' : ''}): ${nd} ops differ${first1 ? ' (first: ' + first1 + ')' : ''}; flag lines without the flag ${ngd}${firstg ? ' (first: ' + firstg + ')' : ''}; slots differing ${ni} of ${nw}${firsti ? ' (first: ' + firsti + ')' : ''}; padding slot ${padOk ? 'untouched' : 'WRITTEN'}; tables ${rb ? 'read back equal' : 'READ BACK DIFFERS'}`);
    if (nd || ngd || ni || !padOk || !rb) red.push(`TSG0 pass ${rep + 1} ${block}:${grid}:${L}`);
  }
} else if (gate === 'tsg0e') {
  const [, tsd, work] = argv; mkdirSync(work, { recursive: true });
  const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(opt('--wasm', join(kdir, 'kernel.wasm')))), {}).exports;
  const N = 1 << 22; const xs = [];
  let s = 0x5358_2026n; const rnd = () => { s = sm64(s); return s; };
  const U = () => Number(rnd() >> 11n) / 2 ** 53;
  for (let i = 0; i < N; i++) xs.push(bitsOf(-64 * U()));
  for (let i = 0; i < N; i++) xs.push(bitsOf(-708 * U()));
  const sw = JSON.parse(readFileSync(join(kdir, 'pins4.json'), 'utf8')).sweep4;
  for (const a of String(sw.args).split(',')) xs.push(BigInt(a));
  for (const x of [-708, -707.5]) xs.push(bitsOf(x)); xs.push(0x8000000000000000n, 0n);
  const inv = f64of(BigInt(new DataView(K.memory.buffer).getBigUint64(0x1E34000, true)));
  let nb = 0;
  for (let m = 0; m >= -131000; m--) { const x0 = (m - 0.5) / inv; if (x0 < -708) break; const c = bitsOf(x0); for (let d = -2n; d <= 2n; d++) xs.push(c + d); nb++; }
  xs.push(BigInt(sw.trap_arg));
  const n = xs.length; const inBuf = Buffer.alloc(8 * n); const want = new Array(n);
  let ktrap = false;
  for (let i = 0; i < n; i++) { inBuf.writeBigUInt64LE(xs[i], 8 * i); try { want[i] = bitsOf(K.a_exp(f64of(xs[i]))); } catch { want[i] = 'trap'; if (i === n - 1) ktrap = true; } }
  writeFileSync(join(work, 'exp_in.bin'), inBuf);
  say(`TSG0e: ${n} arguments (2^22 over [-64, 0], 2^22 over [-708, 0], ${String(sw.args).split(',').length} S4 sweep pins, 4 edges, 5 around each of ${nb} nearest boundaries, the S4 trap argument last); N/ln2 = ${inv}`);
  for (let rep = 0; rep < 2; rep++) for (const [block, grid] of [[64, 1], [256, 127], [1024, 0]]) {
    execFileSync(tsd, ['exp', join(work, 'exp_in.bin'), join(work, 'exp_out.bin'), String(block), String(grid)]);
    const ob = readFileSync(join(work, 'exp_out.bin'));
    let nd = 0, first = '';
    for (let i = 0; i < n; i++) {
      const y = ob.readBigUInt64LE(8 * i), fl = ob.readUInt32LE(8 * n + 4 * i);
      const ok = want[i] === 'trap' ? fl === 1 : (fl === 0 && y === want[i]);
      if (!ok) { nd++; if (!first) first = `x ${hx(xs[i])}: device ${fl ? 'FLAG' : hx(y)} kernel ${want[i] === 'trap' ? 'trap' : hx(want[i])}`; }
    }
    say(`TSG0e pass ${rep + 1} shape (block ${block}, grid ${grid || 'largest'}): ${nd} of ${n} differ${first ? ' (first: ' + first + ')' : ''}; the trap argument: kernel ${ktrap ? 'traps' : 'returns'}`);
    if (nd || !ktrap) red.push(`TSG0e pass ${rep + 1} ${block}:${grid}`);
  }
} else if (gate === 'tsg0t') {
  const [, work, oldTr, laneR] = argv; mkdirSync(work, { recursive: true });
  const newTr = join(kdir, '../crates/holon-gpu/s1x/translate_ts.mjs');
  // lane M's root lists (step1.mjs, xg6.mjs from pinsx.json's fns; xg6 runs with SX_INLINE=all) in the default mode, lane R's
  // (xr0.mjs, xk4.mjs) with --slot; every plant flag either translator knows; on lane R's certified kernel and on TS's
  const fns = JSON.parse(readFileSync(join(kdir, 'pinsx.json'), 'utf8')).fns;
  const ROOTS_M1 = 'export:l1_sin,export:l1_cos,export:g_atan,export:g_sqrt,export:g_div';
  const ROOTS_MX = [...fns.flatMap((f) => (f === 8 ? ['sxm_r8_init', 'sx_adia_beat'] : f === 10 ? ['sxm_r10_init', 'sx_run_beat', 'sx_run_end'] : f === 22 ? ['sxm_r22_init', 'sx_train_beat', 'sx_train_end'] : ['sxm_r' + f])), 'sx_acos', 'sx_atan2'].join(',');
  const ROOTS_R = 'sxr_subs_s,sxr_block_s,sxr_pure_s,sxr_rho_set_s,sxr_walk_s,sxr_fid_s,sxr_read_l1,r_read_a2,r_read_a3,sxr_deriv_s,sxr_fid_out_s,sxr_branch_s,a_exp,export:l1_sin,export:l1_cos';
  const lists = [['', ROOTS_M1, ''], ['', ROOTS_MX, ''], ['', ROOTS_MX, 'all'], ['--slot', ROOTS_R, ''], ['--slot', ROOTS_R + ',sxr_kread_s', '']];
  const PLANTS = ['', 'XP26', 'XR-P17', 'XR-P18', 'XR-P20', 'XR-P21', 'XR-P22'];
  const cases = [];
  for (const wasm of [laneR, join(kdir, 'kernel.wasm')]) for (const [mode, roots, inl] of lists) for (const plant of PLANTS) cases.push({ wasm, mode, roots, plant, inl });
  let neq = 0, nr = 0; const bad = [];
  for (const c of cases) {
    const a = [c.wasm, join(work, 'old.cuh'), c.roots, ...(c.mode ? [c.mode] : []), ...(c.plant ? ['--plant', c.plant] : [])];
    const env = { ...process.env, SX_INLINE: c.inl };
    const o = spawnSync('node', [oldTr, ...a], { encoding: 'utf8', env }); const nn = spawnSync('node', [newTr, ...a.map((x) => (x === join(work, 'old.cuh') ? join(work, 'new.cuh') : x))], { encoding: 'utf8', env });
    if (o.status !== nn.status) { bad.push(`${c.mode || 'default'} ${c.plant || 'none'} on ${c.wasm.split('/').pop()}: exit ${o.status} against ${nn.status}`); continue; }
    if (o.status !== 0) { nr++; continue; } // refused by both (a root absent from that kernel)
    const h1 = sha(readFileSync(join(work, 'old.cuh'))), h2 = sha(readFileSync(join(work, 'new.cuh')));
    if (h1 === h2 && o.stdout === nn.stdout) neq++; else bad.push(`${c.mode || 'default'}${c.inl ? ' inline' : ''} ${c.plant || 'none'} roots ${c.roots.slice(0, 40)} on ${c.wasm.split('/').pop()}: ${h1} against ${h2}`);
  }
  const both = spawnSync('node', [newTr, join(kdir, 'kernel.wasm'), join(work, 'x.cuh'), 'a_exp', '--ts', '--slot'], { encoding: 'utf8' });
  say(`TSG0t: ${cases.length} translations; ${neq} sha256-equal .cuh and log, ${nr} refused by both, ${bad.length} differ${bad.length ? ': ' + bad.slice(0, 3).join('; ') : ''}; --ts with --slot ${both.status !== 0 ? 'refused' : 'ADMITTED'}`);
  if (bad.length || both.status === 0 || neq === 0) red.push('TSG0t');
}
say(red.length ? `${gate.toUpperCase()} RED: ${red.join('; ')}` : `${gate.toUpperCase()} GREEN`);
process.exit(red.length ? 1 : 0);
