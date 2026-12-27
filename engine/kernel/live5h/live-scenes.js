// The live cube's scenes. Real water plays the site's scenes (docs/water-cube/cube-scenes.js) as they stand. The
// kernel's own water plays the same buttons, with steps it can take and words that are so for it. Every number of
// those steps and words is read from that water's entry of waters.json, which waters.mjs reads from its sheet: where
// its ice melts and where it boils under 1 atm, its triple and its critical point, the ends of its sheet and of its
// sliders. A new sheet gives new scenes with no edit here.
//
// Both cubes play at once, each from its own numbers: a step with `until` ends when that cube meets it. Every scene
// but the plain water one starts both cubes from a fresh pool, so that they start alike. A fresh pool lies still, and
// the kernel holds a still box as one slice.
import { SCENES, stepDone } from "./cube-scenes.js";
export { stepDone };
// the scene that goes on from the state the cubes are in
export const GOES_ON = "water";
const ATM = 101325, K = (x) => `${Math.round(x)} K`, C = (x) => `${Math.round(x - 273.15)} °C`.replace("-", "−"), KC = (x) => `${K(x)} (${C(x)})`;
// atmospheres in three figures, with commas
const atm = (pa) => { const a = pa / ATM, d = a >= 100 ? 0 : a >= 1 ? 1 : Math.max(0, 2 - Math.floor(Math.log10(a))); return `${Number(a.toPrecision(3)).toLocaleString("en-US", { maximumFractionDigits: d })} atm`; };

// the kernel's own water's scenes, from its entry W of waters.json, real water's entry R and the site's scenes
export function ownScenes(W, R, real = SCENES) {
  const T = (scene, i) => real[scene].steps[i].T, P = (scene, i) => real[scene].steps[i].p;
  const top = W.ptop / ATM, end = `The sheet of the kernel's own water ends at ${atm(W.sheet.span[2])} and holds no such ice. Its air stops at ${atm(W.ptop)}`;
  // the cold top: real water's, where that is 20 K or more under this water's melting; else 40 K under it, and the
  // slider's cold end where that is warmer
  const melts = W.melt !== undefined, cold = melts && T("freeze", 0) <= W.melt - 20 ? T("freeze", 0) : Math.max(W.tlo, (melts ? W.melt : W.tlo) - 40), freezes = melts && cold < W.melt;
  const hot = Math.min(T("boil", 0), W.thi), [tc, pc] = W.crit, one = W.thi > tc + 5 && W.ptop > 1.1 * pc;
  const scT = one ? Math.min(W.thi, Math.round(tc + 18)) : W.thi, scP = Math.round(Math.min(top, one ? 1.18 * pc / ATM : P("sc", 0)));
  const out = {
    water: real.water,
    freeze: { steps: [
      { faces: "top", T: cold, say: `The top face is held at ${KC(cold)}, like a very cold sky. ` + (freezes
        ? `The ice of the kernel's own water melts at ${K(W.melt)}, so ice forms on its surface too and grows down. Its ice is lighter than its liquid, so it floats.`
        : `The kernel's own water stays liquid here. Move the slider to ${K(W.tlo)}, its cold end, and a thin skin of ice forms at the top.`) },
    ] },
    boil: { steps: [
      { faces: "floor", T: hot, p: 1, say: `The floor is a hot plate at ${KC(hot)}.` + (W.boil !== undefined ? ` Under 1 atm the kernel's own water boils at ${K(W.boil)}.` : "") + " The deep water is under the weight of the water above it and boils hotter. Steam forms at the floor and rises." },
    ] },
    triple: W.triple && freezes ? { steps: [
      { faces: "all", T: 300, p: 1, until: "cool", say: "Step 1 of 3. The water is brought to 300 K (27 °C) under 1 atm, so that the scene starts from plain water." },
      { faces: "top", T: cold, until: "ice", say: `Step 2 of 3. The top face is held at ${KC(cold)} until some of the water is ice. The engine has no other way to start ice.` },
      { faces: "all", T: W.triple[0], p: W.triple[1] / ATM, say: `Step 3 of 3. Every face is held at ${W.triple[0].toFixed(2)} K (${(W.triple[0] - 273.15).toFixed(2).replace("-", "−")} °C) and the air is thinned to ${atm(W.triple[1])}. That is the kernel's own water's triple point, where its ice, its liquid and its steam stay side by side. Real water's is at ${T("triple", 2)} K and ${P("triple", 2)} atm.` },
    ] } : { steps: [
      { faces: "all", T: 300, p: 1, until: "cool", say: "Step 1 of 2. The water is brought to 300 K (27 °C) under 1 atm, so that the scene starts from plain water." },
      { faces: "all", T: T("triple", 2), p: P("triple", 2), say: `Step 2 of 2. Every face is held at ${T("triple", 2)} K and the air is thinned to ${P("triple", 2)} atm. That is real water's triple point. The kernel's own water has its own at ${K(W.tlo)} or lower.` },
    ] },
    ice6: { steps: [
      { faces: "all", T: T("ice6", 0), p: top, say: `Real water turns to ice VI at ${K(T("ice6", 0))} under ${atm(P("ice6", 0) * ATM)}. ${end}, and there it is a liquid.` },
    ] },
    ice7: { steps: [
      { faces: "all", T: T("ice7", 0), p: top, until: "pressed", say: `Step 1 of 2. Real water is pressed to ${atm(P("ice7", 0) * ATM)} and turns to ice VII. ${end}.` },
      { faces: "all", T: Math.min(T("ice7", 1), W.thi), p: top, say: `Step 2 of 2. Every face is held at ${KC(Math.min(T("ice7", 1), W.thi))}. Real water's ice VII stays. The kernel's own water, under ${atm(W.ptop)}, is a liquid.` },
    ] },
    sc: { steps: [
      { faces: "all", T: 300, p: scP, until: "pressed", say: `Step 1 of 2. The air is pressed to ${atm(scP * ATM)} with every face held at 300 K (27 °C). Pressing first keeps the water from boiling hard at the walls.` },
      { faces: "all", T: scT, p: scP, say: `Step 2 of 2. The kernel's own water is one fluid above ${K(tc)} and ${atm(pc)}` + (W.errors ? `, give or take ${K(W.errors.crit[0])} and ${atm(W.errors.crit[1])}` : "") + ". "
        + (one ? `Every face is held at ${KC(scT)} under ${atm(scP * ATM)}, and the surface fades away.` : `Its slider ends at ${K(W.thi)}, under that point, and there it is a liquid. Real water is one fluid above ${K(R.crit[0])} and ${atm(R.crit[1])}.`) },
    ] },
  };
  return out;
}
export const scenesOf = (waters) => ({ real: SCENES, own: ownScenes(waters.own, waters.real) });
