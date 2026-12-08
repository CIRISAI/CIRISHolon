# Review of READ1_STAKE_V1.md

Review of `READ1_STAKE_V1.md`. It has five blocking faults in Parts A and C, plus gate and plant faults, and the DEC structure can only return DEC-NONE.

**Disclosure.** Two of my scratch checks touched staked points: C4 at `a = 0.9`, and C1Fs at `g = 0.002`, `N = 4` and `6`. Every conclusion below also holds off-point, at `a = 0.7` and `0.5`, and at `g = 0.003`, `N = 5`. Off-point values are given first. Treat the staked points as seen by the reviewer.

## BLOCKING

**1. The headline claim is false as worded, and the inventory is incomplete. G-INV would be red on day one.**
- `held_reads.rs:434-445` (`persists`) applies `E` to the spinor's own Bloch vector, rotated by `beat_from(k, place)`, which is the walk mode's amplitude state at `k`. R3 itself says so, which contradicts the headline.
- The walk's coin also exists in the WASM kernel. `engine/kernel/src/10_walk.wat:63-88` is the same coin, "read then travel".
- `50_exact.wat:30` has `r' = r + l, l' = r - l`, which is unnormalised.
- `Walk::step` calls `self.reset()` at `t >= 300` (`walk.rs:92-94`), a non-unitary operation on the amplitudes.
- Read sites missing from the table (grep for `(-h).exp()` and `kappa`):
  - `examples/dial1.rs:42`, `dial2.rs:42`, `dial3.rs:32`
  - `colour1.rs:39`, `held_charge1.rs:449`, `beat_cycle1.rs:248`
  - `kernel_read1.rs:17`, `kernel_read2.rs:34`
  - `nodes_read1.rs:207,233`, `absorb1.rs:70`
  - `held_charge.rs:451`
  - `holon-kernel-ref/src/read1r.rs:152,180`
  - `engine/kernel/src/a0_read1r.wat`
  - `holon-baryo/src/lib.rs:580` (`-kap` damping in the sector Jacobian; R5 cites only `walk.rs` and `two_sector.rs`)
- Replace the Finding with: "Inside `Walk::step`, `Walk3` and the kernel walks, the only non-identity operation on amplitudes is the coin. `E` is applied to a carried flavour vector (R1, R2), a density matrix (R5), or a spinor Bloch vector held outside the walk loops (R3, `held_reads.rs:434`)."
- Add the rows above, and list `Walk::step`'s reset as an operation that is not a read.

**2. The partner's state is undefined, and A4 holds only for an eigenstate.**
- §5 C1 says only "one of the 84 held patterns at its own k".
- A4's phase `N·Delta_k` is right only if the partner is the beat eigenvector `u_+`. For a superposition the overlap is `|c+|² e^{iN·Delta} + |c−|² e^{−iN·Delta}`.
- G-W, P5 and plant 9 rely on "window a whole number of partner periods". For an eigenstate that condition is vacuous, so plant 9 is not convicted. For a non-eigenstate A4 is wrong.
- P2 uses `N = 2, 4, 8`, which are not multiples of 3 or 6.
- Add to C1: "The partner is prepared in `u_+` of the undriven beat at `k`, at place `p0`, then driven." Delete the multiple-of-period premise, or give the non-eigenstate law.

**3. The ramp's own phase is not counted, so P1 to P4 are off by about 10x.**
- `drift.rs:621` gives `ramp(eps, tau)` with `lambda_t = eps (t+1)/tau`. Over 16 beats the summed drive is `8.5 g`.
- That is 8.5 beats' worth of branch phase, so `N_eff = N + 8.5`.
- At `g = 0.002`, `N = 4`, `-ln e` is 4.99e-3, not 5.1e-4. The `N = 8` over `N = 4` ratio is `(16.5/12.5)² = 1.74`, not 3.9.
- Either define `N` as beats after the ramp with the ramp phase gauged out, and say how, or use `N_eff = N + (tau+1)/2` in A4, P1 to P5 and G-A4.

**4. The `a(g)` term is misderived and wrongly bounded.**
- TB2 (`R(16) <= R(1)/10`) bounds `r_k` (`drift.rs:624-646`), the non-adiabatic lower-band weight after a ramp.
- The branch-overlap loss is `1 − |<u(+g)|u(−g)>|`. It is ramp-independent, N-independent, and has a factor 4 from the `±g` separation (not 0.1).
- C1F with `N_r = 1` has no ramp at all. Estimate from `modes_L32.txt.gz` BOOKS lines: the mean sudden `p_minus` at `eps = 0.05` is 2.59e-3 over 348 pairs. For three axes, the tilt at `g* = 0.0498` is about 1.6e-2, against a phase width of 0.0198.
- At the draft's own 2.5e-5 constant, `-ln e(4)/-ln e(2) = 3.51`, outside P2's `[3.8, 4.1]`. P2's text derives only the 8/4 ratio (3.86) and claims 4/2 by assertion. A constant of at most 9e-6 is needed for 3.8.
- A5, the "banked scale" bullet, §7's `g*`, and §14 omit the tilt. Compute `a(g)` from the eigenvector overlap, not from TB2. Gate it independently as `e(N=0, g)` (G-A4's tolerance currently includes the unknown `a(g)`, which makes the gate circular). Drop the 0.1 factor.

