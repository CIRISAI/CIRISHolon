// The page's side of the game: fingers, camera, tray, dares. The water runs in side-worker.js and is drawn by draw.js.
import { WORLDS } from './worlds.js';
import { TRAY, TOOLS, SIZES, MATERIALS } from './stuff.js';
import { Draw, look_at, lens } from './draw.js';
import { Sound } from './sound.js';

const $ = id => document.getElementById(id), KERNEL = new URL('./kernel_s8a.wasm', import.meta.url).href, TAN = 0.42, KELVIN = 273.15, still = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, set = {}, ...inside) => { const e = Object.assign(document.createElement(tag), set); e.append(...inside); return e; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ---- what is kept between visits
const SHELF = 'water-game';
const saved = (() => { try { return JSON.parse(localStorage.getItem(SHELF)) || {}; } catch { return {}; } })();
const keep = () => { try { localStorage.setItem(SHELF, JSON.stringify(saved)); } catch { /* a private window keeps nothing */ } };
saved.done ??= {}; saved.seen ??= {};

// ---- the state of play
let world = WORLDS.find(w => w.id === saved.world) || WORLDS[0], hand = 'nickel', tool = 'throw', size = 1, heat = 20, slow = false, gravity = 1, air = 0;
let state = null, ready = false, waiting = false, owed = 1, pace = 1, stepped = 0, began = 0, failed = false, parts = 8;
const canvas = $('view'), sound = new Sound(); let draw; sound.mute(saved.quiet === true);
const worker = new Worker(new URL('./side-worker.js', import.meta.url), { type: 'module' }), tell = (what, moved) => worker.postMessage(what, moved || []); let spare = [new ArrayBuffer(98304 * 8)];

// ---- the camera: it turns round a point of the world, and the free part of the screen is where that point is shown
const cam = { turn: 0, tilt: 0.4, far: 60, at: [0, 0, 0], spin: 0, lift: 0 }; let sight = null, room = { top: 100, bottom: 170 }, touched = false;
const tall = () => canvas.clientHeight / Math.max(1, canvas.clientWidth) > 1;
function frame_world() { const v = world.view, w = canvas.clientWidth || 390, h = canvas.clientHeight || 760, free = clamp((h - room.top - room.bottom) / h, 0.3, 1); cam.turn = v.turn[tall() ? 1 : 0]; cam.tilt = v.tilt; cam.at = v.at.slice(); cam.far = clamp(Math.max(v.wide / (TAN * w / h), v.tall / (TAN * free)), v.near, v.most); cam.spin = cam.lift = 0; }
function look() {
  const w = canvas.width, h = canvas.height, { turn, tilt, far, at } = cam, back = [Math.cos(tilt) * Math.sin(turn), -Math.cos(tilt) * Math.cos(turn), Math.sin(tilt)], up = [-Math.sin(tilt) * Math.sin(turn), Math.sin(tilt) * Math.cos(turn), Math.cos(tilt)], drop = (room.bottom - room.top) / (canvas.clientHeight || h) * TAN * far; const to = at.map((v, i) => v - up[i] * drop), eye = to.map((v, i) => v + back[i] * far);
  const V = look_at(eye, to, up), near = Math.max(1, far * 0.08), P = lens(TAN, w / h, near, far + 260), iV = new Float32Array([V[0], V[4], V[8], 0, V[1], V[5], V[9], 0, V[2], V[6], V[10], 0, ...eye, 1]); sight = { eye, V, P, iV, tan: TAN, near, far: far + 260 }; return sight;
}
function ray(x, y) { const s = sight || look(), r = canvas.getBoundingClientRect(), a = ((x - r.left) / r.width * 2 - 1) * TAN * r.width / r.height, b = (1 - (y - r.top) / r.height * 2) * TAN, d = [0, 1, 2].map(i => s.iV[i] * a + s.iV[4 + i] * b - s.iV[8 + i]), l = Math.hypot(...d); return { o: s.eye, d: d.map(v => v / l) }; }
const side_of = x => { if (!sight || !x) return 0; const V = sight.V, px = V[0] * x[0] + V[4] * x[1] + V[8] * x[2] + V[12], pz = -(V[2] * x[0] + V[6] * x[1] + V[10] * x[2] + V[14]); return clamp(px / Math.max(1, pz) / TAN / (canvas.width / canvas.height), -1, 1); };
function swing(dx, dy) { cam.turn -= dx * 0.0062; cam.tilt = clamp(cam.tilt + dy * 0.0052, world.view.free ? -1.4 : 0.02, 1.45); touched = true; }
function zoom(k) { cam.far = clamp(cam.far * k, world.view.near, world.view.most); touched = true; }

// ---- fingers. One finger throws, takes hold or uses the tool; from empty space it turns the view. Two always move the view.
const fingers = new Map(), ring = $('ring'); let one = null, key = 0;
const HOLD = 1.05, power_of = ms => clamp((ms / 1000 - 0.14) / HOLD);
canvas.addEventListener('pointerdown', e => {
  sound.wake(); if (e.pointerType === 'mouse' && e.button === 1) return; canvas.setPointerCapture?.(e.pointerId); const f = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), mode: 'wait', key: ++key, on: '', ray: ray(e.clientX, e.clientY) }; fingers.set(e.pointerId, f); cam.spin = cam.lift = 0; if (!ready) { f.mode = 'view'; return; }
  if (fingers.size > 1) { if (one) { if (one.mode === 'tool' || one.mode === 'grab') tell({ do: 'release' }); one = null; } for (const g of fingers.values()) g.mode = 'view'; ring.hidden = true; return; }
  if (e.button === 2) { f.mode = 'view'; return; } one = f; if (tool === 'throw') tell({ do: 'probe', key: f.key, ...f.ray }); else { f.mode = 'asked'; tell({ do: 'press', key: f.key, tool, ...f.ray }); }
});
canvas.addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; const before = fingers.size === 2 ? spread() : 0; f.x = e.clientX; f.y = e.clientY;
  if (fingers.size === 2) { const now = spread(); if (before > 1 && now > 1) zoom(before / now); swing(dx / 2, dy / 2); return; }
  if (f.mode === 'wait' && Math.hypot(f.x - f.x0, f.y - f.y0) > 9) { if (f.on === 'loose') { f.mode = 'grab'; tell({ do: 'press', key: f.key, tool: 'throw', ...f.ray }); } else f.mode = 'view'; ring.hidden = true; }
  if (f.mode === 'view') { swing(dx, dy); f.vx = dx; f.vy = dy; f.tv = performance.now(); } else if (f.mode === 'grab' || f.mode === 'tool' || f.mode === 'asked') f.moved = true;
});
const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
function lift(e) {
  const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); if (f === one) one = null; ring.hidden = true;
  if (e.type === 'pointercancel') { if (f.mode !== 'view') tell({ do: 'release' }); return; }
  if (f.mode === 'wait') fling(f.ray, power_of(performance.now() - f.t0)); else if (f.mode === 'grab' || f.mode === 'tool' || f.mode === 'asked') { if (f.moved) tell({ do: 'move', ...ray(f.x, f.y) }); tell({ do: 'release' }); }
  else if (f.mode === 'view' && !fingers.size && f.tv && performance.now() - f.tv < 60 && !still.matches) { cam.spin = -f.vx * 0.0062; cam.lift = f.vy * 0.0052; }
}
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(clamp(e.deltaY, -120, 120) * 0.0013)); }, { passive: false });
canvas.addEventListener('keydown', e => { const k = e.key; if (k === 'ArrowLeft') swing(-22, 0); else if (k === 'ArrowRight') swing(22, 0); else if (k === 'ArrowUp') swing(0, 16); else if (k === 'ArrowDown') swing(0, -16); else if (k === '+' || k === '=') zoom(0.92); else if (k === '-') zoom(1.09); else if (k === ' ' || k === 'Enter') { sound.wake(); const r = canvas.getBoundingClientRect(); if (tool === 'throw') fling(ray(r.left + r.width / 2, r.top + (room.top + r.height - room.bottom) / 2), 0.35); } else return; e.preventDefault(); });

