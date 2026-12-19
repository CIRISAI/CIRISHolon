# The kernel's draw-buffer ABI (tier-independent). The contract every tier's draw output is written against

> Amended for tier D1 by `DRAW_ABI_AMEND1.md` (2026-12-04): A1 to A6 there are read as applied.

FROZEN 2026-12-03 after six adversarial review rounds (`reviews/draw_abi/REVIEW_1.md` to `REVIEW_6.md`; the sixth
is clean), before any line of `b8_draw.wat`, its referee, its gate or its plants is written. Earlier SPECs stay in
force. It answers issue #188: a documented fixed-memory draw buffer, a frame digest folded as
`holon_draw::Frame::digest` folds a frame, zero imports and zero memory growth, with planted faults. Every gate
here runs against the ABI alone: the test surface is exactly two exports of `b8_draw.wat`, `draw_test_put` and
`draw_test_two_tiles`, each opening and closing its own build; `$draw_begin`, `$draw_put`, `$draw_end`,
`$draw_tile`, `$draw_row`, `$draw_admit` and `$draw_tagged` stay internal. Source lines cited are those of
main at `496cf454` with the braid branch's scenes (`d523dc6b`). Names, offsets and operation order are binding: the
gates compare bits. Owed separately, not part of the ABI: the stale comment at `web/draw.js:14`.

## 1. The contract

**R1 Record.** 52 bytes, little-endian, exactly `Instance::pack_as` (`lib.rs:221-228`): f32 pos[3]
@0,4,8; f32 size[3] @12,16,20; f32 aux[3] @24,28,32; f32 angle @36; u8 rgba[4] @40..43; u32 tag @44;
u8 kind @48; u8 detail @49; u8 flags @50; u8 variant @51. Flags: bit 0 pinned, bit 1 coarse, bit 2 and
up are tier-defined and not in `Instance` (S3 writes flags 7, `95_nucleus3.wat:95`; S4 ORs `dcl << 2` at the
call sites, `97_atom4.wat:1173, 1208, 1226`; line 1148 is the store). The shader reads all of 48..51 (`draw.js:2298`); the digest hashes all 52.
There are SIX existing native writers with different parameter lists (`$write_instance`
`40_marks.wat:7`, `$w3_write_instance` `70_acuity3.wat:83`, `$g_write` `90_links2.wat` ~218, the inline
S3 writer `95_nucleus3.wat:70-95`, `$a_mark` `97_atom4.wat:1119`, `$r1_write` `a0_read1r.wat:188`);
they zero-fill, write detail = variant = angle = 0, and do not change. `$draw_put` is a SEVENTH writer,
used only by new tiers (D1, W1) and by the two test hooks of section 2; the copy path never demotes or rewrites a byte.

**R2 Buffer.** `DRAWBUF`, 65536 records, 0x340000 bytes, fixed, never grown. Holds the LAST build only
(one build at a time; a build overwrites). Records of a row are contiguous.

**R3 Row.** `DRAWTAB`, up to 64 rows of 24 bytes (a tier has at most 3 tiles and 10 kinds with a pinned
split, so 60 rows is the maximum; the cap is a derived bound and unreachable). Layout, little-endian:

| off | type | field | meaning |
|---|---|---|---|
| 0 | u64 | tile | tile id, hashed |
| 8 | u32 | first | index of the first RECORD (not a byte offset): bytes at `DRAWBUF + first*52`; draw.js `first` |
| 12 | u32 | count | records, always > 0 (zero-count rows are never written) |
| 16 | u8 | layer | 0 for every kernel tile |
| 17 | u8 | screen | 0 for every kernel tile (the kernel emits world tiles only) |
| 18 | u8 | kind | 1..10 |
| 19 | u8 | pinned | 1 iff this row is the PINNED split of a coarse tile |
| 20 | u8 | coarse | the value the host passes as `batch.coarse` (draw.js): 1 for an ordinary row of a coarse tile, 0 otherwise and always 0 on a pinned row |
| 21..23 | u8 x3 | pad | zero |

Rows start at `first = 0`; `first(i+1) = first(i) + count(i)`.

**R4 Row order and the split (to the byte).** Rows are in ascending order of the key
`(screen, layer, slot, kind, pinned)`: slot = the tile's position in the build (the order the tier's
`_draw_build` appends tiles; for the kernel's tiers screen = 0 and layer = 0, so this is the tile list
order). This equals the order `Scene::frame` uses for a tile list given in that order
(`lib.rs:853` sort, then within a tile `KINDS` ascending, `lib.rs:84`) with one ordinary batch per
(tile, kind) followed by that kind's pinned batch when it exists (`lib.rs:931-935`). Split rule: in a tile
whose coarse bit is 1, records with flags bit 0 set go to the kind's pinned row (pinned = 1, coarse = 0,
placed after the kind's ordinary row); in a tile whose coarse bit is 0 nothing is split. The kernel does
not emit Image slots, Run, Triangle or screen tiles: those `Scene::frame` outputs are out of this ABI.
Tile coarse is a constant or a header word named in the tier's spec (section 3 lists the existing tiers, D1 and W1); it is NOT derived from record flags. Within a row, records keep source order (stable).

