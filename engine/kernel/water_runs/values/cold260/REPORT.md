# Line cold 260 (machine 16): law 7's liquid in a bath of 260 K

28 December 2026. The note is `water_runs/notes/VALUES.md`. The branch is `claude/water-runs-16`.

## What is built
- `row.mjs` beside this file reads a group of four walks as the note asks a row told. It imports `groupsOf` of
  `walk5g.mjs`. No file of the tier is changed by this line.
- The walks' lines are in `walks/`. B1's and the timing walks' lines are in `b1/`.

## The modules
- The classical walks: `kernel_s5g.wasm`, the second edition, sha256
  `78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496`.
- The spread walks: edition 3b, sha256 `a29303dca3890320859f57f627a683eb2bb73e21ec525fe2d05829174346f68e`,
  1,819,023 bytes, taken from commit `97254e567` of `claude/water-runs-15` with `walk5g.mjs`, `scripts5g.mjs`,
  `pins5g.json`, `pins5g.sha256` and `src_s5g` on the leading session's message of 00:13 UTC on 28 December.
  `sha256sum -c pins5g.sha256` reads six files OK. Its baths draw noise at 10 a ps (travel) and 40 a ps (turnings).
- No spread walk of this line is walked on the second edition. The leading session's message takes the place of
  the note's "second edition, factor baths" row.

## B1 and the cost
- `node walk5g.mjs s300n120_1 300 2 1 --count 120 --every 0.5` runs to its end in 4.9 s on the second edition.
  On edition 3b the same walk (`b1/s300n120e3b_1.txt`) runs to its end in 4 s of the processor.
- One classical walk of 600 molecules for 2 ps past 1 ps hot takes 29.2 s of the clock. The walk itself takes
  6.0 s a ps.
- One spread walk of the same on the second edition takes 40.3 s of the clock. The walk itself takes 12.0 s a ps.
- Four classical walks at once on the machine's four threads take 8.6 s a ps a walk: 300 ps in 43 minutes.

## The rows
The bar, from the note: the density's error over the four slabs is at most 0.0010 g/cm3.

### Row 1: classical, 260 K, 300 ps
Module: the second edition, `78735eee`. Four slabs, hot starts of 10, 11, 12 and 13 ps, seeds 1001 to 1004.
150 ps are left out and 150 ps are read. Every error is the spread of the four slabs' own means.

| what | reading |
|---|---|
| density | 0.9886 ± 0.0053 g/cm3 |
| the four slabs' densities | 0.9911, 0.9745, 0.9884, 1.0002 g/cm3 |
| potential | −47.791 ± 0.108 kJ/mol a molecule |
| `V_s − V` | 3.2435 ± 0.0134 kJ/mol a molecule |
| the potential's slope | −0.12 ± 0.89 J/mol a ps |
| the density's slope | −65 ± 68 e-6 g/cm3 a ps |
| the four heats | 260.00 ± 0.00, 259.99 ± 0.01, 260.02 ± 0.01, 260.00 ± 0.01 K |
| the temperature | 260.56 ± 0.02 K |
| the places' temperature | 255.66 ± 0.03 K |
| the mean own widths | 0.02910 Å; 0.14253 ± 0.00005, 0.08710 ± 0.00004, 0.10507 ± 0.00004 rad |
| the springs' own counts | 0.2598 ± 0.0022 kJ/mol a molecule |
| density by quarters of 75 ps | 1.0041 ± 0.0019, 0.9925 ± 0.0080, 0.9901 ± 0.0062, 0.9871 ± 0.0056 g/cm3 |
| potential by quarters | −47.145 ± 0.045, −47.770 ± 0.057, −47.795 ± 0.101, −47.787 ± 0.127 kJ/mol |

- The bar is missed: the density's error is 0.0053 g/cm3 against 0.0010 g/cm3.
- At rest by the note's two tests: yes. The halves of the part read differ by 0.0030 g/cm3 with a joint error of
  0.0084 g/cm3. The potential's slope is 0.13 of its errors from zero. Both tests pass because the errors are wide.
- The slabs stand apart. A slab's density over 37.5 ps moves by 0.01 to 0.03 g/cm3 from one such part to the next:

| slab | density by eighths of 37.5 ps, g/cm3, then potential by eighths, kJ/mol |
|---|---|
| 1 | 0.9997 0.9976 0.9891 0.9641 0.9843 0.9861 0.9972 0.9970 |
| 1 | −46.72 −47.34 −47.83 −47.70 −47.75 −47.98 −47.84 −47.59 |
| 2 | 1.0097 1.0049 0.9882 0.9773 0.9769 0.9760 0.9801 0.9652 |
| 2 | −46.68 −47.58 −47.86 −47.95 −47.96 −48.05 −48.13 −48.19 |
| 3 | 1.0104 1.0018 1.0034 0.9944 0.9906 0.9957 0.9930 0.9743 |
| 3 | −46.86 −47.52 −47.74 −47.82 −47.92 −47.66 −47.52 −47.81 |
| 4 | 1.0026 1.0064 1.0045 1.0192 1.0140 0.9969 0.9954 0.9945 |
| 4 | −46.77 −47.70 −47.65 −47.60 −47.54 −47.50 −47.47 −47.74 |

- The first quarter is the densest in the mean, 1.0041 g/cm3, and its potential is 0.63 kJ/mol above the later
  quarters': the hot start's structure leaves over the first 75 ps.
- Slab 2's potential falls through every eighth, to −48.19 kJ/mol, and its density falls with it to 0.9652 g/cm3.
  That slab alone is not at rest at 300 ps.
- The density of the slab's middle half at 260 K wanders over tens of ps. Four slabs of 150 ps do not average it
  to 0.0010 g/cm3. At this spread the bar asks about 28 times the walking.

### Row 2: spread, 260 K, 300 ps, edition 3b (a29303dc)
Walking.

## The commands as run
From `engine/kernel`:

    O=water_runs/values/cold260
    node walk5g.mjs s300n120_1 300 2 1 --count 120 --every 0.5 --out $O/b1
    nice -n 19 node walk5g.mjs t260c_1 260 2 1 --mode classical --kind 1 --widths own --seed 1001 --every 0.5 \
      --out $O/b1
    nice -n 19 node walk5g.mjs t260s_1 260 2 1 --mode spread --kind 1 --widths own --seed 1001 --every 0.5 \
      --out $O/b1
    for i in 1 2 3 4; do nice -n 19 node walk5g.mjs c260_$i 260 300 $((9+i)) --mode classical --kind 1 \
      --widths own --seed $((1000+i)) --out $O/walks & done
    node $O/row.mjs c260
    git fetch origin claude/water-runs-15
    git checkout 97254e567 -- kernel_s5g.wasm walk5g.mjs scripts5g.mjs pins5g.json pins5g.sha256 src_s5g
    sha256sum -c pins5g.sha256
    node walk5g.mjs s300n120e3b_1 300 2 1 --count 120 --every 0.5 --out $O/b1
    for i in 1 2 3 4; do nice -n 19 node walk5g.mjs s260_$i 260 300 $((9+i)) --mode spread --kind 1 \
      --widths own --seed $((1000+i)) --out $O/walks & done
    node $O/row.mjs s260

## What is not done
- Row 2 is walking.
- Row 1's bar is missed. Longer classical walks follow row 2 on this machine.
- The rows on the fourth edition wait for the leading session's word.
