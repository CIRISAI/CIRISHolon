// KBENCH-1 driver (Node). Serves kbench.html, launches headless Chrome over the DevTools protocol (the approach of
// engine/kernel/gpu/check.mjs: spawn google-chrome --headless=new, drive it over a WebSocket), runs the windows and
// engines of KBENCH1_STAKE.md, evaluates KG1..KG3 and B1..B5 and prints the branch.
//
//   node kbench.mjs [--quick] [--windows 1280x800@1,2560x1600@2,390x844@3] [--frames 660] [--repeats 2] [--m2-loads 9]
//                   [--out kbench_result.json] [--chrome google-chrome] [--with-kernel-bytes] [--plant empty|dropmark|colour:kernel, empty:rust]
//
// Needs Node's WebSocket (Node 22, or Node 20 with --experimental-websocket: this file re-executes itself with it).
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { dirname, join, extname } from "node:path";
import { tmpdir } from "node:os";

if (typeof WebSocket === "undefined") {
  const r = spawnSync(process.execPath, ["--experimental-websocket", ...process.argv.slice(1)], { stdio: "inherit" });
  process.exit(r.status ?? 1);
}

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const QUICK = flag("--quick");
const WINDOWS = (opt("--windows", QUICK ? "1280x800@1" : "1280x800@1,2560x1600@2,390x844@3")).split(",").map((s) => { const m = s.match(/^(\d+)x(\d+)@(\d+(?:\.\d+)?)$/); if (!m) throw new Error("bad window " + s); return { w: +m[1], h: +m[2], dpr: +m[3], name: s }; });
const FRAMES = Number(opt("--frames", QUICK ? 120 : 660));
const WARM = 60;
const REPEATS = Number(opt("--repeats", QUICK ? 1 : 2));
const M2_LOADS = Number(opt("--m2-loads", QUICK ? 3 : 9));
const OUT = opt("--out", join(here, "kbench_result.json"));
const CHROME = opt("--chrome", "google-chrome");
const WITH_KB = flag("--with-kernel-bytes");
const PLANT = opt("--plant", ""); // empty:kernel | empty:rust | dropmark:kernel | colour:kernel
const MEASURED = FRAMES - WARM;
const PX = [0, Math.floor(MEASURED / 2), MEASURED - 1];
const DT = 1 / 60;

