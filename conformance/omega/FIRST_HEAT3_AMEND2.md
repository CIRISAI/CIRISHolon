# FIRST-HEAT-3 amendment 2: TENSOR bound to S1X lane M (SPEC_S1X amendment 10), and arm B3's gates and read bound to it

FROZEN 2026-12-13, committed alone on `omega/first-heat3-run` (from `kernel/lane-w` at `95270a45`) before any code of this file is
written, built or run. The frozen stake (`conformance/omega/FIRST_HEAT3_STAKE.md`, `9889dcef`) and amendment 1
(`FIRST_HEAT3_AMEND1.md`) stand in every line this file does not settle. `SPEC_S1X.md` and its amendments 1 to 8 stand in every
line this file does not replace. This file is the stake's "amendment binding TENSOR to S1X lane M" (order of work, item 3) and the
contract of lane M's new mode function; the research lead's word of 2026-12-13 ("if they don't need the card, just do them now")
puts it on the kernel now, with the device step owed. It changes no bar, no band, no branch and no prediction of the stake.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-IDLE-CALIBRATED-TIMEOUT, M-LOOP-BLIND, M-CONTROL-CANNOT-FAIL, M-HOMOG, M-COND-PROBE.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Every plant of section 7 names the gate and the records or printed lines on which it is read,
  is nonzero in that carrier: it changes the record, the constant or the line that carrier reads, and nothing else.
- **M-CONTROL-CANNOT-FAIL.** Each plant was checked on paper to move its gate's number by more than the bar (section 7's last
  column); none is a reordering of a pure function's repeated calls.
- **M-DEVICE-CLASS.** When the device step is built it is held to the kernel's bits, never to a tolerance.
- **M-PROVENANCE-OVERREACH.** Commits and digests name bytes at a commit, not which build ran.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, never a sensor.
- **M-LOOP-BLIND.** Contacted only by "loop" (a program loop over frames and records); no holonomy or closed path is read.
- **M-HOMOG, M-COND-PROBE.** Contacted only by the scheduler's path (`~/.local/bin`) and by "inside" in its ordinary sense (a
  number inside a bar, a wavelength inside the zone); nothing is placed in space and no probe is conditioned on a region.

witness: `step8_speeds` (StraightLine.lean: on axis waves the speed is exactly 1. T-W carries each tensor helicity by one massless
walker, a wall that never reverses, so the mode function reads the object step 8 names at light's speed; G-T1 tests a Riemann sum
against an integral and nothing the spine proves)

## 0. What was already seen

