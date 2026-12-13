# ODD-PLACE-1 results: the read on the front wears the same half at every place; the other half is a half-step off the front

2026-12-11. Campaigns 129 and 131. Stake `ODD_PLACE1_STAKE.md` (frozen `7f1408f8`). Kernel lane R (`kernel.wasm`
`6e83934a..`, runner `ce93adce..`), bit for bit with the referee stage `br3ref.rs` (`kernel/s1x-br3`, `1698ba4e`).
Host and driver `odd_place1_run/tools/odd_host.mjs`, `odd_place1_run/drive.sh` (`3102a300`). Logs in
`odd_place1_run/logs/`, with the digests of the answer tables.

## The finding

**Every gate is green and every plant is convicted. Line R fires R-SAME. The forecast was R-FASTER.**

The keystone's class vector sits half on the front and half a half-step off it. A read that rides the front wears
the half on the front, at the beat's start and at the odd place alike, and leaves the other half whole:
`0.500000000000` at 1,296 of 1,296 modes after 512 beats. The read that wears the other half is one a half-step off
the front, at the same rate to the last bit. With both halves read, the whole class vector is worn, its class rate
is `2.007228` times the keystone's, and the other two classes stay at zero. On the box of 12 the front's read costs
the same at the odd place as at the start, `1.000000` at all three strengths within `1e-12`; on the box of 9 it
cost `1.036` to `1.038` more.

## Gates and plants (the box of 12, 1,296 modes, 512 beats)

| gate | read | plant |
|---|---|---|
| G-TOKEN | the arm's place and tokens on 23,328 of 23,328 requests (arms S, O), 7,776 of 7,776 (B, BK, OK, PK), 96 of 96 (OB); 0 differ | PT, the plane left at `54 b`: fails on 7,776 of 7,776 |
| G-SECTOR | in start labels the read sectors are `{3}` on arm S at 3,888 of 3,888 mode-strengths, `{0}` on arm O at 3,888 of 3,888, `{0, 3}` on arm B at 1,296 of 1,296 | PS, the plane one half-cell over: `{3}` on 0 of 1,296, `{1}` on 1,296 |
| G-SHIFT | `Gamma_S = 2.468600779e-1, 1.400305124e-1, 6.257473356e-2` against G-ZERO's `Gamma_b`: difference `0` at each strength (bar `1.4e-14`) | PS: misses `Gamma_b` by `1.400e-1` |
| G-KEPT | on arm O, `psi_0` keeps the start's sector 3 on 1,296 of 1,296 modes (`0.500000000000`) and its sector 0 is worn on 1,296 of 1,296 (`0.328171` to `0.339091`) | PK, the read with no place: the kept weight holds on 0 of 1,296 (`0.486514`) |
| G-BITS | 96 of 96 referee series equal lane R's bit for bit | PB, the same requests with the place written 0: 96 of 96 differ |
| line R | | PR, `Gamma_b` one strength round: `1.762902, 2.237812, 0.253483`, R-MIXED |

## The line

| line | branch | the numbers |
|---|---|---|
| R, the front's read at the odd place | **R-SAME** (forecast R-FASTER) | `Gamma_O / Gamma_b = 1.000000, 1.000000, 1.000000` at strengths `3/4, 1/2, 1/4`, each within `1e-12` of one; `Gamma_O = 2.468601e-1, 1.400305e-1, 6.257473e-2`, the same at every one of the 1,296 modes |

## Printed beside, deciding no line

- Arm O, the class rates `a(h)` of `psi_0, psi_1, psi_2`: median `1.184742e-1` (`1.184476e-1` to `1.193628e-1`),
  `0.991659` of the keystone's `1.194707e-1`; the other two `-1.1e-15` (within `3.7e-13`).
- Arm B, both halves read: `psi_0` at `2.398049e-1` at every mode, `2.007228` of the keystone's; the other two
  `-2.3e-15` and `-2.8e-15` (within `4.6e-13`).
- Arm B, `psi_0` after 512 beats at `h = 2/512`: `0.326081` on the start's sector 0 and `0.326081` on sector 3.
- Arm B at strength `1/2`, `-ln F(1)`: the start `B_0` `1.400305e-1`, the start `B_3` `1.400305e-1`.

## What the outcome states

Stake, section 7. The gates green state, on the kernel: the half of the keystone's class vector that the read on
the front leaves alone is the half a half-step off the front; a read that rides the front wears the same half at
the odd place; the read that wears the other half is one a half-step off the front, at the same rate; and with both
read, the whole class vector is worn and the other two classes are left alone. Line R: on the box of 12 the front's
read costs the same at the odd place as at the beat's start. The box of 9 read `1.036` to `1.038`, so the price at
the odd place is a price of the box: on the box of 12 every point of the walk is a half-turn or on the cone
(BREAK-RANK-ONE-1, amendment 3), and there the place in the beat costs nothing.

No row of the fair table moves by this read.

## For the research lead

1. The count stands with both halves read: three classes, one heavy, the other two at zero within `4.6e-13`, and
   the heavy class's rate twice the keystone's. What in the record a read a half-step off the front is, is the
   research lead's to name.
2. The forecast on line R did not fire. The regime that decides it is the box.
