// The whole zone: outside a ball round light's point no level of the local rule's step is at rest (phase 0) or at the other end (phase pi).
// Between two meetings the thing and the mirror do the same half cells on every axis, so |W(k) - W(k')| <= 3 (|dx| + |dy| + |dz|), and the
// distance of the nearest level from 1, and from -1, moves by no more. A box of half width r is clear when both stand above 9 r at its
// centre; otherwise it is cut in eight. In light's ball W = 1 - iH + R with H^2 = 9 m^2 |k|^2 (LocalMirror.even_light), |R| <= e^G - 1 - G and
// G = 3 (|kx| + |ky| + |kz|), so the levels stand off 1 as long as 3 m |k| > e^G - 1 - G, and off -1 as long as e^G - 1 < 2.
// usage: node zone.mjs [plant]      (plants: free, blind, little, back, bound)
import { BEAT, from, stepper, evenRule, above, off, rnd, tally } from './walk.mjs';
const plant = process.argv[2] || '', { holds, end } = tally(), PI = Math.PI, B = new Float64Array(32);
function certify(step, ball) { const N = 32, r0 = PI / N, todo = [], each = plant === 'bound' ? 1e-3 : 9; let n = 0, deep = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) todo.push([(2 * i + 1) * r0 - PI, (2 * j + 1) * r0 - PI, (2 * k + 1) * r0 - PI, 0]);
  while (todo.length) { const [x, y, z, l] = todo.pop(), r = r0 / 2 ** l; n++; if (Math.hypot(Math.abs(x) + r, Math.abs(y) + r, Math.abs(z) + r) < ball) continue;
    const d = each * r + 1e-9, W = step([x, y, z], B); if (above(W, 1, d * d) && above(W, -1, d * d)) continue;                       // 1e-9 is room for rounding
    if (l === 12 || n > 2e7) return { ok: false, n, at: [x, y, z].map((q) => (q / PI).toFixed(3)) };
    deep = Math.max(deep, l + 1); const h = r / 2; for (const a of [-h, h]) for (const b of [-h, h]) for (const c of [-h, h]) todo.push([x + a, y + b, z + c, l + 1]); }
  return { ok: true, n, r: r0 / 2 ** deep }; }
const ballOf = (m) => { let lo = 0, hi = Math.log(3) / (3 * Math.sqrt(3)); for (let i = 0; i < 60; i++) { const q = (lo + hi) / 2, G = 3 * Math.sqrt(3) * q; if (3 * m * q > Math.exp(G) - 1 - G) lo = q; else hi = q; } return 0.98 * lo; };
// the 35 slow points, and the lowest level near each of them by a downhill search
const T = 0.6662394324925153, slow = [PI / 2, T, PI - T].flatMap((q) => [1, -1].flatMap((a) => [1, -1].flatMap((b) => [1, -1].map((c) => [a * q, b * q, c * q])))).filter((p) => Math.abs(Math.abs(p[0]) - PI / 2) < 1e-9 || p[0] * p[1] * p[2] < 0);
for (const q of [PI / 3, 2 * PI / 3]) for (let a = 0; a < 3; a++) for (const s of [q, -q]) slow.push([0, 1, 2].map((i) => i === a ? s : 0)); for (let m = 1; m < 8; m++) slow.push([m & 1, m >> 1 & 1, m >> 2 & 1].map((x) => x * PI));
const lowest = (step, p, size) => { let k = p, e = off(step(k, B)), h = size; while (h > 1e-5 * size) { let moved = false; for (let t = 0; t < 12; t++) { const q = k.map((x) => x + h * (2 * rnd() - 1)), f = off(step(q, B)); if (f < e) { e = f; k = q; moved = true; } } if (!moved) h /= 2; } return e; };
console.log('The 35 slow points: the free walk has a level at rest or at the other end on each');
{ const W = stepper({ a: [0, 0, 0, 0], b: [0, 0, 0, 0], n: [0, 1, 0] }); holds(`   ${slow.length} points, every one within 1e-7 of it`, slow.length === 35 && slow.every((p) => off(W(p, B)) < 1e-7)); }
console.log('\nThe rule: meetings after hops 1, 7, 13 and 15, the last running sum w twice the first strength');
for (const [name, th] of plant ? [['0.2', 0.2]] : [['0.005', 0.005], ['pi/60', PI / 60], ['0.2', 0.2], ['0.3', 0.3]]) { let R = evenRule(th);
  if (plant === 'free') R = { ...R, a: [0, 0, 0, 0], b: [0, 0, 0, 0], speed: 1 }; if (plant === 'blind') R.b = [0, 0, 0, 0]; if (plant === 'little') R = evenRule(th, 0.2 * th);
  if (plant === 'back') R.other = from([...BEAT].reverse(), 9).map(([a, w]) => [a, w, -1]);
  const step = stepper(R), low = slow.map((p) => lowest(step, p, 2 * th)), ball = ballOf(R.speed);
  holds(`   strength ${name}: the lowest level found near the 35 points is ${(Math.min(...low) / th).toFixed(3)} strengths off, light lacks ${((1 - R.speed) / th ** 2).toFixed(3)} strengths squared`, Math.min(...low) > 0.3 * th);
  if (th < 0.01) continue; const c = certify(step, ball);
  holds(c.ok ? `   strength ${name}: no level at rest outside light's ball of ${ball.toFixed(4)}: ${c.n} boxes, the finest of half width ${c.r.toExponential(2)}` : `   strength ${name}: a level at rest near (${c.at.join(', ')}) pi, after ${c.n} boxes`, c.ok && c.n > 32768); }
end();
