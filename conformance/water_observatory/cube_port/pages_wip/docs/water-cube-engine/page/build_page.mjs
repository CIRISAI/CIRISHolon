// Scratch: the work-in-progress water-cube page, made from the repository's own page and renderer by named edits.
//   node build_page.mjs <repository checkout> <out dir> [single-file.html]
// Out dir gets water-cube/index.html, holon-draw/{fluid3d.js, walk-step.js, walk-engine.worker.js, draw.js} and, when
// WASM=<path> is set, workbench/holon_render.wasm (the molecule tier). The single file has everything but the molecules.
import fs from 'node:fs';
import path from 'node:path';
const [repo, out, single] = process.argv.slice(2);
const here = new URL('./', import.meta.url).pathname;
const count = (s, a) => s.split(a).length - 1;
const sub = (s, a, b, n = 1) => { const c = count(s, a); if (c !== n) throw new Error(`expected ${n}, found ${c}: ${a.slice(0, 90)}`); return s.split(a).join(b); };
// replace from the start of `a` up to (not including) `b`
const span = (s, a, b, text) => { if (count(s, a) !== 1) throw new Error(`span start, found ${count(s, a)}: ${a.slice(0, 90)}`); const i = s.indexOf(a), j = s.indexOf(b, i + a.length); if (j < 0) throw new Error('span end: ' + b.slice(0, 90)); return s.slice(0, i) + text + s.slice(j); };
const cut = (s, a, b) => { if (count(s, a) !== 1) throw new Error(`cut start, found ${count(s, a)}: ${a.slice(0, 90)}`); const i = s.indexOf(a), j = s.indexOf(b, i + a.length); if (j < 0) throw new Error('cut end: ' + b.slice(0, 90)); return s.slice(i, j); };

// ---------------------------------------------------------------- the renderer: fluid3d.js takes a step of the page's
let f3 = fs.readFileSync(path.join(repo, 'docs/holon-draw/fluid3d.js'), 'utf8');
f3 = sub(f3, 'export function createFluid3D(gl) {', `// THE STEP. options.createStep(gl, fields) replaces the Navier-Stokes passes of this file, as options.createStep does in
// fluid3d-webgpu.js. fields = { phase, air, N, TILES, ATLAS }: the two drawn fields, each a 512 x 512 float picture of
// 8 x 8 tiles (slice z is tile (z mod 8, z div 8)); the step leaves the state to draw in phase.a.tex and air.a.tex. It
// returns { advance(dtSec, params), time, reset(tempK), seedIce(xNorm, yNorm, sinks), addSlosh(ax, ay, az) }, and the
// object this function returns carries it as \`engine\`. A step of the page's gives the vapour inside the liquid in
// air.a, and the raymarcher draws its bubbles from that (uBubbleField) and not from the temperature.
export function createFluid3D(gl, options = {}) {`);
f3 = sub(f3, '  const progs = {\n    initPhase: link(gl, QUAD_VS, INIT_PHASE_FS),', '  const progs = options.createStep ? { raymarch: link(gl, QUAD_VS, RAYMARCH_FS) } : {\n    initPhase: link(gl, QUAD_VS, INIT_PHASE_FS),');
f3 = sub(f3, '  const phase = makePingPong(gl, useFloat);\n  const air   = makePingPong(gl, useFloat);',
  '  // a step of the page\'s writes floats into the drawn fields, so they are float textures whether or not this browser\n  // can also render into them\n  const phase = makePingPong(gl, useFloat || Boolean(options.createStep));\n  const air   = makePingPong(gl, useFloat || Boolean(options.createStep));');
f3 = sub(f3, '  let simTime = 0;\n  let sloshAcc = [0, 0, 0];\n', '  let simTime = 0;\n  let sloshAcc = [0, 0, 0];\n  const engine = options.createStep ? options.createStep(gl, { phase, air, N, TILES, ATLAS }) : null;\n');
f3 = sub(f3, '    gl.uniform1f(gl.getUniformLocation(progs.raymarch, "uTime"), simTime);\n',
  '    gl.uniform1f(gl.getUniformLocation(progs.raymarch, "uTime"), engine ? engine.time : simTime);\n    gl.uniform1f(gl.getUniformLocation(progs.raymarch, "uBubbleField"), engine ? 1.0 : 0.0);\n');
