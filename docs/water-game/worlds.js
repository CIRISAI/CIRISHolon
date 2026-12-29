// The worlds: how big, what pulls, what stands still, what is in them at the start, and the dares of each.
// `soft` is the share of its spin that a thing keeps in a step for each spot where it touches the ground: sand, snow and
// grass give way.
// `shut` says which sides are closed: 1 -x, 2 +x, 4 -y, 8 +y, 16 the floor. Water that leaves by an open side is gone.
// `refill` is where the sea gets back what it lost: so far ahead of the wall, in the middle of the tank, near its floor.
// A still solid is a ball, a box, or a slope: a point of its skin and the `way` out of it. The kernel holds sixteen.
// Lengths in cells of 10 cm. `lay(b)` builds a world with the builder of side.js. A dare's `test(s)` is asked on every sixth step how
// much of it is done, 0 to 1, and `why` says what the player has just seen.

const ball = (x, y, z, r) => ({ a: [x, y, z], r }), box = (x, y, z, i, j, k, r = 0.3) => ({ a: [x, y, z], b: [i, j, k], r });
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const clamp = v => Math.min(1, Math.max(0, v));

// ---- the water planet
const MID = [28, 28, 28], SEA = 10.2, TOP = 40.6;
const planet = {
  id: 'planet', name: 'Water planet', grid: [56, 56, 56], open: true, shut: 0, parcels: 8, pull: { middle: MID, radius: SEA, strength: 62 }, air: 293, soft: 0.85,
  view: { at: MID, wide: 14.5, tall: 15.5, turn: [0.35, 0.35], tilt: 0.42, near: 26, most: 120, free: true }, sky: 'space',
  still: [{ ...ball(...MID, 3.6), look: 'core' }, { ...ball(28, 28, 36.6, 3.5), look: 'isle' }, { ...box(28, 28, TOP - 0.8, 3.1, 3.1, 0.8, 0.6), look: 'grass' }],
  first: 'nickel',
  lay(b) { b.water(290, ball(...MID, SEA)); b.thing('tug', [37.6, 20.4, 30.4], { size: 0.85, up: [0.76, -0.61, 0.2] }); b.thing('duck', [18.8, 20.6, 31.4], { size: 0.8, up: [-0.76, -0.6, 0.26] }); },
  dares: [
    { id: 'orbit', name: 'Throw a ball into orbit', how: 'Tap beside the planet, not on it. One full turn without touching the water counts.', why: 'It is falling all the time, and it keeps missing the planet.', test: s => s.best(t => t.turned / 6.2832) },
    { id: 'spill', name: 'Splash 1,000 drops into space', how: 'Big and fast does it. Pick the large size, and hold your finger down longer for a harder throw.', why: 'The faster a drop flies off, the farther it gets before the planet pulls it back.', test: s => s.lost / 1000 },
    { id: 'cap', name: 'Freeze an ice cap', how: 'Hold the freezing wand on the sea and draw circles.', why: 'Ice is lighter than water, so the cap stays on top.', test: s => s.largest() / (312 * s.parcels) },
    { id: 'isle', name: 'Land the duck on the island', how: 'Drag the duck up out of the sea and let go of it over the grass.', why: 'On a planet, down points to the middle from every side.', test: s => s.best(t => t.kind.id === 'duck' && t.wet < 0.02 && !t.grabbed && far(t.p, [28, 28, TOP + 1.5]) < 4.5 && t.speed < 3 ? s.held(t, 'isle') / 2 : 0) },
  ],
};

