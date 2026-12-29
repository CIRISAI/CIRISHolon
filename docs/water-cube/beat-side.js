// docs/water-cube/beat-side.js: the page's side of one water, for beat-engine.js. A fork of cube-engine.js.
// The page starts two, real water and the kernel's own, and draws one of them. Each runs in a worker of its own.
// Where a browser gives the page no worker, the same script runs on the page's thread, in shorter turns.
//
// startEngine(opts) starts it. opts:
//   water            the water's entry of waters.js
//   sheet            the bytes of that water's sheet of phases (an ArrayBuffer)
//   kernel           the bytes of kernel_s6a.wasm (an ArrayBuffer)
//   n                cells across the cube: 9, 15, 18 or 27
//   source           the engine's script as text, for the worker. The page also carries it as a script of its own, so
//                    that self.walkEngine stands on the page's thread too
//   onState(m)       a state of the engine: { cells, time, work, s }, the numbers of its cells (beat-engine.js, pack),
//                    the water's time, the engine's work so far in seconds, and the cube's numbers. The page draws it
//                    (smooth.js). It stays the page's until the next one comes, so the page can turn to a cube that
//                    stands
//   onError(text)    the engine stopped
// It gives back
//   pace(x)          so many seconds of the water a second, or 'max' for as fast as it goes. The engine gives what it
//                    can (num.rate says how much)
//   hold(on)         stops the cube's clock where it is (on) and lets it go again (off)
//   drawn(on)        whether the page draws this cube. One that is not drawn sends 4 states a second, for its
//                    numbers
//   play(goal, step) the page plays this cube out by its own clock: the engine runs to that time of the water and
//                    sends a state every step
//   set(controls)    { tempK, pressAtm, gravG, tiltXDeg, tiltYDeg, faces }
//   cells(), state(), reset(tempK), setGrid(n), shove(ax, ay, az), num and current, as on the site's page
//   last             the last state, or null
const SHOVE = 0.3;   // one unit of the page's push is 0.3 m/s2
// the kernel's module as the repository holds it; smoke-waters.mjs reads this against engine/kernel/
export const KERNEL = { file: "kernel_s6a.wasm", size: 303909, sha256: "cac89aad62f9e8c34e544490abb9f63660d13edb49b55e82e8cf3548c9c5f0f0" };
// the sides the page offers, in cells
export const GRIDS = [9, 15, 18, 27];
// an engine's turn before it looks at its messages again, milliseconds: in a worker; on the page's thread, drawn
// or not
const TURN = 12, TURN_PAGE = 6, TURN_HIDDEN = 3, HIDDEN_MS = 250, WAIT_MS = 15000;

export function startEngine(opts) {
  let worker = null, num = null, pools = 1, grid = opts.n || 15, error = null, states = 0, ready = false, onPage = false, lastSet = "", lastGoal = null, askId = 0, last = null, held = false, pace = 1, isDrawn = false;
  const asks = new Map();
  const say = (msg) => { error = msg; if (opts.onError) opts.onError(msg); };
  const makeWorker = () => new Worker(URL.createObjectURL(new Blob([opts.source], { type: "text/javascript" })));
  const makeOnPage = () => {
    const host = { onmessage: null, onerror: null }, scope = { onmessage: null };
    let dead = false;
    host.terminate = () => { dead = true; };
    host.postMessage = (m) => setTimeout(() => { if (dead) return; try { scope.onmessage({ data: m }); } catch (e) { if (host.onerror) host.onerror(e); } }, 0);
    // the page as one file carries the engine as a script of its own; the page on a server makes it from its text here
    if (typeof self.walkEngine !== "function") (0, eval)(opts.source);
    self.walkEngine((m) => setTimeout(() => { if (!dead && host.onmessage) host.onmessage({ data: m }); }, 0), scope);
    return host;
  };
  const share = () => worker.postMessage({ t: "draw", every: isDrawn ? 0 : HIDDEN_MS, slice: !onPage ? TURN : isDrawn ? TURN_PAGE : TURN_HIDDEN });
  const fallBack = (why) => {
    if (onPage) return false;
    onPage = true; try { if (worker) worker.terminate(); } catch (e) { /* it never started */ }
    console.warn("water cube: no worker (" + why + "); the engine runs on the page's thread");
    const push = pushed; start(makeOnPage, TURN_PAGE); if (push) worker.postMessage(push); return true;
  };
  let pushed = null;   // the push the page gave before the engine answered: an engine that starts again gets it too
  function start(make, slice) {
    const wk = make(); worker = wk; ready = false; lastSet = ""; lastGoal = null; pools = 1; last = null;
    wk.onmessage = (ev) => {
      if (wk !== worker) return;
      const m = ev.data;
      if (m.t === "frame") {
        const old = last; last = m; num = m.s; states++;
        opts.onState(m);
        if (old) wk.postMessage({ t: "buf", cells: old.cells }, [old.cells.buffer]);
      } else if (m.t === "cells" || m.t === "state") {
        const done = asks.get(m.id); asks.delete(m.id); if (done) done(m.t === "cells" ? m.c : m);
      } else if (m.t === "ready") {
        ready = true; pushed = null;
      } else if (m.t === "error") {
        say(m.msg);
      }
    };
    wk.onerror = (e) => { if (wk !== worker) return; const text = String((e && e.message) || "the browser refused it"); if (!ready && fallBack(text)) return; say(text); };
    wk.postMessage({ t: "init", n: grid, T: 300, slice, pace, sheet: opts.sheet, kernel: opts.kernel, water: opts.water });
    if (held) wk.postMessage({ t: "pause", on: true });
    share();
  }
  try { start(makeWorker, TURN); } catch (e) { fallBack(String(e && e.message)); }
  setTimeout(() => { if (!ready && !error) fallBack("no answer in " + WAIT_MS / 1000 + " s"); }, WAIT_MS);
  const pool = (T) => { error = null; pools++; worker.postMessage({ t: "reset", T, n: grid }); lastSet = ""; lastGoal = null; };
  return {
    pace(x) { if (x === pace) return; pace = x; worker.postMessage({ t: "pace", x }); },
    hold(on) { if (!!on === held) return; held = !!on; worker.postMessage({ t: "pause", on: held }); },
    drawn(on) { isDrawn = !!on; share(); if (!isDrawn && lastGoal !== null) { lastGoal = null; worker.postMessage({ t: "play", goal: null }); } },
    play(goal, step) { if (!isDrawn || !this.current || goal === lastGoal) return; lastGoal = goal; worker.postMessage({ t: "play", goal, step }); },
    set(c) { const key = JSON.stringify(c); if (key === lastSet) return; lastSet = key; worker.postMessage({ t: "set", ...c }); },
    reset(tempK = 300) { pool(tempK); },
    setGrid(n, tempK = 300) { grid = n; pool(tempK); },
    cells() { return new Promise((done) => { const id = ++askId; asks.set(id, done); worker.postMessage({ t: "cells", id }); }); },
    state() { return new Promise((done) => { const id = ++askId; asks.set(id, done); worker.postMessage({ t: "state", id }); }); },
    shove(ax, ay, az = 0) { const m = { t: "shove", ax: ax * SHOVE, ay: ay * SHOVE, az: az * SHOVE }; if (!ready) pushed = m; worker.postMessage(m); },
    get grid() { return grid; },
    get num() { return num; },
    get current() { return !!num && num.pools === pools; },   // the numbers are of the pool the page last asked for
    get last() { return last; },
    get error() { return error; },
    get states() { return states; },
    get onPage() { return onPage; },
    get ready() { return ready; },
  };
}
