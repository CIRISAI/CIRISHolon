// The laws of the ice moon beside the kernel. The kernel knows the shell, the sea under it and the pull; what drives the sea out
// of a crack, how the shell heals and what keeps the south pole open are the page's own rules:
//   - the sea is under pressure. Where the ice is gone or cracked it blows out as fine spray, hard at first, and dies down in seconds.
//   - spray is not made of the kernel's parcels. It flies here by Newton's pull alone, which is all that a drop in empty space
//     feels, so that thousands of drops cost next to nothing. The real jets take so little that the sea does not miss it.
//   - some of it comes down as snow, and that is real ice again, taken from the bottom of the sea.
//   - plates that lie still side by side freeze together, and what stands out of the round sinks back, as ice flows when it has time.
import { MOON_RULES, might } from './moons.js';

const WATER = 1, ICE = 2, STEAM = 3, ICE0 = 25, LAST = 64;
/// The moon in cells of 16.8 km. The four cracks at the south pole lie as the real ones do: 35 km apart, 130 to 175 km long, along
/// the line from 36 to 216 degrees west, which is the grid's x. The grid's z points out of the south pole, so that the jets rise like fountains. `stripes`: which
/// row of cells each takes, and how far it runs.
export const ICY = { middle: [28, 28, 26], skin: 15, base: 13.7, thin: 14, core: 10.7, stripes: [{ name: 'Damascus', row: 2, long: 4 }, { name: 'Baghdad', row: 0, long: 5 }, { name: 'Cairo', row: -2, long: 4 }, { name: 'Alexandria', row: -4, long: 3.6 }] };
/// Two hundred kilometres over the ground, seen from the middle, in cells.
const TALL = 15 + 200 / 16.8;
/// Every number that sets how the moon plays, in one place so that a test can turn it.
export const L = { strong: 10000, fast: 7, reach: 5.5, uc: 50, mix: 200, ua: 600, warm: 13.35, heat: 4e4, far: 26, spots: 2800, rate: 0.45, cap: 90, most: 8000, tau: 3.2, push: 0.45, regain: 25, floor: 0.05, lo: 5, hi: 17, hot: 0.4, pass: 0.6, hole: 1.15, lift: 2.5, join: 4, calm: 7, knead: 2.5e5, held: 40, day: 98.6, thinnest: 0.2, drag: 1.5, snow: 6, high: 15.35 };

