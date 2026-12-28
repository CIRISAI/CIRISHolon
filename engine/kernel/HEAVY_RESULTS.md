# Heavy results: heavy water under law 7, beside measured numbers

The predictions were built in build mode from the brief `engine/kernel/briefs/HEAVY.md` on the branch
`claude/water-runs-5`. They stand there at commit `37f79ebe30cccce4b342b72a27f125a9fb43543e`, in
`engine/kernel/water_runs/heavy/`: `REPORT.md`, `table.txt` and `table.json`. That commit is of 2026-12-27, 23:31 UTC.
It stands before this comparison, and it is never edited. No module of that branch is in this tree.

## The finding

**Two lone molecules of heavy water hold each other as deep as measured. In bulk every direction that can be compared
is right and the kernel moves too far: steam, boiling and melting shift 1.5 to 2.2 times as far as they do.**

Law 7 is made on ordinary water's electrons alone (`S5S_RESULTS.md`). Here the hydrogen's mass is turned to the
deuteron's, which is 2 by the hadron's count (`S3C_RESULTS.md`). Nothing else is turned. No measured number of heavy
water enters any program. Heavy water less ordinary water, beside what is measured:

| heavy less light | the kernel, law 7 | measured | times as far as measured |
|---|---|---|---|
| the depth of a lone pair, cm⁻¹ | +139.5 ± 1.3 (1240.7 ± 1.0 and 1101.3 ± 0.9) | +139 ± 14 (1244 ± 10 and 1105 ± 10) | 1.0 |
| steam's pressure at 300 K, heavy over light | 0.784; 0.803 with the electrons' lag | 0.866 | the next row's |
| the liquid's free energy beside steam at 300 K, kJ/mol a molecule | −0.608; −0.548 with the lag | −0.358 | 1.7; 1.5 |
| boiling at one atmosphere, K | +3.05; +2.48 with the lag | +1.4 | 2.2; 1.8 |
| melting, K | +6.7; +6.1 with the lag | +3.82 | 1.8; 1.6 |
| steam's second virial coefficient at 423 K, cm³/mol | −11.92 ± 0.08 | −5.1 | 2.3 |
| the liquid at 300 K, molecules in a volume | −0.89 ± 0.15% by the arms alone | −0.34% | 2.6 |
| ice's energy at 0 K, kJ/mol a molecule | −3.48; −3.41 with the lag | none found | |
| ice's volume at 0 K | no reading: the sealed table's +1.72% is none | about +0.1% | |

The kernel's errors are the sealed table's: the scatter of the seeds in the walks' rows, of blocks of time in the lone
pair's and of the drawn pairs in the coefficient's. A row without one has none there. Boiling and melting move about
the kernel's own light water, which boils at 365.8 K and melts at 253 K (`COUNTED_RESULTS.md`).

The two rows of two molecules take their motion in two ways. The lone pair is walked with all the motion of two rigid
waters and lands on the measured depth. The second virial coefficient takes the motion at first order and shifts 2.3
times as far as measured.

## Steam, read six ways

| the reading of the walk at 300 K | the liquid beside steam, kJ/mol a molecule | steam's pressure, heavy over light |
|---|---|---|
| the count as read at 5 fs, the arms' words of the slab | −0.748 | 0.741 |
| the step's 0.95 of the count, the slab's words | −0.676 | 0.763 |
| the frequencies put right, the slab's words | −0.660 ± 0.005 | 0.767 ± 0.002 |
| 0.88 of the count, the slab's words | −0.574 | 0.794 |
| **the frequencies put right, the words at no faces** | **−0.608** | **0.784** |
| the same with the electrons' lag | −0.548 | 0.803 |
| measured | −0.358 | 0.866 |

A slab has two faces, and the arms' words are read over all of it. Slabs of 3, 5 and 10 cells hold 0.664, 0.700 and
0.726 kJ/mol a molecule. The line through them ends at 0.752 where there are no faces.

## The rule, and the ruling

Issue #550 holds the rule: "A steam ratio of 1.0 or more, or under 0.78, refutes the nuclei's part." Its text has
stood since 21:32 UTC on 2026-12-27 at the latest, and the branch's first table is of 21:40 UTC.

The row at no faces stands 0.004 over the lower edge. That is less than the spread of the ways to read the walk. The
six readings run from 0.741 to 0.803, and three of them stand under 0.78.

That first table, commit `da45788340d289239feb0f01ffd74aa5c77180c0`, reads 0.767 on two seeds with the frequencies put
right. The report of the same commit names the line to no faces among its methods, with slabs of 3 and 10 cells to
walk. The line is read, and 0.784 with it, in the last commit alone.

**The ruling is the research lead's, and it is open.** This file gives no verdict.

## Who had seen what

**The predictions are not blind.** The machine that made them had read issue #550. The issue's text states measured
numbers of heavy water beside its rule: steam's 0.866 and −0.358 kJ/mol, and the share of the count that the measured
boiling, melting and second virial coefficient ask for. The machine's report says that they were seen on that reading,
that none is written there and that none is used.

**The overshoot was known.** The issue also holds an earlier trial of the same difference under law 7: −1.374 ± 0.020
kJ/mol by the count as read and +0.694 ± 0.035 by the arms. The two add to −0.680, a steam ratio of 0.761.

