# ARRAY-DRIVE-1 amendment 13, correction 2: two plants that the return gate cannot see, replaced

2026-12-09. Committed alone, before the replacement plants are built or run. No line, arm, bar or branch moves.

## What was seen

All of amendment 13's captures, read: the four plants, lines F, G, H and J, each with its gates
(`array_drive1/w3/`). Plants P12 and P13 turned G-D-BITS and G-D-NORM red, as staked. Plants **P14** and **P15** turned
G-D-BITS red and left **G-E-RETURN green** (`1 - 1.0e-14` and `1 - 6.7e-15`), where amendment 13 said G-E-RETURN
must fail. Line H was read (all 4 arms within `1.1e-14` of `1`) before G-E-RETURN had a plant that convicts it; that
read is set aside and the line is taken again on fresh captures after the plants below.

## Why they are inert on the return

- **P14** ran the plain step backward before the block's steps. Away from the block's walls the restricted step and
  the plain step are the same map, so the two orders agree wherever the weight is, and in `k36m2e120` the weight
  stays 32 cells or more from a wall.
- **P15** used the forward wall rule in the skip's backward ticks. In `z36e120` no weight above rounding reaches the
  wall, and in `z36e150` what reaches it is below `1e-14` of the whole.

## The plants that replace them

- **P18:** in `k36m2e120` the backward ticks leave out the block's steps (each backward tick is the plain step
  backward only). The line goes out at two steps a tick and comes back at one. G-E-RETURN must fail and G-D-BITS must fail.
- **P19:** in `z36e120` the backward ticks hop one cell where the forward ticks hopped two (the plain step backward
  in place of the skip's inverse). G-E-RETURN must fail and G-D-BITS must fail.

Each acts on every backward tick and on the cells that carry the weight, so each is nonzero in the sector the plant
acts on; its in-sector count is the number of backward ticks, 120.

misfits: M-PLANT-OBS, M-PLANT-SECTOR.

- M-PLANT-OBS, M-PLANT-SECTOR: P14 and P15 were derived for the bit gate's sector and not for the return gate's; P18
  and P19 act where the returning weight is.

witness: `CIRISHolon.Drive.reverse_slab_undoes`, `CIRISHolon.Drive.m_tick_slab_bulk` (deep in the block a tick of
`m` moves a site `m` plain steps, so two out and one back does not return).
