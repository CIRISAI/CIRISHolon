// What a player can throw in: shapes made of balls and round-cornered boxes, and what they are made of.
// A cell of the grid is 10 cm, so a cell of water is one kilogram. Lengths here are in units of a thing's own scale.

// A part is a ball { a: middle, r: radius } or a box { a: middle, b: half sides, r: rounding }; `paint` picks one of the
// thing's colours. `volume`, `middle`, `turning`, `skin` and `hold` are worked out from the parts by the page's test.
export const SHAPES = {
  ball: { parts: [{ a: [0, 0, 0], r: 1 }] },
  crate: { parts: [{ a: [0, 0, 0], b: [1, 1, 1], r: 0.12 }] },
  carrot: { parts: [{ a: [0, 0.5, 0], r: 0.42 }, { a: [0, 0, 0], r: 0.36 }, { a: [0, -0.45, 0.02], r: 0.28 }, { a: [0, -0.85, 0.05], r: 0.19 }, { a: [0, -1.15, 0.08], r: 0.12 }] },
  raft: { parts: [{ a: [0, 0, 0], b: [1, 0.62, 0.17], r: 0.08 }] },
  boat: { parts: [
    { a: [0, 0, -0.2], b: [1, 0.55, 0.16], r: 0.1 }, { a: [0, 0.47, 0.1], b: [0.9, 0.1, 0.24], r: 0.06, paint: 1 }, { a: [0, -0.47, 0.1], b: [0.9, 0.1, 0.24], r: 0.06, paint: 1 },
    { a: [0.92, 0, 0.1], b: [0.1, 0.5, 0.24], r: 0.06, paint: 1 }, { a: [-0.92, 0, 0.1], b: [0.1, 0.5, 0.24], r: 0.06, paint: 1 }] },
  tug: { parts: [
    { a: [-0.1, 0, 0], b: [0.8, 0.42, 0.26], r: 0.16 }, { a: [0.62, 0, 0.06], r: 0.36 }, { a: [-0.22, 0, 0.42], b: [0.34, 0.28, 0.26], r: 0.06, paint: 1 },
    { a: [-0.4, 0, 0.8], b: [0.13, 0.13, 0.26], r: 0.1, paint: 2 }] },
  duck: { parts: [{ a: [0, 0, 0], r: 0.62 }, { a: [-0.42, 0, 0.05], r: 0.45 }, { a: [0.42, 0, 0.62], r: 0.4 }, { a: [0.8, 0, 0.56], b: [0.2, 0.16, 0.08], r: 0.07, paint: 1 }] },
  ring: { parts: Array.from({ length: 8 }, (_, k) => ({ a: [0.68 * Math.cos(k * Math.PI / 4), 0.68 * Math.sin(k * Math.PI / 4), 0].map(v => Math.round(v * 1e4) / 1e4), r: 0.32, paint: k & 1 })) },
  anvil: { parts: [{ a: [0, 0, -0.5], b: [0.52, 0.36, 0.14], r: 0.06 }, { a: [0, 0, -0.2], b: [0.24, 0.2, 0.26], r: 0.08 }, { a: [-0.1, 0, 0.18], b: [0.66, 0.3, 0.2], r: 0.06 }, { a: [0.7, 0, 0.24], b: [0.3, 0.14, 0.12], r: 0.11 }] },
};
export const MEASURED = {
  ball: { volume: 4.1924, middle: [0, 0, 0], turning: [0.4002, 0.4002, 0.4002], skin: 12.5702, hold: 1 },
  crate: { volume: 7.9314, middle: [0, 0, 0], turning: [0.6595, 0.6595, 0.6595], skin: 26.12, hold: 1.7321 },
  carrot: { volume: 0.5677, middle: [0, 0.1339, 0.0064], turning: [0.2557, 0.0584, 0.2555], skin: 4.3076, hold: 1.406 },
  raft: { volume: 0.7678, middle: [0, 0, 0], turning: [0.1353, 0.3365, 0.456], skin: 6.6483, hold: 1.1888 },
  boat: { volume: 1.1335, middle: [0, 0, -0.0782], turning: [0.1599, 0.4196, 0.5046], skin: 9.9808, hold: 1.2105 },
  tug: { volume: 0.8908, middle: [-0.0438, 0, 0.1172], turning: [0.1072, 0.2867, 0.2645], skin: 6.1981, hold: 1.0687 },
  duck: { volume: 1.3489, middle: [0.0205, 0, 0.1186], turning: [0.1921, 0.2638, 0.2049], skin: 6.7009, hold: 1.1211 },
  ring: { volume: 1.0444, middle: [0, 0, 0], turning: [0.2755, 0.2755, 0.5085], skin: 8.3694, hold: 1 },
  anvil: { volume: 0.5953, middle: [-0.023, 0, -0.0785], turning: [0.1383, 0.2395, 0.1651], skin: 5.7045, hold: 1.1218 },
};