**5. P7 is false as stated.**
- Zero-mean weights remove only the first cumulant. `rho = −kappa3·phi³/6` remains.
- Off-point, `g = 0.003`, `N = 5`: `rho = 1.04e-5`. At `g* = 0.0498`, `N = 1`: `3.8e-4`. Both are far above 1e-12. (On the staked points `rho` is 1.6e-6 and 5.3e-6.)
- Replace P7 with: "C1Fs: `rho` is `O(g³ N³ kappa3)`, above 1e-12; C1Fs fails K1 and K3". Fix the DEC parenthesis: C1Fs fails `rho` and `S`.

**6. A7 and P10 are false for the code's initial state.**
- `Walk::reset` (`walk.rs:68`) starts `(r, l) = (1, i)/sqrt2`.
- Simulation, coin-then-travel as coded, `A(t)` as defined, `a = 0.7` and `0.5`:
  - `A(128)/A(32) = 0.126` and `0.127`; `A(128)/A(64) = 0.39` and `0.36`.
  - That is `t^{-1.5}`: the interband weight vanishes at the stationary points.
- State `(1, 0)` gives `0.499 / 0.509` and `0.79 / 0.72`, the stake's `t^{-1/2}`.
- So K-EXP, not K-ROOT, fires under the coded state. The line K text is also inconsistent:
  - `<0.25` is `t^{-1}`, not `t^{-0.7}` (0.379).
  - `>0.75` is `t^{-0.21}`, not `t^{-0.3}` (0.66).
- DEC then scores C4 as passing K4 "if K-EXP". That is a false pass, because a power law is not a semigroup.
- Change A7 to state the initial-state dependence. Derive the weight `m(k)` at `k = 0, pi` for the staked state before claiming the exponent. Rewrite line K with exponent-consistent edges (0.379 and 0.66, or restate the exponents). Delete "unless it is K-EXP".
- C4 has no `(rho, S, gamma, Q)` and no system/reader split, so DEC cannot score it. Say that.

**7. DEC cannot return anything but NONE, so the stake has no positive finding.**
- Bars are `rho <= 1e-12`, `S <= 1e-9`, `|gamma−1| <= 0.01`, `|Q−1| <= 0.01`. By A4, C1P has `gamma = 2` and `rho != 0`. By identity, C1F has `rho != 0`. C3 has `Q = 2`. C2's `gamma = −2` is already banked. The bars are not derived from any effect on a banked result.
- The staked point `g = 0.002` is 25x below `g*`, so DEC would be scored where nothing matches the banked width.
- Replace DEC with a dose line:
  1. For each X, find the scale where `1 − e = 0.0198013` (exact root, including `a(g)`).
  2. Feed the measured per-mode, per-place widths, and `rho` as a rotation, through `p_modes_strength`.
  3. Read thirds, `D(15)`, shares, rent and node `Gamma` against their banked bars (thirds: the HELD-CHARGE-1 `10 rem`).
  4. Branches: DOSE-KEEPS(X) if all rows hold; DOSE-SHIFT(X: rows, factors); DOSE-NEAREST by smallest normalised residual.
  5. Derive the `S` and `rho` bars from the thirds shift, not by eye.
- Evaluate DEC at the matched scale, not the small-`g` points. State that C0 is excluded from DEC; otherwise DEC-ONE(C0) always fires.

**8. Gates and plants that fail the house rule "every gate has a plant it convicts".**
- **G-B2 on `g*`:** `sqrt(0.0198013/(18 Var)) = 0.0497832`. The printed `0.049783` is 3.2e-6 off, so a 1e-6 bar turns B0 by construction. Print more digits or use 1e-5.
- **G-R4 "to the printed digits"** is not a bar.
  - Plant 16 (`s = 1.0000001`) changes `D(15)` by about 9e-10, below the last printed digit (1e-8). It is not convicted.
  - Plant 15 (Cayley for exp) is marginal at 6.7e-7 relative per read.
  - State G-R4 as bit-identity at `s = 1`, and a numeric bar elsewhere.
- **Plant 14** (coin order) is claimed convicted by G-COIN. G-COIN checks norm, spread and cone, none of which depends on order. Add a gate comparing the first frames of `rho_chi` with a closed form.
- **Plant 18** is convicted by P8's `S`, which is a prediction, not a gate. Add a place-switch gate.
- **Missing plants and gates:**
  - G-SA has no plant (for example a rotation about `n`).
  - A2, A5, A6 and A7 have no gate or plant, although Part A says each is gated.
  - G-A3 says "36 orbits", but the ensemble has 28 (84 patterns); 36 is the 108.
- **Plant 4's reason is wrong:** `(1−h)/(1+h) = exp(−2h − …)` differs at order `h`, not `h²`. It is still convicted.

## FIX

