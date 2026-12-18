// SPEC_S1X amendment 6 review: is the section 4 turn symmetric in (n1, n2)? Rodrigues in turned()'s operation order.
// Off the staked point: eps in {7.3e-3, 0.137, 1.9}, t = 0..199. The draft's turn direction (0,1,-1)/sqrt2 is the draft's own
// off-point script value; the alternatives are this review's.
const b64 = new BigUint64Array(1), f64 = new Float64Array(b64.buffer);
const bits = x => { f64[0] = x; return b64[0]; };
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const r3 = Math.sqrt(3), n0 = [1 / r3, 1 / r3, 1 / r3];
function turned(w, eps, t) {
  const th = eps * t, sn = Math.sin(th), c = Math.cos(th);
  const wxn = [w[1] * n0[2] - w[2] * n0[1], w[2] * n0[0] - w[0] * n0[2], w[0] * n0[1] - w[1] * n0[0]];
  const wd = dot3(w, n0);
  return { n: [0, 1, 2].map(i => n0[i] * c + wxn[i] * sn + w[i] * wd * (1.0 - c)), wd };
}
const r2 = Math.SQRT1_2, r14 = Math.sqrt(14), r5 = Math.sqrt(5);
const dirs = { 'draft (0,1,-1)/sqrt2': [0, r2, -r2], 'review (1,2,-3)/sqrt14': [1 / r14, 2 / r14, -3 / r14], 'review (2,1,0)/sqrt5': [2 / r5, 1 / r5, 0] };
for (const [name, w] of Object.entries(dirs)) {
  for (const eps of [7.3e-3, 0.137, 1.9]) {
    let eq12 = 0, eq01 = 0, wd = null;
    for (let t = 0; t < 200; t++) { const r = turned(w, eps, t); wd = r.wd; if (bits(r.n[1]) === bits(r.n[2])) eq12++; if (bits(r.n[0]) === bits(r.n[1])) eq01++; }
    console.log(`${name} eps=${eps}: wd = ${wd} (bits ${bits(wd).toString(16)}); n1 == n2 in every bit at ${eq12} of 200 beats; n0 == n1 at ${eq01} of 200`);
  }
}
