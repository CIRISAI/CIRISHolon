# HAND-8: light and the electron at full strength under each form that maps the read's leak to a mass

Draft 2026-12-14 (9604edba), revised after one adversarial review (`hand8_prefreeze/REVIEW.md`: FIX THEN FREEZE;
1 blocker, 2 majors, 3 should-fix, 3 notes); every item is answered and applied in one pass
(`hand8_prefreeze/REVIEW_RESPONSE.md`). FROZEN 2026-12-14 at 1f8173c6 on the lead's word, under the research lead's
standing direction. No code for this stake exists. Campaigns 44 and 100b, the first owed edge of
`STEELMAN.md` ("the hand"). Records will be `conformance/unify/hand8_runs/`. `HAND6_STAKE.md` with amendments 1 to 5
and `HAND5_STAKE.md` with amendments 1 to 3 are used by reference where named; every clause of theirs not changed here
stands as frozen.

## 0. The spine and the record, read first

- `CIRISHolon.ReadLeak.hop_keep`: a hop of half-angle `θ` followed by a width-zero read along the spin's own direction
  keeps `1 - (1 - s^2) sin^2 θ`. `colour_leak`: on the colour axis a hop leaks `p_s = (1 - cos (w_s k_a)) / 3`.
  `beat_leak`: the leaks of the beat's fifteen hops sum to `G (k) / 3`.
- `CIRISHolon.ReadWidth.one_bit_iff`: the read writes one bit exactly when its width is zero; the holonomics ruling
  (a record is written whole into its cell) gives width zero.
- `CIRISHolon.ReadLaw.law_is_subs`, `law_zero_iff`: `G` is the sum of the hops' turns; zero at the origin only.
- `CIRISHolon.Contact.beat_contracts`, `kept_iff`: a beat, a turn and then a read, never lengthens a vector; a thing is
  kept exactly when its turn is whole revolutions.
- `CIRISHolon.LinkRead.turnOp_dress`, `dress_pow`, `turn_is_gturn`: a link enters a hop's turn as it enters the hop;
  a power of a hop takes the link on each of its segments.
- `CIRISHolon.NoLogAtOne.orbitM_eq`, `closing_cases`, `mix_scalar_iff`; `CIRISHolon.MirrorCarrier.node_carrier`,
  `CIRISHolon.WilsonRead.gap_iff`: at a node the carrier is `s · mix (m)`, gapped exactly when `sin m ≠ 0`.
- `CIRISHolon.ConeCount.origin_cancels`: the origin's logarithm is zero.
- The record (HAND-5 section 7, `HAND5_NOTE.md`): `m = G / 3` is one of three forms that map a leak `K` to a mass,
  `μ = K`, `sin^2 μ = K`, `Γ = -ln (1 - K)`; which form is the walk's is owed (campaign 100b). HAND-6 read `μ = K` at
  `λ = 1`: `d = +0.0127773`, LIGHT-SLOWER, and one speed at `λ* = 0.946455` on its ladder.
- What this stake reads that no theorem fixes: light's price and the electron's on the carrier with the mass of each
  form, at the form's full strength.

**What has been seen before this draft:** section 7.

## 1. The question

For each form that maps the read's leak to a mass, at its full strength: do light and the electron have one one-loop
price on the four-band carrier?

## 2. The forms, settled before any read

**The leak where `K > 1`.** `K = G / 3` exceeds `1` on `98.72 %` of the zone (a `96^3` grid); `G / 3` is a sum of
fifteen per-hop leaks, each at most `2/3`. The record's read is taken after each hop (HAND-5 section 7). By `hop_keep`
the hop keeps `1 - p_s` and the read leaves the spin on the colour axis, so the next hop leaks from `s^2 = 1/3` again:
over the beat the read keeps `Π_s (1 - p_s)` (at a mode the factors are numbers, and their order does not enter). The beat's leak as a weight is

`K_b (k) = 1 - Π_s (1 - p_s (k))`, in `[0, 1)` at every mode, with `G / 3 = Σ_s p_s` its first order (`beat_leak`).

`K = G / 3` is a weight only where it is at most `1`; `K_b` is the weight the same read gives at every mode.

**The forms on the carrier.** Each is a mass `m (k)` taken into HAND-5's carrier, `E = mix (m / 2)`, unchanged
otherwise.

