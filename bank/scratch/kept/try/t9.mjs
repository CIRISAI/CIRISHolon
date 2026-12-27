// scratch: the wells walked with the kernel's draws, both kinds, beside the sums
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const W = await import(K + 'wells5g.mjs'), S = await import(K + 'scripts5g.mjs');
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm'));
const [wall, hold, gamma, dt, ps, rest] = [2, 3, 4, 5, 6, 7].map((i) => Number(process.argv[i] ?? [25, 1, 10, 0.0025, 30, 6][i - 2]));
const which = (process.argv[8] ?? '0,1,2,3').split(',').map(Number), seed0 = Number(process.argv[9] ?? 100);
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
const scene = (kind, seed) => { const m = S.column(S.free(mod), 5, 240, { head: 1e6, hold: 0 }); S.need(m.X.g_start(kind, seed) === 600, 'g_start', m); return m; };
const m0 = scene(1, 1), hbar = m0.X.g_read(S.READ.action), wide = (k, amu, t) => m0.X.g_wide(k, amu, t);
const miss = { 1: { F: [], R: [], Re: [] }, 2: { F: [], R: [], Re: [] } }, t00 = cpu();
for (const wi of which) {
  const p = W.WELLS[wi], w = W.well({ ...p, w4: wall }), T = p.kelvin, ex = W.exact(w, T, hbar), cl = W.classical(w, T, hbar);
  console.log(`T ${T} b ${p.b} wT ${p.wT} n ${p.n} wall ${wall}: exact F added ${(ex.F - cl.F).toFixed(4)}, R moves ${(ex.R - cl.R).toFixed(5)}`);
  for (const kind of [1, 2]) {
    const sp = W.spreadSum(w, T, hbar, kind, wide), m = scene(kind, seed0 + wi), base = m.X.g_base() + S.DRAW;
    const draws = (step) => { S.need(m.X.g_fill(step, 600) === 600, 'g_fill', m); return new Float64Array(m.u8.buffer, base, 3600); };
    const o = { hold, gamma, dt, ps, rest, seed: seed0 + wi };
    const t0 = cpu(), r = W.walked(w, T, sp.s, draws, o), t1 = cpu();
    const c = kind === 1 ? W.walked(w, T, sp.s, draws, { ...o, spread: false }) : null;
    const say = (x, k = 3) => x.toFixed(k), dF = ex.F - cl.F, dR = ex.R - cl.R;
    const two = (0.5 * (sp.gap0 + r.gap)) + sp.adds;
    miss[kind].F.push(two / dF - 1); miss[kind].R.push((r.R - cl.R) / dR - 1); miss[kind].Re.push(r.R_err / dR);
    console.log(`  kind ${kind} sum: F ${say(100 * ((sp.F - cl.F) / dF - 1), 2)}%, R ${say((sp.R - cl.R) / dR)}, gap ${say(sp.gap, 4)}, gap0 ${say(sp.gap0, 4)} | walk: R ${say((r.R - cl.R) / dR)} ± ${say(r.R_err / dR)}, U-sum ${say(r.U - sp.U, 4)} ± ${say(r.U_err, 4)}, gap ${say(r.gap, 4)} ± ${say(r.gap_err, 4)}, heats ${say(r.heatR, 1)} ${say(r.heatT, 1)}, baths ${r.bath.map((x) => x.toFixed(0)).join(' ')}; F by two ends ${say(100 * (two / dF - 1), 2)}% [${(t1 - t0).toFixed(1)} s]`
      + (c ? `\n    classical walk: R ${say((c.R - cl.R) / dR)} ± ${say(c.R_err / dR)}, U ${say(c.U - cl.U, 4)} ± ${say(c.U_err, 4)} from the sum's, gap ${say(c.gap, 4)} ± ${say(c.gap_err, 4)} (sum ${say(sp.gap0, 4)}), heats ${say(c.heatR, 1)} ${say(c.heatT, 1)}` : ''));
  }
}
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, abs = (v) => mean(v.map(Math.abs));
for (const k of [1, 2]) console.log(`kind ${k}: the four wells' mean miss: F ${(100 * abs(miss[k].F)).toFixed(2)}%, R ${abs(miss[k].R).toFixed(4)} ± ${(Math.hypot(...miss[k].Re) / 4).toFixed(4)}`);
console.log(`${(cpu() - t00).toFixed(0)} s`);
