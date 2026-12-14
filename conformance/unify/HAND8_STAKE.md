# HAND-8: light and the electron at full strength under each form that maps the read's leak to a mass

Draft 2026-12-14 (9604edba), revised after one adversarial review (`hand8_prefreeze/REVIEW.md`: FIX THEN FREEZE;
1 blocker, 2 majors, 3 should-fix, 3 notes); every item is answered and applied in one pass
(`hand8_prefreeze/REVIEW_RESPONSE.md`). Freezing is the research lead's. No code for this stake exists. Campaigns 44 and 100b, the first owed edge of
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

For each form that maps the read's leak to a mass, at its full strength, with the read at the frame's cadence (five
hops, then one read; three reads a beat, the directions turned one place each frame; `StraightLine` steps 2 to 4): do
light and the electron have one one-loop price? The same forms with a read after every hop are reported beside it and
decide nothing.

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

## 2b. The forms at the frame's cadence, settled before any read

**The frame's leak.** A frame is five hops and then one read (`step4_frame_read_backward`, "a frame is a travel and
then a read"). The five hops turn the spin by the frame's rotation `R_f (k)`, the product in time order of the hops'
rotations by `w_s k_a` about `a_s`; a width-zero read along the colour axis `n` then keeps `(1 + n · R_f n) / 2`, the
rule `hop_keep` states for one rotation (`hop_keep` is its case of one hop). The frame's leak is

`L_f (k) = (1 - n · R_f (k) n) / 2`, in `[0, 1]`, `f = 1, 2, 3`,

and the kept spin is `|n⟩` again, so over the beat the reads keep `Π_f (1 - L_f)`:
`K_fr (k) = 1 - Π_f (1 - L_f (k))`. Near the origin `L_f = |k|^2 - (k · n)^2 + O (|k|^3)` (each frame turns every axis by
`2 k_a` in all), so `Σ_f L_f = 3 (|k|^2 - (k · n)^2)` at second order, against `G / 3 = (4/3) |k|^2`: the frame's read
sees only the turn across the colour axis. `ReadLeak`'s sum over a frame's hops, `G_f / 3`, is the leak with a read
after each of the five hops, at first order; it is HAND-7's frame mass and not the frame's read.

**Two facts of `L_f`, each a statement about the frame's rotation, checked on the matrices before this stake:**

1. **The zone's corners are massless.** At every `k ∈ {0, π}^3` each hop turns by `0`, `π` or `2π` about a coordinate
   axis; these turns are diagonal sign matrices in `SO(3)` and commute, and each frame turns every axis by `2 k_a`, a
   whole number of revolutions, so `R_f = I` and `L_f = 0` for every frame (`0` to `1e-16` at the eight points). The
   eight corners `{0, π}^3` are the origin, the three `π e_a`, the three `(π, π, 0)` and `(π, π, π)`: ConeCount's orbits
   0, 3, 4 and 5, the count `57`, whose share is `-88890 + 80001 - 26667 = -35556` (units `1e-4`,
   `ConeCount.W`), nonzero; `ConeCount.zero_counts` allows a zero share only at the counts `0, 1, 192, 193`. Every form
   whose mass vanishes where all three `L_f` vanish leaves the seven cones off the origin massless, `gap_iff` with
   `m = 0`, and their logarithm does not cancel. A survey of a `96^3` grid with descent from its 10 lowest points off
   the corners finds no other zero of `Σ_f L_f`: every descent ends on a corner.
2. **A frame's keep reaches zero.** `L_f = 1` exactly where `R_f n = -n`, two conditions on three momenta, so on curves:
   frame 1 at `k = (-2.13431, -π/2, π/4)` gives `L_1 = 1.0000000000000002`. There `-ln (1 - L_f)` is unbounded.
3. **The turn.** `L_f (T k) = L_{f+1} (k)`, `(T k)_a = k_{a+1}` (`frame_turn`; the turn fixes `n`): `2.2e-16` at 1,000
   points; the reverse assignment differs by `0.88`.

**The forms at the frame's cadence.**

| form | mass | carrier | status here |
|---|---|---|---|
| P3 | `μ = K_fr` | HAND-5's four bands, the mass `K_fr` read once a beat | massless at the seven corners off the origin: **RUNS** forecast, confirmed by the check line |
| P5 | `Γ = -ln (1 - K_fr) = -Σ_f ln (1 - L_f)` | the same | unbounded on the curves where a frame keeps nothing: **NOT DEFINED** |
| P6 | the product: `W = W_3 W_2 W_1`, `W_f = E_f diag (F_f, F_f^†) E_f`, `E_f = mix (L_f / 2)` | HAND-7's carrier (`HAND7_STAKE.md` section 2) with each frame's own read `L_f` in place of HAND-7's `G_f / 3` | massless at the seven corners (there each `F_f = ± 1`, so `W = ± 1`): **RUNS** forecast, confirmed by the check line |

