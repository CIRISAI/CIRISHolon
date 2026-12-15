# KEPT-READ-1 amendment 2 (2026-12-15): G-PLACE reads the stored places

witness: `ReadStack.kept_three_thirds`, `NuOrbits.three_orbits` (as the stake). Committed alone, after the read, before the
rerun below.

**What was seen.** Every gate green with its plant convicted (`KEPT_READ1_RESULTS.md`, `kept_read1/logs/gates.out`): G-FORK,
G-TURN, G-BEAT, G-SERIES, G-PLACE, G-KEPT, G-MIX, G-FRESH, G-REPLAY-A8, G-MODE, G-RANGE (least `F` `0.418780`), G-ZERO. The
read, twice and byte-equal: M3K MINUS, `Delta = +1.594597168e-4` (`3f24e6948982e840`), bar `7.8799e-13`, `F_min 0.418780`;
C1K holds, `+1.569253792e-3`; beside (i), the beat with a fresh reader each frame, `-9.033518790e-5` (PLUS); beside (ii), one
frame repeated with the kept reader, `+6.481244725e-4` (MINUS); the CPT distance `1.7e-15`.

**The fault.** G-PLACE's plant (every place shifted one cell) was convicted by its series differing from the referee's. The
members are single-`m` eigenvectors and the walk is diagonal in `m`, and the plane at `sigma2 + 2` is the plane at `sigma2`
times a phase on each `m`; so a common shift of every place leaves `F` unchanged in exact arithmetic, and the plant's series
differed only through the rounding of the phases (HOP-READ-1's review, `hop_read1/REVIEW.md`, item 2). The gate did not
convict the plant by its own read.

**The amendment.** G-PLACE (EXACT) reads the host's stored places, the place passed to `sxr_turn` at every frame `b` of a
staked series of 6 beats, against `2b mod 32`. Plant: the stored places of the same series with every place shifted one
cell (`2b + 2 mod 32`): convicted by the place read itself. The host gains a stage `place2` (the series records the places
it passes); nothing else in the host changes, and the staked read and the two beside lines are replayed and compared byte
for byte with the recorded logs (`logs/read_1.txt`).

misfits: M-PLANT-OBS, M-PLANT-SECTOR. The sector the plant acts on is the quantity the gate reads: the stored places; the
plant's fault (a one-cell shift) is nonzero in it at every frame, on the carrier of record.

plants: G-PLACE's plant names its carrier (the staked series of the third pair's `k1 = +pi/4` member) and the sector it is
nonzero in (the stored places).

Nothing else changes.
