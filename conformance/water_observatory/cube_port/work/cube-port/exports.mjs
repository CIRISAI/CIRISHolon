import { readFileSync } from 'node:fs';
for (const p of process.argv.slice(2)) {
  const m = new WebAssembly.Module(readFileSync(p)); const i = new WebAssembly.Instance(m, {});
  const names = WebAssembly.Module.exports(m).map((e) => e.kind === 'function' ? `${e.name}/${i.exports[e.name].length}` : `${e.name}:${e.kind}`);
  console.log(p.split('/').slice(-2).join('/'), names.length, 'exports; imports', WebAssembly.Module.imports(m).length, '\n ', names.join(' '));
}
