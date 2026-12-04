# REVIEW 2 of DRAW_ABI_DRAFT_v2.md (read-only; sources in wt-braid HEAD d523dc6b)

Verdict: NOT CLEAN. 0 BLOCKER, 6 FIX, a few NOTES. All four round-1 blockers are closed.

## 1. Round-1 items

| item | status | where / proof |
|---|---|---|
| B1 record layout, "reads 0..43" | CLOSED | v2 R1 and section 0: kind 48, detail 49, flags 50, variant 51 (lib.rs:221-228; draw.js:2298). Six writers listed. NOTE: the S4 OR of `dcl<<2` is at the call sites in `$a_marks` (97_atom4.wat ~1170-1231); line 1148 is only the flags store. Cite both. |
| B2 referee cannot use Scene::frame | CLOSED | R6 (hand-assembled Batches from pack_as plus flag patch; says what it does not certify); R5 lists what is not hashed (lib.rs:1106-1114 folds tile, kind, count, bytes only). |
| B3 order, key, coarse bit | CLOSED | R3 row carries layer, screen, kind, pinned, coarse; R4 key `(screen, layer, slot, kind, pinned)` with pinned after the ordinary row (lib.rs:853, 931-935); slot = build position, not id. Split rule matches `!is_fine && !t.screen && m.pin` (lib.rs:885). |
| B4 holon last | CLOSED | R8 drops the claim; P6 rebased on tagged protection (DG8a). |
| F1 only S2 partitions | CLOSED | section 3 (90_links2.wat:252-289). |
| F2 S0 `digest` | CLOSED | section 3 table. |
| F3 tile ids | CLOSED for the ABI (R7); STILL OPEN in SPEC_D1, see F-N4. |
| F4 memory, 497 list | CLOSED | section 4; list matches my grep (gate.mjs:186, gate2:233, gate3:255, gate3n:219, gate3p:273, gate4:370, gate1r:56 and 273, gatel1:196-197, plants1r:36-37, plants4:54); `ci-gates.sh:487` is the sha256 line. |
| F5 files that change | CLOSED | section 4: six pins*.sha256, pins3n has none, pins.sha256 stale; no pins*.json value. |
| F6 host contract | CLOSED | section 5 (build first, real draw.js API, JS-side zero copy). |
| F7 digest | CLOSED | R5 (basis, widths, ignored fields). |
| F8 NaN | CLOSED for the rule (R10: `x - x != 0` after demote is correct for NaN and inf); the `$draw_put` path itself is untested, see F-N5. |
| F9 state | CLOSED | R11 (globals; scratch at DRAWTAB+0x600). |
| F10 shared exports | CLOSED in section 2; DA6 in section 9 still says "open": close it per the ruling. |
| F11 coarse states per tier | CLOSED | section 3 last paragraph. |
| Item 5 partition | CLOSED to the byte (three passes, scratch named) except F-N2 and the scratch layout (NOTE 1). |
| DG4 inert half | CLOSED in wording (opcode decode); see F-N6 for the decoder. |
| DG8 unreachable | CLOSED by `draw_set_cap`; but see F-N1 (unclamped). |
| P2 uncompilable, P6 inert, missing plants | CLOSED (P2, P6 rewritten; P9-P17 added); two green columns wrong, see F-N7. |
| Outcome table | PARTLY: see F-N3. |

## 2. New in v2

### Row, address, memory (checked, correct)
- Row: 8 + 4 + 4 + 5x1 + 3 pad = 24 bytes; `tile` at 0 is 8-aligned at stride 24. DRAWTAB 64 x 24 = 0x600; max rows 3 tiles x 10 kinds x 2 = 60 <= 64; scratch 0x100 at +0x600 holds cnt (11 x 2 x 4 = 88) plus fill (88) = 176 <= 256.
- Address: 497 pages = 0x1F10000 (00_memory.wat:6, 92). DRAWBUF 0x1F10000 + 0x340000 = 0x2250000 = DRAWTAB; scratch ends 0x2250700 < 0x2260000; 0x2260000 / 0x10000 = 550 = 497 + 53. No overlap with any existing region (all below 0x1F10000). W1 rebase: +0x350000 (0x2260000 - 0x1F10000), HEADW1 0x2260000, MARKS 0x2260000 + 0x98000 = 0x22F8000, 536 + 53 = 589, about 559.7 if W1's 0x1D5000 marks (29.3 pages) are dropped: all correct.

### FIX items

**F-N1. `draw_set_cap` is not clamped, so the cap can overrun DRAWBUF into DRAWTAB.** R8/section 2 give no bound; an export a host (or a gate typo) can call with 70000 writes record 65536.. over the table and scratch. Corrected sentence for R8: "`draw_set_cap(n)` stores `min(max(n, 0), 65536)`; `$draw_begin` leaves the cap unchanged, so a script that lowers it sets 65536 again before its next scenario; the cap is global to the module, and its default at instantiation is 65536."

