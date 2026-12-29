// The gate of the nucleus's weak side (briefs/WEAK.md, W1 to W11). usage: node gate3w.mjs [kernel_s3w.wasm]
// W0 is the referee's own test (cargo test -p holon-kernel-ref --test kernel3w_ref). W1 reads the module against the
// referee's pins and is red where there are none. W2 to W11 read it by this file's own arithmetic, from the bytes of
// its memory. A trap in the module is the test's red, and the tests after it still run. W11 wants wasm-tools on the
// path.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(here, 'kernel_s3w.wasm');
const NAMES = { W1: 'bits', W2: 'the read', W3: 'the act', W4: 'the sets', W5: 'the strengths', W6: 'the hands',
                W7: 'the energies', W8: 'the rate', W9: 'the refusals', W10: 'nothing moved', W11: 'regime' };
const fails = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `trap: ${e.message}`); } };

let module, X = {};
try {
  module = new WebAssembly.Module(readFileSync(wasmPath));
  X = new WebAssembly.Instance(module, {}).exports;
} catch (e) { for (const g of Object.keys(NAMES)) want(g, false, `no module: ${e.message}`); }

// ---- the module's memory, by the table of B1
const NUC3 = 0x1E20000, WEAK = 0x1E21040, WEAK_BYTES = 192, SPARE = 144, STATE = 0x1E21200, STATE_BYTES = 512;
const WORDS = ['read', 'beat', 'hand', 'weak', 'w0', 'w1', 'w2', 'q6', 'gone6', 'kind', 'F', 'G', 'N', 'mu_p', 'mu_n',
               'same', 'a', 'A', 'B', 'D', 'row', 'way', 'refusals', 'why']; // i32 from @0
const REALS = ['q_mev', 'end', 'f', 'rate', 'life', 'ft']; // f64 from @96
const dv = () => new DataView(X.memory.buffer);
const bytes = (at, n) => Buffer.from(X.memory.buffer, at, n);
const now = () => {
  const d = dv(), s = {};
  WORDS.forEach((name, i) => { s[name] = d.getInt32(WEAK + 4 * i, true); });
  REALS.forEach((name, i) => { s[name] = d.getFloat64(WEAK + 96 + 8 * i, true); });
  return s;
};
const table = () => {
  const d = dv(), row = (k) => NUC3 + 64 + 32 * k;
  const rows = Array.from({ length: d.getInt32(NUC3, true) }, (_, k) => ({
    k, z: d.getInt32(row(k), true), a: d.getInt32(row(k) + 4, true),
    mass: d.getFloat64(row(k) + 16, true), radius: d.getFloat64(row(k) + 24, true) }));
  return { rows, neutron: d.getFloat64(NUC3 + 8, true), u: d.getFloat64(NUC3 + 16, true) };
};
const mirrored = (r) => r.a === 2 * r.z + 1 && r.z > 1;
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const bits = (x) => {
  const d = new DataView(new ArrayBuffer(8));
  d.setFloat64(0, x);
  return hex(d.getBigUint64(0));
};
const near = (x, y, part) => Math.abs(x - y) <= part * Math.abs(y);
const span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const pis = (w) => (w & 1) + (w >> 1 & 1) + (w >> 2 & 1);

