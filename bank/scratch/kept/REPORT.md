# Line kept: the spread walk in the kernel (S5g, brief 34, issue 547)

State at 22:45 UTC, 27 December: the kernel and its referee are built and equal by bits; the gate's quick tests
are green; the long walks and the planted faults' run are in the queue. Nothing is committed.

## Built (worktree S/wt/b_kept, all uncommitted)
- `engine/kernel/briefs/SPREAD.md`: brief 34 in seven parts, and part 8, what the build changed in it.
- `engine/kernel/src_s5g/` (`00_memory.wat`, the fork `99_water5.wat` with two edits, the new `9z_spread5.wat`),
  `build_s5g.sh`, `kernel_s5g.wasm` (sha256 78735eee…8496, 5,300 pages, 275 exports, no import).
- The referee `engine/crates/holon-kernel-ref/src/water5/spread5g.rs`, its test `tests/kernel5g_ref.rs`, the pin
  writer `examples/pin5g.rs`; `pins5g.json` (288 records of 6 scripts), `pins5g.sha256`, `PINS5G_SHAPE.md`.
- Hosts: `scripts5g.mjs`, `gate5g.mjs`, `plants5g.mjs` (8 faults), `step_time5g.mjs`, `walk5g.mjs`, `wells5g.mjs`,
  `map5g.mjs` and the control map `map5g.json`.
- Changed files of the tree: `water5.rs` (17 lines: the module, its field, the pass and the bath go through the
  spread where it stands) and `water5/count5.rs` (one `pub(super)`). No earlier `src_*`, module or pins file is
  touched.

## What the kernel gains
(a) draws keyed by (seed, step, molecule, motion), coins or three values; (b) each molecule laid to both sides, by
travel along the box's axes and by a turn about its own three; (c) two passes a step, the mean push and moment sent
back on the molecule's own sites; (d) four baths of factors, each steered so that its kind's mean heat is the
bath's; (e) the sides for the push with each molecule carried whole (`g_side`); (f) a third look at every k-th
step, on the spread walk and on the classical one, for `V_s − V`; (g) widths: four given by the host, or each
molecule's own four from its own springs, on both walks.

## Tests so far
| test | bar | reading | |
|---|---|---|---|
| referee, `cargo test --test kernel5g_ref` | 6 tests | 6 pass; pins 288 records by bits | pass |
| T0 bits | records are the pins'; draws by whole numbers; counts within 3 errors | 288 records; 4,096 draws a kind; counts within 3.0 and 0.8 errors | pass |
| T1 zero and slope | by bits with `kernel_s5s.wasm`; slope within 1e-5 | by bits in four forms; slope 8.6e-8 and 9.4e-8 | pass |
| T2 a spring | within 1% of the closed forms | 7.5e-14, three forms, three quanta | pass |
| T3 the wells | pick by two errors | sums: coins F +2.6 to +7.3%, three values +1.4 to +4.9%; scratch walks: three values nearer by 3.6 errors in the move | three values kept (gate's own run pending) |
| T4 a published ice | 0.925 ± 0.002 g/cm³; −55.03 ± 0.05 kJ/mol at 22.0 Å | map within 1.3e-13 hartree; shape 4e-15 Å; walks running | pending |
| T5 the heats | within 1 K | 299.97, 299.85, 299.68, 300.39 K | pass (long walks pending) |
| T6 the cost | at most 2.2 | 2.07 on one process (dense ice, three values) | pending (five processes) |
| planted faults | 8 of 8 caught | each edit matches once and builds | queued |

## Not done
- The gate green twice (needs the walks' logs), the planted faults' run, `S5G_RESULTS.md`.
- Law 7's long walks (liquid at 300 K, four spread and four classical; ice at 240 K at 22.1 and 22.3 Å).
- The first form's renewal of the widths from the count's width on the walk: left to the host after S5c.

## For the lead
- `map5g.json`'s places are a trial's draw (3,724 pairs); `map5g.mjs` holds each energy to the published formula.
- Four record files of `conformance/water_observatory/` are copied into the worktree for the referee's build
  (byte copies of tracked files; `git status` does not list them).
