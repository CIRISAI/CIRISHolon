# DRIFT-1, ruling 1: six readings and the order of the arms

Dated 2026-12-04. Committed alone, before any staked run. Its numbers come from development runs at lattice 8 with a 32-cell box, off the staked sizes (32, with 16 as the cross-check); none is a staked read. No bar, strength, lattice or beat count is changed.

## 1. G-J

**12 failing rows.** Six patterns, each under both lifts of the edge component (all 12 confirmed: `GJ-DIAG` prints 8, symmetry gives the rest, and `GJ-STEP`
counts 12): m32 = [16,4,28] axis 1, [16,28,4] axis 1, [4,16,28] axis 2, [28,16,4] axis 2, [4,28,16] axis 3, [28,4,16] axis 3; lifts `+pi` and `-pi`. The 300 non-edge rows
pass at the staked step (worst c1 5.2e-6, c2 1.1e-5).

**Derivation.** The check is `[4D(h) - D(2h)]/3`, `D(e) = c1 + c3 e^2 + c5 e^4 + ...`; its error in `c1` is `-4 c5 h^4`. Measured edge difference at `h = 0.0125`:
`1.104e-4` (lift `-pi`), `9.46e-5` (`+pi`), so `|c5| = 1.104e-4/(4 h^4) = 1130` (printed: 1130.2). The stake used 10. `c5` carries `k_a^5` with `k_a = pi`. The `h^4` law is
confirmed by halving: `1.104e-4 -> 6.88e-6 -> 4.34e-7` (ratios 16.0, 15.8).

