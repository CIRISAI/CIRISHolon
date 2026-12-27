import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel/';
const M = await import(`${K}map5s.mjs`), R = await import(`${K}scripts4r.mjs`);
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
const m = R.FRESH(new WebAssembly.Module(readFileSync(`${K}kernel_s4r.wasm`))); m.X.m_boot(); m.X.k_reset();
const file = M.readRows(`${K}map5s.json`);
for (const which of M.KINDS) { const list = Array.from({ length: 1024 }, (_, i) => M.rowOf(file, which, i * 7)), t = cpu();
  const w = R.wordsOf(m, list.map((p) => ({ x: p.c, e: which === 'pairs' ? p.solve + p.limit : 0.0 })));
  console.log(which, 1024, (cpu() - t).toFixed(2), 's; the first words', w.slice(0, 3).map((x) => x.toFixed(4)).join(' '), 'the file\'s', list.slice(0, 3).map((p) => p.arms.toFixed(4)).join(' ')); }
