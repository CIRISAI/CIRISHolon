# Brief 34: the spread walk

Build mode. Law 7's nuclei are classical in every walk (`S5S_RESULTS.md`). The count (`COUNT.md`) weighs their motion
after the walk and takes too much (`COUNTED_RESULTS.md`). This brief moves the nuclei's width into the walk itself:
each molecule is laid a little to both sides of its place at every step, and the law is asked twice. A number "on
trial" was computed outside the tree, and the build reads none. Tier S5g, exports `g_`, issue 547. It is built:
`kernel_s5g.wasm`, `S5G_RESULTS.md`, 13 of 14 tests with N3's energy missed.

## 1. What it does
- **It spreads.** At every step each molecule's three sites are laid at its place plus and minus a width times a
  draw along the box's axes, and turned by plus and minus a width times a draw about its own three axes.
- **It asks twice.** The law's pass runs on each side. The mean push and the mean turning moment go back on the
  molecule's own place, and the mean of the two potentials is the walk's potential.
- **It holds four heats.** Travel and the three turnings each have a bath, and each holds its own half-step heat
  at the bath's temperature. A bath is a factor, or under `g_noise` a step of its own that draws noise (B8', B8'').
  Each bath is steered, so that the kind's mean heat is the bath's.
- **It reads its own gap.** At every k-th step a third look at the middle reads `V_s − V`, on the spread walk and on
  the classical one, for the free energy by the mean of two ends.
- **It keeps widths.** First one width a kind, from the host. Then each molecule's own four widths, from the springs
  that its two sides' pushes show, on the spread walk and on the classical one.
- **The demo.** `node walk5g.mjs sq240w220_1 240 60 10 --ice --side 22.0 --map map5g.json --widths
  0.000908,0.02083,0.00776,0.01161`, and the same with `cq240w220_1` and `--mode classical`: a published ice walked
  spread and classical, side by side. `node walk5g.mjs read` tells both.
- **Not in it.** No ring of copies (brief 35). No flow number is read from this walk under its baths.

## 2. Basis and justification
| what the build stands on | number | where |
|---|---|---|
| a spring's place is the classical one spread by `s² = (kT/mω²)(f coth f − 1)`, `f = ħω/2kT` | exact for springs | `COUNT.md` B7, read 4 |
| the walk under `V_s(q) = ½[V(q + s c) + V(q − s c)]`, `c` fresh a step | error of order `ħ⁴` past springs | part 4 |
| the free width, `ω → 0` | `ħ²/(12 m kT)` | Feynman and Hibbs |
| S5s's step: leapfrog and SHAKE, 600 molecules of law 7 | 45 ms a whole pass | `S5S_RESULTS.md` |
| a leapfrog spring: `⟨v²⟩` at the half steps is `ω²⟨x²⟩` at any step | exact | part 4, B8 |
| the unit of action | 0.0635078 kJ/mol·ps | `COUNT.md` |

**Prior art.** The spread potential with a width found on the walk is Feynman and Kleinert's (1986), and the free
width is Feynman and Hibbs's. A published rigid water made for path integrals, TIP4PQ/2005 (McBride, Vega, Noya,
Ramírez and Sesé, 2009), is laid as a map for law 6 by the tree's own arithmetic (`map5g.json`), a control. The
map's 3,724 pairs of places are a trial's draw. `map5g.mjs` holds each pair's energy to the published formula.

**On trial**, the published water, ice of 600 molecules at 240 K, a host's mover on the kernel's pass:

| | classical | spread |
|---|---|---|
| density where nothing pushes, g/cm³ | 0.9522 ± 0.0005 | 0.92513 ± 0.00055, side 22.141 ± 0.010 Å |
| at a side of 22.0 Å: density, energy, push | | 0.93011 ± 0.00068, −55.034 ± 0.029 kJ/mol, +64.8 ± 8.0 MPa |
| at a side of 22.3 Å | | 0.91958 ± 0.00038, −54.766 ± 0.040 kJ/mol, −72.3 ± 2.7 MPa |
| widths: travel; turnings about x, y, z | | 0.0301 Å; 0.144, 0.088, 0.108 rad |
| cost of a step at 5 fs, 600 molecules | 1 | 2.0 |

Four joined wells of a stretch and a turning, against exact states on a grid: the spread walk by coins with a bath
a kind reads the outward move 1.037 ± 0.003 and 1.039 ± 0.003 of the exact, and the potential 0.03 and 0.06 kJ/mol
over it. Coins with one bath heat the four kinds by 3.6, 4.7, 1.9 and 4.4% at 10 fs.

