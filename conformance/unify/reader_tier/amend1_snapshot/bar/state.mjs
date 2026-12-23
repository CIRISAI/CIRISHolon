// state.mjs: SPEC_READER section 8's random state of seed s on side L, and G-RD12's fixture.
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function randomState(L, seed) {
  const g = rng(seed), f = new Float64Array(12 * L ** 3);
  for (let i = 0; i < f.length; i++) f[i] = g() - 0.5;
  let s = 0; for (let i = 0; i < f.length; i++) s += f[i] * f[i];
  const c = 1 / Math.sqrt(s); for (let i = 0; i < f.length; i++) f[i] *= c;
  return f;
}
export const TH = Math.PI / 24, Q = -1 / 3, MIX = 0.25;
export const SIDE = 24, BEATS = 20, HOPS_N = 300, SCHEDULE = 1;
// G-RD12(a): fd_init(24, 1, pi/24, -1/3, 0.25) and rd_init(24, 1, 1, 1, pi/24, -1/3, 0.25), the random state of seed 5 in both fields
export function fixture(e) {
  if (e.fd_init(SIDE, SCHEDULE, TH, Q, MIX) !== 0) throw new Error('fd_init refused');
  if (e.rd_init(SIDE, 1, 1, SCHEDULE, TH, Q, MIX) !== 0) throw new Error('rd_init refused');
  const f = randomState(SIDE, 5), V = SIDE ** 3;
  new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12 * V).set(f);
  new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * V).set(f);
}
