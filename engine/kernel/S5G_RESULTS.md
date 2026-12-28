# S5g results: the spread walk, with its baths' draw in the middle of the move

Built in build mode from its brief, `engine/kernel/briefs/SPREAD.md`, Brief 34, and its two notes,
`water_runs/notes/BATHS.md` and `BATHS2.md`; no stake. The module `engine/kernel/kernel_s5g.wasm` (`build_s5g.sh`;
1,819,241 bytes, 0 imports, 5,300 pages, sha256
`315221ec2f2fcb800d3206a2c657de9526f83b40f086327a21bd24ed559ecc2b`) is the fourth edition. It is the fine law's module
with the count, one fragment forked, `src_s5g/99_water5.wat`, and one new, `src_s5g/9z_spread5.wat`.

**The spread walk holds a published ice still under its step and its baths' rates.** 600 molecules of the published
water of `map5g.json` at 240 K read 0.9264 ± 0.0005 g/cm³ where nothing pushes, against a bar of 0.925 ± 0.002. At a
side of 22.0 Å the walks at 5 fs, at 2.5 fs, and at 5 fs with the rates doubled agree within 1.3 joint errors in the
density and in the energy.

**One bar is missed, and the tier ships with that test red, 13 of 14.** The energy at 22.0 Å and 5 fs reads −54.991 ±
0.017 kJ/mol a molecule, against −54.90 ± 0.05. The bar is not moved, and the miss stands. The bar's centre was one
walk of the trial's own host. Four walks of that host, made after the miss, read −54.977 ± 0.028 kJ/mol, 0.9307 ±
0.0002 g/cm³ and a push of +65 ± 7 MPa. The module's four read −54.991 ± 0.017, 0.9311 ± 0.0004 and +63 ± 5. The two
hosts agree within one joint error in all three.

**No number of law 7 moves by this build.** Law 7, the counted sheet and the page stand as they were. Coins stay the
default draw.

## What it does

**It spreads.** At each step each molecule is laid to both sides of its place by a width times a draw, and the law is
asked twice. The mean of the two pushes moves the molecule, and the mean of the two potentials is its potential.

**It holds four heats.** Travel and the three turnings have a bath each. Under `g_noise` a bath draws its own noise,
and the draw stands between the two halves of the step's move. `lean/CIRISHolon/Bath.lean` proves that this places a
spring's walker exactly (`mid_keeps`, `mid_place`). With both rates at zero the step is the second edition's by bits.

## The tests

`PATH` holds `wasm-tools`. The referee's own test is
`cargo test --release -p holon-kernel-ref --test kernel5g_ref`, 6 of 6. `node gate5g.mjs --second FILE`
reads 13 of 14 at 373 records in its second whole run on a quiet machine, with N3 red. The first whole run read 12 of
14, with T6 red too. With `--no-cost`, the form that CI runs, the last line is
`S5g kernel gates: 13/14 (373 records)`: T6 and N5 are not read there, and the line counts them with the green ones.

| test | reading |
|---|---|
| T0 bits | equal to the referee's pins at 373 records of seven scripts |
| T1 zero | with widths of zero the walk is S5s's by bits; the pushes are the slope of the spread potential within 9.4e-8 |
| T2 a spring | the place, the potential and the gap within 7.5e-14 of their closed forms |
| T3 the wells | three values stand nearer the exact states than coins, by the sums and walked: over the four walked wells the free energy added is 5.11% off the exact by three values and 6.89% by coins, and the outward move 3.54% and 4.96% |
| T4 a published ice | the pairs within 1.3e-13 hartree of the formula; its walks meet T4's own bars |
| T5 the heats | 120 waters of law 7 within 0.39 K of a bath of 300 K; the bar is 1 K |
| T6 the cost | 2.28 and 2.13 of a step of S5s in the two whole runs, 2.18, 2.16 and 2.17 alone; the bar is 2.2: met in one run and missed in the other |
| N0 the second edition | its 288 records of six scripts by bits, the rates at zero |
| N1 the noise by bits | 85 records; 2,160 of the baths' draws are their keys' in whole numbers |
| N2 the noise's heats | 299.85, 300.83, 300.04 and 301.22 K, each within 0.33 K, no steer; the bar is 1.5 K of 300 K |
| N3 the control | two density bars and the agreement met; the energy missed |
| N4 the control's heats | the gate's walk within 0.18 K of 300 K, each of seven walks within 0.10 K of 240 K; the bar is 1 K |
| N5 the noise's cost | 1.071 and 1.065 of a step of the second edition; the bar is 1.10 |
| N6 the noise's spring | at the bath's heat within 2.3e-15 at nine points of step and rate |

