# Brief 35: the ring of copies

The ring is the exact referee of the nuclei's motion. The count (`COUNT.md`, `COUNTED.md`) reads what the motion
adds to a classical walk and leaves out how the structure answers. The spread walk (`SPREAD.md`) keeps one copy
and its spread. A ring of copies walks the answer whole, at `P` times the cost of the classical walk, and the
other two are read against it. A number "on trial" was computed outside the tree on the kernel's own pass. It is
built: `kernel_s5i.wasm`, `S5I_RESULTS.md`, 6 of 6 tests.

## 1. What it does

- **It walks `P` copies of a column as one ring.** Each nucleus is tied to itself in the next copy by the spring
  `m·(P·kT/ħ)²`. The mass and Planck's constant fix the spring, and `P` is the only number that is picked.
- **A ring has at least three copies.** With two copies the next copy and the last are one copy, and the ring is
  a line. `i_open` refuses fewer than three.
- **The mean over the copies is the quantum mean**: the density, the energy and the push on the sides, with the
  structure's answer in them.
- **A ring of four or eight is read whole.** The count hears the classical walk at the same place. Its part for
  `P` copies, the springs' own sum, stands beside its whole, and their ratio is the share that `P` copies hold.
  The ring's move from the classical walk, over that share, is the whole move.
- **What it hands up**: the published ice as the control, and law 7's ice and liquid, each with its error.
- **The demo**, `node ring5i.mjs ice8 --demo`: eight copies of 480 molecules of law 7's ice for 0.2 ps, a row of
  density, energy and push on the screen.
- **Not in it**: two like nuclei that change places; the arms' own motion, which the law's words hold; flow and
  spreading in time, which a ring does not have.

## 2. Basis and justification

A published rigid water, TIP4PQ/2005, is the control. Its maps are laid in law 6's seat, and the kernel's own
pass walks it. Its ice of 600 molecules at 240 K, held at a side and free in height, on trial:

| what the build stands on | number |
|---|---|
| classical, where nothing pushes on its sides | 0.9522 ± 0.0005 g/cm³ |
| the spread walk, where nothing pushes | 0.9251 ± 0.0006 g/cm³ |
| what eight copies hold of the push by the spread walk's spectrum; four | 0.939; 0.793 |
| eight copies as walked, foretold from the three lines above, where nothing pushes | 0.9268 ± 0.0010 g/cm³ |
| the push foretold for eight copies at 22.0 Å; at 22.3 Å | +60 ± 8 MPa; −78 ± 8 MPa |
| four copies on trial at 22.0 Å; at 22.3 Å | 0.9366 ± 0.0012, +100 ± 8; 0.9260 ± 0.0012, −55 ± 7 |
| a pass holds nothing from one step to the next: two copies in one instance in turn, and each alone | the same bits |
| a mover in the host's doubles with one copy against `k_steps`, 6 steps, law 7 and the control | the same bits |
| four copies of 600 molecules, a ps: law 7; the control | 52 s; 30 s of a processor |

**The mover's own error, on trial.** For one spring `Ω` under the pass's kick at 5 fs the stationary spread is
solved mode by mode. With a bath stroke in every one of four inner steps the middle of the ring reads
`(Ω·dt)²/(12·P)` too wide: 2.0% at `ħΩ/kT` = 5, 300 K, four copies. With one stroke a step, in the middle,
between mirrored inner steps, the middle is exact and the whole spread stands within 0.5% for 3 to 16 copies at
`ħΩ/kT` of 1 to 5. Copies at the true mass read 1.6 to 3.0% too wide there, and eight and sixteen copies at
`ħΩ/kT` = 5 leave the bounds of the walk. A free ring's mode `k` is drawn narrower by `(ω_k·di)²/4` of its
spread, `ω_k = 2·√P·(kT/ħ)·sin(πk/P)` and `di` the springs' own step: for eight copies at 240 K the top mode
loses 1.2% at 1.25 fs and 0.31% at 0.625 fs.

**The rigid molecule's constants.** A rigid molecule's turnings are a curved space, and the springs join nuclei
through the straight space about it. From the three moments alone, with `A₁ = Σ 1/I_a`,
`A₂ = Σ I_a/(I_b·I_c)` and `S = A₁ − A₂/2`, the curved space's own curvature:

