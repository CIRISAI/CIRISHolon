// The cube with its heat coming through its faces. A run is a list of stages, each "faces:kelvin:atm:seconds[:G]": the
// faces the slider holds (all, top, floor, wall, none, or bath for the rule the faces took the place of), the slider's
// temperature and pressure, how long the stage lasts in the cube's time, and the gravity in Earth's where it is not 1.
// The cube starts as a pool at 300 K, 1 atm.
// Printed at steps of the cube's time: each wet layer from the top down with its mean temperature and its ice (i) and
// steam (v) in percent of the layer's mass; at each stage's end each held face's state, the heat that came in through
// it and the water's temperature at it; then the books.
//   SHEET=<sheet.json> node t_faces.mjs <cells a side> <print every, s> <stage> [<stage> ...]   [HEAT=<heat's rate>]
import { Cube, SIDES } from './cube_ctl.mjs';
import { EMPTY } from './flow3.mjs';
const n = +(process.argv[2] || 15), every = +(process.argv[3] || 5), stages = process.argv.slice(4); if (!stages.length) stages.push('top:213:1:60');
const C = new Cube(n, { faces: stages[0].split(':')[0], ...(process.env.HEAT ? { heatRate: +process.env.HEAT } : {}) }), F = C.F, SZ = n * n;
console.log(`${n} cells a side, heat's clock ${C.heatRate.toExponential(1)}`);
const row = () => { const out = [];
  for (let k = n - 1; k >= 0; k--) { let m = 0, t = 0, mi = 0, mv = 0, w = 0;
    for (let q = 0; q < SZ; q++) { const c = k * SZ + q; if (F.ST[c] === EMPTY) continue; m += F.M[c]; t += F.M[c] * F.T[c]; mi += F.M[c] * F.XI[c]; mv += F.M[c] * F.XV[c]; w++; }
    if (!w || m < 1e-6 * C.m0 / n) continue; out.push(`${k}:${(t / m).toFixed(1)}${mi > 1e-4 * m ? ' i' + (100 * mi / m).toFixed(0) : ''}${mv > 1e-4 * m ? ' v' + (100 * mv / m).toFixed(0) : ''}`); }
  const s = C.stats();
  console.log(`t ${F.time.toFixed(1).padStart(6)} ${(s.p / 101325).toPrecision(3).padStart(8)} atm ice ${(100 * s.ice).toFixed(1).padStart(5)}% steam ${(100 * s.vapour).toFixed(2).padStart(5)}% | ` + out.join(' | '));
};
const w0 = performance.now(); let t1 = 0, next = 0;
for (const st of stages) {
  const [faces, tK, pAtm, secs, gG] = st.split(':'); C.set({ tempK: +tK, pressAtm: +pAtm, faces, gravG: gG === undefined ? 1 : +gG }); t1 += +secs;
  console.log(`stage: faces ${faces}, ${tK} K, ${pAtm} atm, ${secs} s` + (gG === undefined ? '' : `, ${gG} G`));
  while (F.time < t1 && F.off === 0) { if (F.time >= next) { row(); next += every; } C.tick(); }
  row(); const s = C.stats();
  for (let i = 0; i < 6; i++) { const f = s.faces[i]; if (f.kind || f.heat !== 0) console.log(`  ${SIDES[i].padEnd(8)} ${f.kind ? 'held at ' + f.T.toFixed(1) + ' K' : 'insulated      '}  heat in ${f.heat.toExponential(3)} J  now ${f.pow.toExponential(2)} W  water at it ${f.water === f.water ? f.water.toFixed(2) + ' K' : 'none'}`); }
}
const s = C.stats(), kept = Math.abs(F.kept());
console.log(`ticks ${s.ticks}, off the sheet ${s.off}, isobar reads failed ${s.isoFail}, guards ${s.guards}, books' gap ${s.gap.toExponential(2)} J (${(Math.abs(s.gap) / kept).toExponential(1)} of the energy held), water kept ${(100 * s.left).toFixed(2)}%, ${(F.time / ((performance.now() - w0) / 1e3)).toFixed(1)}x real time`);
