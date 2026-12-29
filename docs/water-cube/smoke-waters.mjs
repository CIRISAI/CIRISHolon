// docs/water-cube/smoke-waters.mjs: the check of the page's two waters, real water and the kernel's own.
//   node docs/water-cube/smoke-waters.mjs [--page FILE] [--only LIST | --without LIST]
// smoke.mjs runs it. It stops with exit code 1 when a line fails. FILE is the page where it is not index.html. LIST
// names lines of this list, with commas between them, like W6c,W11 or W7b. W7 stands for W7 and W8.
//   W1. The files of the two waters are here, and the page imports them.
//   W2. kernel_s6c.wasm is engine/kernel/kernel_s6c.wasm, byte for byte, with the size and digest that beat-side.js
//       and engine/kernel/pins6c.sha256 name, and every call the engine makes of it is one of its exports.
//   W3. waters.js is what engine/kernel/live5h/waters.mjs writes today from real water's sheet, the own water's sheet
//       (sheet6b.bin), the builder's numbers and the readings that it built from (sheet6b.json, readings.json and
//       pressed.json in engine/kernel/live5h/own). So every number of the own water on the page is the builder's, and
//       none is typed.
//   W4. The own water's one fluid is shown by the kernel's molecules where they were run, and never by the model's.
//       The page writes its words on the two waters from waters.js: the four places for them are empty in the file.
//       What it says that the own sheet holds, that its walks read, and why each slider ends where it does, agrees
//       with the builder's files. The page has the switch's two buttons; and where the own water's zoom ends in
//       molecules the page says what they are.
//   W5. The own water's scenes (own-scenes.js): one for each scene of real water; every step inside that water's
//       sliders; every word free of a missing number. The two scenes of pressed ice are held against the two sheets,
//       read here by the kernel: the own water is that ice at the step and at a tenth of its pressure to either side,
//       or 19 K hotter, and each water changes its phase at the place that the words name, within 1% of a pressure
//       and 2 K. Where its sheet has no such ice there, the words say what it is.
//   W6. The engine on the kernel's beats (beat-engine.js), run here through the messages the page sends it, 9 cells
//       a side where no other size stands. It runs in whole pieces of the cube's time and no clock cuts them, so each
//       run repeats itself on any machine:
//       a. real water under a cold top for 30 s ends where the engine on single ticks (walk-engine.js) ends: within
//          0.3 K and 4 kg/m3, root mean square over the wet cells, the bars of live5h/check.mjs;
//       b. the own water's melting and boiling at 1 atm, as the engine reads them from the sheet, are the builder's
//          within 0.5 K, four times the 0.12 K that the sheet's elements keep (briefs/SHEET.md, V4);
//       c. each water plays each of its scenes from a fresh pool with the page's push, through all the steps and 20 s
//          past the start of the last one, and the own water's Triple point plays to 60 s at 15 cells a side too:
//          every step with an end ends within 120 s, nothing is refused, no mass is under 0, the five ledgers are 0,
//          and at most 1,000 reads leave the sheet. Under its cold top the own water grows ice where the scene says
//          it freezes, and none where it says it stays liquid;
//       d. with the own water's top face at its slider's cold end, under its cold guard, the guard acts, no cell is
//          more than 0.5 K colder than the guard holds, and no read leaves the sheet;
//       e. the own water's cold ice falls on a wall as the cube is tilted, under one gravity and under three, in
//          pieces of 3 s: ordinary ice under 700 atm, and what the sheet has under the slider's most air, once it is
//          pressed. It stays ice, no read leaves the sheet, no cell is pressed past the sheet's end, and none packs to
//          more than 5% over that ice's weight at rest. On a sheet that ends at 100 MPa a cell packs to six times it;
//       f. a time that lies a billionth of a second past the last beat asks for no beat, in both waters: after a hard
//          pull such a time is asked for 20 times, a tenth of a second apart. The kernel's digest of the water is
//          the same with these asks and without them, and no read leaves the sheet. The kernel divides what the
//          pressure missed by the length of the beat before, so a beat after a sliver throws the pressures off;
//       g. the own water's Supercritical, from a fresh pool with the page's push: 100 s after its second step begins
//          the water is one fluid over its critical point in every cell, the whole cube is full of it, and every cell
//          stands inside the heats and weights that the kernel's molecules were run for (cube-own.js, OWN_RANGES);
//       h. the own water's Ice VI and Ice VII at 15 cells a side, from a pool with the page's push. Each comes to its
//          end within 120 s of its last step: the whole cube is what the sheet has there. 60 s later it is so still,
//          nothing was refused, no mass is under 0, no read left the sheet and the five ledgers are 0. Every cell
//          that holds over a fiftieth of ice stands inside the heats and weights that the kernel's molecules were
//          run for.
//   W9. Holon-draw's smoother (smooth.js, engine/crates/holon-draw-fluid), which draws the engine's states:
//       a. holon_draw_fluid.wasm has the size and the digest that smooth.js names and asks for nothing from outside;
//          every call smooth.js makes of it is one of its exports; the share at which it lays the surface is the
//          one that the drawer's shader asks for at each place where it asks whether a place is water: where the
//          line of sight comes in, at each step of it, in the halving that finds the surface and for the white,
//          which changes sides over the width of one place; a stretch of the line of sight ends on the surface
//          and its white is that of the side it lies on; the crate's numbers of the froth are the engine's; and the page hands it every state, moves it by the page's clock, tells the engine how far
//          to run, and draws what it gives;
//       b. it draws the eight pictures of the crate's own tests to the digests on their file (tests/pictures.txt): so
//          what those tests hold of the surface and of the clock holds for the module on the page;
//       c. a state that stands gives the same picture at every time: the smoother moves nothing by itself;
//       d. an engine that hears the page's clock runs to the page's goal and stops there, with a state at every step
//          on the way, as fast as it makes them.
//   W10. The scenes' buttons (own-scenes.js: goesOn and PUSH; the page: playScene and freshPool), on the own water:
//       a. by the numbers of two cubes laid by hand: Freeze and Boil go on from the cubes as they stand near 1 atm.
//          They lay fresh pools where one cube is pressed to 6 atm or is on its way there, where its air is thinned,
//          where it has stopped, and where more than half of its water is gone. Water goes on always. Every other
//          scene lays fresh pools;
//       b. the page's own playScene and freshPool, run here on two such cubes, do as goesOn says, and each pool that
//          they lay gets the push PUSH after it is laid. The page's first two pools get it too;
//       c. Boil from a pool that the page lays: by 90 s the shares of dense water in one layer of cells are more than
//          0.3 apart, by 200 s they are so in one of the three lowest layers, and no layer holds 0.45 more dense
//          water than a layer under it. The same pool without the push stays even to the bit, and by 200 s its steam
//          stacks under its water: one layer holds more than 0.45 more dense water than a layer under it;
//       d. Freeze for 60 s, then Boil by the page's own playScene from the numbers of that cube: the cube keeps its
//          ice, the ice melts to none, and then the pool boils, over 0.5% of the water's mass being steam 200 s after
//          the button. By then the steam has broken through: in one of the three lowest layers the dense shares are
//          more than 0.3 apart. Nothing is refused, no mass is under 0 and the ledgers are 0.
//   W11. The white water (beat-engine.js: class Froth and the white lanes of a state), on the own water. A column is
//       over half white where the bubbles of its froth throw back more than half of the light:
//       a. the white never moves the water: 8 s after the start of a pull of 12, 9 and 3 m/s2 that is held for 3 s,
//          the kernel's digest of the water is the same with the froth's work and with that work taken out;
//       b. that pull whitens over half of the columns by 8 s, and the page's push alone gives no white of any kind in
//          20 s, both at 15 cells a side;
//       c. froth laid by hand on still water goes by the rule that the engine states, HOLDS x RISE metres of its air
//          a second at 1 g, so 0.1 m is gone in 8 s. A level stream carries it along as fast as it flows, and nothing
//          but that rule changes the sum of its air;
//       d. there is none on ice that falls and breaks under three gravities, and none in a folded box;
//       e. thrown water is shown no further than its own speed has carried it. A mark stands at the top of the water
//          and rises from there by the fastest rise in the cube. At 15 cells a side no cell over that mark shows
//          thrown water. At 9 a side none does whose floor is a cell or more over it;
//       f. in every state that the engines of this check send, the four white numbers are finite, the three shares of
//          light stand from 0 to 1, and the froth's air is not under 0;
//       g. the air that tears the drops weighs what air can. A little ice that moves in one cell is drawn white by it,
//          and that white, less the white of the same ice at rest, gives the air's weight: a gas's under 1 atm, and
//          under 50,000 atm at 440 K no more than its molecules leave room for, by the air's own critical point. At
//          rest the white is the same in both airs, for a drop's own weight tears it.
//   W12. The controls worked as hard as they go, at 9 cells a side: nothing is refused, no mass is under 0, and the
//       five ledgers are 0. A water that closes on a wall presses harder than the air does, and the greatest pressure
//       of a state, one every half second, is printed beside the sheet's end:
//       a. the press: a fresh pool of real water with the page's push, every face at one heat, for 24 s under air that
//          rises to the slider's top. No read leaves the sheet. Small differences decide which presses break a module
//          (engine/kernel/S6C_RESULTS.md counts them), so there are three, at 220, 380 and 550 K. The kernel before
//          this one, kernel_s6a.wasm, stops in the last at 18.5 s;
//       b. the let-go, both waters: every face at the slider's cold end for 40 s under its most air, 12 s under 25,000
//          atm and 16 s under 1 atm. No read leaves the sheet. A cube that crawls is broken too, so these 68 s may
//          take 20,000 beats at the most;
//       c. the slosh, both waters under the slider's most air and three gravities: at 300 K the cube is tilted by 60
//          degrees, and then the other way with a shove; between faces at 640 K it is tilted by 45 degrees, and then
//          by 60 the other way with a harder shove. No cell is pressed past the sheet's end. Reads that leave the
//          sheet are counted and printed, and under a thousand may (a cell in a corner can pass the end for an
//          instant as it turns to ice VII).
//   W7. The own water's molecules under the kernel's own law (cube-own.js):
//       a. kernel_s5g.wasm is engine/kernel/kernel_s5g.wasm, byte for byte, with the size and digest that cube-own.js
//          names; own-law.bin holds the digest that it names, and goes with the sheet that waters.js was read from;
//          own_runs.txt, the runs behind the states the page shows, was made under that law, at the heats that the
//          page's ranges have now and at their weights or a little past them, and every state held;
//       b. four states run here, the liquid at 300 K, the liquid pressed to 1,250 kg/m3 at 440 K, steam at 500 K and
//          the one fluid as its scene shows it: the box's heat and weight are the cell's, and with the bath off its
//          energy keeps itself (the bars of own_runs.mjs);
//       c. a state the module's box cannot hold falls to the model, and the page says why in its own words;
//       d. ice VI and ice VII, whose crystals this page lays between the kernel's walls. Each is laid by the ice rules:
//          every molecule gives two hydrogens and takes two, and in the kernel's memory each hydrogen stands on the
//          law's own arm and points at the neighbour it was given to. A box laid after them has the module's own walls
//          again. One state of each is run here: its heat, its energy, its weight within 2%, and no molecule of its
//          inner half off its site, by a watch that tells one that is moved by hand. The module takes the corners of
//          their ranges and steps there, 40 steps where they are heaviest: a molecule's list of partners may run over
//          within 20. Ices II, III and V are laid by nobody, and an ice VII too light for its heat falls to the model.
//          Where neither was run the page names both. It says how many molecules the two boxes hold.
//   W8. The air's molecules (air-law.js). Where the page holds the law solved from the electrons: each pair's second
//       virial by the page's own function is the one that was sent, and a box of air keeps its energy
//       (engine/kernel/water_runs/page/air.mjs says how, and the bars). Where it holds none, the page says that the
//       air is a published model.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const HERE = new URL('./', import.meta.url), ROOT = new URL('../../', import.meta.url), at = process.argv.indexOf('--page');
const LINE = /^W(\d+)([a-z]?)$/, listed = (n) => {
  const i = process.argv.indexOf(n), names = i > 0 ? (process.argv[i + 1] ?? '').split(',').flatMap((x) => (x === 'W7' ? ['W7', 'W8'] : [x])) : [];
  if (names.some((x) => !LINE.test(x))) { console.log(`FAIL  ${n} takes names of lines, like W7 or W6c,W11`); process.exit(1); }
  return names.map((x) => x.match(LINE).slice(1));
};
const only = listed('--only'), without = listed('--without');
// whether a line, or anything of a group of lines, is to be read
const wanted = (w) => {
  const [n, l] = w.match(LINE).slice(1);
  return (!only.length || only.some(([a, b]) => a === n && (!b || !l || b === l))) && !without.some(([a, b]) => a === n && (!b || b === l));
};
let bad = 0;
const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };
const read = (f) => fs.readFileSync(new URL(f, HERE)), sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

