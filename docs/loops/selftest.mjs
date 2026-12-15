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


// ===== A. The cell: the forward piece's places (StraightLine.frame, hop; ForcedThree: three cells along colour's axis) =====
{
  const P = L.wayPlaces(L.SUBS, L.FWD);
  const want = '000 100 110 112 122 222 232 233 433 434 444 445 545 565 665 666';
  const got = P.map((q) => q.join('')).join(' ');
  line(got === want, `A  forward piece, half-cells: ${got}`);
  let kindsOk = true, reflOk = true, longOk = true;
  for (let f = 0; f < 3; f++) {
    const pts = P.slice(5 * f, 5 * f + 6);
    const ks = pts.map(L.placeKind).join(' > ');
    if (ks !== 'corner > edge middle > face middle > face middle > edge middle > corner') kindsOk = false;
    const c = pts[0].map((x) => x + 1); // the cell's centre
    for (let i = 0; i < 6; i++) if (pts[i].some((x, j) => x - c[j] !== -(pts[5 - i][j] - c[j]))) reflOk = false;
    const mid = pts[2].map((x, j) => (x + pts[3][j]) / 2); if (mid.some((x, j) => x !== c[j])) longOk = false;
  }
  line(kindsOk && reflOk && longOk, `A  each frame: corner, edge middle, face middle, through the centre, face middle, edge middle, corner; second half = first half turned through the centre; cells centred at (1,1,1), (3,3,3), (5,5,5) half-cells`);
}
// ===== B. Down the corner line: the six triangles =====
{
  const P = L.wayPlaces(L.SUBS, L.FWD).map(L.downLine);
  const area = (a, b, c) => ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
  const wedges = []; let ok = true;
  for (let f = 0; f < 3; f++) {
    const Q = P.slice(5 * f, 5 * f + 6);
    const A1 = area(Q[0], Q[1], Q[2]), A2 = area(Q[3], Q[4], Q[5]);
    if (Math.abs(A1 + A2) > 1e-12 || Math.abs(Math.abs(A1) - Math.sqrt(3) / 4) > 1e-12) ok = false;
    for (const [a, b, A] of [[Q[1], Q[2], A1], [Q[3], Q[4], A2]]) {
      const ang = (x) => Math.round(((Math.atan2(x[1], x[0]) * 180 / PI) + 360) % 360);
      const lo = A > 0 ? ang(a) : ang(b);
      wedges.push({ lo, sign: Math.sign(A) });
    }
  }
  wedges.sort((x, y) => x.lo - y.lo);
  const covered = wedges.map((w) => w.lo).join(',') === '0,60,120,180,240,300';
  const alt = wedges.every((w, i) => w.sign === (i % 2 === 0 ? 1 : -1));
  const edge = Math.sqrt(1 - 1 / 3);
  line(ok && covered && alt && Math.abs(edge - 0.816497) < 5e-7,
    `B  each frame: two opposite triangles, signed areas +-${f(Math.sqrt(3) / 4, 6)} (sum 0); the beat: wedges at ${wedges.map((w) => w.lo + (w.sign > 0 ? '+' : '-')).join(' ')}, all six once, alternating; an edge down the line is sqrt(2/3) = ${f(edge, 6)}`);
  // the triangles' hexagon: the forward piece's stops sit at radius one half-cell (scaled), the cell's corners at two
  const r1 = Math.hypot(...L.downLine([1, 0, 0])), r2 = Math.hypot(...L.downLine([2, 0, 0]));
  console.log(`     the six triangles fill the hexagon of the cell's corner eighth (radius ${f(r1, 3)}); the whole cell's outline has radius ${f(r2, 3)}`);
}
// ===== C. Every way: reach, shares after one frame, after one beat =====
{
  const sp = L.spread(L.SUBS);
  const counts = sp.map((m) => m.size).join(' ');
  line(counts === '2 4 8 12 18 24 48 80 100 125 150 180 252 294 343', `C  places reached after each step: ${counts}`);
  const f0 = sp[4]; const cls = {}; let live = 0;
  for (const [key, A] of f0) {
    const w = L.pauliShares(A), tot = w.reduce((a, b) => a + b, 0); if (tot < 1e-24) continue; live++;
    const nm = key.split(',').map((x) => Math.abs(+x) / 2).join('');
    cls[nm] = cls[nm] || { n: 0, w: [0, 0, 0, 0] }; cls[nm].n++; w.forEach((x, i) => cls[nm].w[i] += x);
  }
  const c111 = cls['111'], c011 = cls['011'], c001 = cls['001'];
  const ok0 = live === 14 && c111.n === 8 && c011.n === 4 && c001.n === 2
    && Math.abs(c111.w[0] - 0.125) < 1e-15 && Math.abs(c111.w[1] - 0.125) < 1e-15 && Math.abs(c011.w[2] - 0.25) < 1e-15 && Math.abs(c001.w[3] - 0.5) < 1e-15;
  line(ok0, `C  after frame 0: ${live} of ${f0.size} places hold the thing: 8 corners of a cube two cells wide (together 1/8 unturned + 1/8 turned about x), 4 edge middles (1/4, about y), 2 face middles (1/2, about z)`);
  const b = sp[14]; let liveB = 0, tot = 0;
  for (const [, A] of b) { const w = L.cweight(A); if (w > 1e-24) liveB++; tot += w; }
  const home = L.cweight(b.get('0,0,0'));
  // the ways that come home, and their turns
  let closed = 0; const turns = {}; let R = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let m = 0; m < (1 << 15); m++) {
    const P = L.wayPlaces(L.SUBS, m)[15]; if (P[0] || P[1] || P[2]) continue;
    closed++; let M = L.cI; for (const [a, , sg] of L.wayList(L.SUBS, m)) M = L.cmm(L.proj(a, sg), M); R = L.cadd(R, M);
    const t = L.ctr(M); const e = ((Math.round(Math.atan2(t[1], t[0]) / (PI / 4)) % 8) + 8) % 8; turns[e] = (turns[e] || 0) + 1;
  }
  const Rmax = Math.max(...R.map(Math.abs));
  line(liveB === 336 && b.size === 343 && Math.abs(tot - 1) < 1e-12 && home === 0 && closed === 512 && Rmax < 1e-15
    && turns[1] === 128 && turns[3] === 128 && turns[5] === 128 && turns[7] === 128,
    `C  after one beat: ${liveB} of ${b.size} places, total share ${f(tot, 12)}, share at the start ${home}; ${closed} ways come home, ${turns[1]}/${turns[3]}/${turns[5]}/${turns[7]} at 1/3/5/7 eighths, and they add to ${Rmax.toExponential(1)}`);
}
// ===== D. The six ways: each way a walk on the octahedron (OrderBlind.rot = e^{-i t} P(+a) + e^{i t} P(-a)) =====
{
  const k = [0.7310, -1.2345, 2.0171];
  let U = L.cI; for (const [a, n] of L.SUBS) U = L.cmm(L.stepU(a, n, k), U);
  const sp = L.spread(L.SUBS, k); let S = [0, 0, 0, 0, 0, 0, 0, 0]; for (const [, A] of sp[14]) S = L.cadd(S, A);
  const dSum = Math.max(...U.map((x, i) => Math.abs(x - S[i])));
  const q = L.beatQ(k); // OrderBlind.beat as a quaternion; i, j, k <-> -i sigma_x, -i sigma_y, -i sigma_z
  const Uq = [q[0], -q[3], -q[2], -q[1], q[2], -q[1], q[0], q[3]];
  const dQ = Math.max(...U.map((x, i) => Math.abs(x - Uq[i])));
  line(dSum < 1e-13 && dQ < 1e-14, `D  sum of the 32,768 ways with their phases against the product of the fifteen turns: ${dSum.toExponential(2)}; the product against OrderBlind.beat: ${dQ.toExponential(2)}`);
  let adjOk = true, worstSize = 0, worstTurn = 0; const faces = {}; let allOdd = true;
  for (let m = 0; m < (1 << 15); m++) {
    const V = L.wayVerts(L.SUBS, m);
    for (let i = 0; i < 15; i++) if (Math.abs(L.dot(V[i], V[(i + 1) % 15])) > 0) adjOk = false;
    const w = L.wayLoop(L.SUBS, m);
    worstSize = Math.max(worstSize, Math.abs(w.size - Math.pow(2, -7.5)));
    const d = Math.atan2(Math.sin(w.turn + w.solid / 2), Math.cos(w.turn + w.solid / 2)); worstTurn = Math.max(worstTurn, Math.abs(d));
    faces[w.faces] = (faces[w.faces] || 0) + 1; if (w.faces % 2 === 0) allOdd = false;
  }
  const fk = Object.keys(faces).map(Number).sort((a, b) => a - b);
  line(adjOk && worstSize < 1e-15 && worstTurn < 1e-13 && allOdd && fk[0] === -17 && fk[fk.length - 1] === 25,
    `D  every way steps along octahedron edges (${adjOk}); size 2^-7.5 to ${worstSize.toExponential(1)}; turn = minus half the solid angle to ${worstTurn.toExponential(1)}; faces gone round all odd, from ${fk[0]} to ${fk[fk.length - 1]}`);
  const fw = L.wayLoop(L.SUBS, L.FWD);
  const rv = L.wayLoop(L.SUBS.slice().reverse(), L.FWD);
  const fVerts = L.wayVerts(L.SUBS, L.FWD).every((v) => v[0] + v[1] + v[2] === 1);
  line(fw.faces === 1 && Math.abs(fw.trace[0] - 1 / 256) < 1e-16 && Math.abs(fw.trace[1] + 1 / 256) < 1e-16 && rv.faces === -1 && fVerts,
    `D  forward piece: only the points +x, +y, +z, the face whose middle is colour's axis; faces ${fw.faces}, turn ${f(fw.turn / (PI / 4), 3)} eighths, trace (${f(fw.trace[0] * 256, 6)} ${fw.trace[1] < 0 ? '-' : '+'} ${f(Math.abs(fw.trace[1]) * 256, 6)} i)/256; the steps in reverse order: faces ${rv.faces}, turn ${f(rv.turn / (PI / 4), 3)}`);
}
// ===== E. The slow ways: the record's 36 nodes =====
{
  const N = L.nodes36(); let worst = 0; const by = {};
  for (const nd of N) {
    const q = L.beatQ(nd.k); worst = Math.max(worst, Math.hypot(q[1], q[2], q[3]), Math.abs(Math.abs(q[0]) - 1));
    by[nd.cls] = by[nd.cls] || { n: 0, plus: 0 }; by[nd.cls].n++; if (q[0] > 0) by[nd.cls].plus++;
  }
  const plus = N.filter((nd) => L.beatQ(nd.k)[0] > 0).length;
  const want = { light: [1, 1], oct1: [6, 0], oct2: [6, 6], cubeP: [4, 4], cubeN: [4, 0], tetT: [4, 0], tetPT: [4, 0], zoneFace: [3, 0], zoneEdge: [3, 3], zoneCorner: [1, 0] };
  const clsOk = Object.entries(want).every(([c, [n, p]]) => by[c] && by[c].n === n && by[c].plus === p);
  line(N.length === 36 && plus === 14 && clsOk && worst < 1e-14,
    `E  36 nodes, the beat at +1 on ${plus} and -1 on ${36 - plus} to ${worst.toExponential(1)}: light +1; octahedra pi/3 -1, 2pi/3 +1; cube (pi/2)^3 = tetrahedron +1 and tetrahedron -1; tetrahedra theta, pi - theta -1 (sin theta = 1/phi = ${f(L.gs, 6)}); zone faces -1, edges +1, corner -1`);
  const perms = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]], flips = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  let bad = 0, badInv = 0;
  for (const nd of N) {
    const s0 = Math.sign(L.beatQ(nd.k)[0]);
    for (const p of perms) for (const fl of flips) { const g = [0, 1, 2].map((i) => fl[i] * nd.k[p[i]]); const q = L.beatQ(g); if (Math.hypot(q[1], q[2], q[3]) > 1e-9 || Math.sign(q[0]) !== s0) bad++; }
    const qi = L.beatQ(nd.k.map((x) => -x)); if (Math.hypot(qi[1], qi[2], qi[3]) > 1e-9 || Math.sign(qi[0]) !== s0) badInv++;
  }
  line(bad === 0, `E  the 24 turns and even sign changes of the tetrahedron's group carry every node to a node of the same sign (${bad} off); k -> -k does not (${badInv} nodes change)`);
}

console.log(red === 0 ? 'ALL OK' : `${red} RED`);
process.exit(red === 0 ? 0 : 1);
