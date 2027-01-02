// The worlds: how big, what pulls, what stands still, what is in them at the start, and the dares of each.
// `soft` is the share of its spin that a thing keeps in a step for each spot where it touches the ground: sand, snow and
// grass give way.
// `shut` says which sides are closed: 1 -x, 2 +x, 4 -y, 8 +y, 16 the floor. Water that leaves by an open side is gone.
// `deck` is how far out a hand lays things on the ground round a pool, whose wall is `rim` high.
// `refill` is where the sea gets back what it lost: so far ahead of the wall, in the middle of the tank, near its floor.
// A still solid is a ball, a box, or a slope: a point of its skin and the `way` out of it. The kernel holds sixteen.
// Lengths in cells of 10 cm. `lay(b)` builds a world with the builder of side.js. A dare's `test(s)` is asked on every sixth step how
// much of it is done, 0 to 1, and `why` says what the player has just seen.
// A world as large as a planet has laws of its own in `rules` (moons.js, mars.js, icemoon.js) and pictures in `maps` (draw.js). `cell`
// says how many km a cell is there, `second` how many seconds a second of play, and `sunshine` how much light the Sun sends it in a
// year, in joules. `speeds` are those of the softest throw and how much the hardest adds, `from` how far out a throw begins, and `hail`
// how far out five at once begin and how fast they come. With `moons` a moon in the hand is slow, one thrown past the ball clears its
// ground, and the water tap is a gentle one. `tray` is what it has to throw beside the usual things, and `hints` are its own words for
// a tool. `hit` says how hot a hit makes the ground, `thin` the share of the usual heat that its air takes, `dry` that it has no sea at
// first, `room` how many cells of water it holds before the rest sinks away, and `globe` the middle and the size of the ball that its
// map lies on, where that is not the ball that pulls. `twice`: the kernel makes one step for two of the page's. `grip`: ice of more
// parcels than this no finger moves. In its `pull`, `mass` is that of the ball in what things weigh, `few` the share of it from which
// on a thing pulls too, and `land` how far up its high ground goes. In its `view`, `sway` is how far to each side, in radians, a world turns
// by itself that is not to turn all the way round.

import { MOON_RULES } from './moons.js';
import { MARS_RULES, lying, moat } from './mars.js';
import { ICE_RULES, ICY, lay_shell } from './icemoon.js';

const ball = (x, y, z, r) => ({ a: [x, y, z], r }), box = (x, y, z, i, j, k, r = 0.3) => ({ a: [x, y, z], b: [i, j, k], r });
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const clamp = v => Math.min(1, Math.max(0, v));

// ---- the water planet
const MID = [28, 28, 28], SEA = 10.2, TOP = 40.6;
const planet = {
  id: 'planet', name: 'Water planet', grid: [56, 56, 56], open: true, shut: 0, parcels: 8, pull: { middle: MID, radius: SEA, strength: 62 }, air: 293, soft: 0.85,
  view: { at: MID, wide: 14.5, tall: 15.5, turn: [0.35, 0.35], tilt: 0.42, near: 26, most: 120, free: true }, sky: 'space',
  stuffs: true, still: [{ ...ball(...MID, 3.6), look: 'core', of: 'granite' }, { ...ball(28, 28, 36.6, 3.5), look: 'isle', of: 'granite' }, { ...box(28, 28, TOP - 0.8, 3.1, 3.1, 0.8, 0.6), look: 'grass', of: 'cork' }], // the three are ground of a stuff: parcels that stand fast until they melt, burn or break
  first: 'nickel',
  lay(b) { b.water(290, ball(...MID, SEA)); b.thing('tug', [37.6, 20.4, 30.4], { size: 0.85, up: [0.76, -0.61, 0.2] }); b.thing('duck', [18.8, 20.6, 31.4], { size: 0.8, up: [-0.76, -0.6, 0.26] }); },
  dares: [
    { id: 'orbit', name: 'Throw a ball into orbit', how: 'Tap beside the planet, not on it. One full turn without touching the water counts.', why: 'It is falling all the time, and it keeps missing the planet.', test: s => s.best(t => t.turned / 6.2832) },
    { id: 'spill', name: 'Splash 1,000 drops into space', how: 'Big and fast does it. Pick the large size, and hold your finger down longer for a harder throw.', why: 'The faster a drop flies off, the farther it gets before the planet pulls it back.', test: s => s.lost / 1000 },
    { id: 'cap', name: 'Freeze an ice cap', how: 'Hold the freezing wand on the sea and draw circles.', why: 'Ice is lighter than water, so the cap stays on top.', test: s => s.largest() / (312 * s.parcels) },
    { id: 'isle', name: 'Land the duck on the island', how: 'Drag the duck up out of the sea and let go of it over the grass.', why: 'On a planet, down points to the middle from every side.', test: s => s.best(t => t.kind.id === 'duck' && t.wet < 0.02 && !t.grabbed && far(t.p, [28, 28, TOP + 1.5]) < 4.5 && t.speed < 3 ? s.held(t, 'isle') / 2 : 0) },
  ],
};