- a free molecule's kinetic energy is `3kT − ħ²·S/12`: the form read by the middle has the constant
  `cc = −ħ²·S/12`;
- the form read by the springs has the constant `cs = +ħ²·A₁/8` where the copies are many;
- `P` copies lack `cg/P` of it, `cg = ħ²·(A₁ − A₂/4)/2`, at first order in `ħ²` and in `1/P`;
- a free molecule's springs hold `3(P − 1)·kT + (cs − cc) − cg/P` over the copies, and at three copies the
  rigid part is `ħ²·A₁/24`.

For law 7's molecule (moments 0.6348, 1.8032 and 1.1684 u·Å²) `cc` is −0.0373 and `cs` +0.1505 kJ/mol, and the
rigid part is 0.050 at three copies, 0.085 at four, 0.136 at eight and 0.188 kJ/mol where the copies are many.
On trial a ring of three of the control's turnings alone, drawn by chance at 240 K, holds 0.077 ± 0.006 kJ/mol
past `6kT`, where the first order gives 0.051: the next order adds some 0.025 kJ/mol at three copies.

**What `P` copies hold of one spring**, `x = ħω/kT`, `l_k = 4P²·sin²(πk/P)`: the free energy over `kT`
`Σ ½·ln(1 + x²/l_k)` and the energy over `kT` `Σ x²/(l_k + x²)`, `k` from 1 to `P − 1`. The whole is
`ln(sinh(x/2)/(x/2))` and `(x/2)·coth(x/2) − 1`. At `x` = 1 four copies hold 0.932 of the free energy.

## 3. Choices made here

1. **The module is the ring's own arithmetic and nothing else.** It holds the copies' places, velocities and
   forces. A host lays each copy in an instance of the law's module and takes the pass's forces. No law's module
   changes, and one host serves law 7 and the control.
2. **A copy walks at `P` times its own mass.** The spread of places does not hang on that mass, only the springs
   do. A copy moves no faster than the classical walk, and the step stays 5 fs.
3. **The springs have a step of their own**, an eighth of the pass's, with the molecules' travel between kicks.
4. **One stroke of the bath a step, in the middle of the travel.** The inner steps mirror each other about it.
   Each nucleus has its own stroke from a generator of whole numbers, and the travel's arms take off what would
   stretch them. A draw has mean 0, variance 1 and a Gaussian's fourth moment, 3. The seed stands in the row, so
   a walk is walked again by bits.
5. **The kinetic energy is read by the middle of the ring**: the pull on each copy's centre against its place
   off the ring's mean centre, and its twist against its turning off the ring's mean frame, with the rigid
   constant. The reading by the springs between nuclei is ten times as loud and stands beside it in the row.
6. **The push is read by the middle of the ring**: every copy of a molecule moves by the oxygens' mean place
   times the stretch, and no spring is stretched.
7. **A ring is read beside the count's part for its own `P`.** The count hears the classical walk at the same
   place. Its shares of the heat are weighed once by the whole count and once by the springs' own sum for `P`
   copies, each frequency as the walk's step shows it put right, `w = (2/t)·sin(W·t/2)`. The ratio of the two
   energies is the copies' share. A spring's push is its energy times how its frequency moves with the volume,
   so the share carries the density and the push too where the frequencies move alike. The ring's move from the
   classical walk, over the share, is the whole move.
8. **Passed over**: the ring's own modes, which rigid molecules do not have; copies in one instance in turn,
   which saves memory and no time; a bath stroke in every inner step, which reads the middle too wide; S5's
   sweeps for a ring's travel, which cost 32 µs a molecule a copy a step where the glide costs 1.9.

## 4. Build, precisely

- **B1, the module.** `kernel_s5i.wasm` by `build_s5i.sh` from `src_s5i/`: `00_memory.wat` and `9i_ring5.wat`.
  It imports nothing. Exports begin with `i_`. It holds up to 16 copies of up to 1,200 molecules of three
  nuclei, 72 bytes a molecule in a copy, as S5 lays them.
