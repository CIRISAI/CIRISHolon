// SPEC_GOLDWORM GW6, GW3 on H-G and GW5 on H-G: every pin of section 9 from the device (s1x/gw.cu, built by build.sh unit gw)
// against pinsgw.json (the referee's, which the kernel equals by GW1), at blocks of 32, 128, 256 threads, grids of 1, 7 and the
// largest, the jobs split over 1, 2 and 5 launches, and the largest shape twice; the core buffer read back after each launch equal
// to the upload (the binary compares every byte and exits 1 otherwise); the guard lines. Prints every row and every red row.
// Run inside gpu_run.sh. usage: node gw6.mjs --bin <gw binary> --data <dir> --work <dir> [--pins pinsgw.json] [--reps R]
//   [--only seq,states,calls,probe,overflow,guard] [--cores S32,S16,S64,S32P] [--chunk 32] [--cool 72] [--expect-flags 0,1,1,1,1,1,0]
// Shapes: 32x1, 128x7, 32 x the largest grid (one thread per job), 256 x the largest twice, and 256 x the largest over 2 and 5
// launches; 16 replicas of each pin by default. The bytes of a sequence run in chunks of 32 steps with the card cooled to 72 C
// between them (gw.cu's seq mode); the calls and probes run whole.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { spawnSync } from 'child_process';

const here = path.dirname(new URL(import.meta.url).pathname);
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const bin = opt('--bin', null), data = opt('--data', null), work = opt('--work', null);
const pins = JSON.parse(fs.readFileSync(opt('--pins', path.join(here, '..', 'pinsgw.json')), 'utf8'));
const R = Number(opt('--reps', '8'));
const only = opt('--only', null);
const want = (k) => !only || only.split(',').includes(k);
const expectFlags = opt('--expect-flags', '0,1,1,1,1,1,0');
if (!bin || !data || !work) { console.error('gw6.mjs: --bin, --data, --work are required'); process.exit(2); }
fs.mkdirSync(work, { recursive: true });

const red = [];
let nrows = 0;
const row = (gate, ok, w) => { nrows++; console.log(`${gate} ${ok ? 'row' : 'RED row'}: ${w}`); if (!ok) red.push(`${gate}: ${w}`); };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const h32 = (x) => new Uint32Array(new Float32Array([x]).buffer)[0].toString(16).padStart(8, '0');
const hexes = (f) => Array.from(new Uint32Array(f.buffer, f.byteOffset, f.length), (b) => b.toString(16).padStart(8, '0'));

// launch shapes: [label, block, grid (0 = the largest: one thread per job), launches, repeat]
const SHAPES = [['32x1/1L', 32, 1, 1, 1], ['128x7/1L', 128, 7, 1, 1], ['32xlargest/1L', 32, 0, 1, 1], ['256xlargest/1L twice', 256, 0, 1, 2],
  ['256xlargest/2L', 256, 0, 2, 1], ['256xlargest/5L', 256, 0, 5, 1]];
const CHUNK = opt('--chunk', '32'), COOL = opt('--cool', '72');
{ const sh = opt('--shapes', null); if (sh) { const keep = sh.split(',').map(Number); const k = SHAPES.filter((_, i) => keep.includes(i)); SHAPES.length = 0; SHAPES.push(...k); } }
const CORES = opt('--cores', 'S32,S16,S64,S32P').split(',');
const runDev = (args) => {
  const t0 = Date.now();
  const r = spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 1 << 26 });
  return { ok: r.status === 0, out: (r.stdout || '') + (r.stderr || ''), ms: Date.now() - t0, status: r.status };
};

const qa = { S32: [32, 192], S16: [16, 192], S64: [64, 192], S32P: [32, 61] };
const coreFile = (c) => path.join(data, 'cores', `${c}_q${qa[c][0]}_a${qa[c][1]}.f32`);
const seqs = {}; for (const s of ['T1', 'T2', 'T3']) seqs[s] = fs.readFileSync(path.join(data, 'cores', `${s}.bin`));
const seqBytes = (s) => (s === 'T4' ? Buffer.concat([seqs.T2.subarray(0, 100), seqs.T1.subarray(0, 100)]) : seqs[s]);
const JOBW = 4 + 64;
const writeJobs = (file, jobs) => {
  const b = Buffer.alloc(8 + jobs.length * JOBW * 4);
  b.writeBigInt64LE(BigInt(jobs.length), 0);
  jobs.forEach((j, i) => {
    const o = 8 + i * JOBW * 4;
    const by = seqBytes(j.seq);
    b.writeUInt32LE(by.length, o); b.writeUInt32LE(j.seq === 'T4' ? 100 : 0xFFFFFFFF, o + 4); b.writeUInt32LE(j.states ? 1 : 0, o + 8);
    by.copy(b, o + 16);
  });
  fs.writeFileSync(file, b);
};

