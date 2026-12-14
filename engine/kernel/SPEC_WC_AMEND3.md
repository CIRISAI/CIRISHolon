# SPEC_WC amendment 3: the section "full", kind 1's read on matrices with all nine entries nonzero; WB-P3 restaked on it

Frozen 2026-12-08, after one blind review (`drafts/wc_amend3/REVIEW.md`: three must-fix, ten should-fix), every item applied in one
pass with the lead's rulings. The reviewed text is kept as `drafts/wc_amend3/SPEC_WC_AMEND3.as_reviewed.md`, and the text as it stood
before the freeze as `SPEC_WC_AMEND3.before_freeze.md` beside it. It is committed alone on `kernel/wc-build`, after amendment 2's build
step (`55bd3404`) and its harness fix (`b3e62c57`), and before amendment 2's letter.

Two lines were changed by the lead at the freeze, both in section 6 and both about which outcome fires, with nothing new seen:
(d)'s plant list names WB-P3 once, as restaked, so that its replaced row in amendment 2 (already seen missed, section 0) is not read
a second time; and the landing's rerun is a line of (d) when its counts are nonzero and differ from section 4's.

`SPEC_WC.md` (`80c36f10`), amendment 1 (`SPEC_WC_AMEND1.md`, `60a42ad0`, bound at `4acaf9c7`) and amendment 2 (`SPEC_WC_AMEND2.md`,
`47763e9c`) stay in force. This file adds one script section, its pin file, its gate file, its gate lines and its plants. It restakes
WB-P3's row and adds WB-P3L for the lane. It fixes how amendment 2's section 8 is read.

What stays byte-identical to `b3e62c57`, checked by WB5 (full):
- the kernel `kernel.wasm` and every `src/*.wat`;
- the lane's `wc.cu` and `wc.ptx`;
- `gatewcb.mjs`, every earlier pin file and every earlier `*.sha256` file.

What changes: the referee's `words.rs` gains one plant switch (section 4), and nothing else. Nothing here has been written, built or
run, except WB-P3's landing on a scratch copy of the referee (section 4).

**The rule this tier keeps** (frozen): no gate here computes a row of ONE-READ-1 at a point of its grid. This section is off the grid
by axis and by width:
- **The axes:** every matrix axis has `n1 != 0`, and no ONE-READ-1 axis does. The header axis is amendment 1's script axis `37°`, which
  is not one of ONE-READ-1's `chi` axes.
- **The widths:**
  - The held widths are `h = 0.03` and `0.1`. They are on neither ONE-READ-1's node ladder `{1, 2, 4}/512` nor its rent-width ladder
    (whose `0.02` this section does not use).
  - The moving widths run at width scales `s = 0.7` and `1.3`, amendment 1's own off-grid scales (`s = 1.0` sits on ONE-READ-1's share
    grid). Their `ht(t)` pass between the node ladder's points and equal none of them in bits.

## 0. What was seen (amendment 2's build step, run 2026-12-08)

The build step is committed at `55bd3404`: `kernel.wasm` sha256 `6fe2bdea...`, `pinswcb.json` 1,142,601 B, `bmats_a2.json` 599,877 B.
Every gate ran, and every plant ran. The logs are in `drafts/wc_amend2/`.

- **Every gate, green:**
  - WB0: `gatewc` and `gatewca` pass with no `wc_kind` call, and again with `wc_kind(0)` inserted after 123 and 76 `wc_init` calls
    (`gates_final.log`, line 4).
  - WB1: all ten sections, byte for byte.
  - WB2: part (a) on 3,142 matrices; part (b) and the host check.
  - WB3: held at worst `0.0238` of its bar, moving `0.0262`, columns `2.00 u` against `7.307e-15`.
  - WA4 (iii) kind 0: `K <= 0.93 u`, `|Gamma| <= 8.898e-17`, FLAV after 1,000 beats exact, `Gamma` at its bracket's end at 7 of 14
    points.
  - WA4 (iii) kind 1: `K <= 2.79 u`, `|Gamma| <= 3.095e-16`, `Gamma` at its bracket's end at 0 of 14.
  - WCG4 in kind 1: 140 pins.
  - WB5, and `regimewca.sh`.
  - WB4: the lane's pins equal the kernel's byte for byte, 1,142,601 B; the card reached 78 C at most.
