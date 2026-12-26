// Two cubes side by side (briefs/SHEET.md, part 1; briefs/FLOW.md): the page's cube on the page's own sheet, real
// water's, and the same cube on a sheet laid from the walk of the kernel's own water. One flow runs both, S5v's on the
// beats of S5h, and f_law hands each its six numbers. The same buttons are pressed on both.
//
//   node cube5.mjs --water DIR [options]     DIR holds sheet5v.json and sheet5v.bin, sheet5v's (examples/sheet5v.rs)
//   node cube5.mjs test                      one short scene on kernel_s5f.wasm, whose six numbers are typed, and on
//                                            kernel_s5v.wasm, which is handed them: the same digests at every record
// options:
//   --scenes A,B   from oneatm, lid, freeze, boil, still, wave, reads, cost; the first six if left out
//   --side N       composites a side; 15. cost runs at 27
//   --out DIR      s5v_runs/cube: facts.json, <scene>.json, each with a record a second of both cubes
//   --name W       the second water's name in the tables; kernel
//   --scale S      every span times S, for a trial
//
// A scene lays a pool that half fills the page's box and presses its buttons. A temperature of a scene is a number of
// kelvin, or stands so many kelvin from the water's own melting at the scene's pressure. Where a water has no melting
// there, it takes the other's. A scene ends at its own time; a cube that refuses an amount stops, and the table says
// so. `out` is the share of the water that left by the open lid, `lid` the share that the page's lid gave back.
import fs from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import v8 from 'node:v8';
import { cube, G0 } from './scripts5f.mjs';
import { sloshPeriod } from './scenes5f.mjs';

v8.setFlagsFromString('--no-liftoff');   // one compiler for both cubes from the first tick
const HERE = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
export const ATM = 101325.0, REAL = [2.2, 0.6, 0.03, 2100, 4186, 1900];   // f_law's order: the page's own six
const HEAT = 2.0e10, DECADES = 0.2, PHASES = ['steam', 'liquid', 'ice'];   // the faces' W/m²/K, the medium's pace a second
const moduleOf = (f) => new WebAssembly.Module(fs.readFileSync(join(HERE, f)));

// ---- a water: its sheet, its six numbers --------------------------------------------------------------------------
export class Water {
  constructor(name, sheet, six, module = 'kernel_s5h.wasm') {
    this.name = name; this.sheet = fs.readFileSync(sheet); this.six = six; this.module = moduleOf(module);
    const nodes = this.sheet.readUInt32LE(8), T = Array.from({ length: nodes }, (_, i) => this.sheet.readDoubleLE(16 + (32 * i) + 16));
    this.nodes = nodes; this.low = T.reduce((a, b) => (a < b ? a : b)); this.high = T.reduce((a, b) => (a > b ? a : b));
    // the page's guards on the page's sheet: 208 and 780 K
    this.cold = this.low + 8.0; this.hot = this.high - 20.0;
    this.X = this.boot();
  }
  static of(name, dir) {
    const own = JSON.parse(fs.readFileSync(join(dir, 'sheet5v.json'), 'utf8'));
    return new Water(name, join(dir, 'sheet5v.bin'), own.flow);
  }
  boot() {
    const X = new WebAssembly.Instance(this.module, {}).exports;
    if (this.sheet.length > X.p_cap()) throw new Error(`${this.name}: the sheet is over ${X.p_cap()} bytes`);
    new Uint8Array(X.memory.buffer).set(this.sheet, X.p_base());
    if (X.p_boot(this.sheet.length) < 0) throw new Error(`${this.name}: the sheet does not boot, code ${X.p_why()}`);
    if (X.f_law && X.f_law(...this.six) !== 0) throw new Error(`${this.name}: f_law refuses ${this.six}, code ${X.f_why()}`);
    return X;
  }
  melts(p) { return this.X.p_lens(p, 1) >= 0 ? this.X.p_out(0) : NaN; }
  // where steam stands beside a dense phase: the temperature, and that phase
  steams(p) { const { X } = this; return X.p_lens(p, 0) < 0 ? { T: NaN, dense: null } : { T: X.p_out(0), dense: PHASES[Math.max(X.p_phase(0), X.p_phase(1))] }; }
  at(T, p) { const { X } = this; return X.p_tp(T, p) < 0 ? null : { rho: 1 / X.p_out(2), phase: X.p_kind() === 0 ? PHASES[X.p_phase(0)] : 'two' }; }
  facts() {
    const rows = [0.01, 0.1, 1, 5, 10, 20, 50, 100, 200, 400, 600, 1000, 1500].map((atm) => {
      const p = atm * ATM, b = this.steams(p), s = this.at(300, p);
      return { atm, melts: this.melts(p), steams: b.T, beside: b.dense, rho300: s?.rho ?? NaN, phase300: s?.phase ?? null };
    });
    return { name: this.name, nodes: this.nodes, bytes: this.sheet.length, low: this.low, high: this.high, six: this.six, rows };
  }
}

