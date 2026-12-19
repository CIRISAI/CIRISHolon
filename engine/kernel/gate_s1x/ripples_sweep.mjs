// RIPPLES-1's sweeps on lane C, for gates whose records are every point of a lattice (G-C6's W-SHARP route: "every lattice k of
// 729^3 is read", SPEC_S1X_AMEND7 section 2.5). The kernel runs in worker threads, one WebAssembly instance each; the records of a
// fixed index range are digested (word-level FNV-1a 64 over the outputs' bits, in record order) and the digests are written with
// the range. `ripples1_host sweep` recomputes every range on the referee and compares the digests; the gate is then read on the
// referee's bits, which equal the lane's wherever the digests are equal. Nothing here forms a gate or a branch.
//
// usage: node ripples_sweep.mjs ladsharp <sigma^2 bits, six hex words comma-separated> <out.tsv> [--workers N] [--ranges R]
//   ladsharp: for k = m0 + 729 (m1 + 729 m2), tiers j = 0 .. 5: fn 8 [729, m0, m1, m2, j, sigma_j^2], sigma_j^2 the Rust host's bits
//   (`ripples1_host sig2 <s_pl>`); digest of O0.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// the certified 950-page kernel, and the joined 5788-page kernel of amendment 9 (XW0: every earlier pin byte-identical on it)
const CERTS = ['60a466815a693614e8848bbc1bd7323139b418eaacafde498a3d5170ece73be9', '4134a5bc22149e92f0d6bae7974aef9c8c194e584f9e33e4fec87b585955e4ed'];
const CERT = CERTS[0];
const L = 729, NK = L * L * L;
const P64 = 0x100000001b3n, M64 = 0xffffffffffffffffn;

if (isMainThread) {
  const argv = process.argv.slice(2);
  const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
  const [kind, spl, outPath] = argv;
  const W = +opt('--workers', '12'), R = +opt('--ranges', '729'), ONLY = +opt('--only', String(R));
  const wasm = readFileSync(join(here, '..', 'kernel.wasm'));
  if (!CERTS.includes(createHash('sha256').update(wasm).digest('hex'))) { console.error('ripples_sweep: the kernel is not the certified one'); process.exit(4); }
  if (kind !== 'ladsharp') { console.error('ripples_sweep: unknown kind'); process.exit(2); }
  // ranges of k: R equal ranges (729 by default: one m2 plane each)
  const ranges = Array.from({ length: R }, (_, r) => [Math.floor((NK * r) / R), Math.floor((NK * (r + 1)) / R)]);
  const results = new Array(ONLY);
  let next = 0, done = 0;
  const t0 = Date.now();
  await new Promise((resolve) => {
    for (let w = 0; w < Math.min(W, ONLY); w++) {
      const wk = new Worker(new URL(import.meta.url), { workerData: { wasm, sig2: spl.split(',').map((h) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(h), true); return d.getFloat64(0, true); }) } });
      const feed = () => { if (next < ONLY) { const r = next++; wk.postMessage({ r, lo: ranges[r][0], hi: ranges[r][1] }); } else wk.terminate(); };
      wk.on('message', (m) => { results[m.r] = m; done++; if (done % 50 === 0) process.stderr.write(`ripples_sweep: ${done} of ${R} ranges, ${((Date.now() - t0) / 1000).toFixed(0)} s\n`); if (done === ONLY) resolve(); feed(); });
      wk.on('error', (e) => { console.error(e); process.exit(1); });
      feed();
    }
  });
  const lines = ['#range\tk_lo\tk_hi\trecords\trefused\tdigest'];
  results.forEach((m, r) => lines.push(`${r}\t${ranges[r][0]}\t${ranges[r][1]}\t${m.n}\t${m.refused}\t0x${m.h.toString(16).padStart(16, '0')}`));
  writeFileSync(outPath, lines.join('\n') + '\n');
  console.log(`ripples_sweep ${kind} sigma^2 ${spl}: ${ONLY} of ${R} ranges, ${results.reduce((a, m) => a + m.n, 0)} records, ${results.reduce((a, m) => a + m.refused, 0)} refused, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} else {
  const K = new WebAssembly.Instance(new WebAssembly.Module(workerData.wasm), {}).exports;
  K.sxc_init();
  const CIO = 0x38E0000 + 0xCF000;
  const sig2 = workerData.sig2;
  parentPort.on('message', ({ r, lo, hi }) => {
    let h = 0xcbf29ce484222325n, n = 0, refused = 0;
    const per = 21; // k per batch: 126 records
    for (let k0 = lo; k0 < hi; k0 += per) {
      const kk = Math.min(per, hi - k0);
      const dv = new DataView(K.memory.buffer);
      let i = 0;
      for (let k = k0; k < k0 + kk; k++) {
        const m0 = k % L, m1 = Math.floor(k / L) % L, m2 = Math.floor(k / (L * L));
        for (let j = 0; j < 6; j++) {
          const o = CIO + 512 * i;
          dv.setFloat64(o, L, true); dv.setFloat64(o + 8, m0, true); dv.setFloat64(o + 16, m1, true); dv.setFloat64(o + 24, m2, true);
          dv.setFloat64(o + 32, j, true); dv.setFloat64(o + 40, sig2[j], true);
          for (let q = 6; q < 16; q++) dv.setFloat64(o + 8 * q, 0, true);
          i++;
        }
      }
      const ret = K.sxc_batch(8, i);
      refused += i - ret;
      const d2 = new DataView(K.memory.buffer);
      for (let q = 0; q < i; q++) { h ^= d2.getBigUint64(CIO + 512 * q + 128, true); h = (h * P64) & M64; }
      n += i;
    }
    parentPort.postMessage({ r, n, refused, h });
  });
}
