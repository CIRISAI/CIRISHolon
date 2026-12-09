# BARRINGTON line, amendment: the audit's misfit contacts, answered after the runs

COMMITTED 2026-12-09, alone, **after** all five runs were read (BARRINGTON-2 to -5 and B2-BRIDGE). **No stake, gate, bar,
plant, branch or read moves.** This amendment adds only the answers the prereg audit asks for.

## What was already seen
The five stakes were frozen by the line's drafting agent without running `Audit/prereg_audit.py`. Run on 2026-12-09, after
the results, the audit refuses each stake on a keyword contact that the stake does not cite:

| stake | contact the audit raises |
|---|---|
| `BARRINGTON2_STAKE.md` | M-PARITY-PROTECT |
| `BARRINGTON3_STAKE.md`, `BARRINGTON4_STAKE.md`, `BARRINGTON5_STAKE.md` | M-PARITY-PROTECT, M-PLANT-SECTOR |
| `B2_BRIDGE_STAKE.md` | M-LOOP-BLIND, M-PROVENANCE-OVERREACH, M-PLANT-SECTOR |

Every result was in view when the answers below were written. So they are a record of how each contact stands on the
frozen text and the committed runs. They are not a pre-run discharge.

misfits: M-PARITY-PROTECT, M-PLANT-SECTOR, M-PLANT-OBS, M-LOOP-BLIND, M-PROVENANCE-OVERREACH, M-COND-PROBE.

witness: none (an amendment that answers audit contacts; it states no Lean claim and moves no read).

## M-PARITY-PROTECT (a protected parity sector reads constants)
No staked line is read inside one protected parity sector.
- **BARRINGTON-2.** "Parity" names the two eigenspaces of `s_3 (x) s_3`. `K(g)` gives them opposite phases, and every
  staked read (the controlled frames, the Makhlin invariants, the NAND tape) spans both. The read is their relative phase.
- **BARRINGTON-3.** "Collision parity" selects which rails meet. S1 is read at the output ports of all four `(w_A, w_B)`
  pairs.
- **BARRINGTON-4.** `PARITY_n` is the Boolean function. Line R6 also prints the walk's amplitude at odd distance, which is
  `0` by the walk's own parity. Those zeros are reported and decide nothing: R6's branch rests on the nonzero amplitudes
  inside the cone (`7/32` at two cells, `9/128` on the front) and on the `0` outside it.
- **BARRINGTON-5.** "Odd `r`" is one clause of the closed form for the return trace `S_L(r)`. Line N2 reads the exact
  census against the float census and the return traces of that closed form; gate D1 checks them
  (`Tr_sum(F_0^2) = -49152`) and its two plants are convicted.

## M-COND-PROBE (an operator applied after the step is a probe, not dynamics)
In this amendment and in BARRINGTON-4's line R6, "inside the cone" names the walk's light cone, the cells within `T`
cells after `T` frames. It is a set fixed by the walk's speed bound, not an operator applied after a step. Where the
line does use an operator beside the walk, it is the read's own reversible form `U_read`, staked as part of the step
(`PRIOR_ART.md` row C38), and BARRINGTON-3 is the campaign that puts the clock and the routing inside the walk.

## M-PLANT-SECTOR and M-PLANT-OBS (a plant must act where the carrier is nonzero, on the instrument of record)
Each plant's carrier is nonzero in the sector the plant acts on, and each plant was run on the instrument of record:
every one printed a nonzero deviation and was convicted (BARRINGTON-2 `11/11`, BARRINGTON-3 `10/10`, BARRINGTON-4 `7/7`,
BARRINGTON-5 `7/7`, B2-BRIDGE `10/10`; the tables in each `_RESULTS.md`).

The inert plants the misfit warns of did occur twice in this line, and both were removed before any staked read:
- BARRINGTON-4's blind review found P-C1 and P-C3 inert, and they were replaced before the freeze (`ff5b4f99`, `2b3c24d3`).
- B2-BRIDGE's gate run found three inert sub-circuits in P-B4, and amendment 1 replaced them with active witnesses,
  committed alone with the read aborted (`3ed7c9e0`).

## M-LOOP-BLIND (B2-BRIDGE)
The contact is the word in "one-loop integrand", the name of kernel tier L1's carrier in the baseline list. The stake
reads no loop-class marginal. Its three-way read compares full `4 x 4` operators and amplitudes on the same encoded states.

## M-PROVENANCE-OVERREACH (B2-BRIDGE)
The stake's `sha256` pins name file bytes and nothing else. Gate B0 recomputes all 25 baseline digests from the files on
disk at run time (`25/25` equal, `B2_BRIDGE_RUN.txt`), and the kernels under test are loaded from those same files in the
same run. No pin asserts a commit or a build that the run did not itself hash.
