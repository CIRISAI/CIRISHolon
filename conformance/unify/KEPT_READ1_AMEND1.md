# KEPT-READ-1 amendment 1 (2026-12-15): the bar's printed value, and the audit's lines

witness: `ReadStack.kept_three_thirds`, `ReadStack.fresh_two`, `NuOrbits.three_orbits` (as the stake). Committed alone,
before any instrument code. No code existed and nothing had been read when the stake froze (f520bbae) or since.

**1. The slip.** The freeze commit printed `2 z_G = 6.6343e-13` at `F_min = 0.5`. The stake's formula,
`z_G = 1.930086 (6 n + 1) eps / F_min` with `n = 64`, `eps = 2^-52`, gives `2 z_G = 6.5999e-13`. The formula is unchanged;
the printed value is `6.5999e-13`. (Commit abce0f12 wrote the corrected value into the stake's text; this amendment is its
record.)

**2. The prereg audit** (`Audit/prereg_audit.py`) refused the stake: no `misfits:` line; keyword contacts with M-PLANT-OBS
and M-PROVENANCE-OVERREACH not cited; four gate rows whose first line carries no number; no carrier-sector statement for
the plants. Each is answered here; the gates, bars and branches are the stake's, unchanged.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG, M-VOLUME-SCALE, M-CONTROL-CANNOT-FAIL, M-PROVENANCE-OVERREACH. The sector the
plant acts on is the quantity its gate reads, and each plant's fault is nonzero in that sector, on the carrier of record
(the beat blocks at `L = 16`, the third and first pairs): G-FORK reads the fork's function bodies and its plant changes a
byte of `sxr_read`; G-BEAT reads the beat matrix's cosine at the third pair and its plant puts frame 0 at every place
(`-1` against `-0.957107`); G-TURN reads the fragments' output words and its plants turn the sign and the mixture's weights;
G-SERIES reads `F` in order and its plant swaps frames 1 and 2; G-PLACE reads the plane's place and its plant moves it one
cell; G-KEPT reads one beat's density with the frames off and its plant averages every frame (`0.5` against `0.1752`);
G-MIX reads two beats and its plant keeps the reader across both; G-FRESH reads one step's density and its plant turns
`theta` to `pi/6` on one side; G-REPLAY-A8 reads `Delta_3` and its plant doubles `h`; G-MODE reads the start's eigen
residual and its plant uses the frame's band; G-RANGE reads `F` and its plant raises `theta` to `pi/4`; G-ZERO reads `F` and
its plant turns the read on. Each plant is pre-checked to fire on this carrier before its gate is judged (M-PLANT-OBS).
M-HOMOG: the read is local, one plane of sites, the carrier uniform across it. M-VOLUME-SCALE: one box, `L = 16`; nothing is
extrapolated in `L`. M-CONTROL-CANNOT-FAIL: C1K is a control and fails at `Delta_1K <= 2 z_G1`; the staked line M3K has
three live branches. M-PROVENANCE-OVERREACH: the results record the sha256 of the kernel, the referee binary, the driver
and the host for every read, and claim nothing about a file not hashed.

**The four gate rows, each with its number on its first line** (the stake's criteria, restated):
- **Bar:** `z_G = 1.930086 (6 n + 1) eps / F_min`, `n = 64`, `eps = 2^-52`; `2 z_G = 6.5999e-13` at `F_min = 0.5`.
- **G-KEPT:** within `10 n eps = 1.42e-13` per entry of the closed form; plant weights `0.5` against `0.1752`.
- **G-MIX:** within `10 n eps = 1.42e-13` per entry over two beats; plant: the mixture every second beat.
- **G-FRESH:** within `10 n eps = 1.42e-13` per entry, one step; plant `theta = pi/6` on the turn side.

plants: every plant above names its carrier (the beat blocks at `L = 16`, the staked pairs) and the sector it must be
nonzero in (the quantity its gate reads).

**The audit after this amendment.** `prereg_audit.py` admits this amendment. Read with the stake, it still flags the
stake's four rows above, whose numbers sit on their second lines; the stake's text is frozen and these restatements are
the rows' first-line criteria.

Nothing else changes.
