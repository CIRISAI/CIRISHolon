// Second instrument of A5: labelled enumeration, BFS depth on labelled moves, orbit reduction with sqrt(m).
// Usage (from repo root): node conformance/unify/a5_runs/labelled_norm.mjs [--plant] [--compare <file>]
import fs from 'node:fs';

const Q = -1 / 3;
const args = process.argv.slice(2);
const plant = args.includes('--plant');
const ci = args.indexOf('--compare');
const compareFile = ci >= 0 ? args[ci + 1] : null;
const ITERS = 50;

function run(N, L) {
  const n = N - 1, S = L / 2, V = S ** 3;
  const dig = k => [Math.floor(k / (S * S)), Math.floor(k / S) % S, k % S];
  const add = Array.from({ length: V }, (_, a) => Array.from({ length: V }, (_, b) => {
    const x = dig(a), y = dig(b);
    return ((x[0] + y[0]) % S) * S * S + ((x[1] + y[1]) % S) * S + ((x[2] + y[2]) % S);
  }));
  const neg = Array.from({ length: V }, (_, a) => {
    const x = dig(a);
    return ((S - x[0]) % S) * S * S + ((S - x[1]) % S) * S + ((S - x[2]) % S);
  });
  const total = V ** n;
  const enc = c => c.reduce((s, x) => s * V + x, 0);
  const dec = id => { const c = new Array(n); for (let i = n - 1; i >= 0; i--) { c[i] = id % V; id = Math.floor(id / V); } return c; };
  const wTag = (1 + Math.abs(Q)) / V, wPair = Math.abs(Q) / V;
  // moves from labelled id: list of [target id, weight]
  const moves = id => {
    const c = dec(id), out = [];
    for (let i = 0; i < n; i++) for (let k = 0; k < V; k++) if (k !== c[i]) { const d = c.slice(); d[i] = k; out.push([enc(d), wTag]); }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let t = 1; t < V; t++) {
      const d = c.slice(); d[i] = add[c[i]][t]; d[j] = add[c[j]][neg[t]]; out.push([enc(d), wPair]);
    }
    return out;
  };
  const depth = new Int32Array(total).fill(-1);
  depth[0] = 0;
  let frontier = [0], maxd = 0;
  while (frontier.length) {
    const nxt = [];
    for (const id of frontier) for (const [t] of moves(id)) if (depth[t] < 0) { depth[t] = depth[id] + 1; nxt.push(t); }
    if (nxt.length) maxd++;
    frontier = nxt;
  }
  // orbits
  const key = id => dec(id).filter(x => x !== 0).sort((a, b) => a - b).join(',');
  const orbit = new Array(total), m = new Map(), odepth = new Map();
  for (let id = 0; id < total; id++) {
    const k = key(id); orbit[id] = k;
    m.set(k, (m.get(k) || 0) + 1);
    if (odepth.has(k) && odepth.get(k) !== depth[id]) throw new Error(`orbit ${k} depth disagrees`);
    odepth.set(k, depth[id]);
  }
  const layers = Array.from({ length: maxd + 1 }, () => []);
  for (const [k, d] of odepth) layers[d].push(k);
  const cmp = (a, b) => { const x = a === '' ? [] : a.split(',').map(Number), y = b === '' ? [] : b.split(',').map(Number); for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i]; return x.length - y.length; };
  for (const l of layers) l.sort(cmp);
  const orbitsPerLayer = layers.map(l => l.length);
  const recs = [];
  for (let j = 0; j < maxd; j++) {
    const src = layers[j], dst = layers[j + 1];
    const si = new Map(src.map((k, i) => [k, i])), di = new Map(dst.map((k, i) => [k, i]));
    const acc = new Map(); // "d,s" -> sum A
    for (let id = 0; id < total; id++) if (depth[id] === j) {
      for (const [t, w] of moves(id)) if (depth[t] === j + 1) {
        const kk = di.get(orbit[t]) * src.length + si.get(orbit[id]);
        acc.set(kk, (acc.get(kk) || 0) + w);
      }
    }
    const ent = [];
    for (const [kk, a] of acc) {
      const d = Math.floor(kk / src.length), s = kk % src.length;
      ent.push([d, s, a / Math.sqrt(m.get(dst[d]) * m.get(src[s]))]);
    }
    let dropped = -1;
    if (plant && N === 3 && L === 6 && j === 1) {
      dropped = ent.length ? ent[0][0] : -1;
      for (let i = ent.length - 1; i >= 0; i--) if (ent[i][0] === dropped) ent.splice(i, 1);
    }
    const col = new Array(src.length).fill(0), row = new Array(dst.length).fill(0);
    for (const [d, s, v] of ent) { col[s] += v; row[d] += v; }
    // power iteration on M^T M
    const mulM = v => { const r = new Array(dst.length).fill(0); for (const [d, s, x] of ent) r[d] += x * v[s]; return r; };
    const mulMt = u => { const r = new Array(src.length).fill(0); for (const [d, s, x] of ent) r[s] += x * u[d]; return r; };
    const nrm = v => Math.sqrt(v.reduce((a, x) => a + x * x, 0));
    let v = new Array(src.length).fill(1);
    for (let it = 0; it < ITERS; it++) { const w = mulMt(mulM(v)); const nw = nrm(w); if (nw === 0) break; v = w.map(x => x / nw); }
    const lam_lo = nrm(mulM(v)) / nrm(v);
    const g = mulMt(mulM(v));
    let mx = 0;
    for (let i = 0; i < v.length; i++) { if (v[i] > 0) mx = Math.max(mx, g[i] / v[i]); else if (g[i] > 0) mx = Infinity; }
    const rec = { N, L, j, orbitsPerLayer, source: src.map((k, i) => k), dest: dst.filter((_, i) => i !== dropped), col, row: row.filter((_, i) => i !== dropped), lam_lo_j: lam_lo, collatz_hi_j: Math.sqrt(mx) };
    if (dropped >= 0) { rec.dest = dst.filter((_, i) => i !== dropped); }
    recs.push(rec);
  }
  return recs;
}

