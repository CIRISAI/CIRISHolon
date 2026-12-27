# Brief 35: the ring of copies

The ring is the exact referee of the nuclei's motion. The count (`COUNT.md`, `COUNTED.md`) reads what the motion
adds to a classical walk and leaves out how the structure answers. The spread walk (`SPREAD.md`) keeps one copy
and its spread. A ring of copies walks the answer whole, at `P` times the cost of the classical walk, and the
other two are read against it. A number "on trial" was computed outside the tree on the kernel's own pass.

## 1. What it does

- **It walks `P` copies of a column as one ring.** Each nucleus is tied to itself in the next copy by the spring
  `m·(P·kT/ħ)²`. The mass and Planck's constant fix the spring, and `P` is the only number that is picked.
- **A ring has at least three copies.** With two copies the next copy and the last are one copy, and the ring is
  a line. `i_open` refuses fewer than three.
- **The mean over the copies is the quantum mean**: the density, the energy and the push on the sides, with the
  structure's answer in them.
- **A ring of four or eight is read whole.** The count's own part for `P` copies, the springs' own sum, stands
  beside the count's whole. The ring's reading and the difference of the two are the whole reading.
- **What it hands up**: the published ice as the control, and law 7's ice and liquid, each with its error.
- **The demo**, `node ring5i.mjs ice8`: eight copies of the control's ice, a row of density, energy and push.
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
`ħΩ/kT` = 5 leave the bounds of the walk.

**The rigid molecule's constant.** A rigid molecule's turnings are a curved space, and the springs join nuclei
through the straight space about it. With `S` the curved space's own curvature and `H` the mean bend of the
seat, both from the three moments alone:

- `S = Σ 1/I_a − ½·Σ I_a/(I_b·I_c)`, and `|H|² = Σ X_a·(1/I_b + 1/I_c)²`, `X_a = (I_b + I_c − I_a)/2`;
- a free molecule's kinetic energy is `3kT − ħ²·S/12`, the constant of the form read by the middle;
- the form read by the springs wants `+ħ²·(|H|²/8 − S/4)`;
- a free molecule's springs hold `3(P − 1)·kT + ħ²·(|H|²/8 − S/6)` over the copies.

For law 7's molecule (moments 0.6348, 1.8032 and 1.1684 u·Å²) the three are −0.0373, +0.1505 and +0.1878
kJ/mol. The same sums give 0 for a point on a sphere and `−ħ²/8I` for a turning in a plane.

**What `P` copies hold of one spring**, `x = ħω/kT`, `l_k = 4P²·sin²(πk/P)`: the free energy over `kT`
`Σ ½·ln(1 + x²/l_k)` and the energy over `kT` `Σ x²/(l_k + x²)`, `k` from 1 to `P − 1`. The whole is
`ln(sinh(x/2)/(x/2))` and `(x/2)·coth(x/2) − 1`. At `x` = 1 four copies hold 0.932 of the free energy.

## 3. Choices made here

1. **The module is the ring's own arithmetic and nothing else.** It holds the copies' places, velocities and
   forces. A host lays each copy in an instance of the law's module and takes the pass's forces. No law's module
   changes, and one host serves law 7 and the control.
2. **A copy walks at `P` times its own mass.** The spread of places does not hang on that mass, only the springs
   do. A copy moves no faster than the classical walk, and the step stays 5 fs.
3. **The springs have a step of their own**, a quarter of the pass's, with the molecules' travel between kicks.
4. **One stroke of the bath a step, in the middle of the travel.** The inner steps mirror each other about it.
   Each nucleus has its own stroke from a generator of whole numbers, and the travel's arms take off what would
   stretch them. The seed stands in the row, so a walk is walked again by bits.
5. **The kinetic energy is read by the middle of the ring**: the pull on each copy's centre against its place
   off the ring's mean centre, and its twist against its turning off the ring's mean frame, with the rigid
   constant. The reading by the springs between nuclei is ten times as loud and is kept as the check.