`sin^2 μ_f = L_f` per frame gives a mass of first order in `|k|` at the origin, as F4 does: NOT DEFINED, and not
listed again.

**P6 is a different carrier from HAND-6's.** Its vacuum, the electron's readout `Q` and light's read are HAND-7's
(section 2 there): `Q` by thing-block weight and the Gram readout, since `W` shares no spin sector with `U`. HAND-6's
gates do not carry over to it unrestated; they are restated by HAND-7 for its carrier. Here no zone integral is taken on
P3 or P6, because the branch is forced before the read; the check line below is the only read on them.

**The check line on P3 and P6, a read of the forced branch.** At `λ = 1`, at each of the seven corners `k_c` off the
origin, on both blocks: the node mean `(2 π)^-3 ρ^3 ∫ dΩ S_{j,a} (k_c + ρ n)` at `ρ = 1e-2` and `1e-3` (G-Z8 (ii)'s
procedure), extrapolated in `ρ^2`, against the node's ConeCount weight over `12 π^2` within `3e-6` (G-Z4's bar), and the
sum over the seven, `L_c`. RUNS is taken when the fall from `ρ = 1e-2` to `1e-3` is below `2` at the corners and
`|L_c| ln (0.9 / r_1) > b / 3` (HAND-6 outcome 2's test with `L_c` in place of `μ_O`). The forecast, from ConeCount: the
thing block's seven cones give `-35556e-4 / (12 π^2) = -0.030022`; the mirror block's are the reversed beat's at the same
corners (`G-Z7`'s identity `τ_x W (-k) τ_x`), the same weights.

**h5-electron's check on the matrices** (the read at the frame's cadence, the three directions alike, the origin the only
massless point), on the CPU, is cited here when it is recorded; this section forecasts from fact 1 that the origin is not
the only massless point at the frame's cadence: the seven corners are.

**The every-hop forms, reported and deciding nothing.** F3 (`μ = K_b`) and F5 (`Γ = -ln (1 - K_b)`) of section 2, the
read after every hop: every corner is gapped there (`K_b` at `π e_a` is `1 - 3^-4`, at `(π, π, 0)` `1 - 3^-8`, at
`(π, π, π)` `1 - 3^-12`; section 7), because a read after each hop catches each half-turn `π` before the next undoes it,
where the frame's one read sees the frame's whole turn, a whole revolution. They are read as section 3 states and reported
with their branch; no outcome on them moves anything.

## 2c. The three axes, forecast before any read

The record at the once-a-beat read: the electron's three axes spread `7.12e-4`, light's `2.19e-2` (HAND-6, `λ = 1`).

| form | carrier | forecast for the three axes |
|---|---|---|
| F0, F3, F5 (every hop, once a beat) | HAND-5's four bands, the read at one edge of the beat | **not alike.** The mass is the same at `k` and `T k` (`K_b`, `Γ` and `G / 3` sum over all fifteen hops, each axis taking the same hops), but the beat `U` read from one edge is not carried to itself by the turn (`step2`: one frame is not carried to itself), as on F0; no size is forecast |
| P3 (frame cadence, once a beat) | the same | **not alike**, for the same reason; RUNS is forecast first |
| P6 (frame cadence, a read every frame) | HAND-7's | **alike to rounding.** With fact 3 the carrier with its axes turned is the same carrier conjugated by one frame, `R W (T k) R^† = W_1 W (k) W_1^{-1}` (HAND-7 section 2's proof, which needs only `m_f (T k) = m_{f+1} (k)`), and a one-loop price is unchanged by that conjugation; RUNS is forecast first, and the check line's seven weights are read on each axis |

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

For each of F0 to F5 and P3, P5, P6:

1. **NOT DEFINED.** The form gives no real mass, no bounded mass, or no mass of the walk, on the carrier (sections 2
   and 2b: F1, F2, F4, P5). Not read.
