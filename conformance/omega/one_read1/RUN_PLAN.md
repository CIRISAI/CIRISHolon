# ONE-READ-1, the run plan (checklist)

Stake `../ONE_READ1_STAKE.md`; amendment 1 `../ONE_READ1_AMEND1.md`; amendment 2 `../ONE_READ1_AMEND2.md` (025662c4); amendment 3 `../ONE_READ1_AMEND3.md`
(e82d8d6b); amendment 4 `../ONE_READ1_AMEND4.md` (c9ae9055). Every bar below is taken from these five committed files. Written
2026-12-07 on `omega/one-read1-run`, before any staked row is read on a tier. Every build, gate and run goes through `grace-sched`,
one at a time; GPU runs inside `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`.

**The rule.** No staked row is read on a tier before that tier's outcome letter is written and says what section 4 asks. The
referee's point harnesses refuse a point on the stake's grid, a section 8 point or a gate edge unless `--staked` is passed
(exit 3); `runplan_offgrid.txt` is each harness run at a point the stake does not stake.

## 1. The tiers and what each must certify

| tier | branch, state on 2026-12-07 | exports the reads need |
|---|---|---|
| WC kind 0 (instrument order) | `kernel/wc-build`: certified (a) before amendments; amendment 1 steps 1 to 4 built (axis in the header, carrier 3 TABLE, width scale `wc_wscale`); its letter owed | the axis (`n0`, `n2`), HALF16, CORNERS, TABLE (NODES45, HELD108), `wc_wscale`, the beat and the rent |
| WC kind 1 (`bloch`, host-written `BM0`, `BM1`) | SPEC_WC amendment 2 frozen at 47763e9c; build owed | the kind selector, `bcount`, WA4 (iii) in both kinds |
| TS kinds 0, 1, 4 | SPEC_TS frozen at 8b8c76ff; step 1 of 8 built (944b21c6) | `ts_frames`, `ts_params`, `ts_sector`, `ts_net`, `ts_sixteen`, `ts_word`; kind 0 at step 3, kind 4 at step 5, kind 1 at step 6 |
| lane R `sxr_read` (instrument order) | `kernel/s1x-build`: XR3 (1) green under SPEC_S1X amendment 4 (193f9142, 2ff393f3); letter owed | `sxr_read` at `L = 12`, V-C, place 0; the axis and the width per call; the plane's `d` |
| lane R `sxr_kread` (`kraus`) | SPEC_S1X amendment 5: blind review applied, to be committed alone by the lead | `sxr_kread(sigma2, c0, s1)` |
| the referee | `holon-closure`, `holon-baryo` on this branch | none |

## 2. Every row

Form: **C** carrier form (`apply_flavour`, `apply_sector`, `Block::read`; the instrument's order), **O** operator form (`bloch`,
`kraus`), **D** `bloch_minus_identity`, **Dil** `dilation` and `reduce`. Harness: **R** the referee's, **H** the tier's host.

