// Scratch helper for item 6: the flow module's water through its exports, with the host reading R5 and V5.
import fs from 'node:fs';
export const K = new URL('../../', import.meta.url).pathname;
const pins5 = JSON.parse(fs.readFileSync(K + 'pins5.json', 'utf8'));
export const fnv1 = BigInt.asIntN(64, BigInt(pins5.const5.fnv1));
export const R5 = 0x1E90000, V5 = 0x1EAA000, F5 = 0x1EC4000, MASS = [15.9994, 1.008, 1.008], KB = 0.0083144626, MT = 18.0154;
export function open(scene) {
  const X = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(K + 'kernel_s5f.wasm')), {}).exports;
  X.m_boot();
  const r = scene === 6 ? X.m_init_m(6, fnv1) : X.m_init(1, fnv1);
  if (r !== 1) throw new Error('init refused');
  const d = new DataView(X.memory.buffer);
  const n = X.m_n(), L = X.m_side();
  const S = { X, d, n, L,
    pos: (m, s, a) => d.getFloat64(R5 + (3 * m + s) * 24 + 8 * a, true),
    vel: (m, s, a) => d.getFloat64(V5 + (3 * m + s) * 24 + 8 * a, true),
    setVel: (m, s, a, v) => d.setFloat64(V5 + (3 * m + s) * 24 + 8 * a, v, true),
    ke(m) { let ke = 0; for (let s = 0; s < 3; s++) { const o = V5 + (3 * m + s) * 24; const vx = d.getFloat64(o, true), vy = d.getFloat64(o + 8, true), vz = d.getFloat64(o + 16, true); ke += 0.5 * MASS[s] * (vx * vx + vy * vy + vz * vz) / 100; } return ke; },
    scale(m, lam) { for (let s = 0; s < 3; s++) for (let a = 0; a < 3; a++) { const o = V5 + (3 * m + s) * 24 + 8 * a; d.setFloat64(o, d.getFloat64(o, true) * lam, true); } },
    com(m, a) { return (MASS[0] * S.pos(m, 0, a) + MASS[1] * S.pos(m, 1, a) + MASS[2] * S.pos(m, 2, a)) / MT; },
  };
  return S;
}
export const wrap = (x, L) => x - L * Math.floor(x / L);
