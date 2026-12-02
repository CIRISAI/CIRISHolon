# FRAME-WORDS-1 results: the read schedule as a word of bits

Stake `FRAME_WORDS1_STAKE.md` (fc831597), committed alone before the code. Code
`engine/crates/holon-baryo/examples/frame_words.rs`; output `FRAME_WORDS1_RUN.txt`. Run 2026-12-02.
The plant passes: `10|01` gives `A_phys = +1.152116e-3`.

## The result

**The matter excess sees one number of a sector's read schedule: the mean offset, in frames, of
the frames whose strength it is read with. Two sectors leave an excess of one constant times the
difference of their mean offsets. A sector that is not read at all is off that line entirely: its
excess does not shrink with the number of frames.**

## A. Two bits per sector

| lepton \| antilepton | A (Richardson) | over `10\|01` |
|---|---|---|
| `10\|01` | +1.152116e-3 | +1.000000 |
| `01\|10` | -1.152116e-3 | -1.000000 |
| `10\|11` | +5.760583e-4 | +0.500000 |
| `11\|01` | +5.760577e-4 | +0.500000 |
| `11\|10`, `01\|11` | -5.760583e-4, -5.760577e-4 | -0.500000 |
| `10\|10`, `01\|01`, `11\|11`, `00\|00` | 0 | 0 |

(i) holds: the nine read words lie on `X (b_anti - b_lep)` to six figures. (iii) holds.

(ii) holds. With one sector unread, `n x net` doubles with `n` (ratios `1.9989`, `2.0011`, `2.0000`
from rung 64 to rung 128), so the net per decay does not depend on `n`:

| word | n x net / 2 at 32, 64, 128 | net per decay at 128, over `10\|01`'s |
|---|---|---|
| `10\|00` | 0.256544, 0.512498, 1.02441 | 888.87 |
| `01\|00` | 0.255390, 0.511345, 1.02326 | 887.87 |
| `11\|00` | 0.255967, 0.511922, 1.02384 | 888.37 |

The read sector ends with MORE than the unread one (`10|00` positive): reading a sector protects
what it carries from the washout. Per decay the difference is `8.0e-3`, where the `10|01` excess at
the frame's own count (`n* = 1.686e4`) is `6.83e-8`: a factor `1.17e5`. The three read words differ
from each other by exactly the line's steps (`888.87 - 887.87 = 1.00`).

## B. Four bits, one sector, against `1000`

| word | mean offset | excess over `X'` | off the line |
|---|---|---|---|
| `1000` | 0 | 0 | |
| `0100` | 1 | 1.00000 | (defines `X'`) |
| `0010` | 2 | 1.99960 | -0.02 % |
| `0001` | 3 | 2.99806 | -0.06 % |
| `1100` | 1/2 | 0.50000 | 0.00 % |
| `1001` | 3/2 | 1.49902 | -0.07 % |
| `0110` | 3/2 | 1.49980 | -0.01 % |
| `1111` | 3/2 | 1.49941 | -0.04 % |

B1: the line holds for all eight, within `0.07 %` (staked 3 %). `1001`, `0110` and `1111` agree to
`0.08 %`: at first order the excess does not see the shape of the word, only its mean offset. The
small departures grow with the offset and are the second-order term.

## What it says, and what it does not

A read schedule carries an additive number, its mean offset, and the excess between two sectors is
the difference of those numbers times one constant of the walk. Words compose by averaging their
offsets. An unread sector is a different kind of thing: it is not at offset zero, it is off the line.

No particle is identified with any word here. The run measures what the walk's excess does under
each schedule.
