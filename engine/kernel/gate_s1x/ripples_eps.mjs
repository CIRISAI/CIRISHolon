// RIPPLES-1 step 5 (SPEC_S1X_AMEND7 section 10; RIPPLES1_AMEND3.md items 4 and 9): the walk's closure prices eps_j on lane C, carrier 0
// (the beat), for each series (kappa, d, window) and tier j = 1 .. 6. Every alias of the tier, (3^j)^3 of them, as absum records of
// b = 10 on the device unit (resumable chunks; guard flags 0; outputs O5 .. O47 +0); every record s0 + 1009 i recomputed on the
// kernel; the five trees (W, S_0 .. S_3) combined by the kernel's sxc_pairsum over the blocks; eps_j by the lane's price (fn 7) on
// the kernel. `ripples1_host eps-replay` re-executes every block and every price on the referee. Nothing here forms a branch.
// usage: node ripples_eps.mjs <series.tsv> <outdir> --device <sxc>     (inside gpu_run.sh)
//   series.tsv: tag j kappa dh0 dh1 dh2 dz0 dz1 dz2 win car m2   (one line per (series, tier); every value as its decimal f64)
import { readFileSync, writeFileSync, unlinkSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const [sPath, outDir] = argv;
const DEV = opt('--device');
const CH = +opt('--chunk', String(1 << 18));
mkdirSync(outDir, { recursive: true });
const wasm = readFileSync(join(here, '..', 'kernel.wasm'));
// the certified 950-page kernel, and the joined 5788-page kernel of amendment 9 (XW0: every earlier pin byte-identical on it)
const CERTS = ['60a466815a693614e8848bbc1bd7323139b418eaacafde498a3d5170ece73be9', '4134a5bc22149e92f0d6bae7974aef9c8c194e584f9e33e4fec87b585955e4ed'];
const CERT = CERTS[0];
if (!CERTS.includes(createHash('sha256').update(wasm).digest('hex'))) { console.error('ripples_eps: the kernel is not the certified one'); process.exit(4); }
const K = new WebAssembly.Instance(new WebAssembly.Module(wasm), {}).exports;
K.sxc_init();
const HEADC = 0x38E0000, CIO = HEADC + 0xCF000, PAIR = HEADC + 0x4000;
const bitsOf = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const fOf = (b) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, b, true); return d.getFloat64(0, true); };
const fnvWords = (ws) => { let h = 0xcbf29ce484222325n; for (let b of ws) { for (let k = 0; k < 8; k++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; } } return h; };
const hx = (b) => '0x' + b.toString(16).padStart(16, '0');
const series = readFileSync(sPath, 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => {
  const f = l.split('\t');
  const v = f.slice(1).map(Number);
  const [j, kappa, d0, d1, d2, z0, z1, z2, win, car, m2] = v;
  const bi = 3 ** j, total = car === 0 ? bi * bi * bi : bi;
  return { tag: f[0], base: [j, kappa, d0, d1, d2, z0, z1, z2, win, car, 0, 10, 0, m2, 0, 0], nblk: Math.ceil(total / 1024) };
});
const rec = (s, b) => { const r = s.base.slice(); r[10] = b; return r; };
function kernelRecs(fn, rs) {
  const out = [];
  for (let c = 0; c < rs.length; c += 128) {
    const m = Math.min(128, rs.length - c);
    const dv = new DataView(K.memory.buffer);
    for (let i = 0; i < m; i++) rs[c + i].forEach((v, j) => dv.setFloat64(CIO + 512 * i + 8 * j, v, true));
    K.sxc_batch(fn, m);
    const d2 = new DataView(K.memory.buffer);
    for (let i = 0; i < m; i++) out.push([0, 1, 2, 3, 4, 47].map((j) => d2.getBigUint64(CIO + 512 * i + 128 + 8 * j, true)));
  }
  return out;
}
function pairsumAll(vals) {
  let v = vals;
  do {
    const nxt = [];
    for (let i = 0; i < v.length; i += 65536) {
      const g = v.slice(i, i + 65536);
      const dv = new DataView(K.memory.buffer);
      g.forEach((w, k) => dv.setBigUint64(PAIR + 8 * k, w, true));
      nxt.push(bitsOf(K.sxc_pairsum(g.length)));
    }
    v = nxt;
  } while (v.length > 1);
  return v[0];
}
const t0 = Date.now();
const res = series.map((s) => Array.from({ length: 5 }, () => new BigUint64Array(s.nblk)));
let flags = 0, nonzero = 0;
const total = series.reduce((a, s) => a + s.nblk, 0);
let si = 0, bi = 0;
for (let c0 = 0; c0 < total; c0 += CH) {
  const m = Math.min(CH, total - c0);
  const map = [];
  const inb = new BigUint64Array(1 + 17 * m);
  inb[0] = BigInt(m);
  for (let i = 0; i < m; i++) {
    inb[1 + 17 * i] = 6n;
    rec(series[si], bi).forEach((v, j) => { inb[2 + 17 * i + j] = bitsOf(v); });
    map.push([si, bi]);
    if (++bi === series[si].nblk) { si++; bi = 0; }
  }
  const cpath = join(outDir, `chunk_${c0 / CH}.bin`);
  let O;
  if (existsSync(cpath)) {
    const cb = readFileSync(cpath);
    O = new BigUint64Array(cb.buffer, cb.byteOffset, cb.length / 8);
  } else {
    const fin = join(outDir, 'dev_in.bin'), fout = join(outDir, 'dev_out.bin');
    writeFileSync(fin, new Uint8Array(inb.buffer));
    const temp = () => +execFileSync('nvidia-smi', ['--query-gpu=temperature.gpu', '--format=csv,noheader']).toString().trim();
    if (temp() >= 81) { while (temp() > 78) execFileSync('sleep', ['5']); }
    execFileSync(DEV, ['rec', fin, fout, '256', '0', '1', '1'], { stdio: 'inherit' });
    const ob = readFileSync(fout);
    const F = new BigUint64Array(ob.buffer, ob.byteOffset, ob.length / 8);
    O = new BigUint64Array(7 * m);
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < 5; j++) O[7 * i + j] = F[49 * i + j];
      O[7 * i + 5] = F[49 * i + 48];
      let nz = 0n; for (let j = 5; j < 48; j++) if (F[49 * i + j] !== 0n) nz++;
      O[7 * i + 6] = nz;
    }
    unlinkSync(fin); unlinkSync(fout);
    writeFileSync(cpath, new Uint8Array(O.buffer));
  }
  for (let i = 0; i < m; i++) {
    const [s, b] = map[i];
    for (let j = 0; j < 5; j++) res[s][j][b] = O[7 * i + j];
    if (O[7 * i + 5] !== 0n) flags++;
    if (O[7 * i + 6] !== 0n) nonzero++;
  }
  process.stderr.write(`ripples_eps: chunk ${c0 / CH + 1} of ${Math.ceil(total / CH)}, ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
}
const lines = ['#tag\tj\tkappa\td\twin\tW\tS0\tS1\tS2\tS3\teps\tnblk\tfnv_W\taudited\taudit_differ'];
let auditBad = 0;
series.forEach((s, k) => {
  const s0 = Number(fnvWords(s.base.map(bitsOf)) % 1009n);
  let aud = 0, ad = 0;
  const idx = [];
  for (let b = s0; b < s.nblk; b += 1009) idx.push(b);
  const kr = kernelRecs(6, idx.map((b) => rec(s, b)));
  idx.forEach((b, i) => { aud++; for (let j = 0; j < 5; j++) if (kr[i][j] !== res[k][j][b]) { ad++; break; } });
  auditBad += ad;
  const t = [0, 1, 2, 3, 4].map((j) => pairsumAll(Array.from(res[k][j])));
  const pr = kernelRecs(7, [[...t.map(fOf), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]])[0];
  lines.push([s.tag, s.base[0], s.base[1], `${s.base[2]},${s.base[3]},${s.base[4]}`, s.base[8], ...t.map(hx), hx(pr[0]), s.nblk, hx(fnvWords(res[k][0])), aud, ad].join('\t'));
});
writeFileSync(join(outDir, 'results.tsv'), lines.join('\n') + '\n');
const blocks = new BigUint64Array(5 * total);
let o = 0;
series.forEach((s, k) => { for (let b = 0; b < s.nblk; b++) for (let j = 0; j < 5; j++) blocks[o++] = res[k][j][b]; });
writeFileSync(join(outDir, 'blocks.bin'), new Uint8Array(blocks.buffer));
for (const f of readdirSync(outDir)) if (/^chunk_\d+\.bin$/.test(f)) unlinkSync(join(outDir, f));
console.log(`ripples_eps: ${series.length} (series, tier) rows, ${total} records on the device, guard flags ${flags}, nonzero outputs ${nonzero}, audit differences ${auditBad}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exit(flags === 0 && nonzero === 0 && auditBad === 0 ? 0 : 1);