**R5 Digest.** `draw_digest()` starts at h = 0xcbf29ce484222325; for each row in table order it folds,
FNV-1a 64 per byte (`h = (h ^ byte) * 0x00000100000001b3` mod 2^64): the 8 bytes of `tile` LE, the 1
byte of `kind`, the 4 bytes of `count` LE, then the `count*52` bytes at `DRAWBUF + first*52`. Zero rows
gives h unchanged (the basis, as `Frame::digest`, `lib.rs:1106-1114`). Not hashed: `first`, layer,
screen, pinned, coarse, pad, and everything `Batch` carries besides tile, kind, count, bytes (offset,
screen, params, coarse; the Frame's own fine/coarse counts). Those are checked by DG3, not by the digest.

**R6 What the digest certifies.** The referee packs each tier's records with `Instance::pack_as` and
the tier's documented flag patch (the existing referees do this: `holon-kernel-ref/src/atom4.rs:1277-1282`,
`nucleus3.rs:164`, `kernel3.rs:261-271`), assembles one `holon_draw::Batch` per row in table order
(`tile`, `kind`, `count`, `bytes` are all the digest reads), wraps them in a `Frame` and calls
`Frame::digest`. It certifies the fold, the row order, the tile ids, the counts and every record byte
against the referee's bytes. It does NOT certify that `Scene::frame` would produce this frame: the
kernel writes bytes `Scene::frame` cannot (coarse holon flags 3 in S0/S1/S2/S1R, `40_marks.wat:102-107`,
`70_acuity3.wat:168-174`, `90_links2.wat:284-289`, `a0_read1r.wat:244-250`; S0 coarse Quads flags 2,
`40_marks.wat:93`; flags bit 2 of S3/S4), and does not model Scene::frame's pinned split rule, decoration
drop or image slots beyond R4's statement.