const len = v => Math.hypot(v[0], v[1], v[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

/// Which cell of the four cracks at the south pole a place lies in, seen from the middle, or -1.
const crack = (x, y, z) => { if (z < 10 || z > 15.5) return -1; const j = Math.floor(-y); for (let k = 0; k < 4; k++) { const s = ICY.stripes[k]; if (s.row === j) return Math.abs(x) < s.long ? 12 * k + Math.floor(x) + 6 : -1; } return -1; };

/// Lays the sea and the shell on it, parcel by parcel, as the kernel's own lattice has them.
export function lay_shell(b, parcels) {
  const { middle: M, skin, base, thin, core } = ICY, D = parcels === 8 ? [[0.25, 0.25, 0.25], [0.75, 0.25, 0.25], [0.25, 0.75, 0.25], [0.75, 0.75, 0.25], [0.25, 0.25, 0.75], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75], [0.75, 0.75, 0.75]] : [[0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75]], name = b.name(), R = Math.ceil(skin); let n = 0;
  for (let k = -R; k < R; k++) for (let j = -R; j < R; j++) for (let i = -R; i < R; i++) for (const o of D) {
    const d = [i + o[0], j + o[1], k + o[2]], r = len(d); if (r > skin || r < core + 0.12) continue; const south = Math.max(0, d[2] / r - 0.8) / 0.2, low = base + (thin - base) * Math.min(1, south * 1.6);
    if (r < low || crack(...d) >= 0) { if (r > skin - 0.2) continue; const e = d.map((v, a) => v + (mix(++n + a * 0.37) - 0.5) * 0.3); if (len(e) > core + 0.12) b.put(WATER, 0, 274, e.map((v, a) => v + M[a])); } else b.put(ICE, name, 262 - 150 * (r - low) / (skin - low), d.map((v, a) => v + M[a]));
  }
}

/// The places on the skin that are looked at, a cell apart: which way each lies, its cells in the ice and in the sea, the way its jet leans, and how strong it is.
function spots(s) {
  const n = L.spots, { middle: M } = ICY, [nx, ny] = s.grid, u = new Float32Array(3 * n), lean = new Float32Array(3 * n), at = [new Int32Array(n), new Int32Array(n), new Int32Array(n)], hot = new Uint8Array(n), beam = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const z = 1 - (2 * i + 1) / n, a = i * 2.399963, w = Math.sqrt(1 - z * z), d = [w * Math.cos(a), w * Math.sin(a), z]; u.set(d, 3 * i); [14.45, 13.95, 12.8].forEach((r, k) => { const c = d.map((v, a) => Math.floor(M[a] + v * r)); at[k][i] = c[0] + nx * (c[1] + ny * c[2]); });
    const e = unit(cross(d, Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), f = cross(d, e), g = mix(i) * 6.2832, l = 0.34 * mix(i + 0.5) ** 1.5; lean.set([0, 1, 2].map(k => d[k] + (e[k] * Math.cos(g) + f[k] * Math.sin(g)) * l), 3 * i); beam[i] = 0.15 + 5 * mix(i + 0.25) ** 4; hot[i] = crack(...d.map(v => v * 14.45)) + 1;
  }
  return { n, u, lean, at, hot, beam, open: new Uint8Array(n), q: new Float32Array(n).fill(1).map((v, i) => hot[i] ? L.hot : v), w: new Float32Array(n) };
}

/// Which places are open to the sky, how hard the sea pushes there, and the spray that leaves. Open is a place whose ice is gone, or where two plates meet.
function vents(s, dt) {
  const o = s.ice, p = o.p, { cc } = s, { lc, near } = o, [A, B, C] = p.at, tide = 1 + 0.25 * Math.cos(6.2832 * s.age / L.day), die = Math.exp(-dt / L.tau), warm = [...s.things.values()].filter(t => t.wet > 0.2 && t.T > 450).map(t => ({ u: unit(sub(t.p, ICY.middle)), q: Math.min(0.7, (t.T - 400) / 700) })).filter(t => t.q > 0); let sum = 0, blown = 0; o.gentle = 0; o.wide = 0; o.seams = 0; o.plugged = 0;
  for (let i = 0; i < p.n; i++) {
    const a = A[i], b = B[i], c = C[i], ice = Math.max(cc[4 * a + 3], cc[4 * b + 3]), free = Math.min(cc[4 * a + 2], cc[4 * b + 2]); let open = p.hot[i] ? o.flows[p.hot[i] - 1] : ice < L.thinnest && free > 0.3; // what a thing fills is stopped up
    if (!open && !p.hot[i]) { const m = lc[a]; if (m >= ICE0) for (let j = 0; j < 6; j++) { const d = lc[a + near[j]]; if (d >= ICE0 && d !== m) { open = true; o.seams++; o.side = m; o.other = d; break; } } }
    open = open && cc[4 * c] > 0.3 * cc[4 * c + 2]; p.open[i] = open ? 1 : 0; if (p.hot[i] && !open && o.shut[p.hot[i] - 1] > s.age) o.plugged++; let q = p.q[i];
    if (p.hot[i]) q = open ? q + (L.hot * tide - q) * (1 - die) : Math.min(1.4, q + dt / 45); else if (open) { q *= die; for (const { u, q: most } of warm) if (q < most && p.u[3 * i] * u[0] + p.u[3 * i + 1] * u[1] + p.u[3 * i + 2] * u[2] > 0.96) q = most; } else q = Math.min(1, q + dt / L.regain);
    p.q[i] = q; const w = open && q > L.floor ? q * p.beam[i] : 0; p.w[i] = w; sum += w; if (open) { o.wide++; if (p.hot[i]) o.gentle++; else blown += w; }
  }
  const k = L.rate * dt * 30 * Math.min(1, L.cap / Math.max(L.rate * sum, 1e-6)); if (sum > 0) for (let i = 0; i < p.n; i++) if (p.w[i] > 0) for (let c = p.w[i] * k + o.die(); c >= 1; c--) spray(s, i, dt);
  o.blown = blown; if (blown > 0.5) s.noises.push({ what: 'hiss', loud: Math.min(1, blown / 30), x: ICY.middle });
}
/// One drop leaves at place `i`.
function spray(s, i, dt) {
  const o = s.ice, { p, die } = o, M = ICY.middle; if (o.n >= L.most) return; const q = p.q[i], v = (L.lo + (L.hi - L.lo) * Math.min(1.2, q + 0.12)) * (0.72 + 0.38 * die()), d = unit([0, 1, 2].map(a => p.lean[3 * i + a] + (die() - 0.5) * 0.09)), j = 8 * o.n++, lead = die() * dt * v;
  for (let a = 0; a < 3; a++) { o.f[j + a] = M[a] + p.u[3 * i + a] * 14.75 + (die() - 0.5) * 0.7 + d[a] * lead; o.f[j + 3 + a] = d[a] * v; } o.f[j + 6] = 0; o.f[j + 7] = p.hot[i] ? 0 : 1;
}
/// The spray flies: up, round and down again, or away for good.
function fly(s, dt) {
  const o = s.ice, f = o.f, [mx, my, mz] = ICY.middle, G = might(s), { cc } = s, [nx, ny] = s.grid, away = 2 * G; for (let i = 0; i < o.n;) {
    const j = 8 * i, x = f[j] - mx, y = f[j + 1] - my, z = f[j + 2] - mz, r = Math.sqrt(x * x + y * y + z * z), g = -G * dt / (r * r * r), u = f[j + 3] += x * g, v = f[j + 4] += y * g, w = f[j + 5] += z * g; f[j] += u * dt; f[j + 1] += v * dt; f[j + 2] += w * dt; f[j + 6] += dt; let gone = false;
    if (r > TALL && f[j + 7] === 1) { f[j + 7] = 2; o.tall++; }
    if (r > L.far) { const free = u * u + v * v + w * w > away / r; if (free && r > L.far + 6 * mix(i)) { gone = true; o.freed++; if (f[j + 7]) o.fed++; } else if (r > 44) gone = true; }
    else if (r < 17.5 && x * u + y * v + z * w < 0) { const c = 4 * ((f[j] | 0) + nx * ((f[j + 1] | 0) + ny * (f[j + 2] | 0))), ice = cc[c + 3]; gone = r < 14.6 || ice > 0.35; if (gone) { o.fell++; if (r < 15.4 && ice < 0.5 && cc[c + 2] > 0.5 && o.fell % L.snow === 0 && o.flakes.length < 4 && !(o.shut[crack(x, y, z)] < s.age)) o.flakes.push([f[j], f[j + 1], f[j + 2]]); } }
    if (gone) { o.n--; for (let a = 0; a < 8; a++) f[j + a] = f[8 * o.n + a]; } else i++;
  }
}
/// What falls on open water is snow: ice as cold as the sky over it, and as much water less at the bottom of the sea.
function snow(s) {
  const { k } = s, { flakes, die } = s.ice, M = ICY.middle; for (const x of flakes) { if (k.w_num(0) >= s.begun) { const u = unit([die() - 0.5, die() - 0.5, die() - 0.5]); k.w_drain(1, ...u.map((v, a) => M[a] + v * 11.5), 1); } k.w_put(ICE, 0, ...x, 0, 0, 0, 110); } flakes.length = 0;
}

/// A blow has broken the shell. The kernel says where, how hard and which piece. What struck goes on through a hole of its own size, and the ice
/// round it goes to plates: small ones near the hole and larger ones far out, the more and the wider the harder the blow was.
function broken(s) {
  const n = s.k.w_num(6), B = s.blowsF, o = s.ice, { blows: J, had, die, p } = o, { I, F } = s; for (let j = 0; j < n; j++) {
    const q = 8 * j, P = [B[q], B[q + 1], B[q + 2]], t = s.things.get(J[q + 5]), l = J[q + 4]; if (!t) continue; const was = t.was || t.v, speed = len(was), hard = B[q + 3] / L.strong, U = unit(sub(P, ICY.middle)), R = Math.min(L.reach * hard ** 0.3, 30), edge = Math.cos(Math.min(3, R / 15)), names = [], seeds = [];
    o.cracked = s.age; s.hit = { speed, at: s.age, kind: t.kind.id, scale: t.scale, mass: t.mass }; o.fresh = 2; for (const a of s.things.values()) if (a === t || dot(unit(sub(a.p, ICY.middle)), U) > edge) a.whole = false; // what struck, and what lies where the ice breaks, does not melt its way through
    if (n === 1) for (let b = ICE0; b < LAST; b++) if (b !== l && !(had[b] && I[96 * b + 56])) names.push(b);
    const many = Math.min(names.length - 3, Math.round(5 * hard ** 0.4), 2 + (I[96 * l + 60] >> 6)), e = unit(cross(U, Math.abs(U[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), f = cross(U, e), turn = die() * 6.28;
    for (let k = 0; k < many; k++) { const r = R / 15 * ((k + 0.6) / many) ** 0.7 * (0.9 + 0.2 * die()), a = turn + k * 2.4 + 0.5 * die(), c = Math.cos(r), w = Math.sin(r), h = 96 * names[k]; seeds.push(...[0, 1, 2].map(i => U[i] * c + (e[i] * Math.cos(a) + f[i] * Math.sin(a)) * w)); F[h + 48] = 0.1; F[h + 49] = 0.12; F[h + 63] = 0.4; }
    // the blow drives the sea out, also where it has spent itself
    const press = Math.min(1, L.push + 0.07 * hard); for (let i = 0; i < p.n; i++) if (!p.hot[i] && p.q[i] < press && p.u[3 * i] * U[0] + p.u[3 * i + 1] * U[1] + p.u[3 * i + 2] * U[2] > edge) p.q[i] = press;
    split(s, P, unit(was), U, edge, l, names, seeds, (L.hole * t.scale * t.f.hold + 0.2) ** 2, L.lift * Math.min(1, speed / 20), R);
    for (let a = 0; a < 3; a++) F[96 * t.b + 4 + a] = was[a] * L.pass; s.noises.push({ what: 'crack', loud: Math.min(1, 0.5 + 0.1 * hard), x: P }, { what: 'splash', loud: Math.min(1, 0.3 + speed * t.scale / 90), size: t.scale, x: P });
  }
}
/// Within the angle whose cosine is `edge` the ice of piece `l` goes to the plate whose seed is nearest. What is in the ball's way (`a2`: how wide, squared) flies up in chips, and the plates are lifted.
function split(s, P, d, U, edge, l, names, seeds, a2, lift, R) {
  const { px, pv, pk, pl } = s, { die } = s.ice, [mx, my, mz] = ICY.middle, m = s.k.w_num(0), many = seeds.length / 3, own = new Uint8Array(LAST), N = Float32Array.from(seeds), rim = edge + 0.005; for (let k = 0; k < many; k++) own[names[k]] = 1;
  for (let i = 0, h = 0; i < m; i++, h += 4) {
    const was = pl[i]; if (pk[i] !== ICE || !was) continue; const X = px[h] - mx, Y = px[h + 1] - my, Z = px[h + 2] - mz, r = Math.sqrt(X * X + Y * Y + Z * Z), near = (X * U[0] + Y * U[1] + Z * U[2]) / r; if (near < edge - 0.05) { if (own[was]) pl[i] = l; continue; }
    if (many && (was === l || own[was])) { let best = near < edge ? rim - near + 0.99 : -1, to = l; for (let k = 0; k < many; k++) { const v = (X * N[3 * k] + Y * N[3 * k + 1] + Z * N[3 * k + 2]) / r; if (v > best) { best = v; to = names[k]; } } pl[i] = to; }
    const x = px[h] - P[0], y = px[h + 1] - P[1], z = px[h + 2] - P[2], c = x * d[0] + y * d[1] + z * d[2], w = x * x + y * y + z * z;
    if (w - c * c < a2 && c > -3 && c < 4) { const k = (2 + 7 * die()) / r; pl[i] = 0; pv[h] = X * k + (die() - 0.5) * 6 + x * 1.2; pv[h + 1] = Y * k + (die() - 0.5) * 6 + y * 1.2; pv[h + 2] = Z * k + (die() - 0.5) * 6 + z * 1.2; }
    else if (pl[i] !== l || !many) { const k = lift * Math.max(0, 1 - Math.sqrt(w) / R) / r; pv[h] += X * k; pv[h + 1] += Y * k; pv[h + 2] += Z * k; }
  }
}
/// A browser runs a loop slowly the first times. So that the first blow is no slower than the others, both of its loops go over the whole shell before it, and change nothing.
function rehearse(s) { const l = s.ice.main, u = s.ice.p.u; if (!l) return; crush(s); split(s, ICY.middle, [0, 0, 1], [0, 0, 1], -1, l, new Array(24).fill(l), Array.from(u.subarray(0, 72)), -1, 0, 1); }
/// One step after a blow, when the cells know the new plates: the ice along a crack is crushed and thrown up, so that the plates have room to float beside each other.
function crush(s) {
  const o = s.ice, { px, pv, pk, pl } = s, { lc, die } = o, [nx, ny] = s.grid, sz = nx * ny, [mx, my, mz] = ICY.middle, n = s.k.w_num(0); o.fresh = 0; for (let i = 0; i < n; i++) {
    const a = pl[i]; if (pk[i] !== ICE || !a) continue; const h = 4 * i, x = px[h], y = px[h + 1], z = px[h + 2], c = (x | 0) + nx * ((y | 0) + ny * (z | 0)), dx = x % 1 < 0.5 ? -1 : 1, dy = y % 1 < 0.5 ? -nx : nx, dz = z % 1 < 0.5 ? -sz : sz, p = lc[c], q = lc[c + dx], t = lc[c + dy], e = lc[c + dz]; if (!((p >= ICE0 && p !== a) || (q >= ICE0 && q < a) || (t >= ICE0 && t < a) || (e >= ICE0 && e < a))) continue;
    const u = x - mx, v = y - my, w = z - mz, r = Math.sqrt(u * u + v * v + w * w), k = (3 + 6 * die()) / r; pl[i] = 0; pv[h] = u * k + 3 * die() - 1.5; pv[h + 1] = v * k + 3 * die() - 1.5; pv[h + 2] = w * k + 3 * die() - 1.5;
  }
}
/// Every half second: what lies still side by side freezes together, loose ice freezes on, the cracks at the pole stay warm, and what stands out of the round goes where ice is missing.
function mend(s) {
  const o = s.ice, { px, pv, pk, pl, I, F, k, cc } = s, n = k.w_num(0), { lc, ph, books, pairs, pairsI, p, die, shut } = o, [nx, ny] = s.grid, [mx, my, mz] = ICY.middle, now = s.age, quiet = now - o.cracked > L.calm, hand = s.grab?.b || -1, into = o.into; into.forEach((_, i) => into[i] = i); let joined = false; const join = (a, b) => { let [x, y] = [into[a], into[b]]; if (x === y) return; if (I[96 * x + 60] > I[96 * y + 60]) [x, y] = [y, x]; into.forEach((v, i) => { if (v === x) into[i] = y; }); joined = true; };
  for (let j = 0, m = k.w_num(5); j < m; j++) {
    const q = 24 * j, a = pairsI[q + 20], b = pairsI[q + 21]; if (a < ICE0 || b < ICE0 || a === hand || b === hand || !I[96 * a + 56] || !I[96 * b + 56]) continue; const x = [pairs[q + 4], pairs[q + 5], pairs[q + 6]], at = l => { const h = 96 * l, r = sub(x, [F[h], F[h + 1], F[h + 2]]), w = cross([F[h + 8], F[h + 9], F[h + 10]], r); return [0, 1, 2].map(c => F[h + 4 + c] + w[c]); }, key = 64 * Math.max(a, b) + Math.min(a, b), t = o.touch.get(key);
    const few = Math.min(I[96 * a + 60], I[96 * b + 60]) < 150; if (len(sub(at(a), at(b))) > (quiet ? few ? 7 : 2.5 : 0.7)) { o.touch.delete(key); continue; } if (!t || now - t.last > 1.2) o.touch.set(key, { from: now, last: now }); else { t.last = now; if (quiet ? few || die() < 0.3 : now - t.from > L.join) join(a, b); }
  }
  const rest = l => len([F[96 * l + 4], F[96 * l + 5], F[96 * l + 6]]) < 1 && l !== hand; if (now - o.cracked > 12 && o.seams && rest(o.side) && rest(o.other)) join(o.side, o.other); // they lie still a hair apart: the kernel tells of no touch, and the water between them freezes
  const bare = []; if (now - o.cracked > 2) for (let c = 0, i = (die() * p.n) | 0; c < p.n && bare.length < 60; c++, i = i + 1 === p.n ? 0 : i + 1) if (p.open[i] && !p.hot[i] && cc[4 * p.at[0][i] + 3] < 0.4) bare.push(i);
  const place = b => { const r = 14 + 0.9 * die(), q = ICY.middle.map((v, a) => v + p.u[3 * b + a] * r + die() - 0.5); return cc[4 * ((q[0] | 0) + nx * ((q[1] | 0) + ny * (q[2] | 0))) + 2] > 0.5 ? q : null; }; // none where a thing or ice is
  let owe = 0, sunk = 0, heap = 0; const far = L.high * L.high, still = now - o.cracked > 3, most = 40 + 0.05 * o.heap, { stuck, wet } = o; stuck.fill(0); wet.fill(0); for (let i = 0; i < n; i++) {
    const h = 4 * i, x = px[h] - mx, y = px[h + 1] - my, z = px[h + 2] - mz; if (z > 12.6) { const c = crack(x, y, z); if (c >= 0) (pk[i] === ICE ? stuck : wet)[c]++; if (c >= 0 && ph[i] < 200 && shut[c] < now) { const q = Math.min(200 - ph[i], pk[i] === ICE ? 256 * L.knead : 1e9); ph[i] += q; owe += q; } }
    if (pk[i] === STEAM && x * x + y * y + z * z > 480) o.off.push(i); // steam is faster than this moon can hold
    if (pk[i] === ICE) {
      const high = x * x + y * y + z * z > far, slow = pv[h] ** 2 + pv[h + 1] ** 2 + pv[h + 2] ** 2; if (pl[i] && joined) pl[i] = into[pl[i]]; if (!pl[i] && !high && slow < 9) { const c = (px[h] | 0) + nx * ((px[h + 1] | 0) + ny * (px[h + 2] | 0)); let l = lc[c]; if (l < ICE0 && quiet && x * x + y * y + z * z > 185) for (const d of o.near) if (lc[c + d] >= ICE0) l = lc[c + d]; if (l >= ICE0) pl[i] = into[l]; }
      if (high) heap++; if (high && slow < 4 && pl[i] !== hand && sunk < most && (still || x * x + y * y + z * z > 280)) {
        if (n > s.begun + 300) { o.off.push(i); sunk++; } // more than the moon began with: it blows away
        else if (bare.length) { const q = place(bare.pop()); if (q) { px[h] = q[0]; px[h + 1] = q[1]; px[h + 2] = q[2]; pl[i] = 0; sunk++; } }
        else { const q = room(s) || room(s); if (q) { px[h] = q[0]; px[h + 1] = q[1]; px[h + 2] = q[2]; pl[i] = 0; owe += 200 - ph[i]; ph[i] = 200; sunk++; } else if (die() < 0.1) { o.off.push(i); sunk++; } }
      }
    }
  }
  o.heap = heap; if (owe) books[3] += BigInt(owe); for (let c = 0; c < 48; c++) o.flows[c] = stuck[c] < 3 && wet[c] > 0 ? 1 : 0;
}
/// The largest piece lies on the sea all round the moon and stays where it is. The plates beside it swim, and the water drags on them until they lie still.
function hold(s, dt) {
  const { I, pk, pl, px, pv, k } = s, [mx, my, mz] = ICY.middle; let main = 0, most = 2500, many = 0; for (let b = ICE0; b < LAST; b++) if (s.ice.had[b] = I[96 * b + 56]) { many++; if (I[96 * b + 60] > most) { main = b; most = I[96 * b + 60]; } } s.ice.main = main; if (main) k.w_anchor(main, 1);
  if (many > 1) { const d = Math.exp(-dt * L.drag * (1 + 3 * Math.min(1, Math.max(0, (s.age - s.ice.cracked - 3) / 5)))), n = 4 * k.w_num(0); for (let i = 0, h = 0; h < n; i++, h += 4) if (pk[i] === ICE && pl[i] && pl[i] !== main && (px[h] - mx) ** 2 + (px[h + 1] - my) ** 2 + (px[h + 2] - mz) ** 2 < 280) { pv[h] *= d; pv[h + 1] *= d; pv[h + 2] *= d; } }
}
/// What the plates and the things pinch between them does not shoot away. Right after the step, because the picture goes by the speeds too.
function slow(s) { const { k, pv } = s; if (k.w_num(15) > 50) for (let h = 0, n = 4 * k.w_num(0); h < n; h += 4) { const e = pv[h] ** 2 + pv[h + 1] ** 2 + pv[h + 2] ** 2; if (e > 1600) { const q = 40 / Math.sqrt(e); pv[h] *= q; pv[h + 1] *= q; pv[h + 2] *= q; } } }
/// What is red-hot and slow melts itself a hollow in the ice and stays in it, where a cold ball would roll on round the moon.
function settle(s, dt) {
  const F = s.F; for (const t of s.things.values()) if (t.T > 450 && t.speed < 14 && !t.grabbed && s.age - s.ice.cracked > 1) { const r = len(sub(t.p, ICY.middle)); if (r < 13 || r > ICY.skin + t.scale * t.f.hold + 0.5) continue; const m = 96 * t.b, d = Math.exp(-6 * dt); for (const i of [4, 5, 6, 8, 9, 10]) F[m + i] *= d; }
}
/// A probe has to melt its own way. So the ice is looked at once, where a thing comes down: beside a hole that is there already it does not count.
function arrive(s) {
  const p = s.ice.p; for (const t of s.things.values()) {
    if (t.whole !== undefined) continue; const d = sub(t.p, ICY.middle), r = len(d), size = t.scale * t.f.hold; if (r > ICY.skin + size + 1.2) continue;
    const [x, y, z] = unit(d), near = Math.cos(Math.min(1.5, (size + 1) / 15)); t.whole = true; for (let i = 0; i < p.n && t.whole; i++) if (p.open[i] && !p.hot[i] && p.u[3 * i] * x + p.u[3 * i + 1] * y + p.u[3 * i + 2] * z > near) t.whole = false;
  }
}
/// The tides knead the cracks at the south pole and keep them warm, so that they stay open. Where the wand has been they are shut for a while, and the torch opens them.
function plug(s) {
  const t = s.tool, { shut } = s.ice; if (t?.name !== 'wand' && t?.name !== 'torch') return; const M = ICY.middle; ICY.stripes.forEach((c, k) => { for (let i = -c.long; i < c.long; i++) { const x = Math.floor(i) + 0.5, y = -c.row - 0.5, z = Math.sqrt(210 - x * x - y * y); if (len(sub([M[0] + x, M[1] + y, M[2] + z], t.x)) < 3.6) shut[12 * k + Math.floor(x) + 6] = t.name === 'wand' ? s.age + L.held : 0; } });
}
/// A place in the sea that has room, or nothing: most tries find none when the sea is full.
function room(s, high = 2.3, ice = 0.2) { const { cc } = s, { die } = s.ice, [nx, ny] = s.grid, M = ICY.middle, u = unit([die() - 0.5, die() - 0.5, die() - 0.5]), r = 10.9 + high * die(), x = u.map((v, a) => M[a] + v * r), q = 4 * ((x[0] | 0) + nx * ((x[1] | 0) + ny * (x[2] | 0))); return cc[q] < 0.85 * cc[q + 2] && cc[q + 3] < ice ? x : null; }
/// What blows away is set at the edge of the grid, where the kernel takes it out. Right before the step, or a picture would show it there.
function leave(s) { const { px, pk } = s, { off } = s.ice, n = s.k.w_num(0), [mx, my, mz] = ICY.middle; for (const i of off) { const h = 4 * i; if (i < n && pk[i] !== WATER && (px[h] - mx) ** 2 + (px[h + 1] - my) ** 2 + (px[h + 2] - mz) ** 2 > L.high * L.high) px[h] = 2; } off.length = 0; }
/// What was lost to space comes back where there is room, and that is right under the ice.
function refill(s) {
  if (s.tool?.name === 'sponge') return; for (let c = Math.min(16, s.begun - 20 - s.k.w_num(0)); c > 0; c--) { const x = room(s, 3, 0.6); if (x) s.k.w_put(WATER, 0, ...x, 0, 0, 0, 275); }
}

export const ICE_RULES = {
  tell: MOON_RULES.tell,
  begin(s) {
    MOON_RULES.begin(s); const k = s.k, b = k.memory.buffer, at = i => k.w_at(i) >>> 0; let x = 0x9e3779b1 | 0; const die = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; };
    k.w_law(19, L.strong); k.w_law(30, L.fast); k.w_law(13, L.uc); k.w_law(14, L.mix); k.w_law(15, L.ua); k.w_tool(1, ...ICY.middle, L.warm, L.heat, 20, 273.6, 0); k.w_tool(2, ...ICY.middle, ICY.core + 0.9, 2e6, 20, 273.6, 0); // the core is warm: no ice grows on the bottom of the sea, and what hangs down into it melts slowly
    s.ice = { p: spots(s), f: new Float32Array(8 * L.most), n: 0, die, tall: 0, fed: 0, freed: 0, fell: 0, gentle: 0, wide: 0, seams: 0, plugged: 0, air: s.outside, blown: 0, cracked: -99, fresh: 0, shut: new Float32Array(48), stuck: new Uint16Array(48), wet: new Uint16Array(48), flows: new Uint8Array(48).fill(1), flakes: [], off: [], heap: 0, touch: new Map(), into: new Uint8Array(LAST), had: new Uint8Array(LAST), near: [1, -1, s.grid[0], -s.grid[0], s.grid[0] * s.grid[1], -s.grid[0] * s.grid[1]], blows: new Int32Array(b, at(70), 64), lc: new Uint8Array(b, at(25), k.w_num(24)), ph: new Int32Array(b, at(2), 98304), books: s.books || new BigInt64Array(b, at(75), 10), pairs: new Float32Array(b, at(69), 24 * 128), pairsI: new Int32Array(b, at(69), 24 * 128) };
  },
  each(s, dt) { fly(s, dt); },
  before(s, dt) { leave(s); if (s.ice.air !== s.outside) { s.ice.air = s.outside; s.k.w_law(15, L.ua); } MOON_RULES.before(s, dt); refill(s); snow(s); hold(s, dt); settle(s, dt); plug(s); },
  after(s, dt) { const o = s.ice; slow(s); arrive(s); if (s.frame < 5) rehearse(s); if (o.fresh && !--o.fresh) crush(s); broken(s); vents(s, dt); if (s.frame % 15 === 0) mend(s); },
  /// The spray goes into the picture after the kernel's parcels. A drop of it says steam, but colder than any steam (warmth 0), so that the drawing can tell it. Its fullness is its age in half seconds.
  picture(s, out, n) {
    const o = s.ice, f = o.f, room = out.length >> 2; for (let i = 0; i < o.n && n < room; i++) { const j = 8 * i, x = f[j] * 512, y = f[j + 1] * 512, z = f[j + 2] * 512; if (x < 0 || y < 0 || z < 0 || x > 65535 || y > 65535 || z > 65535) continue; const q = 4 * n++; out[q] = x; out[q + 1] = y; out[q + 2] = z; out[q + 3] = 2 | (i % 7 ? 9 : 0) << 7 | Math.min(14, f[j + 6] * 2) << 12; }
    return n;
  },
};
