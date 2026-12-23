import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const P = process.argv[2];
const b = readFileSync(P);
console.log('bytes', b.length, 'sha256', createHash('sha256').update(b).digest('hex'));
const m = await WebAssembly.compile(b);
console.log('imports', WebAssembly.Module.imports(m).length);
const ex = WebAssembly.Module.exports(m);
console.log('exports', ex.length, ex.map(e => e.name).join(' '));
