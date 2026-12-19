# JOIN-RATE-2 amendment 2, the one review of the draft `eb7aeda6`

Reviewer: a fresh agent (Opus), read-only, who opened the papers. Its verdict was "freeze after fixes". Its
transcription checks were done term by term:
- `phi_point` with `pi_shapes` is GGS Eq. (40) with (41) in the variables of Eq. (43): the statistical factor,
  `sign(p0) sign(q0)`, Eq. (34a, b), `q = p + k` with its angle and Jacobian, the `k0` intervals, the overall minus and
  `1/(32 pi^4)`.
- `semi_ctilde` is Eqs. (50) and (54).
- `I0`, `I1` and the real part of `Li2` check.
- The page-17 quotation checks.

Its findings, condensed, each with its answer:

1. G-FE(i)'s tolerance assumed a pure `sqrt G` next term; with `sqrt G ln(1/G)` the bound fails. *Answered:* a fourth
   point `1e-6`; the ratio of slope changes is read and must be at most `1/2`; the bar `|b_56 - b| <= |b_56 - b_45| +
   e_q` holds for any ratio up to `1/2`.
2. `e_q` was carried from `G = 0.2`. *Answered:* level 4 against level 3 at `1e-5` and `1e-6`.
3. G-FE(ii)'s `1e-5` forecast sits on the edge; `semi_gamma` has no convergence check. *Answered:* 64 and 128 nodes, the
   spread widened by their difference; the forecast stated as marginal.
4. Anchoring the move. *Answered:* GGS's following sentence quoted; the `p` cut's role stated; P-SH's `0.9 %` said to be
   from the direct integral.
5. (iii) checks quadrature only. *Answered:* stated, with the transcription resting on this review.
6. The quasiparticle region in `n`. *Answered:* the timelike part of `n` is printed beside.
7. G-PHI's bosonic comparison had no plant; the `5e-9` bar is a requirement. *Answered:* P-PHIB added; the referee ladder
   staked; the unexplained `+0.09 %` stated.
8. Plants could convict from a red baseline. *Answered:* the plant run first runs the gates unplanted and counts a
   conviction only from GREEN to RED.
9. Timeouts not restated. *Answered:* `62000` s and `90000` s from measured costs.
10. The referee probe's log was missing. *Answered:* committed in `join_rate2_runs/PROBES.txt`.
11. G-LPM: "log-log" stated; the linear-interpolation value printed beside.
12. Code: no fault that decides a gate. *No change.*
13. Eq. (48) literally depends on the quadrature. *Answered:* labelled so.
