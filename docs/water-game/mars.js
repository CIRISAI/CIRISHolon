// The laws of Mars, beside the kernel's and beside those of every large world (moons.js). Mars is dry and frozen and had a sea
// once. Here a player gives it one. What these rules add, and why:
//   - an ice moon comes in at seven kilometres a second. That is heat enough to melt its ice sixty times over, so what it
//     leaves is water, as much as it was itself, thrown up and out as from every hit, with some steam and a few pieces of ice.
//   - a rock or an iron moon leaves hot ground, which goes cold, and pieces that rain down. In a sea it opens a hole, and the
//     water where it went in is steam at once. The steam climbs, goes cold and falls as rain.
//   - water runs downhill. A film sticks to its ground in the kernel as a drop does to a window. Here a film is a flood tens of
//     kilometres deep, and nothing holds that back.
//   - a sea comes to rest, a cap of ice stands on its ground, and water that a phone has no room for sinks into the ground
//     under the sea. The rocks of the real Mars hold much of its old water too.
import { MOON_RULES, HARD, might, on_things } from './moons.js';

const len = v => Math.hypot(v[0], v[1], v[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/// Two arrows along the ground at a place whose way out is `n`, and a share between 0 and 1 for the `i`-th of many. A second share for the
/// same `i` takes another `k`, or the two go hand in hand.
const flat = n => { const a = unit(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); return [a, cross(n, a)]; }, die = (i, k = 0.61803) => (i * k) % 1;

/// The numbers that were tried out. A film is pulled downhill by `runoff` times its own weight, a sea loses the share `calm` of its speed in
/// a second. An ice moon leaves water of `warm` K. The share `crown` of it flies up as drops, from `low` (an angle) upwards, at up to `up` of the
/// moon's speed and `most` cells/s, which is less than half of what never comes back. There are `steam` parcels of steam for one of water, and `ice`
/// pieces of ice. What comes in at a slant goes on with the share `along`. Hot ground takes `cool` seconds to lose two thirds of its heat, and a
/// tap boils the water within `boil` times a moon's size.
export const tune = { runoff: 8, calm: 0.2, warm: 300, crown: 0.25, low: 0.8, up: 0.55, most: 6, flat: 1.1, steam: 0.015, ice: 3, along: 0.35, cool: 9, boil: 0.95 };

// ---- the ground, which is made of balls
/// How far `x` is from it, and the way out of it.
function nearest(s, x) { let g = 1e9, b = null; for (const p of s.world.still) { const d = len(sub(x, p.a)) - p.r; if (d < g) { g = d; b = p; } } return [g, unit(sub(x, b.a))]; }
/// For every cell near the ground the arrow downhill, as long as the slope is steep, and for every cell how far its middle is from the ground.
function survey(s) {
  if (s.lie = s.world.lie) return; const [nx, ny, nz] = s.grid, M = s.world.pull.middle, lie = s.lie = s.world.lie = new Float32Array(4 * nx * ny * nz), // the ground never changes, so it is surveyed once
     balls = s.world.still.map(p => [...p.a, p.r]);
  for (let k = 0, c = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, c += 4) {
    const x = i + 0.5, y = j + 0.5, z = k + 0.5; let g = 1e9; for (const [a, b, e, r] of balls) { const d = Math.sqrt((x - a) * (x - a) + (y - b) * (y - b) + (z - e) * (z - e)) - r; if (d < g) g = d; } lie[c + 3] = g;
    if (Math.abs(g) < 1.6) { const u = unit([M[0] - x, M[1] - y, M[2] - z]), n = nearest(s, [x, y, z])[1], a = dot(u, n); for (let l = 0; l < 3; l++) lie[c + l] = u[l] - a * n[l]; }
  }
}
/// How far a parcel's place is from the ground, by its cell.
const over = (s, q) => s.lie[4 * ((s.px[q] | 0) + s.grid[0] * ((s.px[q + 1] | 0) + s.grid[1] * (s.px[q + 2] | 0))) + 3];
/// How high the sea stands round the way up `u`, from the pull's middle, and how high the ground: 0 for no sea. It ends where a layer is not a
/// third full, so what flies over it is not counted.
function level(s, u) {
  const M = s.world.pull.middle, { px, pk } = s, layer = new Uint16Array(80); for (let i = s.k.w_num(0) - 1; i >= 0; i--) { if (pk[i] === 3) continue; const x = px[4 * i] - M[0], y = px[4 * i + 1] - M[1], z = px[4 * i + 2] - M[2], r = Math.sqrt(x * x + y * y + z * z); if (x * u[0] + y * u[1] + z * u[2] > 0.985 * r) layer[Math.min(79, r * 2 | 0)]++; }
  let g = 0; for (const p of s.world.still) { const e = sub(M, p.a), b = -dot(e, u), q = b * b - dot(e, e) + p.r * p.r; if (q > 0) g = Math.max(g, b + Math.sqrt(q)); }
  const low = Math.ceil(g * 2), share = i => layer[i] / (0.0118 * (i + 0.5) ** 2 * s.parcels); let i = low; while (i < 79 && share(i) > 0.33) i++; return [i > low ? (i + Math.min(1, share(i))) / 2 : 0, g];
}

// ---- what comes down
/// Has something come down hard? On the ground, on ice that lies there, or in the sea: drops and pieces that fly do not stop a moon. moons.js
/// asks the same after this at the level of the Earth's sea, so everything is marked as struck for it.
function hits(s) {
  const M = s.world.pull.middle, on = on_things(s), on_ice = new Set(), nh = s.k.w_num(4); for (let i = 0; i < nh; i++) { const a = s.hitsI[20 * i + 16], b = s.hitsI[20 * i + 17]; if (a && b && a >= 25 !== b >= 25) on_ice.add(Math.min(a, b)); }
  for (const t of [...s.things.values()]) {
    if (t.kind.fixed || t.kind.eats) continue; t.struck = s.age; const ice = on_ice.has(t.b), toy = on.has(t.b), down = s.met_ground.has(t.b); if (t.grabbed || s.age - (t.fell ?? -9) < 1.2 || !(down || ice || toy || t.wet > 0.02)) continue;
    const v = t.was || t.v, speed = len(v), u = unit(sub(t.p, M)), melts = t.kind.of === 'ice' && t.kind.breaks; if (speed < (melts ? 4 : HARD)) continue;
    const [top, floor] = level(s, u), low = len(sub(t.p, M)) - t.scale, wet = top - floor > 0.8 && (toy || low < top + (ice ? 2 : 0.7)), [g, n] = nearest(s, t.p); if (!down && !toy && !wet && !(ice && g - t.scale < 2)) continue;
    const out = wet || !down && !toy ? u : n; if (-dot(v, out) < speed * 0.2) continue; t.fell = s.age;
    const foot = wet ? add(M, u, top) : add(t.p, out, -(down || toy ? Math.max(0, g) : t.scale)); if (!melts) land(s, t, v, foot, out, wet, top); else { if (wet) pit(s, t, speed, u, top, 0.45); melt(s, t, v, foot, out); }
  }
  // an ice moon that meets something of some weight on its way is water from there on
  for (const [a, b, v] of s.met_each) for (const [t, o] of [[s.things.get(a), s.things.get(b)], [s.things.get(b), s.things.get(a)]]) if (t && o && t.kind.of === 'ice' && t.kind.breaks && !t.grabbed && v > 4 && o.mass > 0.1 * t.mass) { const n = unit(sub(t.p, o.p)), all = t.mass + o.mass; melt(s, t, n.map(c => -c * v), add(t.p, n, -t.scale), n, t.v.map((c, i) => (c * t.mass + o.v[i] * o.mass) / all)); break; }
}

/// What a hit shows and sounds like, for the page.
function boom(s, t, speed, x, full = false) { s.noises.push({ what: 'boom', loud: Math.min(1, 0.25 + speed * t.scale / 90), size: t.scale, x }); if (!t.kind.crumb) { s.flash = { x, r: t.scale * 1.8, at: s.age }; s.hit = { speed, at: s.age, kind: t.kind.id, scale: t.scale, mass: t.mass, moon: !!t.kind.breaks, full }; s.blasts.push({ u: unit(sub(x, s.world.globe.middle)), at: s.age, size: Math.min(1.5, t.scale / 2.4) }); if (s.blasts.length > 4) s.blasts.shift(); } }

/// An ice moon turns into the water it was made of. Part of it flies up from `foot` as a crown of drops, so far apart that none pushes
/// another, the outermost fastest and in rays. The rest falls flat, spreads and runs off, and a few pieces stay ice while there are names for
/// them. `carry` is the speed that all of it goes on with. A sea that is nearly full takes only a part of it (`much`): the rest would sink into
/// the ground at once, and a thumb that hammers on "Five" would bring more than a phone can bear.
function melt(s, t, v, foot, n, carry) {
  const k = s.k, R = t.scale, much = Math.min(1, Math.max(0.05, 2 - k.w_num(0) / s.room())), whole = 4.19 * R ** 3 * s.parcels * 0.98 * much, speed = len(v), [e, f] = flat(n), turn = s.frame, into = dot(v, n), light = Math.sqrt(s.g), side = carry || v.map((c, i) => (c - into * n[i]) * tune.along), way = (a, up) => [0, 1, 2].map(l => (e[l] * Math.cos(a) + f[l] * Math.sin(a)) * Math.cos(up) + n[l] * Math.sin(up)); s.lose(t.b); boom(s, t, speed, foot, k.w_num(0) > 0.97 * s.room()); s.brought += Math.round(whole / much);
  const fly = (from, how) => { s.see(); const { px, pv } = s, to = k.w_num(0); for (let q = 4 * from; q < 4 * to; q += 4) { const w = how(sub([px[q], px[q + 1], px[q + 2]], foot)); for (let l = 0; l < 3; l++) pv[q + l] = w[l] + side[l]; } return to - from; }; let all = Math.round(whole);
  for (let i = 0; i < tune.ice && s.pieces() < 14; i++) { const b = k.w_free(), a = turn + i * 6.2832 / tune.ice, from = k.w_num(0); if (b < 25) break; k.w_part(15, 0, 0, ...add(add(foot, n, R * 1.3), way(a, 0), R * 0.62), 0, 0, 0, R * (0.22 + 0.1 * die(i + turn))); k.w_fill(2, b, 255, 0); all -= fly(from, () => way(a, 0.9).map(c => c * Math.min(9 * light, speed * 0.33))); }
  const from = k.w_num(0), r = R * Math.cbrt((1 - tune.crown) * much); k.w_part(15, 0, 0, ...add(foot, n, r * 1.02), 0, 0, 0, r); k.w_fill(1, 0, tune.warm, 0.3); all -= fly(from, d => { const h = dot(d, n); return [0, 1, 2].map(l => (d[l] - n[l] * h) * tune.flat - n[l] * h * 2 * tune.flat); });
  const most = Math.min(tune.most * light, speed * tune.up), put = (kind, i, far, T) => { const a = i * 2.39996 + turn, ray = 1 + 0.25 * Math.cos(7 * a), w = way(a, tune.low + 0.4 * die(i, 0.5698)); let x = add(foot, w, R * far * ray); const g = nearest(s, x); if (g[0] < 0.15) x = add(x, g[1], 0.2 - g[0]); k.w_put(kind, 0, ...x, ...w.map((c, l) => c * most * far / 2.2 * ray + side[l]), T); };
  for (let i = 0; i < all; i++) put(1, i, 0.75 + 1.45 * die(i, 0.7548), tune.warm); for (let i = 0; i < whole * tune.steam; i++) put(3, i, 0.8 + 0.8 * die(i, 0.7548), 420);
}

/// The rest that comes down hard: rock and iron go to pieces and leave hot ground, everything else stays whole.
function land(s, t, v, foot, n, wet, top) {
  const speed = len(v), M = s.world.pull.middle, u = unit(sub(foot, M)), crumb = t.kind.crumb; if (wet) pit(s, t, speed, u, top, crumb ? 0.5 : 0.62);
  if (!t.kind.breaks) { for (let i = 4; i < 7; i++) s.F[96 * t.b + i] *= 0.4; if (t.mass > 60) boom(s, t, speed, foot); return; } boom(s, t, speed, foot); if (wet) boil(s, add(M, u, top - 0.3 * t.scale), t.scale * Math.min(1.25, tune.boil * Math.cbrt((speed / 18) ** 2)));
  const hot = Math.min(2600, t.T + 0.35 * speed * speed * s.world.hit), q = t.scale * (crumb ? 0.8 : 0.72), floor = wet ? add(M, u, level(s, u)[1]) : foot, out = wet ? nearest(s, floor)[1] : n; s.lose(t.b);
  if (!crumb) { const [e, f] = flat(n), k = s.things.size > 14 ? 3 : 6; for (let i = 0; i < k; i++) { const a = s.frame * 2.4 + i * 6.2832 / k, up = 0.75 + 0.5 * die(i), w = unit([0, 1, 2].map(l => e[l] * Math.cos(a) + f[l] * Math.sin(a) + n[l] * up)); s.thing('crumb', add(add(foot, n, 0.6 + t.scale * 0.3), w, t.scale * 0.7), w.map(c => c * Math.min(13, 5 + speed * 0.3) * (0.75 + 0.5 * die(i + 0.5, 0.38))), { size: t.scale * (0.2 + 0.12 * die(i, 0.71)), heat: hot, own: false }); } }
  else if (s.things.size > 16) return; const scar = s.things.get(s.thing('scar', add(floor, out, -q * 0.55), [0, 0, 0], { size: q, heat: hot, own: false })); if (scar) scar.sinks = out.map(c => -c * q * 0.45 / (2.4 * tune.cool));
}
/// Hot ground and hot pieces go cold in the thin air, and the ground closes over the place meanwhile. Their heat is set twice a second and
/// no more: each time the kernel forgets what a thing has gathered to boil water with.
function cool(s, dt) { for (const t of s.things.values()) if (t.kind.fixed || t.kind.crumb) { if ((t.warm = (t.warm || 0) + dt) > 0.49) { s.k.w_heat(t.b, t.f.perKelvin, t.T -= (t.T - s.outside) * t.warm / tune.cool, t.f.toAir); t.warm = 0; } if (t.sinks) s.k.w_drive(t.b, 1, ...t.sinks, 0, 0, 0); } }

// ---- steam and rain
/// The water within `r` of where a moon went in is steam within a sixth of a second. That takes a fiftieth of what the moon brings with it. The
/// kernel has four spots that heat, and the first is the player's. Of these three the oldest gives way.
function boil(s, x, r) { if (s.fires.length > 2) out_with(s, s.fires.shift()); s.fires.push({ spot: [1, 2, 3].find(i => !s.fires.some(f => f.spot === i)), x, r, left: 10 / 60 }); }
const out_with = (s, f) => s.k.w_tool(f.spot, 0, 0, 0, 0, 0, 20, 20, 0);
function burn(s, dt) { for (const f of s.fires) if (f.left > 1e-6) s.k.w_tool(f.spot, ...f.x, f.r, 4e7, 20, 480, 0); else out_with(s, f); s.fires = s.fires.filter(f => f.left > 1e-6); for (const f of s.fires) f.left -= dt; }
/// How much has rained of late: steam that is water again, with less weight the longer ago it was.
function rains(s, dt) { s.rain = s.rain * (1 - dt / 5) + Math.max(0, s.clouds - s.steam); s.clouds = s.steam; }

// ---- the sea
/// A hole opens in the sea at `top`: `wide` times as large as that size, weight and speed would make it in a deep one. The steam goes first.
function pit(s, t, speed, u, top, wide) { const g = len(s.pull_at(add(s.world.pull.middle, u, top))), a = Math.min(6, wide * 1.45 * t.scale * Math.cbrt(t.mass / (4.19 * t.scale ** 3)) * (speed * speed / (g * t.scale)) ** 0.22); if (a > 0.8) s.pits.push({ u, top, a, t: -0.07, last: 0, time: 0.55 * Math.sqrt(a / g), c: Math.min(0.55, 0.032 * speed) * Math.sqrt(g * a) }); }
/// Ring after ring the water leaves the holes, the inner first and fastest, at 55 degrees and more (as in moons.js, but at this sea's own level).
/// It is set out along its flight: water that lies close holds together and would not fly.
function dig(s, dt) {
  if (!s.pits.length) return; const M = s.world.pull.middle, { px, pv, pk, lie } = s, [nx, ny] = s.grid, n = s.k.w_num(0), most = 1.1 * Math.sqrt(2 * might(s) / 15);
  for (const h of s.pits) {
    if ((h.t += dt) <= 0) continue; const to = h.a * Math.min(1, h.t / h.time) ** 0.45, from = h.last, ca = Math.cos(to / h.top), { u } = h; h.last = to;
    for (let i = 0; i < n; i++) {
      const q = 4 * i, x = px[q] - M[0], y = px[q + 1] - M[1], z = px[q + 2] - M[2], r = Math.sqrt(x * x + y * y + z * z), c = (x * u[0] + y * u[1] + z * u[2]) / r; if (c < ca || r > h.top + 1.5 || pk[i] === 3) continue; const w = h.top * Math.acos(Math.min(1, c)); if (w < from) continue;
      const s1 = Math.sqrt(Math.max(1e-6, 1 - c * c)), v = Math.min(most, h.c * (Math.max(w, 0.12 * h.a) / h.a) ** -1.5) * (0.86 + 0.28 * die(i)), a = 0.95 + 0.25 * die(i, 0.7548), ca1 = Math.cos(a) * v, sa1 = Math.sin(a) * v, far = 0.22 * die(i, 0.5698), lift = Math.max(0, h.top + 0.3 - r) * 0.9 * Math.min(1, v / 7), up = [x / r, y / r, z / r], go = [0, 0, 0];
      for (let l = 0; l < 3; l++) { pv[q + l] = (up[l] * c - u[l]) / s1 * ca1 + up[l] * sa1; go[l] = px[q + l] + up[l] * lift + pv[q + l] * far; } if (go.every((p, l) => p > 3 && p < s.grid[l] - 3) && lie[4 * ((go[0] | 0) + nx * ((go[1] | 0) + ny * (go[2] | 0))) + 3] > 0.7) for (let l = 0; l < 3; l++) px[q + l] = go[l];
    }
  }
  s.pits = s.pits.filter(h => h.t < h.time);
}
/// A film runs off, and a sea comes to rest. What flies high loses its speed by and by, so that nothing stays up there for good. No drop,
/// no steam and no ice is faster than the fastest moon, whatever a finger or a black hole flings through the sea. A piece of ice moves as its
/// parcels do.
const FAST = 42;
function flows(s, dt) {
  const { px, pv, pk, pl, lie } = s, [nx, ny] = s.grid, n = s.k.w_num(0), G = might(s) / 225 * tune.runoff * dt, keep = 1 - tune.calm * dt;
  for (let i = 0; i < n; i++) {
    const q = 4 * i, e = pv[q] * pv[q] + pv[q + 1] * pv[q + 1] + pv[q + 2] * pv[q + 2]; if (e > FAST * FAST) { const k = FAST / Math.sqrt(e); pv[q] *= k; pv[q + 1] *= k; pv[q + 2] *= k; } if (pk[i] === 3) continue; if (pv[q + 3] >= 0.35 && !pl[i]) { if (pk[i] === 1) { pv[q] *= keep; pv[q + 1] *= keep; pv[q + 2] *= keep; } continue; }
    const c = 4 * ((px[q] | 0) + nx * ((px[q + 1] | 0) + ny * (px[q + 2] | 0))), g = lie[c + 3]; if (g > 3) { pv[q] *= keep; pv[q + 1] *= keep; pv[q + 2] *= keep; } else if (g < 0.9 && !pl[i]) { pv[q] += lie[c] * G; pv[q + 1] += lie[c + 1] * G; pv[q + 2] += lie[c + 2] * G; }
  }
}
/// What there is no room for sinks into the ground under the sea, a little at many places, so that the sea goes down evenly: two thirds of it
/// in half a second, and faster when far too much has come at once.
function drink(s) { const n = s.k.w_num(0), room = s.room(), more = n - room, { px, pk, pv } = s; if (more > 0) for (let i = 0; i < 8; i++) { const j = (s.frame * 7919 + i * 104729) % n, q = 4 * j; if (pk[j] === 1 && pv[q + 3] > 0.5) s.k.w_drain(Math.ceil(more / (more > room / 2 ? 90 : 240)), px[q], px[q + 1], px[q + 2], 1.2); } }
/// The caps stand fast, until next to nothing of them touches the ground any more.
function caps(s) {
  for (const c of s.tops) { if (c.gone) continue; if (!s.I[96 * c.label + 56]) { c.gone = true; continue; } if (s.frame % 20 === 0) { let n = 0; for (let i = s.k.w_num(0) - 1; i >= 0; i--) if (s.pk[i] === 2 && s.pl[i] === c.label && over(s, 4 * i) < 1) n++; if (n < 1.5 * s.parcels) { c.gone = true; s.k.w_anchor(c.label, 0); continue; } } s.k.w_anchor(c.label, 1); }
}

// ---- what the dares ask
/// How many parcels of water lie together and at rest: what still flies or runs is no sea yet.
export function lying(s) { const { pv, pk } = s; let m = 0; for (let i = s.k.w_num(0) - 1; i >= 0; i--) if (pk[i] === 1 && pv[4 * i + 3] > 0.5 && pv[4 * i] ** 2 + pv[4 * i + 1] ** 2 + pv[4 * i + 2] ** 2 < 4) m++; return m; }
/// The share of a ring round a mountain that the sea covers: `u` is the way from the middle of the map to its top, `wide` how far the ring is
/// from it, as an angle there. Two dozen places of it are asked, and one is wet where a third of a cell of water or ice lies on its ground.
export function moat(s, u, wide) {
  const M = s.world.globe.middle, [e, f] = flat(u), { px, pk } = s, wet = new Uint16Array(24), lo = Math.cos(wide + 0.05), hi = Math.cos(wide - 0.05);
  for (let i = s.k.w_num(0) - 1; i >= 0; i--) { const q = 4 * i, d = [px[q] - M[0], px[q + 1] - M[1], px[q + 2] - M[2]], c = dot(d, u) / len(d); if (c > lo && c < hi && pk[i] !== 3 && over(s, q) < 1.5) wet[Math.floor((Math.atan2(dot(d, f), dot(d, e)) / 6.2832 + 0.5) * 24) % 24]++; } return wet.filter(n => n > s.parcels / 3).length / 24;
}

/// What Mars does beside the kernel: at its start, before each step and after it.
export const MARS_RULES = {
  tell: MOON_RULES.tell,
  begin(s) { MOON_RULES.begin(s); s.pits = []; s.fires = []; s.rain = s.clouds = s.brought = 0; survey(s); },
  before(s, dt) { MOON_RULES.before(s, dt); caps(s); burn(s, dt); dig(s, dt); flows(s, dt); drink(s); },
  after(s, dt) { hits(s); cool(s, dt); rains(s, dt); MOON_RULES.after(s, dt); },
};
