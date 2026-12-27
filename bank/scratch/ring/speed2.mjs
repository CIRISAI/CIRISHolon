// on trial: the module's speed with the glide, the arms held, the free molecule's springs. node speed2.mjs
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/', K = `${S0}wt/b_ring/engine/kernel/`;
const RI = await import(K + 'ring5i.mjs'), ring = RI.ringOf(process.argv[2] ?? K + 'kernel_s5i.wasm'), I = ring.X;
I.i_law(15.9994, 1.008, 0.9572, 1.5139006545273224, 2625.4996394798254, 0.529177210903);
const KB = 0.0083144626;
for (const [P, n, steps, inner] of [[4, 600, 100, 4], [8, 600, 100, 4], [8, 600, 100, 8], [16, 200, 100, 8]]) {
  I.i_open(P, n, 300, 0.005, inner, 2, 1); I.i_seat(8.0); I.i_well(1.0e4); I.i_field(); I.i_walk(20);
  const t = performance.now(); I.i_walk(steps); const ms = performance.now() - t;
  let worst = 0;
  for (let s = 0; s < P; s++) { const r = ring.f64(I.i_r(s), 9 * n);
    for (let i = 0; i < n; i++) { const o = 9 * i, d = (a, b) => Math.hypot(r[o + a] - r[o + b], r[o + a + 1] - r[o + b + 1], r[o + a + 2] - r[o + b + 2]);
      worst = Math.max(worst, Math.abs(d(0, 3) / 0.9572 - 1), Math.abs(d(0, 6) / 0.9572 - 1), Math.abs(d(3, 6) / 1.5139006545273224 - 1)); } }
  console.log(`P ${P} n ${n} inner ${inner}: ${(1e3 * ms / (steps * n * P)).toFixed(2)} us a molecule a copy a step; ${(ms / steps).toFixed(2)} ms a step; an arm off by ${worst.toExponential(1)}`);
}
for (const [P, T, n, steps, g, inner] of [[3, 240, 1200, 600, 40, 16]]) {
  I.i_open(P, n, T, 0.005, inner, g, 5); I.i_seat(8.0); I.i_walk(200);
  const v = [], c = []; const t = performance.now();
  for (let q = 0; q < steps / 5; q++) { I.i_walk(5); v.push(I.i_read(2)); c.push(I.i_read(6)); }
  const [m, e] = RI.blocks(v), [mc, ec] = RI.blocks(c), free = 3 * (P - 1) * KB * T, hb = I.i_const(0);
  const spread = hb * hb * 100 * (P * P - 1) / (4 * P * P * 18.0154 * KB * T);
  console.log(`free P ${P} ${T} K inner ${inner}: springs ${m.toFixed(4)} +- ${e.toFixed(4)}; past 3(P-1)kT ${(m - free).toFixed(4)}; closed ${(I.i_free() - free).toFixed(4)}; off ${(100 * (m / I.i_free() - 1)).toFixed(3)}%; centres' spread ${mc.toFixed(6)} +- ${ec.toFixed(6)} against ${spread.toFixed(6)} A^2 (${(100 * (mc / spread - 1)).toFixed(2)}%); ${((performance.now() - t) / 1000).toFixed(1)} s`);
}
