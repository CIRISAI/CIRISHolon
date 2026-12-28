// A pass of the final law on slabs of 600 drawn waters, timed and sampled. Reads the kernel's tree and writes nothing
// there.
// usage: node pass.mjs [--passes n] [--frames a,b,c] [--phase liq300q] [--wasm FILE] [--mask m] [--spread]
import { readFileSync } from 'node:fs';
import { Session } from 'node:inspector/promises';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel';
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`);
const args = process.argv.slice(2), opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const passes = Number(opt('--passes', 20)), frames = opt('--frames', '0').split(',').map(Number);
const phase = opt('--phase', 'liq300q'), wasm = opt('--wasm', `${T}/kernel_s5a.wasm`), mask = Number(opt('--mask', 0));
const d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_${phase}.json`, 'utf8'));
const mod = new WebAssembly.Module(readFileSync(wasm));
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1000; };
const lay = (f) => {
  const m = S.fresh(mod), { X } = m;
  X.m_boot(); X.k_reset();
  if (X.s_law(7, mask, X.s_hash()) !== 0) throw new Error(`s_law ${X.s_reason()}`);
  G.column(m, d.n / 120, d.kelvin, { side: d.side, head: 60.0 });
  G.lay(m, S.R5, Float64Array.from(d.frames[f].r));
  return m;
};
const ses = new Session(); ses.connect();
const names = new Map(), rows = [];
for (const f of frames) {
  const m = lay(f), { X } = m;
  for (let k = 0; k < 4; k++) G.need(X.o_beat(0.005, 1, 1) === 0, 'o_beat', m);
  if (args.includes('--sample')) {
    await ses.post('Profiler.enable'); await ses.post('Profiler.setSamplingInterval', { interval: 200 });
    await ses.post('Profiler.start');
  }
  const t0 = cpu();
  for (let k = 0; k < passes; k++) X.o_beat(0.005, 1, 1);
  const ms = (cpu() - t0) / passes;
  let all = 0;
  if (args.includes('--sample')) {
    const { profile } = await ses.post('Profiler.stop'), self = new Map();
    const by = new Map(profile.nodes.map((n) => [n.id, n]));
    profile.samples.forEach((id, i) => {
      const n = by.get(id), nm = `${n.callFrame.functionName}${n.callFrame.url.startsWith('wasm') ? '' : ' (js)'}`;
      const dt = profile.timeDeltas[i];
      self.set(nm, (self.get(nm) ?? 0) + dt); all += dt;
    });
    for (const [nm, t] of self) { if (!names.has(nm)) names.set(nm, new Map()); names.get(nm).set(f, t / all); }
  }
  rows.push({ f, ms, e: X.m_e_pot() / d.n, rho: d.frames[f].rho });
}
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const err = (v) => { const a = mean(v); return v.length < 2 ? NaN : Math.sqrt(v.reduce((s, x) => s + (x - a) ** 2, 0)
  / (v.length * (v.length - 1))); };
console.log(`phase ${phase}, ${d.n} waters, mask ${mask}, ${passes} passes a frame`);
for (const r of rows) console.log(`frame ${r.f}: ${r.ms.toFixed(2)} ms of processor a pass, the law ${r.e.toFixed(4)} kJ/mol a molecule`);
console.log(`mean ${mean(rows.map((r) => r.ms)).toFixed(2)} +- ${err(rows.map((r) => r.ms)).toFixed(2)} ms a pass`);
if (names.size) {
  const out = [...names].map(([nm, by]) => { const v = frames.map((f) => by.get(f) ?? 0); return [nm, mean(v), err(v)]; })
    .sort((a, b) => b[1] - a[1]);
  for (const [nm, a, e] of out.slice(0, 48)) console.log(`${(100 * a).toFixed(2).padStart(7)} +- ${(100 * e).toFixed(2).padStart(5)} %  ${nm}`);
}