**Two bars stand on one energy.** T4 keeps its older bar, −55.03 ± 0.05 kJ/mol, beside N3's −54.90 ± 0.05. The two are
0.13 kJ/mol apart. The same four walks, at −54.991 ± 0.017, meet T4's and miss N3's.

**Two turnings stand over the bath.** In N2 the turnings about x and z read 0.8 and 1.2 K over 300 K, 2.6 and 4.7 of
their errors and inside the bar. N6 holds a spring at the bath exactly, so this is the step on what is no spring in
the turnings.

`water_runs/baths4/REPORT.md` holds N3's walks one by one, and the logs of the trial's four stand beside it. The
trial's host is `water_runs/trial/spread_ice.mjs`, on the branch `claude/water-runs-32`.

## The planted faults

`node plants5g.mjs`, the gate on each fault without the costs: 16 of 16 caught. The whole set was run on the machine
that built the tier. On the machine that ships it one fault was run again, `draw_at_end`, and T0, N1 and N2 are red
there too.

| fault | what is planted | red |
|---|---|---|
| `one_side` | one side only | T0, T1, T2, T5, N0, N1 |
| `no_moment` | the moment not sent back | T0, T1, N0, N1 |
| `turn_changed` | two axes' widths changed over | T0, T4, N0, N1 |
| `free_width` | the free width for all | T0, T2, N0 |
| `classical_unread` | the classical walk's own springs not read | T0, T2, N0 |
| `one_bath` | one bath for all | T0, T5, N0, N1 |
| `key_twice` | a draw's key used twice | T0, N0, N1 |
| `spread_stretched` | the push with the spread stretched | T0, T4, N0 |
| `gap_every_pass` | the gap read at every pass | T0, T1, N0, N1 |
| `zero_draws` | a rate of zero that still draws | T0, T2, T5, N0, N1 |
| `turn_keys` | the turnings' draws keyed as travel's | T0, N1, N2 |
| `factor_kept` | the factor kept beside the noise | T0, N1, N2, N4 |
| `draw_at_end` | the baths after the whole move | T0, N1, N2 |
| `spring_at_end` | the spring's draw at the step's end | N6 |
| `rates_zero` | N3's walks at rates of zero | N3 |
| `steer_turned` | a steer with its sign turned | T0, N1, N4 |

N3 is red on the module with no fault, so `rates_zero` is caught by N3's words: the reading that is red is
another. Three tests have no fault that turns them red: T3, which reads the wells by sums and asks nothing of the
module's step, and the two costs, T6 and N5.

## What the build changed after a run

- **N3's bars** were stated again in `BATHS2.md`, openly, before any walk of this edition. They are not moved since.
- **Three seeds were added** to N3's walk at 22.0 Å and 5 fs after the first seed was read.
- **The trial's host was walked again**, four seeds, after N3's energy missed its bar.
- **N2 walks 280 ps in four seeds**, where its first text walks 20 ps in one. The first reading was 303.03 K on one
  turning, a miss, where the test's own error is 1.4 K beside a bar of 1.5 K. The bar is as it was.
- **The runner of the planted faults** held a fault that is a flag of the gate's to the module read under the same
  flag, so no such fault could be caught. It is now held to the module read without the flag.

## Not claimed

Nothing of real water. The control is a published rigid water's formula, in our own arithmetic, and each bar on it is
the trial's own reading of that water, not a measured value. Part 6 of the brief, the first measurements under law 7,
is not read here. Law 7's ice and its liquid on this walk stand in `TRIAL_WALKS_RESULTS.md`. Coins against three
values under this step is not read.

**Each molecule draws its own spread.** A motion that neighbours share is counted by each of them (issue #556). On law
7's ice at 240 K that is 0.06 to 0.07% of the density, on trial.

**The energy stands a little under the ring's.** On the published ice the kernel's ring of eight copies, read whole
(`S5I_RESULTS.md`), has −54.947 ± 0.032 kJ/mol a molecule at a side of 22.0 Å and −54.689 ± 0.022 at 22.3 Å. This walk
has −54.991 ± 0.017 and, by one seed, −54.852 ± 0.024. So it is the deeper by 0.04 ± 0.04 and by 0.16 ± 0.03. Rings on
trial at 22.0 Å read −55.939 ± 0.041 with four copies and −55.060 ± 0.041 with eight, −54.7 ± 0.1 carried to all
copies (issue #556), and this walk stands 0.3 ± 0.1 under that. The bars above are the trial's own readings of the
same walk, so none of them sees this gap.