// ---- W1, and W11's spare bytes: every script of B10 from w_init, one record a call
const SCRIPTS = {
  corners: span(-1, 16).map((w) => ['w_read', w]),
  act: span(-1, 16).map((w) => ['w_act', w]),
  turn: span(-1, 16).map((w) => ['w_turn', w]),
  sets: span(-1, 2).flatMap((z) => span(-1, 3).map((i) => ['w_set', z, i])),
  count: [['w_strengths'], ['w_hands']],
  fall: [['w_neutron']],
  mirrors: [...span(-1, 10).map((row) => ['w_mirror', row]), ['w_neutron']],
};
const FIELDS = ['return', ...WORDS, ...REALS, 'digest'];
let pins = null, records = 0;
if (!existsSync(join(here, 'pins3w.json'))) want('W1', false, 'no pins yet');
else test('W1', () => {
  pins = JSON.parse(readFileSync(join(here, 'pins3w.json'), 'utf8'));
  want('W1', Object.keys(pins).join() === Object.keys(SCRIPTS).join(), `the pins name ${Object.keys(pins)}`);
});
for (const [name, calls] of Object.entries(SCRIPTS)) {
  test('W1', () => {
    X.w_init();
    const pin = pins?.[name] ?? [];
    if (pins) want('W1', pin.length === calls.length, `${name}: ${pin.length} pins for ${calls.length} calls`);
    calls.forEach(([f, ...args], i) => {
      const ret = X[f](...args);
      const got = [ret, ...WORDS.map((_, k) => X.w_num(k)), ...REALS.map((_, k) => bits(X.w_val(k))),
                   hex(X.w_digest())];
      if (pins) {
        want('W1', pin[i]?.length === got.length, `${name} ${f}(${args}): ${pin[i]?.length} fields`);
        got.forEach((v, j) => want('W1', v === pin[i]?.[j],
          `${name} ${f}(${args}) ${FIELDS[j]}: ${v} against ${pin[i]?.[j]}`));
      }
      records++;
    });
  });
  test('W11', () => want('W11', bytes(WEAK + SPARE, WEAK_BYTES - SPARE).every((b) => b === 0),
    `${name}: a spare byte of $WEAK is not 0`));
}

// ---- W2: the read by a second road. The beat runs in f64 at the corner plus δ on all three momenta, and a kept
// reader turns by θ·(1, 1, 1) after every hop. The change of the beat's first number with δ and θ together is −read/2
const times = ([a, b, c, d], [p, q, r, s]) => [a * p - b * q - c * r - d * s, a * q + b * p + c * s - d * r,
                                               a * r - b * s + c * p + d * q, a * s + b * r - c * q + d * p];
const turnBy = (v) => {
  const n = Math.hypot(...v), k = n ? Math.sin(n / 2) / n : 0;
  return [Math.cos(n / 2), ...v.map((x) => k * x)];
};
const FRAME = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]]; // a frame's hops, an axis and a weight each
const beatAt = (w, delta, theta) => {
  let beat = [1, 0, 0, 0];
  for (const start of [0, 1, 2]) for (const [axis, weight] of FRAME) { // each frame starts an axis on
    const on = (axis + start) % 3, angle = weight * (Math.PI * (w >> on & 1) + delta);
    beat = times(turnBy([0, 1, 2].map((x) => (x === on ? angle : 0))), beat);
    beat = times(turnBy([theta, theta, theta]), beat);
  }
  return beat[0];
};
const secondRead = (w, d = 1e-3) =>
  -2 * (beatAt(w, d, d) - beatAt(w, d, -d) - beatAt(w, -d, d) + beatAt(w, -d, -d)) / (4 * d * d);
test('W2', () => {
  X.w_init();
  let plus = 0, weak = 0;
  for (let w = 0; w < 16; w++) {
    const ret = X.w_read(w), s = now(), n = pis(w), own = secondRead(w), at = `word ${w}, ${n} of π`;
    want('W2', ret === [135, -45, -1, 3][n] && s.read === ret, `${at}: returned ${ret}, holds ${s.read}`);
    want('W2', Math.abs(ret - own) < 0.01, `${at}: the read is ${ret} against ${own}`);
    want('W2', s.beat === Math.round(beatAt(w, 0, 0)), `${at}: the beat is ${s.beat}`);
    want('W2', s.hand === Math.sign(own), `${at}: the hand is ${s.hand}`);
    want('W2', s.weak === (n < 2 ? 1 : 0), `${at}: weak is ${s.weak}`);
    if (w < 8) { plus += s.hand > 0; weak += s.weak; }
  }
  want('W2', plus === 2 && weak === 4, `the hand is plus at ${plus} corners and ${weak} are weak`);
});

