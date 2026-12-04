# REVIEW_3 of BEAT-SURVEY-2 (STAKE_DRAFT_v3.md)

Same limits as rounds 1 and 2: pointwise numpy only, no cargo, no integral over F or any region on any candidate. Scratch:
`.../scratchpad/rv/` (`gv3.py`, `prof.py`, `gs2.py`).

## A. Ids: closed or open

Round 1 (the four left open in round 2):
| id | status |
|---|---|
| 3 instrument against beat gates | CLOSED by the order of decision, except that G-test, G-F and G-sing run on P are in neither list (R3-1) |
| 7 bar, level 4 | CLOSED: two fixed tiers, no `J` factor, level 4 rule defined; a note on O at a fine beat (R3-6) |
| 8 PP near-resonance | CLOSED: G-sing is an inventory and a report; PP is not pre-judged |
| 10 PP half (readings on PV, PP) | CLOSED: PV readings, PP coarse; G-C0's place is R3-4 |

Round 2:
| id | status |
|---|---|
| R2-1 G-sing rule fails P | CLOSED (`s_res` report; the slopes recomputed: P `0.499`, b1 `1.698`, PP `0.076`; v3's `0.501, 1.715, 0.076` is the 2,500-ray run; e4 `0.331` and Pmirror `0.501` read from `slope.out`) |
| R2-2 double landings, precedence | CLOSED for the four named landings; one more found (R3-1) |
| R2-3 PP expected G | CLOSED in design (read at the coarse tier, G only if the arbiter fails); the arbiter's shape is R3-3 |
| R2-4 bar convention | CLOSED (tiers); R3-6 |
| R2-5 W excludes Pmirror H | CLOSED, enumerated below |
| R2-6 G-V threshold | CLOSED, margins recomputed below |
| R2-7 G-D absolute, in-F points, steps plant | CLOSED: absolute `5e-5`, points inside F, G-N added and it catches the plant (below) |
| R2-8 E1 radii | CLOSED (`1e-5`, `3e-5`) |
| R2-9 | CLOSED |

## B. Findings

### R3-1. FIX. G-test, G-F, G-sing on P: the order of decision puts a P failure in two places

"G-test ... P must pass at `2e-6`, or the test's bar is invalid and the survey stops (branch 1)". Rule 1 of the order of decision lists only
G-L, G-D, G-N, G-Ward, G-U, G-V, G-screw, G-P, G-table as instrument-validity; rule 2 gives G to a failing geometry/quadrature gate. A P failure of
G-test therefore lands in branch 1 (by the G-test paragraph) and in outcome G for P (by rule 2). Edit rule 1:
> 1. ... **and G-test, G-F, G-sing run on P** (the gate beat; a failure there is a fault of the instrument or of the gate's bar, not of a candidate beat) ...

### R3-2. FIX. G-test's `1/d^2` peak bar `2e-6` sits just under P's own banked value

`routeR_test.txt`, level 3 to level 4: `Int 1/|l - (pi/3)e_0|^2` `6.719985125` to `6.720000248`, a change of `1.5123e-5`, relative `2.25e-6`.
v3 keeps "a `1/d^2` peak at a boundary resonance of this beat ... to `2e-6` between the top levels", and the new surface-peak test "to `2e-6`" with P required to pass:
the first is `1.1` times too tight for the record's own P row (the record rounds it to "2e-6"). Replace both by:
> to `5e-6` relative between levels 3 and 4 (P's banked peak change is `2.25e-6`); the bar of the surface-peak test is `max(5e-6, 2 x P's own observed change on T)`, printed from P's row before any other beat is read.
(That fixes the bar from P alone, so it stays blind to PP.)

### R3-3. FIX. The surface-peak function is a symmetric Lorentzian of width `delta` where the real denominator is one-sided and about twice as narrow

Pointwise profile of the singular denominator `D(l) = (pi - w_B(l)) + (pi - Omega(-l))` (so `t = w_B + Omega`, resonance at `D = 0`) along the fold, `x = r_f - r`:

| beat, direction | `r_f` | `D` at fold (`dev`) | `d(pi - w_B)/dx` | `d(pi - Omega)/dx` | min of `D` along the ray |
|---|---|---|---|---|---|
| P, (1,1,1) | 1.0656 | 0.189 | `2.8` per unit `x` | `2.3` | at `x = 0` (monotone) |
| PP, (1,1,1) | 0.52566 | 0.0386 | `5.9` | `5.7` | at `x = 0` (monotone) |
| PP, (0.3,0.1,0.95) | 0.52425 | 0.0094 | `5.9` | `5.9` | at `x = 0` (monotone) |
Findings: (a) `D` decreases monotonically to its minimum at the fold, so the nodal surface of PP's electron lies outside F (no interior kink): the profile is
`1 / (dev + b x)^2` one-sided with `b = |d w_B/dr| + |d Omega/dr| ~ 11.6` at PP (v3's `T` uses `|d Omega/dr|` alone, `~5.7`, and a symmetric `(x^2 + delta^2)`):
the real peak is about twice as narrow as `delta` and has no left half. (b) The test function does not have to match the physics for a quadrature test, but v3 says it is "the test on
the actual hazard", and the arbiter decides PP's G. Change `T`:
> `T(l) = 1/(r^2 D(l)^2)` with `D = (pi - w_B(l)) + (pi - Omega(-l))` evaluated pointwise from the walk (the real denominator), tested between levels 3 and 4; and its linearisation `T_lin = 1/(r^2 (dev(n) + b(n)(r_f - r))^2)` with the closed radial integral
> `(1/b)[1/dev - 1/(dev + b (r_f - R_IN))]`, tested against the exact value. Both on every beat, both on P first.
(`T_lin` tests the radial rule exactly; `T` tests the same hazard with the real shape.) Also note that PP's `dev/dist` has a spread: `0.010` to `0.094` (`slope.out`), P `0.19` to `0.68`;
the minimum is 7.6 times below PP's median, so the arbiter must run on the whole fold, not at a sampled direction.
The arbiter does decide PP: the test is cheap (quadrature of known functions), and its failure states what is owed (a rule graded toward `r_f` from `dev(n)/b(n)` with a patch covering the whole fold).

### R3-4. FIX. Without G-C0 the stake stands, but the `X` column and two sentences stop meaning what they say

The decisions (H, O, branches) are on `PV`, which does not contain `c0`, so the stake stands without G-C0. What changes:
1. The evaluator prints `X = -[PV/(2 pi)^3 + 1/(24 pi^2)]` with the constant fixed at P's. At every beat other than P `X` is then `PV` rescaled; "`X` compared with its reading" is the same comparison as the `PV` one and carries no information on the contact constant. The v3 text "if `X` misses its reading while `PV` hits the class, the rational difference is reported" describes an outcome that cannot occur.
2. The plant "readings table formed with another contact constant ... caught by the `PV` against `X` comparison (G-C0 report)" is uncatchable without G-C0; either drop the row or require G-C0.
3. "What it decides": "whether the counts form `(2^m/f^2) ln f - 2/3` is a rule of beats" claims the `-2/3` too. Without G-C0 only `PV = -(pi/2) K ln f` is tested.
Add to Code owed one of two things (the stake must choose now):
> **G-C0 built:** a Rust function in the engine crate (not a Python port; the scratch `contact0.py` is a reference only) computing the scale-`mu` origin constant at the beat's readout `n (1, 0.6, 0.8)`; `run` prints `c0_beat` and `X = -[PV/(2 pi)^3 + c0_beat]`.
> **G-C0 not built:** `run` prints `X (P's c0)`; the stake says so, the three sentences above are changed to "decides `PV = -(pi/2) K ln f`; the `-2/3` is carried from P, not tested at other beats", and the contact-constant row of the predictions table reads "EXPECTED, not tested".
Recommendation: not built, stated as above; it keeps the run on one instrument and the claim exactly as large as the evidence.

### R3-5. NOTE. Reading the numbers in the two-tier bar

Tiers (`X`; `PV` is `x 248.0502`), recomputed:
| beat | tier | `gap_min` | coarse half-window | `PV` | readability `gap_min/16` |
|---|---|---|---|---|---|
| b1 | coarse | `0.006184` | `7.73e-4` | `0.192` | `3.87e-4` |
| PP | coarse | `0.0146504` | `1.831e-3` | `0.454` | `9.16e-4` |
| e4 | coarse | `0.0175576` | `2.195e-3` | `0.544` (v3 `0.545`) | `1.10e-3` |
| PPrev, S | coarse | `0.0706001` (v3 `0.0705`) | `8.83e-3` | `2.19` | `4.41e-3` |
| fine beats | fine | | `8.8e-5` (`PV 2.18e-2`) | | |
Windows of one beat's classes are disjoint with `6` half-widths between neighbours (checked at every row).
**PP's three classes against the coarse bar** (`PV` in brackets):
| class | `X` | `PV` | distance to the next class (`X`) | gap / half-window |
|---|---|---|---|---|
| {A, B} | `0.0058640` | `-2.50177` | `0.0146504` (to I) | `8.0` |
| {I} | `0.0205144` | `-6.13581` | `0.0146504` and `0.0559497` | `8.0`, `30.6` |
| {B'} | `0.0764641` | `-20.01415` | `0.0559497` (to I) | `30.6` |
Half-window `1.831e-3` (`PV 0.454`). So a coarse hit at PP does tell B', I and {A, B} apart; it does not tell A from B (that is d's job), and C is undefined there. Readability at PP (`|X^(3) - X^(2)| <= 9.2e-4`) is 21 times P's own level 2 to 3 step; adequate.

### R3-6. NOTE. O at a fine-tier beat is a narrow statement

A fine-tier beat (d6, d7, d9, Pmirror) is O when `PV` is more than `2.18e-2` from every class. If a cut changes the price by a small amount (say `3e-4` in `X`, `7e-2` in `PV`) that is O and branch 4. This is the right reading of a result that no reading predicts, and the stake says "reported with its distance to the nearest class and whether it lies in the other tier's window". Keep it, and add the word: "a near miss is reported as such (distance in units of the window)". No change of outcome.

### R3-7. NOTE. G-N, G-V, the order of decision and the branch table, checked

**G-N catches the steps plant.** With `3.0 * photon_w_band` left in place at PP (`N = 6`) the code's `t` is `0.5 w_B + Omega`; at the 50 boundary points `r = (1 - 1e-2, 1 - 1e-3) r_f`, within `0.3` rad of the axes, `w_B ~ pi` and `Omega ~ pi`, so the true `t ~ 2 pi` (`rho_res ~ 0`, `hz ~ 1e-3` and below) against the wrong `t ~ 1.5 pi` (`rho = 1.57`, `hz = 0.0157`): relative difference above `1`, against the gate's `1e-12`. Also at interior points whenever `rho` is below the `0.02` clamp. G-D does not see it (truncation `(h/rho)^4/30` below `1e-9`); G-P and G-L do not (at `N = J = 3` the constant is right, and the local form at `r << 1` does not use `rho_res`). v3's claim holds.
**G-V.** Independent reimplementation (whole-list `vertex_spatial_l`: `-sum T_s` over every sub-step of the axis, all three frames; `numpy.random.default_rng(20261203)`, `k` then `q` per draw, kept when all three beats exceed `0.1`) reproduces the file's first point exactly after `26` tries. Recomputed points 0, 3, 16, 17, 19: `(0.209, 0.222, 0.216)`, `(0.107, 0.117, 0.115)`, `(0.103, 0.113, 0.123)`, `(0.116, 0.127, 0.122)`, `(0.107, 0.117, 0.126)`: all equal to the file. Minimum over the 20 points and three beats: `0.1029`, margin `2.06` over `0.05`. The file must be committed with the stake; add `gv_points.txt` to Code owed (the rule's draw order is otherwise ambiguous and the file is the authority).
**Order of decision, enumerated.** Beat outcomes of b1 (7: N, D, G, O, H x3), d6 (6), PP (7), Pmirror (5 incl. H) = `1,470` assignments, W excluding Pmirror-H: branch 2: `106`, 3: `2`, 4: `850`, 5: `184`, 6: `328`; total `1,470`, each exactly once. Branch 3 is the two assignments with every beat G (Pmirror G or H). The enumeration treats rule 1 as an upstream switch (branch 1); within the beat, the first-applicable order makes the outcome unique by construction. The order is logical, not temporal: level 4 runs only after a provisional H or O at level 3, and its failure converts that to G.
**Stale text.** The e4 row reason "band radius 0.79, below `R_IN = 1`" is a property of the unfixed code (the fix sets `R_IN = 0.9 x` the scanned minimum); the tier stays coarse for `J = 4` on the other grounds. G-D's absolute `5e-5` bar is `3.5` times the expected PP error if `|B|` grows linearly with `J` (P's worst `7.1e-6`); margin adequate, to be read from P's and PP's rows.

## C. Verdict

NOT CLEAN. No blockers. 4 FIX (R3-1 to R3-4), 3 NOTE (R3-5 to R3-7). Each FIX is a paragraph: add the gate-on-P list to rule 1, set the G-test bar from P (`5e-6`), put the real denominator in the arbiter, and choose G-C0 built or not built in Code owed. After those the stake is clean.
