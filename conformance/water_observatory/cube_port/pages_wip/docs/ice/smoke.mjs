// The checks for the ice page: the coarse clock's cube freezing from one face, live, on kernel_s5t.wasm
// (engine/kernel/briefs/CLOCK.md; engine/kernel/S5T_RESULTS.md). Node, no dependencies; run from anywhere:
//
//   node smoke.mjs [dir]
//
// dir holds index.html, ice.mjs and kernel_s5t.wasm; with none it is this file's own directory. plants.mjs runs
// this file on copies with one fault each. The page's arithmetic, its frame and its picture are ice.mjs, which
// index.html calls and this file runs on the same module with no browser: the frame through a wall clock by
// which every tick takes 240 microseconds, the picture through an object that records what is drawn. Every
// number the page is held to is formed here again from the brief's text, by other code than the page's, and
// every reading of the kernel here goes through its exports, where the page reads its memory.
//
//   G1 the program    the page's kernel_s5t.wasm is engine/kernel/kernel_s5t.wasm, the bytes pins5t.sha256 lists
//   G2 the scene      the page's calls are the brief's: one digest with this file's own calls on a second instance
//   G3 the picture    every square drawn is the kernel's cell in its place and colour; the line is Neumann's edge
//   G4 the front      the bottom row against Neumann's solution over the page's whole run, to the cube's far face
//   G5 the run        12 ms of ticks a frame; a widening when and only when the row holds 12 blocks, one level, the
//                     ledger closed to the unit across it; the water's time kept; the end when the cube is ice
//   G6 the words      lengths, times, speeds, the ticks a frame takes and every line the page writes
//   G7 the page       asks the network for nothing but its own two files; every id it writes is in its markup;
//                     its links lead to files in this tree; no hedge word
//   G8 the colours    ice is lighter than water, colder ice lighter still
//
// The last line is `ice page checks: N/8`; the exit code is 0 only at 8/8.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
// the repository's root: the nearest directory above this file that holds the clock's pins
let root = here;
while (!fs.existsSync(path.join(root, 'engine/kernel/pins5t.sha256')) && path.dirname(root) !== root) root = path.dirname(root);
const dir = path.resolve(process.argv[2] ?? here);
const NAMES = { G1: 'the program', G2: 'the scene', G3: 'the picture', G4: 'the front', G5: 'the run', G6: 'the words', G7: 'the page', G8: 'the colours' };
const fails = {}, reads = {};
const fail = (g, m) => { (fails[g] ??= []).push(m); };
const read = (g, m) => { (reads[g] ??= []).push(m); };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ---- the brief's numbers, written here and not taken from the page ------------------------------------------
const B = {
  water: [115.0, 14.0, 6.0, 0.0375, 0.075, 273.0],
  address: [4n, 4n, 0n], f0: 11, p: 3, fo: 1 / 12, kz: 0.5625, tWater: 277.0, tWall: 253.0,
  stack: 6.210328e-10, alphaS: 1.15e-6, fMax: 24, widenAt: 12, rows: 9, frameMs: 12, width: 1080,
};
const N = 27, TWO40 = 2 ** 40, YEAR = 365.25 * 86400;
const edgeB = (f) => 3 ** (f - 1) * B.stack;
const tick11 = B.fo * edgeB(11) ** 2 / B.alphaS;
const leavesB = (f) => 27 ** 3 + 26 * (27 - f - 3);
// erf by Simpson's rule on its integral, 4,000 intervals: not the page's series
function erfS(x) {
  const n = 4000, h = x / n;
  let s = 1 + Math.exp(-x * x);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * Math.exp(-((i * h) ** 2));
  return 2 / Math.sqrt(Math.PI) * s * h / 3;
}
// Neumann's root: l sqrt(pi) = St_s e^(-l^2)/erf(l) - (St_l/nu) e^(-(l nu)^2)/erfc(l nu), St_s = c_s 20 / ell,
// St_l = c_l dT / ell, nu = sqrt(alpha_s / alpha_l). With dT = 4 it is the scene's; with dT = 0 it is the edge in
// water that starts at its melting point, which no water of this scene outruns.
function rootB(dT) {
  const stS = 0.0375 * 20 / 6, stL = 0.075 * dT / 6, nu = Math.sqrt(115 / 14);
  const g = (l) => stS * Math.exp(-l * l) / erfS(l) - stL / nu * Math.exp(-l * l * 115 / 14) / (1 - erfS(l * nu)) - l * Math.sqrt(Math.PI);
  let lo = 0.01, hi = 0.9;
  for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi); if (g(m) > 0) lo = m; else hi = m; }
  return 0.5 * (lo + hi);
}
const lambdaB = rootB(4), lambdaMelt = rootB(0);
// The mesh shows an edge to half a block: the clock's own bar (CLOCK.md C5).
const MESH = 0.5;
// A widening hands 27 blocks' energy to one. The ice of the sum is the sum of the ice but for the blocks an edge
// of the ice's two ends cuts, and there by no more than a block's heat of cooling over its heat of freezing:
// (c_s 20 + c_l 4) / ell for each of the two.
const HAND = 2 * (0.0375 * 20 + 0.075 * 4) / 6;

