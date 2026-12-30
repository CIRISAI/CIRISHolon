// docs/water-cube/smooth.js: the page's hold on Holon-draw's smoother (engine/crates/holon-draw-fluid).
// The engine makes the water's states unevenly: a second of the water costs it more while the surface passes a layer
// of cells than while it lies still. The module keeps the last states and shows the water a little behind the engine,
// at a speed that changes slowly. At the time it shows, it draws the two pictures that cube-draw.js reads, with the
// surface rebuilt from the cells' shares. It moves nothing by itself: a cube that stands gives one picture for ever.
//
// createSmoother(bytes) starts it and gives back
//   put(key, m)      a state of an engine (beat-side.js, onState). Another key, or another pool of the same engine,
//                    begins anew at that state
//   tick(dt, pace)   the page's clock goes on by dt seconds. Gives the water's time to show
//   goal(), step()   the water's time the engine may run to, and the time from one state to the next
//   draw(one)        the picture at the time shown: { phase, air }, each a Uint16Array of 512 x 512 x 4 half floats,
//                    or null where it did not change. null in all where nothing changed. phase tells the water and
//                    the ice, and air how white each place is. one: liquid and vapour are one fluid, and no surface
//                    parts them
//   speed(), wait()  seconds of the water a second of the clock, and seconds of the clock behind the engine
// The pictures lie in the module's memory: a caller uses them before its next call.
export const SMOOTHER = { file: "holon_draw_fluid.wasm", size: 95953, sha256: "7c6c011425d51e5d8ebdc057b9c8b3cba88f5e5b8e708bfc106eb03751a0e7f5" };

export async function createSmoother(bytes) {
  const X = (await WebAssembly.instantiate(bytes, {})).instance.exports;
  let pool = null, at = NaN, one = null, fresh = false;
  const sheet = (place) => new Uint16Array(X.memory.buffer, place, 512 * 512 * 4);
  return {
    put(key, m) {
      const is = `${key} ${m.s.pools} ${m.s.n}`;
      if (is !== pool) { pool = is; X.fd_begin(m.s.n, m.s.dz); }
      const place = X.fd_next();
      new Float32Array(X.memory.buffer, place, m.cells.length).set(m.cells);
      X.fd_put(m.time, m.work); fresh = true;
    },
    tick(dt, pace) { const t = X.fd_tick(dt, pace); fresh = fresh || t !== at; return at = t; },
    goal: () => X.fd_goal(), step: () => X.fd_step(), speed: () => X.fd_speed(), wait: () => X.fd_wait(),
    draw(isOne) {
      if (!fresh && isOne === one) return null;
      fresh = false; one = isOne;
      const got = X.fd_draw(isOne ? 1 : 0);
      return got ? { phase: sheet(X.fd_phase()), air: got & 2 ? sheet(X.fd_air()) : null } : null;
    },
    level: () => X.fd_level(),
  };
}