| form | mass `m (k)` | on the carrier | its status here |
|---|---|---|---|
| F0 | `μ = K`: `G / 3` | HAND-6 at `λ = 1` | read: `d = +0.0127773` (HAND-6); not read again |
| F1 | `sin^2 μ = K` | no real `μ` where `K > 1`, `98.72 %` of the zone | **NOT DEFINED** |
| F2 | `Γ = -ln (1 - K)` | no real value where `K >= 1`, the same region | **NOT DEFINED** |
| F3 | `μ = K_b` | defined at every mode | **read** |
| F4 | `sin^2 μ = K_b` | `K_b = (4/3) |k|^2 + O (|k|^4)` at the origin, so `μ = (2/√3) |k|`: with `cos Φ = cos ω cos m`, `ω = 3 |k|` a beat, the origin's cone moves at `sqrt (9 + 4/3) / 3 = 1.0715` cells a frame, above one cell a frame (step 1); `sqrt (K_b)` is no function of the hops at the origin | **NOT DEFINED** |
| F5 | `Γ = -ln (1 - K_b) = -Σ_s ln (1 - p_s)` | defined at every mode (`p_s <= 2/3`) | **read** |

F3 and F5 equal `G / 3` through second order at the origin (`K_b = G / 3 + O (|k|^4)`, `Γ = G / 3 + O (|k|^4)`), so the
origin's forms, `C_O = -1 / (40 π^2)`, `C_long = 1 / (30 π^2)` and the gap law `3 |k|` of `HAND6_STAKE.md` section 2
hold for both as they stand.

**The link in the mass** (`turnOp_dress`, `dress_pow`). Each hop `s` is a unitary shift `T_s` of `w_s` half-cells along
`a_s`; the link on axis `a` with momentum `l` takes `T_s` to `T_s^A`, one phase on the hop at its midpoint, the
form `HAND5`'s `m1` already uses. A form is a function of the hops' unitaries, and its vertices are the exact first and
second order of that function in the link:

- F5 is a sum over hops of `g_s (T_s^A)`, `g_s (x) = -ln ((2 + cos (tw_s x)) / 3)` (`tw_s = 2 α_s` of `beat_list()`), each
  a function of one unitary. With `Δ_s (l) = (2 / tw_s) sin (tw_s l_a / 2)`:
  `m1_a (l, p) = -Σ_{s: a_s = a} [g_s (p_a + l_a) - g_s (p_a)] / Δ_s (l)` and
  `m2_a (l, p) = Σ_{s: a_s = a} [g_s (p_a + l_a) + g_s (p_a - l_a) - 2 g_s (p_a)] / Δ_s (l)^2`,
  with their limits `-Σ g_s' (p_a)` and `Σ g_s'' (p_a)` where `Δ_s (l) = 0`. On the linear form `g_s = (1 - cos (tw_s x)) / 3`
  these are HAND-5's `m1` and `m2` exactly, at every `l` (the identity
  `cos (tw p) - cos (tw (p + l)) = 2 sin (tw c) sin (tw l / 2)`, `c = p + l / 2`), so F5's vertices reduce to the
  frozen instrument's on F0.
- F3 is the weight the same rate leaves taken, `1 - exp (-Γ)`, as a function of F5's operator: `F3^A = f (Γ^A)`,
  `f (x) = 1 - e^{-x}`. At each mode `K_b = 1 - Π_s r_s = 1 - exp (-Σ_s g_s)`, so this is `K_b`; as an operator it is
  Hermitian, and no order of the hops enters. Its vertices are the divided differences of `f` on F5's (Daleckii and
  Krein), with `Γ_p = Γ (p)`:
  `m1_a^{F3} (l, p) = f[Γ_p, Γ_{p+l}] · m1_a^{F5} (l, p)` and
  `m2_a^{F3} (l, p) = f' (Γ_p) · m2_a^{F5} (l, p) + Σ_± f[Γ_p, Γ_p, Γ_{p±l}] · m1_a^{F5} (∓l, p ± l) · m1_a^{F5} (±l, p)`,
  in HAND-5's normalisation of `m2` (the convention factor `2` its linear `m2` carries, which the review checked on a
  ring). The first divided differences use the series of `f` where `|Γ_p - Γ_{p+l}| < 1e-6`.
- The carrier's `E` and its divided differences are HAND-5's, unchanged: `E2` takes `m2_a (l, p)` where HAND-5 takes the
  `l`-free `m2_a (p)` (equal on F0). `E2 = ed2' (m) m2 + Σ_± ed2 m1 m1` is the second-order Daleckii-Krein formula for
  any Hermitian mass operator, so it holds with an `l`-dependent `m2`.
