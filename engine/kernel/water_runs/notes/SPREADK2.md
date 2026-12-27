# The spread walk's files, second edition (machines 12 and 13)

27 December 2026. The building line changed the tier's files after the branches of machines 12 and 13 began. This
commit holds seven of them as they stand. The tier is not shipped and its gate is not read.

## What changed
- `kernel_s5g.wasm` is sha256 `78735eee2dfeab9b…`, 1,817,465 bytes. The first edition is `5b2bbf2f6832b701…`.
- Under `--mode classical` a look at the gap forms the walk's own sums. A classical twin under `--widths own` now
  holds its own widths. On the first edition such a twin kept the free widths, and its `V_s − V` was read at them.
- `walk5g.mjs read` names a walk that holds no line past `--from` and leaves it out.
- The referee's `spread5g.rs` and `pin5g.rs` follow the module. `scripts5g.mjs` and `wells5g.mjs` follow it too.

## What the leading session checked
120 waters of law 7 at 300 K, 1 ps past 1 ps hot, seed 1001, lines every 0.25 ps, on both editions:
- The spread walk's four lines are equal in every digit printed.
- The classical twin's density, potential, temperature and heats are equal in every digit printed.
- The twin's gap at 1 ps is 2.2539 kJ/mol on the first edition, read at the free widths 0.0274 Å and 0.1462,
  0.0868, 0.1078 rad. It is 2.0539 kJ/mol on the second, read at its own widths 0.0272 Å and 0.1384, 0.0838,
  0.1025 rad.
- A twin under four given widths is equal in every digit printed on both editions.

## What stands and what is walked again
- Every spread walk of the first edition stands. Its row keeps the first edition's sha256.
- Every classical twin's density, potential, push and heats stand.
- A classical twin's `V_s − V` under `--widths own` on the first edition does not stand. Where a task reads that
  gap, the twin is walked again on the second edition: the free energy that the spread adds, in both lists.
- A row names the sha256 of the module that walked it, as before.

## How to take the files
`git fetch origin claude/water-runs-s5g`, then `git checkout FETCH_HEAD --` with these seven paths:
`engine/kernel/kernel_s5g.wasm`, `engine/kernel/src_s5g/9z_spread5.wat`, `engine/kernel/walk5g.mjs`,
`engine/kernel/scripts5g.mjs`, `engine/kernel/wells5g.mjs`,
`engine/crates/holon-kernel-ref/src/water5/spread5g.rs`, `engine/crates/holon-kernel-ref/examples/pin5g.rs`.
A walk that is under way ends on the edition it began with.
