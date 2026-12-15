# The quark mixing under the record's changes of the read's axis: the identity, and the one statement that would move it

Campaign 135. 2026-12-15. A derivation, landed as `lean/CIRISHolon/MixingAxis.lean` and this page; branch
`unify/mixing-axis` from `origin/main` at `d230efc8`.

## The finding

**The matrix between the up words' and the down words' mass states is the identity, `V_lm = delta_lm`, for every read
on the three copies the record holds and every change of its axis among them.** Each such read commutes with the copies'
turn, so the three class vectors are mass states of both words, and their normalised overlaps are `delta_lm`
(`common_mass_states`, `record_reads_common`). The three angles are `0`, `0`, `0` and the phase `0`, against the
measured `0.22501`, `0.04183`, `0.003732` and `J = 3.12e-5` (PDG 2024, Eqs. 12.27, 12.28). With the strength's change
(`LightFamilies.level_read_change`, `kvec_orth`) and the steady read (`EndToEnd.steady_words_one_read`), all three of
the record's changes of the read give the identity.

## The pieces, smallest first

1. **What tells an up word from a down word.** A state of the walk is three corner bits and a beat bit; the second weak
   bit is the beat read against the corners' parity (`Forced.lean`; SIXTEEN-FORCED-1). The up and the down word of one
   colour share the corner bits and differ in the beat bit, so they are read at one place with the width from frames
   one apart (FRAME-SIXTEEN-1, S1; `frame_sixteen.rs`). The read on the copies carries no beat bit: one class for every
   word (KEYSTONE-1, K.3).
2. **The read on the copies commutes with their turn** (`OwedPay.rate_commutes`), so its axis is a class vector
   `v_l(a) = omega^(l a)` (`OwedPay.rank_one_axis_is_class`), and a change of the axis goes from one class vector to
   another, at `c = 0` or `c = 1` (`OwedPay.ripples_angle`); a move of the read's place by one class is such a change
   at `c = 0` (`PlaceMove.place_move_is_c_zero`).
3. **A read that commutes with the turn keeps every class vector on its line** (`commutes_class_eigen`): the turn sends
   `R v_l` to `omega^l R v_l`, its eigenvalues are distinct (`OwedPay.eigen_distinct`), and every eigenvector of the
   turn lies on one class vector (`OwedPay.eigen_is_class`).
4. **Class vectors are orthogonal and of one length** (`class_orth`, `class_self`: overlap `0` for `l != m`, `3` for
   `l = m`).
5. **So the two words share their mass states** (`common_mass_states`): for the up words' read and the down words', at
   any strengths, on any class axes, before or after any change of axis among class vectors, the class vectors are mass
   states of both, and `V_lm = <v_l, v_m> / 3 = delta_lm`. Ordered by mass, `V` is a permutation; with one heavy class
   for every word (K.3) it is the identity.
6. **What a mixing needs** (`turn_breaking_needed`): a read whose mass state of a simple level lies off every class
   vector does not commute with the copies' turn. An angle other than `0` or `pi/2` therefore needs, for the up words or
   the down words, a read on the copies that breaks the turn; KEYSTONE-1's K-T states the same ("only a breaking of
   `F_d` gives quark mixing").

## The statement that would make it otherwise

**One sentence for the research lead:** the read the up words take on the three copies and the read the down words take
differ by a part that does not commute with the copies' turn, and that part enters through the beat bit, the one bit
that tells the two words apart. Its size sets `V_us`; nothing on the record gives a read on the copies that breaks the
turn and carries the beat bit. The six copies' turn of the walk (TURN-SPREAD-1) breaks the turn, and both words see it
alike at a steady read.

## The record

- `lean/CIRISHolon/MixingAxis.lean`: 6 theorems, zero errors, no `sorry`, no `axiom` (`lake env lean`, exit 0). The plant,
  a copy with the namespace renamed and `class_self`'s `3` made `4`, is refused (unsolved goal `False`, exit 1).
- Premises: theorems on main (`OwedPay`, `PlaceMove`, `Locks`, `EndToEnd`, `LightFamilies`); the words' reading
  (`Forced.lean`, SIXTEEN-FORCED-1, FRAME-SIXTEEN-1); KEYSTONE-1's K.3 and K-T; the measured mixing, PDG 2024. No
  premise is carried free.

## Prior art and convergent findings

`PRIOR_ART.md` read for the democratic and circulant matrices (C28b credits Harari, Haut and Weyers; Fritzsch and Xing).
Search, generic terms: "circulant quark mass matrices Z3 cyclic symmetry diagonalized by same unitary matrix CKM identity
no mixing".

| result | source opened | relation |
|---|---|---|
| reads that commute with the copies' cyclic turn share the class (Fourier) vectors as mass states, so the mixing is the identity | Low and Volkas, "Tri-bimaximal mixing, discrete family symmetries, and a conjecture connecting the quark and lepton mixing matrices", Phys. Rev. D 68, 033007 (2003), hep-ph/0305243 (HTML, Sec. II.3): "These mass matrices are diagonalised by the same matrix ..., resulting in U_CKM = I, corresponding to no quark mixing." | **convergent finding**, credited: their `C_3` generation symmetry forces circulant quark mass matrices with one diagonalising matrix |
| the same, with mass-independent diagonalising matrices and the mixing from first-order breaking | Adler, "A Model for the Quark Mass and Flavor Mixing Matrices Based on Discrete Chiral Symmetry as the Origin of Families", hep-ph/9711393 (abstract and HTML): circulant matrices "can be diagonalized by left and right unitary transformation matrices that are independent of the values" of their entries, "with a CKM matrix that is exactly unity" | **convergent finding**, credited (a `Z_6` chiral symmetry); his first-order asymmetries are the turn-breaking part named above |
| the mixing from the breaking of the democratic form | Harari, Haut and Weyers, Phys. Lett. B 78, 459 (1978), as Adler cites them and as C28b credits them | already credited |

**Proposed `PRIOR_ART.md` row (next free number):** `| C(next free) | Reads on the three copies that commute with
their turn share the class vectors as mass states; the up and down words' mixing is the identity, and a mixing needs a
read that breaks the turn (lean/CIRISHolon/MixingAxis.lean; conformance/unify/MIXING_AXIS_NOTE.md) | Low and Volkas,
Phys. Rev. D 68, 033007 (2003), hep-ph/0305243; Adler, hep-ph/9711393 | **Convergent finding, credited.** The identity
from a cyclic generation symmetry is theirs. Ours: the cyclic symmetry is the copies' turn the walk forces, and the
reads that commute with it are the record's every read and every change of its axis. | read (HTML) |`

## Proposed cell text

"Other fermion masses, quark mixing, Higgs" — the mixing's piece: **partly**: the mixing derived zero for every read
on the copies the record holds and every change of its axis (`MixingAxis.lean`), of its strength
(`LightFamilies.level_read_change`) and at a steady read (`EndToEnd.steady_words_one_read`), a convergent finding with
Low and Volkas and with Adler; owed: the read on the copies that breaks their turn through the beat bit, whose size sets
`V_us` (135).
