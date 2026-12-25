// The law's measuring program (briefs/LAW.md B13), and the arithmetic that it shares with gate5l.mjs.
// usage: node law5l.mjs words|nodes|drift|column [kernel_s5l.wasm] [--short] [--out dir]
//   words    every word of the molecule under both laws, each beside its source
//   nodes    the six pair columns of the record's 65 dimers beside the record's prints, in hartree
//   drift    FM3: the slope of the energy a molecule under both laws at 60 and 300 K, at the record's step; where law
//            1 passes its bar, at 0.002, 0.001 and 0.0005 ps too. An arm is a process, four side by side
//   column   the static energy a molecule of the ice column under law 1 at thirteen sides
// Each part starts from the boot and writes <dir>/<part>.txt; dir is s5l_runs/out. --short takes fewer steps, sides
// and dimers, for a trial of the program: its file says so, and no number of it is a reading.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts5l.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);

// ---- the module's map (B1, B3, B8; S5's bases) --------------------------------------------------------------------
export const CONST5 = 0x1E60000, SPECIES5 = 0x1E60040, TERM5 = 0x1E600C0, MOLTYPE5 = 0x1E8F900;
export const R5 = 0x1E90000, F5 = 0x1EC4000, MARKS5 = 0x1F3A000;
export const NUC3 = 0x1E20000, SET3 = 0x1E21000, CURVE4 = 0x1E30000, EXP4 = 0x1E34000;
export const LW5 = 0x53F0000, LBANK5 = 0x53F0100, LNODE5 = 0x53F1000;
export const REC = (k) => LBANK5 + 32 + (320 * k), REC_BYTES = 320;

const fb = new DataView(new ArrayBuffer(8));
export const bits = (x) => { fb.setFloat64(0, x); return '0x' + fb.getBigUint64(0).toString(16).padStart(16, '0'); };
export const fromBits = (h) => { fb.setBigUint64(0, BigInt(h)); return fb.getFloat64(0); };
export const hex64 = (v) => '0x' + BigInt.asUintN(64, BigInt(v)).toString(16).padStart(16, '0');
export const I64 = (v) => BigInt.asIntN(64, BigInt(v));
export const u = 2 ** -53;
// FNV-1a 64 over len bytes of u8 from at, continued from h
export function fnv(u8, at, len, h = 0xcbf29ce484222325n) {
  for (let i = 0; i < len; i++) h = BigInt.asUintN(64, (h ^ BigInt(u8[at + i])) * 0x100000001b3n);
  return h;
}