**R7 Tile ids** (u64 constants declared in each tier's spec, referee-checked; 0x4BF0 and 0x4BF1 are reserved for `draw_test_two_tiles`): S0 0x4B00; S1 and S1P
0x4B01; S2 0x4B02; S3 0x4B03; S4 0x4B04; S1R 0x4B05; W1 0x4B06; D1 walk 0x4B07 and braid 0x4B08; D2
0x4B09. The base has no meaning to the digest; only one choice must be made, and SPEC_D1 uses these ids.

**R8 Capacity (per BUILD).** One budget across all tiles of a build. `draw_set_cap(n)`: for `1 <= n <= 65536` it stores
`n` and returns 1; otherwise it changes nothing, bumps `draw_refusals` and returns 0 (a refusal, in the manner of the
refusal counters of `w3_init`; the setters of S1 store unchecked, so no claim is made that they refuse). The cap is global to
the module (default 65536 at instantiation); `$draw_begin` leaves it unchanged, so a script that lowered it restores 65536
before its next scenario. `$draw_begin(t_total)` takes the number of tagged records (tag != 0, kind in 1..10) of the WHOLE
build: a copy tier's `_draw_build` computes it as the sum of `$draw_tagged(src, n)` (a counting scan, no writes) over every
tile it will copy; a direct writer passes the number of tagged records it will put.

**`taken`, defined once.** `taken` is the global `$DRAW_TAKEN`: the number of records admitted so far in this build.
`$draw_begin` sets `$DRAW_TAKEN` = 0 and `$DRAW_T` = `t_total`. `$DRAW_COUNT` (records written, which rows and `first` use)
equals `$DRAW_TAKEN` after every complete pass 3 and after every `$draw_put` of a writer that calls `$draw_admit` (`draw_test_put`
does not call it: TAKEN stays 0 while COUNT is 1, harmless because its own `$draw_begin` precedes any later use).

**`$draw_admit(tag, kind) -> i32`** reads `$DRAW_TAKEN`, `$DRAW_T` and `$DRAW_CAP`, in this order: (1) a kind outside 1..10: skip
(R9), return 0, nothing else changes; (2) the cap test with `T` as it stood BEFORE this record: a tagged record is admitted
iff `taken < cap`, an untagged one iff `taken + T < cap`; (3) a tagged record (valid kind), admitted or not, then
decrements `T`; (4) admitted: `taken += 1`, return 1; not admitted: `draw_dropped += 1`, return 0. (The order matters to plant P6 only: with the decrement first, a tagged record misread as untagged would pass `3 + 0 < 4` at taken 3, T 1, cap 4 and P6 would be inert on DG8a.) If
`cap` is below the number of tagged records, tagged records are dropped in source order once `taken` reaches cap. A direct
writer calls `$draw_admit` before every `$draw_put`, so `$DRAW_COUNT` = `$DRAW_TAKEN`. Pass 1 of `$draw_tile` must leave no trace. It saves
(`$DRAW_TAKEN`, `$DRAW_T`, `$DRAW_DROPPED`, `$DRAW_SKIPPED`), runs `$draw_admit` per record while counting, and restores all four before
pass 2 (chosen over a counting-free `$draw_admit_quiet` because it leaves ONE copy of the selection rule: fewer moving parts);
pass 3 runs the same selection from the restored values, so `draw_dropped` and `draw_skipped` are incremented by pass 3 only, and
advances `$DRAW_TAKEN` and `$DRAW_COUNT` per copied record. So passes 1 and 3 see
the same records. The rule makes no claim about where a tagged record sits in its row. `$draw_put`'s own test
`DRAW_COUNT >= 65536` (return 0, write nothing) is defence in depth for a writer that skips `$draw_admit`: it is unreachable
by construction (admit keeps `taken < cap <= 65536`) and ungated, and no behaviour is claimed for it. The BOUNDARY it protects
(R2: 65536 records exactly fill DRAWBUF up to DRAWTAB) is gated by DG8e through `$draw_admit`.

**Two counters.** `draw_refusals` counts rejected `draw_set_cap` calls and is never zeroed by a build (only by
instantiation). `draw_dropped` counts records `$draw_admit` refused for the cap and is zeroed by `$draw_begin`. `draw_skipped` (bad kinds) and
`draw_zeroed` (fields zeroed by `$draw_put`) are zeroed by `$draw_begin`.

**R9 Bad kind.** A record whose kind byte is outside 1..10 is skipped before the cap test, consumes no room (`taken` does not
advance), does not count in `T` (`$draw_tagged` ignores it), and adds 1 to `draw_skipped`. No tier writes one; DG8b pokes one in.

**Worked example (cap 4, two tiles).** `draw_set_cap(4)`; tile 0 (0x4BF0) = records 1-5 untagged kind 5, then record 6 of kind 13;
tile 1 (0x4BF1) = record 7 tagged kind 7, then record 8 untagged kind 5. `t_total` = 1 (`$draw_tagged` ignores record 6).
Begin: TAKEN 0, T 1, COUNT 0, dropped 0, skipped 0. Tile 0 pass 1: save (0, 1, 0, 0); records 1, 2, 3 admitted
(`taken + 1 < 4` for taken 0, 1, 2), TAKEN 3; records 4, 5 dropped (`3 + 1 < 4` false), dropped 2; record 6 skipped, skipped 1;
`cnt[5][0] = 3`; restore (0, 1, 0, 0). Pass 2: row (0x4BF0, kind 5, first 0, count 3). Pass 3: the same decisions, now counted:
TAKEN 3, COUNT 3, dropped 2, skipped 1. Tile 1 pass 1: save (3, 1, 2, 1); record 7 tagged, `3 < 4`, admitted, TAKEN 4, T 0;
record 8 untagged, `4 + 0 < 4` false, dropped 3; `cnt[7][0] = 1`; restore (3, 1, 2, 1). Pass 2: row (0x4BF1, kind 7, first 3,
count 1). Pass 3: record 7 admitted, TAKEN 4, COUNT 4; record 8 dropped, dropped 3. End: **count 4, rows 2, `draw_dropped` 3,
`draw_skipped` 1** (4 written + 3 dropped + 1 skipped = the 8 source records). Without the restore of the counters pass 1 would
leave dropped 6 and skipped 2 (plants P24, P25).

**R10 Non-finite floats.** `$draw_put` (new tiers only) tests each f32 AFTER demotion with `x - x != 0` (true for NaN and
for the +-inf a finite f64 above the f32 range demotes to, such as 1e300); if true it stores 0.0 and bumps `draw_zeroed`
(one per field; the record is still written and counted). The copy path makes no test (it cannot change a byte). DG8c
scans bytes 0..39 of every scripted copy-path state for non-finite f32 and asserts none; the `$draw_put` path is gated by DG9.

**R11 State.** Mutable i32 globals in `b8_draw.wat`, not in the memory image (no header word changes): `$DRAW_COUNT`,
`$DRAW_TAKEN`, `$DRAW_ROWS`, `$DRAW_REFUSALS` (zeroed only at instantiation), `$DRAW_DROPPED`, `$DRAW_SKIPPED`, `$DRAW_ZEROED`
(zeroed at `$draw_begin`), `$DRAW_CAP` (default 65536), `$DRAW_T`. The scratch is 0x200 bytes at `DRAWTAB + 0x600`
(`0x2250600..0x2250800`, inside the region's last page), indexed `kind*2 + pinned`, 4 bytes a cell, 22 cells (0x58 bytes)
per array: `cnt` at +0x000, `start` at +0x080, `fill` at +0x100; the gaps are unused. Who zeroes: pass 1 of every
`$draw_tile` begins by zeroing the whole 0x200 with `i64.store`; pass 2 reads `cnt` and writes `start[k] = DRAW_COUNT at the
tile's start + the running sum` (`cnt` stays, the row's `count` comes from it); pass 3 increments `fill`. A kind-13 cell
(`13*2*4 = 0x68`) falls in the unused gap, which is what plant P17 relies on. Bytes beyond `count*52` and `rows*24` are
undefined and never read.

## 2. Exports

Shared, once (`b8_draw.wat`): `draw_ptr -> i32` (= BASE), `draw_tab -> i32`, `draw_count`, `draw_rows`, `draw_refusals`,
`draw_dropped`, `draw_skipped`, `draw_zeroed` (all `-> i32`), `draw_digest -> i64`, `draw_set_cap(i32) -> i32` (R8). The
TEST surface is exactly two more exports, both self-contained (each runs `$draw_begin`, its work and `$draw_end` itself):

- `draw_test_put(kind i32, tile i64, px, py, pz, sx, sy, sz, ax, ay, az, angle f64) -> i32`: writes through `$draw_put` one
  record, fields in the order pos, size, aux, angle, then rgba (255,255,255,255), tag 0, detail 0, flags 0, variant 0;
  appends its row (tile, kind, pinned 0, coarse 0, first 0, count 1); returns 1. Returns 0 and writes nothing, with rows 0,
  when kind is outside 1..10 (the guards `DRAW_COUNT >= cap` and rows > 60 are written but can never fire: its own `$draw_begin` zeroes the count and it appends one row). A JS caller passes `tile` as a BigInt.
- `draw_test_two_tiles(src0 i32, n0 i32, src1 i32, n1 i32) -> i32`: first the checks, then `$draw_begin($draw_tagged(src0,n0) +
  $draw_tagged(src1,n1))`, `$draw_tile(src0, n0, 0x4BF0, 0)`, `$draw_tile(src1, n1, 0x4BF1, 0)`, `$draw_end`; returns
  `draw_count`. It returns -1 if: `n0 < 0` or `n1 < 0`; or, for either source with `n > 0`, `src + 52 n > 0x2260000` (past memory) or (`src < 0x2250800` and
  `src + 52 n > 0x1F10000`), computed in 64 bits with `src0` and `src1` read as UNSIGNED i32 (`i64.extend_i32_u`, compared with `i64.gt_u` / `i64.lt_u`) and `n` as signed (`i32.lt_s` against 0, then `i64.extend_i32_s`), i.e. the half-open range `[src, src + 52 n)` meets `[DRAWBUF, DRAWTAB + 0x800)`, the region of
  the ABI (the copy would overlap its own destination or scratch). An `n = 0` source is always accepted. On refusal it sets `$DRAW_COUNT` and `$DRAW_ROWS` to 0 BEFORE returning -1, writes no record and changes no other global (counters, cap and refusals untouched), so a refused call never leaves the previous build's frame in the buffer and DG8f's `draw_count` 0 and `draw_rows` 0 hold whatever ran before it. The caller passes
  pointers into any region the gate has filled or poked (a native marks region after a frame).

Both are shipped in the module, as the tiers' own setters are; the regime is unchanged by them (core numeric types only, no
import, no `memory.grow`, no bulk memory). Per tier, one: `<p>_draw_build() -> i32` (returns the record count):
`s0_draw_build`, `w3_draw_build` (S1 and S1P), `g_draw_build` (S2), `n_draw_build` (S3), `a_draw_build` (S4),
`r1_draw_build` (S1R), `d1_draw_build`, `w1_draw_build`.
A build is: `$draw_begin(t_total)` (zero count, rows, dropped, skipped, zeroed; `draw_refusals` and the cap stay; `T = t_total`);
then per tile in slot order `$draw_tile(src, n, tile, coarse)` (copy path; passes 1, 2, 3 below) or the tier writes its own
rows directly with `$draw_admit`, `$draw_put` and `$draw_row(tile, kind, pinned, coarse, first, count)`; then `$draw_end`
(fixes `$DRAW_ROWS`, which every gate reads only after `$draw_end`). Idempotent; it touches no native region.

**`$draw_tile` passes.** (1) Zero the scratch (R11); save (`$DRAW_TAKEN`, `$DRAW_T`, `$DRAW_DROPPED`, `$DRAW_SKIPPED`); selection run: for each record in source
order call `$draw_admit` (R9 then R8), counting `cnt[kind][pinned]` for admitted records (pinned = tile coarse and flags bit 0);
restore the same four. (2) Rows: for kind 1..10, then pinned 0, 1: if `cnt > 0` (a row is written only then; the 64-row
bound is unreachable and unchecked) append a row with `first = DRAW_COUNT + prefix` and `start` = that first. (3) Copy run: the
same selection again from the restored values; each admitted record's 52 bytes (six i64 and one i32 load/store, no bulk memory)
go to `DRAWBUF + (start[kind][pinned] + fill) * 52`, `fill += 1`, `$DRAW_TAKEN` and `$DRAW_COUNT` advance. Source and destination
are distinct regions (by construction for a tier's native region; checked by `draw_test_two_tiles` for a caller's). Scratch is the
0x200 bytes of R11 only.

## 3. Which tiers copy and which partition

Only S2's native order differs from kind order (spheres kind 7, rods kind 8, holon kind 7 last:
`90_links2.wat:252-289`); S2's pass 3 is a real partition. S0 (kind 1 quads, then Disc 4), S1/S1P (kind
5 then 7), S1R (5 then 7), S3 (one kind-7 record) and S4 (all kind 7) are already in (kind, emission)
order: their `_draw_build` is the same code, and the copy preserves bytes.

