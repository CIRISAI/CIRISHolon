# RANK-JOIN-1 amendment 2: G-ARITH's script held to amendment 1's twelve figures

Committed alone, 2026-12-09, after the first run of this stake's gates on lane W (`rank_join1_run/GATES_run1.txt`, commit
`6a43a89d`) and before their rerun. Amendment 1 (`fcd2e8ea`) stands in every line; this file changes no gate's text, no bar and no
figure.

misfits: M-PROVENANCE-OVERREACH, M-PLANT-OBS, M-PLANT-SECTOR.
- **M-PROVENANCE-OVERREACH.** The run that showed the fault and the script lines that caused it are named by commit.
- **M-PLANT-OBS, M-PLANT-SECTOR.** G-ARITH's plant is unchanged: it is read on G-ARITH's own rows and is nonzero in them (the `T*`
  of `g* = 106.75`).

witness: none (a correction of a gate script to its frozen text; no Lean claim)

## What was seen

The first run printed G-ARITH red on two rows: `T_threshold` (host and referee `6.90312e15`, against the stake's `6.90311e15`) and
`m1_over_mstar` (host and referee `2.86422`, against the stake's `2.86423`). Host and referee agree on both. Neither figure is in
G-ARITH's list: amendment 1 section 3 and the stake list twelve (`104.574`, `0.74466`, `205.050`, `172.426`, `243.847`, `14.78`,
`1.35139e16`, `1.87674e16`, `1.92861`, `2.02450`, `1.39754e16`, `1.24587e5`), and all twelve printed ok. The script
(`engine/kernel/rank_join1.mjs` at `6abe7810`) had added the two rows with the stake's printed values from R2 and from its `m*`
paragraph as targets. Those printed values carry the stake's rounded inputs (`m1 = 2.24036`); computed from `N_meas` unrounded,
`m1/m* = 2.8642216` and `G0 / 2.02450 = 6.903120e15`.

The same run printed everything else: G-PIN, G-READER and G-IDENT green with every plant convicting, and G-MONO red (section 2).

## The change

G-ARITH's script checks the twelve figures of amendment 1 section 3 and its plant, as written. The rows `T_threshold` and
`m1_over_mstar` are printed beside, host against referee, deciding nothing. G-ARITH is then rerun with the other gates.

## 2. Not settled here

G-MONO read red: `T*` falls from `2.06759e16` at `K = 2.02450` to `1.84555e16` at `3.4`. Whether a red G-MONO stops the read
(amendment 1 section 3 and the stake's RJ-NOT-READ, "any gate red") or only withdraws the one-root decision so that the grid
decides (the stake's G-MONO text, "otherwise the grid decides", and its order of work listing G-MONO apart from the gates with
plants) is a choice the frozen documents do not settle. It is the research lead's; no read is taken until it is made.
