# RIPPLES-SIZE-2 note: the bit read on every frame after it is written

Campaign 117. Written 2026-12-14 on `omega/ripples-size` after `RIPPLES_SIZE_NOTE.md`, on the research lead's word ("So
now just tie the misses into the eureka"). Arithmetic on the record's numbers; no Lean, because no reading lands.

**The finding.** The record's own read keeps a bit written whole at every later frame, so the size stays the
first-frame value: **`A_s = 0.387`, `ln R = 19.03`, `1,360` sigma** against `2.099e-9`. Of the forced readings, the one
that rewrites the bit into each later horizon and ends at the tier's re-entry gives `1.4e-215`, and the readings that
sum every rewrite give `0.419` and `1.05`. None lands. The measured size asks the bit's last holder at frame
`116.55 +- 0.41`; no forced count of the record sits there.

misfits: M-SCREEN-SCOPE-UNSTATED (the near misses below are listed whole, each with its number).

## The regime

As `RIPPLES_SIZE_NOTE.md`: H0, the Hubble radius `2n` cells at frame `n`, the cell `a = 4 sqrt(ln 2) / 3`, the first
frame's holder `S_1 = 64 pi ln 2 / 9 = 15.485` nats, one bit's shift `u_1 = 9 / (128 pi)`, `y = 64.036`, `q = 1/4`,
`M = 1`, and `A_1 = 0.38728` (`RipplesSize.size_closed`). A holder of radius `2 a n` holds `S_n = n^2 S_1`, so a bit
written into it shifts by `u_n = u_1 / n^2` and gives `A(n) = A_1 / n^4`. Measured `ln(1e10 A_s) = 3.044 +- 0.014`.

## The spine, read

- **The cone.** A scale above the horizon is correlated only by the first frame's state until it re-enters.
  Hypothesis: any spin rule; constructed: the record's rule under H0.
  witness: cone_frames
- **The hop's keep.** One hop keeps `cos^2 theta + s^2 sin^2 theta = 1 - (1 - s^2) sin^2 theta` of what it reads;
  the keeps of successive hops multiply. Hypothesis: a read of keep `s` at angle `theta`; constructed: the read of a
  bit already written along the read's own axis, `theta = 0`.
  witness: hop_keep
- **One bit written whole.** Width zero, weights a half each. Hypothesis: `e = 0`; constructed: the first frame's
  write.
  witness: weights_half

## 1. What a later frame's read does to a written bit

- **The keep.** A bit written whole lies along the read's axis, so `theta = 0`. Every later hop keeps
  `1 - (1 - s^2) sin^2 0 = 1` of it, and the product of the keeps is `1` at every frame (`ReadLeak.hop_keep`). The
  record's own read leaves a written bit whole.
- **The upkeep does not apply.** The `7.873 %` a beat, and the halving in `41` beats once the upkeep stops, are the
  price of holding a state that is not the walk's own. RENT-CUT-1 measured them on the half-offset grid of 4,096
  modes, which holds no origin (`RENT_CUT1_RESULTS.md`; `STEELMAN.md` "Upkeep"). A bit written whole is the record's
  own: the Record is append-only (`OBJECT.md`, "What the frame explains", item 6), and holonomics writes it whole
  into its cell. So it pays no upkeep and does not decay.
- **The holder.** Holonomics writes a record whole into its cell. Re-read at frame `n` with keep `1`, the bit is the
  same record. The principle gives two readings of its holder, each computed below. In KEEP, the holder stays the
  first frame's and `u = u_1`. In DILUTE, the bit is rewritten whole into each frame's horizon, and the standing shift
  is `u_n = u_1 / n^2` at the last rewrite.

## 2. What ends it, forced

- **KEEP** needs no end: the shift is `u_1` from the first frame on.
- **DILUTE** ends when the tier's bit is no longer above the horizon, which is the tier's re-entry. For the pivot that
  is frame `4.05e53`. The holder there is the re-entry horizon, and the per-tier holder then grows with the tier, so
  the ladder is no longer flat.
- **The pattern's own return** ends a rewrite only for a pattern that is not held. Its longest return is `32` frames
  (step 7). It is printed as a reading.
- **The upkeep's 41-beat halving** is not an end for a record's bit (section 1).

## 3. The numbers

| reading | the end | `A_s` | `ln R` | sigma |
|---|---|---|---|---|
| **KEEP: the record's read keeps the bit, holder the first frame's** | none | **`0.387`** | **`+19.03`** | **`1,360`** |
| every rewrite stands, independent (`sum u_n^2 = zeta(4) u_1^2`) | none | `0.419` | `+19.11` | `1,365` |
| every rewrite stands, coherent (`(sum u_n)^2 = zeta(2)^2 u_1^2`) | none | `1.05` | `+20.03` | `1,431` |
| DILUTE, the last rewrite stands | the pivot's re-entry, frame `4.05e53` | `1.4e-215`, blue | `-475` | far |
| DILUTE | the longest return, `32` frames | `3.69e-7` | `+5.17` | `369` |

The principle picks KEEP. The hop's keep for a bit on the read's own axis is exactly `1`, so the record is unchanged by
every later read; the holder of what the read keeps is the one that held it when it was written. **The size is
`0.387`, `1.84e8` times the measured, and the re-reads change nothing.**

**What the measured size asks, and what lies near it.** Under DILUTE's law `A(n) = A_1 / n^4`, `A_s = 2.099e-9` asks
the bit's last holder at **frame `116.55 +- 0.41`**: radius `233.1` cells, `2.10e5` nats, `3.03e5` bits. No forced
count of the record lies within that error. Near misses, by closeness only, with no derivation:
- `41` beats, `123` frames, the upkeep's halving: `A = 1.69e-9`, `ln R = -0.216`, `15` sigma;
- sixteen words times lane W's `n* = 1.8338e4`, `2.934e5` bits: `A = 2.25e-9`, `ln R = +0.067`, `5` sigma;
- the doubling history's `91` frames (RIPPLES-2 line H): `A = 5.65e-9`, `ln R = +0.99`, `71` sigma.

## 4. The tilt

KEEP and both sums hold one holder for every tier, so the per-tier factor is flat and the tilt stands:
`N = ln K1 = 62.41`, `n_s = 0.9688` under W-SHARP, running `-4.9e-4` (`RipplesTilt`). DILUTE ended at re-entry gives each
tier its own holder and tilts the ladder blue, which is a second reason the principle does not pick it.

## What is owed, once

The size (campaign 117): a factor `1.84e8` in `A_s` (`1.36e4` in `u`) between the record's kept first-frame bit and
the measured amplitude.
