// Kept fraction of the tier view (reduce27, block origin (0,0,0)) for the patterns the stations use. Scratch only.
import { load, view, reduce27, norm2 } from './wmlib.mjs';
const PI = Math.PI;
async function fieldOf(L, seed, tw = [0, 0, 0], hops = 0) { const e = await load(); e.fd_init(L, 1, 0, -1 / 3, 0.25); e.fd_set_twist(...tw); e.rd_phase_reset(); seed(e, L); if (hops) e.rd_hop(hops); return { e, f: Float64Array.from(view(e)) }; }
const wave = (n, spin = [1, 0, 0, 0], slot = 0) => (e, L) => { const f = view(e), a = 1 / Math.sqrt(L ** 3);
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const ph = 2 * PI * (n[0] * x + n[1] * y + n[2] * z) / L, c = Math.cos(ph), s = Math.sin(ph), o = 12 * (x + L * (y + L * z)) + 2 * slot;
    f[o] += a * (spin[0] * c - spin[1] * s); f[o + 1] += a * (spin[0] * s + spin[1] * c); f[o + 6] += a * (spin[2] * c - spin[3] * s); f[o + 7] += a * (spin[2] * s + spin[3] * c); } };
const site = (x, y, z) => (e) => e.fd_set_cell(x, y, z, 0, 0, 1, 0);
const kept = (f, L) => { const r = reduce27(f, L); return { k: norm2(r.a) / norm2(f), r }; };
const law = (n, L) => n.reduce((p, v) => p * ((1 + 2 * Math.cos(2 * PI * v / L)) / 3) ** 2, 1);
for (const [name, L, seed, n] of [['uniform, L=6', 6, wave([0, 0, 0])], ['one site lit at (8,8,8), L=18', 18, site(8, 8, 8)], ['wave n=(1,2,5), L=12', 12, wave([1, 2, 5]), [1, 2, 5]],
  ['corner (pi,0,0): n=(6,0,0), L=24', 24, wave([6, 0, 0]), [6, 0, 0]], ['corner (pi,pi,pi): n=(6,6,6), L=24', 24, wave([6, 6, 6]), [6, 6, 6]], ['well (pi/3,0,0): n=(2,0,0), L=24', 24, wave([2, 0, 0]), [2, 0, 0]]]) {
  const { f } = await fieldOf(L, seed), a = kept(f, L);
  let line = `${name.padEnd(36)} tier 1 keeps ${a.k.toFixed(6)}` + (n ? `  law ${law(n, L).toFixed(6)}` : '');
  if (L === 18) { const b = norm2(reduce27(a.r.a, 6).a) / norm2(f); line += `  tier 2 keeps ${b.toFixed(6)}`; }
  console.log(line);
}
// the one-site pattern after one frame and one beat (free walk): what the tier-1 and tier-2 views keep
for (const hops of [5, 15, 45]) { const { f } = await fieldOf(18, site(8, 8, 8), [0, 0, 0], hops); const a = kept(f, 18), b = norm2(reduce27(a.r.a, 6).a) / norm2(f);
  console.log(`one site lit, L=18, after ${hops} steps: tier 1 keeps ${a.k.toFixed(6)}  tier 2 keeps ${b.toFixed(6)}  norm ${norm2(f).toFixed(12)}`); }
// the driven walk is not available on the proto; the hop of one step along z (place 6) against reduce: closure of a single unit hop
