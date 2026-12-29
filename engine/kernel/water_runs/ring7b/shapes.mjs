// which turned slabs of ice VI the module lays, and whether the crystal is whole in them: bonds, order, density
import { laid } from './lib7.mjs';
import { turned, boxOf, SITES } from './lib6t.mjs';
import { crystal } from './lib6.mjs';
const see = (r, side, waves) => { const n = r.length / 9; return waves.map(([h, k]) => { let c = 0, s = 0; for (let q = 0; q < n; q++) { const x = h * r[9 * q] + k * r[9 * q + 1]; c += Math.cos(x); s += Math.sin(x); } return (Math.hypot(c, s) / n).toFixed(3); }).join(' '); };
const T = 2 * Math.PI; { const a = 6.157, x = crystal(SITES, a, 5.6725, 4, 7, 1); console.log('4 x 4 x 7', x.n, 'order', see(x.r, 4 * a, [[2, 2], [2, -2], [4, 0], [0, 4]].map(([h, k]) => [T * h / a, T * k / a])), 'bonds', [...new Set(x.bonds.map((l) => l.toFixed(3)))].sort().join(' ')); }
for (const [turn, nz, a, c] of [[[3, 1], 11, 6.116, 5.635], [[3, 1], 12, 6.2055, 5.717], [[3, 2], 9, 6.116, 5.635], [[3, 2], 9, 6.157, 5.6725], [[3, 2], 9, 6.2055, 5.717]]) {
  const x = turned(SITES, a, c, turn, nz, 1), B = boxOf(turn, a); let lo = Infinity, hi = -Infinity; for (let i = 2; i < x.r.length; i += 9) { lo = Math.min(lo, x.r[i]); hi = Math.max(hi, x.r[i]); }
  const say = `${turn} x ${nz}, a ${a}: ${x.n} waters, side ${B.side.toFixed(3)}, height ${(hi - lo).toFixed(1)}, order ${see(x.r, B.side, [[2, 2], [2, -2], [4, 0], [0, 4]].map(B.wave))}, bonds ${[...new Set(x.bonds.map((l) => l.toFixed(3)))].sort().join(' ')}, dipole ${x.dipole.map((y) => y.toFixed(2)).join(' ')}`;
  try { const m = laid(x.r, B.side, [lo - 0.5, hi + 0.5]); console.log(say, '| laid, energy', (m.X.m_e_pot() / m.X.m_n()).toFixed(4)); } catch (e) { console.log(say, '| refused:', String(e.message).slice(0, 120)); }
}
{ const a = 6.157, x = crystal(SITES, a, 5.6725, 4, 7, 1); let lo = Infinity, hi = -Infinity; for (let i = 2; i < x.r.length; i += 9) { lo = Math.min(lo, x.r[i]); hi = Math.max(hi, x.r[i]); } const m = laid(x.r, 4 * a, [lo - 0.5, hi + 0.5]); console.log('4 x 4 x 7 laid, energy', (m.X.m_e_pot() / m.X.m_n()).toFixed(4)); }
