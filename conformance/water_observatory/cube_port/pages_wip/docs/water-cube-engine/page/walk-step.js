// Work in progress: the water cube's step on the walk-based engine.
//
// The engine runs in a worker (walk-engine.worker.js): cells that hold water's totals (mass and energy) with momentum on
// their faces, the phase of every cell read from the sheet of water's phases. This module is the page's side of it. It
// is a step in fluid3d.js's sense: createFluid3D(gl, { createStep: createWalkStep() }) calls it with the two drawn
// fields, and it gives back
//   advance(dtSec, params)  asks the engine for dtSec more seconds of the cube and sends the page's controls when they
//                           have moved (params.targetT kelvin, params.pressAtm, params.gravG, params.tiltXDeg, tiltYDeg)
//   time                    seconds for the raymarcher's moving patterns
//   reset(tempK), seedIce(xNorm, yNorm), addSlosh(ax, ay, az)   the page's buttons
//   num                     the cube's own numbers for the HUD, from the engine's last picture (null before the first)
//   setGrid(n), grid        how many cells the engine runs across the cube
// The engine gives what it can inside the time asked; num.rate is the cube's seconds it gave in each second of the clock.
const ATLAS = 512;
// The page's shoves were written for the old step's units. One unit there is taken as 0.3 m/s2 here.
const SHOVE = 0.3;

export function createWalkStep(opts = {}) {
  return (gl, fields) => {
    let worker = null, num = null, shown = 0, grid = opts.n || 15, error = null, pictures = 0, ready = false, onPage = false;
    let lastT = NaN, lastP = NaN, lastG = NaN, lastX = NaN, lastY = NaN;
    const upload = (a, b) => {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.bindTexture(gl.TEXTURE_2D, fields.phase.a.tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ATLAS, ATLAS, gl.RGBA, gl.FLOAT, a);
      gl.bindTexture(gl.TEXTURE_2D, fields.air.a.tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ATLAS, ATLAS, gl.RGBA, gl.FLOAT, b);
    };
    const controlsMoved = () => { lastT = NaN; };
    const say = (msg) => { error = msg; if (opts.onError) opts.onError(msg); };
    // Where the browser gives this page no worker (opts.fallback is then the engine as a function), the engine runs
    // on the page's own thread, in shorter turns.
    const fallBack = (why) => {
      if (onPage || !opts.fallback) return false;
      onPage = true; try { if (worker) worker.terminate(); } catch (e) { /* it never started */ }
      console.warn("walk-step: no worker (" + why + "); the engine runs on the page's thread");
      start(opts.fallback, 6); controlsMoved(); return true;
    };
    function start(make, slice) {
      const wk = make(); worker = wk;
      wk.onmessage = (ev) => {
        if (wk !== worker) return;
        const m = ev.data;
        if (m.t === "frame") {
          upload(m.a, m.b); num = m.s; pictures++;
          wk.postMessage({ t: "buf", a: m.a, b: m.b }, [m.a.buffer, m.b.buffer]);
        } else if (m.t === "ready") {
          ready = true;
        } else if (m.t === "error") {
          say(m.msg);
        }
      };
      wk.onerror = (e) => { if (wk !== worker) return; if (!ready && fallBack(String((e && e.message) || "error"))) return; say(String((e && e.message) || e)); };
      wk.postMessage({ t: "init", n: grid, T: 300, slice });
    }
    try { start(opts.worker ? opts.worker : () => new Worker(opts.url || new URL("./walk-engine.worker.js", import.meta.url))); }
    catch (e) { if (!fallBack(String(e && e.message))) throw e; }
    if (opts.fallback) setTimeout(() => { if (!ready) fallBack("no answer in 8 s"); }, 8000);
    return {
      advance(dtSec, params = {}) {
        const T = params.targetT, p = params.pressAtm, g = params.gravG, x = params.tiltXDeg, y = params.tiltYDeg;
        if (T !== lastT || p !== lastP || g !== lastG || x !== lastX || y !== lastY) {
          worker.postMessage({ t: "set", tempK: T, pressAtm: p, gravG: g, tiltXDeg: x, tiltYDeg: y });
          lastT = T; lastP = p; lastG = g; lastX = x; lastY = y;
        }
        worker.postMessage({ t: "add", dt: dtSec });
        // the patterns the raymarcher moves (caustics, bubbles, the shimmer above the critical point) run at the
        // engine's pace: slower than asked when the engine gives less than was asked
        const f = num && num.asked > 0 ? Math.min(1, num.rate / num.asked) : 1;
        shown += dtSec * f;
      },
      get time() { return shown; },
      reset(tempK = 300) { worker.postMessage({ t: "reset", T: tempK, n: grid }); controlsMoved(); },
      seedIce(xNorm = 0.5, yNorm = 0.5) { worker.postMessage({ t: "seed", x: xNorm, y: yNorm }); },
      addSlosh(ax, ay, az = 0) { worker.postMessage({ t: "shove", ax: ax * SHOVE, ay: ay * SHOVE, az: az * SHOVE }); },
      setGrid(n, tempK = 300) { grid = n; worker.postMessage({ t: "reset", T: tempK, n }); controlsMoved(); },
      get grid() { return grid; },
      get num() { return num; },
      get error() { return error; },
      get pictures() { return pictures; },
      get onPage() { return onPage; },
      destroy() { worker.terminate(); },
    };
  };
}
