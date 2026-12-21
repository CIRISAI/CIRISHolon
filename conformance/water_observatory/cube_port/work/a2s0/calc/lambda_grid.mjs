// How often the bath plant's (t0 - t)/t changes lambda's bits against (t0/t) - 1.0 (SPEC_S5 section 3, step 5),
// on a uniform grid of N temperatures (midpoints) over [lo, hi): reproducible, f64 in Node.
function rate(t0, dt, tau, lo, hi, N) { let diff = 0; const c = dt / tau;
  for (let i = 0; i < N; i++) { const t = lo + (hi - lo) * ((i + 0.5) / N);
    const y1 = Math.sqrt(Math.max(1.0 + c * ((t0 / t) - 1.0), 0.0)), y2 = Math.sqrt(Math.max(1.0 + c * ((t0 - t) / t), 0.0));
    if (y1 !== y2) diff++; } return diff; }
for (const [name, t0, dt, tau, lo, hi] of [['rows5', 280, 0.0025, 0.3, 280, 305], ['slab5(1)', 300, 0.0025, 0.5, 290, 310], ['quench5 stage 1', 300, 0.0005, 0.01, 250, 350]]) {
  const N = 2000000, d = rate(t0, dt, tau, lo, hi, N);
  console.log(name, 'differs at', d, 'of', N, '= one in', (N / d).toFixed(1));
}