f3 = sub(f3, 'uniform float uDropSector; // 0=none, 1=drop ice sector, 2=drop cloud/vapor sector (Rule 18 frame-as-consumer!)\nout vec4 fragColor;',
  'uniform float uDropSector; // 0=none, 1=drop ice sector, 2=drop cloud/vapor sector (Rule 18 frame-as-consumer!)\nuniform float uBubbleField; // 1 = air.a holds the vapour inside the liquid (a step of the page\'s); 0 = bubbles where T > uBoilT\nout vec4 fragColor;');
f3 = sub(f3, '        if (T > uBoilT && !isMetal) {\n          float sh = clamp((T - uBoilT) / 60.0, 0.0, 1.5);',
  '        float bubSh = (uBubbleField > 0.5) ? clamp(air.a * 6.0, 0.0, 1.5) : clamp((T - uBoilT) / 60.0, 0.0, 1.5);\n        if (bubSh > 0.0 && !isMetal) {\n          float sh = bubSh;');
f3 = sub(f3, '  reset(300.0);\n  return {', '  if (!engine) reset(300.0);\n  return {');
f3 = sub(f3, '    reset,\n    seedIce,\n    addSlosh,\n    step,\n    render,',
  '    reset: engine ? (tempK) => engine.reset(tempK) : reset,\n    seedIce: engine ? (x, y, sinks) => engine.seedIce(x, y, sinks) : seedIce,\n    addSlosh: engine ? (ax, ay, az) => engine.addSlosh(ax, ay, az) : addSlosh,\n    step: engine ? (dtSec, params) => engine.advance(dtSec, params) : step,\n    engine,\n    render,');

// ---------------------------------------------------------------- the page: index.html with the cube's engine swapped
let pg = fs.readFileSync(path.join(repo, 'docs/water-cube/index.html'), 'utf8');
const TITLE = '<title>CIRISHolon · 1 km³ Water Cube (holon-draw WebGL2 · FSD-W1)</title>';
pg = sub(pg, TITLE, '<title>CIRISHolon · Water Cube, the new engine (work in progress)</title>');
pg = sub(pg, '    <span class="pill"><b id="s-fps">60</b> fps</span>\n', '    <span class="pill"><b id="s-fps">60</b> fps</span>\n    <span class="pill" style="color:#ffd580">Work in progress: the new engine</span>\n');
// the pill that held the old world's certificate now holds the engine's own books
pg = pg.replace(/<span class="pill" id="s-cert" title="[^"]*">.*<\/span>\n/, () => { return '<span class="pill" id="s-cert" title="The engine\'s own checks. Energy gap: the energy the cube holds against what was put in and taken out, as a share of the most it has held. Water kept: the share of the water still in the cube. Off the sheet: cells whose state the sheet of water\'s phases does not hold. Real time: seconds of the cube the engine runs in a second of the clock. Δpx: what the picture changes when the ice or the cloud is left out (the page\'s drop test).">Books <b>…</b></span>\n'; });
if (!pg.includes('id="s-cert" title="The engine')) throw new Error('the certificate pill was not found');
pg = sub(pg, '<b id="s-scale">1 km³ cube (500 Mt H₂O)</b>', '<b id="s-scale">water cube</b>');
// the sliders stay inside what the engine holds: the sheet's cold edge, its top pressure, and tilts with a floor below the water
pg = sub(pg, '<input id="sl-temp" type="range" min="160" max="690" step="1" value="300" />', '<input id="sl-temp" type="range" min="205" max="690" step="1" value="300" />');
pg = sub(pg, '<input id="sl-press" type="range" min="-3" max="5" step="0.04" value="0" />', '<input id="sl-press" type="range" min="-3" max="4.78" step="0.02" value="0" />');
pg = sub(pg, '<input id="sl-tx" type="range" min="-180" max="180" step="1" value="0" />', '<input id="sl-tx" type="range" min="-60" max="60" step="1" value="0" />');
pg = sub(pg, '<input id="sl-ty" type="range" min="-180" max="180" step="1" value="0" />', '<input id="sl-ty" type="range" min="-60" max="60" step="1" value="0" />');
pg = sub(pg, 'title="Plant a crystal seed so ice propagates outward"', 'title="Takes heat out of a patch of the surface, enough to freeze half of it"');
pg = sub(pg, 'title="Toggle 0 G Microgravity (ISS): surface tension coalesces water into a floating 3D sphere!"', 'title="Turns gravity off and on. This engine has no surface tension, so the water does not pull into a ball."');
pg = sub(pg, '        <button id="b-reset">↺ Reset</button>', `        <select id="sel-grid" title="How many cells the engine runs across the cube. More cells show more detail and run slower.">
          <option value="9">9³ cells (fastest)</option>
          <option value="15" selected>15³ cells</option>
          <option value="27">27³ cells (finest)</option>
        </select>
        <button id="b-reset">↺ Reset</button>`);