// ---- static server --------------------------------------------------------------------------------
const routes = {
  "/kbench.html": join(here, "kbench.html"), "/kbench.js": join(here, "kbench.js"),
  "/engine_rust.js": join(here, "engine_rust.js"), "/engine_kernel.js": join(here, "engine_kernel.js"),
  "/rust/holon_draw_ladder.wasm": join(here, "rust", "holon_draw_ladder.wasm"),
  "/rust/draw.js": join(here, "rust", "draw.js"), "/rust/text.js": join(here, "rust", "text.js"),
  "/kernel.wasm": join(here, "..", "kernel.wasm"),
};
const types = { ".html": "text/html", ".js": "text/javascript", ".wasm": "application/wasm" };
for (const f of Object.values(routes)) if (!existsSync(f)) { console.error(`missing ${f} (run build_rust.sh for the rust/ files)`); process.exit(2); }
const server = createServer((req, res) => {
  const p = new URL(req.url, "http://x").pathname;
  const f = routes[p === "/" ? "/kbench.html" : p];
  if (!f) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": types[extname(f)] || "application/octet-stream", "cache-control": "no-store", "cross-origin-opener-policy": "same-origin", "cross-origin-embedder-policy": "require-corp", "cross-origin-resource-policy": "same-origin" });
  res.end(readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

// ---- Chrome over CDP -------------------------------------------------------------------------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function launch(win) {
  const dir = mkdtempSync(join(process.env.KBENCH_TMP || tmpdir(), "kbench-prof-"));
  const ch = spawn(CHROME, ["--headless=new", "--no-sandbox", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "--enable-precise-memory-info", "--js-flags=--expose-gc",
    "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows",
    "--hide-scrollbars", "--mute-audio", "--no-first-run", "--no-default-browser-check", `--window-size=${win.w},${win.h}`, "about:blank"], { stdio: "ignore" });
  let url = null;
  for (let i = 0; i < 200 && !url; i++) {
    await sleep(100);
    const pf = join(dir, "DevToolsActivePort");
    if (existsSync(pf)) { const [port, path] = readFileSync(pf, "utf8").split("\n"); url = `ws://127.0.0.1:${port}${path}`; }
  }
  if (!url) { ch.kill("SIGKILL"); throw new Error("Chrome did not start"); }
  const ws = new WebSocket(url);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pend = new Map(); const handlers = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const { r, j } = pend.get(d.id); pend.delete(d.id); d.error ? j(new Error(d.error.message)) : r(d.result); } else if (d.method) for (const h of handlers) h(d); };
  const send = (method, params = {}, sessionId) => new Promise((r, j) => { const i = ++id; pend.set(i, { r, j }); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); });
  const close = () => { try { ws.close(); } catch {} ch.kill("SIGKILL"); try { rmSync(dir, { recursive: true, force: true }); } catch {} };
  return { send, handlers, close, win };
}
async function openPage(b, url) {
  const { targetId } = await b.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await b.send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => b.send(m, p, sessionId);
  const logs = [];
  const h = (d) => { if (d.sessionId !== sessionId) return; if (d.method === "Runtime.exceptionThrown") logs.push("exception: " + JSON.stringify(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text)); if (d.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(d.params.type)) logs.push(d.params.type + ": " + d.params.args.map((a) => a.value ?? a.description).join(" ")); };
  b.handlers.push(h);
  await s("Page.enable"); await s("Runtime.enable"); await s("Network.enable"); await s("Network.setCacheDisabled", { cacheDisabled: true });
  await s("Emulation.setDeviceMetricsOverride", { width: b.win.w, height: b.win.h, deviceScaleFactor: b.win.dpr, mobile: false });
  await s("Page.navigate", { url });
  const ev = async (expression) => { const r = await s("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
  return { ev, logs, close: async () => { b.handlers.splice(b.handlers.indexOf(h), 1); await b.send("Target.closeTarget", { targetId }).catch(() => {}); } };
}
async function waitResult(pg, timeoutMs) {
  const t0 = Date.now();
  for (;;) {
    if (Date.now() - t0 > timeoutMs) throw new Error("timeout waiting for window.__kbench; page said: " + pg.logs.join(" | "));
    if (await pg.ev("!!window.__kbench")) break;
    await sleep(150);
  }
  const r = JSON.parse(await pg.ev("JSON.stringify(window.__kbench)"));
  if (r.error) throw new Error("page error: " + r.error + " " + pg.logs.join(" | "));
  return r;
}
const qs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
function pageUrl(win, engine, extra) {
  return `${BASE}/kbench.html?${qs({ engine: engine.startsWith("kernel") ? "kernel" : "rust", kmode: engine === "kernel_bytes" ? "bytes" : undefined, cull: engine === "kernel_cull1" ? 1 : undefined, w: win.w, h: win.h, dpr: win.dpr, frames: FRAMES, dt: DT, ...extra })}`;
}
const plantFor = (engine) => { const [what, who] = PLANT.split(":"); return what && who === (engine.startsWith("kernel") ? "kernel" : "rust") ? what : undefined; };

// one page load in its own Chrome: returns the result and (if asked) the pixels
async function runOnce(win, engine, extra, wantPixels) {
  const b = await launch(win);
  try {
    const pg = await openPage(b, pageUrl(win, engine, { plant: plantFor(engine), ...extra }));
    const r = await waitResult(pg, 600000 + FRAMES * 1000);
    r.consoleErrors = pg.logs;
    if (wantPixels && r.pxIdx && r.pxIdx.length) {
      r.pixels = {};
      for (const idx of r.pxIdx) {
        const chunk = 3_000_000, parts = [];
        for (let k = 0; k * chunk < r.pxBytes; k++) parts.push(Buffer.from(await pg.ev(`__kb_px(${idx + r.warm}, ${k}, ${chunk})`), "base64"));
        r.pixels[idx] = Buffer.concat(parts);
      }
    }
    return r;
  } finally { b.close(); }
}
// M2: several loads in one Chrome (one discarded first load so the GPU process is up), alternating the engines, the cache disabled
async function m2Loads(win, engines, n, cam) {
  const b = await launch(win), res = Object.fromEntries(engines.map((e) => [e, []]));
  try {
    for (let i = -1; i < n; i++) for (const e of engines) {
      const pg = await openPage(b, pageUrl(win, e, { m2: 1, cam: e.startsWith("kernel") ? cam : undefined, plant: undefined }));
      const r = await waitResult(pg, 600000);
      if (i >= 0) res[e].push(r.M2ms);
      await pg.close();
    }
  } finally { b.close(); }
  return res;
}

// ---- statistics -----------------------------------------------------------------------------------------
const mean = (x) => x.reduce((p, c) => p + c, 0) / x.length;
const median = (x) => { const y = x.slice().sort((p, c) => p - c), n = y.length; return n % 2 ? y[(n - 1) / 2] : (y[n / 2 - 1] + y[n / 2]) / 2; };
const f = (v, d = 3) => (v === null || v === undefined || Number.isNaN(v) ? "n/a" : Number(v).toFixed(d));
const pct = (a, b) => (b ? (100 * (a - b)) / b : NaN);

function pixelDiff(a, bb) {
  if (a.length !== bb.length) return { frac: 1, n: a.length / 4, bad: -1 };
  let bad = 0; const n = a.length / 4;
  for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - bb[i]) > 2 || Math.abs(a[i + 1] - bb[i + 1]) > 2 || Math.abs(a[i + 2] - bb[i + 2]) > 2 || Math.abs(a[i + 3] - bb[i + 3]) > 2) bad++;
  return { frac: bad / n, bad, n };
}
const sizeOf = (p) => { const b = readFileSync(p); return { raw: b.length, gzip9: gzipSync(b, { level: 9 }).length }; };

