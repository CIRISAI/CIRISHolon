// Evaluate the page's current-source boiling and melting proxies (formulas copied from km_world.rs L984-1001).
const E = 10.05, kB = 0.001987204;
const F = 373.15 * kB * 12.8 / E;
const tb = p => { const inv = (kB * Math.max(12.8 - Math.log(p), 1.5)) / (E * F); return Math.min(3600, Math.max(40, 1 / Math.max(inv, 1e-4))); };
for (const p of [0.0005, 0.006, 0.1, 1, 10, 69.4, 218, 260, 12000, 50000, 100000]) console.log('p_atm', p, 't_boil_K', tb(p).toFixed(2));
console.log('T_MELT_PER_KCAL_MOL', (274.6 / E).toFixed(4), 'T_BOIL_FACTOR', F.toFixed(6));
const tm = (rhoRel, p) => 274.6 + Math.min(0.75, Math.max(-0.15, rhoRel - 1)) * Math.min(p / 9869.23, 12) * 110;
console.log('t_melt at eps=10.05: rho_rel 0.92 p=1', tm(0.92, 1).toFixed(3), '| rho_rel 0.92 p=2000', tm(0.92, 2000).toFixed(2), '| rho_rel 1.10 p=12000', tm(1.10, 12000).toFixed(2), '| rho_rel 1.10 p=50000', tm(1.10, 50000).toFixed(2));
console.log('gravity wave speed sqrt(9.81*500)=', Math.sqrt(9.81 * 500).toFixed(2), 'm/s; dt_cfl=', Math.min(0.30 * 3.90625 / (Math.max(Math.sqrt(9.81 * 650), 15) + 25), 0.018).toFixed(5), 's');
console.log('shader g: 22 voxel/s^2; voxel = 1000/64 m =', (1000 / 64).toFixed(3), 'm -> 22 voxel/s^2 =', (22 * 1000 / 64).toFixed(1), 'm/s^2 if 1 unit = 1 s');
