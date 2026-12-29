// Runs the game's side of the water beside the page. The page keeps the time: it says how many steps are due, and gets one
// picture back. Buffers travel both ways, so nothing big is copied twice.
import { Side, STEP } from './side.js';

let side = null, fine = 1, spent = 0, counted = 0, water = 'real', begun = false;
const tell = (what, moved) => postMessage(what, moved || []);

function build(id) { side.begin(id, fine, water); spent = counted = 0; begun = false; tell({ world: id, parcels: side.parcels }); }
const does = {
  async start(m) { const got = await fetch(m.kernel); if (!got.ok) throw new Error('The kernel did not load (' + got.status + ').'); const { instance } = await WebAssembly.instantiate(await got.arrayBuffer(), {}); side = new Side(instance.exports); fine = m.fine ?? 1; water = m.water || 'real'; build(m.world); },
  world(m) { water = m.water || water; build(m.id); },
  go(m) {
    const t = performance.now(), noises = []; for (let i = 0; i < m.steps; i++) { side.step(m.slow ? STEP / 4 : STEP); noises.push(...side.noises); }
    const ms = (performance.now() - t) / m.steps; spent += ms; counted++; const n = side.parcels_into(new Uint16Array(m.buffer)), things = side.things_list().slice(), news = side.news(); news.noises = noises.slice(0, 32); news.ms = ms; news.steps = m.steps;
    tell({ state: { n, things, news, of: m.of }, buffer: m.buffer }, [m.buffer, things.buffer]);
    // a phone that cannot keep up gets half the parcels, unless the player has begun
    if (counted === 45 && spent / counted > 15 && side.parcels === 8 && fine) { fine = 0; if (!begun) build(side.world.id); }
  },
  probe(m) { const h = side.pick(m.o, m.d, 0.75); tell({ probe: m.key, what: h.what === 'thing' || (h.what === 'ice' && !side.held_fast(h.b)) ? 'loose' : h.what }); },
  press(m) { const did = side.press(m.o, m.d, m.tool); if (did !== 'free') begun = true; tell({ pressed: m.key, did }); }, move(m) { side.move(m.o, m.d); }, release() { side.release(); },
  throw(m) { begun = true; side.throw(m.o, m.d, m.id, m); }, wave(m) { begun = true; side.wave(m.power); }, hail(m) { begun = true; side.hail(m.id, m); }, weigh(m) { side.weigh(m.g, m.x, m.y); }, air(m) { side.air(m.t); },
};
// one message after another: what is asked while the kernel is still on its way waits for it
let line = Promise.resolve();
onmessage = ({ data: m }) => line = line.then(async () => { try { if (side || m.do === 'start') await does[m.do](m); } catch (e) { tell({ wrong: String(e?.message || e) }); } });