// ---- the run ------------------------------------------------------------------------------------------------
const result = { when: new Date().toISOString(), quick: QUICK, frames: FRAMES, warm: WARM, measured: MEASURED, dt: DT, repeats: REPEATS, m2Loads: M2_LOADS, plant: PLANT || null, windows: {} };
const sumSize = (...ps) => { const a = ps.map(sizeOf); return { raw: a.reduce((p, c) => p + c.raw, 0), gzip9: a.reduce((p, c) => p + c.gzip9, 0), parts: ps.map((p, i) => ({ file: p.replace(here + "/", ""), ...a[i] })) }; };
const M1 = {
  rust: sumSize(routes["/rust/holon_draw_ladder.wasm"], routes["/engine_rust.js"]),
  kernel: sumSize(routes["/kernel.wasm"], routes["/engine_kernel.js"]),
  shared_not_counted: sumSize(routes["/rust/draw.js"], routes["/kbench.js"]),
  // for reference: the glue the SHIPPED page carries for the Rust engine (its inline script, which is page logic as well, and the twin's adapter)
  rust_as_shipped_glue: (() => { const a = join(here, "..", "..", "..", "docs", "ladder", "index.html"), c = join(here, "..", "..", "crates", "holon-draw-ladder", "web", "holon-ladder.js"); return existsSync(a) && existsSync(c) ? sumSize(a, c) : null; })(),
};
result.M1 = M1;
const engines = ["rust", "kernel"];
const log = (...a) => console.error("[kbench]", ...a);

