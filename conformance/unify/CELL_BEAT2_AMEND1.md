# CELL-BEAT-2, amendment 1: the convergence ladder one doubling longer, as CELL-BEAT-1's

Campaign 38. 2026-12-12. Committed alone, before any axis value, any `k_on` or any line of CELL-BEAT-2 has been
seen. `CELL_BEAT2_STAKE.md` (frozen 2026-12-11) stands in every sentence this file does not replace. It changes no
definition of section 2, no arm, no count, no target, no line, no branch, no forecast and no bar. The staked values
stay those at `G = 256`, `Lfac = 16`, `Lcap = 96`.

misfits: M-VOLUME-SCALE (contacted: the chain's length is doubled once more under G6, to 192 sites), M-PLANT-OBS
(plant P6 is read on the steps gate G6 reads), M-PLANT-SECTOR (plant P6 is nonzero in the sector the plant acts on:
the chain's length), M-BAR-FROM-THE-READ (the bar `1e-3` is the stake's own and is not moved; the ladder is
CELL-BEAT-1's), M-DEVICE-CLASS (every staked value is read on the kernel's WebAssembly, bit for bit with the twin).

witness: `ReadEntropy.share_whole_iff_origin` (the read leaves the origin's share whole and lowers every other).
witness: `StraightLine.cell_holds` (Step 11: a cell `2 sqrt k` Planck lengths wide holds `k` nats).
The run constructs neither theorem's hypothesis anew and tests neither; the amendment moves only the sizes at which
the stake's own gate G6 is taken.

## 1. What has been seen

- Gates G1, G2, G3, G4, G5 and G8 green, plants P1, P2, P3, P4, P5 and P9 caught (`cell_beat2/gates.txt`).
- The row sums are complete: 90 files. The two runners took 607 rows twice; 0 of the 607 differ in any bit.
- Gate G7 green on both arms: `8.19e-16` nats on arm H, `5.72e-16` on arm P, against `1e-8`. Plant P7 caught on
  both: `2.54e-4` and `5.51e-5` nats.
- Plant P6 caught on both arms: a largest step of `1.54e-2` and `1.74e-2` against `1e-3`.
- **Gate G6 is red on both arms as staked.** Its steps, relative, on the three axes:

| step | arm H | arm P |
|---|---|---|
| `G` 64 to 128 | `1.80e-4`, `9.12e-5`, `1.48e-4` | `3.48e-4`, `5.11e-5`, `2.78e-4` |
| `G` 128 to 256 | `2.51e-4`, `9.34e-5`, `2.18e-4` | `3.56e-4`, `1.46e-4`, `3.10e-4` |
| `Lcap` 24 to 48, `G = 64` | `3.15e-3`, `1.92e-3`, `2.98e-3` | `3.73e-3`, `2.46e-3`, `3.60e-3` |
| `Lcap` 48 to 96, `G = 64` | `6.91e-4`, `4.27e-4`, `6.56e-4` | `9.02e-4`, `6.02e-4`, `8.72e-4` |
| `Lcap` 48 to 96, `G = 128`, axis 0 | `7.90e-4` | `1.01e-3` |
| `Lfac` 16 to 32, `Lcap = 96` | `4.60e-5`, `2.94e-5`, `4.39e-5` | `6.66e-10`, `4.04e-10`, `6.29e-10` |

  The step from 24 to 48 sites is over the bar on every axis of both arms, and arm P's step from 48 to 96 at
  `G = 128` is over it by 1 part in 100.
- No axis value, no `k_on`, no cell and no line has been printed or read: the reader stops at the gates when a
  plant is given, and it has been run with plants P6 and P7 alone.

## 2. The fault

The stake's ladder is one doubling shorter than CELL-BEAT-1's. CELL-BEAT-1 took `Lcap` at 48, 96 and 192 and met
`1e-3` at every step, the largest `5.05e-4`. This stake took 24, 48 and 96, because the read-on tier was specified
for chains to 96 sites, and its first step starts from a chain of 24. With the read on a chain's step falls by
`4.56`, `4.50` and `4.54` for each doubling on arm H and `4.14`, `4.09` and `4.13` on arm P (the two rows above),
so the step the stake left out, 96 to 192, is the one that says how far the staked value at 96 is from its limit.
The bar is not at fault and is not moved.

## 3. Gate G6, replaced

**G6, convergence.** CELL-BEAT-1's rule and CELL-BEAT-1's sizes, each step within `1e-3` relative, for each arm:
`G` at 64, 128, 256 for the three axes at the beat's start (`Lfac = 16`, `Lcap = 96`); `Lcap` at 48, 96, 192 and
`Lfac` at 16 against 32 (at `Lcap = 192`) for the three axes at `G = 64`; and `Lcap` 96 against 192 at `G = 128`
on the axis whose step from 96 to 192 is largest at `G = 64`. The stated precision `p` is the largest last relative
difference. A step that does not meet `1e-3` gives the 0 branch on every line of that arm, with the trend.

**Plant P6, replaced:** `Lcap` at 12 in place of 48 in the convergence steps. G6 must fail. The plant fails when G6
stays green with it: 0 of the 2 arms may be left green.

Forecast, before the sums at 192 sites: from the steps above, 96 to 192 at `G = 64` is `1.5e-4` on arm H and
`2.2e-4` on arm P; G6 green on both arms.

## 4. The tier

The read-on fragment takes chains to 96 sites and segments to 192. The ladder needs chains to 192 and segments to
384. The fragment is forked onto a layout that holds them, by a specification committed alone before the fragment
changes (`SPEC_CELL_ON`, amendment 1), with these gates before any sum at 192 sites:

- **G1 again.** Kernel against twin, bit for bit, at 256 pins or more with chains from 12 to 192 sites and
  segments to 384, both arms; the 1,416 pins of the frozen fragment and tier CELL's 4,628 pass on the forked kernel
  bit for bit; 0 imports. *Plant P1 again:* one multiply dropped in the eigenvalue routine; G1 must fail. The plant
  fails when G1 stays green with it: 0 pins may be left unchecked.
- **The stored sums stand.** The 90 stored sums were read on the frozen fragment. On the forked kernel 64 rows or
  more of them, drawn from both arms and the 3 axes at `G = 64`, are taken again and agree bit for bit. *Plant:*
  one stored row with its last bit flipped; the comparison must report 1 row differing. The plant fails when the
  comparison reports 0.

## 5. The record of the staked gate

The stake's G6 as frozen is red on both arms, and by the stake's section 3 the 0 branch fires on every line of
both arms, with the trend. That outcome is recorded as the stake's. A read with G6 green under this amendment is
reported as read under amendment 1.