// top: the hottest it stays a hard thing, in Celsius, and why: over it the kernel melts or burns it where a world has the stuffs' rows (STUFFS), and elsewhere it is thrown no hotter. rho: mass over water's. c: J/kg/K, for the three metals the mean from room heat to red heat, for the rest the value at room heat. shine: how well a hot one glows (its emissivity).
// brittle: it is parcels from the start where a world has the stuffs' rows, so that a blow can break it. bounce, drag: off a hard floor. look: how it is drawn (colour, metal 0..1, rough 0..1, grain: which pattern).
export const MATERIALS = {
  nickel: { name: 'Nickel', top: 1400, why: 'melts at 1,455', rho: 8.9, c: 541, shine: 0.7, bounce: 0.5, drag: 0.4, look: { colour: [0.78, 0.74, 0.68], metal: 1, rough: 0.28, grain: 0 } },
  gold: { name: 'Gold', top: 1000, why: 'melts at 1,064', rho: 19.3, c: 142, shine: 0.2, bounce: 0.3, drag: 0.4, look: { colour: [1.0, 0.72, 0.26], metal: 1, rough: 0.2, grain: 0 } },
  iron: { name: 'Iron', top: 1450, why: 'melts at 1,538', rho: 7.87, c: 620, shine: 0.85, bounce: 0.6, drag: 0.4, look: { colour: [0.3, 0.31, 0.34], metal: 0.8, rough: 0.5, grain: 0 } },
  granite: { name: 'Granite', top: 1000, why: 'melts at 1,260', rho: 2.65, c: 790, shine: 0.96, bounce: 0.83, drag: 0.6, look: { colour: [0.55, 0.5, 0.48], metal: 0, rough: 0.7, grain: 1 } },
  glass: { name: 'Glass', brittle: true, top: 990, why: 'melts at 1,000', rho: 2.5, c: 840, shine: 0.84, bounce: 0.66, drag: 0.3, look: { colour: [0.6, 0.88, 0.82], metal: 0, rough: 0.05, grain: 5 } },
  oak: { name: 'Oak', top: 290, why: 'burns above 300', rho: 0.705, c: 1630, shine: 0.9, bounce: 0.6, drag: 0.5, look: { colour: [0.66, 0.42, 0.22], metal: 0, rough: 0.65, grain: 2 } },
  cork: { name: 'Cork', top: 290, why: 'burns above 300', rho: 0.2, c: 1500, shine: 0.9, bounce: 0.55, drag: 0.6, look: { colour: [0.79, 0.58, 0.37], metal: 0, rough: 0.9, grain: 3 } },
  rubber: { name: 'Rubber', top: 340, why: 'burns above 350', rho: 0.92, c: 1880, shine: 0.95, bounce: 0.85, drag: 0.9, look: { colour: [0.93, 0.24, 0.2], metal: 0, rough: 0.45, grain: 4 } },
  foam: { name: 'Foam', top: 230, why: 'melts at 240', rho: 0.05, c: 1470, shine: 0.6, bounce: 0.5, drag: 0.7, look: { colour: [0.96, 0.96, 0.93], metal: 0, rough: 0.95, grain: 3 } },
  moonrock: { name: 'Moon rock', top: 1100, why: 'melts above 1,100', rho: 3.34, c: 790, shine: 0.96, bounce: 0.1, drag: 0.8, look: { colour: [0.62, 0.6, 0.57], metal: 0, rough: 0.9, grain: 12 } },
  ice: { name: 'Ice', top: -8, why: 'melts at 0', rho: 0.98, c: 1900, shine: 0.97, bounce: 0.1, drag: 0.2, look: { colour: [0.86, 0.93, 0.98], metal: 0, rough: 0.35, grain: 13 } },
  dark: { name: 'Black hole', top: 20, why: 'It is always thrown at 20 °C.', rho: 1, c: 1000, shine: 1, bounce: 0, drag: 0, look: { colour: [0, 0, 0], metal: 0, rough: 1, grain: 14 } },
  plastic: { name: 'Plastic', top: 120, why: 'melts at 130', rho: 0.35, c: 1700, shine: 0.9, bounce: 0.45, drag: 0.6, look: { colour: [1.0, 0.8, 0.14], metal: 0, rough: 0.3, grain: 0 } },
};