const item = () => TRAY.find(t => t.id === hand), top_of = t => MATERIALS[t.of].top, hot_of = t => Math.min(heat, top_of(t));
function fling(r, power) { tell({ do: 'throw', ...r, id: hand, size, heat: hot_of(item()) + KELVIN, power: 0.2 + 0.8 * power }); sound.whoosh(power); learn('throw'); }

// ---- the loop: the page keeps the time and asks for the steps that are due
function ask() { if (!ready || waiting || !spare.length || document.hidden || owed < 0.75) return; const steps = owed > 1.7 && state && state.news.ms < 6 ? 2 : 1; owed = Math.max(0, owed - steps); waiting = true; const f = one; if (f && f.moved && (f.mode === 'grab' || f.mode === 'tool')) { f.moved = false; tell({ do: 'move', ...ray(f.x, f.y) }); } const b = spare.pop(); tell({ do: 'go', steps, slow, of: world.id, buffer: b }, [b]); }
worker.onmessage = ({ data: m }) => {
  if (m.wrong) return broken(m.wrong);
  if (m.world) { if (m.world !== world.id) return; parts = m.parcels; world.now = m.parcels; draw.world(world); state = null; ready = true; owed = 1; began = performance.now(); stepped = 0; if (gravity !== 1) tell({ do: 'weigh', g: gravity }); if (air) tell({ do: 'air', t: world.air + air }); ask(); return; }
  if (m.state) { waiting = false; if (m.state.of !== world.id || !ready) { spare.push(m.buffer); return; } if (state?.buffer) spare.push(state.buffer); state = { ...m.state, drops: new Uint16Array(m.buffer), buffer: m.buffer, fresh: true }; stepped++; heard(m.state.news); return; }
  if (m.probe) { if (one && one.key === m.probe) one.on = m.what; return; }
  if (m.pressed) { const f = [...fingers.values()].find(f => f.key === m.pressed); if (f && (f.mode === 'asked' || f.mode === 'grab')) { f.mode = m.did === 'free' ? 'view' : m.did === 'grab' ? 'grab' : 'tool'; if (m.did === 'tool') learn(tool); if (m.did === 'grab') learn('grab'); } }
};
worker.onerror = e => broken(e.message || 'The worker stopped.');
let last = 0, slowest = 0, frames = 0, spell = 0, sharp = 1, lifted = 0;
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000)); last = now; if (document.hidden || failed) return; owed = Math.min(2.2, owed + dt * 60); ask();
  if (one && one.mode === 'wait') { const p = power_of(now - one.t0); if (now - one.t0 > 170) { ring.hidden = false; ring.style.transform = `translate(${one.x}px, ${one.y}px)`; ring.style.setProperty('--p', p.toFixed(3)); } }
  if (pressed) $('wave').style.setProperty('--p', power_of(now - pressed).toFixed(3));
  if (Math.abs(cam.spin) + Math.abs(cam.lift) > 1e-4) { cam.turn += cam.spin; cam.tilt = clamp(cam.tilt + cam.lift, world.view.free ? -1.4 : 0.02, 1.45); cam.spin *= 0.93; cam.lift *= 0.9; } else if (world.view.free && !touched && !still.matches && !fingers.size) cam.turn += dt * 0.05;
  if (!state) return; draw.frame(look(), state, dt); if (state.fresh) { state.fresh = false; if (lifted++ === 0) opened(); spare.push(state.buffer); state.buffer = null; ask(); }
  // a screen that cannot keep up gets fewer dots
  spell += dt; if (++frames >= 50) { const mean = spell / frames; if (mean > 0.023 && state.news.ms < 11 && sharp > 0.5) { sharp = Math.max(0.5, sharp * 0.84); fit(); } pace = clamp(stepped / Math.max(0.5, (now - began) / 1000) / 60); began = now; stepped = 0; frames = spell = 0; $('pace').textContent = slow ? 'Slow motion, a quarter of real speed.' : pace > 0.93 ? 'Your device runs the water at real speed.' : `Your device runs the water at ${Math.round(pace * 100)}% of real speed.`; }
}
function fit() { const w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio || 1, 2) * sharp; canvas.width = Math.max(160, Math.round(w * k)); canvas.height = Math.max(160, Math.round(h * k)); }
function measure() { const t = $('tray').getBoundingClientRect(), d = $('dare').getBoundingClientRect(); room = { top: d.bottom + 8, bottom: innerHeight - t.top + 4 }; document.documentElement.style.setProperty('--tray', Math.round(t.height) + 'px'); }
addEventListener('resize', () => { fit(); measure(); if (!touched) frame_world(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) sound.quiet(); last = performance.now(); });

