// RIPPLES-1's production of two-point functions on lane C (RIPPLES1_AMEND3.md item 9; SPEC_S1X_AMEND7.md sections 1, 2.2, 5):
// for each spec, P_O(k) = S / f64(L^3), S the bound tree of the L^3 summands, taken as lane C's bsum records of b = 10 (the block
// sums), combined by the kernel's sxc_pairsum over aligned groups (section 1's split). On the device (unit sxc) every record's
// guard flag must be 0 and its outputs O2 .. O47 must be +0; every record r = s0 + 1009 i is recomputed on the kernel (section 5's
// audit), s0 = FNV-1a of the spec's base record mod 1009. The Rust referee then replays every block (ripples1_host replay) before
// any row is formed. Nothing here forms a slope or a branch.
//
// usage: node ripples_po.mjs <specs.tsv> <outdir> (--device <sxc binary> | --kernel | --finish) [--chunk <records>]
//   --device runs only the device chunks (the step inside gpu_run.sh's lock) and leaves them in <outdir>/chunk_*.bin;
//   --finish (outside the lock) reads the chunks, runs the kernel audit and the sxc_pairsum combination, writes the outputs.
//   specs.tsv: tag L d0 d1 d2 p state vertex rule par0 par1 par2 skip0   (tab separated; '#' lines ignored)
//   writes <outdir>/blocks.bin (per spec in order: nblk x (O0, O1) as u64) and <outdir>/results.tsv
//   On the device this script runs inside engine/kernel/gate_s1x/gpu_run.sh (the scheduler and the device lock).
import { readFileSync, writeFileSync, openSync, writeSync, closeSync, unlinkSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const [specPath, outDir] = argv;
const DEV = opt('--device');
const FINISH = argv.includes('--finish');
const CH = +opt('--chunk', String(1 << 18));
if (!DEV && !FINISH && !argv.includes('--kernel')) { console.error('ripples_po: --device <sxc>, --kernel or --finish'); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const wasm = readFileSync(join(here, '..', 'kernel.wasm'));
// the certified 950-page kernel, and the joined 5788-page kernel of amendment 9 (XW0: every earlier pin byte-identical on it)
const CERTS = ['60a466815a693614e8848bbc1bd7323139b418eaacafde498a3d5170ece73be9', '4134a5bc22149e92f0d6bae7974aef9c8c194e584f9e33e4fec87b585955e4ed'];
const CERT = CERTS[0];
if (!CERTS.includes(createHash('sha256').update(wasm).digest('hex')) && !argv.includes('--plant-ok')) { console.error('ripples_po: the kernel is not the certified one'); process.exit(4); }
const K = new WebAssembly.Instance(new WebAssembly.Module(wasm), {}).exports;
K.sxc_init();
const HEADC = 0x38E0000, CIO = HEADC + 0xCF000, PAIR = HEADC + 0x4000;
const B = 10, NB = 1 << B;

const bitsOf = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const fOf = (b) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, b, true); return d.getFloat64(0, true); };
const fnvWords = (words) => { let h = 0xcbf29ce484222325n; for (let b of words) { for (let k = 0; k < 8; k++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; } } return h; };
const hx = (b) => '0x' + b.toString(16).padStart(16, '0');

const specs = readFileSync(specPath, 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => {
  const f = l.split('\t');
  const v = f.slice(1).map(Number);
  const [L, d0, d1, d2, p, state, vertex, rule, a0, a1, a2, skip0] = v;
  const n3 = L * L * L;
  return { tag: f[0], L, base: [L, 0, 0, 0, d0, d1, d2, p, state, vertex, rule, a0, a1, a2, 0, 0], skip0, n3, nblk: Math.ceil(n3 / NB) };
});
const rec = (s, blk) => { const r = s.base.slice(); r[15] = B + 32 * s.skip0 + 64 * blk; return r; };

// the kernel on a list of records of fn 3: returns [O0 bits, O1 bits, refused]
function kernelRecs(rs) {
  const out = [];
  for (let c = 0; c < rs.length; c += 128) {
    const m = Math.min(128, rs.length - c);
    const dv = new DataView(K.memory.buffer);
    for (let i = 0; i < m; i++) rs[c + i].forEach((v, j) => dv.setFloat64(CIO + 512 * i + 8 * j, v, true));
    K.sxc_batch(3, m);
    const d2 = new DataView(K.memory.buffer);
    for (let i = 0; i < m; i++) out.push([d2.getBigUint64(CIO + 512 * i + 128, true), d2.getBigUint64(CIO + 512 * i + 136, true), d2.getFloat64(CIO + 512 * i + 128 + 8 * 47, true)]);
  }
  return out;
}
// the bound tree of n values by sxc_pairsum over aligned groups of 65536, recursively (section 1's split)
function pairsumAll(vals) {
  let v = vals;
  while (v.length > 1 || v === vals) {
    const nxt = [];
    for (let i = 0; i < v.length; i += 65536) {
      const g = v.slice(i, i + 65536);
      const dv = new DataView(K.memory.buffer);
      g.forEach((w, k) => dv.setBigUint64(PAIR + 8 * k, w, true));
      nxt.push(bitsOf(K.sxc_pairsum(g.length)));
    }
    v = nxt;
    if (v.length === 1) break;
  }
  return v[0];
}

