# Blind review: SPEC_TS amendment 1 (draft), the `--ts` translator mode

Reviewed: `/home/emoore/CIRISHolon/.claude/drafts/ts_tier/SPEC_TS_AMEND1_DRAFT.md` (51 lines), against `wt-ts` at `d21e1c04`
(`kernel/ts-build`): `engine/kernel/SPEC_TS.md` sections 4, 8, 9, 10, 14; `engine/kernel/src/e0_two_sector.wat`;
`engine/crates/holon-gpu/s1x/translate.mjs` (sha256 `fd2de602…`, identical to `ef961e52`'s); `SPEC_S1X_AMEND2.md` (XR0, XR-P17,
XR-P18); `TS_RESULTS.md`. Nothing built or run. No `--ts` code exists yet in the worktree (grep of `holon-gpu`, `kernel/gpu`,
`kernel/gate_ts`): the amendment still binds before any step 8 code.

## What holds

- **The slot is exactly big enough, and that follows from the WAT.** The highest slot byte any TS function touches is B7's last:
  `0xFC0 + 0x40 = 0x1000` (`e0_two_sector.wat:208`, `:250`). `ts_column`'s `0x58 + 8 x 8 + 8 = 0xA0` stays inside the 256-byte
  header. Kind 3 uses `0x200` to `0x7FF` and kind 4 uses `0x800` to `0xDFF` (`:676-688`). There is no headroom. A kernel write past
  `0x1000` would land in the unused gap `0x20D1000` to `0x20DFFFF`; the device would raise the flag there, so TSG7 goes red. It
  can never match by accident.
- **The layout arithmetic is right.** `TS_OM`, `TS_SV` and `TS_H` sit at `0x20E0000`, `0x28E0000` and `0x30E0000`
  (`e0_two_sector.wat:17-19`), `0x800000` apart. `8 MAXF = 0x800000`. The range ends at `0x38E0000`, which is exactly
  `(memory 910)`'s end.
- **The run-time range test is the right design.** The exports pass `global.get $TS_OM` and the other two bases as plain
  parameters into `$ts_tab` (`:327`, `:856`). The translator's tags do not cross a call (parameters carry no tag), so a static
  row could not see them. `d = addr + offset - TS_OM` in uint32 wraps every address below `TS_OM` to a large value, so one
  unsigned compare, `d < 0x1800000`, is sound.
- **`$a_exp` touches only `EXP4`** (`97_atom4.wat`, all loads tagged through `$row`). `EXP4` sits at `0x1E34000`, outside both
  TS regions. Every other function TS reaches is its own (`ts_*`, `cm_*`, `m4_*`). None uses lane R's `HEADR`.
- **The opcodes are covered.** Every opcode in `e0_two_sector.wat` is in the translator's table, except `i64.store` and
  `i64.const`. Those two appear only in `ts_init` (`:784`).

## MUST-FIX

1. **(line 28, `e < len`) The guard refuses correct walks.** The translator evaluates both operands of `select` (translate.mjs
   line 11). The kernel reads `H` past `m` on two paths and discards the value:
   - `ts_walk_y`'s Sym width reads `H[k + 1]` at `k = m - 1`, so `H[m]`, on every Sym walk with `read = 1` (`e0_two_sector.wat:374-376`);
   - `ts_walkw` reads `H[k + jj]` for every set bit `jj <= 15`, up to `H[m + 14]` (`:474-476`).

   With `e < m`, the device raises the flag on every Sym read walk and on most word walks. A correct lane then turns TSG7 red.
   Frozen section 8 carries the same defect, and this amendment is the place to correct it.
   *Fix:* make the bound `e < len + R` with `R = 15`, derived and cited from `ts_walkw`'s `jj <= 15`, which covers `ts_walk_y`'s
   `+1`. Require each device table to be padded to `len + R` entries (the full `MAXF` per table already gives this when
   `len <= MAXF - R`). Move TSG0's guard lines to `e = m + R - 1` (must read) and `e = m + R` (must flag), and TP25 with them.
