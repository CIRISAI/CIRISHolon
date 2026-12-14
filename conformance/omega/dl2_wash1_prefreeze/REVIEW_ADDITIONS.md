# DL2-WASH-1: review of the post-review additions

Reviewed: `../DL2_WASH1_STAKE.md` at `553093b2`. The file at HEAD `be5e791f` is the same; `git diff 553093b2` is empty for it. Scope: only
what the revision added after `REVIEW.md`. Method: reading and arithmetic only, with one Node script in the session scratch space. Nothing
was built, run, or opened from a sealed record. Sources, opened as PDFs from arXiv: BDP hep-ph/0401240 (pages 17 and 35, Appendix A Eqs.
200 to 203); Giudice et al. hep-ph/0310123 section 5; Plümacher hep-ph/9704231 (Nucl. Phys. B530 (1998) 207, which is GNRRS's ref. [33]),
sections 2.3, 2.6 and 3.1 and Appendix D.1; Plümacher hep-ph/9604229, Eqs. (3), (28), (30) and (43). Record files read:
`engine/crates/holon-baryo/src/two_sector.rs` lines 1 to 150 and 255 to 275, and the kernel's `$a_exp` in
`engine/kernel/b5/00_trig.wat` lines 205 to 235.

Counts: **B 0, M 6, S 4, N 7.**

## B (blocking)

None.

## M

**M1. `F_susy = 3` holds under Boltzmann statistics. Under the asymmetry relation that the record's normalisation uses, it is `2`.**
Stake: "three contact vertices ... each gives every amplitude `2 lambda` ... the rate is `6` times the Standard Model's ... So
`F_susy = 6 / 2 = 3`."

- *The count, redone.* For `W = (lambda/2) eps_ab eps_cd L_a H_b L_c H_d`, the four-point coupling of fermions `i, j` and scalars `k, l`
  from `-(1/2) W_ij psi_i psi_j` is the fourth derivative `W_ijkl = lambda (eps_ab eps_cd + eps_ad eps_cb)`. This derivative is
  *totally symmetric*, so the three vertices (`l l h h`, `H~ H~ l~ l~`, `l H~ l~ h`) carry one coupling tensor. Its SU(2) sum is the same
  `12 lambda^2` for each. The stake's "each amplitude `2 lambda`" therefore holds, including its SU(2) structure, which the stake did not
  show.
- *Weights.* Let `a` be the weight of a reaction with both fermions on one side and `b` the weight with one in and one out. Identical
  pairs take `1/2` each.
  - Standard Model: `a/4 + a/4 + b`.
  - `H~ H~ l~ l~`: the same, `a/4 + a/4 + b`.
  - `l H~ l~ h`: six reactions, `2a + 4b`.
  - Total: `3a + 6b = 6 (a/2 + b)`.
  The factor `6` therefore holds for every ratio `a : b`, not only for the stake's `s/2 : s/4`. Every one of the reactions changes `L` by
  2 and has the same chemical-potential combination (`mu_l~ = mu_l`, `mu_H~ = mu_h`). The count of `6` is correct.
- *The divisor is where the regime enters.* The washout acts on `N_L = n_l + n_l~`.
  - With Boltzmann statistics the two shares per chemical potential are equal, so the divisor is `2` and `F = 3`. The published MSSM
    treatment does the same: Plümacher hep-ph/9704231 Eq. (30), `Y_Lf = Y_Ls`, with the Boltzmann distributions of hep-ph/9604229 Eq. (3).
    GNRRS section 5 adopts that paper's cross sections.
  - With quantum statistics, `Delta n_b / Delta n_f = 2` per degree of freedom, so the divisor is `3` and `F = 2`. With the equilibrium
    densities `3/4` against `1`, the divisor is `7/3` and `F = 2.57`.
  - The record's `W` and BDP's Eq. (131) are normalised to `N_l^eq = 3/4` (BDP Eq. 20), which is the Fermi-Dirac value. The primary
    therefore carries a Boltzmann-statistics `F` into a coefficient normalised with quantum statistics.
- *Published ratio.* Plümacher (1998) does not print a low-temperature MSSM-to-SM ratio. I did not reduce his Eqs. (D.7) and (D.8)
  against the SM low-x limits of hep-ph/9604229 Eqs. (28) and (30). That reduction is the published cross-check of the `6`, and it is not
  made here.
- *What I get:* **`F_susy = 3` in the supersymmetric limit with Boltzmann statistics; `2` with the quantum-statistics asymmetry relation
  that the `N_l^eq = 3/4` normalisation implies.**
- *Leverage on the read:* `integral Delta W_2` from `z_on,2 = 11.97` is `4.35` at `F = 3` and `2.90` at `F = 2`.
- *Fix:*
  - Print the rows at `F_susy = 2` beside the primary. The rows at `1` are not the regime's alternative; `2` is.
  - State in section 2 that the record's `K = 2.864` carries the same slepton share. The record's `m* = m1/K = 0.782` meV is about twice
    the `g*`-scaled SM value, which is consistent with heavy-sneutrino doubling and halving by the slepton share. Cite the file and line
    where the record derives it, or name it as owed.

**M2. The lighter states' on-shell washout is not BDP Eq. (132).** Stake: "`(m1 / m_j) W(z_j; K_j)` ... BDP's `W = W0 + Delta W`
(Eq. 132) for each state on its own direction."

- BDP page 35 prints Eq. (132) as `W(z) = W0(z; m~1) + Delta W(z; M1 m-bar^2)`. That is one flavour, the decaying state's own inverse
  decays (with `N1` the lightest), and the `Delta L = 2` term summed over all three exchanges (`m-bar^2`).
- The equation has no term for another heavy state's inverse decays and no change of variable `z_j = z m1/m_j`.
- The form itself is right:
  - it is BDP's `W_ID` (Eq. 21) for state `j` in its own variable;
  - `dz_j/dz = m1/m_j` follows from `M_j = M m1/m_j`;
  - its integral is `3 pi K_j / 8 = 13.47` and `75.63` at the cell's `K`.
- It is the stake's construction. Its prior art is the lighter-state washout of an orthogonal direction, which the stake already cites as
  EGNN hep-ph/0612187.
- *Fix:* reword to "BDP's `W_ID` (Eq. 21) for state `j`, in its own variable, added on its own direction (the construction of this
  stake; EGNN for the lighter state's washout on an orthogonal direction)". Drop "Eq. 132" as its source.

**M3. The switch-on `z_on,j = max(z_B, 3 m_j/m1)` is chosen, not derived.**

- The arithmetic is right: `3 x 8.94/2.24 = 11.973` and `3 x 50.18/2.24 = 67.205`.
- BDP's "For `z_B >~ 3` we can use the low temperature limit (130)" is about the lower limit of Eq. (135)'s integral, for `N1` the
  lightest. It rests on `z_Delta >~ z_B`, "the values of `zB` ... are not affected by `Delta W`".
- For `p` that condition holds here: `W0(z_Delta) = Delta W_1(z_Delta)` gives `z_Delta = 8.24 > 3.96` at the cell. So `z_on,1 = z_B` is
  BDP's own Eq. (135) and is derived in that sense.
- For `j`, the `3` is lifted from a statement about the decaying state's freeze-out into the exchanged state's variable. That is a
  different condition. It is also not the low-temperature regime: at `z_j = 3`, the Boltzmann mean `<s> = 18 T^2 = 2 M_j^2`, not
  `s << M_j^2`.
- The rule moves the read a lot. `integral Delta W` from `z_on`:

  | state | from `z_B` | from `m_j/m1` | from `3 m_j/m1` |
  |---|---|---|---|
  | `l3` | `414` | `73.2` | `24.4` |
  | `l2` | `13.1` | `13.0` | `4.35` |

- The rule was written after the forecast (W-REDUCED or W-ERASED) was stated.
- *Fix:* label `z_on,j` as the lead's ruling ("chosen: BDP's `3` read in the exchanged state's variable"). Keep the beside row at
  `m_j/m1`. Name the relativistic-exchange rate with its RIS subtraction as the owed edge that this choice stands in for. The stake's
  section 7 already does that last part.

**M4. The tail equation is right for the walk's step, but `y` must be the excess.** Stake: "`D' = (L_E + L_R) D + (1/z)[L_R, L_E] y` ...
with `y` the two sectors' mean state".

- *Checked against the walk's step* (`two_sector.rs` lines 115 to 127):
  - EVOLVE is the exact exponential.
  - READ adds `(exp(-kappa h) - 1) (w . y) v`. Since `w . v = s2^2 + c2^2 = 1`, this is exactly `exp(-kappa h v w^T)`.
  - ER is evolve then read, so `y_ER - y_RE = (RE - ER) y = delta^2 [L_R, L_E] y + O(delta^3)`. The sign is the stake's.
  - On `edges_tau` (lines 258 to 261) a frame is `delta = 1/(n_M z)`, and there are `n_M z` frames per unit `z`. So `n_M x
    (1/(n_M z)) x [L_R, L_E] = (1/z)[L_R, L_E]`, as staked.
  - The equation is derived from the walk's step. The stake states the derivation in one line and does not show it.
- *The defect.* The washout is affine: `A -> eq + (A - eq) e^{-om}`. Also `L_R eq = 0`, because `w . (eq, eq, 0) = 0`. Redoing the frame
  with the affine map gives `delta^2 [L_R, L_E](y - eq)`, not `[L_R, L_E] y`.
- With `y` absolute, the equation gains the spurious term `[L_R, L_E] eq = kappa (s2/2) eq (r_p - r_perp) v`. This is nonzero on every
  primary row, since `r_perp != r_p`. `y' = L y` with `y` absolute also relaxes to `0`, not to `eq`.
- G-ODE would convict either fault, but the stake should not leave it to the gate.
- *Fix:* write `n = y - eq` (the mean excess) in both equations, and define `f = Tr D` with `D` read as the `2 x 2` matrix `(A, B, X)`.

**M5. G-ODE's strength search can be empty, and the commutator part is not monotone in `2^k`.** Stake: "`k >= 0` the smallest at which
the commutator's part of the increment of `f` exceeds `10` times the gate's tolerance".

- Raising the strength also washes the excess away on `[60, 120]`. For S-O2, `integral Delta W_2 = c_2/120 = 0.43` per unit strength, so
  at `k = 4` the `perp` excess is down by `e^{-7}`.
- The commutator part, which goes as `kappa (r_perp - r_p) n`, rises and then falls. No `k` is guaranteed, and the gate as written has no
  red outcome when none exists.
- P-ODE-SIGN convicts whenever such a `k` exists: it is off by twice the commutator part, which is at least `20` tolerances.
- *Fix:* search `k` from `0` to a stated `k_max`. Print the commutator part at every `k`. Make the gate red, which is W-NOT-READ, if no
  `k` up to `k_max` clears `10 x` the tolerance.

**M6. For S-O3 the decisive washout lies almost wholly in the host's first-order equation.**

- `z_on,3 = 67.21 > Z1 = 60`, so S-O3's whole `Delta L = 2` term on `perp` is on the host tail.
- Of the third state's on-shell washout `75.63`, only `40.9 %` lies at `z < 60` (`z_3 < 2.68`). That leaves about `44.7` e-folds in the
  tail.
- The kernel touches this physics only through G-ODE, on `[60, 120]`, at a strength scaled off the staked point.
- This is the reason given in section 6 (S7), and it holds. The consequence is not stated: the primary S-O3 row is mostly a host
  integration of a first-order equation.
- *Fix:* state it in section 6. Either add a printed G-ODE row at `k = 0` (the gate may sit on the staked structure; only the reviewer's
  checks stay off it), or carry the S-O3 walk to a larger `Z1` at the cost of `n_M z^2` frames per e-fold, and print the cost.

## S

**S1. P-PROJ's failing number says "from the first frame", which is false.**
- Both sectors start at `(eq, eq, 0)` (`two_sector.rs` line 105, modelling choice 3). On the first frame `c = 0.5 s2 (A - B) + c2 X = 0`,
  so the read does nothing, and `B - eq = 0` until a read has moved it.
- The plant still convicts, from the first frame at which `B != eq` and `om_p > 0`.
- *Fix:* change the failing number to say that.

**S2. "G-GEN is exact at `om_perp = 0`" rests on an unstated fact about `$a_exp`.**
- With `x = -0.0`, the kernel's `$a_exp` (`b5/00_trig.wat`) gives `kd = 0`, `r = 0`, `p = 0`, `y = T[0] + (T[0] x 0 + Tlo[0])`. That is
  exactly `1.0` if and only if table row 0 is `(1.0, 0.0)`.
- Then `1.0 - 1.0 = 0` and `(B - eq) x 0` is `+-0`. `B + (-0.0) = B` in every bit, and the `X` line multiplies by an exact `1.0`.
- So the claim is true if row 0 is `(1, 0)`, which is standard, but the stake asserts it without the reason.
- *Fix:* state the condition and have G-GEN print `$a_exp(-0.0)` and `$a_exp(0.0)` as bit patterns, on the kernel and in both referee
  modes.

**S3. The added on-shell term on `perp` has no closed-form gate.** G-QUAD covers only the `c / z^2` terms.
- *Fix:* add a row. The record's cumulated table of `(m1/m_j) W(z_j; K_j)` on `[Z0, 60]`, plus the tail's integral to `Z_T`, should equal
  `3 pi K_j / 8` (`13.4657` and `75.6338` at the cell's `K`) minus the analytic remainders below `Z0` and above `Z_T`. The tolerance is the
  trapezoid bound of the record's grid. The plant is a dropped factor `m1/m_j`.

**S4. G-BCST (a) and (b) are code-path identities, not reproductions of a published number.**
- With the read off, A and B decouple in any code that keeps them apart, so (a) cannot fail physically. Only P-SWAP's code fault
  exercises it.
- M6 of `REVIEW.md` asked for a published limit.
- *Fix:* keep both gates as code checks and rename them as such. Print beside, deciding nothing, S-1F with the read off against BDP Eq.
  (136): the ratio of finals with and without `Delta W` against `exp(-integral_{z_B} Delta W)`. They agree only where the excess is frozen
  past `z_B`, so it is a printed comparison, not a gate.

## N

- **N1 (item 5).** `B -> B + (B - eq)(exp(-om_perp) - 1)` is the exact propagator of `dB/dz = -r_perp (B - eq)`, not an approximation to
  some order. The `X` line `X e^{-om_p/2} e^{-om_perp/2}` is the exact `pq` element of `-(1/2){Q, n}`. The `A` line is the record's.
  Every line is consistent with `Q = r_p P + r_perp (I - P)`.
- **N2 (item 6).** At full precision: `omega_f = 0.381492` (`0.127164` at `F = 1`), `c_1 = 3.2690`, `c_2 = 52.071`, `c_3 = 1640.53`. The
  stake's `1640.6` comes from the rounded `0.38150`; quote `1640.5` or carry the unrounded `omega_f`. `e_rest = 8.344e-4`, and `Z_T =
  1,966,080`. These check the disclosed forecasts' arithmetic only.
- **N3 (item 3).** The root of Eq. (59) is `3.96109` at `K = 2.864` and `3.96122` at the cell's `K`, so G-ZB's `3.96` holds. Eq. (62)
  gives `2.855`, which is P-ZB59's `2.86`. G-ERRATA's P-ZB value is `229.45`, which rounds to `229` with `0.05` to spare.
- **N4 (item 1).** BDP Eq. (131) from its symbols gives `0.18769` at `g* = 106.75` and `0.18596` at `108.75`, as the stake's arithmetic
  has it. BDP's `g_l` there is the lepton-doublet count behind `N_l^eq = 3/4`, which bears on M1.
- **N5 (item 4).** Richardson is consistent across the tail. The tail drops the `O(delta)` part of `D`, which is the `1/n` part that
  Richardson removes. `2 F(D(Z1; 2n)) - F(D(Z1; n))` then returns the limit with nothing lost.
- **N6.** Name `K_j`'s formula. The record's strings are `11.43` and `64.2`; the cell's `K x m_j/m1` gives `11.4312` and `64.1629`. The
  difference has no effect at `exp(-75.6)`, but G-REC and the walk should read the same number.
- **N7 (item 7).** No branch threshold comes from a number of this stake. The edges are `0`, `1`, `1/1.15` and `0.02` from the record, and
  G-TAIL's `8` and G-ODE's `10` are chosen constants. The two added choices with leverage on the read, `F_susy` (M1) and the `max` rule
  (M3), were set with the forecast already stated, and are flagged there. The M-HUGE-TIMES-TINY figures check: `0.114`, `0.0098`, and the
  third state's peak at `0.208` per step.

## Verdict

Nothing is blocking. The added derivations check where the stake derives them:
- the factor `6` of the supersymmetric rate, which holds for every angular weight;
- the tail equation against the walk's own frame (sign, `1/z`, Richardson);
- the exact `B` line;
- Eq. (59)'s root and every printed coefficient.

Two of the additions are choices presented as derivations. `F_susy = 3` is right only with Boltzmann statistics, inside a coefficient
normalised with Fermi-Dirac statistics; the quantum-statistics value is `2` (M1). The switch-on `3 m_j/m1` carries BDP's freeze-out
condition into a regime BDP never used it in (M3). The lighter states' washout is credited to an equation that does not contain it (M2).
Apply M1 to M6 in one pass, reworded and printed rather than reread. The four S items are wording and two added gate rows. Then the stake
can freeze.
