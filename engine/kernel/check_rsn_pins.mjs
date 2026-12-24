#!/usr/bin/env node
// check_rsn_pins.mjs: kernel_rsn.wasm against pinsrsn.json (PINSRSN_SHAPE.md), after every call of every script.
// usage: node check_rsn_pins.mjs [path/to/kernel_rsn.wasm]
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const module = new WebAssembly.Module(readFileSync(resolve(process.argv[2] ?? join(here, 'kernel_rsn.wasm'))));
const pins = JSON.parse(readFileSync(join(here, 'pinsrsn.json'), 'utf8'));

// R1: $RSN and the regions' offsets
const RSN = 0x23B0000, WHY = RSN + 12, REFUSALS = RSN + 40;
const C0 = RSN + 320, B = RSN + 576, E = RSN + 8768, A = RSN + 74304, W = RSN + 336448, W0 = RSN + 401984, LG = RSN + 404032;

const U = (x) => BigInt.asUintN(64, x);
const hex = (x) => '0x' + U(x).toString(16).padStart(16, '0');

// SplitMix64: a number in [-1, 1) with 53 bits
function mix(seed) {
  let a = BigInt(seed);
  return () => {
    a = U(a + 0x9e3779b97f4a7c15n);
    let z = a;
    z = U((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n);
    z = U((z ^ (z >> 27n)) * 0x94d049bb133111ebn);
    return Number((z ^ (z >> 31n)) >> 11n) * 2 ** -53 * 2.0 - 1.0;
  };
}

// reason::fill: the used entries in R1's order, the rate scaled by gain / k
function fill(d, { seed, k, maps, gain }) {
  const unit = mix(seed), sc = gain / k;
  const row = (p, n, f) => { for (let i = 0; i < n; i++) d.setFloat64(p + 8 * i, f(), true); };
  row(C0, k, unit);
  for (let j = 0; j < maps; j++) row(B + 256 * j, k, unit);
  for (let v = 0; v < 256; v++) row(E + 256 * v, k, unit);
  for (let j = 0; j < maps; j++) for (let i = 0; i < k; i++) row(A + 8192 * j + 256 * i, k, () => unit() * sc);
  for (let v = 0; v < 256; v++) row(W + 256 * v, k, unit);
  row(W0, 256, unit);
}

function fnv(bytes) {
  let h = 0xcbf29ce484222325n;
  for (const x of bytes) h = U((h ^ BigInt(x)) * 0x100000001b3n);
  return h;
}

const f64 = new DataView(new ArrayBuffer(8));
const num = (h) => { f64.setBigUint64(0, BigInt(h)); return f64.getFloat64(0); };

let equal = 0, total = 0;
for (const S of pins.scripts) {
  const X = new WebAssembly.Instance(module, {}).exports;
  const d = new DataView(X.memory.buffer), lg = new Uint8Array(X.memory.buffer, LG, 2048);
  fill(d, S);
  let same = 0, first = '';
  S.calls.forEach(([[op, ...a], ...want], q) => {
    if (op === 'set') a[1] = num(a[1]);
    const ret = String(X['r_' + op](...a));
    const got = [ret, d.getInt32(WHY, true), d.getInt32(REFUSALS, true), hex(X.r_digest()), hex(fnv(lg))];
    if (got.every((x, i) => x === want[i]) && X.r_why() === want[1]) same++;
    else first ||= `; first unequal: call ${q} ${op}, got ${got.join(' ')}, pinned ${want.join(' ')}`;
  });
  console.log(`${S.name}: ${same} of ${S.calls.length} calls equal${first}`);
  equal += same; total += S.calls.length;
}
console.log(`${equal} of ${total} calls equal`);
process.exit(equal === total && total > 0 ? 0 : 1);