## 3. Choices made here
1. **The mover is S5s's.** The spread stands inside the pass, so the step, SHAKE, the beat and the bench go as they
   stand. Widths of zero give S5s's walk by bits.
2. **A draw is a function of its key**, the seed, the step, the molecule and the motion. A pass made again at one
   step lays the same sides. Two kinds stand: coins, and three values with a Gaussian's fourth moment. T3 picks.
3. **A turn is a polynomial.** `sin θ/θ` and `(1 − cos θ)/θ²` are ten terms in `θ²`, for turns to 1 rad. No root and
   no division by the turn stands in them, and a turn of zero moves no bit.
4. **The moment goes back as site pushes** that sum to nothing: `m_a (α × d_a)`, `α` the moment over the molecule's
   own moments of inertia.
5. **The baths draw noise** (third edition, `water_runs/notes/BATHS.md`). The sides' draws push: the two sides' mean
   push differs from its own mean over the draws by the cross terms of two motions, and that heats, more as the step
   grows. It does not heat every motion alike, and a factor cools every motion of a kind alike. So under factors
   alone the motions that the draws heat most stand hot and the others cold, with each kind's mean heat on its bar.
   On the published ice at 240 K the factors alone read 0.9195 ± 0.0002 g/cm³ where nothing pushes, under T4's bar.
   A bath that draws its own noise brings every motion to its temperature at the bath's rate. `g_noise(g0, g1)`
   gives the rates a ps, travel's and the turnings'; the host has 10 and 40. With both at zero each bath is its
   factor, as S5s's is, and the walk is the second edition's by bits. Each bath is steered: its own temperature moves
   by `(dt/hold)(T − heat)` a step. A bath's draw is one of three values in every walk, by a key that no side has.
6. **The push is the host's**, at two strained boxes, as `walk5s.mjs` reads it. The kernel lays the sides for it with
   each molecule carried whole by its middle: the spread is not stretched.
7. **A molecule with no spring read has the free width.** A spring at or under zero has it too.
8. **The four wells are the gate's**, in its own arithmetic (`wells5g.mjs`), with the kernel's draws and the
   kernel's width. A weak wall of 25 kJ/mol/Å⁴ keeps the bond, as the trial's walked wells have it. A copy meets no
   other, so the wells' bath has noise, 10 a ps on each kind, steered over 1 ps.
9. **Refusals**, counted, with the last code kept: 1 no rigid water alone, 2 the kind of draw, 3 no start for the
   scene as it stands, 4 a width or a mode out of its bounds, 5 a temperature, 6 a count of steps, 8 law 0.

## 4. Build, precisely
**B1. The module.** `build_s5g.sh` stages what `build_s5s.sh` stages, then `src_s5g/` and `src_s5n/9v_count5.wat`.
`src_s5g/` holds `00_memory.wat`, the fork `99_water5.wat` and the new `9z_spread5.wat`. The memory is 5,300 pages:
S5s's 5,058, 16 of `$GW5` at `0x13C20000`, 226 of the count at `0x13D20000`. The fork has two edits. The pass
`$m_forces` is named `$m_pass0`, and the step's bath runs where `$g_bath` has not. A new `$m_forces` stands in
`9z_spread5.wat`: it calls `$g_pass` where the spread stands and `$m_pass0` elsewhere.

**B2. The draw.** `mix(z)`: `z ^= z >> 30`, `z *= 0xBF58476D1CE4E5B9`, `z ^= z >> 27`, `z *= 0x94D049BB133111EB`,
`z ^= z >> 31`, in 64 bits. The word of a key is `mix(mix(seed + 0x9E3779B97F4A7C15 (step + 1)) ^
(0xD1B54A32D192ED03 (6 molecule + motion + 1)))`. A coin is +1 where bit 63 is clear and −1 where it is set. Of
three values, the word modulo 6 gives −√3 at 0, +√3 at 1 and 0 elsewhere. Motions 0 to 2 are travel along x, y, z
of the box, and 3 to 5 the turnings about the molecule's own x, y, z.

**B3. The frame.** `a` and `b` are the arms from the oxygen. `p = a + b`, `q = a − b`, `z = p/|p|`, `x = q/|q|`,
`y = z × x`. The centre is `O + (m_H/M) p`, and `d_a` a site's arm from it. The moments are the count's.