for (const win of WINDOWS) {
  log(`window ${win.name}`);
  const W = { win, runs: [], gate: {}, kg: {}, bars: {} };
  result.windows[win.name] = W;
  // the camera, from the Rust engine's own exports
  const probe = await runOnce(win, "rust", { probe: 1 }, false);
  const cam = probe.camera;
  W.camera = { acam_bytes: cam.acam?.length, home: cam.home, npasses: cam.npasses, vp: cam.vp, batches: cam.batches.map((b) => ({ kind: b.kind, count: b.count, offset: b.offset, coarse: b.coarse, screen: b.screen })), rustFrame0Digest: cam.digest };
  const camQ = JSON.stringify({ home: cam.home, vp: cam.vp, acam: cam.acam, batches: cam.batches });
  // gate run: every frame's digest, both engines (untimed)
  W.gate = {};
  for (const e of engines) { const r = await runOnce(win, e, { digest: "all", cam: e === "kernel" ? camQ : undefined }, false); W.gate[e] = { digests: r.digests, digestsPre: r.digestsPre, sets: r.sets, cameraCheck: r.cameraCheck, engineInfo: r.engineInfo, consoleErrors: r.consoleErrors, stepPatternMismatchVsKernel: r.stepPatternMismatchVsKernel }; }
  // timed runs: rust-kernel then kernel-rust, repeated (KG3)
  for (let rep = 1; rep <= REPEATS; rep++) {
    for (const order of [["rust", "kernel"], ["kernel", "rust"]]) {
      for (const e of order) {
        log(`  run ${rep} ${order.join("-")}: ${e}`);
        const r = await runOnce(win, e, { digest: "sample", px: PX.join(","), cam: e === "kernel" ? camQ : undefined }, true);
        W.runs.push({ rep, order: order.join("-"), engine: e, r });
      }
    }
    log(`  run ${rep} kernel_cull1`); W.runs.push({ rep, order: "extra", engine: "kernel_cull1", r: await runOnce(win, "kernel_cull1", { digest: "sample", px: PX.join(","), cam: camQ }, true) });
    if (WITH_KB) { log(`  run ${rep} kernel_bytes`); W.runs.push({ rep, order: "extra", engine: "kernel_bytes", r: await runOnce(win, "kernel_bytes", { digest: "sample", px: PX.join(","), cam: camQ }, true) }); }
  }
  // M2
  log("  M2 loads");
  W.m2 = await m2Loads(win, WITH_KB ? [...engines, "kernel_bytes"] : engines, M2_LOADS, camQ);

  // ---- evaluate ----
  const of = (e) => W.runs.filter((x) => x.engine === e);
  const agg = (e, k, s) => mean(of(e).map((x) => x.r[k][s]));
  const S = {};
  for (const e of [...engines, "kernel_cull1", ...(WITH_KB ? ["kernel_bytes"] : [])]) {
    const rs = of(e);
    S[e] = {
      M3: agg(e, "M3", "mean"), M3a: agg(e, "M3", "median"), M3b: agg(e, "M3", "stepMean"), M3min: Math.min(...rs.map((x) => x.r.M3.min)), M3max: Math.max(...rs.map((x) => x.r.M3.max)),
      M3adv: agg(e, "M3adv", "mean"), M3view: agg(e, "M3view", "mean"), M4: agg(e, "M4", "mean"), M4med: agg(e, "M4", "median"), M34: agg(e, "M34", "mean"),
      M2: W.m2[e] ? median(W.m2[e]) : null, M2all: W.m2[e] ?? [],
      wasmGrowth: Math.max(...rs.map((x) => x.r.wasm.bytesAfter - x.r.wasm.bytesBeforeMeasured)), wasmBytes: rs[0].r.wasm.bytesAfter,
      heapGrowth: rs.every((x) => x.r.jsHeap.before !== null) ? mean(rs.map((x) => x.r.jsHeap.after - x.r.jsHeap.before)) : null,
      perRunM3: rs.map((x) => ({ rep: x.rep, order: x.order, M3: x.r.M3.mean })),
    };
  }
  W.stats = S;
  // KG1 (KBENCH1_AMEND2), three parts, green when all hold at every frame compared:
  //  1. before acuity, the kernel's draw_digest equals the shipped wasm's hl_pass_digest(0) (KG1pre);
  //  2. after acuity_apply at cull = 0, per kind the multiset of 52-byte records the kernel hands the page equals the Rust batches' (count and two order-free hashes);
  //  3. the level each record gets is the referee's: A1's own gates (gateacu.mjs), NOT run here.
  // The level histogram per kind (frame 0) is kept in the result either way.
  {
    const a = W.gate.rust.digests, kp = W.gate.kernel.digestsPre || []; let firstPre = null;
    for (let i = 0; i < Math.max(a.length, kp.length); i++) if (!a[i] || !kp[i] || a[i][1] !== kp[i][1]) { firstPre = { frame: a[i]?.[0] ?? kp[i]?.[0], rust: a[i]?.[1], kernel: kp[i]?.[1] }; break; }
    const cmpSets = (rs, ks) => { for (let i = 0; i < Math.max(rs.length, ks.length); i++) if (!rs[i] || !ks[i] || rs[i][1] !== ks[i][1]) return { frame: rs[i]?.[0] ?? ks[i]?.[0], rust: rs[i]?.[1], kernel: ks[i]?.[1] }; return null; };
    const firstSet = cmpSets(W.gate.rust.sets || [], W.gate.kernel.sets || []);
    let sampledSet = null;
    for (let rep = 1; rep <= REPEATS && !sampledSet; rep++) for (const x of of("rust").filter((z) => z.rep === rep)) for (const y of of("kernel").filter((z) => z.rep === rep)) { sampledSet = sampledSet || cmpSets(x.r.sets || [], y.r.sets || []); }
    let sampledPre = null;
    for (let rep = 1; rep <= REPEATS && !sampledPre; rep++) for (const x of of("rust").filter((z) => z.rep === rep)) for (const y of of("kernel").filter((z) => z.rep === rep)) for (let i = 0; i < x.r.digests.length && !sampledPre; i++) if (x.r.digests[i][1] !== y.r.digestsPre[i]?.[1]) sampledPre = { frame: x.r.digests[i][0], rust: x.r.digests[i][1], kernel: y.r.digestsPre[i]?.[1] };
    const cc = W.gate.kernel.cameraCheck;
    const camOk = cc && cc.kindsCountsMatch && cc.paramsMatch && cc.offsetsConsistentPerTile;
    const acuOk = !!(cc && cc.acuity && cc.acuity.applyReturned >= 0 && cc.acuity.tileIdsAllInTable);
    const n = W.gate.rust.digests.length;
    const p1 = !firstPre && !sampledPre && !!camOk && n === FRAMES, p2 = !firstSet && !sampledSet && acuOk && (W.gate.rust.sets || []).length === FRAMES;
    W.kg.KG1 = { green: p1 && p2, part1_preAcuityDigest: p1, part2_recordMultisets: p2, part3: "not run here (gateacu.mjs)", frames: n, firstPreMismatch: firstPre, sampledPreMismatch: sampledPre, firstSetMismatch: firstSet, sampledSetMismatch: sampledSet, levelsPerKind: cc?.acuity?.perKind, cameraCheck: cc, stepPatternMismatchVsKernel: W.gate.kernel.stepPatternMismatchVsKernel };
  }
  // KG2: pixels of the timed runs, kernel against rust, same frame index, same run
  {
    const diffs = [];
    for (const x of of("rust")) for (const y of of("kernel").filter((z) => z.rep === x.rep && z.order === x.order)) for (const idx of x.r.pxIdx) { const d = pixelDiff(x.r.pixels[idx], y.r.pixels[idx]); diffs.push({ rep: x.rep, order: x.order, measuredFrame: idx, ...d }); }
    const blank = (b) => { let nz = 0; for (let i = 0; i < b.length; i += 4) if (Math.abs(b[i] - 11) > 2 || Math.abs(b[i + 1] - 15) > 2 || Math.abs(b[i + 2] - 14) > 2) nz++; return nz; };
    const r0 = of("rust")[0].r, drawn = blank(r0.pixels[r0.pxIdx[r0.pxIdx.length - 1]]) / (r0.pxBytes / 4);
    W.kg.KG2 = { green: diffs.length > 0 && diffs.every((d) => d.frac <= 0.001) && drawn > 0, worstFraction: Math.max(...diffs.map((d) => d.frac)), diffs, rustNonBackgroundFraction: drawn, bar: "at most 0.1% of pixels differ by more than 2 of 255 in any channel" };
  }
  { const ds = []; for (const x of of("rust")) for (const y of of("kernel_cull1").filter((z) => z.rep === x.rep)) for (const idx of x.r.pxIdx) ds.push(pixelDiff(x.r.pixels[idx], y.r.pixels[idx]).frac); W.kg.cull1Px = ds.length ? Math.max(...ds) : null; }
  // KG3: M3 means of the two runs agree to 10% for each engine
  {
    const g = {};
    if (REPEATS < 2) g.note = "one repeat: KG3 not evaluated";
    else for (const e of engines) { const per = []; for (let rep = 1; rep <= REPEATS; rep++) per.push(mean(of(e).filter((x) => x.rep === rep).map((x) => x.r.M3.mean))); g[e] = { perRun: per, spread: Math.abs(per[0] - per[1]) / mean(per) }; }
    W.kg.KG3 = { green: REPEATS >= 2 ? engines.every((e) => g[e].spread <= 0.10) : null, ...g };
  }
  // the bars
  const R = S.rust, K = S.kernel;
  W.bars = {
    B1: { holds: K.M3 <= 0.5 * R.M3, kernel: K.M3, rust: R.M3, ratio: K.M3 / R.M3 },
    B2: { holds: K.M3 + K.M4 < R.M3 + R.M4, kernel: K.M3 + K.M4, rust: R.M3 + R.M4, ratio: (K.M3 + K.M4) / (R.M3 + R.M4) },
    B3: { holds: M1.kernel.gzip9 <= 0.5 * M1.rust.gzip9, kernel: M1.kernel.gzip9, rust: M1.rust.gzip9, ratio: M1.kernel.gzip9 / M1.rust.gzip9 },
    B4: { holds: K.M2 < R.M2, kernel: K.M2, rust: R.M2 },
    B5: { holds: K.wasmGrowth === 0, kernel: K.wasmGrowth, rust: R.wasmGrowth },
  };
  W.kernelM3Lower = K.M3 < R.M3;
}

