# A9a LOCAL-STATE-2, amendment 2: the second instrument is briefed with G5's box, still blind; no rule changed

Stake: `conformance/unify/A9A_LOCAL_STATE_STAKE_2.md`, frozen at 2082dcf2 (unchanged). Amendment 1:
`conformance/unify/A9A_LOCAL_STATE_AMEND1.md` at 18811d81 (unchanged). Written 2026-12-19 by the forward study
(CIRISHolon forward study, Claude Opus 5.5) on the team lead's brief, under the campaign rule (CLAUDE.md, "How a
campaign runs", step 4): a fault in a gate is fixed by an amendment, committed alone before the rerun, saying what was
already seen. The blind author's program `conformance/unify/a9a_local_state/enumerate.mjs` is not edited.

**No rule has been read.** G5 ran once (99bcd48b) and is NOT GREEN; G6 has not run. No person has read this amendment.

## 1. The fault

The stake's G5 (section 7) gives the second instrument's author "section 8 (definitions in words, no counts)" and
nothing else (section 8: "Its author receives this section and nothing else of the stake"). G5's box (section 7, the
bulleted list and the controls c1 to c7) asks the instrument to compute things section 8 does not name: the turns,
the fine cell's rows, the site column, the still regime, the commutators, `P T (1 - P)`, the controls, the walk regime
at N = 1 and 2. The plants owed to G5 are each defined by a matrix ENTRY at `(cos, sin) = (4/5, 3/5)` (stake P-HW,
P-HSW; amendment 1's 21 numeric plants), and section 8 names no entry and no turn. P-M's named place, the fine cell's
one-word pair, is a row section 8 does not ask for. So an author who follows section 8 faithfully cannot cover the box,
and no plant owed to G5 can be convicted. That is a fault of the gate, not of the instrument: the author did what it
was briefed to do.

What the run found (`conformance/unify/a9a_local_state/logs/g5_compare_run1.log`, `g3_g5_plants.log`,
`amend1_plants.log`; the author's return, copied unchanged to `a9a_local_state/enumerate_RETURN.md`): the blind
program computes the walk's cell only, N = 3 for the dynamics, at `(3/5, 4/5)` and `pi/2`, and reports
Hilbert-Schmidt distances, record diagonals and hashes. All 99 comparisons it makes hold; 14 items of the box are
missing:

1. every fine-cell row of section 5 (N = 1, 2, 3; one, two and three words);
2. the "site" column of section 5;
3. the fine cell's N = 1, 2 rows (the walk's cell N = 1, 2 one-word rows are not in section 5);
4. the still regime, per walker and per site, `A = sigma_z` and `A = sigma_x`;
5. the second turn `(12/13, 5/13)`;
6. control c1 as an explicit check;
7. control c2 and the label-read, label-charge, label-pair commutators;
8. control c3, `P T (1 - P)`;
9. control c4, theta = 0, both regimes;
10. control c5, the parity witnesses' records at theta = 0;
11. the first part of control c7, the site-degenerate read's kept R against `rho`;
12. the walk regime at N = 1 and N = 2, per class and placement (and the sharing at N = 2);
13. JOINT: the equality of `pairMargR` of the even and the odd parity witnesses (the instrument compared a marginal
    after the beat with the beat of a marginal);
14. the entries named by amendment 1's plants.

Plants: P-HW and P-HSW NOT CONVICTED (no single-walker coherence is computed, and the turn is `(3/5, 4/5)`); amendment
1's 21 numeric plants: 0 of 21 convicted (G5 cannot compute the entries); amendment 1's three Lean plants check on the
arithmetic at `pi/12` and cover no instance without their numeric twins; P-M convicted at the walk's cell
(`logs/g5_PM_compare.log`, 8 comparisons fail), not at its named place.

The six ambiguities the author listed (its return, items 1 to 4, 6 and 8): the turn not given; which quantities to
report not specified; the parity witnesses taken as distinct multisets; multi-word sectors by the Young subgroup; the
per-site lone walker's record folded by XOR; a seed state added. One more difference, not on the author's list: its
two primes are `1000003` and `67108859`, where the stake's G5 names `2^31 - 1` and `10^9 + 7`.

## 2. What had been seen when this was written (all of it; every comparison it bears on is sealed `after`)

Beyond the stake's own SEEN items (section 10) and amendment 1's list (its "What had been seen"), the G5 run of
99bcd48b showed these outcomes, from the blind program's output (`logs/g5_enumerate_run1.json`, sha256 of the output
`e9252569...c744de`, byte-equal over the author's three runs and this pass's run 1) and the comparator's log:

