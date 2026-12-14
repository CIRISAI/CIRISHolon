# RIPPLES-SIZE-3 note: the bit written in thirds

Campaign 117. Written 2026-12-14 on `omega/ripples-size` after `RIPPLES_SIZE2_NOTE.md`, on the research lead's steer
("Why every other, isnt it thirds?"). Arithmetic on the record's numbers. There is no Lean: nothing here lands.

**The finding.** Built in thirds, a bit written at the first frame is whole at a scale `3^m` cells across at frame
`3^(m+1)`. The scales the first frame's holder holds are the cell and the step, so the bit is whole at frame **`9`**,
which gives **`A_s = 5.90e-5`, `ln R = +10.24`, `732` sigma** against `2.099e-9`. The measured size asks frame
`116.55 +- 0.41`. Frame `117` (`3^2 + 3^3 + 3^4`) gives `2.067e-9` at `1.1` sigma, but no statement of the record
supplies that sum: it comes out of the arithmetic, not out of the derivation.

misfits: M-SCREEN-SCOPE-UNSTATED (every frame the thirds give is listed below with its number).

## The statements, read in their files

- **Step 3** (`StraightLine.step3_thirds`; `Forced.lean`). A thing read after one frame holds a third of a whole-beat
  read, after two frames two thirds, and a closed group read together holds exact thirds. So one frame writes a third
  of a bit, and the beat, three frames, writes it whole at the cell.
  witness: step3_thirds
- **The nested tiers** (`cone_frames`; RIPPLES-1 C6). Tier `j` runs `3^j` frames over blocks `3^j` cells across, one
  tier-cell per tier-frame, at every tier. A tier-`j` frame is a whole number of beats of every tier below it.
  witness: cone_frames
- **ForcedThree** (`ForcedThree.lean`). A frame moves the front three cells along colour's axis, so the walk's step is
  three cells. Its three copies are the three classes of sites modulo three (`step_three_is_the_walk_on_a_class`,
  `classPlace_injective`), interleaved at one scale, not nested.
  witness: three_copies
- **Holonomics** (ruled 2026-12-13). A record is written whole into its cell, at every scale.
- **The holder law** (`RipplesSize.size_closed`, `RIPPLES_SIZE2_NOTE.md`). A bit made whole at frame `n` in the horizon
  of radius `2 a n` shifts the curvature by `u_1 / n^2`, so `A(n) = A_1 / n^4` with `A_1 = 0.387276`.
  witness: size_closed

## The derivation

1. **Whole at the cell: frame `3`.** One frame writes a third and the beat makes the bit whole (step 3).
2. **Whole at the next scale up.** On the ladder, scales step by three. A tier-`j` frame is `3^j` frames, and a tier's
   beat is three of its frames, so the bit is whole at scale `j` when tier `j` has run one beat: frame `3^(j+1)`.
   The tiers run on the same frames at once. A tier-`j` frame holds whole beats of every tier below it, so by frame
   `3^(j+1)` the bit is already whole at every scale below `j`. **Whole at scales `0` to `m`: frame `3^(m+1)`.**
   The rule is the same for every tier, so the ladder stays flat.
3. **The scales that hold it.** The bit is written into the first frame's horizon, radius `2` cells (H0). Of the
   ladder's scales, the cell (`1`) and the step (`3` cells, ForcedThree) lie inside it. The next, `9` cells, does not.
   So `m = 1`, and the bit is whole at all the scales that hold it at **frame `9`**.
4. **The number.** `A_s = A_1 / 9^4 = 5.90e-5`, `ln R = +10.24`, `732` sigma on `0.014`.

## Every frame the thirds give, computed

| frame | how it arises | `A_s` | `ln R` | sigma |
|---|---|---|---|---|
| `3` | the cell's beat alone | `4.78e-3` | `+14.64` | `1,046` |
| **`9`** | **the cell and the step whole, tiers at once (derived above)** | **`5.90e-5`** | **`+10.24`** | **`732`** |
| `12` | the same two scales, one beat after another (`3 + 9`) | `1.87e-5` | `+9.09` | `650` |
| `39` | three scales one after another (`3 + 9 + 27`) | `1.67e-7` | `+4.38` | `313` |
| `81` | tiers at once, up to `27` cells (`3^4`) | `9.00e-9` | `+1.46` | `104` |
| `117` | `3^2 + 3^3 + 3^4`, the cell's beat left out | `2.067e-9` | `-0.016` | `1.1` |
| `120` | `3 + 9 + 27 + 81`, four scales one after another | `1.87e-9` | `-0.117` | `8` |
| `121` | `1 + 3 + 9 + 27 + 81` | `1.81e-9` | `-0.150` | `11` |
| `243` | tiers at once, up to `81` cells | `1.11e-10` | `-2.94` | `210` |

**Why `117` is arithmetic and not derivation.** Three things would have to be supplied, and the record supplies none
of them:
- *Taking the scales one after another.* Step 2 shows the tiers run at once: a tier's frame already holds the lower
  tiers' beats. Sequential sums count the same frames twice.
- *Leaving out the cell's beat.* The bit is whole at the cell only after frames `1` to `3`, and the holder law counts
  frames from the first. Starting the sum at `3^2` leaves out the beat that step 3 requires.
- *Stopping at `3^4`.* That is the beat of the `27`-cell scale, three scales above the cell. ForcedThree's three copies
  are interleaved classes at one scale, not three nested scales. The first frame's holder spans two scales, not four.

With each of those choices made the other way, the frames are `81`, `120` or `121`, and none lands.

## What else it fixes

The frame is the same for every tier, so the ladder stays flat. `N = 62.41` does not move, and neither does
`n_s = 0.9688` or the running, `-4.9e-4`. The first frame's tensors are unchanged, `r = 4.8e-73`.

## What is owed, once

The size (campaign 117): from the thirds' frame `9` to the measured amplitude, a factor `2.8e4` in `A_s`, which is
frame `9` against the asked `116.55 +- 0.41`.
