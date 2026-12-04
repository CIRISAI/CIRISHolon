# DRAW_ABI amendment 1 (for tier D1): the sentences that change

Source: `SPEC_D1.md` section 7 (FROZEN 2026-12-04). `DRAW_ABI.md` is NOT edited by this file; the amendment is committed alone, before D1's fragment, and applies the changes below to `DRAW_ABI.md`. Nothing frozen is
reinterpreted for an existing tier: every sentence changed here concerns D1 only, which `F-N4` marks "not yet frozen". Line numbers are of the `DRAW_ABI.md` in this tree (the spec's "lines 334-335" for the D1 row do not
match it: the D1 row of section 3 is line 190 and the F-N4 row is line 345; the sentences are quoted so the edit is by text).

## A1. R7 (lines 75-77)

Old:
> **R7 Tile ids** (u64 constants declared in each tier's spec, referee-checked; 0x4BF0 and 0x4BF1 are reserved for `draw_test_two_tiles`): S0 0x4B00; S1 and S1P 0x4B01; S2 0x4B02; S3 0x4B03; S4 0x4B04; S1R 0x4B05; W1 0x4B06; D1 walk 0x4B07 and braid 0x4B08; D2 0x4B09. The base has no meaning to the digest; only one choice must be made, and SPEC_D1 uses these ids.

New:
> **R7 Tile ids** (u64 constants declared in each tier's spec, referee-checked; 0x4BF0 and 0x4BF1 are reserved for `draw_test_two_tiles`): S0 0x4B00; S1 and S1P 0x4B01; S2 0x4B02; S3 0x4B03; S4 0x4B04; S1R 0x4B05; W1 0x4B06; D1 solid `0x52000100` and shell `0x52000101`, the ladder's own tile ids, so the kernel's digest equals the shipped Frame's digest over the same tiles; D2 0x4B09. The base has no meaning to the digest except for D1, whose ids are the ladder's; 0x4B07 and 0x4B08 are unused.

Why: the digest folds the tile id (R5). The shipped page's `Frame::digest` over scene 1's two world tiles folds `0x52000100` and `0x52000101`; with the ABI's own ids the kernel's digest could never equal the page's (DB1). The last clause of the old sentence ("SPEC_D1 uses these ids") would be false.

## A2. Section 3, the D1 row (line 190)

Old:
> | D1 | none (direct writer) | none | `draw_digest` | 0x4B07, 0x4B08 | 0x4B07: @136 `state3`; 0x4B08: constant 0 | SPEC_D1 |

New:
> | D1 | `$D1SOLID` 0x3800000, `$D1SHELL` 0x3830000 (records in emission order) | `$D1HEAD + 0x68` (solid), `$D1HEAD + 0x6C` (shell), `$D1HEAD` = 0x25B0000 | `draw_digest` | 0x52000100 (solid), 0x52000101 (shell) | constant 0 for both (A1's acuity decides coarse, not D1) | SPEC_D1: a copy tier in the manner of S2 (the passes partition by kind and apply R8); the two tiles are written by `d1_draw_build`; every row `pinned 0`, `coarse 0` |

Why: D1 is not a direct writer. It keeps the Rust scene's two tiles as native records (the same 52 bytes `Instance::pack_as` writes) and `$draw_tile` copies and partitions them. The old row's `state3` coarse word belongs to S1/S1P; D1's `tiles_in` reads no
acuity state, and a record of `detail 0` is packed identically fine or coarse.

## A3. Section 3, the sentence before the table and the table's footnote (lines 177-181 and 195-197)

Old (line 195-197): "Memory bases from `00_memory.wat:17, 35, 47, 56, 77, 85`. Native writers, native digests and pins are not edited. Per-tier coarse states: S0 Quads + holon; S1, S1P, S2, S1R holon only; S3 the one record; S4 per-atom bits."
New: the same sentence, with "D1 none (tile coarse constant 0, A1 decides)." appended to the list of per-tier coarse states, and "D1 `0x25B0000`, `0x3800000`" appended to the list of bases.
Why: completeness; the coarse states list must name every tier of the table.

## A4. Section 4, memory (after the paragraph ending "No overlap with any region (all below 0x1F10000).", and replacing the statement of the line)

Add (the section's prose has no table of the regions above the ABI's; this adds the D1 rows, as A1's landing added its own):

> **D1 region (SPEC_D1 section 1).** Above A1's end (`0x25B0000`, 603 pages), 297 pages to `0x3840000`; the line becomes `(memory (export "memory") 900 900)`.
>
> | global | address | size | what |
> |---|---|---|---|
> | `$D1HEAD` | `0x25B0000` | `0x10000` (`0x400` used) | header and tile settings |
> | `$D1CELLS_A` | `0x25C0000` | `0x800000` | walk buffer A |
> | `$D1CELLS_B` | `0x2DC0000` | `0x800000` | walk buffer B |
> | `$D1SECT0` | `0x35C0000` | `0x20000` | sections block 0 (1632 records used) |
> | `$D1SECT1` | `0x35E0000` | `0x20000` | sections block 1 |
> | `$D1RHO` | `0x3600000` | `0x200000` | the densities above zero, compacted |
> | `$D1SOLID` | `0x3800000` | `0x30000` | the solid tile's records (at most 3112 used) |
> | `$D1SHELL` | `0x3830000` | `0x10000` | the shell tile's records (at most 42) |

Why: the memory table must name every region and the one memory line. The hard-coded `603` sites (`00_memory.wat:6`, the gate and plant scripts, A1's AG8 `SPEC_A1.md:459`, `gateacu.mjs`) change with it; the WAT writer lists each (SPEC_D1 section 7, "Memory edit").

## A5. Section 10, the F-N4 row (line 345)

Old:
> | F-N4 / R3-F7 / R4-F5 SPEC_D1 | SPEC_D1 (not yet frozen) | n/a | shared exports incl. `draw_dropped`; rows 4 at `t3 >= 1`, 2 at `t3 = 0`; tile coarse values; `d1_set_capd`; ABI section 3 D1 row |

New:
> | F-N4 / R3-F7 / R4-F5 SPEC_D1 | SPEC_D1 (FROZEN 2026-12-04), section 5.6 | n/a | shared exports incl. `draw_dropped`; rows: solid Line (0 or 12), Box 1, Sphere `n_cloud_rows + 8 + 5 + 70`, Rod 216; shell Line `(0 or 1) + 40`, Box (0 or 1); tile coarse constant 0 for both; the cap is the shared `draw_set_cap` (no `d1_set_capd`); ABI section 3 D1 row (amended by A2) |

Why: the old text describes rows 4 at `t3 >= 1`, 2 at `t3 = 0` (the S1-state-word design) and a tier-private cap export; D1 as frozen has neither.

## A6. Not named by SPEC_D1 section 7: a sentence the amendment makes untrue (for the lead to rule on)

Line 24 (R-section preamble): "`$draw_put` is a SEVENTH writer, used only by new tiers (D1, W1) and by the two test hooks of section 2".
D1 as frozen is a copy tier (section 5.6, section 7: "D1 is a copy tier in the manner of S2"); it never calls `$draw_put`. Proposed new text: "used only by new tiers (W1) and by the two test hooks of section 2". Line 55 ("section 3 lists the
existing tiers, D1 and W1") stays true (the table lists D1). If the lead holds that SPEC_D1 section 7's list is closed, line 24 is left as written and noted in D1's results as a sentence that is now vacuous for D1.

**Ruling on A6 (lead, 2026-12-04, before D1's fragment is committed):** the proposed text is adopted. Line 24 reads "used only by new tiers (W1) and by the two test hooks of section 2". The sentence was written when D1 was planned as a direct writer; D1 as frozen copies its tiles and never calls `$draw_put`.

`DRAW_ABI.md` carries a one-line pointer to this file at its head; A1 to A6 are read as applied.
