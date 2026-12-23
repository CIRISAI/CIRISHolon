import { readFileSync, writeFileSync } from 'node:fs';
const f = process.argv[2];
const a = '(i32.store offset=16 (global.get $RDH) (local.get $lit))';
const b = '(i32.store offset=16 (global.get $RDH) (local.get $lit)) (i32.store (i32.const 20) (local.get $lit))';
const t = readFileSync(f, 'utf8');
const n = t.split(a).length - 1;
if (n !== 1) { console.error('anchor occurs ' + n + ' times'); process.exit(2); }
writeFileSync(f, t.replace(a, b));
console.log('planted once');
