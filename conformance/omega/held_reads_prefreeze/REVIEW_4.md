# REVIEW_4: HELD-READS-1 v4 and HELD-READS-2 v4

Off-point only (spinor beat P, lattices 12 to 48 per axis; nothing at 32). New this round: diagonal-read free-mode periods and nearest misses on 16, 24, 40, 48; a discrete check of the E8 ramp prefactor; a wake model of C2.

## REVIEW_3 items

| item | status |
|---|---|
| R3-1 B-exclusive / diagonal as result row, second flag | closed in form (four reads, null reads `(1,2,3)`, `(1,2,2)`, B-exclusive, B-off-word-only); plants incomplete, see R4-1, R4-2 |
| R3-2 frame-structure null as numbers | closed |
| R3-3 G10 run length (169) | closed |
| R3-5 Hs-aligned | closed (definition "common read axis" now stated) |
| R3-4 E8 bond factor; prefactor `pi^2/32` | closed (R4-5) |
| R3-6 floor | closed in form; wording NOTE R4-7 |
| R3-7 C2 wake | OPEN (R4-4): the 20 % bar fails by the stake's own wake model; the speed cut is on the wrong quantity |
| R3-8 diagonal wording in HELD-READS-2 | closed |

## Findings

### HELD-READS-1 v4

**R4-3. CLOSED. P1 to P7 can fail and none sits on a threshold, except P7's tolerance.** Off-point checks of each (lattices 16, 24, 40, 48 where the diagonal fires; all divisible by 8, as 32 is):
- P1 (no free diagonal mode at `0, 5, 10`): holds at all four; a count outcome, exact integer zero; fails if any mode appears.
- P2 (`12, 20, 20, 12` at places `1..4`, `6..9`, `11..14`): identical at all four lattices, which is why it is staked rather than a scaling; exact integers.
- P3 (periods `3` and `6` only): omega over all free modes at all places is `{pi/3, 2 pi/3}` on all four lattices (no other value); fails on any other omega.
- P4 (`E = 8, 2, 2` at the second to fourth place of each frame): holds at all four; fails if any count differs. The `E` integers are exact.
- P5 (axis reads `E = 0` everywhere): holds at all seven off-point lattices tried.
- P6 (null reads, no free mode): `(1,2,3)` and `(1,2,2)` hold at 16, 20, 24.
- The free bar `1e-9` is far from the nearest miss for the diagonal: `1.98e-2` (16), `3.6e-3` (24), `2.8e-3` (40), `1.2e-3` (48) in `sin theta`, so no mode sits on the classification threshold.
- P7's tolerance `1e-6` is twice the print half-unit of PERIOD-SPEEDS-1's range ends (`5e-7`); a mode sitting exactly at a printed extreme is on a cell edge. Replace by "recomputed by `period_speeds1.rs` for the same mode, equal to `1e-9`" (the free modes are modes of the 32-lattice, so their speeds are in that run's output by construction).

**R4-1. FIX. B-off-word-only has no positive-control plant.** Plant (xiii) is a positive control for B-exclusive only. Plant (xii) (modes at the words) makes B-off-word-only read false, but only for the diagonal, and is vacuous if P1 to P4 fail at 32 (no diagonal modes at all, so the flag is false already). Add:
> **(xiv)** a null read `(1,2,3)/sqrt 14`, given 5 synthetic free modes at places `2` and `7` only: B-off-word-only must fire (places `2, 7`, count `5`, none at the words). The same plant, with one synthetic mode at place `5`, must make B-off-word-only read false.
The second half proves the flag can read false by a mode at a word, independent of the diagonal's result.

**R4-2. FIX. Plant (xiii)'s expected count is inconsistent with P4.** "The diagonal read given a free mode at place 7 only, B-exclusive must fire with place 7 and count 1": under P4 the diagonal already has `E(7) = 8`, so a correct instrument would read `9`, not `1`. State the plant on a null read (baseline `E = 0`, expected count `1`), or on the diagonal with expected count `E_baseline(7) + 1`. Use the null read: it is a cleaner positive control.

**R4-8. NOTE. Exclusive-at-a-word is unreported.** B-exclusive is false when a mode is held by one WORD place alone; nothing then says so. No branch is lost (the flags are independent and exhaustive: each is true or false), but add "report any `E(u, n) > 0` at a word place" so the table is complete. For the axis reads P5 says there are none.

### HELD-READS-2 v4

**R4-4. FIX. C2 cannot hold at its stated bar, by the stake's own wake model, and its slow-class cut is on the wrong quantity.**
(a) *The bar.* The wake falls as `exp(-x/lambda)` with `lambda = 300 v` sites (1/a = 100 beats = 300 frames, v in sites per frame). Over a ramp of `ell` sites the bond weight is not constant, so `ell x Delta Z_read` is not independent of `ell`: with the E8 factor `c(x, x+1)` for `h = 0.02` and the raised-cosine ramp up, `48` flat sites, ramp down, at `64` sites downstream (sum over both ramps weighted by `exp(-x/lambda)`), the ratios `ell Delta Z(ell) / [16 Delta Z(16)]` for `ell = 16, 32, 64` are:
> `v = 0.3`: `1, 0.885, 0.720`; `v = 0.5`: `1, 0.918, 0.786`; `v = 0.8`: `1, 0.944, 0.846`; `v = 1.0`: `1, 0.954, 0.870`.
So within `20 %` fails for `ell = 64` at `v = 0.3` (28 % off) and `0.5` (21 % off), and only just holds at `0.8` and `1`, before any packet spread. The `20 %` is not derived; the model gives the actual ratio. Replace:
> **C2 (scaling).** `ell x Delta Z_read(ell)` equals the wake model's prediction `(c - 1)` summed over the ramp (E8's formula) with bond weight `W exp(-x/lambda)`, `lambda = 300 |v_a|` sites, where `W` is the fitted weight at the ramp's start, to within `10 %` for each of `ell = 16, 32, 64`; the model is stated before the run (this review's four ratios above are the check at the sample speeds). The `1/ell` law is then not asserted; its deviation is the model's.
(b) *The cut.* "Classes with `|v| > 0.3`": the ring sees only the component along the structure axis `a`. Use `|v_a| > 0.3`. For example beat-P period 3 has `|v|` from `0.324` to `0.511` but along one axis only `0.176` to `0.433`, so some of its modes have `|v| > 0.3` and `|v_a| < 0.3`; and a mode moving only along `b` has `|v| > 0.3` and no flux along the ring. For `v_a = 0` there is no downstream direction. The nodes (periods 1, 2) have `v = 0` and fall to "reported".
(c) *Units.* The stake says speeds in cells per frame, the ring in sites ("half-cells"), the wake length `lambda = 300 v` and the weight `exp(-64/(300 x 0.3)) = 0.5`: this treats a site and a cell as one. If a cell is two half-cell sites, `lambda` is `600 v` sites and the weight at 64 sites is `0.70`; the model above must state which. Say it once in section 2.