// ---- W3: which words the weak force turns, and what a turn moves; the charges are S3c's own reading
test('W3', () => {
  X.w_init();
  let refused = 0;
  for (let w = 0; w < 16; w++) {
    const own = pis(w) < 2, ret = X.w_act(w), count = now().refusals;
    if (!own) refused++;
    want('W3', ret === (own ? w ^ 8 : -1) && count === refused, `w_act(${w}) returned ${ret}, refusals ${count}`);
    const t = X.w_turn(w), moved = X.c_word(t) - X.c_word(w);
    want('W3', t === (w ^ 8), `w_turn(${w}) returned ${t}`);
    want('W3', moved === (w & 8 ? -6 : 6), `w_turn(${w}) moves the charge by ${moved} sixths`);
    want('W3', (t & 7) === (w & 7), `w_turn(${w}) moves the places to ${t & 7}`);
    want('W3', X.w_turn(t) === w, `w_turn twice on ${w}`);
  }
  want('W3', refused === 8 && now().refusals === 8, `${now().refusals} refusals`);
});

// ---- W4: the turned sets, by the gate's own names: a quark's colour is its one empty place, and an up has its beat
test('W4', () => {
  const name = (w) => {
    const empty = [0, 1, 2].filter((c) => !(w >> c & 1));
    return empty.length === 1 ? 'du'[w >> 3] + empty[0] : '?';
  };
  const charge = (set) => set.reduce((q, n) => q + (n[0] === 'u' ? 4 : -2), 0);
  const ups = (set) => set.filter((n) => n[0] === 'u').length;
  const read = [];
  X.w_init();
  for (const [z, before] of [['u0', 'd1', 'd2'], ['u0', 'u1', 'd2']].entries()) for (let i = 0; i < 3; i++) {
    const after = before.map((n, j) => (j === i ? (n[0] === 'u' ? 'd' : 'u') + n[1] : n));
    const kind = [-1, 0, 1, -1][ups(after)], ret = X.w_set(z, i), s = now(), set = [s.w0, s.w1, s.w2];
    const at = `w_set(${z}, ${i})`;
    want('W4', set.map(name).join() === after.join(), `${at}: the set is ${set}, ${set.map(name)}`);
    want('W4', ret === (kind < 0 ? 0 : 1) && s.kind === kind, `${at} returned ${ret}, kind ${s.kind}`);
    want('W4', s.q6 === charge(after) && s.gone6 === charge(before) - charge(after),
      `${at}: q6 ${s.q6}, gone6 ${s.gone6}`);
    want('W4', X.c_close(...set) === 1 && X.c_charge6() === s.q6, `${at}: S3c does not close (${set})`);
    read.push(`${s.kind}:${s.gone6}`);
  }
  want('W4', read.join() === '-1:6,1:-6,1:-6,0:6,0:6,-1:-6', `kinds and charges gone: ${read}`);
});

// ---- W5: the nucleons by a second road. The proton is u+ u+ d− less u+ u− d+, each summed over the six orders of
// three words, so that a spin raised leaves nothing. The neutron is the proton with each up in turn made a down
const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const nucleons = () => {
  const proton = {}, neutron = {}, places = [0, 2, 4]; // a term is six letters, a kind and a spin a word
  const add = (state, term, c) => { state[term] = (state[term] ?? 0) + c; };
  const spin = (term, t) => (term[t + 1] === '+' ? 1 : -1);
  const remade = (term, t, kind) => term.slice(0, t) + kind + term.slice(t + 1);
  for (const [c, set] of [[1, ['u+', 'u+', 'd-']], [-1, ['u+', 'u-', 'd+']]]) {
    for (const order of ORDERS) add(proton, order.map((i) => set[i]).join(''), c);
  }
  for (const [term, c] of Object.entries(proton)) for (const t of places) {
    if (term[t] === 'u') add(neutron, remade(term, t, 'd'), c);
  }
  const own = { F: 0, G: 0, N: 0, mu_p: 0, mu_n: 0 };
  for (const c of Object.values(proton)) own.N += c * c;
  for (const [name, state] of [['mu_p', proton], ['mu_n', neutron]]) {
    for (const [term, c] of Object.entries(state)) for (const t of places) {
      own[name] += c * c * (term[t] === 'u' ? 2 : -1) * spin(term, t);
    }
  }
  for (const [term, c] of Object.entries(neutron)) for (const t of places) if (term[t] === 'd') {
    const met = c * (proton[remade(term, t, 'u')] ?? 0);
    own.F += met;
    own.G += met * spin(term, t);
  }
  return own;
};
test('W5', () => {
  X.w_init();
  const ret = X.w_strengths(), s = now();
  want('W5', ret === 1 && s.F === 18 && s.N === 18 && s.G === 30, `returned ${ret}: F ${s.F}, N ${s.N}, G ${s.G}`);
  want('W5', s.mu_p === 54 && s.mu_n === -36 && 3 * s.mu_n === -2 * s.mu_p, `the moments ${s.mu_p} and ${s.mu_n}`);
  for (const [name, v] of Object.entries(nucleons())) want('W5', s[name] === v, `${name}: ${s[name]} against ${v}`);
  want('W5', bytes(STATE, STATE_BYTES).every((b) => b === 0), 'a scratch byte is not 0 after the call');
});

