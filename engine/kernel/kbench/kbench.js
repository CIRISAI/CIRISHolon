// KBENCH-1 harness page, shared by both engines. See KBENCH_NOTES.md for exactly what is inside each timed region.
//
// Per rendered frame, fixed dt (not wall clock, so both engines step identically):
//   untimed : gl.viewport, gl.clear(COLOR | DEPTH)                         (the page's own, index.html:287-289)
//   M3      : eng.advance(dt) ; eng.build()                                (engine builds the frame's marks; the kernel's build includes acuity_apply)
//   M4      : eng.submit()                                                 (page hands the marks to the GPU)
//   untimed : pixel readback at the stated measured-frame indices, digest at the stated frames
// 60 warm-up frames are discarded; the next `frames - 60` are measured.

const q = new URLSearchParams(location.search);
const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d);
const P = {
  engine: q.get("engine") || "rust",
  w: num("w", 1280), h: num("h", 800), dpr: num("dpr", 1),
  frames: num("frames", 660), warm: num("warm", 60), dt: q.has("dt") ? Number(q.get("dt")) : 1 / 60,
  digest: q.get("digest") || "sample", // all | sample (every 30th frame and the last) | none
  px: q.has("px") ? q.get("px").split(",").filter(Boolean).map(Number) : [],
  m2: q.has("m2"), probe: q.has("probe"), plant: q.get("plant") || "", kmode: q.get("kmode") || "resident", cull: q.get("cull") === "1",
  cam: q.has("cam") ? JSON.parse(q.get("cam")) : null,
};
const out = (window.__kbench_pending = { engine: P.engine, params: { ...P, cam: P.cam ? "(given)" : null } });
const fail = (e) => { window.__kbench = { error: String((e && e.stack) || e), engine: P.engine, params: out.params }; };
addEventListener("error", (e) => fail(e.error || e.message));
addEventListener("unhandledrejection", (e) => fail(e.reason));

