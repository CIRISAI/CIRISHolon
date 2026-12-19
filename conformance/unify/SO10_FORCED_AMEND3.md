# SO10-FORCED-1 amendment 3: the sheet fixes output names and formats (no rule changed)

Committed alone (this file and the addendum sheet it names, nothing else). Stake: `conformance/unify/SO10_FORCED_STAKE.md`,
frozen at `7c4b7330d43687e7a51b32f2f1f8db4d73230e8e`; its text is not edited, and neither are amendment 1
(`SO10_FORCED_AMEND1.md`), amendment 2 (`SO10_FORCED_AMEND2.md`), the sealed sheet `so10_forced_runs/SECOND_SPEC.md`
(sha256 `b917ef27...c4fd9`), its addendum `so10_forced_runs/SECOND_SPEC_AMEND2.md` (sha256 `2c91a979...7f2a`), the
instrument `so10_forced_runs/second.mjs` as delivered under amendment 2 (sha256 `40214f5f...9c04`, commit `3c956842`) or
the comparator `so10_forced_runs/g5check.mjs` (sha256 `05eac541...322b`, commit `8918483d`). Written 2026-12-19 by the
CIRISHolon forward study (Claude), during the run, after G5's run 4 was red. No person has reviewed this amendment.

This amendment fixes one fault of gate G5, a gap in the sheet. It changes no Lean statement, proof or definition, no
stake text, no rule, no answer, no bar, no expected value, no integer G5 compares, no definition of any quantity on the
sheet, and no other gate (G1-local, G1-CI, G2, G3 under amendment 1, G4, G6) or plant. No rule has been read. The author
stays blind: the addendum holds no count, no dimension and no expected value.

## What was seen when this was written

Everything below is sealed `after`. Logs in `conformance/unify/so10_forced_runs/logs/`, commits `3c956842` (the
instrument as delivered by its new blind author under amendment 2), `8918483d` (the comparator as amendment 2 says) and
`f25b7661` (G5 run 4).

- `opened.log` after the gate's runs (`G5_run4_opened_at_gate.log`): 11 lines, 0 forbidden (the brief, the harness line
  naming no file, `SECOND_SPEC.md`, `SECOND_SPEC_AMEND2.md`, seven self-reads of `second.mjs`).
- Forward and reversed outputs byte-identical; the gate's three reruns (forward, reversed, `--plant drop-chirality`)
  byte-equal to the author's three output files (`G5_run4.log`).
- The comparator FAILS with 32 gating items (`G5_run4_compare.log`). It reads its checks by the output names the run-3
  instrument (now set aside, amendment 2) happened to use. The new instrument names its outputs otherwise; the sheet fixes
  no name ("Print every output as a line `name<TAB>value`"). 4 checks HOLD where the two authors chose the same name
  (`forward_equals_reversed`, `afc_count` 2, `reachable_F1_census_readings` 3, `affine_maps` 322560); 37 read no line
  (32 gating, 5 reported only); the three structural checks (each of the 96 maps, each of the 1,000 random maps, the
  per-state affine maps) read no line, because the new per-map lines are named `prefix96_map_*`, `prefix_random_map_*`
  and `affine_match_every_state_<n>`, with fields separated by `;`.
- `compare_generation_readings` (gates rule TARGET) has no line at all, and neither has `compare_negation_readings`
  (reported only): the new instrument prints how many compare readings there are (1 and 1), not which. The sheet's output
  4 reads "compare: the readings whose census is the generation table, and whose census is its negation", without the
  words "written as its 16 bits" that output 1 carries.
- Matched by hand by the gate runner, reported only and gating nothing (`G5_run4_names_sidebyside.tsv`, by
  `G5_run4_sidebyside.mjs`): every value the new instrument prints for a check equals Lean's or the stake's value
  (`afc_reading_0`, `afc_reading_1` sorted equal `cA`, `fA`; 1602 anomaly-free; 1 generation reading; 2 and 2 chiral-zero;
  code plants 12 and 0; the hyper12 check true; plant2's census 0 AFC; BE 1, 6, 2 and BN 1, 18, 2; 96 and 1,000 maps
  each with 1 generation reading, 2 AFC readings, all-or-none true; charge 6, 6, 96; affine 6, 6, 6, 6 and 21504 in the
  parity class; the six per-state affine maps the axis orders with `c = 0000`, in the parity class). No value is a
  disagreement on a staked value.