// ---- one cube -----------------------------------------------------------------------------------------------------
const FIRST = 0x10000, STRIDE = 0x28000, STATE = 0x880000, ARRAYS = { PT: 25, T: 28, PHI: 30, FL: 33, FI: 34, XV: 36, XI: 37 };   // FLOW.md, B1
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1e6; }, unit = 2 ** -40;
export class Cube {
  constructor(water, n) { this.w = water; this.n = n; this.X = water.boot(); [, , , this.dx, , this.dz] = cube(n); this.host = 0; this.dead = null; this.first = null; }
  call(name, ...a) { const r = this.X[name](...a); if (r < 0) throw new Error(`${name}(${a.join(', ')}) is refused with code ${this.X.f_why()}`); return r; }
  lay(T, p, lid) {
    const { n, dx, dz, X } = this, N = n ** 3;
    this.call('f_begin', n, n, n, dx, dx, dz, p, G0); this.call('f_guard', this.w.hot, this.w.cold);
    this.call('f_pool', T, 0.5 * n * dz); this.call('f_settle', 300, 1700.0); this.call('f_heat', HEAT); this.call('f_lid', lid);
    this.p = p; this.aim = p;
    const b = X.f_base(), buf = X.memory.buffer;
    for (const [k, i] of Object.entries(ARRAYS)) this[k] = new Float64Array(buf, b + FIRST + (i * STRIDE), N);
    this.M = new BigInt64Array(buf, b + FIRST, N); this.ST = new Uint8Array(buf, b + STATE, N);
    this.m0 = 0; this.m0 = this.read().mass;
  }
  // to t seconds of the water; the medium moves to its aim by DECADES a second, as on the page
  advance(t) {
    const { X } = this, t0 = cpu(), beats = X.f_beats !== undefined;
    while (!this.dead && X.f_time() < t) {
      if (this.p !== this.aim) {
        const w = Math.log10(this.aim / this.p), most = DECADES * (beats ? X.f_next() : X.f_dt());
        this.p = Math.abs(w) <= most ? this.aim : this.p * (10 ** (Math.sign(w) * most)); this.call('f_medium', this.p);
      }
      if (beats) this.call('f_beats', 1, 0, t); else this.call('f_ticks', 1);
      if (this.first === null && X.f_count(1) > 0n) this.first = X.f_time();
      if (X.f_count(4) > 0n) this.dead = `an amount is refused at ${X.f_time().toFixed(2)} s`;
    }
    this.host += cpu() - t0;
  }
  wide(i, f) { return (Number(this.X[f](i, 1)) * (2 ** 64)) + Number(BigInt.asUintN(64, this.X[f](i, 0))); }
  read() {
    if (this.X.f_open) this.call('f_open');   // the picture is the whole box's
    const { X, n, M } = this, layer = n * n, box = this.dx * this.dx * this.dz, middle = 0.5 * n * this.dx;
    let m = 0, ice = 0, steam = 0, heat = 0, low = Infinity, high = 0, dense = 0, x = 0;
    for (let c = 0; c < M.length; c++) {
      if (this.ST[c] === 0) continue;
      const q = Number(M[c]) * unit * box, T = this.T[c];
      m += q; ice += q * this.XI[c]; steam += q * this.XV[c]; heat += q * T; x += q * ((c % n) + 0.5) * this.dx;
      if (T < low) low = T; if (T > high) high = T;
      dense += this.PHI[c] * (this.FL[c] + this.FI[c]);
    }
    const share = (i) => (this.m0 ? (this.wide(i, 'f_acc') * unit * box) / this.m0 : 0), of = (y) => (m ? y / m : 0);
    return { t: X.f_time(), p: this.p, mass: m, left: this.m0 ? m / this.m0 : 1, ice: of(ice), liquid: m ? 1 - of(ice) - of(steam) : 0, steam: of(steam),
      T: of(heat), low: m ? low : 0, high, depth: (dense / layer) * this.dz, tilt: m ? of(x) - middle : 0, out: share(0), lid: share(2),
      off: Number(X.f_count(1)), guards: Number(X.f_count(2)), unfound: Number(X.f_count(3)), refused: Number(X.f_count(4)),
      ledger: Math.max(...[0, 1, 2, 3, 4].map((i) => Math.abs(this.wide(i, 'f_book')))), ticks: Number(X.f_count(0)), host: this.host };
  }
}

