// Smoke host for kernel_s5 (scratch): instantiate with {}, run the contract's scenes, print numbers.
// usage: node smoke.mjs <kernel.wasm>
import { readFileSync } from 'node:fs';

const path = process.argv[2];
const bytes = readFileSync(path);
const fresh = async () => {
  const { instance } = await WebAssembly.instantiate(bytes, {});
  return instance.exports;
};

const CONST5 = 0x1E60000, TERM5 = 0x1E600C0, SCENE1 = 0x1E66000, R5 = 0x1E70000, V5 = 0x1E73000;
const MOL5 = 0x1E7C000, ROW5 = 0x1E85000, MARKS5 = 0x1E87000, LEDGER = 0x10000;
const MO = 15.9994, MH = 1.008, MASS = [MO, MH, MH];
let fails = 0;
const check = (ok, what) => { if (!ok) { fails++; console.log(`FAIL ${what}`); } else console.log(`ok   ${what}`); };
const f64 = (k, a) => new DataView(k.memory.buffer).getFloat64(a, true);
const i32 = (k, a) => new DataView(k.memory.buffer).getInt32(a, true);
const i64 = (k, a) => new DataView(k.memory.buffer).getBigUint64(a, true);
const hex = (b) => '0x' + BigInt.asUintN(64, b).toString(16).padStart(16, '0');
const finite = (...xs) => xs.every(Number.isFinite);

// ---- boot state and refusals
{
  const k = await fresh();
  const fnv0 = i64(k, CONST5 + 32), fnv1 = i64(k, CONST5 + 40);
  console.log(`CONST5 fnv0 ${hex(fnv0)} fnv1 ${hex(fnv1)} sinh ${f64(k, CONST5)} cosh ${f64(k, CONST5 + 8)} x6 ${f64(k, CONST5 + 16)} x12 ${f64(k, CONST5 + 24)}`);
  k.m_boot();
  check(k.m_n() === 0 && k.m_temp() === 0 && k.m_e_kin() === 0 && k.m_e_pot() === 0 && k.m_steps() === 0n, 'boot: getters 0');
  console.log(`boot: state digest ${hex(k.m_state_digest())} marks digest ${hex(k.m_marks_digest())} frame ${k.m_frame(1)}`);
  k.m_advance(5); k.m_run(0.001, 0.1, 5);
  check(k.m_steps() === 0n, 'no scene: m_advance and m_run take no step');
  const r = [k.m_init(4, 0n), k.m_init(-1, 0n), k.m_init(1, fnv1 ^ 1n), k.m_init(2, 1n), k.m_init(3, 5n)];
  check(r.every((x) => x === 0) && k.m_init_refusals() === 5, `refusals: ${r} init_refusals ${k.m_init_refusals()}`);
  // a table with two COULOMB_SF rows, then one with no BATH row, then differing cutoffs
  const dv = new DataView(k.memory.buffer);
  const save = new Uint8Array(k.memory.buffer.slice(TERM5, TERM5 + 512));
  dv.setInt32(TERM5 + 64 * 3, 1, true);
  check(k.m_init(1, fnv1) === 0, 'refused: two COULOMB_SF rows, no BATH row');
  new Uint8Array(k.memory.buffer).set(save, TERM5);
  dv.setFloat64(TERM5 + 24, 5.5, true);
  check(k.m_init(1, fnv1) === 0, 'refused: COULOMB_SF p1 != LJ_SF p2');
  new Uint8Array(k.memory.buffer).set(save, TERM5);
  dv.setInt32(TERM5 + 64 * 5, 9, true);
  check(k.m_init(1, fnv1) === 1, 'accepted: an extra row of kind 9 is ignored');
  check(k.m_init_refusals() === 7, `init_refusals kept across the accepted init: ${k.m_init_refusals()}`);
  console.log(`scene 0 on this table: m_init(0, fnv0) = ${(await fresh()).m_init(0, fnv0)}`);
}

