// SPEC_S1X amendment 5: XK1 (bits) and XK6 (the two orders on the kernel), and the h = 0 row.
// XK1: every call of stage k's scripts (pinsrk.json: kread, beside, krefuse; written by pinr stage k in kernel mode, the referee run
// from kraus's own weights) replayed on the kernel from the host-written weights gives the referee's result and refusal count.
// XK6: the kread script and the beside script (the same periods through sxr_read(0, sigma2, h)) run in lockstep on two kernel
// instances; after t periods every part of every RHO entry, and the fidelity, within t E_R(n, h) |RHO_0|_F (section 5).
// The h = 0 row: RHO after sxr_kread(sigma2, 0, 0) equals RHO before in every bit, the sign of zeros aside. EXACT.
// usage: node gatek.mjs [kernel.wasm] [pinsrk.json] [--only xk1|xk6]     exit 0 green, 1 red
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const pos = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--only');
const wasmPath = pos[0] || join(here, '..', 'kernel.wasm');
const pinsPath = pos[1] || join(here, '..', 'pinsrk.json');
const only = argv.includes('--only') ? argv[argv.indexOf('--only') + 1] : null;
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const MOD = new WebAssembly.Module(readFileSync(wasmPath));
const HR = 0x1FC0000, RHO = HR + 0x10000, T1 = HR + 0x90000;
const B = (s) => BigInt('0x' + s);
const parse = (s) => (s === '' ? [] : s.split(' '));
const bitsF = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const isNaNb = (b) => (b & 0x7ff0000000000000n) === 0x7ff0000000000000n && (b & 0xfffffffffffffn) !== 0n;
const canon = (b) => (isNaNb(b) ? 0x7ff8000000000000n : b);
const fnv = (list) => { let h = 0xcbf29ce484222325n; for (const b0 of list) { let b = canon(b0); for (let i = 0; i < 8; i++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; } } return h; };
const f64 = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, B(s), true); return d.getFloat64(0, true); };

function inst() {
  const K = new WebAssembly.Instance(MOD, {}).exports;
  const dv = () => new DataView(K.memory.buffer);
  const hdr = (off) => dv().getInt32(HR + off, true);
  const read64 = (addr, count) => { const d = dv(); return Array.from({ length: count }, (_, i) => d.getBigUint64(addr + 8 * i, true)); };
  const readF = (addr, count) => { const d = dv(); return Float64Array.from({ length: count }, (_, i) => d.getFloat64(addr + 8 * i, true)); };
  const write64 = (addr, list) => { const d = dv(); list.forEach((b, i) => d.setBigUint64(addr + 8 * i, b, true)); };
  function exec(call) {
    const [op, ...a] = call;
    const n = hdr(16);
    switch (op) {
      case 'subs': { const v = parse(a[1]).map(B); write64(HR + 0x100, v.slice(0, 90)); return K.sxr_subs(a[0]); }
      case 'block': { const k = parse(a[1]).map(f64); const ax = parse(a[3]).map(f64); return K.sxr_block(a[0], k[0], k[1], k[2], a[2], ax[0], ax[1], ax[2]); }
      case 'vec': { const v = parse(a[0]).map(B); if (v.length === 2 * n) write64(HR + 0x3000, v); return 1; }
      case 'pure': return K.sxr_pure();
      case 'rhoset': { const v = parse(a[0]).map(B); if (hdr(28) === 0 || v.length !== 2 * n * n) return K.sxr_rho_set(); write64(RHO, v); return K.sxr_rho_set(); }
      case 'walk': return K.sxr_walk();
      case 'read': return K.sxr_read(a[0], a[1], f64(a[2]));
      case 'kread': return K.sxr_kread(a[0], f64(a[1]), f64(a[2]));
      case 'fid': return bitsF(K.sxr_fid()).toString(16);
      case 'deriv': return K.sxr_deriv(a[0], a[1]);
      case 'fidout': return bitsF(K.sxr_fid_out()).toString(16);
      case 'pinrho': return fnv(read64(RHO, 2 * n * n)).toString(16);
      case 'pinrhofull': return read64(RHO, 2 * n * n).map((b) => canon(b).toString(16)).join(' ');
      case 'pinscr': return fnv([...read64(T1, 2 * n * n), ...read64(T1 + 0x10000, 2 * n * n), ...read64(T1 + 0x20000, 2 * n * n)]).toString(16);
    }
    throw new Error('unknown call ' + op);
  }
  return { K, exec, hdr, readF };
}

