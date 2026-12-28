// the record of a law out of a module: node record.mjs MODULE.wasm OUT.bin
import { readFileSync, writeFileSync } from 'node:fs';
const [file, out] = process.argv.slice(2), m = await WebAssembly.compile(readFileSync(file)), im = {}; for (const i of WebAssembly.Module.imports(m)) (im[i.module] ??= {})[i.name] = () => 0;
const X = (await WebAssembly.instantiate(m, im)).exports, u = new Uint8Array(X.memory.buffer, 0xAF60000, 25376), v = new DataView(u.buffer, 0xAF60000, 25376); writeFileSync(out, u);
console.log('digest', v.getBigUint64(25368, true).toString(16), 'first words', [0, 8, 16, 24, 32, 40, 48, 56].map((k) => v.getFloat64(k, true)).join(' '));
