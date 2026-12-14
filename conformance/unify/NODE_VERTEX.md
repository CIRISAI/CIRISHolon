# NODE-VERTEX: the carrier's vertices are bounded by explicit constants

witness: `NodeVertex.node_no_log` (`lean/CIRISHolon/NodeVertex.lean`: 18 theorems, zero errors, no `sorry`; three
planted false statements refused, one error each). Spine: `ReadLaw.hopTurn`, `ReadLaw.G` and `ReadLaw.law_is_subs` (the
mass as a sum over the beat's hops), `OrderBlind.rot` (a hop's quaternion), `MirrorCarrier.mix` (the mixing),
`NodeGap.norm_rot_sub` and `NodeGap.norm_unit`, `GappedNoLog.bounded_no_log` and `GappedNoLog.HasLogCoeff`. HAND-5's
mass `m = lambda G / 3` and its vertices `m_1`, `m_2` (`HAND5_STAKE.md`, section 2). Campaign 44. No stake: nothing
here is a read. It is the third of the three carrier pieces of `GAPPED_NO_LOG.md`.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE. The sector the plant acts on is the Lean statement itself: each
planted statement is false, and the checker refuses each (`m_1` at most `lambda |q|_1`; the beat's hop weights adding
to `3 |q|_1`; a cosine's second difference at most `d^2 / 4`). M-BARE-CHARGE: "dressed" names the hops carried by the
link, and no charge is read.

## The finding

**Every vertex the carrier carries light through is bounded by an explicit constant, at every mode and so at every
node: a dressed hop moves by at most the link's shift, `m_1` by at most `2 lambda |q|_1`, `m_2` by at most
`(8/3) lambda |q|^2`, and the mixing's vertex by at most `lambda |q|_1` in each entry. A response whose numerator is
bounded and whose denominator stays above a gap contributes nothing to light's logarithm.**

## Proved

Smallest piece first.

1. **The trigonometric pieces.** `|cos a - cos b| <= |a - b|`, `|sin a - sin b| <= |a - b|` (`abs_cos_sub_cos`,
   `abs_sin_sub_sin`), and `|cos (a + d) - 2 cos a + cos (a - d)| <= d^2` (`abs_cos_second`).
2. **The hops.** A hop's quaternion has length one (`hop_unit`), and the hop at the link's shift `delta` moves by at
   most `|delta|` (`hop_vertex`).
3. **The mass's vertices.** One hop's turn `1 - cos (w k_a)` moves by at most `w |q_a|`, and its second difference by
   at most `w^2 q_a^2` (`hopTurn_first`, `hopTurn_second`). Over the beat's fifteen hops the weights give
   `sum w |q_a| = 6 |q|_1` and `sum w^2 q_a^2 = 8 |q|^2` (`subs_weight_sum`, `subs_weight_sq_sum`, `abs_sum_le`,
   `G_sub`, `G_second`). So with `m = lambda G / 3` and `lambda >= 0` (`mass`):
   `|m (k + q) - m (k)| <= 2 lambda |q|_1` (`mass_first`) and
   `|m (k + q) - 2 m (k) + m (k - q)| <= (8/3) lambda |q|^2` (`mass_second`).
4. **The mixing.** Each entry of `mix (a / 2) - mix (b / 2)` is at most `|a - b| / 2` (`mix_first`), so the mixing's
   vertex from `k` to `k + q` is at most `lambda |q|_1` in each entry (`mix_vertex`).
5. **The block model closed.** A response, a numerator `|N| <= C` over a denominator `D >= g > 0`, integrated over a
   ball, is bounded at every `q` (`respGen`, `respGen_bounded`), and so has logarithm coefficient zero
   (`node_no_log`, through `GappedNoLog.bounded_no_log`). With `NodeGap.node_sep_lower` for the gap and points 2 to 4
   for the vertices, each gapped node on the block model contributes nothing to `L`.

## A ruling the research lead owns

What is left for the full carrier: that its light response near a node has the form of point 5, with denominators the
4 by 4 carrier's eigenphase differences. Their lower bound by the half-gap is the 4 by 4 gap: carried as HAND-6's
numeric gate, with the Lean statement owed to Mathlib's spectral theory for normal matrices (`NODE_GAP.md`), as the
research lead ruled.
Paid by NORMAL-GAP (`NormalGap.lean`, `node_gap_4x4`, #424).

## A run

HAND-5 (campaign 44) reads light's `L` at `lambda = 1` on the four-band carrier; its read is in progress. HAND-6 carries
the 4 by 4 gap as a numeric gate. The theorems here take `lambda >= 0` and the numerator and denominator bounds as
stated; the carrier's read is what constructs a response that meets them.

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, and checked with `lake env lean`. None is
committed.

| plant | statement | errors |
|---|---|---|
| V1 | `m_1` is at most `lambda abs(q)_1` | 1 (`linarith failed`) |
| V2 | the beat's hop weights add to `3 abs(q)_1` | 1 (`unsolved goals`) |
| V3 | a cosine's second difference is at most `d^2 / 4` | 1 (`linarith failed`) |

## Prior art

That the Lipschitz constants of `cos` and `sin` are one and that a bounded integrand over a bounded region gives a
bounded integral are standard. `PRIOR_ART.md` is searched before any page calls the statement new.
