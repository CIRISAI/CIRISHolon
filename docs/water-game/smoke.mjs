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
//          5 each of its dares is met by scripted fingers (players.mjs), and none by waiting.
//          6 six hundred steps of fingers thrown by a die: nothing breaks, no number that is not one, no heat owed.
//          7 the drops that the picture leaves out of its skins are those with two full cells on every side, and no others.
//         11 a finger points past a drop in the air at what lies behind it, and a throw past the planet's edge goes round it.
//         12 what a hand, a tool and a wave do is what the player meant: a ball held still stays, a torch held still burns on,
//            the hardest throw does not fly through ice, what is stuck in ice comes out, waves come one after another and find
//            the sea full, and no dare is met by the wrong thing.
//         13 nobody touches it for twenty seconds, and its water stands as high as before and in no heap.
//         15 it holds the things and the parcels it should; a throw is seen, heard and forgotten in its time; the pull, the
//            hand and the sponge do what they say; and no dare is met by a torch, a splash or a duck that it does not ask for.
// page     8 game.js itself, in a stand-in for a browser (browser.mjs): it opens, keeps the clock's pace, throws at a tap and
//            harder after a hold, turns, takes back graphics that it lost, and says so in words when it cannot go on.
//          9 a die presses all that the page has, with messages that are late by as much as a die says: the water runs on.
//         10 sixty steps a second on screens of 30, 75, 120 and 144 pictures; two fingers let go of a tool; a quick drag takes
//            the duck; what is chosen already is left alone; a turned phone keeps the view; keys; a shelf with something else on it;
//            dares met at once are told at once; a switch for leaning where a phone tells how it is held, and there alone; words
//            for a tool that finds nothing to do; the thing in hand stays in sight; a frame that starts no worker from a file.
//         14 what flies is what the tray shows, and it goes where the finger points; menus open and close; settings, sounds and
//            slow motion arrive; what is kept is kept; the picture gets as many dots as the screen can paint, and no fewer.
// glass   16 a real browser, where there is one, draws every world and has nothing to say on its console.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), option = name => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const file = option('--kernel'), at_repo = option('--repo'), only = option('--line'), asks = n => !only || only.replace(/\D+$/, '') === String(n), planted = args.includes('--plants'), here = path.dirname(fileURLToPath(import.meta.url)), repo = at_repo || path.resolve(here, '../..');
const text = f => fs.readFileSync(path.join(here, f), 'utf8'), sha = b => createHash('sha256').update(b).digest('hex'), NAMES = ['files', 'stuff', 'page', 'glass', 'planet', 'garden', 'pool', 'breaker'], MODULE = 'kernel_s8a.wasm';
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
    p = await open({ saved: { world: 'pool' } }); await p.run(1); const all = p.$('view').width; await p.run(4, 30); const few = p.$('view').width; await p.run(30); is(few < all * 0.7 && p.$('view').width === all, `a slow spell leaves ${few} dots of ${all}, and half a minute later there are ${p.$('view').width}`);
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
    { const { WORLDS } = await import('./worlds.js'), two = WORLDS[1].dares.slice(0, 2), were = two.map(d => d.test); two.forEach(d => { d.test = () => 1; }); p = await open({ saved: { world: WORLDS[1].id } }); await p.run(1); two.forEach((d, i) => { d.test = were[i]; }); is(two.every(d => p.saved().done[WORLDS[1].id].includes(d.id)) && p.$('toast').children.map(c => c.textContent).join() === ['Dares done', ...two.map(d => d.name)].join(), 'of two dares met at once one is not told'); p.close(); }
    for (const alone of [false, true]) { p = await open({ saved: { world: 'pool' }, leans: true, alone }); await p.run(0.5); p.$('more').click(); is(p.$('tilt').hidden === !alone, alone ? 'a phone that says how it is held gets no switch for it' : 'a page in a frame has a switch that does nothing'); if (alone) { const held = async (beta, gamma) => { p.window.tell('deviceorientation', { beta, gamma }); await p.run(0.1); return last(p, 'weigh'); }; p.$('tiltIs').children[1].click(); await p.run(0.1); await held(50, 0); const w = await held(50, 20), at = () => count(p, 'weigh'); is(w && Math.hypot(w.x, w.y) > 0.08 && w.x * Math.cos(1.18) + w.y * Math.sin(1.18) > 0.08, 'a lean to the right does not lean the way down'); const far = await held(110, 75); is(Math.hypot(far.x, far.y) < 0.101, `a phone laid aslant leans the pull by ${Math.hypot(far.x, far.y).toFixed(2)}`); const n = at(); p.$('tiltIs').children[0].click(); await held(50, -20); is(at() === n + 1 && !last(p, 'weigh').x, 'it goes on when it is switched off'); } p.close(); }
    p = await open({ saved: { world: 'pool' }, leans: true, asked: 'denied' }); await p.run(0.5); p.$('more').click(); p.$('tiltIs').children[1].click(); await p.run(0.1); is(!p.$('tiltSays').hidden && p.$('tiltIs').children[0].getAttribute('aria-checked') === 'true', 'a phone that may not lean the water does not say so'); const names = () => p.$('gravityIs').children.map(b => b.textContent).join(); is(names() === 'Moon,Earth,Jupiter', `gravity in the pool is ${names()}`);
    p.$('worldList').children[0].click(); await p.run(0.3); p.$('more').click(); is(p.$('tilt').hidden, 'the planet has a switch that does nothing'); is(!/Earth/.test(names()), "the planet's gravity is called the Earth's"); p.close();
    p = await open({ saved: { world: 'garden' } }); await p.run(0.5); const wand = p.$('tools').children[0], says = () => p.$('hint').textContent, dry = (wand.click(), says()); await p.touch('view', 195, 400, 300); is(/^Melt some ice first/.test(dry) && says() === dry, `with no water in the world the wand says "${dry}", and "${says()}" when it has been used`); p.$('worldList').children[2].click(); await p.run(0.5); p.$('tools').children[0].click(); is(/^Press on the water/.test(says()), `over water the wand says "${says()}"`); await p.touch('view', 195, 400, 300); is(!says(), `a wand that has been used still says "${says()}"`);
    const last_tile = p.$('tiles').children.at(-1); last_tile.click(); p.shown = null; p.$('again').click(); is(p.shown?.what === last_tile && p.shown.how.inline === 'center', 'a world that starts over leaves the thing in hand out of sight'); p.close();
    try { p = await open({ shut: true }); const ran = await p.run(1); is(ran > 30 && !p.words(), `a page shut off from its own address runs ${ran} steps in a second and says "${p.words()}"`); p.close(); } catch (e) { off.push(`a page shut off from its own address stops: ${e.message}`); }
    for (const early of [false, true]) { p = await open({ saved: { world: 'planet' }, work: 20 }); await p.run(0.3); if (early) { p.$('tools').children[0].click(); await p.touch('view', 195, 400, 300); } await p.run(3); const n = p.said.filter(m => m.world).length; is(n === (early ? 1 : 2), early ? 'what was drawn on a slow phone is wiped' : 'a slow phone keeps every drop'); p.close(); }
    line(!off.length, `10 sixty steps a second on every screen, and fingers, keys, a turned phone and an odd shelf do what they should${and(off)}`);
  }
  if (asks(14)) {
    const { WORLDS } = await import('./worlds.js'), { Side, STEP } = await import('./side.js'), off = [], is = (ok, what) => { if (!ok) off.push(what); }, { begin, step } = Side.prototype, laid = [], long = []; Side.prototype.begin = function (...a) { laid.push(a); return begin.apply(this, a); }; Side.prototype.step = function (dt) { long.push(dt); return step.call(this, dt); };
    let p; try { p = await open({ saved: { world: 'pool' }, sounds: true }); const last = what => p.told.findLast(m => m.do === what), say = id => p.$(id).textContent, press = (id, i) => p.$(id).children[i].click(), v = p.$('view'), way = async (x, y) => { v.tell('pointerdown', { clientX: x, clientY: y }); v.tell('pointercancel'); await p.tick(); return last('probe'); }, from = async () => { const { o } = await way(195, 330); return Math.hypot(...o.map((v, a) => v - WORLDS[2].view.at[a])); };
    // what is thrown is what the tray shows, and it goes where the finger points
    await p.run(1); is([...p.$('tools').children, ...p.$('tiles').children].every(b => b.children[0].painted), 'a picture in the tray is blank'); is(!p.ear.made, 'it sounds before a finger has touched it'); is(/Tap/.test(say('hint')), `the first hint is "${say('hint')}"`);
    press('tiles', 1); press('sizes', 2); p.$('heat').value = 80; p.$('heat').tell('input'); is(say('what') === 'Gold ball' && /^1,000/.test(say('hot')), `the tray says ${say('what')}, ${say('hot')}`); await p.touch('view', 195, 330); p.$('five').click(); for (const what of ['throw', 'hail']) { const m = last(what); is(m?.id === 'gold' && m.size === 2 && Math.abs(m.heat - 1273.15) < 1, `a large gold ball of 1,000 degrees flies as ${JSON.stringify(m)}`); }
    await p.run(1.5); is(p.heard.has('splash') && p.ear.notes > 20, `a ball that falls in is heard as ${[...p.heard]}, ${p.ear.notes} notes`); is(p.saved().seen.throw && !/Tap/.test(say('hint')), `the hint after a throw is "${say('hint')}"`);
    const [up, down, left, right] = [await way(195, 200), await way(195, 480), await way(60, 330), await way(330, 330)].map(m => m.d); is(up[2] > down[2] + 0.2 && left[0] * right[1] - left[1] * right[0] < -0.2, 'a finger points to another side than it is on');
    v.tell('pointerdown', { clientX: 195, clientY: 330 }); await p.run(0.4); is(!p.$('ring').hidden, 'no ring shows how hard a throw will be'); v.tell('pointerup', { clientX: 195, clientY: 330 }); is(p.$('ring').hidden, 'the ring stays');
    const far = [await from()]; v.tell('wheel', { deltaY: 100 }); await p.tick(); await p.tick(); far.push(await from()); for (const [k, x] of [['pointerdown', 40], ['pointermove', 90], ['pointerup', 90]]) for (const id of [1, 2]) v.tell(k, { pointerId: id, clientX: id === 1 ? 195 - x : 195 + x, clientY: 330 }); await p.tick(); await p.tick(); far.push(await from()); is(far[1] > far[0] + 2 && far[2] < far[1] - 2, `the eye is ${far.map(f => f.toFixed(0)).join(', ')} cells off after a turn of the wheel and two fingers that part`);
    // the menus
    for (const [button, menu, says] of [['where', 'worlds', /0 of 4 dares done/], ['dare', 'dares', /granite/], ['more', 'set', /./]]) { p.$(button).click(); const d = p.$(menu), list = { worlds: 'worldList', dares: 'dareList' }[menu]; is(d.open && (!list || [...p.$(list).children].some(c => c.children.some(t => says.test(t.textContent)))), `${button} shows nothing`); d.querySelector('.shut').click(); is(!d.open, `the ${menu} do not close`); }
    is(WORLDS[2].dares.some(d => d.name === say('dareName')), `the dare is called "${say('dareName')}"`);
    // the settings, and what a new world and the next visit know of them
    press('gravityIs', 2); press('airIs', 2); press('soundIs', 1); press('waterIs', 1); await p.run(0.3); is(last('weigh')?.g === 2.53 && last('air')?.t === WORLDS[2].air + 60 && p.saved().quiet && p.saved().water === 'own' && laid.at(-1)[2] === 'own', `the settings give ${JSON.stringify([last('weigh'), last('air'), p.saved(), laid.at(-1)])}`);
    const n = p.told.length; press('worldList', 3); await p.run(0.3); const since = what => p.told.slice(n).find(m => m.do === what); is(since('weigh')?.g === 2.53 && since('air')?.t === WORLDS[3].air + 60 && p.saved().world === WORLDS[3].id, 'a new world forgets the settings, or the next visit the world');
    p.$('slow').click(); await p.run(0.3); is(long.at(-1) === STEP / 4, `a slow step is ${long.at(-1)} s long`); p.$('slow').click();
    // the start over keeps the hand, the heat, the tool and the view
    press('tiles', 5); p.$('heat').value = 16; p.$('heat').tell('input'); await p.touch('view', 20, 640, 200, 90, 0); await p.run(2); const [was, said] = [(await way(195, 330)).o, say('what') + say('hot')]; p.$('again').click(); await p.run(0.3); const now = (await way(195, 330)).o; is(say('what') + say('hot') === said && was.every((v, a) => Math.abs(v - now[a]) < 0.01), `a start over leaves ${say('what') + say('hot')} of ${said}, and the eye at ${now.map(v => v.toFixed(0))} of ${was.map(v => v.toFixed(0))}`); press('tools', 1); p.$('again').click(); is(p.$('tools').children[1].getAttribute('aria-checked') === 'true', 'a start over takes the tool away'); is(!p.errors.length && !p.ear.wrong.length, p.errors[0] || p.ear.wrong[0]); p.close();
    // a second tab, keys that are the browser's, sound on a page that nobody looks at, a phone that is turned on a quick screen
    { p = await open({ saved: { world: 'pool' }, sounds: true }); const v = p.$('view'); await p.run(0.5); localStorage.setItem('water-game', JSON.stringify({ done: { planet: ['orbit'] } })); p.$('again').click(); is(p.saved().done.planet.includes('orbit'), 'what another tab has won is forgotten'); const taken = ['=', '-', 'ArrowLeft'].filter(key => { let t = false; v.tell('keydown', { key, ctrlKey: true, preventDefault() { t = true; } }); return t; }); is(!taken.length, `it takes Ctrl with ${taken} from the browser`);
      await p.touch('view', 195, 330); await p.run(0.5); for (const hidden of [true, false]) { p.document.hidden = hidden; p.document.tell('visibilitychange'); await p.run(0.5); is(p.ear.context.state === (hidden ? 'suspended' : 'running'), `the sound is ${p.ear.context.state} on a page that is ${hidden ? 'hidden' : 'seen again'}`); } await p.run(0.5, 120); for (let i = 0; i < 6; i++) { p.turn(); await p.run(0.2, 120); } is(!p.blank, `${p.blank} empty pictures when a phone is turned`); p.close(); }
    // the water stands still for this one. A screen that needs time for every dot gets fewer of them, however long a step takes; a slow second now and then takes none; and heat that comes later, or after a spell of saving, takes as many as heat from the start
    { const { parcels_into } = Side.prototype; Side.prototype.parcels_into = () => 0; Side.prototype.step = function () { this.noises = []; }; const all = 390, on = async (o, ...spells) => { p = await open({ saved: { world: 'pool' }, ...o }); for (const [seconds, ms] of spells) for (let t = 0; t < seconds * 1000;) { const k = ms(p.$('view').width / all); await p.tick(k); t += k; } const w = p.$('view').width / all; p.close(); return w; }, quick = () => 1000 / 60, needs = (a, b) => w => Math.max(1000 / 60, a + b * w * w), slow = await on({ work: 12 }, [12, needs(0, 40)]), now_and_then = await on({}, ...Array.from({ length: 8 }, (_, i) => i % 2 ? [1, () => 40] : [9, quick])), later = await on({}, [15, needs(10, 18)], [20, needs(20, 44)]), saved = await on({}, [15, () => 1000 / 30], [10, quick], [15, needs(0, 40)]);
      is(slow < 0.8 && now_and_then > 0.9 && later < 0.6 && saved < 0.8, `the picture keeps ${[slow, now_and_then, later, saved].map(w => Math.round(100 * w)).join(', ')} % of its width with steps of 12 ms, with a slow second in ten, when the phone grows hot later, and after it has saved its battery`); Object.assign(Side.prototype, { step, parcels_into }); }
    // a dare that is met: the bar, the words, the open list, the shelf
    { const d = WORLDS[2].dares[0], { test } = d; let part = 0.4; d.test = () => part; p = await open({ saved: { world: 'pool' } }); await p.run(0.5); const bar = p.$('dareBar').style['--p']; p.$('dare').click(); part = 1; await p.run(0.5); d.test = test; is(bar === '0.400' && p.$('toast').classList.contains('on') && p.saved().done.pool.includes(d.id), `a dare that is met: bar ${bar}, words ${p.$('toast').classList.contains('on')}, shelf ${p.saved().done.pool}`); is(p.$('dareList').children[0].children[0].textContent === 'Done', 'the open list does not say that a dare is done'); p.close(); }
    // graphics that go while the tray is painted, that stay away, and that come back after the player
    { p = await open(); await p.run(0.05); p.gl.lost = true; p.$('view').tell('webglcontextlost'); await p.run(1); p.gl.lost = false; p.$('view').tell('webglcontextrestored'); await p.run(1); is([...p.$('tools').children, ...p.$('tiles').children].every(b => b.children[0].painted), 'pictures in the tray stay blank when the graphics go for a second'); p.close();
      p = await open(); await p.run(0.5); const go = () => { p.gl.lost = true; p.$('view').tell('webglcontextlost'); }, back = () => { p.gl.lost = false; p.$('view').tell('webglcontextrestored'); }; go(); const n = p.steps(); await p.run(5); is(p.steps() === n, `the water runs ${p.steps() - n} steps while it cannot be seen`); await p.run(4); is(/graphics stopped/.test(p.words()), `graphics gone for 9 s: "${p.words()}"`); p.close();
      p = await open(); await p.run(0.5); go(); p.document.hidden = true; p.document.tell('visibilitychange'); await p.run(11.6); p.document.hidden = false; p.document.tell('visibilitychange'); await p.run(0.7); back(); await p.run(0.5); is(!p.words(), `graphics that come back 0.7 s after the player: "${p.words()}"`); p.close(); }
    } catch (e) { off.push(String(e)); p?.close(); } Object.assign(Side.prototype, { begin, step }); line(!off.length, `14 what flies is what the tray shows, menus open, settings and sounds arrive, and what is kept is kept${and(off)}`);
  }
}

