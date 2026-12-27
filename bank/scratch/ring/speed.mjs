// on trial: the module's own speed, and I1/I2 readings as the gate will take them. node speed.mjs
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/', K = `${S0}wt/b_ring/engine/kernel/`;
const RI = await import(K + 'ring5i.mjs'), { X: I } = RI.ringOf(process.argv[2] ?? K + 'kernel_s5i.wasm');
// law 7's molecule as the gate reads it is not needed here: the published water's numbers
I.i_law(15.9994, 1.008, 0.9572, 1.5139006545273224, 2625.4996394798254, 0.529177210903);
const KB = 0.0083144626, HB = I.i_const(0);
for (const [P, n, steps] of [[4, 200, 400], [16, 200, 200]]) {
  I.i_open(P, n, 300, 0.005, 4, 20, 1); I.i_seat(8.0); I.i_well(1.0e4); I.i_field();
  const t = performance.now(); I.i_walk(steps); const ms = performance.now() - t;
  console.log(`P ${P} n ${n}: ${(1e3 * ms / (steps * n * P)).toFixed(2)} us a molecule a copy a step`);
}
// the free molecule: springs past 3 (P - 1) kT against cs - cc
const i = [5, 6, 7].map((k) => I.i_const(k)), S = 1 / i[0] + 1 / i[1] + 1 / i[2] - 0.5 * (i[0] / (i[1] * i[2]) + i[1] / (i[2] * i[0]) + i[2] / (i[0] * i[1]));
console.log('moments', i.map((x) => x.toFixed(4)).join(' '), 'cs', I.i_const(3).toFixed(4), 'cc', I.i_const(4).toFixed(4), 'S', S.toFixed(4));
for (const [P, T, n, steps, g] of [[3, 240, 400, 4000, 40], [4, 240, 400, 4000, 40], [8, 240, 200, 6000, 40], [16, 240, 100, 8000, 40]]) {
  I.i_open(P, n, T, 0.005, 4, g, 5); I.i_seat(8.0); I.i_walk(200);
  const v = [], ks = [], kc = []; const t = performance.now();
  for (let q = 0; q < steps / 5; q++) { I.i_walk(5); v.push(I.i_read(2)); }
  const [m, e] = RI.blocks(v), free = 3 * (P - 1) * KB * T;
  console.log(`free P ${P} ${T} K: springs ${m.toFixed(4)} +- ${e.toFixed(4)}; past 3(P-1)kT ${(m - free).toFixed(4)}; closed ${(I.i_free() - free).toFixed(4)}; off ${(100 * (m / I.i_free() - 1)).toFixed(3)}%; speeds ${I.i_read(8).toFixed(1)} K; ${((performance.now() - t) / 1000).toFixed(1)} s`);
}