- P-G5 (`--plant drop-chirality`; `PG5_run4_plant_compare.log`): CONVICTED, 33 gating items differing, the 32 name faults
  and `afc_count`, the one gating name the two authors share among the checks the plant moves: 2 to 1602. By the hand
  reading (reported only, `PG5_run4_names_sidebyside.tsv`) the plant also moves the chiral-zero counts, the code plants,
  the class AFC counts and the prefix-map AFC totals.
- The H_k sign (a defect of the sheet, below): both blind authors (run 3's and run 4's), independently, report that the
  sheet's check "`H_k = (i/2) G(2k) G(2k+1)` must then have eigenvalue `+1/2` exactly on basis states with `b_k = true`"
  fails as written with qubit `|0>` as true (`G(2k) G(2k+1) = i Z` on qubit `k`, so `H_k = -Z/2`, `-1/2` on `|0>`); both
  took `|1>` as true; the run-4 author printed the group outputs under both choices, identical.

## The fault: the sheet fixes no output name and no value format

G5 compares the instrument's outputs with Lean's and the stake's values one line at a time, by name. The sheet asks for
`name<TAB>value` lines and fixes neither the names nor how a reading, a list or a per-map line is written. So whether G5
reads anything depends on which names an author happens to choose: a fault of the gate (the comparator and the sheet do
not share a vocabulary), not a disagreement about a staked value. Under the sheet alone a second blind author would fail
the same way.

## Amended procedure

1. **The addendum.** `so10_forced_runs/SECOND_SPEC_AMEND3.md`, committed with this amendment, fixes for every quantity
   `g5check.mjs` reads (gating and reported) the exact output name and value format, each tied to the sheet's numbered
   output by quoting it; it fixes the compare readings as 16-character strings (character `i` the fifth bit of state
   number `i`, the sheet's numbering, in both orders), sorted ascending and joined by `,`. It holds no count, no dimension
   and no expected value. It tells the author not to change what its program computes, only to add or rename printed
   lines, and, for a named quantity its program does not compute, to compute it from the sheet's definition and say so in
   its return. It repeats the three runs (forward, reversed, `--plant drop-chirality`).
2. **The author.** The same new blind author who wrote `second.mjs` under amendment 2 (its session started outside the
   repository) receives the addendum, with a brief that names it and adds nothing to it, and nothing else new. It has
   seen no expected value, no Lean, no log, no stake and no amendment. It appends the addendum's path to `opened.log`. If
   that session cannot be resumed, nothing is rerun under this amendment and the research lead rules (Q6).
3. **Names kept, none renamed.** Every name `g5check.mjs` reads was checked for whether it tells an outcome. None does:
   each names a quantity by the sheet's own words (`afc`, `af`, `compare_generation`, `chiral_zero_subset`, `plant_afc`,
   `reachable_F1_census`, `BE_`, `BN_`, `map96`, `maprand`, `charge96_match`, `affine_match`); the numbers inside names
   (`96`, `32`, `a=1,2,3,4,5`, `a=0,0,0,3,3`, `a22233`) are the sheet's own. So every current name is kept and no name is
   renamed. The comparator's own check name `affine_match_every_state_are_axis_orders` tells an outcome; it is not an
   output name, the instrument does not print it, and the addendum does not hold it.
4. **The comparator.** `g5check.mjs` is updated AFTER this commit, in a commit of its own, only to the addendum's names
   and formats, and to exempt the addendum's own path in `opened.log` (the eighth exempt path,
   `conformance/unify/so10_forced_runs/SECOND_SPEC_AMEND3.md`, allowed like `SECOND_SPEC_AMEND2.md`). The addendum's
   names and formats were written to equal the comparator's current keys and patterns, so the update to names and
   formats is expected to be empty; whatever it is, it touches no expected value and no check. Checked once for format
   alone, before this commit, gating nothing: run 4's forward and plant outputs rewritten by a scratch transform into the
   addendum's names and formats (the two compare reading lines, which run 4 does not print, filled in by hand) are read
   by the current comparator with no missing line. The table below is the comparator's reading after the update.
