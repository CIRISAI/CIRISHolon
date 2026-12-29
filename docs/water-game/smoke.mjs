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
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), option = name => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const file = option('--kernel'), at_repo = option('--repo'), only = option('--line'), asks = n => !only || only[0] === String(n), planted = args.includes('--plants'), here = path.dirname(fileURLToPath(import.meta.url)), repo = at_repo || path.resolve(here, '../..');
const text = f => fs.readFileSync(path.join(here, f), 'utf8'), sha = b => createHash('sha256').update(b).digest('hex'), NAMES = ['files', 'stuff', 'planet', 'garden', 'pool', 'breaker'], MODULE = 'kernel_s8a.wasm';
let bad = 0; const line = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}`); if (!ok) bad++; }, and = (list, none = '') => list.length ? `; ${list.join('; ')}` : none;

// ---- 1, 2
function files() {
  const html = text('index.html'), scripts = fs.readdirSync(here).filter(f => /\.js$/.test(f)), all = scripts.map(text).join('\n'), lost = [], bare = all.replace(/^\s*\/\/.*$/gm, '');
  const ids = [...new Set([...bare.matchAll(/\$\('([\w-]+)'\)/g)].map(m => m[1]))]; for (const i of ids) if (!html.includes(`id="${i}"`)) lost.push(`no element #${i}`);
  const asked = [...new Set([...html.matchAll(/(?:src|href)="([\w./-]+)"/g), ...html.matchAll(/url\(["']?([\w./-]+)["']?\)/g), ...bare.matchAll(/(?:from|import|URL\()\s*\(?'(\.[^']+)'/g)].map(m => m[1]))]; for (const f of asked) if (!fs.existsSync(path.join(here, f))) lost.push(`no file ${f}`);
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

// ---- 4, 5, 6
async function world(id) {
  const { WORLDS } = await import('./worlds.js'), { TRAY, SIZES, MATERIALS } = await import('./stuff.js'), { open, play } = await import('./players.mjs'), w = WORLDS.find(w => w.id === id), side = await open(file || path.join(here, MODULE)), wrong = [], F = v => Number.isFinite(v), owed = () => Number(side.k.w_owed());
  const stand = () => { side.begin(id); for (let i = 0; i < 60; i++) side.step(); };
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
  if (!asks(6)) return; // a die of its own: xorshift32
  let r = 0x9E3779B9 ^ id.length; const die = (n = 1) => { r ^= r << 13; r ^= r >>> 17; r ^= r << 5; return (r >>> 0) / 4294967296 * n; }, one = list => list[Math.floor(die(list.length))], seen = [], from = () => { const g = w.grid, o = [g[0] / 2 + 80 * (die(2) - 1), -60 + die(30), 20 + die(60)], to = [die(g[0]), die(g[1]), die(g[2] * 0.7)], d = to.map((v, a) => v - o[a]), l = Math.hypot(...d); return [o, d.map(v => v / l)]; };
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
  { name: 'a still solid too many', file: 'worlds.js', from: 'Array.from({ length: 6 }, (_, i) => { const x = X0 + RAMP * i / 6, h = (DEEP - SHELF) * (i + 0.5) / 6;', to: 'Array.from({ length: 14 }, (_, i) => { const x = X0 + RAMP * i / 14, h = (DEEP - SHELF) * (i + 0.5) / 14;', part: 'breaker', line: '4' },
  { name: 'the tower stands on nothing', file: 'worlds.js', from: ', box(86, 15.8, 13.6, 2.9, 3.1, 1.5, 0.5)]', to: ']', part: 'breaker', line: '4' },
  { name: 'the wall gives small waves only', file: 'side.js', from: 'v = w.stroke / w.time * 2', to: 'v = w.stroke / w.time * 0.2', part: 'breaker', line: '5' },
  { name: 'the wand does not cool', file: 'side.js', from: '2.9, -6e6, 235, 235', to: '2.9, 0, 235, 235', part: 'pool', line: '5' },
  { name: 'the hand lets go at once', file: 'side.js', from: 'pull_hand() {\n', to: 'pull_hand() { this.grab = null;\n', part: 'pool', line: '5' },
  { name: 'a hot ball has no heat', file: 'side.js', from: 'k.w_heat(b, f.perKelvin, heat, f.toAir); if (up)', to: 'k.w_heat(b, f.perKelvin * 1e-3, heat, f.toAir); if (up)', part: 'garden', line: '5' },
  { name: 'a thing in the hand is lost and still asked for', file: 'side.js', from: 'this.k.w_lose(b); this.things.delete(b);', to: 'this.k.w_lose(b); if (this.thrown % 7) this.things.delete(b);', part: 'planet', line: '6' },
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
const DO = { files, stuff, ...Object.fromEntries(NAMES.slice(2).map(n => [n, () => world(n)])) };

if (planted) await plants();
else if (args.length) { for (const n of args) { if (!DO[n]) throw new Error(`no part ${n}: ${NAMES.join(', ')}`); await DO[n](); } process.exit(bad ? 1 : 0); }
else {
  const todo = NAMES.slice(2).reverse().concat(NAMES.slice(0, 2)), said = {}; await Promise.all(Array.from({ length: lanes }, async () => { while (todo.length) { const n = todo.shift(), q = await child(fileURLToPath(import.meta.url), [n, '--repo', repo, ...(file ? ['--kernel', path.resolve(file)] : [])]); said[n] = q; if (q.code) bad++; } }));
  for (const n of NAMES) process.stdout.write(said[n].out); console.log(bad ? `water game: ${bad} part(s) failed` : 'water game: all lines hold'); process.exit(bad ? 1 : 0);
}
