// docs/water-cube/cube-molecules.js: the far end of the water cube page's zoom, the page's side of the molecule engine.
//
// Past the kernel's heat clock the page shows molecules with every atom in them, in a box with no walls (what leaves
// one side comes in at the other). The engine is cube-atoms.js: rigid molecules of published models (water is
// TIP4P/2005) moved by Newton's law, in JavaScript and floating point, with no certified result. A step of theirs is
// 2 femtoseconds. They are started from the cube's own numbers at the place the zoom went to:
//   ice     a crystal of that ice at the cell's temperature and the ice's own density there: ordinary ice (Ih), ice VI
//           or ice VII, 360 or 432 molecules, hydrogens placed by the ice rules;
//   water   360 molecules of liquid (a saved liquid, water300.bin, made by melting the model's own ice) at the cell's
//           temperature and the water's own density there;
//   steam   512 molecules at the cell's temperature and the steam's own density there;
//   fluid   water hot enough that liquid and steam are one fluid: begun from the saved liquid where it is as heavy as
//           water at its critical point or heavier, from a gas where it is lighter, at the cell's temperature and
//           density. A run begun from the other side comes to the same pressure (atoms/check_runs.mjs);
//   air     512 molecules. The cube's engine keeps the air as a pressure and nothing more, so what is in the box is
//           this page's rule: dry air (nitrogen, oxygen and argon as 78.084, 20.946 and 0.934 of every 100 molecules)
//           with as much water vapour as air holds when it has stood over water (the share xw the engine hands over:
//           the vapour's pressure at the surface's temperature over the air's pressure), at the air's pressure and
//           the temperature of the water's surface under it, as many molecules in a volume as an ideal gas has.
//
// They are shown only where a run of this engine found that the model keeps the phase at that state (RANGES; the runs
// are in the cube port's README, conformance/water_observatory/cube_port/pages_wip/). Where it does not, the page
// shows none and says why. docs/water-cube/smoke.mjs runs molVerdict, startOf and the engine as the page does.
import { Runner, boxFor, ICE_OF, N_GAS, airCounts } from "./cube-atoms.js";
import AIR from "./air-law.js";

export const ICE_IH = 2, ATM = 101325;
const ICE_SAY = { 2: "ordinary ice", 3: "ice V", 4: "ice VI", 5: "ice VII", 6: "ice II", 7: "ice III" };
export const iceName = (kind) => ICE_SAY[kind] || "this ice";
// What a run checked. Kelvin and kg/m3; for air, atmospheres. Every number here is the state of a run: the corners of
// each box, and each point of a line (the runs' list and their logs are in the cube port's folder, atoms/).
//   ice     a box of temperature and weight for each crystal;
//   water   from tLo to tHi, no lighter than `line` at its temperature (points just under the weight of real water
//           beside its steam, read straight between them) and no heavier than rhoHi;
//   steam   from tLo to tHi, no heavier than `line` at its temperature (up to 620 K, points just over the weight of
//           real steam beside its water or its ice; read straight in 1/T and the logarithm of the weight);
//   air     from tLo to tHi and from pLo to pHi;
//   fluid   from tLo, over real water's critical temperature (647.1 K) and the model's own (639.7 K, PubMed Central
//           PMC4457660, table 2), to tHi, and from rhoLo to rhoHi. split: the weight that parts the two starts, real
//           water's at its critical point.
// Ice VII also names three runs whose hydrogens the page's words give (told), the run of lighter ice VII that lost
// its crystal (lost) and what the page says of it where it refuses lighter ice VII (note). atoms/check_runs.mjs
// reads every number here, and the note, against the runs' logs.
export const RANGES = {
  Ih: { tLo: 208, tHi: 274, rhoLo: 915, rhoHi: 946 },
  VI: { tLo: 208, tHi: 355, rhoLo: 1325, rhoHi: 1440 },
  VII: { tLo: 208, tHi: 450, rhoLo: 1590, rhoHi: 1710, told: [[300, 1641], [330, 1632], [440, 1595]], lost: [300, 1513],
    note: "A run of this model's ice VII at 1,513 kg/m³ and 300 K lost its crystal: 72 of 432 oxygens left their sites in 40 picoseconds. So the page shows the molecules of ice VII only from 1,590 kg/m³ up, where its runs held." },
  water: { tLo: 250, tHi: 620, rhoHi: 1300, line: [[250, 990], [300, 990], [373.15, 950], [450, 880], [500, 820], [585, 680], [620, 580]] },
  steam: { tLo: 208, tHi: 640, line: [[208, 1e-5], [273.16, 0.0055], [373.15, 0.65], [450, 5.2], [500, 14], [585, 58], [600, 76], [620, 112], [640, 58]] },
  // the same line for the kernel's own steam, which is heavier than real steam at one heat: 5% over its weight beside
  // its own liquid (waters.js, own.states; set_law.mjs writes it; the runs: engine/kernel/water_runs/page/model_steam.txt)
  ownSteam: { line: [[250,0.00103],[275,0.00605],[300,0.0266],[325,0.0928],[350,0.264],[375,0.639],[400,1.37],[425,2.64],[450,4.71],[475,7.9],[500,12.6],[506,13.8]] },
  air: { tLo: 208, tHi: 640, pLo: 0.001, pHi: 100 },
  fluid: { tLo: 650, tHi: 690, rhoLo: 1, rhoHi: 1300, split: 322 },
};
// whether the cube's water or steam at this temperature is the one fluid that the range `fluid` speaks of
export const isFluid = (part, T) => (part === "water" || part === "steam") && T >= RANGES.fluid.tLo;
// a line through points, read at t (flat past its ends): straight, or straight in 1/t and the logarithm
const along = (line, t, log = false) => {
  if (t <= line[0][0]) return line[0][1];
  for (let i = 1; i < line.length; i++) if (t <= line[i][0]) { const [a, y0] = line[i - 1], [b, y1] = line[i];
    return log ? Math.exp(Math.log(y0) + Math.log(y1 / y0) * (1 / a - 1 / t) / (1 / a - 1 / b)) : y0 + (y1 - y0) * (t - a) / (b - a); }
  return line[line.length - 1][1];
};
const OWN_END = RANGES.ownSteam.line[RANGES.ownSteam.line.length - 1][0];
export const waterLeast = (T) => along(RANGES.water.line, T), steamMost = (T, own = false) => Math.max(along(RANGES.steam.line, T, true), own && T <= OWN_END ? along(RANGES.ownSteam.line, T, true) : 0);
const thousands = (x) => Math.round(x).toLocaleString("en-US");
const weight = (x) => (x >= 100 ? thousands(x) : x >= 1 ? x.toFixed(1) : x.toPrecision(2));
const no = (title, why) => ({ ok: false, title, why });

