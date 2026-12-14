// SPEC_S1X amendment 6: XA1 (the turn script's pinrho and fidelity at every period of 18 records), XA2 (eps = 0: the path with
// sxr_axis(n0) every beat equals the path without, on the kernel), XA3 (the refuse script), XA6 (period 40's pinout and pinvec, and
// the sxr_kread line's pinrho). Every bar EXACT: the kernel against pinsra.json (pinr stage a, the referee in kernel mode).
// Host-schedule plants: --plant XA-P1 (no sxr_axis at beat 32), XA-P2 (turned(-t), the plant bits), XA-P3 (turned(t + 1)).
// usage: node gate_s1x/gatea.mjs [kernel.wasm] [pinsra.json] [--plant XA-P1|XA-P2|XA-P3]     exit 0 green, 1 red
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const plant = argv.includes('--plant') ? argv[argv.indexOf('--plant') + 1] : null;
const pos = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--plant');
const wasmPath = pos[0] || join(here, '..', 'kernel.wasm');
const pinsPath = pos[1] || join(here, '..', 'pinsra.json');
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const MOD = new WebAssembly.Module(readFileSync(wasmPath));
const HR = 0x1FC0000;
const B = (s) => BigInt('0x' + s);
const parse = (s) => (s === '' ? [] : s.split(' '));
const bitsF = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const isNaNb = (b) => (b & 0x7ff0000000000000n) === 0x7ff0000000000000n && (b & 0xfffffffffffffn) !== 0n;
const canon = (b) => (isNaNb(b) ? 0x7ff8000000000000n : b);
const fnv = (list) => { let h = 0xcbf29ce484222325n; for (const b0 of list) { let b = canon(b0); for (let i = 0; i < 8; i++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; } } return h; };
const f64 = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, B(s), true); return d.getFloat64(0, true); };
const h16 = (b) => b.toString(16).padStart(16, '0');

function inst() {
  const K = new WebAssembly.Instance(MOD, {}).exports;
  const dv = () => new DataView(K.memory.buffer);
  const hdr = (off) => dv().getInt32(HR + off, true);
  const read64 = (addr, count) => { const d = dv(); return Array.from({ length: count }, (_, i) => d.getBigUint64(addr + 8 * i, true)); };
  const write64 = (addr, list) => { const d = dv(); list.forEach((b, i) => d.setBigUint64(addr + 8 * i, b, true)); };
  function exec(call) {
    const [op, ...a] = call;
    const n = hdr(16);
    switch (op) {
      case 'subs': { const v = parse(a[1]).map(B); write64(HR + 0x100, v.slice(0, 90)); return K.sxr_subs(a[0]); }
      case 'block': { const k = parse(a[1]).map(f64); const ax = parse(a[3]).map(f64); return K.sxr_block(a[0], k[0], k[1], k[2], a[2], ax[0], ax[1], ax[2]); }
      case 'vec': { const v = parse(a[0]).map(B); if (v.length === 2 * n) write64(HR + 0x3000, v); return 1; }
      case 'pure': return K.sxr_pure();
      case 'walk': return K.sxr_walk();
      case 'read': return K.sxr_read(a[0], a[1], f64(a[2]));
      case 'kread': return K.sxr_kread(a[0], f64(a[1]), f64(a[2]));
      case 'axis': return K.sxr_axis(f64(a[0]), f64(a[1]), f64(a[2]));
      case 'fid': return bitsF(K.sxr_fid()).toString(16);
      case 'deriv': return K.sxr_deriv(a[0], a[1]);
      case 'fidout': return bitsF(K.sxr_fid_out()).toString(16);
      case 'branch': return K.sxr_branch(a[0], a[1], f64(a[2]));
      case 'pinrho': return fnv(read64(HR + 0x10000, 2 * n * n)).toString(16);
      case 'pinout': return fnv(read64(HR + 0x50000, 2 * n * n)).toString(16);
      case 'pinvec': return read64(HR + 0x3000, 2 * n).map((b) => canon(b).toString(16)).join(' ');
      case 'pinax': return hdr(28) ? read64(HR + 40, 3).map(h16).join(' ') : '0';
    }
    throw new Error('unknown call ' + op);
  }
  return { K, exec };
}