- **B2, the law's numbers.** `i_law(mO, mH, OH, HH, E, L)` takes the masses, the arm, the hydrogens' distance
  and the law's units of energy and length from the law's own record. `ħ = L·√(E/(ACCEL·1822.888486))`, the
  count's own form. It sets the moments, the constants `cs`, `cc` and `cg` of section 2 and the arms' own matrix
  at rest.
- **B3, the start.** `i_open(P, n, T, dt, inner, γ, seed) → i32` opens a ring and draws the velocities. It
  refuses with `i_why`: 1 `P` under 3 or over 16; 2 no law; 3 `n` outside 1 to 1,200; 4 a `T`, `dt` or `γ` that
  is no number or not positive, or `inner` odd or outside 2 to 64. `i_one(n, dt)` opens one copy without springs
  and bath: the classical walk's own mover, for I0 alone, and every reading of a ring refuses it.
- **B4, the step.** `i_move()`: the kick by the pass's force, `v + ((f·a)·dt)`, `a = ACCEL/(μ·m)`, `μ = P`. Then
  half the inner steps, the bath, the other half. An inner half is: travel `di/2`; `inner/2 − 1` times the
  springs' kick `di` and travel `di`; the springs' kick `di`; travel `di/2`; `di = dt/inner`. A ring's travel is
  the glide: the places move by `v·t`, the arms come back to their lengths by steps of the inverse of the arms'
  own matrix at rest, at most 50, until each stands within 10⁻¹² of its length, and `v = (p − old)/t`. The glide
  ends at the places of S5's sweeps within 10⁻¹² Å. One copy takes the kick and one travel of `dt` by S5's own
  sweeps in S5's order, S5's step by bits. `i_hold(1)` takes the ring's drift off each step.
- **B5, the springs.** The kick on a nucleus is `k·((next + last) − 2·r)`, `k = m·(P·kT/ħ)²/ACCEL` kJ/mol/Å².
- **B6, the bath.** `v ← c·v + √((1 − c²)·P·kT·ACCEL/(μ·m))·ξ`, `c = e^(−γ·dt)`. `ξ` is the sum of four draws
  of xoshiro128++ less its mean, times `2⁻³¹` where the top bit of a fifth draw is set and `√2·2⁻³²` where it is
  clear: mean 0, variance 1 and fourth moment 3 by whole numbers.
- **B7, the readings.** `i_read(k)`, a molecule: 0 the potential; 1 the kinetic energy by the middle with `cc`;
  2 the springs' energy over the copies; 3 the kinetic energy by the springs, `3P·kT` less 2 and `cs − cg/P`
  more; 4 the centre's part of 1; 5 the centre's part of a known spring; 6 the centres' spread, Å²; 7 the
  hydrogens' spread, Å²; 8 the copies' speeds as a temperature, K. `i_free()` is the closed form of a free
  molecule's springs. `i_spread(s, k)` lays copy `s` moved for the push. `i_push(e₊, e₋, k, ρ)` is
  `((2kT − (e₊ − e₋)/2k)/(2·m/ρ))·1660.53906717` MPa, `m` = 18.015·1.66053907.
- **B8, the count's parts.** `i_part(x, P, kind)` is the springs' own sum for `P` copies and `i_all(x, kind)`
  the whole, kind 0 the free energy and 1 the energy, over `kT`. `i_part` gives 0 for fewer than three copies.
  The logarithm, the exponential and the sine are the module's own series, so the referee has the same bits.
- **B9, a known spring.** `i_seat(a)` lays every copy at rest on a grid of `a` Å. `i_well(Ω²)` holds each
  nucleus to its seat by `m·Ω²/ACCEL`, so the centre swings at `Ω` in three directions and the molecule turns
  about its seat. `i_walk(n)` takes `n` steps under that field. `Ω²` = 0 is a free molecule.
- **B10, the host.** `ring5i.mjs` starts `P` instances of the law's module and two more at the sides times
  1 ± 0.002. A walk begins from the classical rest at its place, its heights times a factor. The density and the
  energies are read each 0.05 ps and the push each 0.125 ps. A row holds their means over the last two thirds
  with errors by five blocks, each ps of the walk, the seed and the hashes. `--classical` walks one copy on from
  the same rest by the law's own steps in the law's own bath, heard by the count of a module that
  `build_s5n.sh` lays past the law, a part each 5 ps. `read` sets every ring beside its classical walk and
  carries it to all copies.
