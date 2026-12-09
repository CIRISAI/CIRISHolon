# RANK-JOIN-1 amendment 3: a red G-MONO withdraws the one-root decision; the grid decides

Committed alone, 2026-12-09, after the gates' second run on lane W (`rank_join1_run/GATES_run2.txt`, commit `0566f0bb`) and before
any read. **This binds the lead session's ruling of 2026-12-09, reported to the research lead, who may overrule it.** Amendments 1
(`fcd2e8ea`) and 2 (`b1c0cda4`) stand in every line this file does not replace. It moves no branch edge, no bar and no figure.

misfits: M-PROVENANCE-OVERREACH, M-FIRST-HIT-TAKEN, M-PLANT-OBS, M-PLANT-SECTOR, M-COND-PROBE.
- **M-PROVENANCE-OVERREACH.** The run whose values are quoted is named by commit.
- **M-FIRST-HIT-TAKEN.** The grid decides with every crossing it finds, as amendment 1 section 4 already binds.
- **M-PLANT-OBS, M-PLANT-SECTOR.** No plant changes: each stays on its own gate's carrier and is nonzero in that carrier, as
  amendment 1 binds.
- **M-COND-PROBE.** Contacted only by "inside the band" (a crossing's place on the `K` axis); no probe is conditioned on a region.

witness: none (a ruling on how one check's colour reaches the branch; no Lean claim)

## What was seen

The gates' second run printed G-ARITH, G-PIN, G-READER and G-IDENT green with every plant convicting, and G-MONO red:
`T* = 2.0676e16, 1.9501e16, 1.8767e16, 1.8456e16, 1.8481e16` at `K = 2.02450, 2.4, 2.8642, 3.4, 4.04901`. `T*` falls over the first
four points, so the staked "non-decreasing in `K`" is not met. `K T*` rises at all five: `4.19e16, 4.68e16, 5.38e16, 6.27e16,
7.48e16`. FIRST-HEAT-3's G-A (G-PIN's other half) is green (`d4ca1edc`). **No read has been taken**: no grid point beyond G-MONO's
five, no crossing, no branch.

## The ruling, and why

The stake's G-MONO clause states its own consequence: "The one-root decision is taken only if G-MONO is green and the grid (step 5)
shows no crossing inside the band; otherwise the grid decides." That clause is about this check alone and says what follows when it
is not green. The branch table's "any gate red" is the general clause; G-MONO is the one check the stake gives no plant and lists
apart from the gates with plants in its order of work (item 4). Where a specific clause names the consequence, it governs.
Amendment 1 section 3's sentence "A red gate or an unconvicted plant stops the read" and section 4's RJ-NOT-READ clause read it the
other way; this file corrects both for G-MONO.

## What it binds

- The one-root decision (amendment 1 section 4, item 4, its third bullet) is **not taken**.
- The branch is decided by the grid of step 5, as the stake and amendment 1 section 4 write it.
- **RJ-NOT-READ** keeps its meaning (EXACT: the same clauses, unchanged) for G-ARITH, G-PIN (both halves), G-READER, G-IDENT and
  their plants, the identity, and the decisive point's own reading; a red G-MONO is not among its causes.
- **Printed with the read** (what G-MONO was there to protect: the stake's line on `g(K)` needs `K T*` increasing on the band, so
  that the minimum of `g` sits at the lower edge): `K T*` at every read grid point of step 5, and whether it is increasing across the
  whole band `[2.02450, 4.04901]`; where it is not, the pairs of points where it decreases. This decides nothing.