// ---- the Earth. A cell is 400 km and a second is ten minutes, so 9.8 m/s² is 8.8 cells/s², a moon at the sea's skin goes round
// in 84 minutes, and 11.2 km/s is the speed that never comes back: all as they are. The sea is 1,100 km deep, a hundred times
// too deep, so that it has cells enough to make waves. A land is a ball that looks out of the sea by `up`, `wide` degrees from its
// middle to its coast.
const E = [28, 28, 28], EARTH = 16, rad = Math.PI / 180;
const at_ = (north, east, r) => [E[0] + r * Math.cos(north * rad) * Math.cos(east * rad), E[1] + r * Math.cos(north * rad) * Math.sin(east * rad), E[2] + r * Math.sin(north * rad)];
const land = (north, east, wide, up = 0.8) => { const t = EARTH + up, d = (t * t - EARTH * EARTH) / (2 * t - 2 * EARTH * Math.cos(wide * rad)); return { ...ball(...at_(north, east, d), t - d), look: 'land' }; };
const LANDS = [[65, -127, 10], [48, -98, 21], [-3, -67, 14], [-13, -56, 17], [20, 1, 16], [17, 8, 9], [54, 37, 17], [27, 47, 12], [12, 27, 20], [-14, 26, 14], [41, 83, 22], [37, 98, 20], [-85, 90, 19], [55, 106, 22], [-26, 134, 14]].map(l => land(...l));
const earth = {
  id: 'earth', name: 'Ocean Earth', stuffs: true, planet: 'the Earth', grid: [56, 56, 56], open: true, shut: 0, parcels: 8, pull: { middle: E, radius: EARTH, strength: 8.8, mass: 94500 }, air: 275, soft: 0.85, moons: true, rules: MOON_RULES, cell: 400, second: 600, hit: 220,
  view: { at: E, wide: 23, tall: 25, turn: [0.96, 0.96], tilt: 0.3, near: 30, most: 260, free: true }, sky: 'orbit', from: 44, speeds: [17, 26], hail: [42, 18], sunshine: 5.48e24, tray: ['moon', 'icemoon', 'ironmoon', 'hole'],
  maps: { colour: 'maps/earth.webp', more: 'maps/earth-more.webp', lift: [EARTH, 0.45, 1.1, 13.2], bed: [0.066, 0.056, 0.048], shell: 17.1, veil: [1, 0.8] },
  still: [{ ...ball(...E, 13.2), look: 'seabed' }, ...LANDS], first: 'moon',
  // a moon goes round it from the start, at a height where a turn takes 17 seconds, that is not quite three hours. It comes in from the left
  lay(b) { b.water(277, ball(...E, EARTH)); const r = 25.4, v = Math.sqrt(8.8 * EARTH * EARTH / r), a = -1.75, t = 0.42; b.thing('moon', [E[0] + r * Math.cos(a), E[1] + r * Math.sin(a) * Math.cos(t), E[2] + r * Math.sin(a) * Math.sin(t)], { size: 0.8, v: [-v * Math.sin(a), v * Math.cos(a) * Math.cos(t), v * Math.cos(a) * Math.sin(t)] }); },
  dares: [
    { id: 'smash', name: 'Hit the Earth with a moon', how: 'Tap the Earth. Hold your finger down longer for a faster moon.', why: 'At 15 km a second it brings as much energy as the Sun sends us in half a million years.', test: s => s.hit && s.hit.moon ? 1 : 0 },
    { id: 'round', name: 'Send a moon round the Earth', how: 'Tap beside the Earth, not on it. One full turn without touching the sea counts.', why: 'It falls all the time, and it keeps missing the Earth.', test: s => s.best(t => t.own || t.kind.crumb || t.kind.eats ? 0 : t.turned / 6.2832) },
    { id: 'crash', name: 'Crash two moons into each other', how: 'Tap a moon that flies past, and another one goes to meet it.', why: 'Moons break where they meet this fast, and gravity pulls the pieces down again.', test: s => s.crashed ? 1 : 0 },
    { id: 'drink', name: 'Let a black hole drink the sea', how: 'Drag one over the sea with your finger. A tenth of the sea is enough.', why: 'A black hole as heavy as a quarter of the Earth is smaller than a pea. This one is drawn larger.', test: s => 10 * s.eaten / s.begun },
  ],
};

