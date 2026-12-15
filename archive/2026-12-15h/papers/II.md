# II. The fifteen-hop beat: exact thirds, the sixteen and three translation copies

[Part I · Exact microscopic structure](README.md) · [Previous: the frame](I.md) · [Next: closure](III.md)

**Question.** What survives a change of which direction moves first?

## Argument

Cycle the axes of the five-hop frame three times. If the successive frames are $A,B,C$, a beat is $CBA$. Moving the starting point past the first frame gives $ACB=A(CBA)A^{-1}$. Thus changing the start preserves the spectrum. This exact conjugacy is the reason to compare a complete beat before assigning a directional effect to a single frame.

## Manuscript order

1. Derive the beat half-trace and the corner and quasi-energy assignments. Credit the cyclic sweep construction and the different time frames of a walk.
2. Sum the turn over the closed orbit of three directions. Each direction occupies each position once, so the three shares are equal and add to one for nonzero total turn. Keep the individual held-mode fractions and the zero-turn case visible.
3. Build the five-bit word from the three corner bits, the beat and the weak bit. One parity gives sixteen words. Of 65,536 assignments of the last bit on the specified table, one gives the generation. Display the charge table, its anomaly sums and the correspondence to the Spin(10) sixteen.
4. Compute the squared charge sum $16/3$. This is a charge identity; the first-order closed-set mass calculation belongs in VI.
5. A step of three cells preserves the residue modulo three. Exhibit the three interleaved translations, their identical word charges and the distinction between this triple and all 27 spatial sectors. State the ninefold multiplicity problem for the dynamics.
6. Enumerate the two reflected interior schedules. Edge middles occupy positions 1 and 4; face middles occupy 2 and 3. Three frames give six eligible turns. Their budget is $6\pi/24=\pi/4$. Whether two walkers meet at those positions is a dynamical question for IV.

**Handoff.** Supply the three translation projectors, the word table and the two schedules. Paper III tests a read confined to one class. Paper IV tests transfer between classes. Paper V counts the poles with physical weight.

**Sources.** [3: beat and thirds](../archive/2026-12-15f/papers/3/beat_thirds.tex), [5: the sixteen](../archive/2026-12-15f/papers/5/sixteen.tex), [7: translation geometry](../archive/2026-12-15f/papers/7/three_copies_one_read.tex). Formal spine: [Forced](../lean/CIRISHolon/Forced.lean), [ForcedThree](../lean/CIRISHolon/ForcedThree.lean), [RelationalEndToEnd](../lean/CIRISHolon/RelationalEndToEnd.lean). Checks: [thirds](../archive/2026-12-15f/papers/3/checks/), [word census](../archive/2026-12-15f/papers/5/checks/), [copies](../archive/2026-12-15f/papers/7/checks/).
