// The RIPPLES hosts' runner on the kernel (RIPPLES-1 amendment 3 item 9; RIPPLES-2 amendment 1 item 5): it executes a job file
// written by the Rust host (holon-kernel-ref/examples/ripples2_host.rs, ripples1_host.rs) on lanes C and D of the certified
// kernel and writes the call log that `ripples_ref replay` re-executes on the referee, bit for bit. It forms no row, no slope and
// no branch: every number is the kernel's, read back as bits.
//
// usage: node ripples_run.mjs <jobs.bin> <log.bin> [--kernel <wasm>] [--plant-ok]
//   The kernel's sha256 must be the certified 60a46681... unless --plant-ok (a planted copy for a plant run, never a read).
//
// Job frames (little-endian u64): tag 1 batch: lane (0 C, 1 D), fn, n, then n x 16 inputs (f64 bits).
//                                tag 2 export: id, nargs, args (f64 bits), nmem, mem words (inputs in memory).
//                                tag 3 export on outputs: id (1 pairsum or 5 slab), k, n, nargs, args: the export with memory O_k of
//                                the last n records executed (n <= 65536), logged as a tag 2 frame (its memory the lane's own
//                                outputs, each checked by the record replay).
// Log frames: tag 1: lane, fn, n, ret, n x 16 inputs, n x 48 outputs (one frame per call of at most 128 records);
//             tag 2: id, nargs, args, nret, rets, nmem, mem (as ripples_ref.rs documents).
import { readFileSync, openSync, writeSync, closeSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const [jobsPath, logPath] = argv;
const wasmPath = opt('--kernel', join(here, '..', 'kernel.wasm'));
// the certified 950-page kernel, and the joined 5788-page kernel of amendment 9 (XW0: every earlier pin byte-identical on it)
const CERTS = ['60a466815a693614e8848bbc1bd7323139b418eaacafde498a3d5170ece73be9', '4134a5bc22149e92f0d6bae7974aef9c8c194e584f9e33e4fec87b585955e4ed'];
const CERT = CERTS[0];
const wasmBytes = readFileSync(wasmPath);
const digest = createHash('sha256').update(wasmBytes).digest('hex');
if (!CERTS.includes(digest) && !argv.includes('--plant-ok')) {
  console.error(`ripples_run: kernel ${wasmPath} sha256 ${digest} is not the certified ${CERT}; refused`);
  process.exit(4);
}
const K = new WebAssembly.Instance(new WebAssembly.Module(wasmBytes), {}).exports;
K.sxc_init(); K.sxd_init();
const HEADC = 0x38E0000, CIO = HEADC + 0xCF000, PAIR = HEADC + 0x4000, LINE = HEADC + 0x1000;
const HEADD = 0x3AE0000, DIO = HEADD + 0x1000, KBLD = HEADD + 0x13000, COH0 = HEADD + 0x14000, COH1 = HEADD + 0x37000;

const jb = readFileSync(jobsPath);
const J = new BigUint64Array(jb.buffer, jb.byteOffset, jb.length / 8);
const fd = openSync(logPath, 'w');
let pending = [];
let pendingWords = 0;
const flush = () => { if (!pending.length) return; const all = new BigUint64Array(pendingWords); let o = 0; for (const a of pending) { all.set(a, o); o += a.length; } writeSync(fd, new Uint8Array(all.buffer)); pending = []; pendingWords = 0; };
const emit = (arr) => { pending.push(arr); pendingWords += arr.length; if (pendingWords > (1 << 22)) flush(); };
const fnv = (mem, addr, n) => {
  const dv = new DataView(mem.buffer);
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < n; i++) { let b = dv.getBigUint64(addr + 8 * i, true); for (let k = 0; k < 8; k++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; } }
  return h;
};
const bitsOf = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const fOf = (b) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, b, true); return d.getFloat64(0, true); };