- **Ranks** (labelled with the reader bit, one word, walk's cell, 12 carried modes): N = 3 plus 364, minus 220;
  N = 2 plus 78, minus 66; N = 1 12, 12; N = 4 1365, 495. Modes only (6): N = 3 56, 20; N = 2 21, 15; N = 4 126, 15.
  Reading (b): N = 3 160, N = 2 60. Words (2,1) with bit: 936, 792; (1,1,1): 1728, 1728; and the N = 4 word blocks
  of the log. Section 5's walk's-cell row (216 / 56 / 20, 1728 / 364 / 220, 160) and `sector_rank_plus`,
  `sector_rank_minus` on the box (N = 1 to 4, 12 and 6 modes) agree; the two primes agree with the exact rank.
- **Per walker, the beat equals the lone walker's product exactly** (HS^2 = 0) for every state the program built,
  at all four reads (control c6, `walker_walk_is_lone` on the box at N = 3).
- **Per site, the beat differs from the lone walker's product** for `spin`, `walkOn` and `walkAll`, and is equal
  (HS^2 = 0) for the site-degenerate read.
- **Pair marginals**: HS^2 = 0 between the marginal after the beat and the beat of the marginal, every state, both
  placements.
- **Witness lines at N = 3, rational turn `(3/5, 4/5)`, among the program's states**: kept differs from fresh per
  walker at every class and both sectors; per site at `walkOn` plus and `walkAll` both sectors, and at no state of
  the program at `spin` (both sectors) or `walkOn` minus (an existence statement is not refuted by this); shared
  differs from private (`site_walk_not_lone` on the box) at every class and both sectors.
- **The site-degenerate read**: one reader record over six trace-one states, per walker and per site (control c7,
  second part).
- **Single walker**: read unitary and beat and frame trace-preserving, EXACT, at all four reads, both placements, both
  turns.
- **The author's parity witnesses** (distinct multisets): `walkAll` witness ranks 28 and 28 (plus), 10 and 10 (minus);
  the even and odd witnesses give equal distances at `spin` and `walkAll`; at the site-degenerate read their ranks
  differ (24 against 32 plus, 12 against 8 minus), not their distances; the site-degenerate minus even pattern
  `{+++}` has rank 0.
- **P-M at the walk's cell**: the copy with the sign dropped gives minus ranks equal to the plus ranks (for example
  56 for 20, 364 for 220, 21 for 15).

