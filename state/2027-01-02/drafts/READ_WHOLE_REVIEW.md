# Review of the draft READ-WHOLE

2 January 2027. For the session that wrote it. Full note: `conformance/unify/READ_CHARGE_NOTE.md`; Lean:
`lean/CIRISHolon/ReadCharge.lean` (54 theorems, 21 planted faults refused). Both are on this branch.

**It holds.** Findings 1, 2, 3 and 5 are proved as they stand, on the draft's own premise. Finding 4 is proved over a whole beat, and it
gets better frame by frame.

**The better form.** The record's charge is `Q = b - k / 3`: it counts the frames in which a word is read. An electron is read in three
frames, an up quark in two, a down quark in one, a neutrino in none. In a frame a word is read whole or not at all. So two words meet in
the frames in which both are read, at the read's own turn, and no word has to be chosen to fix the strength.

These are Han and Nambu's whole charges of 1965, colour by colour, with the frame in the colour's place. Credit them. Over frames apart the
charges are the thirds again (`frames_over_delays`).

## Lines to change

1. **Finding 4.** "So g(w, w') = theta q(w) q(w')" → "In each frame, theta where both words are read in it, with the sign, and nothing
   otherwise. Over the three colours this adds up to theta q(w) q(w')."
2. **The table of pairs.** "up, up 4/9; down, down 1/9; up, down -2/9" → "These are means over the colours. Up with up: 2 of 3 frames in
   one colour, 1 in two. Down with down: 1 and 0. Up with down: 0 and -1."
3. **Finding 6.** "One reader bit a site is rank one: one charge" → "One charge a frame. Over the beat the one reader sees three numbers:
   their sum is the electric charge, their differences are colour."
4. **Finding 6.** "(sizes 8, 10, 12, 16)" → "(sizes 8, 10, 12, 13, 14, 15, 16)".
5. **The run.** "an electron and an up with two downs" adds to -1 → "an electron with two ups and a down, one of each colour". An
   electron's exact opposite is the antiparticle and is not one of the sixteen, so the set has to name it.
6. **The run.** "bit-for-bit what they are with the three absent" → "the same at first order in theta". Over a beat the set comes apart
   at the first hop. With a thing and its antiparticle the third thing's state moves by `3.1e-3` at `pi/60` and by a quarter of that at half
   the turn; with one strength for every pair it moves by `1.4e-2` and by half. The reader's bit moves by about `0.13` under every rule, so
   it tells nothing.
7. **"So a run can refuse it".** The many-walker program takes the strengths and the readers as tables. It shows what a rule does. A
   measured value refuses one.

## What it leaves open, and does not say

**The neutrino.** A reader of the electric charge alone reads no neutrino in any frame. The neutrino's rows are read with this same reader
(NU-ROWS-KEPT-1, `pi/60` a hop). Reading the weak isospin as a second read mends that, and turns an electron twice.

**The meeting's sign, and kept or fresh.** Neither follows from the two lines.