- **B11, the referee and the gate.** `ring5i.rs` holds the same arithmetic in the same order. `pin5i` writes
  `pins5i.json`: a script of calls and each call's bits. `gate5i.mjs` plays the script on the module and holds
  the module to its own arithmetic of the closed forms. `step_time5i.mjs` times a step. `plants5i.mjs` plants
  the faults.

## 5. Done when

| test | green iff |
|---|---|
| I0 one copy | the module is its pins at every call; one copy of 120 molecules of law 7 without springs and bath is `k_steps` at each of 20 steps by bits: places, velocities, forces, potential |
| I1 a free molecule | 3 copies of 1,200 free molecules at 240 K: the springs' energy over the copies within 1% of `6kT + ħ²·A₁/24`, the centres' spread within 1% of `ħ²·(P² − 1)/(4·P²·M·kT)`, the speeds within 1% of 240 K; the constants are the gate's own arithmetic within 10⁻¹², and a free molecule read by the middle is `3kT − ħ²·S/12`; held at its seats at `ħΩ/kT` = 3 and 5, 300 K, 4 and 8 copies: the kinetic energy by the middle within 1% of six motions' closed form for `P` copies |
| I2 a known spring | `ħΩ/kT` of 1, 3 and 5 with 4, 8 and 16 copies at 300 K and 5 fs, nine walks: the centre's energy within 1% of the closed form for `P` copies, and carried to all copies by the count's share within 1% of the exact; the count's parts are the gate's own sums within 10⁻¹² |
| I3 the published ice | eight copies, 240 K, 5 fs, 22.0 and 22.3 Å, begun 5% light and from the classical rest, means over the last two thirds: the two beginnings agree and the two halves of the last two thirds agree, each within 3 joint errors; the density where nothing pushes and the two pushes stand within 2 joint errors of 0.9268 ± 0.0010 g/cm³, +60 ± 8 and −78 ± 8 MPa |
| I4 cost | the median of five processes: a step of four copies of 600 molecules of law 7 costs at most 1.15 times four passes |
| I5 three | `i_open` refuses 2, 1, 0, −1 and 17 copies, nothing walks or reads after a refusal, and 3, 4 and 16 open |

**Planted faults**, one edit each, and the test that reads it. In the module: a spring's constant halved (I2);
the count's part for `P` copies left out (I2, carried to all copies); the rigid constant left out (I1); copies
at the true mass at 5 fs (I2); a ring of two let through (I5); the kick's step doubled (I0). In the rows of I3:
a walk by another module; one beginning 0.015 g/cm³ denser; a walk whose density falls 0.05 g/cm³ over its
length. Each is planted in each of the four walks in turn.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FI1 the control's ice, eight copies read whole, where nothing pushes | 0.9251 g/cm³ | the spread walk's ± 0.0006 and its own error | reported as read; the spread walk's first risk stands |
| FI2 law 7's ice at 240 K, four copies read whole, beside its classical walk | 2.5 to 3.3% less | its error 0.2% | reported as read |
| FI3 law 7's liquid at 300 K, four copies read whole, beside its classical walk | 1.0 to 1.5% less | its error 0.3% | reported as read |
| FI4 law 7's liquid, the energy the nuclei add, kJ/mol a molecule | 5.4 to 5.9 | its error 0.1 | reported as read |
| FI5 a ps of four copies of 600 molecules of law 7, s of a processor | 52 | 72 | reported as read |
| FI6 a free molecule's springs past `3(P − 1)·kT`, kJ/mol | 0.188 | 0.02 | the rigid constant is wrong and is derived anew |

**What is not claimed.** The reading by the middle holds for a held molecule within 1% of its size. The reading
by the springs is of first order in `ħ²` and in `1/P`: for a held molecule at `ħΩ/kT` = 5 with eight copies it
stands 0.24 kJ/mol under the middle's on trial, and it is no check at that size. The closed form of a free
molecule's springs is of first order too. The classical walk beside a ring is S5's own, whose step reads a
turning of 800 cm⁻¹ some 15% too wide at 5 fs. The copies' share is read on the classical walk's spectrum, one
end of the road, and it carries the density only so far as the frequencies move alike with the volume.

