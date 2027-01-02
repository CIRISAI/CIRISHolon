// Runs the game's side of the water beside the page. The page keeps the time: it says how many steps are due, and gets one
// picture back. Buffers travel both ways, so nothing big is copied twice.
import { Side, STEP } from './side.js';
import { Soft } from './soft.js';
import { WORLDS } from './worlds.js';

let side = null, made = {}, fine = 1, rock = 1, spent = 0, counted = 0, water = 'real', begun = false, known = false; const HALF = 5; // ms for a step of a soft planet: slower than this, a phone gets half the parcels there. `fine` is for the worlds of water, `rock` for soft planets, so that a phone too slow for these keeps its fine water
const tell = (what, moved) => postMessage(what, moved || []);

/// A world that is dry at first does not show how fast a phone is, and by the time it has a sea the player has begun. So ten steps of the
/// little planet show it before, once.
function look(id) {
  if (known || !fine || !WORLDS.find(w => w.id === id)?.dry) return; known = true; made.hard.begin('planet', fine, water); side = made.hard; for (let i = 0; i < 5; i++) side.step(STEP);
  const t = performance.now(); for (let i = 0; i < 10; i++) side.step(STEP); if (performance.now() - t > 150) fine = 0;
}
/// Worlds of hard ground and planets that are not hard are two sets of rules for one kernel. A planet at rest is only half of what comes when a second one falls on it, so the fastest of its first five pairs of steps tells at once whether a phone can do the fine one.
function build(id) {
  look(id); const soft = WORLDS.find(w => w.id === id).kind === 'soft'; side = soft ? made.soft ||= new Soft(made.kernel) : made.hard; side.begin(id, soft ? fine && rock : fine, water);
  if (soft && fine && rock) { let best = 1e9; for (let i = 0; i < 5; i++) { const t = performance.now(); side.step(STEP); side.step(STEP); best = Math.min(best, performance.now() - t); } if (best > 2 * HALF) { rock = 0; side.begin(id, 0, water); } }
  spent = counted = 0; begun = false; tell({ world: id, parcels: side.parcels });
}
/// A black hole has come to the rock of a planet that is a hard ball (moons.js, `gives`). The same kernel is begun again as the world where that planet is parcels, with as many of
/// them as this phone was found to carry, and the hole and the moons go along. The page is told which world it shows now, and gets its buffer back.
function over(m) { const o = side.handed, from = side.world.id; side = made.soft ||= new Soft(made.kernel); side.begin(o.world, fine && rock, water); side.comes(o); spent = counted = 0; begun = true; tell({ world: o.world, parcels: side.parcels, from, buffer: m.buffer }, [m.buffer]); }
const does = {
  async start(m) { const got = await fetch(m.kernel); if (!got.ok) throw new Error('The kernel did not load (' + got.status + ').'); const { instance } = await WebAssembly.instantiate(await got.arrayBuffer(), {}); made = { kernel: instance.exports, hard: side = new Side(instance.exports) }; fine = m.fine ?? 1; water = m.water || 'real'; build(m.world); },
  world(m) { water = m.water || water; build(m.id); },
  go(m) {
    const t = performance.now(), noises = []; for (let i = 0; i < m.steps; i++) { side.step(m.slow ? STEP / 4 : STEP); noises.push(...side.noises); }
    if (side.handed) return over(m);
    const ms = (performance.now() - t) / m.steps; spent += ms; counted++; const n = side.parcels_into(new Uint16Array(m.buffer)), things = side.things_list().slice(), bits = side.nbits ? side.bits_list() : null, news = side.news(); news.noises = noises.slice(0, 32); news.ms = ms; news.steps = m.steps;
    tell({ state: { n, things, bits, news, of: m.of }, buffer: m.buffer }, bits ? [m.buffer, things.buffer, bits.buffer] : [m.buffer, things.buffer]);
    // a phone that cannot keep up gets half the parcels, unless the player has begun
    const soft = side.world.kind === 'soft'; if (counted === 45 && !side.world.dry && !soft) known = true; if (counted === 45 && spent / counted > (soft ? HALF : 15) && side.parcels === 8) { if (soft) rock = 0; else fine = 0; if (!begun) build(side.world.id); }
  },
  probe(m) { const h = side.pick(m.o, m.d, 0.75, m); side.notice?.(h, m.o, m.d, m); tell({ probe: m.key, what: side.loose(h) ? 'loose' : h.what }); },
  press(m) { const did = side.press(m.o, m.d, m.tool, m); if (did !== 'free') begun = true; tell({ pressed: m.key, did }); }, move(m) { side.move(m.o, m.d, m); }, release() { side.release(); },
  throw(m) { begun = true; side.throw(m.o, m.d, m.id, m); }, wave(m) { begun = true; side.wave(m.power); }, hail(m) { begun = true; side.hail(m.id, m); }, weigh(m) { side.weigh(m.g, m.x, m.y); }, air(m) { side.air(m.t); },
};
// one message after another: what is asked while the kernel is still on its way waits for it
let line = Promise.resolve();
onmessage = ({ data: m }) => line = line.then(async () => { try { if (side || m.do === 'start') await does[m.do](m); } catch (e) { tell({ wrong: String(e?.message || e) }); } });