let p = 0, nCalls = 0, nRecs = 0, nRefused = 0;
const recent = []; // O0 .. O5 of every record executed, for tag 3
const bitsOfOut = (dv, io, i, j) => dv.getBigUint64(io + 512 * i + 128 + 8 * j, true);
const t0 = Date.now();
while (p < J.length) {
  const tag = J[p++];
  if (tag === 1n) {
    const lane = Number(J[p]), fn = Number(J[p + 1]), n = Number(J[p + 2]);
    p += 3;
    const io = lane === 0 ? CIO : DIO;
    for (let c0 = 0; c0 < n; c0 += 128) {
      const m = Math.min(128, n - c0);
      const dv = new DataView(K.memory.buffer);
      for (let i = 0; i < m; i++) for (let j = 0; j < 16; j++) dv.setBigUint64(io + 512 * i + 8 * j, J[p + 16 * (c0 + i) + j], true);
      const ret = lane === 0 ? K.sxc_batch(fn, m) : K.sxd_batch(fn, m);
      const fr = new BigUint64Array(5 + 64 * m);
      fr[0] = 1n; fr[1] = BigInt(lane); fr[2] = BigInt(fn); fr[3] = BigInt(m); fr[4] = BigInt.asUintN(64, BigInt(ret));
      const dv2 = new DataView(K.memory.buffer);
      for (let i = 0; i < m; i++) {
        for (let j = 0; j < 16; j++) fr[5 + 16 * i + j] = J[p + 16 * (c0 + i) + j];
        for (let j = 0; j < 48; j++) fr[5 + 16 * m + 48 * i + j] = dv2.getBigUint64(io + 512 * i + 128 + 8 * j, true);
        recent.push([0, 1, 2, 3, 4, 5].map((j) => bitsOfOut(dv2, io, i, j)));
        if (recent.length > 196608) recent.splice(0, 65536);
      }
      nCalls++; nRecs += m; nRefused += m - ret;
      emit(fr);
    }
    p += 16 * n;
  } else if (tag === 2n) {
    const id = Number(J[p]), na = Number(J[p + 1]);
    const args = J.slice(p + 2, p + 2 + na);
    p += 2 + na;
    const nm = Number(J[p]);
    const memIn = J.slice(p + 1, p + 1 + nm);
    p += 1 + nm;
    const a = Array.from(args, fOf);
    let rets = [], memOut = memIn;
    const put = (addr, words) => { const dv = new DataView(K.memory.buffer); words.forEach((w, i) => dv.setBigUint64(addr + 8 * i, w, true)); };
    const get = (addr, n) => { const dv = new DataView(K.memory.buffer); return BigUint64Array.from({ length: n }, (_, i) => dv.getBigUint64(addr + 8 * i, true)); };
    if (id === 1) { put(PAIR, memIn); rets = [bitsOf(K.sxc_pairsum(a[0]))]; }
    else if (id === 2) { const r = K.sxd_coh(a[0]); const s = 2 * a[0] + 1; rets = [BigInt(r), fnv(K.memory, (a[0] - 1) % 2 === 0 ? COH0 : COH1, s * s * s * 8)]; memOut = new BigUint64Array(0); }
    else if (id === 3) { rets = [bitsOf(K.sxd_pctl(a[0], a[1]))]; memOut = new BigUint64Array(0); }
    else if (id === 4) { rets = [BigInt(K.sxd_kernel(a[0]))]; memOut = get(KBLD, 432); }
    else if (id === 5) { put(PAIR, memIn); rets = [bitsOf(K.sxc_slab(a[0], a[1], a[2]))]; }
    else if (id === 8) { put(HEADC + 0x40, memIn); const r = K.sxc_chain(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8]); rets = [BigInt(r)]; memOut = BigUint64Array.from([...memIn, ...get(HEADC + 0x80, 4)]); }
    else if (id === 6) { put(LINE, memIn); const r = K.sxc_line(a[0], a[1]); const out = get(LINE, 2 * a[0]); memOut = new BigUint64Array(memIn.length + out.length); memOut.set(memIn); memOut.set(out, memIn.length); rets = [BigInt(r)]; }
    else throw new Error(`ripples_run: unknown export id ${id}`);
    const fr = new BigUint64Array(3 + na + 1 + rets.length + 1 + memOut.length);
    let o = 0;
    fr[o++] = 2n; fr[o++] = BigInt(id); fr[o++] = BigInt(na); fr.set(args, o); o += na;
    fr[o++] = BigInt(rets.length); for (const r of rets) fr[o++] = BigInt.asUintN(64, r);
    fr[o++] = BigInt(memOut.length); fr.set(memOut, o);
    nCalls++;
    emit(fr);
  } else if (tag === 3n) {
    const id = Number(J[p]), k = Number(J[p + 1]), n = Number(J[p + 2]), na = Number(J[p + 3]);
    const args = J.slice(p + 4, p + 4 + na);
    p += 4 + na;
    if (n < 1 || n > 65536 || n > recent.length || k > 5 || (id !== 1 && id !== 5)) throw new Error(`ripples_run: bad tag 3 id ${id} k ${k} n ${n}`);
    const vals = BigUint64Array.from(recent.slice(recent.length - n).map((o) => o[k]));
    const dv = new DataView(K.memory.buffer);
    vals.forEach((w, i) => dv.setBigUint64(PAIR + 8 * i, w, true));
    const a = Array.from(args, fOf);
    const r = id === 1 ? bitsOf(K.sxc_pairsum(a[0])) : bitsOf(K.sxc_slab(a[0], a[1], a[2]));
    const fr = new BigUint64Array(3 + na + 2 + 1 + n);
    let o = 0;
    fr[o++] = 2n; fr[o++] = BigInt(id); fr[o++] = BigInt(na); fr.set(args, o); o += na;
    fr[o++] = 1n; fr[o++] = r; fr[o++] = BigInt(n); fr.set(vals, o);
    nCalls++;
    emit(fr);
  } else throw new Error(`ripples_run: bad job tag ${tag} at word ${p - 1}`);
}
flush();
closeSync(fd);
console.log(`ripples_run: kernel ${digest.slice(0, 16)}..., ${nCalls} calls, ${nRecs} records, ${nRefused} refused, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
