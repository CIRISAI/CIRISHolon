# SPEC_WC amendment 3: the section "full", kind 1's read on matrices with all nine entries nonzero; WB-P3 restaked on it

Draft, 2026-12-08, for one review before it is frozen. When frozen it is committed alone on `kernel/wc-build`, after amendment 2's
build step (`55bd3404`) and its harness fix (`b3e62c57`), and before amendment 2's letter. `SPEC_WC.md` (`80c36f10`), amendment 1
(`SPEC_WC_AMEND1.md`, `60a42ad0`, bound at `4acaf9c7`) and amendment 2 (`SPEC_WC_AMEND2.md`, `47763e9c`) stay in force. This file adds
one script section, its pin file, its gate lines and its plants, and restakes WB-P3's row. The kernel, the referee's `Words`, the lane's
kernel and every earlier pin do not change. Nothing here has been written, built or run.

**The rule this tier keeps** (frozen): no gate here computes a row of ONE-READ-1 at a point of its grid. Every point of this section
has `n1 != 0` and a width off the grid `{1, 2, 4}/512`.

## 0. What was seen (amendment 2's build step, run 2026-12-08)

The build step is committed at `55bd3404` (`kernel.wasm` sha256 `6fe2bdea...`, `pinswcb.json` 1,142,601 B, `bmats_a2.json`
599,877 B). Every gate ran and every plant ran:

- **Every gate, green:**
  - WB0: `gatewc` and `gatewca` pass with no `wc_kind` call, and with `wc_kind(0)` inserted after 123 and 76 `wc_init` calls.
  - WB1: all ten sections, byte for byte.
  - WB2: (a) 3,142 matrices; (b) and the host check also pass.
  - WB3: held at worst `0.0238` of its bar, moving `0.0262`, columns `2.00 u` against `7.307e-15`.
  - WA4 (iii) kind 0: `K <= 0.93 u`, `|Gamma| <= 8.898e-17`, FLAV after 1,000 beats exact; `Gamma` at its bracket's end at 7 of
    14 points.
  - WA4 (iii) kind 1: `K <= 2.79 u`, `|Gamma| <= 3.095e-16`; `Gamma` at its bracket's end at 0 of 14.
  - WCG4 in kind 1: 140 pins.
  - WB5: green, and `regimewca.sh` passes.
  - WB4: the lane's pins equal the kernel's byte for byte, 1,142,601 B; the card reached 78 C at most.
- **Plants:**
  - The referee's: 3 of 3 caught (WB-P2 on WB3 moving, WB-P4 on WB2a, WB-P5 on WB3 held and columns).
  - The lane's: WB-P7 caught (WB4 red; the card reached 77 C at most).
  - The kernel's and the host's: 10 of 11 caught, in the rerun after the harness fix `b3e62c57`. WB-P1, P6, P8a, P8b, P9a, P9b,
    P10, P11, P12 and P13 were caught.
  - In the first run WB-P6 and WB-P10 read as not caught: the host's refuse script threw "wc_bmat refused" on the planted kernel and
    the gate stopped with no verdict. The fix makes such a throw WB1 red, and changes no bar, script or pin.
  - Recorded, as section 7 says: WB-P2 with kernel and referee planted together leaves WB1 green. WB-P9b leaves the `Gamma` row
    green at `1.556e-60`.