// ---- W6: the hands, and the three numbers against λ = −same·G/F, cleared of their quotients
test('W6', () => {
  X.w_init();
  const ret = X.w_hands(), s = now(), l = -s.same * s.G, all = s.F ** 2 + 3 * l ** 2;
  want('W6', ret === 1 && s.same === 1, `returned ${ret}, same ${s.same}`);
  want('W6', [s.a, s.A, s.B, s.D].join() === '-16,-20,80,84', `a, A, B over D: ${[s.a, s.A, s.B]} over ${s.D}`);
  want('W6', s.B - s.A === s.D - s.a, `B − A is ${s.B - s.A} and 1 − a is ${s.D - s.a}, over ${s.D}`);
  want('W6', s.a * all === s.D * (s.F ** 2 - l ** 2) && s.A * all === s.D * -2 * l * (l + s.F)
    && s.B * all === s.D * 2 * l * (l - s.F), 'the three numbers are not those of G over F');
});

// ---- W7: the energies, from the table's bytes. A mirror differs from its row by one word's kind and by the energy
// of one charge more on an even ball, (3/5)·Z(Z − 1)·e²/R
const ALPHA = 7.2973525693e-3, HBARC = 197.3269804, HBAR = 6.582119569e-22, FERMI = 1.1663788e-5;
const electron = () => table().u / 1822.888486;
test('W7', () => {
  const t = table(), me = electron(), gap = (t.neutron - t.rows[0].mass) * t.u;
  const ball = (z, r) => 0.6 * z * (z - 1) * ALPHA * HBARC / Math.sqrt(5 * r * r / 3);
  X.w_init();
  X.w_neutron();
  let s = now();
  want('W7', near(s.q_mev, gap, 1e-12), `the neutron: ${s.q_mev} MeV against ${gap}`);
  want('W7', s.way === -1 && near(s.end, 1 + gap / me, 1e-12), `the neutron: way ${s.way}, end ${s.end}`);
  want('W7', s.q_mev.toFixed(5) === '0.78235', `the neutron reads ${s.q_mev.toFixed(5)} MeV`);
  const energies = [], alone = [];
  for (const r of t.rows.filter(mirrored)) {
    const q = ball(r.z + 1, r.radius) - ball(r.z, r.radius) - gap, out = q > 2 * me, ret = X.w_mirror(r.k);
    s = now();
    want('W7', ret === 1 && s.row === r.k, `w_mirror(${r.k}) returned ${ret}, row ${s.row}`);
    want('W7', near(s.q_mev, q, 1e-12), `row ${r.k}: ${s.q_mev} MeV against ${q}`);
    want('W7', s.way === (out ? 1 : 0), `row ${r.k}: way ${s.way}`);
    want('W7', out ? near(s.end, q / me - 1, 1e-12) : s.end === 0 && s.f === 0, `row ${r.k}: end ${s.end}, f ${s.f}`);
    want('W7', s.rate === 0 && s.life === 0 && s.ft === 0, `row ${r.k}: rate ${s.rate}, life ${s.life}, ft ${s.ft}`);
    energies.push(s.q_mev.toFixed(4));
    if (s.way === 0) alone.push(r.z + 1);
  }
  want('W7', energies.join() === '0.8606,1.3431,1.9992,3.3750', `the mirrors read ${energies} MeV`);
  want('W7', alone.join() === '4', `no positron from the mirrors of charge ${alone}`);
});

