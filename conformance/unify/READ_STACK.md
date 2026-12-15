# READ-STACK: how three frames' reads stack, and the regime NU-DOSE-1 reads

`lean/CIRISHolon/ReadStack.lean` (7 theorems, zero errors, no `sorry`; the plant `cos (pi/6)^3 = 0` refused). Records:
`NU_DOSE1_RESULTS_A4.md`, `_A5.md`, `_A7.md`, `_A8.md`. Campaign 118. Findings only.

## The read, smallest piece first

A read meets the walker through a reader bit: a turn `theta` about `A sigma_x`, `A^2 = 1`. It leaves the reader in one of
two records, `(cos theta, -+ i sin theta)`, which overlap by `cos 2 theta` (`ReadWidth.record_overlap`); one bit is written
whole when the overlap is `0`, at the quarter turn `theta = pi/4` (`ReadWidth.one_bit_iff`, `quarter_turn`). The read's
strength is `lambda = 1 - cos 2 theta`.

## Three frames' reads stack in two ways

- **One reader kept across the beat.** Each frame's read turns the same reader further (`turn_step`), so `n` reads of turn
  `theta` are one read of turn `n theta`, overlap `cos (2 n theta)` (`kept_stack`). Three turns of `pi/12` make the quarter
  turn: overlap `0`, the beat's one bit whole (`kept_three_thirds`). A frame's third is then `lambda = 1 - cos (pi/6) =
  1 - sqrt 3 / 2 = 0.1339746`.
- **A fresh reader each frame.** The joint records' overlap is the product of the frames' overlaps (`fresh_two`). Three
  frames at a third of the turn leave `(cos (pi/6))^3 = 3 sqrt 3 / 8 = 0.6495`, not `0`; three frames at `lambda = 1/3` (a
  third of the weight) leave `(2/3)^3 = 8/27` unwritten and `19/27` written (`fresh_three_thirds`). On a fresh reader the
  thirds do not make the beat's whole.

## The regime NU-DOSE-1 reads, and what it reads there

NU-DOSE-1's carrier is one frame repeated, read once a frame, by channel A, which takes a fresh bath bit each frame
(`NU_DOSE1_STAKE.md`, line 50; `NU_DOSE1_AMEND4.md`). There, under a read moving at light's speed across the middle axis:

- the walk takes more from the third orbit's member moving with the read for `lambda` from `0.0056998` to `0.6242268`,
  and from the member against it below and above (amendments 4, 5);
- at the four strengths that are a frame's third or a share of one act, `0.1339746` (a third of the turn), `3/16`, `1/3`
  (a third of the weight) and `1/2`, it takes the member with the read: `Delta_3 = -1.5537e-6`, `-3.1198e-6`,
  `-5.5790e-6`, `-3.4475e-6`, bars `9.0e-14` to `9.7e-14` (amendments 7, 8; amendment 8 read twice, byte-equal);
- so at a frame's third, in either measure, `s = 1` and the rule's rows: `2.24`, `8.96`, `50.17` meV, gap ratio `33.361`
  (`thirds_in_window`, `stack_table`, with `NuThirdRead.Rows` carrying the run's rows).

## The run owed (campaign 118)

The same take on three stacked frames, the beat's own carrier with the axes turned one place each frame, with one reader
kept across the beat: the regime in which a frame's third of the turn makes the beat's whole bit. Staked alone, one
review, before anything is built.
