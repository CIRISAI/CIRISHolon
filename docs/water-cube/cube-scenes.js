// docs/water-cube/cube-scenes.js: the water cube page's scenes.
//
// A scene is a list of steps of the page's own controls. A step sets which faces are held (faces), their temperature
// in kelvin (T) and, where it has one, the air's pressure in atmospheres (p). A step with `until` ends when the cube's
// own numbers meet that condition; a scene's last step has none and stays. Nothing here reaches into the engine: a
// scene does what a hand on the sliders could do.
//
// Why steps. The engine is the kernel's flow, and it has no call that chills a patch of the water, so the triple
// point's scene makes its ice with a cold top face first. Heat before pressure makes the water at the walls boil
// hard, so the two hot, pressed scenes press first and heat second (engine/kernel/briefs/PAGE.md, section 2).
//
// The page (index.html) and its check (smoke.mjs) both read this file.
export const ATM = 101325;
// the triple scene's ice step ends when this share of the water's mass is ice; `cool` asks for every cell under this
// many kelvin
export const ICE_SHARE = 0.15, COOL_UNDER = 305;

export const SCENES = {
  water: { steps: [
    { faces: "all", T: 300, p: 1, say: "Every face is held at 300 K (27 °C) and the air presses with 1 atm. Ice melts and boiling stops." },
  ] },
  freeze: { steps: [
    { faces: "top", T: 213, say: "The top face is held at 213 K (−60 °C), like a very cold sky. Ice forms on the surface and grows down. Ice is lighter than water, so it floats." },
  ] },
  boil: { steps: [
    { faces: "floor", T: 640, p: 1, say: "The floor is a hot plate at 640 K (367 °C). The deep water is under about 100 atm, where it boils only above about 585 K. Ice, where there is any, melts first. Steam forms at the floor. In a calm pool it lies flat under the water for two to three minutes of the cube, then it breaks through and rises." },
  ] },
  triple: { steps: [
    { faces: "all", T: 300, p: 1, until: "cool", say: "Step 1 of 3. The water is brought to 300 K (27 °C) under 1 atm, so that the scene starts from plain water." },
    { faces: "top", T: 213, until: "ice", say: "Step 2 of 3. The top face is held at 213 K (−60 °C) until some of the water is ice. The engine has no other way to start ice." },
    { faces: "all", T: 273.16, p: 0.006, say: "Step 3 of 3. Every face is held at 273.16 K (0.01 °C) and the air is thinned to 0.006 atm. At this one point ice, water and steam stay side by side." },
  ] },
  ice6: { steps: [
    { faces: "all", T: 305, p: 12000, say: "The air presses with 12,000 atm and every face is held at 305 K (32 °C). The water turns to ice VI, a warm ice that is heavier than water and sinks." },
  ] },
  ice7: { steps: [
    { faces: "all", T: 300, p: 50000, until: "pressed", say: "Step 1 of 2. The air is pressed to 50,000 atm with every face held at 300 K (27 °C). The water turns to ice VII on the way." },
    { faces: "all", T: 440, p: 50000, say: "Step 2 of 2. Every face is held at 440 K (167 °C) under 50,000 atm. The ice VII stays: an ice hotter than boiling water." },
  ] },
  sc: { steps: [
    { faces: "all", T: 300, p: 260, until: "pressed", say: "Step 1 of 2. The air is pressed to 260 atm with every face held at 300 K (27 °C). Pressing first keeps the water from boiling hard at the walls." },
    { faces: "all", T: 665, p: 260, say: "Step 2 of 2. Every face is held at 665 K (392 °C) under 260 atm. Above 647 K and 218 atm water and steam are one fluid, and the surface fades away." },
  ] },
};

// Whether the cube's numbers (the engine's, sent with each picture) were taken with this step's controls in place.
export function stepArrived(step, num) {
  return !!num && num.facesSet === step.faces && num.tSet === step.T && (step.p === undefined || Math.abs(num.pSet / (step.p * ATM) - 1) < 1e-9);
}
// Whether a step with `until` is over.
//   pressed: the air stands at the step's pressure (the engine moves it there a fifth of a power of ten a second)
//   cool:    pressed, and the warmest cell is under COOL_UNDER
//   ice:     ICE_SHARE of the water's mass is ice
export function stepDone(step, num) {
  if (!step.until || !stepArrived(step, num)) return false;
  const pressed = num.p === num.pSet;
  if (step.until === "pressed") return pressed;
  if (step.until === "cool") return pressed && num.tMax < COOL_UNDER;
  if (step.until === "ice") return num.ice >= ICE_SHARE;
  return false;
}