// ---- W8: f by the energy and not by the momentum, p²·dp being p·E·dE, in the middles of 20,000 steps
const shared = (end, z, way) => {
  const h = (end - 1) / 20000;
  let sum = 0;
  for (let i = 0; i < 20000; i++) {
    const E = 1 + (i + 0.5) * h, p = Math.sqrt((E - 1) * (E + 1)), y = 2 * Math.PI * ALPHA * z * E / p;
    sum += p * E * (end - E) ** 2 * (way < 0 ? y / -Math.expm1(-y) : y / Math.expm1(y));
  }
  return sum * h;
};
test('W8', () => {
  X.w_init();
  X.w_neutron();
  let s = now();
  const f = shared(s.end, 1, -1), m = electron(), part = 1 + 3 * (5 / 3) ** 2;
  want('W8', near(s.f, f, 1e-6), `the neutron: f ${s.f} against ${f}`);
  want('W8', Math.abs(s.life * s.rate - 1) <= 4 * 2 ** -52, `life times rate is ${s.life * s.rate}`);
  const rate = part * FERMI ** 2 * m ** 5 * 1e-12 * s.f / (2 * Math.PI ** 3 * HBAR);
  want('W8', near(s.rate, rate, 1e-12), `the neutron: ${s.rate} a second against ${rate}`);
  want('W8', near(s.ft, Math.log(2) * s.life * s.f, 1e-12), `the neutron: ft ${s.ft} s`);
  let positrons = 0;
  for (const r of table().rows.filter(mirrored)) {
    X.w_mirror(r.k);
    s = now();
    if (s.way !== 1) continue;
    const own = shared(s.end, r.z, 1);
    want('W8', near(s.f, own, 1e-6), `row ${r.k}: f ${s.f} against ${own}`);
    positrons++;
  }
  want('W8', positrons === 3, `${positrons} mirrors with a positron`);
});

// ---- W9: a refused call counts one, keeps its code and moves no other byte of the memory; a reading is the bytes'
test('W9', () => {
  const far = [-1, 16, 2 ** 31 - 1, -(2 ** 31)], rows = table().rows;
  const calls = [
    ...far.flatMap((w) => [[-999, 1, 'w_read', w], [-1, 1, 'w_act', w], [-1, 1, 'w_turn', w]]),
    ...span(0, 15).filter((w) => pis(w) > 1).map((w) => [-1, 2, 'w_act', w]),
    ...[[-1, 0], [2, 0], [0, -1], [1, 3], [2, 3]].map((zi) => [-1, 3, 'w_set', ...zi]),
    ...[-1, 10, 2 ** 31 - 1, ...rows.filter((r) => !mirrored(r)).map((r) => r.k)].map((k) => [0, 4, 'w_mirror', k]),
  ];
  X.w_init();
  X.w_set(0, 1); // every word and every real of $WEAK holds something but the refusals
  X.w_neutron();
  X.w_mirror(8);
  X.w_read(1);
  const memory = () => bytes(0, X.memory.buffer.byteLength), held = Buffer.from(memory());
  calls.forEach(([ret, code, f, ...args], i) => {
    const got = X[f](...args), s = now();
    want('W9', got === ret && s.why === code && s.refusals === i + 1,
      `${f}(${args}): returned ${got}, why ${s.why}, refusals ${s.refusals}`);
    held.writeInt32LE(i + 1, WEAK + 4 * WORDS.indexOf('refusals'));
    held.writeInt32LE(code, WEAK + 4 * WORDS.indexOf('why'));
    want('W9', held.equals(memory()), `${f}(${args}) moved a byte it does not own`);
  });
  const s = now();
  let digest = 0xcbf29ce484222325n;
  for (const b of bytes(WEAK, WEAK_BYTES)) digest = (digest ^ BigInt(b)) * 0x100000001b3n % 2n ** 64n;
  for (const i of [24, ...far, ...span(0, 23)]) want('W9', X.w_num(i) === (s[WORDS[i]] ?? 0), `w_num(${i})`);
  for (const i of [6, ...far, ...span(0, 5)]) {
    want('W9', bits(X.w_val(i)) === bits(s[REALS[i]] ?? 0), `w_val(${i}) is ${X.w_val(i)}`);
  }
  want('W9', X.w_refusals() === calls.length && X.w_why() === 4, `refusals ${X.w_refusals()}, why ${X.w_why()}`);
  want('W9', hex(X.w_digest()) === hex(digest), `the digest is ${hex(X.w_digest())} against ${hex(digest)}`);
  want('W9', held.equals(memory()), 'a reading moved a byte');
});

