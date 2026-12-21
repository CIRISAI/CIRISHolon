// How often the bath plant's (t0 - t)/t changes lambda's bits, against (t0/t) - 1.0 (SPEC_S5 section 3, step 5).
function rate(t0, dt, tau, lo, hi, N) {
  let diff = 0, xdiff = 0; const c = dt / tau;
  for (let i = 0; i < N; i++) { const t = lo + (hi - lo) * Math.random();
    const x1 = (t0 / t) - 1.0, x2 = (t0 - t) / t; if (x1 !== x2) xdiff++;
    const y1 = Math.sqrt(Math.max(1.0 + c * x1, 0.0)), y2 = Math.sqrt(Math.max(1.0 + c * x2, 0.0)); if (y1 !== y2) diff++; }
  return [diff / N, xdiff / N];
}
for (const [name, t0, dt, tau, lo, hi] of [['rows5', 280, 0.0025, 0.3, 280, 305], ['slab5(1)', 300, 0.0025, 0.5, 290, 310], ['quench5 stage 1', 300, 0.0005, 0.01, 250, 350]]) {
  const [r, xr] = rate(t0, dt, tau, lo, hi, 2e6);
  console.log(name, 'lambda differs at', r.toExponential(3), 'of steps (one in', Math.round(1 / r) + '); the bracket differs at', xr.toFixed(3));
}
