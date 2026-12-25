// Scratch for briefs/LAW.md (Brief 9): the law's record, l_law's arithmetic and the force pass, each in the brief's
// order of operations (B3, B4, B6), in Node doubles. Nothing here is the build: the referee is Rust and the kernel
// is WebAssembly text. The exponential is the S4 routine itself, kernel_s5.wasm's export a_exp.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const here = dirname(fileURLToPath(import.meta.url));
export const KERNEL = join(here, '..', '..');
export const ROOT = join(KERNEL, '..', '..');
export const WO = join(ROOT, 'conformance', 'water_observatory');

const fb = new DataView(new ArrayBuffer(8));
export const bits = (x) => { fb.setFloat64(0, x); return '0x' + fb.getBigUint64(0).toString(16).padStart(16, '0'); };
export const fromBits = (h) => { fb.setBigUint64(0, BigInt(h)); return fb.getFloat64(0); };
export const U53 = 2 ** -53;

// a record's number: the first `"key": <number>` of the text
export function jsonNum(text, key) {
  const m = new RegExp(`"${key}"\\s*:\\s*(-?[0-9.]+(?:[eE][-+]?[0-9]+)?)`).exec(text);
  if (!m) throw new Error(`no ${key}`);
  return Number(m[1]);
}

// ---- the two unit words, the charge, the masses (LAW.md section 2) -------------------------------------------------
export const UNIT_E = jsonNum(readFileSync(join(WO, 'compare0', 'references.json'), 'utf8').split('"hartree_kj_per_mol"')[1], 'value');
export const UNIT_L = 0.529177210903;               // holon-render/src/waterbox.rs BOHR_ANGSTROM
export const Q_H = fromBits('0x3fcd9ddf3d95dae0');  // holon_render::field::water_charge_at_pin(): s0_charge.txt
export const PIN_R = 1.9435738400, PIN_THETA = 1.6887434037;  // holon-render/src/field.rs
export const M_O16 = fromBits('0x402ffd6572f2fd12'), M_H1 = fromBits('0x3ff0200d240d4af6');  // NUC3, src/96_table3n.wat
// the sine and cosine of half the pin's angle, correctly rounded
export const SINH1 = fromBits('0x3fe7ebf63f61198e'), COSH1 = fromBits('0x3fe54122aa7a45ce');

// the mask's bits (B3): 0 the field, 1 Lennard-Jones, 2 wall O-O, 3 wall H-O, 4 wall H-H, 5 contact H-O, 6 contact H-H
export const WBIT = [4, 8, 16], CBIT = [0, 32, 64];
export const COLS = { field: 1, lj: 2, wall_oo: 4, wall_oh: 8, wall_hh: 16, contact_ho: 32, contact_hh: 64 };

// the two laws' records, in each record's own units (B3), law 0's four table words from B3's written bits
export function records() {
  const t3 = readFileSync(join(WO, 'ct3', 'wall_ct3.json'), 'utf8');
  const g = (k) => jsonNum(t3, k);
  const law0 = {
    id: 0, cols: 3, za: [[0, 0], [0, 0], [0, 0]], unit_e: 1.0, unit_l: 1.0, dt: 0.0025, coul: 1389.354576, rc: 6.0, band: 0.0,
    q: [-0.834, 0.417], mass: [15.9994, 1.008, 1.008], oh: 0.9572,
    sinh: fromBits('0x3fe94e3447de6488'), cosh: fromBits('0x3fe39627438cdd40'),
    sigma: 3.15061, eps: 0.6364, x6: fromBits('0x3f9577699dd496be'), x12: fromBits('0x3f3cccf07412f390'),
    wall: [[0, 0], [0, 0], [0, 0]], contact: [[0, 0], [0, 0], [0, 0]],
  };
  const law1 = {
    id: 1, cols: 125, za: [[8, 16], [1, 1], [1, 1]], unit_e: UNIT_E, unit_l: UNIT_L, dt: 0.0025, coul: 1.0, rc: 14.0, band: 2.0,
    q: [-2.0 * Q_H, Q_H], mass: [0.0, 0.0, 0.0], oh: PIN_R, sinh: SINH1, cosh: COSH1,
    sigma: 0.0, eps: 0.0, x6: 0.0, x12: 0.0,
    wall: [[g('a'), g('b')], [g('a_oh'), g('b_oh')], [g('a_hh'), g('b_hh')]],
    contact: [[0.0, 0.0], [g('p'), g('c')], [g('p_hh'), g('c_hh')]],
  };
  return [law0, law1];
}

