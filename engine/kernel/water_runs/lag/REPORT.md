# Line lag (machine 11): report

Tier S4g, brief 37 (`engine/kernel/briefs/LAG.md`): the electrons' lag behind the nuclei, issue #551. The note's
seven tasks are done. The tier's results are `engine/kernel/S4G_RESULTS.md`, and its papers for the working branch
are `papers/` here.

The regime of every number: the mean field; aug-cc-pVDZ unless aug-cc-pVTZ is named; the count's masses 1, 2 and
16 u; a step of `2^-7` bohr to each side; the squares' bar `2^-17` hartree; a place without charge moved with the
mass of the nucleus that stands there.

## What is built

- The brief, `engine/kernel/briefs/LAG.md`.
- The referee, `engine/crates/holon-kernel-ref/src/lim4/lag4.rs`, its pins' writer `examples/pin4g.rs` and its
  tests `tests/kernel4g_ref.rs`. `lim4.rs` gains two lines at its end, and the older pins stand.
- The kernel, `engine/kernel/src_s4g/` on S4w's eight fragments unchanged, `build_s4g.sh`: `kernel_s4g.wasm`,
  87,585 bytes, 12,710 pages, 98 exports, no import, sha256 `05517e7d56c5...`.
- `pins4g.json`, 8 scripts and 120 records of 22 fields; `gate4g.mjs`; `plants4g.mjs`.
- The hosts `run4g.mjs` (pairs, triples, show, read, fit), `walk4g.mjs` and `hear4g.mjs`; their lines, the form, the
  frames and what was heard in `engine/kernel/s4g_runs/`.

## Each test

| test | bar | reading | |
|---|---|---|---|
| G0 the referee's own tests | 4 of 4 | 4 of 4, run again on the last pins | pass |
| G1 bits, refusals, regime | 120 records equal; codes 5, 11, 15; no import | 120 of 120, at the kernel's first run | pass |
| G2 one place | overlaps and `det` within `2^-40`, 9.1e-13 | 4.4e-16 and 4.2e-13; an exchange gives `det` −0.977 | pass |
| G3 H2 moved whole | twice the kinetic energy within `2^-20` of it | 3.4e-10 of it | pass |
| G4 the step halved | under 0.5% | 0.32% | pass |
| G5 the masses | by bits | by bits; 6.5929 kJ/mol with deuterium | pass |
| G6 moved and turned | `2^-20`; G4's difference | 2.3e-11; 0.002% | pass |
| G7 the sides | a pair 200 bohr off adds under `2^-20` | 9.3e-10 | pass |
| planted faults | 18 of 18, the text without a fault green | 18 of 18, green | pass |
| FG1 the lone water | 7.064 kJ/mol within 1% | 7.0757, 0.17% over | met |
| FG2 a pair's lag, five processes, a quiet machine | 64 s | 21.5 s, 21.4 to 22.0 | met |
| FG3 the pair's part at 2.8 to 2.9 Å | −0.063 foretold, no bar | −0.046 to −0.063 on five pairs | read |
| FG4 three waters' own part | under 10% of the pairs' sum | 3.2% at the most on ten triples | met |
| FG5 the liquid at 300 K | −0.12 ± 0.04 kJ/mol a molecule foretold | −0.119 ± 0.005 | met |
| FG6 ice at 240 K | more than the liquid by a tenth to a third | more by 24% | met |

The helium atom of the note's task 3 is not in the kernel's tables. The exact answer is hydrogen's pair moved
whole, whose three axes sum to twice the electrons' kinetic energy.

## Each number, its error and how it was got

| number | value | error | how |
|---|---|---|---|
| a lone water's lag | 7.0757 kJ/mol; D 6.5929 | 0.32% from the step; 0.0026 between the spaces | 18 solves; aug-cc-pVTZ reads 7.0731 |
| the pair's part, 24 pairs, 2.50 to 3.40 Å | −0.091 to −0.005; mean −0.0481, D −0.0233 | the spaces differ by −0.0005 in the mean, 0.0009 rms | 108 solves a pair in each space |
| deuterium's part over hydrogen's | 0.484 | | the means of the 24 |
| three waters' own part | 0.0020 kJ/mol at the most, 3.2% of the pairs' sum | | seven parts in the three's functions, ten triples |
| the form | six rates, six strengths, six far strengths | ten folds leave 0.0027 of 0.0300 kJ/mol rms | 213 pairs, 2.50 to 7.50 Å |
| the liquid, bath 300 K, 1.017 g/cm³ | −0.119 kJ/mol a molecule; D −0.058 | 0.005 the form's; 0.0002 the walk's | 20 frames of 1,200 waters, the middle half heard |
| the liquid's slope in ln density | −0.050 kJ/mol; D −0.023 | 0.004; 0.002, the walks' | a line through five boxes, 1.011 to 1.071 g/cm³ |
| the liquid's push | −2.9 MPa; D −1.3 | 0.2; 0.1 | the density in molecules times the slope |
| ice, bath 240 K, 0.944 g/cm³ | −0.147 kJ/mol a molecule; D −0.071 | 0.004 the form's; 0.0003 the walk's | 20 frames of 600 waters at the side 21.9 Å |
| ice's slope and push | −0.014 kJ/mol; −0.7 MPa | 0.056; 3.0 | three sides, 21.7 to 22.1 Å |

The far terms of the form come out as charges of −2 and +1 within 1.3%, and nothing in the forming asks for it.

## Bars and choices said openly

- No bar was moved after a run.
- The note names 240 waters for the liquid. The boxes hold 1,200: a walled box of 240 at law 7's width of 22.9 Å
  is 13.7 Å tall at 1 g/cm³, and the two heads take 20.
- The note names three densities. Five boxes were walked. The boxes of 0.88 and 0.96 are not filled, and their
  liquid stands at its own density, 1.017 and 1.011 g/cm³ in the middle half. The boxes of 1.00, 1.04 and 1.07
  press it to 1.025, 1.045 and 1.071.
- The oxygens' distance alone does not carry the pair's part. The form is a sum over the site pairs.
- The hearing reaches 7.4 Å, the reach of the pairs the form was made on. The shell from 5 to 7.4 Å gives −0.002.
- The baths stand at 300 K and 240 K, and the places some 5 K under them.

## Not done, and why

- The lag past the mean field: the kernel's state here is a single determinant.
- The form's turnings under 3.4 Å: the folds leave 0.0044 kJ/mol a pair there, 8% of a pair's part. Its mean is
  0.00002, so the liquid's number does not wait on it.
- `engine/ci-gates.sh`, `standard/registry/` and `CAMPAIGNS.md` are not written by this line. Their texts are in
  `papers/`. The register's entry fails the checker on `gate_not_found` alone until the CI block stands.