9. **Many predictions are decided by definition.** P1, P3 and P4 are A4 restated: at `g = 0.003`, `N = 5`, exact `-ln e` is 1.7984e-3 against the quadratic 1.7977e-3. P6, P9 (`Q = 2`, 1552/32768) and P11 are identities. P12a is A3. P8's `gamma` and `Q` windows `[−3.0, −1.8]` and `[1.15, 1.25]` surround the banked `[−2.98, −1.89]` and 1.1937 to 1.2046. Genuinely open: the tilt (P2, P5), P8's `S`, and the P12 plant. Label the rest "reprinted theorem or banked value". Drop P1, P3 and P4 or move them to gates.
10. **C2 is not a channel.** "`1 − e = R_k`" is an identification, and `rho` is undefined for it. State the system, the reader and `e`, or drop C2 from the `(rho, ...)` scoring.
11. **C2's pattern set is not the 84.** The banked `gamma`/`Q` (150 pairs each) come from 100 patterns (50 per period class), not 84. Name the set.
12. **Q's statistic is ambiguous.** At `eps = 0.0125` the median ratio is 1.005, which passes `|Q−1| <= 0.01`; the mean is 1.2046. Fix "mean" in §2 and in DEC, per `eps`.
13. **K5 contradicts DEC.** §4 says `Q` is "reported, not gated", but DEC gates it.
14. **P8 "all three parts" is ambiguous**: three `eps` or three sub-claims?
15. **Recurrence number:** at the staked points `e > 0.99` throughout (`-ln e(8) = 2e-3`), so "first N after the fall" is undefined. Print it only at `g*`. No branch uses irreversibility or the register. Either score it or say it is reported only.
16. **P5's upper edge, 0.03,** rests on the 2.2% tilt from finding 4. Re-derive. Open choice 5 admits the C2 `S > 1e-3` is "a bound, not a value".
17. **A5:** per-beat width `7.99 g² N_r` has exponent 1 in `N_r`, not 2. The 2 is per read.
18. **A2 wording:** "pure `sigma_n` eigenstate mixture" should be `sigma_z^P`.
19. **§15 open choices 1 to 6 must be closed before the freeze.** Coin order: the code and the kernel (`10_walk.wat:63`) both read-then-travel; only the `walk.rs` header says otherwise. Recommend the code order, and fix the header by a wording-only edit.
20. **C1 DEC note:** the C1 coupling "convergent form with `kappa ~ y²`" is any second-order process. It does not discriminate, so drop it from §5 or say so.

## NOTE

- A1 is correct (Kraus and Stinespring checked). The dilation is Stinespring, true for every `e`, so DIL tests linear algebra, not the engine. The title question "does the whole stay unitary" is answered by a tautology for every candidate. The only non-tautological content is which register is traced.
- The 84-pattern `k·v` values reproduce: mean −0.151150, sd 0.666237, period classes match, and `18 Var = 7.98968`. Only 6 distinct values occur, so `Z(N)` is a sum of 6 exponentials with a quasi-periodic revival.
- `-ln e = 18 g² N² Var` and `rho = 6 g N Mean` rederive exactly, given the eigenstate partner and the ramp fixes.
- `omega''(0) = a/sin(theta) = 2.0647` and `omega(0) = 0.451027` are right.

## Three most important fixes

1. Fix the C1 partner state and the ramp accounting (findings 2, 3, 4). P1 to P5, A4/A5, `g*` and G-B2 all depend on them.
2. Replace the pass/fail DEC with a dose-through-the-banked-pipeline line, with bars derived from banked tolerances (findings 7 and 8). Without it the stake can only report DEC-NONE.
3. Correct A7/P10/line K and P7, which are false as written, and repair the gates and plants that cannot convict: G-B2, G-R4, G-COIN and plants 14, 16 and 18 (findings 5, 6, 8). Also fix the headline and inventory, or G-INV is red before any read (finding 1).

Scratch check script: `c4chk.py`.

---

## C5 addendum

Review of `READ1_STAKE_V1_C5.md`. Checks: A8 to A11, the Rec6 windows quoted for C1, and whether DEC with C5 can return a positive branch. All numerical checks below are off the staked points (48-lattice modes, random `k`, `g` not staked). Scratch: `.../scratchpad/c5chk.py`.

Verified correct: for period 3 and 6 the beat quaternion has `omega = 2 pi/3` and `pi/3` exactly (`held_reads.rs:223-238`, `period` tests `q^n = +1`; confirmed on 48-lattice modes of period 3 and 6, tolerance 1e-9). `Delta omega` for two patterns in the `+` band is `0` or `±pi/3`. The class formula `|Z|² = z_s² + z_o² + 2 z_s z_o cos(N pi/3)` follows. Phase-only values `|cos(N pi/6)|` = 0.8660, 0.5, 0, 0.5, 0.8660, 1 and `-ln e(1) = 0.143841` are right. `w = 0.0409` for `1 − |Z|² = w(1−w)` at `e = exp(−0.02)` is right (0.04088). So A9's recurrence at 6 beats holds as an identity of the eigenphases.

### BLOCKING