| tier | native region | count | native digest | tile | tile coarse (constant or word) | notes |
|---|---|---|---|---|---|---|
| S0 | MARKS 0x12000 | header @56 | `digest` (marks AND ledger, `40_marks.wat:111-130`) | 0x4B00 | header @44 `state` (`40_marks.wat:104-106`) | coarse = binned Quads + holon; holon kind 4 flags `1 | state << 1` |
| S1, S1P | MARKS3 0x1900000 | @160, budget @164, cycle3 @176 | `w3_marks_digest` | 0x4B01 | @136 `state3` (`70_acuity3.wat:168-174`) | coarse = holon only, in the pinned row |
| S2 | MARKS2 0x1E00C00 | @224 | `g_marks_digest` | 0x4B02 | @200 `state2` (`90_links2.wat:284-289`) | coarse = holon only; fine order 7,7,7,7,8,8,8,7: a real partition |
| S3 | MARKS3N 0x1E20400 | @264 | `n_marks_digest` | 0x4B03 | constant 1 (flags 7 = pin, coarse, declared; `95_nucleus3.wat:95`) | one row: kind 7, pinned 1, coarse 0, count 1; with no nucleus no row and digest = basis (`95_nucleus3.wat:70-72`) |
| S4 | MARKS4 0x1E54000 | @372 | `a_marks_digest` | 0x4B04 | constant 0 | the coarse bit is per record (tagged: `1 | coarse_i << 1 | dcl << 2`; untagged fine atoms: `dcl << 2`), kept in the bytes; one row, kind 7, pinned 0, coarse 0, count n <= 128; tile coarse 1 would wrongly send every tagged record to a pinned row |
| S1R | MARKS1R 0x1EC1000 | HEAD1R @20 | `r1_marks_digest` | 0x4B05 | HEAD1R @16 `state1r` (`a0_read1r.wat:244-250`) | coarse = holon only, in the pinned row |
| D1 | none (direct writer) | none | `draw_digest` | 0x4B07, 0x4B08 | 0x4B07: @136 `state3`; 0x4B08: constant 0 | SPEC_D1 |
| W1 | none (direct writer) | none | `draw_digest` | 0x4B06 | named in W1's spec | W1 rebases on this ABI |
| L1 | none | none | none | none | none | a table tier; no draw |

