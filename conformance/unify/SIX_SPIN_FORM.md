# The six copies with their spin: one form gives every light rate MIRROR-1 read

Campaign 131. 2026-12-12. A derivation with its arithmetic, made after MIRROR-1 was read
(`MIRROR1_RESULTS.md`), on MIRROR-1's own stored tables. It is not a staked read and fires no line. It says where
the sizes of MIRROR-1's two laws come from.

## The pieces, smallest first

1. **The read on the plane has rank two.** The keystone's read (channel (a) of lane R) acts on a vector of the
   block with two maps: it keeps the vector with `K_0 = 1 - c P` and marks it with `K_1 = sqrt(t) P S`. `P` is the
   projector on the plane, on both spin states. `S` is the read's spin axis. `t` is the read's strength and
   `c = 1 - sqrt(1 - t)`. Between them the two maps keep the trace (`SixSpin.read_keeps_trace`).
2. **The fidelity of a start is at least the kept branch's.** The fidelity is a sum of squares, one for each
   string of kept and marked reads, and the string with every read kept is one of them
   (`SixSpin.kept_le_fidelity`). For a light start the marked strings come back at fourth order in the turn.
3. **The kept branch is one linear map a beat**, the read and then the walk: `W (1 - c P)`. The plane rides the
   front, and in the frame that rides with it the walk's level at `q = 2 pi m / 21` gains the phase
   `2 pi (2 m / 7)`; on the six copies that phase is a whole turn.
4. **Its levels are the zeros of a 2 by 2 determinant.** For any walk `W` and a read of rank `r`, the kept map has
   `det (W (1 - c P) - z) = det (W - z) det (1 - c R(z))`, with `R(z)` an `r` by `r` matrix, the plane's read of
   `W (W - z)^-1` (`SixSpin.secular_det`, `kept_root_iff`). Here `r = 2`, the two spin states.
5. **Next to the six copies it is a 6 by 6 form.** `R(z)` is a regular part and the poles of the six copies'
   levels `z_c`. The determinant is zero exactly where `H = (1 - c G) diag(z_c)` has the level `z`
   (`SixSpin.cluster_form`, `cluster_root_iff`). `G_cc' = <u_c| A^-1 |u_c'> / 42` is the plane's read of the six
   spin vectors, `A = 1 - c R_reg(z)`, and 42 is the count of the block's momenta on the box of 21.
6. **With no turn the form has rank one.** The six spin vectors are one vector, `G` is a constant, and `H` has one
   worn level and five unworn: the keystone's one heavy copy. With the turn on, the spin vectors of the copies
   stand apart, `G` has rank two, and the five light levels are worn. BREAK-RANK-ONE-3's six-level form is this
   form with the spin left out; it gives the odd pair `0`.

## What the form gives, against MIRROR-1's tables

MIRROR-1's five runs on the centred branch, box of 21, 108 mirror modes. The measured rate is the stake's fit of
the kernel's fidelity over beats 64 to 512. The form's rate is `-2 ln |z|` of a level of `H`.

**The kept branch alone** (`six_spin/kept_branch.mjs`, `kept_branch.txt`): the amplitude `<o| (W (1 - c P))^t |o>`
iterated beat by beat, squared and fitted as the stake fits, over the odd pair's measured rate, 216 values (2
starts by 108 modes) at the smallest turn: `1.000000` to `1.000083`, median `1.000017`.

**The six levels of the form** (`six_spin/sixspin.mjs`, `sixspin.txt`): for each light start at each mode, the
nearest light level's rate over the measured rate.

| turn | strength | start | median | least to largest | within 1 % | within 10 % |
|---|---|---|---|---|---|---|
| `1/1024` | `1/2` | `o_1` | `1.00016` | `0.9065` to `1.0187` | 90 of 108 | 108 of 108 |
| `1/1024` | `1/2` | `o_2` | `1.00024` | `0.9740` to `1.0143` | 90 of 108 | 108 of 108 |
| `1/1024` | `1/2` | `e_1` | `1.00005` | `0.9812` to `1.0576` | 90 of 108 | 108 of 108 |
| `1/1024` | `1/2` | `e_2` | `1.00040` | `0.8746` to `1.0108` | 81 of 108 | 99 of 108 |
| `1/1024` | `1/2` | `e_3` | `1.00025` | `0.8908` to `1.0092` | 90 of 108 | 99 of 108 |
| `1/512` | `1/2` | `o_1` | `1.00091` | `0.9091` to `1.0222` | 81 of 108 | 108 of 108 |
| `1/512` | `1/2` | `o_2` | `1.00198` | `0.9760` to `1.0165` | 90 of 108 | 108 of 108 |
| `1/512` | `1/2` | `e_1` | `1.00029` | `0.9838` to `1.0585` | 90 of 108 | 108 of 108 |
| `1/512` | `1/2` | `e_2` | `1.00041` | `0.9181` to `1.0101` | 81 of 108 | 108 of 108 |
| `1/512` | `1/2` | `e_3` | `1.00029` | `0.9430` to `1.0070` | 90 of 108 | 108 of 108 |
| `1/256` | `1/2` | `o_1` | `1.00398` | `0.9193` to `1.0359` | 63 of 108 | 108 of 108 |
| `1/256` | `1/2` | `o_2` | `1.00455` | `0.9927` to `1.0251` | 99 of 108 | 108 of 108 |
| `1/256` | `1/2` | `e_1` | `1.00522` | `0.9934` to `1.0368` | 90 of 108 | 108 of 108 |
| `1/256` | `1/2` | `e_2` | `1.00129` | `0.9692` to `1.0147` | 63 of 108 | 108 of 108 |
| `1/256` | `1/2` | `e_3` | `1.00191` | `0.9678` to `1.0195` | 63 of 108 | 108 of 108 |
| `1/512` | `3/4` | `o_1` | `1.00166` | `0.7902` to `1.0751` | 54 of 108 | 99 of 108 |
| `1/512` | `3/4` | `o_2` | `1.00297` | `0.9951` to `1.0539` | 72 of 108 | 108 of 108 |
| `1/512` | `3/4` | `e_1` | `1.00008` | `0.9341` to `1.0230` | 63 of 108 | 108 of 108 |
| `1/512` | `3/4` | `e_2` | `0.99995` | `0.7671` to `1.0433` | 72 of 108 | 99 of 108 |
| `1/512` | `3/4` | `e_3` | `0.99994` | `0.8131` to `1.0363` | 63 of 108 | 99 of 108 |
| `1/512` | `1/4` | `o_1` | `0.98681` | `0.9814` to `1.0051` | 45 of 108 | 108 of 108 |
| `1/512` | `1/4` | `o_2` | `1.00034` | `0.9845` to `1.0037` | 54 of 108 | 108 of 108 |
| `1/512` | `1/4` | `e_1` | `1.01146` | `0.9992` to `1.0139` | 54 of 108 | 108 of 108 |
| `1/512` | `1/4` | `e_2` | `1.01506` | `1.0038` to `1.0170` | 18 of 108 | 108 of 108 |
| `1/512` | `1/4` | `e_3` | `1.01509` | `1.0060` to `1.0184` | 18 of 108 | 108 of 108 |

