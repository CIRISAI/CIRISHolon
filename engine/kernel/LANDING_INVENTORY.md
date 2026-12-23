# Landing the kernel tiers and the instruments (tower item B6), 2026-12-13

The integration branch is `land/tiers-b6`, cut from `origin/main` at `3d6f7991`. This file was written before any
merge, from `git fetch origin` at that point. The outcome of each merge is filled in below as the branch joins.

## 1. What main holds

- `kernel.wasm`, built from `src/`, 500 pages: S0, S1, S2, S3, S4, S1R, S1P, L1 and HAND-1. HAND-1 is on page 499
  (`$HEADH1 = 0x1F30000`, kept in `d0_hand1.wat`). Pages 497 and 498 are left free for L2 (`SPEC_HAND1` section 2).
- Main's committed `kernel.wasm` (`3694277f`) is HAND-1 at stage A. Main's `src/` builds to `519ce282`, which is
  HAND-1 with stage A2. That build is committed separately as `kernel_read.wasm` (`pins_hand1_read.sha256`). Any
  rebuild of `kernel.wasm` from `src/` therefore carries stage A2.
- Separate modules, each with its own sources and pins: `kernel_copies.wasm` (COPIES), `kernel_ladder.wasm`
  (LADDER), `kernel_read.wasm` (HAND-1 A2).
- The gates on main as found (the baseline, with every pin writer run first):
  - Green: `gate.mjs`, `gate2.mjs`, `gate3.mjs`, `gate3n.mjs`, `gate4.mjs`, `gate1r.mjs`, `gatel1.mjs --no-speed`
    and `gate_hand1.mjs`. `sha256sum -c` passes for `pins3n`, `pins_hand1`, `pins_hand1_read`, `pins_copies` and
    `pins_ladder`.
  - In their recorded state:
    - `gate3p` exits 1 on Q5, the coarse law owed.
    - `gate_copies` has G-C7 red, a speed gate.
    - `gate_ladder` has G-L6c red, its result file is not built.
    - `gate_hand1_read` has A2G1 red on the committed `kernel.wasm`, which lacks the A2 exports.
    - The `kernel.wasm` line is stale in `pins.sha256`, `pins1r`, `pins2`, `pins3`, `pins3p`, `pins4` and `pinsl1`.
      Each of these files' pin lines pass.

## 2. The page map, and the one collision

The tiers place themselves with one rule. Each takes the pages above the last joined tier. `SPEC_WC` section 4 adds:
"whichever tier is joined second rebases above the first". The layout on the branches, in pages:

| tier | base | pages | where |
|---|---|---|---|
| S5a | `$CONST5 = 0x1E60000` | 486 to 488 | `kernel_s5.wasm`, its own module from `src_s5/` (the S0 to S4 kernel at `65e35171`, memory `489 489`); `SPEC_S5.md` §2 and Amendment 2 item 1 |
| L2 | `$HEADL2 = 0x1F10000` | 497 to 498 | `kernel/l2-build` |
| HAND-1 | `$HEADH1 = 0x1F30000` | 499 | main |
| S1X lane M | `$HEADX = 0x1F30000` | 499 to 507 | `kernel/s1x-build` and every branch built on it |
| S1X lane R | `$HEADR = 0x1FC0000` | 508 to 524 | the same |
| TS | `$HEADTS = 0x20D0000` | 525 to 909 | `kernel/ts-build`, `kernel/ripples-lanes` and on |
| lanes C, D | `$HEADC = 0x38E0000`, `$HEADD = 0x3AE0000` | 910 to 949 | `kernel/ripples-lanes` and on |
| lane GW | `$HEADGW = 0x4360000` | 1078 to 1205 | `kernel/goldworm` |
| lane W | `$HEADW = 0x4B60000` | 1206 to 1783 | `kernel/lane-w` and on |
| B2X | page 1784 | 1784 | `kernel/b2x` |
| WC | `$HEADWC = 0x1F30000` | 499 to 508 | `kernel/wc-build` and on |