**R4-5. CLOSED. The E8 prefactor `pi^2/32` is right.** Derivation: `sqrt(s) = sin(pi x/(2 ell))`, `sum (Delta sqrt s)^2 = (pi/(2 ell))^2 (ell/2) = pi^2/(8 ell)`, and `c - 1 = -(Delta sqrt eps)^2/4`, giving `-(pi^2/32) eps/ell = -0.3084 eps/ell`. Numerical check on the exact discrete ramp with `c(x, x+1)` evaluated from `e(x) = exp(-h s(x))`, `h = 0.02`: `ell x sum(c - 1)/eps = -0.3097, -0.3099, -0.3100` at `ell = 16, 32, 64` (`eps = 1 - exp(-h)`), within `0.5 %` of `0.3084`; the tiny excess is the `eps` expansion. "About `0.31`" is right per ramp; there are two ramps in the window and the bond weight differs between them.

**R4-6. CLOSED. Every packet in the stake is covered by a defined C2 rule once R4-4(b) is applied.** Cases: nodes (periods 1, 2) and the 368 rest modes: `v_a = 0`, reported; beat P has no rest modes; classes with `|v_a| <= 0.3`: reported; the rest staked. The modes with `v_a > 0` and `v_a < 0` (the `+v` and `-v` states) put the ramp on the other side of `x_0`; state "downstream, i.e. at `x_0 + 64 sign(v_a)`".

**R4-7. NOTE. "some eleven orders above the floor" is overstated.** The floor is `100` times the largest null residual, and G6 bounds the null by `1e-13`, so `phi <= 1e-11` and the E8 value `~1e-4` of the bond weight at `ell = 32` is six to seven orders above `phi` at the bar, about ten above the typical residual `~1e-16`. Write "at least six orders".

## Whole-document read for a run in no branch or two

- **HELD-READS-1 v4.** Result A: A-flat / A-varies exclusive and exhaustive (`1e-2` is not on a table edge: A's off-point spread is `1e-3`). Result B: flags per read; each flag is true or false; independent by statement; the table covers a read with no free mode (both false), the null reads (any free mode is B0), the three axis reads (B-off-word-only false because D8 puts axis waves at the words; B-exclusive false by P5, true only if P5 fails), and the diagonal (P1 to P4). A run cannot fall in no branch or two. Only a mode held by a word alone is unreported (R4-8). Result H: H-same / H-costlier, exhaustive. Result Hs: Hs-aligned / Hs-not-aligned. P1 to P7: each holds or does not, with values. B0 on any gate or plant.
- **HELD-READS-2 v4.** Gates, plants, Q0; Result Q over smooth rows: Q-zero / Q-exchange exclusive and exhaustive (Q-zero needs every smooth row below `phi`, which E8 makes unreachable for a state that meets the ramp, as the stake says). C1 and C3 each a single outcome; C2 as corrected (R4-4). No overlap found.

## Verdicts

- **HELD-READS-1 v4: NOT CLEAN.** 0 BLOCKER, 2 FIX (R4-1, R4-2), 2 NOTE (R4-3's P7 tolerance, R4-8). The headline flags can both fire and not fire, and the model predictions are blind and fail-able.
- **HELD-READS-2 v4: NOT CLEAN.** 0 BLOCKER, 1 FIX (R4-4), 1 NOTE (R4-7). C2 fails by its own model at the stated bar; everything else closed.