// ---- the scenes, as data ------------------------------------------------------------------------------------------
// The lid: 1 condenses the steam and gives it back, as the page's does; 2 lets it out. A face string holds x−, x+,
// y−, y+, the floor, the top
const ALL = '111111', TOP = '000001', FLOOR = '000010', own = (d) => ({ melt: d });
export const SCENES = {
  oneatm: { say: 'a pool at 300 K under 600 atm, then one atmosphere, every face at 300 K, the lid open', T: 300, atm: 600, lid: 2, steps: [['faces', ALL, 300], ['to', 5], ['atm', 1], ['to', 180]] },
  lid: { say: "the same under the page's lid, which gives the steam back", T: 300, atm: 600, lid: 1, steps: [['faces', ALL, 300], ['to', 5], ['atm', 1], ['to', 180]] },
  freeze: { say: 'a pool 10 K over its own melting under 20 atm, its top 60 K under it', T: own(10), atm: 20, lid: 1, steps: [['faces', TOP, own(-60)], ['to', 120]] },
  boil: { say: 'a pool 10 K over its own melting under 20 atm, its floor at 560 K', T: own(10), atm: 20, lid: 1, steps: [['faces', FLOOR, 560], ['to', 120]] },
  still: { say: 'a pool at rest at 300 K under 600 atm, every face at 300 K', T: 300, atm: 600, lid: 1, steps: [['faces', ALL, 300], ['to', 60]] },
  wave: { say: 'a pool at 300 K under 600 atm, pushed sideways at 0.5 m/s² for 8 s', T: 300, atm: 600, lid: 1, every: 0.25, steps: [['push', 0.5], ['to', 8], ['push', 0], ['to', 300]] },
};
// both cubes laid, and what presses a step on them
export function begin(waters, S, n) {
  const p = S.atm * ATM, melts = waters.map((w) => w.melts(p)), has = melts.map((x) => (Number.isFinite(x) ? x : melts.find(Number.isFinite)));
  // a face stands inside its water's guards
  const kelvin = (T, i) => Math.min(waters[i].hot - 20, Math.max(waters[i].cold + 2, typeof T === 'number' ? T : has[i] + T.melt));
  const cubes = waters.map((w, i) => { const c = new Cube(w, n); c.laid = kelvin(S.T, i); try { c.lay(c.laid, p, S.lid); } catch (e) { c.dead = `the pool is not laid: ${e.message}`; } return c; });
  const press = ([what, a, b]) => cubes.forEach((c, i) => {
    if (c.dead) return;
    if (what === 'faces') [...a].forEach((on, s) => c.call('f_face', s, +on, on === '1' ? kelvin(b, i) : 0.0));
    else if (what === 'atm') c.aim = a * ATM; else c.call('f_push', a, 0.0);
  });
  return { cubes, press, melts };
}
export function run(waters, name, n, scale = 1) {
  const S = SCENES[name], { cubes, press, melts } = begin(waters, S, n), every = S.every ?? 1, rows = cubes.map(() => []), digests = cubes.map(() => []);
  const note = () => cubes.forEach((c, i) => { if (c.M && (!c.dead || !rows[i].length || rows[i].at(-1).refused === 0)) { rows[i].push(c.read()); digests[i].push(BigInt.asUintN(64, c.X.f_digest()).toString(16)); } });
  let t = 0, turn = 0; note();
  for (const s of S.steps) {
    if (s[0] !== 'to') { press(s); continue; }
    // the cubes take turns in who goes first, so a busy machine weighs on both
    while (t < (s[1] * scale) - 1e-9) { t += every; (turn++ % 2 ? [1, 0] : [0, 1]).forEach((i) => cubes[i].advance(t)); note(); }
  }
  const swing = name === 'wave' ? { due: rows.map((r, i) => sloshPeriod(cubes[i].n * cubes[i].dx, r[0].depth, G0)), read: rows.map(slosh) } : undefined;
  return { scene: name, say: S.say, side: n, atm: S.atm, laid: cubes.map((c) => c.laid), melts, stopped: cubes.map((c) => c.dead), first_off: cubes.map((c) => c.first), swing, digests, rows };
}
// the period of the water's centre once the push has ended, by its crossings of the middle
export function slosh(rows) {
  const r = rows.filter((x) => x.t >= 9), at = [];
  for (let i = 1; i < r.length; i++) if (r[i - 1].tilt * r[i].tilt < 0) at.push(r[i - 1].t + (((r[i].t - r[i - 1].t) * r[i - 1].tilt) / (r[i - 1].tilt - r[i].tilt)));
  const T = at.slice(2).map((x, i) => x - at[i]);
  return T.length < 2 ? null : spread(T);
}
const spread = (v) => { const m = v.reduce((a, b) => a + b, 0) / v.length; return { mean: m, sd: Math.sqrt(v.reduce((a, b) => a + ((b - m) ** 2), 0) / (v.length - 1)), n: v.length }; };

