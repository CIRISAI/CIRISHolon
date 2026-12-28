// How near fewer rounds with a weight on the last come to the rounds' end (eight): the bending's energy and the pushes
// on whole drawn slabs, the same numbers of law 8 in every way. usage: node ends.mjs MODULE
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel';
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`), WU5 = 0x68F0000, KJ = 2625.499639479163;
const mod = new WebAssembly.Module(readFileSync(process.argv[2]));
const lay = (m, c) => { m.d.setInt32(WU5 + 256, c ? c.length - 1 : 0, true); (c ?? []).forEach((x, k) => m.d.setFloat64(WU5 + 264 + (8 * k), x, true)); };
const one = (n) => Array(n + 1).fill(1), end = one(8), out = {};
const heard = (d, f) => { const m = S.fresh(mod), { X } = m; X.m_boot(); X.k_reset(); m.d ??= new DataView(X.memory.buffer); X.s_law(7, 0, X.s_hash()); G.column(m, d.n / 120, 300.0, { side: d.frames[f].side ?? d.side, head: 60.0 }); G.lay(m, S.R5, Float64Array.from(d.frames[f].r));
  return (c) => { lay(m, c); G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', m); const p = G.nine(m, G.F5); G.lay(m, S.R5, Float64Array.from(d.frames[f].r)); return [KJ * X.u_energy(1) / d.n, p]; }; };
const rms = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + ((x - (b ? b[i] : 0)) ** 2), 0) / a.length);
const whole = (p) => { const q = []; for (let i = 0; i < p.length; i += 9) for (let x = 0; x < 3; x++) q.push(p[i + x] + p[i + 3 + x] + p[i + 6 + x]); return q; };
for (const phase of ['liq300q', 'ice240q']) {
  const d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_${phase}.json`, 'utf8')), fs = [0, 12, 24];
  const hs = fs.map((f) => heard(d, f)), E = hs.map((h) => h(end)), P = E.map(([, p]) => whole(p)), size = P.reduce((a, p) => a + rms(p), 0) / fs.length;
  const at = (c) => hs.map((h, i) => { const [e, p] = h(c); return [e - E[i][0], rms(whole(p), P[i])]; }), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  console.log(`${phase}: eight rounds ${mean(E.map((e) => e[0])).toFixed(4)} kJ/mol a molecule; a molecule's push, root of the mean square a component, ${size.toFixed(2)} kJ/mol an angstrom`);
  for (const n of [0, 1, 2, 3, 4, 6]) { const v = n === 0 ? null : at(one(n)); if (v) console.log(`  ${n} rounds of weight 1 less the end: ${mean(v.map((x) => x[0])).toFixed(4)} kJ/mol; pushes apart ${mean(v.map((x) => x[1])).toFixed(3)}`); }
  for (const n of [2, 3]) for (const last of n === 2 ? [1.2, 1.4, 1.5, 1.6, 1.8] : [1.3, 1.4, 1.5, 1.6]) { const c = one(n); c[n] = last; const v = at(c); console.log(`  ${n} rounds, the last weighed ${last}: ${mean(v.map((x) => x[0])).toFixed(4)} kJ/mol; pushes apart ${mean(v.map((x) => x[1])).toFixed(3)}`); }
}
