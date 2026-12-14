# PLACE-MOVE-1 stake: the adversarial review of the draft at c2ec25a4

A fresh reviewer (Opus), 2026-12-14. Numerical checks were pure algebra, or the six-level form at `eps = 0.011, 0.03,
0.05`; the only numbers at the staked strengths are the stake's own Fejér arithmetic, recomputed. Its text, as returned.

**Verdict: FIX THEN FREEZE.** Two gates are red as written: G-ROW3 cannot pass on this instrument, and G-LINE fails at
`2 X_0` because of phase wrapping. The forecast algebra is right. Everything else is a single pass of fixes.

1. **BLOCKER: G-ROW3 compares two different reads.** Row (iii) gives class-0 rates `[0.1143248876, 0.1162401405]`, varying
   by mode (`ONE_READ1_RESULTS_LANE_R.md:84`). BRO3's instrument at `eps = 0`, `h = 2/512` reads `1.194707e-1` on all
   1,296 modes (G-ZERO(i), `BREAK_RANK_ONE3_RESULTS.md`). Same V-C, same box, same channel, same `h`, different numbers.
   Row (iii) came through lane R's session path (73,882 `sxr_read` calls per session); BRO3 asks `B` requests on AS1's
   schedule `sigma_b = 27 b mod L` (`br3ref.rs emit`, `as1_tokens`). Also, `tier_R.json` keeps only `{lo, hi, alone}` per
   class (`rows/"C131 iii 0"`), with no per-mode series to match bit for bit. And BRO3's referee has no plane-speed
   argument, so `d = 2` cannot be asked. **Fix:** replace G-ROW3 with BRO3's G-ZERO(i) at `eps = 0` through the new
   class-weight path, `(1.194707e-1, <= z_R, <= z_R)` on 1,296 modes, and state in section 2 that the read is BRO3's, on
   AS1's schedule. Keep the row (iii) wording only if the stake shows row (iii) at `d = 0` is the same token schedule as
   AS1; the two rates say it is not.
2. **BLOCKER: G-LINE is red at `2 X_0` on the 54 modes.** `six()` takes `de[j] = -atan2(lam_j lam_0*)`, wrapped into
   `(-pi, pi]`, and sets `D = de[5]/5`. At `2 X_0`, `6 pi eps = 0.8056` a beat, so `5 D = 4.03 > pi`: `de[4]` and `de[5]`
   wrap, the six phases are not on a line, and `|D| / (2 pi eps)` reads about `1.68`, not `3`. The gate goes red and the
   strength is NOT-READ for an instrument reason. At `X_0` (`5 D = 2.01`) and `X_0 / 2` it holds. **Fix:** build the
   phases in G-LINE from successive differences, each wrapped, and test the line modulo `2 pi`. State the same for
   P-THREE at `eps = 1` and `1 + 1e-3`, where the phases sit near multiples of `2 pi`.
