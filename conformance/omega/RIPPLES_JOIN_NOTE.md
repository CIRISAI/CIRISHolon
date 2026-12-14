# RIPPLES-JOIN note: the ripples are written where the read changes, by every site of the horizon

Campaign 117. Written 2026-12-14 on `omega/ripples-size` (merged up to `origin/main` at `d5403406`). The research
lead's word: "Proceed, land it". The derivation's algebra is proved in Lean, `lean/CIRISHolon/RipplesJoin.lean`
(`6b1d850b`, committed alone).

**The finding.** The record that reaches the sky is written where the read changes, by every site of the horizon.
Its size is **`A_s = 133.975 / S`**, with `S` the nats of the horizon at which the new record is whole. Set against the
measured `2.099e-9`, it reads that horizon:
- `S = 6.383e10` nats;
- a radius of `1.2840e5` cells;
- `T = 6.45e15` GeV, with the frame's content (`g* = 228.75`).

It reads the change itself three of that tier's frames earlier, at `sqrt 3` times that temperature: **`1.118e16` GeV**.
The size is a reading of when the read changed.

misfits: M-SCREEN-SCOPE-UNSTATED (the prior-art screen is `PRIOR_ART.md` read line by line, stated below), M-HOMOG
(the tiers are an ensemble over offsets, homogeneous as RIPPLES-1 defines it).

## The regime

H0's radiation era: the Hubble radius at frame `n` is `2n` cells, and the Hubble time in Planck times is
`M_Pl^2 / (h T^2)` with `h = 25.1067` (`g* = 228.75`, the content the frame's walk runs with everywhere it is read:
FRAME-JOIN-1's rule R1, FIRST-HEAT-3, RANK-JOIN-1, DL2-WASH-1). The cell is `a = 1.11007` Planck lengths. The pivot's
count of scales with W-SHARP's centroid is `y = 64.036`. One read is one bit at `q = 1/4`. Measured:
`ln(1e10 A_s) = 3.044 +- 0.014` (Planck 2018 VI).

## The spine, read

- **The read writes off its axis.** A bit on the read's axis is kept whole by every later read; once the axis
  changes, an older record lies off it and fades. Hypothesis: a hop of keep `s` at angle `theta`; constructed: the
  bit written before the change, at `theta` off the new axis.
  witness: hop_keep
- **The write in thirds.** One frame writes a third and the beat makes it whole; a tier's beat is three of its frames.
  Hypothesis: a tier of frames `3^j`; constructed: the tier whose frame is the change's Hubble time.
  witness: tier_beat
- **The whole on the ladder.** One holder for every tier keeps each tier's variance `j^2` times one shift's, and the
  tilt stays. Hypothesis: `0 < x`; constructed: the pivot's count of scales.
  witness: wholeOnLadder_variance
- **The size's algebra.** The hypotheses are named on each theorem: `hM`, every site reads (the holder's `S / ln 2`
  bits each a read); `hu`, one bit's share, `ln 2 / (2 S)`; `hcap`, a quarter nat per Planck area; `hy`,
  `64.02 <= y <= 64.05`. `hM` and `hu` are the statements `WriteWhere.lean` proves (branch
  `lean/write-where-read-changes`).
  witness: join_size
  witness: join_coeff_window
  witness: holder_three
  witness: join_flat
  witness: kurtosis_falls

## The derivation, in plain steps

1. **Where it is written.** A read writes an outcome only for what lies off its axis. A record on the axis is kept
   whole (`hop_keep` at `theta = 0`; `RIPPLES_SIZE2_NOTE.md`). Once the axis changes, an older record lies off it and
   fades at every read. So the record that reaches the sky is the one written where the read changes.
2. **By whom.** The read is taken at every site, so a change of axis acts on every bit of the holder: `M = S / ln 2`
   reads, each one bit's share, `u = ln 2 / (2 S)` (`hM`, `hu`).
3. **The size goes as `1 / S`.** `A_s = (1/4) ln 2 (y / ln 3)^2 / (4 ln 3 S)` (`join_size`). The coefficient is
   `133.975` at `y = 64.036`, inside `(133.5, 134.5)` (`join_coeff_window`, with `ln 3` from `3^5` against `2^8`,
   `log3_window`).
4. **When it is whole.** Built in thirds, the new record is whole three of the tier's frames after the change
   (`tier_beat`). In radiation the horizon's radius is twice the time, so at three times the time it is three times
   the radius, and the capacity is nine times (`holder_three`). The temperature is lower by `sqrt 3`.
