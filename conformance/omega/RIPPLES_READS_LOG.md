# RIPPLES reads log (branch `omega/ripples-reads`, from `kernel/ripples-lanes` at `4978dce7`)

One line per step: the date, the step, the commit, the result in numbers. Read first on every resume.

Kernel of record: `engine/kernel/kernel.wasm` sha256 `60a466815a693614e8848bbc1bd7323139b418eaacafde498a3d5170ece73be9`
(950 pages, 227,674 B, 0 imports); device units `sxc` (PTX `364f20c5...`) and `sxd` (PTX `b5a66e70...`); lanes C and D
certified (a) with the device (`S1X_RESULTS.md`, `engine/kernel/ripples_runs/LANES_LOG.md`).

## Step 1: which line of which stake is read on which lane, and what each stake binds before its build or run

Read in full before this table: `RIPPLES1_STAKE.md`, `RIPPLES1_AMEND1.md`, `RIPPLES1_AMEND2.md`, `RIPPLES2_STAKE.md`,
`RIPPLES3_STAKE.md`, `RIPPLES_LANES_RULING1.md` to `RULING4.md` (each byte-identical to `origin/main`), `SPEC_S1X_AMEND7.md`,
`S1X_RESULTS.md` (lanes C and D), `LANES_LOG.md`, `lean/CIRISHolon/Ripples.lean`. No staked read has been taken.

### RIPPLES-1 (lane C; host arithmetic in Rust)

| line | what is read | lane and task | gates first |
|---|---|---|---|
| F, C0 to C3 | `P_O(k)` of C0, C1, C2 on `n` and `E`; printed as confirming the Pauli cap | C, C-1 and C-2 (`band`, `term`, `bsum`, `pairsum`) | G-C0, G-PAULI, G-SUM, G-AN, G-AN-SUM, G-FS, G-BIT |
| F, C6 | `eps_j`, `j = 1 .. 6`, both `kappa`, three `d`, four windows, on the beat; transferred by line T | C, C-6 (`alias`, `absum`, `price`) | G-C6, G-C6-NEST, G-R6, then `eps_j` committed alone, then G-R6-FIX on those bits |
| F, C7 | `+1`, a closed form | host | none |
| P | Fourier slopes `s_d` of C1 and C2 on `n` and `E`, frame and beat, `L` in `{512, 1024, 2048}`, `m` in `{L/256 .. L/32}` and doubles, three `d` | C, C-2 | as line F |
| P (printed), C3 | slab variances and `alpha_s` (C-3, `L` 256 and 512, `R` 4 to 64, two windows); capacity of entanglement (C-4, C1 and C2, both carriers, three axes) | C, C-3 (`sxc_slab`), C-4 (`sxc_chain`) | G-SLAB, G-CAP, G0-P3 |
| T, densities | the form `s_0 + p / ln(1/k) + r k^2` over the four windows | host on line P's bits | as line P |
| T, C6 | `s_j = -log_3(g(eps_(j+1)) / g(eps_j))`, both P-PRICE forms | host on the committed `eps_j` | G-R6-FIX |
| I | `f_i`, the bound on `c_z`, the conversions | host on the record (`FIRST_HEAT1_RESULTS.md`, `FIRST_HEAT2_RESULTS_PART2.md`, Planck 2018 X) | G-I |
| R | `A_1`, `A_2` per window at factors 3 and 9 (6 printed); W-SHARP's `g_4` at `J - j* = 1 .. 5` | C, C-7 (`prof`, `mel`, `ladpt`) | G-R |
| C4 | the record's turn at the first frame | host statement | none |

Bound before its build: lane C, by `SPEC_S1X_AMEND7.md` (`61b5b149`), with rulings 1 and 3: done and certified (a) at `4978dce7`.
Bound before its run: amendment 7 section 10 steps 4 (the gates), 5 (`eps_j` committed alone, then G-R6-FIX), and the reads
protocol (raw outputs committed alone before the host reads them). Not bound by any document on the record: the host's
procedures listed under "Open for the binding amendment" below.