Over the 25 rows the median is between `0.98681` and `1.01509`; at the smallest turn every median is within
`0.04 %`. The level next to the odd pair's, over the kept branch's own fitted rate, is `0.906` to `1.019` at the
smallest turn, median `1.00015`: at single modes the rate fitted over 448 beats and the level differ by up to 9 %.

**On BREAK-RANK-ONE-3's branch** (`six_spin/sixspin_branch_z.txt`; the same script with the block built on the
base, MIRROR-1's branch Z tables): the same form gives the five light starts' measured rates. At the smallest turn
the medians are `1.00010` to `1.00122`, with 90 to 108 of 108 modes within 1 %. Over the 25 rows the medians are
`1.00010` to `1.05899`; the largest are at the turn `1/256`, where the form's level sits `3.2 %` to `5.9 %` over
the measured rate, on the side `kept_le_fidelity` gives. The form is one; the branch enters only through the six
levels and the six spin vectors it is given.

## The sizes of the two laws

- **The odd pair, reached directly.** The level next to the odd pair's is, to first order,
  `1 - z / z_j = c |<v| u_j - u_-j>|^2 / (84 <v| A |v>)`, with `v` the spin state the pair's mean spin vector does
  not hold. The rate is first order in `c`, which is the read, and second order in the turn, through the
  difference of the two spin vectors; `<v| A |v>` carries the rest of the block. The second pair stands twice as
  far apart, which is the 4 MIRROR-1 read (`MirrorSpin.second_is_four_times_first`). The difference of the spin
  vectors is the part along `v`, so the form does not depend on how the spin vectors' phases are chosen.
- **The even three, through the heavy copy.** They hold the same spin state as the heavy copy, and the read wears
  them only as far as the turn's levels move them onto it between reads: fourth order in the turn and one over
  the read, MIRROR-1's other law.
- **The heavy copy.** The level `1 - 6 c g`, with `g` the constant of piece 6.

So one read and one turn give three sizes: the heavy copy at the read's own rate, the odd pair at the read times
the turn squared, the even three at the turn to the fourth over the read. At the smallest turn and strength `1/2`
the medians are `8.2e-2` for the heavy copy, `8.6e-7` and `3.4e-6` for the odd pair, and `3.4e-6`, `1.4e-7` and
`1.5e-8` for the even three (`MIRROR1_RESULTS.md`).

## What it states, and what is owed

- The rate of every light copy at a mirror mode is a level of one 6 by 6 form made from the walk's six levels and
  six spin vectors and the read's strength. Nothing else enters.
- Owed, campaign 131's next line: the form's levels at the size of turn the hand gives (44), read against the
  measured mass ratios, with the mixing (135). Which of the five light levels are the two light families is the
  research lead's to rule.
- Owed: the same form off the mirror modes.

## The record

- `lean/CIRISHolon/SixSpin.lean`: 7 theorems, zero errors, no `sorry`; a planted false form (a plus for the minus
  in `cluster_form`) is refused.
- `six_spin/kept_branch.mjs`, `six_spin/sixspin.mjs`: the arithmetic, from the walk's quaternions alone
  (`node <script> <dir of MIRROR-1's tables> <run tag> <turn> <strength>`). `six_spin/kept_branch.txt`,
  `six_spin/sixspin.txt`, `six_spin/sixspin_branch_z.txt`: their output (a sixth argument `Z` takes
  BREAK-RANK-ONE-3's branch).
- The read's two maps: `engine/crates/holon-kernel-ref/src/walkr/mod.rs`, `Block::read`, channel (a).
