// Review of SPEC_WC amendment 1: the axis bits, the unit check, the width-scale order. Off ONE-READ-1's grid except the
// record axis's bits (60 deg), which the brief asks for and which are the frozen tier's own constants.
const PI = Math.PI;
const buf = new DataView(new ArrayBuffer(8));
const hex = (x) => { buf.setFloat64(0, x); return '0x' + buf.getBigUint64(0).toString(16).padStart(16, '0').toUpperCase(); };
console.log('== 1. the record axis');
const a = 60.0 * PI / 180.0, b = PI / 3.0;
console.log(' 60*PI/180', hex(a), ' PI/3', hex(b), ' equal', a === b);
console.log(' sin', hex(Math.sin(a)), ' cos', hex(Math.cos(a)), '(V8 fdlibm; the binding bits are Rust/glibc)');
const n0 = Math.sin(a), n2 = Math.cos(a);
console.log(' (n0*n0 + n2*n2) - 1 =', ((n0 * n0 + n2 * n2) - 1.0), ' in 2^-53 units', ((n0 * n0 + n2 * n2) - 1.0) / 2 ** -53);
console.log('== 2. unit check |(n0 n0 + n2 n2) - 1| against 2^-51, every 0.001 deg in (0, 90.5], multiples of 15 skipped');
const hist = new Map(); let worst = 0, worstD = 0, fails = 0, cnt = 0, rad_ne = 0;
for (let k = 1; k <= 90500; k++) {
  if (k % 15000 === 0) continue;
  const d = k / 1000; const chi = d * PI / 180.0;
  const s = Math.sin(chi), c = Math.cos(chi);
  const r = (s * s + c * c) - 1.0; const u = r / 2 ** -53;
  hist.set(u, (hist.get(u) || 0) + 1); cnt++;
  if (Math.abs(r) > worst) { worst = Math.abs(r); worstD = d; }
  if (Math.abs(r) > 2 ** -51) fails++;
}
console.log(' axes', cnt, ' residual histogram (units of 2^-53):', [...hist.entries()].sort((x, y) => x[0] - y[0]).map(([u, c]) => `${u}:${c}`).join(' '));
console.log(' worst', worst / 2 ** -53, 'x 2^-53 at d =', worstD, '; refused at 2^-51:', fails);
for (const d of [7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5]) {
  const chi = d * PI / 180; const s = Math.sin(chi), c = Math.cos(chi);
  console.log(`  script axis ${d}: n0 ${hex(s)} n2 ${hex(c)} residual ${((s * s + c * c) - 1) / 2 ** -53} x 2^-53; mis-normalised (1+1e-9): ${(((1 + 1e-9) * s) ** 2 + ((1 + 1e-9) * c) ** 2 - 1).toExponential(2)}`);
}
console.log('== 3. the width scale: s * (2/T * (1.5 - x)) against (s * 2/T) * (1.5 - x) and against 2/T * (s * (1.5 - x)), T = 256 and 4096');
for (const T of [256, 4096]) for (const s of [0.7, 1.3, 0.5, 2.0]) {
  let d1 = 0, d2 = 0;
  for (let t = 0; t < T; t++) {
    const x = t / T; const base = s * (2.0 / T * (1.5 - x));
    if (base !== (s * 2.0 / T) * (1.5 - x)) d1++;
    if (base !== 2.0 / T * (s * (1.5 - x))) d2++;
  }
  console.log(`  T ${T} s ${s}: differs from (s*2/T)*(1.5-x) at ${d1} of ${T} beats; from 2/T*(s*(1.5-x)) at ${d2}`);
}
