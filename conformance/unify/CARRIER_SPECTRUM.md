# CARRIER-SPECTRUM: the carrier's spectrum in closed form, and the 4 by 4 node gap from it

witness: `CarrierSpectrum.node_gap_closed` (`lean/CIRISHolon/CarrierSpectrum.lean`: 50 theorems, zero errors, zero
warnings, no `sorry`, axioms `propext`, `Classical.choice`, `Quot.sound` only; four planted false statements refused).
Spine: `MirrorCarrier.carrier`, `mix`, `mix_add`; `NodeGap.block`, `imv`, `beat_lipschitz`, `sep_qn`, `sin_halfGap`;
`WilsonRead.pauli`, `dirac`, `dirac_sq`; `ClosedGroupLead.qB`, `qB_normSq`; `NodeVertex.mass`, `mass_first`,
`abs_sin_sub_sin`, `respGen`; `GappedNoLog.bounded_no_log`, `nsq_nonneg`; `NoLogAtOne.μ`, `orbitM`, `rep`, `orbitM_eq`.
Campaign 44. No stake: nothing here is a read. It pays the step `NODE_GAP.md` and `NODE_VERTEX.md` owed, with no
perturbation theory; `NORMAL_GAP.md`'s Bauer and Fike bound is not used.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BOUND-HYPOTHESIS-UNMET. The sector the plant acts on is the Lean statement
itself: each planted statement is false, and the checker refuses each (the closed form with `cos theta` for
`cos 2 theta`; the levels `alpha +- i rho` without the root; the two levels `sin Phi` apart; `sin Phi = abs(cos m)` at a
node). M-BOUND-HYPOTHESIS-UNMET: the node theorems take `Q (k_n) = s` real; Lean meets it at `(pi/3, 0, 0)`
(`node_rep1`), and HAND-5's gate G-W0 checks it at all 36 nodes of `NODES.md`.

## The finding

**The carrier has an exact closed form. With the beat's block `U = s - i (v . sigma)`, `s = q_0`, `v = q_vec`,
`|q| = 1`, and `E = mix (m / 2)`:**

**`W = E diag (U, U^dagger) E = (s cos m) 1 - i A`, `A = s sin m tau_x + (v . sigma) tau_z`, `A^2 = (|v|^2 + s^2 sin^2 m) 1`.**

**So the levels of `W` are exactly `cos Phi +- i sin Phi`, `cos Phi = s cos m`, `sin Phi = sqrt (|v|^2 + s^2 sin^2 m)`;
both occur whenever `sin Phi > 0`; the phase gap is `g = min (Phi, pi - Phi)` and the two levels are exactly
`2 sin Phi = 2 sin g` apart. At a node (`v = 0`, `s = +-1`) `2 sin g = 2 |sin m|`, `NodeGap.sep_qn`, and at orbit `i != 0`
and `lambda = 1` it is `2 sin mu`. `sin Phi` is `(2 lambda + 3)`-Lipschitz in `|k|_1`, so near a node at `lambda = 1`,
`sin Phi (k) >= sin mu - 5 |k - k_n|_1`: a level of `W (k)` in the upper half plane and a level of `W (k')` in the lower
are at least `2 sin mu - 5 (|k - k_n|_1 + |k' - k_n|_1)` apart, and at one mode the two levels are exactly
`2 sin Phi (k) >= 2 sin mu - 10 |k - k_n|_1` apart. The 4 by 4 gap closes with no perturbation theory.**

The upper and lower halves are HAND-5's vacuum: the filled levels are those with phase in `(0, pi)`
(`HAND5_STAKE.md`, section 2), which are the upper level, and the empty ones the lower. The bound keeps the halves apart on
`|k - k_n|_1 < (2 sin mu) / 10`: `0.1839` at orbit 1 (`mu = 7/6`), `0.1197` at orbit 2, `0.0915` at orbit 3, `0.0559`
at the corners (`mu = 2 pi - 6 = 0.2832`).

## Proved

Smallest piece first.

1. **The blocks.** `v . sigma` is Hermitian (`pauli_ct`), so `U^dagger = s + i (v . sigma)` (`block_ct`), and
   `diag (U, U^dagger) = s 1 - i tau_z (v . sigma)` with `tau_z (P) = fromBlocks P 0 0 (-P)` (`tz`, `diag_block`).
2. **`E tau_z E = tau_z`** (`mix_tz_mix`): the four blocks of `mix theta * tau_z (P) * mix theta` are
   `(cos^2 theta + sin^2 theta) P`, `0`, `0`, `-(cos^2 theta + sin^2 theta) P`.