- The link on a hop is one phase at the hop's midpoint, the frozen HAND-5 convention (SPEC_HAND5 section 3.3), on the
  `tw = 2` hop as on the `tw = 1` hops. `dress_pow`'s phase on each segment differs from it on the `tw = 2` hop by
  `cos (l_a / 2)`, `O (l_a^2)`; F0's read and the reads here take the same convention.

## 3. Instrument, gates and plants

**Kernel tier.** HAND-6's light instrument (`kernel_h5.wasm` at `3cb5be4c` and its register layout `0d99acd9`, the
driver `hand6_drive.mjs`) and HAND-5's electron instrument (`kernel_h5e.wasm`, its device tier), each forked onto a
form selector `f` (`0`: F0, `3`: F3, `5`: F5) and nothing else: the mass `m`, `m1_a` and `m2_a`. The Rust referees
(`holon_kernel_ref::hand5`, `holon_kernel_ref::h5e`, `holon_unify::hand6`) take the same selector. The changed functions
are specified in `engine/kernel/SPEC_HAND8_MASS.md`, committed alone before code. At `f = 0` every bit is the frozen
instrument's. The strength `λ` multiplies the form's mass (`m = λ F (k)`) so that HAND-6's gates at `λ = 0` and its
closing plants carry over; the read is at `λ = 1`.

**Gates, by reference.** HAND-6's G-ZT, G-Z0 to G-Z8 (with amendments 1, 2, 4) and outcome 2's test, on each read
form, each at its own bar; HAND-5's electron gates (G-W0 to G-W9, G-W5's electron clause, amendment 1's `Q`, amendment
3's axis mean), at levels 3 and 4. G-Z4 runs at `λ = 0`, where every form's mass is zero. The origin's constants
(`C_O`, `C_long`), G-Z2's forms and G-Z5 carry over unchanged (F3 and F5 equal `G / 3` through second order;
`g_s'' (0) = tw_s^2 / 3`, F0's `m2` at the origin); G-Z0's gap-law window moves by about `6e-6` at `|k| = 0.1`, inside it.

