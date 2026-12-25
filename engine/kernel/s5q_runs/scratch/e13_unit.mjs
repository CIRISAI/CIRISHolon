// E13: the price's unit. On the scratch set's unframed run (scene 1, frames 10 to 802, every eighth), under
// rule 1 and under rule 3 with the guard, every composite fine: the pairs of candidates not held whose price a
// mark is equal, at units of 2^-e kJ/mol, for the translation's part kt and for the whole energy ke.
// usage: node e13_unit.mjs
import { fresh, fnv1, meanZ } from './lib.mjs';
import { qAlloc } from './q_emul.mjs';

const U = fresh();
U.X.m_boot(); U.X.m_init(1, fnv1); U.X.m_set_bath(0, 300.0, 0.5);
const A = fresh();
const L = U.X.m_side(), ES = [0, 5, 10, 15, 20, 25];
const floorAt = (x, e) => BigInt(Math.trunc(x * 2 ** e));
for (let f = 0; f < 10; f++) { U.X.m_frame(1); U.X.m_drain(); }
const tally = {};
let states = 0;
for (let f = 10; f <= 802; f += 8) {
  states++;
  for (const rule of [1, 3]) {
    new Uint8Array(A.mem).set(new Uint8Array(U.mem));
    if (A.X.m_set_rule(rule) !== 0) throw new Error('rule refused');
    if (rule === 3 && A.X.m_set_guard(1.0e-6) !== 0) throw new Error('guard refused');
    A.X.m_set_focus(0.5 * L, 0.5 * L, meanZ(A));
    const rows = qAlloc(A, 1, 216).rows.filter((c) => !c.held);
    for (const form of ['kt', 'ke']) for (const e of ES) {
      const key = `${rule} ${form} ${e}`;
      const t = (tally[key] ??= { pairs: 0, ties: 0, calls: 0, withTie: 0, zero: 0, cands: 0 });
      const u = rows.map((c) => ({ r: floorAt(c[form], e), w: c.work }));
      let ties = 0;
      for (let i = 0; i < u.length; i++) for (let j = i + 1; j < u.length; j++) { t.pairs++; if (u[i].r * u[j].w === u[j].r * u[i].w) ties++; }
      t.ties += ties; t.calls++; t.cands += u.length; if (ties > 0) t.withTie++;
      t.zero += u.filter((c) => c.r === 0n).length;
    }
  }
  for (let k = 0; k < 8; k++) { U.X.m_frame(1); U.X.m_drain(); }
}
console.log(`${states} states of the unframed run, frames 10 to 802 by 8; the candidates not held; a tie is a pair with read_a work_b = read_b work_a`);
for (const rule of [1, 3]) for (const form of ['kt', 'ke']) {
  console.log(`rule ${rule}, the price as ${form}: candidates a call ${(tally[`${rule} ${form} 20`].cands / states).toFixed(1)}`);
  for (const e of ES) {
    const t = tally[`${rule} ${form} ${e}`];
    console.log(`  unit 2^-${String(e).padEnd(2)} kJ/mol: ties a call ${(t.ties / t.calls).toFixed(3)}; calls with a tie ${t.withTie} of ${t.calls}; prices of 0 units ${t.zero}`);
  }
}
process.exit(0);
