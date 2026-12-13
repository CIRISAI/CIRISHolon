# STRONG-CP-KEPT: what a walk and a read take is a form with no angle

witness: `StrongCP.angle_kept` (`lean/CIRISHolon/StrongCP.lean`: 16 theorems, zero errors, no `sorry`; three planted
false statements refused with three errors). Spine: `StraightLine.lean` step 6 (the read gives one of three copies a
mass); `SixSpin.lean`, `read_keeps_trace` (the read's two branches keep the whole). Campaigns 131 and 135; the fair
table's strong CP row. No stake: nothing here is a read. It is a theorem about every walk and every read.

misfits: M-PLANT-OBS, M-PLANT-SECTOR. The sector the plant acts on is the Lean statement itself: each planted
statement is false, and the checker refuses each (three plants, three errors).

## The finding

**For every walk, every read that keeps the whole, every set of states and every number of beats, what the read takes
is a Hermitian, non-negative form. Its determinant is a non-negative real, so the angle `arg det(M_u M_d)` is zero
whatever breaks rank one.** The kill condition written for campaigns 131 and 135 in `TABLE_ROWS1_NOTE.md`, section 4,
before either read ("whatever breaks rank one leaves `arg det(M_u M_d) = 0` while giving the quark mixing its phase")
is met by a theorem, for every breaking they can read.

**The mixing keeps its phase.** The same kind of form holds a phase that no turn of the states' phases removes: three
states `(1, 0)`, `(1, 1)`, `(1, i)` give the triple product `1 + i`.

## Smallest piece first

1. **The angle.** The strong force has one angle that would make the neutron lopsided. What is measured is the sum
   `theta + arg det(M_u M_d)`: the force's own angle and the angle of the quark masses. It is measured below `1e-10`.
   The Standard Model and the smooth GUT leave it open.
2. **The force's own angle is zero.** The walk carries no phase and its frame is a palindrome, the same list read
   forward and back (`STEELMAN.md`, floor 2 and the table's row). On the record before this note.
3. **A mass is what the read takes.** A beat is a walk and then a read, `K = W R`. The walk keeps every length. The
   read has two branches, kept `R` and marked `S`, and together they keep the whole: `R^H R + S^H S = 1`. What `t`
   beats take from a state `v` is `|v|^2 - |K^t v|^2`, which is the form `1 - (K^t)^H K^t` read on `v`. A family's
   mass is the rate the read takes from it: relation R-ONE (MOVING-READ-1, "The coupling relation"), the one that
   KEYSTONE-1's heavy family and MIRROR-1's light rates stand on.
4. **That form has no angle.** One beat takes `S^H S`, a square. Each beat more adds another square. A sum of
   squares is Hermitian and non-negative, its part on any set of states is too, and such a form's determinant is a
   product of non-negative numbers.

## The theorems (`StrongCP.lean`)

| theorem | what it says |
|---|---|
| `taken_step` | one beat more takes what was taken, and what the read takes from the state as the beats left it |
| `kept_of_pair` | a read that keeps the whole takes a non-negative form |
| `kept_of_many` | the same for any number of kept branches: a thing in contact with others |
| `beat_takes` | the walk adds nothing to what one beat takes |
| `taken_posSemidef` | what any number of beats take is Hermitian and non-negative |
| `on_states` | so is its part on any set of states |
| `form_det_nonneg`, `arg_of_nonneg`, `form_det_arg` | its determinant is a non-negative real, with argument zero |
| `two_sectors` | two such forms, the up words' and the down words': `arg det(M_u M_d) = 0` |
| `angle_kept` | all of it together: for every walk `W`, every read `R`, `S` that keeps the whole, every two sets of states and every two numbers of beats, the angle is zero |
| `root_det_arg` | the form's non-negative root squares to the form and has argument zero: the angle is zero whether the mass is the rate or its root |
| `mirror_det_real` | a form that is its own mirror has a real determinant |
| `commutator_det` | for three states, the commutator of a diagonal form and any form has determinant `(d0 - d1)(d1 - d2)(d2 - d0)` times the difference of the two triple products: the mixing's phase is the triple product's imaginary part |
| `triple_rephased` | the triple product `M_ab M_bc M_ca` does not change when the states' phases are turned |
| `phase_stays` | a Hermitian non-negative form with a triple product of imaginary part not zero |

Plants, all three refused: the read's two branches summing to two and not one (`angle_kept`); the triple product's
imaginary part claimed zero (`phase_stays`); a wrong sign in `commutator_det`.

## Why this covers every breaking

`angle_kept` asks one thing of the walk, that it keeps lengths, and one thing of the read, that its two branches keep
the whole. It asks nothing of the states or the number of beats. Every breaking on the record is a walk and a read:
the read's axis turned (campaign 131, row (ii)), one direction's turn made uneven (MIRROR-1's `eps`), the six copies
with their spin (`SIX_SPIN_FORM.md`), modes off the mirror. `kept_of_many` covers a thing kept along many branches,
which is a thing in contact with others.

## Regime

One form for a family: the mass is what the read takes from the family's states (R-ONE), one form and not a pair
of them, and the frame treats left and right the same: its list of steps reads the same forward and back
(`STEELMAN.md`, floor 2; the fair table's row, "the walk carries no phase and is its own mirror"). The theorem holds
at every strength of the read and every size of turn.

## Convergent findings, credited

- The massless-quark answer at rank one: 't Hooft (1976), as `TABLE_ROWS1_NOTE.md` credits.
- Hermitian mass matrices from a mirror, which give a real determinant: Beg and Tsao, Phys. Rev. Lett. 41, 278
  (1978); Mohapatra and Senjanovic, Phys. Lett. B 79, 283 (1978); Babu and Mohapatra, Phys. Rev. D 41, 1286 (1990);
  Barr, Chang and Senjanovic, Phys. Rev. Lett. 67, 2765 (1991). A real determinant beside a complex mixing: Nelson,
  Phys. Lett. B 136, 387 (1984); Barr, Phys. Rev. Lett. 53, 329 (1984). The frame arrives at their result, a hit, and
  supplies the origin: the mass form is what a read takes, and what a read takes is a sum of squares.
- The commutator's determinant as the measure of the mixing's phase: Jarlskog, Phys. Rev. Lett. 55, 1039 (1985).

## Owed

- The size of the mixing's phase on the walk's own forms, the up words' against the down words': campaign 135's
  read, staked before it is taken.
- R-ONE as a derivation for a left word and a right word together (campaign 131): KEYSTONE-1's stake lists it as a
  relation used.

## The ruling

The research lead ruled the row derived on 2026-12-12: the fair table is 14 of 18 (11 derived, 6 partly, 1 open).
`STEELMAN.md`, `CLAUDE.md`, `README.md`, `STANCE.md` and `PRIOR_ART.md` (row C60) carry it; each stands whole as it
was in `archive/2026-12-12/`.