- **Plants:**
  - The referee's plants: 3 of 3 caught (WB-P2 on WB3 moving, WB-P4 on WB2a, WB-P5 on WB3 held and columns).
  - The lane's plant: WB-P7 caught (WB4 red; the card reached 77 C at most).
  - The kernel's and the host's plants: 10 of 11 caught after the harness fix `b3e62c57` (`plants_kernel_2.log`). WB-P1, P6, P8a, P8b,
    P9a, P9b, P10, P11, P12 and P13 were caught. In the first run (`plants_kernel.log`), WB-P6 and WB-P10 read as not caught: the host's
    refuse script threw "wc_bmat refused" on the planted kernel, and the gate stopped with no verdict. The fix makes that throw WB1 red
    and changes no bar, script or pin.
  - Recorded as section 7 says: WB-P2, with the kernel and the referee planted together, leaves WB1 green; WB-P9b leaves the `Gamma`
    row green at `1.556e-60`.
- **WB-P3, not caught.**
  - The planted kernel regroups the application's sum as `(B_q0 f0) + ((B_q1 f1) + (B_q2 f2))` in `$wc_brow`. Its `kernel.wasm`
    differs from the unplanted one (`cmp` at the plant run). WB1 on it is green on all ten sections, byte for byte, in the plant run and
    again by hand.
  - **The reason:** on every one of the 3,142 matrices in `bmats_a2.json`, `B01 = B10 = B12 = B21 = 0` exactly. That covers the
    stationary, origin and moving matrices, both modes and both slots.
  - Every axis there is `n = (n0, +0.0, n2)`, so `bloch(n, e)` has `y` row and column `e` on the diagonal and zero elsewhere. Rows 0
    and 2 therefore have a zero middle product, and row 1 has two zero outer products.
  - Regrouping a three-term sum that has a zero term leaves its bits unchanged.

**The hole.** `wc_bmat` accepts any nine finite entries of magnitude at most `1.0` (amendment 2, section 3). A matrix with off-plane
entries is therefore an accepted input, and no script of amendment 2 sends one. So kind 1's "bit for bit" is untested on accepted
inputs where the grouping of the three-term sum matters. The kernel does not change; the gate grows.

## 1. The matrices of "full"