## 7. Tasks

1. The referee and its pins. 2. The text, the gate, the faults. 3. The published ice, four walks. 4. Law 7's
   ice at 22.1 and 22.3 Å, the spread walk's own sides, and its liquid at 300 K, four copies, read whole.
   5. The spread walk read against them. 6. `S5I_RESULTS.md`, the register, the statements.

## 8. What the build changed

Each change stands here with its cause. Items 1 to 9 follow no reading of a walk of I3 or of law 7. Item 10
follows the scatter of the first walk of I3 and no mean of it. Item 11 follows the reading of the two walks at
22.3 Å.

1. **FI6 is read and missed, and the rigid constants are derived anew.** Three copies of free molecules hold
   0.062 ± 0.017 kJ/mol past `6kT` on trial, and the forecast was 0.188. The forecast is the limit of many
   copies. `P` copies lack `cg/P` of it, and the springs' form reads `cs − cg/P`. Section 2 holds the new sums.
2. **I1's second part is withdrawn.** It asked the kinetic energy by the middle and by the springs within
   0.08 kJ/mol for a held molecule. On trial the springs' form stands −0.10 ± 0.03 kJ/mol off at `ħΩ/kT` = 3
   with four copies and −0.24 at 5 with eight: its error of second order is of that size. I1 reads the middle's
   form against the closed form in its place, within 1%.
3. **The springs' step is an eighth of the pass's**, where the draft had a quarter: section 2's last line of the
   mover's error.
4. **A ring's travel is the glide.** S5's sweeps cost 32 µs a molecule a copy a step, more than the passes of
   four copies. The glide costs 1.9 µs and ends at the same places within 10⁻¹² Å. One copy keeps S5's sweeps.
5. **The whole is the classical walk and the ring's move over the copies' share**, where the draft added the
   difference of the count's whole and its part. The count on a classical walk reads too much, because the
   structure does not answer in it, and the ratio does not carry that. For one spring the two forms are one.
6. **The bath's draw has a Gaussian's fourth moment**, by two widths and a coin. A sum of four draws alone has
   2.7.
7. **Law 7's ice is walked at 22.1 and 22.3 Å**, the sides of the spread walk that it referees.
8. **I5 reads more**: no step and no reading after a refusal, and 0, −1 and 17 copies. **Three faults are
   planted in the rows of I3.**
9. **I3 holds a walk level and two beginnings alike within 3 joint errors**, where it had 2, before any walk of
   I3 ended. An error by five blocks is itself loose, and twelve such readings at 2 errors miss once by chance.
   The foretold density and pushes stay at 2 joint errors.
10. **The bath's rate is 0.5 a ps for a walk begun from the classical rest and 1 a ps for a walk begun 5%
   light**, where the first two walks of I3 have 2 a ps. The heavy copies slow the slab's own beat of thickness
   to 1.1 rad/ps at eight copies. A rate of 2 a ps holds that beat at its critical damping, and the error of a
   mean goes as the rate over the beat's square. The first walk's densities, a ps each, follow each other by
   0.67, 0.28 and 0.18 at 1, 2 and 3 ps, and the critical form gives 0.69, 0.34 and 0.15. The rate does not
   enter what a walk reads in the mean. A walk begun light keeps 1 a ps, so that its first swing dies inside the
   first third. The two walks at 22.3 Å stand as walked, and each row holds its rate.
11. **The rows' faults are sized anew**: one beginning 0.015 g/cm³ denser and a fall of 0.05 g/cm³ over a
   walk's length, where the first text had 0.010 and 0.03, and each is planted in each of the four walks in
   turn. The two walks at 22.3 Å read a density within 0.0016 and 0.0018 g/cm³, twice the trial's error. At 3
   joint errors I3 names the first sizes in one of the two walks and not in the other. It names a beginning
   0.012 g/cm³ denser and a fall of 0.04 g/cm³ in both.