S5a's three pages are in a module of its own, which joins by digest: in `kernel.wasm` S1R's header is at
`0x1E90000`, page 489, directly above them, and `kernel.wasm` holds nothing in `[0x1E60000, 0x1E90000)`.
The S1X family stacks without overlap, and L2 sits below it. Page 499 is claimed three times: by HAND-1 on main,
by S1X lane M and by WC. No branch has joined any two of the three. A textual merge of `00_memory.wat` would put two
tiers on the same bytes (WAT_STYLE rule A2). Removing the overlap moves the base constants of a certified fragment.
For S1X that is six fragments, about twenty host and gate scripts, and the `holon-gpu` s1x translator and `.cu`
files. For WC it is 85 addresses hard-coded in `c0_words.wat`. Either is a change to what a certified file
computes, so each such branch stops here. The ruling is the research lead's. The routes put to the lead:

- (a) Rebase S1X and WC above page 500, then rerun their host bit gates on the joined kernel.
- (b) Land the lanes kernel and WC byte-identical, each as its own digest-pinned module, as COPIES, LADDER and H5
  are.
- (c) Move HAND-1, one self-contained page whose certificate on main is host-side only, above the lanes' top page
  by a `SPEC_HAND1` amendment. Then join the S1X family with no fragment touched, and land WC as its own module.

## 3. The branches

Each line gives: what the branch carries; its contract and certification records; what it touches outside
`engine/kernel/`; commits ahead of main and behind it. "In" means contained in.

### Kernel tiers

- `kernel/l2-wasm-gates` (20 ahead, 878 behind, `874e23fd`): the L2 WebAssembly gates. In `kernel/l2-build`.
- `kernel/l2-build` (35 ahead, 878 behind, `676ec4e1`): **tier L2**, the band price on the beat, with amendment 3,
  the joint point rule.
  - Records: `SPEC_L2.md` (on main), rulings R1 to R6, R7, amendments 1 to 3, `L2_RESULTS.md` (every bit gate green,
    every plant but LP13 caught), `L2GPU_NATIVE_RESULTS.md` (the device), `L2J_RESULTS.md` (amendment 3, outcome
    (g), `676ec4e1`).
  - Certified.
  - Outside `engine/kernel/`: `holon-kernel-ref` (`beat2.rs`, `pinl2`, `gatel2_ref`, `gatel2j_ref`, `pf1_instrument/`).
- `hand1/kernel-lane` (122 ahead, 294 behind, `f6db6910`): `kernel/l2-build`, then PRICE-FORM-2's stake, amendments
  and grid cells, then HAND-1 stages A and B (fragment, referee, driver, the native GPU point).
  - Main's HAND-1 (`a16d6d74` with stage A2) is the later version and supersedes its stage A. Against main it has
    nine add/add conflicts in HAND-1's files (`d0_hand1.wat`, `hand1.rs`, `pin_hand1.rs`, `hand1_drive.mjs`,
    `pins_hand1.sha256`).
  - The rest is PRICE-FORM-2, held.
  - Its L2 part is `kernel/l2-build`. Its native HAND-1 point (`gpu/hand1_gpu.cu`) also travels on
    `hand1/h5-light-gpu`.
- `unify/price-form2-reviewed` (2 ahead, `c71748fd`) and `unify/price-form2-run` (120 ahead, 789 behind,
  `2aab315d`): PRICE-FORM-2's stake and grid on L2's joint rule. Held, stopped by its STOP file. Contains
  `kernel/l2-build`.
- `kernel/s1x-build` (43 ahead, 877 behind, `d1b1b4e9`): **S1X lanes M and R**.
  - Records: `SPEC_S1X.md` (on main), amendments 1 to 6, `S1X_RESULTS.md`.
  - Lane M is outcome (b), certified with the device, speed owed.
  - Lane R is outcome (a), certified with the device (`7123266b`). Its amendment 5 is (a) (`a6237fef`), and so is
    amendment 6 (`dc3ee788`, kernel `c2e47b50`). Amendment 6 is on this branch only, among the lanes.
  - Outside `engine/kernel/`: `holon-gpu` (s1x), `holon-kernel-ref`, `holon-closure`, `Cargo.toml`, `Cargo.lock`.
  - Stopped: page 499.
