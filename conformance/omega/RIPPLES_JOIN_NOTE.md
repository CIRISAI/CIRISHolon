# RIPPLES-JOIN note: the ripples' size at a change of the read's axis

Campaign 117. Written 2026-12-14 on `omega/ripples-size`, on the research lead's word ("Proceed, land it"), and
restated the same day with what `WriteWhere.lean` proves (`a5ae688c`, on main through #447, 20 theorems).
The algebra is `lean/CIRISHolon/RipplesJoin.lean` (`6818d69d`, committed alone).

**The finding.** A change of the read's axis, from `n` to `n'` with `c = (n . n')^2`, writes a record at every site
of the horizon. Each outcome has spread `(1 - c) / 4`. The size is

**`A_s = (1 - c) 133.975 / S + c^2 A_old`**

- `S` is the nats of the horizon at which the new record is whole.
- `A_old` is the size of any older record. An older record keeps the share `c` along its own axis, so it keeps `c` of
  its shift.

The measured `2.099e-9` picks out one line in the plane of the holder `S` (the epoch of the change) and `c` (the size
of the change). The first frame's record, under the landed rule (`RipplesWrite`, frame `9`), bounds `c` at
`5.96e-3`.

misfits: M-SCREEN-SCOPE-UNSTATED (the prior-art screen is `PRIOR_ART.md` read line by line, stated below), M-HOMOG
(the tiers are an ensemble over offsets, homogeneous as RIPPLES-1 defines it).

## What `WriteWhere.lean` proves, and what this note uses from it

- **No outcome on the axis.** At width zero a unit state's outcome is certain exactly when it lies along the read's
  axis (`spread_zero_iff`). A still read on states along its axis writes nothing (`still_read_writes_nothing`).
- **The spread at a change.** `taken n v = (1 - n . v) / 2` and `spread = taken (1 - taken)`. A site holding the old
  axis, read on the new one, has spread `(1 - c) / 4` (`RipplesJoin.spread_at_change`). It is `1/4` only for a change to
  an orthogonal axis, and `0` for no change.
- **An older record keeps the share `c`.** After `m` reads of width `e` on the new axis, the share of the old record
  along its own axis is `c + e^m (1 - c)` (`record_share`), and `c` from the first read on at width zero
  (`record_share_zero_width`). It vanishes only for `c = 0`. It is whole for `c = 1` (`record_whole_at_c_one`), and not
  whole for `c < 1` (`record_not_whole`). The share is the record's component along its axis, an amplitude: its shift
  is `c` times its own, and its variance `c^2` times its own (`RipplesJoin.old_share_variance`).
- **Every site changes.** With `c < 1` and `e ≠ 1`, the change moves every site of the holder that holds a nonzero
  amplitude (`every_site_changes`). The read is taken at every site, so every bit of the holder is a read:
  `M = S / ln 2`.
- **The travel between reads is not in the file** (its own header). This note uses reads only.

## The spine, read

- **The read writes off its axis.** Hypotheses: unit axes `n`, `n'`, width `e`; constructed: the record written
  before the change and the change itself.
  witness: spread_zero_iff
  witness: record_share_zero_width
  witness: every_site_changes
- **The write in thirds.** The new record is whole one beat of its tier after the change, three of the tier's frames.
  Hypothesis: a tier of frames `3^j`; constructed: the tier whose frame is the change's Hubble time.
  witness: tier_beat
- **The size's algebra.** The hypotheses are named on each theorem: `hM`, every site reads; `hu`, one bit's share
  `ln 2 / (2 S)`; `hq`, the spread at the change; `hshare`, an older record's shift at the share `c`; `hcap`, a quarter
  nat per Planck area; `hy`, `64.02 <= y <= 64.05`.
  witness: join_size
  witness: old_share_variance
  witness: join_coeff_window
  witness: holder_three
  witness: join_flat

## The derivation, in plain steps

1. **The change writes at every site.** A change of axis with `c < 1` moves every site, and each site's outcome has
   spread `q = (1 - c) / 4`.
2. **The size of the new record.** With `M = S / ln 2` reads of shift `ln 2 / (2 S)`, the size is
   `(1 - c) (1/4) ln 2 (y / ln 3)^2 / (4 ln 3 S)` (`join_size`). The coefficient is `133.975` at `y = 64.036`, inside
   `(133.5, 134.5)` (`join_coeff_window`).
3. **Where it is whole.** Built in thirds, the new record is whole one beat of its tier after the change. If the
   change's tier has the change's Hubble time as its frame, that is three times the time, three times the radius and
   nine times the capacity (`holder_three`). The table gives both, with and without the nine.
4. **What older records add.** An older record keeps the share `c` along its axis, so it adds `c^2 A_old`
   (`old_share_variance`).
5. **The ladder stays flat.** The holder is one for every tier (`join_flat`), so the tilt stands. With `M` near
   `1e11`, the kurtosis is `(1 - 6q) / (M q)` (`kurtosis_falls`).

## The size as a function of `S` and `c`

The line the measured `2.099e-9` picks out, without the older records' term: `1 - c = 2.099e-9 S / C`, with `C` the
coefficient of the window. At `c = 0` it reads `S` alone. The record's own points on the line:

- the meeting scale the gauge couplings' run reads, `1.3529e16` GeV with partners (`g* = 228.75`, Hubble radius
  `2.922e4` cells), as the holder itself and with the thirds' nine;
- RANK-JOIN-1's closing bound, `n* >= 1.24587e5` Planck times a Hubble time (`T* <= 6.903e15` GeV), a horizon of
  `1.24587e5` Planck lengths, as the holder, and with the nine.

| window | `C` | `S` at `c = 0` | `c` asked at `M*` | `c` asked at `M*` with the nine | `c` asked at RANK-JOIN-1's bound | with the nine |
|---|---|---|---|---|---|---|
| `k = 1/b` (`n_s = 0.9680`) | `127.260` | `6.063e10` | `0.946` | `0.509` | `0.196` | no `c` in `[0, 1]`: `A_s` at most `2.90e-10` |
| W-SHARP (`n_s = 0.9688`) | `133.975` | `6.383e10` | `0.948` | `0.534` | `0.236` | no `c`: at most `3.05e-10` |
| W-ROOT (`n_s = 0.9696`) | `141.556` | `6.744e10` | `0.951` | `0.559` | `0.277` | no `c`: at most `3.23e-10` |

The holders are: `S(M*) = 3.305e9` nats, `9 S(M*) = 2.975e10`, `S` at RANK-JOIN-1's bound `4.876e10`, and nine times
that `4.389e11`. At `c = 0` the horizon read is `1.2514e5`, `1.2840e5` and `1.3199e5` cells under the three windows
(`T = 6.54e15`, `6.45e15` and `6.37e15` GeV with partners). A change whose new record is whole there happened three of
the tier's frames earlier, at `1.132e16`, `1.118e16` and `1.103e16` GeV.

**Corrected 2026-12-14:** the RANK-JOIN-1 rows used `n* = 1.24587e5` as frames of `1.110` Planck lengths; it is in
Planck times a Hubble time, so the holder at the bound is `4.876e10` nats (not `6.009e10`) and the `c` it asks is
`0.196`, `0.236`, `0.277` (not `0.0089`, `0.059`, `0.109`).

## What the first frame's record contributes

Under the landed rule (`RipplesWrite`, frame `9`), the first frame's record has size `A_old = 5.903e-5`. Kept at the
share `c` after the change, it adds `c^2 x 5.903e-5`. The record's first frame is a hot bath (FIRST-HEAT-3), whose
state does not lie along its read, so the first frame's outcomes are written: `spread_zero_iff` holds only for a unit
state on the axis. The measured size then bounds the change: **`c <= sqrt(2.099e-9 / 5.903e-5) = 5.96e-3`**. That is a
change to an axis within `0.077` of orthogonal in `n . n'`. On the line above, only `c` near zero stays under the
bound. There the holder is the one read at `c = 0`, `6.383e10` nats under W-SHARP. The points with `c` of `0.2` to
`0.95` add `2e-6` to `5e-5` from the first frame's record.

## What the law fixes that was not used

- **The tilt and the running.** The holder is one for every tier, so `N = 62.41` stands: `n_s = 0.9688` under
  W-SHARP, running `-4.9e-4`.
- **The skewness.** The third cumulant is `q (1 - 2 taken)` per read. Squared and standardized it falls as `1 / M`
  (`skew_sq_falls`), with `M` near `1e11`.
- **The tensors.** `r = 4.8e-73` from the first frame. The write is a scalar record and adds none at first order.

## What is owed

The epoch and the angle of the change of read, derived from the walk: `S` and `c` (campaigns 117, 130, 131). The
measured size asks a point on the line above with `c <= 5.96e-3`.

## Prior art, read line by line

- **The `1/S` form.** The scalar power as the inverse of the horizon's entropy is the de Sitter form,
  `A_s = 1 / (eps S)`. It combines the slow-roll amplitude with the de Sitter entropy of Gibbons and Hawking (Phys.
  Rev. D 15, 2738 (1977)). Arkani-Hamed, Dubovsky, Nicolis, Trincherini and Villadoro ("A Measure of de Sitter Entropy
  and Eternal Inflation", arXiv:0704.1814; abstract read) bound the horizon's area growth per e-fold. A CONVERGENT
  FINDING in form. `PRIOR_ART.md` holds no row for it, and one is proposed.
- **The horizon's capacity.** The entry "Horizon entropy `pi N^2` as record capacity" (Cohen, Kaplan and Nelson,
  hep-th/9803132, and the others there). A CLOSE RELATIVE.
- **The tilt.** Row C63. **The thirds.** Rows C5 and C7.
