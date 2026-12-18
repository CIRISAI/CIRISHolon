# CELL-BEAT-2 stake, the one adversarial review before the freeze

Stake reviewed: `conformance/unify/CELL_BEAT2_STAKE.md` at `a6af125c`. Reviewer: a fresh agent, 2026-12-11.
Every numerical check below was run off the staked points (toy chains, other strengths, other histories), except
the single-momentum checks of G4's own gate numbers, which the brief allows. Scripts were throwaway and are not in
the repository.

## Verdict

**Freeze after fixes.** The state `P_w` is a valid quasi-free state for every `w` in `[0, 1]`, `s_on` is half the
mutual information of two adjacent segments, and gate G3 is exact: the dimer gives `log 2 - held w` through a link
and `0` between links, to `1e-14`. Four things block a fair freeze. Arm W's count changed from CELL-BEAT-1's
`48 k_B / 36` to `48 k_on` after CELL-BEAT-1's numbers were seen, and the stake neither states nor justifies the
change. G4's `1e-8` bar is set against a number that depends on how many steps the record iterated (the true rate is
`3.6e-7` away from it). G4 and G5 cannot see the order of read and turn, and that order moves `w_P` by about 2 %.
And `s_on` holds a share that the momentum dependence of `w` makes by itself: on a band that shares nothing with
the read off, it gives `0.077` to `0.183` nats. The rest are minor fixes in wording and scope.

## Findings

### 1. BLOCKER: arm W's count changed by a factor of 36 after CELL-BEAT-1 was read, with no stated reason

**What is wrong.** CELL-BEAT-1 defines arm W as `k_W = 48 w_B` with `w_B = k_B / N_B`, the share of one cone, and
`N_B = 36` (`CELL_BEAT1_STAKE.md` lines 60 to 66). CELL-BEAT-2 defines it as `k_W = 48 k_on`, "each word one walk
read" (`CELL_BEAT2_STAKE.md` lines 71 to 72), with no division by the cones. That moves the target from
`k_on = 27/16 = 1.6875` to `k_on = 3/64 = 0.046875`, 36 times smaller. The header says CELL-BEAT-1's numbers were
seen (`k_B = 0.856883`). Under CELL-BEAT-1's rule the read-on target lies at `1.97 k_B`. Under the new rule it lies
at `0.055 k_B`, which a strong read can reach. The change is what makes the ONE on line B reachable. The stake does
not say that the rule changed, gives no derivation for "one word, one walk read", and section 5 counts the targets
as if the rule had always been this one.

**Evidence.** `CELL_BEAT1_STAKE.md:60-66`; `CELL_BEAT1_RESULTS.md:42` (`k_W = 48 w_B = 1.142511`);
`CELL_BEAT2_STAKE.md:71-73`.

**Smallest fix.** In section 2, state the change as a definition and give its derivation, or a record that holds
it. Disclose in the header that the rule was chosen after CELL-BEAT-1's read. Carry CELL-BEAT-1's rule as a line of
its own on each arm (`48 k_on / N_B` against `9/4`) so the two counts sit side by side. Recount section 5's
targets with it.

### 2. MAJOR: G4's `1e-8` bar is set against a number that depends on the record's step count

**What is wrong.** G4 asks that "the rate of the map iterated agrees with the record's `4.889176e-3` within
`1e-8`". In `NODES_READ1_RUN.txt` line 4 that number is the *iterated* estimate: the mean of `ln |Mf|^2` over
400,000 beats after 20,000 beats of warm-up, renormalised each beat (`nodes_read1.rs`, `direct_gamma`, lines
274 to 294 and 392). The same line prints the closed form, `4.889531e-3`. The two differ by `3.6e-7` because the
leading eigenvalue is a complex pair, so the one-beat log ratio oscillates and a finite mean keeps a residue. The
record's own G0 bar for agreement was 2 %. A correct instrument that computes the rate any other way misses the bar
by a factor of 36.

