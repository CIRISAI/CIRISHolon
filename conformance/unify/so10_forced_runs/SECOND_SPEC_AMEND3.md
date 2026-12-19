# SO10-FORCED-1, the second instrument: addendum 3 to the sheet (output names and formats; definitions only, no results)

Written 2026-12-19 by the CIRISHolon forward study (A12, the run), under amendment 3 of the stake. Unreviewed. It holds
definitions only: no count, no dimension and no expected value. It is for the author who wrote `second.mjs` under
`SECOND_SPEC.md` and `SECOND_SPEC_AMEND2.md`. You work from those two files and this one, and from nothing else. Where
they differ, this addendum rules, but it changes no definition of any quantity: it fixes only how some outputs are
printed. Everything `SECOND_SPEC_AMEND2.md` says about your working directory, your own files, the plant and the three
runs still holds.

## 1. What you do

The sheet says "Print every output as a line `name<TAB>value`" and fixes no name. This addendum fixes the name and the
value format of the lines in section 3. Add an output layer to your own program that prints those lines.

- Do not change what your program computes. Only add printed lines, or rename lines it already prints.
- If a quantity named in section 3 is one your program does not compute yet, compute it from the sheet's definition
  quoted beside it, and say so in your return (which quantity, and how you computed it).
- Lines your program already prints may stay, under their own names, as long as no such name is one of the names in
  section 3 and none begins with `map96[` or `maprand[`.
- Every name in section 3 is printed exactly once (each family in section 3 once for each of its members), in every one
  of the three runs, including the plant run, under the same name.
- Read this file before you change anything, and add its path to `opened.log` as a file you opened, like the sheet:
  `/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/SECOND_SPEC_AMEND3.md`. This file is allowed,
  like `SECOND_SPEC.md` and `SECOND_SPEC_AMEND2.md`. Every other rule of the sheet's list "What you may not read" and of
  `SECOND_SPEC_AMEND2.md` section 2 stands.

## 2. Formats used below

- **Line.** The name, one TAB character, the value, a newline. No space before or after the TAB, no trailing space. The
  value holds no TAB.
- **Integer.** Written in decimal, digits only (a minus sign first if negative), no thousands separator, no space, no
  leading zero (zero is `0`).
- **Boolean.** `true` or `false`, lower case.
- **Reading string.** A reading written as a string of 16 characters, each `0` or `1`. Character `i` (counted from 0 at
  the left) is the fifth bit the reading gives to state number `i`, as the sheet numbers states ("State number `i`, for
  `i` from 0 to 15, has `n0, n1, n2, beat` equal to bits 0, 1, 2, 3 of `i`"); `1` is true, `0` is false. The state
  number is the sheet's number of the state, NOT the position at which a run visits it: the `--order reversed` run
  writes the same string for the same reading as the forward run.
- **Reading list.** Zero or more reading strings, sorted in ascending order as strings (`0` before `1`, compared from the
  left), joined by `,` with no space. If there is no reading, the value is empty (the line is the name, the TAB, and the
  newline).
- **Order independence.** The sheet says "Run it twice: states in order, and states in reversed order (all outputs must
  agree)". The forward and reversed output files are compared byte for byte. So no line of either output file may hold
  anything that depends on the order argument, the time, the machine or a file path; such things go to `second_run.log`.

## 3. The names

For each: the name, the value format, and the sheet's own words for the quantity (quoted).

**Output 1** ("the number of AFC readings, and each AFC reading written as its 16 bits"):

- `afc_count`: Integer. "the number of AFC readings".
- `afc_readings`: Reading list. Every AFC reading ("AFC: anomaly-free and chiral"), each as a reading string.

**Output 2** ("the number of anomaly-free readings"):

- `af_count`: Integer. "the number of anomaly-free readings" ("ANOMALY-FREE: all four are 0").

**Output 4** ("compare: the readings whose census is the generation table, and whose census is its negation"):