// ---- a record and the words it lays (B3, B4) ----------------------------------------------------------------------
export function bankRecord(d, k) {
  const at = REC(k), f = (o) => d.getFloat64(at + o, true), i = (o) => d.getInt32(at + o, true), three = [0, 1, 2];
  return {
    id: i(0), cols: i(4), za: three.map((s) => [i(8 + (8 * s)), i(12 + (8 * s))]), E: f(32), L: f(40), dt: f(48), coul: f(56),
    rc: f(64), band: f(72), q: [f(80), f(88)], m: three.map((s) => f(96 + (8 * s))), oh: f(120), sinh: f(128), cosh: f(136),
    sigma: f(144), eps: f(152), x6: f(160), x12: f(168), slots: three.map((s) => [0, 8, 16, 24].map((o) => f(176 + (32 * s) + o))),
    fq: i(272), fseam: i(276),
  };
}
// B4's items 1 to 7 as words, from a record, the columns left out and the count of a nucleus
export function words(r, off, count) {
  const on = r.cols & ~off, E = r.E, L = r.L, doh = r.oh * L;
  const mass = r.za.map(([z, a], s) => (z === 0 && a === 0 ? r.m[s] : count(z, a)));
  return {
    on, E, L, sinh: r.sinh, cosh: r.cosh, x6: r.x6, x12: r.x12, q: r.q, fq: r.fq, dt: r.dt, mass,
    field: [r.coul * (E * L), r.rc * L], lj: [r.sigma * L, r.eps * E, r.rc * L, r.x6, r.x12],
    seam: r.slots.map(([a, b, p, c], s) => {
      const wall = (on >> (2 + s)) & 1, contact = s > 0 && ((on >> (4 + s)) & 1);
      if (!wall && !contact) return null;
      return [wall ? a * E : 0.0, b / L, contact ? -(p * E) : 0.0, contact ? c / L : 0.0, (r.rc - r.band) * L, r.rc * L];
    }),
    fseam: r.fseam, total: ((0.0 + mass[0]) + mass[1]) + mass[2], doh, hh: (2.0 * doh) * r.sinh,
  };
}
// the tables' bytes that l_digest reads: CONST5's 32, SPECIES5's 32, TERM5's 512 and MOLTYPE5 row 0's 168
export const BLOCKS = [[CONST5, 32], [SPECIES5, 32], [TERM5, 512], [MOLTYPE5, 168]];
export const tables = (u8) => Buffer.concat(BLOCKS.map(([at, n]) => Buffer.from(u8.slice(at, at + n))));
// the boot's bytes with B4's items 1 to 6 written over them
export function laid(boot, w) {
  const b = Buffer.from(boot), T = (row) => 64 + (64 * row), M = 576;
  const f = (at, ...xs) => xs.forEach((x, i) => b.writeDoubleLE(x, at + (8 * i))), i = (at, ...xs) => xs.forEach((x, j) => b.writeInt32LE(x, at + (4 * j)));
  f(0, w.sinh, w.cosh, w.x6, w.x12);
  w.q.forEach((q, s) => { f(32 + (16 * s), q); i(40 + (16 * s), w.fq); });
  const any = w.on & 1 ? -1 : 7, oo = w.on & 2 ? 0 : 7;
  i(T(0), 1, any, any); f(T(0) + 16, ...w.field, 0.0, 0.0, 0.0, 0.0);
  i(T(1), 2, oo, oo); f(T(1) + 16, ...w.lj, 0.0);
  w.seam.forEach((p, s) => {
    b.fill(0, T(4 + s), T(5 + s));
    if (p) { i(T(4 + s), 5, s === 2 ? 1 : 0, s === 0 ? 0 : 1, w.fseam); f(T(4 + s) + 16, ...p); }
  });
  f(M + 32, ...w.mass); f(M + 64, w.total); f(M + 80, w.doh); f(M + 96, w.doh); f(M + 112, w.hh);
  return b;
}
// B9's digest, from the words: llaw, loff, the tables' bytes, then the text's four constants
export function lawDigest(k, off, tab, w) {
  const head = Buffer.alloc(8), four = Buffer.alloc(32);
  head.writeInt32LE(k, 0); head.writeInt32LE(off, 4);
  [w.mass[0], w.mass[1], w.doh, w.dt].forEach((x, i) => four.writeDoubleLE(x, 8 * i));
  const all = Buffer.concat([head, tab, four]);
  return fnv(all, 0, all.length);
}

// ---- the pass on two molecules (B6 and S5's lines round it) -------------------------------------------------------
// R: eighteen coordinates, the donor's O, H, H and then the acceptor's. No image is taken in a dimer's box, and kind
// 2 is in no dimer's law. Returns the energy ep and the eighteen forces F, and for the bars the 26 terms' sizes
// summed (sum, and split with the field's three parts each by its size), and the least distance of two sites (near).
export function pass(w, R, EXP) {
  const rc = w.field[1], rc2 = rc * rc, irc = 1.0 / rc, irc2 = 1.0 / rc2, F = new Float64Array(18);
  let ep = 0.0, sum = 0.0, split = 0.0, near = Infinity, band = 0;
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
    const i = 3 * a, j = 9 + (3 * b), dx = R[i] - R[j], dy = R[i + 1] - R[j + 1], dz = R[i + 2] - R[j + 2];
    const r2 = ((dx * dx) + (dy * dy)) + (dz * dz), rs = Math.sqrt(r2);
    near = Math.min(near, rs);
    if (r2 >= rc2) continue;
    const inv = 1.0 / rs, r = r2 * inv, sa = a ? 1 : 0, sb = b ? 1 : 0;
    let e = 0.0, kf = 0.0;
    if (w.on & 1) {
      const qq = (w.field[0] * w.q[sa]) * w.q[sb];
      e = qq * ((inv - irc) + ((r - rc) / rc2));
      kf = (qq * inv) * ((inv * inv) - irc2);
      sum += Math.abs(e); split += Math.abs(qq) * ((inv + irc) + (Math.abs(r - rc) / rc2));
    }
    const row = w.seam[sa + sb];
    kind5: if (row) {
      const [p0, p1, p2, p3, p4, p5] = row;
      let sw = 1.0, dsw = 0.0;
      if (rs > p4) {
        const wd = p5 - p4, x = (rs - p4) / wd, x2 = x * x, x3 = x2 * x;
        band++;
        sw = ((1.0 - (10.0 * x3)) + ((15.0 * x3) * x)) - ((6.0 * x3) * x2);
        dsw = (((-30.0 * x2) + (60.0 * x3)) - ((30.0 * x3) * x)) / wd;
      }
      const nb1 = -p1, t1 = p0 * EXP(nb1 * rs);
      let uu = t1, du = nb1 * t1, size = Math.abs(t1);
      if (p2 !== 0.0) {
        const nb2 = -p3, t2 = p2 * EXP(nb2 * rs);
        uu = t1 + t2; du = (nb1 * t1) + (nb2 * t2); size += Math.abs(t2);
      }
      sum += size; split += size;
      if (sw === 0.0) break kind5;
      let es = uu, ds = du;
      if (sw !== 1.0) { es = sw * uu; ds = (dsw * uu) + (sw * du); }
      e = e + es; kf = kf + ((-ds) / rs);
    }
    ep = ep + e;
    [kf * dx, kf * dy, kf * dz].forEach((p, x) => { F[i + x] += p; F[j + x] -= p; });
  }
  return { ep, F, sum, split, near, band };
}