// Whether molecules are shown for a part of the cube ("ice", "water", "steam" or "air"), given the engine's parts
// (each: T in kelvin, p in pascals, rho in kg/m3, kind: the sheet's number of the phase), and the reason where they
// are not: { ok } or { ok: false, title, why }. own: the parts are the kernel's own water's.
export function molVerdict(part, parts, own = false) {
  const p = parts && parts[part];
  if (p && isFluid(part, p.T)) {
    const R = RANGES.fluid;
    if (!(p.T <= R.tHi && p.rho >= R.rhoLo && p.rho <= R.rhoHi)) return no("No molecules are shown for this fluid",
      `Over 647 K water and steam are one fluid. The molecule model was checked for it from ${R.tLo} K to ${R.tHi} K, weighing ${R.rhoLo} to ${thousands(R.rhoHi)} kg/m³. This cell's fluid is at ${p.T.toFixed(1)} K and weighs ${weight(p.rho)} kg/m³. That is outside what was checked, so the page does not show it.`);
    return { ok: true };
  }
  if (part === "ice") {
    if (!p) return no("No ice in the cube now", "Press Freeze, then tap Ice again when ice has formed.");
    const name = iceName(p.kind), c = ICE_OF[p.kind];
    if (!c) return no(`No molecules are shown for ${name}`, `The molecule engine on this page builds the crystals of ordinary ice, ice VI and ice VII. It does not build the crystal of ${name}.`);
    const R = RANGES[c];
    if (!(p.T >= R.tLo && p.T <= R.tHi && p.rho >= R.rhoLo && p.rho <= R.rhoHi)) return no(`No molecules are shown for this ${name}`,
      `The molecule model was checked for ${name} from ${R.tLo} K to ${R.tHi} K, weighing ${thousands(R.rhoLo)} to ${thousands(R.rhoHi)} kg/m³. This cell's ice is at ${p.T.toFixed(1)} K and weighs ${thousands(p.rho)} kg/m³. That is outside what was checked, so the page does not show it.` + (R.note && p.rho < R.rhoLo ? " " + R.note : ""));
    return { ok: true };
  }
  if (part === "water") {
    if (!p) return no("No liquid water in the cube now", "All of the cube's water is ice or steam. Tap Ice or Steam.");
    const R = RANGES.water, lo = waterLeast(p.T);
    if (!(p.T >= R.tLo && p.T <= R.tHi && p.rho >= lo && p.rho <= R.rhoHi)) return no("No molecules are shown for this water",
      `The molecule model was checked for liquid water from ${R.tLo} K to ${R.tHi} K, from just under the weight real water has beside its steam (${thousands(lo)} kg/m³ at this temperature) up to ${thousands(R.rhoHi)} kg/m³, and from ${RANGES.fluid.tLo} K as the one fluid that water and steam are there. This cell's water is at ${p.T.toFixed(1)} K and weighs ${thousands(p.rho)} kg/m³. That is outside what was checked, so the page does not show it.`);
    return { ok: true };
  }
  if (part === "steam") {
    if (!p) return no("No steam in the cube now", "Press Boil, then tap Steam again when steam has formed.");
    const R = RANGES.steam, hi = steamMost(p.T, own);
    if (!(p.T >= R.tLo && p.T <= R.tHi && p.rho > 0 && p.rho <= hi)) return no("No molecules are shown for this steam",
      `The molecule model was checked for steam from ${R.tLo} K to ${R.tHi} K. At this temperature it was checked up to ${weight(hi)} kg/m³. This cell's steam is at ${p.T.toFixed(1)} K and weighs ${weight(p.rho)} kg/m³. That is outside what was checked, so the page does not show it.`);
    return { ok: true };
  }
  if (part === "air") {
    if (!p) return no("No air in the cube now", "Water or steam fills the cube to its top.");
    const R = RANGES.air, atm = p.p / ATM;
    if (!(atm >= R.pLo && atm <= R.pHi)) return no("No molecules are shown for this air", `The air here is under ${atm >= 10 ? thousands(atm) : atm.toPrecision(2)} atm. The molecule model was checked for air from ${R.pLo} to ${R.pHi} atm, where air is a thin gas. Move the Air above slider.`);
    if (!(p.T >= R.tLo && p.T <= R.tHi)) return no("No molecules are shown for this air", `The molecule model was checked for air from ${R.tLo} K to ${R.tHi} K. The water under this air is at ${p.T.toFixed(1)} K.`);
    return { ok: true };
  }
  return no("No molecules are shown for this", "The page shows molecules for ice, liquid water, steam and air.");
}

