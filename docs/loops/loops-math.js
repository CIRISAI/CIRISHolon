/*
 * loops-math.js: the mathematics the loops page draws, transcribed from the Lean files.
 * One file, used by the page (a classic script, so it opens from file://) and by selftest.mjs (require).
 * Every function names the Lean definition it transcribes. No network, no dependency.
 */
(function (root) {
  'use strict';
  const PI = Math.PI;

  // StraightLine.frame / OrderBlind.subs: the frame is five sub-steps on axes a b c b a,
  // sizes 1 1 2 1 1 half-cells; frame r has the axes turned r places; the beat is the three frames.
  const FRAMES = [
    [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]],
    [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]],
    [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]],
  ];
  const SUBS = FRAMES[0].concat(FRAMES[1], FRAMES[2]); // StraightLine.beat_list = OrderBlind.subs

  // ---- vectors ----
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; // Read.dot
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.sqrt(dot(a, a));
  const unit = (a) => { const r = [0, 0, 0]; r[a] = 1; return r; };

  // ClosedGroup.colour: (1,1,1)/sqrt 3.  EndToEnd.middleAxis: e_1.
  const COLOUR = [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)];
  const MIDDLE = [0, 1, 0];

  // ClosedGroup.turnAbout: the hop of w half-cells on axis a at momentum k turns the arrow by phi = w k_a
  // (OrderBlind.rot at the half-angle w k_a / 2):  cos phi v + (1 - cos phi) v_a e_a + sin phi (e_a x v).
  function turnAbout(a, phi, v) {
    const c = Math.cos(phi), s = Math.sin(phi), e = unit(a), x = cross(e, v);
    return [0, 1, 2].map((i) => c * v[i] + (1 - c) * v[a] * e[i] + s * x[i]);
  }
  const hopAngle = (k, sub) => sub[1] * k[sub[0]];

  // Read.read: read n e v = e v + (1 - e)(n . v) n.  e is the read's keep (width).
  function read(n, e, v) { const d = dot(n, v); return [0, 1, 2].map((i) => e * v[i] + (1 - e) * d * n[i]); }

  // ClosedGroup.lossChance: (1 - n_a^2)(1 - cos phi) / 2 = (1 - n . turnAbout a phi n) / 2 (lossChance_eq).
  const lossChance = (n, a, phi) => (1 - n[a] * n[a]) * (1 - Math.cos(phi)) / 2;
  // ReadLeak.leak: (1 - 1/3) sin^2 (w k_a / 2), the colour-axis case.
  const leakColour = (k, sub) => (2 / 3) * Math.sin(sub[1] * k[sub[0]] / 2) ** 2;

  // ReadLaw.G: sum_a [4 (1 - cos k_a) + (1 - cos 2 k_a)].
  const G = (k) => k.reduce((s, x) => s + 4 * (1 - Math.cos(x)) + (1 - Math.cos(2 * x)), 0);

  // CompoundKeep.hopFactor / beatKeep / Kb, on the read's axis n (CompoundKeep proves it on the colour axis,
  // where lossChance = ReadLeak.leak; the page also evaluates it on the middle axis with ClosedGroup.lossChance).
  const hopKeep = (lam, k, sub, n) => 1 - lam * lossChance(n, sub[0], hopAngle(k, sub));
  function beatKeep(lam, k, n) { return SUBS.reduce((p, s) => p * hopKeep(lam, k, s, n), 1); }
  const Kb = (lam, k, n) => 1 - beatKeep(lam, k, n || COLOUR);

  // StraightLine.gturn / cum / Phi / share / sigma / orbitShare.
  const gturn = (k, sub) => 1 - Math.cos(sub[1] * k[sub[0]]);
  function cum(k, p) { let s = 0; for (let i = 0; i < p; i++) s += gturn(k, SUBS[i]); return s; }
  const Phi = (k) => cum(k, 15);
  const share = (k, p) => cum(k, p) / Phi(k);
  const sigma = (k) => [k[2], k[0], k[1]];
  const orbitShare = (k, p) => (cum(k, p) + cum(sigma(k), p) + cum(sigma(sigma(k)), p)) / (3 * Phi(k));

  // ---- quaternions (StraightLine.tmul, OrderBlind.rot, OrderBlind.walkH: each later sub-step on the left) ----
  function qmul(p, q) {
    return [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
      p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
      p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
      p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
  }
  function rotQ(a, th) { const q = [Math.cos(th), 0, 0, 0]; q[1 + a] = Math.sin(th); return q; }
  function walkQ(list, k, acc) { let A = acc || [1, 0, 0, 0]; for (const s of list) A = qmul(rotQ(s[0], s[1] * k[s[0]] / 2), A); return A; }
  const beatQ = (k) => walkQ(SUBS, k); // OrderBlind.beat

  // SPEC_LANDSCAPE section 1: U = s - i v.sigma; m = lam G / 3; cos Phi4 = s cos m; sin Phi4 = sqrt(s^2 sin^2 m + |v|^2);
  // the four-band gap g = min(Phi4, pi - Phi4).
  function fourBand(lam, k) {
    const U = beatQ(k), s = U[0], v2 = U[1] * U[1] + U[2] * U[2] + U[3] * U[3];
    const m = lam * G(k) / 3;
    const c = s * Math.cos(m), sn = Math.sqrt(s * s * Math.sin(m) ** 2 + v2);
    const P = Math.atan2(sn, c);
    return { s, v: Math.sqrt(v2), m, Phi4: P, g: Math.min(P, PI - P) };
  }

  // StraightLine.frameCos, phase, vel (Step 8): speed = sqrt(sum_a vel(k_a, product of the other cosines)^2).
  const frameCos = (k) => Math.cos(k[0]) * Math.cos(k[1]) * Math.cos(k[2]);
  const phase = (k) => Math.acos(Math.max(-1, Math.min(1, frameCos(k))));
  const vel = (x, c) => Math.sin(x) * c / Math.sqrt(1 - (Math.cos(x) * c) ** 2);
  function speed(k) {
    const c = k.map(Math.cos);
    const vs = [vel(k[0], c[1] * c[2]), vel(k[1], c[0] * c[2]), vel(k[2], c[0] * c[1])];
    return Math.sqrt(vs.reduce((s, x) => s + x * x, 0));
  }

  // The census of returns (Periods.periods_32, StraightLine.period_*): one momentum for each period.
  const CENSUS = [
    { P: 1, k: [0, 0, 0], lean: 'period_one' },
    { P: 2, k: [PI, 0, 0], lean: 'period_two' },
    { P: 3, k: [PI / 4, 3 * PI / 4, 0], lean: 'period_three' },
    { P: 4, k: [PI / 2, 0, 0], lean: 'period_four' },
    { P: 6, k: [PI / 4, PI / 4, 0], lean: 'period_six' },
    { P: 8, k: [PI / 4, 0, 0], lean: 'period_eight' },
    { P: 16, k: [PI / 8, 0, 0], lean: 'period_sixteen' },
    { P: 32, k: [PI / 16, 0, 0], lean: 'period_thirty_two' },
  ];

  // The list of sub-steps for n frames. mode 'repeat': one frame, the same each time (the census's walk:
  // every frame has the cosine frameCos, StraightLine.wave_frame_*). mode 'turn': the walk's frames in order
  // (StraightLine.frames, frameOf n = n mod 3), the axes turned one place each frame.
  function subList(nFrames, mode) {
    const out = [];
    for (let f = 0; f < nFrames; f++) for (const s of FRAMES[mode === 'repeat' ? 0 : f % 3]) out.push(s);
    return out;
  }

  // First frame at which the wave is back (quaternion +1, the record's return) and at which the arrow on the
  // sphere is back (quaternion +1 or -1: the arrow turns by twice the half-angle).
  function returns(k, mode, maxFrames) {
    let A = [1, 0, 0, 0], wave = null, arrow = null;
    for (let f = 0; f < (maxFrames || 64); f++) {
      A = walkQ(FRAMES[mode === 'repeat' ? 0 : f % 3], k, A);
      const v = Math.hypot(A[1], A[2], A[3]);
      if (v < 1e-9) { if (arrow === null) arrow = f + 1; if (A[0] > 0 && wave === null) { wave = f + 1; break; } }
    }
    return { wave, arrow };
  }

  // The path of the arrow. start: a unit vector. Each hop: turn (ClosedGroup.turnAbout); with the read on,
  // then the read (Read.read) with keep e. Returns one record per hop with its arc, chord, leak and keep.
  function path(k, start, list, opt) {
    const o = opt || {}, n = o.n || start, e = (o.e === undefined) ? 1 : o.e, withRead = !!o.withRead, lam = o.lam || 0;
    let v = start.slice();
    const hops = [];
    for (const sub of list) {
      const a = sub[0], phi = hopAngle(k, sub);
      const arc = [];
      const N = 24;
      for (let j = 0; j <= N; j++) arc.push(turnAbout(a, phi * j / N, v));
      const after = arc[N];
      const chordV = [after[0] - v[0], after[1] - v[1], after[2] - v[2]];
      const len = norm(v);
      // the chord squared over four, for a unit arrow, is (1 - u . R u)/2: lossChance against the arrow itself
      const chord = norm(chordV);
      const leakHere = len > 0 ? (chord * chord) / (4 * len * len) : 0;
      const leakRead = lossChance(n, a, phi);
      const keep = 1 - lam * leakRead;
      const readOut = withRead ? read(n, e, after) : after;
      hops.push({ axis: a, size: sub[1], phi, from: v, arc, to: after, read: readOut, chord, leakHere, leakRead, keep });
      v = readOut;
    }
    return { hops, end: v };
  }

  // Signed solid angle of the loop through pts, closed by the shortest arc from the last point to the first:
  // a fan of spherical triangles from an apex off the loop (Van Oosterom and Strackee), reduced to (-2 pi, 2 pi].
  // Drawn from the path; no theorem on the record names it.
  function loopApex(P) {
    const m = P.reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]], [0, 0, 0]);
    if (norm(m) > 1e-3 * P.length) return m.map((x) => x / norm(m));
    for (let i = 1; i < P.length; i++) { const c = cross(P[0], P[i]); if (norm(c) > 1e-3) return c.map((x) => x / norm(c)); }
    return [0, 0, 1];
  }
  function solidAngle(pts, apexIn) {
    const P = pts.map((p) => { const r = norm(p) || 1; return [p[0] / r, p[1] / r, p[2] / r]; });
    const a = apexIn || loopApex(P);
    let total = 0;
    for (let i = 0; i < P.length; i++) {
      const b = P[i], c = P[(i + 1) % P.length];
      const num = dot(a, cross(b, c));
      const den = 1 + dot(a, b) + dot(b, c) + dot(c, a);
      total += 2 * Math.atan2(num, den);
    }
    let r = total % (4 * PI);
    if (r > 2 * PI) r -= 4 * PI;
    if (r <= -2 * PI) r += 4 * PI;
    return r;
  }

  // Contact.beat / PairLine: one beat of a line is the turn about z by phi, then the read about n with keep e;
  // the weight after t beats is c(t) = n . M^t n (PairLine.weight_is_first_power).
  function turnZ(phi, v) { const c = Math.cos(phi), s = Math.sin(phi); return [c * v[0] - s * v[1], s * v[0] + c * v[1], v[2]]; }
  function lineWeights(n, e, phi, T) {
    const out = [];
    let v = n.slice();
    for (let t = 0; t <= T; t++) { out.push(dot(n, v)); v = read(n, e, turnZ(phi, v)); }
    return out;
  }
  // sum_{t >= 0} c(t) = n . (I - M)^{-1} n (the referee's line_kept_sum at z = 1, equal turns).
  function lineSum(n, e, phi) {
    const M = [0, 1, 2].map((j) => read(n, e, turnZ(phi, unit(j)))); // columns
    const A = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) - M[j][i]));
    const b = n.slice();
    // Gauss-Jordan
    const W = A.map((r, i) => r.concat([b[i]]));
    for (let c = 0; c < 3; c++) {
      let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(W[r][c]) > Math.abs(W[p][c])) p = r;
      [W[c], W[p]] = [W[p], W[c]];
      const d = W[c][c]; for (let l = c; l < 4; l++) W[c][l] /= d;
      for (let r = 0; r < 3; r++) if (r !== c) { const f = W[r][c]; for (let l = c; l < 4; l++) W[r][l] -= f * W[c][l]; }
    }
    return dot(n, [W[0][3], W[1][3], W[2][3]]);
  }

  // NoLogAtOne: the golden numbers and the orbit masses; the closings (NoLogAtOne.closings).
  const gs = (Math.sqrt(5) - 1) / 2, gc = Math.sqrt(gs);
  const thetaN = Math.atan2(gs, gc);
  const ORBIT_M = [0, 7 / 6, 5 / 2, 8 / 3, 16 / 3, 8, 6, 6, 6 - 4 * gc - 2 * gs, 6 + 4 * gc - 2 * gs];
  const ORBIT_REP = [[0, 0, 0], [PI / 3, 0, 0], [2 * PI / 3, 0, 0], [PI, 0, 0], [PI, PI, 0], [PI, PI, PI],
    [PI / 2, PI / 2, PI / 2], [PI / 2, PI / 2, -PI / 2], [thetaN, thetaN, -thetaN], [PI - thetaN, PI - thetaN, -(PI - thetaN)]];


  // ===== The cell, the six ways and the slow ways (StraightLine.hop, Spin; OrderBlind.rot; NODES.md) =====
  // A way: at each sub-step the piece goes with (+) or against (-) the step's axis. Bit i of mask: 1 = with.
  const FWD = (1 << 15) - 1;
  function wayList(list, mask) { return list.map((sub, i) => [sub[0], sub[1], ((mask >> i) & 1) ? 1 : -1]); }
  // The places in half-cells after each step (StraightLine.hop: the forward part moves n half-cells ahead).
  function wayPlaces(list, mask) {
    const p = [0, 0, 0], out = [p.slice()];
    wayList(list, mask).forEach(([a, n, sg]) => { p[a] += sg * n; out.push(p.slice()); });
    return out;
  }
  // Kind of a place within its cell (side 2 half-cells): count of odd coordinates.
  const placeKind = (q) => ['corner', 'edge middle', 'face middle', 'centre'][q.filter((c) => ((c % 2) + 2) % 2 === 1).length];
  // The six points of the octahedron the arrow steps along: s e_a.
  function wayVerts(list, mask) { return wayList(list, mask).map(([a, , sg]) => { const v = [0, 0, 0]; v[a] = sg; return v; }); }

  // 2x2 complex matrices as [re00, im00, re01, im01, re10, im10, re11, im11].
  const cI = [1, 0, 0, 0, 0, 0, 1, 0];
  function cmm(A, B) {
    const r = new Array(8);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      let re = 0, im = 0;
      for (let l = 0; l < 2; l++) {
        const ar = A[(i * 2 + l) * 2], ai = A[(i * 2 + l) * 2 + 1], br = B[(l * 2 + j) * 2], bi = B[(l * 2 + j) * 2 + 1];
        re += ar * br - ai * bi; im += ar * bi + ai * br;
      }
      r[(i * 2 + j) * 2] = re; r[(i * 2 + j) * 2 + 1] = im;
    }
    return r;
  }
  const cadd = (A, B) => A.map((x, i) => x + B[i]);
  const cscale = (re, im, A) => { const r = new Array(8); for (let i = 0; i < 4; i++) { r[2 * i] = re * A[2 * i] - im * A[2 * i + 1]; r[2 * i + 1] = re * A[2 * i + 1] + im * A[2 * i]; } return r; };
  // P(s a) = (1 + s sigma_a) / 2: the part of the arrow along s e_a.
  function proj(a, sg) {
    if (a === 0) return [0.5, 0, 0.5 * sg, 0, 0.5 * sg, 0, 0.5, 0];
    if (a === 1) return [0.5, 0, 0, -0.5 * sg, 0, 0.5 * sg, 0.5, 0];
    return sg > 0 ? [1, 0, 0, 0, 0, 0, 0, 0] : [0, 0, 0, 0, 0, 0, 1, 0];
  }
  // The sub-step as a 2x2 matrix: exp(-i n k_a sigma_a / 2) (OrderBlind.rot at half-angle n k_a / 2, i <-> -i sigma).
  function stepU(a, n, k) {
    const t = n * k[a] / 2, c = Math.cos(t), s = Math.sin(t);
    if (a === 0) return [c, 0, 0, -s, 0, -s, c, 0];
    if (a === 1) return [c, 0, -s, 0, s, 0, c, 0];
    return [c, -s, 0, 0, 0, 0, c, s];
  }
  const ctr = (A) => [A[0] + A[6], A[1] + A[7]];
  const cweight = (A) => A.reduce((acc, x) => acc + x * x, 0) / 2; // sum of squared entries over two
  // Pauli parts: A = c0 + c . sigma; shares |c0|^2, |cx|^2, |cy|^2, |cz|^2.
  function pauliShares(A) {
    const c = (re, im) => re * re + im * im;
    const c0 = [(A[0] + A[6]) / 2, (A[1] + A[7]) / 2];
    const cx = [(A[2] + A[4]) / 2, (A[3] + A[5]) / 2];
    const cy = [(A[5] - A[3]) / 2, (A[2] - A[4]) / 2]; // tr(sigma_y A)/2 = (i A01 - i A10)/2
    const cz = [(A[0] - A[6]) / 2, (A[1] - A[7]) / 2];
    return [c(...c0), c(...cx), c(...cy), c(...cz)];
  }
  // Every way at once: after each step, the places and the matrix summed over the ways that end there.
  // With k given, each way carries its phase e^{-i s n k_a / 2} (the sum is then the walk itself).
  function spread(list, k) {
    let cur = new Map([['0,0,0', cI]]);
    const out = [];
    for (const [a, n] of list) {
      const nx = new Map();
      for (const [key, A] of cur) {
        const q = key.split(',').map(Number);
        for (const sg of [1, -1]) {
          let M = cmm(proj(a, sg), A);
          if (k) { const ph = -sg * n * k[a] / 2; M = cscale(Math.cos(ph), Math.sin(ph), M); }
          const r = q.slice(); r[a] += sg * n; const rk = r.join(',');
          nx.set(rk, nx.has(rk) ? cadd(nx.get(rk), M) : M);
        }
      }
      cur = nx; out.push(cur);
    }
    return out;
  }
  // One way closed over a repeating beat: its trace (size and turn) and the solid angle it goes round on the octahedron.
  const APEX = (() => { const v = [0.31, 0.52, 0.797]; const l = Math.hypot(...v); return v.map((x) => x / l); })();
  function wayLoop(list, mask) {
    let M = cI;
    for (const [a, , sg] of wayList(list, mask)) M = cmm(proj(a, sg), M);
    const t = ctr(M);
    const V = wayVerts(list, mask);
    let Om = 0;
    for (let i = 0; i < V.length; i++) {
      const u = V[i], v = V[(i + 1) % V.length];
      Om += 2 * Math.atan2(dot(APEX, cross(u, v)), 1 + dot(APEX, u) + dot(u, v) + dot(v, APEX));
    }
    return { trace: t, size: Math.hypot(t[0], t[1]), turn: Math.atan2(t[1], t[0]), solid: Om, faces: Math.round(Om / (PI / 2)) };
  }
  // Seen down the corner line (1,1,1): the plane across it, with e_x at angle 0 (unit vectors at 0, 120, 240 degrees).
  function downLine(q) {
    return [q[0] + q[1] * Math.cos(2 * PI / 3) + q[2] * Math.cos(4 * PI / 3), q[1] * Math.sin(2 * PI / 3) + q[2] * Math.sin(4 * PI / 3)];
  }
  // The record's 36 nodes (conformance/unify/lorentz3c_runs/geometry/NODES.md; NoLogAtOne.rep), by solid.
  function nodes36() {
    const out = [], th = thetaN;
    out.push({ cls: 'light', k: [0, 0, 0] });
    for (let a = 0; a < 3; a++) for (const sg of [1, -1]) {
      const k1 = [0, 0, 0]; k1[a] = sg * PI / 3; out.push({ cls: 'oct1', k: k1 });
      const k2 = [0, 0, 0]; k2[a] = sg * 2 * PI / 3; out.push({ cls: 'oct2', k: k2 });
    }
    for (let m = 0; m < 8; m++) {
      const e = [m & 1 ? 1 : -1, m & 2 ? 1 : -1, m & 4 ? 1 : -1], pr = e[0] * e[1] * e[2];
      out.push({ cls: pr > 0 ? 'cubeP' : 'cubeN', k: e.map((x) => x * PI / 2) });
      if (pr < 0) { out.push({ cls: 'tetT', k: e.map((x) => x * th) }); out.push({ cls: 'tetPT', k: e.map((x) => x * (PI - th)) }); }
    }
    for (const k of [[PI, 0, 0], [0, PI, 0], [0, 0, PI]]) out.push({ cls: 'zoneFace', k });
    for (const k of [[PI, PI, 0], [0, PI, PI], [PI, 0, PI]]) out.push({ cls: 'zoneEdge', k });
    out.push({ cls: 'zoneCorner', k: [PI, PI, PI] });
    return out;
  }

  const M = {
    PI, FRAMES, SUBS, COLOUR, MIDDLE, CENSUS, ORBIT_M, ORBIT_REP, gs, gc, thetaN,
    dot, cross, norm, unit, turnAbout, hopAngle, read, lossChance, leakColour, G, hopKeep, beatKeep, Kb,
    gturn, cum, Phi, share, sigma, orbitShare, qmul, rotQ, walkQ, beatQ, fourBand, frameCos, phase, vel, speed,
    subList, returns, path, solidAngle, loopApex,
    FWD, wayList, wayPlaces, placeKind, wayVerts, cI, cmm, cadd, cscale, proj, stepU, ctr, cweight, pauliShares, spread, APEX, wayLoop, downLine, nodes36, turnZ, lineWeights, lineSum,
  };
  root.LoopsMath = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof globalThis !== 'undefined' ? globalThis : this);
