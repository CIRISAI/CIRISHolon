# READ-1 stake, addendum C5: the read is the walk's own interference

DRAFT addendum to `READ1_STAKE_V1.md` (not edited). Same conventions: section numbers below say where each part joins V1. The author read the records and the code and ran no engine code. Values marked "author's arithmetic" are hand-arithmetic on banked output or on the stated formulas; the instrument re-derives each and a gate compares.

## 5.C5 The candidate

**C5 INTERFERENCE: a read is not an added operator. It is the cross term of the walk's own superposition.** Two versions.

**C5a self-interference.** A pattern meets its own earlier copy; the read is the overlap `V(N) = |<psi(0)|psi(N)>|` of the state with itself `N` beats later.

- Single mode (a held pattern at one `k`): the state is a band eigenstate; `V = 1` at every `N` (it returns to itself up to a phase). A superposition of the two bands at one `k` has `V(N) = |p_+ e^{-i N omega} + p_- e^{+i N omega}|`; its Bloch vector turns about the beat axis and keeps its length.
- Theorem A8 (gated): for a single `k` the spinor Bloch vector has length conserved to `1e-15` under the beat, so the contraction factor is `e = 1` and `h = 0`. C5a gives a held pattern **no read**.
- Packet (position traced): `V(N)` falls by dispersion. That is C4 (the Loschmidt amplitude of the coin walk); in the 3-axis walk it is the same statement with `Walk3` (64^3 half-cells) in place of `Walk`. The engine supports C5a only as the single-mode identity `e = 1` and as C4.

So the four numbers for C5a are: `e = 1`, `rho = 0` about `n` (the Bloch vector turns about the beat axis, not about the read axis), `-ln e = 0` (no `gamma`, no `Q`). It reproduces no banked read strength; it reproduces the strength-independent results only where no read is needed.

**C5b interference with a second pattern.** The system is the which-pattern qubit `{A, B}`: `|A>` and `|B>` are two held patterns (the 84 non-edge held patterns, equal weights, `B` ranging over all 84 including `A`) co-present in one superposition `a|A> + b|B>`. The carried Bloch vector of the read is the qubit's: its `z` component is the population difference, its transverse part is the cross term `psi_A^* psi_B` at the read cell.

- The reader register is everything else: the spinor and the position. After `N` beats the two branches hold `psi_A(N) = e^{-i N omega_A} psi_A(0)` and `psi_B(N) = e^{-i N omega_B} psi_B(0)`, with `omega` the beat half-angle of each (`held_reads::phase`).
- Preparation. Each pair is prepared with its coherence real and positive at `N = 0` (the relative phase of two patterns is a gauge; this fixes it, and the stake says so).
- Transverse coherence of the pair at `N`: `r_AB(N) = |c_AB| e^{i N (omega_B - omega_A)}`, `c_AB = <u_A|u_B>` the spinor overlap at the read cell (`held_reads::beat`, `drift`-style gauge). Its modulus does not change with `N` for one pair: one pair is a unitary rotation of the qubit about `z`.
- Mixture over `B`: the read sees the average `Z_A(N) = sum_B w_B |c_AB| e^{i N Delta omega_AB}`. Then `e(N) = |Z_A(N)|` and `rho(N) = arg Z_A(N)`. This is the contraction and rotation of A1's `E(e, rho; n)`.

**Where the scale comes from (a natural one, in part).** The 84 non-edge held patterns have beat period 3 or 6. The period `n` of `held_reads::period` is the least `n` with `n omega` a multiple of `2 pi`, `omega` in `[0, pi]`, so period 3 means `omega = 2 pi / 3` and period 6 means `omega = pi / 3`. So `Delta omega` takes only the values `0, +-pi/3`. This is the beat's own phase step: no free coupling, no free exposure. (Gate G-OMEGA checks it on the 84.)

With `z_s = sum over B of A's class of w_B |c_AB|` and `z_o =` the same over the other class:

`|Z_A(N)|^2 = z_s^2 + z_o^2 + 2 z_s z_o cos(N pi/3)`, `rho(N) = +-arctan( z_o sin(N pi/3) / (z_s + z_o cos(N pi/3)) )`.

