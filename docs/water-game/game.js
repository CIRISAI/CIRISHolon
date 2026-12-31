// The page's side of the game: fingers, camera, tray, dares. The water runs in side-worker.js and is drawn by draw.js.
import { WORLDS } from './worlds.js';
import { TRAY, MOONS, KINDS, TOOLS, SIZES, MATERIALS, HOTTEST, alive } from './stuff.js';
import { Draw, look_at, lens } from './draw.js';
import { Sound } from './sound.js';

const $ = id => document.getElementById(id), KERNEL = new URL('./kernel_s8b.wasm', import.meta.url).href, TAN = 0.42, KELVIN = 273.15, still = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, set = {}, ...inside) => { const e = Object.assign(document.createElement(tag), set); e.append(...inside); return e; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ---- what is kept between visits
const SHELF = 'water-game';
const book = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, shelf = () => { try { return book(JSON.parse(localStorage.getItem(SHELF))); } catch { return {}; } }, saved = shelf();
const keep = () => { const there = shelf(), won = book(there.done); for (const w of WORLDS) saved.done[w.id] = w.dares.map(d => d.id).filter(id => saved.done[w.id].includes(id) || [won[w.id]].flat().includes(id)); Object.assign(saved.seen, book(there.seen)); try { localStorage.setItem(SHELF, JSON.stringify(saved)); } catch { /* a private window keeps nothing */ } };
// what stands on the shelf is looked at before it is used: an older game could have left something else there
saved.done = book(saved.done); saved.seen = book(saved.seen); for (const w of WORLDS) saved.done[w.id] = [saved.done[w.id]].flat().filter(id => w.dares.some(d => d.id === id));

// ---- the state of play
let world = WORLDS.find(w => w.id === saved.world) || WORLDS[0], hand = 'nickel', tool = 'throw', size = 1, heat = 20, slow = false, gravity = 1, air = 0;
let state = null, ready = false, waiting = false, owed = 1, pace = 1, stepped = 0, began = 0, failed = false, parts = 8;
const canvas = $('view'), sound = new Sound(); let draw; sound.mute(saved.quiet === true);
for (const k of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, () => sound.wake(), { capture: true, passive: true }); // a phone lets sound begin when a finger lifts, and not when it lands
// a page in a frame that is shut off from its own address may not start a worker from a file: it gets a small one that fetches the file itself
const FILE = new URL('./side-worker.js', import.meta.url).href, start_side = () => { try { return new Worker(FILE, { type: 'module' }); } catch { return new Worker(URL.createObjectURL(new Blob([`const early = []; onmessage = e => early.push(e); import(${JSON.stringify(FILE)}).then(() => early.forEach(e => onmessage(e)), e => postMessage({ wrong: String(e) }));`], { type: 'text/javascript' }))); } };
const worker = start_side(), tell = (what, moved) => worker.postMessage(what, moved || []);
// two buffers carry the pictures: one is filled while the other waits for the screen. A picture that is never drawn gives its own back
let spare = [new ArrayBuffer(98304 * 8), new ArrayBuffer(98304 * 8)]; const wipe = () => { if (state?.buffer) spare.push(state.buffer); state = null; };

// ---- the camera: it turns round a point of the world, and the free part of the screen is where that point is shown
const cam = { turn: 0, tilt: 0.4, far: 60, at: [0, 0, 0], spin: 0, lift: 0 }; let sight = null, room = { top: 100, bottom: 170 }, touched = false, pinched = false, drift = 0, fitted = { far: 60, turn: 0 };
const tall = () => canvas.clientHeight / Math.max(1, canvas.clientWidth) > 1;
function frame_world() { const v = world.view, w = canvas.clientWidth || 390, h = canvas.clientHeight || 760, free = clamp((h - room.top - room.bottom) / h, 0.3, 1); cam.turn = v.turn[tall() ? 1 : 0]; cam.tilt = v.tilt; cam.at = (tall() && v.stand || v.at).slice(); cam.far = clamp(Math.max(v.wide / (TAN * w / h), v.tall / (TAN * free)), v.near, v.most); cam.spin = cam.lift = 0; fitted = { far: cam.far, turn: cam.turn }; }
function look() {
  if (world.kind === 'soft' && state) cam.at = state.news.look; const w = canvas.width, h = canvas.height, { turn, tilt, far, at } = cam, back = [Math.cos(tilt) * Math.sin(turn), -Math.cos(tilt) * Math.cos(turn), Math.sin(tilt)], up = [-Math.sin(tilt) * Math.sin(turn), Math.sin(tilt) * Math.cos(turn), Math.cos(tilt)], drop = (room.bottom - room.top) / (canvas.clientHeight || h) * TAN * far; const to = at.map((v, i) => v - up[i] * drop), eye = to.map((v, i) => v + back[i] * far);
  const V = look_at(eye, to, up), near = Math.max(1, far * 0.08), P = lens(TAN, w / h, near, far + 260), iV = new Float32Array([V[0], V[4], V[8], 0, V[1], V[5], V[9], 0, V[2], V[6], V[10], 0, ...eye, 1]); sight = { eye, V, P, iV, tan: TAN, near, far: far + 260 }; return sight;
}
function ray(x, y) { const s = sight || look(), r = canvas.getBoundingClientRect(), a = ((x - r.left) / r.width * 2 - 1) * TAN * r.width / r.height, b = (1 - (y - r.top) / r.height * 2) * TAN, d = [0, 1, 2].map(i => s.iV[i] * a + s.iV[4 + i] * b - s.iV[8 + i]), l = Math.hypot(...d), e = d.map(v => v / l); return world.kind === 'soft' ? { o: s.eye, d: e, a: [-s.iV[8], -s.iV[9], -s.iV[10]], at: cam.at, slack: 32 * TAN * cam.far / r.height, seen: [TAN * r.width / r.height, TAN, TAN * (1 - 2 * room.bottom / r.height)] } : { o: s.eye, d: e }; } // the soft world also needs to know which way the eye looks, at what, how many cells there are under 16 dots, and how much of the world is seen to the side, above and below
const side_of = x => { if (!sight || !x) return 0; const V = sight.V, px = V[0] * x[0] + V[4] * x[1] + V[8] * x[2] + V[12], pz = -(V[2] * x[0] + V[6] * x[1] + V[10] * x[2] + V[14]); return clamp(px / Math.max(1, pz) / TAN / (canvas.width / canvas.height), -1, 1); };
function swing(dx, dy) { turned = true; if (one) one.moved = true; cam.turn -= dx * 0.0062; cam.tilt = clamp(cam.tilt + dy * 0.0052, world.view.free ? -1.4 : 0.02, 1.45); touched = true; }
function zoom(k) { turned = pinched = true; if (one) one.moved = true; cam.far = clamp(cam.far * k, world.view.near, world.view.most); touched = true; }

// ---- fingers. One finger throws, takes hold or uses the tool; from empty space it turns the view. Two always move the view.
const fingers = new Map(), ring = $('ring'); let one = null, key = 0;
const HOLD = 1.05, power_of = ms => clamp((ms / 1000 - 0.14) / HOLD);
canvas.addEventListener('pointerdown', e => {
  sound.wake(); if (e.pointerType === 'mouse' && e.button === 1) return; canvas.setPointerCapture?.(e.pointerId); const f = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, mode: 'wait', key: ++key, on: '', ray: ray(e.clientX, e.clientY) }; fingers.set(e.pointerId, f); cam.spin = cam.lift = 0; if (!ready) { f.mode = 'view'; return; }
  if (fingers.size > 1) { if (one) { if (one.mode !== 'wait') tell({ do: 'release' }); one = null; } for (const g of fingers.values()) g.mode = 'view'; ring.hidden = true; return; }
  if (e.button === 2) { f.mode = 'view'; return; } one = f; if (tool === 'throw') tell({ do: 'probe', key: f.key, ...f.ray }); else { f.mode = 'asked'; tell({ do: 'press', key: f.key, tool, ...f.ray }); }
});
canvas.addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; const before = fingers.size === 2 ? spread() : 0; f.x = e.clientX; f.y = e.clientY;
  if (fingers.size === 2) { const now = spread(); if (before > 1 && now > 1) zoom(before / now); swing(dx / 2, dy / 2); return; }
  if (f.mode === 'wait' && Math.hypot(f.x - f.x0, f.y - f.y0) > 9) { f.far = true; ring.hidden = true; decide(f); }
  if (f.mode === 'grab' && !f.far && Math.hypot(f.x - f.x0, f.y - f.y0) > 9) { f.far = true; learn('grab'); }
  if (f.mode === 'view') { swing(dx, dy); if (world.planet && !saved.seen.turn) learn('turn'); f.vx = dx; f.vy = dy; f.tv = e.timeStamp; } else if (f.mode === 'grab' || f.mode === 'tool' || f.mode === 'asked') f.moved = true;
});
/// A drag that began on something loose takes hold of it, and any other turns the view. It waits until the worker has said what lay there.
const decide = f => { if (f.on === 'loose') { f.mode = 'grab'; f.moved = true; tell({ do: 'press', key: f.key, tool: 'throw', ...f.ray }); } else if (f.on) f.mode = 'view'; };
const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
function lift(e) {
  const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); if (f === one) one = null; ring.hidden = true;
  if (e.type === 'pointercancel') { if (f.mode !== 'view') tell({ do: 'release' }); return; }
  if (f.mode === 'wait') { if (!f.far) fling(f.ray, power_of(e.timeStamp - f.t0)); } else if (f.mode === 'grab' || f.mode === 'tool' || f.mode === 'asked') { if (f.moved) tell({ do: 'move', ...ray(f.x, f.y) }); tell({ do: 'release' }); if (f.on === 'loose' && !f.far && e.timeStamp - f.t0 < 220) fling(f.ray, power_of(e.timeStamp - f.t0)); }
  else if (f.mode === 'view' && !fingers.size && f.tv && e.timeStamp - f.tv < 60 && !still.matches) { cam.spin = -f.vx * 0.0062; cam.lift = f.vy * 0.0052; }
}
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(clamp(e.deltaY, -120, 120) * 0.0013)); }, { passive: false });
canvas.addEventListener('keydown', e => { const k = e.key; if (e.ctrlKey || e.metaKey || e.altKey) return; if (k === 'ArrowLeft') swing(-22, 0); else if (k === 'ArrowRight') swing(22, 0); else if (k === 'ArrowUp') swing(0, 16); else if (k === 'ArrowDown') swing(0, -16); else if (k === '+' || k === '=') zoom(0.92); else if (k === '-') zoom(1.09); else if (k === ' ' || k === 'Enter') { sound.wake(); if (!e.repeat && ready) { bar = e.timeStamp; if (tool !== 'throw') tell({ do: 'press', key: ++key, tool, ...middle() }); } } else return; e.preventDefault(); });
// the space bar is a finger on the middle of the view
let bar = 0; const middle = () => { const r = canvas.getBoundingClientRect(); return ray(r.left + r.width / 2, r.top + (room.top + r.height - room.bottom) / 2); };
canvas.addEventListener('keyup', e => { if (bar && (e.key === ' ' || e.key === 'Enter')) { if (tool === 'throw') fling(middle(), power_of(e.timeStamp - bar)); else tell({ do: 'release' }); bar = 0; } }); canvas.addEventListener('blur', () => { if (bar && tool !== 'throw') tell({ do: 'release' }); bar = 0; });