Memory bases from `00_memory.wat:17, 35, 47, 56, 77, 85`. Native writers, native digests and pins are
not edited. Per-tier coarse states: S0 Quads + holon; S1, S1P, S2, S1R holon only; S3 the one record; S4
per-atom bits.

## 4. Memory (ABI lands FIRST, before W1)

Top of memory today: `$HEADL1 = 0x1F00000`, region to 0x1F10000 = 497 pages (`00_memory.wat:6, 92`).
`DRAWBUF = 0x1F10000 .. 0x2250000` (0x340000 = 52 pages exactly); `DRAWTAB = 0x2250000` (64 rows =
0x600) and the R11 scratch at `0x2250600..0x2250800`; region rounded to 0x2260000: 1 page. New line:
`(memory (export "memory") 550 550)`. No overlap with any region (all below 0x1F10000).

**Hard-coded 497, complete list.** `00_memory.wat:6`; `gate.mjs:186`; `gate2.mjs:233`; `gate3.mjs:255`;
`gate3n.mjs:219`; `gate3p.mjs:273`; `gate4.mjs:370`; `gate1r.mjs:56` (an import shim
`{initial: 497, maximum: 497}`) and `:273`; `gatel1.mjs:196` and `:197`; `plants1r.mjs:36-37` and
`plants4.mjs:54` (a string anchor `(memory (export "memory") 497 497)` in both the search and the
replacement; they must read the new line). `plants.sh:53` anchors on `'(memory '` and needs no edit;
`ci-gates.sh` contains no 497. Eight gate files, two plant files, one fragment.

**Files that change in the landing commit.** New: `src/b8_draw.wat`, `SPEC_DRAW.md`, `gatedraw.mjs`,
`plantsdraw.mjs`, `pinsdraw.json` (+ its `.sha256` listing it and `kernel.wasm`), `DRAW_RESULTS.md`, the
referee example in the engine crate. Changed: `src/00_memory.wat`, the ten gate/plant lines above,
the committed `kernel.wasm`, the `kernel.wasm` line of `pins1r.sha256`, `pins2.sha256`, `pins3.sha256`,
`pins3p.sha256`, `pins4.sha256`, `pinsl1.sha256` (six); `pins3n.sha256` has no kernel.wasm line and does
not change; `pins.sha256` (S0) already disagrees with the committed binary and is not in the
`ci-gates.sh:487` list: left alone, flagged. Changed: `engine/ci-gates.sh` kernel block (the new
`sha256sum -c` and `node gatedraw.mjs`). Unchanged: every value in every `pins*.json` (no native code is
edited), `61_table3.wat`, `62_table3p.wat`, `91_table2.wat`, `96_table3n.wat`, `98_table4.wat`,
`a1_table1r.wat`, `b1_table_l1.wat`. `build.sh` concatenates `src/*.wat` in glob order; `b8_draw` sorts
after `b1_table_l1`, and forward references across fragments are legal.

**What the light tier's SPEC (W1, not yet frozen) must change.** Rebase every absolute address by +0x350000 (HEADW1
0x1F10000 -> 0x2260000; MARKS at +0x98000 -> 0x22F8000); memory line 536 -> 589 if W1 keeps a private
marks region, or about 560 if W1 emits straight into DRAWBUF and drops its `0x1D5000` marks (about
29 pages, not the 52 an earlier estimate gave); replace its section 7 by a reference to this document; its
tile id is 0x4B06; its exports `w1_frame_digest` etc. become `w1_draw_build` plus the shared `draw_*`;
every `536` and every address constant in its gates and plants; its fold marks keep W1's own rules.

## 5. Host contract