// ---- the files -------------------------------------------------------------------------------------------------
let html = '', wasm = null, ice = null;
try { html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); } catch (e) { fail('G7', `no index.html in ${path.basename(dir)}`); }
try { wasm = fs.readFileSync(path.join(dir, 'kernel_s5t.wasm')); } catch (e) { fail('G1', 'the page has no kernel_s5t.wasm'); }
try { ice = await import(pathToFileURL(path.join(dir, 'ice.mjs')).href); } catch (e) { fail('G2', `ice.mjs does not load: ${e.message}`); }

// ---- G1 the program --------------------------------------------------------------------------------------------
let module = null;
if (wasm) {
  const own = path.join(root, 'engine/kernel/kernel_s5t.wasm'), list = path.join(root, 'engine/kernel/pins5t.sha256');
  if (!fs.existsSync(own) || !fs.existsSync(list)) fail('G1', 'engine/kernel/kernel_s5t.wasm or pins5t.sha256 is not in this tree');
  else {
    const line = fs.readFileSync(list, 'utf8').split('\n').find((l) => l.endsWith('  kernel_s5t.wasm'));
    if (!line) fail('G1', 'pins5t.sha256 lists no kernel_s5t.wasm');
    else if (sha(wasm) !== line.slice(0, 64)) fail('G1', `the page's module is ${sha(wasm).slice(0, 16)}, not the ${line.slice(0, 16)} pins5t.sha256 lists`);
    if (!wasm.equals(fs.readFileSync(own))) fail('G1', "the page's module is not engine/kernel/kernel_s5t.wasm byte for byte");
    if (!('G1' in fails)) read('G1', `the page's kernel_s5t.wasm is engine/kernel/kernel_s5t.wasm, ${wasm.length} bytes, sha256 ${sha(wasm).slice(0, 16)}, the digest pins5t.sha256 lists`);
  }
  try {
    module = new WebAssembly.Module(wasm);
    if (WebAssembly.Module.imports(module).length !== 0) fail('G1', 'the module imports something');
  } catch (e) { fail('G1', `the module does not compile: ${e.message}`); module = null; }
}
const instance = () => new WebAssembly.Instance(module, {}).exports;

// ---- this file's own readings of the kernel, through its exports ------------------------------------------------
// the cell of a level's block that is refined: the focus's ancestor's place among its parent's 27 children
function refined(L) {
  const [X, Y, Z] = B.address, d = (v, k) => Number((v / 3n ** BigInt(k)) % 3n);
  return (d(Z, L - 2) * 3 + d(Y, L - 1)) * 3 + d(X, L - 1);
}
// the ledger in level 2's units (CLOCK.md C3): one unit of level L is 27^(L - 2) of them
function ledger(X, f) {
  let total = 0n;
  for (let L = 2; L <= 26; L++) {
    let v = 0n;
    if (L === f) for (let j = 0; j < N ** 3; j++) v += X.c_h(L, j);
    else if (L >= f + 3) { const jr = refined(L); for (let j = 0; j < 27; j++) if (j !== jr) v += X.c_h(L, j); }
    for (let s = 0; s < 6; s++) v += X.c_reg(L, s);
    v += X.c_rem(L) - X.c_book(L);
    total += v * 27n ** BigInt(L - 2);
  }
  let wall = 0n;
  for (let s = 0; s < 6; s++) wall += X.c_wall(s);
  return total + wall * 27n ** 25n;
}
const levelOf = (X) => 24 - (X.c_leaves() - 19683) / 26;                 // the view's level by the kernel's count of blocks
const rowOf = (X, f, jy) => { let s = 0; for (let jx = 0; jx < N; jx++) s += X.c_ice(f, jy * N + jx); return s; };
const layerOf = (X, f) => { let s = 0; for (let j = 0; j < N * N; j++) s += X.c_ice(f, j); return s / (N * N); };
// an object with a canvas context's calls, which records the rectangles, the words and the lines drawn
function recorder() {
  const rects = [], texts = [], lines = [];
  let pathNow = [];
  const g = {
    fillStyle: '', strokeStyle: '', font: '', textAlign: '', lineWidth: 1,
    fillRect(x, y, w, h) { rects.push({ x, y, w, h, c: g.fillStyle }); },
    fillText(t) { texts.push(t); },
    save() {}, restore() {}, translate() {}, rotate() {}, setLineDash() {},
    beginPath() { pathNow = []; }, moveTo(x, y) { pathNow.push([x, y]); }, lineTo(x, y) { pathNow.push([x, y]); },
    stroke() { lines.push(pathNow.slice()); },
  };
  return { g, rects, texts, lines };
}

