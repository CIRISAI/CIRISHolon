# B2-BRIDGE amendment 2: gate B0 split into the part that never moves (B0a) and the part recorded per kernel (B0b)

Frozen 2026-12-09, committed alone, before the gate script changes. Amends `B2_BRIDGE_STAKE.md` (FROZEN `33794853`, amendment
1 `3ed7c9e0`), gate B0 only. A ruling of the lead session; it is reported to the research lead, who may overrule it. It removes
no content check and moves no result of B2-BRIDGE: the original run on main's kernel stands as recorded (B0 `25/25`,
`B2_BRIDGE_RUN.txt`).

## What was already seen

Computed from the files on disk on branch `kernel/b2x` (the lanes kernel `kernel/ripples-lanes` at `4978dce7`, merged with
`origin/main` at `7ba77338`), nothing built: 7 of B0's 25 pinned digests differ, 18 do not.
- `engine/kernel/kernel.wasm`: `60a466815a693614...` against the pinned `fcb2b1bea4f9c5ec...` (main's kernel at the bridge's
  run).
- Six sums files, `pins3.sha256`, `pins1r.sha256`, `pins3p.sha256`, `pins2.sha256`, `pins4.sha256`, `pinsl1.sha256`. Each
  holds three lines: its pins json's digest, its table source's digest, and `kernel.wasm`'s. Only the `kernel.wasm` line has
  moved, and the files' own bytes move only through that line. On `4978dce7` that line reads `35fa0825707d85d9...`, written at
  lane M's steps (`898eddcd`, `8605e0be`, `f7960c46`, `fc5583a6`, `fc7eab54`), while the kernel is `60a46681...`: later lanes
  did not rewrite it. The same staleness predates the lanes: on main, `pins.sha256` names `kernel.wasm` `6a7a97019458edca...`
  while main's kernel is `fcb2b1bea4f9c5ec...`. The other two lines of each of the six verify against the files on disk
  (`12/12` OK).
- The 18 that do not move: `pins3.json`, `pins1r.json`, `pins3p.json`, `pins2.json`, `pins3n.json`, `pins4.json`,
  `pinsl1.json`, `pins.sha256`, `pins3n.sha256`, `S0_RESULTS.md`, `S1_RESULTS.md`, `S1R_RESULTS.md`, `S1P_RESULTS.md`,
  `S2_RESULTS.md`, `S3_RESULTS.md`, `S4_RESULTS.md`, `b2/b2.wasm`, `b2/85_barrington2.wat`.

witness: none (an amendment to one gate's baseline; it states no Lean claim and moves no read).

misfits: M-PROVENANCE-OVERREACH, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL

## Why

A digest of the whole kernel binary changes whenever any line joins the kernel, so it is recorded for each kernel and compared
within a run, while the tier sources, pins and results are what must hold across kernels. B0 as frozen pinned both kinds at
main's values, so it is RED on every joined kernel by construction, and that redness says nothing about what the bridge stands
on. The sha256 pins name file bytes and nothing else (M-PROVENANCE-OVERREACH): B0a recomputes each from the file on disk at
run time.

## B0 after this amendment

"Baseline" in B0's name is its set of pinned files, not a comparison model: it uses no history, lags or previous steps,
and needs none.

- **B0a, the invariant part, the gate (EXACT on every joined kernel).** The 18 digests above equal their pinned values
  (`0` differing), `85_barrington2.wat` is not in `engine/kernel/src/` (isolation), and the existing kernel gates B0 ran pass
  on the kernel under test (`gate3`, `gate1r`, `gate2`, `gate3n`, `gate4`, `gatel1`, and `gate3p` with Q1 to Q4, Q6, Q7
  green). B0a is the gate, and it enters SPEC_B2X's XG0 list. *Plant P-B0a* (B0's own plant, restated on one of the 18): one
  bit flipped in an in-memory copy of `b2/b2.wasm`; the copy's digest must differ from its pin, and the plant fails if it
  matches. Its carrier is nonzero in the sector the plant acts on: the flipped byte is part of the hashed bytes.
- **B0b, the per-kernel part, recorded and printed, not gated against main's values.** `kernel.wasm`'s digest and the six sums
  files' digests are printed on every kernel the bridge is run on, and the run record states them. On main's kernel they are
  the seven values B0 pinned (the bridge's own run, `25/25`). **One check makes B0b more than a print:** inside each of the six
  sums files, the pins json line and the table source line verify against the files on disk (`sha256sum -c` on those two
  lines), pass or fail per file; any failure is RED (`12/12` lines must verify). *Plant P-B0b:* the check run on a copy of
  `pins3.sha256` whose `pins3.json` line has one hex digit changed; it fails if that line still verifies.
- The six sums files are not edited by this amendment or on this fork. Proposal for the join, not done here: their
  `kernel.wasm` line is rewritten once, at the join of the forks, by the join's own record; three forks each writing their own
  kernel digest into the same six files would conflict at the join.

## Then

`engine/kernel/gate_b2_bridge.mjs`'s B0 is rewritten to B0a and B0b as above (a harness change committed after this
amendment). On branch `kernel/b2x`, B0b prints its seven digests twice in `B2X_RESULTS.md`: on the lanes kernel as forked
(`60a46681...`) and on the kernel with X2 built in. B0a joins XG0.
