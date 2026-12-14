# HAND-1, amendment 5: G-H3's longitudinal link resolved before its ratio is read

2026-12-12. Committed alone, before any further integral of HAND-1 is taken.

**What has been seen.** Stage 1 in full: 108 of 108 integrals on `beat_list()` and on `beat_rev_list()`, 9 of 9
longitudinal integrals on each, 0 boxes at the depth cap. The plants of amendment 4 in the reader each turned their
gate red or fired their outcome (P-H5: G-H7 red; P-H7's second form: G-H5 red; P-H6: RUNS). The reader then printed,
before its gates: `L` on the 6 pairs from `-1.926359` to `-1.926427` (5-point fits `-1.898159` to `-1.898271`),
`N_L = 0.028203`; G-H1c, G-H5, G-H6 and G-H7 green; G-H3 red, so outcome 1, NOT READ. G-H3's first clause holds on
every axis (`|E2| / (3 q^2)` at `q = 0.05` from `2.1e-8` to `3.0e-8` against `1e-3 |Z_B| = 2.2e-5`); its second, the
ratio between `q = 0.2` and `q = 0.1` in `[3, 6]`, reads `3.047`, `2.823`, `2.621` on the three axes, the same on
both lists.

**The fault.** Each longitudinal `|E2|` is `2.1e-3` to `2.3e-2` of the tolerance its line was integrated to
(`3e-5 q^2`, amendment 3). The beat makes the three axes alike (G-H7: `L` equal over the axes to `6.1e-5`), yet the
ratio over the axes spreads `0.43` between `q = 0.2` and `0.1` and `1.35` between `q = 0.1` and `0.05`. The spread is
the integration's error at a size the tolerance does not resolve: the second clause was read below the instrument's
floor.

**The amendment.** G-H3's 9 longitudinal lines on each list are integrated again at `3e-6 q^2`, ten times tighter,
with the driver and kernel unchanged. G-H3 is read on them only when they are resolved: on each list, for each of the
two ratios (`q = 0.2` over `0.1`, `0.1` over `0.05`), the three axes agree within `0.1`. Unresolved, the tolerance
is tightened ten times again and the lines rerun. G-H3's two clauses and its bar `[3, 6]` are unchanged, and the
stage's other gates and its `L` are read from the files already taken, unchanged. Resolved and inside `[3, 6]`,
G-H3 is green and stage 1 is read as staked; resolved and outside, G-H3 is red, outcome 1 stands, and the resolved
law of the longitudinal link goes to the research lead as a finding on the bar (a law `q^4 ln (1 / q)` gives the
ratios `2.796` and `3.074`).

misfits: M-BAR-FROM-THE-READ, M-PLANT-OBS, M-PLANT-SECTOR.

- M-PLANT-OBS, M-PLANT-SECTOR: no plant is added or changed; amendment 4's plants stand as restated there, each
  nonzero in the sector the plant acts on, and P-H2 (the second-order terms left out) still turns G-H3 red.
- M-BAR-FROM-THE-READ: the bar `[3, 6]` is not moved; the resolution condition `0.1` is set by the beat's alikeness of
  the axes, which G-H7 measures independently of G-H3, and by the bar's width (`0.1` is one thirtieth of it).

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`.
