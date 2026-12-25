// s1_law.mjs, scratch for briefs/LAW.md:
// (1) the mirror of the force pass (lib.mjs passN) against the kernel's own m_e_pot at law 0, by bits;
// (2) law 0's record through l_law's arithmetic against the boot's bytes of kernel_s5k.wasm;
// (3) law 1's kernel words, each with its bits;
// (4) the record's 65 dimers column by column in the kernel's form (kernel units, the S4 exponential, the
//     shifted-force field, the switch) against compare0/served.json's prints, with section 5's bars;
// (5) one dimer moved through the switch: the zeros past the cut, the force against the energy's slope.
// usage: node s1_law.mjs   (from anywhere; writes s1_law.txt beside itself)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as L from './lib.mjs';

const out = [];
const say = (s) => { out.push(s); console.log(s); };
const f = (x, n = 3) => x.toFixed(n);
const mod = new WebAssembly.Module(readFileSync(join(L.KERNEL, 'kernel_s5k.wasm')));
const CONST5 = 0x1E60000, SPECIES5 = CONST5 + 64, TERM5 = CONST5 + 192, MOLTYPE5 = 0x1E8F900, R5 = 0x1E90000, KICE5 = 0x49B2000;
const X = new WebAssembly.Instance(mod, {}).exports, u8 = new Uint8Array(X.memory.buffer), d = new DataView(X.memory.buffer);
const g = (at) => d.getFloat64(at, true), gi = (at) => d.getInt32(at, true);
const boot = { sinh: g(CONST5), cosh: g(CONST5 + 8), x6: g(CONST5 + 16), x12: g(CONST5 + 24) };
const [law0, law1] = L.records();
const EXP = L.aExp();

// ---- (1) the mirror at law 0 ----------------------------------------------------------------------------------------
{
  let h = 0xcbf29ce484222325n; for (let i = 0; i < 4096; i++) h = BigInt.asUintN(64, (h ^ BigInt(u8[KICE5 + i])) * 0x100000001b3n);
  const T0 = L.lay(law0, 0);
  const rows = [];
  for (const [nz, side, rise] of [[2, 22.0, 7.62], [10, 22.0, 7.62], [5, 21.6566, 7.9982]]) {
    X.m_boot(); X.k_reset();
    if (X.k_column(nz, side, rise, 30.0, BigInt.asIntN(64, h)) !== 1) throw new Error('k_column refused');
    const n = X.m_n(), R = []; for (let s = 0; s < 3 * n; s++) R.push([0, 1, 2].map((k) => g(R5 + 24 * s + 8 * k)));
    const p = L.passN(T0, R, n, side, EXP, false);
    rows.push(`${n} molecules ${L.bits(X.m_e_pot()) === L.bits(p.ep) ? 'equal by bits' : 'DIFFERS'} (${L.bits(p.ep)})`);
  }
  X.m_boot();
  say(`(1) the mirror of the pass against the kernel's m_e_pot after k_column, law 0, on kernel_s5k.wasm: ${rows.join('; ')}`);
}