// ---- the tray: a picture of every thing, as hot as it would be thrown
const tiles = new Map(), PX = 128;
function tile(kind, group) { const c = el('canvas', { width: PX, height: PX }), b = el('button', { type: 'button', className: 'tile' }, c); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', kind.name); b.onclick = () => { sound.wake(); sound.tick(); choose(kind); }; $(group).append(b); tiles.set(kind.id, { b, c: c.getContext('2d'), kind, drawn: null }); }
function paint(id) { const t = tiles.get(id), T = t.kind.parts ? 293 : hot_of(t.kind) + KELVIN; if (t.drawn === T) return; t.drawn = T; t.c.putImageData(draw.portrait(t.kind, T, PX), 0, 0); }
let later = 0; function repaint(all) { if (!draw) return; paint(tool === 'throw' ? hand : tool); if (all) { clearTimeout(later); const left = [...tiles.keys()]; const go = () => { const id = left.shift(); if (!id) return; paint(id); later = setTimeout(go, 8); }; go(); } }
function choose(kind) { if (kind.parts) tool = kind.id; else { tool = 'throw'; hand = kind.id; } show(); repaint(); hint(); const b = tiles.get(kind.id).b; if (!kind.parts) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: still.matches ? 'auto' : 'smooth' }); }
// the dial: from liquid nitrogen to white hot, with more room where people play
const DIAL = [[0, -196], [16, -40], [30, 20], [42, 100], [60, 500], [80, 1000], [100, 1500]], along = (v, a, b) => { for (let i = 1; i < DIAL.length; i++) if (v <= DIAL[i][a] || i === DIAL.length - 1) { const p = DIAL[i - 1], q = DIAL[i]; return p[b] + (q[b] - p[b]) * (v - p[a]) / (q[a] - p[a]); } };
const words = t => t < -100 ? 'cold as liquid nitrogen' : t < -4 ? 'ice cold' : t < 40 ? 'as warm as a room' : t < 95 ? 'hot' : t < 480 ? 'sizzling' : t < 700 ? 'dull red' : t < 950 ? 'red hot' : t < 1150 ? 'orange hot' : t < 1330 ? 'yellow hot' : 'white hot', degrees = t => (Math.abs(t) >= 95 ? Math.round(t / 10) * 10 : Math.round(t)).toLocaleString('en-US').replace('-', '\u2212') + ' \u00b0C';
function show() {
  const t = item(), using = TOOLS.find(k => k.id === tool); for (const [id, q] of tiles) { const on = id === (using ? tool : hand); q.b.setAttribute('aria-checked', on); q.b.tabIndex = on ? 0 : -1; } $('dial').hidden = !!using; $('job').hidden = !using;
  if (using) { $('jobName').textContent = using.name; $('jobDoes').textContent = using.does; } else { const h = hot_of(t), capped = heat > top_of(t) + 1; $('what').textContent = t.name; $('hot').textContent = degrees(h); $('warm').textContent = capped ? `${MATERIALS[t.of].name} ${MATERIALS[t.of].why}` : words(h); $('heat').value = along(heat, 1, 0); $('heat').style.setProperty('--top', along(top_of(t), 1, 0) + '%'); $('heat').setAttribute('aria-valuetext', `${degrees(h)}, ${words(h)}`); }
  [...$('sizes').children].forEach((b, i) => b.setAttribute('aria-checked', i === size)); $('wave').hidden = !world.wave; $('slow').setAttribute('aria-pressed', slow);
}
$('heat').addEventListener('input', () => { heat = along(+$('heat').value, 0, 1); if (Math.abs(heat - 20) < 14) heat = 20; show(); repaint(); }); $('heat').addEventListener('change', () => repaint(true));
SIZES.forEach((s, i) => { const b = el('button', { type: 'button' }); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', ['Small', 'Middle size', 'Large'][i]); b.append(el('i')); b.onclick = () => { size = i; sound.wake(); sound.tick(); show(); }; $('sizes').append(b); });
$('five').onclick = () => { sound.wake(); if (tool !== 'throw') choose(item()); tell({ do: 'hail', id: hand, size, heat: hot_of(item()) + KELVIN }); sound.whoosh(0.6); learn('five'); };
// a tap sends a small wave, and the longer it is held the bigger the next one
let pressed = 0; const wave = p => { pressed = 0; $('wave').style.setProperty('--p', 0); tell({ do: 'wave', power: p }); learn('wave'); }; $('wave').addEventListener('pointerdown', () => { sound.wake(); pressed = performance.now(); }); $('wave').addEventListener('pointercancel', () => { pressed = 0; $('wave').style.setProperty('--p', 0); }); $('wave').onclick = () => wave(pressed ? power_of(performance.now() - pressed) : 0.5); $('slow').onclick = () => { slow = !slow; sound.wake(); sound.tick(); show(); };

// ---- hints: one line, and each goes away once it has been done
const HINTS = { throw: () => world.view.free ? 'Tap the planet to throw. Hold for a harder throw.' : 'Tap to throw. Hold for a harder throw.', wand: 'Press on the water and draw.', torch: 'Hold it on something and watch.', tap: 'Hold to pour.', sponge: 'Hold on the water.', wave: 'Press Wave. Hold it for a big one.', grab: 'Drag a thing to pick it up and fling it.' };
function hint() { const next = tool !== 'throw' ? tool : !saved.seen.throw ? 'throw' : world.wave && !saved.seen.wave ? 'wave' : !saved.seen.grab ? 'grab' : ''; const h = saved.seen[next] ? '' : HINTS[next]; $('hint').textContent = typeof h === 'function' ? h() : h || ''; }
function learn(what) { if (!saved.seen[what]) { saved.seen[what] = 1; keep(); } hint(); }

// ---- dares
const done_in = w => (saved.done[w.id] ||= []); let shown = null;
function heard(news) {
  sound.play(news, side_of); if (news.fresh && !done_in(world).includes(news.fresh)) { done_in(world).push(news.fresh); keep(); const d = world.dares.find(d => d.id === news.fresh); sound.cheer(); try { navigator.vibrate?.([18, 40, 30]); } catch { /* no buzz here */ } toast(d.name); }
  const big = news.noises.reduce((m, n) => n.what === 'splash' || n.what === 'crack' ? Math.max(m, n.loud) : m, 0); if (big > 0.55 && !still.matches) try { navigator.vibrate?.(Math.round(6 + 14 * big)); } catch { /* no buzz here */ } dare(news.dares);
}
function dare(now = {}) { const left = world.dares.filter(d => !done_in(world).includes(d.id)), d = left.reduce((a, b) => !a || (now[b.id] || 0) > (now[a.id] || 0) + 0.02 ? b : a, null); const name = d ? d.name : 'Every dare is done here', part = d ? now[d.id] || 0 : 1; if (shown !== name) { shown = name; $('dareName').textContent = name; } $('dareBar').style.setProperty('--p', part.toFixed(3)); if ($('dares').open) for (const li of $('dareList').children) li.style.setProperty('--p', done_in(world).includes(li.dataset.id) ? 1 : (now[li.dataset.id] || 0).toFixed(3)); }
function toast(text) { const t = $('toast'); t.textContent = ''; t.append(el('b', { textContent: 'Done' }), text); t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); }
function dares() { $('dareWorld').textContent = world.name; $('dareList').replaceChildren(...world.dares.map(d => { const ok = done_in(world).includes(d.id), li = el('li', {}, el('b', { textContent: d.name }), el('span', { textContent: ok ? 'Done.' : d.how }), el('i')); li.dataset.id = d.id; li.classList.toggle('done', ok); return li; })); dare(state?.news.dares); $('dares').showModal(); }
$('dare').onclick = dares;

// ---- worlds
function go(w) { world = w; saved.world = w.id; keep(); ready = false; state = null; touched = false; sound.quiet(); shown = null; $('name').textContent = w.name; document.body.dataset.world = w.id; hand = w.first; tool = 'throw'; heat = w.heat || 20; canvas.setAttribute('aria-label', `${w.name}. Tap to throw, drag to look around.`); show(); repaint(true); hint(); dare(); measure(); frame_world(); tell({ do: 'world', id: w.id }); tiles.get(hand).b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
WORLDS.forEach(w => { const b = el('button', { type: 'button', className: 'card' }, el('img', { src: `pictures/${w.id}.webp`, alt: '', width: 320, height: 320 }), el('b', { textContent: w.name }), el('span')); b.dataset.id = w.id; b.onclick = () => { $('worlds').close(); go(w); }; $('worldList').append(b); });
$('where').onclick = () => { for (const b of $('worldList').children) { const w = WORLDS.find(w => w.id === b.dataset.id); b.lastChild.textContent = `${done_in(w).length} of ${w.dares.length} dares done`; b.setAttribute('aria-current', w === world); } $('worlds').showModal(); };
$('again').onclick = () => { sound.wake(); sound.tick(); const { tool: t, hand: h, heat: k } = { tool, hand, heat }; const view = { ...cam }, was = touched; go(world); hand = h; heat = k; tool = t; if (was) { Object.assign(cam, view); touched = true; } show(); repaint(true); hint(); };

// ---- settings
const choice = (id, list, now, pick) => { const g = $(id); list.forEach(([name, v]) => { const b = el('button', { type: 'button', textContent: name }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', v === now); b.onclick = () => { for (const o of g.children) o.setAttribute('aria-checked', o === b); sound.wake(); sound.tick(); pick(v); }; g.append(b); }); };
choice('soundIs', [['On', true], ['Off', false]], saved.quiet !== true, on => { saved.quiet = !on; keep(); sound.mute(!on); });
choice('gravityIs', [['Moon', 0.165], ['Earth', 1], ['Jupiter', 2.53]], 1, g => { gravity = g; tell({ do: 'weigh', g }); }); choice('airIs', [['Bitter cold', -55], ['As it was', 0], ['Baking hot', 60]], 0, a => { air = a; tell({ do: 'air', t: world.air + a }); });
choice('waterIs', [['Real water', 'real'], ["The kernel's own", 'own']], saved.water || 'real', w => { saved.water = w; keep(); ready = false; state = null; tell({ do: 'world', id: world.id, water: w }); });
$('more').onclick = () => $('set').showModal(); for (const d of document.querySelectorAll('dialog')) { d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.querySelector('.shut').onclick = () => d.close(); }

// ---- the start
function broken(why) { if (failed) return; failed = true; $('load').hidden = false; $('load').classList.add('bad'); $('loadSays').textContent = why; }
function opened() { $('load').hidden = true; measure(); if (!touched) frame_world(); }
try { draw = new Draw(canvas); } catch (e) { broken(/webgl2|float/.test(String(e)) ? 'This browser cannot draw the water. It needs WebGL 2, which newer phones and browsers have.' : String(e.message || e)); }
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); broken('The graphics stopped. Load the page again to go on.'); });
if (draw) { TOOLS.forEach(t => tile(t, 'tools')); TRAY.forEach(t => tile(t, 'tiles')); fit(); go(world); tell({ do: 'start', kernel: KERNEL, world: world.id, water: saved.water || 'real', fine: 1 }); requestAnimationFrame(t => { last = t; tick(t); }); }