try {
  const canvas = document.getElementById("c");
  const W = Math.round(P.w * P.dpr), H = Math.round(P.h * P.dpr);
  canvas.width = W; canvas.height = H; canvas.style.width = P.w + "px"; canvas.style.height = P.h + "px";
  // the page's context: antialias on, webgl2 first (index.html:63)
  const gl = canvas.getContext("webgl2", { antialias: true }) || canvas.getContext("webgl", { antialias: true });
  if (!gl) throw new Error("no WebGL");
  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  const env = {
    userAgent: navigator.userAgent, crossOriginIsolated: self.crossOriginIsolated === true, devicePixelRatio: devicePixelRatio,
    canvas: [W, H], webgl: typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext ? 2 : 1,
    renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    samples: gl.getParameter(gl.SAMPLES), preciseMemory: !!(performance.memory),
  };
  // the clock's tick, so a reader knows what a per-frame number can resolve
  { let best = Infinity; for (let i = 0; i < 400; i++) { const a = performance.now(); let b = a; while (b === a) b = performance.now(); best = Math.min(best, b - a); } env.timerTickMs = best; }

  const { createDrawer } = await import("./rust/draw.js"); // the SAME backend file for both engines
  const drawer = createDrawer(gl, {});
  const mod = await import(P.engine === "rust" ? "./engine_rust.js" : "./engine_kernel.js");
  const eng = await mod.create({ P, W, H, gl, drawer, cam: P.cam });

  const N = P.frames, warm = Math.min(P.warm, N);
  const m3 = new Float64Array(N), adv = new Float64Array(N), view = new Float64Array(N), m4 = new Float64Array(N);
  const isStep = new Uint8Array(N), kStep = new Int8Array(N).fill(-1);
  const digests = []; // [frame, hex]
  const sets = []; // [frame, per-kind multiset signature]
  const digestsPre = []; // [frame, hex] of the draw buffer before acuity (kernel only)
  const px = {};      // measured index -> Uint8Array (RGBA, bottom-up, as readPixels returns)
  const wantPx = new Set(P.px.map((i) => warm + i));
  const gc = typeof self.gc === "function" ? self.gc : null;
  const heap = () => { if (gc) gc(); return performance.memory ? performance.memory.usedJSHeapSize : null; };
  let wasmBefore = null, heapBefore = null;
  let owed = 0, started = false; // a replica of Grid::advance's cadence, to know which frames take an engine step (rate 2.0)
  let engineInfoFirst = null, camCheck = null, firstPresented = null, probeOut = null;
  const empty = P.plant === "empty"; // the plant: a harness that times an empty frame (KG2 must go red)
  const digestAt = (i) => (P.digest === "all" ? true : P.digest === "sample" ? i % 30 === 0 || i === N - 1 : false);
  const readPx = () => { const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };

  let i = 0;
  const finish = () => {
    const stat = (a) => {
      const m = Array.from(a.subarray(warm)), s = Array.from(a.subarray(warm)).filter((_, j) => isStep[warm + j]);
      const mean = (x) => (x.length ? x.reduce((p, c) => p + c, 0) / x.length : null);
      const med = (x) => { if (!x.length) return null; const y = x.slice().sort((p, c) => p - c); const n = y.length; return n % 2 ? y[(n - 1) / 2] : (y[n / 2 - 1] + y[n / 2]) / 2; };
      return { mean: mean(m), median: med(m), stepMean: mean(s), min: Math.min(...m), max: Math.max(...m), n: m.length, nStep: s.length };
    };
    const both = new Float64Array(N); for (let j = 0; j < N; j++) both[j] = m3[j] + m4[j];
    let mismatch = 0; if (P.engine === "kernel") for (let j = 1; j < N; j++) if (kStep[j] >= 0 && kStep[j] !== isStep[j]) mismatch++;
    const wasmAfter = eng.memBytes(), heapAfter = heap();
    window.__kb_px = (idx, k, chunk) => { const a = px[idx]; const s = a.subarray(k * chunk, Math.min(a.length, (k + 1) * chunk)); let bin = ""; for (let o = 0; o < s.length; o += 0x8000) bin += String.fromCharCode.apply(null, s.subarray(o, Math.min(s.length, o + 0x8000))); return btoa(bin); };
    window.__kbench = {
      engine: P.engine, params: out.params, env, frames: N, warm, measured: N - warm,
      M3: stat(m3), M3adv: stat(adv), M3view: stat(view), M4: stat(m4), M34: stat(both),
      stepFramesMeasured: Array.from(isStep.subarray(warm)).reduce((p, c) => p + c, 0), stepPatternMismatchVsKernel: mismatch,
      wasm: { bytesBeforeMeasured: wasmBefore, bytesAfter: wasmAfter, initial: eng.info().initialBytes },
      jsHeap: { before: heapBefore, after: heapAfter },
      digests, digestsPre, sets, pxIdx: Object.keys(px).map((x) => Number(x) - warm), pxBytes: W * H * 4,
      firstPresentedMs: firstPresented, engineInfo: eng.info(), engineInfoFirst, cameraCheck: camCheck,
      raw: { m3: Array.from(m3.subarray(warm), (x) => Math.round(x * 1e4) / 1e4), m4: Array.from(m4.subarray(warm), (x) => Math.round(x * 1e4) / 1e4), adv: Array.from(adv.subarray(warm), (x) => Math.round(x * 1e4) / 1e4), view: Array.from(view.subarray(warm), (x) => Math.round(x * 1e4) / 1e4), step: Array.from(isStep.subarray(warm)) },
    };
  };

  const tick = () => {
    if (i >= N) { finish(); return; }
    gl.viewport(0, 0, W, H);
    gl.clearColor(0.043, 0.059, 0.055, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (i === warm) { wasmBefore = eng.memBytes(); heapBefore = heap(); }
    // the cadence replica: frame i's advance sees `started` as the first build left it
    let step = 0;
    if (started) { owed = owed + 2.0 * P.dt; if (owed >= 1.0) { step = 1; owed = Math.min(owed - 1.0, 0.99); } } else step = 0;
    if (i === 0) step = 1; // the first build's ensure takes the first engine frame(s)
    isStep[i] = step;
    if (!empty) {
      const a = performance.now();
      const ks = eng.advance(P.dt);
      const b = performance.now();
      eng.build();
      const c = performance.now();
      eng.submit();
      const d = performance.now();
      adv[i] = b - a; view[i] = c - b; m3[i] = c - a; m4[i] = d - c; kStep[i] = ks;
    } else {
      const a = performance.now(); const b = performance.now(); m3[i] = b - a; m4[i] = 0; // times an empty frame
    }
    started = true;
    if (i === 0) {
      engineInfoFirst = eng.info();
      if (eng.bindCamera) camCheck = eng.bindCamera();
      if (P.probe && eng.probe) probeOut = eng.probe();
    }
    if (!empty && P.digest !== "none" && digestAt(i)) { const d = eng.digest(); digests.push([i, d === null ? null : d.toString(16).padStart(16, "0")]); }
    if (!empty && P.digest !== "none" && digestAt(i) && eng.kindSets) sets.push([i, eng.kindSets()]);
    if (!empty && P.digest !== "none" && digestAt(i) && eng.digestPre) digestsPre.push([i, eng.digestPre().toString(16).padStart(16, "0")]);
    if (wantPx.has(i)) px[i] = readPx();
    if (i === 0 && (P.m2 || P.probe)) {
      // M2: navigation start to the first PRESENTED frame: the next animation frame after the first draw
      requestAnimationFrame(() => { firstPresented = performance.now(); window.__kbench = { engine: P.engine, params: out.params, env, M2ms: firstPresented, camera: probeOut, cameraCheck: camCheck, engineInfo: eng.info() }; });
      return;
    }
    i++;
    if (i === 1) requestAnimationFrame(() => { firstPresented = performance.now(); requestAnimationFrame(tick); });
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
} catch (e) { fail(e); }
