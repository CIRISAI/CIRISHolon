// The near third by the pass against the gate's double on the slab, and one near-fourth term at a time.
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel';
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`), F4 = 0x86C0000, WU5 = 0x68F0000, KJ = 2625.499639479163, B0 = 0.529177210903;
const d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_liq300q.json`, 'utf8')), mod = new WebAssembly.Module(readFileSync(process.argv[2]));
const lay = (m, terms) => { m.d.setInt32(F4, terms.length, true); terms.forEach(([g, ...k], i) => { m.d.setFloat64(F4 + 32 + (32 * i), g, true); k.forEach((q, j) => m.d.setInt32(F4 + 40 + (32 * i) + (4 * j), 16 * q, true)); }); };
const open = (t) => { const q = S.fresh(mod), { X } = q; X.m_boot(); X.k_reset(); q.d ??= new DataView(X.memory.buffer); X.s_law(7, 4096, X.s_hash()); G.column(q, d.n / 120, d.kelvin, { side: d.side, head: 60.0 }); G.lay(q, S.R5, Float64Array.from(d.frames[0].r)); lay(q, t); G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', q); return q; };
const m = open([]), law = S.lawOf(m), r = Array.from(G.nine(m, G.R5), (x) => x / B0), near = S.nearOf(law, r, { side: d.side / B0, cloud: 18.0 });
const same = Math.max(...G.nine(m, G.R5).map((x, i) => Math.abs(x - d.frames[0].r[i])));
console.log(`sites after the beat against those laid: ${same.toExponential(1)} angstrom at most`);
console.log(`the near third: the pass ${m.d.getFloat64(WU5 + 160, true).toFixed(12)} hartree, the double ${near.toFixed(12)}; the unit of energy ${m.d.getFloat64(WU5 + 144, true)} against ${KJ}`);
const flat = (v) => v.flatMap((k) => Array.from(k)), { of } = S.around(law, r, { side: d.side / B0, cloud: 18.0 });
for (const k of [0, 3, 5, 9, 28, 31, 48, 63]) {
  let e = 0; const g = 1e-4; for (const l of of) { const v = l.map((p) => flat(p.v)[k]), s1 = v.reduce((a, b) => a + b, 0), s2 = v.reduce((a, b) => a + (b * b), 0), s3 = v.reduce((a, b) => a + (b ** 3), 0); e += g * ((s1 ** 3) - (3 * s1 * s2) + (2 * s3)); }
  const q = open([[g, k, k, k]]), p = q.d.getFloat64(WU5 + 160, true) - m.d.getFloat64(WU5 + 160, true);
  console.log(`number ${k}: the cube by the pass ${p.toExponential(9)} hartree, the double ${e.toExponential(9)}, ratio less 1 ${((p / e) - 1).toExponential(2)}`);
}
