// The planted faults of kernel tier S8b (briefs/STUFF.md). The list is plants8b.json; a row is {name, file, find, put, breaks}:
// a fragment of src_s8b/, a text that stands in it once (in each place, where `twice` is set), the text that takes its
// place, and what that breaks. For each row the fragments are copied, the fault is planted, build_s8b.sh builds the module
// and gate8b.mjs --pins is run on it. A fault is caught when the gate is red; one that nothing catches is a missing test.
// The module with no fault is read first and is green. The build needs wasm-tools on the PATH.
//   node plants8b.mjs [name ...]        the last line is `S8b plants: caught/all`
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), SRC = join(here, 'src_s8b'), only = process.argv.slice(2);
const LIST = JSON.parse(fs.readFileSync(join(here, 'plants8b.json'), 'utf8')).filter(p => !only.length || only.includes(p.name));
const room = fs.mkdtempSync(join(tmpdir(), 'plants8b-')); process.on('exit', () => fs.rmSync(room, { recursive: true, force: true }));
const gate = wasm => { try { execFileSync(process.execPath, [join(here, 'gate8b.mjs'), wasm, '--pins'], { encoding: 'utf8', timeout: 600000, stdio: 'pipe' }); return 'green'; } catch (e) { return e.killed ? 'no end' : /^FAIL/m.test(e.stdout ?? '') ? 'red' : 'trap'; } };
const build = (dir, wasm) => execFileSync('bash', [join(here, 'build_s8b.sh'), wasm, dir], { encoding: 'utf8', env: { ...process.env, KERNEL_SKIP_VALIDATE: '1' }, stdio: 'pipe' });
const clean = join(room, 'clean.wasm'); build(SRC, clean); if (gate(clean) !== 'green') { console.log('plants8b: the module with no fault is not green'); process.exit(1); }
let caught = 0;
for (const p of LIST) {
  const dir = join(room, p.name), wasm = join(room, p.name + '.wasm'); fs.mkdirSync(dir); for (const f of fs.readdirSync(SRC)) fs.copyFileSync(join(SRC, f), join(dir, f));
  const text = fs.readFileSync(join(dir, p.file), 'utf8'), n = text.split(p.find).length - 1;
  if (n !== (p.twice ? 2 : 1)) { console.log(`MISS  ${p.name}: its text stands ${n} times in ${p.file}`); continue; }
  fs.writeFileSync(join(dir, p.file), text.split(p.find).join(p.put)); let how;
  try { build(dir, wasm); how = gate(wasm); } catch (e) { how = 'no build'; }
  if (how === 'green' || how === 'no build') console.log(`MISS  ${p.name}: ${how === 'green' ? 'nothing is red' : 'it does not build'} (${p.breaks})`); else { caught++; console.log(`ok    ${p.name}: ${how} (${p.breaks})`); }
  fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(wasm, { force: true });
}
console.log(`S8b plants: ${caught}/${LIST.length}`); process.exit(caught === LIST.length ? 0 : 1);