**How they are formed.** The referee forms every matrix in **platform mode** (`holon-kernel-ref`, `pinwc.rs` stage `"a3"`;
`one_read::bloch(n, e)`, `e` from Rust's `exp`) and hands it over as bits. The kernel, the referee and the lane read the same bits.

**Axes.** `n1 != 0`, no two components equal in magnitude, every component nonzero:
- `A1 = (0.48, 0.6, 0.64)`;
- `A2 = (2/7, -3/7, 6/7)`;
- `A3 = (1/9, 4/9, -8/9)`.

Each component is the f64 nearest the decimal or the quotient (Rust's correctly rounded `/`). In f64, `n . n - 1` is `0`,
`-1.11e-16` and `0`, so `kraus` admits each axis (`GENERATOR_TOL = 1e-12`).

**Stationary (held) matrices.** `B = bloch(A_k, exp(-h))` for `h` in `{0.03, 0.1}`, with `wc_params(0.02, h, 0.01, 0, 1)`:
**6 matrices**.

**Moving matrices.**
- The width is the kernel's `ht(t) = s (2/T) (1.5 - t/T)` and `ht1(t)` (amendment 2, section 1), set by `wc_wscale(s)` with `s` in
  `{0.7, 1.3}`, at `T = 256`. `wc_params`' `h` is not read in the moving mode and is `0.02` there, as in amendment 2's moving script.
- `ht` runs from `0.008203` to `0.002756` at `s = 0.7`, and from `0.015234` to `0.005118` at `s = 1.3`.
- Before beat `t` the host writes `BM0 = bloch(A_k, exp(-ht(t)))` and `BM1 = bloch(A_k, exp(-ht1(t)))`.
- That is 3 axes x 2 scales x 256 beats x 2 slots: **3,072 matrices**. `BM1` before beat `T - 1` is `I` (`exp(-0.0) = 1.0`).

**In all, 3,078 matrices.** 3,072 have nine nonzero entries; the other six are the `BM1 = I` before the last beat, one per axis and
scale (the landing's run). WB2 (full) checks this.

**The header axis.** Every script of this section sets the header axis with `wc_axis` to amendment 1's script axis `d = 37.0`. The
header holds only `n0` and `n2` (amendment 1). In kind 1 the header axis enters the initial FLAV, the pump's target and every dot
(`bef`, `aft`, RENT, the returns, `wc_rho`, `wc_push`), never the read. The matrices' axis and the header's axis therefore differ, and
this is deliberate: the section tests the kind 1 read's arithmetic on accepted inputs. RENT on "full" is taken along `37°` while the
read keeps `A_k`, and it is pinned as arithmetic, not as a rent.

**File.** `bmats_a3.json`, written by stage `"a3"` in amendment 2's positional format: the stationary matrices, then the moving lists
keyed by `(axis, s)`.

## 2. The scripts of "full" (`gatewcc.mjs`, `pinwc.rs` stage `"a3"`)

All scripts run in kind 1, in amendment 2's call order (section 3): `wc_init`, `wc_axis`, `wc_carrier` (with the table loaded first
for carrier 3), `wc_params`, `wc_reads`, `wc_wscale` if any, `wc_kind(1)`, then the entries.

**held.** At every axis and held width, with the stationary matrix written once, under amendment 2's held masks `{0}` and `{0, 5, 10}`,
on two carriers:
- HALF16;
- carrier 3 (TABLE) loaded with HALF16's first 128 rows (amendment 1's table imitation).

Read FLAV, RENT and the returns after beats 1, 2, 10, 100 and 4,000 with the pump on, then 100 with it off. Digested (FNV-1a 64, plus
the first 8 states). 24 runs.

**moving.** At every axis and scale, `wc_params(0.02, 0.02, 0.01, 1, 256)`, `wc_wscale(s)`, the eighteen entries written before each
of the 256 beats, on:
- HALF16, with one read at place `p` in `{0, 5, 10, 15}`;
- carrier 3 as above, mask `{0}`;
- CORNERS, mask `{0}`: its `b = 1` states read `BM1`, so the second slot is read with off-plane entries. Pinned in full.

Read FLAV and the returns after beats 1, 2, 10, 100 and 256. HALF16 and carrier 3 are digested. 36 runs.

**matrices.** The 3,078 matrices as written, pinned in full. They hold by construction: the host's bytes read back.

**Files.**
- `pinswcc.json`, with its own `pinswcc.sha256`. No earlier pin file or `*.sha256` file gains or loses a byte.
- The gate file is `gatewcc.mjs`, which imports `wclib.mjs`. `gatewcb.mjs` is not edited.
- The lane's host mode `pinsc` (`wcgpu.rs`) writes `pinswcc_lane.json`, which is compared with `pinswcc.json`, as `pinsb` is with
  `pinswcb.json`.

## 3. Gates

- **WB1 (full).** Every pin of section 2 from the kernel equals the referee's in kernel mode (`Trig::Kernel`), with the same matrix
  bits. EXACT.
- **WB2 (full).** EXACT:
  - (i) every matrix of `bmats_a3.json` equals `one_read::bloch(n, e)` called directly with the same `(n, e)` bits, platform mode, in
    every bit (by construction);
  - (ii) every matrix but the six `BM1 = I` has nine nonzero entries: 3,072 of 3,078. This count guards against a section that cannot
    see the grouping;
  - (iii) amendment 2's host check, carried over to each of the six moving lists: `BM1` written before beat `t` equals `BM0` written
    before beat `t + 1` in every bit for `t < T - 1`, and `BM1` before beat `T - 1` is `I`.
- **WB4 (full).** `pinswcc_lane.json` from the lane equals `pinswcc.json`, bit for bit. EXACT. The run:
  - goes within `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`;
  - is refused to start if `nvidia-smi` lists another compute process, or if the card is above 75 C;
  - is stopped at 83 C.
- **WB5 (full), the earlier files.** EXACT, after stage `"a3"` has run, in this order:
  - (i) every earlier `*.sha256` file of `engine/kernel/` is byte-identical to its blob at `b3e62c57`;
  - (ii) every file each of them names, as it stands on disk, has that sha256. This is the line WB-P8c turns red;
  - (iii) every earlier pin file then regenerates byte-identical;
  - (iv) `gatewcb.mjs`, `kernel.wasm`, every `src/*.wat`, `wc.cu` and `wc.ptx` are byte-identical to their blobs at `b3e62c57`;
  - (v) `gatewcb.mjs` writes the same gate lines (WB0, WB1, WB2host, WB5) and the same per-section byte comparisons as at `b3e62c57`.
- **WB3 is not read on "full".** Amendment 2's bar (section 6: `E = 32 u` per application, `3 u` per turn, `2 u` per pump, the exact
  maps non-expansive) holds for any unit axis. What is missing is a counterpart: WC's kind 0 reads only at `n1 = +0.0`, and no other
  counterpart is built. The slot rule and the schedule that WB3 guards are the same code as in amendment 2's sections, where WB3 is
  read. WB2 (full) (iii) guards the schedule of the full lists.