if ([1, 2, 3, 4, 5, 6, 9, 10, 11, 12].some((n) => wanted(`W${n}`))) await waters();
if (wanted('W7')) await molecules();
if (wanted('W8')) await air();
console.log(bad ? `smoke-waters: ${bad} FAILED` : 'smoke-waters: all ok');
process.exit(bad ? 1 : 0);

async function waters() {
// W1
const files = ['beat-engine.js', 'beat-side.js', 'own-scenes.js', 'waters.js', 'kernel_s6c.wasm', 'sheet6b.bin', 'smooth.js', 'holon_draw_fluid.wasm', 'cube-draw.js', 'sheet5.bin', 'cube-scenes.js', 'walk-engine.js', 'kernel_s5f.wasm'];
const missing = files.filter((f) => !fs.existsSync(new URL(f, HERE)));
if (wanted('W1') || missing.length) line(missing.length === 0, `W1 the two waters' files are here` + (missing.length ? ` (missing: ${missing.join(', ')})` : ` (${files.slice(0, 8).join(', ')})`));
if (missing.length) process.exit(1);
const page = at > 0 ? fs.readFileSync(process.argv[at + 1], 'utf8') : read('index.html').toString('utf8');
const imports = ['./beat-side.js', './own-scenes.js', './waters.js', './smooth.js'].filter((f) => !page.includes(`from "${f}"`));
if (wanted('W1')) line(imports.length === 0, `W1 the page imports beat-side.js, own-scenes.js, waters.js and smooth.js` + (imports.length ? ` (not ${imports.join(', ')})` : ''));

// W2
const SIDE = await import(new URL('beat-side.js', HERE)), engineText = read('beat-engine.js').toString('utf8');
const kernel = read(SIDE.KERNEL.file);
// a number as the engine's text states it
const stated = (name) => Number(engineText.match(new RegExp(`\\b${name} = ([\\d.e-]+)[,;]`))?.[1]);
if (wanted('W2')) {
  const kernelRepo = new URL('engine/kernel/' + SIDE.KERNEL.file, ROOT), pins = fs.readFileSync(new URL('engine/kernel/pins6c.sha256', ROOT), 'utf8');
  line(fs.existsSync(kernelRepo) && Buffer.compare(kernel, fs.readFileSync(kernelRepo)) === 0 && kernel.length === SIDE.KERNEL.size && sha(kernel) === SIDE.KERNEL.sha256 && pins.includes(`${sha(kernel)}  ${SIDE.KERNEL.file}`),
    `W2 ${SIDE.KERNEL.file} is engine/kernel/${SIDE.KERNEL.file} (${kernel.length} bytes, sha256 ${sha(kernel)}), and beat-side.js and pins6c.sha256 name that digest`);
  const has = new Set(WebAssembly.Module.exports(new WebAssembly.Module(kernel)).map((x) => x.name));
  const made = [...new Set([...engineText.matchAll(/\bX\.([a-z]+_[a-z0-9_]*)\b/g)].map((m) => m[1]).concat([...engineText.matchAll(/this\.call\('([a-z0-9_]+)'/g)].map((m) => m[1])))];
  const lacking = made.filter((nm) => !has.has(nm));
  line(made.length >= 20 && lacking.length === 0, `W2 every call the engine makes of the kernel is one of that module's exports (${made.length} names of its ${has.size})` + (lacking.length ? `; not in the module: ${lacking.join(', ')}` : ''));
}

// W3
const WATERS = (await import(new URL('waters.js', HERE))).default, M = await import(new URL('engine/kernel/live5h/waters.mjs', ROOT));
const sheets = { real: read(WATERS.real.sheet.file), own: read(WATERS.own.sheet.file) }, ATM = 101325;
// the builder's files of the own water's sheet, as they are kept
const kept = (f) => fs.readFileSync(new URL('engine/kernel/live5h/own/' + f, ROOT), 'utf8');
// a water's sheet in the kernel's reader. phase(T, p) is the number of the phase that stands there alone: 0 steam, 1 the
// liquid, 2 ordinary ice, 4 ice VI, 5 ice VII, and -1 on a line and where the sheet has no state. weight(T, p) is kg/m3
const sheetOf = (w) => {
  const X = new WebAssembly.Instance(new WebAssembly.Module(kernel), {}).exports; new Uint8Array(X.memory.buffer).set(sheets[w], X.p_base()); X.p_boot(sheets[w].length);
  const phase = (T, p) => (X.p_tp(T, p) >= 0 && X.p_kind() === 0 ? X.p_phase(0) : -1); return { phase, weight: (T, p) => (phase(T, p) < 0 ? NaN : 1 / X.p_out(2)) };
};
if (wanted('W3')) {
  const json = kept('sheet6b.json'), wide = fs.existsSync(new URL('engine/kernel/live5h/own/widen.json', ROOT)) ? kept('widen.json') : null;
  let again = { real: {}, own: {} }; try { again = M.watersOf(fileURLToPath(HERE), json, sheets.own, wide, kept('readings.json'), kept('pressed.json')); } catch (e) { line(false, `W3 waters.mjs does not take the own water's sheet: ${e.message}`); }
  { const N = JSON.parse(json).numbers, w = wide ? JSON.parse(wide) : { widen: 1, of: [] }, E = WATERS.own.errors, f = (k) => N[k].error * (w.of.includes(k) ? w.widen : 1), rows = [['the liquid boils at 1 atm', E.boil, 1], ['ice melts at 1 atm', E.melt, 1], ['critical temperature', E.crit[0], 1], ['critical pressure', E.crit[1], 1e6]], off = rows.filter(([k, e, u]) => Math.abs(e / (u * f(k)) - 1) > 1e-12);
    line(off.length === 0, `W3 each error the page prints is the sheet's times the factor laid beside it (${w.widen}, for ${w.of.length} numbers): ${rows.map(([k, e, u]) => `${k} ${(e / u).toPrecision(2)}`).join(', ')}` + (off.length ? `; not so: ${off.map(([k]) => k).join(', ')}` : '')); }
  const differ = ['real', 'own'].flatMap((k) => Object.keys({ ...again[k], ...WATERS[k] }).filter((f) => !same(again[k][f], WATERS[k][f])).map((f) => `${k}.${f}`));
  line(differ.length === 0 && read('waters.js').toString('utf8') === M.textOf(again), `W3 waters.js is what waters.mjs writes from the sheets, the builder's sheet6b.json and the walks' readings` + (differ.length ? `; these differ: ${differ.join(', ')}` : ` (${WATERS.own.law}; its sheet ${WATERS.own.sheet.bytes} bytes, sha256 ${WATERS.own.sheet.sha256})`));
  line(WATERS.real.sheet.file === 'sheet5.bin' && ['real', 'own'].every((k) => sha(sheets[k]) === WATERS[k].sheet.sha256 && sheets[k].length === WATERS[k].sheet.bytes), `W3 each water's sheet has the size and the digest that waters.js names`);
}

// W4
if (wanted('W4')) {
  const SPANS = ['whose-own', 'sheet-own', 'room-real', 'seven-own'], empty = SPANS.filter((id) => !page.includes(`<span id="${id}"></span>`)), buttons = ['real', 'own'].filter((k) => !new RegExp(`<button[^>]*data-water="${k}"`).test(page));
  const fills = SPANS.filter((id) => !page.includes(`$("${id}").textContent = `));
  line(empty.length === 0 && fills.length === 0, `W4 the page's words on the two waters are written from waters.js, and their ${SPANS.length} places are empty in the file` + (empty.length || fills.length ? ` (not so: ${[...empty, ...fills].join(', ')})` : ''));
  const says4 = page.includes('else if (waterOn === "own" && kind !== "air") $("m-what").textContent += ` These molecules are TIP4P/2005, a published model of real water') && page.includes("They are not the kernel's own water. ${mol.why || \"\"}`;"), own4 = page.includes("if (own) $(\"m-what\").textContent += ` These molecules are the kernel's own water. The kernel moves them");
  line(says4 && own4, `W4 where the own water's zoom ends in molecules, the page says whose they are: the kernel's own water moved by the kernel, or TIP4P/2005, a published model of real water, with the reason`);
  // the one fluid of the own water: the kernel's molecules where they were run, and the model's nowhere
  const MOL = await import(new URL('cube-molecules.js', HERE)), OWN = await import(new URL('cube-own.js', HERE)), i0 = page.indexOf('const molSays = '), i1 = page.indexOf('\n    };', i0);
  let says = null; try { says = new Function('waterOn', 'isFluid', 'WATERS', 'molVerdict', 'ownRange', page.slice(i0, i1 + 7) + ' return molSays;'); } catch (e) { says = null; }
  const FL = OWN.OWN_RANGES.fluid, hot = { T: FL ? FL.tLo + 2 : MOL.RANGES.fluid.tLo + 10, rho: 500 }, thinner = { T: hot.T, rho: 300 }, cool = { T: 300, rho: 997 }, uses = page.split('molVerdict(').length - 1;
  const v = says && i0 > 0 ? [['own', thinner], ['real', hot], ['own', cool], ['own', hot]].map(([w, c]) => says(w, MOL.isFluid, WATERS, MOL.molVerdict, OWN.ownRange)('water', { water: c })) : null;
  line(!!v && !v[0].ok && v[1].ok && v[2].ok && uses === 1 && /\d K/.test(v[0].why || '') && (FL ? v[3].ok && v[3].own === true : !v[3].ok), `W4 the own water's one fluid is never the model's: at ${hot.T} K and ${hot.rho} kg/m3 it is ${FL ? "the kernel's" : 'refused'}, at ${thinner.rho} kg/m3, which was not run, it is refused, and the page asks the model's verdict in one place`
    + ` (the own water's slider ends at ${WATERS.own.thi} K; the model's fluid begins at ${MOL.RANGES.fluid.tLo} K)`);
  line(buttons.length === 0, `W4 the page has the switch's two buttons, real water and the kernel's own` + (buttons.length ? ` (missing: ${buttons.join(', ')})` : ''));
}
if (wanted('W4')) {
  const OS = await import(new URL('own-scenes.js', HERE)), rows = OS.sideBySide(WATERS), n = (t) => Number(t.replace(/[^\d.−+-]/g, '').replace('−', '-')), R = { ...WATERS.real.side, tc: WATERS.real.crit[0] }, O = { ...WATERS.own.side, tc: WATERS.own.crit[0] };
  const want = [['Ice weighs', 'ice', 1], ['Water weighs', 'liquid', 1], ['Ice melts', 'melt', 0], ['Water boils', 'boil', 0], ['Water and steam', 'tc', 0], ['Ice VI weighs', 'ice6', 1], ['Ice VII weighs', 'ice7', 1], ['Ice VII melts', 'melt7', 0]], wrong = [];
  for (const [name, k, part] of want) { const r = rows.find((q) => q.name.startsWith(name)); if (!r) { if (R[k] && O[k]) wrong.push(name); continue; } const a = Number(r.real.split(' ')[0].replace(',', '')), b = Number(r.own.split(' ')[0].replace(',', '')), d = r.off === 'the same' ? 0 : n(r.off.replace('kg/m³', '')); if (Math.abs(a - R[k]) > 0.51 || Math.abs(b - O[k]) > 0.51 || Math.abs(d - (part ? 100 * (O[k] / R[k] - 1) : b - a)) > 0.06) wrong.push(`${name}: ${r.real}, ${r.own}, ${r.off}`); }
  { const say = OS.lawWords(WATERS.own), num = OS.lawWords({ law: 'law 7 of the module x, in counts' }), dig = OS.lawWords({ law: 'the law 0x12 on the module x, the spread walk' }), told = /in counts|spread walk/.test(WATERS.own.law);
    line(num.startsWith("It is the kernel's law 7, and the small quantum") && dig === 'The small quantum trembling of its atoms is counted in. ' && told === /trembling/.test(say) && page.includes('lawWords(W)'), `W4 the page names the law by its number where it has one, and a law of a digest alone gets none (${say.trim()})`); }
  { const mod = new WebAssembly.Module(fs.readFileSync(new URL('kernel_s6c.wasm', HERE))), sw = (b) => { const X = new WebAssembly.Instance(mod, {}).exports; new Uint8Array(X.memory.buffer).set(b, X.p_base()); X.p_boot(b.length); const d = (T) => { X.p_tp(T, 101325); return 1 / X.p_out(2); }; return 1e4 * Math.log(d(298) / d(302)) / 4; }, r = rows.find((q) => q.name.startsWith('Swells')), a = sw(sheets.real), b = sw(sheets.own), off = r ? n(r.off) : NaN;
    line(!!r && Math.abs(parseFloat(r.real) - a) < 0.1 && Math.abs(parseFloat(r.own) - b) < 0.1 && Math.abs(off - 100 * (b / a - 1)) < 2, `W4 how far the liquid swells is each sheet's own, read again over 4 K: ${a.toFixed(2)} and ${b.toFixed(2)} parts in 10,000 for a kelvin; the page has ${r ? `${r.real}, ${r.own}, ${r.off}` : 'no row'}`); }
  { const m = page.match(/gave its water ([\d,]+) and ([\d,]+) kg\/m³ at 300 K, so that weight is good to about (\d+) kg\/m³/), k = m && m.slice(1).map((x) => Number(x.replace(',', '')));
    line(!!m && k[1] === Math.round(O.liquid) && Math.abs(k[1] - k[0]) === k[2], `W4 the page says how good its water's weight at 300 K is, and the weight laid is the second it names (${m ? k.join(', ') : 'no words'})`); }
  { const three = (pa) => Number((pa / ATM).toPrecision(3)), first = JSON.parse(kept('readings.json')), more = JSON.parse(kept('pressed.json')), at = ['liquid', 'vi', 'vii'].flatMap((k) => more[k] ?? []), W = WATERS.own, num = (m) => (m ? m.slice(1).map((x) => Number(x.replace(/,/g, ''))) : []);
    const says = num(OS.sheetWords(W).match(/up to ([\d,]+) atm\. The first walks stood at (\d+) to (\d+) K and read up to ([\d,]+) atm\. Walks under more pressure stood at (\d+) to (\d+) K and read up to ([\d,]+) atm\./)), is = [three(W.end), first.region.Tmin, first.region.Tmax, three(1e6 * Math.max(...first.W1.map((r) => r.p[0]))), Math.min(...at.map((r) => r.T)), Math.max(...at.map((r) => r.T)), three(1e9 * Math.max(...at.map((r) => r.p)))];
    const rooms = Object.values(WATERS).map((w) => [num(OS.roomWords(w).match(/^The air stops at ([\d,]+) atm, and the table goes on for ([\d,]+) atm past that\./)), [three(w.ptop), three(w.end - w.ptop)], w.end - w.ptop >= 1e9]);
    line(same(says, is) && rooms.every(([a, b, far]) => far && same(a, b)), `W4 the page says what the own sheet holds and its walks read, by the builder's files (up to ${is[0]} atm; walks at ${is[1]} to ${is[2]} K up to ${is[3]} atm, and at ${is[4]} to ${is[5]} K up to ${is[6]}), and that each table goes on past the slider, by 1 GPa or more (${rooms.map(([, b]) => `${b[1]} atm over ${b[0]}`).join(', ')})` + (same(says, is) ? '' : `; it says ${says.join(', ') || 'nothing'}`)); }
  { const m = OS.sevenWords(WATERS).match(/beside the ([\d,]+) kg\/m³ that X-rays read it is ([\d.]+)% too (light|heavy) and the kernel's own is ([\d.]+)% too (light|heavy)\./), both = !!R.ice7 && !!O.ice7, by = (x) => 100 * (x / Number(m[1].replace(',', '')) - 1), off = (a, b, x) => Math.abs((b === 'light' ? -a : +a) - by(x)) < 0.051;
    line(m ? both && off(m[2], m[3], R.ice7) && off(m[4], m[5], O.ice7) : !both, `W4 beside its rows on ice VII the page says ${m ? `how far each column is from the weight that X-rays read, for real water's is a model there: ${m[2]}% too ${m[3]} and ${m[4]}% too ${m[5]}` : 'nothing, for one of the two waters has none'}`); }
  const T = R.melt - 273.1525, V = R.boil - 373.1243;
  line(rows.length >= 6 && wrong.length === 0 && Math.abs(T) < 0.01 && Math.abs(V) < 0.01 && rows.every((r) => !/NaN|undefined/.test(JSON.stringify(r))) && page.includes('for (const r of sideBySide(WATERS))') && page.includes('+ missWords(WATERS)') && page.includes('<tbody id="side-rows"></tbody>'), `W4 the side by side has ${rows.length} rows, each from waters.js, and what each is off by is the own water's less real water's (${rows.map((r) => `${r.name} ${r.real}, ${r.own}, ${r.off}`).join('; ')})` + (wrong.length ? `; wrong: ${wrong.join('; ')}` : ''));
}

// W5
const SC = await import(new URL('cube-scenes.js', HERE)), OS = await import(new URL('own-scenes.js', HERE)), OF = OS.scenesOf(WATERS), W = WATERS.own, PBOT = 1e-3;
if (wanted('W5')) {
  const lacks = Object.keys(SC.SCENES).filter((k) => !OF.own[k] || !OF.own[k].steps.length), out = [], words = [];
  for (const [name, sc] of Object.entries(OF.own)) sc.steps.forEach((st, i) => {
    if (!(st.T >= W.tlo && st.T <= W.thi) || (st.p !== undefined && !(st.p >= PBOT && st.p <= W.ptop / ATM * (1 + 1e-12)))) out.push(`${name} ${i + 1}: ${st.T} K, ${st.p} atm`);
    if (!st.say || /undefined|NaN|null|Infinity/.test(st.say) || (i + 1 < sc.steps.length) !== !!st.until) words.push(`${name} ${i + 1}`);
  });
  line(OF.real === SC.SCENES && lacks.length === 0, `W5 real water plays cube-scenes.js as it stands, and the own water has a scene for each of its ${Object.keys(SC.SCENES).length}` + (lacks.length ? ` (none for ${lacks.join(', ')})` : ''));
  line(out.length === 0, `W5 every step of the own water's scenes is inside its sliders, ${W.tlo} to ${W.thi} K and ${PBOT} to ${(W.ptop / ATM).toFixed(0)} atm` + (out.length ? ` (outside: ${out.join('; ')})` : ''));
  line(words.length === 0, `W5 every step has its words, with no number missing, and every step but a scene's last has its end` + (words.length ? ` (not so: ${words.join(', ')})` : ''));
  // the two pressed ices: what each sheet has at the scenes' places, and where the words say that it changes
  { const S = { own: sheetOf('own'), real: sheetOf('real') }, num = (x) => Number(x.replace(/,/g, '')), NAMES = { 0: 'steam', 1: 'a liquid', 2: 'ordinary ice', 4: 'ice VI', 5: 'ice VII' };
    const turns = (w, T, k, atm) => S[w].phase(T, 0.99 * num(atm) * ATM) !== k && S[w].phase(T, 1.01 * num(atm) * ATM) === k, melts = (w, p, T) => S[w].phase(Number(T) - 2, p) === 5 && S[w].phase(Number(T) + 2, p) === 1;
    const [six] = OF.own.ice6.steps, [press, hot] = OF.own.ice7.steps, p6 = six.p * ATM, p7 = hot.p * ATM, is6 = S.own.phase(six.T, p6), is7 = S.own.phase(press.T, p7); let m;
    const say6 = is6 === 4 ? [0.91, 1.09].every((f) => S.own.phase(six.T, f * p6) === 4) && !!(m = six.say.match(/own water turns to ice VI at ([\d,]+) atm, and real water at ([\d,]+) atm\./)) && turns('own', six.T, 4, m[1]) && turns('real', six.T, 4, m[2]) : six.say.includes(`The kernel's own water is ${NAMES[is6]} here`);
    line(say6, `W5 the scene Ice VI against the sheets: at ${six.T} K and ${six.p} atm the own water is ${NAMES[is6]}${is6 === 4 ? ', and at a tenth of that pressure to either side' : ''}, and each water turns to ice VI where the words say (${six.say.split('. ').slice(1, 2)})`);
    const way = press.say.match(/own water turns to (?:ice VI at ([\d,]+) atm and to )?ice VII at ([\d,]+) atm\. Real water (?:does so at|turns to ice VI at) ([\d,]+) atm and (?:to ice VII at )?([\d,]+) atm\./), own7 = hot.say.match(/own ice VII melts at (\d+) K\./), real7 = hot.say.match(/Real ice VII melts at about \d+ K by measurement, and at (\d+) K in this page's real water\./);
    const say7 = is7 === 5 ? S.own.phase(hot.T, p7) === 5 && S.own.phase(hot.T + 19, p7) === 5 && !!way && (!way[1] || turns('own', press.T, 4, way[1])) && turns('own', press.T, 5, way[2]) && turns('real', press.T, 4, way[3]) && turns('real', press.T, 5, way[4]) && !!own7 && melts('own', p7, own7[1]) && (!real7 || melts('real', p7, real7[1])) : press.say.includes(`The kernel's own water is ${NAMES[is7]} there`);
    line(say7, `W5 the scene Ice VII against the sheets: at ${press.T} K and ${press.p} atm the own water is ${NAMES[is7]}${is7 === 5 ? `, and at ${hot.T} K and 19 K over it; each water changes on the way, and melts, where the words say (${[way?.slice(1).filter(Boolean).join(', ') ?? 'no words'].concat(own7 ? `${own7[1]} K` : [], real7 ? `${real7[1]} K` : []).join('; ')})` : ', as the words say'}`); }
  const one = W.thi > W.crit[0] + 5 && W.ptop > 1.1 * W.crit[1], sc = OF.own.sc.steps[1], say = `give or take ${Math.round(W.errors.crit[0])} K and ${Math.round(W.errors.crit[1] / ATM)} atm`;
  line(one === !!W.states.fluid && (!one || (sc.T === W.states.fluid.T && sc.T > W.crit[0] && sc.p * ATM > W.crit[1] && /the surface fades away/.test(sc.say) && sc.say.includes(say))),
    `W5 the scene Supercritical of the own water ${one ? `goes over its critical point: ${sc.T} K and ${sc.p} atm, over ${W.crit[0].toFixed(0)} K and ${(W.crit[1] / ATM).toFixed(0)} atm, ${say}` : 'stays under its critical point, and says so'}`);
}

// W6: an engine on this thread, asked by messages as the page asks its worker. It runs in whole pieces of the cube's
// time: slice is how many milliseconds of the clock it runs before it looks at its messages again. No piece takes as
// long as the 60 s here, but one of a cube that crawls does.
const turn = (ms = 0) => new Promise((d) => setTimeout(d, ms));
// what the states sent to this check hold in the four white lanes: the white of the mist, that of the thrown water,
// the air of the froth in m, and the white of the bubbles
const WHITE = { states: 0, off: 0, most: [0, 0, 0, 0] };
const whites = (o) => {
  const NC = o.length / 8; WHITE.states++;
  for (let c = 3 * NC; c < 7 * NC; c++) {
    const x = o[c], l = ((c / NC) | 0) - 3;
    if (!(x >= 0 && x <= (l === 2 ? 1e6 : 1))) WHITE.off++; else if (x > WHITE.most[l]) WHITE.most[l] = x;
  }
};
class Engine {
  constructor(text, kernelBytes, water, more = {}) {
    const root = {}, asks = new Map(); this.id = 0; this.asks = asks; this.error = null; this.scope = {}; this.root = root; this.last = null;
    new Function('self', text)(root);
    root.walkEngine((m) => { if (m.t === 'frame') { if (m.cells) { whites(m.cells); this.last = { time: m.time, s: m.s, cells: m.cells.slice() }; } if (this.onstate) this.onstate(m); this.tell(m.cells ? { t: 'buf', cells: m.cells } : { t: 'buf', a: m.a, b: m.b }); } else if (m.t === 'error') this.error = m.msg; else if (asks.has(m.id)) { asks.get(m.id)(m); asks.delete(m.id); } }, this.scope);
    this.tell({ t: 'init', kernel: kernelBytes, sheet: sheets[water], water: WATERS[water], n: 9, T: 300, slice: 6e4, ...more });
  }
  tell(m) { this.scope.onmessage({ data: m }); }
  ask(t) { const id = ++this.id; return new Promise((done) => { this.asks.set(id, done); this.tell({ t, id }); }); }
  async run(set, seconds) {
    this.tell({ t: 'set', ...set }); this.tell({ t: 'pause', on: false }); this.tell({ t: 'add', dt: seconds });
    // an engine that stops, or does not reach its time in a minute of this machine, ends the check with a red line
    let s; const t0 = Date.now();
    do { await turn(); if (this.error) throw new Error(this.error); s = await Promise.race([this.ask('state'), turn(5000).then(() => null)]); if (this.error) throw new Error(this.error); if (!s || Date.now() - t0 > 60000) throw new Error('the engine did not reach its time'); } while (s.time < s.goal);
    this.tell({ t: 'pause', on: true }); return { s, c: (await this.ask('cells')).c };
  }
  // by the page's clock: on to the cube's time t with a state at every step, as fast as the engine makes them. Gives
  // the last state
  async play(t, step = 0.25) {
    if (!this.paced) { this.paced = true; this.tell({ t: 'pace', x: 'max' }); }
    this.tell({ t: 'pause', on: false }); this.tell({ t: 'play', goal: t, step });
    for (const t0 = Date.now(); !(this.last && this.last.time >= t);) { await turn(); if (this.error) throw new Error(this.error); if (Date.now() - t0 > 60000) throw new Error('the engine did not reach its time'); }
    return this.last;
  }
  end() { this.tell({ t: 'pause', on: true }); this.scope.onmessage = () => {}; }
}
// a line, or a group of lines, that is asked for: an engine that stops in it ends that part with a red line
const test = async (w, f) => { if (wanted(w)) try { await f(); } catch (e) { line(false, `${w} stopped: ${String(e.message).split('\n')[0]}`); } };
const rho = (c) => { const R = new Float64Array(c.T.length); for (let i = 0; i < R.length; i++) R[i] = c.D[i] * ((1 - c.IV[i]) * c.RL[i] + c.IV[i] * c.RI[i]) + c.FV[i] * c.RV[i]; return R; };
// a
await test('W6a', async () => {
  const set = { faces: 'top', tempK: 213, pressAtm: 20 }, tick = new Engine(read('walk-engine.js').toString('utf8'), read('kernel_s5f.wasm'), 'real'), old = await tick.run(set, 30); tick.end();
  const beat = new Engine(engineText, kernel, 'real'), got = await beat.run(set, old.s.time); beat.end();
  const x = rho(got.c), y = rho(old.c); let t = 0, r = 0, n = 0;
  for (let i = 0; i < x.length; i++) if (got.c.ST[i] && old.c.ST[i]) { t += (got.c.T[i] - old.c.T[i]) ** 2; r += (x[i] - y[i]) ** 2; n++; }
  const dT = Math.sqrt(t / n), dR = Math.sqrt(r / n);
  line(n > 0 && dT <= 0.3 && dR <= 4 && got.s.ledgers.every((q) => q === 0) && got.s.s.ice > 0 && old.s.s.ice > 0, `W6a real water under a cold top, ${old.s.time.toFixed(2)} s: the engine on beats ends ${dT.toPrecision(3)} K and ${dR.toPrecision(3)} kg/m3 from the engine on ticks, root mean square over ${n} cells (bars 0.3 and 4); ice ${(100 * got.s.s.ice).toFixed(2)}% and ${(100 * old.s.s.ice).toFixed(2)}%; ${got.s.beats} beats against ${old.s.ticks} ticks`);
});
// b
await test('W6b', async () => {
  const e = new Engine(engineText, kernel, 'own'), first = await e.run({ faces: 'none', tempK: 300, pressAtm: 1 }, 0.5); e.end();
  const dm = first.s.s.meltSet - W.melt, db = first.s.s.boilSet - W.boil;
  line(Math.abs(dm) <= 0.5 && Math.abs(db) <= 0.5, `W6b the own water at 1 atm: the engine reads its melting at ${first.s.s.meltSet.toFixed(3)} K and its boiling at ${first.s.s.boilSet.toFixed(3)} K from the sheet, ${dm.toFixed(3)} and ${db.toFixed(3)} K from the builder's ${W.melt.toFixed(3)} and ${W.boil.toFixed(3)} (bar 0.5)`);
});
// c: a scene from a fresh pool with the page's push (beat-side.js: SHOVE is one unit of it in m/s2), through all its
// steps, `past` seconds past the start of the last one and to `upto` seconds at least
const SHOVE = Number(read('beat-side.js').toString('utf8').match(/const SHOVE = ([\d.]+);/)?.[1]), [px, py, pz] = OS.PUSH.map((x) => x * SHOVE), PUSH = { t: 'shove', ax: px, ay: py, az: pz };
const controls = (st) => ({ faces: st.faces, tempK: st.T, ...(st.p !== undefined ? { pressAtm: st.p } : {}) });
const clean = (s) => s.counts.bad === 0 && s.counts.neg === 0 && s.counts.off <= 1000 && s.ledgers.every((q) => q === 0);
async function scene(water, name, n, past, upto = 0) {
  const steps = OF[water][name].steps, e = new Engine(engineText, kernel, water, { n }), ends = []; let s = null, began = 0, why = '';
  e.tell(PUSH);
  try {
    do {
      const st = steps[ends.length]; s = (await e.run(controls(st), 1)).s;
      if (OS.stepDone(st, s.s)) ends.push(began = Math.round(s.time)); else if (st.until && s.time > began + 120) throw new Error(`step ${ends.length + 1} does not end in 120 s`);
    } while (ends.length + 1 < steps.length || s.time < Math.max(began + past, upto) - 1e-6);
  } catch (x) { why = String(x.message).split('\n')[0]; }
  e.end(); const ok = !why && clean(s), off = s ? s.counts.off : 0;
  return { ok, s, says: `${name} ${s ? s.time.toFixed(0) : 0} s${ends.length ? `, steps ended at ${ends.join(' and ')} s` : ''}${off ? `, ${off} reads off the sheet` : ''}${ok ? '' : ` NOT CLEAN${why ? `: ${why}` : ''}`}` };
}
await test('W6c', async () => {
  for (const water of ['own', 'real']) {
    const got = []; for (const name of Object.keys(OF[water])) got.push([name, await scene(water, name, 9, 20)]);
    const cold = got.find(([name]) => name === 'freeze')[1], ice = cold.s ? cold.s.s.ice : 0, says = OF[water].freeze.steps[0].say, as = /stays liquid/.test(says) ? ice === 0 : ice > 0;
    line(as && got.every(([, r]) => r.ok), `W6c the ${water} water plays its ${got.length} scenes from a pushed pool, each to 20 s past the start of its last step: ${got.map(([, r]) => r.says).join('; ')}; under its cold top ${(100 * ice).toFixed(1)}% is ice${as ? '' : ', NOT as the scene says'}`);
  }
  const r = await scene('own', 'triple', 15, 20, 60);
  line(r.ok, `W6c the own water's Triple point at 15 cells a side: ${r.says}`);
});
// d
await test('W6d', async () => {
  if (W.tlo < W.guards[1]) {
    const g = new Engine(engineText, kernel, 'own'), { s } = await g.run({ faces: 'top', tempK: W.tlo, pressAtm: 20 }, 400); g.end();
    line(s.counts.guards > 0 && s.s.tMin >= W.guards[1] - 0.5 && s.counts.off === 0 && s.ledgers.every((q) => q === 0), `W6d the own water's top at ${W.tlo} K for 400 s, under the cold guard's ${W.guards[1]} K: the guard acts ${s.counts.guards} times, the coldest cell is at ${s.s.tMin.toFixed(2)} K, ${s.counts.off} reads leave the sheet`);
  }
});
// e
await test('W6e', async () => {
  const falls = [], rest = sheetOf('own'), T = W.tlo, press = Math.round(5 * Math.log10(W.ptop / ATM)) + 6;
  for (const [atms, first] of [[700, 0], [W.ptop / ATM, press]]) for (const gravG of [1, 3]) {
    const f = new Engine(engineText, kernel, 'own', { T }), set = { faces: 'all', tempK: T, pressAtm: atms, gravG: 1, tiltXDeg: 0, tiltYDeg: 0 }, still = rest.weight(T, atms * ATM); let s, most = 0, top = 0; f.onstate = (m) => { top = Math.max(top, m.s.pMax); };
    if (first) await f.run(set, first);
    for (let k = 0; k < 8; k++) { const r = await f.run({ ...set, gravG, tiltXDeg: 60, tiltYDeg: -17 }, 3); s = r.s; const c = r.c; for (let i = 0; i < c.T.length; i++) if (c.ST[i] && c.D[i] > 0.5) most = Math.max(most, c.D[i] * ((1 - c.IV[i]) * c.RL[i] + c.IV[i] * c.RI[i])); }
    f.end(); falls.push([s.s.ice > 0.999 && s.counts.off === 0 && s.counts.bad === 0 && most < 1.05 * still && top < W.end && s.ledgers.every((q) => q === 0), `under ${Math.round(atms)} atm and ${gravG} g ${(100 * s.s.ice).toFixed(1)}% ice after ${s.time.toFixed(0)} s, ${s.counts.off} reads off the sheet, the heaviest cell ${most.toFixed(0)} kg/m3 where that ice weighs ${still.toFixed(0)} at rest, ${(top / 1e6).toFixed(0)} MPa at most`]);
  }
  line(falls.every((x) => x[0]), `W6e the own water's ice at ${T} K falls on a wall: ${falls.map((x) => x[1]).join('; ')}`);
});
// f: the page's order `play` names the times. An engine on slow frames has turns with nothing to do but such a sliver
await test('W6f', async () => {
  const got = [];
  for (const water of ['own', 'real']) {
    const two = [];
    for (const hair of [0, 1e-9]) {
      const e = new Engine(engineText, kernel, water); e.tell(PUSH);
      for (let k = 1; k <= 6; k++) { e.tell({ t: 'shove', ax: 12, ay: 9, az: 3 }); await e.play(0.25 * k); }
      for (let k = 1; k <= 20; k++) { await e.play(1.5 + 0.1 * k); if (hair) { e.tell({ t: 'play', goal: e.last.time + hair, step: 0.25 }); await turn(60); } }
      two.push(await e.ask('state')); e.end();
    }
    got.push({ water, two, ok: two[0].digest === two[1].digest && two.every((s) => clean(s) && s.counts.off === 0) });
  }
  line(got.every((g) => g.ok), `W6f after a hard pull a time 1e-9 s past the last beat is asked for 20 times: ${got.map(({ water, two: [a, b] }) => `the ${water} water's digest is ${b.digest} with the asks and ${a.digest} without, ${b.counts.off} and ${a.counts.off} reads leave the sheet, ${b.counts.bad} and ${a.counts.bad} amounts are refused`).join('; ')}`);
});
// g
await test('W6g', async () => {
  if (!W.states.fluid) return;
  const O = await import(new URL('cube-own.js', HERE)), Q = O.OWN_RANGES.fluid, [s1, s2] = OF.own.sc.steps, g = new Engine(engineText, kernel, 'own'); g.tell(PUSH);
  let t = 0, r; do { r = await g.run(controls(s1), 1); t++; } while (!OS.stepDone(s1, r.s.s) && t < 120); r = await g.run(controls(s2), 100); g.end();
  const { s, c } = r, w = [...c.RL].filter((x, i) => c.ST[i]), lo = Math.min(...w), hi = Math.max(...w);
  line(t < 120 && w.length === c.ST.length && s.s.supercrit && s.s.tMin > W.crit[0] && s.s.vapour === 0 && clean(s) && s.counts.off === 0 && lo >= Q.rhoLo && hi <= Q.rhoHi && s.s.tMin >= Q.tLo && s.s.tMax <= Q.tHi, `W6g the own water in its scene Supercritical from a pushed pool, pressed by ${t} s, at ${s.time.toFixed(0)} s: one fluid in ${w.length} of ${c.ST.length} cells, ${s.s.tMin.toFixed(1)} to ${s.s.tMax.toFixed(1)} K, weighing ${lo.toFixed(0)} to ${hi.toFixed(0)} kg/m3, inside what the molecules were run for (${Q.tLo} to ${Q.tHi} K, ${Q.rhoLo} to ${Q.rhoHi}); ${s.counts.off} reads off the sheet`);
});

// h
await test('W6h', async () => {
  const O = await import(new URL('cube-own.js', HERE)), rest = sheetOf('own'), NAMES = { 1: 'liquid', 2: 'ordinary ice', 4: 'ice VI', 5: 'ice VII' };
  for (const name of ['ice6', 'ice7']) {
    const steps = OF.own[name].steps, end = steps[steps.length - 1], is = rest.phase(end.T, end.p * ATM), e = new Engine(engineText, kernel, 'own', { n: 15 }); e.tell(PUSH);
    const all = (x) => (is === 1 ? x.ice <= 1e-3 && x.p === x.pSet : x.ice >= 0.999 && x.iceKind === is); let i = 0, began = 0, there = 0, r = null, why = '';
    try {
      do { r = await e.run(controls(steps[i]), 1); const t = Math.round(r.s.time); if (i < steps.length - 1 ? OS.stepDone(steps[i], r.s.s) : all(r.s.s)) { if (i < steps.length - 1) { i++; began = t; } else there = t; } else if (t > began + 120) throw new Error(`step ${i + 1} does not come to its end in 120 s`); } while (!there);
      for (let k = 0; k < 4; k++) r = await e.run(controls(end), 15);
    } catch (x) { why = String(x.message).split('\n')[0]; }
    e.end(); const { s, c } = r, ice = [...c.T.keys()].filter((q) => c.RI[q] > 0), out = ice.filter((q) => !O.ownRange('ice', { kind: is, T: c.T[q], rho: c.RI[q] }).ok), w = ice.map((q) => c.RI[q]);
    line(!why && all(s.s) && clean(s) && s.counts.off === 0 && out.length === 0, `W6h the own water plays ${name} at 15 cells a side: ${i ? `its last step begins at ${began} s, and ` : ''}by ${there} s it is all ${NAMES[is]}; at ${s.time.toFixed(0)} s it is ${(100 * s.s.ice).toFixed(1)}% ice at ${s.s.tMin.toFixed(1)} to ${s.s.tMax.toFixed(1)} K, ${s.counts.bad} amounts refused, ${s.counts.off} reads off the sheet, ledgers ${s.ledgers.join(' ')}`
      + (ice.length ? `; the ${ice.length} cells that hold over a fiftieth of ice weigh ${Math.min(...w).toFixed(0)} to ${Math.max(...w).toFixed(0)} kg/m3, ${out.length} of them outside what the molecules were run for` : '') + (why ? `; IT STOPPED: ${why}` : ''));
  }
});

// W9
await test('W9', async () => {
  // a
  const SM = await import(new URL('smooth.js', HERE)), text = read('smooth.js').toString('utf8'), bytes = read(SM.SMOOTHER.file);
  line(bytes.length === SM.SMOOTHER.size && sha(bytes) === SM.SMOOTHER.sha256, `W9a ${SM.SMOOTHER.file} has the size and the digest that smooth.js names (${bytes.length} bytes, sha256 ${sha(bytes)})`);
  const mod = new WebAssembly.Module(bytes), has = new Set(WebAssembly.Module.exports(mod).map((x) => x.name));
  const calls = [...new Set([...text.matchAll(/\bX\.(fd_[a-z_]+)\b/g)].map((m) => m[1]))], lacks = calls.filter((k) => !has.has(k)), needs = WebAssembly.Module.imports(mod);
  line(calls.length >= 12 && lacks.length === 0 && needs.length === 0, `W9a every call smooth.js makes of the module is one of its exports (${calls.length}), and the module asks for ${needs.length} things from outside` + (lacks.length ? `; not in the module: ${lacks.join(', ')}` : ''));
  // every number that the shader asks a dense share about, and the four places where it asks whether a place is water
  const M = await SM.createSmoother(bytes), shader = read('cube-draw.js').toString('utf8'), level = (x) => Math.fround(Number(x)) === M.level(), PLACES = {
    'where the line of sight comes in': /wetIn = [^;]*denseAt\(worldToVoxel\(entryP\)\) > ([\d.]+);/g, 'each step of it': /\(condensed > ([\d.]+)\) != inWater\)/g,
    'the halving': /if \(denseAt\(worldToVoxel\(mid\)\) > ([\d.]+)\)/g, "the white's two sides": /wet = clamp\(\(dense - ([\d.]+)\) \* [\d.]+ \+ 0\.5,/g };
  const looks = [...shader.matchAll(/\b(?:dense|condensed|denseAt\(worldToVoxel\(\w+\)\)) *(?:[<>]=?|-) *([\d.]+)/g)].map((m) => m[1]), not = Object.entries(PLACES).filter(([, re]) => { const m = [...shader.matchAll(re)]; return m.length !== 1 || !level(m[0][1]); }).map(([k]) => k);
  line(not.length === 0 && looks.every(level), `W9a the module lays the surface at a wet share of ${M.level().toFixed(2)}, and the drawer's shader asks for that share at each place (${Object.keys(PLACES).join(', ')}: ${looks.join(', ')})` + (not.length ? `; NOT at ${not.join(', ')}` : ''));
  // a stretch of the line of sight lies on one side of the surface, and the white on it is that side's
  line(/vec2 here = whiteIn\(air, uSupercrit > 0\.5 \? phiW \+ phiI : inWater \? 1\.0 : 0\.0\)/.test(shader) && /whiteFrom = through \? whiteIn\(air, inWater \? 0\.0 : 1\.0\)/.test(shader) && /rest = len;\s+len = distance\(from, wPos\);\s+rest -= len;/.test(shader),
    'W9a a stretch of the line of sight ends on the surface where it meets it, and what is white on it is what the field gives for the side it lies on');
  // the white changes sides over the width of one place: at the surface of a still half pool the share falls by one
  // over the shader's factor from a place to the next one up
  { const o = new Float32Array(8 * 729), half = (h) => (h >> 10 ? 2 ** ((h >> 10) - 15) * (1 + (h & 1023) / 1024) : (h & 1023) / 2 ** 24), turns = Number(shader.match(/\(dense - [\d.]+\) \* ([\d.]+) \+ 0\.5,/)?.[1]);
    for (let c = 0; c < 405; c++) { o[c] = c < 324 ? 1 : 0.5; o[2 * 729 + c] = 300; o[7 * 729 + c] = c < 324 ? 0 : 1; }
    for (let k = 0; k < 3; k++) M.put('half', { cells: o, time: 0.25 * k, work: k / 100, s: { pools: 1, n: 9, dz: 234 } }); for (let i = 0; i < 40; i++) M.tick(1 / 60, 5);
    const { phase } = M.draw(false), D = Array.from({ length: 64 }, (_, z) => { const q = 4 * (((z >> 3) * 64 + 32) * 512 + (z & 7) * 64 + 32); return half(phase[q]) + half(phase[q + 1]); }), z = D.findIndex((d) => d < M.level()), fall = D[z - 1] - D[z];
    line(Math.abs(turns * fall - 1) < 0.02, `W9a the dense share falls by ${fall.toFixed(4)} from place ${z - 1} to place ${z} at the surface of a still half pool, and the white changes sides over ${(1 / turns).toFixed(4)}: over one place`); }
  { const crate = fs.readFileSync(new URL('engine/crates/holon-draw-fluid/src/picture.rs', ROOT), 'utf8'), rows = ['TURNED', 'BUBBLE', 'HOLDS'].map((k) => [k, Number(crate.match(new RegExp(`pub const ${k}: f32 = ([\\d.e-]+);`))?.[1]), stated(k)]);
    line(rows.every(([, a, b]) => a > 0 && a === b), `W9a the picture's numbers of the froth are the engine's (${rows.map(([k, a, b]) => `${k} ${a} and ${b}`).join(', ')})`); }
  const wires = ['onState: (m) => { if (k === waterOn) player.put(k, m);', 'player.tick(state.paused ? 0 : dt, state.pace === "max" ? Infinity : state.pace);', 'walk.play(player.goal(), player.step());', 'const got = player.draw(cubeNow().supercrit);', 'if (got) { drawer.upload(got.phase, got.air);'], cut = wires.filter((x) => !page.includes(x));
  line(cut.length === 0, `W9a the page hands the smoother the engine's states, moves it by its own clock, tells the engine how far to run and draws what it gives` + (cut.length ? ` (not in the page: ${cut.join(' ; ')})` : ''));
  // b: the states of the crate's test (tests/smooth.rs, laid), in whole eighths, sixteenths, sixty-fourths and powers
  // of two: the shares, the mist and the thrown water where a cell holds under half water, the bubbles where it holds
  // more, the froth's air of the column, and how the parts lie
  const laid = (n, k) => { const nc = n ** 3, o = new Float32Array(8 * nc); for (let c = 0; c < nc; c++) {
    const x = c % n, y = ((c / n) | 0) % n, z = (c / n / n) | 0, h = 5 * n + 3 * x + 2 * y + 4 * k, s = Math.min(16, Math.max(0, h - 16 * z)), cold = z + 2 >= ((h / 16) | 0) ? (x + y + k) % 5 : 0, m = (x + 2 * y + k) % 8;
    o[nc + c] = s * cold / 64; o[c] = s * (4 - cold) / 64; o[2 * nc + c] = s > 0 ? 260 + (7 * x + 3 * y + 11 * z + k) % 64 : 0;
    if (s < 8) { o[3 * nc + c] = ((x + z + k) % 9) / 8; o[4 * nc + c] = ((y * z + k) % 5) / 16; } else o[6 * nc + c] = ((x * y + z) % 4) / 8;
    o[5 * nc + c] = m > 0 ? 4 ** m / 4096 : 0; o[7 * nc + c] = (s > 0 && s < 16 && (x + y + z) % 3 > 0 ? 1 : 0) + 2 * (cold > 0 ? (x + y) % 7 : 0); } return o; };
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
  // d: a machine busy with other work holds the clock back, so the run counts that is the first to hold, of three
  const clocked = async () => {
    const e = new Engine(engineText, kernel, 'own', { pace: 5, slice: 200 }), seen = [], G = 3, STEP = 0.1; e.onstate = (m) => seen.push([m.time, m.work]);
    e.tell({ t: 'set', faces: 'none', tempK: 300, pressAtm: 1 }); e.tell({ t: 'shove', ax: 8, ay: 5, az: 0 }); e.tell({ t: 'play', goal: G, step: STEP }); const t0 = Date.now(); let last = null;
    while (Date.now() - t0 < 30000) { await new Promise((d) => setTimeout(d, 10)); if (e.error) throw new Error(e.error); last = await e.ask('state'); if (last.time >= G) break; }
    const took = Date.now() - t0; await new Promise((d) => setTimeout(d, 60)); const end = await e.ask('state'); e.end(); const T = seen.map((x) => x[0]), gap = Math.max(...T.slice(1).map((t, i) => t - T[i])), beat = 8 * end.s.dt;
    return [end.time >= G && end.time < G + beat && T.length >= 0.7 * G / STEP && gap < STEP + beat && took < 0.66 * 33 * T.length && T.every((t, i) => !i || t > T[i - 1]) && seen.every((x, i) => !i || x[1] >= seen[i - 1][1]), `W9d told to run to ${G} s of the water with a state every ${STEP} s, the engine sends ${T.length} states, ${gap.toFixed(3)} s apart at most, in ${took} ms of the clock (one every 33 ms would take ${33 * T.length}), and stands at ${end.time.toFixed(3)} s`];
  };
  let d = await clocked(); for (let k = 0; k < 2 && !d[0]; k++) d = await clocked(); line(...d);
});

// W12: a cube of 9 cells a side in pieces of half a second of its time. A move is what the controls are set to and for
// how many seconds, or until the air is pressed; shove is a push in parts of the one that a fresh pool gets
const hard = async (water, moves) => {
  const e = new Engine(engineText, kernel, water), got = { time: 0, most: 0, why: '' }; e.onstate = (m) => { got.most = Math.max(got.most, m.s.pMax); got.time = m.s.time; }; e.tell(PUSH);
  try {
    for (const { secs, shove = 0, ...set } of moves) {
      if (shove) e.tell({ t: 'shove', ax: shove * px, ay: shove * py, az: 0 });
      for (let k = 0; secs ? k < 2 * secs : !(got.s && got.s.s.p === got.s.s.pSet); k++) { if (k > 240) throw new Error('the air is not pressed in 120 s'); got.s = (await e.run({ faces: 'all', gravG: 1, tiltXDeg: 0, tiltYDeg: 0, ...set }, 0.5)).s; }
    }
  } catch (x) { got.why = String(x.message).split('\n')[0]; }
  e.end(); const { s } = got, c = s ? s.counts : { bad: 0, neg: 0, off: 0 };
  return { ...got, off: c.off, beats: s ? s.beats : 0, whole: !got.why && c.bad === 0 && c.neg === 0 && s.ledgers.every((q) => q === 0),
    says: `${got.time.toFixed(0)} s, ${c.bad} amounts refused, ${c.neg} cells under no mass, ${c.off} reads off the sheet, ledgers ${s ? s.ledgers.join(' ') : '-'}, ${(got.most / 1e9).toFixed(2)} GPa at most${got.why ? `; IT STOPPED: ${got.why}` : ''}` };
};
const AIR = (w) => WATERS[w].ptop / ATM;
await test('W12a', async () => {
  const got = []; for (const T of [220, 380, 550]) got.push([T, await hard('real', [{ tempK: T, pressAtm: AIR('real'), secs: 24 }])]);
  line(got.every(([, g]) => g.whole && g.off === 0), `W12a real water pressed to ${AIR('real').toFixed(0)} atm between faces of one heat, 9 cells a side: ${got.map(([T, g]) => `at ${T} K ${g.says}`).join('; ')}`);
});
await test('W12b', async () => {
  for (const w of ['real', 'own']) {
    const T = WATERS[w].tlo, g = await hard(w, [[AIR(w), 40], [25000, 12], [1, 16]].map(([p, secs]) => ({ tempK: T, pressAtm: p, secs })));
    line(g.whole && g.off === 0, `W12b the ${w} water at ${T} K, 40 s under ${AIR(w).toFixed(0)} atm, then let go to 25,000 atm and to 1: ${g.says}`);
    line(g.whole && g.beats < 20000, `W12b the ${w} water does not crawl when it is let go: its ${g.time.toFixed(0)} s took ${g.beats} beats`);
  }
});
await test('W12c', async () => {
  for (const w of ['real', 'own']) {
    const p = { pressAtm: AIR(w) }, tilt = (x) => ({ gravG: 3, tiltXDeg: x, tiltYDeg: x / 2 });
    const g = await hard(w, [{ tempK: 300, ...p }, { tempK: 300, ...p, ...tilt(60), secs: 12 }, { tempK: 300, ...p, ...tilt(-60), shove: 6, secs: 12 }, { tempK: 640, ...p, ...tilt(45), secs: 25 }, { tempK: 640, ...p, ...tilt(-60), shove: 10, secs: 15 }]);
    line(g.whole && g.off < 1000 && g.most < WATERS[w].end, `W12c the ${w} water thrown about under ${AIR(w).toFixed(0)} atm and three gravities, cold and then hot: ${g.says}, under a sheet that ends at ${(WATERS[w].end / 1e9).toFixed(2)}`);
  }
});

// W10
// the page's own applyStep, playScene and freshPool, on the walks that this check gives them
const pageOf = (walks, errors = { own: null, real: null }) => {
  const bodies = ['applyStep(k, name, i)', 'playScene(name)', 'freshPool(n)'].map((f) => {
    const a = page.indexOf(`    function ${f} {\n`), b = page.indexOf('\n    }\n', a); if (a < 0 || b < 0) throw new Error(`the page has no ${f}`); return page.slice(a, b + 7);
  });
  const KINDS = ['own', 'real'], heat = { own: {}, real: {} }, none = () => {}, to = (what) => (x, ks = KINDS) => { for (const k of ks) heat[k][what] = x; };
  const env = { SCENES_OF: OF, goesOn: OS.goesOn, PUSH: OS.PUSH, KINDS, walks, errors, heat, state: { zoom: 0, step: {} }, zoom: { lam: 0 }, lamOf: () => 0,
    showWords: none, setTilt: none, setGrav: none, setPress: to('pressAtm'), setTemp: to('tempK'), setFaces: (f) => { for (const k of KINDS) heat[k].faces = f; },
    both: (f) => { for (const k of KINDS) f(k, heat[k], walks[k]); }, $: () => ({ children: [] }) };
  return { heat, play: new Function('env', `with (env) { ${bodies.join('')} return playScene; }`)(env) };
};
const stands = (atm, more = {}) => ({ p: atm * ATM, pSet: atm * ATM, left: 1, failed: false, ...more }), ALL = Object.keys(SC.SCENES), GO = ['freeze', 'boil'];
await test('W10a', async () => {
  const one = stands(1), rows = [
    ['near 1 atm', GO, true, [one, one], [stands(0.6), stands(1.9)]], ['one cube pressed to 6 atm', GO, false, [one, stands(6)], [stands(6), one]],
    ['one on its way to 6 atm', GO, false, [stands(1, { pSet: 6 * ATM }), one]], ['one on its way back from it', GO, false, [one, stands(6, { pSet: ATM })]],
    ['the air of one thinned to 0.4 atm', GO, false, [stands(0.4), one]], ['one that has stopped', GO, false, [null, one], [one, stands(1, { failed: true })]],
    ['less than half the water left in one', GO, false, [one, stands(1, { left: 0.49 })]], ['half the water left', GO, true, [one, stands(1, { left: 0.51 })]],
    ['Water, whatever stands', ['water'], true, [one, one], [stands(6), null], [stands(0.006), stands(1, { left: 0.1 })]],
    ['every other scene, near 1 atm', ALL.filter((k) => k !== 'water' && !GO.includes(k)), false, [one, one]] ];
  const wrong = rows.filter(([, names, goes, ...pairs]) => !names.length || names.some((k) => pairs.some((q) => OS.goesOn(k, q) !== goes))).map(([t]) => t);
  line(wrong.length === 0, `W10a the scenes go on or lay fresh pools as they say, by ${rows.length} pairs of cubes laid by hand (${rows.map(([t, , goes]) => `${t}: ${goes ? 'on' : 'fresh'}`).join('; ')})` + (wrong.length ? `; not so: ${wrong.join('; ')}` : ''));
});
await test('W10b', async () => {
  const wrong = [], push = JSON.stringify(OS.PUSH); let fresh = 0, on = 0;
  for (const [nums, errors] of [[[stands(1), stands(1)]], [[stands(1), stands(6)]], [[stands(1), stands(1)], { own: 'it stopped', real: null }]]) for (const name of ALL) {
    const log = { own: [], real: [] }, walk = (k, num) => ({ num, reset: (T) => log[k].push(`pool ${T}`), setGrid: (n, T) => log[k].push(`pool ${T}`), shove: (...a) => log[k].push(JSON.stringify(a)) });
    const it = pageOf({ own: walk('own', nums[0]), real: walk('real', nums[1]) }, { own: null, real: null, ...errors }); it.play(name);
    const goes = OS.goesOn(name, errors ? [null, nums[1]] : nums), want = goes ? '' : `pool 300 ${push}`, st = ['own', 'real'].map((k) => OF[k][name].steps[0]); if (goes) on++; else fresh++;
    if (log.own.join(' ') !== want || log.real.join(' ') !== want) wrong.push(`${name}: ${log.own.join(' ') || 'no pool'}, ${log.real.join(' ') || 'no pool'}`);
    if (['own', 'real'].some((k, i) => it.heat[k].tempK !== st[i].T || it.heat[k].faces !== st[i].faces)) wrong.push(`${name}: not its first step's controls`);
  }
  const first = page.includes('both((k, h, w) => { w.drawn(k === waterOn); w.shove(...PUSH); });');
  line(wrong.length === 0 && first && fresh > 0 && on > 0 && OS.PUSH.some((x) => x !== 0), `W10b the page's playScene goes on ${on} times and lays fresh pools ${fresh} times, as goesOn says, and its freshPool gives each pool the push ${push} after it is laid; the page's first pools get it too` + (wrong.length ? `; not so: ${wrong.join('; ')}` : '') + (first ? '' : '; the first pools do not'));
});
// a walk as beat-side.js gives it, on an engine here; pushed: whether the page's push gets through
const walkOf = (e, num, pushed = true) => ({ num, reset: (T) => e.tell({ t: 'reset', T, n: 9 }), setGrid: (n, T) => e.tell({ t: 'reset', T, n }), shove: (x, y, z) => { if (pushed) e.tell({ t: 'shove', ax: x * SHOVE, ay: y * SHOVE, az: z * SHOVE }); } });
const still = (num) => ({ num, reset() {}, setGrid() {}, shove() {} });
// the dense water of each layer of 9 x 9 cells, bottom first: its mean share, and how far its shares are apart
const layers = (c) => Array.from({ length: 9 }, (_, z) => { const D = c.D.subarray(81 * z, 81 * z + 81); return { mean: D.reduce((a, b) => a + b, 0) / 81, apart: Math.max(...D) - Math.min(...D) }; });
const stacked = (L) => Math.max(...L.map((a, z) => Math.max(...L.slice(0, z + 1).map((b) => a.mean - b.mean))));
await test('W10c', async () => {
  const out = [];
  for (const pushed of [true, false]) {
    const e = new Engine(engineText, kernel, 'own'), it = pageOf({ own: walkOf(e, stands(6), pushed), real: still(stands(6)) }); it.play('boil');
    let any = 0, low = 0, L, s; for (let t = 5; t <= 200; t += 5) { const r = await e.run(it.heat.own, 5); s = r.s; L = layers(r.c); if (t <= 90) any = Math.max(any, ...L.map((x) => x.apart)); low = Math.max(low, ...L.slice(0, 3).map((x) => x.apart)); }
    e.end(); out.push({ any, low, stack: stacked(L), ok: clean(s) });
  }
  const [a, b] = out, f = (x) => x.toFixed(2);
  line(a.ok && b.ok && a.any > 0.3 && a.low > 0.3 && a.stack < 0.45 && b.any === 0 && b.low === 0 && b.stack > 0.45, `W10c Boil from a pool the page lays: the dense shares in one layer are ${f(a.any)} apart by 90 s and ${f(a.low)} in a layer of the lowest three by 200 s; with no push they are ${f(b.any)} and ${f(b.low)}; the most dense water that a layer holds over one under it at 200 s is ${f(a.stack)} with the push and ${f(b.stack)} without`);
});
await test('W10d', async () => {
  const e = new Engine(engineText, kernel, 'own'), walk = walkOf(e, stands(1)); let pools = 0, s, gone = 0, boils = 0, broke = 0; const reset = walk.reset; walk.reset = (T) => { pools++; reset(T); };
  const it = pageOf({ own: walk, real: still(stands(1)) }); walk.shove(...OS.PUSH); it.play('freeze'); for (let t = 5; t <= 60; t += 5) s = (await e.run(it.heat.own, 5)).s;
  const ice = s.s.ice; walk.num = s.s; it.play('boil'); const kept = (await e.run(it.heat.own, 0.25)).s.s.ice;
  for (let t = 5; t <= 200; t += 5) { const r = await e.run(it.heat.own, 5); s = r.s; if (!gone && s.s.ice === 0) gone = t; if (!boils && s.s.vapour > 0.005) boils = t; if (!broke && layers(r.c).slice(0, 3).some((x) => x.apart > 0.3)) broke = t; }
  e.end(); line(pools === 0 && ice > 0.3 && kept > 0.9 * ice && gone > 0 && boils > gone && broke > gone && s.s.ice === 0 && s.counts.off === 0 && clean(s), `W10d Freeze for 60 s and then Boil, as the page plays them: ${(100 * ice).toFixed(1)}% is ice and ${(100 * kept).toFixed(1)}% as Boil begins; the ice is gone after ${gone} s, and over 0.5% is steam after ${boils} s; ${pools} fresh pools, ${s.counts.bad} amounts refused, ${s.counts.off} reads off the sheet; the steam breaks through its flat layer after ${broke} s`);
});

// W11: engines that hand out their cube, so that the push can be held, the water read as it stands and froth laid
const LINK = 'function link() {', GO_ON = '      this.froth.go();\n';
const open = async (more, text = engineText) => {
  if (text.split(LINK).length !== 2) throw new Error('its cube is not found'); const e = new Engine(text.replace(LINK, `${LINK} self.cube = cube; self.pack = pack; self.fields = makeFields;`), kernel, 'own', more);
  while (!e.root.cube) { await turn(1); if (e.error) throw new Error(e.error); }
  return e;
};
// how white a metre of air is in bubbles, as the state's lanes have it: a layer throws back x / (1 + x) of the light
const FOAM = 2.25 * stated('TURNED') / stated('BUBBLE'), once = (f) => { let r; return () => r ??= f(); };
// The pull of 12, 9 and 3 m/s2, held for 3 s, on a pool of n cells a side, and what its states show to the time `to`.
// up: how high the water stands, or could have risen to from there by its fastest rise since, in cells.
const pull = async (n, to, text) => {
  const e = await open({ n }, text), SZ = n * n, NC = SZ * n, c = e.root.cube, r = { SZ, white: [], shown: 0, over: -Infinity, bubbles: 0 }; let up = 0;
  e.tell({ t: 'set', faces: 'all', tempK: 300, pressAtm: 1 });
  for (let k = 1; k <= 4 * to; k++) {
    if (k <= 13) { const [x, y, z] = [12, 9, 3].map((a, i) => (k <= 12 ? a : 0) - c.push[i]); e.tell({ t: 'shove', ax: x, ay: y, az: z }); }
    const o = (await e.play(0.25 * k)).cells, F = c.F, UZ = c.faces3[2]; let top = 0, rise = 0, floor = -1; c.sync();
    for (let q = 0; q < NC; q++) {
      const z = (q / SZ) | 0; if (o[4 * NC + q] > 0) floor = z;
      if (F.ST[q]) { const d = F.FL[q] + F.FI[q]; if (z < n - 1) rise = Math.max(rise, UZ[q + SZ]); top = Math.max(top, F.ST[q] === 2 || d >= 0.5 ? z + 1 : F.SET[q] ? z + d : 0); }
    }
    up = Math.max(top, up + 0.25 * rise / c.dz); if (floor >= 0) { r.shown++; r.over = Math.max(r.over, floor - up); }
    r.white.push(o.subarray(5 * NC, 5 * NC + SZ).filter((h) => FOAM * h > 1).length);
  }
  const s = await e.ask('state'); e.end(); return { ...r, digest: s.digest, ok: clean(s) && s.counts.off === 0 };
};
const pull15 = once(() => pull(15, 8)), pull9 = once(() => pull(9, 12));
// the own water's ice falls on a wall under three gravities, as in W6e, for 8 s: the most froth, the fastest water
const iceFall = once(async () => {
  const e = await open({ T: W.tlo }); let froth = 0, fast = 0; e.tell({ t: 'set', faces: 'all', tempK: W.tlo, pressAtm: W.ptop / ATM, gravG: 3, tiltXDeg: 60, tiltYDeg: -17 });
  for (let k = 1; k <= 32; k++) { const o = (await e.play(0.25 * k)).cells; froth = Math.max(froth, ...o.subarray(5 * 729, 5 * 729 + 81)); fast = Math.max(fast, e.root.cube.fastest); }
  e.end(); return { froth, fast };
});
await test('W11a', async () => {
  const a = await pull15(), without = engineText.replace(GO_ON, ''); if (engineText.split(GO_ON).length !== 2) throw new Error("the froth's work is not found");
  const b = await pull(15, 8, without); line(a.digest === b.digest && a.ok && b.ok && Math.max(...a.white) > 0 && Math.max(...b.white) === 0, `W11a the white never moves the water: 8 s after the start of a hard pull the kernel's digest of the water is ${a.digest} with the froth and ${b.digest} with its work taken out (${Math.max(...a.white)} and ${Math.max(...b.white)} white columns)`);
});
await test('W11b', async () => {
  const a = await pull15(), e = await open({ n: 15 }), most = [0, 0, 0, 0]; e.tell({ t: 'set', faces: 'all', tempK: 300, pressAtm: 1 }); e.tell(PUSH); let fast = 0;
  for (let k = 1; k <= 80; k++) { const o = (await e.play(0.25 * k)).cells; fast = Math.max(fast, e.root.cube.fastest); for (let l = 0; l < 4; l++) for (let q = (3 + l) * 3375; q < (4 + l) * 3375; q++) if (o[q] > most[l]) most[l] = o[q]; }
  e.end(); const at8 = a.white[31];
  line(at8 > a.SZ / 2 && most.every((x) => x === 0) && fast > 1, `W11b a pull of 12, 9 and 3 m/s2 for 3 s whitens ${at8} of ${a.SZ} columns over half by 8 s; the page's push alone, with water at ${fast.toFixed(1)} m/s at most, gives no mist, no thrown water, no froth and no bubbles in 20 s` + (most.every((x) => x === 0) ? '' : ` (NOT so: ${most.join(', ')})`));
});
await test('W11c', async () => {
  // on still water, each column with its own metres of air
  const rate = stated('HOLDS') * stated('RISE'), e = await open({ whole: true }); e.tell({ t: 'set', faces: 'none', tempK: 300, pressAtm: 1 }); await e.play(1);
  const f = e.root.cube.froth, was = f.air.map((_, q) => 0.001 * (20 + q)), t0 = f.t; f.air.set(was); f.some = true; let off = 0;
  const lane = (m) => m.cells.subarray(5 * 729, 5 * 729 + 81); for (const t of [2, 4, 6]) { const a = lane(await e.play(t)); for (let q = 0; q < 81; q++) off = Math.max(off, Math.abs(a[q] - Math.max(0, was[q] - rate * (f.t - t0)))); }
  const left = Math.max(...lane(await e.play(9.25))); e.end();
  // over a level stream of 30 m/s along x, with 1 m of air in every column and 1 m more in one: what the one adds is
  // the difference to a second run without it
  const ride = async (more) => { const e = await open({ whole: true }); e.tell({ t: 'set', faces: 'none', tempK: 300, pressAtm: 1 }); await e.play(1); const c = e.root.cube, U = c.faces3[0]; for (let q = 0; q < U.length; q++) if (q % 10 && q % 10 < 9 && q < 810) U[q] = 30; c.froth.air.fill(1); c.froth.air[38] += more; c.froth.some = true; for (let k = 0; k < 40; k++) c.froth.step(0.25); e.end(); return [c.froth.air.slice(), 300 / c.dx]; };
  const [a, way] = await ride(1), [b] = await ride(0), sum = a.reduce((x, y) => x + y, 0), by = 82 - 81 * rate * 10, hump = a.map((x, q) => x - b[q]), mass = hump.reduce((x, y) => x + y, 0), went = hump.reduce((x, y, q) => x + y * (q % 9), 0) / mass - 2;
  line(off < 1e-6 && left < 1e-6 && rate * 8.25 >= 0.1 && Math.abs(sum - by) < 1e-4 && Math.abs(mass - 1) < 1e-4 && Math.abs(went - way) < 0.005, `W11c froth left alone on still water loses ${rate} m of its air a second, within ${off.toExponential(1)} m, and 0.1 m is gone in 8 s; a level stream of 30 m/s carries it ${went.toFixed(3)} cells in 10 s of ${way.toFixed(3)}, and 82 m of air in all come to ${sum.toFixed(4)} m, by the rule ${by.toFixed(4)}`);
});
await test('W11d', async () => {
  const { froth, fast } = await iceFall(), e = await open({}); e.tell({ t: 'set', faces: 'none', tempK: 300, pressAtm: 1 }); const { fold } = (await e.play(1)).s, f = e.root.cube.froth;
  f.air.fill(0.1); f.some = true; const left = Math.max(...(await e.play(1.5)).cells.subarray(5 * 729, 6 * 729)); e.end();
  line(froth === 0 && fast > stated('STIRS') && fold > 0 && left === 0, `W11d ice that falls on a wall at up to ${fast.toFixed(0)} m/s holds ${froth} m of froth; in a folded box ${left} m are left of 0.1 m laid by hand`);
});
await test('W11e', async () => {
  const a = await pull15(), b = await pull9();
  const far = (x) => `${Math.abs(x).toFixed(2)} cells ${x > 0 ? 'over' : 'under'} it`;
  line(a.shown > 5 && b.shown > 5 && a.over <= 0 && b.over < 1, `W11e the mark that the water's own rise reaches, and the highest cell that shows thrown water: ${far(a.over)} at 15 cells a side, by ${a.shown} states, and ${far(b.over)} at 9 a side, by ${b.shown} states (bars: not over it, and under one cell over it)`);
});
await test('W11f', async () => {
  await pull9(); await iceFall(); const [mist, thrown, froth, bubbles] = WHITE.most;
  line(WHITE.off === 0 && WHITE.most.every((x) => x > 0), `W11f in ${WHITE.states} states each white number is finite and in its range: the mist to ${mist.toFixed(3)}, thrown water to ${thrown.toFixed(3)}, bubbles to ${bubbles.toFixed(3)}, froth to ${froth.toFixed(2)} m of air` + (WHITE.off ? `; NOT so of ${WHITE.off} numbers` : ''));
});
await test('W11g', async () => {
  const e = await open({}), { pack, fields } = e.root, dx = 105, U = 9, room = 8.314462618 * 132.5 / (8 * 3.77e6) / 0.02897; e.end();
  const at = (T, p, share, u) => {
    const o = new Float32Array(8); pack({ nx: 1, ny: 1, nz: 1, V: dx ** 3, g: 9.81, dx, p, M: [1], T: [T], FL: [0], FI: [share], FV: [0], XV: [0], XI: [1], ST: [1], SET: [0], ICE: [7], u: [[u], [0], [0]], air: [0], seen: [1] }, fields(1, 1, 1), o);
    return o[4] / (1 - o[4]) / (2.25 * stated('TURNED') * dx * share * (1 - share)) * stated('WEBER') * stated('PULL');
  }, weighs = (T, p, share) => (at(T, p, share, U) - at(T, p, share, 0)) / U ** 2;
  const gas = (T, p) => p / (287.05 * T), at1 = weighs(300, ATM, 1e-3), most = 5e4 * ATM, deep = weighs(440, most, 1e-7), rest = [at(300, ATM, 1e-4, 0), at(440, most, 1e-4, 0)], can = most / (287.05 * 440 + room * most);
  line(Math.abs(at1 / gas(300, ATM) - 1) < 0.003 && Math.abs(deep / can - 1) < 0.01 && Math.abs(rest[0] / rest[1] - 1) < 1e-4 && Math.abs(rest[0] / (1.177 * 81) - 1) < 0.01, `W11g the air that tears the drops weighs ${at1.toFixed(3)} kg/m3 under 1 atm at 300 K, a gas's ${gas(300, ATM).toFixed(3)}, and ${deep.toFixed(0)} under 50,000 atm at 440 K, where its molecules leave room for ${can.toFixed(0)} and an ideal gas would weigh ${gas(440, most).toFixed(0)}; what carries a drop at rest pushes with ${rest.map((x) => x.toFixed(1)).join(' and ')} Pa there`);
});
}

async function air() {
  const law = (await import(new URL('air-law.js', HERE))).default, MOL = await import(new URL('cube-molecules.js', HERE)), page = at > 0 ? fs.readFileSync(process.argv[at + 1], 'utf8') : read('index.html').toString('utf8');
  const d = MOL.startOf('air', { T: 300, p: 101325, xw: 0.03 }), told = ['air-whose', 'air-long', 'air-short', 'air-borrow'].filter((id) => !page.includes(`id="${id}"></span>`));
  line(told.length === 0 && page.includes('under it. ${airSays}`;') && !!d.air === !!law && (law ? /solved from their electrons.*outside program, pyscf.*on trial.*the kernel itself has solved one of them so far.*still moves by the outside program's numbers.*water vapour/.test(MOL.airSays) : /published model/.test(MOL.airSays)), `W8 the page says whose the air is: ${MOL.airSays}`);
  if (law) for (const [ok, t] of (await import(new URL('engine/kernel/water_runs/page/air.mjs', ROOT))).lines(law)) line(ok, `W8 ${t}`);
}

async function molecules() {
  const O = await import(new URL('cube-own.js', HERE)), MOL = await import(new URL('cube-molecules.js', HERE)), W = (await import(new URL('waters.js', HERE))).default, RUN = await import(new URL('engine/kernel/water_runs/page/own_runs.mjs', ROOT));
  const page = at > 0 ? fs.readFileSync(process.argv[at + 1], 'utf8') : read('index.html').toString('utf8');
  // a
  if (wanted('W7a')) {
    const kernel = read(O.OWN_KERNEL.file), law = read(O.LAW.file), says = '0x' + law.readBigUInt64LE(law.length - 8).toString(16).padStart(16, '0'), log = fs.readFileSync(new URL('engine/kernel/water_runs/page/own_runs.txt', ROOT), 'utf8');
    line(Buffer.compare(kernel, fs.readFileSync(new URL('engine/kernel/' + O.OWN_KERNEL.file, ROOT))) === 0 && kernel.length === O.OWN_KERNEL.size && sha(kernel) === O.OWN_KERNEL.sha256, `W7a ${O.OWN_KERNEL.file} is engine/kernel/${O.OWN_KERNEL.file} (${kernel.length} bytes, sha256 ${sha(kernel)}), and cube-own.js names that digest`);
    line(law.length === O.LAW.size && says === O.LAW.digest && (process.env.REHEARSAL ? O.LAW.of === `a rehearsal beside ${W.own.law}` : O.LAW.of === W.own.law), `W7a ${O.LAW.file} holds the law ${says}, which cube-own.js names, and it ${process.env.REHEARSAL ? 'is laid as a rehearsal, beside another law\'s sheet' : `goes with the sheet of waters.js (${W.own.law})`}` + (O.LAW.of === W.own.law || process.env.REHEARSAL ? '' : `; cube-own.js says ${O.LAW.of}`));
    { const { steam, ...sheet } = W.own.states, same = (a, b) => JSON.stringify(a) === JSON.stringify(b); line(same(O.SHEET, sheet) && same(MOL.RANGES.ownSteam.line, steam), `W7a the molecules' boxes are laid by the weights of the page's own sheet (${O.SHEET.water.length} of the liquid, ${steam.length} of the steam)`); }
    const lines = log.split('\n').filter((l) => /^(ok {2}|MISS)/.test(l)), lost = RUN.RUNS.filter((r) => !lines.some((l) => RUN.holds(l, r)));
    line(log.includes(says) && lost.length === 0 && lines.length === RUN.RUNS.length, `W7a own_runs.txt: ${lines.length} states run under that law, at the heats of the page's ranges and at their weights or past them, each in the box that the page lays for it, and each held` + (lost.length ? ` (not ${lost.map(([n]) => n).join(', ')})` : ''));
  }
  // b
  if (wanted('W7b')) try {
    const K = RUN.engine(read(O.LAW.file));
    for (const name of ['water 300', 'water 440 at 1250', 'steam 500', ...(O.SHEET.fluid ? [`fluid ${O.SHEET.fluid.T}`] : [])]) { const r = RUN.run(K, name, RUN.RUNS.find(([n]) => n === name)[1], 1, 0.75); line(r.miss.length === 0, `W7b ${r.text.slice(6)}`); }
  } catch (e) { line(false, `W7b the kernel's box stopped: ${String(e.message).split('\n')[0]}`); }
  // c and d: what the page answers for a state of a cell
  if (!wanted('W7c') && !wanted('W7d')) return;
  const i0 = page.indexOf('const molSays = '), i1 = page.indexOf('\n    };', i0), of = new Function('waterOn', 'isFluid', 'WATERS', 'molVerdict', 'ownRange', page.slice(i0, i1 + 7) + ' return molSays;');
  const own = of('own', MOL.isFluid, W, MOL.molVerdict, O.ownRange);
  if (wanted('W7d')) await crystals(O, MOL, RUN, own, page);
  if (!wanted('W7c')) return;
  const real = of('real', MOL.isFluid, W, MOL.molVerdict, O.ownRange), thin = { T: W.own.boil + 1, rho: MOL.steamMost(W.own.boil + 1, true) / 1.05 }, cell = { T: 300, rho: W.own.rho300[0], kind: 1 }, a = own('steam', { steam: thin }), b = own('water', { water: cell }), c = real('water', { water: { ...cell, rho: 997 } });
  line(a.ok && a.own === false && /6\.5 nm.*13\.1 kg/.test(a.why || '') && b.ok && b.own === true && c.ok && !c.own && !!O.plan({ phase: 'steam', ...thin }).why, `W7c its own steam where it boils, ${thin.T.toFixed(0)} K and ${thin.rho.toFixed(2)} kg/m3, is too thin for the module's box and falls to the model (the page says: ${a.why}); the own liquid at 300 K is the kernel's; real water's is the model's`);
  // the ranges that are ices, by the sheet's number of the ice
  const KIND_OF = { ice: 2, ice6: 4, ice7: 5 };
  const out = []; for (const [part, R] of Object.entries(O.OWN_RANGES)) for (const T of [R.tLo, R.tHi]) for (const rho of [O.leastAt(R, T), O.mostAt(R, T)]) { const kind = KIND_OF[part], p = O.plan(MOL.startOf(kind ? 'ice' : part === 'fluid' ? 'water' : part, { T, rho, kind: kind || 1 })); if (p.why || Math.max(p.side, part === 'steam' ? p.tall : 0) > O.LMOST) out.push(`${part} ${T} K ${rho}`); }
  line(out.length === 0, `W7c every corner of the states the page shows is a box the module takes` + (out.length ? ` (not ${out.join(', ')})` : ''));
}

async function crystals(O, MOL, RUN, own, page) {
  const A5 = await import(new URL('cube-atoms.js', HERE)), K = RUN.engine(read(O.LAW.file)), len = (v) => Math.hypot(...v), wide = (v, L) => v.map((t, c) => t - L[c] * Math.round(t / L[c]));
  for (const [c, part] of [['VI', 'ice6'], ['VII', 'ice7']]) try {
    // the rules, and the kernel's own places
    const [name, d] = RUN.RUNS.find(([n]) => n.startsWith(`ice ${c} `) && n.endsWith('middle')), R = new O.OwnRunner(K); R.start(d, {}); const A = R.A, N = A.nm, C = A5.crystal(c, d.rho, d.seed || 1, O.PRESSED[c].reps);
    const takes = new Uint8Array(N), near = C.sites.map(() => []); C.to.forEach((l) => l.forEach((j) => takes[j]++)); C.bonds.forEach(([a, b]) => { near[a].push(b); near[b].push(a); });
    let wrong = 0, arm = 0; for (let m = 0; m < N; m++) for (const h of [3, 6]) { const o = 9 * m, i = A.order[m], u = [0, 1, 2].map((k) => A.start[o + h + k] - A.start[o + k]), at = near[i].map((j) => { const t = wide(C.sites[j].map((q, k) => q - C.sites[i][k]), C.box); return (u[0] * t[0] + u[1] * t[1] + u[2] * t[2]) / len(t); }); if (near[i][at.indexOf(Math.max(...at))] !== C.to[i][h / 3 - 1]) wrong++; arm = Math.max(arm, Math.abs(len(u) - A.arm)); }
    const rho = N * O.HEAVY_A3 / (A.side ** 2 * A.high), ruled = N === C.sites.length && C.to.every((l) => l.length === 2 && l[0] !== l[1]) && takes.every((n) => n === 2);
    // the watch, told of a molecule of the inside that stands on its neighbour's place
    R.watch.reset(); R.watch.add(); const none = R.watch.read(), i = R.C.sites.findIndex((s) => Math.abs(s[2] - 0.5 * A.high) < 0.1 * A.high), to = wide(R.C.sites[R.C.to[i][0]].map((q, k) => q - R.C.sites[i][k]), [A.side, A.side, 1e9]); for (let a = 0; a < 9; a++) A.x[9 * i + a] += to[a % 3]; R.watch.reset(); R.watch.add(); const one = R.watch.read();
    const wall = A.wall, liquid = new O.OwnAtoms(K, { phase: 'water', T: 300, rho: O.SHEET.water[1][1], seed: 1 }, read(O.OWN_LIQUID));
    line(ruled && wrong === 0 && arm < 1e-9 && Math.abs(rho / d.rho - 1) < 1e-9 && wall === O.PRESSED[c].wall && liquid.wall !== wall && liquid.nm === 360 && K.X.m_n() === 360, `W7d ice ${c}: ${N} molecules laid by the ice rules at ${rho.toFixed(0)} kg/m3, ${wrong} of ${2 * N} hydrogens off the bond they were given; the liquid's box after it has walls of ${liquid.wall} again, for the crystal's ${wall}`);
    line(none.left === 0 && none.inside.left === 0 && one.left > 0 && one.inside.left > 0, `W7d ice ${c}: the watch tells ${none.inside.left} of ${none.inside.n} inner molecules off their sites, and ${one.inside.left} where one stands on its neighbour's place`);
    const out = [], G = O.OWN_RANGES[part]; for (const T of [G.tLo, G.tHi]) for (const w of [O.leastAt(G, T), G.rhoHi]) try { new O.OwnAtoms(K, { ...d, T, rho: w }, null).step(w === G.rhoHi ? 40 : 1); } catch (e) { out.push(`${T} K ${w}: ${e.message}`); }
    line(out.length === 0, `W7d ice ${c}: the module takes the corners of its range, one step at its lightest and 40 at its heaviest, ${G.tLo} to ${G.tHi} K and ${O.leastAt(G, G.tLo)} to ${G.rhoHi} kg/m3, ${O.leastAt(G, G.tHi)} at the hot end` + (out.length ? ` (not ${out.join('; ')})` : ''));
    const r = RUN.run(K, name, d, 0.6, 0.5, 1, RUN.BAR_T * Math.sqrt(RUN.PS / 0.6)); line(r.miss.length === 0, `W7d ${r.text.slice(6)}`);
  } catch (e) { line(false, `W7d the box of ice ${c} stopped: ${String(e.message).split('\n')[0]}`); }
  // what is laid by nobody, and what falls to the model
  const ask = (kind, T, rho) => own('ice', { ice: { kind, T, rho } }), no = [[3, 250, 1240], [6, 240, 1170], [7, 250, 1150]].map(([k, T, w]) => [ask(k, T, w), O.ownRange('ice', { kind: k, T, rho: w }), O.plan(MOL.startOf('ice', { kind: k, T, rho: w }))]), six = ask(4, 300, 1400), seven = ask(5, 440, 1700);
  // two states of ice VII at the light end of its range: 5 kg/m3 under it at 440 K, where the model was checked, and 40
  // under it at 380 K, where neither was run
  const under = (T, by) => Math.round(O.leastAt(O.OWN_RANGES.ice7, T) - by), w7 = under(440, 5), light = ask(5, 440, w7), both = [ask(5, 380, under(380, 40)), ...no.map(([v]) => v)];
  const told = page.match(/Ice VI and ice VII stand between its two walls too, (\d+) and (\d+) molecules/), n = ['VI', 'VII'].map((c) => O.plan({ phase: 'ice', crystal: c, T: 300, rho: c === 'VI' ? 1400 : 1650 }).n);
  line(no.every(([v, r, p]) => !v.ok && !r.ok && /no other crystal/.test(r.why) && !!p.why) && six.ok && six.own && seven.ok && seven.own && light.ok && !light.own && /ice VII .* 440 K\. This cell's ice VII is at 440 K and weighs /.test(light.why) && light.why.endsWith(` ${w7.toLocaleString('en-US')} kg/m³.`), `W7d ices V, II and III are laid by nobody (${no[0][1].why}); ice VII too light for its heat falls to the model (the page says: ${light.why})`);
  line(both.every((v) => !v.ok && /^The kernel's (law was run for ice VII from|molecules are laid here as) .*\. The published model was not checked for it either\.$/.test(v.why)), `W7d where neither was run, the page names the kernel's law and the published model (${both[0].why})`);
  line(!!told && Number(told[1]) === n[0] && Number(told[2]) === n[1], `W7d the page says how many molecules of ice VI and of ice VII its boxes hold: ${n.join(' and ')}`);
}
