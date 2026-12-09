# DRIFT-2 results: the ramp arm's line BENCH (the walk's time wall against the textbook's)

2026-12-07. Read on the ramp gate set, green after amendments 4 and 5 and with amendment 2's G-SHIFT built
(`drift2/ramp_gates_amend5_shift.txt`: 10 gates; `drift2/ramp_plants_amend5.txt`: plants 21 to 28 and 75 convicted).
Record: `drift2/bench_read_amend5.txt`. A model run: these are the walk's numbers set against the textbook's.

**Branch BENCH: BENCH-DIFFERS.** The walk's curve of reflection against ramp time differs from the textbook's (the
exact-chirp M2 matching) by more than `bar_B` at 2,770 grid points inside the reachable window `x` in `[0.2, 2.5]`
(and at 996 outside it). Under the stake that makes the rise times, strengths and differences the bench proposal.

**Blind prediction P14: NOT MET.** It said (i) the two agree at `|eps| = 0.1` away from first-order zeros, (ii) at the
first LIN minimum the walk is deeper by a ratio in `[2, 5.5]` at every pair, (iii) the difference passes `bar_B` in
`x` in `[0.3, 1.0]` at `|eps| = 0.4, 0.6`. (iii) holds; (i) and (ii) do not. The depth ratio at the first LIN minimum,
walk over textbook, over 16 continuum-regime pairs at each strength:

| `eps` | smallest | median | largest | pairs in `[2, 5.5]` |
|---|---|---|---|---|
| `-0.1` | 0.27 | 2.85 | 8.82 | 8 of 16 |
| `+0.1` | 0.14 | 3.43 | 7.51 | 11 of 16 |
| `-0.4` | 0.011 | 7.15 | 119.6 | 2 of 16 |
| `-0.6` | 0.005 | 3.35 | 12.9 | 6 of 16 |

So the walk's dip differs from the textbook's, as the branch reads, but not in one direction or by the predicted
factor: on most pairs the walk's dip is shallower (ratio above 1), on some it is deeper, and the size depends on the
pattern's direction and on the strength.

**Read SHIFT (amendment 2, printed in G-SHIFT before this read).** The reflected wave takes the new band's frequency.
At `eps = -0.1` on the pair `kappa 0.02, dir 0, axis 1` the walk's shift is `-0.0628` against the textbook's `-0.1000`
under M1; to first order the walk's is `eps v_a^2` (`-0.064`).

**For a bench.** The quantity that separates the walk from the textbook is the depth of the first dip of reflection
against ramp time, read pattern by pattern; the strength and the direction of travel against the drive both move it.
A bench that cannot choose the direction of travel against the drive (a one-axis line) reads one `v_a`, and its
prediction is the row for that `v_a`.