// ---- (2) law 0 through the arithmetic, against the boot's bytes ---------------------------------------------------
{
  const T = L.lay(law0, 0);
  const pairs = [
    ['CONST5 sinh', g(CONST5), T.sinh], ['CONST5 cosh', g(CONST5 + 8), T.cosh], ['CONST5 x6', g(CONST5 + 16), T.lj.x6], ['CONST5 x12', g(CONST5 + 24), T.lj.x12],
    ['SPECIES5 charge 0', g(SPECIES5), T.q[0]], ['SPECIES5 charge 1', g(SPECIES5 + 16), T.q[1]],
    ['COULOMB p0', g(TERM5 + 16), T.coul], ['COULOMB p1', g(TERM5 + 24), T.rc], ['COULOMB p2', g(TERM5 + 32), 0.0],
    ['COULOMB p3', g(TERM5 + 40), 0.0], ['COULOMB p4', g(TERM5 + 48), 0.0], ['COULOMB p5', g(TERM5 + 56), 0.0],
    ['LJ p0', g(TERM5 + 64 + 16), T.lj.sigma], ['LJ p1', g(TERM5 + 64 + 24), T.lj.eps], ['LJ p2', g(TERM5 + 64 + 32), T.lj.rc],
    ['LJ p3', g(TERM5 + 64 + 40), T.lj.x6], ['LJ p4', g(TERM5 + 64 + 48), T.lj.x12], ['LJ p5', g(TERM5 + 64 + 56), 0.0],
    ['mass 0', g(MOLTYPE5 + 32), T.mass[0]], ['mass 1', g(MOLTYPE5 + 40), T.mass[1]], ['mass 2', g(MOLTYPE5 + 48), T.mass[2]],
    ['mass_total', g(MOLTYPE5 + 64), T.mass_total],
    ['d (0,1)', g(MOLTYPE5 + 72 + 8), T.doh], ['d (0,2)', g(MOLTYPE5 + 88 + 8), T.doh], ['d (1,2)', g(MOLTYPE5 + 104 + 8), T.hh],
  ];
  let same = 0;
  for (const [nm, b, formed] of pairs) { if (L.bits(b) === L.bits(formed)) same++; else say(`  law 0 ${nm}: boot ${L.bits(b)} formed ${L.bits(formed)}`); }
  say(`(2) law 0's record through l_law's arithmetic: ${same} of ${pairs.length} words are the boot's bits in kernel_s5k.wasm`);
  say(`    the boot's TERM5 kinds ${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => gi(TERM5 + 64 * k)).join(' ')}; row 0 (ta, tb, flags) ${gi(TERM5 + 4)} ${gi(TERM5 + 8)} ${gi(TERM5 + 12)}; row 1 ${gi(TERM5 + 68)} ${gi(TERM5 + 72)} ${gi(TERM5 + 76)}; rows 4 to 7 ${u8.subarray(TERM5 + 256, TERM5 + 512).every((b) => b === 0) ? 'all zero' : 'NOT zero'}`);
  say(`    MOLTYPE5 row 0: nsites ${gi(MOLTYPE5)} ncons ${gi(MOLTYPE5 + 4)}; constraints (${gi(MOLTYPE5 + 72)},${gi(MOLTYPE5 + 76)}) (${gi(MOLTYPE5 + 88)},${gi(MOLTYPE5 + 92)}) (${gi(MOLTYPE5 + 104)},${gi(MOLTYPE5 + 108)})`);
  say(`    law 0's four CONST5 words: sinh ${L.bits(boot.sinh)} cosh ${L.bits(boot.cosh)} x6 ${L.bits(boot.x6)} x12 ${L.bits(boot.x12)}`);
}

// ---- (3) law 1's kernel words ---------------------------------------------------------------------------------------
const T1 = L.lay(law1, 0);
say('');
say(`(3) law 1's words by l_law's arithmetic (unit_e ${law1.unit_e} kJ/mol ${L.bits(law1.unit_e)}, unit_l ${law1.unit_l} angstrom ${L.bits(law1.unit_l)})`);
const word = (nm, x, unit) => say(`    ${nm.padEnd(26)} ${String(x).padEnd(24)} ${L.bits(x)}  ${unit}`);
word('charge H', T1.q[1], 'e'); word('charge O', T1.q[0], 'e');
word('mass O', T1.mass[0], 'u'); word('mass H', T1.mass[1], 'u'); word('mass_total', T1.mass_total, 'u');
word('O-H', T1.doh, 'angstrom'); word('H-H', T1.hh, 'angstrom'); word('sinh', T1.sinh, ''); word('cosh', T1.cosh, '');
word('COULOMB p0', T1.coul, 'kJ/mol angstrom'); word('RC', T1.rc, 'angstrom');
['O-O', 'H-O', 'H-H'].forEach((nm, s) => { const r = T1.k5[s];
  word(`kind 5 ${nm} p0 wall`, r.p0, 'kJ/mol'); word(`kind 5 ${nm} p1`, r.p1, '1/angstrom'); word(`kind 5 ${nm} p2 contact`, r.p2, 'kJ/mol'); word(`kind 5 ${nm} p3`, r.p3, '1/angstrom'); });
word('kind 5 p4 (switch from)', T1.k5[0].p4, 'angstrom'); word('kind 5 p5 (cut)', T1.k5[0].p5, 'angstrom'); word('p5 - p4', T1.k5[0].p5 - T1.k5[0].p4, 'angstrom');
const rmol = T1.rc + (2.0 * T1.doh);
say(`    R_MOL = RC + 2.0 ext = ${rmol}; the least side 2.0 R_MOL = ${2.0 * rmol} angstrom (law 0: ${2.0 * (6.0 + (2.0 * 0.9572))})`);
say(`    the angle from sinh and cosh ${f(2 * Math.atan2(T1.sinh, T1.cosh) * 180 / Math.PI, 4)} degrees; the dipole 2 q_h d cosh ${f(2 * T1.q[1] * T1.doh * T1.cosh / 0.2081943, 4)} D`);
say(`    the largest kind-5 exponent's size, a rate times the cut: ${f(Math.max(...T1.k5.flatMap((r) => [r.p1 * r.p5, r.p3 * r.p5])), 4)}`);
say(`    the host's sine and cosine of half the pin's angle: ${L.bits(Math.sin(0.5 * L.PIN_THETA))} ${L.bits(Math.cos(0.5 * L.PIN_THETA))}`);
say(`    unit_e unit_l = ${law1.unit_e * law1.unit_l} against law 0's COULOMB 1389.354576: ${((law1.unit_e * law1.unit_l - 1389.354576) / 1389.354576).toExponential(2)} of it`);
say(`    the carriers' masses (sim.rs M_H 1837.152 electron masses, elements.rs M_E_PER_U 1822.888486): H ${1837.152 / 1822.888486} u against NUC3's ${L.M_H1}: ${((1837.152 / 1822.888486 - L.M_H1) / L.M_H1).toExponential(2)} of it`);