**Candidates, all measured over the 348 rows (`GJ-STEP`):**
- *Quarter step, `h = 0.003125`* (same code, same Richardson): worst `c1` `4.3e-7` (bar 1e-5), worst `c2` `1.5e-5` (bar 2e-5); **0 rows over**. Margin on `c2` is 1.3, because at this step `c2` is at its rounding floor
  (the stake's rounding for `E` is `9.2e-7` at `h = 0.0125` and grows as `1/h^2`: `1.5e-5` at `h/4`; the measured `1.5e-5` is that). The strengths used by the check are `0.003125` to `0.0125`, inside the staked range, so no new strength is staked.
- *Three-step Richardson at the staked step* (`h, 2h, 4h`, removes the `c5` term): worst `c1` `3.0e-6` (passes), worst `c2` `2.7e-5` (**12 rows over**): the stencil amplifies rounding by about 1.8 and the `c2` bar has no room. Not usable.
- `h = 0.00625` fails `c2` on the edge rows (`3.3e-5`): not usable.

**Proposed ruling.** G-J reads all 348 rows at `h = 0.003125`, bars `1e-5` and `2e-5` as staked. Margin note: if a margin above 1.3 is wanted on `c2`, the next lever is the inner finite-difference step
(`1e-6`, which sets the rounding), left unchanged here.

**Derived bar (the fallback the brief asks for if rounding had prevented it; not needed).** Per row, `bar(h) = 4 h^4 |c5_row| + 1.5 R(h)`, `R(h)` the rounding `9.2e-7 (0.0125/h)^2` for `c2` and `4e-9 (0.0125/h)` for `c1`;
for the 12 rows at `h = 0.0125` that is `1.2e-4` for `c1` (row `|c5|` 1130) and about `6e-4` for `c2`. The quarter step meets the staked bars, so this fallback is not proposed.

## 2. G-C3a (set extension made before the run)

No held pattern has a zero momentum component (every held `m32` is a nonzero multiple of 4; line D reads 300 of 300 non-edge pairs with `k_a != 0`), so the gate as staked reads nothing on the held set
and fails by the rule that an empty gate fails. **Ruling: the set is extended, before the run, by the reference pattern of C-L, `k = (0.3, 0, 0)`**, whose axes 2 and 3 have `k_a = 0`: two pairs, tested for
`c2 = 0`, no transverse `c1`, and `v(k; lambda)` linear in `lambda` (`1e-12`). The gate line states `0 among the held patterns, 2 on the reference pattern`. It is a theorem check on the reference pattern, not a statement about the held set.
Optional: `(0, 0.3, 0)` and `(0, 0, 0.3)` add four pairs and nothing new (T4).

## 3. G-0, the exact D at eps = 0

Adiabatic `D = 0` exactly (bar `1e-20` is met). The exact `D` is `d_tot - 3 N v` with `d_tot` a 64-beat product and its `k` derivatives. The bar is derived from the count of operations:
per beat `beat_grad` is 75 quaternion products (28 flops each) plus 3 matrix-derivative updates (72 flops each) and the product (32): `2100 + 216 + 32 = 2348` flops; 64 beats gives `1.50e5`;
unit roundoff `2^-53 = 1.11e-16`; the quantity is at most `3 N |v| <= 192` (`|v| <= 1`). Linear (worst-case) sum:
**`bar = 2348 x 64 x 1.11e-16 x 192 = 3.2e-9`** (printed by the gate as `3.203e-9`). The measured value is `6.3e-12`, about 500 times under it, as a linear bound should be. The leakage bar `1e-24` is unchanged (measured `4.7e-30`).
This replaces the earlier "1e-10 by eye".

## 4. LK / P7

Reading recorded: P7's "max over pairs at eps = 0.05 over eps = 0.025" is the ratio of the two maxima over the non-edge pairs of the swing's `p_-` (nc 64); likewise nc 64 over nc 128 at eps 0.05. The branch uses the
ratios of maxima against `[3.2, 4.8]` and `[2.5, 6]`. The line `LK` prints beside them the largest per-pair ratio for both, which is not branched. A per-pair reading would be stricter (the largest per-pair ratio sits above the ratio of maxima whenever the pairs differ).

## 5. G-WRAP

Reading recorded: a periodic box has no weight beyond `L/2` (the minimum image is at most `L/2`), so "beyond `L/2` of its centre" is read as the weight within one cell (2 half-cells) of the face, taken about the previous
beat's centre, the largest over the beat reads, bar `1e-9`; it also requires the box to equal the rule's. Not widened; the reading is a stricter proxy (a tail beyond `L/2` would be in that shell first).

## 6. The box

**Rule applied per axis** (`L/2 >= 6.5 sigma_tot`, `sigma_tot^2 = sigma_x^2 + (sigma_k Lambda_row N)^2`, `N = 192`, `sigma_x = 1/(2 sigma_k)`), with `sigma_k = 0.049087` (one grid step of a 128-cell axis, two of a
256-cell axis; the rule's own choice, unchanged), `Lambda_row` the largest over the 108 patterns and `lambda` of the Euclidean norm of row `b` of the driven Jacobian (the spread of `v_b`):

| | driven axis | each of the two others |
|---|---|---|
| `Lambda_row` | 1.0605 | 0.9449 |
| `sigma_tot` | 14.27 cells | 13.53 cells |
| `6.5 sigma_tot` | 92.8 | 88.0 |
| smallest power-of-two `L` (`L/2` at least that) | **256** (`L/2 = 128`; 128 gives 64 < 88) | **256** |

Identical for the three drive axes (`Lambda_1` over all, 1.1428). So the per-axis rule does not shrink the box: 256 cells on all three axes, `512^3 = 1.34e8` half-cell sites. (The non-power-of-two
`L/2 >= 92.8` would be `L = 186`; the transform is radix 2, and `L = 192` would need a radix-3 stage: not proposed.)

**Memory.** The state is 4 `f64` per site = 32 B: **4.29 GB per state**. This code's peak (cells, scratch, a transform pair and the weight arrays) is 144 B/site = 19.3 GB: does not fit.
Cells plus scratch only is 64 B/site = 8.6 GB: does not fit the 6 GB. A **lean layout that keeps `f64` and fits (about 4.3 GB plus small arrays)**: (i) the hop and the extra turn run in place line by line
(each line is read into a buffer and written back to the same sites; the lines are disjoint so threads do not clash), so no scratch state; (ii) the momentum weights are read by one in-place transform of the state itself,
kept only on the packet's support (about 3000 points) with the weight left outside the support as one number, then the state is transformed back (round-trip error `1e-16`, so the end read of G-K is on the
transformed-back state at the same bar `1e-11`, and no second state or full weight array is held); (iii) the centre read keeps three marginals only (as now). `f64` stays; `sigma`, lattice and beats are unchanged.
This is a code change owed before the staked run (not made: the walker is isotropic cube today and holds a scratch state); the unit tests and G-W3 against `Walk3` would be re-run on it.


## 7. The order of the arms

The mode arm and the time-boundary arm need no packet box. The packet arm needs the 256-cell box and the lean walker of item 6. Ruling: the gates are split into the set that needs no packet box and the packet set (G-WRAP, G-PKT0, G-K, G-DRESS, G-W3 on the lean walker). The mode and time-boundary arms are read once the first set is green at lattice 32 and 16; the packet arm is read once the lean walker passes its own set. Each arm's results name the gate set it was read under. No branch of the stake is decided by fewer arms than it names: a branch that needs the packet arm stays unread until that arm runs.