pg = sub(pg, '    import { createDrawer } from "../holon-draw/draw.js";\n    import { createFluid3D } from "../holon-draw/fluid3d.js";\n',
  '    /*MODULES*/\n    import { createDrawer } from "../holon-draw/draw.js";\n    import { createFluid3D } from "../holon-draw/fluid3d.js";\n    import { createWalkStep } from "../holon-draw/walk-step.js";\n    const walkWorker = undefined, walkFallback = undefined;\n    /*END MODULES*/\n');
pg = sub(pg, '    const useWebGPU = new URLSearchParams(location.search).get("gpu") === "1";',
  '    const useWebGPU = new URLSearchParams(location.search).get("gpu") === "1";\n    if (useWebGPU) { fail("The new engine draws with WebGL2 so far. Open this page without ?gpu=1."); throw new Error("no WebGPU step yet"); }\n    const startCells = [9, 15, 27].includes(Number(new URLSearchParams(location.search).get("cells"))) ? Number(new URLSearchParams(location.search).get("cells")) : 15;');
pg = sub(pg, '      drawer = createDrawer(gl, {});\n      const isWebGL2 = (typeof WebGL2RenderingContext !== "undefined") && (gl instanceof WebGL2RenderingContext);\n      fluid3d = isWebGL2 ? createFluid3D(gl) : null;\n',
  `      const isWebGL2 = (typeof WebGL2RenderingContext !== "undefined") && (gl instanceof WebGL2RenderingContext);
      if (!isWebGL2) { fail("This page needs WebGL2."); throw new Error("No WebGL2"); }
      drawer = createDrawer ? createDrawer(gl, {}) : null;
      // The cube's engine: cells of water's totals in a worker, their phases read from the sheet (walk-step.js).
      fluid3d = createFluid3D(gl, { createStep: createWalkStep({ n: startCells, worker: walkWorker, fallback: walkFallback, onError: (m) => { engineError = m; console.error(m); } }) });
`);
pg = sub(pg, '    let drawer, fluid3d;\n', '    let drawer, fluid3d, engineError = null;\n');
// the Rust world stays for the molecules of the zoom; the cube's dynamics are the new engine's
pg = span(pg, '    // Load our shared SIMD128 holon_render.wasm (zero duplicate binaries!)', '    const state = {', `    /*WASM*/
    // holon_render.wasm draws the molecules of the zoom. The cube itself runs on the engine above.
    const wasmResp = await fetch("../workbench/holon_render.wasm");
    if (!wasmResp.ok) { fail("Failed to fetch holon_render.wasm (" + wasmResp.status + ")"); throw new Error("fetch"); }
    const { instance } = await WebAssembly.instantiate(await wasmResp.arrayBuffer(), {});
    const w = instance.exports;
    w.holon_km_enable(300.0);
    /*END WASM*/
    const walk = fluid3d.engine;
    const ATM = 101325;
    $("sel-grid").value = String(startCells);

    // The cube's own numbers, from the engine's last picture. Before the first picture: the start state.
    const START = { time: 0, n: startCells, p: ATM, pSet: ATM, tMean: 300, tMin: 300, tMax: 300, mass: 0, left: 1, ice: 0, vapour: 0, rhoIce: 0, iceKind: 0,
      steamVol: 0, liquid: 1, tBoil: 373.13, tMelt: 273.15, rate: 0, asked: 0, gap: 0, most: 0, off: 0, guards: 0, lid: 0, out: 0, supercrit: false, dx: 0, dz: 0, failed: false, bubbles: 0, lidRate: 0 };
    const cubeNow = () => walk.num || START;
    const meltNow = () => { const t = cubeNow().tMelt; return t === t ? t : 273.15; };
    const BOIL_1ATM = 373.13;   // where the sheet's water boils under one atmosphere: the Boil button's pressure

`);
pg = sub(pg, '    function syncPhysicsControls() {\n', '    function syncPhysicsControls() {\n      if (!w) return;   // the Rust world only draws the molecules of the zoom\n');
pg = sub(pg, '      const wantMol = state.zoom >= 0.65;', '      const wantMol = Boolean(w) && state.zoom >= 0.65;');
pg = sub(pg, '        w.holon_km_slosh(ax, az);\n        if (fluid3d) fluid3d.addSlosh(ax * 6.0, az * 6.0, -dy * 0.25);', '        fluid3d.addSlosh(ax * 6.0, az * 6.0, -dy * 0.25);');
pg = sub(pg, '      state.pressAtm = Math.max(0.0005, Math.min(100000, p));', '      state.pressAtm = Math.max(0.001, Math.min(60000, p));   // what the engine holds: the sheet ends at 6.5 GPa');
pg = sub(pg, '      { sym: "H₂O", nuc: "¹⁶O", tMin: 160, tMax: 690, tDef: 300 },', '      { sym: "H₂O", nuc: "¹⁶O", tMin: 205, tMax: 690, tDef: 300 },');
pg = sub(pg, '      w.holon_km_set_substance(id);\n      setTemp(m.tDef);', '      if (w) w.holon_km_set_substance(id);\n      setTemp(m.tDef);');
pg = sub(pg, '      const tMelt = w.holon_km_t_melt();', '      const tMelt = meltNow();', 4);   // three buttons, and the frame's (replaced below)
pg = sub(pg, '      const gn = w.holon_km_grid_n();\n', '');
pg = sub(pg, '      w.holon_km_seed_ice(Math.floor(rx * gn), Math.floor(rz * gn));\n      if (fluid3d) fluid3d.seedIce(rx, rz, w.holon_km_rho_rel() > 1.01);', '      fluid3d.seedIce(rx, rz, false);');
pg = sub(pg, '      const tBoil = w.holon_km_t_boil();\n      setTemp(Math.min(m.tMax, Math.round(Math.max(tBoil + 65, tBoil * 1.25))));', '      const tBoil = BOIL_1ATM;\n      setTemp(Math.min(m.tMax, Math.round(Math.max(tBoil + 65, tBoil * 1.25))));');
pg = sub(pg, '      w.holon_km_seed_ice(128, 128);\n', '', 3);
// the dense ices need no seed in this engine; the triple point's floe is seeded once the pool is cold (the frame does it)
pg = sub(pg, '      setPress(0.006); setTemp(273.16);\n      if (fluid3d) fluid3d.seedIce(0.5, 0.5, false);', '      setPress(0.006); setTemp(273.16);\n      state.seedWhenCold = true;');
pg = sub(pg, '      setPress(12000); setTemp(305);\n      if (fluid3d) fluid3d.seedIce(0.5, 0.5, true);', '      setPress(12000); setTemp(305);');
pg = sub(pg, '      setPress(50000); setTemp(440);\n      if (fluid3d) fluid3d.seedIce(0.5, 0.5, true);', '      setPress(50000); setTemp(440);');
pg = sub(pg, '      w.holon_km_slosh(9.0, 5.5);\n      if (fluid3d) fluid3d.addSlosh(24.0, 16.0, 6.0);', '      fluid3d.addSlosh(24.0, 16.0, 6.0);');
pg = span(pg, '      const rhoRel = w.holon_km_rho_rel();\n      const tBoil = w.holon_km_t_boil();\n      const livePNow = w.holon_km_live_pressure_atm();\n      const isSupercrit = w.holon_km_dense_fluid() === 1; // the Rust world decides (T and p above water\'s critical point)\n      const rParams', '      return measureDropCosts(rParams);',
  '      const rParams = drawParams(cubeNow());\n');