### RIPPLES-2 (lane D, with lane C's C-7 and `ladpt`; host arithmetic in Rust)

| line | what is read | lane and task | gates first |
|---|---|---|---|
| H | `K1`, the cover frames, the doubling history frame by frame | host | G-H1 |
| L (five windows) | `p_1 .. p_5` (digit sums); the control's `p^ctl`; the ensemble spectrum and carrier readouts at `J = 5, 6`; the realised outcomes; `A_1(W)` on the long ladder at `s_*` | D, D-1, D-1b, D-2, D-3, D-4 (`ucheck`, `dsum`, `sxd_coh`, `sxd_pctl`, `spec`, `draw`); C, C-7 | G-KERNEL, G-MOVER, G-CONE, G-BOUND, G-DRAW, G-LADDER, G-WIN, G-ISO, G-CAUSAL, G-BIT |
| A-TILT | P-CLOCK's pivot tilt against the measured tilt | host | G-A1 |
| A-SIZE | the amplitude | host, on `p_5` | G-A1 |

Bound before its build: lane D, by `SPEC_S1X_AMEND7.md`, rulings 1, 2 and 4: done and certified (a) at `4978dce7`. Bound before
its run: amendment 7 section 10 step 6 and the reads protocol. Not bound: the host procedures listed below.

### RIPPLES-3 (lane D-W, with lane C's C-7; host arithmetic in Rust)

| line | what is read | lane and task | gates first |
|---|---|---|---|
| S2, S3, R2, R3 | the moments `E_1, E_2, E_3` at `f = 1 .. 7` of the doubling walk's coherent recursion | **D-W**, W-1 and W-2 (unbound, unbuilt) | G-H, G-TIERS, G-KERNEL, G-UNITAL, G-CONE, G-MOVER, G-TRIPLE, G-SYM, G-CONV, G-FIG, G-FOURIER, G-TONE, G-SLOPE, G-A, G-BIT |
| R2, R3 (W-SHARP) | `A_W` at the tones | C, C-7 | G-R (RIPPLES-1) |
| A-SIZE | the amplitude | host | G-A |

Bound before its build: lane D-W, by an amendment to `SPEC_S1X` committed alone after amendment 7 and before D-W's first build
step (`RIPPLES3_STAKE.md`, "The kernel tier"; amendment 7's header names it owed). **Not written.** It is a kernel change, outside
this line's brief: RIPPLES-3's lane reads are a BLOCKED question for the research lead.

### Open for the binding amendment (the stakes and amendment 7 leave these to the host)

- RIPPLES-1: which `L` and window carry the decided slope (`W_R` at `L = 2048`, with `e_L` and `e_W` as staked); line T's fit
  (the `k` each window stands for when its slope is a mean over `d`, the fit's method, the residual's norm); which carrier and
  width decide line P (the reads are taken on the frame and on the beat, at `a = 1` and `3.53` for C2); line T on C6 per `d`;
  `alpha_s`'s estimator (G0-P3 reads it); G-PAULI's lower edge; G-SUM's carrier.
- RIPPLES-2: the carrier readouts' definitions (the field slope over the period, the carrier's `A_1`, `g_4`), so that G-LADDER's
  third clause compares like with like against the printed table; `s_*` as C-7's input.

## Log

- 2026-12-09, step 1 (the table above), commit below: 3 stakes, 2 amendments, 4 rulings, the lane contract and the spine read;
  RIPPLES-1 and RIPPLES-2 bound to certified lanes C and D; RIPPLES-3 needs lane D-W, unbound (BLOCKED question).
- 2026-12-09, measurement off every staked point (scratch): device `sxc` 2.5e7 summands/s (`6.7e7` in `2.67 s`, `L = 2046`,
  `Delta = (9,0,0)`, C1 `E` beat); kernel 1.65e6/s/thread; referee (kernel mode) 3.0e6/s/thread. Rebuilt `sxc` PTX equals the
  certified `364f20c5...` once nvcc's path hash is normalised (`5f322d18...` both); `sxd` PTX `b5a66e70...` equal as built.
  Line P's read set at `L = 2048` is about 17 GPU hours; C-3's slab spectra about 10 more.