// ---- scene 1, the slab: init, rigid rows, 10 frames unframed with the default bath
{
  const k = await fresh();
  const fnv1 = i64(k, CONST5 + 40);
  k.m_boot();
  check(k.m_init(1, fnv1) === 1, 'm_init(1, fnv1)');
  console.log(`slab init: n ${k.m_n()} side ${k.m_side()} epot ${k.m_e_pot()} ekin ${k.m_e_kin()} T ${k.m_temp()} elf ${k.m_energy()} maxdeg ${k.m_maxdeg()} digest ${hex(k.m_state_digest())}`);
  // the rigid rows reproduce the file's cv and om
  let worst = 0;
  for (let m = 0; m < 144; m++) {
    const a = k.m_rigid(m);
    for (let c = 0; c < 6; c++) {
      const want = f64(k, SCENE1 + 32 + 120 * m + 72 + 8 * c), got = f64(k, a + 72 + 8 * c);
      worst = Math.max(worst, Math.abs(got - want));
    }
  }
  console.log(`m_rigid: largest |row - file| over cv and om of 144 molecules ${worst.toExponential(3)}`);
  check(worst < 1e-9, 'm_rigid reproduces the file within 1e-9');
  check(k.m_rigid(144) === 0 && k.m_rigid(-1) === 0, 'm_rigid out of range returns 0');
  // O-H distances after SHAKE
  let dOH = 0;
  for (let m = 0; m < 144; m++) for (const h of [1, 2]) {
    const o = R5 + 72 * m, p = R5 + 72 * m + 24 * h;
    const d = Math.hypot(f64(k, o) - f64(k, p), f64(k, o + 8) - f64(k, p + 8), f64(k, o + 16) - f64(k, p + 16));
    dOH = Math.max(dOH, Math.abs(d - 0.9572));
  }
  console.log(`after SHAKE: largest |O-H - 0.9572| ${dOH.toExponential(3)}`);
  const t0 = performance.now();
  for (let f = 1; f <= 10; f++) {
    const marks = k.m_frame(1);
    const e = [k.m_e_pot(), k.m_e_kin(), k.m_energy(), k.m_e_test(), k.m_temp()];
    console.log(`frame ${f}: marks ${marks} live ${k.m_live()} epot ${e[0].toFixed(4)} ekin ${e[1].toFixed(4)} elf ${e[2].toFixed(4)} etest ${e[3].toFixed(4)} T ${e[4].toFixed(3)} digest ${hex(k.m_state_digest())}`);
    check(finite(...e), `frame ${f} finite`);
  }
  console.log(`10 frames (80 steps): ${(performance.now() - t0).toFixed(0)} ms; steps ${k.m_steps()} closes ${k.m_closes()} mom_peak ${k.m_mom_peak()} mom_bound ${k.m_mom_bound()}`);
  // marks: one tagged mark per composite, 3 site marks per fine molecule
  const nm = i32(k, 824);
  let tagged = 0, sites = 0; const tags = new Set();
  for (let r = 0; r < nm; r++) {
    const a = MARKS5 + 52 * r, tag = i32(k, a + 44);
    if (tag === 0) sites++; else { tagged++; tags.add(tag); }
  }
  let comps = 0, fine = 0;
  for (let m = 0; m < 144; m++) {
    if (i32(k, MOL5 + 32 * m) === 0) fine++;
    const g = i32(k, MOL5 + 32 * m + 8);
    let low = true;
    if (g >= 0) for (let q = 0; q < m; q++) if (i32(k, MOL5 + 32 * q + 8) === g) low = false;
    if (low) comps++;
  }
  check(sites === 3 * fine && tagged === comps && tags.size === comps, `marks: ${nm} records, ${sites} sites (${fine} fine molecules), ${tagged} composites (${comps} expected)`);
  k.m_swap_top();
  let zmax = -Infinity;
  for (let s = 0; s < 432; s++) if (s % 3) zmax = Math.max(zmax, f64(k, R5 + 24 * s + 16));
  check(f64(k, R5 + 24 + 16) === zmax, `m_swap_top: site 1 holds the highest hydrogen z ${zmax}`);
}

