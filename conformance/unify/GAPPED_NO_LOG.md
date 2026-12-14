# GAPPED-NO-LOG: a gapped cone contributes nothing to light's logarithm

witness: `GappedNoLog.gapped_no_log` (`lean/CIRISHolon/GappedNoLog.lean`: 16 theorems, zero errors, no `sorry`; three
planted false statements refused, one error each). Spine: `WilsonRead.dirac` and `WilsonRead.dirac_sq` (the massive
Dirac step and its levels), `MirrorCarrier.mix_split` (the carrier's halves at `e^{∓ i m}`),
`NoLogAtOne.gapped_at_one` and `NoLogAtOne.orbitM` (every node off the origin gapped at `lambda = 1`). The fit basis
`D0 + D2 q^2 + D4 q^4 + L ln (1 / q)` is HAND-1's and HAND-5's (`HAND5_STAKE.md`, section 2). Campaign 44. No stake:
nothing here is a read.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-BARE-CHARGE, M-VOLUME-SCALE. The sector the plant acts on is the Lean statement itself: each planted
statement is false, and the checker refuses each (a bounded response with logarithm coefficient one; a gapped cone's
fitted `L` equal to one; the carrier's halves differing by `|sin m|`). M-LOOP-BLIND: "loop" names the one-loop response in the prior art,
and no iteration is read. M-BARE-CHARGE: "dressed" names the hops carried by the link (`LinkRead.turnOp_dress`), and
no charge is read. M-VOLUME-SCALE: "lattice" names Wilson's lattice in the prior art; the bound of point 4 carries the
volume of a ball of fixed radius, a constant in `q`, and no number scales with a lattice volume.

## The finding

**A cone's contribution to light's logarithm is the low-`q` coefficient of `ln (1 / q)` in its response. A response
that stays bounded as `q -> 0` has coefficient zero, and read with the record's fit basis its `L` is zero. The
massive Dirac cone's response is bounded at every `q` by `C / (2 |m|)` times the volume of its ball, so a gapped cone
contributes nothing to `L`.**

## Proved

Smallest piece first.

1. **The coefficient.** A response `F` has logarithm coefficient `L` when `F (q) / ln (1 / q) -> L` as `q -> 0+`
   (`HasLogCoeff`); `ln (1 / q) -> infinity` there (`log_inv_atTop`); the coefficient is unique
   (`log_coeff_unique`).
2. **Bounded means no logarithm.** A response bounded on `(0, delta)` has coefficient `0` (`bounded_no_log`). For the
   record's basis: if `D0 + D2 q^2 + D4 q^4 + L ln (1 / q)` is bounded on `(0, delta)`, then `L = 0`
   (`fit_L_zero`).
3. **The massive cone's levels.** The step `[[v . sigma, m], [m, -v . sigma]]` squares to `E^2` times the identity,
   `E (k) = sqrt (|k|^2 + m^2)` (`E`, `nsq_nonneg`, `E_sq`, `dirac_levels`), and `E >= |m|` (`E_ge`, `E_pos`). So the
   pair denominator `E (k) + E (k + q e)` is at least `2 |m|` (`denominator_ge`).
4. **The gapped cone's response is bounded.** The response, a vertex numerator `N` with `|N| <= C` over the pair
   denominator, integrated over a ball, is at most `C / (2 |m|)` times the ball's volume at every `q` (`resp`,
   `resp_bounded`).
5. **No logarithm.** So a gapped cone, `m != 0`, has logarithm coefficient `0` (`gapped_no_log`), and read with the
   record's basis its fitted `L` is `0` (`gapped_fit_L_zero`). At `m = 0` the pair denominator vanishes at the node
   (`massless_denominator_zero`): the bound is the gap's.
6. **The carrier's node.** On HAND-5's carrier at a node the two halves sit at `e^{-i m}` and `e^{+i m}`, and their
   difference has size `2 |sin m|` (`floquet_denominator`); at `lambda = 1` it is positive at every node off the
   origin (`floquet_gap_at_one`), with `NoLogAtOne`'s half-gaps (corners `2 pi - 6 = 0.283`).

## What the model leaves for the full carrier

The model is the continuum cone with a constant mass and a bounded vertex numerator over a ball. The carrier's
response near a node is a sum over the zone of the carrier's quasi-energy denominators `1 - e^{i (phi - phi')}`, with
the dressed hops' vertices (`LinkRead.turnOp_dress`) and the mass's vertices `m_1`, `m_2` (`HAND5_STAKE.md`, section
2). Three pieces complete the statement for the carrier:
- the carrier's light response written in Lean as such a sum;
- a lower bound on its denominators near the node by the half-gap `dist (m, pi Z)`, whose value at the node is
  `floquet_denominator`;
- a bound on the vertices near the node.

With those three, `bounded_no_log` gives each gapped node's `L = 0`. Which of the three are taken by a run on the
certified kernel, and which by a theorem, is the research lead's.

## A run

HAND-5 (campaign 44) reads light's `L` at `lambda = 1` on the four-band carrier with the record's basis; its read is in
progress. The stake drafted as `hand6-draft` reads `NO_LOG_AT_ONE.md` and this file. The theorems here take the model's
hypotheses (`m != 0`, `|N| <= C`) as stated; the carrier's read is what constructs a response that meets them.

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, and checked with `lake env lean`. None is
committed.

| plant | statement | errors |
|---|---|---|
| G1 | a bounded response has logarithm coefficient `1` | 1 (type mismatch) |
| G2 | a gapped cone's fitted `L` is `1` | 1 (`linarith failed`) |
| G3 | the carrier's halves at a node differ by `abs (sin m)` | 1 (`unsolved goals`) |

## Prior art

That a massive fermion loop is analytic in the external momentum below threshold, and that the vacuum polarisation's
logarithm comes from the massless region, is the standard one-loop result (the Uehling term and its massless limit);
the Wilson mass gapping every lattice node but one is Wilson's (1974). `PRIOR_ART.md` is searched before any page calls
the statement new.