- `kernel/s1x-br3` (48 ahead, `800db5c0`): `kernel/s1x-build` plus BR3's referee stage (`br3ref.rs`, campaign 131,
  with MIRROR-1's mirror stage). Stopped with S1X.
- `kernel/ts-build` (57 ahead, 877 behind, `96f04637`): **tier TS**, the two-sector walk.
  - Records: `SPEC_TS.md`, amendment 1, `TS_RESULTS.md`.
  - Steps 1 to 6 are certified, step 5 at `ee61d1bd`. Step 8, the device, is in progress (`64ac624b`: TSG0, TSG0e
    green, TP14 caught).
  - Its rows are read on kernel `06805289`, and step 5 and step 8 are on this branch only.
  - Stopped: page 499.
- `kernel/ripples-lanes` (71 ahead, 599 behind, `4978dce7`): **lanes C and D** (`SPEC_S1X_AMEND7`). Certified with
  the device, outcome (a) (`4978dce7`, `ripples_runs/LANES_LOG.md`). Contains most of `s1x-build` (41 of 43) and of
  `ts-build` (48 of 57). Stopped: page 499.
- `kernel/lane-w` (100 ahead, 599 behind, `95270a45`): **lane W** (`SPEC_S1X_AMEND8`). Certified with the device,
  letter (a) (kernel `488faa8a`; RANK-JOIN-1 read at `95270a45`). Contains `kernel/ripples-lanes`. Stopped: page 499.
- `kernel/b2x` (84 ahead, 409 behind, `487de2db`): the B2X extension on page 1784. Records: `SPEC_B2X.md` (on main),
  amendment 1, `conformance/omega/B2X_RESULTS.md` (read). Contains `kernel/ripples-lanes`. Stopped: page 499.
- `kernel/goldworm` (82 ahead, 596 behind, `ee8e3fba`): lane GW. Step 3 is joined at 1206 pages, with GW1, GW3, GW4,
  GW5 and GW-SM exact (`GOLDWORM_LANE_LOG.md`). It has no letter. Contains `kernel/ripples-lanes`. Stopped: page 499.
- `kernel/wc-build` (23 ahead, 795 behind, `1fb73fe3`): **tier WC**, the sixteen words with the pump and the rent.
  - Records: `SPEC_WC.md` (on main), amendments 1 to 3, `WC_RESULTS.md`, `WC_A1_RESULTS.md`, `WC_A2_RESULTS.md`.
  - Certified with the lane, (a). Amendment 2 is (a) on kernel `6fe2bdea`.
  - Outside `engine/kernel/`: `holon-gpu`, `holon-kernel-ref`, `holon-closure`.
  - Stopped: page 499.
- `kernel/final-spike` (63 ahead, 264 behind, `7d525017`): the engineering spike of 2026-12-13 and three surveys,
  `conformance/kernel_spike/`, read only, on the hand branches' base. Its kernel files are those of
  `hand1/drive-amend2`.

### Instruments whose records are on main

- `hand1/drive-amend2` (65 ahead, `05fb2f63`): HAND-1's drivers 2 to 5 and HAND-5's integrand on its own module
  `kernel_h5.wasm` (`h5/`). Records: `SPEC_HAND5*.md`, `SPEC_HAND1_DRIVE_AMEND7` to `9`, `hand5_runs/`, the
  records on main by `d6e7ed65`. In `hand1/h5-light-gpu`.