3. **The closed form.** `E s E = s mix (2 theta)` (`MirrorCarrier.mix_add`), so
   `carrier (block q) (block q)^dagger theta = (q_0 cos 2 theta) 1 - i dirac (q_vec, q_0 sin 2 theta)`
   (`carrier_closed`), where `WilsonRead.dirac v x = fromBlocks (v . sigma) (x 1) (x 1) (-(v . sigma))` is
   `x tau_x + (v . sigma) tau_z`. MirrorCarrier writes the blocks as the record does (`mix theta` has `cos theta` on the
   diagonal blocks and `-i sin theta` off them; `carrier U V theta = mix theta * fromBlocks U 0 0 V * mix theta`); no
   adaptation was needed beyond naming `tau_z` and reading `A` as `WilsonRead.dirac`.
4. **The spectrum.** `A^2 = rho 1` (`WilsonRead.dirac_sq`), so every level `z` of `alpha 1 - i A` has
   `(z - alpha)^2 = -rho`: `z = alpha +- i sqrt rho` (`IsLevel`, `shift_levels`). For `rho > 0`, `A` is not a multiple of
   the identity (its diagonal holds `v_3` and `-v_3`, `dirac_ne_scalar`), so `(sqrt rho - A) y` and `(sqrt rho + A) y`
   are nonzero for some `y` (`exists_mulVec_ne`) and are levels at `alpha + i sqrt rho` and `alpha - i sqrt rho`
   (`level_plus`, `level_minus`): the levels are exactly the two (`levels_iff`).
5. **At a mode.** `W lambda k = (cos Phi) 1 - i dirac (q_vec, q_0 sin m)` (`Qb`, `U`, `W`, `cosPhi`, `xB`, `sinPhi`,
   `W_closed`), its levels are `cos Phi +- i sin Phi`, exactly when `sin Phi > 0` (`W_levels`, `W_levels_iff`), and
   `cos^2 Phi + sin^2 Phi = q_0^2 + |q_vec|^2 = 1` (`nsq_imv`, `unit_phase`): they lie on the unit circle
   (`level_norm`). With `Phi = arccos (q_0 cos m)` in `[0, pi]` (`Phi`, `cosPhi_bounds`, `cos_Phi`, `sin_Phi`) the
   levels are `cos Phi +- i sin Phi` (`W_levels_phase`), `2 sin (min (Phi, pi - Phi)) = 2 sin Phi` (`two_sin_gap`), and
   the two levels are exactly `2 sin Phi` apart (`levels_apart_exact`).
6. **The node.** At `Q (k_n) = s` real, `s^2 = 1`, `q_vec = 0`: `sin Phi = |sin m|` (`node_sinPhi`), so
   `2 sin Phi = NodeGap.sep (NodeGap.qn m) = 2 |sin m|` (`node_sep`), and at orbit `i != 0` and `lambda = 1`,
   `sin Phi = sin mu` (`node_sinPhi_orbit`).
7. **The lower bound near a node.** `sin Phi` is the length of the quaternion `(q_0 sin m, q_vec)` (`qq`,
   `sinPhi_eq_norm`), which moves by at most `|Q (k) - Q (k')| + |m (k) - m (k')|` (`norm_le_of_normSq_le`,
   `qq_sub_le`, with `|sin a - sin b| <= |a - b|` and `q_0^2 <= 1`). With `NodeGap.beat_lipschitz` (`3`) and
   `NodeVertex.mass_first` (`2 lambda`): `sin Phi (k') - (2 lambda + 3) |k - k'|_1 <= sin Phi (k)` (`d1`,
   `sinPhi_lipschitz`), and at `lambda = 1` near a node of orbit `i != 0`, `sin Phi (k) >= sin mu - 5 |k - k_n|_1`
   (`sinPhi_near`).
8. **The 4 by 4 gap.** A level in the upper half plane has imaginary part `sin Phi`, one in the lower `-sin Phi`
   (`upper_im`, `lower_im`). So an upper level of `W (k)` and a lower level of `W (k')` are at least
   `sin Phi (k) + sin Phi (k') >= 2 sin mu - 5 (|k - k_n|_1 + |k' - k_n|_1)` apart (`node_gap_closed`), and at one mode
   the two levels are exactly `2 sin Phi (k) >= 2 sin mu - 10 |k - k_n|_1` apart (`node_gap_one_mode`).