**Evidence (G4's own gate numbers, single momentum, staked strengths, platform libm):**

| how the rate is computed | rate |
|---|---|
| eigenvalue of `R Rz` (exact) | `4.889531124e-3` |
| iterated, warm-up 20,000, 400,000 steps (the record) | `4.889175684e-3` |
| iterated, 400,001 steps | `4.889176934e-3` |
| iterated, 400,010 steps | `4.889200132e-3` (misses by `2.4e-8`) |
| iterated, warm-up 10,000, 200,000 steps | `4.889484946e-3` |
| iterated, 800,000 steps | `4.889523718e-3` |

**Smallest fix.** Hold G4 to the closed form: the leading eigenvalue of the 3 by 3 map against `4.889531e-3`
(the record's cubic, `NODES_READ1_RUN.txt` line 4), within the record's printed precision of `5e-10`. Or name the
record's protocol exactly (warm-up 20,000, 400,000 steps, renormalised, the mean of `ln |f|^2`) and keep `1e-8`.

### 3. MAJOR: no gate holds the order of read and turn, and the order moves `w`

**What is wrong.** Arm P reads before the turn and arm H after it, and the stake says so (lines 66 to 70). No gate
or plant checks either. G5's number, the mean of `f* . n_R`, is the same for both orders: if `f*` is the fixed point
with the read first, the fixed point with the turn first is `R f*`, and `(R f*) . n = f* . (R n) = f* . n` because `R`
is symmetric and `R n = n`. The length is not the same: `|R f*| < |f*|`. G4's rate is an eigenvalue, and the
eigenvalue is the same for both orders. Its value at `Phi = 0` is the same too. So a swapped order passes G4 and G5
and changes the `w` that every line reads. `w` also depends on the start, on `n_R` (sin^2 chi = 3/4) and on the
turn axis. No gate holds those to a value that depends on the order.

**Evidence (off point: `delta = 0.05`, `h = 0.03`, `a = 0.02`).**

| momentum | `f* . n` with read first | `f* . n` with turn first | `|f*|` with read first | `|f*|` with turn first |
|---|---|---|---|---|
| (0.4, 1.1, 2.0) | 0.130052802803090 | 0.130052802803090 | 0.245298 | 0.240108 |
| (2.5, 0.3, 0.0) | 0.133066188226469 | 0.133066188226469 | 0.248791 | 0.243564 |
| (pi/2, pi/2, pi/2) | 0.128313079440867 | 0.128313079440867 | 0.243268 | 0.238100 |

So `w_P` moves by 2.1 %, twenty times the lines' `1e-3` bar. For the history (off point: `delta = 0.01`,
`h = 0.006`, `T = 300`), swapping the order changes `|f_T|` by `0.06 %` to `0.47 %`. The swap amounts to one beat.

**Smallest fix.** Add one gate per arm that holds `w` itself at a few fixed momenta to an independent closed form.
For arm P: `f* = a (1 - (1 - a) Rz R)^{-1} n`, a 3 by 3 solve. For arm H: `(R Rz)^512 n` through the eigen
decomposition. Add a plant that swaps the order and must turn that gate red. Optionally add `mean |f*|` over
RENT-CUT-1's modes as a reported number beside G5.

### 4. MAJOR: `s_on` holds a share that the wear pattern makes by itself, so it is not "the share the read leaves"

**What is wrong.** Section 0 reads the share as what the read leaves of the read-off count, citing
`ReadEntropy.shared_eq` and `beat_lowers_share`, which are for one link with one weight. In `P_w` the weight
`w(q)` depends on momentum. In real space, then, `C_w = w * C + (1 - w) / 2` is a convolution by the Fourier
transform of `w(q)`, not a channel acting on each site. Such a channel can *create* mutual information across the
cut. A band whose own share is zero, the constant `n`, acquires a share from `w(q)` alone. In arm H, `w` is about
one for `|q|` below about 0.3 and about 0.27 at the nodes. That sharp feature at the origin is the kind of profile
that makes a large share by itself. So `k_on` is not bounded by `k_B`, and the lines' targets compare a sum of two
different things with counts staked for one of them.

**Evidence (toy chain, two orbitals per site, `n = (0, 0, 1)` at every momentum, `L = 48`, `M = 2048`):**

| `w(q)` | `s_on` |
|---|---|
| 1 | `-6.4e-14` |
| 0.5, constant | `-1.6e-13` |
| `0.3 + 0.35 (1 + cos q)` | `7.69e-2` |
| `exp(-3 (1 - cos q)^2)` (whole at 0, quartic, like arm H) | `1.83e-1` |

A gapped two-band chain with the last profile gives `s_on = 0.1914`. Almost all of it is the share `w(q)` makes.

**Smallest fix.** Add a reported control on each arm that fires no line: the same `w(q)` with the band replaced by
a constant `n`. That is the share the wear pattern makes alone. Report `k_on` beside it. In section 7, state that
`s_on` is the mutual-information share of the state `P_w`, that it is not bounded by `k_B`, and that
`beat_lowers_share` covers one link and does not order the cut. If the intended object is the band's share that the
read leaves, define it as such, for example by subtracting the control, before the freeze.

### 5. MINOR: a second source of slow convergence, and G6 dropped the steps that would see it

**What is wrong.** With `w` whole at the origin, the eigenvalues of the symbol touch 0 and 1 there. The entropy
function is not analytic at 0 and 1, so the volume terms cancel only algebraically in `L` near the origin. The
cancellation is no longer exponential at the band's gap. The gap-based length rule does not see this. The origin is
also a cone of the beat, so chains near it are already long, which limits the effect. But CELL-BEAT-2's G6 drops
two of CELL-BEAT-1's steps: `Lfac` 16 against 32, the only step that tests the chains at the floor of 24, and the
`Lcap` step at `G = 128`.

**Evidence (toy, well-gapped band `n` from `(1 + 0.5 cos q, 0.5 sin q)`, relative steps in `s_on`):**

| `w(q)` | 12 to 24 | 24 to 48 | 48 to 96 |
|---|---|---|---|
| 0.5, constant | `7.2e-9` | `1.0e-11` | `5.5e-11` |
| maximum 0.93, never whole | `6.6e-9` | `4.9e-13` | `1.5e-12` |
| touches 1 quadratically at 0 | `3.8e-3` | `1.0e-3` | `2.7e-4` |
| touches 1 quartically at 0 | `2.4e-3` | `2.3e-4` | `1.8e-5` |

**Smallest fix.** Restore CELL-BEAT-1's `Lfac` 16 against 32 step (at `Lcap = 96`, which keeps `2L <= 192`) and its
`G = 128` `Lcap` step, each within `1e-3`. Say in section 3 that the length rule follows the band's gap, and that
the steps also hold the whole region around the origin.

### 6. MINOR: the number of Fourier points for the `2L` segment is not specified

`SPEC_CELL.md` section 8 sets `M = points(L)`, the least power of two at or above `16 L`. The stake reads segments
of `L` and `2L` but does not say whether `M` is `points(L)` or `points(2L)`, or whether one table serves both. G1's
pins need it, and it changes the bits. Fix: name `M = points(2L)` (at most 4096 at `2L = 192`) and one `NT` table
for both segments.

### 7. MINOR: P2's "keep" is ambiguous

G2 is "with the keep at one", that is, `w = 1`. P2 sets "the keep at `1 - 1e-2`". This could mean `exp(-h) = 0.99`
over a history (which history?) or `w = 0.99` directly. G2 fails under both readings: on the dimer,
`log 2 - held(0.99)` is 4.5 % below `log 2`, far beyond `1e-3`. The plant still has to be defined to be built. Fix:
"`w = 0.99` at every momentum".

### 8. MINOR: P8 can fail to convict when the unplanted read is NOT ALIKE

Scaling "one orbit" up by `1 + 10 max(1e-3, 2p)` raises axis 1's value at the beat's start. If the unplanted values
are NOT ALIKE, with axis 1 the lowest and about `1 %` below the others, the plant pulls it into the band and line A
reads ALIKE: the plant fails. CELL-BEAT-1's P8 moved the spread down, from `0.357` to `0.350`
(`CELL_BEAT1_RESULTS.md:34`). Fix: scale the orbit whose beat-start value is the largest, so that the spread can
only grow.

### 9. MINOR: what a red gate stops is stated two ways

Section 3's header says "a red gate means no staked read is taken". G6 says a failed step "gives the 0 branch on
every line of that arm". G4 belongs to arm H and G5 to arm P. Fix: give each gate's scope (both arms, or arm H, or
arm P) and say that a red gate gives the 0 branch on the lines of the arms it covers.

