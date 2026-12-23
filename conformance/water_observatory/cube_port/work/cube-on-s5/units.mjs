const CELL = 1.794161e-35, FRAME = 5.984677e-44, L3 = Math.log(3);
const t = (x) => Math.log(x) / L3;
const side = 18.630983, E = side / 3;
const rows = {
  c: CELL / FRAME,
  k_slab: 2 * Math.PI / side,
  E,
  bond_tier: t(0.957e-10 / CELL),
  spacing_tier: t(3.1e-10 / CELL),
  E_tier: t(E * 1e-10 / CELL),
  side_tier: t(side * 1e-10 / CELL),
  step_tier: t(2.5e-15 / FRAME),
  stretch_tier: t(9.12e-15 / FRAME),
  frame5_tier: t(8 * 2.5e-15 / FRAME),
  dwell_tier: t(24 * 2.5e-15 / FRAME),
  ps_tier: t(1e-12 / FRAME),
  light_over_sound: (CELL / FRAME) / 1497,
  los_tier: t((CELL / FRAME) / 1497),
  waters_lo: 8000 / 144, waters_hi: 67000 / 144,
  drop_over_model: 1.002e-3 / 4.4e-4,
  slab_volume_A3: side * side * (12.0 + 10.815491),
  density_per_A3: 144 / (side * side * (12.0 + 10.815491)),
  ledger_frames_min: Math.floor(256 / 16),
  mem_s5_MB: 489 * 65536 / 1048576, mem_rd_MB: 549 * 65536 / 1048576,
  frame_fs: 8 * 2.5, dwell_fs: 24 * 2.5,
  half_quarter: 0.25 * side, half_box: E / 2,
  bsphere: Math.hypot(side / 2, side / 2, (12.0 + 10.815491) / 2), zmid: (12.0 - 10.815491) / 2,
  rd27_m: 27 * CELL,
  box9_m: 9 * CELL,
};
for (const [k, v] of Object.entries(rows)) console.log(k.padEnd(18), typeof v === 'number' ? v.toPrecision(7) : v);
// radius of gyration of one rigid TIP3P molecule (OH 0.9572, HOH 104.52)
const m = [15.9994, 1.008, 1.008], th = (104.52 / 2) * Math.PI / 180, OH = 0.9572;
const p = [[0, 0, 0], [OH * Math.sin(th), 0, OH * Math.cos(th)], [-OH * Math.sin(th), 0, OH * Math.cos(th)]];
const M = m[0] + m[1] + m[2]; const c = [0, 1, 2].map((a) => (m[0] * p[0][a] + m[1] * p[1][a] + m[2] * p[2][a]) / M);
let rg2 = 0; for (let k = 0; k < 3; k++) rg2 += m[k] * ((p[k][0] - c[0]) ** 2 + (p[k][1] - c[1]) ** 2 + (p[k][2] - c[2]) ** 2);
console.log('rg_one_molecule  ', Math.sqrt(rg2 / M).toPrecision(5), ' com_from_O', Math.hypot(...c).toPrecision(5));
