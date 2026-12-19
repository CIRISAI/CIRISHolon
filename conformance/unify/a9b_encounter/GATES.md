# A9b-1 ENCOUNTER-1: the gates and their plants (steps 5 and 6, first and second pass; no read taken)

Stake `conformance/unify/A9B_ENCOUNTER1_STAKE.md`, frozen at 0b819434 (the text is draft 4), unchanged since.
Written 2026-12-19 by the forward study of A9b (CIRISHolon forward study, Claude Fable 5.2). Not reviewed. Lean
4.14.0 with the pinned Mathlib, Node v26.3.0, this machine; local commits, not pushed, CI not run.

| gate | verdict | count | plants | evidence |
|---|---|---|---|---|
| G1 LEAN-LOCAL | GREEN | 8 theorems = 6 + 2 decided; 0 errors, 0 sorry warnings, no other output | P-G1 convicted (sorry warning on the copy) | `logs/g1.txt`, `logs/g1_lean_output.txt`, `logs/pg1_lean_output.txt`; `DECIDED.md` (committed alone at b241ef9d before G1 ran) |
| G2 AXIOM | GREEN | 8 printed; only propext, Classical.choice, Quot.sound; theHops_length propext alone | P-G2 convicted (sorryAx printed for plant_L1_false) | `logs/g2.txt`, `logs/g2_axioms.txt`, `logs/pg2_axioms.txt` |
| G3 LEAN-PLANTS | GREEN | 3 negations among G1's theorems, 3 `#guard_msgs` blocks pass | P-L1, P-L2, P-L3 convicted by their negations; each block errors when its fault is taken out | `logs/g3.txt`, `logs/g3_unfault_*.txt` |
| G4 HOP-REF | GREEN (runs 1 and 2) | 216 components within eps_G4 (max 3.16e-15); 216 imaginary parts below eps_G4 | P-DIR, P-WT, P-ORD convicted | `run1/g4.txt`, `run2/g4.txt`, `logs/g4_referee.txt` |
| G5 SECOND INSTRUMENT | GREEN (second pass, 2026-12-19) | 607 of 607 compared (count asserted); value clause 607 within 2 eps (max 2.64e-16 lone, 2.22e-16 pair, 4.44e-16 when); edge "primary above 3 eps => second above eps" 395 of 395; edge "primary Z2 => second below 3 eps" 212 of 212 | P-SI convicted (pair,0,FREE,J1 + 20 eps_P and lone,100,0,IKF + 20 eps_L both reported as differences) | `logs/g5.txt`, `second/g5_rows.csv` (per row); `second/` (the blind author's output as delivered, commit 8403cee1); readings checked in `SECOND_READINGS.md` (13 of 13 agree with the stake); sheet `SECOND_SPEC.md` |
| G6 CONTROLS | GREEN (runs 1 and 2) | 261 (34 + 17 + 17 + 108 + 85) | P-SWAP, P-RR, P-DROP, P-WHEN convicted | `run1/g6.txt`, `run2/g6.txt` |
| G7 OFFSITE | GREEN (runs 1 and 2) | 168,480, 0 differing | P-CROSS convicted (12,960 configurations differ) | `run1/g7.txt`, `run2/g7.txt` |
| G8 WORK | GREEN (runs 1 and 2) | 20 of 20 operators unitary by residues; every gate's count as named | (the counts) | `run1/g8.txt`, `run2/g8.txt`, `logs/g1.txt` |

Run 1 against run 2 (reversed inputs, alternatives, lone starts, pairwise sums right to left): 607 sheet rows, 440
byte-identical, 607 within 2 eps (max 1.11e-16); 726 of 726 certificate residues identical (`logs/compare.txt`).

Second pass (2026-12-19): the blind author's output was copied unchanged into `second/` (8403cee1) and G5 run as the
stake states (`node compare.mjs run1 run2 second`): GREEN, P-SI convicted. No file read by G1-G4, G6-G8 changed
since 3f34b6cb (`encounter1.mjs` sha256 c75740a6..., as its run headers print; only `second/` was added), so they
were not rerun. The exact recomputation at the PAIR-JOINT witnesses (stake section 6, sizes), owed before the read,
is written as `exact_witness.mjs` and run (`logs/exact_witness.txt`, `exact_witness.csv`): witnesses J1 at input 5,
J2 at input 10; the exact states agree with the instrument's whole-space residue passes on 23,328 of 23,328
amplitudes each, the exact J's residues equal `run1/cert.csv` at both primes, and the exact values lie within eps_P
of the doubles. It gates nothing. Every gate is green and every plant convicted. No rule has been read in this
pass.