// ---- the ice garden: a snowman, an arch and a swan
const garden = {
  id: 'garden', name: 'Ice garden', grid: [44, 60, 46], parcels: 8, air: 268, soft: 0.9, view: { at: [22, 28, 11], wide: 18.5, tall: 19, turn: [0.24, 0.2], tilt: 0.33, near: 26, most: 130 }, sky: 'dusk', ground: 'snow', shut: 16,
  still: [box(22, 2.8, 2.2, 21, 1.4, 1.7, 1.2), box(22, 57.2, 2.2, 21, 1.4, 1.7, 1.2), box(2.8, 30, 2.2, 1.4, 28, 1.7, 1.2), box(41.2, 30, 2.2, 1.4, 28, 1.7, 1.2)].map(p => ({ ...p, look: 'snow' })), first: 'nickel', heat: 1400,
  lay(b) {
    b.thing('coal', [11.5, 19.5, 23.2], { heat: 255 }); b.thing('coal', [13.7, 19.5, 23.2], { heat: 255 }); b.thing('carrot', [12.6, 18.5, 21.9], { heat: 255 });
    b.ice(255, true, box(12.5, 22, 3, 5.4, 5.4, 1.6, 0.8), ball(12.5, 22, 8.6, 5.2), ball(12.5, 22, 16.2, 3.9), ball(12.5, 22, 22.2, 2.9), box(12.5, 22, 25.2, 3.4, 3.4, 0.6, 0.3), box(12.5, 22, 27, 2.1, 2.1, 1.7, 0.4));
    b.ice(255, true, box(14, 44, 10, 2.1, 2.4, 8.4, 0.5), box(30, 44, 10, 2.1, 2.4, 8.4, 0.5), box(14, 44, 2.9, 3, 3.2, 1.2, 0.4), box(30, 44, 2.9, 3, 3.2, 1.2, 0.4), box(22, 44, 20, 11.4, 2.9, 1.9, 0.5), box(22, 44, 23, 8, 2.1, 1.3, 0.5), box(22, 44, 25, 4, 1.7, 1.1, 0.5));
    b.ice(255, true, box(33, 16, 2.9, 5.4, 3.6, 1, 0.8), ball(31.5, 16, 6.4, 3.1), ball(34, 16, 6.5, 3), ball(36.6, 16, 7.6, 2), ball(38.4, 16, 9, 1.2), ball(28.6, 16, 7, 2.2), ball(26.9, 16, 8.9, 1.5), ball(26.3, 16, 10.9, 1.25)); b.more(ball(26.9, 16, 12.8, 1.15), ball(27.9, 16, 14.5, 1.1), ball(27.8, 16, 16.2, 1.15), ball(26.4, 16, 17.3, 1.4), box(24.4, 16, 16.7, 1.1, 0.7, 0.5, 0.3));
  },
  dares: [
    { id: 'shatter', name: 'Break the ice into 30 pieces', how: 'Pick the iron anvil or a gold ball, then hold for a hard throw at the snowman.', why: 'Twice the speed hits four times as hard.', test: s => (s.pieces() - 3) / 27 },
    { id: 'arch', name: 'Melt the arch until it falls', how: 'Move the torch across both legs until they are through. A thing thrown at it spoils it, and then you start over.', why: 'Melting ice takes as much heat as warming the same water from 0 to 80 degrees.', test: s => s.struck(1) ? 0 : clamp((21 - s.top(1, 6)) / 9) },
    { id: 'pond', name: 'Melt a pond', how: 'Red-hot nickel, lots of it. Water from the tap does not count.', why: 'One kilogram of nickel at 1,400 degrees melts two kilograms of ice.', test: s => (s.liquid - s.poured) / (875 * s.parcels) },
    { id: 'quench', name: 'Cool three red-hot balls', how: 'Drop them on the ice and hear them hiss, then chill them with the freezing wand to under 100 degrees.', why: 'A red-hot ball hides in a skin of steam. Once the steam lets go, it cools fast.', test: s => s.quenched / 3 },
  ],
};

// ---- the pool
const pool = {
  id: 'pool', name: 'Pool', grid: [48, 40, 34], parcels: 4, air: 296, view: { at: [25, 20, 8], wide: 19, tall: 15, turn: [0.42, 1.18], tilt: 0.52, near: 22, most: 130 }, sky: 'day', ground: 'tile', shut: 16, inside: [3.5, 3.5, 44.5, 36.5], still: [[box(2.25, 20, 8, 1.25, 18, 6.6), 1, 0], [box(45.75, 20, 8, 1.25, 18, 6.6), -1, 0], [box(24, 2.25, 8, 22, 1.25, 6.6), 0, 1], [box(24, 37.75, 8, 22, 1.25, 6.6), 0, -1]].map(([p, x, y]) => ({ ...p, look: 'wall', in: [x, y, 0] })), first: 'duck', wall: { thick: 1.2, tall: 10.6, colour: [0.93, 0.42, 0.3] },
  lay(b) { b.water(293, box(24, 20, 6.5, 20.5, 16.5, 4.5, 0)); b.thing('raft', [31, 26, 13], {}); b.thing('ring', [14, 27, 13], {}); b.thing('duck', [18, 12, 14], {}); b.thing('boat', [32, 12, 13.4], {}); },
  wave: { stroke: [3.5, 7], time: [0.55, 0.7] },
  dares: [
    { id: 'float', name: 'Make a granite ball float', how: 'Sink a small one, then draw on it with the freezing wand until the ice lifts it off the floor.', why: 'Ice floats, and enough of it carries a stone.', test: s => s.best(t => t.kind.id === 'granite' && t.root >= 25 && s.piece(t.root) > 300 && t.p[2] - t.scale > 2.6 && !t.grabbed ? s.held(t, 'float') / 1.5 : 0) },
    { id: 'bridge', name: 'Freeze a bridge from wall to wall', how: 'Draw a line across the pool with the freezing wand.', why: 'Ice floats on the water it was made from.', test: s => Math.max(s.span(0), s.span(1)) },
    { id: 'load', name: 'Load the boat with three balls', how: 'Small ones. Drag each one over it and let go, spread out. It has to stay afloat.', why: 'A boat floats as long as it can push aside its own weight in water.', test: s => { const n = s.aboard('boat'); return n < 3 ? n / 3 : 0.7 + 0.3 * s.held({ b: 0 }, 'load'); } },
    { id: 'steam', name: 'Make 500 puffs of steam at once', how: 'Turn the heat all the way up and drop in large nickel balls, one after another.', why: 'Real steam takes about 1,600 times the room of the water it came from.', test: s => s.steam / 500 },
  ],
};

