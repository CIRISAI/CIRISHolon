import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
console.log('sha256', createHash('sha256').update(bytes).digest('hex'), 'bytes', bytes.length);
const mod = new WebAssembly.Module(bytes);
console.log('imports', JSON.stringify(WebAssembly.Module.imports(mod)));
const ex = WebAssembly.Module.exports(mod);
const inst = new WebAssembly.Instance(mod, {});
const e = inst.exports;
console.log('export count', ex.length);
for (const x of ex) console.log(x.kind.padEnd(8), x.name.padEnd(20), x.kind==='function' ? 'arity='+e[x.name].length : (x.kind==='memory' ? 'pages='+e.memory.buffer.byteLength/65536 : ''));
// pointers
for (const n of ['rs_marks_ptr','rs_cube_ptr','rs_contacts_ptr','rs_nodes_ptr','rs_style_ptr','rs_points_ptr','rs_mark_count','rs_events','rs_turn','rs_pulses','fd_field_ptr','fd_side','fd_volume','fd_field_bytes']) console.log(n, '=', typeof e[n]()==='number' ? '0x'+e[n]().toString(16)+' ('+e[n]()+')' : e[n]());
try { e.memory.grow(1); console.log('grow ok?!'); } catch (err) { console.log('memory.grow(1) throws:', err.message); }