// ---- the record's prints (L5) -------------------------------------------------------------------------------------
// the masks of `nodes` (B12): the six together, then alone the field, the walls O-O, H-O, H-H, the contacts H-O, H-H
export const MASKS = [0, 124, 121, 117, 109, 93, 61];
export const COLUMNS = ['served_field', 'wall_oo', 'wall_oh', 'wall_hh', 'contact_ho', 'contact_hh'];
export const Q_E = fromBits('0x3fcd9ddf3d95dae0');   // the engine's own charge, with which the record was printed
export function served() {
  const text = readFileSync(join(here, '..', '..', 'conformance', 'water_observatory', 'compare0', 'served.json'), 'utf8');
  const blocks = text.split('{"node": "').slice(1);
  return JSON.parse(text).rows.map((r, k) => ({
    node: r.node, held: r.held_out === true, centres: [...r.donor_centers, ...r.acceptor_centers].flat(),
    prints: COLUMNS.map((c) => new RegExp(`"${c}": (-?[0-9.]+e-?[0-9]+)`).exec(blocks[k])[1]),
  }));
}
// l_dimer's sites (B8): the decimals times the unit, the acceptor's moved by s
export const sitesOf = (row, L, s = [0.0, 0.0, 0.0]) => row.centres.map((c, i) => (i < 9 ? c * L : (c * L) + s[i % 3]));
// the largest size of a coordinate over the rows, angstrom
export const reach = (rows, L) => Math.max(...rows.flatMap((r) => r.centres.map(Math.abs))) * L;
// one in a print's last figure, from its text (d.dddddddddddde-x)
const unitOf = (t) => { const m = /^-?\d\.(\d+)e(-?\d+)$/.exec(t); return Number(`1e${Number(m[2]) - m[1].length}`); };
// A dimer's six columns against the record's six prints: K the kernel's energies under the six masks past the first,
// w the law's words with no column left out, C the largest coordinate. Each is { got, text, off, unit, bar }, in
// hartree; off and bar are read against the print. The bars are L5's. The held-out row's centres in the file are
// themselves prints of ten places, so its distances stand off the harvest's by 1.74e-10 bohr at the most (three axes
// of 1.0e-10), and its bars take that length times a column's rate, or times the field's own slope.
export function reprint(w, row, K, C) {
  const R = sitesOf(row, w.L), rate = [0.0, w.seam[0][1], w.seam[1][1], w.seam[2][1], w.seam[1][3], w.seam[2][3]], ten = 1.74e-10;
  return K.map((e, c) => {
    const text = row.prints[c], P = Number(text), unit = unitOf(text), half = 0.5 * unit;
    let got = e / w.E, bar = half + (row.held ? (ten * (rate[c] * w.L)) * Math.abs(P) : ((2.0 * (((16.0 * rate[c]) * C) + 32.0)) * u) * Math.abs(P));
    if (c === 0) {
      // the cut's shift out, the record's far term (its acceptor 40 bohr along x) out, and the record's own charge
      const rc = w.field[1], rc2 = rc * rc, far = [0, 0, 0], near = [0, 0, 0];   // sums of qq/r, abs(qq)/r, abs(qq)/(r r)
      let shift = 0.0;
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
        const qq = (w.field[0] * w.q[a ? 1 : 0]) * w.q[b ? 1 : 0];
        for (const [at, x] of [[near, 0.0], [far, 40.0 * w.L]]) {
          const d = [0, 1, 2].map((k) => R[(3 * a) + k] - (R[9 + (3 * b) + k] + (k === 0 ? x : 0.0)));
          const r = Math.sqrt(((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2]));
          at[0] += qq / r; at[1] += Math.abs(qq) / r; at[2] += Math.abs(qq) / (r * r);
          if (at === near) shift += qq * (((r - rc) / rc2) - (1.0 / rc));
        }
      }
      const Ce = C + (15.0 * w.L), Cf = C + (55.0 * w.L), part = w.q[1] / Q_E;
      got = (((e - shift) - far[0]) / w.E) / (part * part);
      bar = half + (row.held ? ((ten * w.L) * near[2]) / w.E
        : ((16.0 * u) * ((((((2.0 * C) + Ce) * near[2]) + (3.0 * near[1])) + ((2.0 * Cf) * far[2])) + (2.0 * far[1]))) / w.E);
    }
    return { got, text, unit, off: Math.abs(got - P), bar };
  });
}