Call order per frame: (1) the tier's native frame export (`w3_frame`, `d1_frame`, ...); (2)
`<p>_draw_build()`: the native frame calls do NOT call it, and a host that skips it draws the previous
build; (3) read `draw_count`, `draw_rows`, `draw_tab`. Zero copy is JS-side only: the host makes ONE
`Uint8Array` over `[draw_ptr, draw_ptr + 0x340000)` for the run (`mem.buffer` is re-read only if its
`byteLength` changes; with min = max memory it never does), and gives draw.js the `subarray(0, count*52)`:
`h = drawer.resident(view)` the first time, `drawer.update(h, view)` after each build (draw.js "RESIDENT
BUFFERS": `byteLength` a multiple of 52; `update` re-uploads to the GPU and `scanPrism` reads bytes 48 and
51 of every record on the CPU, so stale bytes past `count*52` must not be in the view). Then, per row,
a batch object `{ kind, handle: h, first, count, offset, params, coarse }` into `drawer.draw([...])`
(the real API: `resident`, `update`, `release`, `draw(batches)`; there is no `batch()` function).
Row fields supply `kind`, `first`, `count`, `coarse`. The ABI leaves to the host, per batch: `offset`
(tile origin minus focus, f32x3), `params` (32 f32; the kernel sets none), `screen` (always false), `slot`
(never needed: the kernel emits no image), `shade`, `castShadow`, `blend`, `vp`, `pixelsPerUnit`, `globe`,
`ribbon`. A frame whose only batches are resident has `bytesUploaded` 0; a frame that called `update` does not.

## 6. Gates (`gatedraw.mjs`; the Rust runner writes `pinsdraw.json`)

| gate | passes iff |
|---|---|
| DG1 bytes | after each scripted call and build, `DRAWBUF[0, count*52)` equals the referee's concatenated bytes in row order |
| DG2 digest | `draw_digest()` equals `Frame::digest` of the referee's hand-assembled batches (R6) |
| DG3 rows | each row's tile, layer, screen, kind, pinned, coarse, first, count equals the referee's row list in order; `first` prefix sums; no count-0 row; pad zero |
| DG4 growth | `memory.buffer.byteLength` equal before and after 1000 builds (min = max, so this half alone cannot catch a grow) AND the gate script's decoder (section 6a) finds no opcode 0x40 in the code section and accepts every opcode of it |
| DG5 original stands | every existing gate green and every `pins*.json` digest byte-identical, `pins*.sha256` regenerated for the kernel.wasm line only |
| DG6 imports | the module's import section is empty |
| DG7 host | a Node host that follows section 5 (build first, one view, subarray) hashes `view` + rows in JS and equals DG2; a host that skips `draw_build` is shown stale |
| DG8 capacity | (a) `draw_set_cap(4)` (returns 1) on S1 fine at frame 3, n = that state's record count (pinned in `pinsdraw.json`, n > 4 required): count 4, the holon (tagged) present, `draw_dropped = n - 4`; then `draw_set_cap(0)` and `draw_set_cap(65537)` return 0, change nothing, and `draw_refusals` rises by 2 (a build does not zero it); (b) a record's kind byte poked to 13 in MARKS3 before the build: `draw_skipped` 1, `draw_dropped` unchanged, count n - 1; (c) bytes 0..39 of every copy-path state's records are finite f32; (d) `draw_test_two_tiles` over S1 fine at frame 3, with `n0 >= 3` and `n1 >= 2` (n0 = 8 pinned; the gate asserts `n >= n0 + 2`): `src0` = records `[0, n0)` (untagged boxes), `src1` = records `[n0, n)` (the rest, including the holon, tag 1) with a second tag poked at `src1`'s first record; `draw_set_cap(n0)`; the gate pins `T` = 2. Expected, worked: tile 0 admits `n0 - 2` records (`taken + 2 < n0`) and drops 2; tile 1 admits the poked tagged record (T 2 -> 1), drops its untagged boxes (`n0 - 1 + 1 < n0` false), admits the holon: every tagged record of both tiles is present, `draw_count = n0`, `draw_dropped = n - n0`, rows' tiles 0x4BF0 then 0x4BF1 (the gate restores `draw_set_cap(65536)` after (a) and (d)); (e) the gate pokes kind 1 (tag 0) into 70000 records at MARKS3 (capacity 80659 before XC3) and calls `draw_test_two_tiles(MARKS3, 70000, MARKS3, 0)` at the default cap: `draw_count = 65536`, `draw_dropped = 4464`, the last record at `DRAWBUF + 65535*52` equals source record 65535, row 0 is (0x4BF0, first 0, count 65536), and the bytes of DRAWTAB rows 1..63 (`+0x18 .. +0x600`) are unchanged from before the call; (f) overlap and negative `n`: `draw_test_two_tiles(draw_ptr, 10, MARKS3, 0)` and `(MARKS3, -1, MARKS3, 0)` return -1 with `draw_count` 0 and `draw_rows` 0, also when DG8a-e ran earlier on the same instance; and `draw_test_two_tiles` with `src0 = 0x80000000` (a negative i32) returns -1 |
| DG9 put path | `draw_test_put` called with (i) finite values: the 52 bytes at `draw_ptr` equal the referee's `Instance::pack_as` of the same values with rgba (255,255,255,255), tag, detail, flags, variant 0, `draw_count` 1, `draw_zeroed` 0; (ii) a NaN in `px`, +inf in `sy`: both fields 0.0, `draw_zeroed` 2, count 1, `draw_refusals` unchanged; (iii) the finite value `1e300` in `ax`: field 0.0, `draw_zeroed` 1 (the test is on the f32 after demotion); (iv) kind 0 and kind 11: return 0, `draw_count` 0, `draw_rows` 0. Runs against the ABI alone; D1's D11 cites DG9 and tests D1's own put path |

Scripts: each tier's own existing pin script, with a build and a pin of count, rows (all fields), `draw_dropped`, `draw_skipped`,
`draw_zeroed`, `draw_refusals` and digest after every call; S1 fine and coarse, S1P, S2 fine and coarse, S0, S1R, S3, S4. The states that
carry two or more records of one kind are S1 fine, S2 fine, S0 fine.

