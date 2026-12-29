// The page's engine on the kernel's beats (docs/water-cube/beat-engine.js) checked and measured in Node (README.md).
//   node check.mjs [--only scenes,fold,own,speed,read,talk] [--scene still,tilt]
//           page's walk-engine.js at the same time: within 0.3 K and 4 kg/m3 root mean square over the composites wet
//           in both, and the five ledgers 0;
//   fold    the same scenes with the box kept whole: the same state sent, cells and digest to the bit;
//   own     the same scenes on the kernel's own water: no read off the sheet, no amount refused, the ledgers 0;
//   speed   the host's seconds of processor a second of the water, at 15 and 27 a side, both waters, with all walls
//           held and with one face held, its first seconds and the rest;
//   read    what a read of a folded box costs at 27 a side: the spread of the slice, against opening and folding;
//   talk    the paces 1, 5, 20 and as fast as it goes, a shove, and the change from one water to the other.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), opt = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const only = opt('--only')?.split(',') ?? ['scenes', 'fold', 'own', 'speed', 'read', 'talk'], page = join(here, '../../../docs/water-cube');
const waters = (await import(pathToFileURL(join(page, 'waters.js')).href)).default, ATM = 101325;
const bytes = { real: readFileSync(join(page, waters.real.sheet.file)), own: readFileSync(join(page, waters.own.sheet.file)) };
for (const k of ['real', 'own']) if (createHash('sha256').update(bytes[k]).digest('hex') !== waters[k].sheet.sha256) throw new Error(`${k}: the sheet is not the one waters.js was read from`);
const beats = { text: readFileSync(join(page, 'beat-engine.js'), 'utf8'), kernel: readFileSync(join(page, 'kernel_s6a.wasm')) };
const ticks = { text: readFileSync(join(page, 'walk-engine.js'), 'utf8'), kernel: readFileSync(join(page, 'kernel_s5f.wasm')) };
const PICK = opt('--scene')?.split(',') ?? null;
// a message's buffers go back to the engine: the engine on beats sends a state, the one on ticks two pictures
const back = (m) => (m.cells ? { t: 'buf', cells: m.cells } : { t: 'buf', a: m.a, b: m.b });
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1e6; };
let red = 0; const say = (ok, text) => { if (!ok) red++; console.log(`${ok ? 'green' : 'RED  '} ${text}`); };

// an engine on this thread, asked by messages as the page asks its worker
class Engine {
  constructor(kind, water, more) {
    const root = {}, asks = new Map(); this.id = 0; this.asks = asks; this.frames = []; this.error = null; this.scope = {};
    new Function('self', kind.text)(root);
    root.walkEngine((m) => {
      if (m.t === 'frame') { this.frames.push(m); this.onframe?.(m); } else if (m.t === 'error') { this.error = m.msg; this.onerror?.(m.msg); } else if (asks.has(m.id)) { asks.get(m.id)(m); asks.delete(m.id); }
    }, this.scope);
    this.tell({ t: 'init', kernel: kind.kernel, sheet: bytes[water], water: waters[water], n: 15, T: 300, slice: 200, ...more });
  }
  tell(m) { this.scope.onmessage({ data: m }); }
  ask(t) { const id = ++this.id; return new Promise((done) => { this.asks.set(id, done); this.tell({ t, id }); }); }
  // seconds of the water in one ask, then the cube as it stands
  async run(set, seconds) {
    this.tell({ t: 'set', ...set }); this.tell({ t: 'pause', on: false }); this.tell({ t: 'add', dt: seconds });
    let s; do { await new Promise((d) => setTimeout(d, 20)); s = await this.ask('state'); if (this.error) throw new Error(this.error); } while (s.time < s.goal); this.done = cpu();
    this.tell({ t: 'pause', on: true });
    return { s, c: (await this.ask('cells')).c };
  }
  // the first state sent at or past a time of the water, of a cube that stands or of one that runs on
  picture(time, stand = true) {
    return new Promise((done) => {
      this.onframe = (m) => { if (m.s.time >= time) { this.onframe = null; done(m); } else { this.frames.pop(); this.tell(back(m)); } };
      for (const m of this.frames.splice(0)) this.tell(back(m));
      if (stand) this.tell({ t: 'pause', on: true });
    });
  }
  end() { this.tell({ t: 'pause', on: true }); this.scope.onmessage = () => {}; }
}
const scenes = (w) => {
  const W = waters[w], melt = w === 'real' ? 273.16 : W.melt ?? W.tlo;
  const all = { still: { faces: 'floor', tempK: 300, pressAtm: 1 }, 'cold top': { faces: 'top', tempK: Math.max(W.tlo, melt - 60), pressAtm: 20 }, 'hot floor': { faces: 'floor', tempK: 560, pressAtm: 20 }, tilt: { faces: 'all', tempK: 300, pressAtm: 1, tiltXDeg: 10 } };
  return Object.fromEntries(Object.entries(all).filter(([k]) => !PICK || PICK.includes(k)));
};
// each composite's density, from its parts' own densities and shares
const rho = (c) => { const R = new Float64Array(c.T.length); for (let i = 0; i < R.length; i++) R[i] = c.D[i] * ((1 - c.IV[i]) * c.RL[i] + c.IV[i] * c.RI[i]) + c.FV[i] * c.RV[i]; return R; };
function apart(a, b) {
  const x = rho(a), y = rho(b); let t = 0, r = 0, n = 0;
  for (let i = 0; i < x.length; i++) if (a.ST[i] && b.ST[i]) { t += (a.T[i] - b.T[i]) ** 2; r += (x[i] - y[i]) ** 2; n++; }
  return [Math.sqrt(t / n), Math.sqrt(r / n), n];
}
const same = (a, b) => Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.byteLength), Buffer.from(b.buffer, b.byteOffset, b.byteLength)) === 0;
const FOLDS = ['whole', 'folded along x', 'folded along y', 'folded along x and y'], clean = (s) => s.ledgers.every((x) => x === 0);

