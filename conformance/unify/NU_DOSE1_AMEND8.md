# NU-DOSE-1 amendment 8 (2026-12-15): the frame's read at a third of the bit, `lambda = 1/3`, staked

Committed alone, before any read below. (The lead's brief calls this amendment 7; amendment 7 is already committed and
read, so this is amendment 8.) Instrument as on this branch (`nu_dose1_run/nudose1.mjs`, kernel fork as amendment 5).

**The derivation it reads.**
1. NU-DOSE-1's moving read acts once a frame (`NU_DOSE1_STAKE.md`, line 50: "Once a frame, read").
2. The write rule in thirds, ruled derived 2026-12-14: one frame writes a third of the bit and its beat makes it whole
   (`RipplesWrite.thirds_make_beat`; `StraightLine.step3_thirds`).
3. Amendment 4 gave each frame's read the whole bit, `lambda = 1`. By step 2 a frame's read writes a third of it. The
   read's strength is `lambda = 1 - e`, `e` the overlap of its two records (`ReadWidth.record_overlap`), and twice its
   marked Kraus weight (`NuShareStrength.strength_is_twice_marked`); both measures are linear in `lambda`, so a third of the
   whole bit's overlap change or of its marked weight is `lambda = 1/3`, `h = ln (6/5) = 0.1823216`. The turn measure (a
   third of the quarter turn, `theta = pi/12`) gives `lambda = 1 - sqrt 3 / 2 = 0.1339746`, `h = 0.0693365`; printed beside.
4. `1/3` lies inside the window `0.0056998` to `0.6242268` (amendments 4 and 5).

**What was seen.** All of `NU_DOSE1_RESULTS.md`, `_A4.md`, `_A5.md` and `_A7.md`. At `lambda = 1/3` amendment 7 read
`Delta_3 = -5.579014276e-6`, WITH, bar `9.6389e-14`, `F_min 0.567406`; `Delta_1 = +4.879303908e-4`. At `3/16`:
`-3.119764315e-6` WITH; at `1/2`: `-3.447455443e-6` WITH. No read at `lambda = 0.1339746`. Amendment 6 closed unread.

**The staked line, M3-THIRD (exactly one branch fires), at `h = Math.log(6/5)`.** The bar and classes are amendment 5's
point bar: `2 z_G = 2 x 1.9243 n eps / F_min`, `n = 64`, `eps = 2^-52`, `F_min` the smaller of the third orbit's two
members' least `F` over frames 1 to 512.
- **NOT-READ:** a gate red, the replay (`Delta_3` at `h = 2/512` and `h/2` within `5e-17` of the record's) differing,
  `F_min < 0.25`, a host digest differing from `HOST_SHA256`, or the two reads below differing in a byte.
- **WITH:** none of those, and `Delta_3 < -2 z_G`: the third pattern with the read; `s = 1`; `NuOrder.with_table`.
- **AGAINST:** none of those, and `Delta_3 > 2 z_G`.
- **TIE:** none of those, and `|Delta_3| <= 2 z_G`.

**Read twice.** The stage is run as two scheduler jobs, in order; their outputs must be equal byte for byte (the
scheduler's own lines removed). C1 beside with its own bar. Beside, deciding nothing: `lambda = 3/16`
(`Math.log(32/29)`), `1/2` (`Math.log(4/3)`) and the turn measure's `1 - sqrt 3 / 2` (`-Math.log(0.5 + Math.sqrt(3)/4)`).

**Forecast (written before the read; counts zero).** WITH, as amendment 7 read at the same strength: the read is its
replay on the staked line.

**Gates first.** The stake's seven gates rerun in order, each green with its plant convicted.

Nothing else changes.