- 2026-12-09, step 2, the binding amendments. Drafts committed alone: RIPPLES-1 amendment 3 `81a43050`, RIPPLES-2 amendment 1
  `a3aec961` (audit ADMITTED). Blind reviews committed alone: `67dca8e1` (6 must-fix, 7 should-fix), `f6ff2d81` (7 must-fix, 7
  should-fix), both FREEZE AFTER FIXES. Frozen, fixes applied in one pass, audit ADMITTED, committed alone: RIPPLES-1 amendment 3
  `36fd32a1`, RIPPLES-2 amendment 1 `6886d992`. Already seen when written: the lanes' certification numbers, the off-point
  timings, the carrier table's continuum reproduction (planted ladders), the pins' undecoded `p_1` and `p^ctl`. No staked read.
  Two readings in them the lead can rule otherwise: RIPPLES-1's seven reads each decided by its least favourable sub-read; and
  RIPPLES-2's G-LADDER third clause read in two parts (the printed W-ROOT figures are rounded to two places, `3.8e-3` off).
- 2026-12-09, step 3, the hosts: `engine/kernel/gate_s1x/ripples_run.mjs` (the kernel runner, job file in, call log out),
  `engine/crates/holon-kernel-ref/examples/ripples_ref.rs` (the referee replay, every call in kernel mode, bit for bit),
  `ripples2_host.rs` (RIPPLES-2's prep, gates and branches), `ripples2_gates.sh` (the harness), `ripples_dev.mjs` (G-BIT,
  the device against the kernel). Committed `c43aab03`, `4341413f`.
- 2026-12-09, RIPPLES-2 step 6 (i), `c43aab03`: G-KERNEL, G-MOVER, G-WIN, G-ISO, G-LADDER (20 rows), G-CONE (read frames,
  keys), G-H1, G-A1 GREEN; replay EQUAL on 2,312,997 records; 10 of 10 plants caught. Host faults fixed before the gate was
  read as green, the same log re-read: the printed-figure comparison rounded by multiply-and-divide (`1.2699999999999999e53`
  against `1.27e53`) and one row compared at 2 figures for the printed `1.26`; no bar moved.
- 2026-12-09, RIPPLES-2 step 6 (ii), `5768bf2f`, committed alone: `p_1 .. p_5` and `p^ctl` raw bits; replay EQUAL.
- 2026-12-09, RIPPLES-2 step 6 (iii), `4341413f`: G-BOUND, G-CONE weight, G-DRAW (9 tiers, within 2.61 SE, 0 collisions),
  G-CAUSAL (5 windows exact), G-BIT (757 pins, 0 differ) GREEN; G-BOUND-P, G-DRAW-P, G-CAUSAL-P caught. **G-BIT-P MISSED**
  (M-CONTROL-CANNOT-FAIL): 28 of 256 re-associated groups round differently, each below one ulp of the `2^10` block sum
  (certified and planted block 0 both `0.019571933902352286`); at `b = 2` it shows. Lane C has the same structure (off point:
  block sums equal in 5 of 6 families). Ruling 5 proposed to the lead (pins at `b = 2`); RIPPLES-2's reads wait on it.
- 2026-12-09, RIPPLES-1 step 4 so far (`2e1b352f` and the commit below): XC6 re-run on the rebuilt `sxc` GREEN (144,052 records,
  0 differ; peak 74 C); G-BIT GREEN (1,728 pins); G-I, G-AN (`4.4e-16`), G-R (`5.6e-13` against `1e-10`), G-R6 (`1.5e-14`),
  G-C6-NEST and its increments (exact) GREEN; G-I-P, G-AN-P (`0.661`), G-R-P, G-R6-P (`0.36`), G-R6-FIX-P, G-C6-P caught.
  C-7's raw outputs (line R's read) committed alone at `d4a303fd`. Host faults fixed before any gate was read on them: the
  R6 plant tested the smallest `|eps|` where the gate reads the largest (re-read on the same log: `3.6e-1`, caught).
  G-C6's W-SHARP sweep checked on 2 of 729 ranges (digests EQUAL, `3.4e-13` against `1e-12`); the full sweeps and the cube
  route (`ripples_sweep.mjs`, `ripples_cube.mjs`) stopped and owed a rerun: they held the box's memory and heated the card.
