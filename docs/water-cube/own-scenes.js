// docs/water-cube/own-scenes.js: the scenes of the two waters. Real water plays cube-scenes.js as it stands. The
// kernel's own water plays the same buttons, with steps it can take and words that are so for it. Every number of
// those steps and words is read from that water's entry of waters.js, which waters.mjs reads from its sheet: where
// its ice melts and where it boils under 1 atm, its triple and its critical point, the ends of its sheet and of its
// sliders. A new sheet gives new scenes with no edit here.
//
// Both cubes play at once, each from its own numbers: a step with `until` ends when that cube meets it.
import { SCENES, stepDone } from "./cube-scenes.js";
export { stepDone };
const ATM = 101325;
// Whether a scene goes on from the cubes as they stand. Plain water always does. The cold top and the hot plate do
// while the air in both cubes is within a factor of two of 1 atm and both hold half of their water: a hot plate under
// ice melts it and then boils it. Every other scene, and those two from a pressed, a thinned or an empty cube, starts
// both cubes from a fresh pool, so that they start alike. cubes: the numbers of each cube, with its last picture.
export const goesOn = (scene, cubes) => scene === "water" || ((scene === "freeze" || scene === "boil")
  && cubes.every((c) => !!c && !c.failed && [c.p, c.pSet].every((p) => p > 0.5 * ATM && p < 2 * ATM) && c.left > 0.5));
// The one small push that every fresh pool gets, in the page's units: 2.4 and 1.5 m/s2 for a moment, so that its
// surface moves. A fresh pool is even to the bit, and an even pool stays even: the flow has nothing in it that could
// begin to go to one side. Over a hot plate the steam then finds no way up through the water and stacks under it in
// flat layers. No pool is that even.
export const PUSH = [8, 5, 0];
const K = (x) => `${Math.round(x)} K`, C = (x) => `${Math.round(x - 273.15)} °C`.replace("-", "−"), KC = (x) => `${K(x)} (${C(x)})`;
// atmospheres in three figures, with commas
const atm = (pa) => { const a = pa / ATM, d = a >= 100 ? 0 : a >= 1 ? 1 : Math.max(0, 2 - Math.floor(Math.log10(a))); return `${Number(a.toPrecision(3)).toLocaleString("en-US", { maximumFractionDigits: d })} atm`; };

// the kernel's own water's scenes, from its entry W of waters.js, real water's entry R and the site's scenes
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
      { faces: "floor", T: hot, p: 1, say: `The floor is a hot plate at ${KC(hot)}.` + (W.boil !== undefined ? ` Under 1 atm the kernel's own water boils at ${K(W.boil)}.` : "") + " The deep water is under the weight of the water above it and boils hotter. Ice, where there is any, melts first. Steam forms at the floor. In a calm pool it lies flat under the water for two to three minutes of the cube, then it breaks through and rises." },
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

// The two waters side by side: each row is { name, real, own, off }, the three as the page writes them. Every number is
// of waters.js, and `off` is the own water's less real water's: a share of real water's, or for a temperature the
// kelvins between the two as they are shown. A row stands only where
// both waters have its number.
const num = (x) => x.toLocaleString("en-US"), signed = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + num(Math.abs(x));
export function sideBySide(waters) {
  const { real, own } = waters, S = (w) => ({ ...w.side, tc: w.crit[0], pc: w.crit[1] / ATM }), R = S(real), O = S(own), rows = [];
  const row = (name, key, unit, digits = 0, by = 1, part = false) => {
    if (!(R[key] > 0) || !(O[key] > 0)) return; const at = (x) => Number((x / by).toFixed(digits)), r = at(R[key]), o = at(O[key]), d = Number((o - r).toFixed(digits));
    rows.push({ name, real: `${num(r)} ${unit}`, own: `${num(o)} ${unit}`, off: d === 0 ? "the same" : part ? `${signed(Number((100 * (O[key] / R[key] - 1)).toFixed(1)))}%` : `${signed(d)} ${unit}` });
  };
  row("Ice weighs, where it melts", "ice", "kg/m³", 0, 1, true); row("Water weighs, at 300 K", "liquid", "kg/m³", 0, 1, true);
  row("Ice melts at", "melt", "K"); row("Water boils at", "boil", "K");
  row("Water and steam are one above", "tc", "K"); row("and above", "pc", "atm", 0, 1, true);
  row("Heat that boils 1 kg away", "away", "kJ", 0, 1000, true); row("Heat that warms 1 kg by 1 K", "warm", "kJ", 2, 1000, true);
  row("Swells, for 1 K of warming at 300 K", "swell", "in 10,000", 1, 1, true);
  return rows;
}
// which of the kernel's laws the sheet was walked with. A law without a number has its digest alone (0x…), and is not
// given one here
export function lawWords(W) {
  const n = /\blaw (\d+)\b/.exec(W.law || ""), spread = /in counts|spread walk/.test(W.law || "");
  return n ? `It is the kernel's law ${n[1]}, and ${spread ? "the small quantum trembling of its atoms is counted in" : "its atoms move by Newton's law"}. ` : spread ? "The small quantum trembling of its atoms is counted in. " : "";
}
// where the own water misses real water, in words
export function missWords(waters) {
  const R = waters.real.side, O = waters.own.side, out = [], off = (a, b) => Math.round(a) - Math.round(b), pc = (a, b) => 100 * (a / b - 1);
  if (O.melt && R.melt) { const d = off(O.melt, R.melt); out.push(d ? `its ice melts ${Math.abs(d)} K too ${d < 0 ? "cold" : "hot"}` : "its ice melts where real ice does"); }
  if (O.boil && R.boil) { const d = off(O.boil, R.boil); out.push(d ? `it boils ${Math.abs(d)} K too ${d < 0 ? "cold" : "hot"}` : "it boils where real water does"); }
  if (O.ice && R.ice) out.push(`its ice is ${Math.abs(pc(O.ice, R.ice)).toFixed(1)}% too ${O.ice < R.ice ? "light" : "heavy"}`);
  if (O.liquid && R.liquid) out.push(`its liquid is ${Math.abs(pc(O.liquid, R.liquid)).toFixed(1)}% too ${O.liquid < R.liquid ? "light" : "heavy"}`);
  return out.length ? `It is not real water. Under 1 atm ${out.length > 1 ? out.slice(0, -1).join(", ") + ", and " + out[out.length - 1] : out[0]}.` : "";
}
