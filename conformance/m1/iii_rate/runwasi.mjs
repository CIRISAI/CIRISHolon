import { readFileSync } from 'node:fs';
import { WASI } from 'node:wasi';
const [wasmPath, ...args] = process.argv.slice(2);
const wasi = new WASI({ version: 'preview1', args: ['moving_read1', ...args], env: { MR1_PHI: process.env.MR1_PHI || '' , ...(process.env.MR1_DUMP ? { MR1_DUMP: process.env.MR1_DUMP } : {}) }, preopens: { '/out': '.' } });
const mod = await WebAssembly.compile(readFileSync(wasmPath));
const inst = await WebAssembly.instantiate(mod, wasi.getImportObject());
wasi.start(inst);
