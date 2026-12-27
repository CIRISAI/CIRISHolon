// The live cube's scenes. Real water plays the site's scenes (docs/water-cube/cube-scenes.js) as they stand. The
// kernel's own water plays the same buttons, with steps it can take and words that are so for it: its sheet ends at
// 196 K and 987 atm, its cube takes 690 atm of air (waters.json), its ice is tied at 197 K, and it boils at about 400
// K under 1 atm.
//
// Both cubes play at once, each from its own numbers: a step with `until` ends when that cube meets it. Every scene
// but the plain water one starts both cubes from a fresh pool, so that they start alike. A fresh pool lies still, and
// the kernel holds a still box as one slice.
import { SCENES, stepDone } from "./cube-scenes.js";
export { stepDone };
// the scene that goes on from the state the cubes are in
export const GOES_ON = "water";
const PTOP = 690;   // atm, inside the own water's end

const OWN = {
  water: SCENES.water,
  freeze: { steps: [
    { faces: "top", T: 213, say: "The top face is held at 213 K (−60 °C), like a very cold sky. Real water grows ice here. The kernel's own water stays liquid, for its ice melts at 197 K or lower. Move the slider to 196 K, its cold end, and a thin skin of ice forms at the top." },
  ] },
  boil: { steps: [
    { faces: "floor", T: 640, p: 1, say: "The floor is a hot plate at 640 K (367 °C). The deep water is under about 115 atm, where the kernel's own water boils only above about 627 K. Its steam comes later than real water's." },
  ] },
  triple: { steps: [
    { faces: "all", T: 300, p: 1, until: "cool", say: "Step 1 of 2. The water is brought to 300 K (27 °C) under 1 atm, so that the scene starts from plain water." },
    { faces: "all", T: 273.16, p: 0.006, say: "Step 2 of 2. Every face is held at 273.16 K (0.01 °C) and the air is thinned to 0.006 atm. That is real water's triple point. The kernel's own water has its own at 197 K or lower, so here it is a liquid." },
  ] },
  ice6: { steps: [
    { faces: "all", T: 305, p: PTOP, say: "Real water turns to ice VI at 305 K under 12,000 atm. The sheet of the kernel's own water ends at 987 atm and holds no such ice. Its air stops at 690 atm, and it is a liquid." },
  ] },
  ice7: { steps: [
    { faces: "all", T: 300, p: PTOP, until: "pressed", say: "Step 1 of 2. Real water is pressed to 50,000 atm and turns to ice VII. The sheet of the kernel's own water ends at 987 atm and holds no such ice. Its air stops at 690 atm." },
    { faces: "all", T: 440, p: PTOP, say: "Step 2 of 2. Every face is held at 440 K (167 °C). Real water's ice VII stays. The kernel's own water, under 690 atm, is a liquid." },
  ] },
  sc: { steps: [
    { faces: "all", T: 300, p: 260, until: "pressed", say: "Step 1 of 2. The air is pressed to 260 atm with every face held at 300 K (27 °C)." },
    { faces: "all", T: 640, p: 260, say: "Step 2 of 2. Real water is one fluid at 665 K and 260 atm. The kernel's own water turns to one fluid only above 705 K and 279 atm. Its slider ends at 640 K, and there it is a liquid." },
  ] },
};
export const SCENES_OF = { real: SCENES, own: OWN };
