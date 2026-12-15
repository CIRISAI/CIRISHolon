# NU-DOSE-1 amendment 1 (2026-12-14): G-FORK's drawn momenta lie on the box's classes, `k_i = 2 pi n_i / L`, `0 <= n_i < L`

Committed alone, before the rerun.

**What was seen.** The first run (`nu_dose1_run/run.sh` at 372d12a9) stopped at G-FORK's first call: the certified
`sxr_block` refused (returned 0) at V-C, `L = 12`. No `B_m` was read, no gate printed a value, nothing staked was read.

**Why.** The host drew `n_i` in `0 .. 2L - 1`, so `k_i` up to `4 pi`; with the block's shift up to `4 pi` and V-C's hop of 6
half-cells, the turn's angle `k size / 2` reaches about 75, past the kernel's sine check `|x| < 64` (d0_modex.wat, `$sx_sc`),
and the kernel refuses. BREAK-RANK-ONE-1 read V-C at momenta in `[0, 2 pi)`, where the largest angle is about 56.

**The change.** G-FORK and G-REPLAY draw `n_i` in `0 .. L - 1`: the box's `L^3` classes, each a distinct matrix (paper 2,
"The lattice"). The same splitmix64 seed `0x118`. Nothing else changes: no bar, gate, plant, line or branch.