// ---- slab5(0): 2,500 steps without the bath, the record's own statement (wander within 5% of ekin)
{
  const k = await fresh();
  const fnv1 = i64(k, CONST5 + 40);
  k.m_boot(); k.m_init(1, fnv1); k.m_set_bath(0, 300.0, 0.5);
  const t0 = performance.now();
  let ksum = 0;
  const mtot = (MO + MH) + MH; let contact = 0, peakBefore = 0, boundBefore = 0;
  for (let s = 1; s <= 2500; s++) {
    k.m_advance(1); ksum += k.m_e_kin();
    if (!contact) {
      for (let m = 0; m < 144; m++) {
        const z = (((MO * f64(k, R5 + 72 * m + 16)) + (MH * f64(k, R5 + 72 * m + 40))) + (MH * f64(k, R5 + 72 * m + 64))) / mtot;
        if (z > f64(k, 664) || z < f64(k, 656)) { contact = s; break; }
      }
      if (!contact) { peakBefore = k.m_mom_peak(); boundBefore = k.m_mom_bound(); }
    }
  }
  console.log(`slab5(0): first wall contact at step ${contact}; before it mom_peak ${peakBefore} mom_bound ${boundBefore}`);
  check(contact > 1 && peakBefore <= boundBefore, "slab5(0): mom_peak <= mom_bound at every step before the first wall contact");
  const kmean = ksum / 2500;
  console.log(`slab5(0): 2500 steps ${(performance.now() - t0).toFixed(0)} ms; wander ${k.m_wander()} mean ekin ${kmean.toFixed(3)} (ratio ${(k.m_wander() / kmean).toExponential(3)}); mom_peak ${k.m_mom_peak()} mom_bound ${k.m_mom_bound()} maxdeg ${k.m_maxdeg()} asum ${f64(k, 896)} bsum ${f64(k, 904)}`);
  check(k.m_wander() < 0.05 * kmean, 'slab5(0): wander < 5% of the mean kinetic energy');
  let dOH = 0;
  for (let m = 0; m < 144; m++) for (const h of [1, 2]) {
    const o = R5 + 72 * m, p = R5 + 72 * m + 24 * h;
    const d = Math.hypot(f64(k, o) - f64(k, p), f64(k, o + 8) - f64(k, p + 8), f64(k, o + 16) - f64(k, p + 16));
    dOH = Math.max(dOH, Math.abs(d - 0.9572));
  }
  console.log(`slab5(0) end: largest |O-H - 0.9572| ${dOH.toExponential(3)}; T ${k.m_temp().toFixed(3)} epot ${k.m_e_pot().toFixed(4)}`);
}

// ---- wall5: scene 3, the bath off, 8 steps
{
  const k = await fresh();
  k.m_boot();
  check(k.m_init(3, 0n) === 1, 'm_init(3, 0)');
  k.m_set_bath(0, 300.0, 0.5);
  const K = f64(k, TERM5 + 64 * 2 + 16), ceil = f64(k, 664), floor = f64(k, 656);
  const mt = (MO + MH) + MH;
  const zc = (m) => (((MO * f64(k, R5 + 72 * m + 16)) + (MH * f64(k, R5 + 72 * m + 40))) + (MH * f64(k, R5 + 72 * m + 64))) / mt;
  const d1 = zc(0) - ceil, d2 = floor - zc(1);
  const want = (0.0 + ((0.5 * K) * (d1 * d1))) + ((0.5 * K) * (d2 * d2));
  console.log(`wall5 init: K ${K} z_com ${zc(0)} ${zc(1)} delta ${d1} ${d2} epot ${k.m_e_pot()} (from the kernel's sites ${want})`);
  check(Object.is(k.m_e_pot(), want), 'wall5: initial epot bit-equal to 0.5 K delta^2 from the kernel\'s centre of mass');
  const pz = () => { let p = 0; for (let s = 0; s < 6; s++) p += MASS[s % 3] * f64(k, V5 + 24 * s + 16); return p; };
  for (let s = 1; s <= 8; s++) {
    k.m_advance(1);
    const vz0 = (MO * f64(k, V5 + 16) + MH * f64(k, V5 + 40) + MH * f64(k, V5 + 64)) / mt;
    const vz1 = (MO * f64(k, V5 + 88) + MH * f64(k, V5 + 112) + MH * f64(k, V5 + 136)) / mt;
    console.log(`wall5 step ${s}: epot ${k.m_e_pot()} ekin ${k.m_e_kin()} pz ${pz()} vz ${vz0} ${vz1} digest ${hex(k.m_state_digest())}`);
    if (s === 8) check(vz0 < 0 && vz1 > 0, 'wall5: the first molecule pushed down, the second up');
  }
}

