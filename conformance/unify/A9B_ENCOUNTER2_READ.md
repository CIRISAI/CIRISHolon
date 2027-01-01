# A9b-2 ENCOUNTER-2: the independent read, and what it changed

2027-01-01 (UTC). `PROCESS.md` step 9. The reader was handed files alone: the frozen stake, the results as committed at
`fd612eb9`, the programs, the certificates, the blind author's program with its rows, and the three Lean files that the
results cite. It was asked to trust none of them, to form the answers again by its own means, to judge every sentence,
and to write the one that is quoted. It edited nothing in the repository. "The session" below is the one that wrote the
stake and the primary instrument. It checked each of the reader's claims before applying it.

## The verdict, in the reader's words

"the six answers stand: READINGS-DIFFER, SEEN-BY-ONE, JOINED-ACROSS-EVERY-CUT (PAIR and SET), RECORD-DIFFERS-IN-ONE,
SIGN-SEEN-BY-ONE. Each holds at 20 of 20 inputs (13 distinct starts). Several sentences around them need fixing."

## What it checked

| what | the reader's evidence |
|---|---|
| the order of work | the stake is unchanged since `5d22fcac`; the four programs were committed at `b4439381`, before the commit that holds the runs, and are unchanged since |
| the six answers | a script of its own, written from the stake's block alone, gives the same six from run 1, from run 2 and from the blind author's rows; controls 269 of 269, no member undecided, no line that cannot happen, 580 of 580 values nonzero at both primes |
| the numbers | all 56 values in the tables match the certificate; all 41 hashes match |
| the model | a third simulation, in floating point on all 1,259,712 amplitudes, at all twenty inputs, for PAIR, SET and SETM: D, S, P, R1 to R3, K and B agree with the certificate within `2.8e-10` of their size (`a9b_encounter2/independent/third_simulation.txt`) |

So three programs give one set of values. The reader wrote the third from the stake's words, with the other two at hand.
It meets the three values of `R1` at input 19 as well, which in the certificate rest on their residues alone.

## The ten corrections, each checked, all applied

| | the reader's finding, at `fd612eb9` | the session's check | the text now |
|---|---|---|---|
| 1 | "one joint record" reads as an effect of the meeting at three, or as entanglement, and shows neither | right, and now at every start: `after/none3.mjs` takes the meeting at three out and keeps the meetings of two. `K` stays nonzero at 20 of 20 and `B_k` at 60 of 60, at `0.887` to `1.091` of their size under the two readings | the state of the three bits is no product across any cut; the answer comes from the meetings of two |
| 2 | "the angle reversed" is wider than what was run | right: the stake's line `maps` reverses the angle at three alone | says so, twice |
| 3 | "374 of 374 residues" stands in no file | right. The count is 203 of 203 rows that the rules read, at both primes (`same_starts.mjs`, `logs/same_starts.txt`) | 203 of 203 |
| 4 | "Nothing is traced before a quantity is formed" is false | right: S, P, R, K and B are formed from reduced states | nothing is traced before the beat's end |
| 5 | TRIPLE-SEEN and TRIPLE-DIFF are no separate evidence once every `R1` is nonzero; "tells apart" reads as a detection | right, by the partial trace | the three rules are one finding, read at four sizes |
| 6 | "two things that meet fix their rule" contradicts "QB stands" | right | the rule for two does not fix what three do |
| 7 | "One reader bit alone holds the difference" reads as all of it | right: `R1` is at most `2.2e-7` and `D` reaches `1.4e-3` | one reader bit alone already differs |
| 8 | `set_kept_iff` is cited for a clause that it does not prove | right, in `lean/CIRISHolon/CrewCPT.lean`: the sine is `set_kept_iff`, the reversed angle is `set_answer_odd` | each clause names its theorem |
| 9 | "overlap" is the squared overlap | right | squared overlap |
| 10 | the ends of the runs and the time of the read are in no committed file | right: they are the file times of the logs | says so |

In the fourth the reader's own wording, "Nothing is traced at the beat's end", said the reverse of what is done, and the
text says "before". The headline and the shorter sentence at the head of the results are the reader's, word for word,
with `3x3x3` and `pi/60` in plain letters.

## The gate this adds

The fault in 1 was in a sentence, and no gate of the stake's section 7 would have met it. For the next stake under A9b:

- **G-TAKEN-OUT.** Every answer that names a meeting is formed again with that meeting taken out and the rest kept.
  Where the answer stands without it, the rule's line says that it does not read that meeting. Plant: the meeting put
  back; the values that depend on it must move.

Run here after the read, it moves no answer. READERS-THREE-PAIR and READERS-THREE-SET stand without the meeting at
three. The other four rules compare two maps that differ at three alone, so with that meeting out both sides are one
map.

## Beside the stake: are the readers entangled?

No rule asks it. After the read, `after/cuts.mjs` takes the three bits' state from the instrument's own double leg and
reads the least eigenvalue of its partial transpose on each bit, by Peres's test. Below zero means entangled. For two
bits alone the test is exact (the Horodeckis); for one bit against two it convicts and does not clear.

| | at input 19, three things in one mode `(1, 1, 1)`, spin `+z` | at the other nineteen |
|---|---|---|
| one reader against the other two | `-7.084e-5` with the pairs' reading, `-6.629e-5` with the set's, `-6.679e-5` with no meeting at three; alike on the three cuts | above zero on every cut |
| two readers, the third left out | `-3.203e-5`, `-2.864e-5`, `-2.917e-5`; alike for the three pairs | above zero for every two: no two readers are entangled |

So one beat entangles every two readers at one start of the twenty, and the meetings of two do it. On two states whose
answer is known the test gives `-1/2` and `0`.

## What the reader did not check

The Lean gates G1 to G3, the runs of the two programs and their plants were not run again. The third simulation does
not hold the control maps (FREE, TWO, ORD, REV, T) or the second sector. That no run came before the instrument's
commit, and what the blind author opened, rest on those authors' own statements.

The reader's scripts are Python and stay out of the repository; the output of its simulation is kept beside the runs.
