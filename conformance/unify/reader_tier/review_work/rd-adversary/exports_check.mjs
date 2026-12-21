// List the exports of a module with their kinds and signatures, in order.
import fs from 'node:fs';
const [, , path] = process.argv;
const mod = new WebAssembly.Module(fs.readFileSync(path));
const ex = WebAssembly.Module.exports(mod);
console.log(ex.length);
console.log(ex.map(e => e.name).join(' '));