// ---- (4) the 65 dimers --------------------------------------------------------------------------------------------
const text = readFileSync(join(L.WO, 'compare0', 'served.json'), 'utf8');
const J = JSON.parse(text);
const blocks = text.split('{"node": "').slice(1);
if (blocks.length !== 65 || J.rows.length !== 65) throw new Error('rows');
const txt = (blk, key) => { const m = new RegExp(`"${key}": (-?[0-9.]+e-?[0-9]+)`).exec(blk); if (!m) throw new Error(key); return m[1]; };
const U = L.UNIT_L, E = L.UNIT_E, u = L.U53, SIDE = L.DIMER_SIDE;
const cols = ['wall_oo', 'wall_oh', 'wall_hh', 'contact_ho', 'contact_hh'];
const st = Object.fromEntries([...cols, 'field'].map((c) => [c, { units: 0, ofbar: 0, half: 0, held: 0, heldbar: 0 }]));
// the bars of section 5 (E5), formed as the gate forms them: C the largest coordinate's size, B a column's rate
const CMAX = Math.max(...J.rows.flatMap((n) => [...n.donor_centers, ...n.acceptor_centers].flat().map(Math.abs))) * L.UNIT_L;
const CE = CMAX + (15.0 * L.UNIT_L), CF = CMAX + (55.0 * L.UNIT_L);   // the engine's centres are moved by (15, 15, 10) bohr, its far acceptor by 40 more along x
const rateOf = (T) => ({ wall_oo: T.k5[0].p1, wall_oh: T.k5[1].p1, wall_hh: T.k5[2].p1, contact_ho: T.k5[1].p3, contact_hh: T.k5[2].p3 });
let wholeWorst = 0, wholeMask = 0, ctrlUnits = 0, cutMax = 0, cutAt = '', farMax = 0, expDiff = 0, expN = 0, expUlp = 0, expUp = 0, argMax = 0, fsumWorst = 0, fmax = 0;
const tot = [];
const only = (c) => 125 & ~L.COLS[c];
for (let i = 0; i < 65; i++) {
  const node = J.rows[i], blk = blocks[i], R = L.dimerSites(node, U), held = node.held_out === true;
  let seam = 0, sizes = 0; const colE = {};
  for (const c of cols) {
    const p = L.passN(L.lay(law1, only(c)), R, 2, SIDE, EXP, false);
    const got = p.ep / E, t = txt(blk, c), P = Number(t), unit = L.lastUnit(t), abs = Math.abs(got - P);
    const B = rateOf(T1)[c];
    if (held) { st[c].held = abs / Math.abs(P); st[c].heldbar = abs / ((0.5 * unit) + ((1.74e-10 * (B * U)) * Math.abs(P))); }
    else { st[c].units = Math.max(st[c].units, abs / unit); st[c].ofbar = Math.max(st[c].ofbar, abs / ((0.5 * unit) + ((2.0 * (((16.0 * B) * CMAX) + 32.0)) * u) * Math.abs(P))); if (abs <= 0.5 * unit) st[c].half++; }
    seam += p.ep; sizes += Math.abs(p.ep); colE[c] = p.ep;
    // the control: the same column in the record's own units with the host's exponential
    if (!held) ctrlUnits = Math.max(ctrlUnits, Math.abs(L.passN(L.lay({ ...law1, unit_e: 1.0, unit_l: 1.0 }, only(c)), L.dimerSites(node, 1.0), 2, 120.0, Math.exp, false).ep - P) / unit);
  }
  // the field: the kernel's shifted-force sum, then the gate's two sums in its own doubles
  const Tf = L.lay(law1, only('field')), kern = L.passN(Tf, R, 2, SIDE, EXP, false).ep, rc = Tf.rc, rc2 = rc * rc;
  let shift = 0.0, far = 0.0, open = 0.0, S = 0.0, S2 = 0.0, Sf = 0.0, S2f = 0.0, inside = 0;
  const Rfar = L.dimerSites(node, U, [40.0 * U, 0.0, 0.0]);
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
    const qq = (Tf.coul * Tf.q[a ? 1 : 0]) * Tf.q[b ? 1 : 0];
    const dd = [0, 1, 2].map((k) => R[a][k] - R[3 + b][k]), r = Math.sqrt(((dd[0] * dd[0]) + (dd[1] * dd[1])) + (dd[2] * dd[2]));
    if (r * r < rc2) { shift += qq * (((r - rc) / rc2) - (1.0 / rc)); inside++; }
    open += qq / r; S += Math.abs(qq) / r; S2 += Math.abs(qq) / (r * r);
    const df = [0, 1, 2].map((k) => R[a][k] - Rfar[3 + b][k]);
    const rf = Math.sqrt(((df[0] * df[0]) + (df[1] * df[1])) + (df[2] * df[2]));
    far += qq / rf; Sf += Math.abs(qq) / rf; S2f += Math.abs(qq) / (rf * rf);
  }
  if (inside !== 9) throw new Error(`${node.node}: ${inside} site pairs inside the cut`);
  {
    const t = txt(blk, 'served_field'), P = Number(t), unit = L.lastUnit(t), abs = Math.abs(((kern - shift) - far) / E - P);
    if (held) { st.field.held = abs / (S / E); st.field.heldbar = abs / ((0.5 * unit) + (((1.74e-10 * U) * S2) / E)); }
    else { st.field.units = Math.max(st.field.units, abs / unit); st.field.ofbar = Math.max(st.field.ofbar, abs / ((0.5 * unit) + (((16.0 * u) * ((((((2.0 * CMAX) + CE) * S2) + (3.0 * S)) + ((2.0 * CF) * S2f)) + (2.0 * Sf))) / E))); st.field.ofbarOld = Math.max(st.field.ofbarOld ?? 0, abs / ((0.5 * unit) + ((2.0 * ((((16.0 * u) * CMAX) * S2) + ((16.0 * u) * S))) / E))); if (abs <= 0.5 * unit) st.field.half++; }
  }
  { const whole = L.passN(L.lay(law1, 0), R, 2, SIDE, EXP, false).ep; wholeWorst = Math.max(wholeWorst, Math.abs(whole - (seam + kern)) / (u * (sizes + Math.abs(kern)))); }
  { // the law whole against the six columns added in the masks' order, in u times the 26 terms' sizes summed
    let A = 0.0; const Tw = L.lay(law1, 0);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const dd = [0, 1, 2].map((k) => R[a][k] - R[3 + b][k]), rs = Math.sqrt(((dd[0] * dd[0]) + (dd[1] * dd[1])) + (dd[2] * dd[2]));
      const qq = (Tw.coul * Tw.q[a ? 1 : 0]) * Tw.q[b ? 1 : 0], row = Tw.k5[(a ? 1 : 0) + (b ? 1 : 0)];
      A += Math.abs(qq * (((1.0 / rs) - (1.0 / rc)) + ((rs - rc) / rc2))) + Math.abs(row.p0) * EXP((-row.p1) * rs) + Math.abs(row.p2) * EXP((-row.p3) * rs);
    }
    const sum6 = (((((0.0 + kern) + colE.wall_oo) + colE.wall_oh) + colE.wall_hh) + colE.contact_ho) + colE.contact_hh;
    wholeMask = Math.max(wholeMask, Math.abs(L.passN(Tw, R, 2, SIDE, EXP, false).ep - sum6) / (u * A));
  }
  if (Math.abs(kern - open) > cutMax) { cutMax = Math.abs(kern - open); cutAt = node.node; }
  farMax = Math.max(farMax, Math.abs(far));
  // the S4 exponential against the host's on this node's kind-5 arguments
  const Tall = L.lay(law1, 1);
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
    const dd = [0, 1, 2].map((k) => R[a][k] - R[3 + b][k]), rs = Math.sqrt(((dd[0] * dd[0]) + (dd[1] * dd[1])) + (dd[2] * dd[2]));
    const row = Tall.k5[(a ? 1 : 0) + (b ? 1 : 0)];
    for (const rate of [row.p1, row.p3]) { if (rate === 0) continue; const x = (-rate) * rs, k = EXP(x), h = Math.exp(x); expN++; argMax = Math.max(argMax, rate * rs);
      if (k !== h) { expDiff++; const df = Number(BigInt(L.bits(k)) - BigInt(L.bits(h))); if (df > 0) expUp++; expUlp = Math.max(expUlp, Math.abs(df)); } }
  }
  const pair = L.passN(L.lay(law1, 0), R, 2, SIDE, EXP, true);
  const fs = pair.F.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0]);
  fsumWorst = Math.max(fsumWorst, Math.max(...fs.map(Math.abs)) / (u * pair.asum)); fmax = Math.max(fmax, ...pair.F.flat().map(Math.abs));
  tot.push({ node: node.node, pair: pair.ep, table: node.ct_table * E, exact: node.de_exact * E, roo: node.r_oo_bohr * U });
}
say('');
say('(4) the 65 dimers of compare0/served.json in the kernel\'s form against the prints. A unit is one in a print\'s last (13th) figure; u = 2^-53');
say(`    the largest coordinate's size C = ${CMAX} angstrom`);
for (const c of cols) say(`    ${c.padEnd(11)} the 64 map rows: within ${f(st[c].units)} of a unit, ${st[c].half} of 64 within a half, at most ${f(st[c].ofbar)} of the bar 0.5 unit + 2 ((16 B C) + 32) u abs(P), B = ${f(rateOf(T1)[c], 4)} per angstrom. The held-out row: within ${st[c].held.toExponential(2)} of the number, ${f(st[c].heldbar)} of the bar 0.5 unit + (1.74e-10 b) abs(P), b = ${f(rateOf(T1)[c] * U, 2)} per bohr`);
say(`    served_field, ((kernel - shift) - far)/unit_e: the 64 map rows within ${f(st.field.units)} of a unit, ${st.field.half} of 64 within a half, at most ${f(st.field.ofbar)} of the bar 0.5 unit + ((16 u) (((2 C) + Ce) S2 + 3 S + (2 Cf) S2f + 2 Sf))/unit_e (Ce = C + 15 bohr = ${f(CE, 4)}, Cf = C + 55 bohr = ${f(CF, 4)} angstrom; S, S2 the nine pairs' sums of abs(qq)/r and abs(qq)/(r r), Sf, S2f the same with the acceptor 40 bohr along x; ${f(st.field.ofbarOld)} of the narrower 0.5 unit + (2 ((16 u C) S2 + (16 u) S))/unit_e). The held-out row: within ${st.field.held.toExponential(2)} of S, ${f(st.field.heldbar)} of the bar 0.5 unit + ((1.74e-10 unit_l) S2)/unit_e, S2 the sum of abs(qq)/(r r)`);
say(`    the law whole against the six columns added in the masks' order (field, walls O-O, H-O, H-H, contacts H-O, H-H): within ${f(wholeMask, 2)} u A, A the 26 terms' sizes summed (the bar 64 u A); against the columns' own sizes summed, walls first: ${f(wholeWorst, 2)} u`);
say(`    the control, the five columns in the record's own units with the host's exponential: the 64 map rows within ${f(ctrlUnits)} of a unit`);
say(`    the cut's weight on the field, shifted force at RC against the open sum: at most ${f(cutMax, 4)} kJ/mol (${cutAt}); the far term at most ${f(farMax, 5)} kJ/mol`);
say(`    the S4 exponential against the host's on the ${expN} kind-5 arguments (the largest ${f(argMax)} in size): ${expDiff} differ, by ${expUlp} unit in the last place at most (${expUp} over, ${expDiff - expUp} under)`);
const sorted = [...tot].sort((a, b) => a.pair - b.pair), low = sorted[0], high = sorted[64];
say(`    the pair law (field, walls, contacts) in the kernel's form: lowest ${f(low.pair)} kJ/mol at ${low.node} (O-O ${f(low.roo)} angstrom); highest ${f(high.pair)} at ${high.node}; under zero at ${tot.filter((t) => t.pair < 0).length} of 65`);
const full = tot.map((t) => ({ ...t, full: t.pair + t.table })).sort((a, b) => a.full - b.full)[0];
say(`    with the record's table column added: lowest ${f(full.full)} kJ/mol at ${full.node}: pair ${f(full.pair)}, table ${f(full.table)}; the exact answer there ${f(full.exact)}`);
say(`    the table's column over the 65 rows: ${f(Math.min(...tot.map((t) => t.table)))} to ${f(Math.max(...tot.map((t) => t.table)))} kJ/mol`);
say(`    the six forces' sum, each axis: at most ${f(fsumWorst, 2)} u asum (asum the pass's own sum of the pushes' sizes; E6's bar 16 u asum); the largest force ${f(fmax, 2)} kJ/mol/angstrom`);

