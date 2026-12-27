# Line ring: the ring of copies in the kernel (S5i, brief 35, issue 549)

State at 22:50 UTC, 27 December: the module and its referee are built and equal by bits (181 calls); the referee's
nine tests pass in a standalone compile; the gate and the planted faults are written and wait for the queue; the
four walks of the published ice are queued. Nothing is committed.

## Built (worktree S/wt/b_ring, all uncommitted)
- `engine/kernel/briefs/RING.md`: brief 35, seven parts.
- `engine/kernel/src_s5i/` (`00_memory.wat`, `9i_ring5.wat`), `build_s5i.sh`, `kernel_s5i.wasm`
  (12,068 bytes, no import, exports `i_`, sha256 0c81e634…4abe). No law's module is changed.
- The referee `engine/crates/holon-kernel-ref/src/ring5i.rs`, its test `tests/kernel5i_ref.rs` (nine tests), the
  pin writer `examples/pin5i.rs`; `pins5i.json` (181 calls).
- Hosts: `ring5i.mjs` (the walk and the rows), `gate5i.mjs`, `plants5i.mjs`, `step_time5i.mjs`.
- One file of the tree is changed: `engine/crates/holon-kernel-ref/src/lib.rs`, three lines that name the module.

## What the lead's rule of three is in this line
- `i_open` refuses fewer than three copies (code 1), and `i_part` gives 0 for fewer. The gate's I5 reads it and the
  planted fault "a ring of two let through" is caught by it. One copy (`i_one`) is the classical mover for I0 alone
  and no reading of a ring answers it.
- The bath's draw has a Gaussian's fourth moment, 3: a sum of four whole draws at one of two widths by a coin
  (variance 1, fourth moment 3 by whole numbers; the referee's test reads 3.03 over 20,000 draws).
- The walks hold 120 to 600 molecules.

## Tests so far
| test | bar | reading | |
|---|---|---|---|
| referee's nine tests, standalone compile | all pass | 9 pass | pass (the cargo run is queued) |
| module against referee | every call's bits | 181 calls, 0 differ | pass |

## Not done yet
- The gate's run, the planted faults' run, the cargo run of the referee's test and pins: queued.
- I3, four walks of the published ice, eight copies, 30 ps each: queued.
- Law 7's ice at 22.1 and 22.3 A and its liquid at 300 K, four copies; the classical walks heard by the count.
