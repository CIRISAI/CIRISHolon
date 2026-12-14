# RIPPLES-SIZE note: the size holonomics forces is `0.39`, a miss by `1.8e8`

Campaign 117. Written 2026-12-14 on `omega/ripples-size` from `origin/main` at `cab2615f`, on the research lead's word
("Why do it that way? Just derive what fits, should be forced now"). A derivation from a ruled principle, with its
algebra in Lean, `lean/CIRISHolon/RipplesSize.lean` (zero errors, no `sorry`, standard axioms only, checked through
grace-sched; three false statements put in a scratch copy, each refused with one error: the shift `9 / (64 pi)`, the floor `0.40`, the ceiling `0.38`).

**The finding.** Holonomics' write rule puts every tier's record at the first frame, where one bit written whole into
the first frame's horizon shifts the curvature by `u = ln 2 / (2 S) = 9 / (128 pi) = 0.0224` at each scale. Under the
whole on the ladder that gives **`A_s = 81 y^2 / (65536 pi^2 (ln 3)^3) = 0.387`** against the measured `2.099e-9`:
`1.84e8` times too large, `ln R = 19.0`, about `1,360` sigma. The tilt, the running and the tensors are unchanged. The
rule is forced and the number misses.

misfits: M-SCREEN-SCOPE-UNSTATED (the prior-art screen is `PRIOR_ART.md` read line by line, stated below),
M-HOMOG (the tiers are an ensemble over offsets, homogeneous as RIPPLES-1 defines it).

## The regime

H0 (`FIRST_HEAT3_STAKE.md`): radiation from the first frame; the Hubble radius at frame `n` is `2n` cells. The cell at
its own length, `a = 4 sqrt(ln 2) / 3 = 1.11007` Planck lengths (`ClosedGroup.cell_sixteen_third`), so `a^2 = 16 ln 2 / 9`.
The pivot's count of scales with W-SHARP's centroid, `y = ln K1 + mu = 62.411 + 1.6255 = 64.036` (`RipplesTilt.window_ns`).
Measured: `A_s = 2.099e-9`, `ln(1e10 A_s) = 3.044 +- 0.014` (Planck 2018 VI, as RIPPLES-1 cites it).

## The spine, read

- **Step 1 and the cone.** After `n` frames a site depends only on sites within `n` cells; under H0 no frame after the
  first correlates the pivot's scale before it re-enters. Hypothesis: any spin rule; constructed: the record's rule.
  witness: step1_one_cell_per_frame
  witness: cone_frames
- **One bit written whole.** Width zero, weights a half each: `q = 1/4`. Hypothesis: `e = 0`; constructed: the read
  that writes its record whole into one cell.
  witness: weights_half
- **The cell.** The step holds one word counted whole; the cell is `4 sqrt(ln 2) / 3`. Hypothesis: one word, sixteen
  states; constructed: `Tower.sixteen`.
  witness: cell_of_sixteen
- **The whole on the ladder and the closed group.** A tier-`j` block's variance is `j^2 u^2 q`; the group keeps its
  record at every beat. Hypotheses: a unit read axis off `z`; constructed: the group of `ClosedGroup`.
  witness: wholeOnLadder_variance
  witness: group_record_every_beat
- **The size's algebra.** Hypotheses `ha` (the cell's square) and `hy` (`64.02 <= y <= 64.05`), constructed from the
  record as above.
  witness: bit_shift_at_cell
  witness: size_window

## The derivation

1. **The size under the whole.** `A_s = (y / ln 3)^2 q M u^2 / ln 3`: the pivot's count of tiers squared (the whole on
   the ladder), a read's variance `q`, the reads `M` behind one tier's outcome, and one read's shift `u` at each scale.
2. **The write rule, once, for every tier.** A tier's outcome is written at the frame its cell first holds the whole
   record for that scale. By the cone, no frame after the first correlates a scale above the horizon until it
   re-enters, so the record of every such scale is the first frame's (RIPPLES-1: "the ladder is in the first frame's
   state"). Every tier is written at the first frame; none is singled out, and no freeze point is borrowed.
3. **The holder.** Of the ruling's three instances (the read's bit, the step's word, the horizon's quarter nat per
   Planck area), the one that holds the record of a region is the horizon. At the first frame it is the Hubble cell of
   radius `2` cells, holding `S = pi (2a)^2 = 64 pi ln 2 / 9 = 15.485` nats (`holder_at_cell`).