**The heavy pair had been walked.** The leading session's trial of it stood at 1241.6 ± 1.3 cm⁻¹, beside the measured
1244 ± 10, before the predictions were committed. The machine's report names that session's number of the light pair,
1103.7 ± 1.2, and none of the heavy one.

## Ice at 0 K gives no volume

The sealed table names 31.04 Å³ a molecule for light ice and 31.57 for heavy ice, +1.72%, as the least of a parabola
through six columns of ice. **Both parabolas open downward, so each names the place of the highest energy and not of
the lowest.** The sum of the lattice at rest and of the nuclei's half quanta, from `table.json`, before the step for
the faces:

| the column's side, Å | 21.7 | 21.9 | 22.1 | 22.3 | 22.5 | 22.7 |
|---|---|---|---|---|---|---|
| light ice, kJ/mol a molecule | −42.05 | −42.08 | −42.00 | −42.07 | −42.14 | −42.28 |
| heavy ice | −45.75 | −45.65 | −45.57 | −45.57 | −45.65 | −45.69 |
| heavy less light | −3.71 | −3.57 | −3.56 | −3.49 | −3.51 | −3.41 |

Light ice has its lowest sum at the widest side and heavy ice at the narrowest, so neither has its least inside the
sides tried. The half quanta of the travels bend the sum: in both waters they are the largest at 22.1 Å. What gives
them that shape is open.

The lattice at rest, which holds the arms' words, does have its least there: 30.80 Å³ a molecule for light ice and
31.11 for heavy ice, +0.98%. The energy's row hangs less on the parabolas. With the step for the faces the difference
is −3.34 to −3.64 kJ/mol a molecule over the six sides, and the sealed −3.48 stands among them.

## What law 7 leaves out, known from ordinary water alone

- **The count takes too much.** It is read on the spectrum of a classical walk, and the structure's own answer to it
  is left out (`COUNTED_RESULTS.md`). Derived without real water, heavy less light holds 0.82 ± 0.03 of the count as
  read (issue #550).
- **The arms answer neighbours whose own arms stand at rest** (`briefs/PULLS.md`). In a joint answer every arm answers
  the others' answers too. `lean/CIRISHolon/JointArms.lean` proves that there is exactly one where the coupling is
  weak, and law 7 does not hold it.

How far each moves heavy less light is not read here.

## The next test

It is the same turn of the mass in the spread walk (`S5G_RESULTS.md`) under the final law, with no number to turn. It
is no longer blind: the measured numbers stand in this file.

## The gate

On that branch `node gate_heavy.mjs` reads 8 of 8 tests green and `node plants_heavy.mjs` catches 10 of 10 planted
faults. Neither is run again here. No test of the gate reads the parabola of ice.

## Where the measured numbers come from

| number | read in |
|---|---|
| the depth of the heavy pair, 1244 ± 10 cm⁻¹ | https://www2.sci.u-szeged.hu/czako/papers/JACS_134_15430_2012.pdf |
| the depth of the light pair, 1105 ± 10 cm⁻¹ | https://dornsife.usc.edu/reisler-lab/wp-content/uploads/sites/443/2024/07/96.pdf |
| steam at 300 K, 0.866, and −0.358 kJ/mol a molecule | https://github.com/CIRISAI/CIRISHolon/issues/550, and again in the reference equations |
| heavy water boils at 101.4 °C, and its steam at 25 °C is 20.6 mmHg | https://engineeringtoolbox.com/heavy-water-thermodynamic-properties-d_2003.html |
| ordinary water's steam at 25 °C is 23.8 mmHg | the reference equations |
| heavy ice melts at 276.97 K, 3.82 °C | https://www.wikipedia.com/wiki/Heavy_water |
| the second virial coefficient at 423 K, −292.5 less −287.5 cm³/mol | the reference equations |
| the liquid at 300 K and one atmosphere, molecules in a volume, −0.34% | the reference equations |
| ice's volume, about +0.1% | https://arxiv.org/pdf/1111.4870 |

The issue is read itself. The other pages are read in search summaries alone, and none is opened. The reference
equations are the two fluids' published ones, of ordinary water by Wagner and Pruß (2002) and of heavy water by Herrig
and others (2018), as CoolProp 8.1.0 holds them. They give 0.8663 and −0.358 for steam at 300 K, and boiling +1.42 K.

The second virial coefficient is the weakest of these. Its measurements found here start at 150 °C, and a search
summary names about 3.7 cm³/mol there, the same way, where the equations read 5.1. The sealed report also foretells
−144.6 ± 1.2 at 300 K. The equations read +24.8 there, the other way, and no measurement at 300 K is found, so that
row is set beside nothing.

## Not reached

- **The heavy count's own push on the liquid's density.** The walks are classical, so the row holds the arms' words
  alone. On a scale from the light count the whole stands at +0.11% in molecules a volume, and the measured −0.34% has
  the other sign. That is a scale and no reading.
- **The density's highest place.** The issue names it among its rows, and the sealed table does not foretell it.
- **The lag on that branch.** Its rows stand on three light numbers on trial, halved for heavy water. The kernel has
  read the lag since (`S4G_RESULTS.md`): +0.061 kJ/mol a molecule of the liquid, heavy less light, where the table
  takes +0.060.
- **Tritium.** Not formed.
