// E2b: over several starts, how well the banked energy of a composite (the kinetic energy its carriage does not
// carry) orders what the reading loses when that composite alone is not taken; and how the loss splits between
// the composite's own molecules and the rest.
// usage: node e2b_price_vs_loss.mjs RULE GUARD
import { fresh, fnv1, pos, vel, mol, composites, meanZ, MASS, oxy, setAfine, snapshot, restore, image } from './lib.mjs';

const RULE = Number(process.argv[2] ?? 1), GUARD = Number(process.argv[3] ?? 0);
const H = 32, READS = [1, 2, 4, 8, 16, 32];
const rest = RULE === 3;
function ranks(a) { const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const r = new Array(a.length); for (let i = 0; i < idx.length;) { let j = i; while (j < idx.length && idx[j][0] === idx[i][0]) j++; const rk = (i + j - 1) / 2; for (let k = i; k < j; k++) r[idx[k][1]] = rk; i = j; } return r; }
function pearson(a, b) { const n = a.length; const ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; } return sab / Math.sqrt(saa * sbb); }
const spearman = (a, b) => pearson(ranks(a), ranks(b));
const med = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length % 2 ? b[(b.length - 1) / 2] : 0.5 * (b[b.length / 2 - 1] + b[b.length / 2]); };

const all = [];
const perStart = [];
for (const W of [4, 16, 28, 40, 52, 64, 76, 88]) {
  const s = fresh();
  s.X.m_boot(); s.X.m_init(1, fnv1);
  if (RULE) s.X.m_set_rule(RULE);
  if (GUARD > 0) s.X.m_set_guard(GUARD);
  s.X.m_set_bath(0, 300.0, 0.5);
  const n = s.X.m_n(), L = s.X.m_side();
  s.X.m_set_focus(0.5 * L, 0.5 * L, meanZ(s));
  for (let f = 0; f < W; f++) { s.X.m_frame(1); s.X.m_drain(); }
  const T0 = snapshot(s);
  const cs = composites(s).filter((c) => c.grp >= 0 || (RULE >= 2 && GUARD > 0));
  const U = [];
  for (let h = 1; h <= H; h++) { s.X.m_frame(1); s.X.m_drain(); U[h] = oxy(s); }
  restore(s, T0);
  const rows = [];
  for (const c of cs) {
    // the price: the kinetic energy the carriage does not carry (kJ/mol), and its oxygen form
    let P = [0, 0, 0], M = 0;
    for (const m of c.members) for (let k = 0; k < 3; k++) { const v = vel(s, 3 * m + k); for (let a = 0; a < 3; a++) P[a] += MASS[k] * v[a]; M += MASS[k]; }
    const vc = rest ? [0, 0, 0] : P.map((p) => p / M);
    let ke = 0, o2 = 0;
    for (const m of c.members) for (let k = 0; k < 3; k++) {
      const v = vel(s, 3 * m + k), d = [v[0] - vc[0], v[1] - vc[1], v[2] - vc[2]];
      const q = (d[0] * d[0] + d[1] * d[1]) + d[2] * d[2];
      ke += ((0.5 * MASS[k]) * q) / 100.0;
      if (k === 0) o2 += q;
    }
    rows.push({ c, g: c.members.length, ke, o2, own: {}, rest: {} });
  }
  for (const r of rows) {
    restore(s, T0);
    for (let m = 0; m < n; m++) setAfine(s, m, 1);
    for (const m of r.c.members) setAfine(s, m, 0);
    s.X.m_use_alloc();
    const inC = new Set(r.c.members);
    for (let h = 1; h <= H; h++) {
      s.X.m_frame(1); s.X.m_drain();
      if (!READS.includes(h)) continue;
      const o = oxy(s);
      let own = 0, rst = 0;
      for (let m = 0; m < n; m++) {
        const dx = o[3 * m] - U[h][3 * m], dy = o[3 * m + 1] - U[h][3 * m + 1], dz = o[3 * m + 2] - U[h][3 * m + 2];
        const q = (dx * dx + dy * dy) + dz * dz;
        if (inC.has(m)) own += q; else rst += q;
      }
      r.own[h] = own; r.rest[h] = rst;
    }
  }
  perStart.push({ W, rows });
  all.push(...rows);
}
console.log(`rule ${RULE} guard ${GUARD}: ${perStart.length} starts (W 4 to 88 by 12), ${all.length} composites, each alone not taken for ${H} frames; the carriage ${rest ? 'at rest' : 'one object'}`);
console.log(`frame | Spearman of the banked energy with the composite's own loss, median over starts (least, most) | the same for the oxygens' form | with g | rest/own, median over composites | (own+rest) against g: exponent`);
for (const h of READS) {
  const rk = perStart.map((p) => spearman(p.rows.map((r) => r.ke), p.rows.map((r) => r.own[h])));
  const ro = perStart.map((p) => spearman(p.rows.map((r) => r.o2), p.rows.map((r) => r.own[h])));
  const rg = perStart.map((p) => spearman(p.rows.map((r) => r.g), p.rows.map((r) => r.own[h])));
  const rt = perStart.map((p) => spearman(p.rows.map((r) => r.ke), p.rows.map((r) => r.own[h] + r.rest[h])));
  const ratio = med(all.filter((r) => r.own[h] > 0).map((r) => r.rest[h] / r.own[h]));
  // exponent: slope of log(total) on log(g) over composites with g >= 2
  const xs = all.filter((r) => r.g >= 2), lx = xs.map((r) => Math.log(r.g)), ly = xs.map((r) => Math.log(r.own[h] + r.rest[h]));
  const mx = lx.reduce((a, b) => a + b, 0) / lx.length, my = ly.reduce((a, b) => a + b, 0) / ly.length;
  let sxy = 0, sxx = 0; for (let i = 0; i < lx.length; i++) { sxy += (lx[i] - mx) * (ly[i] - my); sxx += (lx[i] - mx) ** 2; }
  console.log(`${String(h).padStart(5)} | ${med(rk).toFixed(2)} (${Math.min(...rk).toFixed(2)}, ${Math.max(...rk).toFixed(2)}) | ${med(ro).toFixed(2)} (${Math.min(...ro).toFixed(2)}, ${Math.max(...ro).toFixed(2)}) | ${med(rg).toFixed(2)} | total: ${med(rt).toFixed(2)} | ${ratio.toFixed(3)} | ${(sxy / sxx).toFixed(2)}`);
}
process.exit(0);
