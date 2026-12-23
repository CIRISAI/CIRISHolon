// ---- the engine's loop: the page asks for cube time, the engine gives what it can, and hands back the two pictures ----
const ATLAS_FLOATS = 512 * 512 * 4, DEBT_CAP = 0.25, FRAME_MS = 66, PUSH_MAX = 12;
let SLICE_MS = 12;   // how long the engine runs before it looks at its messages again
const T_CRIT = 647.096, P_CRIT = 22.064e6;   // water's critical point in IAPWS-95, the sheet's source for the fluid
let cube = null, B = null, S = null, debt = 0, paused = false, lastFrame = 0, bufs = [], rate = 0, rateT = 0, rateW = 0, asked = 0, askedT = 0, dirty = true, failed = false, started = false, most = 0, wTick = 0, nTick = 0, wFill = 0, nFill = 0, tickMs = 0, fillMs = 0, loops = 0, loopsS = 0, lidPrev = 0, timePrev = 0, lidRate = 0;
const chan = new MessageChannel(); chan.port1.onmessage = () => loop();
function make(n, T) {
  cube = new Cube(n); if (T && T !== 300) cube.reset(T);
  const F = cube.F; B = makeFields(n, n, n);
  S = { nx: n, ny: n, nz: n, V: F.V, g: F.g, dz: cube.dz, M: F.M, T: F.T, FL: F.FL, FI: F.FI, FV: F.FV, PHI: F.PHI, XV: F.XV, XI: F.XI, ST: F.ST, SET: F.SET };
  debt = 0; rateT = 0; askedT = 0; rateW = performance.now(); dirty = true; failed = false; most = 0;
}
function stats() {
  const s = cube.stats(), L = cube.lines(), F = cube.F; let ph = [0, 0, 0, 0, 0, 0, 0, 0], liq = 0, vvol = 0, bub = 0, dense = 0;
  for (let c = 0; c < F.M.length; c++) { if (F.ST[c] === 0) continue; if (F.XI[c] > 0) ph[F.ICE[c]] += F.M[c] * F.XI[c]; liq += F.M[c] * (1 - F.XI[c] - F.XV[c]); vvol += F.FV[c] * F.PHI[c];
    const d = F.FL[c] + F.FI[c]; if (F.ST[c] === 2 && d >= 0.5) { dense++; bub += F.FV[c]; } }
  let top = 0, tm = 0; for (let q = 2; q < 8; q++) if (ph[q] > tm) { tm = ph[q]; top = q; }
  const held = Math.abs(F.kept()); if (held > most) most = held;
  return { ...s, tBoil: L.tBoil, tMelt: L.tMelt, rate, asked, iceKind: top, liquid: liq / (s.mass || 1), steamVol: vvol / F.M.length, bubbles: dense ? bub / dense : 0, dx: cube.dx, dz: cube.dz, most,
    supercrit: s.p >= P_CRIT && s.tMean >= T_CRIT, paused, failed, tickMs, fillMs, loopsS, lidRate };
}
function post() { const a = bufs.pop(), b = bufs.pop(); S.g = cube.F.g; const w0 = performance.now(); fillAtlas(S, B, a, b); wFill += performance.now() - w0; nFill++; postMessage({ t: 'frame', a, b, s: stats() }, [a.buffer, b.buffer]); dirty = false; }
function loop() {
  try {
    let busy = false;
    if (!paused && !failed && debt > 0) {
      const t0 = cube.F.time, w0 = performance.now(); nTick += cube.advance(debt, SLICE_MS); wTick += performance.now() - w0; const dtc = cube.F.time - t0; debt -= dtc; rateT += dtc; dirty = true; busy = true;
      if (cube.F.off > 0) { failed = true; postMessage({ t: 'error', msg: 'A cell left the sheet at ' + cube.F.time.toFixed(2) + ' s of the cube. Press Reset. (cell ' + JSON.stringify(cube.F.lastOff) + ')' }); }
    }
    const now = performance.now(); loops++;
    if (now - rateW > 1000) { const w = (now - rateW) / 1000; rate = 0.6 * rate + 0.4 * rateT / w; asked = 0.6 * asked + 0.4 * askedT / w; rateT = 0; askedT = 0; rateW = now; dirty = true;   // smoothed over a few seconds
      { const F = cube.F, dtc = F.time - timePrev; if (dtc > 0) lidRate = 0.6 * lidRate + 0.4 * (F.book.lidM - lidPrev) / dtc / cube.m0; else if (dtc < 0) lidRate = 0; lidPrev = F.book.lidM; timePrev = F.time; }   // the share of the water the lid condenses each second
      tickMs = nTick ? wTick / nTick : 0; fillMs = nFill ? wFill / nFill : 0; loopsS = loops / w; wTick = 0; nTick = 0; wFill = 0; nFill = 0; loops = 0; }
    if (dirty && now - lastFrame >= FRAME_MS && bufs.length >= 2) { lastFrame = now; post(); }
    if (busy) chan.port2.postMessage(0); else setTimeout(loop, 8);
  } catch (e) { failed = true; postMessage({ t: 'error', msg: String((e && e.stack) || e) }); setTimeout(loop, 50); }
}
// the page's messages. `set` carries the controls: tempK (the held faces' temperature), pressAtm, gravG, tiltXDeg,
// tiltYDeg and faces (which faces are held: all, top, floor, wall, none).
return (ev) => {
  const m = ev.data;
  try {
    switch (m.t) {
      case 'init': if (m.slice) SLICE_MS = m.slice; make(m.n || 15, m.T || 300); for (let i = 0; i < 4; i++) bufs.push(new Float32Array(ATLAS_FLOATS)); postMessage({ t: 'ready', n: cube.n }); if (!started) { started = true; loop(); } break;
      case 'set': cube.set(m); break;
      case 'shove': { cube.shove(m.ax, m.ay, m.az || 0); const q = cube.push; for (let a = 0; a < 3; a++) q[a] = Math.min(PUSH_MAX, Math.max(-PUSH_MAX, q[a])); break; }
      case 'seed': cube.seed(m.x, m.y); dirty = true; break;
      case 'reset': if (m.n && m.n !== cube.n) make(m.n, m.T || 300); else { cube.reset(m.T || 300); cube.F.guards = 0; failed = false; most = 0; } debt = 0; dirty = true; break;
      // the debt the engine may hold: a quarter second of the cube, or two of the page's frames when those ask for more
      case 'add': askedT += m.dt; if (!paused) { debt += m.dt; const cap = Math.max(DEBT_CAP, 2 * m.dt); if (debt > cap) debt = cap; } break;
      case 'pause': paused = !!m.on; break;
      case 'buf': bufs.push(m.a, m.b); break;
    }
  } catch (e) { postMessage({ t: 'error', msg: String((e && e.stack) || e) }); }
};
