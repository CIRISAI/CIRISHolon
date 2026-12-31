// PRICE-FORM-2 amendment 3: one band cell on the certified WASM kernel (CPU, worker threads), its record in the form of
// l2gpu_run.mjs's. Every direction is the kernel's own l2_dir; the totals are the lane's host rule (rising d, Neumaier);
// lane_digest is the SHA-256 of the same 200-byte direction words the device returns (24 partials, the count as i64).
// Each chunk of directions is written to disk as it completes, so a stopped cell resumes and no direction runs twice.
// G-AUDIT (L2G7) on this path: (i) coverage; (ii) every direction's volume against the kernel's l2_vol_dir in a fresh
// instance and against the Rust referee's; (iii) the quadrupole integrals; (iv) every d = s + 1009 i against the
// kernel's l2_dir in a fresh instance and against the referee's, in bits. A red audit voids the record.
// usage: node pf2_cpu_run.mjs <kind> <mask> <offset> <m,ng,panel,ngi,mw,ngw,rk,fk> --wasm <f> --ref <pf2_audit_ref>
//          --ckpt <dir> --out <f> [--threads N] [--seed s] [--plant P1|P4spoof|P4|P12] [--slice K] [--keep]
//   --slice K computes every K-th chunk of directions (plants only: coverage is red, so the record is void)
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync, statSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const H2 = 0x1F10000, PART = H2 + 0x200, CHUNK = 256;
const CERT = 'f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac';
const setup = async (wasm, w, rule) => {
  const X = (await WebAssembly.instantiate(new WebAssembly.Module(readFileSync(wasm)), {})).exports;
  X.l2_init();
  if (X.l2_world(...w) !== 1 || X.l2_rule2(...rule) !== 1) throw new Error('refused');
  return X;
};
const header = (X) => {
  const v = new DataView(X.memory.buffer), i = (o) => v.getInt32(H2 + o, true), f = (o) => v.getFloat64(H2 + o, true);
  return [i(52), i(56), i(60), f(64), i(72), i(76), i(80), i(136), i(140), f(112), f(128)];
};
const word = (X, d, buf, o) => {
  const c = X.l2_dir(d);
  buf.set(new Uint8Array(X.memory.buffer, PART, 192), o);
  buf.writeBigInt64LE(BigInt(c), o + 192);
};