2. **(line 42, "`e = MAXF` sets the flag") That gate line is false on a correct row.** `e = (d mod 0x800000) / 8` is always
   below `MAXF`. `OM`'s `e = MAXF` is the address of `SV[0]`, and `SV`'s is `H[0]`. Both kernel and device read that entry
   legitimately, so the line goes red on a correct gate. Only `H`'s `e = MAXF` leaves the range: it fails the slot row's guard,
   and the kernel traps at `0x38E0000`.
   *Fix:* drop `e = MAXF` for `OM` and `SV` (or restate it as "reads the next table's entry 0, equal to the kernel"), and keep it
   for `H` as a slot-guard flag line.
3. **(line 31, line 42, "a store into the range is refused at translation / by the translator") The translator cannot do this.**
   The table test is made at run time. `TS_OM`, `TS_SV` and `TS_H` are not tagged, and a tag would not cross `$ts_tab`'s
   parameter anyway, so a store at a table address goes through row 1. There `e = addr - 0x20D0000 >= 0x10000` fails
   `e < 0x1000` and raises the flag at run time.
   *Fix:* state that stores go only through the slot row, that a store into the table range raises the flag at run time through
   the slot guard, and turn the TSG0 line into a run-time flag line.
4. **(lines 50-51, "TSG6's earlier-pin lines check that the translator's two existing outputs are unchanged") TSG6 does not
   check this.** TSG6's pins are kernel pins (`pins*.json`), not translator outputs. "Byte for byte" is untested as written.
   Lane R's certificate (XR0, XR0e, XR6) rests on `fd2de602…`'s output, so this claim carries that certificate.
   *Fix:* add a gate line, TSG0t. Run the translator at `ef961e52` (`fd2de602…`) and the amended translator on the same
   `kernel.wasm`: lane R's certified kernel and TS's `06805289…`. Cover every root list lane M (default) and lane R (`--slot`)
   use, and each existing plant flag (`XP26`, `XR-P17`, `XR-P18`, `XR-P20`). The `.cuh` files must be sha256-equal. Also check
   that `--ts` together with `--slot` is refused.
5. **(lines 3-5, "Nothing in steps 1 to 7 changes") It does not say what was already seen.**
   *Fix:* state it plainly:
   - the tip is `d21e1c04`;
   - steps 1 to 4 and 6 are certified; step 5 waits on TP20 (`TS_RESULTS.md:74-77`). The brief's "steps 3 to 6 green" overstates step 5;
   - `kernel.wasm` sha256 is `06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24`;
   - the translator is `fd2de602…` at `ef961e52`;
   - step 7's TSG8 harness exists only as untracked `kernel/tsg8.mjs` and `holon-kernel-ref/examples/tsg8_ref.rs`: say whether
     it has been run;
   - no `--ts` code, translation or device run exists;
   - it binds before step 8.
6. **(lines 44-46) Two guards have no plant.**
   - The `--ts` slot guard has none. TP15 is a store into the neighbour's slot; TP16 is the table guard. The likeliest real
     fault, reusing lane R's `SLOT_BYTES = 0x110000` in `--ts`, would pass both. *Fix:* add **TP26**, the `--ts` slot guard at
     `0x110000` (or dropped), which TSG0's slot lines at `0x1000` and `0x1000 + 8j` must convict.
   - The table alignment guard has none. *Fix:* add **TP27**, `d mod 8` dropped, which the misaligned table line must convict.
   - *Fix, for all of these:* name them as `--plant` values of the translator. XR-P17 is hard-wired to `x0_op` and `SLOT_BYTES`,
     so TS needs its own. Add every new plant to section 14's outcome (c) list ("TP14 to TP18") and to step 8's list.
7. **(line 29, `lens[table_index]`; line 30, `tb`) How `len` reaches the leaf, and how `table_index` is bounded, are not
   stated.** The draft lists one new hidden parameter (`tb`), but the guard also needs `len`. A `table_index` at or above the
   number of table sets reads `lens` and `tables` out of bounds. *Fix:* the hand-written launch checks `table_index < nsets`
   and `1 <= lens[table_index] <= MAXF` (otherwise it raises the flag), and passes `len` by value as a third hidden parameter
   after `tb`. Give `tb`'s units (doubles: `tb[t][e] = tables[(3 table_index + t) MAXF + e]`), and read `table_index` from the
   launch record, never from the slot, whose `0x58..0xA0` the kernel overwrites.

## SHOULD-FIX