5. **What carries TARGET.** `compare_generation_readings` (a Reading list) carries the TARGET-gating compare check;
   `reachable_F1_census_afc` carries the other TARGET check, as before.

### Each check of g5check.mjs and the line it reads

| check of g5check.mjs | gates | line (name) | value format (addendum section 2) |
|---|---|---|---|
| forward_equals_reversed | every check | the two whole output files | byte compare |
| afc_count | AFC | `afc_count` | Integer |
| afc_readings | AFC | `afc_readings` | Reading list |
| compare_generation_count | CLASS | `compare_generation_count` | Integer |
| compare_generation_readings | TARGET | `compare_generation_readings` | Reading list |
| compare_negation_readings | reported only | `compare_negation_readings` | Reading list |
| af_count | reported only | `af_count` | Integer |
| chiral_zero_subset[y1+y3] | SUMS | `chiral_zero_subset[y1+y3]` | Integer |
| chiral_zero_subset[y1+y3+yd+yc] | AFC | `chiral_zero_subset[y1+y3+yd+yc]` | Integer |
| plant_afc[a=1,2,3,4,5] | PLANTS | `plant_afc[a=1,2,3,4,5]` | Integer |
| plant_afc[a=0,0,0,3,3] | PLANTS | `plant_afc[a=0,0,0,3,3]` | Integer |
| plant_a22233_equals_hyper12_on_all_32 | reported only | `plant_a22233_equals_hyper12_on_all_32` | Boolean |
| reachable_F1_census_readings | PLANTS | `reachable_F1_census_readings` | Integer |
| reachable_F1_census_afc | TARGET | `reachable_F1_census_afc` | Integer |
| BE_generation_census_rules, BE_anomaly_free_rules, BE_afc_rules | CLASS | the same three names | Integer |
| BN_generation_census_rules, BN_anomaly_free_rules, BN_afc_rules | CLASS | the same three names | Integer |
| map96_count | PREFIX | `map96_count` | Integer |
| map96_maps_with_generation, map96_total_generation_readings, map96_total_afc_readings, map96_maps_all_or_none_property_true | PREFIX | the same four names | Integer |
| maprand_maps_with_generation, maprand_total_generation_readings, maprand_total_afc_readings, maprand_maps_all_or_none_property_true | PREFIX | the same four names | Integer |
| charge96_match_every_state | MAP C96 per state | `charge96_match_every_state` | Integer |
| charge96_match_class_sums | MAP C96 orbit | `charge96_match_class_sums` | Integer |
| charge96_match_total_sum | reported only | `charge96_match_total_sum` | Integer |
| affine_maps | MAP CAFF | `affine_maps` | Integer |
| affine_match_every_state, affine_match_every_state_in_parity_class | MAP CAFF per state | the same two names | Integer |
| affine_match_class_sums, affine_match_class_sums_in_parity_class | MAP CAFF orbit | the same two names | Integer |
| affine_parity_class | reported only | `affine_parity_class` | Integer |
| map96[*]_each | PREFIX | every `map96[p=P,c=C,f=F]` line | `generation=G,afc=N,afc_all_or_none_allowed=B` |
| maprand[*]_each | PREFIX | every `maprand[K]` line | the same |
| affine_match_every_state_are_axis_orders | MAP CAFF per state | `affine_match_every_state_list` | entries `A=R0/R1/R2/R3,c=C,parity_class=B` joined by `;`, sorted |
| opened.log check | the whole gate | `opened.log` | the sheet's list less eight exempt paths |

The addendum fixes 40 names: the 37 single lines of the comparator's list above (the chiral-zero family fixed for all 16
subsets, of which the comparator reads 2), the affine per-state list, and the two per-map line families.

### Quantities the comparator gates that the sheet does not list as outputs