- **Theorem A9 (exact recurrence, gated).** `e(N + 6) = e(N)` and `rho(N + 6) = rho(N)` to `1e-12`, for every `A`, because `6 Delta omega` is a multiple of `2 pi`. The register has a Poincare recurrence at 6 beats (18 frames). So the irreversibility of C5b is the trace over a register of six distinct phases, and it ends at `N = 6`.
- Extremes: `e(0) = e(6) = z_s + z_o` (largest); `e(3) = |z_s - z_o|` (smallest). With the preparation above `rho(0) = 0`.
- Phase-only bound (all `|c_AB| = 1`, equal class weights, so `z_s = z_o = 1/2`): `e(N) = |cos(N pi/6)|` = `0.8660, 0.5, 0, 0.5, 0.8660, 1` at `N = 1..6`; `-ln e(1) = 0.143841`. With `|c| < 1` the engine value is lower at `N = 0`; the phase-only values bound the shape, not the size.
- **The scale that is not natural.** The equal-class weights fix `z_o/(z_s + z_o) = 1/2` and give a per-beat width `0.1438`, which is `7.2` times the banked `h = 0.02` (`0.143841/0.02 = 7.19`). To reach `1 - e = 0.0198013` at `N = 1` in the phase-only form needs the other class at weight `w` with `1 - w(1 - w) = e^2` (`|Z|^2 = 1 - w(1 - w)` at `N = 1`), `w = 0.0409` (author's arithmetic). So the shape (period 6, phase step `pi/3`) is natural and the amplitude (the occupation of the other class) is a free number, as in C1 to C4. This answers the question: a natural scale appears for the shape and not for the size.

**Collapse into C1.** Formally `Z_A(N) = sum_B w_B <psi_+^B|psi_-^B>` is C1's form, with the two imprinted states replaced by the two patterns' own free evolutions. C5b equals C1P exactly when the partner shift `g` is replaced by the held set's own splitting. They differ in three things and the run reads the first:

1. Phases. C1: `N Delta_k = 6 g N k.v`, continuous, small, set by `g`. C5b: `N Delta omega`, multiples of `pi/3`, no `g`.
2. Recurrence. C5b recurs at `N = 6` exactly. C1 does not (its `k.v` values are not commensurate with `2 pi / 6`).
3. Size. C5b is non-perturbative (`1 - e` up to 1 at `N = 3` in the phase-only form). C1 at `g = 0.002` has `1 - e <= 2.1e-3` at `N = 8`.

## 6.C5 Part A additions (gated before any read)

- **A8 (self-interference conserves the Bloch length).** For one `k`, `|r(N)| = |r(0)|` to `1e-15` over `N = 1..64`. Gate G-A8.
- **A9 (recurrence)** as above. Gate G-REC.
- **A10 (unitarity of the whole, by construction).** The state `a|A> + b|B>` evolves by the beat, a product of unitary hops (`held_reads::beat`, `Walk3`). The which-pattern qubit with its reader (spinor and position) is a joint unitary system; the reduced map on the qubit after tracing the reader is `E(|Z|, arg Z; n)` of A1, because the coherence of the qubit is the overlap of the two reader states. Proof: A1's dilation with reader states `psi_A(N)`, `psi_B(N)`. So the whole is unitary by construction, and nothing is added to the walk. The reduction is non-unitary only as a trace.
- **A11 (interference alone does not give the thirds).** The cross-term phase accumulates through the beat as the non-abelian product of sub-step rotations. The share `F = cum/Phi` of HELD-CHARGE-1 is the fraction of the flavour turn `sum_s g_s`, `g_s = 1 - cos(c_s k_a)`, a different quantity. In the abelian limit (small `k`) each frame carries the same total `k_1 + k_2 + k_3`, so the linear phase fractions are exactly `1/3, 2/3` at the frame boundaries for every mode. For the 84 held patterns `|k_a| >= pi/4` and the product does not add. Measured by P-C5-4.
- What C5 does reproduce for free: nothing of the strength-independent list, except that the walk is unitary (K2's trace preservation) and that the beat has the period classes (the `Q = 1` result below). The thirds need the flavour carrier's `g_s` and a place-independent `e` (S = 0); C5b has neither (see S below).

## 7.C5 The four numbers on the 84 non-edge held patterns

| | C5a | C5b |
|---|---|---|
| `rho` | `0` about `n` | `arg Z_A(N)`: `0` at `N = 0` and `6`, non-zero otherwise; for equal `z_s = z_o`, `rho = +-N pi/6` |
| `S` (place `p` in the beat) | `0` (single mode, length conserved at every `p`) | above `1e-9`: `|c_AB(p)| = |<V_p^A u_A| V_p^B u_B>|` and `V_p` depends on `k`, which differs between `A` and `B` |
| `gamma` | undefined (`h = 0`) | undefined: `e(N)` is 6-periodic, not a power law; the run prints the slope of `ln(-ln e)` between `N = 1, 2` only |
| `Q` (period-3 over period-6 mean width) | undefined | `1` to `1e-12` for the equal 42/42 class weights, because the two class sums are the same function with `z_s` and `z_o` exchanged and the same moduli `|Z|`; if `c_AB` is class-asymmetric, `Q` is the printed value |

K1 to K5: C5a fails K4 and K5 trivially (no read); C5b fails K1 (`rho != 0` for `N` not a multiple of 6), K3 (`S > 0`) and K4 (periodic).

## 8.C5 Blind predictions

| | prediction | arithmetic |
|---|---|---|
| P-C5-1 | `Rec6 = max over N in {0, 1, 2} of |e(N + 6) - e(N)|` is below `1e-12` for C5b on every `A`. | A9: `e^{i 6 Delta omega} = 1` for `Delta omega` in `{0, +-pi/3}` |
| P-C5-2 | For C1P at `g = 0.002`, `Rec6` lies in `[1.7e-3, 2.1e-3]`; for C1F at `g = 0.002`, `N_r = 1`, in `[1.7e-4, 2.1e-4]`. | C1P: `|e(8) - e(2)| = |exp(-2.0454e-3) - exp(-1.2783e-4)| = 1.915e-3` (A4, `7.98968 g^2 N^2`); C1F: `1 - exp(-6 x 3.1959e-5) = 1.917e-4` (A5); `+-10 %` |
| P-C5-3 | C5b at `N = 3`: `e(3) = |z_s - z_o|` to `1e-12` (the engine's own `z_s`, `z_o`); and the largest `1 - e(N)` over `N = 0..5` exceeds `0.05` for at least half of the 84 `A`. | `|Z|^2` formula above; the phase-only value is `1.0` at `N = 3`; the `|c|` factors lower `e(0)` to `z_s + z_o`, so the test is on `1 - e(N)` which is at least `1 - (z_s + z_o)` and at most `1 - |z_s - z_o|`; `0.05` is `25` times the banked read `0.0198` per beat and `25` times C1P's largest at `N = 8` |
| P-C5-4 | For frame 0 of beat P, `max over the 84 of |omega_frame0 / omega_beat - 1/3|` exceeds `0.05`; at least 10 of the 84 exceed `0.3`. | A11; for the pattern `m32 = [4, 4, 8]` (period 6, `omega_beat = pi/3`) the frame half-angle is not `pi/9`; the abelian value `1/3` holds only as `k -> 0` |
| P-C5-5 | `S` for C5b at `N = 6` exceeds `1e-3` for at least one of the 84. | `V_p` depends on `k`; the two patterns differ in `k` by multiples of `pi/4` |
| P-C5-6 | C5a: `|r(64)| / |r(0)| - 1` is below `1e-13` for every single mode. | A8; 64 beats x 15 sub-steps x `2.2e-16` = `2.1e-13` linear sum; the bar is `1e-12` |

## 9.C5 Branches

- **Line C5 (shape).** C5-REC: P-C5-1 and P-C5-3 hold. C5-NOREC: `Rec6 >= 1e-12` for any `A`; the pair is printed and the claim that the held set's phases are multiples of `pi/3` is read from G-OMEGA. C5-SMALL: P-C5-1 holds and the largest `1 - e(N)` is below `0.05` for more than half of the 84 (the interference is real but weak).
- **Line REC (C5 against C1).** REC-SEP: P-C5-1 and P-C5-2 hold (C5b recurs, C1P and C1F do not; the collapse of C5b into C1 is refuted by the 6-beat recurrence). REC-SAME: the C1P and C1F `Rec6` are below `1e-12` as well (the collapse is exact; the two rules are one). REC-OTHER: otherwise.
- **Line THIRD.** THIRD-NO: P-C5-4 holds (interference alone does not give the thirds). THIRD-YES: the frame fraction is `1/3` to `1e-6` for all 84.
- **Line A8.** A8-MET: P-C5-6 holds. A8-OFF: otherwise (an instrument fault).
- **DEC-C5 (joins Line DEC of V1).** C5a and C5b enter the table of V1 section 9 as two candidates. DEC-NONE is unchanged if neither meets `(rho, S, gamma, Q)` within the V1 bars; the stake predicts they do not (C5a has no read; C5b fails `rho`, `S`, `gamma`). If C5b is the only candidate that meets all four, the branch is DEC-ONE(C5b); the table is extended by one row.

## 10.C5 Instrument

New in `holon-closure/src/read.rs` (V1 section 10):

- `pair_z(a, b_set, w, n_beats, place, prep) -> C`: `Z_A(N)` from `held_reads::beat_from` and `phase`, spinor overlaps `c_AB` at `place`, preparation fixed (coherence real positive at `N = 0`).
- `class_sums(a, b_set, w) -> (z_s, z_o)`.
- `rec6(...)`, the `Rec6` of P-C5-1 for any rule.
- `omega_classes(m32) -> f64` and a check of `omega` in `{pi/3, 2 pi/3}`.
- `frame_phase_ratio(k) -> f64 = omega(frame 0) / omega(beat)`.
- Single-mode `bloch_length(k, N)`.

No staked file changes.

## 11.C5 Gates (any red: branch B0)

- **G-OMEGA.** For each of the 84, `|omega - pi/3| < 1e-9` (period 6) or `|omega - 2 pi/3| < 1e-9` (period 3). Derivation: `omega` is `atan2` of a unit quaternion's parts; the banked period test uses `1e-10` on `n omega` (`PERIOD_TOL`), so `omega` is within `1e-10/3`; the bar is `1e-9`.
- **G-A8.** The Bloch length of a single mode over 64 beats equals its start to `1e-12`.
- **G-REC.** For every `A` and every `N` in `0..8`, `|Z_A(N + 6) - Z_A(N)| < 1e-12`. Derivation: 6 beats x 15 sub-steps x 8 flops x `1.1e-16` = `8e-14`, summed over 84 partners `7e-12` linear in the worst case; the root-sum is `7e-13`; the bar is `1e-12` on the mean-weighted sum.
- **G-FORM.** `|Z_A(N)|^2 = z_s^2 + z_o^2 + 2 z_s z_o cos(N pi/3)` to `1e-12` against the engine's `Z_A` (checks the class decomposition).
- **G-PREP.** `arg Z_A(0) = 0` to `1e-15` (the preparation).
- **G-DIL (C5b).** A1's dilation with reader states `psi_A(N)`, `psi_B(N)` is unitary to `5e-15` and reduces to `E(|Z|, arg Z)` for one pair.

## 12.C5 Plants

| plant | fault | check that convicts it | why it is caught |
|---|---|---|---|
| C5-1 | the partner's phase taken as `omega` of the frame (not the beat) | G-OMEGA and G-REC | frame half-angles are not multiples of `pi/3`; recurrence at 6 beats fails |
| C5-2 | the preparation phase left random per pair (not gauge fixed) | G-PREP | `arg Z_A(0)` is not `0` |
| C5-3 | the class decomposition with `z_s` and `z_o` exchanged for the period-3 `A` | G-FORM | the sign of `rho` flips; `|Z|^2` unchanged but `arg` differs from the engine's `Z_A` |
| C5-4 | the spinor overlap `c_AB` set to `1` | G-FORM and P-C5-3 | `z_s`, `z_o` differ from the engine's weights; `e(0)` equals `1` instead of `z_s + z_o < 1` |
| C5-5 | `B` ranging over the other class only | G-FORM and Q | `z_s = 0`; `e(N)` is constant in `N`; `Rec6 = 0` trivially but `G-FORM`'s `z_s` is off |
| C5-6 | a single-mode state evolved with a non-unitary step (a read of `h = 0.02` inside the beat) | G-A8 | the Bloch length falls by `0.02 sin^2` per beat |
| C5-7 | the window taken as 5 beats where 6 is staked | G-REC | `e(N + 5) != e(N)`; the check at 6 fails to find equality |

## 13.C5 What is not claimed

- That nature's reader is interference. C5a gives a held pattern no read. C5b is C1's form with the held set's own phases; it recurs at 6 beats, which no banked result shows.
- That the which-pattern qubit is the flavour vector of R1. It is the same channel form, applied to a different carrier.
- A derivation of `h = 0.02`. The size of C5b is the occupation `w` of the other class (`0.0409` for the banked width); the shape is natural, the occupation is free.

## 14.C5 Values this adds to V1 section 14

`Rec6` for C1P, C1F, C2, C3, C4, C5b; `z_s`, `z_o`, `e(0)`, `e(3)` per `A` (median and range); `w` that gives `1 - e(1) = 0.0198013`; the frame phase ratio of P-C5-4; the recurrence number of C5b (predicted 6).

## 15.C5 Open choices for the research lead

1. **Preparation.** The pair coherence is made real positive at `N = 0`. A uniform average over the relative phase gives `e = 0` at every `N` (complete dephasing, no scale); the stake does not use it because it carries no information beyond "averaged". Confirm.
2. **Partner set.** `B` over all 84 with equal weights, `A` included. The other-class weight `w` is then `1/2`; a weighting by occupation is the free scale.
3. **Bands.** Both partners are taken in the `+` band. Mixed bands give `Delta omega` in `{0, +-pi/3, +-2 pi/3, +-pi}`: more phases, same recurrence at 6.
4. **Read place.** The read cell and place are fixed at the cell origin and the beat's edge; place dependence is `S`, measured.
5. **C5a is a null rule.** If the research lead reads C5a as "the read is nothing added", the result `e = 1` for every held pattern says the held patterns are read-free until something traces their position; that is C4.
