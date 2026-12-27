// on trial: the gate's I1 and I2 as they will be taken: readings, errors and seconds. node i12.mjs [wasm]
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/', K = `${S0}wt/b_ring/engine/kernel/`;
const RI = await import(K + 'ring5i.mjs'), ring = RI.ringOf(process.argv[2] ?? K + 'kernel_s5i.wasm'), I = ring.X;
const LAW7 = [15.9949146221, 1.00782503224, 0.9572, 1.5139006545273224, 2625.4996394798254, 0.529177210903];
I.i_law(...LAW7);
const KB = 0.0083144626, hb = I.i_const(0);
const t00 = performance.now();
for (const x of [1, 3, 5]) for (const P of [4, 8, 16]) {
  const T = 300, kT = KB * T, om = x * kT / hb, n = 600, t0 = performance.now();
  I.i_open(P, n, T, 0.005, 8, 20, 100 * x + P); I.i_seat(8.0); I.i_well(om * om); I.i_field(); I.i_walk(200);
  const e = [], km = [], ks = [], kw = [];
  for (let q = 0; q < 120; q++) { I.i_walk(5); e.push(I.i_read(4) + I.i_read(5)); km.push(I.i_read(1)); ks.push(I.i_read(3)); kw.push(I.i_read(4)); }
  const [m, er] = RI.blocks(e), want = 3 * kT * (1 + I.i_part(x, P, 1)), whole = m + 3 * kT * (I.i_all(x, 1) - I.i_part(x, P, 1)), exact = 3 * kT * (1 + I.i_all(x, 1));
  const [a, ea] = RI.blocks(km), [b, eb] = RI.blocks(ks), [c] = RI.blocks(kw);
  console.log(`x ${x} P ${P}: centre ${m.toFixed(4)} +- ${er.toFixed(4)} against ${want.toFixed(4)} (${(100 * (m / want - 1)).toFixed(2)}%); whole ${whole.toFixed(4)} against ${exact.toFixed(4)} (${(100 * (whole / exact - 1)).toFixed(2)}%); K middle ${a.toFixed(3)} +- ${ea.toFixed(3)}, springs ${b.toFixed(3)} +- ${eb.toFixed(3)}; centre's K ${c.toFixed(4)} against ${(want / 2).toFixed(4)}; ${((performance.now() - t0) / 1000).toFixed(1)} s`);
}
console.log(`${((performance.now() - t00) / 1000).toFixed(0)} s`);