| row | form | tier, export | referee harness | tier host |
|---|---|---|---|---|
| G0 (i), (ii), (iii) at `L = 2` to `4` | all against `bloch`, `read_matrix`; (iii) Channel::A against `kraus` | referee | read: `one_read1 g0`, `one_read1_baryo g0` (PASS) | none |
| G0 (iii) at `L = 12`, bar `B(n, h)` (amendment 4, item 4), plant A4-P1 | Channel::A against `kraus` | referee | read: `one_read1 g0l12` (PASS, largest `1.740e-2` of `B`; A4-P1 caught) | none |
| G1 RENT-CUT-1, thirds, WC against `Held` | C | WC kind 0 | read: `records` (REFEREE_G1_G5) | owed |
| G1-op | O | WC kind 1 | read: `records` | owed |
| G2 eight moments, offset 1, `A_phys(10|01)` | C | TS kind 0, `ts_sixteen`, `ts_word` | read: `one_read1_baryo records`, `exact` | owed |
| G2-op | O | TS kind 1 | read: `records` | owed |
| G3 CPT identity, dilated net, A4, A5 | C; Dil for the identity | TS kind 0 and kind 4, `ts_net` | read: `records`, `exact`, `plants` (P1) | owed |
| G3-op | O | TS kind 1 | read: `records` | owed |
| G4 AS1 (iii) `1296 of 1296`, `Gamma_1` within `5e-8`, untouched classes `<= 3.543e-13` on the referee, `<= z_R = 1.3642e-11` on the kernel and device (amendment 3) | C (`Block::read`) | lane R `sxr_read` | read: `g4amend2` | `mr1_run.mjs` reads AS1 for MOVING-READ-1; the ONE-READ row is owed |
| G4-op, `Gamma_1` against the instrument within `e_first`, against the banked value within `e_first + 5e-8` (amendment 2 (d2)) | O (`kraus`) | lane R `sxr_kread` (SPEC_S1X amendment 5; XK6 is its tier comparison off the point); the referee until certified | read: `g4`, `g4amend2` | owed |
| G5 N1, N3 to N5, the eight node rates, CORNERS states 0 and 1 | C | WC kind 0, TABLE | read: `records` | owed |
| G5 N2 the origin, `K` at `6 u` | C | WC kind 0 | read: `amend2` | owed |
| G5-op, N2 at `129 u` | O | WC kind 1 | read: `amend2` | owed |
| G6 (a), (b) | no read | referee | read: `g6` (PASS) | none |
| G6 (c) | Dil | TS kind 4 | read: `one_read1_baryo plants` | owed |
| G6 (d) | C | lane R `sxr_read` | read: `g4amend2` | owed |
| G6 (e) at `chi = 60°` and the diagonal, `s = 1`, places 1 to 14 (amendment 4, item 1) | C | WC kind 0, HELD108, `wc_wscale` | **built**: `one_read1 share 60 1`, `share diag 1` | owed |
| G7 `chi = 0` | C | WC kind 0 | **built**: `share 0 <s>`, `upkeep 0 <h>` | owed |
| G7 `p` edges (108 cases), EXACT | C | TS kind 0, `ts_net` at `p = 0, 1` | read: `exact`; **built** per point: `one_read1_baryo excess K 0|1 kappa` | owed |
| G7-op | O | TS kind 1 | read: `records` | owed |
| G7 the origin at every `(chi, h)` | C | WC kind 0 (CORNERS state 0) | **built**: `one_read1 upkeep chi h` | owed |
| G8 | C | referee | read: `g8` (PASS) | none |
| G9 nodes and N4, N4's bar `max(1e-12 Gamma, 16 u beta)` | D | referee | read: `g9`, `g9diag` under amendment 1 (`g9_amend1.txt`: PASS, N4 at `0.226` of the bar, A1-P1 caught at `2.252e6`) | none |
| R1 at the 18 floor-2 points | C, O beside | TS kind 0, `ts_sixteen` | **built**: `one_read1_baryo r1 p kappa` | owed |
| R2 at the 18 `(chi, s)` | C | WC kind 0, HELD108, `wc_wscale` | **built**: `one_read1 share chi s` | owed |
| section 8, the upkeep on HALF16 place 0, 30 points and 4 beside | C, O beside | WC kind 0 | **built**: `one_read1 upkeep chi h [delta a]` | owed |
| section 8, the upkeep on CORNERS `{0}`, `{0, 5, 10}` | C | WC kind 0 | on WC's referee (`holon-kernel-ref` `words.rs`, axis since WC amendment 1 step 1) | owed |
| section 8, the excess per decay at 54 points; floor 2's unit `X` | C, O and Dil beside | TS kind 0 (kind 4 for Dil) | **built**: `one_read1_baryo excess K p kappa`, `bias_scan`'s `a_lim` (amendment 4, item 3); `X` from `r1` | owed |
| section 8, campaign 139 (`C_p`, `C_n`, `C_16`, `R1`, `N1`) | C | WC kind 0, CORNERS | on WC's referee (`words.rs`; `wordcost.mjs` reads the record's point) | owed |
| section 8, campaign 131 (i), (ii), (iii); `T_b = 512`, turn about `(1,-1,0)/sqrt 2`, control `(1,1,-2)/sqrt 6` at `1e-2` (amendment 4, item 2) | C | lane R `sxr_read`, per-beat width, axis, `d` | **built**: `one_read1 lane4 diag 2/512 eta eps d [--turn 112]` | owed; check that `sxr_read` takes the axis per call |
| section 7, floor 4's class sweep (4 axes x 4 widths) | C | lane R `sxr_read` | **built**: `one_read1 lane4 <axis> h 0 0 3` | owed |

