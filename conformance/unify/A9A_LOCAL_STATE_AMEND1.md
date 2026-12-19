# A9a LOCAL-STATE-2, amendment 1: plants added for the walk regime; no rule changed

Stake: `conformance/unify/A9A_LOCAL_STATE_STAKE_2.md`, frozen at 2082dcf2 (unchanged; this file changes no word of
it). Written 2026-12-19 03:05 -0600 (shell clock) by the forward study (CIRISHolon forward study, Claude Opus 5.5) on
the team lead's brief, under the campaign rule (CLAUDE.md, "How a campaign runs", steps 4 and 5): every gate has a
planted fault it must convict, and an amendment is committed alone and says what was already seen. The stake said at
its freeze (section 5, the NOT-READ paragraph; section 7, "Which plant covers which instance") that READER-W, READER-S
and JOINT read NOT-READ at a class where an instance lacks a plant that has convicted, and that "the later amendment
that stakes the missing plants only ADDS plants and changes no rule". This is that amendment.

**No read has been taken.** No rule has been read; G5 (the second instrument, `enumerate.mjs`) is not written and
has not run; G6 has not run. No person has read this amendment.

## What this amendment does and does not change

It adds 21 plants (section 2) and, for each, the line of the stake's cover table (section 7) it fills (section 3).
It rules once on whether the stake's P-HSW covers `site_kept_not_divisible_walk` at a class (section 1). It changes
no rule, answer, branch order, bar, definition, statement, gate, plant of the stake, question (Q1 to Q3) or limit:
READER-W, READER-S, CONTENT, JOINT and OCC3 keep their answer sets and their NOT-READ conditions word for word; the
Lean statements and bodies of `LocalStateDraft.lean` and `LocalState.lean` are untouched (G4 still compares them);
the rational turn `(4/5, 3/5)` and the staked turn `π/12` are the stake's.

## What had been seen when this was written (all of it; every comparison it bears on is sealed `after`)

From the run, before this amendment was begun (commits 731cc355, ec05799e; logs in
`conformance/unify/a9a_local_state/logs/`):

- The run's count as briefed: 19 of the 31 owed statements proved as stated, 12 still owed, none refuted. At the time
  of writing the other agent's later commits had moved it: 5748c310 (`walker_walk_is_lone`, `frameRead_relabel`,
  `beat_sector_closed` proved; 9 owed) and f3e3acc8 (`siteBeat_sector_closed` proved; 8 owed). The 8 still owed at
  f3e3acc8: `sector_rank_plus`, `sector_rank_minus`, `walker_sector_record`, `walker_kept_not_divisible_walk`,
  `site_kept_not_divisible_walk`, `site_walk_not_lone`, `walker_joint_triple_sees`, `site_joint_triple_sees`.
- Gates (`logs/summary.txt`): G1-local red (0 errors, 12 `sorry` at 731cc355), P-G1 convicted (31); G2 red (`sorryAx`
  on the 12), P-G2 convicted (34 of 87); G3 red in part (P-A..D, J, P, H, H2, HS, JT, E, F, F2, G convicted; P-HW,
  P-HSW owed to G5); G4 green, P-K, P-L, P-Q convicted; G5 and G6 not run.
- The stake's own SEEN items (section 10): the joint table, `degenerate_joint.mjs` (36 of 36), P-HW's and P-HSW's values.

Computed while writing this amendment, by `a9a_local_state/plants_amend1/plant_values_amend1.mjs` (exact, BigInt
rationals over `Q(sqrt 2, sqrt 3)`, at `(4/5, 3/5)`; log `plant_values_amend1.log`) and, at the class `spin` only, in
closed form at `π/12` (`plants_amend1/PlantsAmend1.lean`). These are outcomes, listed in full:

- **The stake's values reproduced first**, by this script's own operators: P-HW kept `-11753/15625`, fresh
  `343/15625`; P-HSW kept `1`, fresh `4096/15625`; the per-walker contrast `1` and `49/625`. `A A = 1` exactly for
  `spin` and `walkAll`, `A A = P_0` for `walkOn`.