pg = sub(pg, '    window.__holonWasm = w;\n', '    window.__holonWasm = w;\n    window.__walk = walk;\n');
pg = sub(pg, '      w.holon_km_enable(m.tDef);\n      w.holon_km_set_substance(state.subId);\n      w.holon_km_slosh(2.2, 1.3);\n      if (fluid3d) fluid3d.reset(m.tDef);\n      if (state.inMolecules) w.holon_km_zoom_to_mw(state.molN);',
  '      if (w) { w.holon_km_enable(m.tDef); w.holon_km_set_substance(state.subId); }\n      engineError = null; state.seedWhenCold = false;\n      fluid3d.reset(m.tDef);\n      fluid3d.addSlosh(8.0, 5.0, 0.0);\n      if (state.inMolecules) w.holon_km_zoom_to_mw(state.molN);');
pg = sub(pg, '    $("b-reset").addEventListener("click", () => {', `    $("sel-grid").addEventListener("change", (e) => {
      engineError = null;
      walk.setGrid(parseInt(e.target.value, 10) || 15, 300);
      $("b-reset").click();
    });
    $("b-reset").addEventListener("click", () => {`);

// the frame: the molecule tier's part is the page's own, kept; the cube's part reads the new engine
const mol = cut(pg, '        // ---- TIER 3: LIVE 3D mW H₂O MOLECULES', '      $("s-press").textContent = (livePNow');
let molNew = sub(mol, '        const tMacro = w.holon_km_mean_temp();\n        const fMacro = w.holon_km_mean_ice();', '        const tMacro = c.tMean;\n        const fMacro = c.ice;');
molNew = sub(molNew, '        const gaussErr = w.holon_km_gauss_flux_err_mt ? w.holon_km_gauss_flux_err_mt() : 0;\n', '');
molNew = sub(molNew, ' · Redund(WASM) Gauss <b>${gaussErr.toExponential(1)} Mt</b>`;', '`;');
const molStep = cut(pg, '        if (state.inMolecules) {\n          const nMw = w.holon_mw_count();', '      const W = Math.max(1, (canvas.clientWidth * DPR) | 0);');
const frameNew = fs.readFileSync(here + 'frame_new.js', 'utf8').replace('/*MOLSTEP*/\n', () => molStep.replace(/\n      \}\n\n$/, '\n')).replace('/*MOLTIER*/', () => molNew.replace(/\s+$/, '\n'));
if (frameNew.includes('/*MOL')) throw new Error('a molecule part was not placed');
pg = span(pg, '    // Display gain only: Rust gas density', '  </script>\n  <a href="../ladder/scientists.html"', frameNew);
for (const name of ['holon_km_step', 'holon_km_t_boil', 'holon_km_t_melt', 'holon_km_rho_rel', 'holon_km_slosh', 'holon_km_seed_ice', 'holon_km_mean', 'holon_km_dense_fluid', 'holon_km_live_pressure', 'holon_draw_pack_km', 'holon_km_liquid', 'holon_km_steam', 'holon_km_phase'])
  if (name !== 'holon_km_t_boil' && pg.includes(name)) throw new Error('the page still reads the old world: ' + name);

