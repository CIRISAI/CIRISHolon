# KERNEL-READ-2 results: the thirds on the walk's own axes

Stake `KERNEL_READ2_STAKE.md` (33903fe7), frozen after one adversarial review and committed alone
before the run. Code `engine/crates/holon-closure/examples/kernel_read2.rs`; output
`KERNEL_READ2_RUN.txt`. Run 2026-12-02. Branch B2: C1, K0 and both plants as staked.

## The result

**On the three-axis walk's own modes, with flavour carried beside the spinor and a beat symmetric
in the three axes, a read placed after one or two of the axis steps leaves `0.333338` and
`0.666683` of what a read after all three leaves: thirds, to `0.0025 %`. In the kernel's present
beat (`S1 S2 S3 S2 S1`, sizes 1, 1, 2, 1, 1) the placements fall at `0.2173`, `0.4347`, `0.5663`,
`0.7832`: not thirds.**

| beat | `Phi` | `T x D(last)` | fractions | staked | largest departure |
|---|---|---|---|---|---|
| C, `S1 S2 S3` | 6 | `-8.200599e-2` | `0.333338`, `0.666683` | `1/3`, `2/3` | `0.0025 %` |
| C | 5 | `-7.678311e-2` | `0.333337`, `0.666679` | | `0.0019 %` |
| C | 4 | `-8.092726e-2` | `0.333345`, `0.666683` | | `0.0034 %` |
| K0, kernel order, phase by step size | 2 | `-2.615496e-1` | `0.166575`, `0.333194`, `0.666544`, `0.833263` | sixths | `0.0548 %` |
| K, kernel order and sizes | 6 | `-5.382092e-2` | `0.217343`, `0.434718`, `0.566283`, `0.783180` | (reported) | |

C1 is read at `Phi = 6` (`|T x D(3)| = 0.082 > 0.05`); the later Richardson pair is closer to the
thirds than the earlier one at every `Phi` (`0.0013 %` against `0.0050 %` at `j = 1`). K0's later
pair is closer than its earlier one (`0.0548 %` against `0.2157 %`).
Plant (i), the third weight doubled: `0.280211` and `0.560485`, `15.9 %` off the thirds, in the ratio
`2.00022`: convicted. Plant (ii), nothing changing through the history: `T x D(3) = -8.9e-15`.

## What it says

- **The thirds sit on real axes when the beat treats the three axes alike.** The reason was written
  before the run: the later response of a mode depends on its three momenta only through their
  symmetric sum, so each axis step carries an equal share.
- **The kernel's present beat does not treat them alike.** In beat K the five sub-steps carry
  `0.2173`, `0.2174`, `0.1316`, `0.2169`, `0.2168` of the whole: axes 1 and 2 carry `0.434` each and
  axis 3, the double step in the middle, carries `0.132`. The beat is its own mirror (the fractions
  at `j` and `5 - j` sum to `1.0000`), and it is not symmetric in the axes.
- **No change, no offset** (plant ii), as in KERNEL-READ-1 and FRAME-DERIVE-1.

## What it fixes for the kernel

The tier's contract: flavour is carried per mode beside the spinor; each axis sub-step advances its
phase; the read acts on flavour; a sector's word schedules the read among the sub-steps. For the
word's step bits to be thirds the beat has to be symmetric in the axes, which is campaign 96: the
same beat on which the walk's eight nodes group as `1 + 3 + 3 + 1`. The limiting-speed coefficient
on that beat is the third reading and is not yet run.
