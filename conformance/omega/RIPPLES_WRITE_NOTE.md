# RIPPLES-WRITE note: the bit is written in thirds and is whole at frame 9, for every tier

Campaign 117. Written 2026-12-14 on `omega/ripples-size`. The derivation is proved in Lean,
`lean/CIRISHolon/RipplesWrite.lean` (`6354a4c5`, committed alone). The readings tried before it are recorded in
`RIPPLES_SIZE_NOTE.md`, `RIPPLES_SIZE2_NOTE.md` and `RIPPLES_SIZE3_NOTE.md`.

**The write rule, derived.** One frame writes a third of the bit and its beat makes it whole. A beat at tier `j` is
`3^(j+1)` frames, and the tiers run at once. The first frame's holder spans the cell and the three-cell step but not
nine cells. So the bit is whole at frame `9`, the same for every tier. With the whole on the ladder it gives the
ripples' size **`A_s = y^2 / (5308416 pi^2 (ln 3)^3) = 5.90e-5`**, at `y = 64.036`.

## Ruled

- **2026-12-13, the research lead, the principle:** holonomics: a record is written whole into its cell, at every
  scale (`conformance/unify/FORCE_WHOLE.md`).
- **2026-12-14, the research lead, the rule.** He quoted it back: "One frame writes a third of the bit and its beat
  makes it whole. A beat at tier j is 3^(j+1) frames, and the tiers run at once. The first frame's holder spans the
  cell and the three-cell step but not nine cells. So the bit is whole at frame 9, the same for every tier." Then:
  "This" and "Land it! You just laid out the answer!"

misfits: M-SCREEN-SCOPE-UNSTATED (the prior-art screen is `PRIOR_ART.md` read line by line, stated below).

## The regime

H0 (`FIRST_HEAT3_STAKE.md`): radiation from the first frame, and the Hubble radius at frame `n` is `2n` cells. The cell
at its own length is `a = 4 sqrt(ln 2) / 3 = 1.11007` Planck lengths. The pivot's count of scales, with W-SHARP's
centroid, is `y = ln K1 + mu = 62.411 + 1.6255 = 64.036`. One read is one bit written whole: `q = 1/4`, `M = 1`. The
holder law (`RipplesSize`): a bit whole at frame `n` sits in a horizon of `n^2` times the first frame's
`64 pi ln 2 / 9` nats, so its shift is `u_1 / n^2`, with `u_1 = 9 / (128 pi)`.

## The spine, read

- **Step 3.** A read after one frame holds a third of a whole-beat read; the beat holds the whole. Hypothesis: a wave
  the beat turns; constructed: the bit the first frame writes.
  witness: step3_thirds
- **The cone and the nested tiers.** `n` frames reach `n` cells; tier `j` runs frames of `3^j` frames over blocks of
  `3^j` cells, one tier-cell per tier-frame. Hypothesis: any spin rule; constructed: the record's ladder.
  witness: cone_frames
- **The step is three cells.** A frame moves the front three cells along colour's axis. Hypothesis: the record's frame;
  constructed: the step that the first frame's holder spans.
  witness: frame_spans_three_cells
- **The rule's algebra.** The hypotheses are named on each theorem: `hdiam`, the first frame's holder `4` cells across
  (H0); `ha`, the cell's square; `hy`, `64.02 <= y <= 64.05`.
  witness: tier_beat
  witness: whole_below
  witness: held_iff
  witness: frame_nine
  witness: write_frame_flat
  witness: size_at_nine_window
  witness: flat_keeps_tilt

## The derivation, in plain steps

1. **A third a frame.** One frame writes a third of the bit, and the beat's three frames make it whole
   (`thirds_make_beat`, step 3).
2. **A tier's beat.** A tier-`j` frame is `3^j` frames, so its beat is three of them: `3^(j+1)` frames (`tier_beat`).
3. **The tiers run at once.** Every tier runs on the same frames. By the frame at which tier `m`'s beat ends, every tier
   below has ended its own, so the bit is whole at every scale from `0` to `m` at frame `3^(m+1)` (`whole_below`).
4. **The scales that hold it.** The first frame's holder is the horizon of radius two cells, `4` cells across. A scale
   `3^s` cells across fits it exactly when `s <= 1`: the cell and the three-cell step, not nine cells (`held_iff`).
5. **Frame nine.** So `m = 1`, and the bit is whole at all the scales that hold it at frame `3^2 = 9` (`frame_nine`),
   the same for every tier (`write_frame_flat`).
6. **The shift.** The holder at frame `9` is `81` times the first frame's, so `u_9 = u_1 / 81 = 1 / (1152 pi) = 2.763e-4`
   (`shift_at_nine`).
7. **The size.** `A_s = (y / ln 3)^2 q u_9^2 / ln 3 = y^2 / (5308416 pi^2 (ln 3)^3) = A_1 / 9^4 = 5.903e-5`
   (`size_at_nine`), inside `(5.7e-5, 8.0e-5)` for every `y` in the window (`size_at_nine_window`).

## What the rule fixes that was not used

- **The ladder is flat.** The write frame is the same for every tier, so every tier carries the same shift and each
  tier's variance is `j^2 u_9^2 q` (`flat_keeps_tilt`). `N = 62.41` does not move.
- **The tilt** stays `n_s = 0.9688` under W-SHARP (`0.9680` at `k = 1/b`), and **the running** `-4.9e-4`
  (`RipplesTilt`).
- **No skewness**: one bit at `q = 1/4` (`RipplesTilt.no_skew`).
- **The tensors.** The first frame's own are unchanged, `r = 4.8e-73` (FIRST-HEAT-3). The write rule adds none: it
  writes a scalar bit.

## What is owed beside it

The measured size, `A_s = 2.099e-9` (`ln(1e10 A_s) = 3.044 +- 0.014`, Planck 2018 VI), asks under the same holder law
the holder of frame `116.55 +- 0.41`. That is a factor of `12.95 +- 0.05` in frames beside frame `9`: campaign 117.

## Prior art, read line by line

`PRIOR_ART.md`, all of it, against each step:
- The beat as three orderings, the thirds and three alike phases: rows C5 and C7 (Strang; Ryu, Jones and Frank; Asbóth
  and Obuse; Harari, SLAC-PUB-2310) and "Three-phase power" (Tesla and Dolivo-Dobrovolsky). These are credited by name
  for the third a frame.
- The holder as horizon capacity: "Horizon entropy `pi N^2` as record capacity" (Cohen, Kaplan and Nelson,
  hep-th/9803132, and the others there), a close relative.
- The tilt's `1 - 2/N`: row C63 (Mukhanov and Chibisov; Starobinsky; Mukhanov; Roest).

No row holds a write frame from a nested ladder of beats.
