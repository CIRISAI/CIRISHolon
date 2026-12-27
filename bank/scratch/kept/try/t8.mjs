// scratch: the wells' exact states and classical sums against the trial's rows (no wall), then with the wall
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const W = await import(K + 'wells5g.mjs'), S = await import(K + 'scripts5g.mjs');
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm'));
const m = S.column(S.free(mod), 5, 240, { head: 1e6, hold: 0 }), { X } = m;
S.need(X.g_start(1, 1) === 600, 'g_start', m);
const hbar = X.g_read(S.READ.action), wide = (k, amu, t) => X.g_wide(k, amu, t);
const wall = Number(process.argv[2] ?? 0), cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
for (const p of W.WELLS) {
  const t0 = cpu(), w = W.well({ ...p, w4: wall }), ex = W.exact(w, p.kelvin, hbar), cl = W.classical(w, p.kelvin, hbar);
  const t1 = cpu();
  const line = [`T ${p.kelvin} b ${p.b} wT ${p.wT} n ${p.n}: exact F added ${(ex.F - cl.F).toFixed(4)}, R ${ex.R.toFixed(5)} (classical ${cl.R.toFixed(5)}, moves ${(ex.R - cl.R).toFixed(5)}) [${(t1 - t0).toFixed(1)} s]`];
  for (const kind of [1, 2]) {
    const sp = W.spreadSum(w, p.kelvin, hbar, kind, wide);
    line.push(`  kind ${kind}: widths ${sp.s.map((x) => x.toFixed(4)).join(' ')}, F ${(sp.F - cl.F).toFixed(4)} (${(100 * ((sp.F - cl.F) / (ex.F - cl.F) - 1)).toFixed(2)}%), move of R ${((sp.R - cl.R) / (ex.R - cl.R)).toFixed(3)}, gap ${sp.gap.toFixed(4)}, adds ${sp.adds.toFixed(4)}`);
  }
  console.log(line.join('\n'), `[${(cpu() - t1).toFixed(1)} s]`);
}
