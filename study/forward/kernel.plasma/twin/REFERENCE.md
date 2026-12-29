# kernel.plasma: the twin of the identities, and the reference numbers

Two things are here. Both were written on 2026-12-29 in cloud sessions of this study, from a statement of what to
compute and with no file of the repository to copy from, and both were run again on this machine. Neither is a
referee and neither makes a pin. A tier's bits are held to its Rust referee, and these are what the referee's own
answers are compared with before it exists.

Every file runs with `node <file>` on Node 22 and has no dependency.

## 1. The twin of the identities

`walk_identities.mjs` is a second implementation of the walk in a field on the links, written apart from the Lean
and from the brief's model (`../model/charge_model.mjs`). `run.txt` is its output on this machine: 56 green lines,
no red line, every planted fault convicted. The script's SHA-256 is `a57ab6634292f5d1…`, printed at the end of the
run. One seed, one stream.

In floating point, the beat's fifteen sub-steps on sides 6, 8, 12, 16 and 24, random links of any angle, charges
`+1` and `−2`, with and without random on-site reads. The value is the largest residual over the sites and the
sub-steps; the bar is `1e-12`, and a planted fault is convicted at `1e-6` or more.

| check | the identity | theorem | largest residual | planted fault, and its smallest residual |
|---|---|---|---|---|
| C1, C1neg | the density's change at a site is minus the divergence of the current formed before the sub-step | `LinkField.coupled_local_law` | `2.5e-16` | |
| C2 | the walk from the transformed start in the transformed links is the transformed walk, after every sub-step | `LinkField.linkRun_gauge`, `covariant_list` | `3.4e-16` | P2a, the links left as they are; P2b, the links transformed with the other sign: both convicted |
| C3 | the current in the transformed links is the current | `LinkField.current_gauge` | `4.6e-17` | |
| C4, C4two | the residual of Gauss's law stays where it started, for one field and for two fields of opposite charge in one ledger | `LinkField.gauss_kept`, `WordCurrent.word_gauss_kept` | `3.2e-16` | P4a, no deposit on one axis; P4b, the deposit with the other sign; P4c, the current formed after the sub-step: all convicted |
| C6 | on the torus the beat at `θ + 2π/L` is the beat at `θ` dressed by the ramp | `LinkField.twist_period`, `LinkTwist.torusRun_conj` for the hops; with the reads, which differ from site to site, `LinkField.covariant_list` at the ramp (`uniform_add`) | `1.1e-16` | P6, a shift of `π/L`: convicted, smallest `6.0e-3` |
| C5a | the trace of the beat's `p`-th power has the period `2π/L` in the twist, on sides 6 and 8 | `LinkTwist.phase_twist_period`, with the trace as the read | `1.2e-13` against a bar of `1.0e-6` | C5b, half the period: convicted, smallest `2.9`, on side 8 with reads |
| C5c | the second differences of that trace sum to zero over one period | `LinkTwist.twist_sum_zero`, with the trace as the read | `2.7e-13`, where one second difference is `2.5e+2` | P5, a sum over less than a period: convicted |

The Lean has C5's number for the beat with no reads, and for on-site reads that are each one complex-linear map, the
same at every site. `LinkTwist.phase_twist_period` and `twist_sum_zero`, for hops alone, and
`LinkSea.torusBeat_twist_period` and `torusBeat_twist_sum_zero`, for hops and such reads that pass the charge, hold for
every read the ramp's dress leaves unchanged. The trace is one: it is the sum of the levels (`LinkSea.levelSum_trace`),
which the dress leaves as it is (`dressBlind_levelSum`), and the beat's `p`-th power is the beat of its own list `p`
times over. The twin's reads differ from site to site. For a beat with those the ramp's dress is
`LinkField.covariant_list` at the ramp (`uniform_add`), and no theorem here states the period of its trace. The twin
reads the trace on sides 6 and 8, with and without them, and it has the period and the zero.

In whole numbers, three beats, quarter-turn links, charges `+1` and `−2` in one ledger, sides 8, 12 and 16, no
tolerance: the value is the count of residuals that are not 0.