// ---- (5) the switch: linear_R2.9, its acceptor moved along z -----------------------------------------------------------
{
  const node = J.rows.find((r) => r.node === 'linear_R2.9'), T = L.lay(law1, 1), idx = J.rows.indexOf(node);
  const h = 2 ** -17, B0 = Math.max(...T.k5.flatMap((r) => [r.p1, r.p3])) + (4.0 / (T.k5[0].p5 - T.k5[0].p4));
  let inBand = 0, zeroFrom = null, worst = 0, lastNonzero = 0, Bmax = 0, rminAll = Infinity;
  for (let k = 0; k <= 600; k++) {
    const s = 2.0 + (k * 0.01), p = L.passN(T, L.dimerSites(node, U, [0, 0, s]), 2, SIDE, EXP, true);
    if (p.band) inBand++;
    const zero = Object.is(p.ep, 0) && p.F.flat().every((x) => Object.is(x, 0));
    if (zero && zeroFrom === null) zeroFrom = s; if (!zero) { zeroFrom = null; lastNonzero = s; }
    // A: the sum of the sizes of the terms at this placement, the gate's own
    let A = 0.0, rmin = Infinity; const R = L.dimerSites(node, U, [0, 0, s]);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const dd = [0, 1, 2].map((x) => R[a][x] - R[3 + b][x]), rs = Math.sqrt(((dd[0] * dd[0]) + (dd[1] * dd[1])) + (dd[2] * dd[2])), row = T.k5[(a ? 1 : 0) + (b ? 1 : 0)];
      rmin = Math.min(rmin, rs);
      if (rs < row.p5) A += Math.abs(row.p0) * EXP((-row.p1) * rs) + Math.abs(row.p2) * EXP((-row.p3) * rs);
    }
    const fz = (p.F[3][2] + p.F[4][2]) + p.F[5][2];
    const ep = L.passN(T, L.dimerSites(node, U, [0, 0, s + h]), 2, SIDE, EXP, false).ep, em = L.passN(T, L.dimerSites(node, U, [0, 0, s - h]), 2, SIDE, EXP, false).ep;
    const slope = -(ep - em) / (2.0 * h), B = B0 + (1.0 / rmin), bar = ((h * h) / 6.0) * (B * B * B) * A + (512.0 * u * A) / h; Bmax = Math.max(Bmax, B); rminAll = Math.min(rminAll, rmin);
    if (A > 0) worst = Math.max(worst, Math.abs(fz - slope) / bar);
  }
  say('');
  say(`(5) linear_R2.9 (row ${idx}) with its acceptor moved 2.00 to 8.00 angstrom along z by 0.01, walls and contacts (the field left out): ${inBand} of 601 placements have a site pair in the switch's band; the energy and the eighteen forces are exactly +0.0 from a move of ${zeroFrom.toFixed(2)} angstrom on (the last that is not: ${lastNonzero.toFixed(2)}); the acceptor's force along z against the energy's slope by a step h of 2^-17 angstrom each way: at most ${f(worst, 3)} of the bar ((h h)/6) B^3 A + (512 u A)/h, A the sum of the sizes of the placement's terms, B = the largest rate + 4.0/(p5 - p4) + 1.0/(the placement's least distance), ${f(Bmax, 4)} per angstrom at the most (the least distance ${f(rminAll, 4)} angstrom)`);
}