**F-N2. R8 and R9 do not say how a bad-kind record interacts with `taken` and `T`.** R9 says the kind test runs "after the cap test" but not whether a record that passes the cap test and is then skipped for its kind consumes room (`taken`) or counts in `T` (pass 0 counts tagged records among `n`, including a tagged record of kind 13). Different readings give different counts and S1 DG8b's "count n - 1" only fixes the untagged case. Corrected sentence: "Pass 0 counts in `T` only tagged records whose kind is in 1..10. A record whose kind is outside 1..10 is skipped BEFORE the cap test, does not advance `taken`, and adds one to `draw_refusals`. The cap test then applies to the remaining records only." (This also makes R9's "checked after the cap test" go away, and DG8b stays valid.)

**F-N3. The cap is per build in the lead's ruling; v2 says per tile call, and R8's `T` cannot see later tiles.** R8 ("Per tile call ... taken", T of "THIS tile call"), section 2 and DA8 ("v2: per tile call") contradict the ruling. With a per-build cap, `taken` is `DRAW_COUNT` (cumulative), and `T` must count tagged records not yet taken in THIS and every LATER tile of the build, else an early tile's untagged records starve a later tile's tagged ones. Corrected sentences: "`$draw_begin(t_total)` takes the number of tagged records of the whole build (tiles in slot order); `$draw_tile` decrements `T` by each tagged record it takes or skips; `taken` is `DRAW_COUNT`; an untagged record is taken iff `taken + T < cap`, a tagged one iff `taken < cap`." and delete DA8. Also the outcome table must be keyed on exclusive conditions (below).

**F-N4. SPEC_D1_DRAFT.md still carries v1 text.** Line 89: "the tile ids 7 and 8" (the ids are 0x4B07 and 0x4B08, the same file's lines 23-100 already say so). Section 4 (line ~93): exports `d1_draw_ptr`, `d1_draw_count`, `d1_draw_tab`, `d1_draw_rows`, `d1_frame_digest` are the v1 per-tier set; v2 section 2 has shared `draw_*` and one `d1_draw_build`. Its "one new header word pair for `d1_refused`" is fine (a native-style counter, not the ABI's, R11), but the draw exports list must be `d1_draw_build` plus the shared set.

**F-N5. Row-order/outcome gaps: bad kind plus cap hit; `$draw_put` NaN path; empty multi-tile build.** The outcome table (section 8) says "a result belongs to the first branch that applies": that is precedence, not exclusivity (a build that hits the cap AND skips a bad kind is both (3)/(4) and (5)). `refusals` in (3) is "records not taken": the bad-kind records are not counted there but are in (5). R10's non-finite branch (new tiers, `$draw_put`) is in no branch and in no gate: DG8c only scans copy-path states, which cannot fail on R10. Replace the table by: refusals = (records dropped by the cap) + (records skipped for kind) + (fields zeroed by `$draw_put`); count = records written; rows = distinct (tile, kind, pinned) present. Branch by the triple (cap dropped > 0?, kind skipped > 0?, put zeroed > 0?) is exhaustive and exclusive; delete "first branch that applies". Add a gate for the put path (a D1/W1 script that feeds a NaN/inf through `$draw_put`: count unchanged, field 0.0, refusals +1) and a plant (the test removed: DG named by that gate); until it exists R10 must say "owed to D1's and W1's gates".

**F-N6. DG4's "decode" is unspecified and P4 depends on it.** `ci-gates.sh` runs gates with node only ("No assembler is needed here"; `wasm-tools` is a build tool), so the gate must walk the code section itself. A byte search for `0x40 0x00` has false positives (blocktype, `i32.const 64`, the memory-index operand). Corrected sentence: "DG4 decodes the code section instruction by instruction (LEB128 immediates, block types, the opcode table for every opcode the module uses, `0xFC`-prefixed opcodes refused because bulk memory is off) and fails on opcode `0x40`; the decoder is itself covered by P4 (a `memory.grow` in `$draw_begin`) and by a clean run over every existing fragment." P4's edit compiles (MVP opcode, passes the `build.sh` validator flags) and cannot be seen by the byteLength half (min = max: grow returns -1).

**F-N7. Two "green" columns are wrong, so those plants do not show the gates are independent.**
- P8 (`$w3_write_instance`/holon alpha 255 to 254): the draw build copies native bytes, so DRAWBUF changes: DG1 and DG2 go red too (referee bytes unchanged), not green. Corrected: "red DG5, DG1, DG2 (S1 scripts); DG3 green".
- P14 (`(import "Math" "sin" ...)` in `b8_draw.wat`): `gatedraw.mjs` cannot even instantiate unless it builds its import object from `WebAssembly.Module.imports(mod)` as `gate1r.mjs:56` does. Corrected: "red DG6; DG1 green only if the gate instantiates against a shim built from the module's own import list (gate1r.mjs:56 pattern); say so in the gate."
Plants that do compile and turn only their named gate red (checked edit by edit): P1 (rows swapped: DG3, DG2 red, DG1 green), P2 (48-byte copy drops bytes 48..51: kind byte zero, DG1/DG2 red, DG3 green, on a fresh instance; stale buffers from earlier builds would hide it, so the first build of the instance is the check), P3 (S2 fine, kind 7 has 5 records, reversed fill changes bytes), P5, P7, P9 (tile folded as 4 bytes changes h), P10 (shifts the read by one record: DG2, DG3, DG7 red; needs >= 2 rows, S1 fine), P12 (change `cnt > 0` to `cnt >= 0`: zero-count rows written, DG3 and DG2 red), P13, P15, P16 (S1 coarse: one pinned row), P17 (a kind-13 record indexes `cnt[13]` past the 11-slot array: DG8b red via refusals). P11 is a host-script edit, not a module edit; acceptable but label it so. P6 (R8 reads tagged as untagged) turns DG8a red: cap 4, boxes fill, holon dropped. Untested: the per-build cap across two tiles (no gate has two tiles with a cap hit); add to DG8 once F-N3 is fixed.

