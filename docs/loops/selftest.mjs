// selftest.mjs: the loops page's numbers, from the page's own math module, against numbers the record holds.
// Run: node docs/loops/selftest.mjs   (writes nothing; its output is committed as selftest.out)
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const L = require('./loops-math.js');
const { PI } = L;

let red = 0;
const line = (ok, text) => { if (!ok) red++; console.log(`${ok ? 'ok ' : 'RED'}  ${text}`); };
const f = (x, d = 6) => Number(x).toFixed(d);

// 1. K_b = 0 at the origin and nowhere else on a grid (CompoundKeep.Kb_zero_iff), colour axis.
{
  const N = 24; let minOff = Infinity, at = null;
  for (const lam of [1, 0.5, 0.1]) {
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) {
      if (i === 0 && j === 0 && l === 0) continue;
      const k = [i, j, l].map((m) => -PI + 2 * PI * ((m + N / 2) % N) / N);
      const v = L.Kb(lam, k, L.COLOUR);
      if (v < minOff) { minOff = v; at = [lam, k.map((x) => f(x / PI, 3))]; }
    }
  }
  const k0 = L.Kb(1, [0, 0, 0], L.COLOUR);
  line(k0 === 0 && minOff > 0, `K_b at the origin = ${k0}; smallest K_b off the origin on the 24^3 grid at lam 1, 0.5, 0.1 = ${minOff.toExponential(4)} (lam ${at[0]}, k/pi ${at[1]})`);
}

// 2. G at a corner and the first-order mass there (CompoundKeep.first_order_exceeds_one: G(pi,pi,pi)/3 = 8).
{
  const g = L.G([PI, PI, PI]), g1 = L.G([PI, 0, 0]), g2 = L.G([PI, PI, 0]);
  line(Math.abs(g / 3 - 8) < 1e-12 && Math.abs(g1 / 3 - 8 / 3) < 1e-12 && Math.abs(g2 / 3 - 16 / 3) < 1e-12,
    `G(pi,pi,pi) = ${f(g, 12)}, first-order mass G/3 = ${f(g / 3, 12)} (record 8); G/3 at (pi,0,0) = ${f(g1 / 3, 9)} (8/3), at (pi,pi,0) = ${f(g2 / 3, 9)} (16/3)`);
  // ReadLeak.beat_leak: the fifteen colour-axis leaks add to G/3.
  let worst = 0;
  for (let t = 0; t < 200; t++) {
    const k = [0, 1, 2].map((a) => Math.sin(1.7 * t + a * 2.1) * PI);
    const s = L.SUBS.reduce((acc, sub) => acc + L.leakColour(k, sub), 0);
    worst = Math.max(worst, Math.abs(s - L.G(k) / 3));
  }
  line(worst < 1e-13, `ReadLeak.beat_leak: sum of the fifteen leaks minus G/3, worst of 200 = ${worst.toExponential(2)}`);
}

// 3. The four-band gap's floor 0.11104 at full strength near (pi/2)^3 (SPEC_LANDSCAPE G-LS5).
function nelderMead(fn, x0, step, tol) {
  const n = x0.length; let S = [x0.slice()];
  for (let i = 0; i < n; i++) { const x = x0.slice(); x[i] += step; S.push(x); }
  let F = S.map(fn);
  for (let it = 0; it < 20000; it++) {
    const idx = F.map((v, i) => i).sort((a, b) => F[a] - F[b]); S = idx.map((i) => S[i]); F = idx.map((i) => F[i]);
    let size = 0; for (let i = 1; i <= n; i++) size = Math.max(size, Math.hypot(...S[i].map((v, j) => v - S[0][j])));
    if (size < tol) break;
    const c = Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) c[j] += S[i][j] / n;
    const xr = c.map((v, j) => v + (v - S[n][j])), fr = fn(xr);
    if (fr < F[0]) { const xe = c.map((v, j) => v + 2 * (v - S[n][j])), fe = fn(xe); if (fe < fr) { S[n] = xe; F[n] = fe; } else { S[n] = xr; F[n] = fr; } }
    else if (fr < F[n - 1]) { S[n] = xr; F[n] = fr; }
    else { const xc = c.map((v, j) => v + 0.5 * (S[n][j] - v)), fc = fn(xc);
      if (fc < F[n]) { S[n] = xc; F[n] = fc; } else { for (let i = 1; i <= n; i++) { S[i] = S[i].map((v, j) => S[0][j] + 0.5 * (v - S[0][j])); F[i] = fn(S[i]); } } }
  }
  return { x: S[0], f: F[0] };
}
{
  const neg = [], pos = [];
  for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
    const r = nelderMead((k) => L.fourBand(1, k).g, [0.52 * PI * sx, 0.52 * PI * sy, 0.52 * PI * sz], 0.05, 1e-12);
    const corner = [sx, sy, sz].map((s) => s * PI / 2);
    const dist = Math.hypot(...r.x.map((v, i) => v - corner[i]));
    (sx * sy * sz < 0 ? neg : pos).push({ g: r.f, dist });
  }
  const ok = neg.every((m) => Math.abs(m.g - 0.11104) < 1e-4) && pos.every((m) => Math.abs(m.g - 0.11178) < 1e-4)
    && neg.concat(pos).every((m) => Math.abs(m.dist - 0.107) < 0.01);
  line(ok, `four-band floor at lam 1: negative-product minima ${neg.map((m) => f(m.g, 5)).join(' ')} (record 0.11104), positive ${pos.map((m) => f(m.g, 5)).join(' ')} (record 0.11178); distance from (pi/2)^3 ${f(Math.min(...neg.concat(pos).map((m) => m.dist)), 4)} to ${f(Math.max(...neg.concat(pos).map((m) => m.dist)), 4)} (record 0.107 +- 0.01)`);
}