| check | the identity | theorem | residuals, all 0 | planted fault |
|---|---|---|---|---|
| X1 | the law, and the ledger's residual `G' = 4 G` or `G` | `LinkKernel.kernel_gauss_doubled`, `kernel_gauss_plain` | 570,240 | |
| X2 | Gauss's law from a start of two charges and their string | `LinkKernel.kernel_gauss_doubled` | 285,120 | PX2a, the factor 4 left off the ledger; PX2b, no deposit on axis 2: both convicted. PX2c, the back part turned with the forward part's sign: the residual stays 0 |
| X3 | the transformed run is the run, component by component | `LinkField.linkRun_gauge` | 50,688 components | PX2c: convicted, half the components unequal |
| X4 | S1's doubles are the whole numbers over a power of two, frames 1 to 13 on side 64 | `LinkKernel.whole_step_xy`, `whole_step_z` | 0 unequal | |

PX2c is why the brief has G4 beside G2: a fault in the links' phases leaves Gauss's law at 0 and is seen only by
the transformation.

## 2. The reference numbers

Part 4 of `../CERTIFY.md` gives the known answers a tier is compared with. A cloud session computed them a second time
with its own programs (R1 to R8 below are its names). Six of its eight results are formed here by scripts in this
folder, R1, R2 and R5 to R8; R3 and R4 are printed as it reported them.

| name | value | how it was checked, and where |
|---|---|---|
| R1, row A2: the spread with no field, one frame repeated | `V = 1 − 2K²/π² − 1/(2K²) = 0.1579474209528262`, `K = K(1/√2) = Γ(1/4)² / (4 √π) = 1.8540746773013717` | `spread_closed_form.mjs`, output in `spread_closed_form.out.txt`: the closed form, the one-variable integral and the two-angle mean agree to `1.2e-15`; the pin `0.1579474209528083` is `1.8e-14` under it |
| R2: the spread with no field, the beat | `0.0659869118` cells² a frame², the last digit ±2 | `beat_spread.mjs`, output in `beat_spread.out.txt`: `0.06598660217`, `0.06598691136`, `0.06598691187` at 128, 256 and 512 points an axis; the cloud session's own run at 768 with finer patches, `0.06598691176`, the three axes within `2.4e-13`. The same code on one frame repeated gives the closed form to `5e-14` at 512 |
| R2, the pin | `VP = 0.0659894947195571` is the 192-point midpoint value, by `SPEC_S1P.md` 34 | `beat_midpoint.mjs`, output in `beat_midpoint.out.txt`: `0.0659984475` at 96 and `0.0659894947290` at 192, the record's two numbers (`S1P_RESULTS.md` 56) and the pin to `9.4e-12` |
| R3: a quarter turn a half-cell plaquette | one frame repeated: the spread is the free walk's, ratio 1. The beat: `0.0551108407`, `0.0548968995`, `0.0620610095` on the three axes, ratios `0.83518`, `0.83194`, `0.94050` to R2 | the cloud session's run of `beat_spread.mjs` with `VAR=beatphi1`; not run again here |
| R4: the flux as laid | each plaquette of the plane holds `i` at one quarter turn and `−1` at two, the other planes 0, on side 8 | the cloud session's program; not in this folder |
| R5, row B2: Landau roots | `1.159846480592 − 0.01262036842112 i`, `1.285056969654 − 0.06612795869075 i`, `1.415661888605 − 0.1533594669096 i` at `k λ_D` = 0.3, 0.4, 0.5 | `plasma_roots.mjs`: each root solves its relation to `2e-15`, and with the plasma function formed by its differential equation to `5e-13`; the cloud session's roots are these to every digit printed; `CERTIFY.md`'s seven digits are within `4.1e-8` |
| R6, row B3: two cold streams | growth `1/(2√2) = 0.353553390593274` at `k v = √(3/8) = 0.612372435695794` | `plasma_roots.mjs`: closed form, the relation at it `1.1e-16` |
| R7, row B4: Weibel | growth `0.02783711903008`, real part 0 | `plasma_roots.mjs`: the relation at the root `3.6e-15`; the cloud session's value is the same |
| R8, row C1: the Schwinger boson | `1/√π = 0.5641895835477563` | `plasma_roots.mjs` |

**The closed form of `V`.** With `cos ω = cos k₁ cos k₂ cos k₃`, the squared speed along axis 1 is
`a sin²k₁ / (1 − a cos²k₁)` with `a = cos²k₂ cos²k₃`. Its mean over `k₁` is `1 − √(1 − a)`, so
`V = 1 − ⟨√(1 − cos²x cos²y)⟩`. The mean over `y` is `(2/π) E(cos x)`, `E` the complete elliptic integral of the
second kind, and the integral of `E(sin t)` from 0 to `π/2` is `K²/2 + π²/(8K²)` at `K = K(1/√2)`. Each step is
checked by its own sum in the script. The dispersion and `|∇ω|²` are Cedzich, Joye, Werner and Werner's
(arXiv:2408.02108, Eqs 5.15 to 5.17; `PRIOR_ART.md`, "The walk, Lorentz, the lattice chains, the frame ledger");
that row has the number `0.157947` and no closed form. Three searches on 2026-12-29 did not find the closed form,
and of the paper only Section 5.4 has been read (`PRIOR_ART.md`, row C1): its host is outside this session's network.
The integral of `K(a sin θ)` in terms of `K²` is in arXiv:1101.5968, found by search and not read.

**The beat's pin and its converged value.** `SPEC_S1P.md` 30 to 36 defines `VP` as the midpoint value at 192 points
an axis, says the beat's 36 cone points make the rule's error irregular at about one part in a thousand, and takes
no extrapolation. The pin is that number, and it is `3.9e-5` of itself above the converged mean. The plain midpoint
rule reads `0.0659873875`, `0.0659869886` and `0.0659868875` at 384, 768 and 1024 points, on either side of the
patch value; the last is from two programs, the cloud session's and one written here in C, which agree to its ten
digits. S1P's coarse law and its gates stand on the pin as specified. A later tier that reads a spread against the
beat's band mean compares with `0.0659869118`, and `VP / V` is `0.417778` there against the table's `0.417794`.

**R3 and the brief's FQ3 are different fluxes.** R3 lays a quarter turn on every half-cell plaquette, which is one
whole turn a cell: one frame repeated does not see it, and R3's ratio of 1 is that fact. The brief lays its flux a
cell (`engine/kernel/briefs/CHARGE.md`, part 3 item 8), and its band numbers `0.0189, 0.0189, 0.4557` are
`../model/charge_bands.mjs`'s. R3 checks none of them.

**Not recomputed by anyone:** row A5's rate, row C1's lattice value, row C2's coefficients, and row B5's Debye mass
beyond its arithmetic.