// ---- verdict ----
const wins = Object.values(result.windows);
const gatesGreen = wins.every((w) => w.kg.KG1.green && w.kg.KG2.green && w.kg.KG3.green !== false);
const all = (b) => wins.every((w) => w.bars[b].holds);
let branch;
if (!gatesGreen) branch = "NOT READ: a gate is red (KG1, KG2 or KG3); no branch is taken";
else if (["B1", "B2", "B3", "B4", "B5"].every(all)) branch = "CLEARS: B1 to B5 hold on all windows";
else if (all("B2") && all("B4") && all("B5") && wins.every((w) => w.kernelM3Lower)) branch = "FASTER, NOT BY TWO: B2, B4, B5 hold and the kernel's M3 is lower but more than half";
else branch = "NOT FASTER: otherwise";
result.branch = branch; result.gatesGreen = gatesGreen;
const note = QUICK ? "QUICK RUN, NOT THE STAKED RUN (1 window, short, 1 repeat)" : null;
result.note = note;

// ---- print ----
console.log(note ? `*** ${note} ***` : "KBENCH-1 scene 1");
console.log(`M1 bytes (wasm + engine glue): rust ${M1.rust.raw} raw / ${M1.rust.gzip9} gz9; kernel ${M1.kernel.raw} raw / ${M1.kernel.gzip9} gz9 (ratio ${f(M1.kernel.gzip9 / M1.rust.gzip9, 3)}); shared draw.js+kbench.js not counted: ${M1.shared_not_counted.raw} raw`);
if (M1.rust_as_shipped_glue) console.log(`   (the shipped page's own glue for the Rust engine, for reference: ${M1.rust_as_shipped_glue.raw} raw / ${M1.rust_as_shipped_glue.gzip9} gz9, not counted)`);
for (const w of wins) {
  const S = w.stats, R = S.rust, K = S.kernel;
  console.log(`\n== window ${w.win.name}  (canvas ${w.win.w * w.win.dpr}x${w.win.h * w.win.dpr}) ==`);
  { const k1 = w.kg.KG1, a = k1.cameraCheck?.acuity;
    console.log(`KG1 same scene: ${k1.green ? "green" : "RED"}  part 1 pre-acuity digest ${k1.part1_preAcuityDigest ? "ok" : "RED"}, part 2 per-kind record multisets ${k1.part2_recordMultisets ? "ok" : "RED"}, part 3 ${k1.part3}; frames ${k1.frames}${k1.firstPreMismatch ? "  pre mismatch " + JSON.stringify(k1.firstPreMismatch) : ""}${k1.firstSetMismatch ? "  set mismatch " + JSON.stringify(k1.firstSetMismatch) : ""}${k1.sampledSetMismatch ? "  sampled set mismatch " + JSON.stringify(k1.sampledSetMismatch) : ""}`);
    if (a) { console.log(`   acuity at frame 0: apply returned ${a.applyReturned}; rows out ${a.rowsOut} vs Rust batches ${a.rustBatches}; certificate ${JSON.stringify(a.cert)}`); for (const [kd, e] of Object.entries(a.perKind)) console.log(`   kind ${kd}: rust ${e.rust.count} marks, kernel ${e.kernel.count} marks by level ${JSON.stringify(e.levels)}`); } }
  console.log(`KG2 same picture: ${w.kg.KG2.green ? "green" : "RED"}  worst fraction of pixels differing by >2: ${f(100 * w.kg.KG2.worstFraction, 4)} %  (rust frame drawn: ${f(100 * w.kg.KG2.rustNonBackgroundFraction, 2)} % non-background)`);
  console.log(`KG3 quiet machine: ${w.kg.KG3.green === null ? "not evaluated (one repeat)" : w.kg.KG3.green ? "green" : "RED"}${w.kg.KG3.rust ? `  spread rust ${f(100 * w.kg.KG3.rust.spread, 1)} %, kernel ${f(100 * w.kg.KG3.kernel.spread, 1)} %` : ""}`);
  const rows = [
    ["M3 mean ms (bars read this)", R.M3, K.M3], ["M3a median ms", R.M3a, K.M3a], ["M3b step-frame mean ms", R.M3b, K.M3b],
    ["  of M3: advance (d1_frame) ms", R.M3adv, K.M3adv], ["  of M3: view/build ms", R.M3view, K.M3view],
    ["M4 mean ms", R.M4, K.M4], ["M4 median ms", R.M4med, K.M4med], ["M3 + M4 mean ms", R.M34, K.M34],
    ["M2 median ms (first presented frame)", R.M2, K.M2], ["M5 wasm memory growth, bytes", R.wasmGrowth, K.wasmGrowth], ["M5 wasm memory total, bytes", R.wasmBytes, K.wasmBytes], ["M5 JS heap growth, bytes", R.heapGrowth, K.heapGrowth],
  ];
  console.log("metric".padEnd(40) + "rust".padStart(14) + "kernel".padStart(14) + "kernel/rust".padStart(13));
  for (const [n, a, b] of rows) console.log(n.padEnd(40) + f(a, 3).padStart(14) + f(b, 3).padStart(14) + (a ? f(b / a, 3) : "n/a").padStart(13));
  { const C = S.kernel_cull1; const ci = w.runs.find((x) => x.engine === "kernel_cull1")?.r.engineInfo; console.log(`(extra series kernel-cull1, never in the bars: M3 mean ${f(C.M3)} ms (median ${f(C.M3a)}), M4 mean ${f(C.M4)} ms, M3+M4 ${f(C.M34)} ms${ci ? `; certificate input ${ci.cert.input} emitted ${ci.cert.emitted} culled_off ${ci.cert.culled_off} culled_behind ${ci.cert.culled_behind}` : ""}; pixels vs rust, worst fraction >2: ${f(100 * (w.kg.cull1Px ?? NaN), 4)} %)`); }
  if (S.kernel_bytes) console.log(`(extra series kernel with per-batch bytes uploads, as the Rust page hands them: M4 mean ${f(S.kernel_bytes.M4)} ms, M3+M4 ${f(S.kernel_bytes.M34)} ms, M2 ${f(S.kernel_bytes.M2)} ms)`);
  console.log(`per-run M3 mean (rep, order): ` + ["rust", "kernel"].map((e) => e + " " + S[e].perRunM3.map((x) => `${f(x.M3)}(${x.rep},${x.order})`).join(" ")).join("  |  "));
  console.log("bars: " + Object.entries(w.bars).map(([k, v]) => `${k} ${v.holds ? "HOLDS" : "fails"}`).join("  "));
}
console.log(`\nBRANCH: ${branch}`);
// drop the pixels from the saved result
for (const w of wins) for (const x of w.runs) delete x.r.pixels;
writeFileSync(OUT, JSON.stringify(result, null, 1));
console.log(`wrote ${OUT}`);
server.close();
process.exit(0);
