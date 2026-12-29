// docs/water-cube/smoke-waters.mjs: the check of the page's two waters, real water and the kernel's own.
//   node docs/water-cube/smoke-waters.mjs [--page FILE] [--only W7 | --without W7]
// smoke.mjs runs it. It stops with exit code 1 when a line fails. FILE is the page where it is not index.html.
//   W1. The files of the two waters are here, and the page imports them.
//   W2. kernel_s5h.wasm is engine/kernel/kernel_s5h.wasm, byte for byte, with the size and digest that beat-side.js
//       and engine/kernel/pins5h.sha256 name, and every call the engine makes of it is one of its exports.
//   W3. waters.js is what engine/kernel/live5h/waters.mjs writes today from real water's sheet, the own water's sheet
//       (sheet5v.bin) and the builder's numbers (engine/kernel/live5h/own/sheet5v.json). So every number of the own
//       water on the page is the builder's, and none is typed.
//   W4. The page shows no molecules of the one fluid (cube-molecules.js, RANGES.fluid) for the own water.
//       The page writes its words on the own water from waters.js: the two places for them are empty in the file,
//       the page has the switch's two buttons; and where the own water's zoom ends in molecules the page says what
//       they are.
//   W5. The own water's scenes (own-scenes.js): one for each scene of real water; every step inside that water's
//       sliders; every word free of a missing number.
//   W6. The engine on the kernel's beats (beat-engine.js), run here through the messages the page sends it, 9 cells
//       a side:
//       a. real water under a cold top for 30 s ends where the engine on single ticks (walk-engine.js) ends: within
//          0.3 K and 4 kg/m3, root mean square over the wet cells, the bars of live5h/check.mjs;
//       b. the own water's melting and boiling at 1 atm, as the engine reads them from the sheet, are the builder's
//          within 0.5 K, four times the 0.12 K that the sheet's elements keep (briefs/SHEET.md, V4);
//       c. the own water plays the first step of each of its scenes for 20 s from a fresh pool: nothing refused, no
//          mass under 0, the five ledgers 0, at most 1,000 reads off the sheet; under its cold top it grows ice
//          where the scene says it freezes, and none where it says it stays liquid.
//       d. with the own water's top face at its slider's cold end, under its cold guard, the guard acts, no cell is
//          more than 0.5 K colder than the guard holds, and no read leaves the sheet;
//       e. the own water's ice, cold and under the slider's most air, falls on a wall as the cube is tilted, under one
//          gravity and under three: it stays ice, no read leaves the sheet, and no cell packs to more than 5% over
//          the sheet's heaviest ice under that air. On a sheet that ended at 100 MPa a cell packed to six times it.
//   W9. Holon-draw's smoother (smooth.js, engine/crates/holon-draw-fluid), which draws the engine's states:
//       a. holon_draw_fluid.wasm has the size and the digest that smooth.js names and asks for nothing from outside;
//          every call smooth.js makes of it is one of its exports; the share at which it lays the surface is the
//          one at which the drawer's shader looks for it; and the page hands it every state, moves it by the page's
//          clock, tells the engine how far to run, and draws what it gives;
//       b. it draws the eight pictures of the crate's own tests to the digests on their file (tests/pictures.txt): so
//          what those tests hold of the surface and of the clock holds for the module on the page;
//       c. a state that stands gives the same picture at every time: the smoother moves nothing by itself;
//       d. an engine that hears the page's clock runs to the page's goal and stops there, with a state at every step
//          on the way, as fast as it makes them.
//   W7. The own water's molecules under the kernel's own law (cube-own.js):
//       a. kernel_s5g.wasm is engine/kernel/kernel_s5g.wasm, byte for byte, with the size and digest that cube-own.js
//          names; own-law.bin holds the digest that it names, and goes with the sheet that waters.js was read from;
//          own_runs.txt, the runs behind the states the page shows, was made under that law, and every state held;
//       b. two states run here, the liquid at 300 K and steam at 500 K: the box's heat and weight are the cell's, and
//          with the bath off its energy keeps itself (the bars of own_runs.mjs);
//       c. a state the module's box cannot hold falls to the model, and the page says why in its own words.
//   W8. The air's molecules (air-law.js). Where the page holds the law solved from the electrons: each pair's second
//       virial by the page's own function is the one that was sent, and a box of air keeps its energy
//       (engine/kernel/water_runs/page/air.mjs says how, and the bars). Where it holds none, the page says that the
//       air is a published model.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const HERE = new URL('./', import.meta.url), ROOT = new URL('../../', import.meta.url), at = process.argv.indexOf('--page');
const part = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; }, asks7 = part('--without') !== 'W7', only7 = part('--only') === 'W7';
let bad = 0;
const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };
const read = (f) => fs.readFileSync(new URL(f, HERE)), sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

if (!only7) await waters();
if (asks7) { await molecules(); await air(); }
console.log(bad ? `smoke-waters: ${bad} FAILED` : 'smoke-waters: all ok');
process.exit(bad ? 1 : 0);

