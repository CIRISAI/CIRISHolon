// The gate of the nucleus from closed sets (briefs/NUCLEUS.md, C1 to C8). usage: node gate3c.mjs [kernel_s3c.wasm]
// C0 is the referee's own test (cargo test -p holon-kernel-ref --test kernel3c_ref). The last line is a cost, no bar.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(here, 'kernel_s3c.wasm');
const pins = JSON.parse(readFileSync(join(here, 'pins3c.json'), 'utf8'));
const NAMES = { C1: 'bits', C2: 'the words', C3: 'the closing', C4: 'the nucleus', C5: 'what is left over',
                C6: 'the refusals', C7: 'nothing moved', C8: 'regime' };
const fails = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
// a trap in the module is the test's red, and the tests after it still run
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `trap: ${e.message}`); } };

const module = new WebAssembly.Module(readFileSync(wasmPath));
const X = new WebAssembly.Instance(module, {}).exports;
const dv = () => new DataView(X.memory.buffer);
const NUC3 = 0x1E20000, SET3 = 0x1E21000;
const set3 = () => Buffer.from(X.memory.buffer, SET3, 64).toString('hex');
const bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return '0x' + d.getBigUint64(0).toString(16).padStart(16, '0'); };
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');

// ---- C1, and C8's spare bytes: every script of B7 from c_init, one record a call
const triples = [];
for (let i = 0; i < 4096; i++) triples.push([i & 15, (i >> 4) & 15, i >> 8]);
const table = [];
for (let k = 0; k < dv().getInt32(NUC3, true); k++) {
  const p = NUC3 + 64 + 32 * k;
  table.push({ z: dv().getInt32(p, true), a: dv().getInt32(p + 4, true), mass: dv().getFloat64(p + 16, true) });
}
const nuc = (list) => list.map(([z, a]) => ['c_nucleus', z, a]);
const SCRIPTS = {
  words: Array.from({ length: 18 }, (_, i) => ['c_word', i - 1]),
  sets: [...triples, [16, 13, 3], [14, -1, 3], [14, 13, 19]].map((w) => ['c_close', ...w]),
  ten: nuc([[1, 1], [2, 4], [3, 7], [4, 9], [5, 11], [6, 12], [7, 14], [8, 16], [9, 19], [10, 20]]),
  more: nuc([[0, 1], [1, 2], [2, 3], [8, 16], [8, 18], [92, 238], [512, 512]]),
  fence: nuc([[0, 0], [-1, 1], [2, 1], [1, 513], [1, -4], [8, 16]]),
};
want('C1', Object.keys(pins).join() === Object.keys(SCRIPTS).join(), 'the pins name other scripts');
let records = 0;
for (const [name, calls] of Object.entries(SCRIPTS)) test('C1', () => {
  X.c_init();
  want('C1', pins[name]?.length === calls.length, `${name}: ${pins[name]?.length} pins for ${calls.length} calls`);
  calls.forEach(([f, ...args], i) => {
    const ret = X[f](...args);
    const got = [ret, X.c_charge6(), X.c_words(), X.c_leptons(), X.c_row(), X.c_refusals(), X.c_why(), bits(X.c_mass()),
                 bits(X.c_over()), bits(X.c_over_mev()), hex(X.c_digest())];
    const pin = pins[name]?.[i] ?? [];
    got.forEach((v, j) => want('C1', v === pin[j], `${name} ${f}(${args}) field ${j}: ${v} against ${pin[j]}`));
    records++;
  });
  const s = set3();
  want('C8', /^0*$/.test(s.slice(48, 64) + s.slice(96)), `${name}: a spare byte of $SET3 is not 0`);
});

// ---- C2: the squares, and the two sets a nucleus is made of
test('C2', () => {
  X.c_init();
  const q = Array.from({ length: 16 }, (_, w) => X.c_word(w));
  const sq = (ws) => ws.reduce((s, w) => s + q[w] ** 2, 0);
  const got = [q.reduce((s, x) => s + x, 0), sq(q.keys().toArray()), sq([14, 13, 3]), sq([14, 5, 3])];
  want('C2', got.join() === '0,192,36,24', `sum, squares, proton, neutron: ${got}`);
});

// ---- C3: which triples close, by the gate's own reading of a colour (the one empty place)
test('C3', () => {
  X.c_init();
  const colour = (w) => { const e = [0, 1, 2].filter((c) => !(w >> c & 1)); return e.length === 1 ? e[0] : -1; };
  const tally = {};
  for (const t of triples) {
    const c = t.map(colour), shut = c.every((x) => x >= 0) && new Set(c).size === 3;
    const ret = X.c_close(...t);
    want('C3', ret === (shut ? 1 : 0), `(${t}) returned ${ret}`);
    if (ret === 1) {
      const charge = X.c_charge6() / 6;
      want('C3', Number.isInteger(charge) && X.c_words() === 3, `(${t}) closes at charge ${charge} with ${X.c_words()} words`);
      tally[charge] = (tally[charge] ?? 0) + 1;
    }
  }
  want('C3', [-1, 0, 1, 2].map((c) => tally[c]).join() === '6,18,18,6' && Object.keys(tally).length === 4, JSON.stringify(tally));
});