**B4. The lay**, side `σ = ±1`. `t = σ w_0 (c_0, c_1, c_2)`. `w = σ (w_1 c_3 x + w_2 c_4 y + w_3 c_5 z)`.
`θ² = w·w`. `S = sin θ/θ` and `C = (1 − cos θ)/θ²` by `u ← 1 − θ² u/((2k)(2k + 1))` and
`u ← 1 − θ² u/((2k + 1)(2k + 2))`, `k` from 9 down to 1, `C` half its `u`. A site's shift is
`δ_a = S (w × d_a) + C (w (w·d_a) − θ² d_a)`, and it stands at `(r_a + t) + δ_a`.

**B5. The way back.** `f_a` is the side's push on site `a`. `ΔN = Σ δ_a × f_a`.
`α = x (x·ΔN)/I_x + y (y·ΔN)/I_y + z (z·ΔN)/I_z`. The site takes `f_a + m_a (α × d_a)`. `F5` holds half the sum of
the two sides. The potential is half the sum of the two sides', and the pass returns half the sum of their sizes.

**B6. The pass.** Mode 1, the spread walk: the places kept, the draws, the two sides, the places back, then at a
k-th step that is a whole look the middle's pass for `V`, then B5. Mode 2, the classical walk: at such a step the two
sides for `V_s`, then B7's reading of the springs, and always the middle's pass last, whose pushes move the walk.
The gap's sums take `V_s − V` once a step. Mode 0 and a scene of another size than the start's give `$m_pass0`
alone.

**B7. The widths.** `g_widths` takes four squares, Å² and rad², each at or over zero, the turnings' sum at most
1/9. `g_wide(k, m, T)` is a spring's: `ħ² ACCEL/(12 m kT)` at `k ≤ 0`; else `ω = √(k ACCEL/m)`, `f = ħω/2kT`,
`(kT/k)(f (1 + e)/(1 − e) − 1)` with `e = exp(−2f)`, and under `f = 1/32` the free width times
`1 − (f²/15)(1 − 2f²/21)`. Under `g_own` each molecule keeps four sums of `c (P⁻ − P⁺)/(2 w)` and four of `c²`,
travel's over its three draws. `P` is the side's whole push along the box's axes or its whole moment about the
molecule's own. At each reading the sums are multiplied by `1 − 1/keep` and take the step's. The spread walk reads
at every step, and the classical walk at the gap's steps. The width is `g_wide` of their ratio, with the molecule's
mass or moment.

**B8. The baths.** With `g_baths` and S5s's bath both on, after the step's forces: `V` is a molecule's
mass-weighted velocity, `L = Σ m_a d_a × (v_a − V)`, `ω_k = (L·e_k)/I_k`. The heats are `M Σ|V|²/(ACCEL k_B D)`
with `D = 3n`, or `3n − 3` where the bench holds the drift, and `I_k Σ ω_k²/(ACCEL k_B n)`. Each factor is S5s's
`λ` on its own heat, with the bath at `T` plus the kind's shift. A site's velocity gains
`(λ_0 − 1) V + Σ (λ_k − 1) ω_k (e_k × d_a)`. Under `g_baths(on, hold)` with a hold over zero, ps, a kind's shift
gains `(dt/hold)(T − heat)` at each step, from the heat that its factor is formed on. `g_baths` clears the shifts.

**B8'. The baths' noise.** `g_noise(g0, g1)` keeps two rates a ps, each from 0 to 1,000: `g0` for travel, `g1` for
the three turnings. A kind whose rate is 0.0 has B8's factor and B8's steer. A kind whose rate is over 0.0 has a step
of the bath's own in the place of its factor, in this order. `e = exp(−g dt)` by the law's exponential. `T_k` is `T`
plus the kind's shift, and 0.0 where that is under 0.0. `a = √(((1 − e²)(ACCEL k_B T_k))/m)`, `m` the molecule's mass
or the moment. The draws: `ξ` is −√3, +√3 or 0 by the word modulo 6, as B2's three values, whatever the sides' kind.
Its word is B2's with the key's number `2³² + 6 molecule + motion + 1`, the motions 6 to 8 travel along x, y, z and 9
to 11 the turnings: bit 32 stands in no side's key, so no bath's draw is a side's. The step is the
one under way, `steps5 + 1` in the middle of the move. Where the bench holds the drift, travel's draws lose their
mean over the molecules, axis by axis: the sum from 0.0 over the molecules ascending, over `n`. Then for each
molecule `V' = (e V) + (a ξ)` on each axis and `ω_k' = (e ω_k) + (a_k ξ_k)`, and a site's velocity gains
`(V' − V) + Σ (ω_k' − ω_k)(e_k × d_a)`. The kind's heat is half the sum of its heats before the draw and after it.
That heat is what `g_read` gives and what the steer takes. `g_start` sets both rates to 0.0. The draws stand in a
region of their own, six a molecule, and `g_digest` takes them where a rate is over 0.0.

