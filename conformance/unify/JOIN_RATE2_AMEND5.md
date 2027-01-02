# JOIN-RATE-2, amendment 5: the planted fault P-PHIB stands at both levels of the value it spoils

**Committed alone, before the planted faults are run again.** It mends how one planted fault is made in the program, so that it does what
amendment 2 says of it, "convicts the bosonic comparison". Amendment 2's words read as level 4 alone; this amendment makes it both
levels. It changes no gate, no bar, no forecast, no branch and no line of the read. An independent reader read it on that one question
and found no criterion changed; its corrections are in this text.

## What was seen before this amendment

- **The gate run under amendment 4** (`join_rate2_runs/GATES4.txt`, program `449e31182bb36371`): every gate green, and P-CM convicts.
- **The plant run that followed it** (`join_rate2_runs/PLANTS4.txt`): P-FE2 twice, P-I0, P-SH, P-PHI41, P-LPM, P-JP1, P-MONO, P-MT and
  P-CLOSE convict. **P-PHIB on G-PHI: MISSED**, at `|instrument - referee| = 7.717e-9` against a bar of `7.717e-9`. The run stopped there,
  as it has to. By the stake's section 4 a plant that passes its gate "counts as a failure of that gate, answered by an amendment
  committed alone". This is that amendment.
- **No line of the read has ever been computed.** Of the store only the values those two files print were looked at.

## Why it was missed

- Amendment 2: "P-PHIB scales the instrument's bosonic value by `1 + 1e-5` and convicts the bosonic comparison." G-PHI's bar is
  `|instrument level 4 - level 3| + referee error`.
- The program put the factor on level 4 and left level 3 as it was, and then formed the bar from the two. So the fault stood in the bar
  as well, at its full size. Made so, it is caught only where level 3 itself misses the referee by more than the referee's error. Here
  level 3 is within `1.83e-15` and that error is `4.05e-15`, so the comparison is green for any value at level 4.
- A fault in the integrand or in a factor is there at both levels, as P-FE2, P-I0 and P-SH already are. With the factor on both, the two
  levels differ by what they differed by before.
- **What G-PHI does not see, before this amendment or after it:** a fault at level 4 alone, at any size. The gate run's value does not
  need that term: it is `9.408e-16` from the referee, less than the referee's own error.

## The change

1. **The plant.** P-PHIB's factor `1 + 1e-5` stands on the instrument's bosonic value at level 4 and at level 3
   (`examples/join_rate2_ref.rs`, G-PHI's block). The gate's own lines stay: the referee's two rules, `5e-9`, the comparison and its bar.
2. **The plant run** is made again, whole, by the amended program, into `PLANTS5.txt`, on a copy of the store the gates and the first plant
   run wrote. P-PHIB's fault acts on finished values and every other plant's integrals are there, so no integral is computed: the copy is
   the same bytes after the run as before it, and a computed integral would have added a line. `PLANTS5.txt` has to hold `PLANTS all
   convict` and to differ from `PLANTS4.txt` in lines 29, 30 and 43 alone: G-PHI's line under P-PHIB, P-PHIB's own, and the last.
3. **The gates and the two reads stay with the program of the gates, `449e31182bb36371`, unchanged.** It is commit `8942ced88` built with
   `CARGO_PROFILE_RELEASE_DEBUG=0`; `git diff 8942ced88 -- engine` is the whole difference between the two programs, and `PROGRAM5.txt` holds
   the amended one's digest and commit. The amended program takes no read.
4. **The run's script** (`join_rate2_runs/run.sh`): the gates from their store; the plant run as in 2; the read; the read again from an empty
   store. This departs from one clause of amendment 3's item 4, "Every stage runs one copy of the program": the plants' stage runs another.
   The read still starts only when all convict.

## The outcome is known before its run

The gate run printed `|instrument - referee| = 9.408e-16` against `4.933e-15`. With the factor on both levels the comparison reads
`7.717e-9` against `4.933e-15`: P-PHIB convicts, by more than a million times its bar.

misfits: M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-SOLVED-THEN-PREDICTED

- **M-CONTROL-CANNOT-FAIL.** This is that misfit, found by the plant run itself: a fault that widens its own bar.
- **M-PLANT-OBS, M-PLANT-SECTOR.** P-PHIB acts on the bosonic value that G-PHI compares, and it is nonzero in the sector the plant acts
  on. Amendment 2 gave its size and not its landing value beside its bar; section "The outcome is known before its run" gives both.
- **M-BAR-FROM-THE-READ.** No bar moves, and no line of the read exists.
- **M-SOLVED-THEN-PREDICTED.** The plant's landing value is known from the gate run's own print, and it is said here.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