- **WA4 (iii) is not read on "full".** It is NODES45 state 0 at the script axes, as amendment 2 stakes it.

## 4. Plants

A plant fails if its named gate stays green.

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| WB-P3 (restaked) | the application's sum regrouped, `(B_q0 f0) + ((B_q1 f1) + (B_q2 f2))`, in the kernel's `$wc_brow` | WB1 (full: held and moving) | every application after a state's first; at beat 1 under mask `{0}` and `p = 0`, none (the turn before the first read is by `delta x 0`, so `f1` is the header's `+0.0`). Landed: held, 234,278,202 of 415,641,600 applications differ; moving on `BM0`, 11,468,314 of 25,374,720; on `BM1`, 5,472 of 12,288. Planted pins differ in 24 of 24 held runs and 36 of 36 moving runs, and on the `b = 1` states of 6 of 6 CORNERS runs |
| WB-P3L | the lane's `wc_brow` regrouped the same way, built from an edited copy of `wc.cu` (named to `build.rs` by `WC_CU_SRC`; the committed `wc.cu` and `wc.ptx` stay as they are) | WB4 (full) | the applications WB-P3's landing counts; landed at the lane step, before WB4 (full) is read |
| WB-P3b | stage `"a3"` writing amendment 1's script axes `d = 7.0, 22.0, 37.0` (each `(n0, +0.0, n2)`) in place of `A1`, `A2`, `A3` | WB2 (full) (ii) | every matrix: four entries become zero |
| WB-P8c | stage `"a3"` writing its pins into `pinswcb.json` in place of `pinswcc.json` | WB5 (full) (ii) | `pinswcb.json` |
| WB-P13 (on full) | stage `"a3"`'s moving lists one beat late (`BM0 = bloch(A_k, e(ht(t - 1)))`, `BM1` likewise) | WB2 (full) (iii) | every moving list |
| WB-P7 (on full) | WB-P7's planted lane (`b = 1` states read `BM0`), run on this section | WB4 (full) | CORNERS' odd states in the moving script |

**The referee's plant.** `words.rs` gains `PLANT_A3_REGROUP = 203` (the next free number after `PLANT_A2_B0_READS_BM1 = 202`).
`read_bloch` gains a flag `regroup: bool`, passed as `self.plant == PLANT_A3_REGROUP` at both call sites (the moving site, which reads
`bm0` or `bm1`, and the stationary site). So the plant regroups both sites and both slots, and unplanted bits do not change.