3. **MAJOR: section 6 equates `c_m` with RipplesJoin's `c` without a derivation.** RipplesJoin's `c = (n . n')^2` is the
   squared overlap of two read axes; here `c_m = w_0(t_m)` is a weight on two sector vectors. "It is the change the
   ripples' size asks for (`c = 0`), made by the walk" identifies the two, and nothing on the record does. At whole beats
   the paper value is `9.39e-4`, not `0`. The note also does not single out `c = 0`: it picks a line in `(S, c)` and bounds
   `c <= 5.96e-3` from the first frame's record. **Fix:** print `c_m` against the note's bound `5.96e-3` as a comparison,
   and name the identification of the old class's share with `(n . n')^2` as owed (117 or 131), or derive it.
4. **MAJOR: G-STILL's `R(t)` has no definition the referee can compute independently.** "The read's own loss ... from the
   read alone" names nothing new at `eps = 0`: there the run is the read alone, so the gate is circular and fails only on
   bits. **Fix:** `R(t) = 1 - w_0^ref(t; eps = 0)`, the referee's own series at `eps = 0` on the same mode. G-STILL becomes:
   at `eps = 0` the kernel equals the referee within `z_W`; at the staked strengths, on the 864 unsplit modes,
   `|w_0(t; eps) - w_0^ref(t; 0)| <= z_W`; at `eps = 1`, the same on all modes. P-THREE at `eps = 1 + 1e-3` then fails from
   beat 1 (the drop there is about `1e-4`, far above `z_W`).
5. **SHOULD-FIX: the start is the sector vector, not "the class vector".** AS1's class vector is
   `psi_0 = (B_0 + B_3)/sqrt 2`, on copies 0, 2 and 4; `B_0` is the sector the read touches. Without the read it makes no
   difference: `F(x) + F(x - pi) = sin^2(3x) / (9 sin^2 x)` exactly, which is `w_0` from either start; that closed form
   makes the zero at `pi/3` plain. With the read the two starts differ by about `1e-5` in `c`. **Fix:** call `B_0` "the
   read's sector vector", or start from `psi_0` and cite `class_is_two_sectors`.
6. **SHOULD-FIX: the 54 modes' whole-beat forecast is wrong.** "A third of each" holds only between beats. The view as
   defined gives `X_0/2`: `t_m = 5` (15 frames), `c = 2.25e-3`; `X_0`: `t_m = 3` (9 frames), `c = 2.75e-2`; `2 X_0`:
   `t_m = 1` (3 frames), `c = 9.39e-2`, where the phase steps `0.81` rad a beat and the minimum is barely resolved. The
   largest `c_m` reported will come from these modes. **Fix:** print these per strength, make "the `n`" of MOVE-AT-n and
   of sections 5 and 6 the median over the 378 modes by name, and report the 54 beside it, deciding nothing.
7. **SHOULD-FIX: P-HAND contradicts the view's definition.** The view starts at `t >= 1`, so it cannot "read `c = 0` at
   `t = 0`". G-STILL failing at `t = 0` by `1 - z_W` is right. **Fix:** keep only the G-STILL failure, or add a `t = 0`
   print that decides nothing.
8. **SHOULD-FIX: section 5's `n_ask` changes quantities and units without saying so.** Dividing `1.2840e5` by 3 for the
   change's Hubble radius reads `holder_three` faithfully; the `1.2840e5` is in cells of `1.110` Planck lengths (recovered
   as `sqrt(6.383e10/pi)/1.110`). `n_ask = 4.280e4` and `eps_ask = 1/(2 n_ask) = 1.168e-5` are right as arithmetic. Two
   problems: `cone_frames` ("n frames reach n cells") is a light cone, and equating it with the Hubble radius takes the age
   as the Hubble time, where in the radiation era the age is `1/(2H)`, half of it; and `n` is the move's duration from the
   turn's start, while `n_ask` is an epoch from the first frame, so the comparison assumes the turn starts at the first
   frame. `7734ab4f` (on `land/ripples-join-units`, not under the stake's branch) corrects exactly this kind of unit
   mix-up for RANK-JOIN-1; its `c = 0` row is unchanged. **Fix:** cite the note at `7734ab4f`, state both assumptions
   (age as the Hubble time; turn starting at the first frame), and print the factor-2 alternative `2.14e4` beside it.
9. **SHOULD-FIX: G-LINE's bars are set by hand.** `1e-12` and `1e-9` are not derived, and the house rule is that
   tolerances are derived. **Fix:** derive them from rounding (for example `n u` over the phase count, with BRO3's seen
   `2.5e-15` and `2.11e-14` as the scale) and cite where they come from.
10. **NOTE: the law line has no power at beat resolution.** If G-LINE is green, every one of the 378 modes has exactly
    `|D| = 2 pi eps`, so the form gives `t_m = 16, 8, 4` (`n = 48, 24, 12`), each landing on `|D| t = 1.0742`: `nu = -1`
    exactly, with zero spread. **Fix:** say so; the run then reads the instrument and the read's correction, not the law.
11. **NOTE: the read is immaterial over 4 to 16 beats.** In the six-level form with `Gamma = 4.67e-4` a beat, at
    `eps = 0.011, 0.03, 0.05`, `t_m` is unchanged and `c_m` moves by `1e-5` to `2e-5`. The stake's "shifts these by that
    order" is right in size. `|D| = 2 pi eps` agrees with amendment 2's text, and `t* = 1/(6 eps)` follows.
12. **NOTE: checked and found sound.**
    - Mapping: sector `s` is the sites with `n1 + n2 + n3 = s mod 6` (`br3ref.rs` header); class `l = {s, s+3}`; under the
      sector convention, `<B_s|psi(t)>` gives `F(D t - 2 pi s/6)` exactly, so weight goes to sector 1 (class 1) for `D > 0`
      and to sector 5 (class 2) for `D < 0`.
    - Frames: `n = 3 t` is right for reads at whole beats.
    - Outcomes: exactly one branch per strength.
    - P-THREE: at `eps = 1 + 1e-3`, `w_0(64) = 0.633` on the 378 modes, as staked. A six-half-cell hop keeps the sector, so
      `eps = 1` moves nothing by `step_three_keeps_class`; that rests on the theorem, not on `|D| = 2 pi eps` staying
      linear up to `eps = 1`.
    - P-BITS and P-LINE fail as stated; BRO3's P2 has the same design and failed 96 of 96.
    - Contract: today `emit` returns the series only for the start and the sector weights only at the end, so the
      class-weight contract is needed.
    - Wording: no hedge words or banned words found. In section 5, "The walk would need" can read "the walk moves the
      place ... at".