// ---- W10: the older files are the committed bytes, and S3c's own gate on this module is red on its exports alone
const OWN = ['w_init', 'w_read', 'w_act', 'w_turn', 'w_set', 'w_strengths', 'w_hands', 'w_neutron', 'w_mirror',
             'w_num', 'w_val', 'w_refusals', 'w_why', 'w_digest'];
test('W10', () => {
  const seen = new Set();
  for (const list of ['pins3n.sha256', 'pins3c.sha256']) {
    for (const line of readFileSync(join(here, list), 'utf8').trim().split('\n')) {
      const [sha, file] = line.split(/\s+/);
      seen.add(file);
      want('W10', createHash('sha256').update(readFileSync(join(here, file))).digest('hex') === sha,
        `${file} is not the bytes that ${list} lists`);
    }
  }
  const all = ['src/95_nucleus3.wat', 'src/96_table3n.wat', 'src_s3c/95c_closed3.wat', 'pins3n.json', 'pins3c.json'];
  want('W10', all.every((f) => seen.has(f)), `no list holds ${all.filter((f) => !seen.has(f))}`);
  const out = spawnSync(process.execPath, [join(here, 'gate3c.mjs'), wasmPath], { encoding: 'utf8' }).stdout ?? '';
  const lines = [...out.matchAll(/^(C\d) [^:\n]*: (PASS|FAIL)(.*)$/gm)], red = lines.filter((l) => l[2] === 'FAIL');
  want('W10', lines.length === 8 && red.map((l) => l[1]).join() === 'C8',
    `gate3c reads ${lines.length} tests, red ${red.map((l) => l[0]).join('; ')}`);
  const [more, missing] = red[0]?.[3].match(/^ \(exports (\S*) \/ (\S*)\)$/)?.slice(1) ?? [];
  want('W10', more?.split(',').sort().join() === [...OWN].sort().join() && missing === '', `gate3c: ${red[0]?.[0]}`);
});

// ---- W11: the regime
test('W11', () => {
  want('W11', WebAssembly.Module.imports(module).length === 0, 'the module imports');
  const flags = '--features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('W11', v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  let grew = true;
  try { X.memory.grow(1); } catch { grew = false; }
  want('W11', X.memory.buffer.byteLength === 483 * 65536 && !grew, `${X.memory.buffer.byteLength / 65536} pages`);
  const older = ['src/95_nucleus3.wat', 'src_s3c/95c_closed3.wat'].map((f) => readFileSync(join(here, f), 'utf8'));
  const names = ['memory', ...[...older.join('\n').matchAll(/\(export "(\w+)"\)/g)].map((m) => m[1]), ...OWN];
  const got = WebAssembly.Module.exports(module).map((e) => e.name);
  const extra = got.filter((x) => !names.includes(x)), gone = names.filter((x) => !got.includes(x));
  want('W11', !extra.length && !gone.length, `exports: more, ${extra}; missing, ${gone}`);
});

for (const g of Object.keys(NAMES)) console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]})` : 'PASS'}`);
const green = Object.keys(NAMES).length - Object.keys(fails).length;
console.log(`S3w kernel gates: ${green}/${Object.keys(NAMES).length} (${records} records)`);
process.exit(green === Object.keys(NAMES).length ? 0 : 1);
