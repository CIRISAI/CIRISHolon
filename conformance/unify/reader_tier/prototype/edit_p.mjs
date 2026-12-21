import { readFileSync, writeFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
let s = readFileSync(`${W}/plants_reader_proto.mjs`, 'utf8');
const a = `    '(call $fd_encounter (i32.const 0)) (call $fd_encounter (i32.const 1)) (call $rd_unbind (local.get $t)) (local.set $h (i32.add (local.get $h) (i32.const 1)))'],
];`;
if (s.split(a).length !== 2) throw new Error('anchor');
s = s.replace(a, () => `    '(call $fd_encounter (i32.const 0)) (call $fd_encounter (i32.const 1)) (call $rd_unbind (local.get $t)) (local.set $h (i32.add (local.get $h) (i32.const 1)))'],
  ['P-RD8c', 'the count of lit sites stops at the cap', 'G-RD8', M,
    '(local.set $lit (i32.add (local.get $lit) (i32.const 1)))',
    '(local.set $lit (local.get $n))'],
  ['P-RD11b', 'the hop table answers for a sixteenth hop', 'G-RD11', A,
    '(if (i32.gt_u (local.get $p) (i32.const 14))',
    '(if (i32.gt_u (local.get $p) (i32.const 15))'],
  ['P-RD13', "the read's axis with y unconjugated on the upper row (not Hermitian)", 'G-RD13', A,
    '(local.set $up (call $complex (local.get $ax) (f64.neg (local.get $ay))))',
    '(local.set $up (call $complex (local.get $ax) (local.get $ay)))'],
];`);
writeFileSync(`${W}/plants_reader_proto.mjs`, s);
