// docs/water-cube/cube-molecules.js: the far end of the water cube page's zoom, the page's side of the molecule engine.
//
// Past the cube's own zoom the page shows molecules: N_MOL of them in a box with no walls (what leaves one side comes
// in at the other), run by the repository's mW engine (engine/crates/holon-render/src/mw_water.rs, built into
// docs/workbench/holon_render.wasm). mW is a model of water with one point for each molecule (Molinero and Moore,
// J. Phys. Chem. B 113, 4008 (2009)). The molecules are started from one cell of the cube, the one the engine names in
// its numbers (parts.ice: the cell that holds the most ice; parts.water: the most liquid), at that cell's temperature
// and that part's own density there. A step of theirs is FS_STEP femtoseconds.
//
// They are shown only where a run found that the model keeps the cell's phase evenly at the cell's state for 60 ps
// (512 molecules; the runs are in the cube port's README, conformance/water_observatory/cube_port/pages_wip/):
//   ordinary ice (Ih), run at 208 K to 273 K and 917 to 944 kg/m3: every molecule keeps four neighbours;
//   liquid water at the corners of WATER_OK: one even liquid.
// They are not shown for steam (at 585 K and 58 kg/m3, the steam the Boil scene makes, the model's molecules gather
// into one drop within 0.14 ns, and real steam at that state does not), for water outside WATER_OK (not checked; at
// 665 K the model parts into a drop and a thin gas where real water is one fluid) or for an ice other than Ih (the
// engine here builds one crystal, and it is ordinary ice's). The crystal it builds is cubic ice: each molecule has
// the same four neighbours as in ordinary (hexagonal) ice, and the layers are stacked another way.
//
// docs/water-cube/smoke.mjs runs seedCell and molVerdict as the page does.
export const N_MOL = 512, FS_STEP = 5, BOHR_A = 0.529177210903, ICE_IH = 2;
export const WATER_OK = { tLo: 264, tHi: 500, rhoLo: 831, rhoHi: 1050 };   // kelvin, and kg/m3
// steps run before the molecules are shown, so that the start's own order is gone: 0.5 ps for ice, 2 ps for liquid
export const SETTLE = { ice: 100, water: 400 };
// every call the page makes of the molecule engine
export const CALLS = ["holon_mw_enable_cell", "holon_mw_disable", "holon_mw_step", "holon_mw_count", "holon_mw_box_bohr",
  "holon_mw_x", "holon_mw_y", "holon_mw_z", "holon_mw_temp", "holon_hbond_mean", "holon_f_ice"];
const ICE_SAY = { 3: "ice V", 4: "ice VI", 5: "ice VII", 6: "ice II", 7: "ice III" };
const thousands = (x) => Math.round(x).toLocaleString("en-US");

// Whether molecules are shown for a part ("ice" or "water") of the cube, given the engine's parts, and the reason
// where they are not: { ok } or { ok: false, title, why }.
export function molVerdict(part, parts) {
  const p = parts && parts[part];
  if (part === "ice") {
    if (!p) return { ok: false, title: "No ice in the cube now", why: "Go back to the cube and press Freeze. Come back when ice has formed." };
    if (p.kind !== ICE_IH) { const name = ICE_SAY[p.kind] || "this ice"; return { ok: false, title: `No molecules are shown for ${name}`, why: `The molecule engine on this page can build ordinary ice only. It cannot build the crystal of ${name}.` }; }
    return { ok: true };
  }
  if (part !== "water") return { ok: false, title: "No molecules are shown for this", why: "The page shows molecules for ordinary ice and for liquid water." };
  if (!p) return { ok: false, title: "No liquid water in the cube now", why: "All of the cube's water is ice or steam. Tap Ice, or go back to the cube." };
  const W = WATER_OK;
  if (!(p.T <= W.tHi && p.T >= W.tLo && p.rho <= W.rhoHi && p.rho >= W.rhoLo)) return { ok: false, title: "No molecules are shown for this water",
    why: `The molecule model was checked against water from ${W.tLo} K to ${W.tHi} K, weighing ${W.rhoLo} to ${thousands(W.rhoHi)} kg/m³. This cell's water is at ${p.T.toFixed(0)} K and weighs ${thousands(p.rho)} kg/m³. That is outside what was checked, so the page does not show it.` };
  return { ok: true };
}

// The molecule engine from its bytes. It needs nothing from the page.
export async function loadMolecules(bytes) {
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const lacks = CALLS.filter((n) => typeof instance.exports[n] !== "function");
  if (lacks.length) throw new Error("the molecule engine here is older than this page (it lacks " + lacks.join(", ") + ")");
  return instance.exports;
}

// Starts the molecules from a part of the engine's numbers (src: T in kelvin, rho in kg/m3). Gives how many there
// are, their box's edge in angstroms and how many steps to run before they are shown.
export function seedCell(w, part, src) {
  const n = w.holon_mw_enable_cell(N_MOL, src.T, part === "ice" ? 1 : 0, src.rho / 1000);   // the engine takes g/cm3
  return { n, L: w.holon_mw_box_bohr() * BOHR_A, settle: SETTLE[part] };
}