**B8''. The draw stands in the middle of the move.** Where the four baths stand and a rate is over 0.0, the step after
its kick is: a travel of `dt/2` (`p = old + v (dt/2)`, SHAKE, `v = (p − old)/(dt/2)`); the four baths by B8 and B8',
on the places and the velocities there, with `e = exp(−g dt)` of the whole step; a travel of `dt/2` from the new
velocities; then `steps5 + 1`, the forces and the rest. No bath runs at the step's end. A kind whose rate is 0.0
beside one whose rate is not has its factor in the middle too. The step's sum `bsum_step` goes on over the two
travels and `bsum5` takes it over `dt/2`. Where the bench holds the drift, `k_steps` takes the travel's mean off
after the step, as it did. With both rates at 0.0 the travel is one, the baths stand at the step's end, and every bit
is B8's. For a spring this step gives the places the bath's heat at every step and rate, and the velocity in the
middle has it before the draw and after it (`lean/CIRISHolon/Bath.lean`, `mid_keeps`, `mid_place`).

**B9. The sides for the push.** `g_side(σ, sx)` writes the sites of side σ, or of the middle at 0, each molecule
moved whole by `(sx − 1)` times its middle's centre along x and y.

**B10. T2's spring.** `g_spring(K)` keeps every centre as a home. Each pass then adds `½K|R − home|²` on the centre
that stands, laid or not, and its push by the masses.

**B11. Calls.** `g_start(kind, seed)`, `g_mode`, `g_widths`, `g_own(on, T, keep)`, `g_baths(on, hold)`,
`g_noise(g0, g1)`, `g_every`,
`g_spring`, `g_side`, `g_fill(step, n)`, `g_draw(step, molecule, motion)`, `g_wide`, `g_width(molecule, kind)`,
`g_read`, `g_digest`, `g_base`, `g_refusals`, `g_why`. `g_read(k)` gives the looks at the gap, its sum and its
squares' sum, the last `V_s` and `V`, the four heats, their sums and count, the widths given, the unit of action,
the moments and the mass, the four shifts, the hold and the two rates. The referee is `water5/spread5g.rs` on
`Mirror`, and `pin5g` writes `pins5g.json`: the scripts `zero`, `spread`, `three`, `own`, `spring`, `refuse` and
`noise` (`PINS5G_SHAPE.md`).

## 5. Done when
`node gate5g.mjs` is green twice with equal lines but the cost's, and `node plants5g.mjs` catches every fault.

| test | the bar, written before the kernel's build |
|---|---|
| T0 bits | every script's records are the pins'; 4,096 draws of each kind are the gate's own whole numbers'; of 360,000 draws a kind each value's count stands within 3 of its error |
| T1 zero | 120 waters of law 7, 40 steps, widths of zero: places, velocities, pushes and both energies are `kernel_s5s.wasm`'s by bits, on every look, on a beat of 4 steps, with the sides read, and with the spread off. The slope: the push and the moment on three molecules are minus the slope of the spread potential under a move and a turn of 1e-4, within 1e-5 of the largest, by each kind of draw |
| T2 a spring | 120 waters free of each other, each in its own spring, 240 K, `ħω/kT` of 1, 3 and 5: the spread of the place and the potential within 1% of `(3ħ/2Mω) coth f` and `(3ħω/4) coth f`, and `V_s − V` within 1% of `3Ks²/2`, by a given width, by the molecule's own, and by its own under the classical walk, whose potential is `3kT/2` |
| T3 the wells | the trial's four joined wells, with the wall, against exact grid states, coins and three values: the free energy added and the outward move over the exact, with errors; three values are kept where both stand nearer the exact by more than two errors on the four wells' mean, else coins. The gate's own checks: the grid's states within 0.002 kJ/mol of Morse's levels and a pendulum's where the two are apart; each kind's sums within 8% of the exact on the four wells' mean; each walk's outward move within 15% of the exact and its heats within 1 K; the classical walk at the classical sum within 4 errors |
| T4 a published ice | `map5g.json`'s pairs are the published formula's within 1e-9 hartree; a side's sites keep their shape within 1e-9 Å at a stretch of 0.002, and its centre is carried with its middle's within 1e-9 Å; a side's sites are the turn of B4 in the gate's own arithmetic within 1e-9 Å; 600 molecules at 240 K, by coins and the trial's four widths, read 0.925 ± 0.002 g/cm³ where nothing pushes and −55.03 ± 0.05 kJ/mol at 22.0 Å |
| T5 the heats | 120 waters of law 7 at 300 K, their own widths, the kind of draw that T3 keeps, a step of 5 fs, a hold of 0.25 ps, 20 ps past 2 ps: each kind's mean heat within 1 K of the bath; the same on every long walk past 10 ps; law 7's long walks are by the kind that T3 keeps |
| T6 the cost | a step of the spread walk with a third look at every 20th step costs at most 2.2 of S5s's: a column of ice of 600 molecules of law 7 at 22.0 Å, 5 fs, each molecule's own widths, the median of five processes |