// 4. The closings (NoLogAtOne.closings): at lam = j pi / M_o the orbit's node has four-band gap 0.
{
  const M9 = L.ORBIT_M[9];
  const closings = [
    { lam: PI / 8, o: 5, name: 'pi/8' }, { lam: PI / M9, o: 9, name: 'pi/M9', record: 0.397241 },
    { lam: PI / 6, o: 6, name: 'pi/6' }, { lam: PI / 6, o: 7, name: 'pi/6' }, { lam: 3 * PI / 16, o: 4, name: '3pi/16' },
    { lam: PI / 4, o: 5, name: 'pi/4' }, { lam: 2 * PI / M9, o: 9, name: '2pi/M9', record: 0.794481 },
  ];
  for (const c of closings) {
    const g = L.fourBand(c.lam, L.ORBIT_REP[c.o]).g;
    const gOff = Math.min(L.fourBand(c.lam - 1e-3, L.ORBIT_REP[c.o]).g, L.fourBand(c.lam + 1e-3, L.ORBIT_REP[c.o]).g);
    const recOk = c.record === undefined || Math.abs(c.lam - c.record) < 5e-7;
    line(g < 1e-9 && gOff > 1e-4 && recOk, `closing ${c.name} = ${f(c.lam, 6)}${c.record ? ` (record ${c.record})` : ''}: orbit ${c.o} node gap ${g.toExponential(2)}, at +-1e-3 ${gOff.toExponential(2)}`);
  }
  const G9 = L.G(L.ORBIT_REP[9]) / 3, G8 = L.G(L.ORBIT_REP[8]) / 3;
  line(Math.abs(G9 - M9) < 1e-12 && Math.abs(G8 - L.ORBIT_M[8]) < 1e-12, `NoLogAtOne.orbitM_eq at the theta orbits: G/3 = ${f(G8, 9)}, ${f(G9, 9)}`);
}

// 5. Step 9's two shares (NuStep9.fast_share, third_share), both members.
{
  const a = 1 / (3 + Math.cos(PI / 8)), b = (6 - Math.sqrt(2)) / 17;
  for (const s of [1, -1]) {
    const sf = L.share([0, s * PI / 8, 0], 5), st = L.share([PI / 4, s * PI / 4, 0], 5);
    line(Math.abs(sf - a) < 1e-14 && Math.abs(st - b) < 1e-14,
      `step 9, member ${s > 0 ? 'with' : 'against'} the read: fast row share ${f(sf, 6)} (1/(3+cos pi/8) = ${f(a, 6)}), period-3-or-6 row ${f(st, 6)} ((6-sqrt2)/17 = ${f(b, 6)})`);
  }
}

// 6. The group of three holds 1/3 and 2/3 (StraightLine.orbitShare_five, orbitShare_ten); a lone word does not.
{
  let worst = 0, lone = [];
  for (let t = 0; t < 500; t++) {
    const k = [0, 1, 2].map((a) => Math.sin(0.9 * t + a * 1.3 + 0.2) * PI);
    if (L.Phi(k) < 1e-6) continue;
    worst = Math.max(worst, Math.abs(L.orbitShare(k, 5) - 1 / 3), Math.abs(L.orbitShare(k, 10) - 2 / 3), Math.abs(L.orbitShare(k, 15) - 1));
    if (t < 3) lone.push(f(L.share(k, 5), 4));
  }
  line(worst < 1e-14, `group of three at 500 momenta: |share - 1/3|, |share - 2/3|, |share - 1| worst ${worst.toExponential(2)}; three lone words read ${lone.join(', ')}`);
}