// ---- 16: the page in a real browser, where Playwright has one: its shaders, its pictures, its console
async function glass() {
  let b; try { b = await (await import('node:module')).createRequire(import.meta.url)('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); } catch { console.log('--    16 there is no browser here, so no shader is tried'); return; }
  const { createServer } = await import('node:http'), { WORLDS } = await import('./worlds.js'), KIND = { html: 'text/html', js: 'text/javascript', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2' }, off = [], seen = [];
  const server = createServer((q, a) => { const f = path.join(here, new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html').slice(1)); if (!f.startsWith(here) || !fs.existsSync(f)) { a.writeHead(404).end(); return; } a.writeHead(200, { 'content-type': KIND[f.split('.').pop()] || 'text/plain' }).end(fs.readFileSync(f)); }); await new Promise(done => server.listen(0, '127.0.0.1', done));
  try {
    for (const w of WORLDS) { const p = await b.newPage({ viewport: { width: 200, height: 420 }, deviceScaleFactor: 1 }), wrong = []; p.on('pageerror', e => wrong.push(String(e))); p.on('console', m => { if (m.type() === 'error') wrong.push(m.text()); }); await p.addInitScript(id => localStorage.setItem('water-game', JSON.stringify({ world: id })), w.id); await p.goto(`http://127.0.0.1:${server.address().port}/`);
      await p.waitForFunction(() => { const l = document.getElementById('load'); return l.hidden || l.classList.contains('bad'); }, null, { timeout: 60000 }); const words = await p.evaluate(() => document.getElementById('load').hidden ? '' : document.getElementById('loadSays').textContent); await p.click('#five', { force: true, timeout: 5000 }).catch(() => {}); await p.waitForTimeout(1500);
      // how many colours the picture has, and how many of the tray's pictures are drawn
      const png = (await p.screenshot({ clip: { x: 0, y: 110, width: 200, height: 120 } })).toString('base64'), [colours, blank] = await p.evaluate(async png => { const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, all = new Set(); for (let k = 0; k < d.length; k += 4) all.add((d[k] >> 3) << 10 | (d[k + 1] >> 3) << 5 | d[k + 2] >> 3); return [all.size, [...document.querySelectorAll('.tile canvas')].filter(c => !c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v)).length]; }, png);
      seen.push(`${w.id} ${colours}`); if (words || wrong.length || colours < 100 || blank) off.push(`${w.id}: it says "${words}", ${colours} colours, ${blank} blank tiles, ${wrong[0]?.slice(0, 200) || 'no error'}`); await p.close(); }
  } finally { await b.close(); server.close(); }
  line(!off.length, `16 a real browser draws every world without a word on its console: colours in the picture ${seen.join(', ')}${and(off)}`);
}

// ---- 4, 5, 6, 7, 11, 12, 13, 15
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
  if (asks(5)) line(!not.length && met.length === w.dares.length, `5 ${id}: ${met.length} of ${w.dares.length} dares met by scripted fingers: ${met.join(', ')}${and(not)}`);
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
      garden: ['a torch held still burns on, the nose comes off the snowman, and the hardest throws do not fly through it', () => { for (const [id, size] of [['anvil', 1], ['nickel', 0], ['gold', 0], ['duck', 0]]) { stand(); const n = side.pieces(); side.throw(eye, way([12.5, 22, 9]), id, { size, power: 1 }); go(60); is(side.pieces() > n + 2, `the hardest throw of the ${id}, size ${size}, leaves ${side.pieces()} pieces of ${n}`); } stand(); const n = ice(); side.press(eye, way([12.5, 22, 8.6]), 'torch'); go(180); side.release(); is(n - ice() > 1000, `the torch melts ${n - ice()} parcels in 3 s`); stand(); const c = of('carrot'), p = c.p.slice(); is(side.press(eye, way(p), 'throw') === 'grab' && side.grab.b === c.b, 'no finger finds the nose'); side.move(eye, way([p[0] + 8, p[1] - 3, p[2] - 8])); go(90); side.release(); const d = Math.hypot(...c.p.map((v, a) => v - p[a])); is(d > 5, `the nose moves ${d.toFixed(1)} cells`); }],
      pool: ['the tap gives as much in slow motion, a torch leaves plastic whole, a boat on the floor is not afloat, and a tap beside the pool throws in', () => {
        const tap = dt => { stand(); side.press(eye, way([24, 30, 11]), 'tap'); go(Math.round(1 / dt), null, dt); side.release(); return side.poured; }, [a, b] = [1 / 60, 1 / 240].map(tap); is(a > 500 && Math.abs(b / a - 1) < 0.03, `the tap gives ${a} parcels in a second, and ${b} in slow motion`);
        stand(); const duck = of('duck'); side.press(eye, way(duck.p), 'torch'); go(180, () => side.move(eye, way(duck.p))); side.release(); is(duck.T > 340 && duck.T < 364, `the duck is at ${duck.T.toFixed(0)} K`);
        stand(); const boat = of('boat'); for (let i = 0; i < 5; i++) { side.thing('gold', boat.p.map((v, a) => v + [[-1, 0, 6], [1, 0, 6], [0, 0, 8], [-1, 0, 10], [1, 0, 10]][i][a])); go(6); } go(360); is(boat.p[2] < 6 && side.aboard('boat') === 0 && !side.done.has('load'), `a boat at a height of ${boat.p[2].toFixed(1)} counts ${side.aboard('boat')}`);
        stand(); const d = way([at[0] + 20 * Math.sin(turn[1]) + 26 * Math.cos(turn[1]), at[1] - 20 * Math.cos(turn[1]) + 26 * Math.sin(turn[1]), -6]), n = side.things.size; is(!side.inside(eye, d), 'that place is not beside the pool'); side.throw(eye, d, 'cork'); go(60); is(side.things.size === n + 1, 'a tap beside the pool throws nothing'); }],
      breaker: ['waves that are asked for at once come one after another, a duck laid on the sand has not surfed, a throw at the front of the beach starts over the sand, and the sea is filled up with water in time for the next big wave', () => {
        stand(); let out = 0, home = true; go(660, i => { if (i % 120 === 0) side.wave(0); const x = side.F[96 * side.wall] - side.home; if (x < 0.5) home = true; else if (x > 10 && home) { home = false; out++; } }); is(out === 3, `${out} full waves in 11 s of taps`);
        stand(); side.thing('duck', [91, 6, 20], [0, 0, 0], { size: 0.8 }); go(240); const d = of('duck'); is(d.p[0] > 76 && d.wet < 0.1 && d.speed < 3, `the duck lies at ${d.p[0].toFixed(0)}, ${d.wet.toFixed(2)} wet`); is(!side.done.has('surf'), 'a duck laid on the sand has surfed');
        stand(); side.throw(eye, way([93, 2, 12]), 'granite'); const { x, scale } = side.flying[0], ground = 2 + 8.9 + Math.max(0, x[0] - 76) * 0.36; is(x[0] > 80 && x[2] > ground + scale, `a ball is let go ${(ground - x[2]).toFixed(1)} cells under the sand`);
        stand(); side.air(243); const n = ice(); side.wave(1); go(720); is(ice() < n + 400, `${ice() - n} parcels of ice more after a wave in the cold`);
        stand(); let gone = 0; for (let i = 0; i < 4; i++) { side.wave(1); go(366); gone = Math.max(gone, side.begun - side.k.w_num(0)); } is(gone < side.begun / 100, `four big waves in a row, and at the start of one ${gone} of ${side.begun} parcels are missing`); }],
    }[id]; does[1](); line(!off.length, `12 ${id}: ${does[0]}${and(off)}`);
  }
  if (asks(15)) {
    const off = [], is = (ok, what) => { if (!ok) off.push(what); }, go = (n, each) => { for (let i = 0; i < n; i++) { if (each?.(i)) return; for (const m of side.noises) heard.add(m.what); side.step(); } }, heard = new Set(), of = id => [...side.things.values()].findLast(t => t.kind.id === id), shown = b => { const l = side.things_list(); for (let q = 0; q < l.length; q += PER_THING) if (l[q] === b) return l.subarray(q, q + PER_THING); }, { PER_THING } = await import('./side.js');
    // what a world holds when it is laid
    const holds = { planet: ['duck tug', 32510], garden: ['carrot coal coal', 25513], pool: ['boat duck raft ring', 45632], breaker: ['duck ring', 37143] }[id]; side.begin(id); const has = [...side.things.values()].map(t => t.kind.id).sort().join(' '), n0 = side.k.w_num(0); is(has === holds[0] && n0 === holds[1], `it holds ${has} and ${n0} parcels, and not ${holds}`); is(!!w.wave === (id === 'pool' || id === 'breaker'), 'a wall that makes no wave');
    try { if (id === 'planet') { const m = 96 * of('tug').b, up = of('tug').p.map((v, a) => v - w.pull.middle[a]), l = Math.hypot(...up); is([18, 22, 26].reduce((q, k, a) => q + side.F[m + k] * up[a] / l, 0) > 0.9, 'the tug does not float upright');
      stand(); const d = of('duck'), put = x => { for (let a = 0; a < 3; a++) { side.F[96 * d.b + a] = x[a]; side.F[96 * d.b + 4 + a] = 0; } go(100); }, top = [28, 28, w.pull.middle[2] + w.pull.radius + 4]; put(top); put([28, 60, 60]); put(top); is(side.now.isle > 0.5 && !side.done.has('isle'), `a duck that is twice on the island for a second and a half has ${side.now.isle.toFixed(2)} of the dare`); }
    // a throw is seen while it flies in, as hot as it was thrown, it is heard when it comes down, and what has left the world is gone
    stand(); const before = side.things.size, y = w.open ? at : [w.grid[0] / 3, w.grid[1] / 2, 8]; side.throw(eye, way(y), 'nickel', { size: 1, heat: 1273, power: 0.3 }); const flies = side.flying[0], list = side.things_list(); is(flies && (!flies.lead && w.open || (list.length === PER_THING * (before + 1) && list.at(-PER_THING + 10) > 1200)), 'a thing that flies in is not seen, or not as hot as it is'); go(150); const ball = of('nickel'); is(ball && shown(ball.b)[10] > 500, `a white-hot ball glows at ${ball && shown(ball.b)[10].toFixed(0)} K after two seconds`);
    is(id === 'garden' ? heard.has('chink') : heard.has('splash') && heard.has('hiss'), `a hot ball is heard as ${[...heard]}`); if (id === 'pool') { side.thing('granite', [30, 20, 9]); heard.clear(); go(120); is(heard.has('knock'), `a stone on the floor is heard as ${[...heard]}`); }
    stand(); const b = side.thing('cork', w.open ? [-70, 20, 20] : [-20, 10, 10]); go(2); is(!side.things.has(b), 'what has left the world is still in it');
    // the 25th thing takes the place of the first
    stand(); let refused = 0; for (let i = 0; i < 30; i++) { if (!(side.thing('cork', at.map((v, a) => v + (a === 2 ? 14 : 0)), [0, 0, 0], { size: 0.72 }) >= 0)) refused++; go(2); } is(!refused && side.things.size > 20 && side.things.size <= 24, `of 30 corks ${refused} are refused, and ${side.things.size} things are there`);
    // the pull: how strong it is and where it leans
    const falls = (g, x) => { side.begin(id); side.weigh(g, x, 0); const b = side.thing('cork', at.map((v, a) => v + (a === 2 ? (w.open ? 19 : w.grid[2] - 6 - v) : 0))), p = side.things.get(b).p.slice(); go(16); return side.things.get(b).p.map((v, a) => v - p[a]); }, [earth, moon, aslant] = [falls(1, 0), falls(0.165, 0), falls(1, 0.3)]; is(earth[2] < 4 * moon[2] && moon[2] < 0, `a cork falls ${earth[2].toFixed(1)} cells on Earth and ${moon[2].toFixed(1)} on the Moon`); if (!w.open) is(aslant[0] > earth[0] + 0.5, `a lean moves a falling cork by ${aslant[0].toFixed(1)}`);
    // the hand stops a thing from spinning
    { side.begin(id); const c = of(id === 'garden' ? 'carrot' : 'duck'), m = 96 * c.b; go(5); if (side.press(eye, way(c.p), 'throw') === 'grab') { for (let a = 0; a < 3; a++) side.F[m + 8 + a] = 6; go(60); const spin = Math.hypot(...[8, 9, 10].map(l => side.F[m + l])); side.release(); is(spin < 2, `a thing in the hand spins at ${spin.toFixed(1)}`); } else is(false, `no finger finds the ${c.kind.id}`); }
    if (id !== 'garden') { stand(); const n = side.k.w_num(0); side.press(eye, way(id === 'pool' ? [40, 10, 11] : at), 'sponge'); go(60); side.release(); is(n - side.k.w_num(0) > 800, `the sponge takes ${n - side.k.w_num(0)} parcels in a second`); }
    if (id === 'pool') { stand(); const at2 = [40, 20, 11]; for (const x of [38, 40, 42]) { side.press(eye, way([x, 20, 11]), 'wand'); go(40); side.release(); go(10); } is(side.pieces() === 1, `the wand on three places that touch makes ${side.pieces()} pieces`); stand(); side.room = () => 1000; side.press(eye, way(at2), 'tap'); go(5); is(side.news().tool.full, 'nobody says that the world is full'); side.release(); delete side.room;
      stand(); side.hail('gold', { size: 2, heat: 77 }); let bare = 0; const out = new Uint16Array(4 * 98304); go(300); side.parcels_into(out); for (let i = 3; i < 4 * side.k.w_num(0); i += 4) bare += (out[i] & 3) === 3; is(bare > 5, 'five very cold balls make no loose ice');
      stand(); for (let i = 0; i < 4; i++) { const boat = of('boat').p; side.thing('duck', [boat[0] + (i % 3 - 1) * 2, boat[1], boat[2] + 4], [0, 0, 0], { size: 0.72 }); go(80); } is(!side.done.has('load'), 'ducks in the boat count as balls'); }
    // the dares about the ice: only what they ask for counts
    if (id === 'garden') { for (const z of [6, 11, 17]) { stand(); const high = side.top(1); side.press(eye, way([14, 41.6, z]), 'torch'); let cut = 0; go(1500, i => { side.move(eye, way([(((i / 40) | 0) % 2 ? 30 : 14) + 2.2 * Math.sin(i / 6), 41.6, z])); if (!cut && side.top(1, 6) < high - 3) cut = i; return side.done.has('arch') || (cut && i > cut + 60); }); side.release(); go(300, () => side.done.has('arch')); is(cut && side.done.has('arch'), `an arch cut at a height of ${z} ${cut ? 'has fallen, and the dare is not met' : 'stands'}`); }
      stand(); side.press(eye, way([22, 24, 3]), 'tap'); go(120); side.release(); const wet = side.liquid; side.press(eye, way([22, 24, 3]), 'sponge'); go(600, i => { side.move(eye, way([22 + 9 * Math.sin(i / 17), 24 + 9 * Math.sin(i / 23), 3])); }); side.release(); go(12); is(side.poured <= side.liquid && wet > 1000, `after the sponge ${side.poured} parcels from the tap count, and ${side.liquid} are there`); }
    if (id === 'breaker') { const burn = (first, then) => { stand(); if (first) side.wave(0); const p = [86, 15.8, 19]; side.press(eye, way(p), 'torch'); const high = side.top(0); go(900, i => { side.move(eye, way([p[0] + 2 * Math.sin(i / 5), p[1], 18 + 5 * Math.sin(i / 31)])); return side.top(0) < high - 4 || side.done.has('tower'); }); side.release(); if (then) side.wave(0); go(200); return side.done.has('tower'); }; is(!burn(false, false), 'a torch alone has knocked the tower over'); is(!burn(true, false), 'a torch after a small wave has knocked the tower over'); is(!burn(false, true), 'a torch and then a small wave have knocked the tower over');
      for (const [kind, size] of [['nickel', 2], ['oak', 2], ['raft', 2]]) { stand(); side.wave(0); side.hail(kind, { size }); go(300); is(!side.done.has('curl'), `five of ${kind} and the smallest wave are a wave that curls over`); }
      for (const x of [6, 18, 21]) { side.begin(id); side.weigh(2.53); side.throw(eye, way([x, 11, 13.5]), 'nickel', { power: 0.2 }); go(260); is(of('nickel'), `a ball tapped at x = ${x} on Jupiter vanishes in the air`); }
      stand(); side.press(eye, way(of('duck').p), 'throw'); go(200, i => { side.move(eye, way([84 + (i % 40) / 10, 15.8, 20])); return side.struck(0); }); side.release(); is(side.struck(0), 'a duck that a hand pushes at the tower is not noticed');
      stand(); side.throw(eye, way([86, 15.8, 21]), 'cork', { size: 0, power: 0 }); go(120); const hit = side.struck(0); side.wave(0); is(hit && !side.struck(0), `a cork ${hit ? 'spoils the tower for good' : 'at the tower is not noticed'}`); }
    } catch (e) { off.push(String(e)); }
    line(!off.length, `15 ${id}: it holds what it should, a throw is seen, heard and forgotten in its time, and the pull, the hand and the dares do what they say${and(off)}`);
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
  { name: 'a still solid too many', file: 'worlds.js', from: 'Array.from({ length: 6 }, (_, i) => { const x = X0 + RAMP * i / 6, h = (DEEP - SHELF) * (i + 0.5) / 6;', to: 'Array.from({ length: 14 }, (_, i) => { const x = X0 + RAMP * i / 14, h = (DEEP - SHELF) * (i + 0.5) / 14;', part: 'breaker', line: '4', throws: true },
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
  { name: 'the sea comes back drop by drop', file: 'side.js', from: 'Math.round(46 * this.dt / STEP)', to: 'Math.round(8 * this.dt / STEP)', part: 'breaker', line: '12' },
  { name: 'the sea comes back behind the wall', file: 'side.js', from: 'this.F[96 * this.wall] + at[0]', to: '8', part: 'breaker', line: '12' },
  { name: 'the spout undoes what the sponge does', file: 'side.js', from: "this.tool?.name === 'sponge' || ", to: '', part: 'breaker', line: '15' },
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
  { name: 'what a slow spell took from the picture never comes back', file: 'game.js', from: '{ dots(sharp / 0.84); tried = true; good = 0; }', to: 'tried = true;', part: 'page', line: '10' },
  { name: 'a phone that is turned forgets how far the player had turned the view', file: 'game.js', from: 'const by = cam.turn - fitted.turn,', to: 'const by = 0,', part: 'page', line: '10' },
  { name: 'a view that turns gets every second picture only', file: 'game.js', from: 'if (state.fresh || turned || ', to: 'if (state.fresh || ', part: 'page', line: '10' },
  { name: 'a fast thing is looked at once a step', file: 'side.js', from: 'const LEAP = 1.6,', to: 'const LEAP = 99,', part: 'garden', line: '12' },
  { name: 'a page shut off from its own address never starts', file: 'game.js', from: 'const worker = start_side(),', to: "const worker = new Worker(FILE, { type: 'module' }),", part: 'page', line: '10' },
  { name: 'what the small worker hears before the file is there is lost', file: 'game.js', from: 'onmessage = e => early.push(e);', to: 'onmessage = () => {};', part: 'page', line: '10' },
  { name: 'a phone that may not lean the water does not say so', file: 'game.js', from: "$('tiltSays').hidden = may; ", to: '', part: 'page', line: '10' },
  { name: 'the planet has a switch for leaning it', file: 'game.js', from: '!leans || free;', to: '!leans;', part: 'page', line: '10' },
  { name: "the planet's pull is called the Earth's", file: 'game.js', from: "'As it was', '2.5 times']", to: "'Earth', '2.5 times']", part: 'page', line: '10' },
  { name: 'the wand asks for water where there is none', file: 'game.js', from: 'wand: () => dry() ? DRY.wand :', to: 'wand: () => false ? DRY.wand :', part: 'page', line: '10' },
  { name: 'a tool that did nothing counts as learned', file: 'game.js', from: "if (m.did === 'tool' && !(tool in DRY && dry()))", to: "if (m.did === 'tool')", part: 'page', line: '10' },
  { name: 'a world that starts over loses the thing in hand from sight', file: 'game.js', from: "hint(); tiles.get(hand).b.scrollIntoView({ block: 'nearest', inline: 'center' }); };", to: 'hint(); };', part: 'page', line: '10' },
  { name: 'a phone laid aslant empties the pool', file: 'game.js', from: 'Math.min(1, 0.1 / ', to: 'Math.min(1, 1 / ', part: 'page', line: '10' },
  { name: 'every ball is thrown in the middle size', file: 'game.js', from: 'tell({ do: \'throw\', ...r, id: hand, size, heat:', to: 'tell({ do: \'throw\', ...r, id: hand, heat:', part: 'page', line: '14' },
  { name: 'what is thrown is as warm as the air', file: 'game.js', from: 'heat: hot_of(item()) + KELVIN, power: 0.2 + 0.8 * power', to: 'power: 0.2 + 0.8 * power', part: 'page', line: '14' },
  { name: 'whatever is picked, nickel flies', file: 'game.js', from: 'tell({ do: \'throw\', ...r, id: hand,', to: 'tell({ do: \'throw\', ...r, id: \'nickel\',', part: 'page', line: '14' },
  { name: 'Five drops nothing', file: 'game.js', from: 'tell({ do: \'hail\', id: hand, size, heat: hot_of(item()) + KELVIN }); ', to: '', part: 'page', line: '14' },
  { name: 'the switch for gravity does nothing', file: 'game.js', from: 'g => { gravity = g; tell({ do: \'weigh\', g }); }', to: 'g => { }', part: 'page', line: '14' },
  { name: 'the switch for the air does nothing', file: 'game.js', from: 'a => { air = a; tell({ do: \'air\', t: world.air + a }); }', to: 'a => { }', part: 'page', line: '14' },
  { name: 'a new world has the pull of the Earth again', file: 'game.js', from: 'if (gravity !== 1) tell({ do: \'weigh\', g: gravity }); ', to: '', part: 'page', line: '14' },
  { name: 'a new world has its own air again', file: 'game.js', from: 'if (air) tell({ do: \'air\', t: world.air + air }); ask(); return; }', to: 'ask(); return; }', part: 'page', line: '14' },
  { name: 'the next visit begins in the first world', file: 'game.js', from: 'saved.world = w.id; keep(); ready = false; wipe(); touched', to: 'ready = false; wipe(); touched', part: 'page', line: '14' },
  { name: 'a dare that is met is not kept', file: 'game.js', from: 'done_in(world).push(...won.map(d => d.id)); keep(); sound.cheer();', to: 'done_in(world).push(...won.map(d => d.id)); sound.cheer();', part: 'page', line: '14' },
  { name: 'a start over takes the thing, its heat and the tool away', file: 'game.js', from: 'go(world); hand = h; heat = k; tool = t; if (was)', to: 'go(world); if (was)', part: 'page', line: '14' },
  { name: 'a start over turns the view back', file: 'game.js', from: 'if (was) { Object.assign(cam, view); touched = true; } show();', to: 'show();', part: 'page', line: '14' },
  { name: 'the list of dares does not open', file: 'game.js', from: 'function dares() { ', to: 'function dares() { nothing.here(); ', part: 'page', line: '14' },
  { name: 'the list of worlds does not open', file: 'game.js', from: '$(\'where\').onclick = () => { ', to: '$(\'where\').onclick = () => { nothing.here(); ', part: 'page', line: '14' },
  { name: 'the settings do not open', file: 'game.js', from: '$(\'set\').showModal(); };', to: 'nothing.here(); };', part: 'page', line: '14' },
  { name: 'the menus do not close', file: 'game.js', from: 'd.querySelector(\'.shut\').onclick = () => d.close(); }', to: '}', part: 'page', line: '14' },
  { name: 'two fingers that part move the view away', file: 'game.js', from: 'zoom(before / now)', to: 'zoom(now / before)', part: 'page', line: '14' },
  { name: 'the wheel turns the wrong way', file: 'game.js', from: 'zoom(Math.exp(clamp(e.deltaY, -120, 120) * 0.0013))', to: 'zoom(Math.exp(clamp(e.deltaY, -120, 120) * -0.0013))', part: 'page', line: '14' },
  { name: 'a hint stays for ever', file: 'game.js', from: 'if (!saved.seen[what]) { saved.seen[what] = 1; keep(); } hint(); }', to: '}', part: 'page', line: '14' },
  { name: 'no hint is shown', file: 'game.js', from: '$(\'hint\').textContent = typeof h === \'function\' ? h() : h || \'\'; }', to: '$(\'hint\').textContent = \'\'; }', part: 'page', line: '14' },
  { name: 'graphics that stay away are not told', file: 'game.js', from: 'else broken(\'The graphics stopped. Load the page again to go on.\'); };', to: '};', part: 'page', line: '14' },
  { name: 'a sound that is off is on again at the next visit', file: 'game.js', from: 'on => { saved.quiet = !on; keep(); sound.mute(!on); }', to: 'on => { }', part: 'page', line: '14' },
  { name: 'the bar of a dare stays empty', file: 'game.js', from: '$(\'dareBar\').style.setProperty(\'--p\', part.toFixed(3)); ', to: '', part: 'page', line: '14' },
  { name: 'the dare has no name', file: 'game.js', from: '$(\'dareName\').textContent = name; ', to: '', part: 'page', line: '14' },
  { name: 'a dare that is met is not told', file: 'game.js', from: 't.classList.add(\'on\'); }', to: '}', part: 'page', line: '14' },
  { name: 'the next visit forgets which water was picked', file: 'game.js', from: 'w => { saved.water = w; keep(); ready = false;', to: 'w => { ready = false;', part: 'page', line: '14' },
  { name: 'the pictures in the tray are blank', file: 'game.js', from: 't.drawn = T; t.c.putImageData(p, 0, 0); }', to: 't.drawn = T; }', part: 'page', line: '14' },
  { name: 'the sizes cannot be picked', file: 'game.js', from: 'b.onclick = () => { size = i; sound.wake();', to: 'b.onclick = () => { sound.wake();', part: 'page', line: '14' },
  { name: 'the dial for the heat does nothing', file: 'game.js', from: 'heat = along(+$(\'heat\').value, 0, 1); if', to: 'heat = 20; if', part: 'page', line: '14' },
  { name: 'a finger points upside down', file: 'game.js', from: 'b = (1 - (y - r.top) / r.height * 2) * TAN', to: 'b = ((y - r.top) / r.height * 2 - 1) * TAN', part: 'page', line: '14' },
  { name: 'nothing says how hot it is', file: 'game.js', from: '$(\'hot\').textContent = degrees(h);', to: '', part: 'page', line: '14' },
  { name: 'no ring shows how hard a throw will be', file: 'game.js', from: 'ring.hidden = false; ring.style.transform', to: 'ring.style.transform', part: 'page', line: '14' },
  { name: 'slow motion is not slow', file: 'side-worker.js', from: 'side.step(m.slow ? STEP / 4 : STEP);', to: 'side.step(STEP);', part: 'page', line: '14' },
  { name: 'the water that is picked is not laid', file: 'side-worker.js', from: 'world(m) { water = m.water || water; build(m.id); }', to: 'world(m) { build(m.id); }', part: 'page', line: '14' },
  { name: 'the water makes no sound', file: 'side-worker.js', from: 'noises.push(...side.noises); }', to: '}', part: 'page', line: '14' },
  { name: 'the sounds are in error', file: 'sound.js', from: 'const c = this.c; if (!c || c.state !== \'running\') return; const t = c.currentTime;', to: 'const c = this.c; if (!c || c.state !== \'running\') return; nothing.here(); const t = c.currentTime;', part: 'page', line: '14' },
  { name: 'a shader that no browser takes', file: 'draw.js', from: 'void main(){ uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;', to: 'void main(){ uv=vec3(gl_VertexID&1,gl_VertexID>>1)*2.;', part: 'glass', line: '16' },
  { name: 'the sponge takes nothing', file: 'side.js', from: 'k.w_drain(Math.round(this.parcels * 10 * this.dt / STEP), ...add(t.x, t.d, 0.8), 2.6);', to: '{ }', part: 'pool', line: '15' },
  { name: 'the 25th thing is refused', file: 'side.js', from: 'if (b < 0) { const old = this.order.find', to: 'if (b < 0) return -1; if (b < 0) { const old = this.order.find', part: 'pool', line: '15' },
  { name: 'a splash is not heard', file: 'side.js', from: 'if (big > 0.05) this.noises.push({ what: \'splash\', loud: Math.min(1, big), size: t.scale, x: p });', to: '', part: 'pool', line: '15' },
  { name: 'a knock is not heard', file: 'side.js', from: 'this.noises.push({ what: ice ? \'chink\' : \'knock\', of: o ? o.kind.of : \'ice\', loud: Math.min(1, v / 90), size: o ? o.scale : 2, x: [this.hits[q], this.hits[q + 1], this.hits[q + 2]] });', to: '', part: 'pool', line: '15' },
  { name: 'a hot ball does not glow', file: 'side.js', from: 'out[q + 10] = t.T; out[q + 11]', to: 'out[q + 10] = 293; out[q + 11]', part: 'pool', line: '15' },
  { name: 'a thing that flies in is not seen', file: 'side.js', from: 'for (const f of this.flying) { if (!f.lead) continue;', to: 'for (const f of this.flying) { if (f) continue;', part: 'pool', line: '15' },
  { name: 'a lean does not move the water', file: 'side.js', from: 'const w = [x, y, -Math.sqrt(Math.max(0.05, 1 - Math.min(0.95, x * x + y * y)))];', to: 'const w = [0, 0, -1];', part: 'pool', line: '15' },
  { name: 'the Moon pulls like the Earth', file: 'side.js', from: 'weigh(g = 1, x = 0, y = 0) { this.g = g;', to: 'weigh(g = 1, x = 0, y = 0) { if (g) return; this.g = g;', part: 'pool', line: '15' },
  { name: 'what has left the world is still in it', file: 'side.js', from: 'if (p.some((c, a) => !(c > -lim && c < this.grid[a] + (a === 2 ? 60 : lim)))) this.lose(t.b);', to: '', part: 'pool', line: '15' },
  { name: 'a thing in the hand goes on spinning', file: 'side.js', from: 'F[q + 8 + a] = w[a] * 0.86;', to: 'F[q + 8 + a] = w[a];', part: 'pool', line: '15' },
  { name: 'the pool has no raft', file: 'worlds.js', from: 'b.thing(\'raft\', [31, 26, 13], {}); ', to: '', part: 'pool', line: '15' },
  { name: 'the wall of the pool makes no wave', file: 'worlds.js', from: 'wave: { stroke: [3.5, 7], time: [0.55, 0.7] },', to: '', part: 'pool', line: '15' },
  { name: 'the tug lies on its side', file: 'side.js', from: 'if (up) k.w_turn(b, ...from_up(unit(up)));', to: '', part: 'planet', line: '15' },
  { name: 'the planet has no tug', file: 'worlds.js', from: 'b.thing(\'tug\', [37.6, 20.4, 30.4], { size: 0.85, up: [0.76, -0.61, 0.2] }); ', to: '', part: 'planet', line: '15' },
  { name: 'time that is broken off counts for a dare', file: 'side.js', from: 'if (!m || this.frame - m.last > 13)', to: 'if (!m)', part: 'planet', line: '15' },
  { name: 'the snowman has no eyes', file: 'worlds.js', from: 'b.thing(\'coal\', [11.5, 19.5, 23.2], { heat: 255 }); b.thing(\'coal\', [13.7, 19.5, 23.2], { heat: 255 }); ', to: '', part: 'garden', line: '15' },
  { name: 'the swan has no neck', file: 'worlds.js', from: ' b.more(ball(26.9, 16, 12.8, 1.15), ball(27.9, 16, 14.5, 1.1), ball(27.8, 16, 16.2, 1.15), ball(26.4, 16, 17.3, 1.4), box(24.4, 16, 16.7, 1.1, 0.7, 0.5, 0.3));', to: '', part: 'garden', line: '15' },
  { name: 'the sea has no swim ring', file: 'worlds.js', from: 'b.thing(\'ring\', [60, 7, 15.4], { size: 0.8 }); ', to: '', part: 'breaker', line: '15' },
  { name: 'a cork spoils the tower for good', file: 'side.js', from: 'this.tops.forEach((s, i) => { if (this.top(i) > s.high - 1) s.struck = false; }); return true; }', to: 'return true; }', part: 'breaker', line: '15' },
  { name: 'a duck that a hand pushes at the tower is not noticed', file: 'side.js', from: '(o.own && !o.grabbed) || ', to: 'o.own || ', part: 'breaker', line: '15' },
  { name: 'a torch knocks the tower over', file: 'side.js', from: 'if (this.near_top(s, t.x[0], t.x[1])) s.burnt = true;', to: '', part: 'breaker', line: '15' },
  { name: 'a player who comes back is told that the graphics stopped', file: 'game.js', from: 'if (!document.hidden && gone) { clearTimeout(gone); gone = setTimeout(waited, 8000); }', to: '', part: 'page', line: '14' },
  { name: 'the water runs on while it cannot be seen', file: 'game.js', from: 'if (!ready || !draw || waiting', to: 'if (!ready || waiting', part: 'page', line: '14' },
  { name: 'pictures in the tray stay blank after the graphics went', file: 'game.js', from: 'draw.world(world); } repaint(true); });', to: 'draw.world(world); } });', part: 'page', line: '14' },
  { name: 'a phone with long steps keeps all its dots', file: 'game.js', from: 'if (bad > 1 && helps >= 0)', to: 'if (bad > 1 && state.news.ms < 11 && helps >= 0)', part: 'page', line: '14' },
  { name: 'one slow second takes dots away', file: 'game.js', from: 'if (bad > 1 && helps >= 0)', to: 'if (bad > 0 && helps >= 0)', part: 'page', line: '14' },
  { name: 'a phone that has saved its battery never gets fewer dots', file: 'game.js', from: 'wait = 5; } helps = 0; }', to: 'wait = 5; } }', part: 'page', line: '14' },
  { name: 'an older tab wipes what a newer one has won', file: 'game.js', from: 'saved.done[w.id].includes(id) || [won[w.id]].flat().includes(id)', to: 'saved.done[w.id].includes(id)', part: 'page', line: '14' },
  { name: 'the open list does not hear of a dare that is met', file: 'game.js', from: 'if ($(\'dares\').open) dares(); }', to: '}', part: 'page', line: '14' },
  { name: 'Ctrl with + and - is taken from the browser', file: 'game.js', from: 'if (e.ctrlKey || e.metaKey || e.altKey) return; ', to: '', part: 'page', line: '14' },
  { name: 'the sound runs on a page that nobody looks at', file: 'sound.js', from: 'this.c.suspend().catch(() => {});', to: 'void 0;', part: 'page', line: '14' },
  { name: 'a phone that is turned shows an empty picture', file: 'game.js', from: 'refit = turned = true; measure();', to: 'fit(); measure();', part: 'page', line: '14' },
  { name: 'a full world is not told', file: 'side.js', from: 'full: this.tool.full }', to: '}', part: 'pool', line: '15' },
  { name: 'ducks in the boat count as balls', file: 'side.js', from: ' || o.kind.shape !== \'ball\') continue;', to: ') continue;', part: 'pool', line: '15' },
  { name: 'water that a sponge took away still counts as poured', file: 'side.js', from: 'this.poured = Math.min(this.poured, wet); ', to: '', part: 'garden', line: '15' },
  { name: 'the arch stands as long as its legs do', file: 'worlds.js', from: 's.top(1, 6)', to: 's.top(1)', part: 'garden', line: '15' },
  { name: 'a splash is taken for a wave that curls over', file: 'side.js', from: ' && !by.some(([x, y, r]) => Math.hypot(i + 0.5 - x, j + 0.5 - y) < r)', to: '', part: 'breaker', line: '15' },
  { name: 'a high throw on Jupiter vanishes', file: 'side.js', from: '(a === 2 ? 60 : lim)', to: 'lim', part: 'breaker', line: '15' },
];
async function plants() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'water-game-')), spare = [...PLANTS.entries()]; let missed = 0;
  const run = async ([i, p]) => {
    const dir = path.join(root, String(i), 'docs/water-game'); fs.cpSync(here, dir, { recursive: true }); const f = path.join(dir, p.file); if (!fs.existsSync(f)) { console.log(`FAIL  ${p.name}: there is no ${p.file}`); missed++; return; }
    // a byte: the first one from there on that can be another and still leave a module
    if (p.byte) { const b = fs.readFileSync(f); for (let k = Math.floor(b.length * p.byte);; k++) { b[k] ^= 1; if (WebAssembly.validate(b)) break; b[k] ^= 1; } fs.writeFileSync(f, b); } else { const s = fs.readFileSync(f, 'utf8'); if (s.split(p.from).length !== 2) { console.log(`FAIL  ${p.name}: its place in ${p.file} is not there once`); missed++; return; } fs.writeFileSync(f, s.replace(p.from, () => p.to)); }
    const { code, out } = await child(path.join(dir, 'smoke.mjs'), [p.part, '--line', p.line, '--repo', repo, ...(file ? ['--kernel', path.resolve(file)] : [])]), red = out.split('\n').filter(l => l.startsWith('FAIL')), hit = code !== 0 && (red.some(l => l.startsWith(`FAIL  ${p.line} `)) || p.throws && !red.length);
    if (out.startsWith('--')) { console.log(`--    ${p.name}: there is no browser here to catch it`); return; }
    console.log(`${hit ? 'ok  ' : 'FAIL'}  ${p.name}: ${red[0]?.slice(6, 170) || out.trim().split('\n').findLast(l => /Error/.test(l))?.slice(0, 160) || 'nothing turned red'}`); if (!hit) missed++;
  };
  await Promise.all(Array.from({ length: lanes }, async () => { while (spare.length) await run(spare.shift()); })); fs.rmSync(root, { recursive: true, force: true });
  console.log(missed ? `water game: ${missed} of ${PLANTS.length} planted faults not caught` : `water game: all ${PLANTS.length} planted faults caught`); process.exit(missed ? 1 : 0);
}