9. **The denominators.** For `|z'| = 1`, `|1 - z z'^*| = |z' - z|` (`denom_eq`): the Floquet denominator
   `|1 - e^{i (phi - phi')}|` between a filled level at `k` and an empty level at `k'` is at least
   `2 sin mu - 5 (|k - k_n|_1 + |k' - k_n|_1)` (`floquet_denominator_ge`).
10. **The chain closed.** On the ball `|k|_inf <= Lambda` about the node with the transfer `q e`, `|e_j| <= 1`,
    `0 < q < delta`, the modes are within `3 Lambda` and `3 (Lambda + delta)` of the node (`d1_shift`, `d1_ball`,
    `d1_ball_shift`). A response `respGen` with numerators bounded by `C` over the Floquet denominators between the
    filled level at `k_n + k` and the empty level at `k_n + k + q e` is bounded by `C / g` times the ball's volume,
    `g = 2 sin mu - 15 (2 Lambda + delta) > 0` (`respGen_bounded_ball`), and has logarithm coefficient `0`
    (`node_no_log_closed`, through `GappedNoLog.bounded_no_log`).
11. **A node met.** At `(pi/3, 0, 0)`, orbit 1 (`m = 7/6`, `mu = 7/6`), the fifteen hops all turn about the first axis
    and their half-angles add to `pi`: `Q = -1` (`rot_zero`, `rot0_add`, `node_rep1`; `mass_rep`). There the two levels
    of `W (k)` are at least `2 sin (7/6) - 10 |k - k_n|_1 = 1.8389 - 10 |k - k_n|_1` apart (`node_gap_rep1`).

## A ruling the research lead owns

The research lead ruled the 4 by 4 gap carried as HAND-6's numeric gate, with the Lean statement owed
(`NODE_VERTEX.md`). The statement is now proved exactly from the carrier's closed form. Whether HAND-6's gate stays as
the numeric check of the same bound or retires, and whether `NormalGap.lean` (the Bauer and Fike bound, which this
proof does not use) stays as a general result, are the research lead's.

What is left of `GAPPED_NO_LOG.md`'s three pieces, in one sentence: light's response on `W` (`HAND5_STAKE.md`,
section 2) written in Lean as the zone sum of its vertex numerators over these Floquet denominators; with it,
`node_no_log_closed` gives each gapped node of the full carrier `L = 0`, and the vertex bounds are `NODE_VERTEX.md`'s.

## A run

HAND-5 (campaign 44) reads light's `L` at `lambda = 1` on the four-band carrier; its read is in progress. The record's
numeric check of the same closed form is `GANTT3.md`'s: the 4 by 4 line factors into two poles of rank 2 with
`cos Phi = cos m cos omega`, `cos omega = q_0`, checked on 2,000 points to `1.4e-15`; `carrier_closed` is that
identity proved. G-W0 checks `W = s mix (m)` at the 36 nodes of `NODES.md`, the hypothesis `Q (k_n) = s` of points 6
to 11, which Lean meets at `(pi/3, 0, 0)`.

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, with the namespace renamed, and checked with
`lake env lean`. None is committed.

| plant | statement | errors |
|---|---|---|
| CSP1 | the closed form with `cos theta` in place of `cos 2 theta` | 2 (`unsolved goals`, the two diagonal blocks) |
| CSP2 | the levels are `alpha +- i rho`, without the root | 2 (`unsolved goals`, one per level) |
| CSP3 | the two levels are `sin Phi` apart | 1 (`unsolved goals`) |
| CSP4 | at a node `sin Phi = abs(cos m)` | 1 (`unsolved goals`) |

## Prior art

The closed form was found by the ladder session's agent and checked by the lead session (2026-12-13). A unitary
`cos Phi 1 - i A` with `A^2 = sin^2 Phi 1` is the standard form of a Dirac-type walk step. **Convergent finding on the
dispersion, credited:** D'Ariano and Perinotti, Phys. Rev. A 90, 062106 (2014), arXiv:1306.1934, give the Dirac
automaton `[[n U, i m 1], [i m 1, n U^dagger]]`, `n^2 + m^2 = 1`, with `cos omega_D = n cos omega_W`; the carrier's
`cos Phi = cos m cos omega` is that dispersion with their mass `sin m` and `n = cos m`, though the carrier is
`E diag (U, U^dagger) E` and not their sum (recalled from the paper; its row in `PRIOR_ART.md` is owed before any page
cites it). `PRIOR_ART.md` is searched before any page calls the statement new.
