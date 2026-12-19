# A9b-1 ENCOUNTER-1: the owed statements, decided and not decided (committed alone before G1 runs)

The stake (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`, frozen at 0b819434, section 3 and gate G1) owes eight
statements. Each ends in one of four outcomes: proved as stated, proved with an added hypothesis, refuted, not
decided. A decided statement goes into `lean/CIRISHolon/Encounter.lean`; one not decided is left out of it and stays
owed in `lean/CIRISHolon/EncounterDraft.lean`. G1's count of theorems is 6 plus the number decided: 6 + 2 = 8.
No outcome gates anything (stake section 3).

Written 2026-12-19 by the forward study of A9b (CIRISHolon forward study, Claude Fable 5.2), from Lean 4.14.0 runs
of `lake env lean` from `lean/`, one Lean process at a time. Not reviewed.

| statement | outcome | how |
|---|---|---|
| `box_noread` | DECIDED: proved as stated | `read 0 = 1`; `liftM` multiplicative; `chan (liftM V) ρ = V ρ Vᴴ`; the kept beat is `liftM` of the hops' product and the fresh fold is the same conjugation (`Encounter.lean` section 5) |
| `pair_free_is_lone` | DECIDED: proved as stated | `meet 0 = 1`; `lift1 M = M ⊗ₖ 1`, `lift2 N = 1 ⊗ₖ N` (Mathlib's `mul_kronecker_mul`), so each pair step at `κ = 0` is `lift1 (step θ s) * lift2 (step θ s)`, the beat is `lift1 (loneBeat θ) * lift2 (loneBeat θ)`, and it maps the product start to the product of the lone outputs (`Encounter.lean` section 5) |
| `meet_commutes_read` | NOT DECIDED (five recorded failed attempts) | entrywise over `PR`: attempts 1, 2 time out in `simp` (200,000 and 1,000,000 heartbeats); attempt 3 reduces the walker-2 side and leaves the sum over sites; attempt 4 removes every sum and leaves the finite case table over bits and spins; attempt 5 splits that table (2,048 goals) and times out at 4,000,000 heartbeats. `owed_attempts/a_mcr1..5.lean.txt`, outputs `a_mcr1..5.out.txt` |
| `blind_readers_apart` | NOT DECIDED (three recorded failed attempts) | attempt 1 entrywise unfold (unsolved); attempt 2 through `product_keeps_product` (type mismatch: the meeting is not a product of lifts, then a timeout); attempt 3 the bit cases with the beat unfolded (unsolved). `owed_attempts/attempts_owed.lean.txt`, last three examples |
| `box_kept_ne_fresh` | NOT DECIDED (three recorded failed attempts) | witnesses `ex`, `+z` (one entry; the purity trace) and `(1,1,1)`, `-z` (an off-diagonal entry): unfolding the fifteen steps leaves goals simp and norm_num do not close. Same file, examples 1-3 |
| `box_kept_ne_frame` | NOT DECIDED (three recorded failed attempts) | the same three routes on the frame placement. Same file, examples 4-6 |
| `pair_meet_not_product` | NOT DECIDED (three recorded failed attempts) | input 0, a product's 2 x 2 minor (unsolved); input 16 (unsolved); by contradiction (unsolved). Same file, examples 7-9 |
| `pair_readers_see_meeting` | NOT DECIDED (three recorded failed attempts) | input 0, one entry of the readers' record; input 16; input 9 by the traces of the records' squares: each unsolved. Same file, examples 10-12 |

The first run of `attempts_owed.lean.txt` was made on a file missing the draft's section 3b (`pw`, `pairInputs`,
...), a setup error; its errors were "unknown identifier" and it is not counted. The counted run is the one whose
output is `owed_attempts/attempts_owed.out.txt` (fifteen examples, every one failing). `box_noread` and
`pair_free_is_lone` were first proved on a scratch file holding the draft's sections 1-3 only, then in the full
`Encounter.lean`.