// The engine's start for a part (cube-atoms.js, begin): src is the part as molVerdict reads it. Air also takes src.xw,
// the water vapour's share of its molecules.
export function startOf(part, src, seed = 1) {
  if (part === "ice") return { phase: "ice", crystal: ICE_OF[src.kind], T: src.T, rho: src.rho, seed };
  if (isFluid(part, src.T)) return { phase: src.rho >= RANGES.fluid.split ? "water" : "steam", T: src.T, rho: src.rho, seed };
  if (part === "water") return { phase: "water", T: src.T, rho: src.rho, seed };
  if (part === "steam") return { phase: "steam", T: src.T, rho: src.rho, seed };
  return { phase: "air", T: src.T, p: src.p, xw: Math.max(0, Math.min(1, src.xw || 0)), seed, air: AIR };
}
// the widest side of the box a start will have, in angstroms (the zoom's last window is that wide)
export const boxWidth = (d) => Math.max(...boxFor(d));
export { boxFor, airCounts, N_GAS };
// whether the air's molecules move by the law solved from the electrons (air-law.js), and what the page says of the air
export const AIR_SOLVED = !!AIR;
export const airSays = AIR ? "The air is nitrogen, oxygen and argon. How two of them push each other was solved from their electrons, by the kernel's method, in an outside program, pyscf. These numbers are on trial. Nitrogen, oxygen and argon make six pairs, and the kernel itself has solved one of them so far, two nitrogen molecules. The air shown here still moves by the outside program's numbers. They leave out what water vapour does to air: water among the air still goes by a published model of Martin-Calvo and co-workers."
  : "The air's molecules are a published model by Martin-Calvo and co-workers.";

