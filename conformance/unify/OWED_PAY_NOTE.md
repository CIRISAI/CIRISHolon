# OWED-PAY note: the ripples' angle is paid; the join's factor is not forced

Written 2026-12-14 on `lean/owed-pay` with `lean/CIRISHolon/OwedPay.lean` (`e5fbd81f`): 13 theorems, zero errors, no
`sorry`, no `axiom`; `ripples_angle`, `join_factor_whole_over_copy` and `eigen_is_class` depend on `propext`,
`Classical.choice` and `Quot.sound` only. Two false copies fail the checker, exit 1: `eigen_distinct` with its bound
moved to `4`, and the class overlap set to `9`.

witness: ripples_angle
witness: join_factor_whole_over_copy

misfits: M-BARE-CHARGE (by word only: "charged" is in the owed statement quoted from THIRD-JOIN-1; no charged pair is read; no gate, carrier or read is staked here)

## 1. The ripples' angle (campaign 117): PAID

**The finding.** A read on the three copies that commutes with their order-three turn and whose range is one line has
its axis on one class vector `v_l a = ω^(l a)` (`rank_one_axis_is_class`). Two class vectors overlap by `0` or `3`
(`overlap_zero_or_three`), so a change of the read's axis among these reads has `c = 0` or `c = 1`: no drift of the axis
is a change. A move off colour's class lands in the colour plane, where every real axis has `c = 0` with colour's
(`colour_plane_real`, `colour_plane_c_zero`). `ripples_angle` states the four together.

**"Commutes with the turn", on Locks' objects.** The turn is `turnVec v a = v (a + 1)` on the copies. A read `R`
commutes with it when `R (turnVec x) = turnVec (R x)` for every `x` (`Commutes`); entrywise,
`R (a + 1) (b + 1) = R a b` (`commutes_of_invariant`).

**Where the record establishes it for the read.** On the three copies the read's rates are `Locks.rate Γ l`
(`ThirdShare.lean`'s header; KEYSTONE-1, campaign 129), rank one (`Locks.rate_rank_one`). Each of them commutes with
the turn (`rate_invariant`, `rate_commutes`, proved here from `Locks.rate`'s definition and `Locks.omega_cube`).

**The steps.**
- Each class vector is an eigenvector of the turn with eigenvalue `ω^l` (`class_eigen`).
- The eigenvalues `1, ω, ω^2` are distinct (`eigen_distinct`, from `ω` a primitive cube root, `PlaceMove.omega_primitive`).
- Every eigenvector of the turn is a multiple of one class vector (`eigen_is_class`).
- A one-line range that commutes with the turn is turned into itself, so its axis is an eigenvector.

**What the ripples owe after this.** Only the epoch: the frame at which the read's place moves (117, 131). The angle is
`c = 0`, and `PlaceMove.place_move_is_c_zero` gives the size with no term from the older record.

## 2. The join's factor `1.731` (campaigns 130, 136): NOT FORCED

**What RANK-JOIN-1 read.** Its stake (`RANK_JOIN1_STAKE.md`, "S-K, rank one") takes the excess-maker's Dirac coupling
as the record's unified Yukawa, `y_U = 0.601`, fixed by the measured tau mass at tan beta 50 (`MASSES1_RESULTS.md`
line 24), with every word of the heavy family taking that rate (KEYSTONE-1 point 3): `m_D = 0.601 x 174 = 104.574` GeV.
The record does not name `0.601` as one copy's coupling. Its results (`RANK_JOIN1_RESULTS.md` line 23) print the factor
`(2.02450 m* T*(2.02450) / sin^2 beta)^(1/2) / 104.574 = 1.731`, with no error on the factor.

**The missing statement.** That the coupling RANK-JOIN-1 read is one copy's and the join couples the whole: in
THIRD-JOIN-1's words (`THIRD_JOIN1_RESULTS.md`, "Owed", campaign 130), "the derivation that the charged heavy family's
squared coupling is one copy's third of the read (`ThirdShare.lean`) and the heavy neutral state's is the whole". The
record owes it; it does not hold it.

**What follows once it holds.** `join_factor_whole_over_copy`: if `c^2 = y^2 / 3`, then `y = sqrt 3 c`, with
`1.7320 < sqrt 3 < 1.7321` (`ThirdShare.third_coupling`, `ThirdShare.whole_over_copy`, `ThirdShare.root_three_window`).

**The numbers beside it.** From RANK-JOIN-1's printed reads (`K = 2.02450`, `m* = 0.782187` meV,
`T* = 2.06759e16` GeV, `sin^2 beta = 2500/2501`, `m_D = 104.574` GeV) the factor is `1.730651`, its square `2.995153`.
`sqrt 3 = 1.732051`: the difference is `1.40e-3`, `8.1e-4` of the factor. RANK-JOIN-1 gives no error on the factor to
set it against, so the comparison does not decide it. Two readings on the record stand beside it:
- THIRD-JOIN-1 at a cell of one reads `1.73304` against `sqrt 3 = 1.73205`, a difference of `9.9e-4`, `3.2` times its
  margin `3.04e-4`, printed there with no claim on it;
- THIRD-JOIN-1 prints RANK-JOIN-1's `181.0` GeV over `174 y_H` as `1.802` at the third's own coupling: not `sqrt 3`.

**Owed, once.** Campaign 130's statement above, and with it RANK-JOIN-1's factor with its error on its own instrument.

**Ruled 2026-12-14, after this section was written, by the research lead ("Just pay this"): paid.** The heavy family is the
keystone's one massive copy, so the coupling RANK-JOIN-1 read from the tau is one copy's, and the join couples the whole;
`join_factor_whole_over_copy` then gives the factor `sqrt 3 = 1.732051` against the `1.730651` the join asks.