// ---- what each costs ----------------------------------------------------------------------------------------------
// windows of the water's time, the two cubes turn about, six turns
export function cost(waters, name, n, from, span, turns = 6) {
  const { cubes, press } = begin(waters, SCENES[name], n);
  for (const s of SCENES[name].steps) { if (s[0] !== 'to') press(s); else if (s[1] < from) cubes.forEach((c) => c.advance(s[1])); else break; }
  cubes.forEach((c) => c.advance(from));
  const got = cubes.map(() => ({ ticks: [], ns: [], host: [] }));
  for (let r = 0; r < turns; r++) for (const i of r % 2 ? [1, 0] : [0, 1]) {
    const c = cubes[i], a = [c.host, Number(c.X.f_count(0)), c.X.f_time()];
    c.advance(from + (span * (r + 1)));
    const [host, ticks, time] = [c.host - a[0], Number(c.X.f_count(0)) - a[1], c.X.f_time() - a[2]];
    got[i].ticks.push(ticks / time); got[i].ns.push((host * 1e9) / (ticks * (n ** 3))); got[i].host.push(host / time);
  }
  return { scene: name, side: n, from, span, stopped: cubes.map((c) => c.dead), cubes: got.map((g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, spread(v)]))),
    ratio: spread(got[0].host.map((x, k) => got[1].host[k] / x)), ratio_of_a_tick: spread(got[0].ns.map((x, k) => got[1].ns[k] / x)) };
}
// one read of a sheet: the middles of 20,000 elements by their volume and energy, with no element to start from and
// with the last one read, ns, the two sheets turn about
export function reads(waters, turns = 6) {
  const sets = waters.map((w) => {
    const s = w.sheet, nn = w.nodes, ne = s.readUInt32LE(12), all = Array.from({ length: 20000 }, (_, k) => Math.floor(((k * 0.6180339887498949) % 1) * ne));
    return all.map((e) => { const o = 16 + (32 * nn) + (36 * e), c = [0, 1, 2, 3].map((k) => s.readInt32LE(o + (4 * k))).filter((x) => x >= 0); return [0, 8].map((at) => c.reduce((a, x) => a + s.readDoubleLE(16 + (32 * x) + at), 0) / c.length); });
  });
  const got = waters.map(() => ({ found: [], near: [] }));
  for (let r = 0; r < turns; r++) for (const i of r % 2 ? [1, 0] : [0, 1]) {
    const { X } = waters[i], set = sets[i];
    for (const [k, near] of [['found', false], ['near', true]]) {
      let off = 0; const t0 = process.hrtime.bigint();
      for (const [v, u] of set) { let e = X.p_vu(v, u, -1); if (near) for (let q = 0; q < 9; q++) e = X.p_vu(v, u, e); if (e < 0) off++; }
      got[i][k].push(Number(process.hrtime.bigint() - t0) / set.length / (near ? 10 : 1));
      if (off) throw new Error(`${waters[i].name}: ${off} middles are read off the sheet`);
    }
  }
  return got.map((g) => ({ found: spread(g.found), near: spread(g.near) }));
}

