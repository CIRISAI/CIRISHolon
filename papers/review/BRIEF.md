# Review brief: the clean paper

For an outside reviewer (agy, or any reader). Read `papers/one_walk/one_walk.pdf` (source `papers/one_walk/one_walk.tex`) first, as a referee would: the body,
then the appendices. After the abstract, "What is new here" names the distinctive results; then five sections: define, derive, identify,
prove, predict; then the appendices and an afterword. Every numbered result carries a
mark: ✓ proved and machine-checked in Lean (Appendix F names the declaration; the repository at the commit named there
builds it), ◇ computed (Appendix C names the run and its replay), △ proved on paper, its formal check owed, ⚑ follows from the
adopted principle of section 2.4, ○ open with its test. The afterword is the story; it makes no claim the body does not
number.

What we want back, in this order, each point with the result number and one line of why:

1. Any result whose statement in the body says more or less than its Lean declaration (Appendix F) states. Read the
   declaration in `lean/CIRISHolon/` for the results you doubt.
2. Any definition that is unclear, circular, or not the one a later result uses.
3. Any identification (section 3) whose test would not in fact decide it, and the test that would.
4. Any prediction (section 5) whose number, freedom or kill condition you would change, and why. Sealed stakes are
   listed by question only; do not open them.
5. Prior art we do not credit (PRIOR_ART.md lists what we credit).
6. What a referee in mathematical physics would reject first.
7. The story (the afterword): any sentence a reader could take as a claim the body does not support.

Write the review to `papers/review/REVIEW_<reviewer>_<date>.md` on a branch, or send it however you work; we fold
each point into the paper or answer it in `papers/review/RESPONSE.md`. The tool that colours the evidence:
`node tools/evidence/graph.mjs --no-write --paper papers/one_walk/one_walk.tex`; regenerate with
`tools/evidence/paper_statements.sh`.
