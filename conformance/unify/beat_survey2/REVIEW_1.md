# REVIEW_1 of BEAT-SURVEY-2 (STAKE_DRAFT.md), adversarial, before freeze

Reviewer checks were pointwise only (numpy, one process, `nice`): U products, spatial vertices at one generic (k, q), cone
Jacobians, fold radii on rays, screw residuals, arithmetic. No cargo target built or run; no band integral (route-R or any
integral over F) evaluated on any beat. Scratch files of the reviewer are in `.../scratchpad/rv/` (not the draft's dir).

Marks: BLOCKER = the run would be unreadable or the stake cannot be falsified as written. FIX = repair before freezing.
NOTE = no change needed, or for the record.

## BLOCKERS

### 1. BLOCKER. "Separated" can never be true, so H(r) cannot occur and every survey ends in branch 8

Text: "The readings at a beat are separated when every pair differs by more than `4 e_R^c`" and "H(r): ... hits reading `r` alone
(readings separated)".
The readings table has coincident cells in EVERY column that matters: B = B' (and I, C) at every f = 3 beat (b1: B = B';
d6, d7, d9, Pmirror: B = B' = I = C); A = B at PP, e2, e4. "Every pair differs" is therefore false at every beat except possibly
none. Consequences, each following from the draft's own table (arithmetic recomputed, item 14):
- d6, d7, d9 can never be H(A) (B, B', I, C coincide at 0.0205144), so S5 ("the test of reading A") cannot return H(A) or kill A.
- b1 can never be H(B) (B = B'); S6 lists "H(A), H(B), H(C) or O" and H(B) is unattainable.
- PP can never be H(I) or H(C) (A = B at 0.0058640).
- So the survey is always branch 8 "Undecided" or branch 7. The stake is not falsifiable on its central question.
The draft's own sentence "the smallest gap in the table is 0.0039 (PP, A against C)" already uses distinct-value gaps, so the intent is
classes of equal predicted value. Say so.

Replace the bar paragraph's separation sentence and the "Staked / Per beat" list with:

> At each beat the readings that have a value there (I is n/a at b1; C is n/a at e2, e4) are grouped into classes: two readings are in
> one class when their values differ by at most `4 e`. A class is a set Q of readings that this beat cannot tell apart.
> Per beat, one outcome:
> - **N** no price: C1 or C3 fails (no first band, or no regulator-free price on it).
> - **D** a price, axes differ: C1 and C3 hold, C2 fails.
> - **G** unreadable: a beat-level gate fails (G-F, G-test, G-sing, G-L, G-V, the derivative self-check). Reported with the gate.
> - **H(Q)** C1 to C3 hold and `X` is within `2 e` of the value of exactly one class Q (Q may hold one reading or several).
> - **O** C1 to C3 hold and `X` is within `2 e` of no class value. O applies whether or not the readings are separated.

U is deleted.

### 2. BLOCKER. Branches 3 to 8 overlap and leave holes; branch 4 hides I behind B; branch 5 is unreachable; first-applicable order resolves ties silently

Holes and overlaps, with the reading each produces:
a. **O against U.** "O: hits no reading" and "U: readings not separated" both hold for Pmirror when its `X` differs from P's (S4 says
   "a difference is the finding"). Pmirror is "U always", so the finding falls in no branch (branch 7 needs a SEPARATED O beat).
b. **Branch 4 "H(B) or H(I)" against branch 5.** At f = 3 beats a hit at 0.0205144 is simultaneously B, B', I, C. With first-applicable
   order, any survey whose only separating beats are f = 3 beats is labelled branch 4 "bits (five fixed)", though B', I and C fit
   equally. B' (branch 5) can fire only via PP. And "H(B) or H(I)" lets one beat support B and another support I (an I-only truth
   is labelled B). B and I are the two readings the owner most wants split (a count of bits against a property of the walk); only PP
   splits them (B = 0.0058640, I = 0.0205144), and branch 4 merges them.
c. **B and B' when only PP separates them**: PP is the only beat with f != 3 that carries the screw (e2, e4, PPrev, S, control fail it).
   If PP is G (item 8), B, B', I, C are indistinguishable by this survey; the draft has no branch for "A decided, the rest not".
d. **Branch 2 "every beat other than P is N or D"** is false-by-default when a beat is not run or is G.
e. **Branch 3 "at least one separated beat and every separated beat is H(A)"** is satisfied by a lone PP hit at 0.0058640 (A = B)
   under any reading of "alone", and would then be labelled A, with B equally supported.
Replace the branch list with intersection logic (no order dependence):

> For every readable beat that passes C1 to C3, the outcome H(Q) says: the reading is in Q. A reading that has no value at a beat
> (I at b1, C at e2, e4) is neither supported nor excluded by it. Let R* be the set of readings consistent with every H(Q) beat
> (intersection of Q over the H beats, each Q enlarged by the readings n/a there).
> 1. **Instrument fault:** G-P, G-U, G-screw (covariant lists), G-Ward or G-table fails on a real run, or a plant is not caught
>    by its named gate. A beat-level gate failure is outcome G, not this branch.
> 2. **P alone:** every readable beat other than P is N or D, and there is at least one.
> 3. **No reading is general:** some readable beat that passes C1 to C3 is O (this includes Pmirror differing from P, reported as
>    its own finding S4), or R* is empty.
> 4. **One reading survives:** R* is a single reading: name it (A, B, B', I or C), and list the beats that decided it.
> 5. **Several readings survive:** R* has more than one reading: name the set and the beats that would split it (e.g. "B, B', I, C
>    survive; only PP separates B, B', I, C and PP is G").
> 6. **No readable beat passes C1 to C3 except P and unseparating beats:** this is branch 5 with R* equal to all five readings.
Branch numbering of the draft's 3 to 6 becomes the single branch 4 plus branch 5. S5 then reads: "d6, d7, d9 are each H(A) or H(Q)
with Q = {B, B', I, C} or O; the first removes B, B', I, C, the second removes A".

### 3. BLOCKER. Branch 1 "any gate fails" fires on the plants and on beats that are meant to fail gates

The plants are "caught by" gates, i.e. the named gate FAILS on the plant run, and S3 beats (e2, e4, PPrev, S, control) fail G-screw by
design ("the plants and non-covariant beats must exceed 1e-3"). "Branch 1: any gate fails" then fires on every executed run.
Replace the sentence in the branch list by the branch 1 text of item 2 and add to the Gates section:

> Gates are of two kinds. Instrument gates (G-P, G-U, G-Ward, G-table, G-screw on lists marked covariant) fail the survey. Beat gates
> (G-F, G-test, G-sing, G-L, G-V, derivative self-check, E1) fail only their beat, which becomes outcome G and is excluded from the
> branches. G-screw on a list marked non-covariant is an expected-fail check: it must exceed 1e-3, and its passing is the fault.

### 4. BLOCKER. E1 as staked fails on P itself

Text: "E1 shell-flat (C1). The shell sums on `r in [1e-6, 5e-2]` have no drift: each of ten log-spaced panels below `1e-7` in absolute
value".
The record already shows the non-log part of the shell sum. `routeR_L3.txt`, `routeR_L4.txt`: "dropped core estimate (shell [1.0e-6, 8e-6]
/ 6.39): -8.03e-7 -6.54e-7 -5.98e-7 in the PV integral" (the PV integral is `tot`, `-6.1355`, before the `(2 pi)^-3`). The shell
integral of the degree -2 remainder is `c (r2 - r1)` with `c = -0.80, -0.65, -0.60` (j = 0, 1, 2). A panel [1e-6, 3e-6] is already
`1.6e-6`, sixteen times the staked `1e-7`; the top panel [0.017, 0.05] is `0.026`. The gate fails on the banked beat P, i.e. P is
branch 1 by the draft's own rule, or the threshold is meaningless.
What measures the logarithm is `D_j(r) = r^3 * mean over the sphere of g_j`: zero for a pure quadrupole, `c r / (4 pi) = 0.064 r` from
the non-log part at P (6e-6 at r = 1e-4, 6e-5 at r = 1e-3), and `N (N^2 - J^2)/(4 J^3) = 1.5` for b2. The drift per unit `ln(1/RMIN)`
in X is `D / (2 pi^2)`, so with `ln(1/RMIN) = 13.8` a D of `1e-4` would move X by `7e-5`, more than `e_R` at P. So the threshold must be
set on D at small r, not on panel sums.
Replace E1 with:

> **E1 shell-flat (C1).** At `r = 1e-5` and `r = 1e-4` the angular means `D_j(r) = r^3 <g_j>` (Gauss-Legendre sphere rule of the main
> part) satisfy `|D_j| <= 3e-5` for every j, and `|D_j(1e-4) - D_j(1e-5)| <= 3e-5`; the dropped-core estimate is below `1e-5`.
> Predicted: P `|D| <~ 1e-5`; b2 `D = 1.5` (drift `3/(4 pi^2) = 0.0759909` per unit `ln(1/RMIN)`, positive: `g_j` has a positive mean for N > J).
> Run on P first (it is banked and costs nothing) and print D beside the threshold.
The 3e-5 sits `1e-5 / 3e-5` above P's expected non-log D at r = 1e-4 (6e-6) and `5e4` below b2's; it is on no table edge.

### 5. BLOCKER. `screw_residual_list` in `lorentz3.rs` takes `list[..5]` as the first frame, so G-screw fails on b1, b2, d6, d7, d9

Text: "Screw is `screw_residual_list` (scratch, 1,000 points; pass is `~1e-15`...)" and "G-screw. `screw_residual_list < 1e-12` on every
candidate marked covariant".
`engine/crates/holon-unify/src/lorentz3.rs` ~line 267: `let fa = walk_matrix(&list[..5], k);`. The doc comment says "a list whose first
five entries are a frame". For frames of 3, 6, 7 or 9 entries `fa` is wrong. I re-implemented the Rust function exactly (same
`cyc_rot`, min over `R` and `R^+`, 200 random k) and got: P `1.0e-15`, Pmirror `1.0e-15`, PP `1.3e-15` (fine, 5-entry frames) but
b1 `1.88`, b2 `1.89`, d6 `1.93`, d7 `1.97`, d9 `1.97`. With the first frame by label (the draft's `screw.py`) all of them pass at `1e-15`. So the
table's screw column is the draft's scratch, not the Rust gate it names, and as staked G-screw would send b1, b2, d6, d7, d9 to
"instrument fault". The broken_reversal plant is caught either way (`1.91`).
Fix in Code owed (add at the top of the list): "`screw_residual_list`: `fa = walk_matrix(&list[frame_blocks(list)[0].0..frame_blocks(list)[0].1], k)`;
the table's screw column is then reproduced by the Rust gate to `1e-14`." Change the table header from "`screw_residual_list` (scratch...)"
to "first-frame screw residual (scratch, `screw.py`; the Rust function needs the one-line fix in Code owed)".

## FIXES

### 6. FIX. G-L's radius range is too large, and its tolerance should be shown to pass on P before the freeze

Text: "At 20 points `r in [1e-4, 1e-2]`, exact `g_j` against `N [3 N^2 ...]/(8 J^3 r^3)` within `1e-3` relative."
The degree -2 remainder is, from the P record, about `0.064/r^2` in the angular mean against `0.25/r^3` leading, i.e. a relative
`~0.26 r` in the mean alone (`2.6e-3` at r = 1e-2, above the `1e-3` tolerance; the direction-dependent part is not bounded by the
mean). So G-L fails on a correct evaluator at the top of its own range. Replace with:
> At 20 points `r in [1e-5, 1e-4]` (directions spread over the sphere), exact `g_j` against the local form within `1e-3` relative; and
> at r = 1e-3 the relative residual is 5 to 20 times its value at 1e-4 (the remainder is `O(r)`).
Add the clause "G-L is first run on P, whose evaluator is banked, and its P row is printed in the stake before the other beats are read".
Also: G-L is the only gate named for the hard-coded `3`, but `3.0 * photon_w_band` in `steps` only sets the finite-difference step
size (`rho_res = min(t, 2 pi - t)`), so a wrong `N` there leaves g_j at the origin untouched and G-L cannot see it. See item 9 for the
self-check gate that does.

### 7. FIX. The bar: `e_R^c` is not derivable before the run, "level 4 decides" is undefined, the `1e-3` trigger is redundant

Derivable before the run? No. `e_R^c = |X^(3) - X^(2)|` is a property of the run it judges, so the window is set by the data. Two failure modes:
a lucky small `e_R^c` (levels 2 and 3 agree by accident) makes a narrow window and turns a true hit into O; a poorly converged beat
(b1's `R_IN = 1.0` is 0.025 inside its nearest fold; PP's fold) can have levels 2 and 3 move together and be off by more than `e_R^c`.
The P record shows what a true error looks like: `X^(2)-X^(3)` was `4.4e-5` but level 3 was `1.2e-6` from the formula, and level 4
(banked, `0.0205137979`) is `6.4e-7` from it while its own step from level 3 is `5.5e-7`.
Replace the bar paragraph's first two sentences by:
> For each beat `e = max(|X^(3) - X^(2)|, 4.4e-5)` over the three axes' mean `X` (the floor is P's own level 2 to 3 change; no beat gets a
> window narrower than P's). A reading is hit when `|X^(3) - x_r| <= 2 e`.
> The outcome is read at level 3 and stands only if level 4 lands within `2 e` of the same class (or, for O, of no class) and
> `|X^(4) - X^(3)| < |X^(3) - X^(2)|`; otherwise the beat is outcome G (not converging). Level 4 is run for every beat that is H(Q) or O.
One sentence, no new parameter; "level 4 decides" is replaced by it.
Delete "If a beat's own `e_R^c` exceeds `1e-3`, or a gap falls below `4 e_R^c`, level 4 is run": the `1e-3` clause is redundant (the
smallest nonzero gap `0.0039017` over four is `9.75e-4`, 2.5 percent below `1e-3`, so the two triggers sit on one edge) and "a gap"
includes the zero gaps (B = B' and so on), which would trigger level 4 at every beat.
Notation: "`X_3`" collides with the axis index `X_0, X_1, X_2` (S1 uses `X_j`). Use `X^(2)`, `X^(3)`, `X^(4)` for levels.
No threshold sits on a readings-table cell edge once the above is in: S1's `1e-9` is ten units in the last banked digit, S2's `10 percent` is
centred on its prediction, E1 `3e-5` is clear (item 4).

### 8. FIX. PP: the whole fold is near-resonant, not six points, and PP is the only beat that splits B, B', I

Reviewer scan (rays, bisection to `1e-15`): `|Omega(-l) - pi|` on the fold at four directions, P / b1 / PP / e4:
axis `0 / 0 / 0 / 0`; (1,1,0) `0.296 / 1.047 / 0.030 / 0.135`; (1,1,1) `0.190 / 1.347 / 0.039 / 0.108`; (0.3,0.1,0.95)
`0.118 / 0.449 / 0.011 / 0.082`. At PP the electron sits at `U(-l) = -1` (`|v| <= 0.04`) over the entire fold surface, because
`s_PP = 2 s_P^2 - 1` makes `s_PP(l/2) = 0` at `Omega_P(l/2) = pi/4` while the electron's nodal surface `s_P(-l) = 0` is at
`Omega_P(-l) = pi/2` = twice that: the two surfaces coincide to within 2 percent over the whole fold (tangent on the six axis points).
The draft's table says only "PP... `R_IN = 1.0` is outside" and G-sing says the singular points of dF are "exactly the directions toward
which `gen_points` grades" (the six axis directions). At PP that gate cannot pass as worded, and `gen_points` assumption (1) is false
there, not merely "to be re-found". Likewise item 7 of the reasons ("the nearest points are the six axis directions") has been scanned
only for P and b1.
Required in the stake: "PP is run only after G-sing is evaluated at PP. If the boundary has near-resonant points off the six axis
directions (`min over the fold excluding balls of radius 0.1 about the axes of |Omega(-l) - pi| < 0.05`), PP is outcome G with the
inventory, and the survey states that B, B', I and C are not separated by it (branch 5 with R* holding them)." Pointwise numbers for the
inventory are above. The stake should also say now, not after, what PP-specific quadrature is owed if the owner wants PP read: a
boundary patch that covers the whole fold, not six balls.
Also note PP's `RHO_C = 0.25` patch balls (centres at `pi/6`) overlap the inner log-shell region `r < R_IN = 0.47` from `r = 0.27` on; the
`(1 - chi)` weight is applied there only in the wedge, check the inner ball applies it too.

### 9. FIX. "Code owed" misses these P-specific items (each checked in `lorentz3c_formula.rs` and `lorentz3.rs`)

Add, with the file and the line search key:
- `lorentz3.rs::screw_residual_list`: `list[..5]` (item 5).
- `lorentz3c_formula.rs::run`: `let c0 = 1.0 / (24.0 * PI * PI);` is the origin constant `(2/3)/(16 pi^2)` and is fixed by N = J = 3, the
  `(3, 1.8, 0.8)` readout and the C_0 algebra; the stake lists the "divisor 3.0" and "Z = exp(-3 mu)" but not `c0`. See item 10.
- `run`: `q(j) = 0.25 (r^2 - 3 l_j^2)/r^5` (the consistency integral and the angular rule's check) is the N = J local form, correct for b1, d, PP, Pmirror
  but wrong for the b2 plant; the "expect 0 to rounding" line would print a spurious failure there.
- `centres()` returns `+-(pi/3) e_a`; `test` hard-codes `PI/3.0` in the `1/|l - (pi/3) e_0|^2` peak (G-test's `1/d^2` peak). The fold meets the
  axes at `pi/J` (`pi/3, pi/6, pi/4` for J = 3, 6, 4; `2 pi/3` for b2). Without this the G-test peak is not on the boundary at PP, so the
  plant "grading moved off the axes" is not testable there.
- `RHO1 = 0.08`, `RHO_C = 0.25` and the patch construction ("fold tangent to the cube face, `delta_in = 0.43 |delta_T|^2`" in the header comment) are fitted to P's boundary
  geometry; b1's boundary point has different transverse Jacobian (reviewer: singular values of `J_e(-l*)` at `l* = (pi/3) e_a` are P
  `3, 0.683, 0.183`; b1 `3, 2.366, 0.634`; PP `6, 0, 0`), so the fold's tangency and curvature at the six points must be re-measured for each beat.
- The derivative self-check (`selfcheck`, `relA(h,h/2)`, `relA(central, one-sided)`, `relB(h,h/2)`) is printed and never asserted; the stake
  has no gate on it. Add **G-D:** at 10 points of each beat's F the printed self-check values are below `1e-6` (P prints `4e-8`, `2.4e-8`, `1.4e-5` worst).
  This catches a wrong `N` in `steps` (wrong `rho_res`, step straddling a resonance) that G-L cannot.
- Mark `fold_radius`'s `R_IN` assumption: the search starts at `R_IN` and assumes `s > 0` there; the draft's G-F covers this.
- The quadrature is level-tuned (`Lv { nth: 18/26, ... }`): "level 4" (`95,551,488` points) for a beat with a different fold aspect
  (b1, 1.02 to 1.36) is not the same accuracy as P's; this is what the bar's floor and the level 4 condition in item 7 absorb.

### 10. FIX. The "-2/3" is an input to every reading and to the evaluator, so a miss at an N = J beat can be a wrong constant, not a wrong count

`X = -[(2 pi)^-3 PV + c0]` with `c0 = (2/3)/(16 pi^2)`, and every reading is `(K ln f - 2/3)/(16 pi^2)`. The `2/3` cancels exactly:
`(2 pi)^3 (X + c0) = -(pi/2) K ln f`, so `PV = -(pi/2) K ln f` (P: `-(16/9) pi ln 3 = -6.135808`, matching the record). If the contact constant
differs at another beat (the draft marks "EXPECTED, scratch algebra" for b1, d, PP, "not defined" for b2), X misses by a rational while the band integral
may still match, or conversely. Stake the integral, not X:
> Each reading predicts `PV_r = -(pi/2) K_r ln f_r` (C: `ln rho`), a C0-free number; the bar on `PV` is `(2 pi)^3 e` (P: `1.08e-2`, `X`'s
> `4.4e-5`). Report `X` beside it. A beat where `PV` hits a reading and `X` does not is outcome O with the rational difference
> reported as the finding (the contact constant of that beat).
This also makes b1 under C read `PV = 0`, which is its stated meaning.

### 11. FIX. d6, d7, d9: confirmed U identical, vertex genuinely differs; add a gate that the instrument keeps the cut

Check 5 of the brief: `U_d(k) - U_P(k)` is `3e-16` at a generic k for d6, d7, d9. The block-summed spatial vertex `-sum T_s` at one
generic `(k, q)` (q ~ 3) differs from P's by `0.144` (d6), `0.156` (d7), `0.156` (d9) in max element, and by `2e-13` at `q ~ 1e-6`. Algebra:
for adjacent same-axis steps `alpha1 + alpha2 = alpha` the two insertions carry phases `alpha k + alpha1 q/2` and `alpha k + alpha1 q + alpha2 q/2`
against `alpha k + alpha q/2` for the uncut step, weights `alpha1, alpha2` against `alpha`; equal only at `q = 0`. So the vertex differs
at finite photon momentum and the Ward limit (hence the origin analysis and C1) is the same: the d family is a real test, not an empty one.
But nothing in the gates would notice a constructor that silently merges the split (G-U passes, G-Ward passes on the merged list too,
G-screw passes). Add:
> **G-V.** For d6, d7, d9 the first-frame spatial vertex `vertex_spatial_l` differs from P's by more than `0.05` at three generic `(k, q)` and agrees with P's to `1e-9` at `q = 1e-6`.
and the plant "`beat_split_list` returning P's list under the d6 name (a merge)", caught by G-V and by nothing else (G-U, G-Ward, G-screw, G-P all pass).

### 12. FIX. Plant table: three entries are not caught by the gate named, three plants are missing

- "the evaluator's hard-coded `3` ... left in place on PP or e4: G-L": G-L catches the `v_j = 3 p_j` and divisor `3.0` (they scale `B_j`),
  not `3.0 * photon_w_band` (a step size). Name G-D for that one (item 9). `e4` is a known-bad; use PP only.
- "the fold scan's 0.6 cap left in place on b2": caught only if `gen_points` really asserts on NaN. `fold_radius` returns `f64::NAN` and the
  code path then does `len = rf - R_IN`; reviewer did not find an `assert!` in the quoted lines (not verified beyond `grep`). State "G-F (the fold scan returns NaN on a ray) is the gate; the assertion in `gen_points` is to be added", or drop the claim.
- "the grading of `gen_points` moved off the axes: G-test and G-sing" works for P and b1 only; for PP see item 8 (the G-test peak is hard-coded at `pi/3`).
Missing:
- **the `1.12` cut in `in_f` left on b1** (`r_f` up to 1.36): caught by the code's own `test` gate 0 ("`rmax <= 1.12`"), not by G-F; name it.
- **the merge plant** of item 11.
- **a c0 plant:** PP run with `c0 = 1/(24 pi^2)` left but the reading formed with a different constant, caught by item 10's comparison of PV against X.
Also: G-P cannot detect a generalisation fault invisible at `N = J = 3` (every plant of the "hard-coded 3" kind is invisible at P by construction);
the draft's G-L and G-D must carry that, so the rows should say they do not rely on G-P.

### 13. FIX. Reading C: its cone points lie outside F; at PP the cone is not defined; C equals "B with a fixed ln 3" except at b1

Check 8 of the brief, from the records and code: `REGION.md` item 4: node set on the axes is `+-pi/3` (U = -1) and `+-2 pi/3` (U = +1). `RESIDUE1.md`
and `LORENTZ3C_ROUTE_R.md` ("The six axis points carry it", `G_A = -1.5247157`, cone `diag(-1, 3, 3)`) put the `ln 3` at `+-(2 pi/3) e_a`, i.e.
`|l| = 2.0944`, while the first band's fold radius is `1.0472` on the axes and `1.0472 to 1.0656` everywhere (`REGION.md` item 6, the route-R `gate 0`
"fold radius over 4000 directions in [1.047220, 1.065569]"). The log points are at exactly twice the boundary points `(pi/3) e_a`. So the first
band contains no log point but `l = 0`, and the integral over F cannot pick up a residue from the six points. The record's own numerical
placement agrees: `91.5 %` of the integral in `r > 1` where the band ends, `35 %` beside the six boundary points. What F does contain at
`+-(pi/3) e_a` is a resonance (electron `U(-l) = -1`, photon `s = 0`), with the singular-value triple above.
Meaning for C: C ties `ln rho` to a cone ratio at points that F does not contain, so it is an identification of numbers, not a derivation, and the
prediction `rho = 1` at b1 (outside points only) is a statement about the zone, not about F. Say so in the stake: relabel C "the cone ratio at the zone's axis
log points (outside F; read by identification)". The cone at the boundary points differs per beat (item 9: P `3, 0.683, 0.183`, b1 `3, 2.366, 0.634`), and a reading
built on those is a candidate the draft does not have; do not add it blind, but record that C and the draft's B coincide on every beat except
b1 (with a fixed `ln 3`), so C is separated from B only by b1.
At PP C is not well-defined: PP has axis log points at `l = m pi/3` for every m (`U_PP(-l) = +1` and photon soft), the cone ratio is `1, 3, 3` at `2 pi/3`
but singular (`v = 0` on a surface, `|eig R| = 1, 5e10, 1e11` and `1, 1e15, 3e15`) at `pi/3` and `pi`. The table's "`1, 3, 3` derived for PP" rests on one of
three families. Mark C at PP "not defined", remove its `0.0019623` from PP's row, and then the PP gap `0.0039` (A=B against C) in the bar paragraph goes
away (the next gap at PP is `0.0146504`, A=B against I). Also, `0.0019623` for C at PP equals A at b1 (`(8/9) ln 3`): a numeric coincidence of two readings on two beats,
to be mentioned so it is not read as agreement.

## NOTES

### 14. NOTE. Readings-table arithmetic, every cell recomputed: correct

`16 pi^2 = 157.91367042`. With `X = (K ln f - 2/3)/(16 pi^2)`: P (5,3) A,B,B',I,C `0.0205144390` (the closed form `(16 ln 3 - 3)/(72 pi^2)` agrees to 1e-18);
b1 A `0.0019623`, B, B' `0.0205144`, C `-0.0042217`; d6 A `0.0452506`; d7 A `0.0947229`; d9 A `0.3915568`; PP A=B `0.0058640`, B' `0.0764641`, C `0.0019623`, I `0.0205144`;
e2 A=B `0.0308935`, B' `0.0133359`; e4 A=B `0.0133359`, B' `0.0308935`; level 2 and 3 deviations from the formula `-4.4844e-5`, `-1.1893e-6` (draft: `-4.48e-5`, `-1.19e-6`), ratio 37.7 (draft 38);
`X^(3) - X^(2) = 4.3655e-5` (draft `4.365e-5`); coefficient of `ln 3` at level 4 `3.5554634`; b2 drift `3/(4 pi^2) = 0.0759909`.
Two wording fixes only: "every gap in b1, d6, d7, d9 is `0.0062` or more" should read "`0.0061` or more" (b1 A against C is `0.006184`); "the smallest gap ... `0.0039`
(PP, A against C)" becomes moot with item 13. All table values are 7-digit consistent with the draft; the readings table does not need re-typing.

### 15. NOTE. The local form for general (N, J) and "mean zero iff N = J": consistent; the b2 drift rederived; what b2 plants

Independent check (no evaluator run): with Weyl propagator `S0 + S_i sigma_i`, the vertices `Phi = -iN` and `So_a = i J sigma_a` and Feynman photon, the
spin sum is `N^2 S - J^2 sigma_a S sigma_a = (N^2 - 3 J^2) S0 + (N^2 + J^2) S.sigma`, which is the draft's "local self-energy". The draft's `out0`, `out_Bj`
and `gd_j` reduce at `N = J = 3` to `-1/(4 r^3)`, `-1/(2 r^3) + 3 n_j^2/(4 r^3)` and `(r^2 - 3 l_j^2)/(4 r^5)` as in RESIDUE2 s.2a; `gd_j` is homogeneous of degree zero
under `(N, J) -> lambda (N, J)` and its angular mean `N (N^2 - J^2)/(4 J^3 r^3)` is zero exactly when `N = J` (algebra of the formula checked).
Drift: `(2 pi)^-3 * 4 pi * N (N^2 - J^2)/(4 J^3)` per unit `ln(1/r)` `= N (N^2 - J^2)/(8 pi^2 J^3) = 0.0759909 = 3/(4 pi^2)` at `(3, 1.5)`; the sign is positive.
I did not rederive the factors of `N` and `J` in `out0`, `out_Bj` from the loop code (that needs the evaluator).
What b2 tests: `c = J/N` is the cells-per-frame of both cones; the code's photon is unit-normalised on both vertex types, which is covariant only at `c = 1`. So the b2 N
outcome says "the evaluator's photon is not covariant at c != 1", a fact about the instrument, not about whether the walk has a price. S2 is fine as a plant for
C1; do not write in the Result that "J != N has no price" without that qualifier. Also S2 should state the sign and say "the shell mean `D_j` is `1.5 +- 10 percent`" so it is checked with E1's new form.

### 16. NOTE. P's own data have moved since the draft: level 4 is banked (commit `2a438d0c`)

Intro text: "`X_F = 0.0205132` (level 3), ... `X = 0.0205144`". Level 4 (`routeR_L4.txt`): `0.0205137979, 0.0205137930, 0.0205137922`, `6.4e-7` below the formula, with
`X^(4) - X^(3) = 5.5e-7` and `X^(3) - X^(2) = 4.4e-5` (ratio 79). The gap left to the formula is as large as the last step, which the route-R record already notes
(`1.6e-4` left, `1.4e-4` step, in PV units). So the P gate is a match inside the bar (`8.7e-5`, 140 times looser), not a measured agreement to the quoted digits. G-P should add the level 4
values as banked (not rerun) and the intro should say "level 4: `0.0205137979`". No threshold changes needed.

### 17. NOTE. C2's bar `2 e_R^c` is `15,000` times P's own axis spread

P's spread of `X_0, X_1, X_2` is `5.7e-9` (`X_0 - X_2`, at level 3 and at level 4); the bar is `8.7e-5`. The shift lemma gives equality, not
closeness, on covariant lists, so a spread above `1e-6` at a covariant beat is a fault of the quadrature or of the lemma, not "alike". Add to E2: "on a list marked covariant a spread above `1e-6`
is reported as outcome G (instrument), not as alike."

### 18. NOTE. Labels

"N: no price: C1 or C3 fails" is "no first-band price": C3 failing means F is not a star-shaped first band, not that a price is absent; write "no price on a first band". Also the draft says
G-F's grid component test was run only at `41^3`; the stake's `81^3` is stricter, good.

### 19. NOTE. b1's fold is not near-spherical (`1.0248` to `1.3597`); the radial rule's smoothness assumption (5) needs its own gate

`gen_points` grades dyadically toward the fold in r only and assumes `r_f(n)` smooth on each pyramid. b1's `r_f` runs from `1.0248` at the cube diagonal to `1.36` elsewhere and has up to 5
sign changes of `s` on `(0, 2 pi]`. Add to G-F: "`r_f(n)` is `C^1` on each pyramid: the finite-difference slope of `r_f` along 2,000 great-circle steps of `1e-3` rad
has no jump above `0.05`" (a kink inside a panel breaks the Gauss rule), reported per beat.

## What the review confirms

- U identical for d6, d7, d9 and Pmirror `U(P)` structure: yes (item 11). Screw table values reproduce by the first-frame rule (item 5).
- 36/128/16-node counts, fold radii and the star test are plausible against the scratch outputs beside the draft (`rays.out`, `rays2.out`, `star.out`, `nodes2.out`); not independently
  rerun except the fold radii at four directions, where they agree.
- Arithmetic of the readings table (item 14); b2 drift (item 15); six log points at `|l| = 2.0944`, outside F whose boundary radius is `1.0472 to 1.0656` (item 13).
- The `2/3` origin constant is not tested by the survey as staked (item 10).

## Verdict

NOT CLEAN. 5 BLOCKER (items 1 to 5), 8 FIX (items 6 to 13), 6 NOTE (items 14 to 19).
