// Second batch of corrections after the read-through. Each old string must occur exactly once.
import { readFileSync, writeFileSync } from 'node:fs';
const path = process.argv[2];
let s = readFileSync(path, 'utf8');
const edits = [
  ["| the old title claims 1 km³ |", "| the old title names the 1 km³ cube, which the page no longer draws |"],
  ["Three rows added: the reader's own hop, where it began, the price of its view (section 3.1)",
   "Two rows added, the reader's own hop and the price of its view since it began, and one control, `Begin reading here` (section 3.1)"],
  ["item 10's owed scene is now built here | section 12.2 |", "item 10's owed scene is now built here | section 12.1 |"],
  ["- `rd_sync()` at hop 0, so the readers begin at a frame boundary (`SPEC_READER:210`).",
   "- new here: `rd_sync()` at hop 0, so the readers begin at a frame boundary (`SPEC_READER:210`); `cube.mjs` does not\n  call it today."],
  ["`rd_defect` and `rd_marks` move no field and no clock (G-RD9, `SPEC_READER:352`). The page reads the price at every\nread, and it stays honest when \"Reader reads\" is `at its own frame ends`.",
   "`rd_defect` and `rd_marks` move no field and no clock (G-RD9, `SPEC_READER:352`), so reading the price after every hop\nchanges nothing the walk does."],
  ["- **The nucleus (S3):** ten declared rows (`TIERS.md:72`; `SCAFFOLD:230`).",
   "- **The nucleus (S3):** declared on ten measured rows (`CAMPAIGNS.md:1684-1685`); DECLARED (`TIERS.md:72`;\n  `SCAFFOLD:230`)."],
  ["S5a's module carries S0 to S4 as well. Its builder builds the sixteen fragments of commit `65e35171`, the S4 kernel of\n105,253 bytes (`SCAFFOLD:231`), with S5's 3 pages added (`SPEC_S5:44`; draft Amendment 2, item 1). Drawing S2 to S4 from it is a page task beyond this design\n(section 12.3, question 12).",
   "S5a's module carries S0 to S4 as well. Its builder builds the sixteen fragments of commit `65e35171`, the S4 kernel of\n105,253 bytes (`SCAFFOLD:231`), with S5's 3 pages added (`SPEC_S5:44`; draft Amendment 2, item 1). Drawing S2 to S4\nfrom it is a page task beyond this design (section 12.3, question 12)."],
  ["A carried group's inner motion is banked out of `ekin5` (`SPEC_S5:187`).",
   "A carried group's inner motion is banked out of `ekin5` (`SPEC_S5:187, 189`)."],
  ["`cv` is in Å/ps (`SPEC_S5:81`, `ACCEL = 100`).", "`cv` is in Å/ps (`SPEC_S5:11`)."],
  ["and its ledger\nbytes are in `pins5.json`, so W-21 prints the rows a check that the page's default run posts. So the page takes `k` steps only when\n`256 − ledger_count ≥ 2k`.",
   "and its ledger\nbytes are in `pins5.json`; W-21 prints how many rows a check the page's default run posts. The page takes `k` steps\nonly when `256 − ledger_count ≥ 2k`."],
  ["each with `dwell ≥ 3` and no group (`SPEC_S5:196, 200-201`). The dwell belongs to each molecule. It\n  is not a cycle of the slab.",
   "each with `dwell ≥ 3` and no group (`SPEC_S5:196, 200-201`). The dwell belongs to each\n  molecule. It is not a cycle of the slab."],
  ["After every check the state digest, the marks digest, the marks count and the\n    ledger bytes equal framed5's pins.\n  - Its plant: `m_close` that runs `$m_close` twice. The gate must go red at the first check.",
   "After every check the state digest, the marks digest, the marks count and the\n    ledger bytes equal framed5's pins, and `m_closes` equals the checks made.\n  - Its plant: `m_close` that runs `$m_close` twice. `m_closes` reads 2 at the first check, and births come a check\n    early, so `live` and the marks digest differ by the second."],
  ["| the reader's block | 27 sites to 1, forced by the beat (`RIPPLES1_AMEND1.md:83-86`, as `tiers-and-water.md:120-121` quotes it) |",
   "| the reader's block | 27 sites to 1: 3 a side, the smallest factor that keeps a tier a whole number of beats, derived from the beat (`conformance/omega/RIPPLES1_AMEND1.md:83-86`) |"],
  ["| ten declared rows, 74,243 bytes (`SCAFFOLD:230`) | no; a card |",
   "| declared on ten measured rows (`CAMPAIGNS.md:1684-1685`); built, 7 gates, 74,243 bytes (`SCAFFOLD:230`) | no; a card |"],
  ["(ii) VIEW-SEARCH-1's equilibrium form `η = ρ Γ_s / k²` on an NVE walk",
   "(ii) VIEW-SEARCH-1's equilibrium form `η = ρ Γ_s / k²` (`WO/VIEW_SEARCH_RESULTS.md:33`; `WO/RESPONSE1_PREREG.md:81`) on an NVE walk"],
  ["- VIEW-SEARCH-1's \"1,470 m/s\" is \"superseded\" (`:122-123`);", "- VIEW-SEARCH-1's \"1,470 m/s\" is \"superseded\" (`:123-124`);"],
  ["`RX/tier-reader/REPORT.md:294`). TAGGED-RETURN-1 (campaign 148 (e); draft 3 at `74b4d690`, not frozen) reads a rent on the walker gas. The explorers\nbehind it ran boxes",
   "`RX/tier-reader/REPORT.md:294`). TAGGED-RETURN-1 (campaign 148 (e); draft 3 at `74b4d690`, not frozen) reads a rent\non the walker gas. The explorers behind it ran boxes"],
  ["| the window's `half` passed as `0.24 × side`: the digests differ by the first frame |",
   "| `m_set_frame` skipped in the framed half: the bath stays on (`SPEC_S5:161, 171`), so `ekin` and `fine` differ at the first frame |"],
  ["equals `m_frame(1)` after every check, by the state digest, the marks digest and count, and the ledger bytes. Without it: `water.step(8)` equals `m_frame(1)` and `hasClose` is false | `water.step` closes after 7 steps: the digests differ at the first check |",
   "equals `m_frame(1)` after every check, by the state digest, the marks digest and count, the 144 `m_cell` values, `m_closes` and the ledger bytes. Without it: `water.step(8)` equals `m_frame(1)` and `hasClose` is false | `water.step` calls `m_close()` twice at the eighth step: `m_closes` reads 2 at the first check |"],
  ["| every ledger row decodes with tier 5 and dir in {1, 2, 3, 4}; `Σ quantity` in row order from 0.0 equals `m_work` by bits; after one step with the whole slab no group is carried; after one step closed every group of two or more is carried and every lone molecule is fine; a dir-1 row follows the closing step and its price equals the molecules carried; the words follow `DIR_WORDS` |",
   "| 8 checks from the default start (groups are born from the third check, `SPEC_S5:200`); then closed and one step: every group of two or more is carried, every lone molecule is fine, and the step's refresh row is dir 1 with its price the molecules carried; then the whole slab and one step: no group is carried, and the row is dir 2. Every row decodes with tier 5 and dir in {1, 2, 3, 4}; `Σ quantity` in row order from 0.0 equals `m_work` by bits; the words follow `DIR_WORDS` |"],
  ["| the window toggled whole and closed at every step, guard on:", "| after 8 checks, the window toggled whole and closed at every step, guard on:"],
  ["| not on the page; section 6's source list |", "| not on the page; section 11's sources |"],
];
let bad = 0;
for (const [a, b] of edits) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error('FOUND ' + n + ' TIMES: ' + JSON.stringify(a.slice(0, 90))); bad++; continue; }
  s = s.replace(a, () => b);
}
if (bad) { console.error(bad + ' edit(s) not applied; file left unchanged'); process.exit(1); }
writeFileSync(path, s);
console.log('applied ' + edits.length + ' edits');
