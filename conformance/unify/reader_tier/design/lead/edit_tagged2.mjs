import { readFileSync, writeFileSync } from 'node:fs';
const p = process.argv[2]; let s = readFileSync(p, 'utf8');
function rep(a, b) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`expected once, found ${n}: ${a.slice(0, 80)}`); s = s.replace(a, () => b); }
rep(` {"kind": "new_files", "paths": [
   "conformance/unify/reader_explore/shear-exact/REPORT.md",
   "conformance/unify/reader_explore/kinetic/REPORT.md",
   "conformance/unify/reader_explore/collective-kubo/REPORT.md",
   "conformance/unify/reader_explore/triple-cell/REPORT.md",
   "conformance/unify/reader_explore/lead/pulse_keep.mjs",
   "conformance/unify/reader_explore/lead/axis_cells.mjs"
 ]}`, ` {"kind": "new_files", "paths": [
   "engine/kernel/SPEC_READER.md",
   "engine/kernel/kernel_reader_simd.wasm",
   "engine/kernel/pins_reader_simd.sha256",
   "conformance/unify/tagged_return1/tagged_return.mjs",
   "conformance/unify/tagged_return1/SECOND_SPEC.md"
 ]}`);
writeFileSync(p, s);