// ---------------------------------------------------------------- seq: gw-logits (GW3 on H-G) and gw-state
const seqRun = (label, c, jobs, check) => {
  const jf = path.join(work, `jobs_${label}_${c}.bin`); writeJobs(jf, jobs);
  const anyWs = jobs.some((j) => j.states);
  const outw = 4 + 256 * 256 + (anyWs ? 256 * 13 * 192 : 0);
  for (const [sl, block, grid, launches, repeat] of SHAPES) {
    const of = path.join(work, `out_${label}_${c}.bin`);
    const r = runDev(['seq', coreFile(c), String(qa[c][0]), String(qa[c][1]), jf, of, String(block), String(grid), String(launches), String(repeat), CHUNK, COOL]);
    const rb = (r.out.match(/core_readback_differs_after_launches=(\d+)/) || [])[1];
    row('GW6', r.ok && rb === '0', `${label} ${c} ${sl}: rc ${r.status}, the core read back after each launch equal to the upload (${rb ?? '?'} launches differ), ${r.ms} ms`);
    if (!r.ok) { fs.rmSync(of, { force: true }); continue; }
    const out = fs.readFileSync(of);
    const u = new Uint32Array(out.buffer, out.byteOffset, out.length / 4);
    for (let rp = 0; rp < repeat; rp++) {
      let bad = 0; const notes = [];
      jobs.forEach((j, i) => {
        const base = (rp * jobs.length + i) * outw;
        const res = check(j, u, base);
        if (!res.ok) { bad++; if (notes.length < 3) notes.push(res.note); }
      });
      const ns = jobs.filter((j) => j.states).length;
      row(label === 'states' ? 'GW6' : 'GW3', bad === 0, `${label} ${c} ${sl}${repeat > 1 ? ` pass ${rp + 1}` : ''}: ${jobs.length - bad} of ${jobs.length} jobs equal the pins${ns ? ` (gw-logits, and gw-state on the ${ns} T2 jobs)` : ''}${notes.length ? '; ' + notes.join('; ') : ''}`);
    }
    fs.rmSync(of, { force: true });
  }
  fs.rmSync(jf, { force: true });
};
if (want('seq')) {
  for (const c of CORES) {
    const jobs = [];
    // the T2 jobs of S32 and S64 also carry gw-state (the thirteen states at every step)
    const st = c === 'S32' || c === 'S64';
    for (let k = 0; k < R; k++) for (const s of ['T1', 'T2', 'T3', 'T4']) jobs.push({ seq: s, states: st && s === 'T2' });
    let statesOk = 0, statesN = 0;
    seqRun('logits', c, jobs, (j, u, b) => {
      const steps = j.seq === 'T4' ? 200 : 256;
      const pin = pins['gw-logits'].find((e) => e.core === c && e.seq === j.seq);
      if (u[b] !== 0 || u[b + 1] !== 0xFFFFFFFF || u[b + 3] !== steps) return { ok: false, note: `${j.seq}: flag ${u[b]}, refused at ${u[b + 1]}, why ${u[b + 2]}, steps ${u[b + 3]}` };
      const h = sha(Buffer.from(u.buffer, u.byteOffset + (b + 4) * 4, steps * 1024));
      if (h !== pin.sha256) return { ok: false, note: `${j.seq}: sha256 ${h}` };
      if (j.states) {
        const sp = pins['gw-state'].find((e) => e.core === c && e.seq === 'T2');
        const hs = sha(Buffer.from(u.buffer, u.byteOffset + (b + 4 + 65536) * 4, 256 * 13 * 192 * 4));
        if (hs !== sp.sha256) return { ok: false, note: `${j.seq}: gw-state sha256 ${hs}` };
      }
      return { ok: true };
    });
  }
}
if (want('states') && only && only.split(',').includes('states')) {
  for (const c of CORES.filter((x) => x === 'S32' || x === 'S64')) {
    const jobs = [{ seq: 'T2', states: true }, { seq: 'T2', states: true }];
    seqRun('states', c, jobs, (j, u, b) => {
      const pin = pins['gw-state'].find((e) => e.core === c && e.seq === 'T2');
      if (u[b] !== 0 || u[b + 3] !== 256) return { ok: false, note: `flag ${u[b]}, steps ${u[b + 3]}` };
      const h = sha(Buffer.from(u.buffer, u.byteOffset + (b + 4 + 65536) * 4, 256 * 13 * 192 * 4));
      return h === pin.sha256 ? { ok: true } : { ok: false, note: `sha256 ${h}` };
    });
  }
}
if (want('overflow')) {
  const of = path.join(work, 'out_overflow.bin'), jf = path.join(work, 'jobs_overflow.bin');
  writeJobs(jf, [{ seq: 'T1' }]);
  const r = runDev(['seq', path.join(data, 'cores', 'S32_OVERFLOW_q32_a192.f32'), '32', '192', jf, of, '32', '1', '1', '1', CHUNK, COOL]);
  const u = r.ok ? new Uint32Array(fs.readFileSync(of).buffer.slice(0)) : new Uint32Array(4);
  row('GW5', r.ok && u[0] === 0 && u[1] === 65 && u[2] === 5, `H-G: the overflow core on T1 refused at step ${u[1]} with why ${u[2]}, flag ${u[0]} (section 9: 65, why 5)`);
  fs.rmSync(of, { force: true }); fs.rmSync(jf, { force: true });
}