// l_law's arithmetic (B4): the kernel's words from a record and the columns left out
export function lay(rec, off = 0, nuc = { '8,16': M_O16, '1,1': M_H1 }) {
  if (off & ~rec.cols) throw new Error('off names a column the record does not hold');
  const on = rec.cols & ~off, E = rec.unit_e, L = rec.unit_l;
  const T = { on, E, L };
  T.coul = rec.coul * (E * L); T.rc = rec.rc * L; T.fieldOn = (on & 1) !== 0;
  T.lj = { on: (on & 2) !== 0, sigma: rec.sigma * L, eps: rec.eps * E, rc: rec.rc * L, x6: rec.x6, x12: rec.x12 };
  const p4 = (rec.rc - rec.band) * L, p5 = rec.rc * L;
  T.k5 = [0, 1, 2].map((s) => {
    const w = (on & WBIT[s]) !== 0, c = (on & CBIT[s]) !== 0;
    if (!w && !c) return null;
    return { p0: w ? rec.wall[s][0] * E : 0.0, p1: rec.wall[s][1] / L, p2: c ? -(rec.contact[s][0] * E) : 0.0, p3: c ? rec.contact[s][1] / L : 0.0, p4, p5 };
  });
  T.q = [rec.q[0], rec.q[1]];
  T.mass = rec.za.map(([z, a], s) => (z === 0 && a === 0 ? rec.mass[s] : nuc[`${z},${a}`]));
  T.mass_total = ((0.0 + T.mass[0]) + T.mass[1]) + T.mass[2];
  T.doh = rec.oh * L; T.hh = (2.0 * T.doh) * rec.sinh; T.sinh = rec.sinh; T.cosh = rec.cosh; T.dt = rec.dt;
  return T;
}

// the S4 exponential, the kernel's own
export function aExp() {
  const mod = new WebAssembly.Module(readFileSync(join(KERNEL, 'kernel_s5.wasm')));
  return new WebAssembly.Instance(mod, {}).exports.a_exp;
}

