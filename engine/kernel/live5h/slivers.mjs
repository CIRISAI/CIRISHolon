// What one very short beat does to the water, by its length.
//   node slivers.mjs [own|real] [drag|still]      each alone, or all four in a few seconds
// The kernel divides what the pressure missed by the length of the beat before (../briefs/CELLS.md, B5). A host that
// asks for a time a hair past the last beat gets a beat of that length, and the beat after it divides by next to
// nothing. The page's engine makes no beat under a set share of a tick (docs/water-cube/beat-engine.js, SLIVER). Here
// that rule is passed over: one beat of a given length is laid by hand into a state, and the state 0.4 s later is read
// against the one without it. `drag` is the pool 1.3 s after the last of three hard drags on the page, 15 cells a side;
// `still` is a pool at 60 s. Read over the cells that are full in both: the most that a cell's temperature stands
// apart, the pressures' root mean square, the highest pressure on the way, the reads that left the water's table, and
// the amounts the kernel refused.
import { readFileSync } from 'node:fs';
const SITE = new URL('../../../docs/water-cube/', import.meta.url), WATERS = (await import(new URL('waters.js', SITE))).default, ATM = 101325, FULL = 2;
const text = readFileSync(new URL('beat-engine.js', SITE), 'utf8'), AT = 'function link() {', kernel = readFileSync(new URL('kernel_s6a.wasm', SITE));
if (text.split(AT).length !== 2) throw new Error('the engine has no such line to hand its cube out from');

// the page's engine at rest, and its cube
async function cubeOf(water) {
  const root = {}, scope = {}; new Function('self', text.replace(AT, `${AT} self.cube = cube;`))(root); root.walkEngine(() => {}, scope);
  const tell = (m) => scope.onmessage({ data: m }), sheet = readFileSync(new URL(WATERS[water].sheet.file, SITE));
  tell({ t: 'init', kernel, sheet, water: WATERS[water], n: 15, T: 300, slice: 1e6 }); tell({ t: 'pause', on: true });
  while (!root.cube) await new Promise((d) => setTimeout(d, 2));
  return root.cube;
}
// a push in the page's units, 0.3 m/s2 each, held to 12 m/s2 each way
const push = (cube, ...by) => { cube.shove(...by.map((x) => 0.3 * x)); for (let a = 0; a < 3; a++) cube.push[a] = Math.min(12, Math.max(-12, cube.push[a])); };

async function read(water, state) {
  const cube = await cubeOf(water), X = cube.X; push(cube, 8, 5, 0);
  if (state === 'drag') {
    // a stroke: 12 moves of 22 and 3 points in 0.48 s, turned as the page's camera stands
    const c = 0.84 * Math.cos(0.72), s = 0.84 * Math.sin(0.72); let t = 0.9;
    for (let stroke = 0; stroke < 3; stroke++, t += 0.136) for (let i = 0; i < 12; i++, t += 0.04) { cube.advanceTo(t); push(cube, -22 * s - 3 * c, 22 * c - 3 * s, -0.75); }
    cube.advanceTo(3.9);
  } else cube.advanceTo(60);
  cube.push = [0, 0, 0];
  const dt = X.f_dt(), t0 = X.f_time(), memory = new Uint8Array(X.memory.buffer), kept = memory.slice(), { loud, gx, gy, gz, laid } = cube, st0 = cube.st0.slice(), phi0 = cube.phi0.slice();
  const count = (i) => Number(X.f_count(i));
  // the state as it was kept, one beat of `length` seconds or none, and then 0.4 s
  const run = (length) => {
    memory.set(kept); Object.assign(cube, { loud, gx, gy, gz, laid, stale: true, push: [0, 0, 0] }); cube.st0.set(st0); cube.phi0.set(phi0);
    const off = count(1), bad = count(4); let most = 0;
    if (length > 0) cube.step(t0 + length);
    for (let k = 1; k <= 20 && count(4) === bad; k++) { cube.advanceTo(t0 + 0.02 * k); cube.sync(); const { ST, PT } = cube.F; for (let c = 0; c < ST.length; c++) if (ST[c] === FULL && PT[c] > most) most = PT[c]; }
    return { most, off: count(1) - off, bad: count(4) - bad, P: Float64Array.from(cube.F.PT), T: Float64Array.from(cube.F.T), S: Uint8Array.from(cube.F.ST) };
  };
  const none = run(0); console.log(`${water} water, ${state}: a tick is ${(1000 * dt).toFixed(2)} ms; with no short beat ${(none.most / ATM).toFixed(1)} atm at most`);
  for (const e of [1, 2, 4, 6, 8, 10, 12, 14, 16, 20, 30]) {
    const r = run(dt / 2 ** e); let apart = 0, sum = 0, n = 0;
    for (let c = 0; c < r.T.length; c++) if (none.S[c] === FULL && r.S[c] === FULL) { apart = Math.max(apart, Math.abs(r.T[c] - none.T[c])); sum += (r.P[c] - none.P[c]) ** 2; n++; }
    console.log(`  1/2^${e} tick`.padEnd(14) + `${apart.toFixed(3)} K apart, ${(Math.sqrt(sum / n) / ATM).toFixed(3)} atm root mean square, ${(r.most / ATM).toFixed(1)} atm at most, ${r.off} reads off the table, ${r.bad} refused`);
  }
}
const [, , w, s] = process.argv;
for (const water of w ? [w] : ['own', 'real']) for (const state of s ? [s] : ['drag', 'still']) await read(water, state);
process.exit(0);