A reading meets a bar `x ± y` where it stands within `y` of `x`. T4's walks and the long walks' T5 are read from
their logs in `s5g_runs/`.

**The baths' noise**, each bar written in `water_runs/notes/BATHS.md` or `BATHS2.md` before its run. The control is
the published ice at 240 K, 600 molecules, coins, the trial's four widths. T4's walks are N3's at 5 fs.

| test | what | the bar |
|---|---|---|
| N0 the second edition | the second edition's 288 records on this module, the rates at zero | by bits, every record |
| N1 the noise by bits | the script `noise`, 120 waters, 40 steps, rates of 10 and 40 a ps; the baths' draws by their keys in the gate's whole numbers; the sides' draws beside a walk with rates of zero | by bits |
| N2 the noise's heats | 120 waters of law 7 at 300 K, widths of zero, rates of 10 and 40, no steer, four seeds of 70 ps past 2 ps | each kind's mean heat within 1.5 K of 300 K; each kind's fourth moment of velocity over its squared second within 3 errors of 3 |
| N3 the control | sides of 22.0 and 22.3 Å, 60 ps past 10 ps hot, read from 10 ps: at 5 fs, at 2.5 fs, and at 5 fs with rates of 20 and 80 | at 5 fs 0.925 ± 0.002 g/cm³ where nothing pushes, and 0.9301 ± 0.0020 g/cm³ and −54.90 ± 0.05 kJ/mol at 22.0 Å; at 22.0 Å the three agree within two joint errors in both, pair by pair |
| N4 the control's heats | the gate's own walk of T5 under the noise, and T5 on every walk of N3 | each kind's mean heat within 1 K of the bath |
| N5 the noise's cost | a step of 600 waters under the noise over a step of the second edition's, the median of five processes | at most 1.10 |
| N6 the noise's spring | one spring under the step's linear map, no module, at `ω τ` of 0.28, 0.56 and 0.85 and `g τ` of 0.05, 0.2 and 0.8 | `m⟨x²⟩ω²/kT = 1` within 1e-9 |