- **Every plant of section 2 is nonzero at the rational turn on its witness.** Each such value is also an instance, at
  `(4/5, 3/5)` and on that witness, of the owed statement the plant negates: kept differs from fresh per walker at
  `walkOn` and `walkAll` (N = 1); kept differs from fresh per site at `spin`, `walkOn`, `walkAll` (N = 1); the shared
  site readers differ from the lone walker's private ones at all three classes (N = 2, both sectors); the parity
  witnesses' reader records differ (equal pair marginals checked exactly) per site at all three classes and per
  walker at `walkOn` and `walkAll` (N = 3, both sectors). The owed statements are at `π/12`, not at the rational
  turn, so none of this is a read of a staked statement; each bears on READER-W, READER-S and JOINT at its class, and
  is SEEN.
- **One witness is blind**: at `walkOn` in the minus sector the parity witnesses built on the spin's projectors along
  the colour axis, `(1 ± nAxis)/2`, give EQUAL reader records, per site and per walker; the same construction in the
  plus sector, and the parity witnesses built on the spin sign's projectors `|0><0|`, `|1><1|` in the minus sector,
  give records that differ. The minus-sector `walkOn` JOINT plants therefore use the spin sign's projectors (stated in
  section 2, item 4; the script's fallback rule prints it).
- **At the staked turn `π/12`, on paper, checked against the operator at the rational turn only**: at the class
  `spin`, the closed forms of section 2 (P-HSW-SPIN, P-SWL-SPIN, P-JTS-SPIN) give kept `cos(π/6)^3` against fresh
  `cos(π/12)^4 cos(π/6)`, shared `1/8` against private `27/64`, and a record entry `∓ 5i/256`. Taken with the
  operator, each would decide an instance at `π/12` (`site_kept_not_divisible_walk` at `spin`, N = 1;
  `site_walk_not_lone` at `spin`, N = 2; `site_joint_triple_sees` at `spin`, both sectors). Nothing proves the closed
  forms on the operator in Lean; they are SEEN, not proved, and every comparison they bear on is sealed `after`.

## 1. The ruling on P-HSW

P-HSW (stake section 7) is written at the site-degenerate read `aDeg` (`+1` at site 0, `-1` at sites 1 and 2, both
spins). A plant covers an instance at a class only if it is an instance at that class's read operator `classA c`.
`aDeg` is none of them: `classA .spin` is the spin sign `diagonal spinSign` (it depends on the spin, `aDeg` on the
site), and `classA .walkOn`, `classA .walkAll` are not diagonal (they carry `nAxis`, with off-diagonal `sqrt(2/3)`).
The stake itself calls the site-degenerate read "not a class" (section 2). **P-HSW covers
`site_kept_not_divisible_walk` at no class.** It stays what it is, the plant of G5's per-site kept-against-fresh
machinery at the control `aDeg`, and three plants are added, one at each class (P-HSW-SPIN, P-HSW-ON, P-HSW-ALL).
witness: `CIRISHolon.LocalStateDraft.aDeg` (the read P-HSW is written at) and `CIRISHolon.LocalStateDraft.classA` (the
three classes it is not)

## 2. The plants