- 2026-12-09, the device on this machine: the card idles at 80 to 81 C under the box's CPU load and reaches 83 C in about two
  minutes of full load; `gpu_run.sh` starts a job only at 75 C or below. The first G-C0 run was stopped (9 of 83 chunks) by
  this line's own over-strict pacing (cool to 72 C); the driver is now resumable per chunk of `2^18` records with pacing 81
  to 78 C. Device duty under these conditions is well below full: RIPPLES-1's read set (line P at `L = 1024` and `2048`,
  `1.7e12` summands; C-3 `8.8e11`; C-4 29.5 million chains) is days of device time on this card.
- 2026-12-09, `gpu_run.sh` fixed and committed alone at `7de0167d` (the run starts under `setsid`; the 83 C stop sends TERM to
  the run's whole process group, 85 C sends KILL). The lead reported the card jammed: every device process of this line was
  stopped by PID and its waiters cancelled; the line holds device runs until the lead releases the card (or the lock tests free
  with the card under 60 C), and runs CPU work at 2 threads or fewer.
- 2026-12-09, ruling 5 committed alone at `1d9d5e1a` (the lead session's ruling, reported to the research lead, who may overrule
  it), two inexact facts corrected (RIPPLES-2 has 13 other plants; RIPPLES-1's C-7 outputs are at `d4a303fd`). The pins gain 256
  records per tree at `b = 2`; the planted copies are rekeyed to the global index (lane C leaves `fcdb706b...`, lane D
  `248ce09a...`, both PTX gates green), and the referee counts the differently rounding groups per tree: RIPPLES-1 1,197 of
  1,440 families nonzero, RIPPLES-2's `j = 3` tree 28 of 256 (`b052e89f`). The reruns on the card wait on its release.
- 2026-12-09, line C4 settled by the lead: C4-OWED fires, read from the record (RIPPLES-2 line H's REACHABLE and its turned
  history, A-SIZE's own premise, P-SPREAD item 4, CAMPAIGNS 117). The size: option (c), with option (a)'s numbers printed in
  RIPPLES-1's and RIPPLES-2's results; no size stake.
- 2026-12-09, lane D-W (SPEC_S1X amendment 9), on the research lead's word: draft `89b2411d`, review `4cecf193` (5 must-fix, 11
  should-fix), frozen `1abc3de8`; that commit's message said ADMITTED where the audit had refused the text, so `71f3c7ad` adds
  the missing citation, says so, and is the frozen text (audit ADMITTED). Step 1 (`16edcdfc`): the referee
  `holon_unify::ripples_dw` and `pinsdw.json` (11 runs), XW2 GREEN. Step 2 (`abca08f7`): the fragment at page 1785
  (`HEADDW = 0x6F90000`), `(memory 5788 5788)`, kernel `4134a5bc...` (231,795 B; rebuilt from `src` to the same bits). XW0
  GREEN: XA0 (XK0, XR4, XG4: every earlier pin and table regenerated byte-identical, 0 changed in git, S1P in its recorded
  branch (b)), XA5, XK1, XC1, XD1 and GATETS (TSG1's five digests equal their pins, TSG5, TSG6) on the joined kernel. XW1
  GREEN (11 runs, 18 of 18 refusals, the regime). XW-P1, XW-P2, XW-P3a, XW-P3b caught. The RIPPLES hosts accept both
  digests. Step 3's device text (`sxdw.cu`, `build.sh` unit, `xw6dw.mjs`) is built: PTX `c60a3694...` gate GREEN; XW-P4's PTX
  gate RED (4 `fma.rn.f64`); XW-P5 built. XW6 and the plants on the card wait on its release.