async function waters() {
// W1
const files = ['beat-engine.js', 'beat-side.js', 'own-scenes.js', 'waters.js', 'kernel_s5h.wasm', 'sheet5v.bin', 'smooth.js', 'holon_draw_fluid.wasm', 'cube-draw.js', 'sheet5.bin', 'cube-scenes.js', 'walk-engine.js', 'kernel_s5f.wasm'];
const missing = files.filter((f) => !fs.existsSync(new URL(f, HERE)));
line(missing.length === 0, `W1 the two waters' files are here` + (missing.length ? ` (missing: ${missing.join(', ')})` : ` (${files.slice(0, 8).join(', ')})`));
if (missing.length) process.exit(1);
const page = at > 0 ? fs.readFileSync(process.argv[at + 1], 'utf8') : read('index.html').toString('utf8');
const imports = ['./beat-side.js', './own-scenes.js', './waters.js', './smooth.js'].filter((f) => !page.includes(`from "${f}"`));
line(imports.length === 0, `W1 the page imports beat-side.js, own-scenes.js, waters.js and smooth.js` + (imports.length ? ` (not ${imports.join(', ')})` : ''));

// W2
const SIDE = await import(new URL('beat-side.js', HERE)), engineText = read('beat-engine.js').toString('utf8');
const kernel = read(SIDE.KERNEL.file), kernelRepo = new URL('engine/kernel/' + SIDE.KERNEL.file, ROOT), pins = fs.readFileSync(new URL('engine/kernel/pins5h.sha256', ROOT), 'utf8');
line(fs.existsSync(kernelRepo) && Buffer.compare(kernel, fs.readFileSync(kernelRepo)) === 0 && kernel.length === SIDE.KERNEL.size && sha(kernel) === SIDE.KERNEL.sha256 && pins.includes(`${sha(kernel)}  ${SIDE.KERNEL.file}`),
  `W2 ${SIDE.KERNEL.file} is engine/kernel/${SIDE.KERNEL.file} (${kernel.length} bytes, sha256 ${sha(kernel)}), and beat-side.js and pins5h.sha256 name that digest`);
{
  const has = new Set(WebAssembly.Module.exports(new WebAssembly.Module(kernel)).map((x) => x.name));
  const made = [...new Set([...engineText.matchAll(/\bX\.([a-z]+_[a-z0-9_]*)\b/g)].map((m) => m[1]).concat([...engineText.matchAll(/this\.call\('([a-z0-9_]+)'/g)].map((m) => m[1])))];
  const lacking = made.filter((nm) => !has.has(nm));
  line(made.length >= 20 && lacking.length === 0, `W2 every call the engine makes of the kernel is one of that module's exports (${made.length} names of its ${has.size})` + (lacking.length ? `; not in the module: ${lacking.join(', ')}` : ''));
}

// W3
const WATERS = (await import(new URL('waters.js', HERE))).default, M = await import(new URL('engine/kernel/live5h/waters.mjs', ROOT));
const sheets = { real: read(WATERS.real.sheet.file), own: read(WATERS.own.sheet.file) };
{
  const json = fs.readFileSync(new URL('engine/kernel/live5h/own/sheet5v.json', ROOT), 'utf8'), widen = new URL('engine/kernel/live5h/own/widen.json', ROOT), wide = fs.existsSync(widen) ? fs.readFileSync(widen, 'utf8') : null, readings = fs.readFileSync(new URL('engine/kernel/live5h/own/readings.json', ROOT), 'utf8');
  let again = { real: {}, own: {} }; try { again = M.watersOf(fileURLToPath(HERE), json, sheets.own, wide, readings); } catch (e) { line(false, `W3 waters.mjs does not take the own water's sheet: ${e.message}`); }
  { const N = JSON.parse(json).numbers, w = wide ? JSON.parse(wide) : { widen: 1, of: [] }, E = WATERS.own.errors, f = (k) => N[k].error * (w.of.includes(k) ? w.widen : 1), rows = [['the liquid boils at 1 atm', E.boil, 1], ['ice melts at 1 atm', E.melt, 1], ['critical temperature', E.crit[0], 1], ['critical pressure', E.crit[1], 1e6]], off = rows.filter(([k, e, u]) => Math.abs(e / (u * f(k)) - 1) > 1e-12);
    line(off.length === 0, `W3 each error the page prints is the sheet's times the factor laid beside it (${w.widen}, for ${w.of.length} numbers): ${rows.map(([k, e, u]) => `${k} ${(e / u).toPrecision(2)}`).join(', ')}` + (off.length ? `; not so: ${off.map(([k]) => k).join(', ')}` : '')); }
  const differ = ['real', 'own'].flatMap((k) => Object.keys({ ...again[k], ...WATERS[k] }).filter((f) => !same(again[k][f], WATERS[k][f])).map((f) => `${k}.${f}`));
  line(differ.length === 0 && read('waters.js').toString('utf8') === M.textOf(again), `W3 waters.js is what waters.mjs writes from the sheets and the builder's sheet5v.json` + (differ.length ? `; these differ: ${differ.join(', ')}` : ` (${WATERS.own.law}; its sheet ${WATERS.own.sheet.bytes} bytes, sha256 ${WATERS.own.sheet.sha256})`));
  line(WATERS.real.sheet.file === 'sheet5.bin' && ['real', 'own'].every((k) => sha(sheets[k]) === WATERS[k].sheet.sha256 && sheets[k].length === WATERS[k].sheet.bytes), `W3 each water's sheet has the size and the digest that waters.js names`);
}

// W4
{
  const empty = ['whose-own', 'sheet-own'].filter((id) => !page.includes(`<span id="${id}"></span>`)), buttons = ['real', 'own'].filter((k) => !new RegExp(`<button[^>]*data-water="${k}"`).test(page));
  const fills = ['whose-own', 'sheet-own'].filter((id) => !page.includes(`$("${id}").textContent = `));
  line(empty.length === 0 && fills.length === 0, `W4 the page's words on the own water are written from waters.js, and their two places are empty in the file` + (empty.length || fills.length ? ` (not so: ${[...empty, ...fills].join(', ')})` : ''));
  const says4 = page.includes('else if (waterOn === "own" && kind !== "air") $("m-what").textContent += ` These molecules are TIP4P/2005, a published model of real water') && page.includes("They are not the kernel's own water. ${mol.why || \"\"}`;"), own4 = page.includes("if (own) $(\"m-what\").textContent += ` These molecules are the kernel's own water. The kernel moves them");
  line(says4 && own4, `W4 where the own water's zoom ends in molecules, the page says whose they are: the kernel's own water moved by the kernel, or TIP4P/2005, a published model of real water, with the reason`);
  // the molecules of the one fluid over real water's critical point are not shown for the own water
  const MOL = await import(new URL('cube-molecules.js', HERE)), OWN = await import(new URL('cube-own.js', HERE)), i0 = page.indexOf('const molSays = '), i1 = page.indexOf('\n    };', i0);
  let says = null; try { says = new Function('waterOn', 'isFluid', 'WATERS', 'molVerdict', 'ownRange', page.slice(i0, i1 + 7) + ' return molSays;'); } catch (e) { says = null; }
  const hot = { T: MOL.RANGES.fluid.tLo + 10, rho: 500 }, cool = { T: 300, rho: 997 }, uses = page.split('molVerdict(').length - 1;
  const v = says && i0 > 0 ? ['own', 'real', 'own'].map((w, i) => says(w, MOL.isFluid, WATERS, MOL.molVerdict, OWN.ownRange)('water', { water: i < 2 ? hot : cool })) : null;
  line(!!v && !v[0].ok && v[1].ok && v[2].ok && uses === 1 && /\d K/.test(v[0].why || ''), `W4 the page shows no molecules of the one fluid for the own water: at ${hot.T} K it refuses the own water and shows real water, at 300 K it shows both, and the page asks the model's verdict in that one place`
    + ` (the own water's slider ends at ${WATERS.own.thi} K; the model's fluid begins at ${MOL.RANGES.fluid.tLo} K)`);
  line(buttons.length === 0, `W4 the page has the switch's two buttons, real water and the kernel's own` + (buttons.length ? ` (missing: ${buttons.join(', ')})` : ''));
}

{
  const OS = await import(new URL('own-scenes.js', HERE)), rows = OS.sideBySide(WATERS), n = (t) => Number(t.replace(/[^\d.−+-]/g, '').replace('−', '-')), R = { ...WATERS.real.side, tc: WATERS.real.crit[0] }, O = { ...WATERS.own.side, tc: WATERS.own.crit[0] };
  const want = [['Ice weighs', 'ice', 1], ['Water weighs', 'liquid', 1], ['Ice melts', 'melt', 0], ['Water boils', 'boil', 0], ['Water and steam', 'tc', 0]], wrong = [];
  for (const [name, k, part] of want) { const r = rows.find((q) => q.name.startsWith(name)); if (!r) { if (R[k] && O[k]) wrong.push(name); continue; } const a = Number(r.real.split(' ')[0].replace(',', '')), b = Number(r.own.split(' ')[0].replace(',', '')), d = r.off === 'the same' ? 0 : n(r.off.replace('kg/m³', '')); if (Math.abs(a - R[k]) > 0.51 || Math.abs(b - O[k]) > 0.51 || Math.abs(d - (part ? 100 * (O[k] / R[k] - 1) : b - a)) > 0.06) wrong.push(`${name}: ${r.real}, ${r.own}, ${r.off}`); }
  { const say = OS.lawWords(WATERS.own), num = OS.lawWords({ law: 'law 7 of the module x, in counts' }), dig = OS.lawWords({ law: 'the law 0x12 on the module x, the spread walk' }), told = /in counts|spread walk/.test(WATERS.own.law);
    line(num.startsWith("It is the kernel's law 7, and the small quantum") && dig === 'The small quantum trembling of its atoms is counted in. ' && told === /trembling/.test(say) && page.includes('lawWords(W)'), `W4 the page names the law by its number where it has one, and a law of a digest alone gets none (${say.trim()})`); }
  { const mod = new WebAssembly.Module(fs.readFileSync(new URL('kernel_s5h.wasm', HERE))), sw = (b) => { const X = new WebAssembly.Instance(mod, {}).exports; new Uint8Array(X.memory.buffer).set(b, X.p_base()); X.p_boot(b.length); const d = (T) => { X.p_tp(T, 101325); return 1 / X.p_out(2); }; return 1e4 * Math.log(d(298) / d(302)) / 4; }, r = rows.find((q) => q.name.startsWith('Swells')), a = sw(sheets.real), b = sw(sheets.own), off = r ? n(r.off) : NaN;
    line(!!r && Math.abs(parseFloat(r.real) - a) < 0.1 && Math.abs(parseFloat(r.own) - b) < 0.1 && Math.abs(off - 100 * (b / a - 1)) < 2, `W4 how far the liquid swells is each sheet's own, read again over 4 K: ${a.toFixed(2)} and ${b.toFixed(2)} parts in 10,000 for a kelvin; the page has ${r ? `${r.real}, ${r.own}, ${r.off}` : 'no row'}`); }
  { const m = page.match(/gave its water ([\d,]+) and ([\d,]+) kg\/m³ at 300 K, so that weight is good to about (\d+) kg\/m³/), k = m && m.slice(1).map((x) => Number(x.replace(',', '')));
    line(!!m && k[1] === Math.round(O.liquid) && Math.abs(k[1] - k[0]) === k[2], `W4 the page says how good its water's weight at 300 K is, and the weight laid is the second it names (${m ? k.join(', ') : 'no words'})`); }
  const T = R.melt - 273.1525, V = R.boil - 373.1243;
  line(rows.length >= 6 && wrong.length === 0 && Math.abs(T) < 0.01 && Math.abs(V) < 0.01 && rows.every((r) => !/NaN|undefined/.test(JSON.stringify(r))) && page.includes('for (const r of sideBySide(WATERS))') && page.includes('+ missWords(WATERS)') && page.includes('<tbody id="side-rows"></tbody>'), `W4 the side by side has ${rows.length} rows, each from waters.js, and what each is off by is the own water's less real water's (${rows.map((r) => `${r.name} ${r.real}, ${r.own}, ${r.off}`).join('; ')})` + (wrong.length ? `; wrong: ${wrong.join('; ')}` : ''));
}

// W5
const SC = await import(new URL('cube-scenes.js', HERE)), OS = await import(new URL('own-scenes.js', HERE)), OF = OS.scenesOf(WATERS), W = WATERS.own, PBOT = 1e-3;
{
  const lacks = Object.keys(SC.SCENES).filter((k) => !OF.own[k] || !OF.own[k].steps.length), out = [], words = [];
  for (const [name, sc] of Object.entries(OF.own)) sc.steps.forEach((st, i) => {
    if (!(st.T >= W.tlo && st.T <= W.thi) || (st.p !== undefined && !(st.p >= PBOT && st.p <= W.ptop / SC.ATM * (1 + 1e-12)))) out.push(`${name} ${i + 1}: ${st.T} K, ${st.p} atm`);
    if (!st.say || /undefined|NaN|null|Infinity/.test(st.say) || (i + 1 < sc.steps.length) !== !!st.until) words.push(`${name} ${i + 1}`);
  });
  line(OF.real === SC.SCENES && lacks.length === 0, `W5 real water plays cube-scenes.js as it stands, and the own water has a scene for each of its ${Object.keys(SC.SCENES).length}` + (lacks.length ? ` (none for ${lacks.join(', ')})` : ''));
  line(out.length === 0, `W5 every step of the own water's scenes is inside its sliders, ${W.tlo} to ${W.thi} K and ${PBOT} to ${(W.ptop / SC.ATM).toFixed(0)} atm` + (out.length ? ` (outside: ${out.join('; ')})` : ''));
  line(words.length === 0, `W5 every step has its words, with no number missing, and every step but a scene's last has its end` + (words.length ? ` (not so: ${words.join(', ')})` : ''));
}

// W6: an engine on this thread, asked by messages as the page asks its worker
class Engine {
  constructor(text, kernelBytes, water, more = {}) {
    const root = {}, asks = new Map(); this.id = 0; this.asks = asks; this.error = null; this.scope = {};
    new Function('self', text)(root);
    root.walkEngine((m) => { if (m.t === 'frame') { if (this.onstate) this.onstate(m); this.tell(m.cells ? { t: 'buf', cells: m.cells } : { t: 'buf', a: m.a, b: m.b }); } else if (m.t === 'error') this.error = m.msg; else if (asks.has(m.id)) { asks.get(m.id)(m); asks.delete(m.id); } }, this.scope);
    this.tell({ t: 'init', kernel: kernelBytes, sheet: sheets[water], water: WATERS[water], n: 9, T: 300, slice: 200, ...more });
  }
  tell(m) { this.scope.onmessage({ data: m }); }
  ask(t) { const id = ++this.id; return new Promise((done) => { this.asks.set(id, done); this.tell({ t, id }); }); }
  async run(set, seconds) {
    this.tell({ t: 'set', ...set }); this.tell({ t: 'pause', on: false }); this.tell({ t: 'add', dt: seconds });
    // an engine that stops, or does not reach its time in a minute of this machine, ends the check with a red line
    let s; const t0 = Date.now();
    do { await new Promise((d) => setTimeout(d, 10)); if (this.error) throw new Error(this.error); s = await Promise.race([this.ask('state'), new Promise((d) => setTimeout(d, 5000, null))]); if (this.error) throw new Error(this.error); if (!s || Date.now() - t0 > 60000) throw new Error('the engine did not reach its time'); } while (s.time < s.goal);
    this.tell({ t: 'pause', on: true }); return { s, c: (await this.ask('cells')).c };
  }
  end() { this.tell({ t: 'pause', on: true }); this.scope.onmessage = () => {}; }
}
const rho = (c) => { const R = new Float64Array(c.T.length); for (let i = 0; i < R.length; i++) R[i] = c.D[i] * ((1 - c.IV[i]) * c.RL[i] + c.IV[i] * c.RI[i]) + c.FV[i] * c.RV[i]; return R; };
try {
  // a
  const set = { faces: 'top', tempK: 213, pressAtm: 20 }, tick = new Engine(read('walk-engine.js').toString('utf8'), read('kernel_s5f.wasm'), 'real'), old = await tick.run(set, 30); tick.end();
  const beat = new Engine(engineText, kernel, 'real'), got = await beat.run(set, old.s.time); beat.end();
  const x = rho(got.c), y = rho(old.c); let t = 0, r = 0, n = 0;
  for (let i = 0; i < x.length; i++) if (got.c.ST[i] && old.c.ST[i]) { t += (got.c.T[i] - old.c.T[i]) ** 2; r += (x[i] - y[i]) ** 2; n++; }
  const dT = Math.sqrt(t / n), dR = Math.sqrt(r / n);
  line(n > 0 && dT <= 0.3 && dR <= 4 && got.s.ledgers.every((q) => q === 0) && got.s.s.ice > 0 && old.s.s.ice > 0, `W6a real water under a cold top, ${old.s.time.toFixed(2)} s: the engine on beats ends ${dT.toPrecision(3)} K and ${dR.toPrecision(3)} kg/m3 from the engine on ticks, root mean square over ${n} cells (bars 0.3 and 4); ice ${(100 * got.s.s.ice).toFixed(2)}% and ${(100 * old.s.s.ice).toFixed(2)}%; ${got.s.beats} beats against ${old.s.ticks} ticks`);
  // b
  const e = new Engine(engineText, kernel, 'own'), first = await e.run({ faces: 'none', tempK: 300, pressAtm: 1 }, 0.5); e.end();
  const dm = first.s.s.meltSet - W.melt, db = first.s.s.boilSet - W.boil;
  line(Math.abs(dm) <= 0.5 && Math.abs(db) <= 0.5, `W6b the own water at 1 atm: the engine reads its melting at ${first.s.s.meltSet.toFixed(3)} K and its boiling at ${first.s.s.boilSet.toFixed(3)} K from the sheet, ${dm.toFixed(3)} and ${db.toFixed(3)} K from the builder's ${W.melt.toFixed(3)} and ${W.boil.toFixed(3)} (bar 0.5)`);
  // c
  const told = [];
  for (const [name, sc] of Object.entries(OF.own)) {
    const st = sc.steps[0], en = new Engine(engineText, kernel, 'own'), { s } = await en.run({ faces: st.faces, tempK: st.T, ...(st.p !== undefined ? { pressAtm: st.p } : {}) }, 20); en.end();
    const clean = s.counts.bad === 0 && s.counts.neg === 0 && s.counts.off <= 1000 && s.ledgers.every((q) => q === 0);
    const ice = name !== 'freeze' ? true : /stays liquid/.test(st.say) ? s.s.ice === 0 : s.s.ice > 0;
    told.push(`${name} ${clean && ice ? 'clean' : 'NOT CLEAN'}${name === 'freeze' ? `, ice ${(100 * s.s.ice).toFixed(2)}%` : ''}${s.counts.off ? `, ${s.counts.off} reads off the sheet` : ''}`);
    if (!clean || !ice) bad++;
  }
  line(told.every((q) => !q.includes('NOT')), `W6c the own water, the first step of each scene for 20 s: ${told.join('; ')}`); if (told.some((q) => q.includes('NOT'))) bad--;
  // d
  if (W.tlo < W.guards[1]) {
    const g = new Engine(engineText, kernel, 'own'), { s } = await g.run({ faces: 'top', tempK: W.tlo, pressAtm: 20 }, 400); g.end();
    line(s.counts.guards > 0 && s.s.tMin >= W.guards[1] - 0.5 && s.counts.off === 0 && s.ledgers.every((q) => q === 0), `W6d the own water's top at ${W.tlo} K for 400 s, under the cold guard's ${W.guards[1]} K: the guard acts ${s.counts.guards} times, the coldest cell is at ${s.s.tMin.toFixed(2)} K, ${s.counts.off} reads leave the sheet`);
  }
  // e
  const falls = [];
  for (const gravG of [1, 3]) {
    const f = new Engine(engineText, kernel, 'own', { T: W.tlo }), set = { faces: 'all', tempK: W.tlo, pressAtm: W.ptop / SC.ATM, gravG, tiltXDeg: 60, tiltYDeg: -17 }; let s, most = 0, top = 0; f.onstate = (m) => { top = Math.max(top, m.s.pMax); };
    for (let k = 0; k < 8; k++) { const r = await f.run(set, 3); s = r.s; const c = r.c; for (let i = 0; i < c.T.length; i++) if (c.ST[i] && c.D[i] > 0.5) most = Math.max(most, c.D[i] * ((1 - c.IV[i]) * c.RL[i] + c.IV[i] * c.RI[i])); }
    f.end(); falls.push([s.s.ice > 0.999 && s.counts.off === 0 && s.counts.bad === 0 && most < 1.05 * W.states.heavy && s.ledgers.every((q) => q === 0), `under ${gravG} g ${(100 * s.s.ice).toFixed(1)}% ice after ${s.time.toFixed(0)} s, ${s.counts.off} reads off the sheet, the heaviest cell ${most.toFixed(0)} kg/m3, ${(top / 1e6).toFixed(0)} MPa at most`]);
  }
  line(falls.every((x) => x[0]), `W6e the own water's ice at ${W.tlo} K under ${(W.ptop / SC.ATM).toFixed(0)} atm falls on a wall: ${falls.map((x) => x[1]).join('; ')} (its heaviest ice at rest ${W.states.heavy})`);
} catch (e) { line(false, `W6 the engine stopped: ${String(e.message).split('\n')[0]}`); }

// W9
try {
  // a
  const SM = await import(new URL('smooth.js', HERE)), text = read('smooth.js').toString('utf8'), bytes = read(SM.SMOOTHER.file);
  line(bytes.length === SM.SMOOTHER.size && sha(bytes) === SM.SMOOTHER.sha256, `W9a ${SM.SMOOTHER.file} has the size and the digest that smooth.js names (${bytes.length} bytes, sha256 ${sha(bytes)})`);
  const mod = new WebAssembly.Module(bytes), has = new Set(WebAssembly.Module.exports(mod).map((x) => x.name));
  const calls = [...new Set([...text.matchAll(/\bX\.(fd_[a-z_]+)\b/g)].map((m) => m[1]))], lacks = calls.filter((k) => !has.has(k)), needs = WebAssembly.Module.imports(mod);
  line(calls.length >= 12 && lacks.length === 0 && needs.length === 0, `W9a every call smooth.js makes of the module is one of its exports (${calls.length}), and the module asks for ${needs.length} things from outside` + (lacks.length ? `; not in the module: ${lacks.join(', ')}` : ''));
  const looks = [...read('cube-draw.js').toString('utf8').matchAll(/(?:condensed|denseAt\(worldToVoxel\(\w+\)\)) > ([\d.]+)/g)].map((m) => Number(m[1])), M = await SM.createSmoother(bytes);
  line(looks.length === 3 && looks.every((x) => Math.fround(x) === M.level()), `W9a the module lays the surface at a wet share of ${M.level().toFixed(2)}, and the drawer's shader looks for it at ${looks.join(', ')}`);
  const wires = ['onState: (m) => { if (k === waterOn) player.put(k, m);', 'player.tick(state.paused ? 0 : dt, state.pace === "max" ? Infinity : state.pace);', 'walk.play(player.goal(), player.step());', 'const got = player.draw(cubeNow().supercrit);', 'if (got) { drawer.upload(got.phase, got.air);'], cut = wires.filter((x) => !page.includes(x));
  line(cut.length === 0, `W9a the page hands the smoother the engine's states, moves it by its own clock, tells the engine how far to run and draws what it gives` + (cut.length ? ` (not in the page: ${cut.join(' ; ')})` : ''));
  // b: the states of the crate's test, in whole sixteenths and sixty-fourths
  const laid = (n, k) => { const nc = n ** 3, o = new Float32Array(8 * nc); for (let c = 0; c < nc; c++) {
    const x = c % n, y = ((c / n) | 0) % n, z = (c / n / n) | 0, h = 5 * n + 3 * x + 2 * y + 4 * k, s = Math.min(16, Math.max(0, h - 16 * z)), cold = z + 2 >= ((h / 16) | 0) ? (x + y + k) % 5 : 0;
    o[nc + c] = s * cold / 64; o[c] = s * (4 - cold) / 64; o[2 * nc + c] = s > 0 ? 260 + (7 * x + 3 * y + 11 * z + k) % 64 : 0;
    if (s === 0) { o[3 * nc + c] = ((x + z + k) % 9) / 8; o[4 * nc + c] = ((y * z + k) % 5) / 16; } else o[6 * nc + c] = ((x * y + z) % 4) / 8;
    o[7 * nc + c] = (s > 0 && s < 16 ? 1 : 0) + 2 * (cold > 0 ? (x + y) % 7 : 0); } return o; };
  const words = (a) => new Uint32Array(a.buffer, a.byteOffset, a.length / 2); let got = '';
  for (const n of [9, 15]) {
    for (let k = 0; k < 4; k++) M.put('test', { cells: laid(n, k), time: 0.25 * k, work: k / 16, s: { pools: 1, n, dz: 1580 / n } });
    for (let i = 1; i <= 48; i++) { const t = M.tick(1 / 64, 5); if (i % 12) continue; const p = M.draw(i === 48); let h = 0x811c9dc5; if (p) for (const a of [p.phase, p.air]) if (a) for (const w of words(a)) h = Math.imul(h ^ w, 0x01000193); got += `${n} ${i} ${t} ${p ? (p.air ? 3 : 1) : 0} ${(h >>> 0).toString(16).padStart(8, '0')}\n`; }
  }
  const file = fs.readFileSync(new URL('engine/crates/holon-draw-fluid/tests/pictures.txt', ROOT), 'utf8'), one = file.split('\n').filter(Boolean);
  line(got === file && one.length === 8, `W9b the page's module draws the ${one.length} pictures of the crate's tests to their digests` + (got === file ? ` (${one.map((l) => l.split(' ')[4]).join(', ')})` : `; drawn: ${got.split('\n').join(' | ')}`));
  // c
  const still = laid(9, 2), copy = []; for (const t of [1, 2, 5]) { M.put('still', { cells: still, time: t, work: t / 100, s: { pools: 1, n: 9, dz: 170 } }); for (let i = 0; i < 40; i++) M.tick(1 / 60, 5); const p = M.draw(false); if (p) copy.push(Buffer.from(new Uint8Array(p.phase.buffer, p.phase.byteOffset, p.phase.byteLength)).toString('latin1') + (p.air ? sha(Buffer.from(new Uint8Array(p.air.buffer, p.air.byteOffset, p.air.byteLength))) : '')); }
  const rest = M.draw(false); line(copy.length === 3 && copy.every((x) => x === copy[0]) && rest === null, `W9c a state that stands gives one picture at ${copy.length} times of the water, by bits, and none anew while nothing changes`);
  // d
  const e = new Engine(engineText, kernel, 'own', { pace: 5 }), seen = [], G = 3, STEP = 0.1; e.onstate = (m) => seen.push([m.time, m.work]);
  e.tell({ t: 'set', faces: 'none', tempK: 300, pressAtm: 1 }); e.tell({ t: 'shove', ax: 8, ay: 5, az: 0 }); e.tell({ t: 'play', goal: G, step: STEP }); const t0 = Date.now(); let last = null;
  while (Date.now() - t0 < 30000) { await new Promise((d) => setTimeout(d, 10)); if (e.error) throw new Error(e.error); last = await e.ask('state'); if (last.time >= G) break; }
  const took = Date.now() - t0; await new Promise((d) => setTimeout(d, 60)); const end = await e.ask('state'); e.end(); const T = seen.map((x) => x[0]), gap = Math.max(...T.slice(1).map((t, i) => t - T[i])), beat = 8 * end.s.dt;
  line(end.time >= G && end.time < G + beat && T.length >= 0.7 * G / STEP && gap < STEP + beat && took < 0.66 * 33 * T.length && T.every((t, i) => !i || t > T[i - 1]) && seen.every((x, i) => !i || x[1] >= seen[i - 1][1]), `W9d told to run to ${G} s of the water with a state every ${STEP} s, the engine sends ${T.length} states, ${gap.toFixed(3)} s apart at most, in ${took} ms of the clock (one every 33 ms would take ${33 * T.length}), and stands at ${end.time.toFixed(3)} s`);
} catch (e) { line(false, `W9 the smoother stopped: ${String(e.message).split('\n')[0]}`); }
}

async function air() {
  const law = (await import(new URL('air-law.js', HERE))).default, MOL = await import(new URL('cube-molecules.js', HERE)), page = at > 0 ? fs.readFileSync(process.argv[at + 1], 'utf8') : read('index.html').toString('utf8');
  const d = MOL.startOf('air', { T: 300, p: 101325, xw: 0.03 }), told = ['air-whose', 'air-long', 'air-short', 'air-borrow'].filter((id) => !page.includes(`id="${id}"></span>`));
  line(told.length === 0 && page.includes('under it. ${airSays}`;') && !!d.air === !!law && (law ? /solved from their electrons.*outside program, pyscf.*on trial.*no part of the kernel.*water vapour/.test(MOL.airSays) : /published model/.test(MOL.airSays)), `W8 the page says whose the air is: ${MOL.airSays}`);
  if (law) for (const [ok, t] of (await import(new URL('engine/kernel/water_runs/page/air.mjs', ROOT))).lines(law)) line(ok, `W8 ${t}`);
}

async function molecules() {
  const O = await import(new URL('cube-own.js', HERE)), MOL = await import(new URL('cube-molecules.js', HERE)), W = (await import(new URL('waters.js', HERE))).default, RUN = await import(new URL('engine/kernel/water_runs/page/own_runs.mjs', ROOT));
  const page = at > 0 ? fs.readFileSync(process.argv[at + 1], 'utf8') : read('index.html').toString('utf8');
  // a
  const kernel = read(O.OWN_KERNEL.file), law = read(O.LAW.file), says = '0x' + law.readBigUInt64LE(law.length - 8).toString(16).padStart(16, '0'), log = fs.readFileSync(new URL('engine/kernel/water_runs/page/own_runs.txt', ROOT), 'utf8');
  line(Buffer.compare(kernel, fs.readFileSync(new URL('engine/kernel/' + O.OWN_KERNEL.file, ROOT))) === 0 && kernel.length === O.OWN_KERNEL.size && sha(kernel) === O.OWN_KERNEL.sha256, `W7a ${O.OWN_KERNEL.file} is engine/kernel/${O.OWN_KERNEL.file} (${kernel.length} bytes, sha256 ${sha(kernel)}), and cube-own.js names that digest`);
  line(law.length === O.LAW.size && says === O.LAW.digest && (process.env.REHEARSAL ? O.LAW.of === `a rehearsal beside ${W.own.law}` : O.LAW.of === W.own.law), `W7a ${O.LAW.file} holds the law ${says}, which cube-own.js names, and it ${process.env.REHEARSAL ? 'is laid as a rehearsal, beside another law\'s sheet' : `goes with the sheet of waters.js (${W.own.law})`}` + (O.LAW.of === W.own.law || process.env.REHEARSAL ? '' : `; cube-own.js says ${O.LAW.of}`));
  { const { steam, ...sheet } = W.own.states, same = (a, b) => JSON.stringify(a) === JSON.stringify(b); line(same(O.SHEET, sheet) && same(MOL.RANGES.ownSteam.line, steam), `W7a the molecules' boxes are laid by the weights of the page's own sheet (${O.SHEET.water.length} of the liquid, ${steam.length} of the steam)`); }
  const lines = log.split('\n').filter((l) => /^(ok {2}|MISS)/.test(l)), lost = RUN.RUNS.filter(([n]) => !lines.some((l) => l.startsWith(`ok    ${n}: `)));
  line(log.includes(says) && lost.length === 0 && lines.length === RUN.RUNS.length, `W7a own_runs.txt: ${lines.length} states run under that law, and each held` + (lost.length ? ` (not ${lost.map(([n]) => n).join(', ')})` : ''));
  // b
  try {
    const K = RUN.engine(law);
    for (const name of ['water 300', 'steam 500']) { const r = RUN.run(K, name, RUN.RUNS.find(([n]) => n === name)[1], 1, 0.75); line(r.miss.length === 0, `W7b ${r.text.slice(6)}`); }
  } catch (e) { line(false, `W7b the kernel's box stopped: ${String(e.message).split('\n')[0]}`); }
  // c
  const i0 = page.indexOf('const molSays = '), i1 = page.indexOf('\n    };', i0), of = new Function('waterOn', 'isFluid', 'WATERS', 'molVerdict', 'ownRange', page.slice(i0, i1 + 7) + ' return molSays;');
  const own = of('own', MOL.isFluid, W, MOL.molVerdict, O.ownRange), real = of('real', MOL.isFluid, W, MOL.molVerdict, O.ownRange), thin = { T: W.own.boil + 1, rho: MOL.steamMost(W.own.boil + 1, true) / 1.05 }, cell = { T: 300, rho: W.own.rho300[0], kind: 1 }, a = own('steam', { steam: thin }), b = own('water', { water: cell }), c = real('water', { water: { ...cell, rho: 997 } });
  line(a.ok && a.own === false && /6\.5 nm.*13\.1 kg/.test(a.why || '') && b.ok && b.own === true && c.ok && !c.own && !!O.plan({ phase: 'steam', ...thin }).why, `W7c its own steam where it boils, ${thin.T.toFixed(0)} K and ${thin.rho.toFixed(2)} kg/m3, is too thin for the module's box and falls to the model (the page says: ${a.why}); the own liquid at 300 K is the kernel's; real water's is the model's`);
  const out = []; for (const [part, R] of Object.entries(O.OWN_RANGES)) for (const T of [R.tLo, R.tHi]) for (const rho of [R.rhoLo, R.rhoHi]) { const p = O.plan(MOL.startOf(part, { T, rho, kind: part === 'ice' ? 2 : 1 })); if (p.why || Math.max(p.side, part === 'steam' ? p.tall : 0) > O.LMOST) out.push(`${part} ${T} K ${rho}`); }
  line(out.length === 0, `W7c every corner of the states the page shows is a box the module takes` + (out.length ? ` (not ${out.join(', ')})` : ''));
}