const red = [];
// ---- XK1
if (only !== 'xk6') {
  for (const s of pins.scripts) {
    const I = inst();
    let n = 0, bad = 0, first = null, zrows = 0, zbad = 0, prevFull = null, prevCall = null;
    for (const [call, res, refusals] of s.calls) {
      n++;
      let got;
      try { got = I.exec(call); } catch (e) { got = 'TRAP ' + e.message; }
      const same = typeof res === 'number' ? got === res : String(got) === String(res);
      const rf = I.K.sx_refusals();
      if (!same || rf !== refusals) { bad++; if (!first) first = `call ${n - 1} ${JSON.stringify(call).slice(0, 70)}: kernel ${String(got).slice(0, 34)} referee ${String(res).slice(0, 34)}; refusals ${rf}/${refusals}`; }
      // the h = 0 row: pinrhofull, kread(.., 0, 0), pinrhofull
      if (call[0] === 'pinrhofull' && prevCall && prevCall[0] === 'kread' && f64(prevCall[2]) === 0 && f64(prevCall[3]) === 0 && prevFull) {
        zrows++;
        const strip = (str) => str.split(' ').map((x) => (B(x) & 0x7fffffffffffffffn) === 0n ? '0' : x).join(' ');
        if (strip(String(got)) !== strip(prevFull)) zbad++;
      }
      if (call[0] === 'pinrhofull') prevFull = String(got);
      if (call[0] !== 'pinrhofull') prevCall = call;
    }
    console.log(`XK1 ${s.name}: ${n} calls, ${n - bad} as pinned${first ? ' (first: ' + first + ')' : ''}`);
    if (s.name === 'kread') console.log(`XK1 the h = 0 row: ${zrows} rows, ${zrows - zbad} with RHO unchanged in every bit but the sign of zeros`);
    if (bad || zbad || (s.name === 'kread' && zrows === 0)) red.push('XK1 ' + s.name);
  }
}
// ---- XK6
const U = 2 ** -53;
function eR(n, h, ax) {
  const g = Math.SQRT2 * (n + 2) * U, sg = Math.abs(ax[2]) + Math.hypot(ax[0], ax[1]), s2 = sg * sg;
  const c0 = 1 - Math.sqrt(Math.exp(-h)), s1sq = 1 - Math.exp(-h);
  const ek = 2 * g * (1 + c0 * s2) ** 2 + 2 * g * s1sq * s2 + 2 * c0 * s2 * (g + 12 * U) * (1 + c0 * s2) + 20 * U;
  return ek + 36 * U;
}
if (only !== 'xk1') {
  const kr = pins.scripts.find((s) => s.name === 'kread').calls.map((c) => c[0]);
  const A = inst(), Bi = inst();
  let ax = null, h = null, t = 0, f0 = 0, periods = 0, over = 0, ratios = [], worst = [0, ''];
  for (const call of kr) {
    A.exec(call);
    if (call[0] === 'pinscr') continue;
    const bcall = call[0] === 'kread' ? ['read', 0, call[1], call[4]] : call;
    Bi.exec(bcall);
    if (call[0] === 'block') ax = parse(call[4]).map(f64);
    if (call[0] === 'kread') h = f64(call[4]);
    if (call[0] === 'pure' || call[0] === 'rhoset') {
      t = 0; const n = A.hdr(16); const r = A.readF(RHO, 2 * n * n); f0 = Math.sqrt(r.reduce((x, y) => x + y * y, 0));
    }
    if (call[0] === 'walk' && h > 0) {
      t++; periods++;
      const n = A.hdr(16);
      const ra = A.readF(RHO, 2 * n * n), rb = Bi.readF(RHO, 2 * n * n);
      let m = 0; for (let i = 0; i < ra.length; i++) m = Math.max(m, Math.abs(ra[i] - rb[i]));
      const fd = Math.abs(A.K.sxr_fid() - Bi.K.sxr_fid());
      const bar = t * eR(n, h, ax) * f0;
      const r = Math.max(m, fd) / bar;
      ratios.push(r);
      if (r > 1) over++;
      if (r > worst[0]) worst = [r, `n ${n} h ${h.toFixed(6)} period ${t} |d| ${m.toExponential(3)} bar ${bar.toExponential(3)}`];
    }
  }
  ratios.sort((x, y) => x - y);
  const q = (p) => ratios[Math.round((ratios.length - 1) * p)];
  console.log(`XK6: ${periods} periods; ratio to t E_R |RHO_0|_F: median ${q(0.5).toExponential(3)}, 99.9th ${q(0.999).toExponential(3)}, largest ${q(1).toExponential(3)} (${worst[1]}); ${over} over`);
  if (over) red.push('XK6');
}
console.log(red.length ? `RED: ${red.join('; ')}` : `GREEN${only ? ' (' + only + ')' : ''}`);
process.exit(red.length ? 1 : 0);
