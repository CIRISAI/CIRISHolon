// the published ice's scene on this kernel: the molecule's shape, masses and moments, by each column's laying
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const [G, U, S, SU] = await Promise.all(['grow5s.mjs', 'grow5u.mjs', 'scripts5g.mjs', 'scripts5u.mjs'].map((f) => import(K + f)));
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm')), map = SU.readMaps(K + 'map5g.json');
for (const [nm, col, make] of [['G.column law6 map', G.column, () => U.start(mod, 6, 0, map)], ['U.column law6 map', U.column, () => U.start(mod, 6, 0, map)], ['G.column law7', G.column, () => G.start(mod, 7)]]) {
  const m = make(), { X } = m;
  col(m, 1, 22.0, G.rise(22.0));
  const r = new Float64Array(m.u8.buffer, S.R5, 9 * X.m_n());
  const d = (i, j) => Math.hypot(...[0, 1, 2].map((k) => r[3 * i + k] - r[3 * j + k]));
  const oh = d(0, 1), hh = d(1, 2);
  S.need(X.g_start(1, 1) === X.m_n(), "g_start", m);
  console.log(nm, 'n', X.m_n(), 'oh', oh.toFixed(5), 'hh', hh.toFixed(5), 'angle', (2 * Math.asin(hh / (2 * oh)) * 180 / Math.PI).toFixed(3),
    'mass', X.g_read(22), 'moments', [19, 20, 21].map((k) => X.g_read(k).toFixed(5)).join(' '), 'z0', r[2].toFixed(3));
}
