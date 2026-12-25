// E9: does scene 5 (rows 1 and 2: a diatomic and a three-site row of unequal masses) carry elements after three
// closes, and what m_fhalf reads after m_set_focus alone.
import { fresh, fnv1, B, i32, f64, composites, meanZ } from './lib.mjs';
const s = fresh();
s.X.m_boot();
const r = s.X.m_init_b(5, fnv1);
s.X.m_set_bath(0, 300.0, 0.5);
const n = s.X.m_n();
const rows = new Map();
for (let f = 0; f < 6; f++) {
  const ret = s.X.m_frame(1); s.X.m_drain();
  const cs = composites(s);
  console.log(`scene 5: init ${r}, n ${n}, frame ${f + 1} returns ${ret}: composites ${cs.length}, elements ${s.X.m_live()}, energy ${s.X.m_energy().toFixed(3)} kJ/mol`);
}
const t = fresh(); t.X.m_boot(); t.X.m_init(1, fnv1);
console.log(`scene 1: m_fhalf before m_set_focus ${t.X.m_fhalf()}; after ${(t.X.m_set_focus(1.0, 2.0, 3.0), t.X.m_fhalf())}; mode ${i32(t, 692)}, framed ${i32(t, 688)}`);
// scene 5 framed by the allocator under the ground's law, one frame: does it run, and what is handed up
{
  const u = fresh(); u.X.m_boot(); u.X.m_init_b(5, fnv1); u.X.m_set_bath(0, 300.0, 0.5);
  for (let f = 0; f < 3; f++) { u.X.m_frame(1); u.X.m_drain(); }
  const L = u.X.m_side();
  u.X.m_set_focus(0.5 * L, 0.5 * L, meanZ(u));
  const r1 = u.X.m_set_rule(1), r3 = u.X.m_set_rule(3), g = u.X.m_set_guard(1.0e-6);
  const took = u.X.m_alloc(1, 216n);
  u.X.m_use_alloc();
  const fr = u.X.m_frame(1); u.X.m_drain();
  let coarse = 0; for (let m = 0; m < u.X.m_n(); m++) if (u.X.m_coarse(m) !== 0) coarse++;
  console.log(`scene 5 under rule 3 (m_set_rule(1) ${r1}, m_set_rule(3) ${r3}, m_set_guard ${g}): m_alloc(1, 216) took ${took}; one framed frame returns ${fr}; coarse molecules ${coarse}; transitions ${u.X.m_transitions()}; refusals ${u.X.m_refusals()}; energy ${u.X.m_energy().toFixed(3)}`);
}
process.exit(0);
