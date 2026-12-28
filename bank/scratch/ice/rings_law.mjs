// on trial: law 7's turning spring of a water of ice at rest by rings of neighbours and by the count of waters in a term
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as I from './ice9.mjs';
import { moved } from './spring.mjs';
const here = dirname(fileURLToPath(import.meta.url)), K = resolve(here, '..', '..'), json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const { head } = json(join(K, 'map5s.json')), f = json(join(here, 'frames', 'rest.json')).frames[0], near = I.bondsOf(f);
const G = await import(join(K, 'grow5s.mjs')), GZ = await import(join(K, 'grow5z.mjs')), S = await import(join(K, 'scripts5s.mjs'));
const mod = new WebAssembly.Module(readFileSync(join(K, 'kernel_s5s.wasm'))), law = G.opened(mod);
const five = G.lay(G.opened(mod), 7, S.OFF.waves), kept = five.u8.slice(0, S.REGIONS.find(([n]) => n === 'SROOM5')[1]);
const whole = (ws) => { five.u8.set(kept); GZ.layWaters(five, ws.map((v) => v.map((x) => x * I.BOHR)));
  const flat = Float64Array.from(ws.flat().map((x) => x * I.BOHR)); five.u8.set(new Uint8Array(flat.buffer), S.R5);
  return G.passAt(five).X.m_e_pot() - five.X.j_sheet(); };
const RAD = Math.PI / 180, H = 12;
const far = Number(process.argv[2] ?? 8.0), list = (process.argv[3] ?? '0,1,2,3,4').split(',').map(Number);
const { waters } = json(join(here, 'spring.json'));
for (const w of list) {
  const i = waters[w].i, first = near[i], second = I.secondsOf(near, i), n = f.r.length / 9;
  // every water within `far` angstrom, each at its nearest image
  const O = (q) => [0, 1, 2].map((x) => f.r[9 * q + x]), all = [];
  for (let q = 0; q < n; q++) { if (q === i) continue; const d = O(q).map((x, a) => x - O(i)[a]);
    const by = [-f.side * Math.round(d[0] / f.side), -f.side * Math.round(d[1] / f.side), 0]; const R = Math.hypot(...d.map((x, a) => x + by[a]));
    if (R < far) all.push({ q, by, R }); }
  const key = (b) => b.q + ',' + b.by.map((x) => Math.round(x)).join(), one = new Set(first.map(key)), two = new Set(second.map(key));
  const place = (l) => { const x = I.placeOf(head, f, [{ q: i, by: [0, 0, 0] }, ...l]); return Array.from({ length: l.length + 1 }, (_, k) => x.slice(9 * k, 9 * k + 9)); };
  const A = place(first), B = place([...first, ...second]), C = place([...first, ...second, ...all.filter((b) => !one.has(key(b)) && !two.has(key(b)))]);
  const curve = (fn, c) => ['x', 'y', 'z'].map((ax) => (fn(moved(c, ax, { turn: H })) + fn(moved(c, ax, { turn: -H })) - 2 * fn(c)) / (H * RAD) ** 2);
  const say = (name, v) => console.log(`water ${w} ${name.padEnd(46)} ${v.map((x) => x.toFixed(1).padStart(7)).join(' ')}`);
  const c0 = A[0], W = (S0) => curve((c) => whole([c, ...S0.slice(1)]), c0);
  const a = W(A), b = W(B), c = W(C); say('law whole, the four', a); say(`law whole, the four and ${second.length} second`, b); say(`law whole, ${C.length - 1} within ${far} A`, c);
  const pairs = (S0) => curve((x) => I.lawOf(1) * G.pairsBy(law, S0.map((y) => ({ c: [...x, ...y] }))).reduce((p, q) => p + q, 0), c0);
  say('pairs with the four', pairs(B.slice(1, 5))); say('pairs with the second ring', pairs(B.slice(5))); say('pairs farther', pairs(C.slice(B.length)));
  const thirds = (T) => (T.length ? curve((x) => { const p = T.map(([u, v]) => ({ c: [...x, ...u, ...v] })); return I.lawOf(1) * G.thirdsBy(law, p).reduce((q, r) => q + r, 0) + p.reduce((q, r) => q + I.KJ * I.farOf(head, r.c), 0); }, c0) : [0, 0, 0]);
  const F = B.slice(1, 5), S2 = B.slice(5), over = second.map((s) => first.findIndex((x) => x.q === s.over)), T1 = [], T2 = [], T3 = [], T4 = [];
  F.forEach((u, p) => F.slice(p + 1).forEach((v) => T1.push([u, v])));
  S2.forEach((v, k) => F.forEach((u, p) => (over[k] === p ? T2 : T3).push([u, v]))); S2.forEach((u, p) => S2.slice(p + 1).forEach((v) => T4.push([u, v])));
  say('triples: two of the four', thirds(T1)); say('triples: a bonded chain 0-a-b', thirds(T2)); say('triples: one of the four, another\'s second', thirds(T3)); say('triples: two of the second ring', thirds(T4));
}