fs.mkdirSync(path.join(out, 'water-cube'), { recursive: true }); fs.mkdirSync(path.join(out, 'holon-draw'), { recursive: true });
fs.writeFileSync(path.join(out, 'water-cube/index.html'), pg);
fs.writeFileSync(path.join(out, 'holon-draw/fluid3d.js'), f3);
fs.copyFileSync(here + 'walk-step.js', path.join(out, 'holon-draw/walk-step.js'));
fs.copyFileSync(here + 'walk-engine.worker.js', path.join(out, 'holon-draw/walk-engine.worker.js'));
fs.copyFileSync(path.join(repo, 'docs/holon-draw/draw.js'), path.join(out, 'holon-draw/draw.js'));
if (process.env.WASM) { fs.mkdirSync(path.join(out, 'workbench'), { recursive: true }); fs.copyFileSync(process.env.WASM, path.join(out, 'workbench/holon_render.wasm')); }
console.log(`${out}: water-cube/index.html ${pg.length} bytes, holon-draw/fluid3d.js ${f3.length} bytes`);

// ---------------------------------------------------------------- one file for a phone: no molecules, the worker inline
if (single) {
  const strip = (s) => s.replace(/^export /mg, '');
  const worker = fs.readFileSync(here + 'walk-engine.worker.js', 'utf8');
  if (/<\/script|<!--/i.test(worker)) throw new Error('the worker text would end the script element');
  // The engine's text is in the page once, as a function. A worker gets it through a Blob; where the browser gives
  // the page no worker, the same function runs on the page's thread.
  const inPage = `    const walkEngine = window.__walkEngine;
    const walkWorker = () => new Worker(URL.createObjectURL(new Blob(["(" + walkEngine.toString() + ")(self.postMessage.bind(self), self);"], { type: "text/javascript" })));
    const walkFallback = () => {
      const host = { onmessage: null, onerror: null, terminate() {} }, scope = { onmessage: null };
      host.postMessage = (m) => setTimeout(() => { try { if (scope.onmessage) scope.onmessage({ data: m }); } catch (e) { if (host.onerror) host.onerror(e); } }, 0);
      walkEngine((m) => setTimeout(() => { if (host.onmessage) host.onmessage({ data: m }); }, 0), scope);
      return host;
    };
`;
  let one = span(pg, '    /*MODULES*/', '    /*END MODULES*/', `    const { createFluid3D } = (() => {\n${strip(f3)}\nreturn { createFluid3D }; })();\n    const { createWalkStep } = (() => {\n${strip(fs.readFileSync(here + 'walk-step.js', 'utf8'))}\nreturn { createWalkStep }; })();\n    const createDrawer = null;\n${inPage}`);
  one = span(one, '    /*WASM*/', '    /*END WASM*/', '    const w = null;   // one file: the molecules of the zoom are left out\n');
  one = sub(one, '    /*END MODULES*/\n', ''); one = sub(one, '    /*END WASM*/\n', '');
  one = sub(one, '<input id="sl-zoom" type="range" min="0" max="1" step="0.005" value="0.18" />', '<input id="sl-zoom" type="range" min="0" max="0.64" step="0.005" value="0.18" />');
  one = sub(one, '  <script type="module">', `  <script>window.__walkEngine = function (postMessage, self) {\n${worker}\n};</script>\n  <script type="module">`);
  one = sub(one, '<a href="../" title="Back to CIRISHolon demos">← CIRISHolon</a>', '<span class="pill">CIRISHolon</span>');
  one = one.replace(/\n  <a href="\.\.\/ladder\/scientists\.html"[^\n]*\n/, '\n');
  if (/^\s*import\s*\{[^}]*\}\s*from/m.test(one.replace(worker, ''))) throw new Error('an import is left in the single file');   // the ?gpu=1 branch's dynamic imports stay, behind its stop
  fs.writeFileSync(single, one); console.log(`${single}: ${one.length} bytes`);
}
