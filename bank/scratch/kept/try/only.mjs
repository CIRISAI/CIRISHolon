// scratch: one test of the gate alone, by cutting the gate's text at its section marks. usage: only.mjs T2 [args]
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const text = readFileSync(K + 'gate5g.mjs', 'utf8'), keep = process.argv[2].split(',');
const parts = text.split(/^(?=\/\/ ---- T\d)/m);
const cut = parts.filter((p, i) => i === 0 || keep.some((k) => p.startsWith(`// ---- ${k}`)) || /^\/\/ ---- T6/.test(p)).join('');
const file = K + 'gate5g_only_scratch.mjs';
writeFileSync(file, keep.includes('T0') ? cut : cut.replace('// ---- the words the tests share', 'let records = 0;\n// ---- the words the tests share'));
const r = spawnSync(process.execPath, [file, '--no-cost', ...process.argv.slice(3)], { encoding: 'utf8' });
unlinkSync(file);
console.log(r.stdout.split('\n').filter((l) => keep.some((k) => l.startsWith(k)) || l.startsWith('cost')).join('\n'), r.stderr.slice(0, 2000));