### 6a. The DG4 decoder (in `gatedraw.mjs`, node only: `ci-gates.sh:475` says no assembler is needed)

1. Section walk: magic and version, then sections `(id u8, size u32)`; take id 10 (code): `vec(body)`; each body is
   `size u32`, then `vec(local declaration: count u32, valtype u8)`, which the decoder skips BEFORE the first opcode (so a
   count byte 0x40 is never read as an opcode), then instructions until the body's `size` is consumed (no nesting counter).
2. Accepted opcodes, the explicit list the regime allows, and nothing else: `0x00` unreachable, `0x01` nop, `0x02` block,
   `0x03` loop, `0x04` if, `0x05` else, `0x0B` end, `0x0C` br, `0x0D` br_if, `0x0E` br_table, `0x0F` return, `0x10` call,
   `0x1A` drop, `0x1B` select, `0x20`-`0x24` local.get/set/tee, global.get/set, `0x28`-`0x3E` loads and stores, `0x3F`
   memory.size, `0x40` memory.grow, `0x41`-`0xBF` consts, comparisons, arithmetic and conversions. Every other byte at an
   opcode position (0x06-0x0A, 0x11 call_indirect, 0x12/0x13 return_call, 0x14-0x19, 0x1C-0x1F, 0x25-0x27, 0xC0-0xC4 sign
   extension, 0xD0-0xD2 reference types, every 0xFC/0xFD/0xFE prefix: bulk memory, SIMD, threads) FAILS the gate; an
   unknown opcode is never skipped.
3. Immediates by opcode: `0x02/0x03/0x04` a block type (`0x40`, a value type `0x7C-0x7F`, or an s33 type index; the
   decoder reads it as a block-type immediate so it is never confused with `memory.grow`); `0x0C/0x0D` label u32; `0x0E`
   `vec(label u32)` plus a default u32; `0x10` func index u32; `0x20`-`0x24` index u32; `0x28`-`0x3E` align u32 then
   offset u32; `0x3F` and `0x40` one memory-index byte which must be `0x00` (else fail); `0x41` signed LEB32; `0x42` signed
   LEB64; `0x43` 4 raw bytes; `0x44` 8 raw bytes; `0x45`-`0xBF` none.
4. Verdict: the gate fails on any opcode `0x40` and on any rejected byte. The decoder is itself proved by (a) a clean run over
   the built module, (b) a clean run over every committed `engine/kernel/kernel.wasm` of an earlier commit (the S1 build with
   its `br_table` included), (c) plant P4.

## 7. Plants (each edit compiles and is named by the gate it turns red)

| plant | edit | red | green |
|---|---|---|---|
| P1 | swap rows 0 and 1 in DRAWTAB after the build, S1 fine (Box row, Sphere row) | DG3, DG2 | DG1 |
| P2 | pass 3 copies 48 bytes (the last i32 load/store dropped), S1 fine | DG1, DG2 | DG3 |
| P3 | pass 3 fills each kind range from its end (unstable), S2 fine | DG1, DG2 | DG3 |
| P4 | `(drop (memory.grow (i32.const 1)))` in `$draw_begin` (compiles; MVP opcode) | DG4 (decoder, by construction) | the byteLength half stays green: min = max, grow returns -1 |
| P5 | tile id +1 in `w3_draw_build` | DG3, DG2 | DG1 |
| P6 | `$draw_admit` treats tagged records as untagged | DG8a, DG8d | DG1 at default cap |
| P7 | one row's `count` +1 | DG3, DG2 | DG1 |
| P8 | `$w3_write_instance` alpha `255` -> `254` (a native edit) | DG5, DG1, DG2 (S1 scripts) | DG3 |
| P9 | digest folds `tile` as 4 bytes | DG2 | DG1, DG3 |
| P10 | the second row's `first` +1 | DG3, DG2, DG7 | DG1 |
| P11 | (a host-script edit, not a module edit) skip `draw_build` after a frame | DG7 | DG1 |
| P12 | a count-0 row written | DG3, DG2 | DG1 |
| P13 | `g_draw_build` reads MARKS3 | DG1 on S2 scripts | DG5 |
| P14 | `(import "Math" "sin" ...)` in `b8_draw.wat` | DG6 | DG1, because the gate instantiates against a shim built from `WebAssembly.Module.imports(mod)` (the `gate1r.mjs:56` pattern) so the rest can run |
| P15 | the row's `pinned` byte written 0 on the holon row, S1 coarse | DG3 | DG1, DG2 |
| P16 | the row's `coarse` byte inverted, S1 coarse | DG3 | DG1, DG2 |
| P17 | the kind-skip test removed, then DG8b's poke (cell 26 lands in the unused scratch gap 0x58..0x80, so the record is counted into a cell nobody reads and copies over row 0) | DG8b, DG1 | DG3 |
| P18 | the cap taken per tile: `$draw_tile` resets `taken` | DG8d (count exceeds cap) | DG1 |
| P19 | the non-finite test removed from `$draw_put` | DG9 (ii) and (iii) | DG1 |
| P20 | `draw_set_cap` unclamped | DG8a (65537 accepted, returns 1) | DG1 |
| P21 | the non-finite test applied to the f64 BEFORE demotion | DG9 (iii) only (1e300) | DG9 (i), (ii) |
| P22 | `$draw_admit`'s cap test `<` replaced by `<=` (record 65536 would be written over DRAWTAB) | DG8e (row bytes change, count 65537), DG8a (count 5 at cap 4) | DG1 at default-cap scripts |
| P23 | `draw_test_two_tiles` overlap check removed | DG8f | DG8a-e |
| P24 | pass 1's restore of `$DRAW_DROPPED` removed | DG8a (`draw_dropped = 2(n - 4)`), DG8d, DG8e | DG1, DG2, DG3 |
| P25 | pass 1's restore of `$DRAW_SKIPPED` removed | DG8b (`draw_skipped` 2) | DG1, DG8a |
| P26 | the refusal path leaves `$DRAW_COUNT` and `$DRAW_ROWS` unset | DG8f after DG8a-e | DG8a-e |