// The molecules' host. The engine runs in a worker of its own (the module cube-atoms.js, which runs itself there);
// where a browser gives the page no such worker, the same Runner runs on the page's thread in short turns (tick).
//   opts.source   the engine's module as text, where the page carries it inside itself (the one-file preview)
//   opts.liquid   () => a promise of the bytes of water300.bin
//   opts.own      the kernel's own water in the model's place (cube-own.js): { file: its module beside this one, Runner:
//                 its runner }. opts.liquid then gives what every start of that runner takes: its module, law, liquid
// It gives back
//   start(d)      begins the start d (startOf); a promise that is kept when the molecules stand ready to be stepped
//   setRate(ps, paused)   the picoseconds a second the page asks for; the device gives what it can
//   tick(dtWall)  one turn of the page's own thread (it does nothing where a worker runs the engine)
//   stop()        drops the molecules
//   info          what start's promise gave: atoms, molecules, box (three sides, angstroms), el (each atom's element:
//                 0 oxygen, 1 hydrogen, 2 nitrogen, 3 argon), sticks (pairs of atoms joined inside a molecule),
//                 counts (water, nitrogen, oxygen, argon), crystal, dt, settle
//   pos, hb, read the last picture: where every atom is (from the box's middle), the hydrogen bonds as pairs of atoms
//                 (a hydrogen and the oxygen it points at), and the engine's readings (cube-atoms.js, Runner.readings)
export function createMolecules(opts = {}) {
  let worker = null, onPage = false, id = 0, R = null, liquid = null, rate = { ps: 1, paused: false }, lastRead = 0, pending = null, tried = false;
  const M = { info: null, pos: null, hb: null, read: null, error: null, frames: 0,
    get onPage() { return onPage; }, get id() { return id; } };
  const getLiquid = () => { if (!liquid) liquid = Promise.resolve(opts.liquid ? opts.liquid() : null); return liquid; };
  const settle = (ok, v) => { const p = pending; pending = null; if (p) (ok ? p.res : p.rej)(v); };
  const onMessage = (m) => {
    if (m.id !== id) return;
    if (m.t === "ready") { M.info = m.info; settle(true, m.info); }
    else if (m.t === "frame") { M.pos = m.pos; M.hb = m.hb; M.read = m.read; M.frames++; }
    else if (m.t === "error") { M.error = m.msg; settle(false, new Error(m.msg)); }
  };
  const makeWorker = () => {
    const w = opts.source != null
      ? new Worker(URL.createObjectURL(new Blob([opts.source], { type: "text/javascript" })), { type: "module" })
      : new Worker(new URL(opts.own ? opts.own.file : "./cube-atoms.js", import.meta.url), { type: "module" });
    w.onmessage = (ev) => onMessage(ev.data);
    w.onmessageerror = () => { if (w === worker) fallBack("the browser does not hand the module to a worker"); };
    w.onerror = (e) => { if (w !== worker) return; fallBack(String((e && e.message) || "the worker did not start")); };
    return w;
  };
  // no worker: the engine on the page's own thread, with the start that was waiting begun again there
  function fallBack(why) {
    if (onPage) return; onPage = true;
    try { if (worker) worker.terminate(); } catch (e) { /* it never started */ }
    worker = null; console.warn("water cube: no worker for the molecules (" + why + "); they run on the page's thread");
    if (pending) { const d = pending.d; getLiquid().then((bytes) => beginOnPage(d, bytes)); }
  }
  function beginOnPage(d, bytes) {
    try { R = opts.own ? new opts.own.Runner() : new Runner(); M.info = R.start(d, bytes); lastRead = 0; settle(true, M.info); }
    catch (e) { M.error = String((e && e.message) || e); R = null; settle(false, e); }
  }
  M.start = (d) => {
    settle(false, new Error("replaced"));
    id++; M.info = null; M.pos = null; M.hb = null; M.read = null; M.error = null; R = null;
    const mine = id, p = new Promise((res, rej) => { pending = { res, rej, d }; });
    getLiquid().then((bytes) => {
      if (mine !== id) return;
      if (!onPage && !tried) { tried = true; try { worker = makeWorker(); } catch (e) { fallBack(String((e && e.message) || e)); return; } }
      if (onPage) { beginOnPage(d, bytes); return; }
      worker.postMessage({ t: "rate", ps: rate.ps, paused: rate.paused });
      worker.postMessage({ t: "start", id: mine, d, liquid: opts.own || d.phase === "water" ? bytes : null });
      // a worker that never answers: the engine comes to the page's thread
      setTimeout(() => { if (mine === id && !M.info && !M.error && !onPage) fallBack("no answer in 6 s"); }, 6000);
    }, (e) => { if (mine === id) { M.error = String((e && e.message) || e); settle(false, e); } });
    return p;
  };
  M.setRate = (ps, paused) => { if (ps === rate.ps && !!paused === rate.paused) return; rate = { ps, paused: !!paused }; if (worker) worker.postMessage({ t: "rate", ps, paused: !!paused }); };
  M.tick = (dtWall) => {
    if (!onPage || !R || !R.A) return;
    try {
      R.advance(7, rate.paused ? 0 : rate.ps, Math.min(0.25, dtWall));
      const t = performance.now();
      if (!M.read || t - lastRead > (R.left > 0 ? 250 : 1000)) { M.read = R.readings(); M.hb = R.hb; lastRead = t; }
      M.pos = R.frame(); M.frames++;
    } catch (e) { M.error = String((e && e.message) || e); R = null; }
  };
  M.stop = () => { id++; settle(false, new Error("stopped")); M.info = null; M.pos = null; M.hb = null; M.read = null; R = null; if (worker) worker.postMessage({ t: "stop" }); };
  return M;
}