**The survey of each form, before any carrier integral.** Every number HAND-6's gates take from F0's band structure is
read again on F3 and on F5 by the referee (`holon_unify::hand6`, G-Z0's own procedure), with the form's mass, and
recorded in an amendment committed alone before any integral of the carrier on that form: the gap's minima off the
origin `g_f` and the strip `δ_f` (in place of `0.11104` and `0.0687`); the grid `N = N' + 32`,
`N' = 32 ⌈17.5 / (32 δ_f)⌉`, `N'' = N - 64`, and the count of calls (in place of `288, 256, 224`); G-Z3's forecast from
`δ_f`; G-Z8's cut `r_c = max (0.1, 2 g_f / 3)`, its gap bar `0.99 g_f` and its denominator bound; and at HAND-1's 20
ridge points the four-band half-gap and the bound `max (dist (ω, π Z), dist (m_f, π Z))` with the form's mass `m_f`.
The ridge clause then reads: the half-gap at the 20 ridge points is at least the bound within `1e-12`, and at least
`g_f`; where the bound falls below `0.95` (F3's mass is below `1` on the ridges), the ridges are held by the strip
instead, the line family of G-Z0 taking the three axis lines through each of the 20 points, so `δ_f` covers them.
`g_f >= 0.05` stands as G-Z0's bar, else that form is NOT READ. Every bar so re-derived is the stake's rule applied to
the form's survey; no bar is set from a value of the read.

**New gates, on the mass.**

- **G-M0, the instrument against its referee.** At `λ = 1` on each read form, at HAND-6's 1,400 fixed modes and the
  twelve combinations and at 1,000 electron loop points (HAND-5's point set), `m`, `m1_a` and `m2_a` and the point's
  output from the kernel equal the referee's in every bit; at `f = 0` they equal the frozen instrument's in every bit.
- **G-M1, the referee against the hops.** The lattice unit is the `tw = 1` hop; `p` and `l` are lattice momenta
  `2π n / L` (the LCG, seed `0x4838_2026`, draws the integers `n`); "along `a`" is `l` on `e_a`, "across `a`" is
  `l_a = 0`. The referee builds each hop's unitary with the link's midpoint phase, a plane wave of amplitude `ε`, and
  takes the form: F5 on a lattice of `L = 64`, each hop diagonalised line by line (`64 x 64`), `Σ_s g_s (T_s^A)` by its
  eigendecomposition; F3 on a lattice of `L = 16` (`4,096` modes), `1 - exp (-Γ^A)` by the eigendecomposition of the
  Hermitian `Γ^A`. It reads `<p + l| m^A |p>` and `<p| m^A |p>` at first and second order in `ε` from the symmetric pairs
  at `ε = 1e-2, 5e-3, 2.5e-3`, two Richardson stages (truncation `O (ε^6) ~ 1e-12`). The rounding floor is
  `n u max |g| / ε^2`, with `u = 1.1e-16`, `n` the dimension diagonalised (`64` or `4,096`) and `max |g| = 13.2`:
  `1.5e-8` (F5) and `9.5e-7` (F3) at second order, at `ε = 2.5e-3`, and `ε` times that at first order. At 200 pairs
  `(p, l)`, 100 along `a` and 100 across it, on each form, the referee's `m1_a` matches within `1e-8 (1 + |m1_a|)` (F5)
  and `1e-7 (1 + |m1_a|)` (F3), and `m2_a` within `5e-8 (1 + |m2_a|)` (F5) and `3e-6 (1 + |m2_a|)` (F3), each about
  three times its floor. And the referee's `m (p)` for F3 against `1 - exp (-Γ (p))`, `Γ` F5's computed as
  `-ln Π_s r_s`, within `1e-14 (1 + |m|)` at the 1,400 modes.
- **G-M2, the node masses.** At the ten orbit representatives of `NoLogAtOne.rep`, the referee's `m` at `λ = 1` equals
  section 7's closed forms within `1e-13`: F5: `0`, `4 ln (6/5) + ln 2 = 1.4224334`, `5 ln 2 = 3.4657359`,
  `4 ln 3 = 4.3944492`, `8 ln 3 = 8.7888983`, `12 ln 3 = 13.1833475`, the corners `3 (4 ln (3/2) + ln 3) = 8.1614182`
  (two orbits), and the two golden orbits; F3: `1 - exp (-Γ)` at each.

**New plants.** A plant fails when its gate stays green with the plant in.

- **P-M0** (in the kernel): the form's argument scaled by `1 + 1e-6` (`tw_s x -> (1 + 1e-6) tw_s x` in `g_s` and
  `r_s`). G-M0 must fail (bits differ; the mass moves by about `1e-6` relative at `|k| ~ 1`).
- **P-M1** (in the referee): the same scaling in the referee alone, not in the lattice it is checked against. G-M1
  must fail (the referee's `m1_a` moves by about `1e-6 (1 + |m1_a|)`, `100` times F5's bar and `10` times F3's) and G-M2
  must fail (the first order vanishes where every `sin (tw_s k_a) = 0`, at `(π, π, π)`, `π e_a` and `(π, π, 0)`; it
  moves `(2π/3) e_a` by `2.42e-6`, `(π/3) e_a` by `2.66e-6` and the corners by `9.42e-6`, against `1e-13`).
- **P-M2** (in the referee, F5): `m1_a` and `m2_a` taken at the midpoint, `-Σ g_s' (p_a + l_a / 2)` and `Σ g_s'' (p_a)`,
  the linear form's convention applied to `g_s`. G-M1 must fail on the pairs with `l` along `a` (the convention is
  exact only for a single cosine; its error is `O (l_a^2)` and computed by the referee at the 100 pairs before the read,
  recorded beside the bar).
- **P-M3** (in the referee, F3): the pair term `Σ_± f[Γ_p, Γ_p, Γ_{p±l}] m1 m1` dropped from `m2_a^{F3}`. G-M1 must fail
  on F3's second order (the dropped term is computed by the referee at the 200 pairs before the read and recorded
  beside the bar; it is nonzero wherever `m1_a^{F5} ≠ 0`).
- **P-M4** (in the driver): the selector set to F0 on the light line and F5 on the electron line. G-M0 must fail (the
  point's output differs from the referee's at the form named in the record).

Every plant of HAND-6 (P-Z0 to P-Z9, P-Z1c, P-Z5b, P-Z5c) and of HAND-5 stands by reference on each read form. P-Z0's
strength on F5 is the closing nearest the read, `λ = 4π / (12 ln 3) = 0.953200` (the orbit `(π, π, π)`, `j = 4`;
`closing_cases` with the orbit's F5 mass); on F3 it is `λ = π / (1 - 3^-12) = 3.141599` (the same orbit; every F3 node
mass is below `1`, so no closing lies in `(0, π)`); this strength is three times the read's, within the kernel's
`λ <= 4`, and the plant is a check of G-Z0 and G-Z8 only.

## 4. Outcomes: exactly one per form, taken in this order

For each of F0 to F5:

1. **NOT DEFINED.** The form gives no real mass, or no mass of the walk, on the carrier (section 2: F1, F2, F4). Not
   read.
2. **NOT READ.** A gate of section 3 is red, a plant is not caught, or outcome 2 of HAND-6 (`|μ_O| ln (0.9 / r_1) >
   b / 3`) fires.
3. **TWO.** `|delta_plus - delta_minus| > b` on light's side.
4. Otherwise, with `d = delta_gamma - delta_f`, `delta_gamma` light's axis mean (HAND-6 amendment 4) and `delta_f`
   the electron's axis mean at level 4 (HAND-5 amendment 3), `b = 2e-5`, and G-Z3's `N_gamma <= b / 3` and G-W5's
   `e_f <= b / 3` holding as gates:

| cell | name | reading |
|---|---|---|
| `d < -b` | **LIGHT-FASTER** | light's deficit is smaller than the electron's by `|d|` |
| `-b <= d <= b` | **ONE-SPEED** | light and the electron have one one-loop price under this form at its full strength |
| `d > b` | **LIGHT-SLOWER** | light's deficit is larger than the electron's by `d` |

F0's line is HAND-6's read: LIGHT-SLOWER, `d = +0.0127773`. F1, F2 and F4 are NOT DEFINED by section 2. F3 and F5
are read.

## 5. What each outcome states, and what is owed beside it

- **ONE-SPEED on F3 or F5:** the read's leak, compounded hop by hop as the read after each hop takes it, gives light and
  the electron one price at the form's full strength; that form is the walk's map from leak to mass on this carrier.
  The derivation that names it (campaign 100b) is then written from the record, and the row moves only with it.
- **ONE-SPEED on both:** two forms give one speed; reported, and the run that separates them is named.
- **LIGHT-SLOWER on one read form and LIGHT-FASTER on the other:** the two forms bracket one speed; reported, and the
  read between them (the forms joined by a strength, or the derivation of 100b) is named.
- **NOT READ on one form and read on the other:** the read form's line stands as its branch; the other is made again
  after its fault is fixed by an amendment.
- **LIGHT-SLOWER on both or LIGHT-FASTER on both read forms:** `d` per form; no form of 100b's three gives one speed at full
  strength, and the strength of one speed stays HAND-6's `λ* = 0.946455` on F0, owed.
- **NOT READ:** the gate and its number; the read is made again after the fault is fixed by an amendment.
- No outcome moves a row of the fair table. A row moves by a derivation with its record.

## 6. No forecast

No sign or size of `d` on F3 or F5 is forecast (`LAMBDA_STAR_PREDICTIONS.md` section 5, a214afbe). The record's
F0 ladder rises in `d` with the strength; F5's mass is at least `G / 3` at every mode and F3's at most
`min (G / 3, 1)`, but neither is `G / 3` times a constant, and the nodes' masses move off F0's (section 7), so the
ladder does not order them.

## 7. Seen when this was written

- Everything `HAND6_RESULTS.md` and its amendments list: light and the electron at `λ = 0.82, 0.86, 0.90, 0.95, 1` on
  F0; the axes at each; HAND-5's electron at `λ = 1`.
- `LAMBDA_STAR_PREDICTIONS.md` (a214afbe): the interpolants of F0's zero, `0.9457 ± 6e-4`; candidate (a)'s
  `0.945793`.
- The forms at the nodes, computed from the closed forms of `NoLogAtOne.orbitM_eq` (no carrier, no integrand):
  the orbit masses `K_b` and their half-gaps on F3: `0`, `0.758873` (`(π/3) e_a`, half-gap `0.758873`, the smallest),
  `0.96875`, `0.987654`, `1 - 3^-8`, `1 - 3^-12`, `0.999715` (both corner orbits), `0.8295` (`θ ε`), `1.0000`
  (`(π - θ) ε`); on F5: `0`, `1.422433`, `3.465736` (half-gap `0.324143`, the smallest), `4.394449` (`1.252856`),
  `8.788898` (`0.635884`), `13.183347` (`0.616976`), `8.161418` (`1.263360`, both corner orbits), `1.7691` (`1.3725`),
  `11.7395` (`0.8269`). F5's closings in `(0, 1]` for `λ F5`: `0.906472` (`(2π/3) e_a`), `0.953200` (`(π, π, π)`,
  `j = 4`) and lower ones; none at `λ = 1`.