8. **(lines 26, 41; the hidden pointer and the digests) A device result could match for the wrong reason.** If `tb` or `len`
   comes from the wrong table set (all walks on set 0, `walk_index` in place of `table_index`), the bits still match whenever
   the two table sets are equal or have equal `m`. *Fix:*
   - the two TSG0 table sets, and TSG7's, have distinct contents and distinct `m`;
   - the kernel mirror for each walk loads that walk's set;
   - each record names `table_index` and the sha256 of the set it was given;
   - add **TP28**, `tb` from `table_index 0`, which TSG0 (tables) must convict. The pointer value stays out of the digests;
     `table_index` and the set's digest go in.
9. **(line 30) Possible aliasing.** *Fix:*
   - `sl` and `tb` are separate allocations, and `tb` is `const double *`;
   - after every TSG0 and TSG7 launch, the device table buffer is read back and must hash the same as the upload, which shows
     no store reached it;
   - lane R's `TAB_EXP4` is a `__device__ const` object and cannot alias either.
10. **(lines 22, 26) The rows have no stated order, and the table row admits any width.** *Fix:* apply the rows in this order:
    tagged `EXP4` (static const row); else, for `f64.load` only, the run-time range test; else the slot row. An `i32.load` never
    takes the table row, so an `i32.load` at a table address raises the flag through the slot guard.
11. **(line 33) "TSG0e reads the same table lane R's XR0e read" does not make TSG0e a reread.** `--ts` changes every signature
    (hidden `tb`, `len`) and so the device code of `sx_a_exp`. Section 9's "TSG0e is that record, reread" needs the same
    translator output, and it will not be the same. *Fix:* TSG0e runs on the `--ts` output. Its `TAB_EXP4` array must be
    sha256-equal to the `--slot` output's.
12. **(lines 39-42) The probes are not named.** XR0's form is "a gate build adds exports and nothing else"
    (SPEC_S1X_AMEND2:192). *Fix:*
    - state that TSG0 runs on a separate gate build, and that the certified `06805289…` is unchanged;
    - list the forms it exercises: every constant `offset=` TS uses (f64 `0` to `0x140`, i32 `0` to `24`, `ts_column`'s `0x58`);
    - include a `$ts_tab` load through a parameter base and through a global literal;
    - include a `select`-guarded read-ahead at `e = m + R - 1`.
13. **(line 25) `ts_init` cannot be a device root.** Its `i64.store` is refused under the four admitted forms. *Fix:* name the
    device roots, and state that the host writes the header and `ts_init` is not translated.

## NOTE

14. **(line 28, `t < 3`) The `t < 3` guard is dead code** and no plant can convict it. Every address with `t >= 3` already fails
    `d < 0x1800000` and raises the flag through the slot guard. TSG0's "`t = 3`" line tests the slot guard, and should say so.
15. **(line 27) The kernel traps near `MAXF`.** `ts_frames` admits `m = MAXF`. A Sym read walk there reads `H[MAXF]` at
    `0x38E0000`, and a word walk with a high bit reads up to `H[MAXF + 14]`, both past the end of `(memory 910)`. The kernel
    traps; it does not refuse. The referee does not read there. No staked table comes near (the largest has `m = 691,200`), and
    a trap is not something this amendment introduces. This is for the lead's ruling: refuse `m > MAXF - 15` in `ts_frames`, or
    record the trap as the refuse script's expected line.
16. **(line 27) uint32 wrap.** `addr + offset` wraps in uint32, while WebAssembly's effective address is 33-bit and traps. The
    two differ only where the kernel itself traps. The range test should be written on the wrapped `addr + offset`, as lane R's
    row does.
17. **(line 9) Name the digest.** Give the translator's sha256 at `ef961e52` (`fd2de602948945213e74659224a26f29ae8f7a9732561d3e51bd6c8996759cbe`),
    and say the amended file is re-bound by its new digest at the step 8 commit (section 8).

## Verdict

**COMMIT AFTER FIXES.** The design is sound: the slot is exact at `0x1000`, the run-time range test is correct, and the row
order can be stated cleanly. Three MUST-FIX items would turn a correct lane red:
- the `e < m` guard refuses the `select` read-ahead (1);
- the `e = MAXF` line on `OM` and `SV` (2);
- the translation-time store refusal (3).

Three are missing gate and plant lines: the byte-for-byte check (4), the slot-width and alignment plants (6), and `len` and
`table_index` (7). The status block also does not yet say what was already seen (5). None needs a redesign. Make the fixes in
one pass, then freeze.