// ---- fence5
{
  const k = await fresh();
  const fnv1 = i64(k, CONST5 + 40);
  const row = (tag) => console.log(`${tag.padEnd(34)} n ${k.m_n()} live ${k.m_live()} init_ref ${k.m_init_refusals()} ref ${k.m_refusals()} across ${k.m_across()} fine ${k.m_fine()} skip ${k.m_skip()} trans ${k.m_transitions()} ledger ${i32(k, 60)} state ${hex(k.m_state_digest())} marks ${hex(k.m_marks_digest())}`);
  const refs = [];
  k.m_boot(); row('m_boot');
  k.m_init(4, 0n); row('m_init(4, 0)');
  k.m_init(1, fnv1 ^ 1n); row('m_init(1, fnv1 ^ 1)');
  check(k.m_init(2, 0n) === 1, 'm_init(2, 0)'); row('m_init(2, 0)');
  console.log(`fence init: oxygens ${f64(k, R5)} ${f64(k, R5 + 72)} cells after a close are read below; epot ${k.m_e_pot()}`);
  const calls = [
    [[7.2, 9.0, 0.0, 0.2], 1], [[7.2, 9.0, 0.0, 1.9], 2], [null, 1], [[7.2, 18.3, 0.0, 1.0], 1],
    [[7.2, 9.0, 0.0, 1.9], 1], [[0.0, 0.0, 0.0, Infinity], 1],
  ];
  for (const [fr, nf] of calls) {
    if (fr) { k.m_set_frame(...fr); row(`m_set_frame(${fr})`); }
    const mc = k.m_frame(nf); row(`m_frame(${nf}) -> ${mc}`);
    refs.push(k.m_refusals());
  }
  console.log(`cells ${k.m_cell(0)} ${k.m_cell(1)} grp ${k.m_grp(0)} ${k.m_grp(1)} coarse ${k.m_coarse(0)} ${k.m_coarse(1)} work ${k.m_work()} wander ${k.m_wander()}`);
  const rows = [];
  for (let r = 0; r < i32(k, 60); r++) {
    const a = LEDGER + 32 * r;
    rows.push([Number(i64(k, a)), i32(k, a + 8), i32(k, a + 12), f64(k, a + 16), f64(k, a + 24)]);
    console.log(`ledger row ${r}: t ${rows[r][0]} tier ${rows[r][1]} dir ${rows[r][2]} quantity ${rows[r][3]} price ${rows[r][4]}`);
  }
  check(k.m_init_refusals() === 2, 'fence: init refusals 2');
  check(refs.join() === '8,8,16,16,24,24', `fence: refusals after each m_frame ${refs.join()}`);
  check(k.m_across() === 1 && k.m_live() === 1 && k.m_transitions() === 4n, `fence: across ${k.m_across()} live ${k.m_live()} transitions ${k.m_transitions()}`);
  check(k.m_fine() === 48n && k.m_skip() === 8n, `fence: fine ${k.m_fine()} skip ${k.m_skip()}`);
  const shape = rows.map((r) => `${r[0]},${r[1]},${r[2]},${r[4]}`).join(' ');
  check(shape === '32,5,1,2 33,5,3,1 40,5,2,2 41,5,3,1', `fence: ledger (t, tier, dir, price) ${shape}`);
  if (rows.length === 4) {
    console.log(`fence: q1 ${rows[0][3]} q2 ${rows[2][3]} q1 + q2 ${rows[0][3] + rows[2][3]} -U ${rows[1][3]} +U' ${rows[3][3]}`);
    check(rows[0][3] < 0 && Math.abs(rows[0][3] + rows[2][3]) < 1e-9, 'fence: q1 < 0 and |q1 + q2| < 1e-9');
  }
}

// ---- framed5 (the slab under the window), a smoke of the layer at 144 molecules
{
  const k = await fresh();
  const fnv1 = i64(k, CONST5 + 40);
  k.m_init(1, fnv1); k.m_set_bath(0, 300.0, 0.5);
  for (let f = 0; f < 16; f++) k.m_frame(1);
  console.log(`framed5 unframed 16: live ${k.m_live()} epot ${k.m_e_pot().toFixed(4)} elf ${k.m_energy().toFixed(4)} wander ${k.m_wander()} digest ${hex(k.m_state_digest())}`);
  k.m_init(1, fnv1);
  let cz = 0; for (let m = 0; m < 144; m++) cz += f64(k, R5 + 72 * m + 16); cz /= 144.0;
  const side = k.m_side();
  k.m_set_frame(0.5 * side, 0.5 * side, cz, 0.25 * side);
  for (let f = 1; f <= 16; f++) {
    const mc = k.m_frame(1);
    const e = [k.m_e_pot(), k.m_e_kin(), k.m_work(), k.m_energy(), k.m_wander()];
    console.log(`framed5 frame ${String(f).padStart(2)}: marks ${mc} fine ${k.m_fine()} skip ${k.m_skip()} trans ${k.m_transitions()} ref ${k.m_refusals()} across ${k.m_across()} live ${k.m_live()} maxdeg ${k.m_maxdeg()} epot ${e[0].toFixed(4)} work ${e[2].toFixed(6)} elf ${e[3].toFixed(4)} wander ${e[4].toExponential(3)}`);
    check(finite(...e), `framed5 frame ${f} finite`);
  }
  console.log(`framed5 end: ledger rows ${i32(k, 60)} asum ${f64(k, 896)} bsum ${f64(k, 904)} mom_peak ${k.m_mom_peak()} mom_bound ${k.m_mom_bound()}`);
}

console.log(fails ? `${fails} FAILED` : 'all smoke checks passed');
process.exit(fails ? 1 : 0);