### S3, S4, S1R coarse source (the VERIFY cells), and what the row must read
- **S0**: tile coarse = `state` at header byte 44 (40_marks.wat:104-106). **S1/S1P**: `state3` at 136 (70_acuity3.wat:168-174). **S2**: `state2` at 200 (90_links2.wat:284-289). Matches v2.
- **S1R**: `state1r` = `i32.load offset=16` of `$HEAD1R` (a0_read1r.wat:244-250 `1 | state1r << 1`; header comment at 00_memory.wat:79-80). Coarse = holon only: tile coarse = that word, holon in the pinned row (pinned 1, coarse 0), no ordinary rows.
- **S3**: no state word. The single record is written with the constant flags 7 = pin | coarse | DECLARED (95_nucleus3.wat:95; SPEC_S3.md:66; referee `nucleus3.rs:164` `pack_as(.., true)`). Row to read: tile coarse = 1 constant, so one row (tile 0x4B03, kind 7, pinned 1, coarse 0, count 1); with no nucleus: no row, digest = basis (95_nucleus3.wat:70-72).
- **S4**: the coarse bit is per RECORD, not per tile: tagged records have `1 | coarse_i << 1 | dcl << 2`, the untagged fine atoms `dcl << 2` (97_atom4.wat tagged call sites ~1190-1231; SPEC_S4.md:180-186; referee atom4.rs:1305 `pack_as(.., false)` and :1343 `pack_as(.., self.coarse[i])`, then `flags_or_declared`). Tile coarse must be 0: tile coarse 1 would send every tagged record (all have pin bit 0 set, fine or not) to a pinned row and leave only the untagged fine atoms in an ordinary row marked coarse 1, which is wrong. Row to read: one row (tile 0x4B04, kind 7, pinned 0, coarse 0, count n <= 128); each record's own bit 1 stays in its bytes, and the host's per-batch `coarse` is 0.
Add a column "tile coarse" in section 3 with exactly these values and state R4's rule as "tile coarse is a constant or header word named per tier; it is not derived from record flags".

### Consistency with the lead's rulings
Shared `draw_*` plus one `<p>_draw_build`: consistent in section 2, plants, section 5; DA6 still "open" and F-N4 (D1). Cap per build: inconsistent (F-N3). Both rulings otherwise leave no contradiction with R1-R7.

## NOTES
1. Give the cnt/start/fill byte offsets inside the 0x100 scratch (e.g. cnt at +0x000, fill at +0x080); the text only says both live there, and P17 depends on the index overflowing.
2. The row cap (64) has no stated behaviour if exceeded; unreachable by construction (60 max), say "unreachable, no check".
3. R8 "a tagged record is always taken while `taken < cap`": "always" and "while" together; write "taken iff `taken < cap`".
4. DG8a: state n (the S1 fine record count at frame 3) so the expected `draw_refusals = n - 4` is a pinned number, and require n > 4.
5. Section 8's stake paragraph is process (which gate is fixed on red), not result branches; move it out of the outcome table.

## Summary
Round-1 B1-B4 and F1-F11 closed; DG4/DG8/outcome items closed in intent. Arithmetic checked: row 24 bytes, DRAWTAB 0x600, BASE 0x1F10000 to 0x2250000, 550 pages, no overlap, W1 rebase 589 / about 560. Six FIX: (F-N1) `draw_set_cap` unclamped, overruns into DRAWTAB; (F-N2) bad-kind vs cap/T order unspecified; (F-N3) cap per build ruled, v2 says per tile and T cannot see later tiles; (F-N4) SPEC_D1 still has "tile ids 7 and 8" and the v1 export list; (F-N5) outcome table is precedence not exclusion, `$draw_put` NaN path in no branch/gate; (F-N6) DG4 decoder unspecified; (F-N7) green columns of P8 and P14 wrong. VERIFY resolved: S1R coarse = HEAD1R+16 (a0_read1r.wat:249); S3 constant, tile coarse 1, row pinned 1 coarse 0 (95_nucleus3.wat:95); S4 per record, tile coarse 0, one row coarse 0 (97_atom4.wat tagged marks; SPEC_S4:186).
