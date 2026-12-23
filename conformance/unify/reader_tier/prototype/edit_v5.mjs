// edit_v5.mjs: every mark a sphere (the price told by its flag and colour), and the tag the site's index plus one.
import fs from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const one = (file, pairs) => { let s = fs.readFileSync(file, 'utf8'); for (const [a, b] of pairs) { const k = s.split(a).length - 1; if (k !== 1) throw new Error(`${file}: matches ${k} times: ${a.slice(0, 60)}`); s = s.replace(a, () => b); } fs.writeFileSync(file, s); };
one(`${W}/src_reader_simd/70_reader_marks_simd.wat`, [
  ['          (select (i32.const 5) (i32.const 7) (i32.eq (local.get $what) (i32.const 2)))\n          (local.get $px)', '          (i32.const 7)\n          (local.get $px)'],
  ['          (local.get $rgba)\n          (local.get $s)\n          (local.get $j)', '          (local.get $rgba)\n          (i32.add (local.get $s) (i32.const 1))\n          (local.get $j)'],
  [';;   The reader\'s marks: the sites of one tier, heaviest first, written\n;;   as 52-byte marks with their kind in the record.', ';;   The reader\'s marks: the sites of one tier, heaviest first, written\n;;   as 52-byte marks, each a sphere (kind 7) with its kind in the record.\n;;   The tag is the site\'s index plus one, so a tag of 0 is no site.'],
]);
one(`${W}/t_reader.mjs`, [
  ["tag: r.s, kind: what === 2 ? 5 : 7, detail: j, flags: what, variant: 0 }; });", "tag: r.s + 1, kind: 7, detail: j, flags: what, variant: 0 }; });"],
]);
one(`${W}/plants_reader_proto.mjs`, [
  ["    '(select (i32.const 5) (i32.const 7) (i32.eq (local.get $what) (i32.const 2)))',\n    '(i32.load offset=12 (global.get $STYLE))'],", "    '(call $put52 (i32.const 7)',\n    '(call $put52 (i32.load offset=12 (global.get $STYLE))'],"],
]);
console.log('v5 edits applied');