- `K = G / 3 > 1` on `98.72 %` of a `96^3` grid.
- **Not seen:** any band structure of the four-band carrier off the nodes on F3 or F5 (the gap minima and strips that
  G-Z0 reads), any value of the point, of `S` or of the electron's integrand on F3 or F5, and the locating read of F0
  between `0.94` and `0.9475`.

The regime of every number read here: the beat of `beat_list()`; the four-band carrier of HAND-5 section 2 with the
mass of form F3 or F5 at `λ = 1`, read once a beat; zero external momentum as HAND-6 reads it, `C_O = -1/(40 π^2)`,
per block and per frame; the electron by Route R at the readout `(3, 1.8, 0.8) μ`, levels 3 and 4; `b = 2e-5`.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-VOLUME-SCALE, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET,
M-BARE-CHARGE, M-DEVICE-CLASS, M-BAR-FROM-THE-READ, M-SPINE-UNREAD, M-REFEREE-FIT-FORM, M-CHEAPER-THAN-ITS-PRICE,
M-VERDICT-DROPS-A-STAKE

- M-PLANT-OBS, M-PLANT-SECTOR: each new gate carries a plant naming its failing number, nonzero in the sector it acts
  on: P-M0 in the kernel's mass (G-M0), P-M1 in the referee's mass and vertices (G-M1, G-M2), P-M2 in the longitudinal
  vertex (G-M1's pairs along `a`), P-M3 in F3's second-order pair term (G-M1's second order on F3), P-M4 in the driver's
  selector (G-M0). HAND-6's and HAND-5's plants stand on each read form.
- M-CONTROL-CANNOT-FAIL: G-M0 at `f = 0` is an identity with the frozen instrument and carries P-M4; G-M2 carries P-M1.
- M-BOUND-HYPOTHESIS-UNMET: `node_carrier` needs `U = s · 1` at the nodes, which the beat gives whatever the mass;
  `gap_iff` needs `sin m ≠ 0`, which section 7's node masses give on F3 and F5 at `λ = 1`; `origin_cancels` needs the
  origin's velocity matrix, which F3 and F5 leave as F0's (equal to `G / 3` through second order).
- M-LOOP-BLIND, M-VOLUME-SCALE, M-DEVICE-CLASS, M-REFEREE-FIT-FORM: as HAND-6 states them; nothing here changes them.
- M-BARE-CHARGE: no bare charge is read; the link enters each hop as `LinkRead` gives it.
- M-BAR-FROM-THE-READ: `b` is HAND-6's; G-M1's bars come from the symmetric pair's error and rounding; no value of the
  read exists.
- M-SPINE-UNREAD: section 0; the forms' definitions on the carrier come from `hop_keep`, `beat_leak` and
  `turnOp_dress`; the stake reads the prices, which no theorem fixes.
- M-CHEAPER-THAN-ITS-PRICE: the grid's count follows from G-Z0's strip at each form before the read, and the driver
  prints the count beside every value, as HAND-6.
- M-VERDICT-DROPS-A-STAKE: F1, F2 and F4 are not dropped; each carries its branch, NOT DEFINED, with its reason.

witness: `CIRISHolon.ReadLeak.beat_leak`, `CIRISHolon.ReadLeak.hop_keep`, `CIRISHolon.ReadWidth.one_bit_iff`,
`CIRISHolon.Contact.beat_contracts`, `CIRISHolon.Contact.kept_iff`, `CIRISHolon.LinkRead.turnOp_dress`,
`CIRISHolon.LinkRead.dress_pow`, `CIRISHolon.ReadLaw.law_is_subs`, `CIRISHolon.NoLogAtOne.orbitM_eq`,
`CIRISHolon.NoLogAtOne.closing_cases`, `CIRISHolon.MirrorCarrier.node_carrier`, `CIRISHolon.WilsonRead.gap_iff`,
`CIRISHolon.ConeCount.origin_cancels`, `CIRISHolon.StraightLine.step2_three_frames_one_beat`
