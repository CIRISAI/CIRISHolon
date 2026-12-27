# Line lag (machine 11): the electrons' lag behind the nuclei, solved in the kernel, issue #551

The law's electrons are solved with the nuclei standing still. A moving nucleus drags its electrons, and to first
order the cost is the sum over nuclei of <dPsi/dX | dPsi/dX> / 2M: the electrons' own kinetic energy of following.
It falls as one over the nucleus's mass, so it is a remainder of the nuclei's tier and goes with their motion: it
halves from hydrogen to deuterium (issue #550). Law 7 leaves it out. On trial it is small and it binds: every piece
of the 0.75 kJ/mol the liquid lacks at 300 K has to be found, and this is one.

## On trial (the leading machine; an outside mean-field program, not the kernel)
A lone water: 7.064 kJ/mol (aug-cc-pVDZ, the mean field, places moved by 0.01 bohr to each side). The pair's part,
each water in the pair's functions: -0.063 kJ/mol at 2.83 A, -0.086 at 2.58 A. Two pairs are too few to form it.
A published cluster of twenty waters, read in a search summary, gives some -0.12 kJ/mol a molecule of the liquid.
The rule used: for a closed shell of the mean field the overlap of the states at X + h and X - h is the square of
the determinant of the filled orbitals' overlap, the overlap of the two places' functions between them; then
<dPsi/dX | dPsi/dX> = (1 - overlap) / (2 h^2).

## Letters given out
This tier is S4g, brief 37, engine/kernel/briefs/LAG.md. S5c, S5g, S5i and S4i are taken (the count's step, the
spread walk, the ring, the inner electrons); machine 5 names its forks with the word heavy.

## Tasks
1. Read how the kernel solves a molecule's and a pair's mean field with each water in the pair's functions (S4p,
   S4b, S4w: their briefs, sources and referees). Write the brief LAG.md in BUILD_MODE.md's seven parts, short.
2. The referee first (Rust, holon-kernel-ref), then the kernel by hand (a fork into src_s4g, kernel_s4g.wasm): the
   overlap of the functions of two places, the determinant of the filled orbitals' overlap, the lag of a set of
   nuclei by their masses. The kernel equals the referee by bits. Earlier modules and pins stay byte for byte.
3. One gate with planted faults. Tests whose answers are exact: a lone atom of one shell, where the lag is the
   electrons' kinetic energy over the nucleus's mass (helium's mean field: no cross term); the step h halved moves
   the lag of a water by under 0.5%; a nucleus of twice the mass halves its own part; a water moved or turned as a
   whole keeps its lag. Then the lone water beside 7.064 kJ/mol (within 1%; a larger difference is found and said).
4. The pair's part on at least twenty pairs of S4h's list, the oxygens 2.5 to 3.4 A apart and the turnings spread,
   in aug-cc-pVDZ and in aug-cc-pVTZ (the space's doubt is their difference). For hydrogen and for deuterium.
5. AT LEAST THREE: the three waters' own part (the three less its pairs and lone waters) on ten triples of law 7's
   map, bonded chains and rings. Say whether pairs hold it within 10%.
6. Form the pair's part as a short function of the oxygens' distance and, where the fit asks, the turnings. Walk law
   7's liquid at 300 K at three densities (as law 7's boxes are walked; 240 waters) and its ice at 240 K, keep
   places, and hear the lag on them: kJ/mol a molecule in the liquid and in ice, the push in MPa, the slope in ln
   density, for H and D. Foretold: the liquid -0.12 +- 0.04 kJ/mol a molecule; ice more by a tenth to a third.
7. The tier's papers on your branch, as a shipped tier has them: S4G_RESULTS.md, the CI block's lines, the
   register's entry, the statements' texts. The leading session takes them into the working branch.
