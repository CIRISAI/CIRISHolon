# Line ring: the ring of copies in the kernel (S5i, brief 35, issue 549)

State at 00:42 UTC, 28 December: the module and its referee are built and equal by bits (181 calls); the referee's
nine tests pass under cargo; the gate without the ice and the cost is green, 4 of 4; the four walks of the
published ice stand and read green; the whole gate is running; the planted faults and the other walks are in the queue. Nothing is
committed.

## Built (worktree S/wt/b_ring, all uncommitted)
- `engine/kernel/briefs/RING.md`: brief 35, seven parts, and part 8, what the build changed in it.
- `engine/kernel/src_s5i/` (`00_memory.wat`, `9i_ring5.wat`), `build_s5i.sh`, `kernel_s5i.wasm`
  (12,068 bytes, no import, 25 exports `i_`, sha256 0c81e634…4abe). No law's module is changed.
- The referee `engine/crates/holon-kernel-ref/src/ring5i.rs`, its test `tests/kernel5i_ref.rs` (nine tests), the
  pin writer `examples/pin5i.rs`; `pins5i.json` (181 calls), `pins5i.sha256`, `PINS5I_SHAPE.md`.
- Hosts: `ring5i.mjs` (the ring's walk, the classical walk heard by the count, `read`), `gate5i.mjs`,
  `plants5i.mjs` (six faults of the module, three of the rows), `step_time5i.mjs`.
- One file of the tree is changed: `engine/crates/holon-kernel-ref/src/lib.rs`, three lines that name the module.

## What the lead's rule of three is in this line
- `i_open` refuses fewer than three copies (code 1), and `i_part` gives 0 for fewer. The gate's I5 reads it and the
  planted fault "a ring of two let through" is caught by it. One copy (`i_one`) is the classical mover for I0 alone
  and no reading of a ring answers it.
- The bath's draw has a Gaussian's fourth moment, 3: a sum of four whole draws at one of two widths by a coin
  (variance 1, fourth moment 3 by whole numbers; the referee's test reads 3.03 over its draws).
- The walks hold 120 to 600 molecules.

## Tests so far
| test | bar | reading | |
|---|---|---|---|
| referee, `cargo test --release -p holon-kernel-ref --test kernel5i_ref` | nine tests | 9 pass | pass |
| module against referee (`pins5i.json`, written by `cargo run --example pin5i`) | every call's bits | 181 calls, 0 differ | pass |
| I0 one copy | pins by bits; one copy of 120 molecules of law 7 is `k_steps` at 20 steps by bits | 181 calls; places, velocities, forces, potential the same bits | pass |
| I1 a free molecule | springs, centres' spread, speeds within 1%; constants within 1e-12; held molecule's K by the middle within 1% | springs 12.049 ± 0.019 against 12.023 kJ/mol (0.21%); spread −0.15%; speeds 239.6 K; worst held −0.50% | pass |
| I2 a known spring | nine walks: the centre's energy within 1% of the closed form for P copies; carried to all copies within 1% of the exact | worst 0.34% (x = 5, 4 copies); carried, worst 0.38%; the count's parts within 1.1e-15 | pass |
| I5 three | 2, 1, 0, −1, 17 copies refused, nothing walks or reads after; 3, 4, 16 open | so | pass |
| the gate without I3 and I4 (`node gate5i.mjs --no-cost --no-ice`, 23:22 UTC) | | `S5i kernel gates: 4/4 (181 records)`, 263 s | pass |
| I4 cost, one process | at most 1.15 times four passes | 1.057 (148 ms a step, 140 ms four passes, 4.5 ms the ring's own) | pending (five processes) |
| I3 the published ice | two beginnings and two halves alike within 3 joint errors; rest density and pushes within 2 joint errors of 0.9268 ± 0.0010 g/cm3, +60 ± 8 and −78 ± 8 MPa | 22.0 A: 0.9325 ± 0.0009 g/cm3, +72.1 ± 7.9 MPa; 22.3 A: 0.9222 ± 0.0012 g/cm3, −73.0 ± 10.3 MPa; where nothing pushes 0.9273 ± 0.0009 g/cm3; no miss (read by `ice` on the four rows; the gate's own run is in the queue) | pass |
| planted faults | 9 of 9 | each text matches once | queued |

## Changes made during the walks (each stated in the brief's part 8 before the walks it touches)
- Item 10: the bath's rate is 0.5 a ps for a walk begun from the classical rest and 1 a ps for a walk begun 5%
  light; the first two walks (22.3 A) have 2 a ps. Cause: the heavy copies slow the slab's beat of thickness to
  1.1 rad/ps and 2 a ps is its critical damping; a mean's error goes as rate over beat squared. The first walk's
  densities follow each other by 0.67, 0.28, 0.18 at 1, 2, 3 ps (critical form 0.69, 0.34, 0.15).
- Item 11: the rows' faults are sized 0.015 g/cm3 (a beginning denser) and 0.05 g/cm3 (a fall over the length),
  where the first text had 0.010 and 0.03, and each is planted in each of the four walks in turn. On the two walks
  at 22.3 A the first sizes are named in one walk and not in the other; 0.012 and 0.04 are named in both.
- The queue: all four slots are held by long feeders; a job that gives its slot back is not served again. This
  line holds one slot through its list (`feeder.sh`), and a second feeder waits for a slot from the list's end.

## Not done yet
- The gate's run, the planted faults' run: queued.
- I3, four walks of the published ice, eight copies, 30 ps each: one walking, three queued.
- The classical walks heard by the count (control at 22.0 and 22.3 A; law 7 at 22.1, 22.3 A and the liquid).
- Law 7's ice at 22.1 and 22.3 A and its liquid at 300 K, four copies; four copies on the control.
- `S5I_RESULTS.md`.