6. **The push is read by the middle of the ring**: every copy of a molecule moves by the oxygens' mean place
   times the stretch, and no spring is stretched.
7. **A ring is read beside the count's part for its own `P`.** The count hears the classical walk at the same
   place. Its spectrum is weighed once by the whole count and once by the springs' own sum for `P` copies.
8. **Passed over**: the ring's own modes, which rigid molecules do not have; copies in one instance in turn,
   which saves memory and no time; a bath stroke in every inner step, which reads the middle too wide.

## 4. Build, precisely

- **B1, the module.** `kernel_s5i.wasm` by `build_s5i.sh` from `src_s5i/`: `00_memory.wat` and `9i_ring5.wat`.
  It imports nothing. Exports begin with `i_`. It holds up to 16 copies of up to 1,200 molecules of three
  nuclei, 72 bytes a molecule in a copy, as S5 lays them.
- **B2, the law's numbers.** `i_law(mO, mH, OH, HH, E, L)` takes the masses, the arm, the hydrogens' distance
  and the law's units of energy and length from the law's own record. `ħ = L·√(E/(ACCEL·1822.888486))`, the
  count's own form. It sets the moments and the three constants of section 2.
- **B3, the start.** `i_open(P, n, T, dt, inner, γ, seed) → i32` opens a ring and draws the velocities. It
  refuses with `i_why`: 1 `P` under 3 or over 16; 2 no law; 3 `n` outside 1 to 1,200; 4 a `T`, `dt` or `γ` that
  is no number or not positive, or `inner` odd or outside 2 to 64. `i_one(n, dt)` opens one copy without springs
  and bath: the classical walk's own mover, for I0 alone, and every reading of a ring refuses it.
- **B4, the step.** `i_move()`: the kick by the pass's force, `v + ((f·a)·dt)`, `a = ACCEL/(μ·m)`, `μ = P`. Then
  half the inner steps, the bath, the other half. An inner half is: travel `di/2`; `inner/2 − 1` times the
  springs' kick `di` and travel `di`; the springs' kick `di`; travel `di/2`; `di = dt/inner`. A travel is S5's
  own: the places move by `v·t`, the arms are held by S5's sweeps in S5's order, and `v = (p − old)/t`. One copy
  takes the kick and one travel of `dt`, S5's step by bits. `i_hold(1)` takes the ring's drift off each step.
- **B5, the springs.** The kick on a nucleus is `k·((next + last) − 2·r)`, `k = m·(P·kT/ħ)²/ACCEL` kJ/mol/Å².
- **B6, the bath.** `v ← c·v + √((1 − c²)·P·kT·ACCEL/(μ·m))·ξ`, `c = e^(−γ·dt)`. `ξ` is the sum of four draws
  of xoshiro128++ less its mean, times `√3·2⁻³²`: mean 0 and variance 1 by whole numbers.
- **B7, the readings.** `i_read(k)`, a molecule: 0 the potential; 1 the kinetic energy by the middle with the
  rigid constant; 2 the springs' energy over the copies; 3 the kinetic energy by the springs with its constant;
  4 the centre's part of 1; 5 the centre's part of a known spring; 6 the centres' spread, Å²; 7 the hydrogens'
  spread, Å²; 8 the copies' speeds as a temperature, K. `i_spread(s, k)` lays copy `s` moved for the push.
  `i_push(e₊, e₋, k, ρ)` is `((2kT − (e₊ − e₋)/2k)/(2·m/ρ))·1660.53906717` MPa, `m` = 18.015·1.66053907.
- **B8, the count's parts.** `i_part(x, P, kind)` is the springs' own sum for `P` copies and `i_all(x, kind)`
  the whole, kind 0 the free energy and 1 the energy, over `kT`. The logarithm, the exponential and the sine
  are the module's own series, so the referee has the same bits.