// ---- the soft Earth: a ball of rock round iron that only its own pull holds together (soft.js). A cell is 671 km and a second ten minutes, so 9.8 m/s² is 5.27 cells/s²
const real = {
  id: 'real', name: 'Earth', planet: 'the Earth', kind: 'soft', grid: [56, 56, 56], open: true, twice: true, cell: 670.6, second: 600, room: 56000, speeds: [6, 16], sunshine: 5.48e24, sky: 'orbit', first: 'moon', tray: ['moon', 'marsball', 'twin', 'ironmoon', 'hole'],
  body: { name: 'Earth', strength: 5.266, day: 144, soft: { R: 9.5, iron: 0.32, air: 0.996, warm: [0, 1620, 220, 4300], tone: 0, skin: 'earth', called: 'the Earth', sea: true } },
  view: { at: [28, 28, 28], wide: 17, tall: 19, turn: [0.96, 0.96], tilt: 0.3, near: 30, most: 260, free: true, sway: 0.6 },
  hints: { grab: 'Catch what flies by, and hold it close to the Earth.', wand: 'Hold it on lava until it is rock.', cold: 'Melt some ground with the blow torch first.', torch: 'Hold it on the ground until it melts.', tap: 'Hold to pour.', sponge: 'Hold it on the ground to dig.' }, names: { tap: 'Lava tap' }, does: { wand: 'It turns lava to rock.', torch: 'It melts rock.', tap: 'It pours lava.', sponge: 'It takes rock away.' },
  dares: [
    { id: 'stretch', name: 'Stretch the Earth', how: 'Throw Mars, catch it with your finger, and hold it close to the Earth. They must not touch. The Earth has to get 200 km longer.', why: 'Gravity pulls the near side harder than the far side.', test: s => s.home.hurt || s.home.dead || s.home.crust < 0.9 ? null : !s.grab || !(s.home.tug > 0.1) ? 0 : s.home.drawn * 670.6 / 200 },
    { id: 'torn', name: 'Tear a moon apart', how: 'Throw the Moon, catch it with your finger, and hold it still close to the Earth. It has to break up before it touches.', why: 'Nearer than about 10,000 km, the Earth pulls the Moon apart harder than the Moon holds itself together.', test: s => s.torn ? 1 : s.home.dead ? null : s.bodies.reduce((m, b) => b.dead || b.hurt || b.pile || b === s.home || !s.by_home(b) ? m : Math.max(m, Math.min(0.95, Math.max(1.27 * (b.long / b.R - 1), (1 - b.left) / 0.6))), 0) },
    { id: 'theia', name: 'Make rock for a new moon', how: 'Throw Mars at the Earth, a little inside the edge. Twelve seconds after the hit, the Earth must still hold enough rock for a moon up there.', why: 'Most scientists think that our own Moon began like this.', test: s => s.rock ? Math.min(s.aloft, 0.1 + 0.9 * clamp(s.after_hit / 12)) : null },
    { id: 'melt', name: 'Melt the whole Earth', how: 'Melt all of the old ground. Planets do it faster than moons.', why: 'The motion of the fall turns into heat.', test: s => s.home.gone ? null : s.home.dead ? (s.lava > 0.7 * s.mass0 ? 1 : null) : 0.95 * (1 - s.home.crust) },
    { id: 'one', name: 'Turn two Earths into one', how: 'Throw Another Earth at the Earth, and wait until they are one.', why: 'They fall into each other, and the heat of the fall melts them both.', test: s => !s.rock ? null : s.one ? 0.4 + s.one / 13 : s.twins.size ? 0.4 * clamp(s.rock / s.mass0 - 1) : 0 },
    { id: 'eat', name: 'Feed the Earth to a black hole', how: 'Throw one at the Earth, not too hard, and wait.', why: 'A black hole as heavy as a quarter of the Earth is smaller than a pea.', test: s => s.home.gone || !s.rock && s.eaten < 0.9 * s.mass0 ? null : Math.min(s.eaten / (0.9 * s.mass0), s.home.dead ? 1 : 0.9) },
    { id: 'lap', name: 'Keep a moon', how: 'Zoom out, and tap the space far from the Earth. The Moon has to go round once and stay whole.', why: 'A moon falls all the time, and it keeps missing the Earth.', test: s => s.home.dead && !s.rock ? null : s.bodies.reduce((m, b) => b.dead || b === s.home || b.pile ? m : Math.max(m, (b.turned || 0) / 6.2832), 0) },
  ],
};

