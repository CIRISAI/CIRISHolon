# HAND-9 amendment 4, which changes a bar: G-Z7 at this read's step, `1e-10` to `4e-10`

2027-01-01. Committed alone, after G-Z7 read RED and before it is read again. It changes one clause of the stake
(`a8826ed8`) as amendment 3 (`20d9d36ac`) restates it in its section 4 item 10: the bar of G-Z7 at the halved step. The
question, the carrier, the outcomes and their order, `b = 2e-5`, the forecast, the read's lines and every other gate stand.

**This is a changed criterion, made after the gate read RED. It goes to the research lead (`PROCESS.md` section 4), and no
line of the read is made before the lead's word.** Its independent read is `hand9_prefreeze/REVIEW_AMEND4.md`, with the
answer to each finding beside it.

## 1. Seen when this was written

- **Every gate of amendment 3 that comes before the read, with its plants,** on the code of `7f462d1f0` and, for G-BALL,
  G-KA's electron lines and G-W1, `3a604d923`. All read as wanted but one. The records are `hand9_runs/amend3/`, committed
  before this text (`e48cf0386`).
- **The one: G-Z7 reads `1.012e-10` against `1e-10`, RED.** Its plants read `4.851e-1` (P-Z7) and `5.486e-1` (P-Z7b).
- **The four differences of section 2 were read before this text,** so both readings of the new clause are known to be green.
  Its plants at the doubled steps are unread.
- **No line of the read is made.** The test layout at `lambda = 1` was read by verdicts and differences. One of its lines,
  at doubled steps, was shown on the screen with its sums as hexadecimal bits; they were not turned into numbers.
- **The read's script was run to its end** on F0 at `lambda = 1`, a carrier the record holds, on the gates' coarse layouts,
  where it reads no outcome. Its list check had refused F0's lines, whose form the driver does not print; one line now
  allows them, and `f = 9` is checked as before.
- A check in the gates' script that no text asks for read RED too (section 4).

## 2. The cause is rounding, and the bar was set at another step

The clause compares two lines that are equal in exact arithmetic at every step: the stencil is even in `q`, the reversed
line is taken at every box's place with its sign changed, at the same weight and step, and the ball's rule goes to itself.
What is left between them is rounding. A mode's line is

    (16 (f(h/2) + f(-h/2) - 2 f(0)) - (f(h) + f(-h) - 2 f(0))) / (6 h^2),

and the sizes of its weights sum to `64 / (6 h^2)`. So a point's rounding enters as `1/h^2`.

HAND-6 set `1e-10` with the steps' cap at `2^-10` and read `1.07e-11` there; HAND-8 read `3.0e-13` and `2.7e-12`. HAND-9's
amendment 2 (item 6) halved the cap to `2^-11` to keep the stencils under `1e-3`. Neither it nor amendment 3 carried this
bar. From the two layouts alone (`hand9_runs/amend3/z7_scale.mjs`), `sum |w| / h^2` is `2.601e8` on the stake's grid `N = 64`
at its cap and `1.041e9` on the test layout at this read's: `4.000` times as much, all of it the step's. The test layout also
has a twentieth of the grid's places, so errors at random average out less on it, by `15` more (the root of
`sum w^2 / h^4`). The bar below takes the step's `4` and none of the `15`.

The same two lines on the test layout with every step scaled, against the stake's bar carried by the step's square:

| steps | cap | the two lines differ by | the bar carried |
|---|---|---|---|
| `x 4` | `2^-9` | `1.220e-11` | `2.5e-11` |
| `x 2` | `2^-10` | `3.191e-11` | `1e-10` |
| `x 1` | `2^-11` | `1.012e-10` | `4e-10` |
| `x 1/2` | `2^-12` | `6.283e-10` | `1.6e-9` |

Over the four the difference grows `51` times and `1/h^2` `64` times; times `h^2` it stays within a factor of two. That is
rounding. Two carriers that were not each other's reverse would differ by one amount at every step. The place where the point
changes branch is not the cause: no stencil reaches it at `x 1` and `x 1/2` (`5.327e-4` against `1e-3`, amendment 2 item 6),
where the lines differ most.

## 3. The clause

**G-Z7** is read twice on the test layout at `lambda = 1`, the reversed carrier built whole as amendment 3 has it, and both
must hold:

1. **at the stake's cap, `2^-10`** (every step doubled): within the stake's `1e-10`;
2. **at this read's steps:** within `4e-10`, the stake's bar times `(2^-10 / 2^-11)^2`.

P-Z7 and P-Z7b are taken at both, and each must read above `1e-3`, the stake's own bar for P-Z7. P-Z7b takes the same number;
amendment 3 gave it none.

The stake's bar stands at the stake's cap. There a stencil of this carrier reaches past `|z| = 1e-3`, where the point
changes branch (`1.065e-3`), which is why the read's steps are half of it. Amendment 2 item 6's rule that no stencil
straddles that place holds for every line of the read and is set aside for this gate's doubled lines alone. The two lines
meet it at the same places, and the clause asks only that they agree. The second bar is `1/50,000` of `b`.

## 4. A check that no text asks for

`gate_hand9_amend3.sh` compared the sha256 of the referee's 17 pin files with the record's and found one of the 17. It was
there to show that the referee's source, changed since the record, still writes the same pins. It compared two machines:
`hand9_pins.rs` draws light's modes with the machine's own `cos`, `sin` and `cbrt`, and the record was made on another one.
The record's own source (`d0e49452b`), built on this machine, writes the 16 light files byte for byte as today's does, and
the electron's file has the record's sha256. The check is now that comparison, and its output is kept with the gates' records
(`k0_pins.txt`). G-K0 itself, the kernel against the referee on the same modes, reads green on every set.

misfits: M-BAR-FROM-THE-READ, M-STALE-INSTRUMENT, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR,
M-PROVENANCE-OVERREACH

- M-BAR-FROM-THE-READ: the second bar was written after the clause read RED by `1.2` per cent. It is the stake's bar carried
  by the steps' ratio and by nothing read, and the first clause keeps the stake's bar at the stake's step.
- M-STALE-INSTRUMENT: no kernel, driver, twin or reader changes. The comparison is `gate_hand9_known.mjs z7`, which takes the
  step from the lines and refuses a pair that is not the clause's; the certified reader holds `1e-10` in its text.
- M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR: both plants are read by the same comparison at both steps, on
  `delta_gamma`. Each is nonzero in the sector it acts on, light's second difference in `q`, which is the one G-Z7 reads.
- M-PROVENANCE-OVERREACH: a sha256 names a pin file's bytes and nothing more. What the kernel does with the pins is G-K0's.

witness: `CIRISHolon.MirrorCarrier.node_carrier` (the carrier a beat and its reverse are read on)