Off the grid (`runplan_offgrid.txt`): `r1 0.4 0.05 17` reads `0.1071 %`, P10's clean line; `excess 17 0.4 0.7` carrier bits equal
the instrument at all six rungs; `share 50 1 --selfcheck`, 0 of 3,240 values differ from `share_modes`; the four `lane4` points read
the instrument order on 24 modes.

## 3. Choices the record did not fix

Ruled and fixed by amendment 4 (c9ae9055): G6 (e) on places 1 to 14; campaign 131's `T_b = 512` and its turn with the control;
the excess by `bias_scan`'s `a_lim`. The harnesses follow it.

## 4. Derivations corrected, bars unchanged

- **Amendment 2 (d2)'s `E_R`.** It takes `| |P| |_2 = (sum |phi_i|)^2 = 24`, the sum of `|P|`'s entries; `| |P| |_2 = 1`. With the
  right norm the `K0` term is `2.015 gamma` and the `K1` term `0.015 gamma`, and one period's total is `200 u` at `n = 48`,
  `h = 2/512`, below the committed `E_R = 256 u`, which stands. The corrected derivation is SPEC_S1X amendment 5, section 5
  (found by that amendment's blind review).
- **G0 (iii)'s `1e-15`** was read on the referee at `L = 2` to `4` (worst `8.3e-17`). It is not derived there or at larger `L`:
  one application's derived bound is about `52 u` at `L = 4` and `168 u = 1.87e-14` at `L = 12`. Amendment 4, item 4 adds G0 (iii) at `L = 12`
  under the derived `B(n, h)` and corrects amendment 2 (d1)'s citation; read on the referee, PASS.

## 5. The gate order and what each letter must say

1. The referee's gates, all read and PASS: G0 (i) to (iii) at `L = 2` to `4`, G0 (iii) at `L = 12`, G6 (a), (b), G8, G9 under
   amendment 1. The referee half of G6 (e) runs with WC's letter (its points are staked).
2. Plants on the referee: P1 to P3, P5 to P10, A1-P1 to A1-P4, A2-P1 to A2-P5, A4-P1 landed. P4 lands on lane R.
3. Each tier's letter, then its gates, then its rows:
   - **WC amendment 1, (a) or (b):** the axis, TABLE and `wc_wscale` bit for bit with `Held` and `p_modes_scaled`. Then G1, G5,
     G6 (e), G7 (`chi = 0`, the origin), R2, section 8's upkeep and campaign 139.
   - **WC amendment 2, (a) or (b):** kind 1 and WA4 (iii) in both kinds. Then G1-op, G5-op and N2 at `129 u`.
   - **TS, (a) or (c):** kinds 0, 1 and 4 (steps 3 to 6). Then G2, G3, G6 (c), G7's `p` edges, the op rows, R1 and section 8's
     excess.
   - **Lane R under SPEC_S1X amendment 4:** `sxr_read` certified, with P4 caught. Then G4, G6 (d), section 7's floor 4 and
     campaign 131. **Amendment 5's letter:** `sxr_kread` certified. Then G4-op on the kernel.
4. Branches, exactly one, in the stake's order: NOT-READ, SPLIT, FAULT, CLASS-BROKEN, ONE.

## 6. The ONE-READ hosts each tier owes (none exists yet)

Each host is Node, in `engine/kernel/`, runs only after its tier's letter, refuses a staked row before it, and writes a plain-text
record and its JSON into `conformance/omega/one_read1/`. The referee's numbers for the same rows come from the harnesses of section 2.

**WC, `engine/kernel/oneread_wc.mjs` (on `wclib.mjs`), writes `tier_wc.txt`, `tier_wc.json`.**
- G1 (RENT-CUT-1, the thirds, WC against `Held`): `wc_carrier`, `wc_axis(n0, n2)`, `wc_params(delta, h, a, flags, T)`,
  `wc_reads(lo, hi, mask)`, `wc_beat(pump)`, `wc_rho`, `wc_rent`.
- G1-op, G5-op, N2 at `129 u`: the same with `wc_kind(1)` and `wc_bmat(slot, q, x)` (amendment 2).
- G5 (the eight node rates, N1 to N5, N2 at `6 u`, CORNERS states 0 and 1): carrier 3, `wc_table`, `wc_gtab`, `wc_mode`, `wc_fset`,
  `wc_flav` (the beat map's columns from basis vectors).
- G6 (e), R2, G7 at `chi = 0`: HELD108 on the table with `wc_wscale(s)`, `D_k(p)` at `T` up to 4096 on both ladders.
- G7's origin, section 8's upkeep and campaign 139: HALF16 and CORNERS under the masks `{0}`, `{0, 5, 10}` (`wordcost.mjs`'s
  `rentRun` is the model).
- From the builder: amendment 1's letter; amendment 2 built and its letter; confirmation that the table carrier runs the held ladder
  to `T = 4096` at a scaled width.

**TS, `engine/kernel/oneread_ts.mjs`, writes `tier_ts.txt`, `tier_ts.json`.**
- G2, R1, section 8's unit `X`: `ts_frames(m, decays)` on FRAME-SIXTEEN-1's tables (`edges_tau(3n)`, `n` in 32, 64, 128),
  `ts_params(p, kappa, 0, 0, 1, 1)`, `ts_sixteen(j, b)`, `ts_word(mask)`.
- G2-op, G3-op, G7-op: the same at kind 1.
- G3 and section 8's excess: `ts_net(ER, RE)` on `edges_geo(n)`, `n` in `FRAME_LADDER`; `a_lim` formed by the host as `bias_scan`
  does; A4 and A5 on the flat and reversed tables; the dilated column at kind 4 (`ts_params(p, kappa, t_odd, 4, 1, 1)`).
- G6 (c), the CPT identity: kind 4 against kind 3 with `t_odd = 0`, and P1 through `t_odd = 0.3`.
- G7's `p` edges: `ts_net` at `p = 0` and `1`.
- From the builder: steps 3 to 6 built and the letter; `MAXF` at or above the longest table (`edges_tau(384)` and `edges_geo(512)`
  at `K = 100`); `tsframes` writing the tables at every `K` of the grid.

**Lane R, `engine/kernel/gate_s1x/oneread_r.mjs`, writes `tier_r.txt`, `tier_r.json`.**
- G4, G6 (d), section 7's floor 4: `sxr_subs` (V-C), `sxr_block(12, k0, k1, k2, 0, n0, n1, n2)`, the class state by `sxr_rho_set`
  (three momenta, as G4's `psi_lc`), then per beat `sxr_read(0, sigma2, h)`, `sxr_walk()`, `sxr_fid()`; `rate_fit` and the Richardson
  combination in the host; the untouched classes against `z_R`.
- G4-op: the same with `sxr_kread(sigma2, c0, s1)` (SPEC_S1X amendment 5), weights from `kraus`'s expressions.
- Campaign 131: (i) `h` per call; (iii) `sigma2` from the plane at `d = 0` and `+2`; (ii) the axis per beat.
- From the builder: lane R's letter and amendment 5's; a way to change the read's axis between beats without rebuilding the block or
  resetting `RHO` (`sxr_block` takes the axis; campaign 131 (ii) needs it per beat, or an amendment says how it is done).
