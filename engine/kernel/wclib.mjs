// WC tier host library (SPEC_WC sections 3 to 5): instantiate the kernel, read its regions, run RENT-CUT-1's protocol.
import { readFileSync } from 'node:fs';

export const PAGES = 509;
export const HEADWC = 0x1F30000;
export const META = 0x1F30100, F0 = 0x1F38100, F1 = 0x1F40100, F2 = 0x1F48100, RENT = 0x1F68100, TRIG = 0x1F70100, E = 0x1FB0100;

export function instantiate(path) {
  const bytes = readFileSync(path);
  const module = new WebAssembly.Module(bytes);
  const imps = WebAssembly.Module.imports(module);
  const io = {};
  for (const im of imps) {
    io[im.module] ??= {};
    if (im.kind === 'function') io[im.module][im.name] = () => 0;
    else if (im.kind === 'memory') io[im.module][im.name] = new WebAssembly.Memory({ initial: PAGES, maximum: PAGES });
    else if (im.kind === 'global') io[im.module][im.name] = 0;
  }
  const inst = new WebAssembly.Instance(module, io);
  return { module, inst, x: inst.exports, imports: imps, bytes };
}

export const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
export const hex = (x) => '0x' + f64bits(x).toString(16).padStart(16, '0');
export const hex64 = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');

export function fnv(bytes, h = 0xcbf29ce484222325n) {
  for (const b of bytes) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n);
  return h;
}

export class WC {
  constructor(k) { this.k = k; this.x = k.x; this.mem = k.x.memory; }
  dv() { return new DataView(this.mem.buffer); }
  ns() { return this.dv().getInt32(HEADWC + 4, true); }
  f(i) { const d = this.dv(); return [d.getFloat64(F0 + 8 * i, true), d.getFloat64(F1 + 8 * i, true), d.getFloat64(F2 + 8 * i, true)]; }
  rent(i) { return this.dv().getFloat64(RENT + 8 * i, true); }
  rho1(i) { return this.x.wc_rho(i, i + 1); }
  flavBytes() { const n = this.ns(); const u = new Uint8Array(this.mem.buffer); return Buffer.concat([u.slice(F0, F0 + 8 * n), u.slice(F1, F1 + 8 * n), u.slice(F2, F2 + 8 * n)]); }
  rentBytes() { const n = this.ns(); return new Uint8Array(this.mem.buffer).slice(RENT, RENT + 8 * n); }
  trigBytes(i) { const u = new Uint8Array(this.mem.buffer); return Buffer.concat([u.slice(TRIG + 64 * i, TRIG + 64 * i + 64), u.slice(E + 8 * i, E + 8 * i + 8)]); }
  setup(kind, mask, { delta = 0.02, h = 0.02, a = 0.01, flags = 0, T = 1 } = {}) {
    this.x.wc_init();
    if (this.x.wc_params(delta, h, a, flags, T) !== 1) throw new Error('wc_params refused');
    if (this.x.wc_carrier(kind) !== 1) throw new Error('wc_carrier refused');
    const n = this.ns();
    if (Array.isArray(mask)) { for (let i = 0; i < n; i++) if (this.x.wc_reads(i, i + 1, mask[i]) !== 1) throw new Error('wc_reads refused'); }
    else if (this.x.wc_reads(0, n, mask) !== 1) throw new Error('wc_reads refused');
  }
}

// RENT-CUT-1's protocol (held_reads::rent_run_groups) per state and over the groups given as lists of state indices:
// 4000 held beats (tails 3900..3999), the push response over 6000 beats, the prediction, the cut over 5000, the restore
// over 4000. Returns per group { rho_ss, rent (mean), abs_rent (sum), h1, h2, h3, h4, cut[] }.
export function rentRun(w, groups, { a = 0.01, aPred = a, eps = 1.0, onHeld } = {}) {
  const contig = groups.map((g) => g.every((v, j) => j === 0 || v === g[j - 1] + 1));
  const rhoG = (g, k = groups.indexOf(g)) => {
    if (contig[k]) return w.x.wc_rho(g[0], g[g.length - 1] + 1);
    let s = 0; for (const i of g) s += w.rho1(i); return s / g.length;
  };
  const rentG = (g, k = groups.indexOf(g)) => contig[k] ? w.x.wc_rent(g[0], g[g.length - 1] + 1) : (() => { let s = 0; for (const i of g) s += w.rent(i); return s; })();
  const tails = groups.map(() => []);
  let rentAbs = null;
  for (let b = 0; b < 4000; b++) {
    w.x.wc_beat(1);
    if (b >= 3900) groups.forEach((g, k) => tails[k].push(rhoG(g)));
    if (b === 3999) rentAbs = groups.map(rentG);
  }
  const rhoSS = groups.map(rhoG);
  if (onHeld) onHeld();
  w.x.wc_save();
  const u = groups.map(() => []);
  for (let b = 0; b <= 6000; b++) { if (b > 0) w.x.wc_beat(1); groups.forEach((g, k) => u[k].push(rhoG(g))); }
  w.x.wc_load();
  w.x.wc_push(eps);
  const chi = groups.map(() => []);
  for (let b = 0; b <= 6000; b++) { if (b > 0) w.x.wc_beat(1); groups.forEach((g, k) => chi[k].push(rhoG(g) - u[k][b])); }
  w.x.wc_load();
  const cut = groups.map((g) => [rhoG(g)]);
  for (let b = 0; b < 5000; b++) { w.x.wc_beat(0); groups.forEach((g, k) => cut[k].push(rhoG(g))); }
  for (let b = 0; b < 4000; b++) w.x.wc_beat(1);
  return groups.map((g, k) => {
    const tail = tails[k];
    const h1 = Math.max(...tail.map((x) => Math.abs(x - tail[0])));
    const pred = [];
    for (let t = 0; t <= 500; t++) { let s = 0; for (let j = 0; j <= 5500; j++) s += chi[k][j + t]; pred.push(aPred / eps * Math.pow(1 - aPred, -t) * s); }
    const h2 = Math.abs((rhoSS[k] - cut[k][1]) - a * (1 - cut[k][1]));
    let h3 = 0; for (let t = 1; t <= 500; t++) h3 = Math.max(h3, Math.abs(cut[k][t] - pred[t]));
    const h4 = Math.abs(rhoG(g) - rhoSS[k]);
    return { count: g.length, rho_ss: rhoSS[k], abs_rent: rentAbs[k], rent: rentAbs[k] / g.length, h1, h2, h3, h4, cut: cut[k] };
  });
}

export const fallTo = (run, frac) => run.cut.findIndex((x) => x <= frac * run.rho_ss);
