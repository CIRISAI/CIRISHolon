// The shares of a pass of the final law on slabs of 600 drawn waters, read by V8's own sampler from the call tree.
// Reads the kernel's tree and writes nothing there.
// usage: node share.mjs [--passes n] [--frames a,b,..] [--phase liq300q] [--wasm FILE] [--top n]
import { readFileSync } from 'node:fs';
import { Session } from 'node:inspector/promises';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel';
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`);
const args = process.argv.slice(2), opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const passes = Number(opt('--passes', 40)), frames = opt('--frames', '0,8,16,24').split(',').map(Number);
const phase = opt('--phase', 'liq300q'), wasm = opt('--wasm', `${T}/kernel_s5a.wasm`), top = Number(opt('--top', 0));
const d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_${phase}.json`, 'utf8'));
const mod = new WebAssembly.Module(readFileSync(wasm));
// what is asked of the tree: a function's time with all it calls, and a function's time under another
const ASK = [['u_run', null], ['u_sites', 'u_run'], ['u_fields', 'u_run'], ['u_feel', 'u_fields'], ['u_seats', 'u_run'],
  ['u_touch', 'u_run'], ['u_waves', 'u_run'], ['u_answer', 'u_run'], ['u_bend', 'u_answer'], ['u_tensor', 'u_answer'],
  ['u_dipoles', 'u_answer'], ['u_waters', 'u_answer'], ['s_answer', 'u_answer'], ['u_back', 'u_run'],
  ['u_shove', 'u_run'], ['u_push', 'u_run'], ['u_far', 'u_run'], ['u_spread', 'u_run'], ['s_gather', 's_answer'],
  ['s_whole', 's_answer'], ['s_return', 's_answer'], ['s_partners', 's_answer'], ['y_contact', null],
  ['u_sum_dipoles', 'u_dipoles'], ['u_waved', 'u_dipoles'], ['u_sum_dipoles', 'u_push'], ['u_waved', 'u_push'],
  ['u_waved', 'u_waves'], ['u_sum_charges', null], ['u_arms', null]];
const read = {}, self = {}, ms = [];
const ses = new Session(); ses.connect();
await ses.post('Profiler.enable'); await ses.post('Profiler.setSamplingInterval', { interval: 200 });
for (const f of frames) {
  const m = S.fresh(mod), { X } = m;
  X.m_boot(); X.k_reset();
  if (X.s_law(7, 0, X.s_hash()) !== 0) throw new Error(`s_law ${X.s_reason()}`);
  G.column(m, d.n / 120, d.kelvin, { side: d.side, head: 60.0 });
  G.lay(m, S.R5, Float64Array.from(d.frames[f].r));
  for (let k = 0; k < 6; k++) G.need(X.o_beat(0.005, 1, 1) === 0, 'o_beat', m);
  await ses.post('Profiler.start');
  for (let k = 0; k < passes; k++) X.o_beat(0.005, 1, 1);
  const { profile } = await ses.post('Profiler.stop');
  const by = new Map(profile.nodes.map((n) => [n.id, { nm: n.callFrame.functionName, w: n.callFrame.url
    .startsWith('wasm'), t: 0, up: null }]));
  for (const n of profile.nodes) for (const c of n.children ?? []) by.get(c).up = by.get(n.id);
  let all = 0;
  profile.samples.forEach((id, i) => { const n = by.get(id); if (n.w) { n.t += profile.timeDeltas[i]; all += profile.timeDeltas[i]; } });
  ms.push(all / 1000 / passes);
  const inc = ASK.map(() => 0), own = new Map();
  for (const n of by.values()) if (n.w && n.t) {
    own.set(n.nm, (own.get(n.nm) ?? 0) + n.t / all);
    ASK.forEach(([a, b], q) => { let p = n; while (p && p.nm !== a) p = p.up; if (p && b) { while (p && p.nm !== b) p = p.up; } if (p) inc[q] += n.t / all; });
  }
  ASK.forEach((_, q) => (read[q] ??= []).push(inc[q]));
  for (const [nm, x] of own) (self[nm] ??= {})[f] = x;
}
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const err = (v) => { const a = mean(v); return Math.sqrt(v.reduce((s, x) => s + (x - a) ** 2, 0) / (v.length * (v.length - 1))); };
console.log(`${phase}, ${d.n} waters, frames ${frames}, ${passes} passes each: ${mean(ms).toFixed(1)} +- ${err(ms).toFixed(1)} ms of the kernel's text a pass (wall, by the samples)`);
ASK.forEach(([a, b], q) => console.log(`  ${(100 * mean(read[q])).toFixed(2).padStart(6)} +- ${(100 * err(read[q])).toFixed(2)} %  ${a}${b ? ` under ${b}` : ''}`));
if (top) {
  const out = Object.entries(self).map(([nm, by]) => { const v = frames.map((f) => by[f] ?? 0); return [nm, mean(v), err(v)]; }).sort((a, b) => b[1] - a[1]);
  console.log('own time:');
  for (const [nm, a, e] of out.slice(0, top)) console.log(`  ${(100 * a).toFixed(2).padStart(6)} +- ${(100 * e).toFixed(2)} %  ${nm}`);
}