### 10. MINOR: G5's `1e-11` is not derived

The record prints `0.113704892949`, 12 decimals, so its rounding is `5e-13`. RENT-CUT-1 held the state for 4,000
beats with a contraction of at most 0.99 per beat (`0.99^4000 = 4e-18`), and H1 read a change of `2.8e-17`. So the
fixed point and the record agree to rounding. The bar can be derived as `5e-13` plus the summed rounding of 4,096
solves (about `1e-15`). P5 at `a = 0.011` moves the mean by percents, so a derived bar costs nothing. Fix: derive
the bar in the stake (`1e-12`).

### 11. MINOR: G4's "never grows" needs a stated floor

`Contact.beat_beat_contracts` proves this in exact arithmetic. In binary64, at momenta whose loss per beat is below
an ulp, which near the origin means `Gamma` of about `108 q^4 / 512` below `2e-16`, rounding can raise `|f|` by one
ulp. The 200 momenta are not named. Fix: "never grows by more than `4 ulp`", or take the 200 momenta with `Phi`
above `1e-3`. The gate also holds the instrument to a theorem; say so, as G3's witness line does.

### 12. MINOR: G7's `1e-9 k_on` is borrowed from a pure state

In CELL-BEAT-1 each `S_seg` was of order one. With the read on, `S_seg(2L)` carries a volume term of about
`2 * 2L * held(w)`: about 250 nats at `2L = 192` and `w` near 0.3 (toy: `S(2L) = 248.68` at `L = 96`, `w = 0.3`).
`s_on` is a difference of numbers about a hundred times larger than before. The rounding floor relative to `k_on`
rises by the same factor, and further if `k_on` is small. The bar is probably still met (CELL-BEAT-1 read
`1.65e-14` against `8.6e-10`), but it is not derived. Fix: derive it from the measured rounding of `S_seg(2L)` on
the G1 pins, or state the expected floor.

