# S5g results: the spread walk in the kernel

Built in build mode from its brief, `engine/kernel/briefs/SPREAD.md`; no stake. The module
`engine/kernel/kernel_s5g.wasm` (`build_s5g.sh`; 1,817,465 bytes, 0 imports, 5,300 pages, 275 exports, sha256
`78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496`) is S5s's module with the count's fragment, a fork
of the fine law's `99_water5.wat` with two edits, and one hand-written fragment more, `src_s5g/9z_spread5.wat`. Its
17 new exports begin `g_`. The referee is `spread5g.rs` of `holon-kernel-ref`. The kernel equals it by bits on the
288 records of `pins5g.json`, whose shape `PINS5G_SHAPE.md` tells. `pins5g.sha256` lists the module, its three
sources, the pins and the control's map.

## The finding

**The spread walk stands in the kernel, and its gate is red on one bar: the published ice's density.** The gate
reads @@GREEN@@ of 7. On this module the published ice at 240 K rests at 0.9195 ± 0.0003 g/cm³ at a step of 5 fs.
The bar is 0.925 ± 0.002 g/cm³, the trial's reading. The same walks meet the energy's bar at a side of 22.0 Å:
−55.037 ± 0.004 kJ/mol a molecule against −55.03 ± 0.05. No bar moved.

**The baths' form is the cause, and an exchange of noise on each molecule is the cure on trial.** The walk's four
baths are four factors, one a kind of motion, each on all molecules alike. With an exchange of noise on each
molecule in their place, made by the host on this module's own walk at the same step, the ice at 22.0 Å reads
0.9313 ± 0.0011 g/cm³, and 0.9298 ± 0.0004 by a second form of the exchange. The four factors read
0.9252 ± 0.0002 there, and the trial's mover reads 0.9299 ± 0.0008. The exchange is not in this module. Law 7's
readings wait for it.

| the published ice, 240 K, 600 molecules, coins, the trial's four widths | this module, four factors, 5 fs | the trial's mover, on trial |
|---|---|---|
| density at a side of 22.0 Å, g/cm³ | 0.9252 ± 0.0002 | 0.9301 ± 0.0007 at 10 fs; 0.9299 ± 0.0008 at 5 fs |
| energy there, kJ/mol a molecule | −55.037 ± 0.004 | −55.034 ± 0.029; −54.970 ± 0.023 |
| `V_s − V` there, kJ/mol a molecule | 3.915 ± 0.003 | 3.918 ± 0.009; 3.914 ± 0.009 |
| the push on the sides there, MPa | 69 ± 5 | 65 ± 8; 66 ± 9 |
| density at a side of 22.3 Å, g/cm³ | 0.9167 ± 0.0001 | 0.9196 ± 0.0004 at 10 fs |
| energy there, kJ/mol a molecule | −54.793 ± 0.019 | −54.766 ± 0.040 |
| the push there, MPa | −33 ± 4 | −72 ± 3 |
| the side where nothing pushes, Å | 22.202 ± 0.009 | 22.141 ± 0.010 |
| density there, g/cm³ | 0.9195 ± 0.0003 | 0.9251 ± 0.0006 |
| the classical walk at 22.0 Å, g/cm³ | 0.9513 ± 0.0004 | 0.9497 ± 0.0012, 0.9513 and 0.9524 ± 0.0011 in three runs |

`node walk5g.mjs read --from 10` pools the logs of `s5g_runs/walks` past their first 10 ps, by blocks of 10 ps.
The trial's 5 fs column is its own program run again at that step with its turnings as light as they are.

## The gate

`node gate5g.mjs` reads @@GREEN@@ of 7, twice with equal lines but the cost's. `node plants5g.mjs` plants nine
faults and the gate catches nine of nine.

| test | the bar | the reading | |
|---|---|---|---|
@@GATE@@

## The baths

1. **The fresh draws heat every molecule.** A step's draws push a molecule at random about the two sides' mean
   push. With the baths off a cell of 120 molecules of the published ice gains 4.4 kJ/mol a molecule a ps at a step
   of 5 fs and 3.2 at 2.5 fs (a scratch look).
2. **A factor takes that heat from all molecules of a kind in one share.** Under the four factors six layers of
   T4's slab read 234, 241, 239, 246, 242 and 230 K from the lowest, over 10 ps past 3 ps, and a slab of three
   cells reads 228, 238, 245, 250, 243 and 230 K over 4 ps (scratch looks). How much of the density's deficit the
   layers carry is not read.
3. **T5 does not see it.** The four factors hold each kind's mean heat within @@T5W@@ K of the bath on every long
   walk. The gate has no test of the heat along a slab's height.
4. **The exchange, on trial.** After each of this module's steps with its baths off, the host lets every
   molecule's travel and three turnings keep `exp(−rate × step)` of themselves and gain a noise at their kind's
   bath. The rates are the trial's, 5 a ps on travel and 10 a ps on the turnings, and each kind's bath is steered
   over 1 ps. The first form carries the places by half the change and holds the mean of the heats before and
   after: 0.9313 ± 0.0011 g/cm³ and −54.995 ± 0.013 kJ/mol at 22.0 Å over 25 ps past 5 ps, six layers from 238 to
   243 K. The second form leaves the places, draws three values and holds the moving heat times half of one plus
   the kept share: 0.9298 ± 0.0004 g/cm³ and −55.121 ± 0.019 kJ/mol, six layers within 4 K. The kinds' baths
   settle near 235, 180, 225 and 203 K: the draws' own heat is the rest.
