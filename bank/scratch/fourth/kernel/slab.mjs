// What a trial's law gives on whole drawn slabs less the shipped law's: kJ/mol a molecule and its slope in ln V, every
// water carried whole (words5a.mjs, carried and heardOn). Each law on its own formed record.
// usage: node slab.mjs MODULE TAG[,TAG..] [--frames 0,4,..] [--phases liq300q,ice240q]
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel', K0 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel';
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`), W = await import(`${T}/words5a.mjs`);
const [wasm, tags, ...args] = process.argv.slice(2), opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const WU5 = 0x68F0000, mod = new WebAssembly.Module(readFileSync(wasm)), KJ = 2625.499639479163;
const frames = opt('--frames', '0,5,10,15,20,25').split(',').map(Number), phases = opt('--phases', 'liq300q,ice240q').split(',');
const laws = tags.split(',').map((t) => { const [name, words] = t.split('@'); return { t, rec: new Uint8Array(readFileSync(`${K0}/record_${name}.bin`)), words: words === '2' ? { c: null, rd: 0 } : JSON.parse(readFileSync(`${K0}/record_${name}.json`, 'utf8')).words, extra: t }; });
const lay = (m, { c, rd }) => { m.d.setInt32(WU5 + 256, c ? c.length - 1 : 0, true); (c ?? []).forEach((x, k) => m.d.setFloat64(WU5 + 264 + (8 * k), x, true)); m.d.setFloat64(WU5 + 376, rd, true); };
const heard = ({ rec, words }, { side, n }, r) => {
  const v = [-W.LN, W.LN].map((ln) => {
    const s = Math.exp(ln), m = S.fresh(mod), { X } = m; m.d ??= new DataView(X.memory.buffer);
    X.m_boot(); X.k_reset(); m.u8.set(rec, S.SNUM5);
    if (X.s_law(7, 0, X.s_hash()) !== 0) throw new Error(`s_law ${X.s_reason()}`);
    lay(m, words);
    G.column(m, n / 120, 300.0, { side: side * s, head: 60.0 }); G.lay(m, S.R5, W.carried(r, s));
    G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', m);
    return [X.m_e_pot() / n, (KJ * X.u_energy(1)) / n];
  });
  return [0.5 * (v[0][0] + v[1][0]), (v[1][0] - v[0][0]) / W.STEP, 0.5 * (v[0][1] + v[1][1])];
};
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, err = (v) => { const a = mean(v); return Math.sqrt(v.reduce((s, x) => s + (x - a) ** 2, 0) / (v.length * (v.length - 1))); };
for (const p of phases) {
  const d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_${p}.json`, 'utf8')), all = laws.map(() => []);
  for (const f of frames.filter((q) => q < d.frames.length)) laws.forEach((l, i) => all[i].push(heard(l, { side: d.frames[f].side ?? d.side, n: d.n }, Float64Array.from(d.frames[f].r))));
  console.log(`${p}: ${all[0].length} slabs of ${d.n}; ${laws[0].t}: ${mean(all[0].map((x) => x[0])).toFixed(3)} kJ/mol, slope ${mean(all[0].map((x) => x[1])).toFixed(2)}, its bending ${mean(all[0].map((x) => x[2])).toFixed(3)}`);
  laws.slice(1).forEach((l, i) => { const v = all[i + 1].map((x, q) => x.map((y, k) => y - all[0][q][k])); console.log(`  ${l.t} less it: ${[0, 1, 2].map((k) => `${mean(v.map((x) => x[k])).toFixed(4)} +- ${err(v.map((x) => x[k])).toFixed(4)}`).join(' | ')}   (energy | slope | the bending's part)`); });
}
