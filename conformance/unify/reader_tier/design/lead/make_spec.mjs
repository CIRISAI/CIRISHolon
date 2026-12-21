import { readFileSync, writeFileSync } from 'node:fs';
const S = '/tmp/claude-0/s/139123152730/scratchpad/lead/';
let a = readFileSync(S + 'specA.md', 'utf8'), r = readFileSync(S + 'specR.md', 'utf8');
function rep(t, x, y) { const n = t.split(x).length - 1; if (n !== 1) throw new Error(`expected once, found ${n}: ${x.slice(0, 70)}`); return t.replace(x, () => y); }
a = a.replace(/\n---\s*$/, '\n');
a = rep(a, 'DRAFT, not frozen. A prototype written by this contract\'s author exists outside the repository (section B.6); every number marked "prototype" was printed by it. Names, offsets and operation order are binding once frozen: the gates compare bits.',
  'DRAFT, not frozen, not reviewed. It is committed alone, before any fragment, reference, host or pin of the tier is in the repository. A prototype written by this contract\'s author exists outside the repository; every number marked "prototype" was printed by it and binds nothing. Names, offsets and operation order are binding once frozen: the gates compare bits.');
a = rep(a, 'Those are the stakes\' reads, on the committed walker kernel (part C).', 'Those are the stakes\' reads, on the committed walker kernel (`conformance/unify/TAGGED_RETURN1_STAKE.md`, `conformance/unify/TRIPLE_CELL1_STAKE.md`).');
a = rep(a, '(`conformance/unify/reader_explore/tier-reader/REPORT.md`, to be banked)', '(`conformance/unify/reader_explore/tier-reader/REPORT.md`)');
a = rep(a, '| a mixed-tier allocator with boxes, a phase hue, a heading colour, bubbles and an info record (reader page K6, water cube B3 and B5) | it is the two page designs\' law, about four times the size of `rd_marks`, and none of the three designs has run it | a third fragment `80_reader_scene_simd.wat` with `rd_scene` and `rd_scene_info`, by an amendment, after the lead rules on the reader design\'s D.1 rows 1 to 13; it moves no byte and no export of this contract. Its second branch needs a second field and a second set of views: 249 pages more, 798 in all |',
  '| a mixed-tier allocator with boxes, a phase hue, a heading colour, bubbles and an info record | it is the pages\' own law, about four times the size of `rd_marks`, and it has not been run in WebAssembly | a third fragment `80_reader_scene_simd.wat` with `rd_scene` and `rd_scene_info`, by an amendment; it moves no byte and no export of this contract. Its second branch needs a second field and a second set of views: 249 pages more, 798 in all. Until then a page\'s host allocates from the view records of section 4 and appends its marks through the family\'s `rs_put52` |');
a = rep(a, '| the reader\'s cadence and order inside `rd_hop` (reader page K1) |', '| the reader\'s cadence and order inside `rd_hop` |');
a = rep(a, '| `rd_conj` (K2) |', '| `rd_conj`, the mirror as an export |');
a = rep(a, '| `rd_half`, `rd_drive` (K3, K4) |', '| `rd_half`, `rd_drive` |');
r = rep(r, ' It goes into `SPEC_READER.md` with part A.', '');
r = rep(r, 'forward and backward: the prototype\'s G-RD2, Appendix P.', 'forward and backward: the prototype\'s G-RD2.');
r = rep(r, 'Notation is part A\'s:', 'Notation is section 1\'s:');
r = rep(r, '`cmul`, `ti` as in A.1;', '`cmul`, `ti` as in section 1;');
r = r.split("A.3.1's").join("section 3.1's");
if (/A\.\d/.test(r) || /part [A-D]\b/.test(a + r) || /\(K\d/.test(a)) throw new Error('a design reference is left');
// headings one level up
a = a.replace(/^### /gm, '## ').replace(/^## The kernel, tier READER/m, '# The kernel, tier READER');
r = r.replace(/^## /gm, '### ').replace(/^# Appendix R/m, '## Appendix R');
writeFileSync(process.argv[2], a.trimEnd() + '\n\n' + r.trimEnd() + '\n');