- `compare_generation_count`: Integer. The number of readings whose census is the generation table.
- `compare_generation_readings`: Reading list. Every reading whose census is the generation table ("the multiset
  `(2,2)x3, (-2,2)x3, (0,-8)x3, (0,4)x3, (2,-6), (-2,-6), (0,12), (0,0)`"), each as a reading string.
- `compare_negation_readings`: Reading list. Every reading whose census is the negation of the generation table (each
  pair `(t, y)` of the table replaced by `(-t, -y)`), each as a reading string.

**Output 5** ("for each of the 16 subsets of `{y1, y3, yd, yc}`, the number of chiral readings for which the sums in the
subset are 0"):

- `chiral_zero_subset[S]`: Integer, one line for each of the 16 subsets. `S` is the members of the subset in the order
  `y1, y3, yd, yc`, joined by `+` with no space (for example `chiral_zero_subset[y1+yd]`); for the empty subset `S` is
  `none` (`chiral_zero_subset[none]`). Lines in any order.

**Output 6** ("the code plants: with `Y = a0 sg(b0) + a1 sg(b1) + a2 sg(b2) + a3 sg(b3) + a4 sg(b4)` in place of
`hyper12` everywhere ... the number of AFC readings for `a = (1,2,3,4,5)` and for `a = (0,0,0,3,3)`; check also that
`a = (2,2,2,3,3)` gives `hyper12` on every word"):

- `plant_afc[a=1,2,3,4,5]`: Integer. The number of AFC readings with `a = (1,2,3,4,5)`.
- `plant_afc[a=0,0,0,3,3]`: Integer. The number of AFC readings with `a = (0,0,0,3,3)`.
- `plant_a22233_equals_hyper12_on_all_32`: Boolean. `true` when `a = (2,2,2,3,3)` gives `hyper12(w)` on every one of the
  32 five-bit words, `false` otherwise.

**Output 7** ("Output the number of readings with the census of `F1`, and how many of those are AFC"):

- `reachable_F1_census_readings`: Integer. The number of readings with the census of `F1`.
- `reachable_F1_census_afc`: Integer. How many of those are AFC.

**Rule classes** ("For each class output the number of rules whose reading has the generation census, is anomaly-free,
is AFC, and the number of distinct censuses"); `X` is `BE` or `BN`, six lines:

- `X_generation_census_rules`: Integer. The number of rules of class `X` whose reading has the generation census.
- `X_anomaly_free_rules`: Integer. The number of rules of class `X` whose reading is anomaly-free.
- `X_afc_rules`: Integer. The number of rules of class `X` whose reading is AFC.

**Prefix maps** ("For (a) the 96 maps ... and (b) 1,000 maps drawn uniformly from all one-to-one maps with a seed you
print, output for each map the number of generation readings, the number of AFC readings, and whether every AFC reading
is all-allowed or all-not-allowed"). "Generation readings" of a map are its readings whose census is the generation
table.

- One line for each map of (a), named `map96[p=P,c=C,f=F]`: `P` is the three digits `p(0) p(1) p(2)` (for example `012`),
  `C` the three digits `c0 c1 c2`, `F` the digit `f`, all as in the sheet's
  `prefix(s) = (n_{p(0)} xor c0, n_{p(1)} xor c1, n_{p(2)} xor c2, beat xor f)`.
- One line for each map of (b), named `maprand[K]`: `K` is the map's place in the order your program draws them, an
  Integer from 0.
- The value of each of those lines is exactly `generation=G,afc=N,afc_all_or_none_allowed=B`, with `G` the map's number
  of generation readings (Integer), `N` its number of AFC readings (Integer), and `B` (Boolean) `true` when every AFC
  reading of the map is all-allowed or all-not-allowed (as the word "every" reads: `true` also when the map has no AFC
  reading), `false` otherwise. Commas, no spaces, no other field.
- Over the lines of (a), with `M` = `map96`, and over the lines of (b), with `M` = `maprand`:
  - `M_maps_with_generation`: Integer. The number of maps whose `G` is not 0.
  - `M_total_generation_readings`: Integer. The sum of `G` over the maps.
  - `M_total_afc_readings`: Integer. The sum of `N` over the maps.
  - `M_maps_all_or_none_property_true`: Integer. The number of maps whose `B` is `true`.
- `map96_count`: Integer. The number of maps of (a) your program enumerated (the number of `map96[` lines).

**Charge under the 96 maps** ("Output the number of maps that match `readQ6` on every state; that match its sum over every
class (same beat, same number of pis); and that match its sum over all 16 states"):

- `charge96_match_every_state`: Integer. The number of maps (a) that match `readQ6` on every state.
- `charge96_match_class_sums`: Integer. The number that match its sum over every class.
- `charge96_match_total_sum`: Integer. The number that match its sum over all 16 states.

**Affine prefix maps** ("output: the number of affine prefix maps; the number of them in the parity class; the number that
match `readQ6` on every state, and how many of those are in the parity class; the number that match its sum over every
class (same beat, same number of pis), and how many of those are in the parity class; and, for each map that matches on
every state, its `A` and `c`"):

- `affine_maps`: Integer. The number of affine prefix maps.
- `affine_parity_class`: Integer. The number of them in the parity class.
- `affine_match_every_state`: Integer. The number that match `readQ6` on every state.
- `affine_match_every_state_in_parity_class`: Integer. How many of those are in the parity class.
- `affine_match_class_sums`: Integer. The number that match its sum over every class.
- `affine_match_class_sums_in_parity_class`: Integer. How many of those are in the parity class.
- `affine_match_every_state_list`: one entry for each map that matches `readQ6` on every state, entries joined by `;`
  with no space, sorted in ascending order as strings; empty if there is none. Each entry is exactly
  `A=R0/R1/R2/R3,c=C,parity_class=B`. `Ri` is row `i` of `A`, four characters `0` or `1`: character `j` (from 0 at the
  left) is the entry `A[i][j]`, so that bit `i` of `prefix(s)` is the xor over `j` of `A[i][j] s_j`, xor `c_i`, with
  `s = (s_0, s_1, s_2, s_3) = (n0, n1, n2, beat)` as the sheet's column. `C` is the four characters `c_0 c_1 c_2 c_3`.
  `B` is `true` when the map is in the parity class, `false` otherwise.

## 4. Output and runs

The three runs of `SECOND_SPEC_AMEND2.md` section 4 are repeated with the program as you have changed it, each under
`nice -n 19`, single process: `--order forward`, `--order reversed`, `--order forward --plant drop-chirality`. Write the
outputs to the same files as before (`second_forward.tsv`, `second_reversed.tsv`, `second_plant.tsv`, and
`second_run.log` with the commands, `node --version` and the wall times), and keep `opened.log` as before (append; your
program appends what it reads when run). In your return, list every line you added or renamed (old name to new name),
and anything from section 1 you had to compute afresh.