**Planted faults**, each an edit of texts of one match: one side only; the moment not sent back; the turns about two
axes with their widths changed over; the free width for all; the classical walk's own springs not read; one bath for
all (the turnings take travel's factor); a draw's key used twice; the push with the spread stretched; the gap read at
every pass. For the noise: a rate of zero that still draws; the turnings' draws keyed as travel's; the factor kept
beside the noise; the draw at the step's end, on the module and in N6's spring; rates of zero, where the control's
reading stands under the bar; a steer with the sign turned.

## 6. First measurements
| reading | estimate | bar | built if missed |
|---|---|---|---|
| law 7's liquid, a bath of 300 K, four slabs of 600 molecules, each molecule's own widths | 0.996 ± 0.003 g/cm³ on trial's foretelling | its error at most 0.003 | more walks |
| law 7's ice at 240 K, sides of 22.1 and 22.3 Å, where nothing pushes | 0.902 ± 0.003 g/cm³ foretold at 235 K | its error at most 0.003 | a third side |
| the classical walks beside both, the same baths | the liquid 1.007 ± 0.001, the ice 0.927 ± 0.001 by S5s's bath | | |
| the molecules' own widths in the published ice, their mean a kind, over the trial's four, which its count gave | 1 | within 0.2 of 1 | the count's widths stay the host's |
| the free energy the spread adds, by the mean of two ends, liquid and ice | none | its error told | |

Real water is looked at once, when these stand, and is told met or missed.

## 7. Tasks
1. The referee `spread5g.rs`, its test and `pin5g`.
2. `src_s5g/`, `build_s5g.sh`, the kernel by the pins' bits.
3. `gate5g.mjs`, `scripts5g.mjs`, `wells5g.mjs`, `plants5g.mjs`, `step_time5g.mjs`, `map5g.mjs`, `PINS5G_SHAPE.md`.
4. `walk5g.mjs`, T4's walks, then the first measurements.
5. `S5G_RESULTS.md`, the register's statement, `CAMPAIGNS.md`, the CI block.

## 8. What the build changed in this brief
Each line is a change of this text made while the kernel was built, with its reason. No bar of T0 to T6 moved. Line
13 tells how N3's and N5's moved, before any walk of the step that they read.
1. **The baths steer** (choice 5, B8, `g_baths(on, hold)`). A scratch walk of 120 waters under the four factors alone
   read the turnings 7 K over a bath of 300 K. T5's bar of 1 K stood before it and stands.
2. **T5's walk** is 20 ps past 2 ps at 5 fs, where the first text has 2 ps past 1 ps. The long walks step at 5 fs,
   and a mean over 2 ps of 120 waters scatters by more than the bar.
3. **T1 gains the slope**, and T2 gains `V_s − V` and the classical walk's own width. Their bars were written after
   scratch looks read 9e-8 and 8e-14, and before the gate's first run. T2's closed form of the place counts its three
   ways, `(3ħ/2Mω) coth f`. T1's beat is 4 steps with the third water's looks twice a beat.
4. **T3's wells have the wall and a bath with noise** (choice 8). With a factor alone the classical walk of the wells
   read the place 0.028 of the exact move off, and a copy left the second well. T3's own checks of the gate were
   written after scratch looks of the sums and the walks, and before the gate's first run.
5. **The classical walk reads its own springs** (B6, B7). Without it the classical end of the free energy reads
   `V_s − V` at the free widths, which are not the spread walk's.
6. **The control's map is `map5g.json`**: tier S5q names the price module. `--map` stands for the first text's
   `--law q`.
7. **The first form's widths are the host's** (`g_widths`). Their renewal from the count's width on the walk waits
   for S5c, which mends the count's step. Part 6 reads the molecules' own widths against the trial's four in its
   place.
8. **Nine faults are planted**, the first seven, the classical walk's own springs not read, and the turns about two
   axes with their widths changed over. T4 forms the turn again in the gate's own arithmetic.
9. **The baths draw noise** (choice 5, B8', N0 to N5), by the note `water_runs/notes/BATHS.md`. The second edition's
   288 records hold by bits at rates of zero. No bar of T0 to T6 moved. T6 reads its cost under the noise.
10. **A bath's key has bit 32 of its number set** (B8'). The motions 6 to 11 with B2's number `6 molecule + motion +
   1` are the next molecule's sides: under three values a bath's draw on one molecule is its neighbour's lay.
11. **Five faults are planted for the noise**, fourteen in all. The fault of N3 edits no text: the gate reads the
   control's walks with rates of zero.
12. **A noisy kind's heat is `m⟨v (v + v')/2⟩`** (B8'), where `BATHS.md` writes the mean of the heats before and
   after. Under the mean the control reads −55.436 ± 0.011 kJ/mol at 22.0 Å, 0.41 under N3's bar, and 120 free waters
   in springs have places at 0.909 of the bath at 40 a ps. Under this heat the springs' places read 0.998 to 1.002
   of the bath, and the control −55.072 ± 0.016 kJ/mol. `water_runs/baths/REPORT.md`, on the branch
   `claude/water-runs-32`, holds both. Line 13 takes this line back.
13. **The draw stands in the middle of the move** (B8''), by the note `water_runs/notes/BATHS2.md`, which gives the
   reason and moves N3's bars openly, before any walk of this step. The kind's heat is again the mean of the heats
   before the draw and after it. N5's bar is 1.10, for the second SHAKE. N6 and two faults are added, sixteen in all.
14. **N2 walks four seeds of 70 ps**, changed after its first reading and with its bar as it was. One seed of 20 ps
   has an error of 1.4 K on a turning's heat beside a bar of 1.5 K, and read 303.03 K on one of the four.