// The kernel's stuffs (tier S8b), in the kernel's order: stuff 1 is the first. A row is what `w_stuff` takes: its weight over
// water's; the heat of its solid, its liquid and its gas (J/kg/K); where it melts and boils (K); the heats of melting and
// boiling (J/kg); where it kindles (K; 0: it does not burn); the heat of burning (J/kg), its pace (a share a second) and the
// share of the fire's heat that stays; the work and the least speed of a blow that breaks it; bounce and grip.
// engine/crates/holon-stuff-ref/src/table.rs holds the same rows, and the page's test reads them there. NEVER: no melting in reach.
const NEVER = 50000;
export const STUFFS = {
  nickel: [8.9, 541, 620, 400, 1728, 3186, 297800, 6310000, 0, 0, 0, 0, 4e6, 60, 0.5, 0.4],
  gold: [19.3, 142, 149, 100, 1337.33, 3129, 63700, 1645000, 0, 0, 0, 0, 2e6, 60, 0.3, 0.4],
  iron: [7.87, 620, 824, 450, 1811, 3134, 247300, 6090000, 0, 0, 0, 0, 6e6, 60, 0.6, 0.4],
  granite: [2.65, 790, 1400, 1000, 1533, 3500, 400000, 6000000, 0, 0, 0, 0, 4e5, 30, 0.83, 0.6],
  glass: [2.5, 840, 1300, 1000, 1273, 2500, 100000, 6000000, 0, 0, 0, 0, 6e4, 20, 0.66, 0.4],
  oak: [0.705, 1630, 1630, 1630, NEVER, 60000, 100000, 1000000, 573, 18e6, 0.25, 0.03, 3e5, 30, 0.6, 0.5],
  cork: [0.2, 1500, 1500, 1500, NEVER, 60000, 100000, 1000000, 573, 26e6, 0.35, 0.03, 1e5, 30, 0.55, 0.6],
  rubber: [0.92, 1880, 1880, 1880, NEVER, 60000, 100000, 1000000, 623, 44e6, 0.15, 0.03, 1e7, 60, 0.85, 0.9],
  foam: [0.05, 1470, 2000, 1500, 513, 700, 100000, 900000, 623, 40e6, 0.5, 0.03, 2e4, 20, 0.5, 0.5],
  plastic: [0.95, 1700, 2300, 1700, 403, 720, 200000, 800000, 613, 43e6, 0.3, 0.03, 2e5, 30, 0.45, 0.3],
};
export const STUFF_NAMES = Object.keys(STUFFS);
// The law of a world that has the stuffs: heat is counted in sixteenths, so that a metal's gas has room; a parcel is laid up
// to 6,000 K; an open cell glows; pieces break on pieces; and no parcel is hotter than it is laid. Numbers 34 to 38 of the law.
export const STUFF_LAW = [[34, 16], [35, 6000], [36, 8e-9], [37, 1], [38, 1]];
/// Whether a thing can change in a world: the world has the stuffs' rows (one with a floor has, one as large as a planet has not), and the thing is of one of them.
export const stuffed = world => !!world.stuffs || !world.pull, alive = (world, kind) => stuffed(world) && !kind.fixed && !kind.eats && !kind.crumb && kind.of in STUFFS;
/// The heat (K) at which a thing of this stuff is no hard thing any more: it melts, or it takes fire.
export const changes = of => { const r = STUFFS[of]; return r ? Math.min(r[4], r[8] || Infinity) : Infinity; };
// the hottest a thing is thrown where the kernel has its stuff's row, in Celsius
export const HOTTEST = 3000;

