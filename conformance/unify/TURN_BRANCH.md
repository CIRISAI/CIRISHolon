# The branch of a turned step: the walk's half-turns of space pick the centred one

2026-12-11. Campaigns 131 and 44. It follows MIRROR-1 (`MIRROR1_RESULTS.md`), which read two branches of the turned
step on the kernel and found the light copies' second law on one of them. Record: `lean/CIRISHolon/TurnBranch.lean`
(11 theorems, zero errors, no `sorry`; the planted false theorem is refused) and `turn_branch/halfturn.mjs` with its
output `turn_branch/halfturn.txt`.

## The pieces, smallest first

1. **The walk keeps the half-turns of space.** Turn space half way round one axis. A mode's angle along the other
   two axes changes sign, and the spin is turned half way round the same axis. Every sub-step of the beat goes to
   itself, so the beat at the half-turned mode is the beat conjugated by the half-turn. On the beat's arithmetic, at
   every mode of the boxes of 8, 15 and 21 and for both half-turns that flip direction 0, the difference is `0`.
2. **A turned step is built on a branch.** The step turned by a fraction reaches across cells. Its angle at a mode
   is the fraction times the mode's own angle, and the six copies of a word differ by whole turns, so each copy
   needs a whole number. Six whole numbers in a row are a window.
3. **The half-turn sends copy `c` to copy `-c`.** So the turned walk keeps the half-turn exactly when the window's
   numbers are odd: copy `-c` stands at minus copy `c`'s number (`halfturn_keeps_turned_walk`).
4. **Only 2 windows are odd, and they are the centred ones.** `-3 .. 2` and `-2 .. 3` are odd on every copy but the
   edge copy, and no other window is (`centred_windows_odd`, `odd_window_is_centred`). The window `0 .. 5`, which
   BREAK-RANK-ONE-3 used, is not (`handed_window`).
5. **The edge copy is its own mirror image.** The 2 centred windows agree on 5 copies and give the edge copy `-3`
   and `3` (`edge_own_mirror`, `edge_two_images`, `windows_agree_off_edge`). No window gives it an odd number.

## The run

`node halfturn.mjs <L> <eps>`, every mode of the box, direction 0 turned:

| box, turn | unturned beat | centred copies `-2 .. 2` | the edge copy | window `0 .. 5`, copy 2 against copy 4 |
|---|---|---|---|---|
| 8, `0.01` | `0` | `1.33e-14` | median `3.748e-1` | median `3.748e-1` |
| 15, `0.003` | `0` | `1.63e-14` | median `9.981e-2` | median `9.989e-2` |
| 21, `1/512` | `0` | `1.65e-14` | median `6.664e-2` | median `6.644e-2` |

The first two columns are the largest difference between the beat at the half-turned mode and the beat conjugated
by the half-turn; the last two are the median of the same difference where it does not vanish.

## What it states

- A turn that keeps the walk's own half-turns of space is built on the centred branch. The window `0 .. 5` gives the
  turn a hand of its own, which the walk does not have.
- On the centred branch MIRROR-1 read the light copies' two laws: the odd pair reached directly, at the read's rate
  times the square of the turn, the second at 4 times the first; the rest at fourth order. The read reaches the odd
  pair because the read's own spin axis, `(1,1,1)`, is not kept by a half-turn: it goes to `(-1,-1,1)`.
- The one copy with no odd number is the edge copy. It is the start MIRROR-1 found between the two laws
  (`p = 2.629`).

## What is owed

- That the hand keeps the half-turns: the process within the walk, at one place, that turns it (campaigns 44 and
  133). A process built from the walk's own sub-steps keeps them by item 1; the hand's own record is the run.
- What the edge copy takes, between its two images.
- The sizes of the two laws against the measured mass ratios, with the mixing (campaigns 131 and 135).