// ---- the tables ---------------------------------------------------------------------------------------------------
const f = (x, d = 3) => (x === null || x === undefined || Number.isNaN(x) ? '-' : x.toFixed(d)), pm = (x, d) => (x ? `${f(x.mean, d)} ± ${f(x.sd, d)}` : '-');
export function table(r, names) {
  const out = [`${r.scene}, ${r.side} a side: ${r.say}`, `  laid at ${r.laid.map((x) => f(x, 1)).join(' and ')} K; the waters melt at ${r.melts.map((x) => f(x, 1)).join(' and ')} K under ${r.atm} atm`];
  r.stopped.forEach((d, i) => { if (d) out.push(`  ${names[i]} stopped: ${d}`); });
  r.first_off.forEach((t, i) => { if (t !== null) out.push(`  ${names[i]} left its sheet first at ${f(t, 2)} s`); });
  out.push('    t s  cube       left    ice  liquid  steam   T mean  least   most  depth m    out    lid  off guards ledger');
  const last = Math.max(...r.rows.map((x) => x.length)) - 1;
  for (const k of new Set([0, 1, 2, 3, 4, 5, 6].map((i) => Math.round((last * i) / 6)))) r.rows.forEach((row, i) => {
    const q = row[k]; if (!q) return;
    out.push(`  ${f(q.t, 1).padStart(5)}  ${names[i].slice(0, 8).padEnd(8)} ${[q.left, q.ice, q.liquid, q.steam].map((x) => f(x).padStart(6)).join(' ')}  ${[q.T, q.low, q.high].map((x) => f(x, 1).padStart(6)).join(' ')} ${f(q.depth, 1).padStart(8)} ${f(q.out).padStart(6)} ${f(q.lid).padStart(6)} ${String(q.off).padStart(4)} ${String(q.guards).padStart(6)} ${String(q.ledger).padStart(6)}`);
  });
  if (r.swing) out.push(`  swings in ${r.swing.read.map((x) => pm(x, 2)).join(' and ')} s; a wave as long as the box over that depth ${r.swing.due.map((x) => f(x, 2)).join(' and ')} s`);
  return out.join('\n');
}
const costLine = (r) => `cost ${r.scene}, ${r.side} a side, six turns of ${r.span} s from ${r.from} s: ticks a second ${r.cubes.map((c) => pm(c.ticks, 1)).join(' and ')}; ns a composite a tick ${r.cubes.map((c) => pm(c.ns, 0)).join(' and ')}; s of processor a second ${r.cubes.map((c) => pm(c.host, 3)).join(' and ')}; the second over the first ${pm(r.ratio, 2)}, a tick's ${pm(r.ratio_of_a_tick, 2)}`;