**C5-1. C5b contradicts its own A10: with the stated reader, `e(N)` does not depend on `N`, and is zero for `A != B`.**
- A10 says the reduced qubit coherence is the overlap of the two reader states `psi_A(N)`, `psi_B(N)`, with the reader "the spinor and the position". The joint evolution acts on the reader only, so it preserves inner products: `<psi_A(N)|psi_B(N)> = <psi_A(0)|psi_B(0)>` for every `N`. The draft itself says one pair is "a unitary rotation of the qubit about z" with constant modulus.
- Patterns A and B are plane waves at different `k` on a periodic lattice. They are orthogonal, so the traced overlap is 0 for `k_A != k_B`. Only `B = A` survives, giving `Z_A = w_A = 1/84`, constant.
- The draft's `c_AB = <u_A|u_B>` "at the read cell" is a spinor overlap at one cell. That is a position projection (a non-unitary operation on amplitudes), not a trace, and it contradicts "nothing is added to the walk".
- The `N` dependence enters only through the sum over `B`. That identifies 84 different qubits `{A, B}` as one logical qubit and averages their cross terms. This is a classical ensemble of 2 frequencies (a dephasing of a mixture), not interference of the walk.
- Replace §5.C5b and A10 with the object actually computed: a single qubit with a classical ensemble over `B`, and state that the reader is the ensemble label plus the spinor at one cell. Delete "the reduced map is `E(|Z|, arg Z; n)` of A1's dilation" or give a dilation whose reader states are `sum_B sqrt(w_B)|B>|psi_B(N)>`.

**C5-2. The preparation is not a gauge.**
- §5.C5b says the relative phase of two patterns "is a gauge; this fixes it". For one pair that is true. For a mixture over `B` the phase `phi_B` of each pair multiplies its term: `Z = sum w_B |c_AB| e^{i(phi_B + N Delta omega_B)}`.
- Aligning all 84 phases to zero is a correlated preparation chosen to give maximal `e(0)`. Uniform random phases give `e = 0` (open choice 1 admits this). So `e(N)` and every size in the table are set by the preparation, not by the walk.
- Replace "gauge" with "a preparation: all `phi_B = 0`", and report `e(N)` also for random `phi_B`. State that the C5b size is a prepared quantity.

**C5-3. Plants that no gate convicts, and G-FORM cannot see the phase.**
- G-FORM tests only `|Z|²`, which is symmetric in `z_s` and `z_o`. Plant C5-3 (exchange `z_s`, `z_o`) leaves `|Z|²` unchanged and is not convicted. G-FORM must also test `arg Z = sigma arctan(z_o sin(N pi/3)/(z_s + z_o cos(N pi/3)))`.
- Plant C5-4 (`c_AB = 1`): G-FORM uses the engine's own `z_s`, `z_o`, so it passes. P-C5-3 is a prediction, not a gate. Add a gate computing `c_AB` independently (closed-form spinor overlap at the read cell).
- Plant C5-5 (`B` over the other class only): `z_s = 0` is consistent with the formula, so G-FORM passes. Add a gate that the weight set is 42 + 42 with `A` included.
- G-DIL (C5b) has no plant. G-PREP (`arg Z_A(0) = 0`) holds by construction of the instrument and only the plant C5-2 can fail it.

### FIX

**C5-4. A8 is a definition, with three different bars.** A single-`k` spinor is a 2x2 unitary orbit, so Bloch length conservation is the definition of unitary, not a finding. The bar is `1e-15` in A8, `1e-12` in G-A8, and `1e-13` in P-C5-6, whose own arithmetic gives a worst case of `2.1e-13`, above that bar. P-C5-6 is G-A8 restated as a prediction. Use one bar (`1e-12`), delete P-C5-6 from Part C, and keep G-A8.

**C5-5. C5a's `e = 1` conflates two things.** §5.C5a says for a band superposition `V(N) = |p_+ e^{-iN omega} + p_- e^{+iN omega}|`, which is below 1. The Bloch-vector contraction is 1. State which one `e` is. C5a is a zero-width rule; it should be excluded from DEC explicitly (see C5-9).

**C5-6. A11 is decided by non-commutativity, and P-C5-4 measures the wrong quantity.** Off-point, on random 48-lattice modes, `|omega_frame0/omega_beat − 1/3|` exceeds 0.05 for 97% and exceeds 0.3 for 91%; at `k = (0.01, 0.02, 0.03)` the ratio is 0.3333333. So P-C5-4 is decided before any run by the quaternion product being non-abelian, and the staked thresholds (0.05; 10 of 84 above 0.3) would pass for essentially any `k`. It also compares a spinor half-angle ratio, not the share `F = cum/Phi` built from `g_s = 1 − cos(c_s k_a)`. State the claim as a definition-level fact (A11 holds because the two quantities differ), and drop P-C5-4 or replace it with a comparison of the actual `F(5)`, `F(10)` of a C5b-derived width against `1/3`, `2/3`.

**C5-7. Line THIRD has a gap.** THIRD-NO requires P-C5-4 (max above 0.05 and at least 10 above 0.3); THIRD-YES requires all 84 within 1e-6. A case with max above 0.05 but fewer than 10 above 0.3, or deviations between 1e-6 and 0.05, fires no branch. Add THIRD-OTHER. Line C5 has the same gap: P-C5-1 holds but the identity `e(3) = |z_s − z_o|` fails, and no branch fires.