Each of these bears on a rule (READER-W, READER-S, JOINT, and G5's integers); each comparison it bears on is sealed
`after`. None is read here.

## 3. How G5 is run from here

This changes no rule, answer, branch order, bar, definition, statement, gate condition, plant of the stake or of
amendment 1, question (Q1 to Q3) or limit. The stake's G5 box and its gate condition stand word for word; what changes
is only what the author of the second instrument is given, so that the box can be computed blind.

1. **The author stays blind** to the Lean files, the stake's other sections, amendments 1 and 2, every other script
   (the comparator `g5_compare.mjs`, `plant_values.mjs`, `plant_values_amend1.mjs`, `pilot_rank.mjs`,
   `degenerate_joint.mjs`, `sigcheck.mjs`) and every log. It is either the author of the first program (it has seen only
   section 8, the first brief and its own work) or a fresh agent.
2. **It is given a second brief**, `conformance/unify/a9a_local_state/second/BRIEF2.md`, written with this amendment,
   which holds: section 8 verbatim, as before; THE BOX in words, 15 items C1 to C15, each a quantity to compute and
   report, with no expected value; the turns `T1 = (4/5, 3/5)` (the plants' turn), `T2 = (12/13, 5/13)`, `T0`
   (theta = 0, the controls), and `(3/5, 4/5)` kept as an extra; the conventions that make an entry mean one thing
   (mode index `2 site + spin`, labelled kets occupant 0 first, `R` applied to any matrix, the record's bit order); 12
   named entries D1 to D12; and a ruling on each of the six ambiguities (section 4 below).
3. **The program** is `enumerate2.mjs`, copied unchanged into `conformance/unify/a9a_local_state/`. The first
   `enumerate.mjs` stays filed. The comparator is extended to the box by an agent who has seen the Lean; it compares
   and computes nothing that it then compares with itself.
4. **The map from the box to the stake's G5** (for the comparator; not in the brief):

   | stake G5 (section 7) | brief |
   |---|---|
   | the labelled space, N = 1, 2, 3, one word at 1 and 3 sites, 2 and 3 words at 1 site, readers none / site / walker, both projectors, reading (b) | C1, C2 |
   | ranks exact by `Q Q = N! Q` and trace, and over GF(`2^31 - 1`), GF(`10^9 + 7`) | C3 |
   | c1 | C4 |
   | commutators with every relabelling, c2; the label-read, label-charge, label-pair commutators | C5, C6 |
   | `P T (1 - P)`, c3 | C7 |
   | R kept, fresh, theta = 0, still regime, per placement, `sigma_z`, `sigma_x`, both turns; c4 (still) | C8, C14 |
   | R kept, fresh, theta = 0, walk regime N = 1, 2, 3, per class; the lone walker per site N = 2, 3; c4 (walk), c6 | C9, C10, C11, C15 |
   | JOINT: pair marginals and the triple's record of the parity witnesses, per placement and class; c5 | C12, C14 |
   | c7 (both parts) | C13 |
   | the plants' entries | D1 to D12 |

   The label-dependent operators of C6 are concrete instances chosen here (`A_0 = sigma_z`, `A_1 = sigma_x`;
   `q = (1, 2)`; `W_01 = sigma_z (x) 1`, other pairs 0), because the stake's owed statements
   (`labelRead_not_relabel`, `labelCharge_not_relabel`, `labelPair_not_relabel`) are existence statements at `pi/12`
   and name no instance; the instrument checks the algebra on these, as the stake says of the rational turns.

5. **The plants' entries** (the brief names the entries, never a plant or a value; values here are the stake's and
   amendment 1's, at T1):

   | plant | brief key | map compared | false value (asserted) | true value |
   |---|---|---|---|---|
   | P-HW | D1 | kept | `343/15625` (fresh) | `-11753/15625` |
   | P-HSW | D2 | kept | `4096/15625` (fresh) | `1` |
   | (stake's per-walker contrast at `aDeg`, not a plant) | D3 | kept, fresh | | kept `1`, fresh `49/625` |
   | P-HW-ON, P-HW-ALL | D4, D5 | kept | amendment 1 section 2, item 1 | the same |
   | P-HSW-SPIN, -ON, -ALL | D6, D7, D8 | kept | item 2 | the same |
   | P-SWL-{SPIN, ON, ALL}-{P, M} | D9, D10, D11 (each sector) | kept per site | item 3 (lone) | the same |
   | P-JTS-{SPIN, ON, ALL}-{P, M}, P-JTW-{ON, ALL}-{P, M} | D12, the even state's record | even record | item 4 (odd record) | the same |

   For D12 the family is amendment 1's: family Z (spin-sign projectors, occupant `i` at site `i`) at `spin` and at
   `walkOn` minus; family N (`(1 +- n)/2`) at `walkOn` plus and at `walkAll`. The brief asks both families at every
   class and sector, so it does not say which one a plant uses. The entry is `rec[000, 100]` for every D12 plant but
   P-JTW-ON-P and P-JTW-ON-M, whose entry is `rec[000, 111]`.

## 4. The six ambiguities, as the brief resolves them

Each is resolved by what the stake's definitions say; where they do not settle a point, the brief says so and asks
for every reading.

1. **The turn.** Settled by the stake's section 7 (G5 names `(4/5, 3/5)` and `(12/13, 5/13)`; c4 and c5 name
   theta = 0); `(3/5, 4/5)` and `pi/2` stay as extras.
2. **Which quantities.** Settled by G5's box, put into words (C1 to C15, D1 to D12).
3. **The parity witnesses.** Partly settled. Section 8's index is "functions from N labels to carried modes", so a
   "pattern of three eigenvalues" is a function from the three labels to the eigenvalues: eight patterns, four of
   each parity, each counted once, not the distinct multisets; "uniform mixture" is a mixture of states, each
   symmetrized pattern normalized to trace one, equal weights. Not settled by the stake: where the occupants sit.
   The brief asks three families: E (section 8 as written, `(1 +- A)/2` on the 6 modes, for the two-valued reads),
   Z and N (occupant `i` at site `i`, amendment 1's witnesses). In families Z and N the occupants are at distinct
   sites, so every pattern's `P X_s P` has the same trace and the brief's normalization gives amendment 1's states
   exactly. The author's multiset states stay as extras.
4. **Multi-word sectors.** Settled: section 8 ("occupants of word 1 take the first labels, word 2 the next") and
   section 5 ("the labels assigned to the words in a fixed order") make the index the functions whose label `i`
   carries a mode of its fixed word; the relabellings acting on it are the Young subgroup. The author's reading.
5. **The XOR fold of the per-site lone walker's record.** Settled: section 8 defines the lone walker carried with
   "trace all readers"; it lives on `R` only, and no lone record is defined. The fold stays an extra.
6. **The seed state.** Settled: section 8 names none; it is not a quantity of the stake. The box names its inputs.

The primes are fixed as the stake's (`2^31 - 1`, `10^9 + 7`; C3).

## 5. When G5 is green

G5 is green when all of these hold, and red otherwise:

1. **Every item C1 to C15 and every entry D1 to D12 is computed and reported.** A missing item is red.
2. **Every item with an exact value in Lean or the stake equals it exactly**: every integer of section 5 (all rows,
   all columns, both Q1 columns); the ranks against `sector_rank_plus`, `sector_rank_minus` (proved, LocalState.lean)
   on every box row they state; the three rank methods agreeing (C3); the controls expected zero by the stake (c1 to
   c7: C4, C5's one-`A` read and one-`s`, one-`W` encounters, C7, C8 to C10 at T0, C12 (d) at T0 even against odd,
   C15, C13); the stake's expected nonzero (C6, kept against fresh in the still regime at T1 and T2, per walker at
   `spin` in the walk regime, per site at the site-degenerate read); every proved statement of LocalState.lean that
   holds at the item's turn (a statement for every theta, or a control) on its instances in the box; and the stated
   values of D1 to D3. Items the stake does not forecast (section 7, "Not forecast") have no value to equal: they are
   computed and reported, and read later only as instances of the owed statements, which are at `pi/12`; an item at a
   rational turn of a statement staked at `pi/12` only is reported, not compared, as the stake says ("the instrument
   checks the algebra and Lean's theorems cover the turn").
3. **The runs are equal**: forward and `ORDER=reversed` byte-equal. A second Node major: not available on this machine
   (only Node 26.3.0 is installed; `node@25` links to the same Cellar version, as the author found and as checked
   2026-12-19), recorded.
4. **The run stays under one hour.**
5. **Each plant owed to G5 is convicted.** A numeric plant (P-HW, P-HSW, amendment 1's 21) is convicted when the
   instrument's exact value of the map compared at its entry (table of section 3, item 5), at T1, differs from the
   plant's false value AND equals the stated true value. It fails if the value equals the false value, if the entry is
   not computed, or if it equals neither (then it is also a difference from Lean's arithmetic, a surprise of section
   9). The instrument's value of the other side of each plant (fresh, lone, odd record) is compared with the stated
   value too, and a difference is recorded beside the plant (amendment 1, section 5).
6. **P-M.** Ruled: the stake's own place counts. P-M is convicted when the plant copy (the program with `permSign`
   returning `+1` for every permutation, the minus sector counted as orbits) reports at the fine cell, N = 2, one
   word, reader none, a minus rank of `3` against Lean's `1` (section 5), so that G5 with the copy is not green, and
   the honest program reports `1` there (C1). The conviction at the walk's cell (99bcd48b) is recorded as seen and
   does not count.

## 6. The brief leaks nothing: the line-by-line check

`BRIEF2.md` was read line by line for an expected count, a plant value or a Lean name that reveals an outcome:

- Part A (how to write and run): no number but the output format; `permSign` names a function of section 8's sign.
- Part B (conventions): mode indexing, ket order, how `R` and the record are written, the turns. The turns are the
  stake's inputs, not outcomes.
- Part C (C1 to C15): quantities only. The sizes it names (6 modes, 36 matrix units, 64 record entries, the side
  `1,728` in section 8) are the objects' dimensions, computed from the definitions. No rank, no section 5 entry, no
  coherence, no record value.
- Part D: inputs and indices only, both maps of each pair asked, no value, no plant name.
- Part E: quotes of section 8 and one sentence of section 5 without its numbers; no value.
- Section 8: verbatim, as the first brief gave it.
- Lean names: none appears in the brief (checked by search for `keptW`, `keptS`, `loneCarried`, `readersW`,
  `readersS`, `classA`, `aDeg`, `nAxis`, `jointCount`, `pairMargR`, `LocalState`, and `P-`); no "expected",
  "forecast" or plant value but section 8's own "not compared with a forecast".

What a reader could infer from the brief alone, listed in full:

- that the entries D1 to D12 are where someone compares something (they are the plants' places), though not which
  side is asserted, which is true, or any value;
- that the parity witnesses with occupant `i` at site `i` (families Z and N) matter, and that `walkOn` is built
  although section 8 says "for a two-valued `A`" (amendment 1's witnesses);
- that a copy of the program with the sign function changed will be run (P-M's kind of fault, not its value);
- that theta = 0 serves as a control (any reader of the definitions sees the read is the identity there);
- that the box compares the per-walker map with the lone walker and the kept map with `rho` (the stake's c6 and c7),
  not what either comparison gives;
- that the first program's turn was `(3/5, 4/5)` and its parity reading differed from the ruled one (the author's own
  return already says both).

None of these is a value or an outcome.

## 7. Audit form

The misfits this amendment contacts, as `conformance/gravity/MISFITS.md` states them: G5 was written and run but did
not cover its box, so no plant could convict (M-VALIDATED-NOT-WIRED, M-UNTESTED-GAP); a gate whose plants cannot be
computed passes nothing and convicts nothing (M-VACUOUS-SUCCESS, M-CONTROL-CANNOT-FAIL); the plants are read at their
named entry on the instrument of record (M-PLANT-OBS, M-PLANT-SECTOR), P-M at its own place and not where it happened
to show (M-FIRST-HIT-TAKEN); outcomes already printed are listed and sealed (M-RETRODICTION-AS-PREDICTION); the
instrument's rational-turn values are not the staked statements at `pi/12` (M-INSTRUMENT-NOT-THE-STATEMENT, M-REGIME);
the parity witnesses' pair marginals are compared on the states themselves, and the record on the triple
(M-JOINT-NOT-MEASURED, M-LONE-READ-FOR-A-JOINT); every missing item and every failing plant is listed, not the first
(M-FIRST-VIOLATION-ONLY); the output's sha256 is cited as the hash of the bytes the run printed, and nothing is
inferred beside it about which build made them (M-PROVENANCE-OVERREACH). Each plant is nonzero in the entry and
carrier sector it names (stake section 7; amendment 1 section 2; section 3 item 5 here). Considered and judged not to apply, as in the stake and amendment 1: M-HOMOG, M-PARITY-PROTECT,
M-VOLUME-SCALE, M-BAR-FROM-THE-READ (every comparison EXACT).

misfits: M-VALIDATED-NOT-WIRED, M-UNTESTED-GAP, M-VACUOUS-SUCCESS, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR,
M-FIRST-HIT-TAKEN, M-RETRODICTION-AS-PREDICTION, M-INSTRUMENT-NOT-THE-STATEMENT, M-REGIME, M-JOINT-NOT-MEASURED,
M-LONE-READ-FOR-A-JOINT, M-FIRST-VIOLATION-ONLY, M-PROVENANCE-OVERREACH, M-HOMOG, M-PARITY-PROTECT, M-VOLUME-SCALE, M-BAR-FROM-THE-READ

plants: unchanged: P-HW, P-HSW (stake), amendment 1's 21 numeric plants, P-M; each convicted as section 5 says, at
its entry (section 3, item 5) or, for P-M, at the fine cell's one-word pair.
witness: none (the plants are convicted by the second instrument, which has no Lean name)