// ---- (6) the record's own columns, the molecules' own lengths, the switch's two corners, the sweep in bohr -----------
{
  const six = (n) => ((((n.served_field + n.wall_oo) + n.wall_oh) + n.wall_hh) + n.contact_ho) + n.contact_hh;
  const rms = (xs) => Math.sqrt(xs.reduce((s, x) => s + x * x, 0) / xs.length);
  const rows = J.rows, pairE = rows.map(six), ex = rows.map((n) => n.de_exact);
  const lowP = pairE.indexOf(Math.min(...pairE)), lowX = ex.indexOf(Math.min(...ex));
  let wi = 0; rows.forEach((n, i) => { if (Math.abs(pairE[i] - ex[i]) > Math.abs(pairE[wi] - ex[wi])) wi = i; });
  const under = rows.filter((n, i) => pairE[i] < 0), underX = rows.filter((n, i) => ex[i] < 0);
  say('');
  say('(6) by the record\'s own columns (compare0/served.json, hartree), the 65 rows:');
  say(`    the six pair columns summed against de_exact: RMS ${rms(rows.map((n, i) => pairE[i] - ex[i])).toExponential(4)} hartree (${f(rms(rows.map((n, i) => pairE[i] - ex[i])) * E, 2)} kJ/mol); served_total against de_exact: RMS ${rms(rows.map((n) => n.served_total - n.de_exact)).toExponential(4)} hartree; the largest abs(pair - exact) ${f(Math.abs(pairE[wi] - ex[wi]) * E)} kJ/mol at ${rows[wi].node}`);
  say(`    the six pair columns summed: lowest ${f(pairE[lowP] * E)} kJ/mol at ${rows[lowP].node}, highest ${f(Math.max(...pairE) * E)}; under zero at ${under.length} of 65; de_exact under zero at ${underX.length} of 65, ${under.filter((n) => n.de_exact < 0).length} of the ${under.length} among them; de_exact lowest ${f(ex[lowX] * E)} at ${rows[lowX].node}, the pair columns there ${f(pairE[lowX] * E)}`);
  const st6 = rows.map((n) => n.served_total), lowS = st6.indexOf(Math.min(...st6)), tb = rows.map((n) => n.ct_table);
  say(`    served_total lowest ${f(st6[lowS] * E)} kJ/mol at ${rows[lowS].node}: the pair columns ${f(pairE[lowS] * E)}, ct_table ${f(tb[lowS] * E)}, de_exact ${f(ex[lowS] * E)}; ct_table from ${f(Math.min(...tb) * E)} to ${f(Math.max(...tb) * E)} kJ/mol`);
  const t3 = readFileSync(join(L.WO, 'ct3', 'wall_ct3.json'), 'utf8'), gj = (k) => L.jsonNum(t3, k);
  say(`    a contact over its wall: H-O ${f(gj('p') / gj('a_oh'), 4)} exp(-${f(gj('c') - gj('b_oh'), 2)} r), slope's ratio at r = 0 ${f((gj('p') * gj('c')) / (gj('a_oh') * gj('b_oh')), 4)}; H-H ${f(gj('p_hh') / gj('a_hh'), 4)} exp(-${f(gj('c_hh') - gj('b_hh'), 2)} r), ${f((gj('p_hh') * gj('c_hh')) / (gj('a_hh') * gj('b_hh')), 4)}; r in bohr`);
  const near = rows.map((n, i) => ({ n: n.node, six: pairE[i] * E, x: ex[i] * E, roo: n.r_oo_bohr * U })).filter((r) => r.roo <= 3.0 + 1.0e-6), least = near.reduce((a, b) => (b.six < a.six ? b : a));
  say(`    the ${near.length} rows whose oxygens stand 3.0 angstrom apart or nearer: the six pair columns summed over zero on ${near.filter((r) => r.six > 0).length}, the least ${f(least.six)} kJ/mol at ${least.n}; de_exact under zero on ${near.filter((r) => r.x < 0).length}`);
  // the molecules' own lengths and the largest distance between two sites of different molecules
  let dOH = 0, dHH = 0, far = 0, farAt = '', nearest = Infinity;
  for (const n of rows) {
    const R = L.dimerSites(n, U), dist = (a, b) => Math.hypot(R[a][0] - R[b][0], R[a][1] - R[b][1], R[a][2] - R[b][2]);
    for (const m of [0, 3]) { dOH = Math.max(dOH, Math.abs(dist(m, m + 1) - T1.doh), Math.abs(dist(m, m + 2) - T1.doh)); dHH = Math.max(dHH, Math.abs(dist(m + 1, m + 2) - T1.hh)); }
    for (let a = 0; a < 3; a++) for (let b = 3; b < 6; b++) { const r = dist(a, b); if (r > far) { far = r; farAt = n.node; } nearest = Math.min(nearest, r); }
  }
  say(`    the 130 molecules' own lengths against row 0's: O-H within ${dOH.toExponential(2)} angstrom, H-H within ${dHH.toExponential(2)}; two sites of different molecules: ${f(nearest, 4)} to ${f(far, 4)} angstrom (the largest at ${farAt})`);
  // the two corners of the switch on the O-O pair of linear_R2.9, the field left out
  const node = rows.find((r) => r.node === 'linear_R2.9'), T = L.lay(law1, 1), row = T.k5[0], h = 2 ** -17;
  const B0 = Math.max(...T.k5.flatMap((r) => [r.p1, r.p3])) + (4.0 / (row.p5 - row.p4));
  const swOf = (rs) => { const w = row.p5 - row.p4, x = (rs - row.p4) / w, x2 = x * x, x3 = x2 * x; return [((1.0 - (10.0 * x3)) + ((15.0 * x3) * x)) - ((6.0 * x3) * x2), ((((-30.0) * x2) + (60.0 * x3)) - ((30.0 * x3) * x)) / w]; };
  for (const [nm, hx] of [['past p4', '0x400b99dc768006d6'], ['under p5', '0x401208af26f71e54']]) {
    const sz = L.fromBits(hx), R = L.dimerSites(node, U, [0, 0, sz]);
    const dd = [0, 1, 2].map((k) => R[0][k] - R[3][k]), rs = Math.sqrt(((dd[0] * dd[0]) + (dd[1] * dd[1])) + (dd[2] * dd[2]));
    const [sw, dsw] = swOf(rs), p = L.passN(T, R, 2, SIDE, EXP, true);
    let A = 0.0, rmin = Infinity;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const d3 = [0, 1, 2].map((x) => R[a][x] - R[3 + b][x]), r = Math.sqrt(((d3[0] * d3[0]) + (d3[1] * d3[1])) + (d3[2] * d3[2])), rw = T.k5[(a ? 1 : 0) + (b ? 1 : 0)]; rmin = Math.min(rmin, r); if (r < rw.p5) A += Math.abs(rw.p0) * EXP((-rw.p1) * r) + Math.abs(rw.p2) * EXP((-rw.p3) * r); }
    const fz = (p.F[3][2] + p.F[4][2]) + p.F[5][2];
    const ep = L.passN(T, L.dimerSites(node, U, [0, 0, sz + h]), 2, SIDE, EXP, false).ep, em = L.passN(T, L.dimerSites(node, U, [0, 0, sz - h]), 2, SIDE, EXP, false).ep;
    const B = B0 + (1.0 / rmin), bar = ((h * h) / 6.0) * (B * B * B) * A + (512.0 * u * A) / h;
    say(`    corner ${nm}: sz ${sz} (${hx}): the O-O pair's rs ${rs} (${L.bits(rs)}), rs - p4 ${(rs - row.p4).toExponential(3)}, p5 - rs ${(row.p5 - rs).toExponential(3)}; sw ${L.bits(sw)}, dsw ${dsw.toExponential(4)}; pairs in the band ${p.band}, with sw 0.0 by bits ${p.sw0}, with sw 1.0 by bits ${p.sw1}; energy ${L.bits(p.ep)}; the slope's reading ${f(Math.abs(fz - (-(ep - em) / (2.0 * h))) / bar)} of E6's bar`);
  }
  // the sweep in the record's own units, as E0 (e) lays it on the Mirror: unit words 1.0, the host's exponential
  const Tb = L.lay({ ...law1, unit_e: 1.0, unit_l: 1.0 }, 1);
  let band = 0, some = 0, all9 = 0, zeroFrom = null, sw0 = 0, sw1 = 0;
  for (let i = 0; i <= 600; i++) {
    const sz = 2.0 + (i * 0.02), p = L.passN(Tb, L.dimerSites(node, 1.0, [0, 0, sz]), 2, 64.0, Math.exp, true), ins = p.inside.reduce((a, b) => a + b);
    if (p.band) band++; if (ins < 9) some++; if (ins === 0) all9++; sw0 += p.sw0; sw1 += p.sw1;
    const zero = Object.is(p.ep, 0) && p.F.flat().every((x) => Object.is(x, 0));
    if (zero && zeroFrom === null) zeroFrom = sz; if (!zero) zeroFrom = null;
  }
  // the same two corners in bohr, for E0 (e): the O-O pair 1.0e-6 bohr past 12.0, and the first shift found under
  // 14.0 at which the switch is 0.0 by bits (searched from 5.0e-7 bohr under, by 1.0e-10)
  {
    const swB = (rs) => { const w = 14.0 - 12.0, x = (rs - 12.0) / w, x2 = x * x, x3 = x2 * x; return [((1.0 - (10.0 * x3)) + ((15.0 * x3) * x)) - ((6.0 * x3) * x2), ((((-30.0) * x2) + (60.0 * x3)) - ((30.0 * x3) * x)) / w]; };
    const rsB = (sz) => { const R = L.dimerSites(node, 1.0, [0, 0, sz]), dd = [0, 1, 2].map((k) => R[0][k] - R[3][k]); return Math.sqrt(((dd[0] * dd[0]) + (dd[1] * dd[1])) + (dd[2] * dd[2])); };
    const z0 = rsB(0.0);
    const s1 = 12.000001 - z0, [w1, d1] = swB(rsB(s1));
    let s2 = null, w2, d2;
    for (let k = 0; k < 200000 && s2 === null; k++) { const s = (14.0 - (5.0e-7 + k * 1.0e-10)) - z0, r = rsB(s), [w, d] = swB(r); if (Object.is(w, 0) && d !== 0 && r < 14.0) { s2 = s; w2 = w; d2 = d; } }
    const pb = (sz) => L.passN(Tb, L.dimerSites(node, 1.0, [0, 0, sz]), 2, 64.0, Math.exp, true);
    say(`    the corners in bohr: sz ${s1} (${L.bits(s1)}): rs ${rsB(s1)}, sw ${L.bits(w1)}, dsw ${d1.toExponential(4)}, pairs with sw 1.0 by bits in the band ${pb(s1).sw1}; sz ${s2} (${L.bits(s2)}): rs ${rsB(s2)}, 14.0 - rs ${(14.0 - rsB(s2)).toExponential(3)}, sw ${L.bits(w2)}, dsw ${d2.toExponential(4)}, pairs with sw 0.0 by bits ${pb(s2).sw0}`);
  }
  say(`    the sweep in bohr (unit words 1.0, the host's exponential, the cut 14.0 and the switch from 12.0), linear_R2.9's acceptor moved 2.00 to 14.00 bohr along z by 0.02: a site pair in the band on ${band} of 601 placements, a site pair past the cut on ${some}, all nine past on ${all9}; +0.0 by bits in the energy and the eighteen forces from ${zeroFrom === null ? 'none' : zeroFrom.toFixed(2)} bohr on; pairs with sw 0.0 by bits ${sw0}, with sw 1.0 by bits in the band ${sw1}`);
}
writeFileSync(join(L.here, 's1_law.txt'), out.join('\n') + '\n');