// the force pass, unframed, on n molecules of three sites (99_water5.wat's $m_forces with B6's kind 5): pairs i < j,
// the oxygens' nearest image on x and y, the nine site pairs a outer and b inner, the kinds 1, 2 and 5 in that order.
// R: 3n sites. Result: the energy (the walls take nothing in these scenes), the forces, the counts.
export function passN(T, R, n, side, EXP, wantForces = true) {
  const rc = T.rc, rc2 = rc * rc, irc = 1.0 / rc, irc2 = 1.0 / rc2, rmol = rc + (2.0 * T.doh), rmol2 = rmol * rmol;
  const sig2 = T.lj.sigma * T.lj.sigma, e4 = 4.0 * T.lj.eps, e24 = 24.0 * T.lj.eps, s6c = T.lj.x6, s12c = T.lj.x12;
  const vlj = e4 * (s12c - s6c), flj = (e24 * ((2.0 * s12c) - s6c)) / T.lj.rc;
  const near = 1.4999 * side, hl = 0.5 * side;
  const F = wantForces ? Array.from({ length: 3 * n }, () => [0.0, 0.0, 0.0]) : null;
  const c = { molPairs: 0, sitePairs: 0, inside: [0, 0, 0], band: 0, sw0: 0, sw1: 0, exps: 0, asum: 0.0 };
  const scr = new Float64Array(18);
  const img = (o) => {
    if (Math.abs(o) < near) return side * (Math.abs(o) >= hl ? Math.sign(o) || 0 : 0 * Math.sign(o));
    const quo = o / side, qtr = Math.trunc(quo);
    return side * (Math.abs(quo - qtr) >= 0.5 ? qtr + Math.sign(quo) : qtr);
  };
  let ep = 0.0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const Oi = R[3 * i], Oj = R[3 * j];
    const ox = Oi[0] - Oj[0], oy = Oi[1] - Oj[1], oz = Oi[2] - Oj[2];
    const shx = img(ox), shy = img(oy), oox = ox - shx, ooy = oy - shy;
    const roo = ((oox * oox) + (ooy * ooy)) + (oz * oz);
    if (roo >= rmol2) continue;
    c.molPairs++; scr.fill(0.0);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      c.sitePairs++;
      let dx, dy, dz, r2;
      if (a === 0 && b === 0) { dx = oox; dy = ooy; dz = oz; r2 = roo; } else {
        const ra = R[3 * i + a], rb = R[3 * j + b];
        dx = (ra[0] - rb[0]) - shx; dy = (ra[1] - rb[1]) - shy; dz = ra[2] - rb[2];
        r2 = ((dx * dx) + (dy * dy)) + (dz * dz);
      }
      if (r2 >= rc2) continue;
      const rs = Math.sqrt(r2), inv = 1.0 / rs, r = r2 * inv, sa = a ? 1 : 0, sb = b ? 1 : 0;
      c.inside[sa + sb]++;
      let e = 0.0, kf = 0.0;
      if (T.fieldOn) {
        const qq = (T.coul * T.q[sa]) * T.q[sb];
        e = qq * ((inv - irc) + ((r - rc) / rc2));
        kf = (qq * inv) * ((inv * inv) - irc2);
      }
      if (T.lj.on && sa === 0 && sb === 0) {
        const s2 = sig2 / r2, s6 = (s2 * s2) * s2;
        e = e + (((e4 * ((s6 * s6) - s6)) - vlj) + ((r - T.lj.rc) * flj));
        kf = kf + (((e24 * (((2.0 * s6) * s6) - s6)) / r2) - (flj * inv));
      }
      const row = T.k5[sa + sb];
      k5: if (row) {
        // B6 item 1: three ways; the third is reached by a NaN alone (a finite pair here has rs <= p5)
        let sw, dsw;
        if (rs <= row.p4) { sw = 1.0; dsw = 0.0; } else if (rs <= row.p5) {
          const w = row.p5 - row.p4, x = (rs - row.p4) / w, x2 = x * x, x3 = x2 * x;
          sw = ((1.0 - (10.0 * x3)) + ((15.0 * x3) * x)) - ((6.0 * x3) * x2);
          dsw = ((((-30.0) * x2) + (60.0 * x3)) - ((30.0 * x3) * x)) / w;
          c.band++; if (sw === 0.0) c.sw0++; if (sw === 1.0) c.sw1++;
        } else { e = e + rs; kf = kf + rs; break k5; }
        // item 2
        if (sw === 0.0) break k5;
        // item 3
        const nb1 = -row.p1;
        const t1 = row.p0 * EXP(nb1 * rs); c.exps++;
        let uu, du;
        if (row.p2 === 0.0) { uu = t1; du = nb1 * t1; } else { const nb2 = -row.p3, t2 = row.p2 * EXP(nb2 * rs); c.exps++; uu = t1 + t2; du = (nb1 * t1) + (nb2 * t2); }
        // item 4
        let es = uu, ds = du;
        if (sw !== 1.0) { es = sw * uu; ds = (dsw * uu) + (sw * du); }
        // item 5
        e = e + es; kf = kf + ((-ds) / rs);
      }
      ep = ep + e;
      if (wantForces) {
        const px = kf * dx, py = kf * dy, pz = kf * dz;
        scr[3 * a] += px; scr[3 * a + 1] += py; scr[3 * a + 2] += pz;
        scr[9 + 3 * b] -= px; scr[9 + 3 * b + 1] -= py; scr[9 + 3 * b + 2] -= pz;
        c.asum = c.asum + ((Math.abs(px) + Math.abs(py)) + Math.abs(pz));
      }
    }
    if (wantForces) for (let k = 0; k < 3; k++) for (let x = 0; x < 3; x++) { F[3 * i + k][x] += scr[3 * k + x]; F[3 * j + k][x] += scr[9 + 3 * k + x]; }
  }
  return { ep, F, ...c };
}

// l_dimer's sites (B8): a node's centres in the table's unit U, the acceptor moved by s, angstrom
export function dimerSites(node, U, s = [0.0, 0.0, 0.0]) {
  const R = [];
  for (const c of node.donor_centers) R.push([c[0] * U, c[1] * U, c[2] * U]);
  for (const c of node.acceptor_centers) R.push([(c[0] * U) + s[0], (c[1] * U) + s[1], (c[2] * U) + s[2]]);
  return R;
}
export const DIMER_SIDE = 64.0;

// a printed number's unit in its last figure, from the file's own text of it (d.dddddddddddde[+-]x)
export function lastUnit(txt) {
  const m = /^(-?)(\d)\.(\d+)e(-?\d+)$/.exec(txt.trim());
  if (!m) throw new Error(`not a print in e form: ${txt}`);
  return Math.pow(10, Number(m[4]) - m[3].length);
}