## 8. Outcomes (per build call; exclusive by condition)

Let C = `draw_dropped`, K = `draw_skipped`, Z = `draw_zeroed` of the build (each zeroed at `$draw_begin`). Every source
record of a copy build falls in exactly one of: written, dropped by the cap, skipped for kind; so on the copy path
count + C + K = the source records, and on the put path count = records put and Z counts fields zeroed within them. The
eight cells of (C > 0, K > 0, Z > 0) are exhaustive and mutually exclusive, and each reads: rows = distinct (tile, kind,
pinned) present; digest as R5; if C > 0 and `cap` is below the tagged count the tagged records are dropped in source order,
otherwise every tagged record is present. Source records 0 is the cell (F, F, F) with count 0, rows 0, digest
0xcbf29ce484222325. `draw_refusals` is not part of any cell: it is the number of rejected `draw_set_cap` calls since
instantiation. Gate verdicts: DG1..DG9 all green and every plant red on its named gate: stake met. A named gate red: the
fragment is fixed and the script set re-run. A plant green: the gate or script is fixed and the plant re-run. DG5 red: the
edit to a native byte is removed. DG6 or DG4 red: the regime is restored first.

## 9. Decisions

DA1 resolved (lead): the ABI lands first at 0x1F10000, 550 pages; W1 rebases. DA2 `b8_draw.wat` (W1 fragments sort after, name
them `c0`/`c1`). DA3 resolved (R7). DA4 row cap 64, derived, resolved. DA5 resolved: kind 13 never in the kernel. DA6 closed:
shared `draw_*` plus one `<p>_draw_build` per tier. DA7 closed (section 3 table). DA8 closed: the cap is per build (R8).
DA9 closed (lead): two counters (R8); the test surface is two exports (section 2).

## 10. Review record: every FIX id of rounds 2 to 5 and where it is closed

| id | closed in | line (of the sixth draft; this file's line is 3 more) | how |
|---|---|---|---|
| F-N1 cap clamp | R8 | 76 | stores `n` in [1, 65536]; DG8a; P20 |
| F-N2 bad kind vs cap and T | R9 | 108 | skipped first, not in T, `draw_skipped`; DG8b; P17 |
| F-N3 cap per build, T across tiles | R8 `taken`, `$draw_admit` | 84 | `$DRAW_TAKEN`/`$DRAW_T`, `$draw_tagged`, direct writers; DG8d; P18 |
| F-N4 / R3-F7 / R4-F5 SPEC_D1 | SPEC_D1 (not yet frozen) | n/a | shared exports incl. `draw_dropped`; rows 4 at `t3 >= 1`, 2 at `t3 = 0`; tile coarse values; `d1_set_capd`; ABI section 3 D1 row |
| F-N5 outcomes and put path | section 8, DG9 | 315 | cells by condition; DG9 on `draw_test_put` |
| F-N6 / R3-F6 decoder | section 6a | 263 | local declarations, memory-index byte, explicit opcode list |
| F-N7 green columns | section 7 | 295 | P8; P14 |
| R3-F1 DG8d, D1 bypass, `$draw_tagged` | section 2 | 147 | `draw_test_two_tiles`; direct writers call `$draw_admit` |
| R3-F2 `$draw_begin` export | section 2 | 141 | internal; both test exports self-contained |
| R3-F3 `draw_test_put`, 1e300, P21 | section 2, DG9 | 143 | signature; DG9 (iii); P21 (line 308) |
| R3-F4 scratch | R11 | 127 | cnt/start/fill; zeroed by pass 1 |
| R3-F5 two counters | R8 | 104 | `draw_refusals` vs `draw_dropped` |
| R3-F8 passes, header | section 2 | 163 | passes 1, 2, 3 |
| R4-F1 `taken` defined once, T order | R8 | 84 | `$DRAW_TAKEN`, T decremented after the cap test |
| R4-F2 65536 boundary | R8, DG8e | 256 | DG8e; P22 (line 309) |
| R4-F3 two-tile hook overlap, negative n | section 2, DG8f | 147 | returns -1, overlap test; P23 (line 310) |
| R4-F4 DG8d sizes | DG8d | 256 | `n0 >= 3`, `n1 >= 2`, T = 2 |
| R5-F1 pass 1 leaves a trace | R8, pass 1 | 94 | save/restore of TAKEN, T, dropped, skipped (one copy of the rule, no `_quiet` variant); worked example (line 111); P24 (line 311) and P25 (line 312) |
| R5-F2 refusal path stale count; unsigned `src` | section 2, DG8f | 147 | count and rows set to 0 before -1; `i64.extend_i32_u`, `i64.gt_u`/`i64.lt_u`, signed `n`; P26 (line 313) |