Each plant is a false variant of a staked statement: the instrument with one operator replaced, asserting that two
things the statement says differ are equal. Each names its instance (class, N, sector, witness), the entry where it
is read (the first entry where the two sides differ, in a fixed order: the row's labelled mode list, then the
column's, lexicographic on the mode index `2 site + spin`), the value it asserts there (its false side), the true
value (the staked operator's) and how far apart they are. **A numeric plant is convicted when the second instrument's
exact value at that entry, at `(4/5, 3/5)`, differs from the asserted value; it fails if G5's value equals the
asserted one, or if G5 cannot compute the entry.** Values are exact; `sqrt2`, `sqrt3` are the surds. Modes are
written `(site, spin)`. "Kept" is `keptW (walkBeatW (classA c))` or `keptS (walkBeatS (classA c))`; "fresh" is
`freshBeatW` or `freshBeatS` with `walkTravel` three times; "lone" is `loneCarriedS (classA c)`.

The cover convention is the stake's own: its table assigns P-HW, written at N = 1, to `walker_kept_not_divisible_walk`
at `spin`, and P-HSW, written at N = 1, to `site_kept_not_divisible_walk`. The plants here are written the same way,
one for each statement at each class, and one for each sector where the two sectors differ (N ≥ 2); at N = 1 the two
sector projectors are both the identity, so one witness is in both sectors. Per walker, N = 2, 3 is the lone walker
carried (`walker_walk_is_lone`, proved at 5748c310), so the N = 1 plant is the plant of the map those instances repeat.

1. **READER-W at `walkOn` and `walkAll`: `walker_kept_not_divisible_walk`, N = 1, witness `rho = |(1,0)><(2,0)|`**
   (branch `(1,0)` meets the read site 0 in frame 2, branch `(2,0)` in frame 1: under `walkOn` a branch is read at
   most once a beat, so kept and fresh can differ only on branches read in different frames). The plant: the kept
   per-walker beat replaced by the fresh channel.

   | plant | class | entry | asserted (fresh) | true (kept) | nonzero in: difference |
   |---|---|---|---|---|---|
   | P-HW-ON | walkOn | `<(1,0)\| . \|(1,1)>` | 0 | `3/25 sqrt2` | `3/25 sqrt2` |
   | P-HW-ALL | walkAll | `<(0,0)\| . \|(0,0)>` | `-216/15625` | `936/15625` | `1152/15625` |

2. **READER-S kept at each class: `site_kept_not_divisible_walk`, N = 1** (section 1). Witness `|(0,0)><(0,1)|` at
   `spin` (the two spins: the branches are at sites (1, 2), (2, 1), (0, 0) after the three travels), and
   `|(1,0)><(2,0)|` at `walkOn`, `walkAll`. The plant: the kept site readers replaced by the fresh channel (a G5 run
   with the site readers reset every frame, as P-HSW).

   | plant | class | entry | asserted (fresh) | true (kept) | nonzero in: difference |
   |---|---|---|---|---|---|
   | P-HSW-SPIN | spin | `<(0,0)\| . \|(0,1)>` | `1792/15625` | `343/15625` | `-1449/15625` |
   | P-HSW-ON | walkOn | `<(1,0)\| . \|(1,1)>` | 0 | `3/25 sqrt2` | `3/25 sqrt2` |
   | P-HSW-ALL | walkAll | `<(0,0)\| . \|(0,0)>` | 0 | `576/15625` | `576/15625` |

   P-HSW-SPIN has a closed form: kept `cos(2θ)^3` (each site reader is turned once by `+θ` in one branch and once by
   `-θ` in the other), fresh `cos(θ)^4 cos(2θ)` (in frames 1 and 2 the branches turn two different fresh readers,
   `cos θ` each; in frame 3 one reader, by `+θ` and `-θ`, `cos 2θ`); at `(4/5, 3/5)` these are `343/15625` and `1792/15625`,
   equal to the operator's (the script's check), and at `π/12` they are `(sqrt 3/2)^3` against
   `cos(π/12)^4 (sqrt 3/2)`, unequal: `plant_HSW_spin_convicted` and its `#guard_msgs` block in `PlantsAmend1.lean`.
   witness: `CIRISHolon.LocalStateDraft.walk_orbit_covers` (every mode meets every site once a beat: the closed forms of
   items 2 to 4 rest on it)

3. **READER-S sharing at each class: `site_walk_not_lone`, N = 2, both sectors, witness
   `rho = P_eps |(0,0),(1,0)><(0,1),(1,1)| P_eps`** (distinct modes, so in both sectors; `P rho P = rho` checked
   exactly). The plant: the shared site readers replaced by private ones (`loneCarriedS`), i.e. the claim that sharing
   leaves R as N lone walkers leave it.

   | plant | class | sector | entry | asserted (lone) | true (kept, shared) | nonzero in: difference |
   |---|---|---|---|---|---|---|
   | P-SWL-SPIN-P | spin | plus | `<(0,0),(1,0)\| . \|(0,1),(1,1)>` | `117649/976562500` | `-146363183/976562500` | `-36620208/244140625` |
   | P-SWL-SPIN-M | spin | minus | the same | `117649/976562500` | `-146363183/976562500` | `-36620208/244140625` |
   | P-SWL-ON-P | walkOn | plus | `<(0,0),(1,0)\| . \|(0,0),(1,1)>` | `39/2500 sqrt2` | `27/500 sqrt2` | `24/625 sqrt2` |
   | P-SWL-ON-M | walkOn | minus | the same | `39/2500 sqrt2` | `27/500 sqrt2` | `24/625 sqrt2` |
   | P-SWL-ALL-P | walkAll | plus | `<(0,0),(0,0)\| . \|(0,0),(0,0)>` | `-213408/244140625` | `3097152/244140625` | `662112/48828125` |
   | P-SWL-ALL-M | walkAll | minus | the same | `213408/244140625` | 0 | `-213408/244140625` |

   P-SWL-SPIN has a closed form: each shared reader turns by `θ (Σ a)`, so kept is `cos(4θ)^3 rho`; the private
   readers give `cos(2θ)^6 rho` (at `(4/5, 3/5)`: `-146363183/244140625` and `117649/244140625` times `rho`, whose
   entry is `1/4`; equal to the operator's in both sectors). At `π/12`: `1/8` against `27/64`,
   `plant_SWL_spin_convicted` and its block.

4. **JOINT per site at each class and per walker at `walkOn`, `walkAll`: `site_joint_triple_sees`,
   `walker_joint_triple_sees`, N = 3, both sectors.** The witnesses are section 8's parity witnesses on the walk's
   cell: occupant `i` at site `i` with spin projector `S(s_i)`; `X_s = Π_i |i><i| ⊗ S(s_i)`; the even state is the
   trace-one normalisation of `Σ P_eps X_s P_eps` over the four sign patterns `s` with an even number of `-1`, the odd
   state over the other four. `S(±1)` is the class's spin projector: `|0><0|`, `|1><1|` at `spin`; `(1 ± nAxis)/2` at
   `walkOn`, `walkAll`; at `walkOn` in the minus sector, where those give equal records (seen), `|0><0|`, `|1><1|`.
   Each is positive by construction (a sum of `P X P` with `X` a product of projectors); trace one, sector membership
   and equal `pairMargR` for `k = 0, 1, 2` are checked exactly. The plant: the triple's reader record rebuilt from its
   pair marginals (P-JT's false claim, on the operator), i.e. the even state's record claimed equal to the odd
   state's. Entry: of `readersS` or `readersW` of the kept state, reader bits written `b_0 b_1 b_2`.

   | plant | placement | class | sector | entry | asserted (odd record) | true (even record) | nonzero in: difference |
   |---|---|---|---|---|---|---|---|
   | P-JTS-SPIN-P | site | spin | plus | `<000\| . \|100>` | `i 567323799552/3814697265625` | `-i 567323799552/3814697265625` | `-i 1134647599104/3814697265625` |
   | P-JTS-SPIN-M | site | spin | minus | `<000\| . \|100>` | the same | the same | the same |
   | P-JTS-ON-P | site | walkOn | plus | `<000\| . \|100>` | `i 1536/15625` | `-i 1536/15625` | `-i 3072/15625` |
   | P-JTS-ON-M | site | walkOn | minus (spin-sign projectors) | `<000\| . \|100>` | `i 1536/15625 sqrt3` | `-i 1536/15625 sqrt3` | `-i 3072/15625 sqrt3` |
   | P-JTS-ALL-P | site | walkAll | plus | `<000\| . \|100>` | `i 25605087176/3814697265625` | `-i 25605087176/3814697265625` | `-i 51210174352/3814697265625` |
   | P-JTS-ALL-M | site | walkAll | minus | `<000\| . \|100>` | `i 22312838928/3814697265625` | `-i 22312838928/3814697265625` | `-i 44625677856/3814697265625` |
   | P-JTW-ON-P | walker | walkOn | plus | `<000\| . \|111>` | `i 384/15625` | `-i 384/15625` | `-i 768/15625` |
   | P-JTW-ON-M | walker | walkOn | minus (spin-sign projectors) | `<000\| . \|111>` | `i 384/15625 sqrt3` | `-i 384/15625 sqrt3` | `-i 768/15625 sqrt3` |
   | P-JTW-ALL-P | walker | walkAll | plus | `<000\| . \|100>` | `i 1893943296/3814697265625` | `-i 1893943296/3814697265625` | `-i 3787886592/3814697265625` |
   | P-JTW-ALL-M | walker | walkAll | minus | `<000\| . \|100>` | `i 24385536/6103515625` | `-i 24385536/6103515625` | `-i 48771072/6103515625` |

   P-JTS-SPIN has a closed form at the entry `<000| . |111>`: every site reader turns by `θ S`, `S` the sum of the
   three spin signs (`3` with weight `1/4` and `-1` with `3/4` in the even state; `1` with `3/4` and `-3` with `1/4`
   in the odd), so the entry is `-i X` (even) against `+i X` (odd), `X = (1/4)(cos 3θ sin 3θ)^3 - (3/4)(cos θ sin θ)^3`
   (at `(4/5, 3/5)`, `X = -350514200448/3814697265625`, equal to the operator's in both sectors). At `π/12`,
   `X = 5/256`: `jointX_pi_div_twelve`, `plant_JTS_spin_convicted` and its block. JOINT per walker at `spin` keeps
   the stake's P-JT.

**The Lean plants** (`plants_amend1/PlantsAmend1.lean`, three negation theorems and three `#guard_msgs` blocks, in
G3's form; it imports `CIRISHolon.LocalStateDraft` read-only, because `LocalState.lean` has no compiled module here
and is being edited by another agent, and the draft carries the same bodies, G4). Checked from `lean/` with
`lake env lean ../conformance/unify/a9a_local_state/plants_amend1/PlantsAmend1.lean`: exit 0, no message, 4 s
(`PlantsAmend1.log`); `#print axioms` on its six declarations: `propext`, `Classical.choice`, `Quot.sound` only
(`PlantsAmend1_axioms.log`). A Lean plant fails if its false claim checks or its negation does not. They convict on the
arithmetic at `π/12` only: the stake stakes no link statement for the walk regime, and this amendment adds no
statement. So each of the three counts as convicted on the operator only when its numeric twin of the tables above
(the same plant at `(4/5, 3/5)`) is convicted by G5; the Lean block alone covers no instance.
witness: `CIRISHolon.LocalStateDraft.site_walk_not_lone` (the statement P-SWL negates; its hypotheses `2 ≤ N ∧ N ≤ 3`
and the sector are what the witness constructs: N = 2 and `P rho P = rho`)

## 3. The lines of the cover table these plants fill

| rule | instances (stake section 7) | at the stake's freeze | plant added | convicted by |
|---|---|---|---|---|
| READER-W | `walker_kept_not_divisible_walk` at `walkOn`, `walkAll` | NO PLANT | P-HW-ON, P-HW-ALL | G5 |
| READER-S | `site_kept_not_divisible_walk`, all three classes | P-HSW (at `aDeg`, no class; section 1: covers none) | P-HSW-SPIN, P-HSW-ON, P-HSW-ALL | G5; P-HSW-SPIN also G3 (Lean, arithmetic) |
| READER-S | `site_walk_not_lone`, all three classes | NO PLANT | P-SWL-{SPIN, ON, ALL}-{P, M} | G5; P-SWL-SPIN also G3 |
| JOINT | `walker_joint_triple_sees` at `walkOn`, `walkAll` | NO PLANT | P-JTW-{ON, ALL}-{P, M} | G5 |
| JOINT | `site_joint_triple_sees`, all three classes | NO PLANT | P-JTS-{SPIN, ON, ALL}-{P, M} | G5; P-JTS-SPIN also G3 |

The stake's lines not listed are unchanged: READER-W still (P-H, P-H2), READER-W at `spin` (P-HW), READER-S still
(P-HS), JOINT per walker at `spin` (P-JT).

## 4. What becomes readable, and what still waits

**Nothing becomes readable before the second instrument runs.** Every plant added here is convicted on the operator
by G5 alone (the three Lean plants included, section 2); so are the stake's P-HW and P-HSW, and G5's own plant P-M.
With G5 not written, every added plant is NOT RUNNABLE, and the stake's rule stands: a gate that is not runnable
counts as red.

Once G5 runs green with all 21 plants of this amendment convicted (and P-HW, P-HSW, P-M), and once G1-local and G2
are green (the 8 statements still owed at f3e3acc8 proved, or refuted with a counterexample in Lean; 0 `sorry`), G3
green (its existing plants, and the three Lean plants here) and G4 green, and G6's report is made:

- **READER-W** is no longer NOT-READ for want of a plant at any class: `spin` (P-H, P-H2, P-HW), `walkOn`, `walkAll`
  (P-H, P-H2, P-HW-ON, P-HW-ALL). It answers once per class, on its instances as proved or refuted.
- **READER-S** is no longer NOT-READ for want of a plant at any of the 3 classes: kept still (P-HS), kept walk
  (P-HSW-SPIN, -ON, -ALL), sharing (the 6 P-SWL plants, both sectors, each class).
- **JOINT** is no longer NOT-READ for want of a plant at any class: per walker `spin` (P-JT), `walkOn`, `walkAll`
  (P-JTW); per site, all three (P-JTS).
- **CONTENT** needs no class plant (still regime, one fine site); it was and stays NOT-READ only through the gates.
- **OCC3** is a count already seen, unaffected.

Which class's answers count for A9b is still Q3 (ii), the research lead's; under Q3 = no, READER-W, READER-S,
CONTENT and JOINT return to the research lead unread (stake section 6), unchanged.

What still waits on the second instrument, plainly: all of it. The conviction of every walk-regime plant (P-HW,
P-HSW and the 21 here), G5's integers, the truth of every owed statement on the box, and G5's plant P-M.

## 5. The outcomes that fail, in one place

A numeric plant fails if G5's exact value at its entry equals the asserted value, or if G5 cannot compute that entry;
a Lean plant fails if its false claim checks or its negation does not. A plant that fails leaves its rule NOT-READ at
its class (stake section 5), and a plant whose witness G5 finds outside its sector, not of trace one (JOINT), or with
unequal pair marginals (JOINT) fails with it. The plants' values were computed by an author who has seen the Lean;
G5's author has not, and a difference between this script and G5 on any reproduced value (P-HW, P-HSW) is itself a
finding that stops the read, as the stake's section 9 says of the enumerator and Lean.

## 6. Audit form

The misfits this amendment contacts, each as `conformance/gravity/MISFITS.md` states it: the plants are re-derived for
this instrument on the carrier of record (M-PLANT-OBS) and each states the entry it is nonzero in (M-PLANT-SECTOR);
a plant computed from the statement's own witness reads an outcome at the rational turn, listed as seen
(M-RETRODICTION-AS-PREDICTION); G5, not yet runnable, still gates every plant added (M-VALIDATED-NOT-WIRED, M-UNTESTED-GAP); a
plant that can be zero where planted (the blind `walkOn` minus-sector witness, replaced in advance) is
M-VACUOUS-SUCCESS and M-CONTROL-CANNOT-FAIL; the Lean arithmetic without a staked link is M-INSTRUMENT-NOT-THE-STATEMENT
and M-BOUND-HYPOTHESIS-UNMET (the theorem's hypotheses `2 ≤ N ∧ N ≤ 3` and sector membership are what each witness
constructs; the closed forms construct nothing on the operator, which is why the numeric twin is required); the
cover read per class and per sector, every violating instance named, is M-FIRST-VIOLATION-ONLY; the joint is measured
on the triple, not on pairs (M-JOINT-NOT-MEASURED, M-LONE-READ-FOR-A-JOINT). Considered and judged not to apply, as in
the stake: M-HOMOG (no spatial inhomogeneity is claimed; "local" names the cell's state), M-PARITY-PROTECT (the parity
witnesses are states of three spins, no protected parity sector of the walk), M-VOLUME-SCALE, M-BAR-FROM-THE-READ
(every comparison EXACT).

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-RETRODICTION-AS-PREDICTION, M-VALIDATED-NOT-WIRED, M-UNTESTED-GAP,
M-VACUOUS-SUCCESS, M-CONTROL-CANNOT-FAIL, M-INSTRUMENT-NOT-THE-STATEMENT, M-BOUND-HYPOTHESIS-UNMET,
M-FIRST-VIOLATION-ONLY, M-JOINT-NOT-MEASURED, M-LONE-READ-FOR-A-JOINT, M-HOMOG, M-PARITY-PROTECT, M-VOLUME-SCALE,
M-BAR-FROM-THE-READ

plants: P-HW-ON, P-HW-ALL (READER-W, N = 1); P-HSW-SPIN, P-HSW-ON, P-HSW-ALL (READER-S kept, N = 1); P-SWL-{SPIN,
ON, ALL}-{P, M} (READER-S sharing, N = 2); P-JTS-{SPIN, ON, ALL}-{P, M} and P-JTW-{ON, ALL}-{P, M} (JOINT, N = 3);
each nonzero in the entry named in section 2, by the difference given there, at `(4/5, 3/5)`; P-HSW-SPIN, P-SWL-SPIN,
P-JTS-SPIN also at `π/12` in Lean. Each fails when G5's exact value at its entry equals the asserted value.
witness: none (the numeric plants are convicted by the second instrument, which has no Lean name)