5. **The second form's energy stands outside T4's bar** by 0.04 kJ/mol, with its density on the trial's. On one
   spring both forms hold the places at the held heat within 0.5%, and both draw a fast spring hotter than a slow
   one under one bath: at a pace `ω × step` of 0.75 by 1.16 in the second form and 1.29 in the first, over a pace
   of 0.1 (scratch looks). An edition with the exchange reads T4's energy again before law 7's walks.

## What the module holds

| the task's part | in the kernel | its calls |
|---|---|---|
| a draw keyed by seed, step, molecule and motion; coins or three values | `$g_mix`, the step's word, the molecule's word; a walk repeats by bits | `g_start(kind, seed)`, `g_draw`, `g_fill` |
| a molecule's sites at its place plus and minus width times draw, turned about its own three axes | `$g_frame`, `$g_shifts`, `$g_lay` | `g_widths`, `g_width` |
| two passes a step, the mean push and moment sent back | `$g_pass`, mode 1 | `g_mode` |
| four baths, each holding its own heat | `$g_bath`, four factors, each steered over a hold | `g_baths(on, hold)` |
| the sides' push with the middle's places | the sides' region, the spread not stretched | `g_side` |
| `V_s − V` at every k-th step, on the spread walk and on the classical walk | a third look at the middle; mode 2 reads the two sides on the classical walk | `g_every`, `g_read` |
| each molecule's own four widths from its own springs | the two sides' pushes, a running mean, the free width where no spring holds | `g_own`, `g_wide`, `g_spring` |

The first form's widths are the host's (`g_widths`). Their renewal from the count's width on the walk is not built:
it waits for S5c, which mends the count's step.

## The wells

@@WELLS@@

## The molecules' own widths

One walk of the published ice at 22.0 Å keeps each molecule's own four widths from its own springs (`oq240w220`,
30 ps, read past 10 ps). The molecules' own widths, their mean a kind, are 0.0302 Å and 0.1454, 0.0885 and 0.1086 rad.
They stand 1.003, 1.008, 1.005 and 1.008 of the trial's four, which its count gave. Part 6's bar is within 0.2 of 1,
and it is met. The walk reads 0.9263 ± 0.0003 g/cm³, −54.958 ± 0.037 kJ/mol a molecule and a `V_s − V` of
3.950 ± 0.009 kJ/mol, under the four factors. `node walk5g.mjs read` pools this walk with the two of the trial's
widths in its line of the ice at rest; the gate reads T4 from the two of the trial's widths alone.

## Law 7

One pair of walks of law 7's liquid stands under this module's four factors: 600 molecules in S5s's slab, a bath of
300 K, 5 fs, three values, each molecule's own widths, 60 ps read past 20 ps by blocks of 10 ps
(`node walk5g.mjs read --from 20`).

| law 7's liquid, a bath of 300 K, one walk each | g/cm³ | kJ/mol a molecule | `V_s − V`, kJ/mol a molecule |
|---|---|---|---|
| the spread walk, `s300` | 0.9992 ± 0.0014 | −39.995 ± 0.029 | 2.287 ± 0.003 |
| the classical walk beside it, `c300` | 1.0103 ± 0.0012 | −44.563 ± 0.013 | 2.594 ± 0.004 |

The spread takes 1.09% off the density. The trial foretells 0.996 ± 0.003 g/cm³ beside a classical 1.007 ± 0.001. By
the mean of two ends the spread adds 2.556 ± 0.003 kJ/mol a molecule to the free energy, the springs' own count of
0.115 in it. The molecules' own widths, their mean a kind, are 0.0272 Å and 0.1375, 0.0833 and 0.1016 rad.

**These are not law 7's readings.** They are one pair under the four factors, whose form misses T4's density on the
ice. Three more pairs of the liquid and the ice at 240 K at two sides are not walked. Real water is not looked at:
the walked number is not final.

## Planted faults

`node plants5g.mjs` builds the module with each fault and runs the gate without its walks and its cost. The gate
catches nine of nine.

| the fault | red |
|---|---|
| one side only | T0, T1, T2, T5 |
| the moment not sent back | T0, T1 |
| the turns about two axes with their widths changed over | T0, T4 |
| the free width for all | T0, T2 |
| the classical walk's own springs not read | T0, T2 |
| one bath for all | T0, T5 |
| a draw's key used twice | T0 |
| the push with the spread stretched | T0, T4 |
| the gap read at every pass | T0, T1 |

T0 alone catches the key used twice: its draws are the gate's own whole numbers'.

## Reproduce

```
bash engine/kernel/build_s5g.sh && (cd engine/kernel && sha256sum -c pins5g.sha256)
(cd engine && cargo test --release -p holon-kernel-ref --test kernel5g_ref)
(cd engine/kernel && node gate5g.mjs && node plants5g.mjs)
(cd engine/kernel && node walk5g.mjs read --from 10)
```