// What the tray holds, in its order. `size` is the scale of the middle size, in cells. `paints` colour the parts.
export const TRAY = [
  { id: 'nickel', name: 'Nickel ball', shape: 'ball', of: 'nickel', size: 1.8 },
  { id: 'gold', name: 'Gold ball', shape: 'ball', of: 'gold', size: 1.6 },
  { id: 'granite', name: 'Granite ball', shape: 'ball', of: 'granite', size: 2 },
  { id: 'glass', name: 'Glass ball', shape: 'ball', of: 'glass', size: 1.8 },
  { id: 'oak', name: 'Oak ball', shape: 'ball', of: 'oak', size: 2 },
  { id: 'rubber', name: 'Rubber ball', shape: 'ball', of: 'rubber', size: 2.2 },
  { id: 'cork', name: 'Cork ball', shape: 'ball', of: 'cork', size: 2 },
  { id: 'foam', name: 'Foam ball', shape: 'ball', of: 'foam', size: 2.2 },
  { id: 'duck', name: 'Duck', shape: 'duck', of: 'plastic', size: 2.9, paints: [[1.0, 0.78, 0.1], [0.98, 0.42, 0.08]] },
  { id: 'tug', name: 'Tug boat', shape: 'tug', of: 'plastic', size: 3.4, paints: [[0.86, 0.16, 0.14], [0.96, 0.95, 0.9], [0.12, 0.2, 0.36]] },
  { id: 'ring', name: 'Swim ring', shape: 'ring', of: 'foam', size: 3, paints: [[0.95, 0.3, 0.28], [0.97, 0.96, 0.92]] },
  { id: 'crate', name: 'Oak crate', shape: 'crate', of: 'oak', size: 1.6 },
  { id: 'raft', name: 'Oak raft', shape: 'raft', of: 'oak', size: 4.6 },
  { id: 'anvil', name: 'Iron anvil', shape: 'anvil', of: 'iron', size: 2.8 },
];
// What a world as large as a planet has in its tray before all that. A cell is 400 km there, so the large moon is the size of
// the real one, 3,470 km across. `breaks`: it goes to pieces where it hits hard. `might`: how heavy it is, over the planet, at
// its middle size; the others weigh what their stuff weighs. `eats`: it takes in what comes near.
export const MOONS = [
  { id: 'moon', name: 'Moon', shape: 'ball', of: 'moonrock', size: 3.1, breaks: true, soft: { R: 2.59, iron: 0, air: 1.77, warm: [1.1, 900, 250, 0], tone: 1, skin: 'moon', called: 'the Moon' }, aslant: 0.65 },
  { id: 'marsball', name: 'Mars', world: true, shape: 'ball', of: 'moonrock', size: 5, soft: { R: 5.055, iron: 0.24, air: 1.78, warm: [0.7, 1500, 150, 2300], tone: 2, skin: 'mars', called: 'Mars', spin: [0, 0, 0.0424] }, aslant: 0.6, speeds: [6.5, 14], many: 2, apart: 3 },
  { id: 'twin', name: 'Another Earth', world: true, shape: 'ball', of: 'moonrock', size: 9.5, soft: { R: 9.5, iron: 0.32, air: 0.996, warm: [0, 1620, 220, 4300], tone: 0, skin: 'earth', called: 'the other Earth', sea: true, spin: [0, 0, 0.0436] }, sizes: [0.72, 1, 1.15], aslant: 0.7, speeds: [5, 9], many: 1 },
  { id: 'icemoon', name: 'Ice moon', shape: 'ball', of: 'ice', size: 2.7, breaks: true },
  { id: 'ironmoon', name: 'Iron moon', shape: 'ball', of: 'iron', size: 2.2, breaks: true, look: { colour: [0.56, 0.52, 0.48], metal: 0.75, rough: 0.42, grain: 15 }, soft: { R: 2.59, iron: 1, air: 0, warm: [1.1, 900, 250, 0], tone: 3, skin: 'iron', called: 'the iron moon' }, aslant: 0.65 },
  { id: 'hole', name: 'Black hole', shape: 'ball', of: 'dark', size: 1.1, might: 0.25, eats: true, from: 27, speeds: [4, 9], icon: [{ a: [0, 0, 0], r: 0.56 }, ...Array.from({ length: 44 }, (_, i) => { const a = i / 44 * 2 * Math.PI, k = 0.5 + 0.5 * Math.sin(a); return { a: [0.88 * Math.cos(a), 0.88 * Math.sin(a), 0], r: 0.1, grain: 0, heat: 1300 + 500 * k, colour: [0.9, 0.5, 0.2] }; })] },
];
// What stands in a world at the start and is not in the tray. The boat is hollow: large, so that its walls keep water out. `room`
// is half the length and half the breadth of its hold, and how high its rim is.
export const PROPS = [
  { id: 'boat', name: 'Boat', shape: 'boat', of: 'plastic', size: 6.6, room: [0.76, 0.31, 0.4], paints: [[0.93, 0.93, 0.9], [0.12, 0.36, 0.66]] },
  { id: 'crumb', name: 'Piece of a moon', shape: 'ball', of: 'moonrock', size: 1, breaks: true, crumb: true },
  { id: 'shard', name: 'Piece of an ice moon', shape: 'ball', of: 'ice', size: 1, breaks: true, crumb: true },
  { id: 'scar', name: 'Hot ground', shape: 'ball', of: 'moonrock', size: 1, fixed: true, look: { colour: [0.17, 0.14, 0.13], metal: 0, rough: 0.95, grain: 16 } },
  { id: 'coal', name: 'Coal', shape: 'ball', of: 'granite', size: 0.62, paints: [[0.1, 0.1, 0.12]] },
  { id: 'carrot', name: 'Carrot', shape: 'carrot', of: 'oak', size: 1.3, paints: [[0.98, 0.45, 0.1]] },
];
export const KINDS = [...TRAY, ...PROPS, ...MOONS];
export const SIZES = [0.72, 1, 1.4];