if (module && ice) {
  // ---- G2 the scene ----------------------------------------------------------------------------------------------
  let scene = null;
  try {
    scene = new ice.Scene(instance());
    const got = scene.begin(B.f0);
    scene.tick(500);
    const Y = instance();
    const ok = Y.c_law(...B.water) === 1
      && Y.c_begin(B.address[0], B.address[1], B.address[2], B.f0, B.p, B.fo, B.kz, Y.c_u(B.tWater)) === leavesB(B.f0)
      && Y.c_face(0, 1, Y.c_u(B.tWall)) === 0;
    Y.c_tick(500n);
    if (!ok) fail('G2', "the brief's own calls are refused by this module");
    if (got !== leavesB(B.f0)) fail('G2', `the page's scene begins with ${got} blocks, not ${leavesB(B.f0)}`);
    if (scene.X.c_digest() !== Y.c_digest()) fail('G2', "after 500 ticks the page's scene and the brief's calls give two digests");
    if (scene.X.c_refusals() !== 0) fail('G2', `the page's calls were refused ${scene.X.c_refusals()} times`);
    for (const [k, v] of [['F_MIN', B.f0], ['F_MAX', B.fMax], ['P', B.p], ['N', N], ['ROWS', B.rows], ['WIDEN_AT', B.widenAt]]) {
      if (ice[k] !== v) fail('G2', `ice.mjs has ${k} = ${ice[k]}, the brief ${v}`);
    }
    if (!('G2' in fails)) read('G2', `the page's begin and 500 ticks give the digest 0x${BigInt.asUintN(64, Y.c_digest()).toString(16).padStart(16, '0')} of this file's own calls (WATER, the corner address, level 11, a view 27 a side, Fo 1/12, kz 0.5625, water at 277 K, the x- face held at 253 K); ${got} blocks; no call refused`);
  } catch (e) { fail('G2', `the page's scene does not begin: ${e.message}`); scene = null; }

  if (scene) {
    const X = scene.X;
    // ---- G6, first part: every line the page writes, at this state, against words worked here ------------------
    {
      const s = scene.slice(), row = rowOf(X, 11, 0), xn = 2 * lambdaB * Math.sqrt(500 / 12), a = edgeB(11);
      const t = ice.readout(scene, s, { usTick: 250.4, speed: 3.14 }, false);
      const want = {
        phys: '48.7 ms', speed: '3.1 \u00d7 real time', tick: '97.4 \u00b5s', cost: '250 \u00b5s a tick',
        front: `${row.toFixed(2)} blocks, ${(row * a * 1e6).toFixed(0)} \u00b5m`,
        neu: `${xn.toFixed(2)} blocks, ${(xn * a * 1e6).toFixed(0)} \u00b5m`,
        apart: `${Math.abs(row - xn).toFixed(2)} blocks`,
        lev: '11 of 27', edge: '36.7 \u00b5m', view: '990 \u00b5m across', leaves: '20,021 blocks, 13 sizes above the view',
        capl: 'The front layer of the view, 990 \u00b5m across.', capr: '500 ticks', lvlo: '990 \u00b5m', done: '',
      };
      for (const k of new Set([...Object.keys(want), ...Object.keys(t)])) {
        if (t[k] !== want[k]) fail('G6', `after 500 ticks the page writes ${k}: ${JSON.stringify(t[k])}, not ${JSON.stringify(want[k])}`);
      }
      if (xn.toFixed(2) !== '3.05') fail('G6', `this file puts Neumann's edge after 500 ticks at ${xn.toFixed(2)} blocks, the brief at 3.05`);
    }

    // ---- G3, G4, G5 on the page's whole run, frame by frame ------------------------------------------------------
    const h0 = BigInt(Math.round((6.0 + 0.075 * 4.0) * TWO40)), whole = h0 * 27n ** 25n;
    const meter = { usTick: 0, speed: 0, carry: 0 };
    const now = () => Number(X.c_ticks()) * 0.24;        // a wall clock by which every tick takes 240 microseconds
    let units = 500n, f = B.f0, frames = 0, widened = 0, pictures = 0, squares = 0, hand = 0;
    let near = 0, nearAt = '', far = [Infinity, -Infinity], compared = 0, ended = false, endSeconds = 0, endWords = '';
    const teeth = { layer: false, row: false, flip9: false, flip27: false }, tickSpan = [Infinity, 0];
    const picture = (s, where) => {
      // the page's reading of the layer against c_h and c_ice; its row and its layer against this file's sums
      let bad = 0;
      for (let j = 0; j < N * N; j++) {
        if (!Object.is(s.u[j], Number(X.c_h(f, j)) / TWO40) || !Object.is(ice.iceOf(s.u[j]), X.c_ice(f, j))) bad++;
        if (X.c_h(f, N * N + j) !== X.c_h(f, j)) teeth.layer = true;
      }
      if (rowOf(X, f, 13) !== rowOf(X, f, 0)) teeth.row = true;
      if (bad) fail('G3', `${where}: ${bad} of the page's ${N * N} readings are not the kernel's cells of layer 0`);
      if (!Object.is(s.rowIce, rowOf(X, f, 0))) fail('G3', `${where}: the page's row holds ${s.rowIce} blocks of ice, the kernel's row 0 ${rowOf(X, f, 0)}`);
      if (!Object.is(s.sliceIce, layerOf(X, f))) fail('G3', `${where}: the page's layer is ${s.sliceIce} ice, the kernel's ${layerOf(X, f)}`);
      // what is drawn, with 9 rows and with all 27
      const xn = 2 * lambdaB * Math.sqrt(B.alphaS * Number(units) * tick11) / edgeB(f);
      for (const rows of [B.rows, N]) {
        const { g, rects, texts, lines } = recorder();
        ice.paint(g, scene, s, rows, B.width);
        const sizes = new Map();
        for (const r of rects) { const k = `${r.w.toFixed(4)} ${r.h.toFixed(4)}`; sizes.set(k, [...(sizes.get(k) ?? []), r]); }
        const cells = [...sizes.values()].find((v) => v.length === N * rows);
        if (!cells) { fail('G3', `${where}: with ${rows} rows the page draws no ${N * rows} squares of one size`); continue; }
        const xs = [...new Set(cells.map((r) => r.x))].sort((p, q) => p - q), ys = [...new Set(cells.map((r) => r.y))].sort((p, q) => p - q);
        if (xs.length !== N || ys.length !== rows) { fail('G3', `${where}: with ${rows} rows the squares stand in ${xs.length} columns and ${ys.length} rows`); continue; }
        const H = ice.pictureHeight(rows, B.width);
        let wrong = 0, out = 0;
        for (const r of cells) {
          const jx = xs.indexOf(r.x), jy = rows - 1 - ys.indexOf(r.y);              // column 0 on the left, row 0 at the bottom
          const u = Number(X.c_h(f, jy * N + jx)) / TWO40;
          if (r.c !== ice.css(ice.colour(u))) wrong++;
          if (r.c !== ice.css(ice.colour(Number(X.c_h(f, (rows - 1 - jy) * N + jx)) / TWO40))) teeth[rows === N ? 'flip27' : 'flip9'] = true;
          if (r.x < 0 || r.y < 0 || r.x + r.w > B.width || r.y + r.h > H) out++;
        }
        squares += cells.length;
        if (wrong) fail('G3', `${where}: with ${rows} rows ${wrong} squares are not their cell's colour in their cell's place`);
        if (out) fail('G3', `${where}: with ${rows} rows ${out} squares fall outside the picture`);
        const pitch = xs[1] - xs[0];
        if (lines.length !== 1 || lines[0].length !== 2 || lines[0][0][0] !== lines[0][1][0]) fail('G3', `${where}: with ${rows} rows the page draws ${lines.length} lines, not the one upright line`);
        else if (Math.abs(lines[0][0][0] - (xs[0] + Math.min(N, xn) * pitch)) > 1e-3) fail('G3', `${where}: the line stands ${((lines[0][0][0] - xs[0]) / pitch).toFixed(4)} blocks from the cold face, Neumann's edge at ${Math.min(N, xn).toFixed(4)}`);
        for (const t of ['the cold face', 'the floor of the cube']) if (!texts.includes(t)) fail('G3', `${where}: the picture does not say "${t}"`);
      }
      pictures++;
    };
    if (ledger(X, f) !== whole) fail('G5', 'the ledger is not the starting energy before any widening');
    picture(scene.slice(), 'after 500 ticks');
    for (let guard = 0; guard < 6000 && !ended; guard++) {
      const t0 = X.c_ticks(), usBefore = meter.usTick;
      const r = ice.frame(scene, meter, { speed: Infinity, auto: true, dtWall: 1 / 60, now });
      const dn = X.c_ticks() - t0;
      frames++;
      // 12 ms a frame over the cost measured so far: 300 microseconds before any is measured, then this clock's 240
      const most = Math.floor(B.frameMs * 1000 / (usBefore || 300));
      if (dn !== BigInt(most) || r.ticks !== most) fail('G5', `frame ${frames} took ${dn} ticks (the page says ${r.ticks}), not ${most}`);
      if (Math.abs(meter.usTick - 240) > 1e-6) fail('G5', `frame ${frames}: the page measures ${meter.usTick} microseconds a tick on a clock that gives 240`);
      if (guard > 0) { tickSpan[0] = Math.min(tickSpan[0], most); tickSpan[1] = Math.max(tickSpan[1], most); }
      units += dn * 9n ** BigInt(f - B.f0);
      const fk = levelOf(X), row = rowOf(X, fk, 0);
      if (fk !== f) {
        widened++;
        if (fk !== f + 1) { fail('G5', `a widening took the view from level ${f} to ${fk}`); break; }
        if (r.widened !== true) fail('G5', `the page does not say it widened to level ${fk}`);
        if (ledger(X, fk) !== whole) fail('G5', `the widening to level ${fk} left the ledger ${ledger(X, fk) - whole} units of level 2 off`);
        hand = Math.max(hand, Math.abs(row - B.widenAt / 3));
        if (row < B.widenAt / 3 - HAND) fail('G5', `the view widened to level ${fk} with ${row.toFixed(3)} of the wider blocks of ice: before the row held ${B.widenAt}`);
        f = fk;
        if (widened === 2 || f === B.fMax) picture(r.s, `after the widening to level ${f}`);
      } else {
        if (r.widened) fail('G5', `the page says it widened at level ${f} and the kernel's view did not move`);
        if (f < B.fMax && row > B.widenAt) fail('G5', `at level ${f} the row holds ${row.toFixed(3)} blocks of ice and the view did not widen`);
      }
      if (scene.f !== f) fail('G5', `the page says level ${scene.f}, the kernel's count of blocks level ${f}`);
      const seconds = Number(units) * tick11, x = (l) => 2 * l * Math.sqrt(B.alphaS * seconds) / edgeB(f);
      if (Math.abs(scene.seconds - seconds) > 1e-12 * seconds) fail('G5', `at level ${f} the page's clock reads ${scene.seconds} s, this file's ${seconds}`);
      if (Math.abs(scene.neumannComposites - x(lambdaB)) > 1e-6) fail('G4', `at level ${f} the page puts Neumann's edge at ${scene.neumannComposites} blocks, this file at ${x(lambdaB)}`);
      if (f < B.fMax) {
        // far from the far face: the edge is Neumann's, to the mesh
        const d = Math.abs(row - x(lambdaB)); compared++;
        if (d > near) { near = d; nearAt = `level ${f}, ${x(lambdaB).toFixed(2)} blocks`; }
        if (d > MESH) fail('G4', `at level ${f} the bottom row holds ${row.toFixed(3)} blocks of ice and Neumann's edge stands at ${x(lambdaB).toFixed(3)}`);
      } else {
        // the whole cube: no slower than Neumann's edge, no faster than the edge in water at its melting point
        const lo = Math.min(N, x(lambdaB)) - MESH, hi = Math.min(N, x(lambdaMelt)) + MESH; compared++;
        far = [Math.min(far[0], row - Math.min(N, x(lambdaB))), Math.max(far[1], row - Math.min(N, x(lambdaMelt)))];
        if (row < lo || row > hi) fail('G4', `on the whole cube the bottom row holds ${row.toFixed(3)} blocks of ice, outside ${lo.toFixed(3)} to ${hi.toFixed(3)}`);
      }
      if (guard % 250 === 249) picture(r.s, `level ${f}, frame ${frames}`);
      const wantEnd = f === B.fMax && layerOf(X, f) > 0.999;
      if (r.ended !== wantEnd) fail('G5', `frame ${frames}: the page ${r.ended ? 'ends the run' : 'runs on'} with the layer ${(100 * layerOf(X, f)).toFixed(2)} % ice at level ${f}`);
      if (wantEnd) {
        ended = true; endSeconds = seconds;
        endWords = ice.readout(scene, r.s, meter, r.ended).done;
        picture(r.s, 'at the end');
      }
    }
    const years = endSeconds / YEAR, yearsOf = (l) => 12 * (N / (2 * l)) ** 2 * 9 ** (B.fMax - B.f0) * tick11 / YEAR;
    if (!ended) fail('G5', `the run did not end: level ${f} after ${frames} frames`);
    else if (endWords !== `The whole cube is ice. It took ${group(years.toFixed(0))} years of the water\u2019s time.`) fail('G5', `at the end the page writes ${JSON.stringify(endWords)}; this file counts ${group(years.toFixed(0))} years`);
    if (ledger(X, f) !== whole) fail('G5', 'the ledger is not the starting energy at the end');
    if (X.c_refusals() !== 0) fail('G5', `the kernel refused ${X.c_refusals()} calls over the run`);
    for (const [k, what] of [['layer', 'the layer behind the drawn layer different from it'], ['row', 'row 13 different from row 0'], ['flip9', 'the 9 rows different upside down'], ['flip27', 'the 27 rows different upside down']]) {
      if (!teeth[k]) fail('G3', `no read found ${what}: that part of the check has no teeth`);
    }
    if (Math.abs(scene.lambda - lambdaB) > 1e-9) fail('G4', `the page's lambda is ${scene.lambda}, this file's ${lambdaB}`);
    if (Math.abs(lambdaB - 0.236344) > 5e-7) fail('G4', `this file's lambda is ${lambdaB}, the brief's 0.236344`);
    if (!('G3' in fails)) read('G3', `at ${pictures} reads the page's 729 readings are the kernel's cells of layer 0 by bits, with the ice c_ice reads, and its row and layer are this file's sums; ${group(squares)} squares drawn, with 9 rows and with 27, each its cell's colour in its cell's place; the line stands at Neumann's edge to 0.001 of a pixel; the layer behind, row 13 and the rows upside down all differ from what is drawn`);
    if (!('G4' in fails)) read('G4', `lambda ${lambdaB.toFixed(7)}; at ${group(compared)} frames: from level 11 to level 23 the bottom row's ice is within ${near.toFixed(4)} blocks of Neumann's edge (the most at ${nearAt}; the bar is ${MESH}, the mesh's); on the whole cube it runs from ${far[0].toFixed(3)} blocks behind that edge to ${(-far[1]).toFixed(3)} blocks short of the edge in water at its melting point (lambda ${lambdaMelt.toFixed(7)}), inside the two to the mesh's ${MESH}`);
    if (!('G5' in fails)) read('G5', `${group(frames)} frames of ${tickSpan[0]} to ${tickSpan[1]} ticks (the first 40): 12 ms over the 240 microseconds a tick the page measures on this file's clock; ${widened} widenings, each one level, each when the row held 12 blocks (the wider row within ${hand.toFixed(3)} of 4 blocks; the bar is ${HAND.toFixed(2)}), each with the ledger at the starting energy to the unit; the page's clock is this file's to 1e-12; the page ends the run in the frame the layer is ice, after ${group(String(X.c_ticks()))} ticks, ${group(years.toFixed(0))} years of the water's time (the two formulas give ${group(yearsOf(lambdaMelt).toFixed(0))} and ${group(yearsOf(lambdaB).toFixed(0))} for 27 blocks); no call refused`);
  }

  // ---- G6 the words --------------------------------------------------------------------------------------------
  {
    const eq = (got, want, what) => { if (got !== want) fail('G6', `${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`); };
    const close = (got, want, what) => { if (!(Math.abs(got - want) <= 1e-12 * Math.abs(want))) fail('G6', `${what}: ${got}, not ${want}`); };
    close(ice.CUBE_M, 2541865828329 * 6.210328e-10, 'the cube');
    close(ice.edge(11), 59049 * 6.210328e-10, 'a block of level 11');
    close(ice.edge(27), ice.CUBE_M, 'a block of level 27');
    close(ice.tickSeconds(11), tick11, 'a tick of level 11');
    close(ice.tickSeconds(12), 9 * tick11, 'a tick of level 12');
    eq(ice.leavesAt(11), 20021, 'the blocks computed at level 11');
    eq(ice.leavesAt(24), 19683, 'the blocks computed at level 24');
    eq(ice.fmtLength(1578.5820), '1,578.6 m', 'the cube in words');
    eq(ice.fmtLength(3.6671e-5), '36.7 \u00b5m', 'a block of level 11 in words');
    eq(ice.fmtLength(9.9012e-4), '990 \u00b5m', 'the first view in words');
    eq(ice.fmtLength(0.0267), '26.7 mm', '26.7 mm in words');
    eq(ice.fmtLength(0.00442), '4.42 mm', '4.42 mm in words');
    eq(ice.fmtLength(6.4962), '6.50 m', '6.4962 m in words');
    eq(ice.fmtLength(58.466), '58.5 m', '58.466 m in words');
    eq(ice.fmtDuration(9.745e-5), '97.5 \u00b5s', '97.45 microseconds in words');
    eq(ice.fmtDuration(0.00789), '7.89 ms', '7.89 ms in words');
    eq(ice.fmtDuration(0.0710), '71.0 ms', '71 ms in words');
    eq(ice.fmtDuration(35.7), '35.7 s', '35.7 s in words');
    eq(ice.fmtDuration(930), '15.5 min', '930 s in words');
    eq(ice.fmtDuration(61200), '17.0 h', '61,200 s in words');
    eq(ice.fmtDuration(86400 * 149.4), '149.4 days', '149.4 days in words');
    eq(ice.fmtDuration(YEAR * 7.85), '7.8 years', '7.85 years in words');
    eq(ice.fmtDuration(YEAR * 4951), '4,951 years', '4,951 years in words');
    eq(ice.fmtSpeed(3.14), '3.1 \u00d7 real time', 'a speed over 1');
    eq(ice.fmtSpeed(18.4), '18 \u00d7 real time', 'a speed over 10');
    eq(ice.fmtSpeed(2268.4), '2,268 \u00d7 real time', 'a speed over 100');
    eq(ice.fmtSpeed(0.25), '1/4.0 of real time', 'a speed under 1');
    eq(ice.fmtSpeed(0), '', 'no speed');
    // the ticks of a frame. All the machine gives: the 12 ms over a tick's cost.
    let k = ice.ticksFor(Infinity, 1 / 60, 11, 250, 0, 12);
    eq(k.n, 48, 'ticks a frame at full speed, 250 microseconds a tick, 12 ms a frame');
    // real time at level 12: a sixtieth of a second over a tick 9 times level 11's
    const want = (1 / 60) / (9 * tick11);
    k = ice.ticksFor(1, 1 / 60, 12, 250, 0.25, 12);
    eq(k.n, Math.floor(want + 0.25), 'ticks a frame at real time, level 12');
    close(k.carry, want + 0.25 - Math.floor(want + 0.25), 'the part of a tick carried');
    eq(k.capped, false, 'real time at level 12 is under the 12 ms');
    // real time at level 11 asks for more ticks than 12 ms hold
    k = ice.ticksFor(1, 1 / 60, 11, 250, 0, 12);
    eq(k.n, 48, 'ticks a frame at real time, level 11, held to the 12 ms');
    eq(k.capped, true, 'real time at level 11 is over the 12 ms');
    eq(k.carry, 0, 'a frame held to the 12 ms carries nothing');
    // real time at level 16: no tick this frame, and the part of one carried
    k = ice.ticksFor(1, 1 / 60, 16, 250, 0, 12);
    eq(k.n, 0, 'ticks a frame at real time, level 16');
    close(k.carry, (1 / 60) / (9 ** 5 * tick11), 'the part of a tick carried at level 16');
    // a frame at real time on level 12, by frame(): the ticks, the carry and the speed it measures
    if (module) {
      const sc = new ice.Scene(instance()); sc.begin(12);
      const m = { usTick: 250, speed: 0, carry: 0.25 };
      const r = ice.frame(sc, m, { speed: 1, auto: false, dtWall: 1 / 60, now: () => Number(sc.X.c_ticks()) * 0.25 });
      eq(r.ticks, Math.floor(want + 0.25), 'the ticks of a frame() at real time, level 12');
      eq(Number(sc.X.c_ticks()), Math.floor(want + 0.25), "the kernel's count after that frame");
      close(m.carry, want + 0.25 - Math.floor(want + 0.25), 'the carry after that frame');
      close(m.speed, Math.floor(want + 0.25) * 9 * tick11 * 60, 'the speed that frame measures');
      close(m.usTick, 250, 'the cost that frame measures');
      eq(r.widened, false, 'no widening in that frame');
      eq(r.ended, false, 'no end in that frame');
      // with widening off the view stays where it is; with it on, the same frame widens
      const a = new ice.Scene(instance()), b = new ice.Scene(instance());
      for (const sc2 of [a, b]) { sc2.begin(11); sc2.tick(8000); }
      const opts = (auto, sc2) => ({ speed: Infinity, auto, dtWall: 1 / 60, now: () => Number(sc2.X.c_ticks()) * 0.25 });
      const ra = ice.frame(a, { usTick: 250, speed: 0, carry: 0 }, opts(false, a)), rb = ice.frame(b, { usTick: 250, speed: 0, carry: 0 }, opts(true, b));
      if (!(rowOf(a.X, 11, 0) > B.widenAt)) fail('G6', `after 8,048 ticks at level 11 the row holds ${rowOf(a.X, 11, 0)} blocks: this check needs more than ${B.widenAt}`);
      eq(ra.widened, false, 'a frame with widening off, the row past 12 blocks');
      eq(levelOf(a.X), 11, "the kernel's level after that frame");
      eq(rb.widened, true, 'the same frame with widening on');
      eq(levelOf(b.X), 12, "the kernel's level after that one");
    }
    if (!('G6' in fails)) read('G6', `the cube ${ice.fmtLength(ice.CUBE_M)}, a block of level 11 ${ice.fmtLength(ice.edge(11))}, its tick ${ice.fmtDuration(ice.tickSeconds(11))}; 15 lines the page writes after 500 ticks, 28 values in words and 7 frames' ticks, as worked here`);
  }

  // ---- G8 the colours ------------------------------------------------------------------------------------------
  {
    const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    const us = [-0.75, -0.3, 0, 1.5, 3, 4.5, 6, 6.15, 6.3];
    const ls = us.map((u) => lum(ice.colour(u)));
    for (let i = 1; i < us.length; i++) if (!(ls[i] < ls[i - 1])) fail('G8', `the colour at u = ${us[i]} is not darker than at ${us[i - 1]}`);
    for (const u of [-5, ...us, 9]) for (const v of ice.colour(u)) if (!(v >= 0 && v <= 255)) fail('G8', `a colour at u = ${u} leaves 0 to 255`);
    if (ice.css([12.4, 300, -3]) !== 'rgb(12,255,0)') fail('G8', `css([12.4, 300, -3]) is ${ice.css([12.4, 300, -3])}`);
    if (!('G8' in fails)) read('G8', `from ice 20 K under melting to water 4 K over it, nine colours each darker than the one before (luminance ${ls[0].toFixed(0)} down to ${ls[ls.length - 1].toFixed(0)})`);
  }
}

