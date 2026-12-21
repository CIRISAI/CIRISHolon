import { readFileSync, writeFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const once = (text, a, b) => { const n = text.split(a).length - 1; if (n !== 1) throw new Error(`anchor matched ${n} times: ${a.slice(0, 70)}`); return text.replace(a, () => b); };
let m = readFileSync(`${W}/70_reader_marks_simd.wat`, 'utf8');
m = once(m, `  (local.set $cap (i32.load (i32.const 20)))
  (if (i32.eqz (local.get $cap)) (then (return (call $marks_end))))
`, `  (local.set $cap (i32.load (i32.const 20)))
`);
m = once(m, `;; Returns the count written; 0 for a tier or a what that does not exist.`, `;; Returns the count written; 0 for a tier or a what that does not exist.
;; A cap of 0 writes nothing and still counts the sites above the floor.`);
writeFileSync(`${W}/70_reader_marks_simd.wat`, m);
