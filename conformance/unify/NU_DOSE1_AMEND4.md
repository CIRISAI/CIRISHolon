# NU-DOSE-1 amendment 4 (2026-12-14): the read at its derived strength, and the crossover

Committed alone, after the results (`NU_DOSE1_RESULTS.md`, dd1ea3a6) and before any read below.

**What was seen.** Everything in `NU_DOSE1_RESULTS.md`: M3 DOSE-WITH at `h = 2/512` (`Delta_3 = -8.442e-11`), and
`Delta_3 = +1.771e-11`, `+8.957e-12` at `h/2`, `h/4`; C1 `Delta_1 = +4.187e-5` at `h`; D FLAT; amendment 3's `F(512)` values.
No read at any other strength.

**The strength on the record.** The record's read has a width `e` and a turn; `h = 2/512` is the width's setting on floors 4
and 5 (`HAND5_NOTE.md`, "The read's strength from the walk": "each a setting of the model where it is used"). The width is
derived: the read writes one bit whole into its cell (holonomics, ruled 2026-12-13), so its two records are orthogonal and
`e = 0` (`ReadWidth.record_overlap`, `one_bit_iff`, `quarter_turn`, `weights_half`). Channel A on the plane is the mixture
`(1 - 2p) rho + 2p s_n rho s_n`, the dilation's Kraus weights `(1 + e)/2`, `(1 - e)/2` with `e = 1 - 4p = 2 e^-h - 1`; it is the
width-zero read at strength `lambda = 1 - e = 2 (1 - e^-h)`, the `lambda` of `ReadLeak.lean` and `CompoundKeep.lean` (full
strength `1` is the width-zero read). So: `h = 2/512` is `lambda = 0.0077972`, `e = 0.99220`; HAND-6's one-price strength
`lambda* = 0.946455` is `h = -ln (1 - lambda*/2) = 0.640986`; the derived read, `lambda = 1`, `e = 0`, is `h = ln 2 = 0.693147`.

**Added line, M3-ONE (staked here, before its read).** M3's branches, unchanged, read at the derived strength
`h1 = ln 2`: DOSE-WITH `Delta_3(h1) < -2 z_G(h1)`; DOSE-AGAINST `Delta_3(h1) > 2 z_G(h1)`; TIE otherwise. `z_G(h1) =
1.9243 n eps / F_min`, `F_min` the smaller of the two members' least `F` over frames 64 to 512 (the same derivation as the
stake's bar; G-RANGE's `0.5` is replaced by the series' own floor at this strength, and the read is refused if
`F_min < 0.25`). C1 is printed beside at `h1`.

**Beside, printed, not branched.** `Delta_3` and `Delta_1` at `h_j = (2/512) 2^(-j/8)`, `j = 0 .. 8` (from `h` down to `h/2`),
the crossover of `Delta_3` by linear interpolation in `h` between the two neighbours of opposite sign, and the margin
`h / h_cross`; the same at `lambda* = 0.946455` (`h = 0.640986`). The reads at `j = 0` and `j = 8` replay the results' `h` and
`h/2` and must equal them bit for bit (a replay gate; a difference stops the amendment's reads).

Gates and plants as in the stake, rerun first. Nothing else changes.
