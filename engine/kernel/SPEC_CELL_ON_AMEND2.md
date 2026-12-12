# SPEC_CELL_ON, amendment 2: the fork's bound on the table's points

2026-12-12. Committed alone, before the fork is built again. Amends `SPEC_CELL_ON_AMEND1.md`, section 1, by one row
and nothing else.

## What was seen

- The fork as amendment 1 has it was built (`c3c47e05..`). The frozen fragment's 1,416 pins and tier CELL's 4,628
  pass on it bit for bit, and 66 stored rows of CELL-BEAT-2 taken again on it agree bit for bit, with the planted
  flipped bit caught.
- The twin wrote the fork's 256 pins (`pins_cell_on192.json`, seed 3), and regenerated the frozen pins with the
  frozen digest.
- The gate's first run on the fork's pins stopped at its first pin: the kernel executed `unreachable` in the check
  on the table's points. `SPEC_CELL.md` section 5 bounds `M` at 4096, and a chain of 192 sites takes `M = 8192`.
  No pin of the fork's was compared. Amendment 1's table left that bound out.

## The row added to amendment 1's table

| what | frozen | fork |
|---|---|---|
| `M`, the bound past which the kernel executes `unreachable` (`SPEC_CELL.md` section 5, 1 place in `00_cell.wat`) | 4096 | 8192 |

`TAB` at `0x10000` holds 8192 points of 16 bytes to `0x30000`, where `NT` starts, and `NT` holds 8192 points of
24 bytes to `0x60000`, where `T` starts, as amendment 1 laid them out. Certification is amendment 1's, taken whole
again on the rebuilt fork: the frozen pins, the fork's pins, the plant, and the stored rows.
