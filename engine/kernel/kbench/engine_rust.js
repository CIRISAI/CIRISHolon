// KBENCH-1 scene 1, the Rust engine: the shipped ladder wasm, driven through its own exports the way
// docs/ladder/index.html drives it, except that the page's `hl_view` is replaced by `hl_view_world`
// (SPEC_D1 section 9/10: the first statement of hl_view only, no caption, overlay, labels or nav tiles).
// This file is the engine-specific glue counted in M1.

// order-free hash of 52-byte records: the sum over records of a 32-bit FNV-1a (mod 2^32)
export function recordSetHash(bytes) {
  let s = 0;
  for (let o = 0; o + 52 <= bytes.length; o += 52) { let h = 0x811c9dc5; for (let j = 0; j < 52; j++) h = Math.imul(h ^ bytes[o + j], 0x01000193); s = (s + (h >>> 0)) >>> 0; }
  return s;
}

// per-kind multiset signature of 52-byte records: count, the sum of a 32-bit FNV-1a and the sum of a second 32-bit hash (different seed and prime), each mod 2^32
function addSet(map, kind, bytes) {
  const e = map[kind] || (map[kind] = [0, 0, 0]);
  for (let o = 0; o + 52 <= bytes.length; o += 52) { let h = 0x811c9dc5, g = 0x9747b28c; for (let j = 0; j < 52; j++) { h = Math.imul(h ^ bytes[o + j], 0x01000193); g = Math.imul(g ^ bytes[o + j], 0x5bd1e995) ^ (g >>> 15); } e[0]++; e[1] = (e[1] + (h >>> 0)) >>> 0; e[2] = (e[2] + (g >>> 0)) >>> 0; }
}
const setString = (map) => Object.keys(map).sort((a, b) => a - b).map((k) => `${k}:${map[k].join(":")}`).join(";");

export async function create({ P, W, H, gl, drawer }) {
  let w = null;
  let hostTextCalls = 0;
  const bytes = await (await fetch("./rust/holon_draw_ladder.wasm")).arrayBuffer();
  const mod = await WebAssembly.compile(bytes);
  const env = {};
  for (const im of WebAssembly.Module.imports(mod)) {
    if (im.module === "env" && im.name === "host_text") env.host_text = (ptr, len, style, out) => { hostTextCalls++; const o = new Float32Array(w.memory.buffer, out, 8); o.fill(0); o[4] = 1; o[5] = 1; return 0; };
    else (env[im.name] = () => 0);
  }
  const instance = await WebAssembly.instantiate(mod, { env });
  w = instance.exports;
  const initialBytes = w.memory.buffer.byteLength;

  // as the page: hl_band builds the ladder; the story's homes read nothing before it
  w.hl_band(0, 0, 0);
  let at = -1;
  for (let i = 0; i < w.hl_story_len(); i++) if (w.hl_story_scene(i) === 1) { at = i; break; }
  if (at < 0) throw new Error("scene 1 is not in the story");
  const home = { z: w.hl_story_home(at, 0), yaw: w.hl_story_home(at, 1), pitch: w.hl_story_home(at, 2) };
  w.hl_overlay(0, 0);
  w.hl_story_begin(at); // the page's railGo does this on entry
  // hl_inset is left at 0: no dock on this page, on either engine

  let npasses = 0;
  const batches = [], pool = [];

  return {
    name: "rust",
    home,
    // M3, first half: the page's `w.hl_advance(dt)` (index.html:292). Ladder::advance calls Scene::advance on
    // every scene; the ones with a simulation gate on "was I drawn last frame" (see KBENCH_NOTES.md).
    advance(dt) { w.hl_advance(dt); return -1; },
    // M3, second half: the world passes only. `clock` is tiles_in's unused argument.
    build() { npasses = w.hl_view_world(home.z, home.yaw, home.pitch, W, H, P.dpr, 0); return npasses; },
    // M4: the page's per-pass loop (index.html:300-312), unchanged: the hl_batch_* reads, typed-array views
    // on wasm memory, the depth clear, drawer.draw with the batches' own bytes.
    submit() {
      for (let p = 0; p < npasses; p++) {
        const m = w.hl_pass_batches(p); batches.length = 0;
        for (let i = 0; i < m; i++) {
          const b = pool[i] || (pool[i] = { offset: [0, 0, 0] });
          b.kind = w.hl_batch_kind(p, i); b.count = w.hl_batch_count(p, i); b.screen = !!w.hl_batch_screen(p, i); b.coarse = !!w.hl_batch_coarse(p, i);
          b.offset[0] = w.hl_batch_offset(p, i, 0); b.offset[1] = w.hl_batch_offset(p, i, 1); b.offset[2] = w.hl_batch_offset(p, i, 2);
          b.bytes = new Uint8Array(w.memory.buffer, w.hl_batch_ptr(p, i), b.count * 52);
          b.params = new Float32Array(w.memory.buffer, w.hl_batch_params(p, i), 32);
          batches.push(b);
        }
        gl.clear(gl.DEPTH_BUFFER_BIT);
        drawer.draw(batches, new Float32Array(w.memory.buffer, w.hl_pass_vp(p), 16), { viewport: [0, 0, W, H] });
      }
    },
    // untimed: the per-kind multiset signature of the world batches of pass 0 (KG1 part 2)
    kindSets() { const map = {}, m = w.hl_pass_batches(0); for (let i = 0; i < m; i++) if (!w.hl_batch_screen(0, i)) addSet(map, w.hl_batch_kind(0, i), new Uint8Array(w.memory.buffer, w.hl_batch_ptr(0, i), w.hl_batch_count(0, i) * 52)); return setString(map); },
    digest() { return npasses === 1 ? BigInt.asUintN(64, w.hl_pass_digest(0)) : null; },
    memBytes() { return w.memory.buffer.byteLength; },
    info() { return { initialBytes, npasses, hostTextCalls, home, imports: Object.keys(env) }; },
    // the camera the kernel page is handed (kbench.mjs passes it in `cam=`), read from the engine's own exports
    probe() {
      const p = 0, m = w.hl_pass_batches(p), bs = [];
      for (let i = 0; i < m; i++) bs.push({ kind: w.hl_batch_kind(p, i), count: w.hl_batch_count(p, i), screen: w.hl_batch_screen(p, i), coarse: w.hl_batch_coarse(p, i), offset: [0, 1, 2].map((a) => w.hl_batch_offset(p, i, a)), params: Array.from(new Float32Array(w.memory.buffer, w.hl_batch_params(p, i), 32)) });
      // the SPEC_A1 camera block of pass 0 (hl_acucam, cull = 0): written once, as the camera is fixed; and per batch an order-free hash of its records,
      // so the kernel page can say whether the post-acuity records are the same SET as the Rust batches (KG1's report)
      const ptr = w.hl_scratch(0x180), nb = w.hl_acucam(ptr);
      const acam = Array.from(new Uint8Array(w.memory.buffer, ptr, nb));
      for (let i = 0; i < m; i++) { const bytes = new Uint8Array(w.memory.buffer, w.hl_batch_ptr(p, i), bs[i].count * 52); bs[i].hash = recordSetHash(bytes); }
      return { npasses, home, acam, vp: Array.from(new Float32Array(w.memory.buffer, w.hl_pass_vp(p), 16)), batches: bs, digest: this.digest().toString(16).padStart(16, "0") };
    },
  };
}