// 7. Speeds (StraightLine Step 8): period 3 or 6 at sqrt(2/3) = 0.816497; axis waves at 1.
{
  const s3 = L.speed([PI / 4, 3 * PI / 4, 0]), s6 = L.speed([PI / 4, PI / 4, 0]);
  const s8 = L.speed([PI / 4, 0, 0]), s16 = L.speed([PI / 8, 0, 0]), s32 = L.speed([PI / 16, 0, 0]);
  line(Math.abs(s3 - 0.816497) < 5e-7 && Math.abs(s6 - 0.816497) < 5e-7 && [s8, s16, s32].every((v) => Math.abs(v - 1) < 1e-12),
    `speeds on the frame: period 3 ${f(s3)}, period 6 ${f(s6)} (record 0.816497); periods 8, 16, 32: ${f(s8, 9)}, ${f(s16, 9)}, ${f(s32, 9)} (light's 1)`);
  // a finite difference of the phase against vel (vel_is_slope)
  const k = [0.7, 0.4, 1.1], h = 1e-6;
  const fd = [0, 1, 2].map((a) => { const kp = k.slice(), km = k.slice(); kp[a] += h; km[a] -= h; return (L.phase(kp) - L.phase(km)) / (2 * h); });
  const c = k.map(Math.cos);
  const an = [L.vel(k[0], c[1] * c[2]), L.vel(k[1], c[0] * c[2]), L.vel(k[2], c[0] * c[1])];
  const w = Math.max(...fd.map((v, i) => Math.abs(v - an[i])));
  line(w < 1e-8, `vel_is_slope: finite difference of the phase against vel, worst ${w.toExponential(2)}`);
}

// 8. The mirror's equal chords (NuStep9.mirror_share) and chord^2/4 = leak (ClosedGroup.lossChance_eq, colour_loss_is_leak).
{
  const ks = [[0, PI / 8, 0], [PI / 4, PI / 4, 0], [PI / 2, 0.6, PI / 2], [0.3, 1.1, -0.7], [2.0, -0.4, 0.9]];
  let worstMirror = 0, worstLeak = 0, aloneDiff = 0;
  for (const k of ks) {
    const km = [k[0], -k[1], k[2]];
    for (const n of [L.COLOUR, L.MIDDLE]) {
      const opt = { n, e: 0, withRead: true, lam: 1 };
      // with the read at full strength every hop starts at the read's axis (the read returns it there)
      const p = L.path(k, n, L.SUBS, opt), q = L.path(km, n, L.SUBS, opt);
      p.hops.forEach((h, i) => {
        const unitFrom = h.from.map((x) => x / L.norm(h.from));
        const c = L.norm(L.turnAbout(h.axis, h.phi, unitFrom).map((x, j) => x - unitFrom[j]));
        const cm = L.norm(L.turnAbout(q.hops[i].axis, q.hops[i].phi, unitFrom).map((x, j) => x - unitFrom[j]));
        worstMirror = Math.max(worstMirror, Math.abs(c - cm));
        worstLeak = Math.max(worstLeak, Math.abs(c * c / 4 - L.lossChance(n, h.axis, h.phi)));
        if (n === L.COLOUR) worstLeak = Math.max(worstLeak, Math.abs(c * c / 4 - L.leakColour(k, L.SUBS[i])));
      });
      const pa = L.path(k, n, L.SUBS, { n }), qa = L.path(km, n, L.SUBS, { n });
      pa.hops.forEach((h, i) => { aloneDiff = Math.max(aloneDiff, Math.abs(h.chord - qa.hops[i].chord)); });
    }
  }
  line(worstMirror < 1e-14 && worstLeak < 1e-14, `mirror, read on at full strength: chords of a pattern and its mirror differ by at most ${worstMirror.toExponential(2)}; chord^2/4 against lossChance and ReadLeak.leak, worst ${worstLeak.toExponential(2)}`);
  console.log(`     (walking alone, the chords of a pattern and its mirror differ by up to ${f(aloneDiff, 4)}: equal chords hold where every hop starts at the read's axis)`);
}