// The numbers of water at 1 atmosphere, read off the two sheets of the water cube by its own reader; the page's test reads
// them again. K, J/kg, J/kg/K; `swell` is how much more room ice takes than the water it was.
export const WATERS = {
  real: { name: 'Real water', melts: 273.15238208257153, boils: 373.1248313826125, ice: 1902.3686726379879, water: 4191.043364976896, steam: 1993.6016747403964, melting: 333426.192368649, boiling: 2256470.087761191, swell: 1 / 0.9168656430181822 },
  own: { name: "The kernel's own water", melts: 268.56329064349626, boils: 374.3035142609351, ice: 2191.0304011867725, water: 3910.487635700857, steam: 1910.26194036904, melting: 314048.14111832995, boiling: 2241357.8603253094, swell: 1 / 0.8950278351588787 },
};

// What a finger can hold instead of a thing. The parts are for its picture in the tray.
const plain = (colour, metal = 0, rough = 0.4, grain = 0) => ({ colour, metal, rough, grain });
export const TOOLS = [
  { id: 'wand', name: 'Freezing wand', does: 'Press on water and draw. It turns to ice.', parts: [{ a: [0, 0, 0.72], r: 0.3, ...plain([0.62, 0.9, 1], 0, 0.05, 5) }, { a: [0, 0, 0.36], b: [0.15, 0.15, 0.1], r: 0.06, ...plain([0.95, 0.74, 0.3], 1, 0.25) }, { a: [0, 0, -0.32], b: [0.1, 0.1, 0.62], r: 0.09, ...plain([0.93, 0.95, 0.98], 0, 0.3) }, { a: [0, 0, -0.95], r: 0.15, ...plain([0.95, 0.74, 0.3], 1, 0.25) }] },
  { id: 'torch', name: 'Blow torch', does: 'Hold it on ice, on water or on a ball.', parts: [{ a: [0, 0, 0.92], r: 0.13, heat: 1500, ...plain([0.9, 0.5, 0.2], 1, 0.3) }, { a: [0, 0, 0.66], b: [0.17, 0.17, 0.2], r: 0.08, ...plain([0.95, 0.55, 0.32], 1, 0.22) }, { a: [0, 0, 0.28], b: [0.1, 0.1, 0.26], r: 0.05, ...plain([0.3, 0.32, 0.36], 0.6, 0.4) }, { a: [0, 0, -0.45], b: [0.34, 0.34, 0.52], r: 0.2, ...plain([0.1, 0.42, 0.66], 0, 0.3) }] },
  { id: 'tap', name: 'Water tap', does: 'Hold to pour water in.', parts: [{ a: [-0.34, 0, 0.1], b: [0.42, 0.16, 0.16], r: 0.14, ...plain([0.95, 0.74, 0.3], 1, 0.2) }, { a: [0.2, 0, 0.1], r: 0.26, ...plain([0.95, 0.74, 0.3], 1, 0.2) }, { a: [0.2, 0, -0.3], b: [0.14, 0.14, 0.36], r: 0.1, ...plain([0.95, 0.74, 0.3], 1, 0.2) }, { a: [0.2, 0, 0.5], b: [0.08, 0.08, 0.24], r: 0.05, ...plain([0.95, 0.74, 0.3], 1, 0.2) }, { a: [0.2, 0, 0.74], b: [0.46, 0.12, 0.1], r: 0.09, ...plain([0.2, 0.5, 0.86], 0, 0.3) }, { a: [0.2, 0, -0.86], r: 0.13, ...plain([0.5, 0.86, 1], 0, 0.05, 5) }] },
  { id: 'sponge', name: 'Sponge', does: 'Hold to soak water up.', parts: [{ a: [0, 0, 0.16], b: [0.88, 0.58, 0.32], r: 0.14, ...plain([1, 0.8, 0.26], 0, 0.95, 3) }, { a: [0, 0, -0.28], b: [0.88, 0.58, 0.14], r: 0.08, ...plain([0.16, 0.56, 0.4], 0, 0.95, 3) }] },
];

const HEAT = 256; // the kernel counts a parcel's heat in 1/256 J/kg, and in 1/16 where a world has the stuffs' rows
/// The numbers the kernel asks of a thing: a shape and material at a scale, with `parcels` of water to a cell.
export function figures(shape, material, scale, parcels, HEAT_ = HEAT) {
  const s = MEASURED[shape], m = MATERIALS[material], mass = s.volume * scale ** 3 * m.rho, skin = s.skin * scale ** 2;
  return { mass, turning: s.turning.map(t => t * mass * scale * scale), hold: s.hold, skin: skin * 0.8 * parcels, bounce: m.bounce, drag: m.drag, perKelvin: mass * parcels * m.c * HEAT_, toAir: skin * parcels * 0.02 * HEAT_ * 60 * m.shine / 0.7 };
}