**The landing of WB-P3**, taken before this freeze, on the referee in kernel mode, off every staked point:
- along the unplanted run of every script of section 2, at every application `f <- B f` on every state, both groupings are formed, and
  the run counts the applications where any component differs in bits, separately for held, for `BM0` moving and for `BM1` moving;
- the planted referee's pins are compared with the unplanted ones, held and moving, and the FLAV of CORNERS' `b = 1` states at the
  pinned beats on their own.

**It holds:** every count is at least 1, and planted pins differ in held, moving and `b = 1` pins.
- Per run, the share of applications that differ is:
  - held HALF16, 43.3 % to 74.0 %; held carrier 3, 40.8 % to 62.6 %;
  - moving HALF16, 44.0 % to 46.3 %; moving carrier 3, 44.1 % to 46.0 %; moving CORNERS, 42.9 % to 48.9 %.
- `BM1` differs in 870 to 1,019 of 2,048 applications per CORNERS run.
- On the `b = 1` states, 58 to 80 of 120 pinned FLAV entries differ, planted against unplanted.

The build reruns the landing on its own referee (section 7), and it must give these counts, EXACT. If a count reads `0` there, section
8 is not read until an amendment of section 1's matrices is committed alone, naming the count, and steps 1 to 5 run again.

## 5. Beside, a fact and not a gate

On the 3,142 matrices of `bmats_a2.json`, the two groupings agree in every bit, because one product in every row is a zero (section 0).
So no row of ONE-READ-1 read on this tier through kind 1 at axes `(n0, +0.0, n2)` depends on the grouping.

The landing's program counts it from the referee: amendment 2's scripts (`pins_a2_json`, kernel mode, on `bmats_a2.json` as committed)
make 481,510,900 applications, and 0 differ between the groupings. The same program's pins equal `pinswcb.json` byte for byte, and WB-P3's
planted kernel reproduced all ten of its sections byte for byte.

## 6. Outcomes

Amendment 2's section 8 is read once, after steps 1 to 5 of section 7 have run, whatever their results. It is read with these
readings, as an ordered chain:

1. **(d) not certified**, if any of the following holds:
   - any of WB0 to WB3, WB5, WA4 (iii) in either kind, WCG4 in kind 1, WB1 (full), WB2 (full) or WB5 (full) is red or not run;
   - any of WB-P1, WB-P2, WB-P4 to WB-P6, WB-P8 to WB-P13, WB-P3 as restaked in section 4, WB-P3b, WB-P8c or WB-P13 (on full) is
     missed or not run. WB-P3's row in amendment 2 (against WB1 on amendment 2's sections) is replaced by section 4's row and is not
     read: section 5 states as a fact why no gate on those sections can see it;
   - the landing's rerun (section 7, step 1) gives a count that is nonzero and differs from section 4's, or is not run. The build's
     referee and the landing's copy are the same arithmetic, so a different count is a fault in one of them.
2. **(b) certified, the lane not**, if not (d), and any of WB4, WB4 (full), WB-P7, WB-P7 (on full) or WB-P3L is red, missed or not
   run.
3. **(a) certified with the lane**, if neither (d) nor (b).

**Exactly one outcome fires in every case.**
- The chain is read in order and each step takes the complement of the ones before it, so at most one fires, and (a) fires whenever
  (d) and (b) do not.
- (a) means every gate green, every plant caught and the landing's rerun EXACT: the lists of (d) and (b) together name every gate
  and every plant of amendment 2 and of this file, WB-P3 by its restaked row.
- "Not run" is counted with "red" or "missed", so a skipped step cannot leave a case with no outcome.

**WCG4 in kind 1 is added to (d)'s list** (amendment 2, section 6: "is read"). As amendment 2 wrote section 8, a red WCG4 in kind 1
fired none of (d), (b) or (a). The check above found it, and this is the only line of section 8 it changes beyond the full lines.

If the landing's rerun reads a count of `0`, section 8 is not read (section 4).

## 7. The order of work

1. **The referee:**
   - `PLANT_A3_REGROUP` in `words.rs`;
   - stage `"a3"`, the matrices and `bmats_a3.json`;
   - WB2 (full), with WB-P3b and WB-P13 (on full);
   - the landing of WB-P3, rerun: section 4's counts, EXACT.