**C5-8. P-C5-1 and P-C5-3's first half are gated theorems posed as predictions.** P-C5-1 is G-REC (`N = 0..8`) restated. `e(3) = |z_s − z_o|` is G-FORM. The second half of P-C5-3 (`1 − e(N) > 0.05` for at least half) is decided by `|c_AB|`, not by interference: `e(0) = z_s + z_o < 1` at `N = 0`, where no beat has run, so the preparation overlap, not the dynamics, produces the 0.05. Normalise `e(N)` by `e(0)` before reading a "read strength". Likewise "`Q = 1` to 1e-12" holds only if `|c_AB|` sums are class-symmetric, which the draft concedes; it is either a printed value (not a prediction) or needs the symmetry proved.

**C5-9. The Rec6 windows quoted for C1 inherit the V1 errors.**
- P-C5-2's arithmetic reproduces: C1P `|e(8) − e(2)| = 1.916e-3`, C1F `1 − exp(−6 x 3.1959e-5) = 1.917e-4`.
- Both assume pure `N²` (C1P) and pure phase (C1F). With the ramp phase of V1 finding 3 (`N_eff = N + 8.5`), `e(N+6) − e(N)` for `N = 2` becomes `q(14.5² − 10.5²) = 3.2e-3`, outside the window. For C1F with `N_r = 1` there is no ramp and the tilt of V1 finding 4 adds a constant per read of the same order as the phase width (estimate 2.5e-5 against 3.2e-5 per read at `g = 0.002`), moving Rec6 to about 3.4e-4, outside `[1.7e-4, 2.1e-4]`.
- More basically, `Rec6` for C1 is nonzero because `e(N)` falls monotonically with `N`, not because of incommensurate phases. At `g = 0.002`, `N <= 8` there is no fall to recur from. REC-SEP is therefore decided by definition (any monotone `e` has `Rec6 > 0`). Test recurrence for C1 at the matched `g*` over `N` up to the first return of the six distinct `k·v` phases, or key REC-SEP on `Rec6(C1) > 1e3 x` bar rather than on a 10% window.

**C5-10. G-REC derivation is wrong.** 6 beats x 15 sub-steps x 8 flops x 1.1e-16 = 8e-14 is the per-pair error; the weighted mean over 84 partners with weights 1/84 has error of the same order (8e-14), not 84 times it, and not "root-sum 7e-13". The bar `1e-12` is fine (about 12x), but the stated derivation should be corrected.

**C5-11. DEC-C5 and the undefined entries.** C5a has `h = 0`, `rho = 0`, `S = 0`, and `gamma`, `Q` undefined. If an undefined entry is read as "passes", C5a meets all four numbers and DEC-ONE(C5a) fires: a rule that reads nothing is declared the answer. If undefined is "fails", the result is NONE. The draft does not say which. State: an undefined entry fails, and a candidate must produce `1 − e = 0.0198013` at some scale to be scored at all (C5a cannot, at any scale).

### Can DEC with C5 now return a positive branch?

No.
- C5a is excluded by C5-11.
- C5b fails `rho` (non-zero except at `N` a multiple of 6, where `e(N) = e(0)` and nothing is read), fails `S`, and `gamma` is undefined. Its own §7 table says so. The clause "if C5b is the only candidate that meets all four, DEC-ONE(C5b)" cannot fire.
- The only new informative outputs are `Rec6` numbers, `z_s`, `z_o`, `w`, and the single-pattern identity `e = 1`. None is a pass/fail against the banked reads.

So the V1 finding 7 stands: replace DEC with the dose line. C5b adds a requirement the V1 dose line does not have: `e(N)` is a function of the beat index, so the proposed `s(mode, place)` argument of `p_modes_strength` must become `s(t, mode, place)`. With that, C5b can be fed through the banked pipeline at the `w = 0.0409` scale and read against the thirds, `D(15)`, rent and node rows. Whether the 6-periodic width keeps the thirds is then a real, non-trivial output, and the only route by which C5 can produce a positive branch (`DOSE-KEEPS(C5b)` or `DOSE-SHIFT(C5b: rows)`).

### Top three C5 fixes

1. Resolve C5-1 and C5-2: say what the reader is and what is traced; with position in the reader, `e` is `N`-independent and zero for `A != B`, and the surviving `N`-dependence is a classical ensemble average under a prepared alignment.
2. Make DEC score undefined entries as fail, require a nonzero matched-scale width, and fold C5b into the dose line with `s(t, mode, place)` (C5-11 and the last section).
3. Repair the gates and plants that cannot convict (G-FORM phase, `c_AB` gate, weight-set gate) and the lines with gaps (THIRD, C5), and remove predictions that are definitions (P-C5-1, first half of P-C5-3, P-C5-4, P-C5-6).

---

## C5T addendum

