# A9b-2 ENCOUNTER-2: the gates and their plants (no rule read in this pass)

Stake `conformance/unify/A9B_ENCOUNTER2_STAKE.md`, frozen at `5d22fcac`, unchanged since. Written 2027-01-01 by the
session that wrote the stake and the primary instrument. Lean 4.37.1 with the Mathlib its manifest pins, Node
v22.24.0, Linux x64, four cores; local commits, not pushed, CI not run.

"Empty" in the plants' column is P-EMPTY, which the stake's section 7 runs on each of G4 to G10: the function that gives
the gate's verdict is handed an empty list and must return red. It is convicted on 7 of 7. The runs' own lines count it
with the gate's other plants, so G6's "8 of 8" is the stake's seven and P-EMPTY.

| gate | verdict | count | plants | evidence |
|---|---|---|---|---|
| G1 LEAN-BUILD | GREEN | the whole library, 19,018 jobs, 0 errors, 0 sorry warnings; the audit admits 13,007 declarations (named 12,927 or more) | P-G1 convicted: 1 sorry warning on the scratch copy | `logs/g1.txt`, `logs/g1_build.txt`, `logs/g1_audit.txt`, `logs/pg1_pg2_lean_output.txt` |
| G2 AXIOM | GREEN | 58 theorems printed: the 45 pinned and the 13 that `DECIDED.md` lists (committed alone at `a06c0362`, before G1 ran); none outside the three standard axioms | P-G2 convicted: the planted theorem prints `sorryAx` | `logs/g2.txt`, `logs/g2_axioms.txt` |
| G3 LEAN-PLANTS | GREEN | 16 of 16 planted false forms refused by an error in their own lines; 0 errors outside them | each form is its own plant | `logs/g3.txt`, `logs/g3_*.txt` |
| G4 RELABEL | GREEN (runs 1 and 2) | 8 of 8 | P-RELABEL, 1 of 1; empty | `run1/g4.txt`, `run2/g4.txt` |
| G5 SECOND INSTRUMENT | GREEN | 940 of 940 rows within `2 eps_3 = 5.329e-11`; largest difference `3.109e-15`, at `W,5,FREE,3`; 685 rows NONZERO above `3 eps_3`, 252 rows Z2 | P-SI, 2 of 2 rows reported; empty | `logs/compare.txt`, `second/` |
| G6 CONTROLS | GREEN (runs 1 and 2) | 269 of 269 control values hold | 7 of 7; empty | `run1/g6.txt`, `run1/controls.csv`, `run1/plants.csv`, and run 2's |
| G7 THE MEETING STEP | GREEN (runs 1 and 2) | 93,376 of 93,376 comparisons: 83,200 with 9,984 with 192 | 3 of 3 (P-CROSS3 9,600, P-TRIPLE 4,992, P-SET2 64 differ); empty | `run1/g7.txt`, `run2/g7.txt` |
| G8 WORK and LEGS | GREEN (runs 1 and 2) | 42 of 42 operators unitary at both primes; 5,396,352 entries compared across the legs, 0 differing | 2 of 2 (P-NONUNI 62,208 rows, P-LEG 300,480 entries differ); empty | `run1/g8.txt`, `run2/g8.txt` |
| G9 THE RULES' OWN CODE | GREEN (runs 1 and 2) | 3 of 3 identities, 43 of 43 answers | P-IDENT, P-PAIREQ, 2 of 2; empty; each of the 43 cases is its own plant | `run1/g9.txt`, `run2/g9.txt` |
| G10 RUN AGAINST RUN | GREEN | 940 of 940 residues identical at both primes; 940 of 940 doubles within `2 eps_3`; largest difference `8.882e-16`, at `D,3,PAIR,SET` | P-RUN, 1 of 1; empty | `logs/compare.txt` |

**First pass** (commit `c70150b9`). The Lean leg, G1 to G3, ran from 01:28 to 01:29 UTC, after `DECIDED.md` was
committed alone. Run 1 (the staked order of inputs and maps) took 187.5 s at 0.96 GB and run 2 (both reversed) 188.7 s
at 0.97 GB. Each run carries its own G4, G6, G7, G8 and G9, and the two runs' gate lines are the same. Undecided members:
0 in each.

**Second pass.** The blind author's files were copied into `second/` and committed as delivered (`201ac876`); the rows
were not opened before that commit. `sh run_gates.sh compare` then ran G10 and G5. No instrument file has changed since
`b4439381`: `encounter2.mjs` sha256 `2d63c367b2e0...` and `rules.mjs` `3a862250c25e...`, as both runs' headers print, so
the first pass was not rerun.

The library gained one file after the first pass, `lean/CIRISHolon/CrewCPT.lean` (`108f1fa4`). It is no part of this
stake, no gate here reads it, and G1's counts are those of the library before it.

Ten gates green, every plant convicted. No rule has been read in this pass.
