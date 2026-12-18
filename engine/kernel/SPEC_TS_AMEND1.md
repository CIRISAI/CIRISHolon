# SPEC_TS amendment 1: TS's slot row and table row on the device (the `--ts` translator mode)

Status: committed 2026-12-08 by the research lead's session. One blind review is applied in full (`COMMIT AFTER FIXES`; the reviewed text is kept as
`SPEC_TS_AMEND1_DRAFT.as_reviewed.md`). It is committed alone, after TS ruling 2 and before any step 8 code. SPEC_TS section 8
names this amendment: "If that row does not cover a host-uploaded table guarded by a per-launch length array, TS's table row is
added by an amendment to this contract, committed alone, before step 8."

## 0. What was already seen

- `kernel/ts-build`'s tip is `d21e1c04`. Steps 1, 2, 3, 4 and 6 are certified. Step 5 waits only on TP20, the referee plant that
  must turn TSG3 red; its run is in the scheduler (`TS_RESULTS.md`).
- The certified `kernel.wasm` has sha256 `06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24`.
- Step 7's TSG8 ran once on the capacity table (`cap_tau384`, `m = 691,200`), kind 0 ER, one thread, at load average 9:
  - the instrument's `sector_walk`: 16.95 ns per frame-step;
  - the kernel's `ts_sector`: 26.31 ns per frame-step.
  This is reported and decides nothing (the ruling of 2026-12-07). Its harness, `kernel/tsg8.mjs` and
  `holon-kernel-ref/examples/tsg8_ref.rs`, is uncommitted. It is committed with step 7.
- The translator is `crates/holon-gpu/s1x/translate.mjs`, sha256
  `fd2de602948945213e74659224a26f29ae8f7a9732561d3e51bd6c8996759cbe`, as at `ef961e52` (`kernel/s1x-build`'s tip, merged into
  `kernel/ts-build` at `4eea9a21`). No `--ts` code exists, no translation has been made and no device run has happened. At step
  8's commit the amended file is re-bound by its new digest.
- TS ruling 2 fixes the instrument's domain at `m <= MAXF - 15` and has the host refuse any table above it. This amendment relies
  on that.

## 1. Why the base's rows do not cover TS

At `ef961e52`, `translate.mjs --slot` has two rows (SPEC_S1X amendment 2):
- **the slot row:** a load or store becomes `sl[e]`, with `e = addr + offset - HEADR`. `HEADR = 0x1FC0000` is a constant. The
  row is guarded by `e < SLOT_BYTES = 0x110000` and by alignment.
- **the table row:** a load whose address is a tagged named global (`EXP4`) plus integer arithmetic indexes a `__device__ const`
  array, filled from the built kernel's memory when the file is translated.

TS's slot is `$HEADTS = 0x20D0000`, and its last byte is at `0x1000`: B7's end, `0xFC0 + 0x40`. TS's tables `OM`, `SV` and `H`
are written by the host for each table set. Each holds up to `MAXF = 2^20` entries, and the walk's `m` is its length. The exports
pass the tables' bases to `$ts_tab` as plain parameters, and a translator tag does not cross a call. Neither row covers TS.

## 2. The read-ahead, and frozen section 8's guard (superseded here)

The translator evaluates both operands of a `select` (`translate.mjs` line 11). The kernel reads `H` past `m` in two places and
discards the value:
- `ts_walk_y`'s Sym width reads `H[m]`;
- `ts_walkw` reads up to `H[m + 14]`, one entry for each set bit `jj <= 15`.

Frozen section 8 says the guard "compares `e` with that table's `m`". With `e < m`, the device would raise the flag on every Sym
read walk and on most word walks. A correct lane would then turn TSG7 red. **This amendment supersedes that sentence:** the table
guard is `e < len + R`, where `R = 15`. `R` comes from `ts_walkw`'s `jj <= 15`, which covers `ts_walk_y`'s `+1`. Each device
table set is allocated `3 x MAXF` doubles. Under ruling 2 (`len <= MAXF - 15`), every entry up to `len + R - 1` lies inside the
set. The values read there are discarded by the `select`, so what those entries hold reaches no result, on the kernel or the
device. The host zeroes them on the device; the kernel's memory can hold an earlier, larger table's entries there.

## 3. The rows of `--ts` (a third mode; `--slot` and the default output stay byte for byte as they are)

`--ts` is refused together with `--slot`. Each load or store is classified in this order:

1. **Tagged `EXP4`.** Lane R's static const-array row, unchanged. `$a_exp` reads only `EXP4`, at `0x1E34000`, outside both TS
   regions.