const lanes = Math.max(1, Math.min(4, os.availableParallelism?.() || 1));
const child = (script, rest) => new Promise(done => { const c = spawn(process.execPath, [script, ...rest]); let out = ''; c.stdout.on('data', b => { out += b; }); c.stderr.on('data', b => { out += b; }); c.on('close', code => done({ code, out })); });
const DO = { files, stuff, page, glass, ...Object.fromEntries(NAMES.slice(4).map(n => [n, () => world(n)])) };

if (planted) await plants();
else if (args.length) { for (const n of args) { if (!DO[n]) throw new Error(`no part ${n}: ${NAMES.join(', ')}`); await DO[n](); } process.exit(bad ? 1 : 0); }
else {
  const todo = NAMES.slice(2).reverse().concat(NAMES.slice(0, 2)), said = {}; await Promise.all(Array.from({ length: lanes }, async () => { while (todo.length) { const n = todo.shift(), q = await child(fileURLToPath(import.meta.url), [n, '--repo', repo, ...(file ? ['--kernel', path.resolve(file)] : [])]); said[n] = q; if (q.code) bad++; } }));
  for (const n of NAMES) process.stdout.write(said[n].out); console.log(bad ? `water game: ${bad} part(s) failed` : 'water game: all lines hold'); process.exit(bad ? 1 : 0);
}
