// E12: the unframed run of scene 1, bath off, to frame 1,642: does it stay the liquid slab the build's starts
// (frames 810 to 1,570) need? Energy, temperature, and the molecules in no element, at every 200th frame.
// Nothing here reads an allocation.
import { fresh, fnv1, mol } from './lib.mjs';
const s = fresh();
s.X.m_boot(); s.X.m_init(1, fnv1); s.X.m_set_bath(0, 300.0, 0.5);
const n = s.X.m_n();
let lo = n, hi = 0, lo2 = n, hi2 = 0;
for (let f = 1; f <= 1642; f++) {
  s.X.m_frame(1); s.X.m_drain();
  let lone = 0; for (let m = 0; m < n; m++) if (mol(s, m).grp < 0) lone++;
  if (f >= 10 && f <= 802) { if (lone < lo) lo = lone; if (lone > hi) hi = lone; }
  if (f >= 810 && f <= 1602) { if (lone < lo2) lo2 = lone; if (lone > hi2) hi2 = lone; }
  if (f % 200 === 0 || f === 1642) console.log(`frame ${String(f).padStart(4)}: energy ${s.X.m_energy().toFixed(3)} kJ/mol, kinetic ${s.X.m_e_kin().toFixed(2)}, elements ${s.X.m_live()}, molecules in no element ${lone}`);
}
console.log(`molecules in no element: frames 10 to 802 between ${lo} and ${hi}; frames 810 to 1,602 between ${lo2} and ${hi2}`);
process.exit(0);