- **WB-P3, not caught.**
  - The planted kernel (the application's sum regrouped as `(B_q0 f0) + ((B_q1 f1) + (B_q2 f2))` in `$wc_brow`) differs from the
    unplanted one in its bytes, from byte 36,026.
  - WB1 on it is green on all ten sections, byte for byte, both in the plant run and when rerun by hand.
  - **The reason:** on every one of the 3,142 staked matrices in `bmats_a2.json`, `B01 = B10 = B12 = B21 = 0` exactly. This covers
    the stationary, origin and moving matrices, both modes, and both slots. Every axis is `n = (n0, +0.0, n2)`, and
    `bloch(n, e) = e I + (1 - e) n n^T` in exact arithmetic, so its `y` row and column are `e` on the diagonal and zero elsewhere.
  - Rows 0 and 2 therefore carry a zero middle product, and row 1 two zero outer products. Regrouping a three-term sum with a zero
    term (`+0.0` or `-0.0`) gives the same bits, so no staked state can show the plant.

**The hole.** `wc_bmat` accepts any nine finite entries of magnitude at most `1.0` (amendment 2, section 3). A matrix with off-plane
entries is an accepted input, and no script of amendment 2 sends one. Kind 1's "bit for bit" is therefore untested on accepted inputs
where the grouping of the three-term sum matters. The kernel does not change; the gate grows.

## 1. The matrices of "full"

The referee forms every matrix in **platform mode** and hands it over as bits: kernel, referee and lane all read the same bits. The
referee is `holon-kernel-ref`, `pinwc.rs` stage `"a3"`; the matrix is `one_read::bloch(n, e)` with `e` from Rust's `exp`.

- **Axes** (`n1 != 0`, no two components equal in magnitude, every component nonzero):
  - `A1 = (0.48, 0.6, 0.64)`;
  - `A2 = (2/7, -3/7, 6/7)`;
  - `A3 = (1/9, 4/9, -8/9)`.

  Each component is the f64 nearest the decimal or the quotient (Rust's correctly rounded `/`). `kraus` admits each as a unit axis:
  its check is `GENERATOR_TOL = 1e-12`, and `n . n - 1` in f64 is `0`, `-1.11e-16` and `0` (the landing's run).
- **Widths:** stationary, `h` in `{0.02, 0.1}`, with `delta = 0.02` and `a = 0.01` (amendment 2's held parameters, and the same at
  `h = 0.1`). In the moving mode the width is not `h`. It is the kernel's `ht(t) = s (2/T) (1.5 - t/T)` (and `ht1`), from `0.0117` to
  `0.0039` at `T = 256`, `s = 1.0`. Every width is off ONE-READ-1's grid.
- **Stationary:** `B = bloch(A_k, exp(-h))` at every axis and width: **6 matrices**.
- **Moving:** `T = 256`, `s = 1.0`. Before beat `t` the host writes `BM0 = bloch(A_k, exp(-ht(t)))` and `BM1 = bloch(A_k, exp(-ht1(t)))`,
  with `ht` and `ht1` the kernel's own expressions (amendment 2, section 1). `wc_params`' `h` is `0.02`, as in amendment 2's moving
  script, and does not enter. That is 3 axes x 256 beats x 2 slots: **1,536 matrices**. `BM1` before beat `T - 1` is `I` (`exp(-0.0) = 1.0`).
- **In all, 1,542 matrices.** Every one has nine nonzero entries except the three `BM1 = I` before the last beat, one per axis:
  1,539 of 1,542 (the landing's run). WB2 (full) checks this.
- **Header axis:** every script of this section sets the header axis with `wc_axis` to amendment 1's script axis `d = 37.0`. The header
  holds only `n0` and `n2` (amendment 1). In kind 1 the header axis enters only the initial FLAV and the pump's target, never the read.
  The matrices' axis and the header's axis are therefore different, and this is deliberate: the section tests the kind 1 read's
  arithmetic on accepted inputs, not a physical read.
- **File:** `bmats_a3.json`, written by stage `"a3"` in amendment 2's positional format: the matrices section, then the moving lists
  keyed by `(axis, h)`.

## 2. The scripts of "full" (`gatewcb.mjs` section `full`, `pinwc.rs` stage `"a3"`)

All in kind 1. The call order is amendment 2's (section 3): `wc_init`, `wc_axis`, `wc_carrier`, `wc_params`, `wc_reads`, `wc_kind(1)`,
then the entries.

- **held:** at every axis and width of section 1, `wc_params(0.02, h, 0.01, 0, 1)`, the stationary matrix written once, on two
  carriers under amendment 2's held masks `{0}` and `{0, 5, 10}`:
  - HALF16;
  - carrier 3 (TABLE) loaded with HALF16's first 128 rows (amendment 1's table imitation).

  FLAV, RENT and the returns after beats 1, 2, 10, 100 and 4,000 with the pump on, then 100 with it off. Digested (FNV-1a 64, plus the
  first 8 states).
- **moving:** at every axis, `wc_params(0.02, 0.02, 0.01, 1, 256)`, `s = 1.0`, the eighteen entries written before each of the 256 beats:
  - HALF16 with one read at place `p` in `{0, 5, 10, 15}`;
  - carrier 3 as above, mask `{0}`;
  - CORNERS mask `{0}`, so that `BM1` is read with off-plane entries (its `b = 1` states). Pinned in full.

  FLAV and the returns after beats 1, 2, 10, 100, 256. HALF16 and carrier 3 digested.
- **matrices:** the 1,542 matrices as written, pinned in full. They hold by construction: the host's bytes read back.

**Pin file:** `pinswcc.json`, with its own line `pinswcc.sha256`. No earlier pin file gains or loses a byte.

## 3. Gates (each EXACT)

- **WB1 (full).** Every pin of section 2 from the kernel equals the referee's in kernel mode (`Trig::Kernel`), with the same matrix bits.
  EXACT.
- **WB2 (full).** Every matrix of `bmats_a3.json` equals `one_read::bloch(n, e)` called directly with the same `(n, e)` bits, platform
  mode, in every bit. Every matrix but the three `BM1 = I` has nine nonzero entries. EXACT. The first part holds by construction; the
  count is the guard against a section that cannot see the grouping.
- **WB4 (full).** Every pin of section 2 from the lane `wcgpu` (a host mode `pinsc`; the lane's kernel does not change) equals the
  kernel's, bit for bit. EXACT. Run within `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`, refused to start if `nvidia-smi`
  lists another compute process or the card is above 75 C, stopped at 83 C.
- **WB5 (full), the earlier pins.**
  - Every pin file of SPEC_WC, amendment 1 and amendment 2 regenerates byte-identical (`pinswcb.json` and `bmats_a2.json` included).
  - Every line of every earlier `pins*.sha256` is unchanged, `kernel.wasm` included (`6fe2bdea...`).
  - `gatewcb.mjs` run without the section `full` gives amendment 2's result on `pinswcb.json`.
  - EXACT.
- **WB3 is not read on "full".** WB3 compares kind 1 with kind 0 on the same read. Kind 0's read uses the header axis, whose `n1` is
  `+0.0` (its `d` multiplies `f1` by `+0.0`). It has no read at an axis with `n1 != 0`, so there is no kind 0 counterpart here. No bar
  is derived for "full", and amendment 2's WB3 bars are not carried to it.
- **WA4 (iii) is not read on "full".** It is NODES45 state 0 at the script axes, as amendment 2 stakes it.

## 4. Plants

A plant fails if its named gate stays green. WB-P3's landing was taken before this freeze, on the referee in kernel mode, off every
staked point; nothing ran on the kernel or the lane.

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| WB-P3 (restaked) | the application's sum regrouped, `(B_q0 f0) + ((B_q1 f1) + (B_q2 f2))`, in the kernel's `$wc_brow` | WB1 (full: held and moving) | landed: held, 227,676,076 of 415,641,600 state-applications (54.78 %) differ in bits between the two groupings, and the planted pins differ in 24 of 24 held runs; moving, 5,728,405 of 12,693,504 (45.13 %), pins differ in 18 of 18 runs |
| WB-P3b | stage `"a3"` writing amendment 1's script axes `d = 7.0, 22.0, 37.0` (each `(n0, +0.0, n2)`) in place of `A1`, `A2`, `A3` | WB2 (full), the nonzero count | every matrix: four entries become zero |
| WB-P8c | stage `"a3"` writing its pins into `pinswcb.json` in place of `pinswcc.json` | WB5 (full) | `pinswcb.json` |
| WB-P7 (on full) | WB-P7's planted lane (`b = 1` states read `BM0`), run on this section | WB4 (full) | CORNERS' odd states in the moving script |

**The landing of WB-P3** (`drafts/wc_amend3/a3_landing.rs` (built from `drafts/wc_amend3/landing/`), output `a3_landing.txt`), on the referee in kernel mode:
- the referee gains plant `PLANT_A3_REGROUP = 203`, which regroups `read_bloch` the same way;
- along the unplanted run of every script of section 2, at every application `f <- B f` on every state, both groupings are formed,
  and the run counts the applications where any component differs in bits, separately for held and moving;
- the planted referee's pins of "full" are compared with the unplanted ones.

The landing holds when both counts are at least 1, and the planted pins differ from the unplanted in at least one held and one moving
pin. **It holds:** every one of the 42 runs lands. Per axis and width, the held runs on HALF16 differ in 43 % to 64 % of their
applications, and the table runs in 41 % to 66 %. The moving runs differ in 44 % to 46 % on every carrier, CORNERS included (1,774 to
1,847 of 4,096). The build reruns the landing on its own referee (section 7) and must give these counts, EXACT.

**The lane and WB-P3.** Section 7 of amendment 2 gives the lane no plant for the application (its only lane plant is WB-P7), and none
is added here. The lane's grouping is held by WB4 (full): a lane that regroups the sum differs from the kernel on the states that the
landing counts.

## 5. Beside, a fact and not a gate

On the 3,142 staked matrices of `bmats_a2.json` the two groupings agree in every bit, because one product in every row is a zero
(section 0). So no row of ONE-READ-1 read on this tier through kind 1 at axes `(n0, +0.0, n2)` depends on the grouping. The pins of
`pinswcb.json` are the same under either grouping: WB-P3's planted kernel reproduced all ten sections byte for byte. The landing's
program counts it from the referee: amendment 2's scripts (`pins_a2_json`, kernel mode, on `bmats_a2.json` as committed) make
481,510,900 state-applications, and 0 differ between the two groupings. The same program's pins equal `pinswcb.json` byte for byte.

## 6. Outcomes

Amendment 2's section 8 is read once, after this section's gates are green and WB-P3 is caught on it, with these readings and no
other change:

- WB1, WB2, WB4 and WB5 in section 8 include their "full" lines.
- WB-P3's row is the restaked one of section 4.
- WB-P3b and WB-P8c count in section 8 with WB-P3 and WB-P8; WB-P7 on full counts with WB-P7.

Nothing else in section 8 changes.

## 7. The order of work

1. **The referee:**
   - stage `"a3"`: the matrices and `bmats_a3.json`;
   - WB2 (full) and WB-P3b;
   - the landing of WB-P3 (`PLANT_A3_REGROUP`) rerun on the build's referee: section 4's counts, EXACT.
2. **The pins:** `pinswcc.json`, `pinswcc.sha256`, then WB5 (full) and WB-P8c.
3. **The kernel:** WB1 (full), run by `gatewcb.mjs` section `full`.
4. **The plant:** WB-P3 on the kernel, against WB1 (full).
5. **The lane:** WB4 (full), and WB-P7 on full.
6. **The letter:** amendment 2's letter in `WC_A2_RESULTS.md`, with exactly one outcome, read as section 6 says.

Each step is committed and pushed on `kernel/wc-build`. Every job goes through
`~/.local/bin/grace-sched run --owner holon --kind "WC-A3 <what>" --peak <GB> --priority low --wait 86400 -- <cmd>`, one at a time,
never detached. `CARGO_TARGET_DIR` is `/home/emoore/CIRISHolon/.claude/target-wc`.

## 8. Disclosure

Read while drafting:
- `SPEC_WC_AMEND2.md` (`47763e9c`), sections 1 to 9;
- `src/c0_words.wat` at `55bd3404`: `$wc_brow`, and the header axis's uses in `wc_beat`, `wc_carrier` and `wc_push`;
- `one_read.rs`: `bloch`, `kraus`'s `GENERATOR_TOL`.

Computed for this amendment, on the referee only, off every staked point (nothing on the kernel or the lane):
- `/home/emoore/CIRISHolon/.claude/drafts/wc_amend3/a3_landing.rs`, output `a3_landing.txt`. It is a scratch copy of
  `holon-kernel-ref` at `b3e62c57` whose `read_bloch` forms both groupings at every application and counts the ones that differ; its
  own target directory; one job through `grace-sched` ("WC-A3 landing", 30 s).
  - Part A, amendment 2: 3,142 matrices, 0 with a nonzero off-plane entry; 481,510,900 applications, 0 differ; its pins equal
    `pinswcb.json` byte for byte.
  - Part B, this section's 1,542 matrices on section 2's scripts: the counts of section 4.
- From amendment 2's run: WB1 rerun by hand on WB-P3's planted kernel (green).

misfits: M-PLANT-SECTOR (contacted, and the cause of this file: WB-P3's carrier was zero in the sector the plant acts on, the off-plane
products; WB2 (full) now counts nonzero entries), M-PLANT-OBS (WB-P3's landing re-derived on this section's carrier, on the referee,
before the kernel runs), M-CONTROL-CANNOT-FAIL (WB2's matrices part holds by construction and says so; the nonzero count carries the
weight), M-HOMOG (contacted only through the scheduler's path `~/.local/bin`; nothing in the tier is placed in space), M-DEVICE-CLASS
(contacted: the lane is held to bit equality with the kernel, WB4), M-PROVENANCE-OVERREACH (contacted: WB5 compares pin bytes with
recorded digests; a digest names bytes, not which build ran).

witness: none (a kernel contract for an instrument tier; its gates are bit comparisons with the referee and the record; it states no Lean
claim)
