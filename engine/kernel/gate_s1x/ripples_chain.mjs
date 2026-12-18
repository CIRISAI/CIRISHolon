// RIPPLES-1's capacity of entanglement on lane C (C-4; SPEC_S1X_AMEND7 sections 2.4, 5; RIPPLES1_AMEND3.md item 9): chain groups, each
// one (L, R, axis, carrier, state, cone rule, drop, the state's parameter) over every transverse momentum (m_b, m_c), linear index
// m_b + L m_c; on the device unit (chain mode) in chunks, every chain's return 1 and guard flag 0 required, every chain
// s0 + 1009 i recomputed on the kernel (s0 the FNV-1a of the group's line mod 1009); the transverse totals (entropy, capacity) are
// the kernel's sxc_pairsum over the chains in index order. `ripples1_host chain-replay` re-executes every chain on the referee.
// usage: node ripples_chain.mjs <groups.tsv> <outdir> --device <sxc>   (inside gpu_run.sh)
//   groups.tsv: tag L R axis p state cone drop par0      (drop: -1, or the layer dropped on the (0, 0) chain only, G-CAP-P)
import { readFileSync, writeFileSync, openSync, writeSync, closeSync, unlinkSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const [gPath, outDir] = argv;
const DEV = opt('--device');
const CH = +opt('--chunk', '65536');
mkdirSync(outDir, { recursive: true });
const wasm = readFileSync(join(here, '..', 'kernel.wasm'));
// the certified 950-page kernel, and the joined 5788-page kernel of amendment 9 (XW0: every earlier pin byte-identical on it)
const CERTS = ['60a466815a693614e8848bbc1bd7323139b418eaacafde498a3d5170ece73be9', '4134a5bc22149e92f0d6bae7974aef9c8c194e584f9e33e4fec87b585955e4ed'];
const CERT = CERTS[0];
if (!CERTS.includes(createHash('sha256').update(wasm).digest('hex'))) { console.error('ripples_chain: the kernel is not the certified one'); process.exit(4); }
const K = new WebAssembly.Instance(new WebAssembly.Module(wasm), {}).exports;
K.sxc_init();
const HEADC = 0x38E0000, PAIR = HEADC + 0x4000;
const bitsOf = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const fOf = (b) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, b, true); return d.getFloat64(0, true); };
const fnvStr = (s) => { let h = 0xcbf29ce484222325n; for (const c of Buffer.from(s)) { h ^= BigInt(c); h = (h * 0x100000001b3n) & 0xffffffffffffffffn; } return h; };
const hx = (b) => '0x' + b.toString(16).padStart(16, '0');
const groups = readFileSync(gPath, 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((line) => {
  const f = line.split('\t');
  const [L, R, axis, p, state, cone, drop, par0] = f.slice(1).map(Number);
  return { line, tag: f[0], L, R, axis, p, state, cone, drop, par0, n: L * L };
});
const chainArgs = (g, i) => [g.L, g.R, g.axis, g.p, g.state, g.cone, i % g.L, Math.floor(i / g.L), i === 0 ? g.drop : -1];
function kernelChain(g, i) {
  const dv = new DataView(K.memory.buffer);
  for (let j = 0; j < 8; j++) dv.setFloat64(HEADC + 0x40 + 8 * j, j === 0 ? g.par0 : 0, true);
  const r = K.sxc_chain(...chainArgs(g, i));
  const d2 = new DataView(K.memory.buffer);
  return [BigInt(r), ...[0, 1, 2, 3].map((j) => d2.getBigUint64(HEADC + 0x80 + 8 * j, true))];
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
const fd = openSync(join(outDir, 'chains.bin'), 'w');
const lines = ['#tag\tL\tR\taxis\tp\tstate\tcone\tdrop\tpar0\tentropy_total\tcapacity_total\tchains\tbad_returns\tguard_flags\taudited\taudit_differ\tmax_sweeps'];
let badAll = 0;
for (const g of groups) {
  const out = new BigUint64Array(5 * g.n); // ret, e, c, sweeps, rotations per chain
  let bad = 0, flags = 0;
  for (let c0 = 0; c0 < g.n; c0 += CH) {
    const m = Math.min(CH, g.n - c0);
    const inb = new BigUint64Array(1 + 17 * m);
    inb[0] = BigInt(m);
    for (let i = 0; i < m; i++) {
      chainArgs(g, c0 + i).forEach((v, j) => { inb[1 + 17 * i + j] = BigInt.asUintN(64, BigInt(v)); });
      inb[1 + 17 * i + 9] = bitsOf(g.par0);
      for (let j = 1; j < 8; j++) inb[1 + 17 * i + 9 + j] = 0n;
    }
    const fin = join(outDir, 'chain_in.bin'), fout = join(outDir, 'chain_out.bin');
    writeFileSync(fin, new Uint8Array(inb.buffer));
    const temp = () => +execFileSync('nvidia-smi', ['--query-gpu=temperature.gpu', '--format=csv,noheader']).toString().trim();
    if (temp() >= 80) { while (temp() > 72) execFileSync('sleep', ['10']); }
    execFileSync(DEV, ['chain', fin, fout, '64', '0', '1', '1'], { stdio: 'inherit' });
    const ob = readFileSync(fout);
    const O = new BigUint64Array(ob.buffer, ob.byteOffset, ob.length / 8);
    for (let i = 0; i < m; i++) {
      const k = c0 + i;
      out[5 * k] = O[6 * i];
      if (O[6 * i] !== 1n) bad++;
      if (O[6 * i + 1] !== 0n) flags++;
      for (let j = 0; j < 4; j++) out[5 * k + 1 + j] = O[6 * i + 2 + j];
    }
    unlinkSync(fin); unlinkSync(fout);
  }
  const s0 = Number(fnvStr(g.line) % 1009n);
  let aud = 0, adiff = 0;
  for (let i = s0; i < g.n; i += 1009) {
    const k = kernelChain(g, i);
    aud++;
    for (let j = 0; j < 5; j++) if (k[j] !== out[5 * i + j]) { adiff++; break; }
  }
  const e = Array.from({ length: g.n }, (_, i) => out[5 * i + 1]);
  const c = Array.from({ length: g.n }, (_, i) => out[5 * i + 2]);
  let maxsw = 0;
  for (let i = 0; i < g.n; i++) maxsw = Math.max(maxsw, fOf(out[5 * i + 3]));
  writeSync(fd, new Uint8Array(out.buffer));
  lines.push([g.tag, g.L, g.R, g.axis, g.p, g.state, g.cone, g.drop, g.par0, hx(pairsumAll(e)), hx(pairsumAll(c)), g.n, bad, flags, aud, adiff, maxsw].join('\t'));
  badAll += bad + flags + adiff;
  process.stderr.write(`ripples_chain: ${g.tag} L ${g.L} R ${g.R} axis ${g.axis}: ${g.n} chains, ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
}
closeSync(fd);
writeFileSync(join(outDir, 'results.tsv'), lines.join('\n') + '\n');
console.log(`ripples_chain: ${groups.length} groups, bad returns, flags and audit differences ${badAll}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exit(badAll === 0 ? 0 : 1);