// the host-schedule plants, on the turn script's axis calls (records in order: direction A's nine, then B's)
function planted(calls) {
  if (!plant) return calls.map((c) => [c[0], c[1], c[2], true]);
  const out = []; let rec = -1, beat = 0;
  for (const [call, res, rf] of calls) {
    if (call[0] === 'subs') { rec++; beat = 0; }
    if (call[0] === 'axis') {
      const dir = rec < 9 ? 'A' : 'B';
      if (plant === 'XA-P1' && beat === 32) { beat++; continue; }
      let c2 = call;
      if (plant === 'XA-P2') c2 = ['axis', ...pins.plant_inputs[dir].neg[beat].split(' ')];
      if (plant === 'XA-P3') {
        const nxt = calls.slice(calls.findIndex((x) => x[0] === call) + 1).find((x) => x[0][0] === 'axis' || x[0][0] === 'subs');
        c2 = beat === 63 ? ['axis', ...pins.plant_inputs[dir].t64.split(' ')] : nxt[0];
      }
      out.push([c2, res, rf, true]); beat++; continue;
    }
    out.push([call, res, rf, true]);
  }
  return out;
}

const red = [];
const results = {};
const gateOf = (script, op) => script === 'arefuse' ? 'XA3' : script === 'akread' ? 'XA6' : (op === 'pinout' || op === 'pinvec') ? 'XA6' : 'XA1';
const tally = {};
for (const s of pins.scripts) {
  const I = inst();
  const calls = s.name === 'turn' ? planted(s.calls) : s.calls.map((c) => [...c, true]);
  const got = [];
  let first = null;
  for (const [call, res, refusals] of calls) {
    let g;
    try { g = I.exec(call); } catch (e) { g = 'TRAP ' + e.message; }
    got.push([call[0], String(g)]);
    if (s.name.startsWith('eps0')) continue; // XA2 compares the two paths with each other on the kernel
    const same = (typeof res === 'number' ? g === res : String(g) === String(res)) && I.K.sx_refusals() === refusals;
    const gt = gateOf(s.name, call[0]);
    tally[gt] = tally[gt] || [0, 0, null];
    tally[gt][0]++;
    if (!same) { tally[gt][1]++; if (!tally[gt][2]) tally[gt][2] = `${s.name} ${JSON.stringify(call).slice(0, 60)}: kernel ${String(g).slice(0, 24)} referee ${String(res).slice(0, 24)}; refusals ${I.K.sx_refusals()}/${refusals}`; }
  }
  results[s.name] = got;
}
for (const g of ['XA1', 'XA3', 'XA6']) {
  const [n, bad, f] = tally[g] || [0, 0, null];
  console.log(`${g}: ${n} calls, ${n - bad} as pinned${f ? ' (first: ' + f + ')' : ''}`);
  if (bad || !n) red.push(g);
}
// XA2: the eps = 0 paths, every pinrho, fidelity, pinout and pinvec in order
const pick = (r) => r.filter(([op]) => ['pinrho', 'fid', 'pinout', 'pinvec'].includes(op)).map(([op, v]) => op + ' ' + v);
const a = pick(results.eps0axis), b = pick(results.eps0plain);
let diff = a.length === b.length ? 0 : 1; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) diff++;
console.log(`XA2: eps = 0, sxr_axis(n0) every beat against no sxr_axis: ${a.length} and ${b.length} pins, ${diff} differ`);
if (diff) red.push('XA2');
console.log(red.length ? `RED: ${red.join('; ')}${plant ? ' (plant ' + plant + ')' : ''}` : `GREEN${plant ? ' (plant ' + plant + ')' : ''}`);
process.exit(red.length ? 1 : 0);
