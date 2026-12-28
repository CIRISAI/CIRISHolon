// The whole two rings at once: a water of ice at rest turned, or stretched, among its four neighbours and their
// twelve, for one solve of all seventeen beside the law's whole answer on them.
// usage: node rings17.mjs draw        springv/rings17.json: two waters of spring.json at three volumes, at rest, at
//                                     turns of 20 degrees, and with an arm or the angle moved as PULLS.md moves them
//        node rings17.mjs law         law 7's energy of the five and of the seventeen at each place, kJ/mol, less the
//                                     arms' words; the slopes and curves that the arms' words hold of the second ring
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as I from './ice9.mjs';
import { moved } from './spring.mjs';
const here = dirname(fileURLToPath(import.meta.url)), K = resolve(here, '..', '..'), json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const H = 0.2265398977419864, HT = 0.2664712974193606, STRAINS = [0.0, -0.03, 0.03], WATERS = [0, 1];
const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
// the central water with an arm longer by a or b bohr and the angle wider by t, the oxygen and the bisector held
function bent(w, a, b, t) {
  const O = w.slice(0, 3), u = unit([3, 4, 5].map((k) => w[k] - O[k - 3])), v = unit([6, 7, 8].map((k) => w[k] - O[k - 6]));
  const z = unit(u.map((x, k) => x + v[k])), d = u.map((x, k) => x - v[k]), on = d.reduce((s, x, k) => s + (x * z[k]), 0), x = unit(d.map((y, k) => y - (on * z[k])));
  const half = (0.5 * Math.acos(u.reduce((s, y, k) => s + (y * v[k]), 0))) + (0.5 * t), r1 = Math.hypot(...[3, 4, 5].map((k) => w[k] - O[k - 3])) + a;
  const r2 = Math.hypot(...[6, 7, 8].map((k) => w[k] - O[k - 6])) + b;
  return [...O, ...O.map((o, k) => o + (r1 * ((Math.sin(half) * x[k]) + (Math.cos(half) * z[k])))), ...O.map((o, k) => o + (r2 * ((Math.cos(half) * z[k]) - (Math.sin(half) * x[k]))))];
}
const MOVES = [['rest', (w) => w], ...['x', 'y', 'z'].flatMap((ax) => [-20, 20].map((t) => [`turn.${ax}.${t}`, (w) => moved(w, ax, { turn: t })])),
  ['arm1.-', (w) => bent(w, -H, 0, 0)], ['arm1.+', (w) => bent(w, H, 0, 0)], ['arm2.-', (w) => bent(w, 0, -H, 0)], ['arm2.+', (w) => bent(w, 0, H, 0)],
  ['angle.-', (w) => bent(w, 0, 0, -HT)], ['angle.+', (w) => bent(w, 0, 0, HT)]];
if (process.argv[2] === 'draw') {
  const { head } = json(join(K, 'map5s.json')), f = json(join(here, 'frames', 'rest.json')).frames[0], near = I.bondsOf(f), { waters } = json(join(here, 'spring.json')), out = [];
  for (const s of STRAINS) for (const q of WATERS) {
    const { i } = waters[q], x = I.strained(I.placeOf(head, f, [{ q: i, by: [0, 0, 0] }, ...near[i], ...I.secondsOf(near, i)]), s);
    for (const [name, fn] of MOVES) out.push({ id: `w${q}.${s}.${name}`, water: q, strain: s, move: name, x: [...fn(x.slice(0, 9)), ...x.slice(9)].map((v) => +v.toFixed(10)) });
  }
  writeFileSync(join(here, 'springv', 'rings17.json'), `${JSON.stringify({ what: 'rings17.mjs draw: seventeen waters a place, bohr, O H H a water, the moved water first, its four neighbours next', places: out })}\n`);
  console.log(`${out.length} places of ${out[0].x.length / 9} waters`);
} else {
  const { places } = json(join(here, 'springv', 'rings17.json')), G = await import(join(K, 'grow5s.mjs')), GZ = await import(join(K, 'grow5z.mjs')), S = await import(join(K, 'scripts5s.mjs')), R = await import(join(K, 'scripts4r.mjs'));
  const mod = new WebAssembly.Module(readFileSync(join(K, 'kernel_s5s.wasm'))), five = G.lay(G.opened(mod), 7, S.OFF.waves), kept = five.u8.slice(0, S.REGIONS.find(([n]) => n === 'SROOM5')[1]);
  const whole = (ws) => { five.u8.set(kept); GZ.layWaters(five, ws.map((v) => v.map((x) => x * I.BOHR))); const flat = Float64Array.from(ws.flat().map((x) => x * I.BOHR)); five.u8.set(new Uint8Array(flat.buffer), S.R5); return G.passAt(five).X.m_e_pot() - five.X.j_sheet(); };
  const r = R.FRESH(new WebAssembly.Module(readFileSync(join(K, 'kernel_s4r.wasm')))); r.X.m_boot(); r.X.k_reset();
  const out = [];
  for (const p of places) {
    if (!/^(rest|turn)/.test(p.move)) continue;
    const ws = Array.from({ length: 17 }, (_, k) => p.x.slice(9 * k, 9 * k + 9)), sets = (n) => { const two = [], three = []; for (let a = 1; a < n; a++) { two.push({ x: [...ws[0], ...ws[a]] }); for (let b = a + 1; b < n; b++) three.push({ x: [...ws[0], ...ws[a], ...ws[b]] }); } return [two, three]; };
    const arms = (n) => { const [two, three] = sets(n); return [...R.wordsOf(r, two), ...R.wordsOf(r, three)].reduce((a, b) => a + b, 0); };
    out.push({ id: p.id, water: p.water, strain: p.strain, move: p.move, five: whole(ws.slice(0, 5)), all: whole(ws), arms5: arms(5), arms17: arms(17) });
  }
  writeFileSync(join(here, 'springv', 'rings17_law.json'), `${JSON.stringify({ what: 'rings17.mjs law, kJ/mol', rows: out })}\n`);
  const h2 = ((20 * Math.PI) / 180) ** 2, at = (q, s, m) => out.find((o) => o.water === q && o.strain === s && o.move === m);
  console.log('law 7, second slopes, kJ/mol a radian squared: the five whole, the arms\' words in it; what the second ring adds, the arms\' words in that');
  for (const q of WATERS) for (const s of STRAINS) for (const ax of ['x', 'y', 'z']) { const c = [at(q, s, `turn.${ax}.-20`), at(q, s, 'rest'), at(q, s, `turn.${ax}.20`)], b = (f) => (f(c[0]) - 2 * f(c[1]) + f(c[2])) / h2; console.log(`water ${q} ${String(s).padStart(5)} ${ax}  ${b((o) => o.five).toFixed(1).padStart(7)} ${b((o) => o.arms5).toFixed(1).padStart(6)}   ${b((o) => o.all - o.five).toFixed(1).padStart(7)} ${b((o) => o.arms17 - o.arms5).toFixed(1).padStart(6)}`); }
}