- `hand1/h5-light-gpu` (103 ahead, 264 behind, `3710a0ef`): HAND-5's light side on the card.
  - Carries `gpu/hand5_*.cu`, `gpu/hand1_gpu.cu`, the batched driver and the line runner.
  - Records: `SPEC_HAND5_GPU`, amendment 1, `HAND5_GPU_LOG.md`. G-DWg passes.
  - Outside `engine/kernel/`: `holon-kernel-ref` (`hand5.rs`; `hand1.rs` gains `pub` on three functions, no
    change to what they compute), `holon-unify` (`hand5.rs`, readers).
  - Its Lean files are those on main.
- `hand1/h5-electron` (78 ahead, `b26c5e19`): HAND-5's electron side on its own module `kernel_h5e.wasm` (`h5e/`).
  Records: `SPEC_HAND5_ELECTRON`, amendments 1 and 2. 8,303 pins bit for bit, every referee gate green and every plant
  caught. Live: its device read is running.
- `unify/half1` (9 ahead, 200 behind, `c0f1957f`): HALF-1's instrument (`holon-unify/examples/half1.rs`). Its
  results are on main (`HALF1_RESULTS.md`).
- `omega/array-drive1-run` (58 ahead, 399 behind, `519e7788`): ARRAY-DRIVE-1's chip instrument (`holon-gpu`, 26
  files).
  - Records on main (`d86d782c`, corrected and extended before landing).
  - Its ten conflicts are records and scripts that main rewrote: scratch paths replaced by variables for the CI
    rule, and `PUMP_FIRST.md` and the line census rewritten after review.

### Instruments on a stopped tier

Each of these carries `kernel/lane-w`, `kernel/wc-build` or `kernel/s1x-br3` and stops with it.

- `omega/first-heat3-run` (`a231b57c`): FIRST-HEAT-3, arm B3's tensor fragment `f0_tensorx.wat`.
- `omega/first-fill1-run` (`24dd1913`): FIRST-FILL-1, on FIRST-HEAT-3.
- `omega/dl2-wash1-run` (`9eadf1ef`): DL2-WASH-1's lane W2 fork, before code, on FIRST-FILL-1.
- `unify/third-join1` (`47860e8f`): in `unify/third-join1-amend4` and `unify/join-rate1-run`.
- `unify/third-join1-amend4` (`40e06dcf`): THIRD-JOIN-1 amendment 4, results on main.
- `unify/join-rate1-run` (`33bc71d7`): JOIN-RATE-1, results on main.
- `unify/rank-ratio1-run` (`433051b9`): RANK-RATIO-1's read, on `s1x-br3`.
- `omega/one-read1-hosts` (`6195389b`): ONE-READ-1's hosts, results on main.
- `omega/one-read1-run` (`07481964`): ONE-READ-1's referee and the WC host.
- `unify/word-cost4` (`d262e130`): WORD-COST-4, results on main, on WC.
- `omega/ripples-reads` (`976ff8db`): RIPPLES-1 and -2, held by the lead's word.

### Other branches with `engine/` commits not on main

- `hand1/hand6-stake` (`3661f1a1`): HAND-6's stake draft. Not frozen, and not an instrument.
- `lean/no-log-at-one` (`65061e1a`): superseded. `NoLogAtOne.lean` is on main, and its record conflicts add/add with
  main's.
