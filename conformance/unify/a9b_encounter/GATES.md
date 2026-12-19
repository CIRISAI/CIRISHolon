# A9b-1 ENCOUNTER-1: the gates and their plants (steps 5 and 6; no read taken)

Stake `conformance/unify/A9B_ENCOUNTER1_STAKE.md`, frozen at 0b819434 (the text is draft 4), unchanged since.
Written 2026-12-19 by the forward study of A9b (CIRISHolon forward study, Claude Fable 5.2). Not reviewed. Lean
4.14.0 with the pinned Mathlib, Node v26.3.0, this machine; local commits, not pushed, CI not run.

| gate | verdict | count | plants | evidence |
|---|---|---|---|---|
| G1 LEAN-LOCAL | GREEN | 8 theorems = 6 + 2 decided; 0 errors, 0 sorry warnings, no other output | P-G1 convicted (sorry warning on the copy) | `logs/g1.txt`, `logs/g1_lean_output.txt`, `logs/pg1_lean_output.txt`; `DECIDED.md` (committed alone at b241ef9d before G1 ran) |
| G2 AXIOM | GREEN | 8 printed; only propext, Classical.choice, Quot.sound; theHops_length propext alone | P-G2 convicted (sorryAx printed for plant_L1_false) | `logs/g2.txt`, `logs/g2_axioms.txt`, `logs/pg2_axioms.txt` |
| G3 LEAN-PLANTS | GREEN | 3 negations among G1's theorems, 3 `#guard_msgs` blocks pass | P-L1, P-L2, P-L3 convicted by their negations; each block errors when its fault is taken out | `logs/g3.txt`, `logs/g3_unfault_*.txt` |
| G4 HOP-REF | GREEN (runs 1 and 2) | 216 components within eps_G4 (max 3.16e-15); 216 imaginary parts below eps_G4 | P-DIR, P-WT, P-ORD convicted | `run1/g4.txt`, `run2/g4.txt`, `logs/g4_referee.txt` |
| G5 SECOND INSTRUMENT | NOT RUNNABLE (red): waits on the blind author | 0 of 607 | P-SI not runnable | `logs/compare.txt`; sheet `SECOND_SPEC.md`; comparer tool check `logs/psi_toolcheck.txt` (not G5) |
| G6 CONTROLS | GREEN (runs 1 and 2) | 261 (34 + 17 + 17 + 108 + 85) | P-SWAP, P-RR, P-DROP, P-WHEN convicted | `run1/g6.txt`, `run2/g6.txt` |
| G7 OFFSITE | GREEN (runs 1 and 2) | 168,480, 0 differing | P-CROSS convicted (12,960 configurations differ) | `run1/g7.txt`, `run2/g7.txt` |
| G8 WORK | GREEN (runs 1 and 2) | 20 of 20 operators unitary by residues; every gate's count as named | (the counts) | `run1/g8.txt`, `run2/g8.txt`, `logs/g1.txt` |

Run 1 against run 2 (reversed inputs, alternatives, lone starts, pairwise sums right to left): 607 sheet rows, 440
byte-identical, 607 within 2 eps (max 1.11e-16); 726 of 726 certificate residues identical (`logs/compare.txt`).

Because G5 is red, NOT-READ fires for every rule until the blind author's rows are in `second/` and G5 is run
(`node compare.mjs run1 run2 second`). No rule has been read. The exact recomputation at the PAIR-JOINT witnesses
(stake section 6, sizes) is not yet written in `encounter1.mjs`; it gates nothing and is owed before the read.
