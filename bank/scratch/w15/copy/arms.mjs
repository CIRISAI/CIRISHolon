// What the moved rest does to the arms' words on law 7's own kept places (on trial, outside the tree):
//   node arms.mjs OUT.jsonl FILE.json:NAME ...     every frame of each file, a line a frame
//   node arms.mjs --read OUT.jsonl                 the three densities, the slope in ln rho, the density at one pressure
// Two records of kernel_s4r.wasm in instances: the one that stands, and the one formed again with the lone water's
// rest moved by the inner electrons and the light (form4r.mjs). On each: P1, what a water's arms answer to each
// neighbour alone, to 14 bohr; W3, to each two less each alone; R3, what is left of all at once (not in law 7);
// O, the three's own word, a third of each triple whose middle side is under 4.6 angstrom; kJ/mol a molecule of the
// middle half. The law holds P1 in its pairs and W3 + O in its triples.
import { readFileSync, appendFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel/', KJ = 2625.4996394799, B = 0.529177210903;
const RUNS = '/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15/runs';
const args = process.argv.slice(2), KEYS = ['P1', 'W3', 'R3', 'O'];
const sum = (v) => v.reduce((s, x) => s + x, 0), mean = (v) => sum(v) / v.length;
if (args[0] === '--read') {
  const lines = readFileSync(args[1], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  const RHO = { zero: 1.0153, slab: 1.0066, hi: 1.0778 }, N = (1.0119 / 18.015) * 1000, KT = 2330.0;
  // blocks: a box's frames in four runs of four, the thin slab's eight walks; at least three stand at each density
  const blocks = (nm) => {
    const a = lines.filter((l) => l.name.startsWith(nm));
    if (nm === 'slab') return [...new Set(a.map((l) => l.name))].sort().map((s) => a.filter((l) => l.name === s));
    const n = Math.max(1, Math.floor(a.length / 4));
    return Array.from({ length: Math.floor(a.length / n) }, (_, i) => a.slice(i * n, (i + 1) * n));
  };
  const VALUES = { 'P1 as it stands': (l) => l.s.P1, 'W3 + O as it stands': (l) => l.s.W3 + l.s.O,
    'P1, the change': (l) => l.b.P1 - l.s.P1, 'W3, the change': (l) => l.b.W3 - l.s.W3,
    'R3, the change': (l) => l.b.R3 - l.s.R3, 'O, the change': (l) => l.b.O - l.s.O,
    'what the law holds, the change': (l) => (l.b.P1 - l.s.P1) + (l.b.W3 - l.s.W3) + (l.b.O - l.s.O) };
  const out = {};
  for (const [what, f] of Object.entries(VALUES)) {
    const at = Object.keys(RHO).map((nm) => {
      const b = blocks(nm).map((list) => mean(list.map(f))), m = mean(b);
      return { nm, x: Math.log(RHO[nm]), y: m, s: Math.sqrt(sum(b.map((v) => (v - m) ** 2)) / (b.length - 1) / b.length),
        blocks: b.length };
    });
    // a density whose blocks are all alike has no error of its own: it takes a floor, so its weight stays a number
    const w = at.map((p) => 1 / (Math.max(p.s, 1e-7) ** 2)), sw = sum(w), xm = sum(at.map((p, i) => w[i] * p.x)) / sw;
    const sx = sum(at.map((p, i) => w[i] * ((p.x - xm) ** 2))), d = sum(at.map((p, i) => w[i] * (p.x - xm) * p.y)) / sx;
    const e = 1 / Math.sqrt(sx);
    out[what] = { at, slope: d, error: e, density: (-100 * N * d) / KT, densityError: (100 * N * e) / KT };
    console.log(`${what.padEnd(31)} ${at.map((p) => `${p.nm} ${p.y.toFixed(4)} +- ${p.s.toFixed(4)} (${p.blocks})`)
      .join('; ')} kJ/mol a molecule; slope ${d.toFixed(4)} +- ${e.toFixed(4)} kJ/mol; the density at one pressure `
      + `${out[what].density.toFixed(3)} +- ${out[what].densityError.toFixed(3)} %`);
  }
  if (args[2]) { const { writeFileSync } = await import('node:fs'); writeFileSync(args[2], `${JSON.stringify(out)}\n`); }
  process.exit(0);
}
const { R, standing, formedAt } = await import('./form4r.mjs');
const I = await import(`${K}scripts4i.mjs`), { rests } = await import(`${K}run4i.mjs`);
const moved = rests({ dir: RUNS, kernel: I.KERNEL }, false), [arm, angle] = moved.record.both;
const head = JSON.parse(readFileSync(`${K}map5s.json`, 'utf8')).head, ARM = head.arm, SIN = head.sin, COS = head.cos;
const both = [standing(), formedAt([arm, arm, angle]).m], out = args[0];
const unit = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
const cpu = () => { const c = process.cpuUsage(); return (c.user + c.system) / 1e6; };
for (const one of args.slice(1)) {
  const [file, name] = one.split(':'), frames = JSON.parse(readFileSync(file, 'utf8'));
  frames.forEach((f, q) => {
    const t0 = cpu(), L = f.side, n = f.r.length / 9, w = Array.from({ length: n }, (_, i) => {
      const r = f.r.slice(9 * i, (9 * i) + 9), O = r.slice(0, 3), a = unit([0, 1, 2].map((k) => r[3 + k] - O[k]));
      const b = unit([0, 1, 2].map((k) => r[6 + k] - O[k])), z = unit(a.map((x, k) => x + b[k]));
      const x = unit(a.map((v, k) => v - b[k]));
      return { O: O.map((v) => v / B), a: z.map((v, k) => ARM * ((COS * v) + (SIN * x[k]))),
        b: z.map((v, k) => ARM * ((COS * v) - (SIN * x[k]))) };
    });
    const zs = w.map((v) => v.O[2]).sort((a, b) => a - b), lo = zs[Math.floor(n / 4)], hi = zs[Math.floor((3 * n) / 4)];
    const mid = w.map((v, i) => i).filter((i) => w[i].O[2] >= lo && w[i].O[2] < hi), S = L / B;
    const row = (i, js) => { const A = w[i], x = [0, 0, 0, ...A.a, ...A.b];
      for (const { j, d } of js) x.push(...d, ...d.map((v, k) => v + w[j].a[k]), ...d.map((v, k) => v + w[j].b[k]));
      return x; };
    const near = mid.map((i) => { const l = [];
      for (let j = 0; j < n; j++) { if (j === i) continue;
        const d = [0, 1, 2].map((k) => w[j].O[k] - w[i].O[k]);
        d[0] -= S * Math.round(d[0] / S); d[1] -= S * Math.round(d[1] / S);
        const r = Math.hypot(...d); if (r < 14) l.push({ j, d, r }); }
      return l.sort((a, b) => a.r - b.r); });
    const list = mid.flatMap((i, u) => near[u].map((v) => ({ u, v, x: row(i, [v]) }))), cut = 4.6 / B, tr = [];
    mid.forEach((i, u) => { const l = near[u];
      for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) {
        const c = Math.hypot(...[0, 1, 2].map((k) => l[a].d[k] - l[b].d[k])), s = [l[a].r, l[b].r, c].sort((x, y) => x - y);
        if (s[1] < cut) tr.push(row(i, [l[a], l[b]])); } });
    const read = (m) => {
      const { X } = m, pull = mid.map(() => []), ans = (v) => X.r_answer(...v), zero = ans([0, 0, 0, 0, 0, 0]);
      for (let s = 0; s < list.length; s += 2048) { const part = list.slice(s, s + 2048); R.layRows(m, part);
        part.forEach((p, k) => { const A = X.r_pull(k, 0, 0);
          pull[p.u].push({ r: p.v.r, A, v: [0, 1, 2, 3, 4, 5].map((t) => X.r_said(t)) }); }); }
      const add = (l) => l.reduce((s, p) => s.map((x, k) => x + p.v[k]), [0, 0, 0, 0, 0, 0]);
      let P1 = 0, W3 = 0, R3 = 0, O = 0;
      for (const l of pull) {
        const e = l.filter((p) => p.r < 5.2 / B), far = l.filter((p) => p.r >= 5.2 / B), g = [...e, { A: 0, v: add(far) }];
        g[g.length - 1].A = ans(g[g.length - 1].v);
        const alone = g.reduce((s, p) => s + (p.A - zero), 0);
        let two = 0;
        for (let a = 0; a < g.length; a++) for (let b = a + 1; b < g.length; b++) {
          two += (ans(g[a].v.map((x, k) => x + g[b].v[k])) - zero) - (g[a].A - zero) - (g[b].A - zero); }
        const all = ans(add(g)) - zero;
        P1 += alone; W3 += two; R3 += all - alone - two;
      }
      for (let s = 0; s < tr.length; s += 2048) { const part = tr.slice(s, s + 2048).map((x) => ({ x }));
        R.layRows(m, part);
        for (let k = 0; k < part.length; k++) O += X.r_third(k) / 3; }
      const per = (x) => (KJ * x) / mid.length;
      return { P1: per(P1), W3: per(W3), R3: per(R3), O: per(O), zero: KJ * zero };
    };
    const [s, b] = both.map(read), o = { name, q, rho: f.rho, mid: mid.length, pairs: list.length, triples: tr.length, s, b,
      cpu: cpu() - t0 };
    appendFileSync(out, `${JSON.stringify(o)}\n`);
    console.log(`${name} ${q}: rho ${f.rho.toFixed(4)}; ${KEYS.map((k) => `${k} ${s[k].toFixed(4)} and ${(b[k] - s[k])
      .toFixed(4)}`).join('; ')}; the answer to no pull ${s.zero.toFixed(4)} and ${b.zero.toFixed(4)}; ${o.cpu.toFixed(1)} s`);
  });
}
