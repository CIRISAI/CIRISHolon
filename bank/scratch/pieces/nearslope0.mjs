// the slopes of the law's own third with a water's arm and angle, for the solved triples of mech.json: node nearslope.mjs [in.json out.json]
// a triple: { near, bend, far, d: per water [arm 1, arm 2, angle] the slope of the near third and of the bending's, kJ/mol a bohr or a radian }
import { readFileSync, writeFileSync } from 'node:fs';
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/', K = `${S0}wt/whole/engine/kernel/`, D = `${S0}tmp/armtwin/`, KJ = 2625.49963948;
const G = await import(`${K}grow5u.mjs`), S = await import(`${K}scripts5u.mjs`), [from, to] = [process.argv[2] ?? `${D}mech.json`, process.argv[3] ?? `${D}nearslope.json`];
const mod = new WebAssembly.Module(readFileSync(`${S0}tmp/whole/fu/kernel_s5u.wasm`)), map = S.readMaps(process.argv[4] ?? `${K}map5u.json`), m = G.start(mod, 6, 0, map), law = G.lawOf ? G.lawOf(m) : S.lawOf(m);
const add = (a, b, s) => a.map((x, k) => x + s * b[k]), sub = (a, b) => a.map((x, k) => x - b[k]), dot = (a, b) => a.reduce((s, x, k) => s + x * b[k], 0), unit = (a) => { const l = Math.sqrt(dot(a, a)); return a.map((x) => x / l); };
const moved = (c, w, k, s) => { const v = c.slice(), o = v.slice(9 * w, 9 * w + 3), P = [3, 6].map((q) => sub(v.slice(9 * w + q, 9 * w + q + 3), o)), L = P.map((p) => Math.sqrt(dot(p, p))), u = P.map(unit);
  if (k < 2) { const h = add(o, u[k], L[k] + s); h.forEach((x, q) => { v[9 * w + 3 + 3 * k + q] = x; }); return v; }
  const z = unit(add(u[0], u[1], 1)), x = unit(sub(u[0], u[1])), half = Math.acos(Math.min(1, dot(u[0], u[1]))) / 2 + s / 2;
  [1, -1].forEach((e, q) => { const h = o.map((p, i) => p + L[q] * (e * Math.sin(half) * x[i] + Math.cos(half) * z[i])); h.forEach((t, i) => { v[9 * w + 3 + 3 * q + i] = t; }); }); return v; };
const rows = JSON.parse(readFileSync(from, 'utf8')), list = Array.isArray(rows) ? rows : rows.rows, d = 0.02;
const out = list.map((r) => { const c = Array.from(r.c).flat(3), p = G.partsOf(law, c); return { near: KJ * p.near, bend: KJ * p.bend, far: KJ * p.far, d: [0, 1, 2].map((w) => (w > 0 ? [[0, 0], [0, 0], [0, 0]] : [0, 1, 2].map((k) => { const [a, b] = [-d, d].map((s) => G.partsOf(law, moved(c, w, k, s))); return ['near', 'bend'].map((q) => KJ * (b[q] - a[q]) / (2 * d)); }))) }; });
writeFileSync(to, JSON.stringify(out)); console.log(out.length, 'triples', JSON.stringify(out[0]).slice(0, 300));