// ---- a run --------------------------------------------------------------------------------------------------------
export const need = (ok, what) => { if (!ok) throw new Error(what); };
// a new instance at its boot with a law laid and nothing in the scene
export function start(mod, k, off, dt = null) {
  const m = S.fresh(mod), X = m.X;
  X.m_boot(); X.k_reset();
  if (dt !== null) m.d.setFloat64(REC(k) + 48, dt, true);
  need(X.l_law(k, off, I64(fnv(m.u8, REC(k), REC_BYTES))) === 0, `l_law(${k}, ${off}) refused, code ${X.l_why()}`);
  return m;
}
const ice = (mod) => I64(S.hashes(mod).fnv);
// the count of a nucleus, by the module's own S3c exports on an instance of its own
export function counter(mod) {
  const X = new WebAssembly.Instance(mod, {}).exports, name = (n) => X[`c_${n}`] ?? X[`c3_${n}`];
  need(name('nucleus') && name('mass'), 'the module does not export the nucleus of S3c');
  return (z, a) => { need(name('nucleus')(z, a) === 1, `no nucleus (${z}, ${a})`); return name('mass')(); };
}

if (process.argv[1] === me) {
  const args = process.argv.slice(2), at = (f) => args.indexOf(f), SHORT = args.includes('--short');
  const part = args.find((a) => ['words', 'nodes', 'drift', 'column'].includes(a)), arm = at('--arm') < 0 ? null : args[at('--arm') + 1];
  if (!part) { console.error('usage: node law5l.mjs words|nodes|drift|column [kernel_s5l.wasm] [--short] [--out dir]'); process.exit(2); }
  const dir = at('--out') < 0 ? join(here, 's5l_runs', 'out') : args[at('--out') + 1];
  const wasm = args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5l.wasm'), mod = new WebAssembly.Module(readFileSync(wasm));
  const out = [], say = (s) => { out.push(s); if (!arm) console.log(s); };
  if (SHORT) say('a shortened run: a trial of the program, and no number here is a reading');

  if (part === 'words') {
    const count = counter(mod), WO = 'conformance/water_observatory/';
    const from = [
      { law: 'TIP3P, Jorgensen et al. 1983: declared', unit: 'the kernel\'s own units', shape: 'TIP3P\'s O-H and angle, declared',
        charge: 'TIP3P\'s charge, declared', mass: 'the natural mix, declared', cut: 'S5\'s cut, declared', lj: 'TIP3P\'s sigma and epsilon, declared' },
      { law: 'the tier\'s record', unit: `${WO}compare0/references.json hartree_kj_per_mol; holon-render BOHR_ANGSTROM`,
        shape: 'kernel_s4e.wasm\'s arm of water (briefs/EXACT.md)', charge: 'kernel_s4e.wasm\'s e_charge (briefs/EXACT.md)',
        mass: 'the count of closed sets (briefs/NUCLEUS.md), 16, 1, 1', cut: `${WO}liquid2/door.json, LIQUID1_AMENDMENT_2.md: 14 and 12 bohr, declared`,
        lj: 'none: both words 0.0, matched to no pair', wall: `${WO}ct3/wall_ct3.json` }];
    for (const k of [0, 1]) {
      const m = start(mod, k, 0), d = m.d, r = bankRecord(d, k), w = words(r, 0, count), src = from[k];
      const f = (a) => d.getFloat64(a, true), row = (nm, x, unit, s) => say(`  ${nm.padEnd(28)}${String(x).padEnd(24)}${bits(x)}  ${unit.padEnd(17)}${s}`);
      say(`law ${k}, by l_law(${k}, 0) from the bank's record ${k}: ${src.law}; l_digest ${hex64(m.X.l_digest())}, the program's own ${hex64(lawDigest(k, 0, tables(m.u8), w))}`);
      row('unit_e', r.E, 'kJ/mol', src.unit); row('unit_l', r.L, 'angstrom', src.unit);
      row('charge of O', f(SPECIES5), 'e', src.charge); row('charge of H', f(SPECIES5 + 16), 'e', src.charge);
      ['O', 'H', 'H'].forEach((nm, s) => row(`mass of site ${s}, ${nm}`, f(MOLTYPE5 + 32 + (8 * s)), 'u', src.mass));
      row('mass of the molecule', f(MOLTYPE5 + 64), 'u', src.mass);
      row('O-H', f(MOLTYPE5 + 80), 'angstrom', src.shape); row('O-H, the second', f(MOLTYPE5 + 96), 'angstrom', src.shape); row('H-H', f(MOLTYPE5 + 112), 'angstrom', src.shape);
      row('sinh, half the angle', f(CONST5), '', src.shape); row('cosh, half the angle', f(CONST5 + 8), '', src.shape);
      row('the step, dt', r.dt, 'ps', 'declared, a word of the record');
      row('field p0, coul (E L)', f(TERM5 + 16), 'kJ/mol angstrom', src.unit); row('field p1, the cut', f(TERM5 + 24), 'angstrom', src.cut);
      ['sigma', 'epsilon', 'the cut', 'x6', 'x12'].forEach((nm, i) => row(`LJ p${i}, ${nm}`, f(TERM5 + 80 + (8 * i)), ['angstrom', 'kJ/mol', 'angstrom', '', ''][i], i === 2 ? src.cut : src.lj));
      ['O-O', 'H-O', 'H-H'].forEach((nm, s) => {
        const t = TERM5 + (64 * (4 + s));
        if (d.getInt32(t, true) !== 5) { say(`  kind 5, ${nm}: no row`); return; }
        ['the wall', 'its rate', 'the contact', 'its rate', 'the switch\'s start', 'the cut'].forEach((what, i) => row(`${nm} p${i}, ${what}`, f(t + 16 + (8 * i)), ['kJ/mol', '1/angstrom', 'kJ/mol', '1/angstrom', 'angstrom', 'angstrom'][i], i > 3 ? src.cut : s === 0 && i > 1 ? 'none: the record has no contact O-O' : src.wall));
      });
    }
  }

  if (part === 'nodes') {
    const rows = served(), count = counter(mod), n = SHORT ? 4 : 65, K = [];
    let w = null;
    for (const off of MASKS) {
      const m = start(mod, 1, off), h = I64(S.hashes(mod).lfn);
      w ??= words(bankRecord(m.d, 1), 0, count);
      K.push(Array.from({ length: n }, (_, k) => { need(m.X.l_dimer(k, 0.0, 0.0, 0.0, h) === 1, `l_dimer(${k}) refused, code ${m.X.l_why()}`); return m.X.m_e_pot(); }));
    }
    const C = reach(rows, w.L), alike = COLUMNS.map(() => 0), worst = COLUMNS.map(() => 0.0);
    say('the kernel\'s energy of each pair column of compare0/served.json beside the record\'s print, hartree; the field\'s has the');
    say('cut\'s shift and the record\'s far term taken out and stands at the record\'s charge; off is in units of the print\'s last figure');
    say(`  ${'dimer'.padEnd(38)}${'column'.padEnd(14)}${'the kernel'.padEnd(22)}${'the record'.padEnd(22)}off`);
    rows.slice(0, n).forEach((row, k) => reprint(w, row, K.slice(1).map((e) => e[k]), C).forEach((x, c) => {
      const got = x.got.toExponential(12), same = got === Number(x.text).toExponential(12);
      if (same) alike[c]++;
      if (!row.held) worst[c] = Math.max(worst[c], x.off / x.unit);
      say(`  ${(row.node + (row.held ? ' (held out)' : '')).padEnd(38)}${COLUMNS[c].padEnd(14)}${got.padEnd(22)}${x.text.padEnd(22)}${(x.off / x.unit).toFixed(3)}${same ? '' : '  not alike'}`);
    }));
    COLUMNS.forEach((c, i) => say(`${c}: ${alike[i]} of ${n} alike to the print's last figure; the rows of the map within ${worst[i].toFixed(3)} of a unit`));
    say(`in all ${alike.reduce((a, b) => a + b, 0)} of ${6 * n} numbers alike`);
  }

  if (part === 'column') {
    const sides = [22, 24, 26, 27, 28, 28.5, 29, 29.5, 30, 30.5, 31, 32, 34], fice = ice(mod);
    let low = null;
    say('the bench\'s ice column of ten cells as laid under law 1, 1,200 molecules, rise = side sqrt(3)/5, head 30.0 angstrom');
    for (const side of SHORT ? sides.slice(0, 2) : sides) {
      const m = start(mod, 1, 0), rise = (side * Math.sqrt(3)) / 5;
      need(m.X.k_column(10, side, rise, 30.0, fice) === 1, `k_column at side ${side} refused, code ${m.X.k_why()}`);
      const e = m.X.m_e_pot() / m.X.m_n();
      if (!low || e < low.e) low = { side, e };
      say(`  side ${side.toFixed(1)} angstrom, rise ${rise.toFixed(4)}: ${e.toFixed(3)} kJ/mol a molecule, ${(12 / (side * side * rise) * 10).toFixed(4)} molecules a cubic angstrom`);
    }
    say(`the lowest of these: ${low.e.toFixed(3)} kJ/mol a molecule at side ${low.side} angstrom`);
  }

  if (part === 'drift' && arm) {   // one arm: a law, a temperature, a step
    const [k, T, dt] = arm.split(',').map(Number), m = start(mod, k, 0, dt), X = m.X, bathed = SHORT ? 80 : 8000, ps = SHORT ? 0.4 : 20.0;
    need(X.k_column(5, 29.5, 10.22, 10.0, ice(mod)) === 1, `k_column refused, code ${X.k_why()}`);
    X.m_set_bath(1, T, 0.5); X.m_advance(bathed); X.m_set_bath(0, T, 0.5);
    const n = X.m_n(), pts = [], every = 40, steps = Math.round(ps / dt);
    for (let s = 0; s < steps; s += every) { X.m_advance(every); pts.push([(s + every) * dt, (X.m_energy() - X.m_work()) / n, X.m_temp()]); }
    const mean = (i) => pts.reduce((a, p) => a + p[i], 0.0) / pts.length, t = mean(0), e = mean(1);
    const slope = pts.reduce((a, p) => a + ((p[0] - t) * (p[1] - e)), 0.0) / pts.reduce((a, p) => a + ((p[0] - t) * (p[0] - t)), 0.0);
    console.log(JSON.stringify({ k, T, dt, n, steps, slope, temp: mean(2) }));
  } else if (part === 'drift') {
    const BAR = { 60: 1.6e-4, 300: 1.7e-4 }, one = (k, T, dt) => new Promise((done, bad) => {
      execFile(process.execPath, [me, 'drift', wasm, '--arm', `${k},${T},${dt}`, ...(SHORT ? ['--short'] : [])], { encoding: 'utf8' }, (x, o, e2) => (x ? bad(new Error(e2)) : done(JSON.parse(o))));
    });
    const tell = (r) => say(`  law ${r.k}, ${r.T} K, a step of ${r.dt} ps: ${r.slope.toExponential(3)} kJ/mol a molecule a ps over ${r.steps} steps; ${r.n} molecules at ${r.temp.toFixed(1)} K in the mean${r.k === 1 ? `; ${(Math.abs(r.slope) / BAR[r.T]).toFixed(3)} of the bar ${BAR[r.T].toExponential(1)}` : ''}`);
    say(`the energy's drift, k_column(5, 29.5, 10.22, 10.0, fnv), ${SHORT ? 80 : '8,000'} bathed steps with tau 0.5 ps, then ${SHORT ? 0.4 : 20} ps free: the least-squares slope of m_energy - m_work`);
    const first = await Promise.all([[0, 60], [0, 300], [1, 60], [1, 300]].map(([k, T]) => one(k, T, 0.0025)));
    first.forEach(tell);
    const over = first.filter((r) => r.k === 1 && !(Math.abs(r.slope) <= BAR[r.T]));
    say(over.length ? `law 1 is over its bar at ${over.map((r) => r.T).join(' and ')} K; at smaller steps:` : 'law 1 is inside its bar at both temperatures: its dt word stands');
    for (const r of over) for (const x of await Promise.all([0.002, 0.001, 0.0005].map((dt) => one(1, r.T, dt)))) tell(x);
  }

  if (!arm) { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, `${part}.txt`), out.join('\n') + '\n'); }
}