- The frozen stake end to end; amendment 1; `FIRST_HEAT3_STEP2_SOURCES.md` (no number moved); `first_heat3_run/GA.txt` (G-A green
  on lane W); `FIRST_HEAT2_RESULTS_PART2.md` (A1, A2, A3, B's arithmetic, read 2026-12-07); `CELL_WIDTH1_RESULTS.md` (`n'` per
  width); `engine/crates/holon-baryo/examples/first_heat2_cosmo.rs` (its constants: `HBARC_GEV_M`, `MPC_M`, `KB_GEV_K`,
  `T_CMB_K`, `M_PL`, `LN_1E10_AS`).
- `SPEC_S1X.md` sections 0 to 4 and appendix B; amendments 6 and 8 (their form); `engine/kernel/src/b0_loop1.wat` `$l1_sincos`;
  `holon-kernel-ref` `walkx/trig.rs` and `loop1::sincos`; `engine/kernel/build.sh`; `engine/kernel/gatex.mjs` lines 1 to 60;
  `00_memory.wat` (`(memory 1784 1784)`, `HEADX = 0x1F30000`).
- Arithmetic done while drafting, by hand, of figures the stake already prints: `g*rho = 2 + (7/8) 2 x 3.044 (4/11)^(4/3) =
  3.38264`, the stake's `3.3826`; the Euler-Maclaurin remainder of G-T1's bar (section 5); the plants' landings on paper (section 7).
- **No kernel, referee or host value of any gate or of Q has been computed. Nothing has been built or run.**

## 1. TENSOR, the mode function (SPEC_S1X amendment 10)

**The source is the stake's text** (T-W, "Carrier, instrument and kernel tier"): per frame `diag(exp(-i p_n), exp(+i p_n))`, with
`p_n` from H0, applied on the step from frame `n` to frame `n + 1`. No instrument file exists for it; as for DRIFT-2 amendment 2's
arms (`SPEC_S1X.md` ruling 6), the text binds, and the referee is written from it.

**The state.** One helicity's canonical field `v` as two complex amplitudes, `c_+` (carried as `exp(-i k eta)`) and `c_-`
(carried as `exp(+i k eta)`), `v = c_+ + c_-`. The start at `n_start` is the regular mode with its phase measured from that frame:
`c_+ = (0, +1/2)`, `c_- = (0, -1/2)` (re, im), so `v = sin(phi)` with `phi` the phase carried since `n_start`, and `|c_+|^2 +
|c_-|^2 = 1/2` exactly.

**The step, in this order, for `n = n_start, n_start + 1, ..., n_end - 1`** (all f64, no fused multiply-add):
1. `nf` is `n` as an f64 (exact: `n <= 2^24`); `p = p1 / sqrt(nf)` (one IEEE square root, one division): H0's radiation-era
   momentum `p_n = p_1 n^(-1/2)` (stake, G-T1);
2. `(s, c) = l1_sincos(p)` (L1's sine and cosine, unchanged; `|p| <= |p1| < 64` is checked before the loop);
3. `c_+ <- c_+ exp(-i p)`: `re' = (re c) + (im s)`, `im' = (im c) - (re s)`;
4. `c_- <- c_- exp(+i p)`: `re' = (re c) - (im s)`, `im' = (im c) + (re s)`.

Each product is formed as written, the two products then the sum or difference; the new `re` and `im` are both formed from the old.

**The export, `sxm_tensor(count i32) -> i32`, in a new fragment `engine/kernel/src/f0_tensorx.wat`.** It reads and writes lane M's
records in MIO exactly as `sxm_batch` lays them out (`SPEC_S1X.md` section 3: record `i` at `HEADX + 0x10000 + 512 i`, `I_j` at
`+ 8 j`, `O_j` at `+ 128 + 8 j`). Inputs: `I5 = p1`, `I6 = n_start`, `I7 = n_end` (integers as f64); `I0` to `I4`, `I8` to `I15`
are not read. Outputs: `O0, O1` = `c_+` (re, im), `O2, O3` = `c_-`, `O4 = (re_+^2 + im_+^2) + (re_-^2 + im_-^2)`, formed in that
order, `O5` = the number of steps taken as an f64, `O47 = +0`. **A record is refused**, its `O0` to `O5` set to `+0` and `O47` to
`1.0`, and the fragment's own counter `refusals_t` raised by one, where `p1` is not finite or `|p1| >= 64`, where `n_start` or
`n_end` is not finite or not an integer (`x - trunc(x) != 0`), or where not `1 <= n_start <= n_end <= 16,777,216`. Returns the
number of records not refused; `count` outside `[1, 1024]` changes nothing, raises `refusals_t` by one and returns `-1`. Also
exported: `sxm_tensor_refusals() -> i32`.

**Why a new fragment and an export, and not function 32 of `sxm_batch`.** `sxm_batch`'s dispatch lives in `d0_modex.wat`, certified
with the device; a new arm there changes a certified fragment's bytes. A fragment named `f0_` is concatenated last by `build.sh`
(fragments in name order), so the joined module is the certified module with items appended at the end of each section: no
earlier function, global or type index moves. The fragment adds one mutable global (`refusals_t`) and no memory: `(memory 1784
1784)` is unchanged.

**The referee**: `holon-kernel-ref/src/walkx/tensor.rs` (`pub mod tensor;` in `walkx/mod.rs`), `tensor_record(mode, inputs) ->
outputs` with `trig::Mode`: `Platform` takes Rust's `f64::sin_cos`, `Kernel` takes `loop1::sincos` (L1's, as `trig::l1_sincos`
without its plants). Everything else is the step above in the same order. **The script and the pins**:
`holon-kernel-ref/examples/fh3t_ref.rs`, stage `pins`, writes `engine/kernel/pinst.json` (kernel mode) with section 4's records.

## 2. The lane's gates (SPEC_S1X amendment 10; every bar EXACT unless said)

- **XT0, the certified module is a prefix.** (a) In git against `95270a45`, the only change under `engine/kernel/src/` is the new
  `f0_tensorx.wat`. (b) `build.sh` on `src/` without `f0_tensorx.wat` gives a module byte-identical to `kernel.wasm` at
  `95270a45`. (c) In the new module every export of the old one names the same index and kind, and every function, global and
  type of the old one has the same index and the same printed body (`wasm-tools print`, block by block). (d) lane M's XG1
  (`engine/kernel/gatex.mjs` with `pinsx.json`, unedited) is green on the new module.
- **XT1, bits.** Every output bit of every record of `pinst.json`, from the kernel, equals the referee's in kernel mode.
- **XT2, refusals.** Every refused record of section 4 is refused by the kernel with its outputs and `O47` as pinned, and
  `sxm_tensor_refusals()` after each batch equals its pin.
- **XT3, regime.** No import; no `memory.grow`; `(memory 1784 1784)` before and after every batch.

**Outcomes of the lane (exactly one, read in this order):** (d) not certified: any of XT0 to XT3 red, or a plant of XT-P1 to XT-P4
missed. (b) certified, the device not: not (d); the device step is owed and not run (the card is held). (a) certified with the
device: not (d), the device lane built and XT1 read from it bit for bit against the kernel (a later step, outside this file's
build). **G-T1 is read on the kernel at (b) or (a).**

## 3. The stake's gates and read, bound

**The host and the referee.** Every closed form of the stake (H0's numbers, G-H2's countings, G-T2's `T_max`, G-T3's sum, Q,
`n_crit`, `Delta N_eff`) is computed twice, by the lane's host `engine/kernel/gate_s1x/fh3t.mjs` (Node) and by the referee
`fh3t_ref.rs` (Rust), from the same constants (section 6). **G-AGREE:** the two print the same figure on every printed line, each
figure compared at the precision it is printed with; G-T1's figures are computed by both from the kernel's and the referee's
kernel-mode bits respectively, which XT1 makes the same bits.

- **G-H1** (stake text). `T_1 = M_Pl / sqrt(2 h a)` GeV (the first frame ends at `t = a t_Pl`, `H = 1/(2t)`, `H = h T^2 / M_Pl`) and
  `z_first = sqrt(2 a / n')` with `n'` from `CELL_WIDTH1_RESULTS.md` (tan beta 50: `1.68561e4` at `a = 1`, `1.43741e5` at `a =
  3.53`). Reproduces `1.723e18` / `0.0109` and `9.17e17` / `0.0070` at the printed figures. *Plant TP-H1:* `t = 1/H` (so `T^2 =
  M_Pl^2 / (h a)`) must move `z_first` by `sqrt 2` and fail the reproduction.
- **G-H2** (stake text). At `a = 1, 2, 3.53, 3.71`: per cell area `S / (A / 4 a^2)` and per Planck area `S / (A / 4)` with `S =
  (16/3) h^2 a^(3/2) / (2h)^(3/2)`, `A = 16 pi a^2`, `R = 2a`. Reproduces `0.7519, 2.127, 4.987, 5.373` and `0.7519, 0.5316,
  0.4002, 0.3903` at four figures. *Plant TP-H2:* `R = a` must halve both and fail the reproduction.
- **G-T1** (stake text), on the kernel through `sxm_tensor`. Three records: `n_e = 1e4, 1e5, 1e6`, `p1 = 1 / (2 sqrt(n_e))`, `n_start
  = 1`, `n_end = n_e`. The walk's phase `phi = pi/2 - atan2(im_+, re_+)`, computed by the host from the kernel's bits (and by the
  referee from its own); the exact phase `k eta(n_e) - k eta(1) = 1 - sqrt(1/n_e)`; the offset `phi - (1 - sqrt(1/n_e))`; the bar
  `|offset - ((2 + zeta(1/2)) p1 - p1^2)| <= p1^2 / 10` with `zeta(1/2) = -1.4603545088095868`, and `|sqrt(O4 / 0.5) - 1| <=
  1e-12`. Printed beside, deciding nothing: the offset over `p1` (the stake's `0.53465, 0.53806, 0.53915`), `c_-`'s phase, `p_1` at
  the pivot. *Plants:* TP-T1a, a copy of the fragment with the matter-era momentum `p_n = p_1 n^(-2/3)` (`n^(1/3)` by 64 Newton
  steps `y <- (2y + n / (y y)) / 3` from `y = n`), must miss the phase bar at every rung; TP-T1b, a copy that multiplies `c_+` and
  `c_-` by `(1 - p)` after each step, must fail the `|v|` bar.
- **G-T2** (stake text). From `P_t = 2 H^2 / (pi^2 M_red^2) = r A_s`: `H = pi M_red sqrt(r A_s / 2)`, `rho = 3 M_red^2 H^2`,
  `T_max = (30 rho / (pi^2 g*))^(1/4)`, at `g* = 228.75`, `A_s = exp(3.044) 1e-10`. Reproduces `4.7818e15` (`r = 0.036`) and
  `4.6431e15` (`r = 0.032`) GeV. *Plant TP-T2:* `M_Pl` for `M_red` must move `T_max` by `(8 pi)^(1/2) = 5.013`.
- **G-T3** (stake text). `rho_g / T^4 = (2 / (2 pi^2)) sum over modes of x^3 n(x)`, the modes `x = k/T` on Simpson's rule over
  `[0, 64]` with 65,536 intervals, `n = 1 / expm1(x)`, reproduces `pi^2 / 15` to `1e-6` relative; `Delta N_eff = (8/7)(11/4)^(4/3)
  (3.909 / 228.75)^(4/3)` reproduces `0.01938`. *Plant TP-T3:* `n = 1 / (exp(x) + 1)` must give `7/8` of it and fail the `1e-6` bar.

**The read** (stake: "Q over the band; the branch tables"), taken only with G-H1, G-H2, G-T1 to G-T3, G-AGREE and XT0 to XT3 green
and every plant convicted. `Q(k) = (2/pi^2) (H_re(k)/M_red)^2 (1 + 2 n_k)` with `n_k = 1 / expm1(k / T_g,0)`, `T_g,0 = T_0 (3.909 /
228.75)^(1/3)`, `T_re(k) = k M_red / (T_0 sqrt(pi^2 g*rho / 90))`, `H_re = sqrt(pi^2 g*rho / 90) T_re^2 / M_red`, `g*rho = 3.3826`
(the stake's figure), `k` on 201 points even in `ln k` over `[0.001, 0.1] Mpc^-1`, ends included. Printed: `T_re`, `H_re`, `Q_0`,
`n_k*`, `Q(k*)`, `Q(k*)/Q_bar`, the band's largest `Q` and its `k`, the equivalent `r = Q(k*) / (0.70807 A_s)`, `n_crit = (Q_bar /
Q_0 - 1) / 2`; beside, deciding nothing, `Q(k*)` under S-0 (`n_k = 0`) and S-EQ at `n_bar = 1`; `Delta N_eff`.

**The history's two conditions, as the host reads them.** B-ACCEL: the sign of `a''/a = -1 / (4 t^2)` under H0's radiation law at
frames `n = 10^j` from `n = 1` to the pivot's re-entry frame (the frame at which `T = T_re`), and, beside it, the deceleration
`q = (2 Omega_r + Omega_m) / (2 (Omega_r + Omega_m))` at re-entry with the stake's `Omega_m / Omega_r = 0.8 / 5.4`. An accelerating
interval is a sampled frame with `a''/a > 0`. B-NO-ROW's zone condition: the pivot's momentum at the first frame, `p_1* = (k* /
T_g,0) T_1 a / M_Pl` radians per frame, is inside the zone (`p_1* < pi`). **Then exactly one B branch per width, in the stake's
order** (B-NOT-READ, B-OVERFULL, B-ACCEL, B-HOT-LOUD, B-HOT-QUIET, B-NO-ROW), with `Q_bar = sin^2(1) x 0.036 x A_s` computed and
printed. **The read is made twice in order**, host then referee, then host then referee again; the four output files' bytes are
compared pairwise (host against host, referee against referee) and their sha256 recorded. The A branches wait on A2 (lane W, the
next binding) and are not decided here.

## 4. The pins (`fh3t_ref.rs` stage `pins`, kernel mode; `engine/kernel/pinst.json` and `pinst.sha256`)

Off the gate's three rungs: `p1` in `{1e-2, 3e-3, 0.3, 2.0, 63.5}` with `(n_start, n_end)` in `{(1, 1), (1, 2), (1, 1000), (7,
4096), (1, 20000)}` (25 records); G-T1's three rungs (3 records); and refused records: `p1 = NaN`, `+inf`, `64.0`, `-64.0`;
`n_start = 0`; `n_start = 1.5`; `n_end = 0.5`; `n_end < n_start` (`(5, 4)`); `n_end = 16,777,217`; `n_start = NaN` (10
records); then a batch with `count = 0` and one with `count = 1025`. Each batch's return and `sxm_tensor_refusals()` after it are
pinned.

## 5. The bar's remainder, derived

`sum_{m=1}^{N-1} m^(-1/2) = zeta(1/2) + 2 sqrt N - N^(-1/2) / 2 + N^(-3/2) / 24 - ...`; times `p_1 = 1 / (2 sqrt N)` this is `1 +
zeta(1/2) p_1 - p_1^2 + p_1^4 / 3 - ...`, so the offset is `(2 + zeta(1/2)) p_1 - p_1^2 + p_1^4 / 3`. The remainder `p_1^4 / 3`
is below `1e-9 p_1^2 / 10` at `n_e = 1e4` and smaller at the other rungs: the stake's `p_1^2 / 10` leaves the walk's rounding (the
phase read to about `1e-13`) and the remainder far inside it. Nothing here moves the bar.

## 6. Constants (the stake's, and `first_heat2_cosmo.rs`'s for the units)

`M_Pl = 1.220890e19` GeV, `M_red = M_Pl / sqrt(8 pi)`, `h = 1.66 sqrt(228.75)`, `g* = 228.75`, `A_s = exp(3.044) x 1e-10`, `r = 0.036`
(`0.032` labelled), `T_0 = 2.7255` K, `g*s,0 = 3.909`, `g*rho = 3.3826`, `k* = 0.05 Mpc^-1`, `hbar c = 1.973269804e-16` GeV m, `1
Mpc = 3.085677581491367e22` m, `k_B = 8.617333262e-14` GeV/K, `zeta(1/2) = -1.4603545088095868`, `n'` per width as section 3.

## 7. Plants (each a one-line change to a copy, or to a host copy; every one run before any gate is read)

| # | plant | must turn red | landing (on paper) |
|---|---|---|---|
| TP-H1 | `t = 1/H` | G-H1 | `z_first` `0.00770` and `0.00496`, `T_1` `2.44e18`, `1.30e18` |
| TP-H2 | `R = a` | G-H2 | every ratio halved: `0.3759` per cell area at `a = 1` |
| TP-T1a | matter-era momentum (fragment copy) | G-T1 phase, every rung | phase about `3 p_1 n_e^(1/3)`, `0.15` to `0.32` against about `1`: offset near `-0.7` against a bar of `p1^2/10` |
| TP-T1b | friction `(1 - p)` per step (fragment copy) | G-T1 `|v|` | `|v|` falls to about `exp(-1)`: `0.63` off against `1e-12` |
| TP-T2 | `M_Pl` for `M_red` | G-T2 | `T_max` `2.397e16` GeV |
| TP-T3 | Fermi-Dirac occupation | G-T3 | `0.875` of `pi^2/15` |
| XT-P1 | a copy of the fragment that applies `p_(n+1)` on the step from `n` (the step convention moved) | XT1; and G-T1's phase | every record with a step: bits differ; G-T1 offset moved by about `-p_1`, two thousand to twenty thousand times the bar |
| XT-P2 | a copy with the finite test on `p1` removed | XT2 | the `NaN` and `+inf` records accepted (NaN outputs), `refusals_t` two lower |
| XT-P3 | an import added; a `memory.grow` in a dead function | XT3 | the module |
| XT-P4 | one constant of an earlier fragment changed (`b1_table_l1.wat`'s `L1_C1` last digit) | XT0 (b), (c) | the module without `f0` differs from `95270a45`'s; the printed body of `l1_sincos`'s table global differs |

## 8. The build (one step, in order)

1. the referee `walkx/tensor.rs` and `fh3t_ref.rs`; 2. the fragment `f0_tensorx.wat` and the joined `kernel.wasm`; 3. `pinst.json`;
4. the host `fh3t.mjs` (gates, G-AGREE, the read); 5. the plant copies, run, each landing recorded; 6. XT0 to XT3 and the stake's
gates read; 7. the read, twice. Records under `conformance/omega/first_heat3_run/b3/`. Every job through
`~/.local/bin/grace-sched run --owner holon --kind "FH3 <what>" --peak <GB> --priority low --wait 86400 --timeout <s> -- nice -n
19 <cmd>`, one at a time, at most two threads, `CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/target-fh3`. No card.