// ---- C4: every nucleus to 64
test('C4', () => {
  for (let a = 1; a <= 64; a++) for (let z = 0; z <= a; z++) {
    const ok = X.c_nucleus(z, a) === 1 && X.c_charge6() === 6 * z && X.c_leptons() === z && X.c_words() === 3 * a && bits(X.c_mass()) === bits(a);
    want('C4', ok, `(${z}, ${a}): charge6 ${X.c_charge6()}, electrons ${X.c_leptons()}, mass ${X.c_mass()}`);
  }
});

// ---- C5: the declared mass less the count, and S3's binding formed again from it
test('C5', () => {
  const mn = dv().getFloat64(NUC3 + 8, true), u = dv().getFloat64(NUC3 + 16, true);
  X.c_nucleus(1, 1);
  const h = X.c_over(), printed = [];
  table.forEach((r, k) => {
    X.c_nucleus(r.z, r.a);
    want('C5', X.c_row() === k && bits(X.c_over()) === bits(r.mass - r.a) && bits(X.c_over_mev()) === bits((r.mass - r.a) * u),
      `row ${k}: row ${X.c_row()}, over ${X.c_over()} against ${r.mass - r.a}`);
    X.n_assemble(r.z, r.a);
    const again = (r.z * h + (r.a - r.z) * (mn - 1) - X.c_over()) * u;
    want('C5', Math.abs(again - X.n_binding()) <= 8 * 2 ** -53 * (r.a + 1) * u, `row ${k}: ${again} against ${X.n_binding()} MeV`);
    if ([2, 6, 8].includes(r.z)) printed.push(again.toFixed(4));
  });
  want('C5', printed.join() === '28.2957,92.1617,127.6193', `bindings ${printed}`);
});

// ---- C6: a refused call counts one, keeps its code and moves no other byte
test('C6', () => {
  X.c_init();
  X.c_nucleus(8, 16);
  let n = 0;
  for (const [ret, code, f, ...args] of [[-99, 1, 'c_word', 16], [-99, 1, 'c_word', -1], [0, 2, 'c_close', 14, 14, 3],
    [0, 2, 'c_close', 16, 13, 3], [0, 2, 'c_close', 15, 13, 3], [0, 3, 'c_nucleus', 0, 0], [0, 3, 'c_nucleus', -1, 1],
    [0, 3, 'c_nucleus', 9, 8], [0, 3, 'c_nucleus', 1, 513], [0, 3, 'c_nucleus', 1, -4]]) {
    const before = set3(), got = X[f](...args), after = set3();
    n++;
    want('C6', got === ret && X.c_why() === code && X.c_refusals() === n, `${f}(${args}): ${got}, why ${X.c_why()}, refusals ${X.c_refusals()}`);
    want('C6', before.slice(0, 32) === after.slice(0, 32) && before.slice(48) === after.slice(48), `${f}(${args}) moved a byte`);
  }
});

// ---- C7: S3's own gate on this module; its memory line alone is another module's
test('C7', () => {
  const out = spawnSync(process.execPath, [join(here, 'gate3n.mjs'), wasmPath], { encoding: 'utf8' }).stdout;
  const red = [...out.matchAll(/^(N\d) [^:]*: FAIL(.*)$/gm)].map((m) => m[1]);
  want('C7', red.join() === 'N7' && /pages|memory/i.test(out.match(/^N7.*$/m)[0]), `gate3n: red ${red}`);
});

// ---- C8: the regime
test('C8', () => {
  const s3 = readFileSync(join(here, 'src/95_nucleus3.wat'), 'utf8');
  const own = ['c_init', 'c_word', 'c_close', 'c_nucleus', 'c_charge6', 'c_words', 'c_mass', 'c_leptons', 'c_row', 'c_over',
               'c_over_mev', 'c_refusals', 'c_why', 'c_digest'];
  const names = ['memory', ...[...s3.matchAll(/\(export "(\w+)"\)/g)].map((m) => m[1]), ...own].sort();
  const got = WebAssembly.Module.exports(module).map((e) => e.name).sort();
  want('C8', got.join() === names.join(), `exports ${got.filter((x) => !names.includes(x))} / ${names.filter((x) => !got.includes(x))}`);
  want('C8', WebAssembly.Module.imports(module).length === 0, 'the module imports');
  let grew = true;
  try { X.memory.grow(1); } catch { grew = false; }
  want('C8', X.memory.buffer.byteLength === 483 * 65536 && !grew, `${X.memory.buffer.byteLength / 65536} pages`);
});

for (const g of Object.keys(NAMES)) console.log(`${g} ${NAMES[g]}: ${g in fails ? 'FAIL (' + fails[g] + ')' : 'PASS'}`);
const green = Object.keys(NAMES).length - Object.keys(fails).length;
console.log(`S3c kernel gates: ${green}/${Object.keys(NAMES).length} (${records} records)`);
if (green === Object.keys(NAMES).length) {
  const t = []; // the kernel's own time for oxygen-16, sixteen sets of three words
  for (let r = 0; r < 25; r++) { const s = performance.now(); for (let i = 0; i < 20000; i++) X.c_nucleus(8, 16); t.push((performance.now() - s) / 20000 * 1e6); }
  console.log(`cost: c_nucleus(8, 16) ${t.sort((a, b) => a - b)[12].toFixed(0)} ns`);
}
process.exit(green === Object.keys(NAMES).length ? 0 : 1);
