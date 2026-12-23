// Exact-string corrections to cube-on-s5.md after the citation pass. Each old string must occur exactly once.
import { readFileSync, writeFileSync } from 'node:fs';
const path = process.argv[2];
let s = readFileSync(path, 'utf8');
const edits = [
  [
    "   where it is, by ruling 4. The title changes: the old one claims a 1 km³ cube.",
    "   where it is, by ruling 4. The title changes: the old one names the 1 km³ cube, whose dynamics the record fences, and\n   the page no longer draws it.",
  ],
  [
    "5. **Three asks of other work:**\n   - S5a's builder: one export, `m_close()`, with its gate (section 5.2). Without it the page steps water a check at a\n     time.\n   - S5a's builder: the module's name.\n",
    "5. **Two asks of other work:**\n   - S5a's builder: one export, `m_close()`, with its gate (section 5.2). Without it the page steps water a check at a\n     time.\n",
  ],
  [
    "`p0` is `p` at the page's last `rd_sync`; `—` at `j = 0` |",
    "`p0` is `p` at the page's last `rd_sync`; `—` at `j = 0`, and `—` until the first `Begin reading here` (until then a reader's own field is the zero `rd_init` wrote, `SPEC_READER:166`) |",
  ],
  [
    "the present hop and sets every reader's own hop and sub to 0 (`SPEC_READER:210`). The page stores `p0`.",
    "the present hop and sets every reader's own hop and sub to 0 (`SPEC_READER:210`). The page stores `p0`.\n`rd_hop_inv` walks every reader back exactly, clocks included (`SPEC_READER:173-175`). A step back past `p0` clears it,\nand `h-price` shows `—` until the next `Begin reading here`. A push after reading began shows in the price: the\nreader's own walk did not take it.",
  ],
  [
    "- every record is kind 7;\n- `flags & ~7` is 0, and bit 2 is set;",
    "- every record is kind 7;\n- an untagged record's flags are 4, and a tagged record's are 5 or 7 (`SPEC_S5:230, 234`): bit 0 is the drawer's pin\n  bit (`DRAW_ABI:19`), bit 1 coarse, bit 2 DECLARED;",
  ],
  [
    "is `2·ekin / (K_B·6·n)` (`SPEC_S5:138`)",
    "is `2·ekin / (K_B·6·n)` (`SPEC_S5:119`)",
  ],
  [
    "The record's reader is\n`WO/r1_closure_test.py:36-41`: oxygen positions, the molecule's velocity, `F = Σ v_x / (2h)`.",
    "The record's reader (`WO/r1_closure_test.py`)\ntakes the rigid walk's positions and velocities, one row a molecule, printed as oxygens (`:20-29`), and forms\n`F = Σ v_x / (2h)` over the molecules within `h` of a face (`:36-40`). The page uses each molecule's oxygen and its\ncentre-of-mass velocity `cv`.",
  ],
  [
    "price the number of such\n   pairs (`SPEC_S5:111-115`).",
    "price the number of such\n   pairs (`SPEC_S5:100-103, 115`).",
  ],
  [
    "and a force-pass row the\ncount after it (`SPEC_S5:127`).",
    "and a force-pass row the\ncount after it (`SPEC_S5:130`).",
  ],
  [
    "one at the refresh and one in the force pass (`SPEC_S5:124, 127`).",
    "one at the refresh and one in the force pass (`SPEC_S5:115, 190`); a check posts none (`SPEC_S5:192-206`). framed5's\n16 checks stay inside the 256 rows (the referee asserts no script reaches the trap, `SPEC_S5:76-77`), and its ledger\nbytes are in `pins5.json`, so W-21 prints the rows a check that the page's default run posts.",
  ],
  [
    "each with `dwell ≥ 3` and no group (`SPEC_S5:194-201`).",
    "each with `dwell ≥ 3` and no group (`SPEC_S5:196, 200-201`).",
  ],
  [
    "`StraightLine.frame_length`, `SPEC_READER:15`)",
    "`StraightLine.frame_length`, `SPEC_READER:11`)",
  ],
  [
    "| Casimir within `1e-9` of 0, 0 and 2 at every frame of three 64-frame runs (`SCAFFOLD:322`) | no; a card |",
    "| built, 8 gates, 72,539 bytes; LINKS-1: confinement, exact singlets (`SCAFFOLD:229`) | no; a card |",
  ],
  [
    "| taken from outside the ladder (`REG/tiers.nucleus.json:7`; `standard/HOLON-DECL.md:176`) | the fold, by context (`REG/tiers.nucleus.json:17-18`) | declared: \"`Z`, `N` ..., mass, spin, charge radius, all declared ... DECLARED\" (`TIERS.md:72`); the derived nucleus owed (campaign 28, `CAMPAIGNS.md:1682-1685`) |",
    "| `input`, which the declaration defines as \"taken from outside the ladder\" (`REG/tiers.nucleus.json:7`; `standard/HOLON-DECL.md:176`); the page writes the definition | the fold, by context (`REG/tiers.nucleus.json:17-18`): \"Nothing here is derived from the fold below it\" (`:40`) | DECLARED (`TIERS.md:72`): `Z`, `N`, mass, spin and charge radius, each declared; the derived nucleus owed (campaign 28, \"the nucleus as a derived quantity\", `CAMPAIGNS.md:1682-1685`) |",
  ],
  [
    "0 of 111 controls (`WO/CENSUS_RESULTS.md:19-29`);",
    "0 of 111 controls (`WO/CENSUS_RESULTS.md:23, 27`; `TIERS.md:74`);",
  ],
  [
    "- S2: \"a record handed up only as a colour singlet\" (`SCAFFOLD:252-257`);\n- S3: `(Z, A)`, refused otherwise (`SCAFFOLD:391`);",
    "- S2: \"a transition posts only a closed record\", on the gauge rungs \"a colour singlet\" (`SCAFFOLD:252-255`);\n- S3: an atom's `a_init` \"is refused unless S3's table holds `(Z, A)`\" (`SCAFFOLD:391`);",
  ],
  [
    "S5a's scripts apply no drive (`SPEC_S5:252-268`).",
    "S5a's scripts apply no drive (`SPEC_S5:248-272`).",
  ],
  [
    "TAGGED-RETURN-1 (campaign 148 (e), draft 2) reads a rent on the walker gas, on boxes of\n3 to 24 sites a side as each explorer report states (F15). It says of itself \"No viscosity of water\"\n(`conformance/unify/TAGGED_RETURN1_STAKE.md:247`).",
    "TAGGED-RETURN-1 (campaign 148 (e); draft 3 at `74b4d690`, not frozen) reads a rent on the walker gas. The explorers\nbehind it ran boxes of 3 to 24 sites a side, as each report states (F15: `RX/shear-exact/REPORT.md:13, 158`;\n`RX/collective-kubo/REPORT.md:13`; `RX/kinetic/REPORT.md:7, 21`). It says of itself \"No viscosity of water\"\n(`conformance/unify/TAGGED_RETURN1_STAKE.md:254`).",
  ],
  [
    "The concern, once: the old title claims a 1 km³ cube (`index.html:6`), and its pill \"500 Mt H₂O\" (`index.html:86`). No\nrecord holds either. The kernel's water is 144 molecules in a slab 18.631 Å across (`SCAFFOLD:498`).",
    "The concern, once: the old title names the 1 km³ cube (`index.html:6`), and its pill \"500 Mt H₂O\" (`index.html:86`) is\nthe mass ledger of the engine's `km_world` (`engine/crates/holon-render/src/km_world.rs:103, 3262`). The record fences\nthat cube's dynamics (`TIERS.md:76`; `WO/WORKBENCH_FSD.md:646`), and this page does not draw it. The kernel's water is\n144 molecules in a slab 18.631 Å across (`SCAFFOLD:498`).",
  ],
  [
    "      `paths` (`:21-30`), and a step `node docs/water-cube/smoke.mjs` beside the ladder's (`:64-65`);",
    "      `paths` (`:21-31`), and a step `node docs/water-cube/smoke.mjs` beside the ladder's (`:64-65`);",
  ],
  [
    "    - the `docs/index.html:29-30` entry (it claims 1 km³ and 500 Mt);",
    "    - the `docs/index.html:29-30` entry (it names the 1 km³ cube and 500 Mt, which the page no longer draws);",
  ],
  [
    "| Casimir within `1e-9` | `SCAFFOLD:322` |",
    "| S2: built, 8 gates, 72,539 bytes | `SCAFFOLD:229` |",
  ],
  [
    "| 893.8 fs, 834 fs, 0 of 111 | `WO/CENSUS_RESULTS.md:19-29`; `TIERS.md:74` |",
    "| 893.8 fs, 834 fs, 0 of 111 | `WO/CENSUS_RESULTS.md:23, 27`; `TIERS.md:74` |",
  ],
  [
    "| at most two ledger rows a step; the step's order | `SPEC_S5:123-128` |",
    "| at most two ledger rows a step; the step's order | `SPEC_S5:115, 123-136, 190` |",
  ],
  [
    "| dir 3: quantity `pe_in − pe_out`, price the pairs | `SPEC_S5:111-115` |",
    "| Out and In; dir 3: quantity `pe_in − pe_out`, price the pairs | `SPEC_S5:100-103, 115` |",
  ],
  [
    "| F9: the unit of TAGGED-RETURN-1's `ν` | the page states no unit for it. A unit, if any, is class sites² per beat |",
    "| F9: the unit of TAGGED-RETURN-1's `ν` | the page carries no `ν`, so it states no unit |",
  ],
  [
    "| F10: each `TIERS.md` row in its own words | section 6 quotes rows 71 to 76 separately |",
    "| F10: each `TIERS.md` row in its own words | section 6 quotes rows 71 to 76 separately. The nucleus row's own words are \"all declared inputs\"; the page shows its status word, DECLARED, and its five quantities, because W-14 keeps \"input\" off the page |",
  ],
  [
    "| F15: boxes of 3 to 24 sites a side | section 7, \"What the walk's kernels give\" |",
    "| F15: boxes of 3 to 24 sites a side | section 7, \"What the walk's kernels give\", with the three reports' lines |",
  ],
  [
    "3. **S5a's module:** its file name. Does S5 later join main's 500-page `kernel.wasm` (merge `b6bc48ad` kept main's\n   layout)? If its regions move, `LAYOUT5`, `HEADER5` and `MOL5` move with them, and W-16 catches it.",
    "3. **S5a's module:** `kernel_s5.wasm` stands on the builder's draft Amendment 2, item 1, which also says the later\n   join to `kernel.wasm` moves no S5 base. The page takes the name and the pin when that amendment is committed; W-16\n   checks every address against the committed contract.",
  ],
  [
    "S5a's module carries S0 to S4 as well. Its builder forks commit `65e35171`'s 489-page layout: the S4 kernel of 105,253\nbytes (`SCAFFOLD:231`), plus 3 pages for S5 (`SPEC_S5:44`).",
    "S5a's module carries S0 to S4 as well. Its builder builds the sixteen fragments of commit `65e35171`, the S4 kernel of\n105,253 bytes (`SCAFFOLD:231`), with S5's 3 pages added (`SPEC_S5:44`; draft Amendment 2, item 1).",
  ],
  [
    "- **Water from the walk itself.** It waits on:\n  - the light families' masses (campaign 131, `CAMPAIGNS.md:567`);\n  - the electron's term (campaign 44, `CAMPAIGNS.md:975`; `CLAUDE.md:126`);\n  - the derived nucleus (campaign 28, `CAMPAIGNS.md:1682-1685`);\n  - the fold in three dimensions (GF2, `TIERS.md:296`).",
    "- **Water from the walk itself.** \"The chain walk to atom is owed at the electron's mass and term, the low-energy\n  coupling and the bound state\" (`RX/triple-cell/REPORT.md:101`). Named on the record:\n  - campaign 131, the light families' masses (`CAMPAIGNS.md:567`);\n  - campaign 44, the electron's term (`CAMPAIGNS.md:975`; `CLAUDE.md:126`);\n  - campaign 28, the nucleus as a derived quantity (`CAMPAIGNS.md:1682-1685`);\n  - GF2, the hadron box (`TIERS.md:296`).\n  The bound state has no campaign (section 12.3, question 11).",
  ],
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