// ---- Mars. A cell is 226 km and a second is ten minutes, so 3.71 m/s² is 5.9 cells/s², a moon at the ground goes round in 100
// minutes, and 5.03 km/s never comes back: all as they are. The heights are stretched, as on a relief globe. Its ground is
// lower in the north than in the south, and its middle of weight lies off the middle of its shape: `C` is the middle of the shape
// and of the map, `HEART` is what everything falls to, and so all water runs to the north. `top` is a ball whose highest place is at `high`.
const C = [28, 28, 28], mars_at = (north, east, d) => { const l = d * Math.cos(north * rad); return [C[0] + l * Math.cos(east * rad), C[1] + l * Math.sin(east * rad), C[2] + d * Math.sin(north * rad)]; }, HEART = mars_at(66, 204, 3), OLYMPUS = mars_at(18.65, 226.2, 1).map((v, i) => v - C[i]);
const top = ([north, east, high, r], look) => ({ ...ball(...mars_at(north, east, high - r), r), look });
const HIGHLANDS = [[16.8, 36.2, 16.2, 12.35], [2.8, 83.1, 16.3, 11.1], [-14.9, 162.3, 16.25, 13.05], [4.5, 331.2, 15.85, 13.35], [-8.7, 122.1, 16.35, 11.6], [-46.4, 237.4, 15.85, 12.75], [-3, 259, 15.95, 8.2], [41.1, 249.3, 15.4, 6]]; // Arabia, Syrtis, Cimmeria, Meridiani, Hesperia, Sirenum, the Tharsis rise, Alba. Hellas is the low place between them.
const VOLCANOES = [[18.65, 226.2, 16.7, 4.6], [18.65, 226.2, 18.2, 2.5], [11.9, 255.9, 17.7, 2.2], [1.5, 247, 17.6, 2], [-8.3, 239.9, 17.6, 2.2], [25, 147.2, 17, 3.2]]; // Olympus Mons, foot and peak, Ascraeus, Pavonis, Arsia, Elysium
const mars = {
  id: 'mars', name: 'Mars', stuffs: true, planet: 'Mars', grid: [56, 56, 56], open: true, shut: 0, parcels: 8, pull: { middle: HEART, radius: 14, land: 17.9, strength: 5.9 * 225 / 196, mass: 55600 }, air: 213, thin: 0.4, room: 1500, dry: true, soft: 0.85, moons: true, rules: MARS_RULES, cell: 226, second: 600, hit: 90, globe: { middle: C, radius: 15 },
  view: { at: C, wide: 20, tall: 22, turn: [5.27, 5.27], sway: 0.6, tilt: 0.9, near: 30, most: 260, free: true }, sky: 'dust', maps: { colour: 'maps/mars.webp', plain: [176, 104, 62, 255], more: 'maps/mars-more.webp', flat: [128, 0, 0, 255], lift: [15, -1, 1.3, 0], bed: [0.1, 0.05, 0.03], round: 14.3, soft: 1.1, shell: 16.7, veil: [0.22, 0.2], wet: { from: 5000, veil: [0.85, 0.5], rim: [0.3, 0.5, 0.8, 0.34] } }, speeds: [14, 24], hail: [40, 13], sunshine: 6.68e23, tray: ['icemoon', 'moon', 'ironmoon', 'hole'],
  still: [...HIGHLANDS.map(p => top(p, 'core')), ...VOLCANOES.map(p => top(p, 'rock'))], first: 'icemoon',
  lay(b) { b.ice(200, true, ball(...mars_at(88, 0, 10.9), 3.7)); b.ice(200, true, ball(...mars_at(-88, 0, 12.6), 3.7)); },
  dares: [
    { id: 'sea', name: 'Give Mars a sea', how: 'Tap on Mars to throw ice moons. Five of them make a sea. Water from the water tap does not count.', why: 'More than three billion years ago Mars had rivers and lakes. NASA scientists worked out that it had more water then than our Arctic Ocean holds today.', test: s => Math.min(lying(s) / (250 * s.parcels), s.brought / (300 * s.parcels)) },
    { id: 'rain', name: 'Make it rain on Mars', how: 'Make a sea first. Then pick the Moon in the tray and throw it into the sea. The water boils there, the steam goes up, and it comes down as rain.', why: 'More than three billion years ago rain or snow fed rivers on Mars, and their dry valleys are still there.', test: s => s.rain / (24 * s.parcels) },
    { id: 'island', name: 'Make Olympus Mons an island', how: 'Bring more and more ice moons, the large ones best, until the sea goes all the way round the great volcano. Water from the water tap does not count.', why: 'Olympus Mons is 22 kilometres high, two and a half times as high as Mount Everest.', test: s => { const w = moat(s, OLYMPUS, 16 * rad); return Math.min(s.brought / (1200 * s.parcels), w < 0.95 ? 0.7 * w : 0.7 + 0.1 * s.held({ b: 0 }, 'island')); } },
    { id: 'duck', name: 'Float a duck on Mars', how: 'Make a sea first. Then throw a duck into the middle of it. A large duck needs a deeper sea.', why: 'Everything weighs less on Mars, the duck and the water alike, so it floats just as deep as at home.', test: s => s.best(t => t.kind.id === 'duck' && t.wet > 0.08 && t.wet < 0.8 && t.speed < 4 && !t.grabbed && t.root === t.b && (t.wet > 0.25 || !s.met_ground.has(t.b)) ? s.held(t, 'duck') / 4 : 0) },
  ],
};