None of the comparator's gating checks reads a quantity the sheet does not define. Ten gating lines are not outputs the
sheet lists but functions of the per-map outputs it does list ("output for each map the number of generation readings,
the number of AFC readings, and whether every AFC reading is all-allowed or all-not-allowed"): `map96_count` (the number
of maps (a) enumerated, which the sheet itself gives as 96 in its definition, so this line checks that the enumeration
holds the maps the sheet names), `map96_maps_with_generation`, `map96_total_generation_readings`,
`map96_total_afc_readings`, `map96_maps_all_or_none_property_true`, and the four `maprand_` lines of the same names. The
addendum defines each by formula from the per-map values. The value format of `A` in the per-state affine list was not
fixed by the sheet ("its `A` and `c`"); the addendum fixes it (row `i`, character `j` is `A[i][j]`). The six axis orders
are a set closed under transpose, so the convention changes no outcome of that check.

## A defect of the sheet, recorded (no compared value changes)

The sheet's group part states: "Qubit `k` in `|0>` is bit `b_k = true` ... The Cartan generator `H_k = (i/2) G(2k)
G(2k+1)` must then have eigenvalue `+1/2` exactly on basis states with `b_k = true`; check this." With the sheet's
Jordan-Wigner `G(2k)` and `G(2k+1)` the product is `i Z` on qubit `k`, so `H_k = -Z/2`: the check fails as written with
`|0>` as true. Two blind authors found it independently (run 3, run 4), each printed the literal check false, each took
`|1>` as true; the run-4 author printed the group outputs under both choices, identical. The group part gates nothing in
G5 (the comparator reads no group line), so no compared value changes. Recorded as a defect of the sheet; the sheet is
not edited, and the addendum says nothing of it.

## What a reader of the addendum alone could infer

The addendum was read line by line against this question. A reader who holds only the sheet, addendum 2 and addendum 3
could infer:

1. Header: that an amendment 3 exists and that the earlier outputs were read against output names by someone (a
   comparator reading by name). Nothing about any value.
2. Section 1: that some names its program printed differ from the fixed names (it sees which), and that a named quantity
   may be one its program did not compute (it will see that the compare readings are wanted as strings, not counts).
3. Section 1, "printed exactly once ... including the plant run, under the same name": that the plant output is read by
   the same names. Already in addendum 2 ("the output names stay the same").
4. Section 2, Reading string and Reading list: that readings are compared as strings in the sheet's state numbering. The
   empty-list rule and the plural word "readings" say nothing about how many there are (the plural follows the sheet's
   own "each AFC reading" and "the readings whose census is ...").
5. Section 2, Order independence: that the two order outputs are compared byte for byte. Already in the sheet ("all
   outputs must agree").
6. Output 4: that which reading carries the generation table, and which its negation, is read, not only how many. The
   author already computes those readings.
7. Output 5: nothing beyond the sheet; all 16 subsets are named alike, so the reader cannot tell which the comparator
   reads.
8. Output 6: the number 32 in `plant_a22233_equals_hyper12_on_all_32` is the number of five-bit words, already in the
   sheet ("All sixteen-word subsets of the 32 words"); the line is a Boolean and its name does not say which.
9. Rule classes: three names for each class where the sheet asks four quantities; a reader could infer that the number of
   distinct censuses of a class is not read by name. That is a fact about the comparator, not a value.
10. Prefix maps: that each map's three values are read line by line, and that the comparator counts maps with a
    nonzero number of generation readings and maps whose all-or-none value is `true`, and sums the two counts over the
    maps. The vacuous-truth clause ("`true` also when the map has no AFC reading") is the sheet's "every" read
    literally; it says nothing of whether any map has no AFC reading. `map96_count` checks the enumeration against the
    sheet's own 96.
11. Charge and affine maps: nothing beyond the sheet's own outputs; the list format shows that the `A` and `c` of each
    per-state map are read, which the sheet already asks. The sorting rule and `;` say nothing of how many entries.
12. Section 4: that the three runs are repeated. Nothing about any value.

So the addendum tells the reader which outputs are read and how, and no count, dimension, expected value or outcome.

## The gate after this amendment

G5 is green when, on the reruns of the program as the author changes it under the addendum: no path of the sheet's
list, less the eight exempted (amendment 2's seven and `SECOND_SPEC_AMEND3.md`), is in `opened.log` (opened or loaded by
harness); the forward and reversed outputs are byte-identical; the gate's reruns equal the author's outputs byte for
byte; every gating comparison of `g5check.mjs`, as updated after this commit, HOLDS (EXACT, the checks of the table
above, the per-map checks and the per-state affine check, each reading its line by the addendum's name and format; a
missing line is a comparison that DIFFERS); and P-G5 (`drop-chirality`) is convicted, at least 1 gating comparison
DIFFERS on its output (the AFC count 2 must not hold). The plant FAILS (convicts nothing) if every gating comparison
HOLDS on its output. Each part is EXACT.

## Questions for the research lead (added; not decided here)

- **Q5** (amendment 2, kept open). May the delivered run-3 instrument (`674bd230...`), whose author's harness loaded
  `CLAUDE.md`, stand as G5's instrument instead of a new author's? Not decided here; until ruled, the new author's
  instrument is G5's.
- **Q6.** If the run-4 author's session cannot be resumed to receive the addendum, may a fresh blind author add the
  output layer to `second.mjs` from the sheet, addendum 2 and addendum 3, or must a new instrument be written? Until
  ruled, nothing is rerun in that case.

## What this amendment does not change

Every Lean file; the stake's text; amendments 1 and 2; `SECOND_SPEC.md` and `SECOND_SPEC_AMEND2.md`; every definition of
every quantity; G1-local, G1-CI, G2, G3, G4, G6 and their plants; P-G5 as amendment 2 sets it; every expected value G5
compares; every rule (INPUT, AFC, PREFIX, PARCLASS, MAP, SUMS, TARGET, PLANTS, CLASS, GROUP), every answer and every bar.
The rules G5 gates stay NOT-READ until G5 is green; section 7's "A red gate means no rule is read" stands.

## Audit form (to bring this file to `Audit/prereg_audit.py`; no content beyond the text above)

witness: `CIRISHolon.SO10ForcedDraft.count_af_chiral` (the AFC count P-G5 must move; unchanged)
witness: `CIRISHolon.SO10ForcedDraft.compare_target` (what `compare_generation_readings` and `compare_negation_readings` are compared with; unchanged)
witness: `CIRISHolon.SO10ForcedDraft.af_chiral_iff` (the AFC readings G5 compares; unchanged)

misfits: M-INSTRUMENT-NOT-THE-STATEMENT, M-VACUOUS-SUCCESS, M-CONTROL-CANNOT-FAIL, M-PLANT-SECTOR, M-PLANT-OBS,
M-PROVENANCE-OVERREACH, M-PARITY-PROTECT, M-HOMOG.
- M-INSTRUMENT-NOT-THE-STATEMENT: the fault is that the comparator and the sheet named the same quantities differently;
  the addendum ties each compared line to the sheet's definition by quotation and to Lean's statement by the table.
- M-VACUOUS-SUCCESS: a missing line is a comparison that DIFFERS, and the per-map checks require their lines to exist; a
  pass on lines that were never printed is not a pass.
- M-CONTROL-CANNOT-FAIL: the plant fails when every gating comparison holds on its output; that outcome is named.
- M-PLANT-SECTOR: P-G5 is unchanged from amendment 2, nonzero in the sector of the 1,600 anomaly-free readings that are not
  chiral; with the names fixed it acts on every gating line in that sector, not on `afc_count` alone.
- M-PLANT-OBS: run 4's conviction was on the one shared name (`afc_count`, 2 to 1602); the hand reading, reported only,
  showed the plant moving the other lines of its sector.
- M-PROVENANCE-OVERREACH: contacted by "sha256". Each pin names the file it hashed, nothing more.
- M-PARITY-PROTECT: contacted by "parity" as a word of the sheet's definitions (the parity class); no protected sector is
  read here.
- M-HOMOG: contacted by "local" as a word of the gate's name (G1-local); no grid is read here.

plants: P-G5, unchanged from amendment 2: the second instrument with CHIRAL taken as true (`--plant drop-chirality`),
carrier the instrument's AFC count over the 65,536 readings of the base words and every gating line that reads AFC,
nonzero in the sector of the 1,600 anomaly-free readings that are not chiral (and the rule classes' AFC counts, BE and
BN); it fails (convicts nothing) when every gating comparison of `g5check.mjs` holds on its output. All other plants
unchanged from the stake's section 7 and amendments 1 and 2.