const item = () => KINDS.find(t => t.id === hand), top_of = t => MATERIALS[t.of].top, hot_of = t => alive(world, t) ? heat : Math.min(heat, top_of(t)); // where a thing can melt or burn, it is thrown as hot as the slider says
function fling(r, power) { tell({ do: 'throw', ...r, id: hand, size, heat: hot_of(item()) + KELVIN, power: 0.2 + 0.8 * power }); sound.whoosh(power); learn('throw'); }

// ---- the loop: the page keeps the time and asks for the steps that are due
function ask() { if (!ready || !draw || waiting || !spare.length || document.hidden || owed < 0.75) return; const steps = owed > 1.7 && state && state.news.ms < 6 ? 2 : 1; owed -= steps; waiting = true; const f = one; if (f && f.moved && (f.mode === 'grab' || f.mode === 'tool')) { f.moved = false; tell({ do: 'move', ...ray(f.x, f.y) }); } const b = spare.pop(); tell({ do: 'go', steps, slow, of: world.id, buffer: b }, [b]); }
worker.onmessage = ({ data: m }) => {
  if (m.wrong) return broken(/memory/i.test(m.wrong) ? 'This phone has no memory left for the water. Close other pages and load this one again.' : why(), m.wrong);
  if (m.from) { waiting = false; spare.push(m.buffer); if (m.from !== world.id) return; over(WORLDS.find(w => w.id === m.world)); }
  if (m.world) { if (m.world !== world.id) return; parts = m.parcels; world.now = m.parcels; draw?.world(world); wipe(); ready = true; owed = 1; fresh_count(); if (gravity !== 1) tell({ do: 'weigh', g: gravity }); if (air) tell({ do: 'air', t: world.air + air }); ask(); return; }
  if (m.state) { waiting = false; if (m.state.of !== world.id || !ready) { spare.push(m.buffer); return; } if (!state) document.body.classList.remove('coming'); wipe(); state = { ...m.state, drops: new Uint16Array(m.buffer), buffer: m.buffer, fresh: true }; stepped += m.state.news.steps; heard(m.state.news); ask(); return; }
  if (m.probe) { if (one && one.key === m.probe) { one.on = m.what; if (one.mode === 'wait' && (one.far || world.kind === 'soft' && m.what === 'loose')) { ring.hidden = true; decide(one); } } return; } // a planet that flies by is caught at once: it would be gone before the finger has moved
  if (m.pressed) { const f = [...fingers.values()].find(f => f.key === m.pressed); if (f && (f.mode === 'asked' || f.mode === 'grab')) { f.mode = m.did === 'free' ? 'view' : m.did === 'grab' ? 'grab' : 'tool'; if (m.did === 'tool' && !(tool in DRY && dry())) learn(tool); if (m.did === 'grab' && f.far) learn('grab'); } }
};
worker.onerror = e => broken(why(), e.message || 'the worker did not start');
let last = 0, drawn_for = 0, frames = 0, spell = 0, sharp = 1, helps = 0, calm = 0, good = 0, bad = 0, wait = 5, tried = false, turned = false, lifted = 0, refit = false; const fresh_count = () => { began = performance.now(); stepped = frames = spell = 0; };
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000)); last = now; if (document.hidden || failed) return; owed = Math.min(2.2, owed + dt * 60); ask();
  if (one && one.mode === 'wait' && !one.far) { const p = power_of(now - one.t0); if (now - one.t0 > 170) { ring.hidden = false; ring.style.transform = `translate(${one.x}px, ${one.y}px)`; ring.style.setProperty('--p', p.toFixed(3)); } }
  if (pressed) $('wave').style.setProperty('--p', power_of(now - pressed).toFixed(3));
  if (Math.abs(cam.spin) + Math.abs(cam.lift) > 1e-4) { turned = true; cam.turn += cam.spin; cam.tilt = clamp(cam.tilt + cam.lift, world.view.free ? -1.4 : 0.02, 1.45); cam.spin *= 0.93; cam.lift *= 0.9; } else if (world.view.free && !touched && !still.matches && !fingers.size) { const { sway } = world.view; drift += dt * 0.05; cam.turn = fitted.turn + (sway ? sway * Math.sin(drift / sway) : drift); } // a globe turns, or sways where one side of it matters
  if (world.kind === 'soft' && state && !pinched) step_back(dt, state.news);
  // the water moves sixty times a second. A quicker screen gets more pictures only while the view turns
  if (!state || !draw) return; drawn_for += dt; if (state.fresh || turned || drawn_for > 0.012) { const t = drawn_for; drawn_for = 0; turned = false; if (refit) { refit = false; fit(); } drawn(() => draw.frame(look(), state, t)); if (!draw) return; } if (state.fresh) { state.fresh = false; if (lifted++ === 0) opened(); spare.push(state.buffer); state.buffer = null; ask(); }
  frames++; if ((spell += dt) >= 0.8) {
    // a screen that cannot keep up gets fewer dots, and gets them back a step at a time while it keeps up. Where fewer do not help, something else holds it back, such as a phone that saves its battery, and it gets them all
    const mean = spell / frames, dots = k => { sharp = clamp(k, 0.5, 1); refit = true; calm = 0; }; // a canvas that changes its size is empty until it is drawn again, so it waits for the next picture
    if (mean > 0.023) bad++; else { bad = 0; if (++good >= 10 && tried) { tried = false; wait = 5; } helps = 0; } if (bad) good = 0;
    if (bad > 1 && helps >= 0) { helps ||= mean; if (tried) { tried = false; wait *= 2; } if (sharp > 0.5) dots(sharp * 0.84); else if (mean > helps * 0.93) { dots(1); helps = -1; } else { helps = 1e9; calm = 0; } } else if (mean < 0.0185 && sharp < 1 && ++calm >= wait) { dots(sharp / 0.84); tried = true; good = 0; }
    pace = clamp(stepped / ((now - began) / 1000) / 60); fresh_count(); const what = world.kind === 'soft' ? 'the planets' : 'the water'; $('pace').textContent = slow ? 'Slow motion, a quarter of full speed.' : pace > 0.93 ? `Your device runs ${what} at full speed.` : `Your device runs ${what} at ${Math.round(pace * 100)}% of full speed.`; }
}
function fit() { const w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio || 1, 2) * sharp; canvas.width = Math.max(160, Math.round(w * k)); canvas.height = Math.max(160, Math.round(h * k)); }
function measure() { const t = $('tray').getBoundingClientRect(), d = $('dare').getBoundingClientRect(); room = { top: d.bottom + 8, bottom: innerHeight - t.top + 4 }; document.documentElement.style.setProperty('--tray', Math.round(t.height) + 'px'); }
addEventListener('resize', () => { const by = cam.turn - fitted.turn, tilt = cam.tilt, near = cam.far / fitted.far; refit = turned = true; measure(); frame_world(); if (touched) Object.assign(cam, { turn: cam.turn + by, tilt, far: clamp(cam.far * near, world.view.near, world.view.most) }); }); // a phone that is turned keeps what the player did to the view, as near as it was
 if (window.ResizeObserver) new ResizeObserver(measure).observe($('tray')); // larger letters make a taller tray