4. **The reads.** One outcome is one record, one bit written whole: `q = 1/4` (`ReadWidth.weights_half`) and `M = 1`.
5. **The shift.** The holder's record is its area, `S = pi R^2`; one bit added whole moves `S` by `ln 2`, and the
   holder's scale by `delta ln R = ln 2 / (2 S)`. At the cell, **`u = 9 / (128 pi) = 0.022381`** (`bit_shift_at_cell`).
6. **The number.** **`A_s = 81 y^2 / (65536 pi^2 (ln 3)^3) = 0.38728`** (`size_closed`), inside `(0.38, 0.52)` for every
   `y` in the window (`size_window`): more than `1e8` times the measured value.

## The other forced readings, each computed

| reading | holder | `M` | `A_s` | against `2.099e-9` |
|---|---|---|---|---|
| **holonomics' rule (derived above)** | the first frame's horizon, `15.485` nats | `1` | **`0.387`** | **`1.84e8` times** |
| every bit of the holder a read | the same | `S / ln 2` | `8.65` (`M u^2 = ln 2 / (4 S)`, `many_reads`) | `4.1e9` times |
| the cell's word as the holder | one word, `4 ln 2` nats | `1` | `12.1` | `5.8e9` times |
| the cone's write (a tier written when the Hubble cell first encloses it) | the horizon at the pivot's entry, frame `4.05e53`, `2.5e108` nats | `1` | `1.4e-215`, and the spectrum blue | `206` orders under |

Holonomics picks the first row. A record is written whole into its cell: the tier's record is one bit, so `M = 1`,
not the holder's every bit. The holder of a region's record is the horizon, not the step's word. And the cone's write
gives a per-tier variance that falls as the square of the holder's area, which breaks the flat ladder the tilt rests
on, so it is not the rule the tilt's derivation carries.

**What the measured size asks.** Under the derived law, `A_s = 2.099e-9` asks a holder of `S = 2.10e5` nats (`M = 1`):
a Hubble radius of `233` cells, frame `117` of H0, `T = 1.5e17` GeV. With every bit a read it asks `6.38e10` nats:
radius `1.28e5` cells, frame `6.4e4`, `T = 6.5e15` GeV. No count on the record is forced at either. The `6.0e5` frames
per Hubble time of the survey (`T = 3.0e15` GeV) belonged to the clock law, which RIPPLES-2 killed (CLOCK-KILLED).

**The frame counts on the record.** The derivation uses none of them: the write is at the first frame. The three are:
`n* = 4.29e4` frames, the join at the measured horizon with Standard-Model content (`OBJECT.md`, at `1.35e16` GeV);
`2.929e4`, the same join with supersymmetric content (`g* = 228.75`); `1.8338e4`, lane W's walk at the cell
(`n' = 20356.383` Planck times over `a`, at `1.7078e16` GeV, `FIRST_HEAT3_CELL_RESULTS.md`), the one whose `K` the cell
uses. The cell's own count is the last; none of the three enters a first-frame write.

## What it predicts beyond `A_s`

The write rule is the same for every tier, so the per-tier factor is flat and the tilt is unchanged: `n_s = 0.9688`
under W-SHARP, running `-4.9e-4` (`RipplesTilt`). One bit at `q = 1/4`: no skewness. The first frame's own tensors are
unchanged, `r = 4.8e-73`. A curvature power of `0.39` would source second-order tensors and black holes on every scale;
the sky has neither, and that is the miss restated.

## What is owed, once

The size (campaign 117): the step between holonomics' first-frame write and the measured amplitude, a factor `1.84e8`
in `A_s` (`1.36e4` in `u`). The derived rule names where it sits: one bit's shift `u` at the first frame's holder.

## Prior art, read line by line

`PRIOR_ART.md`: row C63 (the tilt, this campaign) and the entry "Horizon entropy `pi N^2` as record capacity" (Cohen,
Kaplan and Nelson, hep-th/9803132; Li; Hsu; Bousso; Banks; Ahmed, Dodelson, Greene and Sorkin; Padmanabhan). The holder
`S = pi R^2` here is that capacity: a CLOSE RELATIVE, credited by name. No entry holds a curvature amplitude from one bit
on a horizon; the shift `ln 2 / (2 S)` is this note's step.
