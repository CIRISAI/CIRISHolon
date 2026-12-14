# RIPPLES-SIZE-1 stake: the tiers' records are written at the frame the matter record is written

Campaign 117. Drafted 2026-12-14 on `omega/first-frame-ripples`, for its one blind review; committed alone before any
instrument line of it is built or any read of it is taken. **Status: draft, not frozen, see the review**
(`ripples_size1_prefreeze/REVIEW.md`). No read is taken. The candidate is the research lead session's;
the numbers it has already seen by hand are written below as seen.

misfits: M-RETRODICTION-AS-PREDICTION (line A's number was seen before this text; it is staked as seen, and only
line B is unseen), M-SCREEN-SCOPE-UNSTATED (the look-elsewhere count below is the screen of tries, listed whole),
M-PLANT-OBS and M-PLANT-SECTOR (every gate has a plant with its sector and its move stated).

## The question

The tilt of the ripples is derived (`FIRST_RIPPLES_NOTE.md`): under the whole on the ladder, a tier-`j` block's shift is
`j u` and `n_s = 0.9688` under W-SHARP. The size is owed: at `q = 1/4`, `A_s = (y / ln 3)^2 q u^2 / ln 3` with
`y = ln K1 + mu`, and the record's clock law gives `u = 1 / n_H`, `n_H` the frames per Hubble time at the frame the
tier's record is written. The survey found no epoch on the record that gives the measured `A_s`; it asks
`n_H = 6.0e5` (`SURVEY_RIPPLES.md`; the lead's message of 2026-12-14).

**The hypothesis, in one sentence.** The tiers' records are written at the frame the matter record is written: the
frame after which the matter excess is no longer erased.

## The spine, read

- **Step 5.** The excess is made only while the read changes, and it is kept once it stops being washed out.
  Hypotheses: a read that keeps the count and the empty state; constructed: the record's two-sector walk, as
  FIRST-HEAT-3's A2 builds it on lane W.
  witness: step5_no_change_no_matter
- **The cone over many frames.** A tier's record can be written only inside its closed cone.
  witness: cone_frames
- **The whole on the ladder.** A tier-`j` block's variance is `j^2 u^2 q`; the closed group keeps its record at every
  beat. Hypotheses: a unit read axis off `z`; constructed: the group of `ClosedGroup`.
  witness: wholeOnLadder_variance
  witness: group_record_every_beat
- **The window.** The pivot's count of scales with W-SHARP's centroid, `y = 64.036`.
  witness: window_ns

## The definitions, fixed before any read

- **The size law: the clock.** One read lags its block by one frame, so `u = H t_frame = 1 / n_H` (RIPPLES-2 line A,
  P-CLOCK, `zeta = 1 / (2n)` at frame `n` with `n_H = 2n` in the radiation era; gated there by G-A1). The horizon's
  count, `1 / S` with `S = pi (n_H a)^2` nats, is the same law times `4 / (pi a^2) = 1.0333`; it is printed beside
  and decides nothing.
- **The pivot's count of tiers.** `j* = y / ln 3 = 58.288`, `y = ln K1 + mu = 62.4108 + 1.6255 = 64.036`: `ln K1` the
  count of scales from the first frame's cell to the pivot at the cell's own length `a = 1.11007`, `mu` W-SHARP's
  centroid in `ln x` (referee `w_sharp_centroid_in_ln_x`; `RipplesTilt.window_ns`).
- **`q = 1/4`**: one bit written whole (`ReadWidth.weights_half`; `RipplesTilt.no_skew`).
- **`n*`**: the frames per Hubble time at the matter origin, `z = M/T = 1`, at the measured horizon: `n* = 4.29e4`
  frames (`4.76e4` Planck times over `a`; `OBJECT.md`, "The frame's own walk", item 2; `N n* = 4.883e65` in Planck
  units). In the radiation era `n_H` goes as `1 / H`, as `T^-2`, as `z^2`: **`n_H(z) = n* z^2`**.
- **The predicted size and the ratio.** `A(z_w) = j*^2 q / (ln 3 n_H(z_w)^2)`; `R = A(z_w) / A_s`, with
  `A_s = 2.099e-9` (Planck 2018 VI, `ln(1e10 A_s) = 3.044 +- 0.014`).
- **Line A's write frame: `z_B`, the root of Eq. (59) of Buchmüller, Di Bari and Plümacher** (hep-ph/0401240),
  `(K/4) z_B^3 exp(-z_B) (1 + sqrt(pi z_B / 2)) = z_B - 1`, at the walk's own decay parameter at the cell,
  `K = 2.8641865924810377` (DL2-WASH-1's regime: `F_susy = 2`, `g* = 228.75`; `z_B` does not depend on either). The
  instrument is DL2-WASH-1's builder (`rates_on`, which computes `z_B` once, branch `omega/dl2-wash1-run`), read once;
  the referee is a bisection on the closed equation.
- **Line B's write frame: `z_99`, the walk's own.** On the record's two-sector walk at the cell (lane W, FIRST-HEAT-3's
  A2 builder, the thermal start at `Z0`): the smallest `z` after which the excess stays within `1 %` of its final value
  at every later grid point of the walk. The per-`z` excess print is bound to lane W by an amendment to
  `SPEC_S1X_AMEND8`, committed alone before the read; kernel and referee bit for bit, as A2 was.

## The bar, derived

`ln R` carries three errors. The measured size: `0.014`. `n*`, through `N n* = 4.883e65` and the measured horizon `N`
from `Lambda = 3 / N^2`: `Lambda` goes as `Omega_Lambda H_0^2`, Planck 2018's `0.6847 +- 0.0073` and `67.36 +- 0.54`
give `1.93 %`, so `N` and `n*` carry `0.96 %`, and `R`, as `n*^-2`, `1.93 %`. `z_w`: the root of a closed equation at a
derived `K`, `0`. `y`: `ln K1` from `T_0` (`2e-4`) and `mu` from the referee (`1e-4`), below `1e-5` in `ln R`. So
**`sigma(ln R) = sqrt(0.014^2 + 0.0193^2) = 0.0238`**, and the edges are:

- `|ln R| <= 2 sigma = 0.0475`: the size met;
- `0.0475 < |ln R| <= ln 2 = 0.693`: the size within a factor of two;
- `|ln R| > ln 2`: the size missed by more than a factor of two.

## The look-elsewhere count

Before this stake the size was tried as six laws (the clock; the horizon's count in nats, bits and words of four
bits; the count of cells; the clock with a word as four reads) at five epochs (`n_H = 2.30e4`, `4.29e4`, `5.01e4`,
`1.519e4`, `1.1e4`): thirty tries, none within a factor of `14` (`SURVEY_RIPPLES.md`; the message of 2026-12-14).
This stake is the thirty-first, and the first at an epoch other than `z = 1`. The tries span `ln A` over `6.6`;
thirty-one tries spread over that span land one within `+- 0.0475` of the truth with a chance near `0.45`, and within
`+- 0.21` with an expected count near `2`. So a factor-of-two branch is what chance gives, and only the met branch of
line B, unseen, weighs.

## Gates, each with a plant

- **G-ZB** (line A): the instrument's `z_B` at `K = 2.8641865924810377` equals the referee's root `3.96122` to `1e-5`
  (bisection to `1e-12`). *Plant:* `(K/2)` in place of `(K/4)`; sector: the root, nonzero in every `K`; it moves the
  root to `5.23414`. The plant FAILS if G-ZB stays green.
- **G-NSTAR**: `n* = 4.883e65 / 1.026e61 / 1.11007 = 4.29e4` to the printed figures. *Plant:* `a = 1` in place of
  `1.11007` (`n*` in Planck times, `4.76e4`); sector: every `n_H`, nonzero; it moves `R` to `0.660`. The plant FAILS if
  G-NSTAR stays green.
- **G-MU**: the referee's `mu = 1.6255` to `1e-4` (test `w_sharp_centroid_in_ln_x`, green at `ab404951`). *Plant:*
  W-ROOT's `mu = 2 psi(6) = 3.4122`; sector: `y`, nonzero; it moves `R` to `0.859`. The plant FAILS if G-MU stays green.
- **G-Z99** (line B): the per-`z` excess at `Z0` and at the last grid point equals A2's printed start and final value
  at the cell (`+1.2540024e-3` at `Z0`; the final `7.0046e-6` net of `1.0424e-3`, `FIRST_HEAT3_CELL_RESULTS.md`) in every
  printed figure, kernel and referee bit for bit. *Plant:* the per-`z` print shifted by one grid point; sector: every
  `z` after `Z0`, nonzero; `z_99` moves by one grid step. The plant FAILS if G-Z99 stays green.

## The lines and their branches (exactly one fires on each line)

**Line A: `z_w = z_B`.**

| branch | fires when | states | owes |
|---|---|---|---|
| A-MET | `|ln R| <= 0.0475` | the size, from the frame the matter record is written | its review as a derivation |
| A-NEAR | `0.0475 < |ln R| <= 0.693` | the write frame named, the size within a factor of two, `R` printed with its sign | the factor between the clock law and the read at `z_B` |
| A-FAR | `|ln R| > 0.693` | the matter record's frame does not write the tiers | another write frame |

**Line B: `z_w = z_99`.** The same three branches, B-MET, B-NEAR and B-FAR, on the same edges.

No branch moves the fair table's row by itself; a met branch goes to the research lead as a finding.

## Seen when this was written

By hand, in the lead session and in this draft (node arithmetic on the record's numbers):
- the root of Eq. (59): `z_B = 3.96122` at `K = 2.8641865924810377` (DL2-WASH-1 prints `3.96109` at `K = 2.864`);
- `n_H(z_B) = 4.29e4 x 3.96122^2 = 6.7316e5`;
- `A(z_B) = 1.7062e-9`, **`R = 0.8129`, `ln R = -0.2072`: line A's branch A-NEAR** under the bar above;
- at `k = 1/b` (`j* = 56.809`, the lead session's figure) `R = 0.772`; the horizon's count gives `R = 0.840`;
- `R = 1` asks `z_w = 3.7613`, and the met band is `3.717 <= z_w <= 3.806`;
- with Eq. (62)'s `z_B = 2.86`, `R = 2.99`; at `z = 1`, `R = 200`;
- the plants' moves: `5.23414`, `R = 0.660`, `R = 0.859`.

Line B's `z_99` has not been computed by anyone.

## Order of work

1. One blind review of this text; fixes in one pass; freeze.
2. The amendment that binds the per-`z` excess print to lane W, committed alone.
3. Gates and plants; line A's read on DL2-WASH-1's builder; line B's on lane W; the raw prints committed alone before
   the host reads them.
4. Results: every branch that fired, with its numbers.