- `unify/cell-beat1` (`a227ff30`): CELL-BEAT-1 to -3 on their own modules (`kernel_cell*.wasm`).
  - CELL-BEAT-3 is running.
  - Its records are not on main.
  - Its conflicts include the score lines of `GAPS_18.md` (13.5 of 18 against main's 14).
- `unify/mixing-higgs` (`a1a5155e`): HIGGS-1, frozen, instrument and gates, no read. Its stake is not on main.
  MIXING-MIRROR is on main.
- `omega/drift2-run-fix`: on main.
- `omega/drift2-amend`, `omega/drift2-line`, `omega/drift2-slab`: earlier arms' records. Superseded by
  `omega/drift2-run`.
- `kernel/d1`, `kernel/draw-abi`, `bandprice/dial1`, `wip/read1-instrument`: work in progress of 2026-12-04, in
  their bank refs.
- `harden/ledger-omega`, `harden/ledger-scene`: the claims ledger. Not a kernel tier or an instrument.
- `land/draw-surface-2026-12-08`, `ladder/one-speed-landscape`: the drawing engine and the ladder.
- The 40 branches of 2026-11-30 and earlier, with `scaffold/s5` and `lorentz/3c` of 2026-12-02 and 2026-12-03:
  legacy, 1,082 to 3,385 behind, out of B6's scope. In all, 87 `origin` branches have `engine/` commits not on
  main; every one is also on the `codeberg` mirror.

## 4. The merge order

1. `kernel/l2-build`: L2 and the joint rule. It is the only certified tier that is clear of page 499.
2. `hand1/h5-light-gpu`, which contains `hand1/drive-amend2`.
3. `hand1/h5-electron`.
4. `kernel/final-spike`.
5. `unify/half1`.
6. `omega/array-drive1-run`.

Not merged:
- every branch of section 3 marked stopped, held or superseded;
- the S1X family, WC and the instruments on them, until the page-499 ruling. Once the ruling is in, the order is
  `kernel/s1x-build`, `kernel/ts-build`, `kernel/lane-w`, `kernel/b2x` and `kernel/goldworm`, then WC, then the
  instruments. Among themselves, `lane-w` against `s1x-build` conflicts in one file (`S1X_RESULTS.md`), `lane-w`
  against `ts-build` in one (`holon-gpu/s1x/translate.mjs`), and `s1x-build` against `ts-build` in one
  (`kernel.wasm`).

## 5. Outcome, 2026-12-14

Every certified tier but B2X and GoldWorm is on `land/tiers-b6`. One module, `kernel.wasm` (`9c0fd57e`, 1786 pages),
holds S0 to L1, L2, HAND-1, S1X lanes M and R, TS, and lanes C, D and W. Every S1X, TS, C, D and W fragment equals its
certified branch's byte for byte. WC lands beside it as its own module, `kernel_wc.wasm`, byte-identical to its
certificate. HAND-5's two forks and HAND-1's A2 build keep their bytes.

### Per module: the certificate, its named digest, the landed digest

| module | certificate | named digest | landed | equal |
|---|---|---|---|---|
| L2, with the joint rule | `L2_RESULTS.md`; `L2J_RESULTS.md` (outcome (g)) | `1a79f322`; `f48c20f7` | in `kernel.wasm` `9c0fd57e` | joined; both kept in `certified/` |
| HAND-1 (stage A; A2) | `pins_hand1.sha256`; `pins_hand1_read.sha256` | `3694277f`; `519ce282` | in `kernel.wasm`, moved to page 1785 | joined; both kept in `certified/`; `519ce282` rebuilds from `src_fork499/` |
| S1X lane M | `S1X_RESULTS.md`, outcome (b) | `00eb556f`, `240c722d`, `36f539a7`, `b083eb50` | in `kernel.wasm` | joined; fragments `d0` to `d5` byte-identical; kept in `certified/` |
| S1X lane R, amendments 5 and 6 | `S1X_RESULTS.md`, (a); `ONE_READ1_AMEND5.md` | `7a6214de`; `c2e47b50` | in `kernel.wasm` | joined; kept in `certified/` |
| TS | `TS_RESULTS.md`; `ONE_READ1_RESULTS.md`, letter (c) | `06805289` | in `kernel.wasm` | joined; `e0_two_sector.wat` byte-identical; kept in `certified/` |
| lanes C and D | `S1X_RESULTS.md` amendment 7, (a) | `60a46681` | in `kernel.wasm` | joined; `d6`, `d7` byte-identical; kept in `certified/` |
| lane W | `S1X_RESULTS.md` amendment 8, (a); `LANE_W_LOG.md` | `488faa8a`; `b135185d` | in `kernel.wasm` | joined; `d8`, `01_splitmix` byte-identical; kept in `certified/` |
| WC, amendment 2's letter | `WC_A2_RESULTS.md`, `pinswc*.sha256` | `6fe2bdea` | `kernel_wc.wasm` `6fe2bdea` | yes, byte for byte (`cmp`) |
| WC, amendment 1's letter | `WC_A1_RESULTS.md`, `ONE_READ1_AMEND5.md` | `539bbb3a` | kept in `certified/` | yes |
| HAND-5 (light) | `pins_hand5.sha256` | `3cb5be4c` | `kernel_h5.wasm`, rebuilt from `src_fork499/` | yes |
| HAND-5 (electron) | `pins_h5e.sha256` | `fce15ab3` | `kernel_h5e.wasm`, rebuilt from `src_fork499/` | yes |

`engine/kernel/certified/` holds 21 certified kernels by sha256, with `MANIFEST.md` naming the records that cite
each and `SHA256SUMS`. The `kernel.wasm` lines of `pinsx`, `pinsra`, `pinsrk` and the earlier tiers' digest files
name the certified kernels. Those kernels are in `certified/`; every other line of those files checks.

### The joins, in order, with their checks

1. **`kernel/l2-build`** (`32f0a47c`).
   - Pins regenerate byte for byte; `holon-kernel-ref`'s tests pass.
   - Gates green: L2G1, LJ1, LJ2a, LJ5, LJ3b and LJ6.
   - `plantsl2.sh`: 8 of 9 caught. LP4 is NOT APPLIED; its `sed` names a line that moved at amendment 3, and the
     file is byte-identical to the branch head's.
   - `plantsl2j.sh`: 10 of 10 caught. `gatel2_record.mjs kernel` is green.
2. **`hand1/h5-light-gpu`, `hand1/h5-electron`, `kernel/final-spike`, `unify/half1`, `omega/array-drive1-run`**
   (`4f25a2b9`).
   - Fixes: one duplicate `pub mod beat2;` removed (both joins declared it). `build_h5.sh` and `build_h5e.sh` now
     build from `src_fork499/`.
   - Green: `pin_hand5` and `pin_h5e` byte-identical; `gate_hand5`, its plants and `plants_hand5.sh`; `gate_h5e`;
     `half1 gates`; the `holon-gpu` build, with no device run.
   - `holon-unify`: tests pass.
   - G-D5 of HAND-1's fifth driver: five lines green (G-D5, G-D5t (i) ext and near, G-D5s (i), and P-D5 convicted).
     Its case (iii), 132 million rule points three times, was stopped unread on two cores; that run is owed.
3. **`engine/kernel/certified/`** (`d3447ec7`): 21 kernels, every one byte-checked against its sha256.
4. **`SPEC_HAND1_AMEND1.md`** (`2b67fb3f`), committed alone. Then the move (`e011325a`): HAND-1 to page 1785, 91
   addresses, memory 1786. On the joined kernel:
   - `gate_hand1` is green at 65,536 points, bit for bit against the unchanged `pins_hand1.json`.
   - `plants_hand1.sh` catches 4 of 4 (P-H2, P-H3, P-H4, P-H8), with the regime at 1786 pages.
   - `gate_hand1_read` is green.
5. **`kernel/s1x-build`, `kernel/ts-build`, `kernel/lane-w`** (`3e79acd2`, then the TS merge, then `0c051c42`).
   - The page lines move to 1786.
   - The GPU translator splits by tier, each file byte-identical to its branch: `translate.mjs` is lane-w's;
     `translate_ts.mjs` is ts-build's, and its two callers point at it.
   - `S1X_RESULTS.md` keeps every amendment's section whole.
   - On the joined kernel:
     - XW4 is green. It covers XA0's list, regenerated pins and tables, `gatec`, `gated`, `gatek`, `gatea` and
       `gatets`; every pin, sha256 file, table and call file is unchanged in git.
     - `gatex`, `gater` and `gatew` are green, with `pinsw.json` and `w_calls` regenerated byte-identical.
     - Every earlier gate is in its state on main: S0, S1, S2, S3, S4, S1R and L1 green; gate3p's Q5, COPIES' cost
       gate and LADDER's L6c as on main.
     - `holon-closure`'s tests pass.
   - The `holon-kernel-ref` examples build except `gater_ref.rs`. It matches a lane R `Call` enum that amendment 5
     grew, and it is byte-identical on `kernel/s1x-build`, so it fails there too. Mending it is owed to lane R.
6. **`kernel/wc-build` as `kernel_wc.wasm`** (`4c1cc571`, with `8127643e`).
   - Path edits only.
   - Green: `pinwc` and stages a1 to a3 byte-identical; `pinswc`, `pinswcb` and `pinswcc` check; `gatewc`, `gatewca`,
     `gatewcb` and `gatewcc`.
   - `wca_rows.json` regenerates equal except its recorded `ldd --version` line (the machine's glibc moved from
     `2.39-0ubuntu8.12` to `8.13`), so `pinswca.sha256` names the committed file, which is kept.
   - `plantswc.mjs`: 9 of 10 caught. WP2 is NOT APPLIED; its edit names a line that a later amendment changed, and
     the fragment is byte-identical to the branch head's.
7. **`unify/mixing-higgs`** (`53ecddc4`): HIGGS-1's instrument; `higgs1 gates` green.
8. **`origin/main`** merged with no conflict (`f008c9c1`).
9. The before-a-merge checks (holonc, rungs, holonc ladder, end smoke) are green at every head above.

### HAND-1's `atan2` against its referee (the lead's question of 2026-12-13)

- **The fault.** `d0_hand1.wat`'s `$h1_atan2` is fdlibm: with `k > 60` it sets `m &= 1`, so for `x < 0` it returns
  `PIO2 + 0.5 PI_LO`, which rounds to `0x3FF921FB54442D18`. That is the correctly rounded `atan2`.
- **The referee.** HAND-1's referee calls `bk_trig::atan2_k` (`hand1.rs` line 161). It applies the quadrant by `x`'s
  sign there and returns `PI - (z - PI_LO)` = `0x3FF921FB54442D19`, one ulp above.
- **Which SPEC_L2 defines.** SPEC_L2 section 1 cites "fdlibm `e_atan2.c` restricted to that half plane", and L2's own
  certified kernel (`$b2_atan2`) and referee (`beat2::atan2_k`) carry `m &= 1`. Its sentence "Then `z` when `x > 0`,
  `PI - (z - PI_LO)` when `x < 0`" omits that step, and `bk_trig` (with the BARRINGTON-4 and -5 tiers) follows the
  sentence. By the fdlibm it cites, the kernel's is right.
- **Where it can matter.** The case needs `x = s < 0` with `|s| < 2^-60 |v|` (exponent gap above 60).
- **The probe.** `$h1_atan2` was built with a trap on exactly that case and run through every pinned point. It did
  not fire once, so no pinned point has the case:
  - HAND-1, 65,536 points (`gate_hand1`);
  - A2's 65,536, 224, 16,384 and 1,200 calls (`gate_hand1_read`);
  - HAND-5's 16,384 points and its plants (`gate_hand5`, `--plants`).
- **Owed.** The read points (HAND-1 stage 1's 108 integrals and HAND-5's light lines) are a run on the same probe.

### Next

1. `kernel/b2x` (page 1784) and `kernel/goldworm` (pages 1078 to 1205) join the same way.
2. The instruments on the joined tiers: `omega/first-heat3-run`, `first-fill1-run`, `dl2-wash1-run`,
   `unify/third-join1-amend4`, `join-rate1-run`, `rank-ratio1-run`, `omega/one-read1-hosts`, `one-read1-run` and
   `unify/word-cost4` (the WC host, on `kernel_wc.wasm`).
3. Joining WC into the one module, with its own re-certification.
4. HAND-1's referee `atan2` against SPEC_L2's cited fdlibm, which is the lead's ruling.
