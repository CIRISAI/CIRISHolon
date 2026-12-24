// ---- the engine's loop: the page asks for cube time, the engine gives what it can, and hands back the two pictures ----
// X is the kernel's module with the sheet booted, TRIPLE the sheet's point where ice, water and steam meet (kelvin,
// pascals); both come from the start (build_engine.mjs). The water is the module's: the loop changes it through
// the cube's calls alone (cube_k.mjs) and reads the rest.
const ATLAS_FLOATS = 512 * 512 * 4, GOAL_AHEAD = 0.25, FRAME_MS = 66, PUSH_MAX = 12;
let SLICE_MS = 12;   // how long the engine runs before it looks at its messages again
const T_CRIT = 647.096, P_CRIT = 22.064e6;   // water's critical point in IAPWS-95, the sheet's source for the fluid
let cube = null, B = null, S = null, goal = 0, paused = false, lastFrame = 0, bufs = [], rate = 0, rateT = 0, rateW = 0, asked = 0, askedT = 0, dirty = true, failed = false, started = false, pools = 0, wTick = 0, nTick = 0, wFill = 0, nFill = 0, tickMs = 0, fillMs = 0, loops = 0, loopsS = 0, lidPrev = 0, timePrev = 0, lidRate = 0;
const chan = new MessageChannel(); chan.port1.onmessage = () => loop();
function make(n, T) {
  cube = new Cube(X, n, { triple: TRIPLE }); if (T && T !== 300) cube.reset(T);
  B = makeFields(n, n, n); link(); pools++;
  goal = 0; rateT = 0; askedT = 0; rateW = performance.now(); failed = false;
}
// The picture's builder reads the cube's arrays where the module keeps them. A fresh pool takes the views again, so
// the link is made again after each.
function link() {
  const F = cube.F, n = cube.n;
  S = { nx: n, ny: n, nz: n, V: F.V, g: F.g, dz: cube.dz, M: F.M, T: F.T, FL: F.FL, FI: F.FI, FV: F.FV, PHI: F.PHI, XV: F.XV, XI: F.XI, ST: F.ST, SET: F.SET, ICE: F.ICE };
  dirty = true;
}
// For the page's zoom into the molecules: the cell that holds the most ice, the one that holds the most liquid and the
// one that holds the most steam (each by its share of the cell's volume; among cells that hold the same, the one nearest
// the cube's upright axis, then the lowest). For each: the cell's temperature and pressure, that part's own density
// there, its share of the cell, the kind of the ice (the sheet's number of the phase) and where the cell is. A part
// that fills under a fiftieth of its best cell is not given.
// air: the place over the water. The engine keeps the air as a pressure and nothing more, so the page is given what
// its own rule needs (cube-molecules.js): the first cell with no water over the top water of a column (the column on
// the cube's upright axis; where that column is water to the lid, the column nearest the axis that is not), or where
// that top cell is the last under the lid and is not full, that cell; the temperature of the top water under it; the
// air's pressure; and xw, the share of the air's molecules that are water vapour when the air has stood over water
// at that temperature (the vapour's pressure from the sheet over the air's pressure, 1 at most).
function parts() {
  const F = cube.F, n = cube.n, SZ = n * n, V = F.V, mid = (n - 1) / 2, out = { ice: null, water: null, steam: null };
  let bi = 0, bl = 0, bv = 0, ci = -1, cl = -1, cv = -1;
  for (let c = 0; c < F.M.length; c++) {
    if (F.ST[c] === 0) continue;
    const near = 1 - 1e-3 * Math.hypot(c % n - mid, ((c / n) | 0) % n - mid) / n;
    const si = F.FI[c] * near, sl = F.FL[c] * near, sv = F.FV[c] * near;
    if (si > bi) { bi = si; ci = c; }
    if (sl > bl) { bl = sl; cl = c; }
    if (sv > bv) { bv = sv; cv = c; }
  }
  const at = (c, share, mass, kind) => ({ T: F.T[c], p: F.PT[c], rho: mass / (share * V), share, kind, cell: [c % n, ((c / n) | 0) % n, (c / SZ) | 0] });
  if (ci >= 0 && F.FI[ci] > 0.02) out.ice = at(ci, F.FI[ci], F.M[ci] * F.XI[ci], F.ICE[ci]);
  if (cl >= 0 && F.FL[cl] > 0.02) out.water = at(cl, F.FL[cl], F.M[cl] * (1 - F.XI[cl] - F.XV[cl]), 1);
  if (cv >= 0 && F.FV[cv] > 0.02 && F.XV[cv] > 0) out.steam = at(cv, F.FV[cv], F.M[cv] * F.XV[cv], 0);
  out.air = airPart();
  return out;
}
let airKey = '', airXw = 0;
function airPart() {
  const F = cube.F, n = cube.n, SZ = n * n, m = (n - 1) >> 1;
  const top = (q) => { let k = n - 1; while (k >= 0 && F.ST[k * SZ + q] === 0) k--; return k; };
  const over = (q) => { const k = top(q); if (k < 0) return null; if (k < n - 1) return [k + 1, k]; return F.ST[k * SZ + q] === 1 && F.FL[k * SZ + q] + F.FI[k * SZ + q] < 0.9 ? [k, k] : null; };
  let q = m * n + m, hit = over(q);
  if (!hit) { let best = 1e9; for (let c = 0; c < SZ; c++) { const h = over(c); if (!h) continue; const d = Math.hypot(c % n - m, ((c / n) | 0) - m); if (d < best) { best = d; q = c; hit = h; } } }
  if (!hit) return null;
  const T = F.T[hit[1] * SZ + q], key = T.toFixed(1) + '|' + F.pamb.toPrecision(4);
  if (key !== airKey) { airKey = key; const pv = cube.vapour(T); airXw = pv === pv ? Math.min(1, pv / F.pamb) : 0; }
  return { T, p: F.pamb, rho: 0, share: 1, kind: -1, cell: [q % n, (q / n) | 0, hit[0]], xw: airXw };
}
// For the page's zoom past the cube: every cell as the cube holds it now. T: temperature; XI, XV: the ice's and the
// vapour's share of the cell's mass; ST: 0 where the cell holds no water; ICE: the kind of its ice (the sheet's number
// of the phase); RI, RL: the ice's and the liquid's own density there (0 where under a fiftieth of the cell is that);
// PT: the pressure. RV, FV: the vapour's own density there and its share of the cell's volume (RV 0 where under a
// fiftieth of the cell is vapour). pamb: the air's pressure. Three of the picture's own readings of the cell (cube_fields.mjs): D, the share of the cell's
// volume that is liquid or ice; LAY, 1 where that dense part lies in the cell's lower share with the vapour above it;
// IV, the ice's part of the dense share by volume; DIR, where the ice is inside a partly frozen cell (cdir). tMeltZ: for
// each layer, the temperature at which the sheet melts ice under the pressure of that layer's cell on the cube's
// upright axis (under the air's pressure where that cell holds no water). lawZ, iceZ: for each layer, water's heat row
// at that pressure as the kernel's clock takes one (cube_k.mjs, row: six numbers) and the ice that row melts (the
// sheet's number of the phase; 0 and no numbers where that isobar holds no ice beside the liquid).
const meltAt = new Map(), rowAt = new Map();
function cells() {
  const F = cube.F, n = cube.n, NC = F.M.length, V = F.V, mid = (n - 1) >> 1;
  const o = { n, time: F.time, tMean: cube.stats().tMean, T: new Float32Array(NC), XI: new Float32Array(NC), XV: new Float32Array(NC), ST: new Uint8Array(NC), ICE: new Uint8Array(NC),
    RI: new Float32Array(NC), RL: new Float32Array(NC), PT: new Float32Array(NC), D: new Float32Array(NC), LAY: new Uint8Array(NC), IV: new Float32Array(NC), DIR: new Int8Array(NC), tMeltZ: new Float32Array(n),
    RV: new Float32Array(NC), FV: new Float32Array(NC), pamb: F.pamb, lawZ: new Float64Array(6 * n).fill(NaN), iceZ: new Uint8Array(n) };
  S.g = F.g; profiles(S, B); o.D.set(B.cd); o.LAY.set(B.clay); o.DIR.set(B.cdir);
  for (let c = 0; c < NC; c++) o.IV[c] = F.ST[c] !== 0 && B.cd[c] > 0 ? 1 - B.clf[c] : 0;
  for (let c = 0; c < NC; c++) {
    o.ST[c] = F.ST[c]; if (F.ST[c] === 0) continue;
    o.T[c] = F.T[c]; o.XI[c] = F.XI[c]; o.XV[c] = F.XV[c]; o.ICE[c] = F.ICE[c]; o.PT[c] = F.PT[c];
    o.RI[c] = F.FI[c] > 0.02 ? F.M[c] * F.XI[c] / (F.FI[c] * V) : 0;
    o.RL[c] = F.FL[c] > 0.02 ? F.M[c] * (1 - F.XI[c] - F.XV[c]) / (F.FL[c] * V) : 0;
    o.FV[c] = F.FV[c]; o.RV[c] = F.FV[c] > 0.02 ? F.M[c] * F.XV[c] / (F.FV[c] * V) : 0;
  }
  for (let k = 0; k < n; k++) {
    const c = (k * n + mid) * n + mid, p = F.ST[c] !== 0 ? F.PT[c] : F.pamb, key = Math.round(2000 * Math.log(p));   // pressures within a 2000th of each other share one reading
    if (!meltAt.has(key)) { if (meltAt.size > 4000) meltAt.clear(); meltAt.set(key, cube.scan(p).tm); }
    o.tMeltZ[k] = meltAt.get(key);
    if (!rowAt.has(key)) { if (rowAt.size > 4000) rowAt.clear(); rowAt.set(key, cube.row(p)); }
    const r = rowAt.get(key); if (r) { o.iceZ[k] = r.ice; o.lawZ.set(r.law, 6 * k); }
  }
  return o;
}
function stats() {
  const s = cube.stats(), L = cube.lines(), F = cube.F; let ph = [0, 0, 0, 0, 0, 0, 0, 0], liq = 0, vvol = 0, bub = 0, dense = 0;
  for (let c = 0; c < F.M.length; c++) { if (F.ST[c] === 0) continue; if (F.XI[c] > 0) ph[F.ICE[c]] += F.M[c] * F.XI[c]; liq += F.M[c] * (1 - F.XI[c] - F.XV[c]); vvol += F.FV[c] * F.PHI[c];
    const d = F.FL[c] + F.FI[c]; if (F.ST[c] === 2 && d >= 0.5) { dense++; bub += F.FV[c]; } }
  let top = 0, tm = 0; for (let q = 2; q < 8; q++) if (ph[q] > tm) { tm = ph[q]; top = q; }
  return { ...s, tBoil: L.tBoil, tMelt: L.tMelt, rate, asked, iceKind: top, liquid: liq / (s.mass || 1), steamVol: vvol / F.M.length, bubbles: dense ? bub / dense : 0, dx: cube.dx, dz: cube.dz,
    supercrit: s.p >= P_CRIT && s.tMean >= T_CRIT, paused, failed, pools, tickMs, fillMs, loopsS, lidRate, parts: parts(), tCrit: T_CRIT, pCrit: P_CRIT };
}
function post() { const a = bufs.pop(), b = bufs.pop(); S.g = cube.F.g; const w0 = performance.now(); fillAtlas(S, B, a, b); wFill += performance.now() - w0; nFill++; postMessage({ t: 'frame', a, b, s: stats() }, [a.buffer, b.buffer]); dirty = false; }
function loop() {
  try {
    let busy = false;
    // The engine runs to a time: it ticks while the cube's time is under the goal the page's asks have set.
    if (!paused && !failed && cube.F.time < goal) {
      const t0 = cube.F.time, w0 = performance.now(); nTick += cube.advanceTo(goal, SLICE_MS); wTick += performance.now() - w0; rateT += cube.F.time - t0; dirty = true; busy = true;
      // The stop. The kernel counts an amount it refused to move (bad), and a composite's mass can read under 0 (neg):
      // from either on, what the module holds is no longer water's state, and the cube's time stands until a fresh pool.
      // A read that left the sheet (off) is no stop: the kernel keeps that composite as it was, and the page shows the count.
      if (cube.F.bad > 0 || cube.F.neg > 0) { failed = true; postMessage({ t: 'error', msg: 'The water left what the engine can hold at ' + cube.F.time.toFixed(2) + ' s of the cube: the kernel refused ' + cube.F.bad + ' amounts, and ' + cube.F.neg + ' cells read a mass under 0. Press Start again.' }); }
    }
    const now = performance.now(); loops++;
    if (now - rateW > 1000) { const w = (now - rateW) / 1000; rate = 0.6 * rate + 0.4 * rateT / w; asked = 0.6 * asked + 0.4 * askedT / w; rateT = 0; askedT = 0; rateW = now; dirty = true;   // smoothed over a few seconds
      { const F = cube.F, lidM = cube.lidMass(), dtc = F.time - timePrev; if (dtc > 0) lidRate = 0.6 * lidRate + 0.4 * (lidM - lidPrev) / dtc / cube.m0; else if (dtc < 0) lidRate = 0; lidPrev = lidM; timePrev = F.time; }   // the share of the water the lid condenses each second
      tickMs = nTick ? wTick / nTick : 0; fillMs = nFill ? wFill / nFill : 0; loopsS = loops / w; wTick = 0; nTick = 0; wFill = 0; nFill = 0; loops = 0; }
    if (dirty && now - lastFrame >= FRAME_MS && bufs.length >= 2) { lastFrame = now; post(); }
    if (busy) chan.port2.postMessage(0); else setTimeout(loop, 8);
  } catch (e) { failed = true; postMessage({ t: 'error', msg: String((e && e.stack) || e) }); setTimeout(loop, 50); }
}
// the page's messages. `cells` asks for every cell as it stands (the zoom's hand-down). `set` carries the controls: tempK (the held faces' temperature), pressAtm, gravG, tiltXDeg,
// tiltYDeg and faces (which faces are held: all, top, floor, wall, none). `state` asks for the kernel's digest of the water, its counts and the cube's numbers as they stand, without a picture.
return (ev) => {
  const m = ev.data;
  try {
    switch (m.t) {
      case 'init': if (m.slice) SLICE_MS = m.slice; make(m.n || 15, m.T || 300); for (let i = 0; i < 4; i++) bufs.push(new Float32Array(ATLAS_FLOATS)); postMessage({ t: 'ready', n: cube.n }); if (!started) { started = true; loop(); } break;
      case 'set': cube.set(m); break;
      case 'shove': { cube.shove(m.ax, m.ay, m.az || 0); const q = cube.push; for (let a = 0; a < 3; a++) q[a] = Math.min(PUSH_MAX, Math.max(-PUSH_MAX, q[a])); break; }
      case 'reset': if (m.n && m.n !== cube.n) make(m.n, m.T || 300); else { cube.reset(m.T || 300); link(); pools++; failed = false; } goal = 0; break;
      // An ask moves the goal. The goal stands at most a quarter second of the cube ahead of the cube's time, or two of
      // the page's asks where those are more. One ask for whole seconds from a fresh pool sets the goal to that time
      // exactly, so such a run ends on the same tick on every machine.
      case 'add': askedT += m.dt; if (!paused) { goal += m.dt; const cap = cube.F.time + Math.max(GOAL_AHEAD, 2 * m.dt); if (goal > cap) goal = cap; } break;
      case 'pause': paused = !!m.on; dirty = true; break;   // a picture of the cube as it stands follows
      case 'cells': postMessage({ t: 'cells', id: m.id, c: cells() }); break;
      case 'state': { const F = cube.F; postMessage({ t: 'state', id: m.id, n: cube.n, digest: cube.digest(), time: F.time, ticks: cube.ticks, goal, counts: { off: F.off, isoFail: F.isoFail, bad: F.bad, neg: F.neg, guards: F.guards }, ledgers: [0, 1, 2, 3, 4].map((i) => cube.ledger(i)), s: stats() }); break; }
      case 'buf': bufs.push(m.a, m.b); break;
    }
  } catch (e) { postMessage({ t: 'error', msg: String((e && e.stack) || e) }); }
};
