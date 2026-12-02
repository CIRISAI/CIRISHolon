# S4 results: the atom, ACUITY-B's scene inside the kernel

Stake: `engine/SCAFFOLD.md` §14 and `SPEC_S4.md`, committed before any S4 code (`5403767a`), after two adversarial reviews. The fragment and gate runner were written by one author and the referee by another, against the contract, without assembling or compiling; the first assembly matched the referee bit for bit.

## The finding

The kernel now runs the atom tier's own banked record. Sixty-four hydrogen atoms on a periodic lattice, a frame holding eight of them, and the allocation law of ACUITY-B: pairs wholly outside the frame are carried coarse and skipped, and every hand-over is a ledger row. The kernel reprints the record: 974,848 pairs fine, 3,153,920 skipped, 56 transitions, `work.acuity +8.048375e-3` Ha, drift `1.792e-4`, rms `0.0176` bohr. It does so with its own exponential (a table and a polynomial, no import) and with the timestep's refinement carried in the kernel.

Two curves ride in two slots. Slot 0 is the record's placeholder Morse curve and every mark it draws carries the DECLARED bit. Slot 1 is the derived curve (STO-3G FCI from `holon-chem`): the same scene, the same pair counts and 56 transitions, drift `2.636e-10`, `work.acuity +2.011088e-6` Ha.

## Gates

| gate | result |
|---|---|
| A0 the record (`cargo test -p holon-kernel-ref --test kernel4_ref`) | 8 of 8: the mirror with the host's exponential equals `Sim` by bits at every frame boundary, both curves; `acuity_b` at HEAD reprints the 10-bohr block of `acuity_b.log` |
| A1 bits | PASS: `acuity4(0)`, `acuity4(1)` and `fence4` against the referee's pins |
| A2 the tables | PASS: `exp_k` differs from the host's `exp` at 3 of 4,100 arguments, 1 ulp at most |
| A3 ACUITY-B held | PASS |
| A4 conservation | PASS |
| A5 fine meets coarse | PASS |
| A6 closure, the fence | PASS: 3 refused inits, 64 refusals, 4 transitions, 4 ledger rows |
| A7 one holon per composite | PASS |
| A8 regime | PASS: no imports, memory `486 486` |
| A9 cost | kernel 105,253 bytes (74,243 before S4); one `acuity4` run 0.24 s |

S0 9 of 9, S1 9 of 9, S2 8 of 8 and S3 7 of 7 on the same binary.

## Plants

`plants4.mjs`: 15 of 15 detected, each turning its named gate red with nothing outside its list.

## Amendments

- Before any result was recorded: gate A3 read `a_work()` from the last run made and now reads slot 0's own pinned frame. The earlier gates' page check is 486.
- After the plants' first run (§14): `dt` never refined also turns A7 red, because at the unrefined step a pair binds across the frame's face and the row keeps its members' separate flags until the next refresh. A7 was added to that plant's list; no gate, tolerance or kernel line changed.

## Next

S5, the molecule and the fluid. It inherits one question from the plants: a row born across the frame's face.