// ---------------------------------------------------------------- the drawn inputs
const drawsBuf = fs.readFileSync(path.join(data, 'hr', 'gwdraws.bin'));
const draws = { read: [], leaf: null, dot: [] };
{
  const dv = new DataView(drawsBuf.buffer, drawsBuf.byteOffset, drawsBuf.length);
  let p = 0;
  const u32 = () => { const v = dv.getUint32(p, true); p += 4; return v; };
  const raw = (n) => { const v = new Uint32Array(n); for (let i = 0; i < n; i++) { v[i] = dv.getUint32(p, true); p += 4; } return v; };
  while (p < drawsBuf.length) {
    const tag = u32();
    if (tag === 1) { const n = u32(); const e = raw(1)[0]; const kind = u32(); draws.read.push({ n, e, kind, f: raw(n), a: raw(n) }); }
    else if (tag === 2) { const cnt = u32(); draws.leaf = raw(cnt); }
    else if (tag === 3) { const n = u32(); const kind = u32(); draws.dot.push({ n, kind, pa: raw(n), pb: raw(n) }); }
    else throw new Error('gwdraws.bin tag ' + tag);
  }
}
const f32ofBits = (b) => new Float32Array(new Uint32Array([b]).buffer)[0];

// ---------------------------------------------------------------- calls: gw-codes, gw-hash, gw-leaf
const callRun = (c, recs, mode, inw, outw, judge) => {
  const inf = path.join(work, `in_${mode}_${c}.bin`), of = path.join(work, `out_${mode}_${c}.bin`);
  const b = Buffer.alloc(8 + recs.length * inw * 4);
  b.writeBigInt64LE(BigInt(recs.length), 0);
  const u = new Uint32Array(b.buffer, b.byteOffset + 8, recs.length * inw);
  recs.forEach((r, i) => u.set(r, i * inw));
  fs.writeFileSync(inf, b);
  for (const [sl, block, grid, launches, repeat] of SHAPES) {
    const r = runDev([mode, coreFile(c), String(qa[c][0]), String(qa[c][1]), inf, of, String(block), String(grid), String(launches), String(repeat)]);
    const rb = (r.out.match(/core_readback_differs_after_launches=(\d+)/) || [])[1];
    row('GW6', r.ok && rb === '0', `${mode} ${c} ${sl}: rc ${r.status}, the core read back after each launch equal to the upload (${rb ?? '?'} launches differ), ${r.ms} ms`);
    if (!r.ok) continue;
    const ob = fs.readFileSync(of);
    const ou = new Uint32Array(ob.buffer, ob.byteOffset, ob.length / 4);
    for (let rp = 0; rp < repeat; rp++) judge(ou.subarray(rp * recs.length * outw, (rp + 1) * recs.length * outw), `${sl}${repeat > 1 ? ` pass ${rp + 1}` : ''}`);
    fs.rmSync(of, { force: true });
  }
  fs.rmSync(inf, { force: true });
};
if (want('calls')) {
  for (const c of ['S32', 'S32P']) {
    const q = qa[c][0];
    const recs = [];
    for (let l = 0; l < 6; l++) for (let s = 0; s < 2; s++) for (let n = 0; n < 768; n++) recs.push([1, l, s, n, 0, 0, 0, 0]);
    const nCode = recs.length;
    const leafs = [];
    if (c === 'S32') {
      for (let l = 0; l < 6; l++) for (let s = 0; s < 2; s++) for (let n = 0; n < 768; n++) for (let j = 0; j < 4; j++) recs.push([2, l, s, n, j, 0, 0, 0]);
      for (const [fn, name] of [[3, 'exp'], [4, 'tanh'], [5, 'gelu']]) {
        const xs = [...draws.leaf]; if (name !== 'gelu') xs.push(0xFF800000);
        for (const x of xs) { recs.push([fn, 0, 0, 0, 0, x, 0, 0]); leafs.push([name, x]); }
      }
    }
    callRun(c, recs, 'calls', 8, 72, (ou, sl) => {
      const codes = Buffer.alloc(nCode * q * 4); let cbad = 0;
      for (let i = 0; i < nCode; i++) { const o = i * 72; if (ou[o] !== 0 || (ou[o + 1] | ou[o + 2]) === 0) cbad++; Buffer.from(ou.buffer, ou.byteOffset + (o + 8) * 4, q * 4).copy(codes, i * q * 4); }
      const pc = pins['gw-codes'].find((e) => e.core === c);
      row('GW6', cbad === 0 && sha(codes) === pc.sha256, `gw-codes ${c} ${sl}: 9216 codes, ${cbad} refused or flagged, sha256 ${sha(codes)}`);
      if (c !== 'S32') return;
      const hs = new BigUint64Array(36864); let hbad = 0;
      for (let i = 0; i < 36864; i++) { const o = (nCode + i) * 72; if (ou[o] !== 0) hbad++; hs[i] = (BigInt(ou[o + 2]) << 32n) | BigInt(ou[o + 1]); }
      row('GW6', hbad === 0 && sha(Buffer.from(hs.buffer)) === pins['gw-hash'].sha256, `gw-hash ${sl}: 36864 values, ${hbad} flagged, sha256 ${sha(Buffer.from(hs.buffer))}`);
      const lf = []; let lbad = 0;
      for (let i = 0; i < leafs.length; i++) { const o = (nCode + 36864 + i) * 72; if (ou[o] !== 0) lbad++; lf.push(Buffer.from(new Uint32Array([ou[o + 5], ou[o + 4]]).buffer)); }
      const hl = sha(Buffer.concat(lf));
      row('GW6', lbad === 0 && hl === pins['gw-leaf'].sha256, `gw-leaf ${sl}: ${leafs.length} calls, ${lbad} flagged, sha256 ${hl}`);
    });
  }
}
// ---------------------------------------------------------------- probe: gw-read, gw-dot
if (want('probe')) {
  const recs = [];
  for (const d of draws.read) { const r = new Uint32Array(1544); r[0] = 6; r[6] = d.e; r[7] = d.n; r.set(d.f, 8); r.set(d.a, 776); recs.push(r); }
  for (const d of draws.dot) { const r = new Uint32Array(1544); r[0] = 7; r[7] = d.n; r.set(d.pa, 8); r.set(d.pb, 776); recs.push(r); }
  callRun('S32', recs, 'probe', 1544, 1544, (ou, sl) => {
    const chunks = []; let refused = 0, fbad = 0;
    draws.read.forEach((d, i) => {
      const o = i * 1544;
      if (ou[o] !== 0) fbad++;
      const ret = ou[o + 1];
      if (ret === 0) { refused++; chunks.push(Buffer.from(new Uint32Array([ou[o + 3]]).buffer)); return; }
      chunks.push(Buffer.from(ou.buffer, ou.byteOffset + (o + 8) * 4, d.n * 4), Buffer.from(ou.buffer, ou.byteOffset + (o + 776) * 4, d.n * 4));
    });
    const h = sha(Buffer.concat(chunks));
    row('GW6', fbad === 0 && h === pins['gw-read'].sha256 && refused === pins['gw-read'].refused, `gw-read ${sl}: ${draws.read.length} cases, ${refused} refused, ${fbad} flagged, sha256 ${h}`);
    const got = draws.dot.map((d, i) => ({ n: d.n, kind: d.kind, r: h32(f32ofBits(ou[(draws.read.length + i) * 1544 + 5])) }));
    row('GW6', JSON.stringify(got) === JSON.stringify(pins['gw-dot']), `gw-dot ${sl}: ${got.length} cases (drawn, subnormal, products below 2^-126)`);
  });
}
// ---------------------------------------------------------------- the guard lines
if (want('guard')) {
  const gf = path.join(work, 'guard.txt');
  const r = runDev(['guard', coreFile('S32'), '32', '192', gf]);
  const lines = r.ok ? fs.readFileSync(gf, 'utf8').trim().split('\n').map((l) => l.split('\t')) : [];
  const want_ = expectFlags.split(',').map(Number);
  lines.forEach(([i, f, name]) => row('GW6', (Number(f) !== 0 ? 1 : 0) === want_[Number(i)], `guard ${i} (${name}): flag ${f}, want ${want_[Number(i)] ? 'set' : 'clear'}`));
  if (lines.length !== 7) row('GW6', false, `guard: ${lines.length} of 7 lines (rc ${r.status})`);
}
console.log(`GW6 (H-G): ${nrows} rows, ${red.length} red`);
console.log(red.length ? 'GW6 RED' : 'GW6 EXACT');
process.exit(red.length ? 1 : 0);
