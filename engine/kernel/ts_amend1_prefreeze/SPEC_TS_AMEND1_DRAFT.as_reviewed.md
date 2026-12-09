# SPEC_TS amendment 1 (draft, not frozen): TS's slot row and table row on the device

Status: draft, 2026-12-08, for the lead's ruling and one blind review before it is committed alone. SPEC_TS section 8 names this
amendment: "If that row does not cover a host-uploaded table guarded by a per-launch length array, TS's table row is added by an
amendment to this contract, committed alone, before step 8." Nothing in steps 1 to 7 changes.

## What was read, and why the base's rows do not cover TS

At `ef961e52` (`kernel/s1x-build`'s tip, merged into `kernel/ts-build` at `4eea9a21`), `crates/holon-gpu/s1x/translate.mjs --slot`
has two rows (SPEC_S1X amendment 2):
- **slot row:** any load or store becomes `sl[e]` with `e = addr + offset - HEADR` (`HEADR = 0x1FC0000`, a constant), guarded by
  `e < SLOT_BYTES = 0x110000` and alignment;
- **table row:** a load whose address is a named global (`EXP4`) plus integer arithmetic becomes an index into a `__device__ const`
  array filled from the built kernel's memory at translation time.

TS's slot is `$HEADTS = 0x20D0000` and `0x1000` bytes; TS's tables `OM`, `SV`, `H` are written by the host per walk set (up to
`MAXF = 2^20` frames each) and their length is the walk's `m`. Neither row covers them: the slot row's base and width are lane R's,
and a host-uploaded table guarded by a per-launch length array is not the const-array row.

## The rows added (a third mode of the translator, `--ts`; `--slot` and the default output stay byte for byte as they are)

1. **TS slot row.** In `--ts` mode a load or store whose address is not a table address (row 2) becomes `sl[e]`,
   `e = addr + offset - 0x20D0000` in uint32 arithmetic, guarded by `e < 0x1000` and alignment (8 for f64, 4 for i32); out of range
   or misaligned sets the thread's flag and returns. `sl` is the walk's slot, `slot_base + walk_index x 0x1000`, a hidden parameter
   passed down every call as in lane R's row. Forms: `f64.load`, `f64.store`, `i32.load`, `i32.store`; any other is refused.
2. **TS table row.** In `--ts` mode a load whose address lies in `[TS_OM, TS_H + 8 MAXF)` is read from the walk's table set. With
   `d = addr + offset - TS_OM` (uint32), `t = d / 0x800000` (0 `OM`, 1 `SV`, 2 `H`; the three regions are `0x800000` apart and
   `8 MAXF = 0x800000` long) and `e = (d mod 0x800000) / 8`: guarded by `t < 3`, `d mod 8 = 0` and `e < len`, where `len` is the
   walk's table set's `m`, read from the launch's per-table length array (`lens[table_index]`), never from the slot. It reads
   `tb[t][e]`, with `tb` the walk's table-set base (a second hidden parameter, `tables + table_index x 3 x MAXF`). A store into the
   range is refused at translation. The range test is made at run time on the address value, so `$ts_tab`'s `base + 8 k` is covered
   without tracking which parameter the base came from.
3. **EXP4** keeps lane R's const-array row unchanged (`$a_exp`'s table), so TSG0e reads the same table lane R's XR0e read.
4. No other instruction is admitted beyond SPEC_S1X section 5's table and lane R's integer rows; no `f64.min`, `f64.max`,
   `i32.popcnt` (none are in the fragment).

## Gates and plants this adds (TSG0's lines, as section 9 lists them, made concrete)

- TSG0 (slot): `2^22` loads and stores over the whole `0x1000` slot by the XR0 form (splitmix64 draws, first and last entries),
  every one equal to the host's mirror; the guard lines (offset `0x1000`, `0x1000 + 8j`, misaligned) each set the flag.
- TSG0 (tables): `2^22` loads over the three tables of two table sets (first and last entries, `e = m - 1`), equal to the host's;
  `e = m`, `e = MAXF`, a misaligned address and `t = 3` each set the flag; a store into the range is refused by the translator.
- Launch shapes: blocks 64, 256, 1024; grids 1, 127 and the largest; walks split over 1, 2 and 5 launches; twice.
- TP15 (a store into the next walk's slot) and TP16 (the table guard dropped) as section 10 names them, plus **TP25**: the table
  row reading `lens` from the slot's `m` in place of the launch's length array, which TSG0's `e = m` line on a table set whose
  slot `m` is larger must convict.

## What this does not change

The kernel, the referee, the pins, every bar, every step 1 to 7 record, and lane R's and lane M's translator output (`--slot` and
the default mode are byte-identical; TSG6's earlier-pin lines check that the translator's two existing outputs are unchanged).