### 13. MINOR: G2's expected difference is not stated

At `w = 1`, `s_on - S(L)/2 = (S(L) - S(2L)) / 2` exactly. Summed, that is the step from a chain to one twice as
long, which CELL-BEAT-1 read as `1.21e-4`, `8.12e-5`, `1.18e-4` for `Lcap` 96 to 192 at `G = 64`
(`CELL_BEAT1_RESULTS.md:24`). The `1e-3` bar has a margin of about 8 and is justified, but the stake only calls it
"CELL-BEAT-1's own rule". Fix: write the identity and the expected size into G2.

### 14. MINOR: the record, the spine and the stake's wording disagree in four places

- Section 0 says "A beat is a turn and then a read (`Contact.beat`)". Arm P's beat is a read and then a turn, which
  is not `Contact.beat`. Contraction holds either way. Fix: say that arm P's beat is the read and then the turn,
  as RENT-CUT-1's is.
- Section 0 gives the loss at the other 35 nodes as `1.25 h`. The record reads `4.8830e-3` to `4.8895e-3`
  (`1.25 h = 4.8828e-3`), so `1.25 h` to `0.14 %`. Fix: "about `1.25 h` (`4.883e-3` to `4.890e-3`)".
- The momentum in `Phi(k)` is the band's `q`. The size-1 hop of `gturn` is the cell's weight-1/2 sub-step,
  `sincos(q/2)`, as `nodes_read1.rs` and `cell.rs` agree. The stake uses `k` and `q` without saying so. Fix: one
  sentence, "`Phi` is evaluated at the band's momentum `q`".
- The header discloses a run of the read model at the 36 nodes (`0.263` to `0.281`). No committed file holds that
  run. Fix: commit its output beside the stake, or name where it lives.

## Checked and found sound

- `P_w(q) = (1 - w n . sigma) / 2` has eigenvalues `(1 +- w) / 2` in `[0, 1]` for `w` in `[0, 1]`. Its real-space
  correlation matrix is Hermitian with spectrum in `[0, 1]`, so every segment's matrix is a valid quasi-free state.
  It is linear in `n`, so `NT = w n` works in `cell.rs` with no change to `seg`.
- `s_on = S(L) - S(2L)/2` is half of `S(A) + S(B) - S(AB)` for adjacent segments of a translation-invariant state.
  The linear volume term cancels asymptotically. At `w = 1` it equals `S(L)/2` up to `(S(L) - S(2L))/2`, that is,
  only in the converged limit (finding 13).
- G3 is exact for every `L`. Through a link, `S(L) = 2(L - 1) held w + 2 log 2`, so `s_on = log 2 - held w`.
  Between links, `S(L) = 2 L held w`, so `s_on = 0`. Numerically, at `w = 0, 0.1, 0.3, 0.6, 0.9, 1` with
  `L = 8`, `M = 128`: residuals below `9e-15`. P3 (`w^2` at `w = 1/2`) moves G3 by `0.099`.
