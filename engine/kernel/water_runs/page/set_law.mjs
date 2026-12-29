// Lays a law's record into the page's molecules: docs/water-cube/own-law.bin, and the line of cube-own.js that names
// its digest and the sheet it goes with (waters.js, own.law). With it go the sheet's own weights (waters.js,
// own.states), which the boxes and their ranges are laid by: SHEET of cube-own.js, RANGES.ownSteam of cube-molecules.js.
//   node set_law.mjs RECORD.bin [--rehearsal]      the 25,376 bytes that stand at LAW_AT in kernel_s5g.wasm; their last 8 are their digest
// RECORD may be a module of the kernel too (.wasm): the record is then read at LAW_AT of its memory.
// --rehearsal lays a law beside a sheet that is not its own, and says so in cube-own.js: the page's check is then red
// unless it is run with REHEARSAL=1.
// The kernel is asked whether it takes the law. make_own_liquid.mjs and own_runs.mjs are run after it (lay.sh --law).
//   node set_law.mjs --sheet      the sheet's weights alone, for a new sheet of the law that is laid. It stops where
//                                 waters.js names another law
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const site = new URL('../../../../docs/water-cube/', import.meta.url), at = (f) => fileURLToPath(new URL(f, site)), O = await import(new URL('cube-own.js', site)), W = (await import(new URL('waters.js', site))).default.own;
if (!process.argv[2]) { console.log('usage: node set_law.mjs RECORD.bin | --sheet'); process.exit(2); }
const once = (t, r, w) => { if ((t.match(r) || []).length !== 1) throw new Error(`${r} stands ${(t.match(r) || []).length} times`); return t.replace(r, () => w); }, { steam, ...sheet } = W.states;
const weights = (t) => { writeFileSync(at('cube-own.js'), once(t, /^export const SHEET = .*$/gm, `export const SHEET = ${JSON.stringify(sheet)};`));
  writeFileSync(at('cube-molecules.js'), once(readFileSync(at('cube-molecules.js'), 'utf8'), /^  ownSteam: .*$/gm, `  ownSteam: { line: ${JSON.stringify(steam)} },`)); };
if (process.argv[2] === '--sheet') {
  if (O.LAW.of !== W.law) { console.log(`set_law: the sheet of waters.js is of ${W.law}, and ${O.LAW.file} goes with ${O.LAW.of}: give the sheet's own record`); process.exit(1); }
  weights(readFileSync(at('cube-own.js'), 'utf8')); console.log(`the boxes of the zoom are laid by the weights of the sheet, of ${W.law}`); process.exit(0);
}
const given = readFileSync(process.argv[2]), memory = () => { const X = new WebAssembly.Instance(new WebAssembly.Module(given), {}).exports, m = Object.values(X).find((v) => v instanceof WebAssembly.Memory); return Buffer.from(m.buffer.slice(O.LAW.at, O.LAW.at + O.LAW.size)); };
const law = given.subarray(0, 4).toString('latin1') === '\0asm' ? memory() : given, of = process.argv[3] === '--rehearsal' ? `a rehearsal beside ${W.law}` : W.law, K = new O.OwnKernel(new WebAssembly.Module(readFileSync(at(O.OWN_KERNEL.file))), law), text = readFileSync(at('cube-own.js'), 'utf8'), re = /digest: "0x[0-9a-f]{16}", of: "[^"]*"/g;
if ((text.match(re) || []).length !== 1) throw new Error("cube-own.js does not name its law's digest once");
writeFileSync(at(O.LAW.file), law); weights(text.replace(re, () => `digest: "${K.digest}", of: ${JSON.stringify(of)}`));
console.log(`${O.LAW.file}: the law ${K.digest}, for ${of}`);