// 9. The census of returns (Periods.periods_32): each census pattern's return, one frame repeated and frames turned.
{
  for (const c of L.CENSUS) {
    const r = L.returns(c.k, 'repeat', 64), t = L.returns(c.k, 'turn', 192);
    const arrowExpected = c.P % 2 === 0 ? c.P / 2 : c.P;
    line(r.wave === c.P && r.arrow === arrowExpected,
      `census period ${c.P} at k/pi = (${c.k.map((x) => f(x / PI, 4)).join(', ')}): one frame repeated, the wave is back at frame ${r.wave}, the arrow at frame ${r.arrow}; frames turned: wave ${t.wave ?? 'not within 192'}, arrow ${t.arrow ?? 'not within 192'}`);
  }
}

// 10. Two reads overlap by a third (EndToEnd.two_reads); K_b turns with the axes (CompoundKeep.Kb_turn).
{
  const ov = L.dot(L.COLOUR, L.MIDDLE) ** 2;
  let w = 0;
  for (let t = 0; t < 100; t++) { const k = [Math.sin(t), Math.cos(2 * t) * 2, Math.sin(3 * t + 1) * 3]; w = Math.max(w, Math.abs(L.Kb(0.7, [k[1], k[2], k[0]]) - L.Kb(0.7, k))); }
  line(Math.abs(ov - 1 / 3) < 1e-15 && w < 1e-15, `(colour . middle)^2 = ${f(ov, 15)} (two_reads: 1/3); K_b(T k) - K_b(k) worst ${w.toExponential(2)} (Kb_turn)`);
}

// 11. PairLine against the referee's L3 (conformance/unify/hand2_runs/one_line_pointwise.txt):
// at h = 0.01, turn 1.5 h G at the 35 nodes' G, n = (sin pi/3, 0, cos pi/3), keep exp(-h): lasts 0.3393/h to 0.3867/h.
{
  const h = 0.01, d = 0.015, n = [Math.sin(PI / 3), 0, Math.cos(PI / 3)];
  const gs = [3.5, 4.858, 7.5, 8.0, 16.0, 18.0, 23.73, 24.0].map((g) => L.lineSum(n, Math.exp(-h), d * g) * h);
  const lo = Math.min(...gs), hi = Math.max(...gs);
  // and the sum against the iterated weights
  const ws = L.lineWeights(n, Math.exp(-h), d * 8, 20000).reduce((a, b) => a + b, 0) * h;
  line(Math.abs(lo - 0.3393) < 5e-5 && Math.abs(hi - 0.3867) < 5e-5 && Math.abs(ws - L.lineSum(n, Math.exp(-h), d * 8) * h) < 1e-9,
    `PairLine c(t) = n . M^t n summed: a line at the 35 nodes' turns lasts ${f(lo, 4)}/h to ${f(hi, 4)}/h beats (referee L3: 0.3393/h to 0.3867/h)`);
}

// 12. The patch (drawn from the path; no theorem on the record names it): the function on a small circle, then the rows.
{
  const al = 0.4, c = [];
  for (let i = 0; i < 400; i++) { const u = 2 * PI * i / 400; c.push([Math.sin(al) * Math.cos(u), Math.sin(al) * Math.sin(u), Math.cos(al)]); }
  const A = L.solidAngle(c), want = 2 * PI * (1 - Math.cos(al));
  line(Math.abs(A - want) < 1e-4, `solid angle of a circle 0.4 from the pole: ${f(A, 6)} against 2 pi (1 - cos 0.4) = ${f(want, 6)}`);
  const pts = (p) => { const o = [p.hops[0].from]; for (const h of p.hops) for (let j = 1; j < h.arc.length; j++) o.push(h.arc[j]); return o; };
  for (const [nm, k] of [['fast row (0, pi/8, 0)', [0, PI / 8, 0]], ['period-3-or-6 row (pi/4, pi/4, 0)', [PI / 4, PI / 4, 0]], ['rest row (pi/2, 0.3, pi/2)', [PI / 2, 0.3, PI / 2]]]) {
    for (const [an, n] of [['colour corner', L.COLOUR], ['middle axis', L.MIDDLE]]) {
      const p = L.path(k, n, L.SUBS, { n }), q = L.path([k[0], -k[1], k[2]], n, L.SUBS, { n });
      console.log(`     drawn: one beat walking alone from the ${an}, ${nm}: patch ${f(L.solidAngle(pts(p)), 4)}, its mirror ${f(L.solidAngle(pts(q)), 4)}`);
    }
  }
}

console.log(red === 0 ? 'ALL OK' : `${red} RED`);
process.exit(red === 0 ? 0 : 1);