// ---- the breaker: deep water, a slope of sand, a shallow reef
const DEEP = 11.5, SHELF = 2.6, X0 = 32, RAMP = 14, BEACH = 76, RISE = 0.36, ROCKS = [ball(71, 6.4, 11.2, 2.3), ball(74.5, 5.2, 11.2, 1.6), box(86, 15.8, 13.6, 2.9, 3.1, 1.5, 0.5)].map(p => ({ ...p, look: 'rock' })); // the last one is what the ice tower stands on
const breaker = {
  id: 'breaker', name: 'Breaker', grid: [100, 22, 38], parcels: 4, air: 298, soft: 0.8, view: { at: [61, 11, 12], stand: [66, 12.5, 12.5], wide: 18.8, tall: 15, turn: [0.34, 1.33], tilt: 0.32, near: 26, most: 170 }, sky: 'cove', ground: 'sand', shut: 29, inside: [2, 2, 98, 20], first: 'duck', wall: { thick: 1.5, tall: 17, colour: [0.2, 0.42, 0.56] },
  still: [box((X0 + RAMP + 100) / 2 + 2, 11, 2 + (DEEP - SHELF) / 2 - 5, (100 - X0 - RAMP) / 2 + 2, 22, (DEEP - SHELF) / 2 + 5, 0.3), ...Array.from({ length: 6 }, (_, i) => { const x = X0 + RAMP * i / 6, h = (DEEP - SHELF) * (i + 0.5) / 6; return box((x + 100) / 2 + 2, 11, 2 + h / 2 - 5, (100 - x) / 2 + 2, 22, h / 2 + 5, 0.8); }), { a: [BEACH, 11, 2 + DEEP - SHELF], way: [-RISE / Math.hypot(1, RISE), 0, 1 / Math.hypot(1, RISE)] }].map(p => ({ ...p, look: 'none' })).concat(ROCKS),
  // the ground as it is drawn, by the distance along the tank
  profile: [[0, 0], [X0, 0], [X0 + RAMP, DEEP - SHELF], [BEACH, DEEP - SHELF], [BEACH + 22, DEEP - SHELF + 22 * RISE], [108, DEEP - SHELF + 22 * RISE]],
  lay(b) { b.water(296, box(50, 11, 2 + DEEP / 2, 60, 30, DEEP / 2, 0)); b.thing('duck', [18, 11, 15.6], { size: 0.8 }); b.thing('ring', [60, 7, 15.4], { size: 0.8 }); b.ice(262, false, box(86, 15.8, 19.35, 1.9, 2.1, 4.2, 0.3), box(86, 15.8, 24.15, 2.5, 2.7, 0.9, 0.2)); },
  wave: { stroke: [11, 18], time: [1.1, 1.32] }, refill: [4.5, 11, 5],
  dares: [
    { id: 'curl', name: 'Make a wave curl over', how: 'Hold Wave for a big one when the water is calm. It goes over where the deep water ends. A raft in the way breaks it.', why: 'Shallow water slows the foot of the wave, and the top runs on over it.', test: s => s.age - s.surge < 5 ? s.curls() / 25 : 0 },
    { id: 'surf', name: 'Surf the duck up the beach', how: 'Put it in the water in front of a wave. The wave has to leave it lying on the sand.', why: 'A wave carries what keeps up with it.', test: s => s.best(t => t.kind.id === 'duck' && t.rode && t.p[0] > BEACH && t.wet < 0.1 && !t.grabbed && t.speed < 3 ? s.held(t, 'surf') : 0) },
    { id: 'tower', name: 'Knock over the ice tower with a wave', how: 'Hold Wave for a big one. The water has to do it. If a thing you throw or the torch brings it down, start over.', why: 'A cubic metre of water weighs a thousand kilograms.', test: s => s.struck(0) || s.burnt(0) || s.age - s.surge > 8 ? 0 : clamp((24.6 - s.top(0)) / 3) },
  ],
};

export const WORLDS = [planet, garden, pool, breaker];