for (const [name, set] of Object.entries(scenes('real'))) {
  if (!only.includes('scenes') && !only.includes('fold')) break;
  let time = 30.0, old = null;
  if (only.includes('scenes')) { const e = new Engine(ticks, 'real'); const c0 = cpu(); old = await e.run(set, 30); old.cpu = cpu() - c0; time = old.s.time; e.end(); }
  const e = new Engine(beats, 'real'), c0 = cpu(), got = await e.run(set, time), used = cpu() - c0, pic = await e.picture(time); e.end();
  if (old) { const [dT, dR, n] = apart(got.c, old.c); say(dT <= 0.3 && dR <= 4 && got.s.time === time && clean(got.s) && got.s.counts.bad === 0, `${name}, real water, 15 a side, ${time.toFixed(3)} s: ${dT.toPrecision(3)} K and ${dR.toPrecision(3)} kg/m3 root mean square over ${n} composites; ledgers ${got.s.ledgers.join(' ')}; ${got.s.beats} beats against ${old.s.ticks} ticks; ${used.toFixed(2)} s of processor against ${old.cpu.toFixed(2)}`); }
  if (only.includes('fold')) {
    const w = new Engine(beats, 'real', { whole: true }), all = await w.run(set, time), pw = await w.picture(time); w.end();
    const cells = Object.keys(all.c).filter((k) => ArrayBuffer.isView(all.c[k]) && !same(all.c[k], got.c[k]));
    say(same(pic.cells, pw.cells) && !cells.length && all.s.digest === got.s.digest && pw.s.fold === 0, `${name}: read ${FOLDS[pic.s.fold]}, the state sent ${same(pic.cells, pw.cells) ? 'is' : 'is NOT'} the whole box's by bits, ${cells.length} arrays of the cells part, digests ${got.s.digest} and ${all.s.digest}`);
  }
}
if (only.includes('own')) for (const [name, set] of Object.entries(scenes('own'))) {
  const e = new Engine(beats, 'own'), { s, c } = await e.run(set, 30); e.end();
  say(s.counts.off === 0 && s.counts.bad === 0 && s.counts.neg === 0 && clean(s), `${name}, the kernel's own water, 15 a side, ${s.time.toFixed(1)} s: off the sheet ${s.counts.off}, refused ${s.counts.bad}, guards ${s.counts.guards}; ledgers ${s.ledgers.join(' ')}; ${s.s.tMin.toFixed(1)} to ${s.s.tMax.toFixed(1)} K, ${(100 * s.s.left).toFixed(1)}% left, read ${FOLDS[s.s.fold]}`);
}
if (only.includes('speed')) for (const n of [15, 27]) for (const w of ['real', 'own']) for (const [name, set] of [['all walls at 330 K', { faces: 'all', tempK: 330 }], ['the floor at 330 K', { faces: 'floor', tempK: 330 }]]) {
  // two asks from a fresh pool, the start and the rest; no state goes back, so after its first few it sends none
  const far = name.startsWith('the floor') ? [100, 3000] : n === 15 ? [10, 60] : [10, 20], e = new Engine(beats, w, { n }); await e.run({ pressAtm: 1, ...set }, 0);
  const el = []; let s, t0 = 0; for (const to of far) { const c0 = cpu(); s = (await e.run({}, to - t0)).s; el.push((e.done - c0) / (s.time - t0)); t0 = s.time; }
  e.end();
  say(clean(s) && s.counts.bad === 0 && s.counts.off === 0, `${n} a side, ${waters[w].name}, ${name}: ${el[0].toPrecision(2)} s of host a second of the water to ${far[0]} s, then ${el[1].toPrecision(2)} to ${far[1]} s: ${(1 / el[0]).toPrecision(2)} and ${(1 / el[1]).toPrecision(2)} times real time; ${(s.ticks / s.beats).toFixed(1)} ticks a beat`);
}
if (only.includes('read')) {
  // 20 states of a cube at rest, then 20 with a beat before each: the difference is a beat and its reading
  for (const [name, faces] of [['folded', 'floor'], ['whole', 'all']]) {
    const e = new Engine(beats, 'real', { n: 27 }), N = 20, used = []; await e.run({ faces, tempK: 330, pressAtm: 1 }, 1);
    for (const dt of [0, 0.01]) {
      const c0 = cpu(); let time = (await e.ask('state')).time;
      for (let i = 0; i < N; i++) { if (dt) { e.tell({ t: 'pause', on: false }); e.tell({ t: 'add', dt }); time += dt; } await e.picture(time - 1e-9, !dt); }
      used.push(1000 * (cpu() - c0) / N);
    }
    const { s } = await e.ask('state'); e.end();
    console.log(`      27 a side, ${name}: a state ${used[0].toFixed(1)} ms of processor; a beat and its reading ${(used[1] - used[0]).toFixed(1)} ms more; by the clock a beat ${s.beatMs.toFixed(3)} ms, a reading of the box ${s.syncMs.toFixed(3)} ms`);
  }
  const X = new WebAssembly.Instance(new WebAssembly.Module(beats.kernel), {}).exports, W = waters.real; new Uint8Array(X.memory.buffer).set(bytes.real, X.p_base()); X.p_boot(bytes.real.length); X.f_law(...W.six);
  const dx = 27 * 94143178827.0 * 6.210328e-10 / 27, dz = dx * 4 / 3; X.f_begin(27, 27, 27, dx, dx, dz, ATM, 9.80665); X.f_pool(300, 13.5 * dz); X.f_settle(300, 1700); X.f_beats(20, 0, Infinity);
  const t = [0, 0], N = 20; for (let i = 0; i < N; i++) { const a = cpu(); X.f_open(); const b = cpu(); X.f_fold(); t[0] += b - a; t[1] += cpu() - b; }
  console.log(`      27 a side: opening the box ${(1000 * t[0] / N).toFixed(2)} ms, folding it again ${(1000 * t[1] / N).toFixed(2)} ms, fold ${X.f_cell(3)}`);
}
if (only.includes('talk')) {
  const e = new Engine(beats, 'real', { slice: 1 }), rest = (ms) => new Promise((d) => setTimeout(d, ms)), seen = [];
  e.onframe = () => e.tell(back(e.frames.pop())); await e.run({ faces: 'floor', tempK: 330, pressAtm: 1 }, 0); e.tell({ t: 'pause', on: false });
  for (const x of [1, 5, 20, 'max']) { e.tell({ t: 'pace', x }); if (x === 5) e.tell({ t: 'shove', ax: 1, ay: 0 }); const a = (await e.ask('state')).time, w = performance.now(); await rest(1200); const { s, time } = await e.ask('state'); seen.push([x, time > a && s.pace === (x === 'max' ? Infinity : x), (1000 * (time - a) / (performance.now() - w)).toPrecision(3)]); }
  e.tell({ t: 'pace', x: 1 }); e.tell({ t: 'water', sheet: bytes.own, water: waters.own, T: 300 }); await rest(1500); const o = await e.ask('state'); e.end();
  say(!e.error && seen.every((x) => x[1]) && o.s.water === waters.own.name && o.s.pools === 2 && o.s.pace === 1 && o.time > 0, `paces asked and seconds a second got by the clock: ${seen.map((x) => `${x[0]}: ${x[2]}`).join(', ')}; then ${o.s.water}, pool ${o.s.pools}, ${o.time.toFixed(2)} s`);
}
console.log(red ? `${red} red` : 'all green', `${cpu().toFixed(1)} s of processor`); process.exit(red ? 1 : 0);
