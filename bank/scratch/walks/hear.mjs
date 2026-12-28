// what a law holds on kept frames and how it pushes: every water whole, the frame spread by ln +-0.004 in all three ways, kJ/mol a molecule
// usage: node hear.mjs MODULE.wasm FRAMES.json a/b [OUT.jsonl]
import { readFileSync, appendFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/k/engine/kernel/';
const G = await import(K + 'grow5s.mjs'), S = await import(K + 'scripts5g.mjs'), [mod, frames, share = '1/1', out] = process.argv.slice(2), [a, b] = share.split('/').map(Number);
const F = JSON.parse(readFileSync(frames)), m = G.start(new WebAssembly.Module(readFileSync(mod)), 7), { E } = G.unitsOf(m), n = F.n, WORDS = ['near', 'wave', 'far'], mo = 15.9949146196, mh = 1.00782503223;
function at(r, ln) {
  const s = Math.exp(ln), side = F.side * s; G.column(m, n / 120, side, F.ice ? G.rise(side) : G.MELT[1]);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) {
    const mid = ((mo * r[(9 * i) + c]) + (mh * (r[(9 * i) + 3 + c] + r[(9 * i) + 6 + c]))) / (mo + (2 * mh));
    for (let k = 0; k < 3; k++) m.d.setFloat64(S.R5 + (72 * i) + (24 * k) + (8 * c), r[(9 * i) + (3 * k) + c] + ((s - 1) * mid), true);
  }
  G.passAt(m); return m.X.m_e_pot() / n;
}
F.frames.forEach((f, i) => { if (i % b !== a - 1) return;
  const [lo, mid, hi] = [-0.004, 0, 0.004].map((x) => at(f.r, x)), row = { frame: i, rho: f.rho, was: f.e, e: mid, slope: (hi - lo) / (3 * 0.008) };
  if (out) appendFileSync(out, `${JSON.stringify(row)}\n`); console.log(i, f.rho, 'kept', f.e, 'here', mid.toFixed(4), 'slope in ln V', row.slope.toFixed(3)); });