Review of `READ1_STAKE_V1_C5T.md`. All checks are off the staked points: other `h` (0.03, 0.007, 1.5), other `mu` (0.12, 0.3, 0.5), random rotations and initial states for the record triple, random 48-lattice modes. Scratch: `.../scratchpad/c5t.py` (record triples, IPF share) and the inline checks reported below.

**Lean citations (read-only, `CIRISOntology (sibling repository) CIRISOntology/Core/`).** Every cited name exists and says what the addendum says: `S_total`, `parity`, `parity_corr_eq_one`, `parity_pair_independent_12/13/23`, `pairwise_blind_to_parity`, `third_sees_parity`, `total_not_computable_from_corr` (Third.lean); `share`, `pairEnvelope`, `share_parity`, `share_nonneg` (Share.lean); `share_le_log_two` (Bool triple only), `share_le_pair_third_gap`, `share_le_log_card_third`, `share_le_grouping_gaps`, `share_max_eq_log_two` (ThirdCap.lean); `shareK`, `shareK_le_log_sub_pair`, `shareK_le_of_pair_uniform`, `qShareK` (ShareK.lean); `cp_phase_invisible_to_pairs`, `cpState_corr_eq_one` (FlavorBridge.lean); `S_pairwise` is `-ln det C` of the correlation matrix (Coordination.lean). Two points on use: pair-blindness in Lean is about the correlation matrix (or pair marginals equal to the independent ones), not the raw second moment (see C5T-8); and `share_le_log_two` and `share_parity` are Bool-only, so the grouped-alphabet claim in A14 is not covered by a cited theorem (it is true: see below).

**Verified correct.**
- A12 formula: `p_mu` has `(1+mu)/8` on the four parity states and `(1−mu)/8` elsewhere, all pair marginals uniform, so the envelope top is the uniform state and `share = 3 ln2 − H = ½[(1+mu)ln(1+mu)+(1−mu)ln(1−mu)] = mu²/2 + mu⁴/12 + …`. Values reproduce: `e = exp(−0.02)`: `mu = 0.198017`, share `0.0197355`, ratio to `ln2` 0.02847, `share/0.02 = 0.98677`. `e = exp(−0.005859)`: `mu = 0.107933`, share `0.005836`. `e = exp(−2)`: `0.663802`, 0.95766.
- A13: exactly zero, not only bounded. For a chain `p = p12 p23 / p2` the maximum-entropy state under the two marginals `p12`, `p23` is the chain itself. That chain also carries `p13`. A state maximal in the larger set and lying in the smaller set is maximal in the smaller. So the envelope top equals `H(p)` and `share = 0`.
- A14: the 25 groupings (`S(5,3) = 25`) each give `share = ln 2` (IPF on the 16 even-parity words, all 25 partitions: min = max = 0.693147). Every pair of slots omits at least one bit, so every pair marginal is uniform, the uniform joint is in the envelope, and `H = 4 ln2` against `5 ln2`.
- A16 proof: valid (`sum_{i<j} s_i s_j <= sum s_i²` closes the contradiction; zero-variance slots are handled).
- T-b share `h_b(w)` reproduced by IPF: `w = 0.0409` gives 0.170794, `0.25` gives 0.562335, `0.5` gives ln 2, `0.8` gives 0.500402.
- P-T2's bound `share <= 2 mu^6` holds in a simulation of three weak symmetric reads (Kraus `sqrt((1±mu σ_n)/2)`, random rotations between, random state): the maximum over 40 random settings is 23%, 16% and 12% of `2 mu^6` at `mu = 0.12, 0.3, 0.5`. A12's numbers `0.5 ln 2` etc. need no change.

### BLOCKING

**T1. "The share is a function of `e` alone" is false, and the `e -> share` map is the lock reader's, not the read's.**
- Two readers have the same `e = sqrt(1 − mu²)`: (a) one record bit agreeing with the system sign with probability `(1+mu)/2` (§1.T item 2, and T-a2), whose bits are pair-visible and whose triple share is at most `2 mu^6` (simulated: 1e-6 at `mu = 0.12`); (b) a two-slot parity reader with amplitudes `sqrt((1±mu)/2)` on `(|00>+|11>)` and `(|01>+|10>)`, which gives `p_mu` and share `0.0197` at the banked `e`. The draft's own §3.T table puts these 164 to 2.4e5 apart at the same `e`.
- The lock family is the reader chosen to be pair-blind. "Ratio 1" for the third and "ratio below 1e-2" for C1 to C4 is therefore the definition of each reader, not a finding. The share also depends on the measurement basis of the reader slots (computational basis in A12; another basis gives another distribution).
- Replace A12's sentence "the share is a function of `e` alone" with: "for the parity reader of §1.T, in the computational basis of slots 2 and 3, the share is `s(sqrt(1 − e²))`; a one-bit record at the same `e` has share at most `2 mu^6`". Delete "ratio 1: the third, read as the rule, says the read's content is whole-only" or restate it as the definition of the lock reader.

