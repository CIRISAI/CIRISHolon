// A meeting that does not feel the spin leaves a slow point massless, to first order in the strengths, in every arrangement. Whole numbers only.
// The thing is the beat from any of its 15 hops; the mirror is any of the four that share the walk's 36 points and carry the other hand
// (the beat run backward, and its images in the three planes that change two axes), from any of its 15 hops. At a corner of the zone,
// k = pi (mx, my, mz), each hop is a sign, -i times a Pauli matrix, or one; so the two stand to each other by a sign at every shared place,
// the mass is the sum of strength times sign, and each axis has a whole-number velocity. Light at rest asks the strengths to add to zero.
// The corner stays massless where all its signs are alike (the mass is zero), or where the two run the same way along some axis (the levels
// A q and B q with a mass m between them meet zero at q^2 = m^2 / (A B)).
// usage: node blind.mjs [plant]      (plants: sign, way)
import { BEAT, from, counts, tally } from './walk.mjs';
const plant = process.argv[2] || '', { holds, is, end } = tally(), T0 = BEAT.map(([a, w]) => [a, w, 1]), image = (p) => T0.map(([a, w]) => [p[a], w, -1]);
const MIRRORS = { back: [...T0].reverse().map(([a, w]) => [a, w, -1]), xy: image([1, 0, 2]), yz: image([0, 2, 1]), zx: image([2, 1, 0]) };
// i^e sigma_s, s = 0 for one: products in whole numbers
const mul = ([e, a], [f, b]) => a === 0 ? [(e + f) % 4, b] : b === 0 ? [(e + f) % 4, a] : a === b ? [(e + f) % 4, 0] : [(e + f + ((b - a + 3) % 3 === 1 ? 1 : 3)) % 4, 6 - a - b];
function corner(l, m) { let p = [0, 0]; const pre = [p], v = [0, 0, 0]; for (const [a, w, s] of l) { v[a] += s * w * (p[1] === 0 || p[1] === a + 1 ? 1 : -1);
  p = mul(m[a] === 0 ? [0, 0] : w === 2 ? [2, 0] : [s === 1 ? 3 : 1, a + 1], p); pre.push(p); } return { pre, v }; }
const CORNERS = [1, 2, 3, 4, 5, 6, 7].map((m) => [m & 1, m >> 1 & 1, m >> 2 & 1]);
function read(t, u) { const a = counts(t), b = counts(u), at = []; for (let i = 0; i <= 15; i++) if (a[i].every((x, j) => x === b[i][j])) at.push(i);
  const left = []; for (const m of CORNERS) { const A = corner(t, m), B = corner(u, m), s = at.map((i) => mul([(4 - B.pre[i][0]) % 4, B.pre[i][1]], A.pre[i])); if (s.some(([e, x]) => x || e % 2)) throw Error('not a sign');
    const alike = s.every(([e]) => e === s[0][0]), along = [0, 1, 2].filter((x) => A.v[x] * B.v[x] > 0); if ([0, 1, 2].some((x) => A.v[x] * B.v[x] === 0)) throw Error('no velocity');
    if ((plant !== 'sign' && alike) || (plant !== 'way' && along.length)) left.push(m.join('')); } return { at, left }; }
let all = 0, none = 0, free = 0; const many = {}; for (const u of Object.values(MIRRORS)) for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) { all++; const r = read(from(T0, i), from(u, j));
  if (r.at.filter((x) => x % 15).length === 0) { none++; continue; } if (!r.left.length) free++; many[r.left.length] = (many[r.left.length] ?? 0) + 1; }
is('arrangements, and those with no shared place inside the beat', [all, none], [900, 156]);
holds(`arrangements in which every corner is lifted: ${free} of ${all - none}`, free === 0);
console.log(`     corners left massless, and in how many arrangements: ${Object.entries(many).map(([n, c]) => `${n} in ${c}`).join(', ')}`);
const r = read(from(T0, 1), from(MIRRORS.xy, 11)); is('the rule\'s own arrangement: shared places', r.at, [0, 1, 7, 13, 15]); holds(`     without the spin it leaves the corners ${r.left.join(', ')}`, r.left.length > 0);
end();