- **B9, a known spring.** `i_seat(a)` lays every copy at rest on a grid of `a` Å. `i_well(Ω²)` holds each
  nucleus to its seat by `m·Ω²/ACCEL`, so the centre swings at `Ω` in three directions and the molecule turns
  about its seat. `i_walk(n)` takes `n` steps under that field. `Ω²` = 0 is a free molecule.
- **B10, the host.** `ring5i.mjs` starts `P` instances of the law's module and two more at the sides times
  1 ± 0.002. A walk begins from the classical rest at its place, its heights times a factor. A row holds the
  density, the energies and the push with errors by five blocks, the seed and the hashes.
- **B11, the referee.** `ring5i.rs` holds the same arithmetic in the same order. `pin5i` writes `pins5i.json`:
  a script of calls and each call's bits. `gate5i.mjs` plays the script on the module.

## 5. Done when

| test | green iff |
|---|---|
| I0 one copy | the module is its pins at every call; one copy of 120 molecules of law 7 without springs and bath is `k_steps` at each of 20 steps by bits: places, velocities, forces, potential |
| I1 a free molecule | 3 copies at 240 K: the springs' energy over the copies within 1% of `6kT + ħ²(\|H\|²/8 − S/6)`; held at its seats at `ħΩ/kT` = 3, 300 K: the kinetic energy by the middle and by the springs within 0.08 kJ/mol |
| I2 a known spring | `ħΩ/kT` of 1, 3 and 5 with 4, 8 and 16 copies at 300 K and 5 fs, nine walks: the centre's energy within 1% of the closed form for `P` copies, and read whole within 1% of the exact |
| I3 the published ice | eight copies, 240 K, 5 fs, 22.0 and 22.3 Å, begun 5% light and from the classical rest, means over the last two thirds: the two beginnings agree and the last two thirds are level, each within 2 joint errors; the density where nothing pushes and the two pushes stand within 2 joint errors of 0.9268 ± 0.0010 g/cm³, +60 ± 8 and −78 ± 8 MPa |
| I4 cost | the median of five processes: a step of four copies of 600 molecules of law 7 costs at most 1.15 times four passes |
| I5 three | `i_open` refuses two copies and one, and opens three |

**Planted faults**, one edit each, and the test that reads it: a spring's constant halved (I2); the count's part
for `P` copies left out (I2, read whole); the rigid constant left out (I1); copies at the true mass at 5 fs (I2);
a ring of two let through (I5); the kick's step doubled (I0).

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FI1 the control's ice, eight copies read whole, where nothing pushes | 0.9251 g/cm³ | the spread walk's ± 0.0006 and its own error | reported as read; the spread walk's first risk stands |
| FI2 law 7's ice at 240 K, four copies read whole, beside its classical walk | 2.5 to 3.3% less | its error 0.2% | reported as read |
| FI3 law 7's liquid at 300 K, four copies read whole, beside its classical walk | 1.0 to 1.5% less | its error 0.3% | reported as read |
| FI4 law 7's liquid, the energy the nuclei add, kJ/mol a molecule | 5.4 to 5.9 | its error 0.1 | reported as read |
| FI5 a ps of four copies of 600 molecules of law 7, s of a processor | 52 | 72 | reported as read |
| FI6 a free molecule's springs past `3(P − 1)·kT`, kJ/mol | 0.188 | 0.02 | the rigid constant is wrong and is derived anew |

**What is not claimed.** The reading by the middle holds for a held molecule within the size of its own
constant, 0.04 kJ/mol. The classical walk beside a ring is S5's own, whose step reads a turning of 800 cm⁻¹
some 15% too wide at 5 fs. The count's parts are read on the classical walk, one end of the road.

## 7. Tasks

1. The referee and its pins. 2. The text, the gate, the faults. 3. The published ice, four walks. 4. Law 7's
   ice at two sides and its liquid at 300 K, four copies, read whole. 5. The spread walk read against them.
   6. `S5I_RESULTS.md`, the register, the statements.
