// on trial: why the free ring's speeds read under the bath's kelvin. node diag.mjs
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/', K = `${S0}wt/b_ring/engine/kernel/`;
const RI = await import(K + 'ring5i.mjs'), { X: I } = RI.ringOf(process.argv[2] ?? K + 'kernel_s5i.wasm');
I.i_law(15.9994, 1.008, 0.9572, 1.5139006545273224, 2625.4996394798254, 0.529177210903);
const KB = 0.0083144626;
for (const [P, T, n, steps, g, dt, inner, w2] of [[3, 240, 64, 3000, 40, 0.005, 4, 0], [3, 240, 64, 3000, 2, 0.005, 4, 0], [3, 240, 64, 3000, 40, 0.005, 16, 0],
  [3, 240, 64, 6000, 40, 0.001, 4, 0], [3, 240, 64, 3000, 40, 0.005, 4, 3000], [8, 240, 64, 2000, 40, 0.005, 4, 0]]) {
  I.i_open(P, n, T, dt, inner, g, 5); I.i_seat(8.0); I.i_well(w2); I.i_field(); I.i_walk(400);
  const v = [], sp = [];
  for (let q = 0; q < steps / 5; q++) { I.i_walk(5); v.push(I.i_read(2)); sp.push(I.i_read(8)); }
  const [m, e] = RI.blocks(v), [ms, es] = RI.blocks(sp), free = 3 * (P - 1) * KB * T;
  console.log(`P ${P} g ${g} dt ${dt} inner ${inner} w2 ${w2}: springs ${m.toFixed(4)} +- ${e.toFixed(4)} past ${(m - free).toFixed(4)}; speeds ${ms.toFixed(2)} +- ${es.toFixed(2)} K`);
}
