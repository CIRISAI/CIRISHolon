# KEYSTONE-1, amendment 1: the deciding point is L = 12, and F4 is read from the printed j

Committed alone, before K is read. It changes two reading rules of `KEYSTONE1_STAKE.md` and nothing else: no
branch, no bar, no expected outcome.

## What was seen before this was written

Both runs K reads from had been run and seen.

- THREE-FAMILIES-1: gates green, plants 13 of 13, outcome T. Every count K reads (GC1, GC2, GA3, CS2, CS3) was
  seen. On the first run GA3's message did not print the control's start shift. The match was already made on
  `j = 0` in the code (`el(0, ...)`, and `el_eq` compares `j`). A print-only change added "(matched as the element
  with start shift j = 0)", and gates and read were rerun whole: nothing else moved.
- MOVING-READ-1: gates G0 to G5 green under its own amendment 1. AS1 at the stake's named point
  (`L = 6`, place 0, `d = +3`) printed "0 of 0": the box has no mode off the cone, because at `L = 6` every `3k`
  is a multiple of `pi`. MOVING-READ-1's amendment 2 moved its deciding read to `L = 12`, the stake's other AS1
  box, and that read was seen: (i) `1.555e-18`, (ii) `4.1667e-2`, (iii) `(Gamma, 0, 0)` on 1296 of 1296 modes.

So this amendment is written with the answer in view. What limits it: it moves the point to the one other box
the frozen stakes already name, and it adds no freedom the reader could use to change a branch.

## The two rules

1. **Smallest decisive point.** "The smallest decisive run's point" is the smallest printed `(L, place, d)` with
   at least one mode off the cone. That is `L = 12`, place 0, `d = +3`. A printed point with no mode off the cone
   decides nothing and is not one of "every printed point" in the K-NOT-ONE and K-RANK-ONE rows; it is printed
   beside the reading and named empty.
2. **F4.** F4 is read from GA3's control as the stake says. The control's `j` is the one printed by the rerun.

## What would have fired without this amendment

NOT READ, on form: AS1 at `L = 6` is printed but empty. That is recorded here so the reading under this
amendment is not mistaken for the reading of the stake as frozen.
