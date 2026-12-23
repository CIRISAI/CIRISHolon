// docs/water-cube/cube-engine.js: the page's side of the water cube's engine.
//
// The engine is walk-engine.js: cells that hold water's totals (mass and energy) with momentum on their faces, the
// state of every cell read from the sheet of water's phases (sheet5.bin), heat coming in and going out through the
// cube's six faces. It runs in a worker. Where a browser gives the page no worker, the same script runs on the page's
// own thread, in shorter turns.
//
// startEngine(opts) starts it. opts:
//   sheet            the bytes of sheet5.bin (an ArrayBuffer)
//   n                cells across the cube: 9, 15 or 27
//   onFrame(a, b)    the engine's two pictures (Float32Array(512 * 512 * 4) each), for the drawer
//   onError(text)    the engine stopped
//   source           the engine's script as text, where the page carries it inside itself (the one-file preview)
// It gives back
//   add(seconds)     asks for more of the cube's time; the engine gives what it can (num.rate says how much a second)
//   hold(on)         stops the cube's clock where it is (on) and lets it go again (off); time asked for meanwhile is dropped
//   set(controls)    { tempK, pressAtm, gravG, tiltXDeg, tiltYDeg, faces }: the held faces' temperature, the pressure
//                    of the air over the water, gravity, the tilt, and which faces are held (all, top, floor, wall, none)
//   cells()          a promise of every cell as the cube holds it now (the zoom's hand-down; cube-zoom.js reads it)
//   reset(tempK), setGrid(n), seedIce(x, y), shove(ax, ay, az)
//   num              the cube's own numbers from the engine's last picture (null before the first)
const SHOVE = 0.3;   // one unit of the page's push is 0.3 m/s2

export function startEngine(opts) {
  let worker = null, num = null, grid = opts.n || 15, error = null, pictures = 0, ready = false, onPage = false, last = "", askId = 0;
  const asks = new Map();
  const url = () => String(opts.url || new URL("./walk-engine.js", import.meta.url));
  const say = (msg) => { error = msg; if (opts.onError) opts.onError(msg); };
  const makeWorker = () => opts.source != null
    ? new Worker(URL.createObjectURL(new Blob([opts.source], { type: "text/javascript" })))
    : new Worker(url());
  // the engine's script on the page itself: it defines self.walkEngine and starts nothing by itself there
  const loadOnPage = () => new Promise((res, rej) => {
    if (typeof self.walkEngine === "function") { res(); return; }
    if (opts.source != null) { try { (0, eval)(opts.source); res(); } catch (e) { rej(e); } return; }
    const s = document.createElement("script");
    s.src = url(); s.onload = () => res(); s.onerror = () => rej(new Error("the engine's script did not load"));
    document.head.appendChild(s);
  });
  const makeOnPage = () => {
    const host = { onmessage: null, onerror: null }, scope = { onmessage: null };
    let dead = false, waiting = [];
    host.terminate = () => { dead = true; };
    const deliver = (m) => setTimeout(() => { if (dead) return; try { scope.onmessage({ data: m }); } catch (e) { if (host.onerror) host.onerror(e); } }, 0);
    host.postMessage = (m) => { if (waiting) waiting.push(m); else deliver(m); };
    loadOnPage().then(() => {
      self.walkEngine((m) => setTimeout(() => { if (!dead && host.onmessage) host.onmessage({ data: m }); }, 0), scope);
      const w = waiting; waiting = null; for (const m of w) deliver(m);
    }, (e) => { if (host.onerror) host.onerror(e); });
    return host;
  };
  const fallBack = (why) => {
    if (onPage) return false;
    onPage = true; try { if (worker) worker.terminate(); } catch (e) { /* it never started */ }
    console.warn("water cube: no worker (" + why + "); the engine runs on the page's thread");
    start(makeOnPage, 6); return true;
  };
  function start(make, slice) {
    const wk = make(); worker = wk; ready = false; last = "";
    wk.onmessage = (ev) => {
      if (wk !== worker) return;
      const m = ev.data;
      if (m.t === "frame") {
        opts.onFrame(m.a, m.b); num = m.s; pictures++;
        wk.postMessage({ t: "buf", a: m.a, b: m.b }, [m.a.buffer, m.b.buffer]);
      } else if (m.t === "cells") {
        const done = asks.get(m.id); asks.delete(m.id); if (done) done(m.c);
      } else if (m.t === "ready") {
        ready = true;
      } else if (m.t === "error") {
        say(m.msg);
      }
    };
    wk.onerror = (e) => { if (wk !== worker) return; const text = String((e && e.message) || e); if (!ready && fallBack(text)) return; say(text); };
    wk.postMessage({ t: "init", n: grid, T: 300, slice, sheet: opts.sheet });
  }
  try { start(makeWorker); } catch (e) { fallBack(String(e && e.message)); }
  setTimeout(() => { if (!ready && !error) fallBack("no answer in 8 s"); }, 8000);
  return {
    add(dtSec) { worker.postMessage({ t: "add", dt: dtSec }); },
    hold(on) { worker.postMessage({ t: "pause", on: !!on }); },
    set(c) { const key = JSON.stringify(c); if (key === last) return; last = key; worker.postMessage({ t: "set", ...c }); },
    reset(tempK = 300) { error = null; worker.postMessage({ t: "reset", T: tempK, n: grid }); last = ""; },
    setGrid(n, tempK = 300) { grid = n; error = null; worker.postMessage({ t: "reset", T: tempK, n }); last = ""; },
    seedIce(x = 0.5, y = 0.5) { worker.postMessage({ t: "seed", x, y }); },
    cells() { return new Promise((done) => { const id = ++askId; asks.set(id, done); worker.postMessage({ t: "cells", id }); }); },
    shove(ax, ay, az = 0) { worker.postMessage({ t: "shove", ax: ax * SHOVE, ay: ay * SHOVE, az: az * SHOVE }); },
    get grid() { return grid; },
    get num() { return num; },
    get error() { return error; },
    get pictures() { return pictures; },
    get onPage() { return onPage; },
    get ready() { return ready; },
  };
}