2. **The pins:** `pinswcc.json` and `pinswcc.sha256`, then WB5 (full) with WB-P8c.
3. **The kernel:** WB1 (full), run by `gatewcc.mjs`.
4. **The plant:** WB-P3 on the kernel, against WB1 (full).
5. **The lane:** WB-P3L landed (its pins differ from the unplanted lane's), then WB4 (full), WB-P3L against it, and WB-P7 (on full).
6. **The letter:** amendment 2's letter in `WC_A2_RESULTS.md`, with exactly one outcome, read as section 6 says.

Each step is committed and pushed on `kernel/wc-build`. Every job goes through
`~/.local/bin/grace-sched run --owner holon --kind "WC-A3 <what>" --peak <GB> --priority low --wait 86400 -- <cmd>`, one at a time,
never detached. `CARGO_TARGET_DIR` is `/home/emoore/CIRISHolon/.claude/target-wc`.

## 8. Disclosure

Read while drafting:
- `SPEC_WC_AMEND2.md` (`47763e9c`), sections 1 to 9;
- `src/c0_words.wat` at `b3e62c57`: `$wc_brow`, and the header axis's uses in `wc_beat`, `wc_carrier` and `wc_push`;
- `words.rs` (`read_bloch` and its two call sites);
- `wc.cu` (`.loc` lines in `wc.ptx`, the reason WB-P3L edits a copy);
- `one_read.rs` (`bloch`, `kraus`'s `GENERATOR_TOL`);
- the review.

Computed for this amendment, on the referee only, off every staked point (nothing on the kernel or the lane):
- **The program:** `/home/emoore/CIRISHolon/.claude/drafts/wc_amend3/a3_landing.rs` (built from `drafts/wc_amend3/landing/`, a scratch
  copy of `holon-kernel-ref` at `b3e62c57`). Its `read_bloch` forms both groupings at every application and counts the ones that
  differ, overall and on `BM1`. It has its own target directory and ran as one job through `grace-sched` ("WC-A3 landing", 29 s).
  Output: `a3_landing.txt`. The first run, on the draft's earlier matrices, is kept as `a3_landing_first.txt`.
  - Part A, amendment 2: the counts of section 5.
  - Part B, this section's 3,078 matrices on section 2's scripts: the counts of section 4, and WB2 (full) (ii) and (iii) on the lists
    (3,072 of 3,078 with nine nonzero entries; the six lists pass the schedule check).
- **The review's Node model** (`drafts/wc_amend3/landing.mjs`, with `bloch_port.mjs`, V8's libm as a stand-in, at `h = 0.1` and `0.13`, every 16th
  HALF16 state) is a stand-in, not the landing. It read 44 % to 69 % of held applications, about 45 % of moving `BM0` and 878 to 924 of
  2,048 on `BM1`, and the landing above agrees with it in kind.
- **From amendment 2's run:** WB1 rerun by hand on WB-P3's planted kernel (green).

misfits:
- M-PLANT-SECTOR: contacted, and the cause of this file. WB-P3's carrier was zero in the sector the plant acts on, the off-plane
  products. WB2 (full) (ii) now counts nonzero entries, and the landing counts `BM1` on its own.
- M-PLANT-OBS: WB-P3's landing is re-derived on this section's carrier, on the referee, before the freeze. WB-P3L is landed at the lane
  step.
- M-CONTROL-CANNOT-FAIL: WB2 (full) (i) holds by construction and says so; (ii) and (iii) carry the weight.
- M-HOMOG: contacted only through the scheduler's path `~/.local/bin`; nothing in the tier is placed in space.
- M-DEVICE-CLASS: contacted; the lane is held to bit equality with the kernel (WB4).
- M-PROVENANCE-OVERREACH: contacted; WB5 (full) compares bytes with blobs and digests, and a digest names bytes, not which build ran.

witness: none (a kernel contract for an instrument tier; its gates are bit comparisons with the referee and the record; it states no Lean
claim)
