// scratch: each plant's edit matches once and its module builds (no gate)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const text = fs.readFileSync(K + 'plants5g.mjs', 'utf8');
const body = text.slice(text.indexOf('const CARRY'), text.indexOf('const run ='));
const PLANTS = new Function(`const Z = '9z_spread5.wat'; ${body}; return PLANTS;`)();
for (const [name, words, file, ...edits] of PLANTS) {
  const dir = `${K}build/try_${name}`;
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(K + 'src_s5g')) fs.copyFileSync(`${K}src_s5g/${f}`, `${dir}/${f}`);
  let s = fs.readFileSync(`${dir}/${file}`, 'utf8'), ok = true;
  for (let i = 0; i < edits.length; i += 2) { const n = s.split(edits[i]).length - 1; if (n !== 1) { ok = false; console.log(name, 'matches', n); } s = s.replace(edits[i], () => edits[i + 1]); }
  fs.writeFileSync(`${dir}/${file}`, s);
  let built = 'built';
  try { execFileSync('bash', ['build_s5g.sh', `${dir}/x.wasm`, dir], { cwd: K, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { built = `NO BUILD: ${String(e.stderr).trim().split('\n').slice(-3).join(' | ')}`; }
  console.log(name, ok ? 'one match each' : 'BAD MATCH', built, `(${words})`);
  fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(`${K}build/src_s5g_x`, { recursive: true, force: true }); fs.rmSync(`${K}build/x.wat`, { force: true });
}