**T2. A15 is a relabelling, and the claim that the C5b read "is `c`" is false.**
- For any two independent fair two-valued variables `X`, `Y`, the triple `(X, Y, [X != Y])` is `parity`. G-OMEGA only says `omega` takes two values, `pi/3` and `2 pi/3`, which is a bijection with the period class. `share = ln 2` is the definition of the XOR of two fair bits, true of any two-valued phase difference. It is a finding about nothing in the walk.
- `c` is not the C5b read. The C5b read is `e(N) = |z_s + z_o e^{iN pi/3}|`, which depends on `N`. `share(T-b)` is independent of `N`. The lock map says `share = s(sqrt(1 − e(N)²))`, which is 0 at `N = 0` (`e = 1`) and `ln 2` only at `N = 3`. The two agree at one `N`, and the §3.T row "C5b at equal weights: ratio 1" is true only there.
- Also, with C5-1 and C5-2 of the C5 addendum, C5b's `N`-dependence is a classical-ensemble average, so even `c` as "the cross-term rotates" is a statement about which ensemble member was drawn.
- At the banked-matched `w = 0.0409` the T-b share is `0.1708`, 8.7x the banked lock share `0.0197`. The `w` that gives `0.019735` is `0.00288`, 14x smaller than `0.0409`. So T-b does not reproduce the banked `e` on the third's own map.
- Rewrite A15 as: "`share(T-b) = h_b(w)`, an identity of the XOR construction; it equals the lock share at the banked `e` only at `w = 0.00288`." Delete "the read of C5b is whole-only content of this triple". P-T4 and P-T5 become gated identities (G-PAR, G-LOCK), not predictions.

**T3. P-T8 is false by arithmetic.**
- P-T8 predicts an interior maximum of the three-frame record share over ABSORB-1's grid `s = 0.025 … 2`. On that grid `h = 0.02 s` (at most 0.04), so `mu = sqrt(1 − e²) <= 0.277`, and the share rises as `mu^6 ∝ s³`, monotone. The fall to zero needs `mu` near 1 (projective), outside the grid. So the maximum is at the grid end: TS-EDGE fires.
- Either extend the grid until `mu` reaches about 0.9, or state P-T8 as "monotone increasing on the grid" and delete the comparison with the `D(15)` peak. As written it will be recorded as a miss by the draft's own arithmetic.

**T4. Plant T5 is invisible, T7 and T8 are not convicted by a gate.**
- Plant T5 (a projective read labelled weak) produces a Markov chain with `share = 0`, which satisfies P-T2 (`< 1e-3`) and G-A13 tests only the share function on a known chain. Nothing convicts it. Add a gate: for the weak-record triple the three pair correlations equal `mu² <sigma_i sigma_j>` computed independently from the 2x2 products, and `E[b_1 b_2 b_3]` differs from the pair-reconstructed value by a non-zero amount.
- Plant T7 (odd parity): G-WORD holds for odd parity too (all pairs uncorrelated, `H = 4 ln2`). The draft concedes only the `(T3, Y)` multiset check of FRAME-SIXTEEN-1 convicts it, and that check is not in the gate list. Put it in G-WORD.
- Plant T8 (charges at place 7): convicted by P-T7, a prediction. Add the orbit-sum gate (`F_k + F_sigma k + F_sigma² k = 1` to `1e-9`) as G-ORBIT.
- Plant T4 reason is wrong: `1 − mu = 0.801983` against `sqrt(1 − mu²) = 0.980199` differ by `0.178`, not `0.0198` (which is `1 − e`). Plant T3's number is wrong: swapping the mixing weights gives `s(1 − mu) = s(0.801983) = 0.3705`, not `0.5628` (that is `h_b(0.25)`). Both are still convicted.

### FIX

**T5. DEC-THIRD cannot fire anything but DIAG, and its branches overlap.**
- DEC-THIRD-FIX needs a computable triple with share `0.019735 ± 1e-4`. T-a1 is 0, T-a2 is at most `1.2e-4` (and far below it, ratios 0.12 to 0.23 of the bound), T-c is 0 or ln 2, T-b is `h_b(w)` with `w` free. No listed triple can fire FIX. DEC-THIRD-NONE says "0 or ln 2 only", but T-b at `w = 0.0409` gives 0.1708, so NONE cannot fire either. So the outcome is DIAG, which is the prediction, decided by A12 to A16.
- The lines are not exclusive: DIAG (TP, TA2-SMALL, TM) and FIX can both hold; TA2-ZERO (all `< 1e-12`) satisfies TA2-SMALL as well. Make FIX first and DIAG require "not FIX", and make TA2-ZERO `< 1e-12` and TA2-SMALL `1e-12 <= max < 1e-3 ln2`.
- Positive branch: define the dose line (V1 finding 7) for the third: feed T-b's `w` and the lock-map `e` through the banked pipeline, or pick the `w` per rule that makes `share(T-b) = share(lock at banked e)` (`0.00288`) and report whether C5b's `e(N)` at that `w` equals `exp(−0.02)`. That comparison is a real, non-trivial output.

