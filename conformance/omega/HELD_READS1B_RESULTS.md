# HELD-READS-1B: results

Staked in `HELD_READS1B_STAKE.md` before the code and the run. Output in `HELD_READS1B_RUN.txt`.
Gate G-1B green: the per-place counts, the 108 distinct modes and the one-place counts equal
HELD-READS-1's.

## The place sets

| held at | patterns |
|---|---|
| exactly one place | 36 |
| two places | 60 |
| three places | 12 |

The 36 one-place patterns sit at the second, third and fourth places of each frame (8, 2, 2 per
frame). Read by the stake's sign map `Q = b - F(p)`, the place gives one number each:

| place in its frame | patterns per frame | F in frame 1 | frame 2 | frame 3 |
|---|---|---|---|---|
| second | 8 | 0.132209 | 0.465541 | 0.798875 |
| third | 2 | 0.201126 | 0.534458 | 0.867791 |
| fourth | 2 | 0.267230 | 0.600562 | 0.933896 |

None of the nine numbers is a third, and none is a whole fifteenth: `0.201126` is not `0.2`.

The 72 others are held at two or three places that are not next to one another, and 36 of them
at places in two different frames (for example places 2 and 12, whose `F` are `0.132209` and
`0.798875`).

## Predictions

| | prediction | result |
|---|---|---|
| Q1 | every place set lies inside one frame | the sets cross frames: 36 patterns are held in two frames |
| Q2 | 60 patterns at two places, 12 at three | MET |
| Q3 | every set is a run of adjacent places | no set of two or three is adjacent |

Branch read: **Across frames**.
