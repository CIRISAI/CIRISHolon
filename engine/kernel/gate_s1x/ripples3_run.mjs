// RIPPLES-3 amendment 1 item 6: lane D-W on the joined kernel. Reads a job file, one call per line, runs it on kernel.wasm and
// writes the call log the referee (ripples3_ref) replays bit for bit before any host reads it.
//   run <name> <t> <r0> <pad> <F> <m1> .. <m8>          sxdw_init, table, r0, pad, mult x 8, build(F)   -> the build's return
//   mom <f> <lo> <n> <ydiv hex> <l hex> <reach> <mask>  sxdw_mom                                      -> ret, the six trees
//   next <lo> <n> <ydiv hex> <l hex> <reach> <mask>     sxdw_mom_next                                 -> ret, the six trees
//   digest <f>                                          sxdw_digest                                   -> the digest
// <mask> is a 6-bit set of the trees written to the log (bit k: tree k = U, T1, T2, T3, TL, TB); a tree outside the mask is never
// read by the host and is logged as '-'. Each log line is the job line, ' =', and the outputs as hexadecimal bits.
// usage: node ripples3_run.mjs <jobs> <log> [--kernel <wasm>]
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const [jobsPath, logPath] = argv;
const wasmPath = argv.includes('--kernel') ? argv[argv.indexOf('--kernel') + 1] : join(here, '..', 'kernel_dw.wasm');
const wasm = readFileSync(wasmPath);
const CERT = '4134a5bc22149e92f0d6bae7974aef9c8c194e584f9e33e4fec87b585955e4ed';
const digest = createHash('sha256').update(wasm).digest('hex');
if (digest !== CERT && !argv.includes('--plant-ok')) { console.error(`ripples3_run: kernel ${digest} is not the joined kernel ${CERT}; refused`); process.exit(4); }
const K = new WebAssembly.Instance(new WebAssembly.Module(wasm), {}).exports;
const OUTM = 0x6F90000 + 0xC0;
const hx = (b) => BigInt.asUintN(64, BigInt(b)).toString(16).padStart(16, '0');
const fOf = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + s), true); return d.getFloat64(0, true); };
const trees = (mask) => { const dv = new DataView(K.memory.buffer); return Array.from({ length: 6 }, (_, k) => ((mask >> k) & 1) ? hx(dv.getBigUint64(OUTM + 8 * k, true)) : '-'); };
const out = [`# ripples3_run kernel ${digest}`];
let calls = 0;
const t0 = Date.now();
for (const line of readFileSync(jobsPath, 'utf8').split('\n')) {
  const w = line.trim().split(/\s+/);
  if (!w[0] || w[0].startsWith('#')) continue;
  let res;
  if (w[0] === 'run') {
    const [t, r0, pad, F, ...m] = w.slice(2).map(Number);
    K.sxdw_init(); K.sxdw_table(t); K.sxdw_r0(r0); K.sxdw_pad(pad);
    m.forEach((x, i) => K.sxdw_mult(i + 1, x));
    res = [String(K.sxdw_build(F)), String(K.sxdw_refusals())];
  } else if (w[0] === 'mom') {
    const r = K.sxdw_mom(+w[1], +w[2], +w[3], fOf(w[4]), fOf(w[5]), +w[6]);
    res = [String(r), ...trees(+w[7])];
  } else if (w[0] === 'next') {
    const r = K.sxdw_mom_next(+w[1], +w[2], fOf(w[3]), fOf(w[4]), +w[5]);
    res = [String(r), ...trees(+w[6])];
  } else if (w[0] === 'digest') {
    res = [hx(K.sxdw_digest(+w[1]))];
  } else throw new Error(`ripples3_run: unknown job ${w[0]}`);
  out.push(`${w.join(' ')} = ${res.join(' ')}`);
  calls++;
}
writeFileSync(logPath, out.join('\n') + '\n');
console.log(`ripples3_run: ${calls} calls on kernel ${digest.slice(0, 16)}..., ${((Date.now() - t0) / 1000).toFixed(1)} s, log ${createHash('sha256').update(out.join('\n') + '\n').digest('hex')}`);
