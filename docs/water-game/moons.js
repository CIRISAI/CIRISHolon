// The laws of a world as large as a planet. The kernel knows one pull, the planet's, and it knows water, ice and things. These are
// the page's own rules beside it, and each stands on something that is known:
//   - everything pulls everything, by its mass over the square of the distance (Newton). What a moon does to the sea is its pull
//     there less its pull on the planet's middle, since the planet falls towards the moon too. So the sea stands high on two sides.
//   - what hits faster than sound goes off like a bomb. The hole it opens is as wide as the law for craters in rock says (Collins,
//     Melosh and Marcus 2005, the Earth Impact Effects Program), taken here for the sea. The water leaves faster the nearer it was
//     to the middle, by a power of the distance (Housen and Holsapple 2011).
//   - its energy of motion is heat afterwards: the ground glows and the sea boils.
//   - water that is slower than the escape speed comes back. At the edge of the grid it turns round as it would fall back later.
import { MATERIALS } from './stuff.js';

const len = v => Math.hypot(v[0], v[1], v[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/// Two arrows along the ground at a place whose way up is `u`.
const ground = u => { const a = unit(cross(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); return [a, cross(u, a)]; };

/// How fast something has to come to go off like a bomb, in cells a second, and what stays whole all the same.
export const HARD = 8;
const FEW = 0.008; // a pull on the water under this share of the planet's own is not counted: nobody could see it. The real Moon's is 0.012

/// The pull of the planet's whole mass, in cells cubed over seconds squared, and that of one kilogram of a thing.
export const might = s => { const p = s.world.pull; return p.strength * s.g * p.radius * p.radius; };
export const share_of = (s, t) => t.kind.might ? t.kind.might * (t.scale / t.kind.size) : t.mass / s.world.pull.mass;

/// Before a step: the moons pull on each other and on the water, and what flies off too slowly turns back.
function pulls(s, dt) {
  const { middle: M } = s.world.pull, G = might(s), F = s.F, list = [...s.things.values()].map(t => { const m = 96 * t.b, x = [F[m], F[m + 1], F[m + 2]], d = sub(x, M), r = Math.max(len(d), 1); return { t, m, x, d, r, w: Math.max(r, s.world.pull.radius), mu: G * share_of(s, t), size: t.scale * t.f.hold }; });
  for (const a of list) {
    if (a.t.kind.fixed || a.t.grabbed && !a.t.kind.eats || s.I[a.m + 59] !== a.t.b) continue; let g = a.d.map(v => -v * a.mu / a.w ** 3);
    for (const b of list) if (b !== a && b.mu > 0) { const d = sub(b.x, a.x), l = Math.max(len(d), (a.size + b.size) * 0.9, 0.5); g = g.map((v, i) => v + b.mu * (d[i] / l ** 3 - b.d[i] / b.w ** 3)); }
    if (a.t.kind.eats) hole(s, a, g, dt); else for (let i = 0; i < 3; i++) F[a.m + 4 + i] += g[i] * dt;
  }
  const { px, pv } = s, n = 4 * s.k.w_num(0), [tx, ty, tz] = s.grid.map(v => v - 3.4), [mx, my, mz] = M;
  for (const { mu, x: [X, Y, Z], d, w: r, t } of list) if (mu > (s.world.pull.few || FEW) * G) {
    const f = mu * dt, k = f / r ** 3, cx = d[0] * k, cy = d[1] * k, cz = d[2] * k, near = t.kind.eats ? 0.7 : t.scale * t.scale; // the planet falls too, and what is inside it pulls it by less, the nearer to its middle
    for (let i = 0; i < n; i += 4) { const x = X - px[i], y = Y - px[i + 1], z = Z - px[i + 2], q = Math.max(x * x + y * y + z * z, near), w = f / (q * Math.sqrt(q)); pv[i] += x * w - cx; pv[i + 1] += y * w - cy; pv[i + 2] += z * w - cz; }
  }
  for (let i = 0; i < n; i += 4) {
    const a = px[i], b = px[i + 1], c = px[i + 2]; if (a > 3.4 && b > 3.4 && c > 3.4 && a < tx && b < ty && c < tz) continue;
    const x = a - mx, y = b - my, z = c - mz, r = Math.sqrt(x * x + y * y + z * z), out = (pv[i] * x + pv[i + 1] * y + pv[i + 2] * z) / r; if (out <= 0 || (pv[i] ** 2 + pv[i + 1] ** 2 + pv[i + 2] ** 2) / 2 > G / r) continue;
    const k = 2 * out / r; pv[i] -= x * k; pv[i + 1] -= y * k; pv[i + 2] -= z * k;
  }
}

/// A black hole goes where the pulls send it, through rock as well, or with the finger that holds it, and takes in what comes near.
/// What touches it is gone: the hole is a ball to the kernel, and a ball that lay against it never came nearer than their two radii. A moon that comes faster than 4 cells a second
/// breaks on it first (`hits`), and its pieces go in one by one.
function hole(s, a, g, dt) {
  const { t, m, x, r } = a, k = s.k, p = s.world.pull, inside = Math.min(1, (r / p.radius) ** 3), G = might(s); t.go ??= t.v; const own = sub(x, p.middle).map(v => -v * G * inside / r ** 3);
  if (!t.grabbed) t.go = t.go.map((v, i) => v + (own[i] + g[i]) * dt); const v = len(t.go); if (v > 60) t.go = t.go.map(c => c * 60 / v); k.w_drive(t.b, 1, ...t.go, 0, 0, 0);
  if (x.every((c, i) => c > 3 && c < s.grid[i] - 3)) { const n = k.w_num(0); k.w_drain(90, ...x, 1.4 * t.scale); s.eaten += n - k.w_num(0); }
  for (const o of [...s.things.values()]) if (o !== t && !o.kind.eats && !o.kind.fixed && len(sub(o.p, x)) < Math.max(1.2 + o.scale * 0.6, o.kind.breaks && len(sub(o.v, t.go)) > 4 ? 0 : (t.scale * t.f.hold + o.scale * o.f.hold) * 1.08 + 0.1)) { s.gulps++; s.noises.push({ what: 'gulp', loud: 0.8, x: o.p }); s.lose(o.b); }
  if (s.rock && !s.handed && s.world.still.some(p => !p.b && len(sub(x, p.a)) < p.r)) s.handed = gives(s, t, x);
}

/// The hole's middle has come to rock. The rock of this world is a still ball of the kernel's, which no call takes away, so the planet goes over
/// to the world where it is parcels (`s.rock`): this says what goes along, in that world's cells from the middle of the planet's shape. The hole
/// keeps its place, its speed and the size it is drawn at, and so does every moon that world knows which is clear of the ground. A cell here
/// is `f` of a cell there, and a second is a second in both.
export function gives(s, t, x) {
  const w = s.world, mid = w.globe?.middle || w.pull.middle, f = w.cell / s.rock.cell, far = p => sub(p, mid).map(c => c * f), fast = v => v.map(c => c * f), top = Math.max(...w.still.map(p => len(sub(p.a, mid)) + (p.b ? 0 : p.r)));
  const moons = [...s.things.values()].filter(o => o !== t && o.kind.soft && s.rock.tray.includes(o.kind.id) && !o.grabbed && len(sub(o.p, mid)) > top + o.scale + 1).map(o => ({ id: o.kind.id, s: o.scale * w.cell / (o.kind.soft.R * s.rock.cell), x: far(o.p), v: fast(o.v) }));
  return { world: s.rock.id, hole: { s: t.scale / t.kind.size, r: t.scale * f, x: far(x), v: fast(t.go || t.v) }, moons };
}

/// What floats on the sea or lies on the ground is a part of the ground for a moon that comes down on it, and so is hot ground. In space a
/// moon does not break on a thing ten times as light. This takes such meetings out of the list of things that met, and gives the names of
/// what came down on a thing. What lies under it does not come down by itself.
export function on_things(s) {
  const on = new Set(), lies = o => o.wet > 0.02 || s.met_ground.has(o.b), moon = t => t.kind.breaks && !t.kind.crumb; s.met_each = s.met_each.filter(([a, b]) => {
    const p = s.things.get(a), q = s.things.get(b); if (!p || !q) return false; if (p.kind.fixed || q.kind.fixed) { s.met_ground.add(p.kind.fixed ? b : a); return false; }
    if (p.kind.eats || q.kind.eats || moon(p) && moon(q)) return true; const [t, o] = moon(p) || !moon(q) && p.mass > q.mass ? [p, q] : [q, p]; if (lies(o)) { on.add(t.b); o.struck = o.fell = s.age; return false; } return o.mass > 0.1 * t.mass;
  });
  return on;
}

/// After a step: has something come down hard?
function hits(s) {
  const p = s.world.pull, on = on_things(s); for (const t of [...s.things.values()]) {
    if (t.kind.fixed || t.kind.eats || t.grabbed || !s.things.has(t.b)) continue; const v = len(t.was || t.v), d = sub(t.p, p.middle), r = len(d); if (v < HARD || s.age - (t.struck ?? -9) < 1.2) continue;
    if (t.wet > 0.02 || s.met_ground.has(t.b) || on.has(t.b)) { const down = -dot(t.was || t.v, d) / r; if (down > HARD * 0.6) strike(s, t, t.was || t.v, r, d.map(c => c / r)); }
  }
  // two moons that meet break each other
  for (const [a, b, v] of s.met_each) { const p = s.things.get(a), q = s.things.get(b); if (!p || !q || v < HARD * 0.7) continue; for (const [t, o] of [[p, q], [q, p]]) if (t.kind.breaks && !t.kind.crumb) { crumbs(s, t, t.p, unit(sub(t.p, o.p)), t.v.map((c, i) => (c * t.mass + o.v[i] * o.mass) / (t.mass + o.mass)), v * 0.5); s.noises.push({ what: 'boom', loud: Math.min(1, v / 30), size: t.scale, x: t.p }); s.flash = { x: t.p, r: t.scale * 1.4, at: s.age }; if (o.kind.breaks && !o.kind.crumb) s.crashed = true; s.lose(t.b); } }
}

function strike(s, t, v, r, u) {
  const p = s.world.pull, speed = len(v), g = p.strength * s.g, sea = p.radius; t.struck = s.age; const crumb = t.kind.crumb;
  // the hole's width is 1.161 times the third root of how dense the thing is, its width to 0.78, its speed to 0.44 and the pull to
  // -0.22. From the middle to the rim that is the thing's own size, times the root, times (speed squared over pull and size) to 0.22.
  // Past 9.5 cells the ground is a ball and no plain, and the law for a plain ends
  const a = Math.min(9.5, t.scale * Math.cbrt(t.mass / (4.19 * t.scale ** 3)) * (speed * speed / Math.max(g * t.scale, 1)) ** 0.22 * (crumb ? 0.7 : 1));
  s.holes.push({ u, a, t: 0, last: 0, time: 0.55 * Math.sqrt(a / Math.max(g, 1)), c: Math.min(0.55, 0.032 * speed) * Math.sqrt(Math.max(g, 1) * a) });
  s.noises.push({ what: 'boom', loud: Math.min(1, 0.25 + speed * t.scale / 90), size: t.scale, x: t.p }); if (!crumb) { s.flash = { x: add(p.middle, u, Math.min(Math.max(r, sea), sea + t.scale)), r: t.scale * 1.8, at: s.age }; s.hit = { speed, at: s.age, kind: t.kind.id, scale: t.scale, mass: t.mass, moon: !!t.kind.breaks }; s.blasts.push({ u, at: s.age, size: Math.min(1.5, a / 6) }); if (s.blasts.length > 4) s.blasts.shift(); }
  if (!t.kind.breaks) { const m = 96 * t.b; for (let i = 4; i < 7; i++) s.F[m + i] *= 0.35; return; }
  // it is no more: its heat stays in the ground where it hit, and pieces of it fly
  const hot = Math.min(2600, t.T + 0.35 * speed * speed * s.world.hit), place = add(p.middle, u, Math.min(r - t.scale * 0.2, sea - 0.2)); const ice = t.kind.of === 'ice'; s.lose(t.b);
  if (ice) bergs(s, t, u, a, speed); else { if (!crumb) crumbs(s, t, add(p.middle, u, sea + 0.6 + t.scale * 0.3), u, [0, 0, 0], Math.min(15, 5 + speed * 0.35), hot); const q = crumb ? 0.8 : 0.72; s.thing('scar', add(p.middle, u, Math.min(len(sub(place, p.middle)), sea - 1.2)), [0, 0, 0], { size: t.scale * q, heat: hot, own: false }); }
}

/// Pieces of a broken moon: they go on with what it had, and apart.
function crumbs(s, t, x, u, v, speed, heat = 1700) {
  const ice = t.kind.of === 'ice', [e, f] = ground(u), n = s.things.size > 14 ? 3 : 6, turn = s.frame * 2.4;
  for (let i = 0; i < n; i++) { const a = turn + i * 6.2832 / n, up = 0.75 + 0.5 * ((i * 0.618) % 1), w = unit([0, 1, 2].map(k => e[k] * Math.cos(a) + f[k] * Math.sin(a) + u[k] * up)), k = 0.75 + 0.5 * ((i * 0.38 + 0.2) % 1); s.thing(ice ? 'shard' : 'crumb', add(x, w, t.scale * 0.7), add(v, w, speed * k), { size: t.scale * (0.2 + 0.12 * ((i * 0.71) % 1)), heat: ice ? 262 : heat, own: false }); }
}

/// An ice moon leaves icebergs, made of the kernel's own ice.
function bergs(s, t, u, a, speed) {
  const [e, f] = ground(u), k = s.k, p = s.world.pull, n = 6, r = t.scale * 0.48; for (let i = 0; i <= n; i++) {
    const w = i * 6.2832 / n + s.frame, at = i === n ? 0 : 1, x = add(p.middle, unit([0, 1, 2].map(c => u[c] * p.radius + (e[c] * Math.cos(w) + f[c] * Math.sin(w)) * at * t.scale * 1.25)), p.radius + r * 0.9 + 0.8), b = k.w_free(); if (b < 25 || k.w_num(0) > s.room()) return;
    k.w_part(15, 0, 0, ...x, 0, 0, 0, r); if (k.w_fill(2, b, Math.min(t.T, 262), 0) < 24) continue; s.see(); const out = [0, 1, 2].map(c => (e[c] * Math.cos(w) + f[c] * Math.sin(w)) * at * speed * 0.16 + u[c] * speed * 0.2), { pl, pk, pv } = s, m = k.w_num(0); for (let j = 0; j < m; j++) if (pl[j] === b && pk[j] === 2) { pv[4 * j] = out[0]; pv[4 * j + 1] = out[1]; pv[4 * j + 2] = out[2]; }
  }
}

/// The holes that open: ring after ring the water leaves, the inner first and fastest, at 55 degrees.
function dig(s, dt) {
  const { middle: M, radius: R } = s.world.pull, { px, pv, pk } = s; if (!s.holes.length) return; const n = s.k.w_num(0), most = 1.35 * Math.sqrt(2 * might(s) / R);
  for (const h of s.holes) {
    h.t += dt; const to = h.a * Math.min(1, h.t / h.time) ** 0.45, from = h.last, ca = Math.cos(Math.min(3, to / R)); h.last = to;
    for (let i = 0; i < n; i++) {
      const q = 4 * i, x = px[q] - M[0], y = px[q + 1] - M[1], z = px[q + 2] - M[2], r = Math.sqrt(x * x + y * y + z * z), c = (x * h.u[0] + y * h.u[1] + z * h.u[2]) / r; if (c < ca || r > R + 3 || pk[i] === 3) continue;
      const w = R * Math.acos(Math.min(1, c)); if (w < from) continue; const s1 = Math.sqrt(Math.max(1e-6, 1 - c * c)), up = [x / r, y / r, z / r], out = [0, 1, 2].map(k => (up[k] * c - h.u[k]) / s1), die = 0.86 + 0.28 * ((i * 0.61803) % 1), v = Math.min(most, h.c * (Math.max(w, 0.12 * h.a) / h.a) ** -1.5) * die;
      const a = 0.9 + 0.25 * ((i * 0.7548) % 1), ca1 = Math.cos(a) * v, sa1 = Math.sin(a) * v, lift = Math.max(0, R + 0.4 - r) * 0.9 * Math.min(1, v / 7) + 0.05 * sa1; for (let k = 0; k < 3; k++) { pv[q + k] = out[k] * ca1 + up[k] * sa1; px[q + k] += up[k] * lift + out[k] * 0.05 * ca1; }
    }
  }
  s.holes = s.holes.filter(h => h.t < h.time);
}
/// Scars and crumbs go once they are cold.
function tidy(s) { for (const t of [...s.things.values()]) if ((t.kind.fixed || t.kind.crumb) && (t.T < 460 || s.frame - t.born > 3000) && s.frame - t.born > (t.kind.of === 'ice' ? 1200 : 240)) s.lose(t.b); }

/// What a world with moons does beside the kernel: at its start, before each step and after it.
export const MOON_RULES = {
  begin(s) { s.holes = []; s.eaten = s.gulps = 0; s.flash = null; s.hit = null; s.crashed = false; s.blasts = []; },
  before(s, dt) { pulls(s, dt); dig(s, dt); },
  after(s) { hits(s); tidy(s); },
  /// What the page draws of it: the fire of the last hit, and where the last four went off, how long ago and how large.
  tell(s) { const f = s.flash, h = s.hit; return { hit: h && { at: h.at, speed: h.speed, kind: h.kind, mass: h.mass, full: h.full }, flash: f && s.age - f.at < 5 ? { x: f.x, r: f.r, t: s.age - f.at } : null, blasts: s.blasts.map(b => [...b.u, s.age - b.at, b.size]), eaten: s.eaten }; },
};
