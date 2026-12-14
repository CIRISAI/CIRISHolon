# SPEC_LANDSCAPE amendment 4: the needles on beat 6's two dials

Committed alone, before the scene's code changes.

**Why.** Section 11 and the research lead's ruling on M7 kept the two dials of beat 6 empty "until a value at
`lambda = 1` is read", and said the meeting point "is added by an amendment after HAND-6's read lands". The read has
landed: `conformance/unify/HAND6_RESULTS.md` on main at #438, outcome LIGHT-SLOWER. At the walk's own strength,
with the read once a beat:
- light's deficit at zero momentum is `delta_gamma(1) = 0.034147230`;
- the electron's is `delta_f(1) = 0.0213699295377`;
- the difference is `d = +0.0127773`, which is 639 times the bar `2e-5`.

The research lead ruled on 2026-12-14 that the needles go on now.

**What was seen when this was written.** The scene is on `ladder/mesh-opening` at `45b038e8` with the dials empty.
Every check of the ladder passes there. No needle has been drawn.

**The change.**
1. Beat 6 draws a needle on each dial: light's at `0.0341` and the electron's at `0.0214`. Each needle runs from the
   centre to `0.85` of the radius. Both dials share one scale: `0` at the left end of the upper half and `0.05` at
   the right end, with the needle's angle `pi (1 + v / 0.05)` on the screen. That puts light's needle at `0.68` of
   the half-turn and the electron's at `0.43`. Each dial's number is written under its name.
2. The needles are HAND-6's banked read. The scene does not compute them. They are drawn as screen marks of the
   page, as scene 16's banked numbers are, and the fine print names the record.
3. The dials' caption becomes a plain statement: "read once a beat, light and the electron do not meet". The
   card's last sentence says the same and names what is owed: "Read once a beat, light and electron slow
   differently; the run owed reads every frame." That is 15 words, and the card is 60, counted with the reading
   gate's rule. Owed is the read on every frame.
4. Tier LANDSCAPE, its gates, its pins and its referee do not change: the dials are drawn by the scene, outside the
   kernel's records.
