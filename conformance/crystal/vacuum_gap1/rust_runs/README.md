# rust_runs: the VACUUM-GAP-1 logs of the Rust instrument

Instrument: `engine/crates/q8-mps`, example `vacuum_gap1` (`cargo run --release -p q8-mps --example vacuum_gap1 -- ...`).
Modes: `gap`, `response`, `fit` (box law M_inf + c/N^2 with leave-one-out), `formula` (the continuum formula, theory
not a lattice reading), `freefit` (closed-form free-chain gaps and their fit).

| file | what | how it was produced |
|---|---|---|
| `pilot.log` | x = 0.5 and x = 49 timing and chi pilots, x = 0.5 mu = 0 and mu = -1/4 (N = 16, 20, 26) and their fits | by the predecessor session. Lines marked `[typed]` were copied by hand from the session with columns trimmed. The predecessor reported running these through the scheduler (this is the briefing's word; the log itself does not record it). |
| `gate.log` | the instrument gate at the three banked points x = 4, 9, 16, mu = 0, and the three fits | same: predecessor session, reported as run through the scheduler, one at a time. |
| `plants.log` | the predecessor's first x = 49 plant runs and the P3 closed form | by the predecessor NEAR THE END, some of these were launched by executing the compiled binary directly rather than through the scheduler and cargo (that is why the session was stopped); the N = 140 free-chain run was killed mid-run (a `TIME` line with no result line). The log does not mark which lines. It is therefore kept as a record, NOT read as evidence for any plant. |
| `plants_sched.log` | the plants as re-run by the successor session | every line through `grace-sched run ... cargo_guard.sh cargo run --release`, one at a time, foreground. THESE are the plant readings the draft uses. |
| `sched_cargo_test.log` | `cargo test --release -p q8-mps` before the commit: every binary passes except `gf1_plants`, which the scheduler job was SIGTERMed inside (peak memory at the 3 GB guard; it is the nonlocal-minimiser plant file, not touched by this campaign), so it was NOT run to completion | through the scheduler (two passes, peak 3 declared) |

The plants' tolerances were typed after the predecessor's N = 98 and 120 readings at x = 49 had been seen (and, in
`../python_abandoned/plant_runs/`, the Python instrument's). The draft states this.

## Added after the adversarial review (2026-11-30)

- `plants_sched.log` also holds, in order: one `rc -9, 600 s` entry (the `mu = +1/4`, `N = 140` run killed at the scheduler's 600 s limit; re-run, 165 s) and the Coulomb-off P3 runs at `chi = 48`: `N = 56, 72, 90, 44`. The `N = 90` line has `conv1 = false` and ran 661 s, so it is INVALID under the draft's validity rule and unused; the P3 sizes became `44, 56, 72` (PLANTS_SPEC.md is amended in the draft, section 5).
- `plants_fits.log` and `plants_verdict.log` are the engine's own fit and verdict lines (`vacuum_gap1 plants`, `vacuum_gap1 p3`); the verdict file is what the example's guard reads before it opens any staked run.
- The first fit chain (`fit` and P3 at `chi = 32`, sizes 98, 120, 140) was queued, one job was dropped by the scheduler after about 6 h (rc 75) and the rest were cancelled by me, superseded by the `plants` mode and the re-specified P3. Nothing from them is read.
- Every plant gap line was produced through `grace-sched` and `cargo run --release`. The campaign's own runs must record `git rev-parse HEAD` and a clean-tree flag at the head of their log (the instrument's lines print no commit).