// ---- the ice moon, Enceladus: a shell of ice on a hidden sea round a warm core. Its laws are in icemoon.js. A cell is 16.8 km and a second twenty minutes.
// The pull is weak and all is slow, so the kernel makes one step for `twice` the page's time. A finger takes hold of a piece of ice up to `grip` parcels and
// no larger one. The tap stops at `room` cells of water, before the moon swells. With `few` at 1 the pull of a thing on the sea is not reckoned: under the shell nobody sees it.
// The south pole, where the jets are, points up, so that they stand over the moon like fountains.
const icemoon = {
  id: 'icemoon', name: 'Ice moon', planet: 'the ice moon', grid: [56, 56, 60], open: true, shut: 0, parcels: 4, pull: { middle: ICY.middle, radius: ICY.skin, strength: 9.7, mass: 22800, few: 1 }, air: 73, soft: 0.85, rules: ICE_RULES, cell: 16.8, second: 1200, twice: true, hail: [26, 18], grip: 500, room: 10500,
  view: { at: [28, 28, 27], wide: 23, tall: 25, turn: [3.82, 3.82], tilt: 0.42, near: 30, most: 260, free: true }, sky: 'rings', maps: { plain: [74, 62, 54, 255], flat: [128, 0, 0, 255], lift: [15, -1, 0, 0], bed: [0.05, 0.04, 0.035], crust: 'maps/icemoon.webp', round: 15 }, speeds: [15, 26], sunshine: 9.34e19,
  still: [{ ...ball(...ICY.middle, ICY.core), look: 'core' }], first: 'nickel', tray: ['hole'], hints: { wand: 'Hold it where the sea blows out. It freezes shut.', sponge: 'Hold it on the moon. It drinks the sea under the ice.' },
  lay(b) { lay_shell(b, 4); },
  dares: [
    { id: 'geyser', name: 'Shoot the sea 200 km high', how: 'Tap the ice. A nickel ball goes right through it, and there is a sea underneath.', why: 'Enceladus, a moon of Saturn, does this too: the Webb telescope has seen its water 9,600 km out in space.', test: s => s.ice.tall / 300 },
    { id: 'ring', name: 'Feed a ring of Saturn', how: 'Blow 3,000 drops so high that they never come back. Big, hard throws at whole ice do it best.', why: 'One of the rings of Saturn, the E ring, is made of ice that this moon blows into space.', test: s => s.ice.fed / 3000 },
    { id: 'plug', name: 'Stop the jets at the south pole', how: 'Take the freezing wand and draw along the four cracks at the top, until hardly any jet is left.', why: "On the real moon Saturn's pull closes these cracks and opens them again on every round, once in 33 hours.", test: s => s.ice.plugged / 34 },
    { id: 'probe', name: 'Melt a way down to the core', how: 'Take a small granite ball, turn its heat all the way up, and tap where the ice is whole.', why: 'NASA works on a probe that melts its way down like this, to look for life in seas under the ice.', test: s => s.best(t => t.whole && t.peak > 700 && !t.grabbed ? (ICY.skin + t.scale - far(t.p, ICY.middle)) / 4.15 : 0) },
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
  id: 'pool', name: 'Pool', grid: [48, 40, 34], parcels: 4, air: 296, view: { at: [25, 20, 8], wide: 19, tall: 15, turn: [0.42, 1.18], tilt: 0.52, near: 22, most: 130 }, sky: 'day', ground: 'tile', shut: 16, inside: [3.5, 3.5, 44.5, 36.5], rim: 14.6, deck: 40, still: [[box(2.25, 20, 8, 1.25, 18, 6.6), 1, 0], [box(45.75, 20, 8, 1.25, 18, 6.6), -1, 0], [box(24, 2.25, 8, 22, 1.25, 6.6), 0, 1], [box(24, 37.75, 8, 22, 1.25, 6.6), 0, -1]].map(([p, x, y]) => ({ ...p, look: 'wall', in: [x, y, 0] })), first: 'duck', wall: { thick: 1.2, tall: 10.6, colour: [0.93, 0.42, 0.3] },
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

// ---- the same two planets as rock and iron in parcels (soft.js). A black hole that reaches the rock of Mars or of the Earth with its sea
// finds a hard ball there that nothing can take away, so the game goes on in the world that is `of` that one, at the cells of the soft Earth, with
// the hole and the moons where they were (moons.js, `gives`). Such a world is in no list of worlds, and a start over leads back to the first.
const hints = called => ({ grab: `Catch what flies by, and hold it close to ${called}.`, wand: 'Hold it on lava until it is rock.', cold: 'Melt some ground with the blow torch first.', torch: 'Hold it on the ground until it melts.', tap: 'Hold to pour.', sponge: 'Hold it on the ground to dig.' });
const eat = (called, part) => ({ id: 'eat', name: `Feed ${called} to a black hole`, how: `Throw one at ${called}, not too hard, and wait.`, why: `A black hole as heavy as a quarter of ${part} is smaller than a pea.`, test: real.dares.find(d => d.id === 'eat').test });
const earth_rock = { ...real, id: 'earthrock', of: 'earth', name: earth.name, first: 'hole', tray: ['moon', 'ironmoon', 'hole'], dares: [eat('the Earth', 'the Earth')] };
const mars_rock = {
  id: 'marsrock', of: 'mars', name: 'Mars', planet: 'Mars', kind: 'soft', grid: real.grid, open: true, cell: real.cell, twice: true, second: 600, room: real.room, speeds: [3, 8], sunshine: mars.sunshine, sky: 'dust', first: 'hole', tray: ['moon', 'ironmoon', 'hole'],
  body: { name: 'Mars', strength: 1.992, day: 148, soft: { R: 5.055, iron: 0.24, air: 1.78, warm: [0.7, 1500, 150, 2300], tone: 2, skin: 'mars', called: 'Mars' } },
  view: { at: [28, 28, 28], wide: 9.5, tall: 10.5, turn: [5.27, 5.27], tilt: 0.9, near: 14, most: 260, free: true, sway: 0.6 },
  hints: hints('Mars'), names: real.names, does: real.does, dares: [eat('Mars', 'Mars')],
};

// The ice moon's heart of rock is 180 km in radius. As a ball of 2,400 kg/m³ it pulls with 0.1206 m/s² at its own ground. A cell there is 36 km and a second
// is twenty minutes, as on the ice moon, so the heart is 5 cells in radius and its pull 4.83 cells/s². The sea and the ice stay behind, as the Earth's sea does.
const icy_rock = {
  id: 'icyrock', of: 'icemoon', name: icemoon.name, planet: 'the ice moon', kind: 'soft', grid: real.grid, open: true, cell: icemoon.cell * icemoon.still[0].r / 5, twice: true, second: icemoon.second, room: real.room, speeds: [3, 8], sunshine: icemoon.sunshine, sky: icemoon.sky, first: 'hole', tray: ['moon', 'ironmoon', 'hole'],
  body: { name: 'Ice moon', strength: 4.83, day: 0, soft: { R: 5, iron: 0, air: 1.77, warm: [1.1, 900, 250, 0], tone: 1, skin: 'moon', called: 'the ice moon' } },
  view: { at: [28, 28, 28], wide: 9.5, tall: 10.5, turn: [3.82, 3.82], tilt: 0.42, near: 14, most: 260, free: true, sway: 0.6 },
  hints: hints('the ice moon'), names: real.names, does: real.does, dares: [eat('the ice moon', 'the ice moon')],
};
export const WORLDS = [planet, real, earth, mars, icemoon, garden, pool, breaker, earth_rock, mars_rock, icy_rock];