// every spec's block sums
const res = specs.map((s) => ({ o0: new BigUint64Array(s.nblk), o1: new BigUint64Array(s.nblk) }));
let badDev = 0, flags = 0;
const t0 = Date.now();
if (DEV || FINISH) {
  // all records of all specs, in order, in chunks of CH
  const total = specs.reduce((a, s) => a + s.nblk, 0);
  let si = 0, bi = 0;
  for (let c0 = 0; c0 < total; c0 += CH) {
    const m = Math.min(CH, total - c0);
    const map = [];
    const inb = new BigUint64Array(1 + 17 * m);
    inb[0] = BigInt(m);
    for (let i = 0; i < m; i++) {
      const s = specs[si];
      inb[1 + 17 * i] = 3n;
      rec(s, bi).forEach((v, j) => { inb[2 + 17 * i + j] = bitsOf(v); });
      map.push([si, bi]);
      if (++bi === s.nblk) { si++; bi = 0; }
    }
    // resumable: a finished chunk's (O0, O1, flag, nonzero-output count) are kept in chunk_<n>.bin and not run again
    const cpath = join(outDir, `chunk_${c0 / CH}.bin`);
    let O;
    if (existsSync(cpath)) {
      const cb = readFileSync(cpath);
      O = new BigUint64Array(cb.buffer, cb.byteOffset, cb.length / 8);
    } else if (FINISH) {
      console.error(`ripples_po --finish: chunk ${c0 / CH} is missing; run --device first`);
      process.exit(3);
    } else {
      const fin = join(outDir, 'dev_in.bin'), fout = join(outDir, 'dev_out.bin');
      writeFileSync(fin, new Uint8Array(inb.buffer));
      // pacing under the lead's rules (stop at 83 C): at 81 C or above, the card is let cool to 78 C before the next chunk
      const temp = () => +execFileSync('nvidia-smi', ['--query-gpu=temperature.gpu', '--format=csv,noheader']).toString().trim();
      if (temp() >= 81) { while (temp() > 78) execFileSync('sleep', ['5']); }
      execFileSync(DEV, ['rec', fin, fout, '256', '0', '1', '1'], { stdio: 'inherit' });
      const ob = readFileSync(fout);
      const F = new BigUint64Array(ob.buffer, ob.byteOffset, ob.length / 8);
      O = new BigUint64Array(4 * m);
      for (let i = 0; i < m; i++) {
        O[4 * i] = F[49 * i]; O[4 * i + 1] = F[49 * i + 1]; O[4 * i + 2] = F[49 * i + 48];
        let nz = 0n; for (let j = 2; j < 48; j++) if (F[49 * i + j] !== 0n) nz++;
        O[4 * i + 3] = nz;
      }
      unlinkSync(fin); unlinkSync(fout);
      writeFileSync(cpath, new Uint8Array(O.buffer));
    }
    for (let i = 0; i < m; i++) {
      const [s, b] = map[i];
      res[s].o0[b] = O[4 * i];
      res[s].o1[b] = O[4 * i + 1];
      if (O[4 * i + 2] !== 0n) flags++;
      if (O[4 * i + 3] !== 0n) badDev++;
    }
    process.stderr.write(`ripples_po: device chunk ${c0 / CH + 1} of ${Math.ceil(total / CH)} (${m} records), ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
  }
  if (DEV) {
    console.log(`ripples_po --device: ${total} records in ${Math.ceil(total / CH)} chunks, device nonzero outputs ${badDev}, guard flags ${flags}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    process.exit(badDev === 0 && flags === 0 ? 0 : 1);
  }
} else {
  specs.forEach((s, si) => {
    const out = kernelRecs(Array.from({ length: s.nblk }, (_, b) => rec(s, b)));
    out.forEach(([a, b, r], k) => { res[si].o0[k] = a; res[si].o1[k] = b; if (r !== 0) badDev++; });
  });
}
// the audit (device) and the combination (kernel), per spec
const fd = openSync(join(outDir, 'blocks.bin'), 'w');
const lines = ['#tag\tL\td\tp\tstate\tvertex\trule\tpar\tskip0\tS\tP\tnblk\tfnv_o0\taudited\taudit_differ\tdevice_nonzero_outputs\tguard_flags'];
specs.forEach((s, si) => {
  const r = res[si];
  let aud = 0, adiff = 0;
  if (FINISH) {
    const s0 = Number(fnvWords(s.base.map(bitsOf)) % 1009n);
    const idx = [];
    for (let b = s0; b < s.nblk; b += 1009) idx.push(b);
    const k = kernelRecs(idx.map((b) => rec(s, b)));
    idx.forEach((b, i) => { aud++; if (k[i][0] !== r.o0[b] || k[i][1] !== r.o1[b]) adiff++; });
  }
  const S = pairsumAll(Array.from(r.o0));
  const P = fOf(S) / (s.L * s.L * s.L);
  const both = new BigUint64Array(2 * s.nblk);
  for (let b = 0; b < s.nblk; b++) { both[2 * b] = r.o0[b]; both[2 * b + 1] = r.o1[b]; }
  writeSync(fd, new Uint8Array(both.buffer));
  const bb = s.base;
  lines.push([s.tag, s.L, `${bb[4]},${bb[5]},${bb[6]}`, bb[7], bb[8], bb[9], bb[10], `${bb[11]},${bb[12]},${bb[13]}`, s.skip0, hx(S), hx(bitsOf(P)), s.nblk, hx(fnvWords(r.o0)), aud, adiff, badDev, flags].join('\t'));
});
closeSync(fd);
writeFileSync(join(outDir, 'results.tsv'), lines.join('\n') + '\n');
for (const f of readdirSync(outDir)) if (/^chunk_\d+\.bin$/.test(f)) unlinkSync(join(outDir, f));
console.log(`ripples_po: ${specs.length} specs, ${res.reduce((a, r) => a + r.o0.length, 0)} records on ${FINISH ? 'the device' : 'the kernel'}, device nonzero outputs ${badDev}, guard flags ${flags}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exit(badDev === 0 && flags === 0 ? 0 : 1);