2. **NOT READ.** A gate of section 3 is red, a plant is not caught, or outcome 2 of HAND-6 (`|μ_O| ln (0.9 / r_1) >
   b / 3`, the origin's logarithm) fires.
3. **RUNS.** Cones off the origin are massless and their logarithm does not cancel: the check line of section 2b
   (P3, P6), or on F3 and F5 G-Z8 (ii) failing at a node with the node's mean above `b / 3` over `ln (0.9 / r_1)`. Light
   has no finite price at zero momentum; no `d` is formed.
4. **TWO.** `|delta_plus - delta_minus| > b` on light's side.
5. Otherwise, with `d = delta_gamma - delta_f`, `delta_gamma` light's axis mean (HAND-6 amendment 4) and `delta_f`
   the electron's axis mean at level 4 (HAND-5 amendment 3), `b = 2e-5`, and G-Z3's `N_gamma <= b / 3` and G-W5's
   `e_f <= b / 3` holding as gates:

| cell | name | reading |
|---|---|---|
| `d < -b` | **LIGHT-FASTER** | light's deficit is smaller than the electron's by `|d|` |
| `-b <= d <= b` | **ONE-SPEED** | light and the electron have one one-loop price under this form at its full strength |
| `d > b` | **LIGHT-SLOWER** | light's deficit is larger than the electron's by `d` |

F0's line is HAND-6's read: LIGHT-SLOWER, `d = +0.0127773`. F1, F2, F4 and P5 are NOT DEFINED by sections 2 and 2b.
P3 and P6 take the check line, with RUNS forecast. F3 and F5 are read and reported, deciding nothing.

## 5. What each outcome states, and what is owed beside it

- **RUNS on P3 and P6, as forecast:** the read at the frame's cadence, taken as the spine states it (five hops, one
  read), leaves the zone's eight corners massless, and light's logarithm returns with the share of the seven off the
  origin. No leak-to-mass form on the frame's read gives light a finite price. The record's `G / 3` (and `G_f / 3`,
  HAND-7) is the leak with a read after every hop; what makes the walk's read take its hops one at a time is the run
  that names the cadence of the mass (campaign 100b), staked on its own.
- **Not RUNS on P3 or P6:** the check line's corner weights do not reach the forecast; the form is then read on its
  carrier by an amendment committed alone (P3 on HAND-6's gates as section 3 restates them, P6 on HAND-7's).
- **F3 and F5, reported:** their branch and `d`, deciding nothing; ONE-SPEED on either is reported as a line for the
  every-hop cadence, and moves nothing.
- **NOT READ:** the gate and its number; the read is made again after the fault is fixed by an amendment.
- No outcome moves a row of the fair table. A row moves by a derivation with its record.

## 6. No forecast

RUNS is forecast on P3 and P6 (section 2b), the axes as section 2c states. No sign or size of `d` on F3 or F5 is forecast (`LAMBDA_STAR_PREDICTIONS.md` section 5, a214afbe). The record's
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
- The frame's leak `L_f` (section 2b), on the matrices of the frame's rotation only (no carrier, no integrand): zero at
  the eight corners `{0, π}^3` to `1e-16`; at the other orbits `(π/3) e_a` and `(2π/3) e_a` `0.5` each frame
  (`K_fr = 0.875`), the corners `(±π/2)^3` `2/3` each frame (`K_fr = 0.962963`), `θ ε` `0.7431, 0.6758, 0.5902`,
  `(π - θ) ε` `0.5902, 0.0280, 0.7431`; along the colour axis `k = t (1, 1, 1)` the same in the three frames, `4.95e-7`
  at `t = 0.1`, `0.183` at `t = 1`; no zero of `Σ_f L_f` off the corners on a `96^3` grid and descent; `L_1 = 1` at
  `(-2.13431, -π/2, π/4)`; the turn to `2.2e-16`.
- **Not seen:** h5-electron's matrix check at the frame's cadence; any band structure of any carrier off the nodes on F3, F5, P3 or P6 (the gap minima and strips that
  G-Z0 reads), any value of the point, of `S` or of the electron's integrand on F3 or F5, and the locating read of F0
  between `0.94` and `0.9475`.

The regime of every number read here: the beat of `beat_list()`; the four-band carrier of HAND-5 section 2 with the
mass of form F3 or F5 (the read after every hop) or P3 (the frame's read) at `λ = 1`, read once a beat, and HAND-7's carrier with each frame's read `L_f` (P6); zero external momentum as HAND-6 reads it, `C_O = -1/(40 π^2)`,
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
- M-VERDICT-DROPS-A-STAKE: F1, F2, F4 and P5 are not dropped; each carries its branch, NOT DEFINED, with its reason. P3
  and P6 carry RUNS as a forecast read by the check line, which can fail (its plant is G-Z4's at `λ = 0`, where every
  corner is massless on every form and the check line must read ConeCount's weights; and P-Z8's, read on F5 at a corner,
  where F5 is gapped and the fall is about `1000`).

witness: `CIRISHolon.ReadLeak.beat_leak`, `CIRISHolon.ReadLeak.hop_keep`, `CIRISHolon.ReadWidth.one_bit_iff`,
`CIRISHolon.Contact.beat_contracts`, `CIRISHolon.Contact.kept_iff`, `CIRISHolon.LinkRead.turnOp_dress`,
`CIRISHolon.LinkRead.dress_pow`, `CIRISHolon.ReadLaw.law_is_subs`, `CIRISHolon.NoLogAtOne.orbitM_eq`,
`CIRISHolon.NoLogAtOne.closing_cases`, `CIRISHolon.MirrorCarrier.node_carrier`, `CIRISHolon.WilsonRead.gap_iff`,
`CIRISHolon.ConeCount.origin_cancels`, `CIRISHolon.ConeCount.zero_counts`, `CIRISHolon.StraightLine.step2_three_frames_one_beat`,
`CIRISHolon.StraightLine.step4_frame_read_backward`
