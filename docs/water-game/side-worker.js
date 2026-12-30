// Runs the game's side of the water beside the page. The page keeps the time: it says how many steps are due, and gets one
// picture back. Buffers travel both ways, so nothing big is copied twice.
import { Side, STEP } from './side.js';
import { WORLDS } from './worlds.js';

let side = null, fine = 1, spent = 0, counted = 0, water = 'real', begun = false, known = false;
const tell = (what, moved) => postMessage(what, moved || []);

/// A world that is dry at first does not show how fast a phone is, and by the time it has a sea the player has begun. So ten steps of the
/// little planet show it before, once.
function look(id) {
  if (known || !fine || !WORLDS.find(w => w.id === id)?.dry) return; known = true; side.begin('planet', fine, water); for (let i = 0; i < 5; i++) side.step(STEP);
  const t = performance.now(); for (let i = 0; i < 10; i++) side.step(STEP); if (performance.now() - t > 150) fine = 0;
}
function build(id) { look(id); side.begin(id, fine, water); spent = counted = 0; begun = false; tell({ world: id, parcels: side.parcels }); }
const does = {
  async start(m) { const got = await fetch(m.kernel); if (!got.ok) throw new Error('The kernel did not load (' + got.status + ').'); const { instance } = await WebAssembly.instantiate(await got.arrayBuffer(), {}); side = new Side(instance.exports); fine = m.fine ?? 1; water = m.water || 'real'; build(m.world); },
  world(m) { water = m.water || water; build(m.id); },
  go(m) {
    const t = performance.now(), noises = []; for (let i = 0; i < m.steps; i++) { side.step(m.slow ? STEP / 4 : STEP); noises.push(...side.noises); }
    const ms = (performance.now() - t) / m.steps; spent += ms; counted++; const n = side.parcels_into(new Uint16Array(m.buffer)), things = side.things_list().slice(), news = side.news(); news.noises = noises.slice(0, 32); news.ms = ms; news.steps = m.steps;
    tell({ state: { n, things, news, of: m.of }, buffer: m.buffer }, [m.buffer, things.buffer]);
    // a phone that cannot keep up gets half the parcels, unless the player has begun
    if (counted === 45 && !side.world.dry) known = true; if (counted === 45 && spent / counted > 15 && side.parcels === 8 && fine) { fine = 0; if (!begun) build(side.world.id); }
  },
  probe(m) { const h = side.pick(m.o, m.d, 0.75); tell({ probe: m.key, what: side.loose(h) ? 'loose' : h.what }); },
  press(m) { const did = side.press(m.o, m.d, m.tool); if (did !== 'free') begun = true; tell({ pressed: m.key, did }); }, move(m) { side.move(m.o, m.d); }, release() { side.release(); },
  throw(m) { begun = true; side.throw(m.o, m.d, m.id, m); }, wave(m) { begun = true; side.wave(m.power); }, hail(m) { begun = true; side.hail(m.id, m); }, weigh(m) { side.weigh(m.g, m.x, m.y); }, air(m) { side.air(m.t); },
};
// one message after another: what is asked while the kernel is still on its way waits for it
let line = Promise.resolve();
onmessage = ({ data: m }) => line = line.then(async () => { try { if (side || m.do === 'start') await does[m.do](m); } catch (e) { tell({ wrong: String(e?.message || e) }); } });