const all = [];
for (const L of [4, 6]) for (const N of [2, 3, 4]) all.push(...run(N, L));

if (!compareFile) { for (const r of all) console.log(JSON.stringify(r)); }
else {
  const other = JSON.parse(fs.readFileSync(compareFile, 'utf8'));
  const asMap = (names, vals) => {
    if (Array.isArray(vals)) return new Map(names.map((k, i) => [k, vals[i]]));
    return new Map(Object.entries(vals));
  };
  const counts = o => Array.isArray(o) ? o : Object.values(o);
  let bad = 0;
  for (const r of all) {
    const o = other.find(x => x.N === r.N && x.L === r.L && x.j === r.j);
    let why = [];
    if (!o) why.push('missing in dump');
    else {
      const oc = counts(o.orbitsPerLayer), mc = r.orbitsPerLayer;
      if (oc.length !== mc.length || oc.some((x, i) => x !== mc[i])) why.push(`orbit counts ${JSON.stringify(oc)} vs ${JSON.stringify(mc)}`);
      for (const [nm, names, vals, theirNames, theirVals] of [['col', r.source, r.col, o.source, o.col], ['row', r.dest, r.row, o.dest, o.row]]) {
        const a = asMap(names, vals), b = Array.isArray(theirVals) ? asMap(theirNames, theirVals) : asMap([], theirVals);
        if (a.size !== b.size) why.push(`${nm}: ${a.size} orbits vs ${b.size}`);
        let worst = 0;
        for (const [k, v] of a) { if (!b.has(k)) { worst = Infinity; continue; } worst = Math.max(worst, Math.abs(v - b.get(k))); }
        if (!(worst <= 1e-9)) why.push(`${nm}: max diff ${worst}`);
      }
    }
    if (why.length) bad++;
    console.log(`${why.length ? 'RED  ' : 'GREEN'} N=${r.N} L=${r.L} j=${r.j}${why.length ? '  ' + why.join('; ') : ''}`);
  }
  process.exitCode = bad ? 1 : 0;
}