document.addEventListener('visibilitychange', () => { if (document.hidden) sound.quiet(); else sound.c?.resume().catch(() => {}); if (!document.hidden && gone) { clearTimeout(gone); gone = setTimeout(waited, 8000); } last = performance.now(); fresh_count(); });

// ---- the tray: a picture of every thing, as hot as it would be thrown
/// The arrow keys go through a row of choices and pick as they go.
const along_keys = (row, list = () => [...row.children]) => row.addEventListener('keydown', e => { const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!by) return; e.preventDefault(); const l = list(), b = l[(l.indexOf(document.activeElement) + by + l.length) % l.length]; b.click(); b.focus(); });
const tiles = new Map(), PX = 128;
function tile(kind, group) { const c = el('canvas', { width: PX, height: PX }), b = el('button', { type: 'button', className: 'tile' }, c); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', kind.name); b.onclick = () => { sound.wake(); sound.tick(); choose(tool === kind.id ? item() : kind); }; $(group).append(b); tiles.set(kind.id, { b, c: c.getContext('2d'), kind, drawn: null }); }
function paint(id) { const t = tiles.get(id); if (!draw || t.away) return; const T = t.kind.parts ? 293 : hot_of(t.kind) + KELVIN; if (t.drawn === T) return; const p = drawn(() => draw.portrait(t.kind, T, PX)); if (p) { t.drawn = T; t.c.putImageData(p, 0, 0); } }
// what lies in front is painted first
let later = 0, in_tray = []; function repaint(all) { if (!draw) return; paint(tool === 'throw' ? hand : tool); if (all) { clearTimeout(later); const left = [...in_tray, ...TOOLS.map(t => t.id)]; const go = () => { const id = left.shift(); if (!id) return; paint(id); later = setTimeout(go, 8); }; go(); } }
function choose(kind) { if (kind.parts) tool = kind.id; else { tool = 'throw'; hand = kind.id; } show(); repaint(); hint(); const b = tiles.get(kind.id).b; if (!kind.parts) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: still.matches ? 'auto' : 'smooth' }); }
for (const g of ['tools', 'tiles']) along_keys($(g), () => [...$('tools').children, ...$('tiles').children]);
$('tiles').addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('tiles').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
// the dial: from liquid nitrogen to white hot, with more room where people play
const DIAL = [[0, -196], [16, -40], [30, 20], [42, 100], [58, 500], [74, 1000], [86, 1500], [100, HOTTEST]], along = (v, a, b) => { for (let i = 1; i < DIAL.length; i++) if (v <= DIAL[i][a] || i === DIAL.length - 1) { const p = DIAL[i - 1], q = DIAL[i]; return p[b] + (q[b] - p[b]) * (v - p[a]) / (q[a] - p[a]); } };
const words = t => t < -180 ? 'like liquid nitrogen' : t < -60 ? 'bitterly cold' : t < 1 ? 'ice cold' : t < 12 ? 'cold as a fridge' : t < 30 ? 'as warm as a room' : t < 45 ? 'warm as a bath' : t < 95 ? 'hot' : t < 480 ? 'sizzling' : t < 700 ? 'dull red' : t < 950 ? 'red hot' : t < 1150 ? 'orange hot' : t < 1330 ? 'yellow hot' : 'white hot', degrees = t => (t >= 95 ? Math.round(t / 10) * 10 : Math.round(t)).toLocaleString('en-US').replace('-', '\u2212') + ' \u00b0C';
function show() {
  const t = item(), using = TOOLS.find(k => k.id === tool), soft = world.kind === 'soft'; for (const [id, q] of tiles) { const on = id === (using ? tool : hand); q.b.setAttribute('aria-checked', on); q.b.tabIndex = on ? 0 : -1; } $('dial').hidden = !!using; $('job').hidden = !using;
  if (using) { $('jobName').textContent = world.names?.[tool] || using.name; $('jobDoes').textContent = world.does?.[tool] || using.does; } else { const h = hot_of(t), wide = world.cell && Math.round(2 * (soft && t.soft ? t.soft.R * (t.sizes || SIZES)[size] : t.size * SIZES[size]) * world.cell / 10) * 10, capped = heat > top_of(t) + 1 && !(wide && heat === (world.heat || 20)); $('what').textContent = t.name; // on a large world a thing says how large it is, until it is to be hotter than its stuff can stand
    $('heat').hidden = !!t.eats || soft; $('hot').textContent = t.eats || soft ? '' : degrees(h); $('warm').textContent = t.eats ? `About ${['a sixth', 'a quarter', 'a third'][size]} as heavy as ${world.planet}` : wide && !capped ? `${wide.toLocaleString('en-US')} km across` : capped ? (t.name.startsWith(MATERIALS[t.of].name) ? '' : MATERIALS[t.of].name + ' ') + MATERIALS[t.of].why : words(h); $('heat').value = along(heat, 1, 0); $('heat').style.setProperty('--top', along(top_of(t), 1, 0) + '%'); $('heat').setAttribute('aria-valuetext', `${degrees(h)}, ${words(h)}`); }
  const many = ['One', 'Two', 'Three', 'Four', 'Five'][(soft && t.many || 5) - 1]; $('five').textContent = many; $('five').setAttribute('aria-label', `Throw ${many.toLowerCase()} at once`); [...$('sizes').children].forEach((b, i) => b.setAttribute('aria-checked', i === size)); $('wave').hidden = !world.wave; $('slow').setAttribute('aria-pressed', slow);
}
$('heat').addEventListener('input', () => { heat = along(+$('heat').value, 0, 1); if (Math.abs(heat - 20) < 14) heat = 20; show(); repaint(); }); $('heat').addEventListener('change', () => repaint(true));
SIZES.forEach((s, i) => { const b = el('button', { type: 'button' }); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', ['Small', 'Middle size', 'Large'][i]); b.append(el('i')); b.onclick = () => { size = i; sound.wake(); sound.tick(); show(); }; $('sizes').append(b); }); along_keys($('sizes'));
$('five').onclick = () => { sound.wake(); if (tool !== 'throw') choose(item()); tell({ do: 'hail', id: hand, size, heat: hot_of(item()) + KELVIN, d: middle().d }); sound.whoosh(0.6); learn('five'); };
// a tap sends a small wave, and the longer it is held the bigger the next one
let pressed = 0; const wave = p => { pressed = 0; $('wave').style.setProperty('--p', 0); tell({ do: 'wave', power: p }); learn('wave'); }; let sent = -1e9; // a phone gives no click after a long touch, so the finger's lifting sends it, and a click counts when it came from a key
const waver = $('wave'); waver.addEventListener('pointerdown', e => { if (e.button) return; sound.wake(); pressed = e.timeStamp; waver.setPointerCapture?.(e.pointerId); }); waver.addEventListener('pointerup', e => { if (pressed) { sent = e.timeStamp; wave(power_of(sent - pressed)); } }); waver.addEventListener('pointercancel', () => { pressed = 0; waver.style.setProperty('--p', 0); }); waver.addEventListener('contextmenu', e => e.preventDefault()); waver.onclick = e => { if (e.timeStamp - sent > 700) { sound.wake(); wave(0.5); } }; $('slow').onclick = () => { slow = !slow; sound.wake(); sound.tick(); show(); };

// ---- hints: one line, and each goes away once it has been done
const DRY = { wand: 'Melt some ice first, or hold it on a red-hot ball.', sponge: 'Melt some ice first.' }, dry = () => !!state && (world.kind === 'soft' ? tool === 'wand' && state.news.molten < 0.002 : state.news.water === 0);
const HINTS = { throw: () => world.view.free && !lost ? `Tap ${world.planet || 'the planet'} to throw. Hold for a harder throw.` : 'Tap to throw. Hold for a harder throw.', wand: () => dry() ? DRY.wand : 'Press on the water and draw.', torch: 'Hold it on something and watch.', tap: 'Hold to pour.', sponge: () => dry() ? DRY.sponge : 'Hold on the water.', wave: 'Press Wave. Hold it for a big one.', grab: 'Drag a thing to pick it up and fling it.', turn: () => lost ? 'Drag to look around.' : `Drag to turn ${world.planet}.`, where: 'Tap the name at the top for the Earth, Mars and more.' };
const own = k => world.hints?.[k] ? `${k} ${world.id}` : k; // a world that has its own words for a tool says them there once
function hint() { if (telling) return; const next = tool !== 'throw' ? tool : !saved.seen.throw ? 'throw' : world.wave && !saved.seen.wave ? 'wave' : world.planet && !saved.seen.turn ? 'turn' : !world.cell && !saved.seen.where ? 'where' : !saved.seen[own('grab')] && !lost && (!world.planet || state?.news.things) ? 'grab' : ''; const h = saved.seen[own(next)] ? '' : next === 'wand' && world.hints?.cold && dry() ? world.hints.cold : world.hints?.[next] || HINTS[next]; $('hint').textContent = typeof h === 'function' ? h() : h || ''; if (next === 'grab' && h && !taught) taught = performance.now(); }
let taught = 0; function learn(what) { if (!saved.seen[own(what)]) { saved.seen[own(what)] = 1; keep(); } hint(); }

// ---- how hard a moon came down, in real numbers, or that a sea takes in no more. It stands where the hints stand, for as long as it takes to read
let told = 0, telling = 0; const about = n => Number(n.toPrecision(2)).toLocaleString('en-US'), count_words = n => n >= 9.95e8 ? `${about(n / 1e9)} billion` : n >= 9.95e5 ? `${about(n / 1e6)} million` : about(n);
function hit(h) {
  if (!h || !world.cell || h.at === told) return; told = h.at; const v = h.speed * world.cell * 1000 / world.second, years = h.mass * 1000 * (world.cell * 1000) ** 3 * v * v / 2 / world.sunshine; if (years < 1 && !h.full) return;
  clearTimeout(telling); $('hint').textContent = h.full ? world.kind === 'soft' ? 'The world is full. Start over, or take rock out with the sponge.' : 'The sea is full. More water sinks into the ground.' : `${Number((v / 1000).toPrecision(2))} km a second, with the energy of ${count_words(years)} years of sunshine.`; telling = setTimeout(() => { telling = 0; hint(); }, 5200);
}

/// Where planets fly about, the eye steps back far enough to have the heavy ones in view, until the player has chosen how near it is. What lies behind the Earth or before it needs no room beside it. A heap is told in two boxes, and along a way between two of their sides it reaches as far as the corner where those sides meet. The eye comes nearer only when there has been room enough for a second: lava that joins the rest and leaves it again would make the picture tremble. When a finger has caught something, the eye makes room beside the Earth once, and then it keeps still.
let ample = 0; function step_back(dt, news) {
  const w = canvas.clientWidth || 390, h = canvas.clientHeight || 760, free = clamp((h - room.top - room.bottom) / h, 0.3, 1), wide = w / h; if (news.grab) { const held = news.bodies.find(b => b.held), main = news.bodies.find(b => b.main), to = Math.min(world.view.most, 1.07 * ((main ? main.R : news.size) + 8 + 2 * (held ? held.R : 1.5)) / (TAN * Math.min(wide, free))); if (to > cam.far + 0.5) { cam.far += (to - cam.far) * Math.min(1, dt * 2.5); if (one) one.moved = true; } return; }
  const c = Math.cos(cam.tilt), E = [c * Math.sin(cam.turn), -c * Math.cos(cam.turn), Math.sin(cam.tilt)], R = [Math.cos(cam.turn), Math.sin(cam.turn), 0], U = [E[1] * R[2] - E[2] * R[1], E[2] * R[0] - E[0] * R[2], E[0] * R[1] - E[1] * R[0]], along = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], out = ([x, d, r], a) => { const [s, t] = a.map(Math.sign), k = x.length < 5 ? 0 : Math.min(a[0] * s, a[1] * t), u = [a[0] - s * k, a[1] - t * k, a[2], 0, 0]; u[s === t ? 3 : 4] = s * k * Math.SQRT2; let at = 0, far = r; x.forEach((v, i) => { at += v * u[i]; far += d[i] * Math.abs(u[i]); }); return Math.abs(at) + far; }; let need = 0;
  for (const e of news.around) need = Math.max(need, e[3] / Math.max(0.35, 1 - along(e[0], E) / cam.far) * Math.max(out(e, R) / wide, out(e, U) / free)); const to = clamp(1.07 * need / TAN, fitted.far, world.view.most); ample = to > cam.far ? 0 : ample + dt; if (!ample || ample > 1) cam.far += (to - cam.far) * Math.min(1, dt * (ample ? 0.6 : 3));
}

/// How far apart two whole bodies are, or one and a black hole, and how much longer their pull has made each of them. One that has lost rock to it is coming apart while it is long: then there is no telling how far it is, with its rock all over the gap. When it is round again the page says how much is gone. It stands in the hints' place until they touch, but the hint about dragging is there for four seconds first. While a finger holds something there is no hint.
const first_up = s => s[0].toUpperCase() + s.slice(1); let pulled = 0, lost = false; function pulls(news) {
  const now = performance.now(); if (now - pulled < 250) return; pulled = now; const main = news.bodies?.find(b => b.main); if (lost === !!main) { lost = !main; hint(); } let near = null, up = 1e9; const half = ({ S }, u) => Math.hypot(S[0] * u[0] + S[3] * u[1] + S[4] * u[2], S[3] * u[0] + S[1] * u[1] + S[5] * u[2], S[4] * u[0] + S[5] * u[1] + S[2] * u[2]); const T = state?.things || [], holes = Array.from({ length: T.length / 24 }, (_, i) => ({ x: [...T.slice(24 * i + 3, 24 * i + 6)], r: T[24 * i + 2] })); if (main) for (const b of [...news.bodies, ...holes]) if (b !== main && !b.hurt) { const r = b.x.map((v, i) => v - main.x[i]), l = Math.hypot(...r), u = r.map(v => v / l), d = l - (b.r || half(b, u)) - half(main, u); if (d < up) { up = d; near = b; } } // from the near end of one to the near end of the other
  const km = v => { const n = v * world.cell, by = n < 200 ? 10 : n < 2000 ? 50 : 100; return (Math.round(n / by) * by).toLocaleString('en-US'); }, two = near && up > 0.1 && up < 40 ? [near, main].filter(b => !b.hurt && !b.r && b.drawn * world.cell > 50) : [], first = taught && !saved.seen[own('grab')] && now - taught < 4000 && !news.grab; const says = first || telling ? '' : near?.left < 0.97 && up > 0.1 && up < 40 ? near.drawn > 0.3 * near.R ? `${first_up(near.called)} is coming apart.` : `${km(up)} km apart. ${first_up(near.called)} has lost ${Math.round(100 - 100 * near.left)}% of its rock.` : two.length ? `${km(up)} km apart. ${two.map((b, i) => i ? `${b.called} ${km(b.drawn)} km` : `${first_up(b.called)} is ${km(b.drawn)} km longer`).join(', ')}.` : ''; $('pull').textContent = says; $('hint').hidden = !!says || !!news.grab && !telling;
}

// ---- dares
const done_in = w => saved.done[w.id]; let shown = null;
let some = false; function heard(news) {
  if (world.planet && some !== !!news.things) { some = !some; hint(); } // there is something to drag now, or nothing any more
  if (tool === 'tap') $('jobDoes').textContent = news.tool?.full ? `The world is full. The sponge takes ${world.kind === 'soft' ? 'rock' : 'water'} out.` : world.does?.tap || TOOLS.find(k => k.id === 'tap').does;
  if (!document.hidden) sound.play(news, side_of, world.cell > 1); const won = world.dares.filter(d => news.done.includes(d.id) && !done_in(world).includes(d.id)); if (won.length) { done_in(world).push(...won.map(d => d.id)); keep(); sound.cheer(); try { navigator.vibrate?.([18, 40, 30]); } catch { /* no buzz here */ } toast(won); if ($('dares').open) dares(); }
  hit(news.hit); if (world.kind === 'soft') pulls(news); const big = news.noises.reduce((m, n) => n.what === 'splash' || n.what === 'crack' || n.what === 'boom' ? Math.max(m, n.loud) : m, 0); if (big > 0.55 && !still.matches) try { navigator.vibrate?.(Math.round(6 + 14 * big)); } catch { /* no buzz here */ } dare(news.dares);
}
function dare(now = {}) { const open = world.dares.filter(d => !done_in(world).includes(d.id)), left = open.filter(d => !(now[d.id] < 0)), old = left.find(d => d.name === shown), best = left.reduce((a, b) => !a || (now[b.id] || 0) > (now[a.id] || 0) + 0.02 ? b : a, null), d = old && (now[best.id] || 0) < (now[old.id] || 0) + 0.15 ? old : best; const name = d ? d.name : open.length ? 'Start over for the next dare' : 'Every dare is done here', part = d ? now[d.id] || 0 : open.length ? 0 : 1; if (shown !== name) { shown = name; $('dareName').textContent = name; $('dare').setAttribute('aria-label', d ? `Dare: ${name}` : name); } $('dareBar').style.setProperty('--p', part.toFixed(3)); if ($('dares').open) for (const li of $('dareList').children) li.style.setProperty('--p', done_in(world).includes(li.dataset.id) ? 1 : (now[li.dataset.id] || 0).toFixed(3)); }
/// It stands for as long as it takes to read.
function toast(won) { const t = $('toast'), words = won.flatMap(d => [d.name, won.length === 1 ? d.why : '']).join(' ').split(' ').length; t.replaceChildren(el('i', { textContent: won.length > 1 ? 'Dares done' : 'Dare done' }), ...won.map(d => el('b', { textContent: d.name })), ...(won.length === 1 ? [el('span', { textContent: won[0].why })] : [])); t.style.animationDuration = `${Math.max(5.4, 2.5 + words / 4).toFixed(1)}s`; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); }
function dares() { $('dareWorld').textContent = `${world.name}: ${done_in(world).length}\u00a0of\u00a0${world.dares.length}\u00a0done`; $('dareList').replaceChildren(...world.dares.map(d => { const ok = done_in(world).includes(d.id), li = el('li', {}, ...(ok ? [el('em', { textContent: 'Done' })] : []), el('b', { textContent: d.name }), el('span', { textContent: ok ? d.why : d.how }), el('i')); li.dataset.id = d.id; return li; })); dare(state?.news.dares); if (!$('dares').open) $('dares').showModal(); }
$('dare').onclick = dares;