2. **`f64.load` only: the TS table row, tested at run time.** All arithmetic is uint32 on the wrapped `addr + offset`, as in lane
   R's row:
   - `d = addr + offset - 0x20E0000`;
   - if `d < 0x1800000`, the load takes this row: `t = d >> 23` (0 `OM`, 1 `SV`, 2 `H`), `e = (d & 0x7FFFFF) >> 3`;
   - it is guarded by `d & 7 == 0` and `e < len + 15`;
   - it reads `tb[t * MAXF + e]`, where `tb` is the walk's table set, `const double *` (in doubles: `tables + 3 x table_index x
     MAXF`).
   An address below `0x20E0000` wraps to a large `d`, and an address at or above `0x38E0000` gives `d >= 0x1800000`. Both fall to
   row 3. No separate `t < 3` test is made, because it could never fire.
3. **The TS slot row.** Every other load or store: `f64.load`, `f64.store`, `i32.load` and `i32.store`, with any other form
   refused at translation. It becomes `sl[e]`, with `e = addr + offset - 0x20D0000` in uint32, guarded by `e < 0x1000` and by
   alignment (8 for f64, 4 for i32). Out of range or misaligned sets the thread's flag and returns. So these all raise the flag
   at run time through this guard:
   - a store at a table address;
   - an `i32.load` at a table address;
   - `H`'s entry `MAXF`, at `0x38E0000`.

**Hidden parameters**, in this order after `fl`:
- `sl`, the walk's slot (`slot_base + walk_index x 0x1000`);
- `tb` (`const double *`);
- `len` (`uint32_t`, by value).
All three are passed down every call. `sl` and `tb` are separate allocations. Lane R's `TAB_EXP4` is a `__device__ const` object,
so it can alias neither.

**The launch** is written by hand. Each walk's launch record holds:
- a `table_index`;
- `p`, `kappa` and `t_odd`;
- the kind;
- the export and its arguments.
The launch checks `table_index < nsets` and `1 <= lens[table_index] <= MAXF - 15`. If either fails, it raises the walk's flag and
runs nothing. It reads `table_index` from the launch record, never from the slot: the kernel overwrites the slot's `0x58` to
`0xA0`. It writes the header fields the kernel's `ts_frames` and `ts_params` would write. Then it calls the export's walk with
`sl`, `tb` and `len = lens[table_index]`.

**The device roots** are the walks the exports call:
- `ts_walk_y` (through `ts_walk`), `ts_walk16`, `ts_walkw` and `ts_walkd`, with their leaves;
- `ts_out_y` and `ts_out_zero`.
`ts_init` is not translated; its `i64.store` is outside the admitted forms. The host writes the header, and a refusal is the
host's and the launch's, as section 5 states it.

**No other instruction is admitted** beyond SPEC_S1X section 5's table and lane R's integer rows. There is no `f64.min`,
`f64.max` or `i32.popcnt`; none of them is in the fragment.

## 4. Gates added

- **TSG0t, the translator before and after.** Two translators run on the same two `kernel.wasm` files: the one at `ef961e52`
  (`fd2de602…`) and the amended one. The files are lane R's certified kernel and TS's `06805289…`. The runs cover every root
  list lane M (default mode) and lane R (`--slot`) use, and each existing `--plant` value (`XP26`, `XR-P17`, `XR-P18`,
  `XR-P20`). Every `.cuh` must be sha256-equal. `--ts` together with `--slot` must be refused.
- **TSG0 runs on a separate gate build.** It adds exports and nothing else, in XR0's form, and the certified `06805289…` is
  unchanged.
  - Its probes exercise:
    - every constant `offset=` TS uses (f64 `0` to `0x140`; i32 `0` to `24`; `ts_column`'s `0x58`);
    - a `$ts_tab` load through a parameter base and one through a global literal;
    - a `select`-guarded read-ahead at `e = len + 14`.
  - Slot: `2^22` loads and stores over the whole `0x1000`, first and last entries included, each equal to the host's mirror.
    The guard lines `e = 0x1000`, `0x1000 + 8j` and a misaligned `e` each set the flag.
  - Tables:
    - Two table sets of distinct contents and distinct `m`. `2^22` loads over their three tables, first entries and
      `e = len + 14` included, each equal to the kernel's mirror of that walk's own set (the probes write the same entries past `len`, zero, on both).
    - Flag lines that must set the flag:
      - `e = len + 15`;
      - a misaligned table address;
      - `H`'s `e = MAXF` (`0x38E0000`, through the slot guard);
      - a store into each table (through the slot guard);
      - an `i32.load` at a table address.
    - `OM`'s and `SV`'s `e = MAXF` read the next table's entry 0. Each is a must-equal line against the kernel, not a flag line.
  - Each record names its `table_index` and the sha256 of the set it was given. The pointer value stays out of the digests.
  - After every TSG0 and TSG7 launch, the device's table buffer is read back. Its sha256 must equal the upload's.
  - Launch shapes: blocks of 64, 256 and 1024; grids of 1, 127 and the largest; walks split over 1, 2 and 5 launches; each run
    twice.
- **TSG0e** runs on the `--ts` output: `--ts` changes every signature, and so `$a_exp`'s device code. Its `TAB_EXP4` array must
  be sha256-equal to the `--slot` output's. Lane R's XR0e is not reread as TSG0e.
- **TSG7's table sets** have distinct contents and distinct `m`, and each record carries `table_index` and the set's sha256.

## 5. Plants added (translator `--plant` values, or launch edits as named)

| # | plant | must turn red |
|---|---|---|
| TP25 | the table guard reads `len` from the slot's `m` in place of the launch's length array; the set's slot `m` is written larger than its `len` | TSG0 (tables), the `e = len + 15` line |
| TP26 | `--ts`'s slot guard at `0x110000` (lane R's width) in place of `0x1000` | TSG0 (slot), the `0x1000` and `0x1000 + 8j` lines |
| TP27 | the table row's `d & 7 == 0` test dropped | TSG0 (tables), the misaligned line |
| TP28 | `tb` from `table_index 0` for every walk (the launch) | TSG0 (tables), on the second set |

TP15 (a store into the next walk's slot) and TP16 (the table guard dropped) stand as section 10 names them. They are made as
`--plant` values of `--ts`, not by XR-P17's hard-wired form. Section 14's outcome (c) list becomes "TP14 to TP18 and TP25 to
TP28", and step 8's list gains TSG0t, TP25, TP26, TP27 and TP28.

## 6. What this does not change

It does not change:
- the kernel, the referee or the pins;
- any bar;
- any record of steps 1 to 7;
- lane R's and lane M's translator output, which TSG0t checks.
Frozen section 8's "compares `e` with that table's `m`" is superseded by section 2 above. Nothing else in section 8 changes.