- G4 at `Phi = 0`: with `n_R = (sin(pi/3), 0, cos(pi/3))` in platform binary64, `n . n = 1` exactly, and 512 reads
  leave `|f| = 1` to the bit in both the `Read.read` form and the matrix form. With the kernel's own `sincos` this
  has to be checked again.
- Arm P's fixed point is unique: `|(1 - a) M| <= 1 - a < 1` by `Contact.beat_contracts` (the turn and the read
  each contract, in either order). G5's carrier (`k_a = 2 pi (m_a + 1/2) / 16`, read before sub-step 0,
  `delta = h = 0.02`, the pump after the beat, `a = 0.01`) matches `RENT_CUT1_STAKE.md` lines 10 to 17. Its number
  matches `RENT_CUT1_RESULTS.md` line 80.
- G4's number `4.889176e-3` matches `NODES_READ1_RUN.txt` line 4 (but see finding 2). The strengths
  `delta = 3/512`, `h = 2/512` and `sin^2 chi = 3/4` match `NODES_READ1_STAKE.md`.
- `Phi = StraightLine.Phi_eq = sum_a [4 (1 - cos k_a) + (1 - cos 2 k_a)]` equals NODES-READ-1's `G(k)`. `Phi = 3.5`
  is the node `(pi/3, 0, 0)`. `Phi_sigma` makes `Phi` invariant under the turn of the axes, so G7's identity is exact
  in exact arithmetic for the worn state, on a grid the screw carries to itself.
- Targets: `48 k_on = 9/4` gives `k_on = 3/64` and `c = 2 sqrt(9/4) / 3 = 1`. `3 k_on = 1/4` gives `k_on = 1/12`
  and `c_T = 2 sqrt(1/4) = 1`. `k_on = 9/4` gives `c_O = 1`. Each line's branches are exhaustive and exclusive,
  with the 0 branch taking precedence.
- The length rule and the cap: `Lcap = 96` gives `2L <= 192`, inside `SPEC_CELL`'s `1 <= L <= 192`. Memory for a
  `768 x 768` matrix (4.7 MB from `0x100000`) fits in 90 pages, as CELL-BEAT-1's `Lcap = 192` runs did.
  CELL-BEAT-1's sums at `G = 64`, `Lfac = 16`, `Lcap = 96` exist on the record (`cell_beat1/sum_B0_a*_g64_f16_c96.jsonl`)
  for G2.
- Witness lines: `ReadEntropy.share_whole_iff_origin`, `ReadEntropy.shared_eq`, `ReadEdges.left_alone_iff_origin`,
  `Contact.beat_beat_contracts`, `StraightLine.Phi_eq`, `StraightLine.cell_holds` and
  `ForcedThree.frame_spans_three_cells` exist and say what the stake claims. So do `Read.read_mixture`,
  `Antiparticle.dilatedRead_eq_kraus`, `StraightLine.Phi_eq_zero_iff`, `ReadEntropy.whole_iff_origin`, `held_whole`,
  `held_none`, `held_strictAnti`, `shared_whole` and `shared_none`. No line reads a theorem. G3 and G4 hold the
  instrument to theorems as gates.
- Plants P1, P3, P4, P5 and P7 are each nonzero in the sector their gate reads and convict by wide margins. P4
  doubles the rate. P5 moves the mean by percents. P7 breaks `Phi`'s symmetry under the turn of the axes, so G7
  fails. At generic momenta the rate saturates at about `1.25 h`, but P7 still moves `w` by about `1 %` there, and by
  far more near the origin. P6 (`Lcap` 12): in the toy, the 12-to-48 step stays above `1.7e-2` at `w = 0.3`, against
  `2.4e-2` at `w = 1`.

## Not checked

- Any value of `k_on`, `w_H` or `w_P` at the staked points (forbidden), including whether G6 meets `1e-3` at
  `Lcap = 96` with the read on, and whether P6 keeps its margin on the walk.
- The rounding floor of `S_seg(2L)` on the kernel (finding 12).
- The cost of the run: segments of `2L` make each chain's eigenproblem about 8 times CELL-BEAT-1's, on
  `256^2 x 3` chains for each of two arms, plus the convergence grids.
- The kernel's `sincos` bits for `n_R` (finding 11 and the `Phi = 0` check).
- Lean files were read as text and not built.
