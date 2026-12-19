# II. Cyclic cubic quantum walks: symmetry, exact thirds and the sixteen-state carrier

[Part I · Exact microscopic structure](README.md) · [Previous: the frame](I.md) · [Next: closure](III.md)

**Question.** What survives a change of which direction moves first?

## Argument

Cycle the axes of the five-hop frame three times. If the successive frames are $A,B,C$, a beat is $CBA$. Moving the starting point past the first frame gives $ACB=A(CBA)A^{-1}$, the conjugacy of cyclic rotations of a composition (Hairer, Lubich and Wanner, Geometric Numerical Integration). Thus changing the start preserves the spectrum. This exact conjugacy is the reason to compare a complete beat before assigning a directional effect to a single frame.

## What the fifteen hops preserve

**DISC-03 · Signed symmetries.** Write $c_j=\cos k_j$, $s_j=\sin k_j$, $\gamma=\prod_j c_j$,
$\tau=\prod_j s_j$, $e_1=\sum_j c_j$ and $e_2=\sum_{i<j}c_i c_j$. Multiplication of the three
frames gives the [half-trace](../archive/2026-12-15f/papers/3/beat_thirds.tex#L84)

$$\tfrac12\operatorname{tr}P=\gamma^3-\gamma(1-\gamma)(e_1+e_2)+\tau(1-\gamma)^2.$$

Every permutation preserves it. An odd number of sign changes adds $-2\tau(1-\gamma)^2$,
which is not identically zero. Exactly $6\times4=24$ signed permutations survive, compared
with 48 for one frame. On an axis the half-trace is $\cos(3k_j)$. Inverting all momenta
gives the inverse of the product in reversed frame order. Lean proves these identities on the walk's own beat
(`Paid4.beat_signed_symmetry`, `beat_axis_and_inverse`). At the eight corners of the zone, where every momentum is $0$ or $\pi$, the beat is $\pm1$ (`NuWeakRead.corner_beat`). That the 36 listed nodes are all of them is the numerical search, a separate test.

**DISC-04 · Thirds and their deformation.** Sum the score $1-\cos(\text{full rotation angle})$
over three cyclic copies before dividing. Put $Y_r=\sum_j(1-\cos(rk_j))$ and
$\Phi=4Y_1+Y_2\ne0$. Each frame contributes $\Phi$ to the triple. Thus the cumulative
shares after five and ten hops are $1/3$ and $2/3$. A single copy need not have these shares. On the walk's $\pi/4$ grid none of the 108 held patterns holds a third alone, and each of their 36 groups of three holds exact thirds (`HeldPatterns.held_no_lone_third`, `held_group_thirds`).

Multiply one axis's score by $1+\epsilon$. The frame with its double step gains $\epsilon Y_2$;
the other two gain $2\epsilon Y_1$ each. Divide by $(3+\epsilon)\Phi$, for $\epsilon\ne-3$.
The changes are exactly $+z,+z,-2z$, in the corresponding order, with

$$z=\frac{\epsilon(2Y_1-Y_2)}{3\Phi(3+\epsilon)}.$$

Lean proves the thirds (`StraightLine.step3_thirds`) and the weighted formula, for every axis, every $\epsilon\ne-3$
and every $k$ with $\Phi\ne0$ (`Paid4.reweighted_thirds`). Paper V tests the physical charge operator.

**DISC-05–DISC-06 · Words and copies.** The target is the multiset of $(4T_3,12Y)$ for a generation.
Fix the corner bits, beat bit and charge rule before varying the last Boolean column. The
colour test admits six of 96 assignments. The count of charges has precedents in Harari,
Shupe and Furey; the sixteen is familiar from Spin(10). The uniqueness statement concerns
this encoding. On it the one assignment is the walk's own: a word is allowed exactly when its second weak bit is the beat read against whether the corner's quasi-energy is $\pi$ (`Forced.forced_iff_phase`), and the forced words are exactly the sixteen allowed words (`Forced.forced_words_are_allowed`). Likewise a translation by three preserves residues 0, 1 and 2 along the
chosen coordinate. This index-three decomposition is independent of the earlier search
for a size-three orbit of an order-64 group, which orbit–stabilizer rules out; M. Drake Stapleton's physics response treats that obstruction for a 2-group.

## Manuscript order

1. Derive the beat half-trace. The corner and quasi-energy assignments are proved in Lean: of the 96 ways to read a corner and a beat sector as three frame bits and a beat bit, exactly the six axis orders give every state the walk's read-moment charge $b+|n|/3-1$ (`Forced.colour_bits_six_of_96`), and a corner's quasi-energy is $\pi$ exactly at odd parity (`Forced.corner_phase`). Credit Strang (1968) and Ryu, Jones and Frank (1995) for the cyclic sweep, Asbóth and Obuse (2013) for the time frames of a walk, and Hairer, Lubich and Wanner for the conjugacy of cyclic rotations.
2. Sum the turn over the closed orbit of three directions. Each direction occupies each position once, so the three shares are equal and add to one for nonzero total turn. Keep the individual held-mode fractions and the zero-turn case visible.
3. Build the five-bit word from the three corner bits, the beat and the weak bit: Baez and Huerta's five-bit code of a generation, Wilczek and Zee's five signs. One parity gives sixteen of the 32 words (`StraightLine.step6_sixteen`). Of 65,536 assignments of the last bit on the specified table, exactly one carries a generation's weak isospins and hypercharges, and it is the walk's own (`Forced.forced_is_generation`, `Forced.reading_forced_sm`, `Forced.forced_iff_phase`). Two are chiral and anomaly-free, a reading and its complement (`SO10Forced.count_af_chiral`, `af_chiral_iff`); the code alone fixes the fifth bit up to complement for every one-to-one matching of the states to four-bit prefixes (`SO10Forced.prefix_independent`, `prefix_generation_one`), and the walk's part is that the code's parity is the node's quasi-energy, the sign of the frame's cosine product (`SO10Forced.parityL_is_quasi_energy`; SO10-FORCED-1). The sixteen are one generation, proved and identified: the quantum numbers are proved, and reading the words as that generation's particles is the identification A10 and A12 test. Display the charge table. Its sums vanish: $\sum Q$, $\sum Y$, $\sum Y^3$, $\sum Y$ over the doublets and $\sum Y$ over the coloured words (`StraightLine.step6_sixteen`). Display the correspondence to the Spin(10) sixteen.
4. Compute the squared charge sum $16/3$. This is a charge identity; the first-order closed-set mass calculation belongs in VI.
5. A step of three cells preserves the residue modulo three. Exhibit the three interleaved translations, their identical word charges and the distinction between this triple and all 27 spatial sectors. State the ninefold multiplicity problem for the dynamics.
6. Enumerate the two reflected interior schedules. Edge middles occupy positions 1 and 4; face middles occupy 2 and 3. Three frames give six eligible turns. Their budget is $6\pi/24=\pi/4$. On one reader kept across the six turns it is a quarter turn and writes one bit (`RelationalEndToEnd.kept_six_twelfths`); on a fresh reader at each turn it does not add up (`ReadStack.fresh_three_thirds`). Whether two walkers meet at those positions is a dynamical question for IV.

**Handoff.** Supply the three translation projectors, the word table and the two schedules. Paper III tests a read confined to one class. Paper IV tests transfer between classes. Paper V counts the poles with physical weight.

**Sources.** [3: beat and thirds](../archive/2026-12-15f/papers/3/beat_thirds.tex), [5: the sixteen](../archive/2026-12-15f/papers/5/sixteen.tex), [7: translation geometry](../archive/2026-12-15f/papers/7/three_copies_one_read.tex). Formal spine: [StraightLine](../lean/CIRISHolon/StraightLine.lean) (thirds, sixteen), [Forced](../lean/CIRISHolon/Forced.lean), [SO10Forced](../lean/CIRISHolon/SO10Forced.lean), [ForcedThree](../lean/CIRISHolon/ForcedThree.lean), [HeldPatterns](../lean/CIRISHolon/HeldPatterns.lean), [NuWeakRead](../lean/CIRISHolon/NuWeakRead.lean), [Paid4](../lean/CIRISHolon/Paid4.lean) (beat, reweighted thirds), [RelationalEndToEnd](../lean/CIRISHolon/RelationalEndToEnd.lean); links 4, 7, 10, 11, 12 and 19 of [`ShortChain2.chain_core`](../lean/CIRISHolon/ShortChain2.lean). Checks: [thirds](../archive/2026-12-15f/papers/3/checks/), [word census](../archive/2026-12-15f/papers/5/checks/), [copies](../archive/2026-12-15f/papers/7/checks/).
