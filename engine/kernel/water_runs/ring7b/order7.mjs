// Draws of ice VI's hydrogens that share their two faces: rings turned at random in the inside alone, each draw cooled to rest at fixed
// sides and walls. A line: the draw, the rest energy of the slab (kJ/mol), how many bonds differ from the first draw.
// usage: node order7.mjs NAME FROM TO a c na nz base [--turns a water] [--out DIR]
import { rng, OH, HALF, laid, energy, S } from './lib7.mjs';
import { SITES, crystal } from './lib6.mjs';
import { appendFileSync, writeFileSync, mkdirSync } from 'node:fs';
const v = process.argv.slice(2), flag = (x, or) => (v.includes(x) ? v[v.indexOf(x) + 1] : or), name = v[0], out = flag('--out', 'order'), per = Number(flag('--turns', 6));
const [from, to, a, c, na, nz, base] = v.slice(1, 8).map(Number), side = na * a;
mkdirSync(out, { recursive: true }); const say = (x) => { console.log(x); appendFileSync(`${out}/${name}.txt`, `${x}\n`); }; writeFileSync(`${out}/${name}.txt`, '');
const X0 = crystal(SITES, a, c, na, nz, base), { n, E, of, box } = X0, unit = (x) => { const l = Math.hypot(...x); return x.map((y) => y / l); };
const P = Array.from({ length: n }, (_, w) => [0, 1, 2].map((x) => X0.r[9 * w + x])), way = E.map((e) => e.d.map((x) => x / e.l));
// the first draw's directions, read back from its places: a bond is given by the water one of whose hydrogens points along it
const first = Uint8Array.from(E, (e, k) => { const best = (w, v) => Math.max(...[3, 6].map((h) => [0, 1, 2].reduce((s, x) => s + (X0.r[9 * w + h + x] - X0.r[9 * w + x]) * v[x], 0) / OH)); return best(e.p, way[k]) > best(e.q, way[k].map((x) => -x)) ? 1 : 0; });
{ const out = new Int32Array(n); E.forEach((e, k) => out[first[k] ? e.p : e.q]++); if (!out.every((x) => x === 2)) throw new Error('the draw is not read back'); }
const inside = (w) => P[w][2] > c - 0.01 && P[w][2] < (nz - 1) * c - 0.01, nIn = P.filter((_, w) => inside(w)).length;
say(`${name}: ice VI's hydrogens, ${n} waters, ${nIn} inside, a ${a} c ${c}, ${na} x ${na} x ${nz}, base ${base}, draws ${from} to ${to}`);
for (let q = from; q <= to; q++) {
  const dir = Uint8Array.from(first), u = rng(1000 * base + q); let turned = 0, tries = 0;
  while (turned < per * n && tries < 400 * n) { tries++; const path = [], seen = new Map(); let x = Math.floor(u() * n), ok = inside(x);
    while (ok && !seen.has(x)) { seen.set(x, path.length); const e = of[x].filter((k) => (E[k].p === x) === !!dir[k])[Math.floor(u() * 2)]; path.push(e); x = E[e].p === x ? E[e].q : E[e].p; ok = inside(x); }
    if (!ok) continue; const loop = path.slice(seen.get(x)); for (const e of loop) dir[e] ^= 1; turned += loop.length; }
  const r = new Float64Array(9 * n);
  for (let w = 0; w < n; w++) { const [p, s] = of[w].filter((k) => (E[k].p === w) === !!dir[k]).map((k) => way[k].map((x) => (E[k].p === w ? x : -x))), up = unit(p.map((x, y) => x + s[y])), over = unit(p.map((x, y) => x - s[y]));
    r.set(P[w], 9 * w); [1, -1].forEach((sg, h) => P[w].forEach((x, y) => { r[9 * w + 3 + 3 * h + y] = x + OH * (Math.cos(HALF) * up[y] + sg * Math.sin(HALF) * over[y]); })); }
  const z = P.map((p) => p[2]), m = laid(r, side, [Math.min(...z) - 0.5, Math.max(...z) + 0.5]), { X } = m;
  const run = (t, k, th, dt) => { S.need(X.o_beat(dt, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, k, th); X.k_hold(0); S.need(X.k_steps(Math.round(t / dt)) === 0, 'k_steps', m); };
  for (const [t, k, th] of [[0.05, 50, 0.02], [0.08, 200, 0.03], [0.12, 60, 0.03], [0.1, 10, 0.02], [0.06, 1, 0.01]]) run(t, k, th, 0.001);
  say(`${q} ${(energy(m) * n).toFixed(4)} ${dir.reduce((s, x, k) => s + (x ^ first[k]), 0)}`);
}
say('ended');
