// plays a pins file's calls on a module and counts the records that differ: node replay.mjs WASM PINS
import { readFileSync } from 'node:fs';
const [wasm, pins] = process.argv.slice(2), X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasm)), {}).exports;
const d = new DataView(X.memory.buffer), calls = JSON.parse(readFileSync(pins, 'utf8')).calls;
const f = (h) => { const b = new DataView(new ArrayBuffer(8)); b.setBigUint64(0, BigInt(h)); return b.getFloat64(0); };
const hex = (v) => { const b = new DataView(new ArrayBuffer(8)); if (typeof v === 'bigint') b.setBigInt64(0, v); else b.setFloat64(0, v); return `0x${b.getBigUint64(0).toString(16).padStart(16, '0')}`; };
const at = (w, s) => [X.i_r, X.i_v, X.i_f, X.i_e, X.i_w][w](s);
let bad = 0, k = 0;
for (const [name, args, want] of calls) { const a = args.map((x) => (typeof x === 'string' ? f(x) : x)); let got;
  if (name === 'poke') { d.setFloat64(at(a[0], a[1]) + 8 * a[2], a[3], true); got = null; }
  else if (name === 'peek') got = hex(d.getFloat64(at(a[0], a[1]) + 8 * a[2], true));
  else { const r = X[name](...a); got = r === undefined ? null : typeof want === 'string' ? hex(r) : r; }
  if (got !== want) { bad++; if (bad <= 12) console.log(k, name, JSON.stringify(args), 'want', want, 'got', got); } k++; }
console.log(`${calls.length} calls, ${bad} differ`);
