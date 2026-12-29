// The checks of the water game, docs/water-game/. Node, no dependencies; from anywhere:
//
//   node docs/water-game/smoke.mjs                  every check, several at a time; exit 0 when every line holds
//   node docs/water-game/smoke.mjs files pool       some of them, one after another
//   node docs/water-game/smoke.mjs --plants         puts one fault at a time into a copy of the page: each must turn a line red
//   --kernel file.wasm    plays another module than the page's own; --line 5 runs that line alone
//
// files    1 the page's files are here, every id that its scripts ask for is in it, and it asks nothing of another host.
//          2 its module is engine/kernel's, byte for byte, the one pinned there; it takes nothing from its host, and every
//            call the page makes of it is one of its exports.
// stuff    3 what stuff.js keeps of each shape is what the shape's parts give; nothing is thrown hotter than its stuff
//            stands; water's numbers are what the water cube's reader reads off its two sheets.
// planet, garden, pool, breaker
//          4 the world is laid whole, with real water and with the kernel's own, for a quick phone and for a slow one; it
//            stands for a second: nothing lost, broken or adrift, and no heat owed.
//          5 each of its dares is met by a script that plays it as a hand would (players.mjs), and none by waiting.
//          6 six hundred steps of fingers thrown by a die: nothing breaks, no number that is not one, no heat owed.
//          7 the drops that the picture leaves out of its skins are those with two full cells on every side, and no others.
//         11 a finger points past a drop in the air at what lies behind it, and a throw past the planet's edge goes round it.
//         12 what a hand, a tool and a wave do is what the player meant: a ball held still stays, a torch held still burns on,
//            what is stuck in ice comes out, waves come one after another, and no dare is met by the wrong thing.
//         13 nobody touches it for twenty seconds, and its water stands as high as before and in no heap.
// page     8 game.js itself, in a stand-in for a browser (browser.mjs): it opens, keeps the clock's pace, throws at a tap and
//            harder after a hold, turns, takes back graphics that it lost, and says so in words when it cannot go on.
//          9 a die presses all that the page has, with messages that are late by as much as a die says: the water runs on.
//         10 sixty steps a second on screens of 30, 75, 120 and 144 pictures; two fingers let go of a tool; a quick drag takes
//            the duck; what is chosen already is left alone; a turned phone keeps the view; keys; a shelf with something else on it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), option = name => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const file = option('--kernel'), at_repo = option('--repo'), only = option('--line'), asks = n => !only || only.replace(/\D+$/, '') === String(n), planted = args.includes('--plants'), here = path.dirname(fileURLToPath(import.meta.url)), repo = at_repo || path.resolve(here, '../..');
const text = f => fs.readFileSync(path.join(here, f), 'utf8'), sha = b => createHash('sha256').update(b).digest('hex'), NAMES = ['files', 'stuff', 'page', 'planet', 'garden', 'pool', 'breaker'], MODULE = 'kernel_s8a.wasm';
let bad = 0; const line = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}`); if (!ok) bad++; }, and = (list, none = '') => list.length ? `; ${list.join('; ')}` : none;

// ---- 1, 2
function files() {
  const html = text('index.html'), scripts = fs.readdirSync(here).filter(f => /\.js$/.test(f)), all = scripts.map(text).join('\n'), lost = [], bare = all.replace(/^\s*\/\/.*$/gm, '');
  const ids = [...new Set([...bare.matchAll(/\$\('([\w-]+)'\)/g)].map(m => m[1]))]; for (const i of ids) if (!html.includes(`id="${i}"`)) lost.push(`no element #${i}`);
  const asked = [...new Set([...html.matchAll(/(?:src|href)="([\w./-]+)"/g), ...html.matchAll(/url\(["']?([\w./-]+)["']?\)/g), ...bare.matchAll(/(?:from|import|URL\()\s*\(?'(\.[^']+)'/g)].map(m => m[1]).concat(JSON.parse(text('manifest.json')).icons.map(i => i.src)))]; for (const f of asked) if (!fs.existsSync(path.join(here, f))) lost.push(`no file ${f}`);
  const far = [...(html.replace(/<a\s[^>]*>/g, '') + bare).matchAll(/https?:\/\/[^\s"'`)<]+/g)].map(m => m[0]).filter(u => !u.startsWith('http://www.w3.org/')); for (const u of far) lost.push(`asks ${u}`);
  line(ids.length > 20 && asked.length > 5 && !lost.length, `1 the page has its ${ids.length} elements and its ${asked.length} files, and asks nothing of another host${and(lost)}`);
  const wrong = [], own = path.join(here, MODULE), pin = path.join(repo, 'engine/kernel', MODULE), pins = path.join(repo, 'engine/kernel/pins8a.sha256'); let bytes = null;
  if (!fs.existsSync(own)) wrong.push('the page has no module'); else { bytes = fs.readFileSync(own); if (!fs.existsSync(pin) || !bytes.equals(fs.readFileSync(pin))) wrong.push(`it is not engine/kernel/${MODULE}`); if (!fs.readFileSync(pins, 'utf8').includes(`${sha(bytes)}  ${MODULE}`)) wrong.push('its digest is not in pins8a.sha256'); }
  const mod = new WebAssembly.Module(file ? fs.readFileSync(file) : bytes || new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0])), has = new Set(WebAssembly.Module.exports(mod).map(e => e.name)), calls = [...new Set([...bare.matchAll(/\b(?:k|kernel)\.(w_\w+)\(/g)].map(m => m[1]))];
  if (WebAssembly.Module.imports(mod).length) wrong.push('it asks something of its host'); for (const c of calls) if (!has.has(c)) wrong.push(`no export ${c}`);
  line(calls.length > 20 && !wrong.length, `2 the module is engine/kernel/${MODULE} as pinned${bytes ? `, ${bytes.length} bytes, ${sha(bytes).slice(0, 16)}` : ''}, and has the ${calls.length} calls the page makes${and(wrong)}`);
}

// ---- 3
/// Volume, middle, turning, skin and the radius that holds it, counted over 96 cells a side of a box of three scales.
function measure(parts, n = 96) {
  const gap = (p, x) => { const d = [0, 1, 2].map(i => x[i] - p.a[i]); if (!p.b) return Math.hypot(...d) - p.r; const q = d.map((v, i) => Math.abs(v) - p.b[i] + p.r); return Math.hypot(...q.map(v => Math.max(v, 0))) + Math.min(Math.max(...q), 0) - p.r; };
  const h = 3 / n, c = [0, 0, 0], inside = [], t = [0, 0, 0]; let skin = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) { const x = [i, j, k].map(v => (v + 0.5) * h - 1.5); let g = 1e9; for (const p of parts) g = Math.min(g, gap(p, x)); if (g < 0) { inside.push(x); for (let a = 0; a < 3; a++) c[a] += x[a]; } if (Math.abs(g) < 0.08) skin++; }
  for (let a = 0; a < 3; a++) c[a] /= inside.length; for (const x of inside) { const d = x.map((v, a) => (v - c[a]) ** 2); t[0] += d[1] + d[2]; t[1] += d[0] + d[2]; t[2] += d[0] + d[1]; }
  const hold = Math.max(...parts.map(p => Math.hypot(...p.a.map((v, a) => Math.abs(v - c[a]) + (p.b ? p.b[a] : 0))) + (p.b ? 0 : p.r)));
  return { volume: inside.length * h ** 3, middle: c, turning: t.map(v => v / inside.length), skin: skin * h ** 3 / 0.16, hold };
}
async function stuff() {
  const { SHAPES, MEASURED, MATERIALS, KINDS, WATERS } = await import('./stuff.js'), off = [];
  for (const [name, o] of Object.entries(SHAPES)) { const got = measure(o.parts), kept = MEASURED[name]; for (const k of Object.keys(got)) [got[k]].flat().forEach((v, i) => { if (!(Math.abs(v - [kept?.[k]].flat()[i]) <= 0.5001e-4)) off.push(`${name}'s ${k} is ${v.toFixed(4)}`); }); if (o.parts.length > 8) off.push(`${name} has over 8 parts`); }
  if (Object.keys(SHAPES).length > 13) off.push('over 13 shapes'); for (const t of KINDS) if (!SHAPES[t.shape] || !MATERIALS[t.of]) off.push(`${t.id} has no shape or stuff`);
  line(!off.length, `3a the ${Object.keys(SHAPES).length} shapes' volumes, middles, turnings and skins are what their parts give${and(off)}`);
  const hot = Object.values(MATERIALS).filter(m => !(m.top <= Number(m.why.replace(/,/g, '').match(/\d+/)?.[0]))); line(!hot.length, `3b none of the ${Object.keys(MATERIALS).length} stuffs is thrown hotter than it stands${and(hot.map(m => `${m.name}: ${m.top}, ${m.why}`))}`);
  const cube = path.join(repo, 'docs/water-cube'), reader = new WebAssembly.Module(fs.readFileSync(path.join(cube, 'kernel_s6a.wasm'))), P = 101325, odd = [];
  for (const [key, sheet] of [['real', 'sheet5.bin'], ['own', 'sheet5v.bin']]) {
    const X = new WebAssembly.Instance(reader, {}).exports, bytes = fs.readFileSync(path.join(cube, sheet)); new Uint8Array(X.memory.buffer).set(bytes, X.p_base()); if (X.p_boot(bytes.length) <= 0) throw new Error(`${sheet} did not boot`);
    const both = mode => { if (X.p_lens(P, mode) < 0) throw new Error('no such line'); const s = {}; for (const k of [0, 1]) { const v = X.p_out(8 + k); s[X.p_phase(k)] = { T: X.p_out(0), v, h: X.p_out(11 + k) + P * v }; } return s; }, at = T => { if (X.p_tp(T, P) < 0) throw new Error('no such state'); return { T, h: X.p_tph() }; }, slope = (a, b) => (b.h - a.h) / (b.T - a.T);
    const melt = both(1), boil = both(0), read = { melts: melt[1].T, boils: boil[1].T, ice: slope(at(220), melt[2]), water: slope(melt[1], boil[1]), steam: slope(boil[0], at(500)), melting: melt[1].h - melt[2].h, boiling: boil[0].h - boil[1].h, swell: 1 / (melt[1].v / melt[2].v) };
    for (const k of Object.keys(read)) if (!(Math.abs(WATERS[key][k] / read[k] - 1) < 1e-12)) odd.push(`${key} ${k} is ${read[k]}`);
  }
  line(!odd.length, `3c both waters' eight numbers are what the reader gives off the sheets${and(odd)}`);
}

// ---- 8, 9
/// A die of its own: xorshift32.
const dice = seed => { let r = seed; return (n = 1) => { r ^= r << 13; r ^= r >>> 17; r ^= r << 5; return (r >>> 0) / 4294967296 * n; }; };
async function page() {
  const { open_page } = await import('./browser.mjs'), kernel = file ? path.resolve(file) : path.join(here, MODULE), open = o => open_page({ folder: here, kernel, ...o });
  if (asks(8)) {
    const off = [], is = (ok, what) => { if (!ok) off.push(what); }; let p = await open(); const last = what => p.told.findLast(m => m.do === what), all = what => p.told.filter(m => m.do === what).length; await p.run(1); is(!p.words(), `after a second it says ${p.words()}`);
    const pace = await p.run(2); is(Math.abs(pace - 120) < 4, `${pace} steps in two seconds`); await p.touch('view', 195, 330); is(all('throw') === 1 && last('throw')?.power === 0.2, `a tap throws ${all('throw')} times, at ${last('throw')?.power}`); await p.touch('view', 195, 330, 1300); is(all('throw') === 2 && last('throw').power === 1, `a hold of 1.3 s throws at ${last('throw')?.power}`);
    await p.touch('view', 30, 700, 300, 120, 0); is(all('throw') === 2, 'a finger that moves from empty space throws'); p.$('slow').click(); is((await p.run(1), last('go').slow), 'slow is not slow'); p.$('slow').click();
    p.$('worldList').children.at(-1).click(); await p.run(1); p.$('wave').tell('click'); is(last('wave')?.power === 0.5, `a key on Wave sends ${last('wave')?.power}`); await p.touch('wave', 0, 0, 1300); is(all('wave') === 2 && last('wave').power === 1, `a hold on Wave sends ${last('wave')?.power}`); // a phone gives no click after a hold
    p.gl.lost = true; p.$('view').tell('webglcontextlost'); await p.run(1); p.gl.lost = false; p.$('view').tell('webglcontextrestored'); const d = p.gl.draws; await p.run(0.5); is(!p.words() && p.gl.draws > d + 100, 'graphics that came back are not used'); is(!p.errors.length, p.errors[0]); p.close();
    for (const [why, o, says] of [['no graphics', { graphics: false }, /cannot draw/], ['a program that does not link', { links: t => !/tSum/.test(t) }, /graphics did not start/], ['a module that is not one', { kernel: path.join(here, 'stuff.js') }, /did not load/]]) { p = await open(o); await p.run(1); is(says.test(p.words()) && p.errors.length, `${why}: it says "${p.words()}"`); p.close(); }
    line(!off.length, `8 the page opens, keeps pace, throws at a tap and harder after a hold, takes back its graphics, and says in words what stopped it${and(off)}`);
  }
  if (asks(9)) {
    const die = dice(0x2F6E2B1), one = list => list[Math.floor(die(list.length))], p = await open({ late: () => die() < 0.7 ? die(8) : die(120) }), stuck = []; await p.run(2); let acts = 0;
    const on = id => one(p.$(id).children).click(), DO = [() => p.$('again').click(), () => p.$('again').click(), () => on('worldList'), () => on('waterIs'), () => on('gravityIs'), () => on('airIs'), () => on('soundIs'), () => on('tiles'), () => on('tools'), () => on('sizes'), () => p.$('five').click(), () => p.$('slow').click(), () => p.touch('wave', 0, 0, die(900)),
      () => { p.$('heat').value = die(100); p.$('heat').tell('input'); p.$('heat').tell('change'); }, () => p.touch('view', die(390), die(650), die(700)), () => p.touch('view', die(390), die(650), die(700), die(200) - 100, die(200) - 100), () => { p.document.hidden = !p.document.hidden; p.document.tell('visibilitychange'); }, () => p.window.tell('resize'), () => p.$('view').tell('keydown', { key: one(['ArrowLeft', 'ArrowUp', '+', '-', ' ', 'Tab']) }),
      () => { const v = p.$('view'), at = (k, id, x) => v.tell(k, { pointerId: id, clientX: x, clientY: 300 }); at('pointerdown', 1, 100); at('pointerdown', 2, 200); at('pointermove', 2, 100 + die(250)); at('pointerup', 1, 100); at(die() < 0.5 ? 'pointerup' : 'pointercancel', 2, 200); }];
    for (let i = 0; i < 40 && !stuck.length; i++) { for (let k = 0; k < 10; k++) { acts++; await one(DO)(); for (let j = die(5); j > 0; j--) await p.tick(); } p.document.hidden = false; await p.run(0.5); const n = await p.run(1); if (n < 20 || p.words() || p.errors.length) stuck.push(`after ${acts} acts: ${n} steps in a second, ${p.words() || 'no word'}, ${p.errors[0] || 'no error'}`); }
    p.close(); line(!stuck.length && acts === 400, `9 ${acts} acts of a die on the page's own buttons, with late messages: the water runs on after them${and(stuck)}`);
  }
  if (asks(10)) {
    const off = [], is = (ok, what) => { if (!ok) off.push(what); }, two = (p, k, a, b, dx = 0) => { for (const [id, x] of [[1, a], [2, b]]) p.$('view').tell(k, { pointerId: id, clientX: x + dx, clientY: 300 }); }, last = (p, ...what) => p.told.findLast(m => what.includes(m.do)), count = (p, what) => p.told.filter(m => m.do === what).length; let p;
    for (const [hz, work] of [[30, 1], [30, 8], [75, 5], [120, 5], [144, 5]]) { p = await open({ late: () => 1, work }); await p.run(1, hz); const rate = await p.run(9, hz) / 9, dots = p.$('view').width; is(Math.abs(rate - 60) < 1, `${rate.toFixed(1)} steps a second on a screen of ${hz}`); is(dots === 390, `a screen of ${hz} is left with ${dots} dots of 390`); is(!p.blank, `${p.blank} empty pictures on a screen of ${hz}`); p.close(); }
    p = await open({ saved: { world: 'pool' } }); await p.run(1); const all = p.$('view').width; await p.run(3, 30); const few = p.$('view').width; await p.run(30); is(few < all * 0.7 && p.$('view').width === all, `a slow spell leaves ${few} dots of ${all}, and half a minute later there are ${p.$('view').width}`);
    { const v = p.$('view'), n = [p.pictures]; await p.run(0.5, 120); n.push(p.pictures); v.tell('pointerdown', { clientX: 20, clientY: 640 }); for (let i = 1; i <= 60; i++) { v.tell('pointermove', { clientX: 20 + 2 * i, clientY: 640 }); await p.tick(1000 / 120); } n.push(p.pictures); v.tell('pointerup', { clientX: 140, clientY: 640 }); const [still, turns] = [n[1] - n[0], n[2] - n[1]]; is(still < 36 && turns > 55, `a screen of 120 gets ${still} pictures in half a second of rest and ${turns} while the view turns`); is(!p.blank, `${p.blank} empty pictures when the dots change`); p.close(); }
    p = await open({ saved: { world: 'pool' }, late: () => 25 }); await p.run(1); p.$('tools').children[1].click(); two(p, 'pointerdown', 100, 200); await p.run(0.1); two(p, 'pointermove', 100, 200, 20); two(p, 'pointerup', 120, 220); await p.run(0.2); is(last(p, 'press', 'release').do === 'release', 'two fingers leave the torch burning');
    p.$('view').tell('keydown', { key: ' ' }); await p.run(0.2); const lit = last(p, 'press', 'release').do; p.$('view').tell('keyup', { key: ' ' }); is(lit === 'press' && last(p, 'press', 'release').do === 'release', 'the space bar does not hold the torch');
    const tiles = p.$('tiles').children; tiles[2].click(); tiles[2].focus(); p.$('tiles').tell('keydown', { key: 'ArrowRight' }); is(tiles[3].getAttribute('aria-checked') === 'true' && document.activeElement === tiles[3], 'an arrow key does not pick the next thing');
    let duck = null; for (let y = 240; y < 600 && !duck; y += 30) for (let x = 45; x < 390 && !duck; x += 30) { const v = p.$('view'); v.tell('pointerdown', { clientX: x, clientY: y }); await p.run(0.08); v.tell('pointercancel', { clientX: x, clientY: y }); if (p.said.at(-1).what === 'loose') duck = [x, y]; }
    is(duck, 'no finger finds a thing in the pool'); if (duck) { const n = count(p, 'press'); await p.touch('view', ...duck, 110, 70, -50); is(count(p, 'press') === n + 1 && last(p, 'press').tool === 'throw', 'a quick drag from a thing does not take hold of it'); await p.run(0.1); is(last(p, 'press', 'release').do === 'release', 'it is never let go'); }
    const [torch, other] = [p.$('tools').children[1], p.$('tiles').children[3]]; torch.click(); is(torch.getAttribute('aria-checked') === 'true' && other.getAttribute('aria-checked') === 'false', 'a tool that is chosen is not marked'); torch.click(); is(torch.getAttribute('aria-checked') === 'false' && other.getAttribute('aria-checked') === 'true', 'a second tap does not put the tool away');
    const worlds = count(p, 'world'); p.$('worldList').children[2].click(); p.$('waterIs').children[0].click(); is(count(p, 'world') === worlds, 'the world that is chosen already starts over');
    const near = async () => { await p.run(0.1); p.$('view').tell('pointerdown', { clientX: 195, clientY: 200 }); p.$('view').tell('pointercancel', {}); await p.tick(); const [x, y, z] = last(p, 'probe').o.map((v, a) => v - [25, 20, 8][a]); return { far: Math.hypot(x, y, z), round: Math.atan2(y, x) }; }, plain = [], by = []; for (let i = 0; i < 2; i++) { plain.push(await near()); p.turn(); } await p.touch('view', 20, 640, 200, 90, 0); await p.run(2); for (let i = 0; i < 3; i++) { const d = await near(), was = plain[i % 2]; is(Math.abs(d.far - was.far) < 1, `turned ${i} times after a swipe, the eye is ${d.far.toFixed(0)} cells off and not ${was.far.toFixed(0)}`); by.push(Math.sin(d.round - was.round)); p.turn(); } p.turn(); is(by.every(b => Math.abs(b) > 0.3 && Math.abs(b - by[0]) < 0.01), `a swipe turns the view by ${by.map(b => b.toFixed(2)).join(', ')} as the phone goes over and back`);
    is(!p.errors.length, p.errors[0]); p.close(); for (const saved of [[], 5, { done: 7, seen: [1], world: 'nowhere', water: 4 }, { done: { planet: { a: 1 }, pool: 'steam' } }]) { p = await open({ saved }); await p.run(0.5); is(!p.words() && !p.errors.length, `with ${JSON.stringify(saved)} on its shelf it says ${p.words()} ${p.errors[0] || ''}`); p.close(); }
    { const { WORLDS } = await import('./worlds.js'), two = WORLDS[1].dares.slice(0, 2), were = two.map(d => d.test); two.forEach(d => { d.test = () => 1; }); p = await open({ saved: { world: WORLDS[1].id } }); await p.run(1); two.forEach((d, i) => { d.test = were[i]; }); is(two.every(d => p.saved().done[WORLDS[1].id].includes(d.id)) && p.$('toast').children.length === 2, 'of two dares met at once one is not told'); p.close(); }
    for (const alone of [false, true]) { p = await open({ saved: { world: 'pool' }, leans: true, alone }); await p.run(0.5); is(p.$('tilt').hidden === !alone, alone ? 'a phone that says how it is held gets no switch for it' : 'a page in a frame has a switch that does nothing'); if (alone) { const held = async (beta, gamma) => { p.window.tell('deviceorientation', { beta, gamma }); await p.run(0.1); return last(p, 'weigh'); }; p.$('tiltIs').children[1].click(); await p.run(0.1); await held(50, 0); const w = await held(50, 20), at = () => count(p, 'weigh'); is(w && Math.hypot(w.x, w.y) > 0.08 && w.x * Math.cos(1.18) + w.y * Math.sin(1.18) > 0.08, 'a lean to the right does not lean the way down'); const far = await held(110, 75); is(Math.hypot(far.x, far.y) < 0.101, `a phone laid aslant leans the pull by ${Math.hypot(far.x, far.y).toFixed(2)}`); const n = at(); p.$('tiltIs').children[0].click(); await held(50, -20); is(at() === n + 1 && !last(p, 'weigh').x, 'it goes on when it is switched off'); } p.close(); }
    for (const early of [false, true]) { p = await open({ saved: { world: 'planet' }, work: 20 }); await p.run(0.3); if (early) { p.$('tools').children[0].click(); await p.touch('view', 195, 400, 300); } await p.run(3); const n = p.said.filter(m => m.world).length; is(n === (early ? 1 : 2), early ? 'what was drawn on a slow phone is wiped' : 'a slow phone keeps every drop'); p.close(); }
    line(!off.length, `10 sixty steps a second on every screen, and fingers, keys, a turned phone and an odd shelf do what they should${and(off)}`);
  }
}

// ---- 4, 5, 6, 7, 11, 12, 13
async function world(id) {
  const { WORLDS } = await import('./worlds.js'), { TRAY, SIZES, MATERIALS } = await import('./stuff.js'), { open, play } = await import('./players.mjs'), w = WORLDS.find(w => w.id === id), side = await open(file || path.join(here, MODULE)), wrong = [], F = v => Number.isFinite(v), owed = () => Number(side.k.w_owed());
  const stand = () => { side.begin(id); for (let i = 0; i < 60; i++) side.step(); };
  const { at, turn, tilt } = w.view, eye = [Math.cos(tilt) * Math.sin(turn[1]), -Math.cos(tilt) * Math.cos(turn[1]), Math.sin(tilt)].map((b, a) => at[a] + 60 * b), way = x => { const d = x.map((v, a) => v - eye[a]), l = Math.hypot(...d); return d.map(v => v / l); };
  if (asks(4)) for (const water of ['real', 'own']) for (const fine of [1, 0]) {
    let laid = 0; const say = `${water} water at ${fine ? w.parcels : 4} a cell:`, k = side.k, given = k.w_thing; side.begin(id, fine, water); laid = side.begun; const things = side.things.size, tops = side.tops.map((_, i) => side.top(i));
    if (laid < 2000 || laid > 62000) wrong.push(`${say} ${laid} parcels`); if (side.things.size !== [...side.things.values()].filter(t => t.own).length) wrong.push(`${say} a thing was refused`); for (const s of side.tops) if (!(side.piece(s.label) > 60)) wrong.push(`${say} a sculpture has no ice`);
    for (let i = 0; i < 60; i++) side.step(); const lost = Number(side.books[6]) + Number(side.books[8]);
    if (lost || side.things.size !== things) wrong.push(`${say} ${lost} parcels and ${things - side.things.size} things gone in a second`); if (side.blows) wrong.push(`${say} it breaks by itself`); if (owed()) wrong.push(`${say} heat owed ${owed()}`);
    side.tops.forEach((_, i) => { if (Math.abs(side.top(i) - tops[i]) > 1) wrong.push(`${say} ice ${i} went from ${tops[i].toFixed(1)} to ${side.top(i).toFixed(1)}`); }); for (const t of side.things.values()) if (!(t.speed < 40) || !t.p.every(F)) wrong.push(`${say} ${t.kind.id} is off at ${t.speed.toFixed(1)}`);
    if (side.done.size) wrong.push(`${say} ${[...side.done]} met by waiting`);
  }
  if (asks(4)) line(!wrong.length && w.still.length <= 16, `4 ${id}: laid whole with ${side.things.size} things and ${w.still.length} still solids, both waters, quick phone and slow, and it stands for a second${and(wrong)}`);
  const met = [], not = []; if (asks(5)) for (const d of w.dares) { const q = play(side, d.id); (q.won && !q.owed ? met : not).push(`${d.id} ${q.won ? `in ${q.seconds.toFixed(1)} s` : `${(100 * q.came).toFixed(0)}% of it`}${q.owed ? `, heat owed ${q.owed}` : ''}`); }
  if (asks(5)) line(!not.length && met.length === w.dares.length, `5 ${id}: ${met.length} of ${w.dares.length} dares met by hand: ${met.join(', ')}${and(not)}`);
  if (asks(13)) {
    const see = () => { const cell = new Map(), [nx, ny] = side.grid, n = side.k.w_num(0); let most = 0, z = 0, wet = 0; for (let i = 0; i < n; i++) if (side.pk[i] === 1) { const [a, b, c] = [0, 1, 2].map(k => side.px[4 * i + k] | 0), q = a + nx * (b + ny * c), here = (cell.get(q) || 0) + 1; cell.set(q, here); most = Math.max(most, here); z += side.px[4 * i + 2]; wet++; } return { n, most, high: wet ? z / wet : 0 }; };
    stand(); const was = see(); for (let i = 0; i < 1200; i++) side.step(); const now = see(), moved = now.high - was.high; line(now.n === was.n && Math.abs(moved) < 0.1 && now.most <= 2.5 * side.parcels, `13 ${id}: nobody touches it for twenty seconds: ${now.n - was.n} parcels more or less, the water's middle ${moved.toFixed(2)} cells from where it was, at most ${now.most} parcels in a cell where ${side.parcels} belong`);
  }
  if (asks(7)) { // with a wave under way, where places are crowded
    stand(); side.wave(1); for (let i = 0; i < 40; i++) side.step(); const out = new Uint16Array(4 * 98304), n = side.parcels_into(out), raw = side.eyes, [nx, ny] = side.grid, there = new Map(), odd = []; let deep = 0, crowded = 0;
    const cell = i => [0, 1, 2].map(a => raw[4 * i + a] >> 9), key = (c, ice) => (c[0] + nx * (c[1] + ny * c[2])) * 2 + ice, ice = i => raw[4 * i + 3] & 1, steam = i => (raw[4 * i + 3] & 3) === 2; for (let i = 0; i < n; i++) if (!steam(i)) { const q = key(cell(i), ice(i)); there.set(q, (there.get(q) || 0) + 1); }
    const full = (c, kind) => (!w.open && c[2] < 2) || (there.get(key(c, kind)) || 0) >= side.parcels / 2, near = [[0, 0, 0], ...[0, 1, 2].flatMap(a => [-2, -1, 1, 2].map(d => [0, 1, 2].map(b => a === b ? d : 0)))];
    for (let i = 0; i < n && odd.length < 3; i++) { const b = raw[4 * i + 3], c = cell(i), due = !steam(i) && near.every(d => full(c.map((v, a) => v + d[a]), ice(i))), want = due ? b | 0xf000 : b >= 0xf000 ? b - 0x1000 : b; deep += due; crowded += !due && b >= 0xf000; if (out[4 * i + 3] !== want || [0, 1, 2].some(a => out[4 * i + a] !== raw[4 * i + a])) odd.push(`parcel ${i} at ${c} is told as ${out[4 * i + 3] >> 12}, and ${want >> 12} is due`); }
    line(!odd.length && deep > n / 20, `7 ${id}: the picture is told right which ${deep} of ${n} parcels lie deep, and ${crowded} crowded ones that do not${and(odd)}`);
  }
  if (asks(11)) {
    const off = [], d = way(at); stand();
    const there = side.pick(eye, d), up = side.inside(eye, d)[0] + 3; side.k.w_put(1, 0, ...eye.map((v, a) => v + d[a] * up), 0, 0, 0, 290); side.step(); const now = side.pick(eye, d); if (there.what === 'none' || up > there.t - 3) off.push(`nothing to point at: ${there.what}`); if (now.what !== there.what || Math.abs(now.t - there.t) > 1) off.push(`a drop ${up.toFixed(0)} cells off is pointed at, and not the ${there.what} at ${there.t.toFixed(0)}`);
    const round = w.open ? [3, 5, 9].map(gap => { stand(); side.throw(eye, way(at.map((v, a) => v + [Math.cos(turn[1]), Math.sin(turn[1]), 0][a] * (w.pull.radius + gap))), 'nickel', { size: 1, power: 0.2 }); for (let i = 0; i < 800 && !side.done.has('orbit'); i++) side.step(); if (!side.done.has('orbit')) off.push(`a tap ${gap} cells past the edge does not go round`); return gap; }) : [], more = round.length ? [`taps ${round.join(', ')} cells past the edge go round`] : [];
    if (id === 'pool') { more.push('the wand stays with a ball under water when ice covers it'); stand(); for (const t of [...side.things.values()]) if (t.b !== side.wall) side.lose(t.b); side.throw(eye, way([32, 14, 3]), 'granite', { size: 0, power: 0.05 }); for (let i = 0; i < 200; i++) side.step(); const ball = [...side.things.values()].find(t => t.kind.id === 'granite'); side.press(eye, way(ball.p), 'wand'); for (let i = 0; i < 12; i++) { side.move(eye, way(ball.p)); side.step(); } const z = side.tool.x[2]; side.release(); if (z > ball.p[2] + 4) off.push(`the wand is at a height of ${z.toFixed(1)}, and the ball at ${ball.p[2].toFixed(1)}`); }
    side.tops.slice(-1).forEach(() => { const k = side.tops.length - 1, s = side.tops[k], mid = [0, 1, 2].map(a => s.at.reduce((m, p) => m + p[a], 0) / s.at.length), far = [mid[0] > w.grid[0] / 2 ? 8 : w.grid[0] - 8, mid[1] > w.grid[1] / 2 ? 6 : w.grid[1] - 6, 12]; more.push('only what is thrown at the ice spoils a dare about it'); for (const [x, due] of [[far, false], [mid, true]]) { stand(); side.throw(eye, way(x), 'nickel', { size: 0, power: 0.3 }); for (let i = 0; i < 50; i++) side.step(); if (side.struck(k) !== due) off.push(due ? 'a ball thrown at the ice is not noticed' : 'a ball thrown elsewhere spoils it'); } });
    line(!off.length, `11 ${id}: a finger points past a drop in the air${more.map(m => `, ${m}`).join('')}${and(off)}`);
  }
  if (asks(12)) {
    const off = [], is = (ok, what) => { if (!ok) off.push(what); }, go = (n, each, dt) => { for (let i = 0; i < n; i++) { each?.(i); side.step(dt); } }, of = id => [...side.things.values()].findLast(t => t.kind.id === id), ice = () => side.k.w_num(8);
    const does = {
      planet: ['a ball held over the sea by a hand that trembles stays there', () => { for (const id of ['granite', 'gold']) { stand(); const out = at.map((v, a) => v + 0.2 * (eye[a] - v)), b = side.thing(id, out.map((v, a) => v + (a === 2 ? -3 : 0))), high = []; side.press(eye, way(side.things.get(b).p), 'throw'); go(300, i => { if (i % 7 === 0) side.move(eye, way(at.map((v, a) => v + [-2, 0, -3][a] + 0.05 * Math.sin(i + 2 * a)))); if (i > 60) high.push(Math.hypot(...side.things.get(b).p.map((v, a) => v - at[a]))); }); side.release(); const hops = Math.max(...high) - Math.min(...high); is(hops < 3, `${id} hops by ${hops.toFixed(1)} cells`); } }],
      garden: ['a torch held still burns on, and the nose comes off the snowman', () => { stand(); const n = ice(); side.press(eye, way([12.5, 22, 8.6]), 'torch'); go(180); side.release(); is(n - ice() > 1000, `the torch melts ${n - ice()} parcels in 3 s`); stand(); const c = of('carrot'), p = c.p.slice(); is(side.press(eye, way(p), 'throw') === 'grab' && side.grab.b === c.b, 'no finger finds the nose'); side.move(eye, way([p[0] + 8, p[1] - 3, p[2] - 8])); go(90); side.release(); const d = Math.hypot(...c.p.map((v, a) => v - p[a])); is(d > 5, `the nose moves ${d.toFixed(1)} cells`); }],
      pool: ['the tap gives as much in slow motion, a torch leaves plastic whole, a boat on the floor is not afloat, and a tap beside the pool throws in', () => {
        const tap = dt => { stand(); side.press(eye, way([24, 30, 11]), 'tap'); go(Math.round(1 / dt), null, dt); side.release(); return side.poured; }, [a, b] = [1 / 60, 1 / 240].map(tap); is(a > 500 && Math.abs(b / a - 1) < 0.03, `the tap gives ${a} parcels in a second, and ${b} in slow motion`);
        stand(); const duck = of('duck'); side.press(eye, way(duck.p), 'torch'); go(180, () => side.move(eye, way(duck.p))); side.release(); is(duck.T > 340 && duck.T < 364, `the duck is at ${duck.T.toFixed(0)} K`);
        stand(); const boat = of('boat'); for (let i = 0; i < 5; i++) { side.thing('gold', boat.p.map((v, a) => v + [[-1, 0, 6], [1, 0, 6], [0, 0, 8], [-1, 0, 10], [1, 0, 10]][i][a])); go(6); } go(360); is(boat.p[2] < 6 && side.aboard('boat') === 0 && !side.done.has('load'), `a boat at a height of ${boat.p[2].toFixed(1)} counts ${side.aboard('boat')}`);
        stand(); const d = way([at[0] + 20 * Math.sin(turn[1]) + 26 * Math.cos(turn[1]), at[1] - 20 * Math.cos(turn[1]) + 26 * Math.sin(turn[1]), -6]), n = side.things.size; is(!side.inside(eye, d), 'that place is not beside the pool'); side.throw(eye, d, 'cork'); go(60); is(side.things.size === n + 1, 'a tap beside the pool throws nothing'); }],
      breaker: ['waves that are asked for at once come one after another, a duck laid on the sand has not surfed, a throw at the front of the beach starts over the sand, and the sea is filled up with water', () => {
        stand(); let out = 0, home = true; go(660, i => { if (i % 120 === 0) side.wave(0); const x = side.F[96 * side.wall] - side.home; if (x < 0.5) home = true; else if (x > 10 && home) { home = false; out++; } }); is(out === 3, `${out} full waves in 11 s of taps`);
        stand(); side.thing('duck', [91, 6, 20], [0, 0, 0], { size: 0.8 }); go(240); const d = of('duck'); is(d.p[0] > 76 && d.wet < 0.1 && d.speed < 3, `the duck lies at ${d.p[0].toFixed(0)}, ${d.wet.toFixed(2)} wet`); is(!side.done.has('surf'), 'a duck laid on the sand has surfed');
        stand(); side.throw(eye, way([93, 2, 12]), 'granite'); const { x, scale } = side.flying[0], ground = 2 + 8.9 + Math.max(0, x[0] - 76) * 0.36; is(x[0] > 80 && x[2] > ground + scale, `a ball is let go ${(ground - x[2]).toFixed(1)} cells under the sand`);
        stand(); side.air(243); const n = ice(); side.wave(1); go(720); is(ice() < n + 400, `${ice() - n} parcels of ice more after a wave in the cold`); }],
    }[id]; does[1](); line(!off.length, `12 ${id}: ${does[0]}${and(off)}`);
  }
  if (!asks(6)) return;
  const die = dice(0x9E3779B9 ^ id.length), one = list => list[Math.floor(die(list.length))], seen = [], from = () => { const g = w.grid, o = [g[0] / 2 + 80 * (die(2) - 1), -60 + die(30), 20 + die(60)], to = [die(g[0]), die(g[1]), die(g[2] * 0.7)], d = to.map((v, a) => v - o[a]), l = Math.hypot(...d); return [o, d.map(v => v / l)]; };
  stand(); let acts = 0, held = false; const act = () => { acts++; const kind = one(TRAY), o = { size: Math.floor(die(SIZES.length)), heat: 77 + die(MATERIALS[kind.of].top + 196), power: die() }; const [a, d] = from(); if (held && die() < 0.6) { if (die() < 0.4) { side.release(); held = false; } else side.move(a, d); return; }
    const u = die(); if (u < 0.4) side.throw(a, d, kind.id, o); else if (u < 0.75) held = side.press(a, d, one(['throw', 'wand', 'torch', 'tap', 'sponge'])) !== 'free'; else if (u < 0.82) side.wave(die()); else if (u < 0.86) side.hail(kind.id, o); else if (u < 0.93) side.weigh(one([0, 0.2, 1, 1, 2]), die(2) - 1, die(2) - 1); else side.air(180 + die(200)); };
  for (let i = 0; i < 600; i++) { if (i % 5 === 0) act(); side.step(i % 90 < 12 ? 1 / 240 : 1 / 60); if (i % 20 === 19) { const n = side.look(), list = side.things_list(), news = side.news(); if (owed()) { seen.push(`step ${i}: heat owed ${owed()}`); break; } if (![...list].every(F) || ![news.fastest, news.white, news.n, news.wall, ...Object.values(news.dares)].every(F)) { seen.push(`step ${i}: a number that is not one`); break; } if (n > 98304 || side.things.size > 24) { seen.push(`step ${i}: ${n} parcels, ${side.things.size} things`); break; } } }
  line(!seen.length && acts > 100, `6 ${id}: ${acts} acts of a die in 600 steps, ${side.thrown} thrown, ${side.blows} blows, ${side.k.w_num(0)} parcels at the end, no heat owed${and(seen)}`);
}

// ---- the faults put in to see a line turn red
const PLANTS = [
  { name: 'an element is gone', file: 'index.html', from: 'id="hint"', to: 'id="hints"', part: 'files', line: '1' },
  { name: 'a byte of the module is another', file: MODULE, byte: 0.5, part: 'files', line: '2' },
  { name: 'a call the module has not', file: 'side.js', from: 'k.w_step(dt)', to: 'k.w_steps(dt)', part: 'files', line: '2' },
  { name: 'a duck with a longer beak', file: 'stuff.js', from: '{ a: [0.8, 0, 0.56], b: [0.2, 0.16, 0.08], r: 0.07, paint: 1 }', to: '{ a: [0.9, 0, 0.56], b: [0.3, 0.16, 0.08], r: 0.07, paint: 1 }', part: 'stuff', line: '3a' },
  { name: 'nickel thrown when it has melted', file: 'stuff.js', from: 'top: 1400', to: 'top: 1500', part: 'stuff', line: '3b' },
  { name: 'the last digit of a heat', file: 'stuff.js', from: 'melting: 333426.192368649', to: 'melting: 333426.193368649', part: 'stuff', line: '3c' },
  { name: 'the sea is filled up though nothing is gone', file: 'side.js', from: 'k.w_num(0) < this.begun - 40', to: 'k.w_num(0) < this.begun + 4000', part: 'breaker', line: '13' },
  { name: 'nothing keeps the water its room', file: 'side.js', from: 'this.k.w_law(law[k], v); }', to: 'this.k.w_law(law[k], v); this.k.w_law(4, 0); }', part: 'pool', line: '13' },
  { name: 'a still solid too many', file: 'worlds.js', from: 'Array.from({ length: 6 }, (_, i) => { const x = X0 + RAMP * i / 6, h = (DEEP - SHELF) * (i + 0.5) / 6;', to: 'Array.from({ length: 14 }, (_, i) => { const x = X0 + RAMP * i / 14, h = (DEEP - SHELF) * (i + 0.5) / 14;', part: 'breaker', line: '4' },
  { name: 'the tower stands on nothing', file: 'worlds.js', from: ', box(86, 15.8, 13.6, 2.9, 3.1, 1.5, 0.5)]', to: ']', part: 'breaker', line: '4' },
  { name: 'the wall gives small waves only', file: 'side.js', from: 'v = w.stroke / w.time * 2', to: 'v = w.stroke / w.time * 0.2', part: 'breaker', line: '5' },
  { name: 'the wand does not cool', file: 'side.js', from: '2.9, -6e6, 235, 235', to: '2.9, 0, 235, 235', part: 'pool', line: '5' },
  { name: 'the hand lets go at once', file: 'side.js', from: 'pull_hand() {\n', to: 'pull_hand() { this.grab = null;\n', part: 'pool', line: '5' },
  { name: 'a hot ball has no heat', file: 'side.js', from: 'k.w_heat(b, f.perKelvin, heat, f.toAir); if (up)', to: 'k.w_heat(b, f.perKelvin * 1e-3, heat, f.toAir); if (up)', part: 'garden', line: '5' },
  { name: 'a thing is lost and still asked for', file: 'side.js', from: 'this.k.w_lose(b); this.things.delete(b);', to: 'this.k.w_lose(b);', part: 'planet', line: '6' },
  { name: 'a crowded place is taken for a deep one', file: 'side.js', from: 'if (out[i + 3] >= 0xf000) out[i + 3] -= 0x1000; ', to: '', part: 'pool', line: '7' },
  { name: 'a drop in the air is pointed at', file: 'side.js', from: 'else if (h < wet.t && !lone(i)) wet.t = h;', to: 'else if (h < wet.t) wet.t = h;', part: 'garden', line: '11' },
  { name: 'a ball is let go before it is beside the planet', file: 'side.js', from: 'past ? near : Math.max(6, near - 30)', to: 'past ? near - 4 : Math.max(6, near - 30)', part: 'planet', line: '11' },
  { name: 'the wand loses a ball once ice covers it', file: 'side.js', from: " && !(deep && best.what === 'ice')", to: '', part: 'pool', line: '11' },
  { name: 'what is let go over the boat goes where the finger points', file: 'side.js', from: 'to = add(this.aim(h, l), up,', to: 'to = add(h.x, up,', part: 'pool', line: '5' },
  { name: 'a ball thrown elsewhere spoils the arch', file: 'side.js', from: 'if (!o || (o.own && !o.grabbed) || (a < ICE0 && b < ICE0)) continue; this.tops.forEach(s => { if (!s.struck && this.near_top(s, this.hits[q], this.hits[q + 1])) s.struck = true; });', to: 'if (o) this.tops.forEach(s => { s.struck = true; });', part: 'garden', line: '11' },
  { name: 'one of two dares that are met at once is not told', file: 'side.js', from: 'done: [...this.done],', to: 'done: [...this.done].slice(-1),', part: 'page', line: '10' },
  { name: 'a lean of the phone does not lean the way down', file: 'game.js', from: "g: gravity, x: x * c - y * s, y: x * s + y * c });", to: 'g: gravity });', part: 'page', line: '10' },
  { name: 'a hand that trembles makes its ball hop', file: 'side.js', from: 'if (!g.d || dot(d, g.d) < 1 - 8e-6) {', to: '{', part: 'planet', line: '12' },
  { name: 'a held ball looks for its place at every step', file: 'side.js', from: " if (h.what !== 'thing') g.to = to;", to: '', part: 'planet', line: '12' },
  { name: 'a torch burns on where the ice has gone', file: 'side.js', from: 'if (t.age % 3 === 0) this.move(this.ray.o, this.ray.d);', to: '', part: 'garden', line: '12' },
  { name: 'what is stuck in ice stays there', file: 'side.js', from: 'if (root !== g.b && this.I[q + 57]) k.w_drive(g.b, 0, 0, 0, 0, 0, 0, 0);', to: '', part: 'garden', line: '12' },
  { name: 'the tap gives four times the water in slow motion', file: 'side.js', from: 'Math.round(this.parcels * 9 * this.dt / STEP)', to: 'this.parcels * 9', part: 'pool', line: '12' },
  { name: 'a torch heats plastic red hot', file: 'side.js', from: 'MATERIALS[t.kind.of].top + 273', to: '1700', part: 'pool', line: '12' },
  { name: 'a boat on the floor counts as afloat', file: 'side.js', from: ' || t.p[2] < 2 + 0.8 * t.scale) continue;', to: ') continue;', part: 'pool', line: '12' },
  { name: 'a tap beside the pool throws nothing', file: 'side.js', from: 'if (!hit) from[2] = this.grid[2] - 8;', to: 'if (!hit) return -1;', part: 'pool', line: '12' },
  { name: 'a wave starts from where the wall stands', file: 'side.js', from: 'w = this.waves[0]?.t > 0 || x < this.home + 0.5 ? this.waves[0] : null;', to: 'w = this.waves[0];', part: 'breaker', line: '12' },
  { name: 'a duck laid on the sand has surfed', file: 'worlds.js', from: ' && t.rode && ', to: ' && ', part: 'breaker', line: '12' },
  { name: 'a ball is let go under the sand', file: 'side.js', from: 'if (i > 0) from[2] = Math.max(', to: 'if (i > 99) from[2] = Math.max(', part: 'breaker', line: '12' },
  { name: 'the sea is filled up with ice', file: 'side.js', from: 'Math.max(this.outside, 280)', to: 'this.outside', part: 'breaker', line: '12' },
  { name: 'what was drawn on a slow phone is wiped', file: 'side-worker.js', from: 'if (!begun) build(side.world.id);', to: 'build(side.world.id);', part: 'page', line: '10' },
  { name: 'a hold on Wave is not heard', file: 'game.js', from: "waver.addEventListener('pointerup', ", to: "waver.addEventListener('pointerdone', ", part: 'page', line: '8' },
  { name: 'graphics that refuse are not told', file: 'game.js', from: "draw = null; broken('The graphics did not start. Load the page again.', e); } }\nfunction brush", to: "draw = null; } }\nfunction brush", part: 'page', line: '8' },
  { name: 'a picture that is never drawn keeps its buffer', file: 'game.js', from: 'if (state?.buffer) spare.push(state.buffer); state = null;', to: 'state = null;', part: 'page', line: '9' },
  { name: 'time that is owed is thrown away', file: 'game.js', from: 'owed -= steps;', to: 'owed = Math.max(0, owed - steps);', part: 'page', line: '10' },
  { name: 'a second finger does not let go of the tool', file: 'game.js', from: "if (one.mode !== 'wait') tell({ do: 'release' });", to: "if (one.mode === 'tool' || one.mode === 'grab') tell({ do: 'release' });", part: 'page', line: '10' },
  { name: 'a quick drag does not wait to hear what it began on', file: 'game.js', from: 'f.far = true; ring.hidden = true; decide(f); }', to: "ring.hidden = true; decide(f); if (f.mode === 'wait') f.mode = 'view'; }", part: 'page', line: '10' },
  { name: 'the view is empty for a moment when its size changes', file: 'game.js', from: 'refit = true; calm = 0; }', to: 'fit(); calm = 0; }', part: 'page', line: '10' },
  { name: 'a phone that saves its battery keeps a coarse picture', file: 'game.js', from: '{ dots(1); helps = -1; }', to: 'helps = -1;', part: 'page', line: '10' },
  { name: 'what a slow spell took from the picture never comes back', file: 'game.js', from: '{ dots(sharp / 0.84); tried = true; }', to: 'tried = true;', part: 'page', line: '10' },
  { name: 'a phone that is turned forgets how far the player had turned the view', file: 'game.js', from: 'const by = cam.turn - fitted.turn,', to: 'const by = 0,', part: 'page', line: '10' },
  { name: 'a view that turns gets every second picture only', file: 'game.js', from: 'if (state.fresh || turned || ', to: 'if (state.fresh || ', part: 'page', line: '10' },
  { name: 'a phone laid aslant empties the pool', file: 'game.js', from: 'Math.min(1, 0.1 / ', to: 'Math.min(1, 1 / ', part: 'page', line: '10' },
];
async function plants() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'water-game-')), spare = [...PLANTS.entries()]; let missed = 0;
  const run = async ([i, p]) => {
    const dir = path.join(root, String(i), 'docs/water-game'); fs.cpSync(here, dir, { recursive: true }); const f = path.join(dir, p.file); if (!fs.existsSync(f)) { console.log(`FAIL  ${p.name}: there is no ${p.file}`); missed++; return; }
    if (p.byte) { const b = fs.readFileSync(f); b[Math.floor(b.length * p.byte)] ^= 1; fs.writeFileSync(f, b); } else { const s = fs.readFileSync(f, 'utf8'); if (s.split(p.from).length !== 2) { console.log(`FAIL  ${p.name}: its place in ${p.file} is not there once`); missed++; return; } fs.writeFileSync(f, s.replace(p.from, () => p.to)); }
    const { code, out } = await child(path.join(dir, 'smoke.mjs'), [p.part, '--line', p.line, '--repo', repo, ...(file ? ['--kernel', path.resolve(file)] : [])]), red = out.split('\n').filter(l => l.startsWith('FAIL')), hit = code !== 0 && (red.some(l => l.startsWith(`FAIL  ${p.line} `)) || (p.throws ?? true) && !red.length);
    console.log(`${hit ? 'ok  ' : 'FAIL'}  ${p.name}: ${red[0]?.slice(6, 170) || out.trim().split('\n').findLast(l => /Error/.test(l))?.slice(0, 160) || 'nothing turned red'}`); if (!hit) missed++;
  };
  await Promise.all(Array.from({ length: lanes }, async () => { while (spare.length) await run(spare.shift()); })); fs.rmSync(root, { recursive: true, force: true });
  console.log(missed ? `water game: ${missed} of ${PLANTS.length} planted faults not caught` : `water game: all ${PLANTS.length} planted faults caught`); process.exit(missed ? 1 : 0);
}

const lanes = Math.max(1, Math.min(4, os.availableParallelism?.() || 1));
const child = (script, rest) => new Promise(done => { const c = spawn(process.execPath, [script, ...rest]); let out = ''; c.stdout.on('data', b => { out += b; }); c.stderr.on('data', b => { out += b; }); c.on('close', code => done({ code, out })); });
const DO = { files, stuff, page, ...Object.fromEntries(NAMES.slice(3).map(n => [n, () => world(n)])) };

if (planted) await plants();
else if (args.length) { for (const n of args) { if (!DO[n]) throw new Error(`no part ${n}: ${NAMES.join(', ')}`); await DO[n](); } process.exit(bad ? 1 : 0); }
else {
  const todo = NAMES.slice(2).reverse().concat(NAMES.slice(0, 2)), said = {}; await Promise.all(Array.from({ length: lanes }, async () => { while (todo.length) { const n = todo.shift(), q = await child(fileURLToPath(import.meta.url), [n, '--repo', repo, ...(file ? ['--kernel', path.resolve(file)] : [])]); said[n] = q; if (q.code) bad++; } }));
  for (const n of NAMES) process.stdout.write(said[n].out); console.log(bad ? `water game: ${bad} part(s) failed` : 'water game: all lines hold'); process.exit(bad ? 1 : 0);
}