if (!isMainThread) {
  const { wasm, w, rule, ckpt } = workerData;
  const X = await setup(wasm, w, rule);
  parentPort.on('message', ([c, d0, d1]) => {
    const b = Buffer.alloc((d1 - d0) * 200);
    for (let d = d0; d < d1; d++) word(X, d, b, (d - d0) * 200);
    const f = join(ckpt, `c${c}`);
    writeFileSync(f + '.tmp', b); renameSync(f + '.tmp', f);
    parentPort.postMessage([c, header(X)]);
  });
} else {
  const a = process.argv.slice(2);
  const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const world = a.slice(0, 3).map(Number), ruleS = a[3], rule = ruleS.split(',').map(Number);
  const wasm = opt('--wasm'), ref = opt('--ref'), ckpt = opt('--ckpt'), out = opt('--out');
  const threads = Number(opt('--threads', '4')), seed = Number(opt('--seed', String(Math.floor(Date.now() / 1000))));
  const plant = opt('--plant', null);
  const digest = createHash('sha256').update(readFileSync(wasm)).digest('hex');
  if (digest !== CERT && plant !== 'P12') throw new Error(`kernel ${digest} is not the certified ${CERT}`);
  if (!existsSync(ref)) throw new Error('no referee binary at ' + ref);
  const t0 = performance.now();
  // PLANT P4: the cell is run at another stencil factor than the one it states
  const run = plant && plant.startsWith('P4') ? [...rule.slice(0, 7), rule[7] - 1] : rule;
  const X = await setup(wasm, world, rule);
  const ndir = X.l2_ndir(), nrad = X.l2_nrad();
  // the checkpoint is this cell's and no other's
  const id = JSON.stringify({ world, rule: run, digest, CHUNK, ndir, nrad });
  mkdirSync(ckpt, { recursive: true });
  const idf = join(ckpt, 'cell.json');
  if (existsSync(idf) && readFileSync(idf, 'utf8') !== id) throw new Error('checkpoint of another cell in ' + ckpt);
  writeFileSync(idf, id);
  const n = Math.ceil(ndir / CHUNK), rows = (c) => Math.min(ndir, (c + 1) * CHUNK) - c * CHUNK;
  const todo = [];
  for (let c = 0; c < n; c++) {
    const f = join(ckpt, `c${c}`);
    if (!existsSync(f) || statSync(f).size !== rows(c) * 200) todo.push(c);
  }
  const resumed = n - todo.length, slice = Number(opt('--slice', '0'));
  let list = todo;
  if (slice) list = todo.filter((c) => c % slice === 0);
  let hdr = null, k = 0, done = 0;
  const tick = () => writeFileSync(join(ckpt, 'progress'), JSON.stringify({ rule: ruleS, chunks: n, on_disk: resumed + done, done_here: done,
    points_done_here: done * CHUNK * nrad, secs_here: (performance.now() - t0) / 1000 }) + '\n');
  tick();
  if (list.length) await Promise.all(Array.from({ length: threads }, () => new Promise((res, rej) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { wasm, w: world, rule: run, ckpt } });
    const next = () => { if (k < list.length) { const c = list[k++]; w.postMessage([c, c * CHUNK, c * CHUNK + rows(c)]); } else { w.terminate(); res(); } };
    w.on('message', ([, h]) => { hdr = h; done++; tick(); next(); });
    w.on('error', rej); next();
  })));
  const secsRun = (performance.now() - t0) / 1000;
  if (hdr === null) hdr = header(await setup(wasm, world, run));   // every chunk was on disk
  if (plant === 'P4spoof') hdr = header(X);                        // PLANT P4, the read-back spoofed

  // the returned directions, rising d
  const s = new Float64Array(24), c = new Float64Array(24), hash = createHash('sha256');
  const L = 2 * (rule[0] + 1) * rule[1], iu = L / 2 + rule[0] * rule[1], dStar = (L + iu) * L + iu;
  const seen = new Uint8Array(ndir), vols = new Map(), smp = new Map(), sm = seed % 1009;
  let pts = 0, dirs = 0, badCount = 0;
  for (let q = 0; q < n; q++) {
    if (slice && q % slice) continue;
    const b = readFileSync(join(ckpt, `c${q}`));
    for (let j = 0; j < rows(q); j++) {
      const d = q * CHUNK + j, o = j * 200;
      if (plant === 'P1' && d === dStar) continue;   // PLANT P1: the named direction dropped
      seen[d]++; dirs++;
      const cnt = Number(b.readBigInt64LE(o + 192));
      if (cnt !== nrad) badCount++;
      if (cnt > 0) pts += cnt;
      for (let i = 0; i < 24; i++) {
        const p = b.readDoubleLE(o + 8 * i), t = s[i] + p;
        if (Math.abs(s[i]) >= Math.abs(p)) c[i] += (s[i] - t) + p; else c[i] += (p - t) + s[i];
        s[i] = t;
      }
      hash.update(b.subarray(o, o + 200));
      vols.set(d, b.readBigUInt64LE(o + 24));
      if (d % 1009 === sm) smp.set(d, Buffer.from(b.subarray(o, o + 200)));
    }
  }
  const tot = Array.from(s, (x, i) => x + c[i]);
  const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
  const bits = (x) => { ff[0] = x; return bb[0]; };
  const hex = (x) => '0x' + bits(x).toString(16).padStart(16, '0');
  const tp3 = (2 * Math.PI) ** 3, c0 = 1 / (24 * Math.PI * Math.PI), Xc = (pv) => -(pv / tp3 + c0);

  // G-AUDIT
  const ta = performance.now();
  const absent = seen.reduce((x, v) => x + (v ? 0 : 1), 0);
  const cov = absent === 0 && dirs === ndir && badCount === 0 && pts === ndir * nrad;
  const Y = await setup(wasm, world, rule);
  const rf = join(ckpt, 'ref.bin');
  execFileSync(ref, [...world.map(String), ruleS, String(sm), rf, String(threads)]);
  const R = readFileSync(rf);
  let volK = 0, volR = 0, volFirst = -1;
  for (let d = 0; d < ndir; d++) {
    if (slice && !seen[d]) continue;
    const v = vols.get(d), k1 = bits(Y.l2_vol_dir(d)), r1 = R.readBigUInt64LE(8 * d);
    if (v !== k1) { volK++; if (volFirst < 0) volFirst = d; }
    if (v !== r1) { volR++; if (volFirst < 0) volFirst = d; }
  }
  let sN = 0, sK = 0, sR = 0;
  const w = Buffer.alloc(200);
  for (let d = sm, i = 0; d < ndir; d += 1009, i++) {
    if (slice && !seen[d]) continue;
    sN++;
    const got = smp.get(d), o = 8 * ndir + 208 * i;
    word(Y, d, w, 0);
    if (!got || Buffer.compare(got, w) !== 0) sK++;
    if (!got || R.readDoubleLE(o) !== d || Buffer.compare(got.subarray(0, 192), R.subarray(o + 8, o + 200)) !== 0
      || Number(got.readBigInt64LE(192)) !== R.readDoubleLE(o + 200)) sR++;
  }
  const quadOk = [4, 5, 6].every((i) => Math.abs(tot[i]) < 1e-10);
  const audit = {
    coverage: { ok: cov, absent, duplicated: 0, dirs, points: pts },
    volume: { ok: volK === 0 && volR === 0, differ: volK + volR, differ_kernel: volK, differ_referee: volR, first: volFirst, checked: vols.size },
    quadrupole: { ok: quadOk, quad: [tot[4], tot[5], tot[6]] },
    sample: { ok: sK === 0 && sR === 0, seed, s: sm, directions: sN, differ: sK + sR, differ_kernel: sK, differ_referee: sR },
    d_star: dStar, secs: (performance.now() - ta) / 1000,
  };
  audit.ok = cov && audit.volume.ok && quadOk && audit.sample.ok;
  const rec = {
    kind: world[0], mask: world[1], off: world[2], level: 0, rule: ruleS, prerule: null, header_rule: hdr,
    ndir, nrad, dirs, points: pts, dirs_with_wrong_count: badCount, secs: secsRun, threads: `wasm x${threads}`,
    tot: tot.map(hex), pv: [tot[0], tot[1], tot[2]], x: [Xc(tot[0]), Xc(tot[1]), Xc(tot[2])],
    pv_in: [tot[0] - tot[16], tot[1] - tot[17], tot[2] - tot[18]], pv_out: [tot[16], tot[17], tot[18]],
    vol: tot[3], quad: [tot[4], tot[5], tot[6]], core: [tot[8] / 6.39, tot[9] / 6.39, tot[10] / 6.39],
    tier: 'wasm-cpu', plant, slice, chunks: n, chunks_resumed: resumed, host: process.platform + '/' + process.arch, node: process.version,
    lane_digest: hash.digest('hex'), kernel_digest: digest, gpu_digest: null,
    referee_digest: createHash('sha256').update(readFileSync(ref)).digest('hex'), audit, void: !audit.ok,
  };
  if (out) { writeFileSync(out + '.tmp', JSON.stringify(rec) + '\n'); renameSync(out + '.tmp', out); }
  if (out && !a.includes('--keep') && !plant && !slice) rmSync(ckpt, { recursive: true });
  console.log(`${rec.void ? 'VOID' : 'ok'} ${pts} ${rec.pv.map((x) => x.toFixed(10)).join(' ')} ${secsRun.toFixed(0)}s, audit ${audit.secs.toFixed(0)}s`);
}