// ---- the test -----------------------------------------------------------------------------------------------------
function test() {
  const sheet = join(HERE, 'sheet5.bin'), typed = new Water('typed', sheet, REAL, 'kernel_s5f.wasm'), handed = new Water('handed', sheet, REAL, 'kernel_s5v.wasm');
  const other = new Water('others', sheet, REAL.map((x) => x * 1.1), 'kernel_s5v.wasm'), of = (a, b) => run([a, b], 'boil', 9, 0.25), r = of(typed, handed), s = of(typed, other);
  const same = r.digests[0].length > 20 && r.digests[0].every((d, i) => d === r.digests[1][i]), ledgers = [...r.rows, ...s.rows].flat().every((q) => q.ledger === 0 && q.off === 0);
  const apart = s.digests[0].some((d, i) => d !== s.digests[1][i]), ok = same && ledgers && apart;
  console.log(`${ok ? 'green' : 'RED'}: ${r.digests[0].length} records of a pool over a floor at 560 K, 9 a side: the six numbers typed and handed ${same ? 'give the same digests' : 'part'}; a tenth more of each ${apart ? 'parts them' : 'changes nothing'}; the ledgers and the reads off a sheet are ${ledgers ? '0' : 'not 0'}`);
  return ok;
}

function main() {
  const dir = flag('--water', null);
  if (!dir) { console.log('usage: node cube5.mjs --water DIR [--scenes A,B] [--side N] [--out DIR] | test'); return false; }
  const waters = [new Water('real', join(HERE, 'sheet5.bin'), REAL), Water.of(flag('--name', 'kernel'), resolve(dir))], names = waters.map((w) => w.name);
  const out = resolve(flag('--out', join(HERE, 's5v_runs', 'cube'))), put = (name, x) => fs.writeFileSync(join(out, `${name}.json`), `${JSON.stringify(x)}\n`);
  fs.mkdirSync(out, { recursive: true });
  const facts = waters.map((w) => w.facts()), side = Number(flag('--side', 15)), scale = Number(flag('--scale', 1)); put('facts', facts);
  for (const w of facts) console.log(`${w.name}: ${w.nodes} nodes, ${w.bytes} bytes, ${f(w.low, 0)} to ${f(w.high, 0)} K; the six ${w.six.map((x) => Number(x.toPrecision(4))).join(', ')}`);
  console.log(`    atm   melts, K       steam beside a dense phase, K     g/cm³ at 300 K`);
  facts[0].rows.forEach((a, i) => { const q = [a, facts[1].rows[i]]; console.log(`${String(a.atm).padStart(7)}   ${q.map((x) => f(x.melts, 1).padStart(5)).join('  ')}   ${q.map((x) => `${f(x.steams, 1).padStart(5)} ${(x.beside ?? '-').padEnd(6)}`).join('  ')}   ${q.map((x) => `${f(x.rho300 / 1e3, 4)} ${x.phase300 ?? '-'}`).join('  ')}`); });
  for (const name of flag('--scenes', Object.keys(SCENES).join(',')).split(',')) {
    if (name === 'reads') { const r = reads(waters); put(name, r); console.log(`one read of a sheet, ns: with no element to start from ${r.map((x) => pm(x.found, 0)).join(' and ')}; from its own element ${r.map((x) => pm(x.near, 0)).join(' and ')}`); continue; }
    if (name === 'cost') { const all = [['still', 2], ['boil', 20], ['oneatm', 40]].map(([s, from]) => { const r = cost(waters, s, 27, from * scale, 2 * scale); console.log(costLine(r)); return r; }); put(name, all); continue; }
    if (!SCENES[name]) throw new Error(`no scene ${name}`);
    const r = run(waters, name, side, scale); put(name, r); console.log(table(r, names));
  }
  return true;
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit((argv[0] === 'test' ? test() : main()) ? 0 : 1);
