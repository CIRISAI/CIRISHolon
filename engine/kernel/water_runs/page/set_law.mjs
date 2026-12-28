// Lays a law's record into the page's molecules: docs/water-cube/own-law.bin, and the line of cube-own.js that names
// its digest and the sheet it goes with (waters.js, own.law).
//   node set_law.mjs RECORD.bin      the 25,376 bytes that stand at LAW_AT in kernel_s5g.wasm; their last 8 are their digest
// The kernel is asked whether it takes the law. make_own_liquid.mjs and own_runs.mjs are run after it (lay.sh --law).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const site = new URL('../../../../docs/water-cube/', import.meta.url), at = (f) => fileURLToPath(new URL(f, site)), O = await import(new URL('cube-own.js', site)), W = (await import(new URL('waters.js', site))).default.own;
if (!process.argv[2]) { console.log('usage: node set_law.mjs RECORD.bin'); process.exit(2); }
const law = readFileSync(process.argv[2]), K = new O.OwnKernel(new WebAssembly.Module(readFileSync(at(O.OWN_KERNEL.file))), law), text = readFileSync(at('cube-own.js'), 'utf8'), re = /digest: "0x[0-9a-f]{16}", of: "[^"]*"/g;
if ((text.match(re) || []).length !== 1) throw new Error("cube-own.js does not name its law's digest once");
writeFileSync(at(O.LAW.file), law); writeFileSync(at('cube-own.js'), text.replace(re, () => `digest: "${K.digest}", of: ${JSON.stringify(W.law)}`));
console.log(`${O.LAW.file}: the law ${K.digest}, for ${W.law}`);