**T6. T-a2 does not say which read axis `n`, or which measurement the "record bit" is.**
- If `n` is the diagonal read axis, HELD-READS-1 counts 108 held patterns as free (beat axis along `n`, `held_reads.rs:385-390`). Then each pattern's record bits are iid and `share = 0` exactly, TA2-ZERO fires beside SMALL, and P-T2 is vacuous. Fix `n` and say how many of the 84 are non-free.
- The record bit needs a basis: the symmetric (Helstrom) basis gives agreement `(1+mu)/2` and `E[b_i b_j] = mu² <sigma sigma>`; the computational basis of the A1 dilation gives an asymmetric bit (`P(1 | −n) = mu²`). Name the basis.
- P-T2's "raw pair moment `|E[b_i b_j]| <= mu²`" is not pair-blindness (Lean's `S_pairwise` uses the centered correlation). For a free mode `E[b_ib_j] = mu²` and the covariance is 0. State the centered correlation.

**T7. The §3.T table applies T-a2's estimate to rules whose reader is not a record.** C1P, C1F, C2, C3 and C4 have no qubit record bits (C1's reader is the partner ensemble; C2 is a unitary band split). "Its own three-frame record share `<= 1.2e-4`" is the T-a2 number repeated, and "ratio" is not defined for them. Keep the column for C0 only, or give each rule its own triple. The C2 row also has the wrong figures: `e = 0.98233` gives `mu = 0.18716`, share `0.017618` (not `0.18710`, `0.017500`). The C1P and C4 rows inherit the V1 and C5 errors (ramp phase, tilt, the `t^{-1/2}` envelope).

**T8. P-T7 and A16 are a theorem plus gated data.** A sum-locked triple with positive variances always has a pair with `|rho| >= 1/2`. P-T7 predicts a theorem; its only content is that the orbit sums are 1 (HELD-CHARGE-1, 36 of 36). It also says nothing about the walk beyond that: it is true of any sum-locked triple. Move it to a gate (G-ORBIT) and keep the verdict "the charge thirds are a sum lock, pair-visible" as a statement, not a prediction. Note that the slot order within an orbit is arbitrary; state which assignment is used.

**T9. Gates and numbers.**
- G-CAP's derivation: `8 x 1e-14 x |ln p|max` at `p = 1e-6` is `1.1e-12`, above the bar `1e-12`. Use `1e-11` or exclude below `1e-5`.
- IPF with exact zeros or entries near 1e-6 converges slowly. For P-T1 (Markov chains, which can have zero transition probabilities when a mode is free) compute `share` from the closed form `H(p12) + H(p23) − H(p2) − H(p)` rather than IPF, and gate IPF against it (G-A13).
- §12.T item 1: `2 mu^6` at `mu = 0.1079` is `3.2e-6`, not `1.6e-6`.
- §1.T table row "exp(−2) = the total width": the banked sum is `2 + 1/T`, so `e = exp(−2.00195)` at `T = 512` (share `0.66390`).
- A14's cite `share_le_log_card_third` caps `share` at `ln card(γ)`, which is larger than `ln 2` for grouped slots. It does not prove `= ln 2`; the proof is the uniform-envelope argument above. Say so. A14 and P-T6 are decided by the construction of the 16 even-parity words (FRAME-SIXTEEN-1 records the parity as read off the charges, "not yet forced by the walk"); engine data plays no role, so they are gated identities (G-WORD), not predictions.

### NOTE

- **CELL-1 verdict.** "The ln 2 is a coincidence as it stands" is supported, and "not evidence" is the safer wording. The cited 0.693147 is plant P4 of CELL-1 (the wrong-sign, time-reversal-broken walk, `CELL1_RESULTS.md:23,52`) and P2 (a singlet across the cut gives `ln 2`). A bipartite cut has no third slot, so the numbers agree as one binary slot's entropy. `G-CELL (not staked)` in the gate list is a gate that is not gated; move it to §12 as an owed item.
- **Charge-thirds verdict.** "The thirds are not a parity third" is correct and follows from A16 (a real-valued sum lock is pair-visible, a mod-2 lock is not). It is a clarification, with no test content.
- **A13 caveat.** The theorem needs the reads to be Lueders projective with unitary evolution between; that is what T-a1 is, so P-T1 is a gated identity.
- **What C5T does add.** (i) A computable ceiling `ln 2` and the exact parity instances (word, class XOR). (ii) A measured, non-trivial output: `share(T-a2) / (0.5 mu^6)` in the simulation range 0.12 to 0.23 of the bound, which says weak records carry almost no whole-only content (P-T2, if `n` and the basis are fixed). (iii) The `w = 0.00288` versus `0.0409` comparison of T2/T5, which is the only place the third's map meets a C5b number.

### Top three C5T fixes

1. Say that the `e -> share` map belongs to the parity reader in a named basis, not to `e` (T1), and delete the claim that the C5b read is `c` (T2). A15, §3.T and the "ratio 1" statement all rest on these two.
2. Replace P-T8 (false on the grid) and the DEC-THIRD lines (non-exclusive, no positive branch) with the comparison of T5: which `w` gives the banked lock share, and what `e(N)` C5b then has.
3. Add the gates that convict T5, T7 and T8, fix `n` and the record basis for T-a2, and move the identities (P-T1, P-T4 to P-T7) from predictions to gates.
