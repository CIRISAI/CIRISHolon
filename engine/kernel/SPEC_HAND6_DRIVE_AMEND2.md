# The HAND-6 driver, amendment 2: a resumable checkpoint

2026-12-13. Committed alone, before the code it governs is committed. Amends `SPEC_HAND6_DRIVE.md` section 3.

## What has been seen

The driver of amendment 1 on the CPU: gate G-ZT green twice (`hand6_runs/G_ZT_cpu.txt`, `G_ZT_cpu_amend1.txt`), and
the host lines on the layout `N = 64` with the ball's orders halved for G-Z7 and G-Z5's plants. No device run of the
driver has been made.

## The amendment

- `--checkpoint path`: when a unit (an exterior slab or a ball radial node) is summed, the driver appends one line
  `u count S0_bits .. S15_bits` to `path`, the unit's sixteen sums as bits, and flushes it. The first line of the file
  is the run's key: `lam N plants nr nc np hscale` and the flags `onesided hball no_ext no_ball`. `--rules`,
  `--slice`, `--dev-threads` and the thread count are not in the key: the device's bits equal the CPU's (G-DWg on the
  point, G-ZT's device part on the driver).
- At start, a file whose key equals the run's is read, and its units are taken as summed, with their bits. A file
  with another key stops the driver. A last line that is not whole is ignored.
- The units still owed are computed as before. The sums are formed from the units' sums in section 2's order, so a run
  resumed from a checkpoint prints the same line, bit for bit, as a run made whole. The gate: a run stopped part way
  and resumed is compared with one made whole, every field but `threads=` and `secs=`.

Nothing else changes.