5. **The ladder stays flat.** That one holder serves every tier, so each tier's variance is `j^2 (M u^2 q)` and the
   tilt is `-2 / x` (`join_flat`). With `M` of order `1e11` reads, the kurtosis is `-2 / M` (`kurtosis_falls`) and the
   squared skewness falls as `1 / M` (`skew_sq_falls`).

## The numbers, under each window

The size against the measured value reads the whole horizon. Beside it are the tilt under the same window, and the
size if the read changed exactly at the meeting scale that the gauge couplings' run reads, `1.3529e16` GeV (Hubble radius
`2.922e4` cells, the holder at three times that).

| window | coefficient | horizon read `S`, radius | `T` whole | `T` of the change | size at the meeting scale | `n_s` |
|---|---|---|---|---|---|---|
| `k = 1/b` | `127.260` | `6.063e10` nats, `1.2514e5` cells | `6.54e15` GeV | `1.132e16` GeV | `4.28e-9` (`ln R +0.712`) | `0.9680` |
| **W-SHARP** | **`133.975`** | **`6.383e10` nats, `1.2840e5` cells** | **`6.45e15` GeV** | **`1.118e16` GeV** | **`4.50e-9` (`+0.763`)** | **`0.9688`** |
| W-ROOT | `141.556` | `6.744e10` nats, `1.3199e5` cells | `6.37e15` GeV | `1.103e16` GeV | `4.76e-9` (`+0.818`) | `0.9696` |

**RANK-JOIN-1's closing bound.** The join closes at the band's edge when `T*` is at or below `6.903e15` GeV and `n*`
is at least `1.24587e5` (`RANK_JOIN1_RESULTS.md`). Under W-SHARP the horizon the size reads, `1.2840e5` frames per
Hubble time at `6.45e15` GeV, lies on the closing side of both edges: `3.1 %` past `n*`'s and `6.5 %` under `T*`'s.

## This supersedes the first frame's holder

`RIPPLES_WRITE_NOTE.md` put the holder at the first frame's horizon, at frame `9`. That bit was written on the first
frame's read axis. After the read changes it lies off the new axis and fades at every read, so it does not reach the
sky, and its holder is not the one the size reads. The thirds rule itself stands: it is what makes the new record
whole three of the tier's frames after the change (step 4). `RIPPLES_SIZE_NOTE.md`, `RIPPLES_SIZE2_NOTE.md` and
`RIPPLES_SIZE3_NOTE.md` stay as the record of the readings tried.

## What it fixes that was not used

- **The tilt and the running.** The holder is one for every tier, so `N = 62.41` and `y` do not move:
  `n_s = 0.9688` under W-SHARP, running `-4.9e-4`.
- **No skewness.** One bit at `q = 1/4` has no third cumulant, and the fourth falls as `-2 / M` with `M` near `9e10`.
- **The tensors.** `r = 4.8e-73` from the first frame's bath. The write is a scalar record and adds none at first order.
- **The temperature of the write.** The new record is whole at `6.45e15` GeV, after a change at `1.118e16` GeV.

## What is owed beside it

The temperature at which the read changes, derived from the walk. It is one number for the ripples' size (campaign
117), and for the join's factor `1.731`, a factor `2.996` in `T*` (campaigns 130 and 136).

## Prior art, read line by line

- **The `1/S` form.** The scalar power as the inverse of the horizon's entropy is the de Sitter form, `A_s = 1 / (eps S)`.
  It combines the slow-roll amplitude `H^2 / (8 pi^2 eps M_red^2)` with the de Sitter entropy `S = pi / (G H^2)` of
  Gibbons and Hawking (Phys. Rev. D 15, 2738 (1977)). Arkani-Hamed, Dubovsky, Nicolis, Trincherini and Villadoro
  ("A Measure of de Sitter Entropy and Eternal Inflation", arXiv:0704.1814; abstract read) bound the horizon's area
  growth per e-fold. A CONVERGENT FINDING in form. `PRIOR_ART.md` holds no row for it, and one is proposed.
- **The horizon's capacity.** The holder `S = pi R^2`, a quarter nat per Planck area, is the entry "Horizon entropy
  `pi N^2` as record capacity": Cohen, Kaplan and Nelson (hep-th/9803132) and the others there. A CLOSE RELATIVE.
- **The tilt.** Row C63: Mukhanov and Chibisov; Starobinsky; Mukhanov; Roest.
- **The thirds.** Rows C5 and C7.
