// extrap.mjs -- Richardson in 1/N on the Green-Kubo sums printed by gk.mjs (values copied from out_gk*.txt, this session).
const fit3 = (N, D) => { // D(N) = Dinf + c/N + d/N^2 through three points
  const [a, b, e] = N.map((n) => 1 / n); const [A, B, E] = D;
  const d = ((A - B) / (a - b) - (B - E) / (b - e)) / (a - e); const c = (A - B) / (a - b) - d * (a + b); return { Dinf: A - c * a - d * a * a, c, d };
};
const fit2 = (N, D) => { const c = (D[0] - D[1]) / (1 / N[0] - 1 / N[1]); return { Dinf: D[1] - c / N[1], c }; };
const show = (lab, r) => console.log(`${lab}: D_inf = ${r.Dinf.toFixed(6)}  (c = ${r.c.toFixed(4)}${r.d !== undefined ? ', d = ' + r.d.toFixed(4) : ''})`);
console.log('whole bit every step, D_xx (midpoint grids)');
show('  N = 8, 16, 32 ', fit3([8, 16, 32], [0.378276, 0.381380, 0.382987]));
show('  N = 16, 32, 64', fit3([16, 32, 64], [0.381380, 0.382987, 0.383799]));
show('  N = 32, 48, 64', fit3([32, 48, 64], [0.382987, 0.383528, 0.383799]));
show('  offset grid N = 32, 48', fit2([32, 48], [0.383350, 0.383771]));
console.log('whole bit every step, D_xy');
show('  N = 16, 32, 64', fit3([16, 32, 64], [0.145587, 0.147194, 0.148005]));
show('  offset grid N = 32, 48', fit2([32, 48], [0.147556, 0.147977]));
console.log('fresh pi/60 a step, mean D');
show('  midpoint N = 32, 48, 64', fit3([32, 48, 64], [3.874445, 3.832470, 3.807495]));
show('  offset grid N = 32, 48', fit2([32, 48], [3.731335, 3.734076]));
show('  offset grid N = 16, 32, 48', fit3([16, 32, 48], [3.717727, 3.731335, 3.734076]));
console.log('fresh pi/12 a frame, mean D');
show('  offset grid N = 32, 48', fit2([32, 48], [0.836836, 0.842316]));
show('  offset grid N = 16, 32, 48', fit3([16, 32, 48], [0.820214, 0.836836, 0.842316]));
const Dx = fit3([16, 32, 64], [0.381380, 0.382987, 0.383799]).Dinf, Dxy = fit3([16, 32, 64], [0.145587, 0.147194, 0.148005]).Dinf;
console.log(`whole bit every step: along the read's axis D + 2 D_xy = ${(Dx + 2 * Dxy).toFixed(5)}, across it D - D_xy = ${(Dx - Dxy).toFixed(5)}, ratio ${((Dx + 2 * Dxy) / (Dx - Dxy)).toFixed(3)}`);
console.log(`hand chain 0.362650 against D_inf ${Dx.toFixed(6)}: ${(100 * (Dx / 0.362650 - 1)).toFixed(2)} % ; lead's grid-8 value 0.372594: ${(100 * (0.372594 / 0.362650 - 1)).toFixed(2)} % above the chain, ${(100 * (1 - 0.372594 / Dx)).toFixed(2)} % below D_inf`);
// the time tail of the whole-bit walk, N = 64 midpoint, slopes printed by diffusion.mjs
for (const [t, s] of [[40, 0.38297], [60, 0.38327], [80, 0.38344]]) console.log(`  beat ${t}: D_inf - D_slope = ${(Dx - s).toFixed(5)}, times sqrt(t) = ${((Dx - s) * Math.sqrt(t)).toFixed(5)}`);
// viscosity-style units: X cells^2/frame = X * 5.379e-27 m^2/s at tier 0 (BRIEF: cell x c)
for (const [lab, X] of [['whole bit every step', Dx], ['fresh pi/60 a step', 3.74]]) console.log(`${lab}: ${X.toFixed(4)} cells^2/frame = ${(X * 5.379e-27).toExponential(3)} m^2/s at tier 0`);