// ---- worlds
/// A world as large as a planet has moons before everything else in its tray.
function set_tray() { const ids = [...(world.tray || []), ...(world.kind === 'soft' ? [] : TRAY.map(t => t.id))]; for (const m of MOONS) tiles.get(m.id).away = !ids.includes(m.id); $('tiles').replaceChildren(...ids.map(id => tiles.get(id).b)); in_tray = ids; for (const t of TOOLS) tiles.get(t.id).b.setAttribute('aria-label', world.names?.[t.id] || t.name); }
/// A black hole has come to the rock of Mars or of the Earth with its sea, and the worker has gone over to the world where that planet is parcels. The page follows: the same name,
/// the eye where it was and as many kilometres away, the hole in the hand, and that world's tray, tools and dare. What is kept between visits still names the first world.
function over(w) { const k = world.cell / w.cell; world = w; set_tray(); clearTimeout(telling); telling = told = taught = 0; lost = some = false; $('pull').textContent = ''; wipe(); shown = null; document.body.dataset.kind = w.kind; if (!in_tray.includes(hand)) hand = w.first; tool = 'throw'; cam.far = clamp(cam.far * k, w.view.near, w.view.most); fitted = { far: cam.far, turn: cam.turn - (touched ? 0 : w.view.sway ? w.view.sway * Math.sin(drift / w.view.sway) : drift) }; show(); repaint(true); hint(); dare(); measure(); }
function go(w) { document.body.classList.toggle('coming', w !== world); world = w; $('toast').classList.remove('on'); set_tray(); clearTimeout(telling); telling = told = taught = 0; lost = some = false; $('pull').textContent = ''; $('hint').hidden = false; saved.world = w.id; keep(); ready = false; wipe(); touched = pinched = false; drift = 0; sound.quiet(); shown = null; $('name').textContent = w.name; document.body.dataset.world = w.id; document.body.dataset.kind = w.kind || ''; hand = w.first; tool = 'throw'; heat = w.heat || 20; canvas.setAttribute('aria-label', `${w.name}. Tap to throw, drag to look around. With keys, space throws and the arrows look around.`); show(); repaint(true); hint(); dare(); measure(); frame_world(); tell({ do: 'world', id: w.id }); tiles.get(hand).b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
WORLDS.filter(w => !w.of).forEach(w => { const b = el('button', { type: 'button', className: 'card' }, el('img', { src: `pictures/${w.id}.webp`, alt: '', width: 320, height: 320 }), el('b', { textContent: w.name }), el('span')); b.dataset.id = w.id; b.onclick = () => { $('worlds').close(); if (w !== world) go(w); }; $('worldList').append(b); });
$('where').onclick = () => { learn('where'); for (const b of $('worldList').children) { const w = WORLDS.find(w => w.id === b.dataset.id); b.lastChild.textContent = `${done_in(w).length} of ${w.dares.length} dares done`; b.setAttribute('aria-current', w === world); } $('worlds').showModal(); };
$('again').onclick = () => { sound.wake(); sound.tick(); const { tool: t, hand: h, heat: k } = { tool, hand, heat }; const view = { ...cam }, was = touched, near = pinched, first = WORLDS.find(w => w.id === world.of); if (first) view.far = clamp(view.far * world.cell / first.cell, first.view.near, first.view.most); go(first || world); if (in_tray.includes(h)) hand = h; heat = k; tool = t; if (was) { Object.assign(cam, view); touched = true; pinched = near; } show(); repaint(true); hint(); tiles.get(hand).b.scrollIntoView({ block: 'nearest', inline: 'center' }); };

// ---- settings
const choice = (id, list, now, pick) => { const g = $(id); list.forEach(([name, v]) => { const b = el('button', { type: 'button', textContent: name }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', v === now); b.onclick = () => { if (b.getAttribute('aria-checked') === 'true') return; mark(v); sound.wake(); sound.tick(); pick(v); }; g.append(b); }); along_keys(g); const mark = v => [...g.children].forEach((b, i) => b.setAttribute('aria-checked', list[i][1] === v)); return mark; };
choice('soundIs', [['On', true], ['Off', false]], saved.quiet !== true, on => { saved.quiet = !on; keep(); sound.mute(!on); });
choice('gravityIs', [['Moon', 0.165], ['Earth', 1], ['Jupiter', 2.53]], 1, g => { gravity = g; tell({ do: 'weigh', g }); }); choice('airIs', [['Bitter cold', -55], ['As it was', 0], ['Baking hot', 60]], 0, a => { air = a; tell({ do: 'air', t: world.air + a }); });
choice('waterIs', [['Real water', 'real'], ["The kernel's own", 'own']], saved.water || 'real', w => { saved.water = w; keep(); ready = false; wipe(); tell({ do: 'world', id: world.id, water: w }); });
// the way the phone is held leans the way down. A phone tells it only to a page that stands alone, so in a frame there is no such row
let level = null, leant = 0; const lean = e => {
  const now = performance.now(); if (e.beta == null || world.view.free || now - leant < 60) return; leant = now; const r = Math.PI / 180, a = (screen.orientation?.angle ?? 0) * r, gx = Math.sin(e.gamma * r) * Math.cos(e.beta * r), gy = -Math.sin(e.beta * r), sx = gx * Math.cos(a) - gy * Math.sin(a), sy = gx * Math.sin(a) + gy * Math.cos(a); level ??= [sx, sy];
  // a tenth of the pull at most, so that a phone that lies aslant does not empty the pool
  let x = (sx - level[0]) * 0.6, y = (sy - level[1]) * 0.6; const most = Math.min(1, 0.1 / Math.max(1e-6, Math.hypot(x, y))); x *= most; y *= most; const c = Math.cos(cam.turn), s = Math.sin(cam.turn); tell({ do: 'weigh', g: gravity, x: x * c - y * s, y: x * s + y * c });
};
const leans = window.top === window && !!window.DeviceOrientationEvent && matchMedia('(pointer: coarse)').matches;
const tilts = choice('tiltIs', [['Off', false], ['On', true]], false, async on => { level = null; if (!on) { removeEventListener('deviceorientation', lean); tell({ do: 'weigh', g: gravity }); return; } const ask = DeviceOrientationEvent.requestPermission; let may = true; if (ask) try { may = await ask.call(DeviceOrientationEvent) === 'granted'; } catch { may = false; } $('tiltSays').hidden = may; if (may) addEventListener('deviceorientation', lean); else tilts(false); });
// on the planet down is not one way, so there is nothing to tilt, and its pull is not the Earth's. On Mars no air bakes
$('more').onclick = () => { const free = !!world.view.free; $('gravityRow').hidden = $('airRow').hidden = $('waterRow').hidden = world.kind === 'soft'; $('tilt').hidden = !leans || free; [...$('gravityIs').children].forEach((b, i) => { b.textContent = (free ? ['A sixth', 'As it was', '2.5 times'] : ['Moon', 'Earth', 'Jupiter'])[i]; }); [...$('airIs').children].forEach((b, i) => { b.textContent = (world.air < 250 ? ['Colder', 'As it was', 'Warmer'] : ['Bitter cold', 'As it was', 'Baking hot'])[i]; }); $('set').showModal(); };
for (const d of document.querySelectorAll('dialog')) { d.addEventListener('click', e => { const r = d.getBoundingClientRect(); if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close(); }); d.querySelector('.shut').onclick = () => d.close(); }

// ---- the start
const why = () => state ? 'The game stopped. Load the page again to go on.' : 'The game did not load. Look at the connection and load the page again.';
function broken(words, cause) { if (cause) console.error(cause); if (failed) return; failed = true; sound.quiet(); $('load').hidden = false; $('load').classList.add('bad'); $('loadSays').textContent = words; $('retry').hidden = false; }
function opened() { $('load').hidden = true; measure(); if (!touched) frame_world(); }
/// Draws, and says so when the phone's graphics refuse. Graphics that were taken away come back by themselves.
function drawn(f) { try { return f(); } catch (e) { if (draw?.gl.isContextLost()) return; draw = null; broken('The graphics did not start. Load the page again.', e); } }
function brush() { try { draw = new Draw(canvas); draw.arrived = () => { for (const m of MOONS) tiles.get(m.id).drawn = null; repaint(true); }; } catch (e) { draw = null; broken(/webgl2|float/.test(String(e)) ? 'This browser cannot draw the water. It needs WebGL 2, which newer phones and browsers have.' : 'The graphics did not start. Load the page again.', e); } }
// a phone takes the graphics away from a page that nobody looks at, and gives them back later. The water waits for them
let gone = 0; const waited = () => { if (document.hidden) gone = setTimeout(waited, 4000); else broken('The graphics stopped. Load the page again to go on.'); };
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); draw = null; clearTimeout(gone); gone = setTimeout(waited, 8000); });
canvas.addEventListener('webglcontextrestored', () => { clearTimeout(gone); gone = 0; if (failed) return; brush(); if (draw && ready) { world.now = parts; draw.world(world); } repaint(true); });
brush();
// the kernel counts four numbers at a time, and a browser from before 2023 on an iPhone cannot. This small module asks
const fours = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch { return false; } })();
if (!fours) broken('This browser is too old for the water. An iPhone needs iOS 16.4 or newer. On another phone, update the browser.');
else if (draw) { TOOLS.forEach(t => tile(t, 'tools')); [...MOONS, ...TRAY].forEach(t => tile(t, 'tiles')); fit(); go(world); tell({ do: 'start', kernel: KERNEL, world: world.id, water: saved.water || 'real', fine: 1 }); requestAnimationFrame(t => { last = t; tick(t); }); }
