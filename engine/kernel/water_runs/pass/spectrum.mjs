// A kept spectrum and the count formed from it two ways (water_runs/notes/PASS.md, tasks 2 and 3; issue #546).
//
// `bins` forms the 1,024 bins of each motion from the count's 256 rows of sums by the kernel's own rule
// (src_s5n/9v_count5.wat, $u_shares): travel's bins sum to 3 and a turning's to 1.
// `count` weighs the bins. As main does ($u_weigh): bin j stands at om = pi j / (1024 between), `between` the time
// from a take to the next. With the step right: y = pi j / (2048 gap), the spring's own frequency is
// (2 / tau) sin y, and the bin's share is its heard share times y cos y / sin y, each motion made whole again.
// PLANT.name is set by count7.mjs's test alone.
export const SUMS = 0x1800, SUMS_BYTES = 10240, BINS = 1024, LAGS = 256;
export const KB = 0.0083144626, ACCEL = 100.0;                     // kJ/mol/K, the walk's own; amu Å²/ps² in kJ/mol
export const PLANT = { name: null };
const fault = (name) => PLANT.name === name;

const COS = Float64Array.from({ length: 2048 }, (_, m) => Math.cos((Math.PI * m) / 1024));

// sums: 10,240 bytes, 256 rows of four f64 and an i64. Four arrays of 1,024, travel and the turnings about x, y, z
export function bins(sums) {
  const d = new DataView(sums.buffer, sums.byteOffset, SUMS_BYTES), out = [];
  const n = Array.from({ length: LAGS }, (_, k) => Number(d.getBigInt64((40 * k) + 32, true)));
  for (let m = 0; m < 4; m++) {
    const s = new Float64Array(BINS).fill((0.5 * d.getFloat64(8 * m, true)) / n[0]);
    for (let k = 1; k < LAGS; k++) {
      const a = (((1.0 + COS[4 * k]) / 2.0) / n[k]) * d.getFloat64((40 * k) + (8 * m), true);
      for (let j = 0, at = 0; j < BINS; j++, at = (at + k) & 2047) s[j] += a * COS[at];
    }
    s[0] *= 0.5;
    let total = 0.0;
    for (let j = 0; j < BINS; j++) total += s[j];
    const whole = (m === 0 ? 3.0 : 1.0) / total;
    for (let j = 0; j < BINS; j++) s[j] *= whole;
    out.push(s);
  }
  return out;
}

// The bins with the step right: each share times y cos y / sin y, each motion made whole again. `places` is what
// the heard shares keep of each motion, the part of the walk's temperature at which its places stand
export function righted(shares, gap) {
  const g = Float64Array.from({ length: BINS }, (_, j) => {
    if (j === 0 || fault('weight_out')) return 1.0;
    const y = (Math.PI * j) / (2048 * gap);
    return (y * Math.cos(y)) / Math.sin(y);
  });
  const places = [], out = shares.map((s, m) => {
    const r = s.map((x, j) => x * g[j]), whole = m === 0 ? 3.0 : 1.0;
    let total = 0.0;
    for (let j = 0; j < BINS; j++) total += r[j];
    places.push(total / whole);
    return r.map((x) => (x * whole) / total);
  });
  return { shares: out, places, all: ((3.0 * places[0]) + places[1] + places[2] + places[3]) / 6.0 };
}

// q: { gap, tau, between, action, moments }; T kelvin. The free energy the count adds, its energy with the spectrum
// held, the first order, kJ/mol a molecule, and the heat, kJ/mol/K: the whole's, as hear5v.mjs forms a part's row.
// way 'read' is main's, 'right' the step's
export function count(shares, q, T, way) {
  const gap = fault('gap') ? q.gap + 1 : q.gap, between = fault('gap') ? gap * q.tau : q.between;
  const kT = KB * T, half = q.action / (2.0 * kT), s = way === 'right' ? righted(shares, gap).shares : shares;
  const sum = [0.0, 0.0, 0.0, 0.0], per = [0, 1, 2, 3].map(() => [0.0, 0.0, 0.0, 0.0]);
  for (let j = 1; j < BINS; j++) {
    const om = way === 'right' ? (2.0 / q.tau) * Math.sin((Math.PI * j) / (2048 * gap))
      : (Math.PI * j) / (1024.0 * between);
    const h = half * om, e = Math.exp(-2.0 * h), d = 1.0 - e;
    const x = [h + Math.log(d / (2.0 * h)), ((h * (1.0 + e)) / d) - 1.0, (((2.0 * h) ** 2 * e) / (d * d)) - 1.0,
      (h * h) / 6.0];
    for (let m = 0; m < 4; m++) for (let k = 0; k < 4; k++) per[m][k] += s[m][j] * x[k];
  }
  for (let k = 0; k < 4; k++) sum[k] = ((per[0][k] + per[1][k]) + per[2][k]) + per[3][k];
  const [ix, iy, iz] = q.moments;
  const part = ((((q.action * q.action) * ACCEL) / 24.0) * ((ix / (iy * iz)) + (iy / (iz * ix)) + (iz / (ix * iy)))) / kT;
  return { a: (sum[0] - part) * kT, e: (sum[1] - part) * kT, c: sum[2] * KB, first: sum[3] * kT,
    travel: per[0].map((v, k) => v * (k === 2 ? KB : kT)), turning: [0, 1, 2, 3].map((k) => (per[1][k] + per[2][k] + per[3][k]) * (k === 2 ? KB : kT)) };
}
