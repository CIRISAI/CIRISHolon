# Blind review of RANK_JOIN1_AMEND1.md (draft e1ff437d) and FIRST_HEAT3_AMEND1.md (draft 470ed653)

One fresh agent (model opus), 2026-12-09, read-only, numerical checks off every staked point (closed-form arithmetic on banked
numbers only, scratch `review2/arith.mjs`). Verdict: **FREEZE AFTER FIXES** for both. As returned, condensed to its items:

## RANK-JOIN-1 amendment 1
MUST-FIX: (1) section 0 overstates the lane's state (XW6 not read, no letter; the record is LANE_W_LOG.md); (2) G-PIN must require
`T*` to six figures `1.87674e16` as the stake does; (3) disclose that `k1 = washout_k(..) = 2.8641866` implies the engine's
`m* = 0.782072` meV while the stake's `m* = 0.782187` (`m1/m* = 2.8642216`): G0, the band and `r_x` keep the stake's `m*`, G-PIN
uses `k1`'s bits; (4) G-IDENT's `1e-4` is wrongly derived (the stop gives a half-width `5e-6`); replace by the actual offsets and
state that `r_x = 0.9992` at four figures (K_x in (2.864159, 2.864302]) is the deciding test; (5) the identity is to be checked at
every point where `T*` is read, a failure giving RJ-NOT-READ; (6) G-IDENT's plant: no sign change convicts; compare `r_x` with
`1.92861` to six figures; (7) RJ-NO-ROOT cannot fire as written (a G-MONO point with no root turns G-MONO red; "T*(K_e) not
printed" includes no root): a G-MONO point with no root is printed NO ROOT and does not make G-MONO red; RJ-NOT-READ reads "a root
exists at K_e and the largest fails the 1 % check"; (8) the stake's one-root decision is taken when G-MONO is green and no grid
crossing lies in the band; otherwise the grid decides; (9) "g > 0 throughout" needs every grid point read; an unread point sends the
case to RJ-NO-ROW; (10) a jump of the largest root can look like a crossing: print `nroots` and `n*` at both bracket ends, count a
crossing only with equal `nroots` and `|g(Ka)| + |g(Kb)| <= 2(1 + s_max) 1e-5 G`, else "jump of the largest root" (an in-band
jump or stopped bisection with no other qualifying in-band crossing gives RJ-NO-ROW); (11) the grid has 37 points; (12) the named
host and referee files are `rank_join1.mjs` and `lanew_ref.rs`; (13) the gate order is G-ARITH, G-PIN, G-READER, G-MONO, G-IDENT.
SHOULD-FIX: (1) FRAME-JOIN-1 R3's text says 41 points on [1e-3, 1]; the record was printed with 150 on [1e-8, 2] (`frame_join.rs`
line 83): cite and disclose; (2) RJ-MISS-LOW is unreachable on a grid ending at 4.04901; say so; (3) print adjacent pairs where
`K T*` decreases; (4) derive the stop rule (1e-5 gives K_x to 5e-6; 40 steps never binds); (5) a lane refusal prints REFUSED and
that K is not read; RJ-NO-ROOT needs `solve_ok = 1` and `nroots = 0`; (6) no read before FIRST-HEAT-3's G-A row 1 is green; (7)
disclose that the runner existed before this file, unrun; (8) SPEC_S1X_AMEND8 is the before-build binding; (9) label step 4.6's
beside line and say whether it is bisected; (10) G-ARITH's plant must go through the host's and referee's `T*` with `g* = 106.75`;
(11) print the record's `1.1667e16` beside `1.17e16`.
CODE: provenance (letter, instrument commit, table sha256); G-PIN six figures; gate status and G-A row 1 read by the host; identity
at every read point; plant-with-no-crossing wording; RJ-NO-ROOT reachability; the 33 grid K from the referee's geomspace (glibc),
host mode reading the K list from raw.jsonl; 37 points; g = 0 at the last read point; the one-root decision's role; the beside
line; refusals in lanew_run.mjs (`solve_ok`, refusal counts, a refused grid not aborting the run); jump detection; "throughout";
the hard-coded target directory.

## FIRST-HEAT-3 amendment 1
MUST-FIX: (1) A2 must be readable once G-A is green, A's branch taking whatever B gives (A-ACCEL needs B-NOT-READ to be possible);
(2) plant 2 convicts nothing unless the true cell's order is inside [0.98, 1.05] (the mislabelled ladder's order is 1.5 on paper);
(3) plant 1's row 3 must compare the plant's kernel A with the record's A_th; (4) the letter condition (a) under ruling 7, XW6
unread, the record LANE_W_LOG.md; (5) G-A pins crate 4's base-grid `late_source` while A2 uses `first_heat2_a2.rs`'s `late_on` on
`ext_grid`: the owed SPEC_S1X_AMEND8 amendment must rerun G-A's rows on the A2 builder at `z_s = Z0` (FIRST-HEAT-2's G-A2) and
G-A2x with its step plant before A2 is read, and name each width's builder (at a = 1, z_first lies above Z0 and snaps up a grid
point).
SHOULD-FIX: (1) plant 1 changes N_i and z_s together: run N_i = 0 at z_s = Z0 (FIRST-HEAT-2's G-A2 plant) and print the late-z0
empty start against the record's A_late as a positive control; (2) row 3's bar is `6.64e-8`, 5.8e-5 of A_th: print the ratio and
whether the kernel's `{:+.7e}` string equals the record's, deciding nothing; (3) "committed before its build" is not accurate: the
before-build binding is SPEC_S1X_AMEND8; (4) "then G-A" in the order of work is a sequence, not a dependency.
CODE: `gate_w/fh3_ga.sh` does not exist; nothing yet checks row 3's bar, the record's string, the true order or the plants.

Checked and found correct: the 1 % direct check is FRAME-JOIN-1's R3 rule; every G-ARITH, G-READER and G-PIN figure matches the
stake and the record; the band edges are grid points; G-A's three-row restatement matches lane W's contract; the referee's wire
format matches the kernel's.
