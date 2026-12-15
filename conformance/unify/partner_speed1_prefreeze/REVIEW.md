# PARTNER-SPEED-1: the one review before freeze (fresh agent, model opus, 2026-12-14)

Reviewed: `PARTNER_SPEED1_STAKE.md` at `f3d83fe2`. Verdict: **REDRAFT** (five blockers, seven faults, four notes). No
number computed at the staked point (a scratch check of the beat's pi-shift at `lambda = 0` and `0.5` only).

BLOCKERS
- B1. The mass: HAND-5 and HAND-6 read on the four-band beat with `m = lambda G / 3` (HAND6_STAKE section 2); tier PL
  and PartnerTrace's `theta = K_b / 2` use the compounded `K_b`. State `m = lambda G / 3` in every partner line
  (`partner_frame` holds for any angle: frame `2 cos omega cos m`); retarget P-BIT.
- B2. G-L2 cannot pass: `0.0885434` is the split walk's (single frame, photino `U_split(l/2)^2`, whole zone, a fit as
  `mu -> 0`); HAND-5 reads its electron by Route R on the beat. `kappa = 4 pi^2 delta` on both sides (3.063 = 4 pi^2
  0.07758; Route R's -0.810 = -4 pi^2 0.0205): the walk and region differ, not the units. Gate the beat line against
  its own derived limits; reproduce K2 on a separate split-walk arm.
- B3. G-SHIFT is underived and fails at its reference: LORENTZ2's T1' needs `tr U(k + pi e_a) = -tr U(k)`, true on the
  single frame (to 1e-15) and false on the beat for all seven pi shifts (residuals 3.2 to 3.9); at `lambda > 0` `cos m`
  does not flip. No selectron loop in light's static response is on the record for any walk (LORENTZ2 section 6 says
  the split-walk polarisation integrals were not run). Replace with a gate with a derived target.
- B4. The photino is not defined on the carrier's photon: HAND-5 uses Route R's photon W (`w_B = 2 asin sqrt(1 - s^2)`,
  `s = Re tr U_beat(l/2) / 2`, phase `w_B / 3` per frame, propagator `1/(4 sin(w_B/6))`, region F). Define the photino
  as photon W's partner, `U_beat(l/2)^2` with the `Z` that makes LORENTZ2's S2 hold against the beat photon, on F;
  gate it with S2 on the beat.
- B5. The readouts are not alike: `delta_f(1)` is Route R (principal value over F plus the origin's `1/(24 pi^2)`, at
  `(kappa, xi, p) = (3, 1.8, 0.8) mu` with HAND-5's projector `Q`); the stake's `A_Y - B_Y` is a whole-zone fit. Read
  `delta_f^Y` by Route R on the same F with the same `Q`, deriving the Yukawa loop's origin constant; define
  `delta_gamma^phi` in HAND-6's form with the scalar cone's own origin constant `C_O^phi`, derived.

FAULTS
- F1. Two degenerate selectrons (one per block; `partner_degenerate` gives `2 cos Phi 1` on the mirror index), a 4x4
  Yukawa vertex, a factor 2 in light's selectron loop: state it, or a factor 2 is choosable after the read.
- F2. The vertex placement relative to `E` (after the full `W(p)` so the carrier's T2 holds); restate T2 and
  `weights_equal` for the 4x4 external `Q` (PartnerLoop proves them for the block-1 partner only).
- F3. The selectron's gauging: time links in LORENTZ2 T1''s pencil with the Krein norm; the charge per unit time on the
  beat (`e^{-3 i phi}` per beat); the spatial link in `K[A] = (1/2)(tr_spin W[A] + h.c.)`, which at `q != 0` is not
  proportional to `1` on the mirror index (PartnerTrace's factorisation fails); a Ward gate and a light-massless gate.
- F4. The infrared gates G-IR(i), (ii) restored on the beat, or shown removed by region F as Route R does.
- F5. P-SEAGULL is zero in the `q^2` coefficient's time channel; P-CONV has no depth cap in HAND-6's fixed grid
  (needs a grid plant like P-Z3); P-BIT moves with B1.
- F6. Bars underived: G-L2's `1e-5` finer than LORENTZ2's precision; G-CONV's `b/10` not an error budget (follow HAND-6:
  each part's error over layouts, the sum at most `b/3`); G-SHIFT's `1e-8`.
- F7. Feasibility: HAND-6's light read was `1.27e9` point calls (`3.15e9` with checks), about 630 card-seconds; region
  F's electron at level 3 is `6.0e7` rule points. Give each line's count, a measured processor rate and wall time, or
  name a GPU tier.

NOTES: `slope_positive` covers the `z`-slope only, no sign for `B` or `A - B`; add the spine step and the scalar cone's
own origin gate; add NOT READ for a red gate and read light's selectron part as an axis mean (HAND6_AMEND4,
HAND5_AMEND3); G-NODE is an instrument check, restated for the 4x4 `Q`.

Is the question settled already? No: nothing in the algebra or the record fixes `d_tot` on the carrier; LORENTZ2's
`lambda = 0` numbers are on a different walk.