// ---- G7 the page -------------------------------------------------------------------------------------------------
if (html) {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const script = (html.match(/<script type="module">([\s\S]*?)<\/script>/) ?? [])[1] ?? '';
  if (!script) fail('G7', 'the page has no module script');
  if ((html.match(/<script\b/g) ?? []).length !== 1) fail('G7', 'the page has more than its one script');
  const used = new Set([...script.matchAll(/\$\('([^']+)'\)/g)].map((m) => m[1]));
  if (ice && module) {
    try {
      const sc = new ice.Scene(instance()); sc.begin(B.f0); sc.tick(10);
      for (const k of Object.keys(ice.readout(sc, sc.slice(), { usTick: 250, speed: 1 }, true))) used.add(k);
    } catch (e) { fail('G7', `the page's words do not form: ${e.message}`); }
  }
  for (const id of used) if (!ids.has(id)) fail('G7', `the page writes #${id}, which its markup does not hold`);
  for (const call of ['frame(', 'paint(', 'readout(', 'pictureHeight(']) if (!script.includes(call)) fail('G7', `the page's script does not call ${call.slice(0, -1)}`);
  // what the page asks the network for
  const asks = [...html.matchAll(/\b(src|href)="([^"]+)"/g)].map((m) => [m[1], m[2]]);
  let records = 0;
  for (const [kind, url] of asks) {
    if (kind === 'src') fail('G7', `the page loads ${url}`);
    else if (/^[a-z]+:/i.test(url)) {
      const m = url.match(/^https:\/\/github\.com\/CIRISAI\/CIRISHolon\/blob\/main\/([^#?]+)$/);
      if (!m) fail('G7', `the page links off the repository: ${url}`);
      else if (!fs.existsSync(path.join(root, m[1]))) fail('G7', `the page links to ${m[1]}, which this tree does not hold`);
      else records++;
    } else if (url !== '../') fail('G7', `the page links to ${url}`);
  }
  if (/<link\b|@import|url\(|<img\b|<iframe\b|<object\b|<embed\b|<video\b|<audio\b|<form\b/.test(html)) fail('G7', 'the page pulls a style sheet, a font, a picture or a frame');
  const imports = [...script.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
  if (imports.length !== 1 || imports[0] !== './ice.mjs') fail('G7', `the page imports ${imports.join(', ') || 'nothing'}, not ./ice.mjs alone`);
  const fetches = [...script.matchAll(/\bfetch\(([^)]*)\)/g)].map((m) => m[1].trim());
  if (fetches.length !== 1 || fetches[0] !== "'kernel_s5t.wasm'") fail('G7', `the page fetches ${fetches.join(', ') || 'nothing'}, not kernel_s5t.wasm alone`);
  if (/XMLHttpRequest|WebSocket|sendBeacon|EventSource|importScripts|import\(|Worker\(|localStorage|sessionStorage|document\.cookie|indexedDB/.test(html)) fail('G7', 'the page has another way to the network or keeps something on the reader\'s machine');
  if (ice) {
    const src = fs.readFileSync(path.join(dir, 'ice.mjs'), 'utf8');
    if (/\bimport\b|fetch\(|XMLHttpRequest|WebSocket|sendBeacon|document\.|window\./.test(src.replace(/^\s*\/\/.*$/gm, ''))) fail('G7', 'ice.mjs imports something, asks the network or touches the page');
  }
  const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  const hedge = text.match(/\b(may|might|suggests?|appears?|not yet|still to be|likely|probably|seems?|perhaps|roughly|about)\b/i);
  if (hedge) fail('G7', `the page's text has the word "${hedge[0]}"`);
  if (!('G7' in fails)) read('G7', `${used.size} ids written, all in the markup; ${asks.length} links, ${records} of them to records in this tree and one to the list of demos; one script, one import (./ice.mjs), one fetch (kernel_s5t.wasm); no style sheet, font, picture or frame from elsewhere; nothing kept on the reader's machine; no hedge word`);
}

let green = 0;
for (const g of Object.keys(NAMES)) {
  const ran = g in reads || g in fails;
  const ok = ran && !(g in fails);
  if (ok) green++;
  console.log(`${g} ${NAMES[g]}: ${ok ? 'PASS' : 'FAIL'}`);
  for (const m of (fails[g] ?? []).slice(0, 6)) console.log(`  ${g} fail: ${m}`);
  if ((fails[g] ?? []).length > 6) console.log(`  ${g} fail: and ${fails[g].length - 6} more`);
  if (!ran) console.log(`  ${g} fail: not run`);
  for (const m of reads[g] ?? []) console.log(`  ${g} read: ${m}`);
}
console.log(`ice page checks: ${green}/8`);
process.exit(green === 8 ? 0 : 1);
