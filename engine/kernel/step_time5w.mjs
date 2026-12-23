// The walk module's step and its placements, timed for gate W10 of S5w (SCAFFOLD.md section 15.8; SPEC_S5
// Amendment 26 item 14).
//   node step_time5w.mjs [path/to/kernel_s5w.wasm] [--at A3|A0]
//     home(A)'s calls on kernel_s5w.wasm through frame 48; the m_frame(1) of each of frames 17 to 48 is timed
//     alone (32 frames of 8 steps, 256 steps) and the frame's records and m_drain are not; milliseconds a step,
//     the 32 times summed over 256. A3 is the far corner (the staked number), A0 the origin's.
//   node step_time5w.mjs [path/to/kernel_s5w.wasm] --places
//     walk(A0) and hop(A0, A1) whole, each m_walk_place timed alone: walk's three placements of 9 columns and
//     hop's two of 81, milliseconds each, in the scripts' order.
// The same steps as crates/holon-kernel-ref/examples/step_time5m.rs times on WaterMd: gate5w.mjs runs the two in
// turn, each in a process of its own. Reads ./pins5.json for fnv1 and, where it is, ./pins5w.json for the state
// digest after frame 48.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const wasmPath = args.find((a) => !a.startsWith('--') && a.endsWith('.wasm')) ?? join(here, 'kernel_s5w.wasm');
const PLACES = args.includes('--places');
const where = args.includes('--at') ? args[args.indexOf('--at') + 1] : 'A3';
const fnv1 = BigInt(JSON.parse(readFileSync(join(here, 'pins5.json'), 'utf8')).const5.fnv1);
const P25 = 3n ** 25n, P26 = 3n ** 26n;
const ADDR = { A0: [4n, 4n, 0n], A1: [13n, 4n, 0n], A3: [P26 - 5n, P26 - 5n, P25 - 1n] };
const FIRST = 17, LAST = 48;
const module = new WebAssembly.Module(readFileSync(wasmPath));

function begin(a) {
  const X = new WebAssembly.Instance(module, {}).exports;
  X.m_boot();
  if (X.m_init_m(6, BigInt.asIntN(64, fnv1)) !== 1) throw new Error('m_init_m(6, fnv1) refused');
  X.m_set_rule(3);
  X.m_set_guard(X.m_side() / 9.0);
  if (X.m_walk_begin(a[0], a[1], a[2]) !== 1) throw new Error(`m_walk_begin refused (${X.m_walk_why()})`);
  const side = X.m_side();
  return { X, E: side / 9.0, cz: X.m_walk_cz(), half: side / 12.0 };
}
// item 12's readings after a frame, and its drain: made, and not timed
function records(X) {
  X.m_state_digest(); X.m_walk_digest(); X.m_marks_digest(); X.m_work(); X.m_ground(0); X.m_ground(1); X.m_ground(2);
  X.m_e_kin(); X.m_e_pot(); X.m_n(); X.m_live(); X.m_fine(); X.m_skip(); X.m_transitions(); X.m_refusals(); X.m_across();
  X.m_walk_span(0); X.m_walk_span(1); X.m_walk_touched();
  X.m_drain();
}
const look = (w, u, v) => { if (w.X.m_walk_look((u / 1024.0) * w.E, (v / 1024.0) * w.E, w.cz, w.half) !== 0) throw new Error('a look is refused'); };
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');

if (!PLACES) {
  const a = ADDR[where];
  if (!a || where === 'A1') throw new Error(`--at ${where}: A3 or A0`);
  const w = begin(a), { X } = w;
  look(w, 512, 512);
  let ms = 0.0;
  const each = [];
  for (let h = 1; h <= LAST; h++) {
    const t0 = performance.now();
    X.m_frame(1);
    const t = performance.now() - t0;
    if (h >= FIRST) { ms += t; each.push(t / 8); }
    records(X);
  }
  const digest = hex(X.m_state_digest());
  let tie = '';
  if (existsSync(join(here, 'pins5w.json'))) {
    const name = `home(${a.join(',')})`;
    const pin = JSON.parse(readFileSync(join(here, 'pins5w.json'), 'utf8')).scripts.find((s) => s.name === name)?.frames[LAST - 1][0];
    tie = pin === undefined ? '' : pin.toLowerCase() === digest ? ', the pin\'s' : `, NOT the pin's ${pin}`;
  }
  each.sort((x, y) => x - y);
  console.log(`kernel ms_per_step=${(ms / (8 * (LAST - FIRST + 1))).toFixed(4)} of home(${where}) on ${X.m_n()} molecules over frames ${FIRST} to ${LAST} (${8 * (LAST - FIRST + 1)} steps; a frame's least ${each[0].toFixed(4)} and most ${each[each.length - 1].toFixed(4)} ms a step); state digest after frame ${LAST} ${digest}${tie}`);
} else {
  const times = [];
  const place = (w, b) => {
    const t0 = performance.now();
    const r = w.X.m_walk_place(b[0], b[1], b[2]);
    times.push(performance.now() - t0);
    return r;
  };
  const rets = [];
  // walk(A0): for h = 1 to 512, u = 512 + 6 (h - 1); a placement when u div 1024 rises; a look; a frame
  {
    const a = ADDR.A0, w = begin(a);
    let was = 0;
    for (let h = 1; h <= 512; h++) {
      const u = 512 + (6 * (h - 1)), q = Math.floor(u / 1024);
      if (q > was) { was = q; rets.push(place(w, [a[0] + BigInt(q), a[1], a[2]])); }
      look(w, u % 1024, 512);
      w.X.m_frame(1);
      records(w.X);
    }
  }
  // hop(A0, A1): a look; 24 frames; away; a frame; place(A1); a look; 16 frames; away; a frame; place(A0)
  {
    const a = ADDR.A0, b = ADDR.A1, w = begin(a), { X } = w;
    const frames = (k) => { for (let i = 0; i < k; i++) { X.m_frame(1); records(X); } };
    look(w, 512, 512); frames(24);
    X.m_walk_away(); frames(1);
    rets.push(place(w, b));
    look(w, 512, 512); frames(16);
    X.m_walk_away(); frames(1);
    rets.push(place(w, a));
  }
  if (rets.join() !== '9,9,9,81,81') throw new Error(`the placements return ${rets.join(', ')}, not 9, 9, 9, 81, 81`);
  console.log(`kernel places_ms=${times.map((t) => t.toFixed(4)).join(',')} (walk(A0)'s three placements of 9 columns, hop(A0, A1)'s two of 81; each m_walk_place timed alone)`);
}
