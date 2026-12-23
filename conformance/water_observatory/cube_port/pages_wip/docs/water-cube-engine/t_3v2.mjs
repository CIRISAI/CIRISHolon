// Scratch: the cube engine with one row of cells along y is the slice engine, number for number.
//   node t_3v2.mjs [cells a side] [ticks]
import * as S from './flow2.mjs';
import * as C from './flow3.mjs';
const n = +(process.argv[2] || 27), ticks = +(process.argv[3] || 1500), ATM = 101325;
const dx = 81 * S.A / n, dz = 81 * S.AZ / n, H = n * dz;
const scenes = {
  dam:   { h: (i) => (i < 0.4 * n ? 0.75 * H : 0) },
  boil:  { h: () => 0.5 * H, bathT: 466, tau: 20, openTop: true },
  ice6:  { h: () => 0.5 * H, pT: 12000 * ATM, ramp: 20, bathT: 305, tau: 10 },
  pump:  { h: () => 0.5 * H, pT: 0.006 * ATM, ramp: 10, openTop: true },
  sc:    { h: () => 0.25 * H, pT: 260 * ATM, ramp: 10, bathT: 665, tau: 20, openTop: true },
  freeze: { h: () => 0.5 * H, bathT: 0.78 * 273.15, tau: 2 },
};
let bad = 0;
for (const [name, sc] of Object.entries(scenes)) {
  const a = new S.Flow(n, n, dx, dz, { pamb: ATM, openTop: !!sc.openTop }), b = new C.Flow3(n, 1, n, dx, 1, dz, { pamb: ATM, openTop: !!sc.openTop, snap: false });
  const hOf = (i) => sc.h(i) + 10 * Math.cos(3 * Math.PI * (i + 0.5) / n);
  S.pool(a, 300, hOf); C.pool(b, 300, hOf);
  const cs = name === 'ice6' ? 4200 : 1700; const dt = 0.45 / (cs * Math.sqrt(1 / dx ** 2 + 1 / dz ** 2));
  S.settle(a, dt, 200); C.settle(b, dt, 200);
  if (sc.bathT) { a.bathT = b.bathT = sc.bathT; a.bathTau = b.bathTau = sc.tau; }
  a.time = b.time = 0; let worst = 0, where = '';
  for (let t = 1; t <= ticks; t++) {
    if (sc.pT) { const p = a.time < sc.ramp ? ATM * Math.pow(sc.pT / ATM, Math.min(1, (a.time + dt) / sc.ramp)) : sc.pT; a.setPamb(p); b.setPamb(p); }
    a.step(dt); b.step(dt);
  }
  for (const f of ['M', 'E', 'PX', 'PZ', 'T', 'P']) { const x = a[f], y = b[f]; if (x.length !== y.length) { worst = Infinity; where = f + ' length'; break; }
    for (let q = 0; q < x.length; q++) { const d = Math.abs(x[q] - y[q]); if (d > 0) { const r = d / Math.max(Math.abs(x[q]), 1e-300); if (r > worst) { worst = r; where = f + '[' + q + ']'; } } } }
  let st = 0; for (let q = 0; q < a.ST.length; q++) if (a.ST[q] !== b.ST[q]) st++;
  const ka = a.kept() - a.booked(), kb = b.kept() - b.booked();
  const ok = worst === 0 && st === 0 && a.off === b.off; if (!ok) bad++;
  console.log(`${name.padEnd(7)} ${ticks} ticks, t ${a.time.toFixed(2)} s: worst relative gap ${worst.toExponential(2)} ${where}; cells whose state differs ${st}; off the sheet ${a.off} and ${b.off}; books ${ka === kb ? 'equal to the bit' : (ka - kb).toExponential(2)}  ${ok ? 'SAME' : 'DIFFERENT'}`);
}
console.log(bad ? `FAIL: ${bad} scenes differ` : 'PASS: the cube engine with ny = 1 is the slice engine, bit for bit');
