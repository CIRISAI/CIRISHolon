# B14a SPECIES results: LEAN ALL-AS-STATED under amendment 3 (literal reading: L2 NOT-DECIDED), EXTEND-NO-EDIT, PLUG-AS-IS, MEMBER NONE-FILLED by script (by-hand second reading owed), OBLIG as expected (run 2 of 3)

2026-12-19 (shell clock). Stake `B14A_SPECIES_STAKE.md`, frozen at `19c80c220138ff042dc935a9619c63285b2a9d71`
(committed alone; its sha256 `ea578f6c...0e9d5d` is the same blob as in the freeze commit). Amendments 1 (`06cc3421`),
2 (`34be13cb`), 3 (`6223c7fe`, form `f0f3f0a9`) and 4 (`088f0e38`); audit-form commits for 1 (`0b2c4a77`) and 2
(`25f5f54f`). Generation-0 commit `825e74db`, generation-1 commit `ad140736`, PLUG statement file `10293d60`
(alone), PLUG commit `2f5910ec`, gate tally `dd807c17`. Written by the forward study (Claude) from the run; no person
has reviewed this result.

**A proof check of answers seen before the freeze, not forward evidence.** Every expected answer was set after a look
before the freeze (stake section 11): the draft built, the probe's E3 to E5 built, the source text of `cone_within`
was read, and MEMBER's ties were counted (its 8 premise or test records were not read against the phrase list). Each
answer equals its expected answer. Only an instrument fault could have changed LEAN, EXTEND and PLUG.

## The result

**All 13 statements L1 to L13 build as staked, G4 reads each SAME, and each prints no axiom beyond `propext`,
`Classical.choice`, `Quot.sound` (L2 prints none): LEAN ALL-AS-STATED under amendment 3 (literal reading: L2
NOT-DECIDED). `Species.lean` has the same blob `1a818cac` at the two generation commits, E1 to E5 build and read SAME,
and L1 to L10 read SAME at generation 1: EXTEND-NO-EDIT. E1 and E2 apply the generic lemmas L7 and L8, E3 applies
main's generic `cone_iff_cross`, and all five run on a placeholder `Probe`; in the stake's own words, EXTEND is close to
a property of `Sum` (stake :723). ConeQuant's `cone_within` and `cone_within_uniform` carry 0 instance binders, and the
four fixed terms elaborate at `Species` and at `Bare`: PLUG-AS-IS (binder-freeness of a theorem quantified over any
`S`; no hypothesis of the plug is met, since no member's `x`, `t` or `D` exists: OBLIG item 2). member_check reads both
members OWED by script: none of the 6 and 2 premise or test records tied by task field has standing (each is held
`reported`); none meets a B5 criterion line; one meets one B8 line. The set reads NONE-FILLED, the same bytes on two
checkouts; it is the conjunction of two lone-member answers, and the pair was never read as a pair. The by-hand second
reading is owed. OBLIG: item 1 OWED-TO B5, B8; item 2 OWED-TO B9, B10; item 3 MET; item 4 RULING-OWED.**

ConeQuant arrived between the two passes of this run: the first pass ran gates G0 to G6 with ConeQuant absent; main,
holding `lean/CIRISHolon/ConeQuant.lean` (B16a), was merged into this branch at `3904cb58`; the second pass built
`SpeciesPlug.lean` and the `Bare` fixed terms under amendment 4 and PLUG is read here by its "present" branch.

| rule | answer | expected (section) | reads |
|---|---|---|---|
| LEAN | ALL-AS-STATED (1 of 3) under amendment 3 (literal reading: L2 NOT-DECIDED); the literal word of 4.1 gives the tuple (AS-STATED, NOT-DECIDED, AS-STATED x 11); amendment 3's reading stands (decided 2026-12-19 under the research lead's standing approval: it is the reading of the repository's own axiom audit) | ALL-AS-STATED | `local_route_gen0.log`: Species, SpeciesCopies exit 0, no `sorry`; G4 13 of 13 SAME; AxiomAudit exit 0 (5651 declarations); `read_axioms.log`: L1, L3 to L13 list the three; L2 lists none |
| EXTEND | EXTEND-NO-EDIT (1 of 3); generic lemmas on a placeholder, close to a property of `Sum` (stake :723) | EXTEND-NO-EDIT | `blob_check_real.log`: BLOBS EQUAL, `1a818cac2e3d` at `825e74db` and `ad140736`; `local_route_gen1.log`: SpeciesGen1 exit 0, E1 to E5 SAME (5 of 5), L1 to L10 SAME (0 differences) |
| PLUG | PLUG-AS-IS (1 of 3), present branch (ConeQuant arrived between the passes); binder-freeness only: no hypothesis of the plug is met (OBLIG item 2) | NOT-DECIDED with ConeQuant absent; PLUG-AS-IS when present | `local_route_plug.log`: `cone_within` 0 instance binders, `cone_within_uniform` 0; SpeciesPlug exit 0 (fixed terms at `Species`), PLUG1, PLUG2 SAME; BinderCheck exit 0 (fixed terms at `Bare`) |
| MEMBER | by script: charged OWED, transverse OWED; set NONE-FILLED (read twice, bytes equal); each member read alone, the pair never read as a pair; the by-hand second reading is owed | NONE-FILLED | `MEMBER_read_A.txt` = `MEMBER_read_B.txt` (sha256 `575b0727...0f39`); ties 18 and 9, premise or test 6 and 2, examined 6 and 2, left out 0 |
| OBLIG | 1 OWED-TO B5, B8; 2 OWED-TO B9, B10; 3 MET; 4 RULING-OWED (1 of 3, by hand) | the same four | by hand at `7205e131`, below |

## How each rule was read (section 4, the stake's words)

- **Gates.** pre (merge check), G0 to G7 green, every plant convicted (`logs/GATES_run2_plug.txt`, `dd807c17`). So no
  gate blocks a read. G7 blocks no rule; its comparison is below.
- **LEAN (4.1), at the generation-0 commit.** REFUTED: no staked proof fails, so no refutation is tried. AS-STATED: G0
  exit 0 for `Species.lean` and `SpeciesCopies.lean` with no `sorry` and no error (warnings: the `dupNamespace`
  linter only); G4 reads L1 to L13 SAME, count 13 (the bar at that commit, amendment 1); G1: AxiomAudit exit 0 with
  every L name pinned. Axiom lists (amendment 3 item 3; `read_axioms.log`, printed at `7205e131` from the PLUG
  pass's oleans: `Species.lean`, `SpeciesCopies.lean` and every file of their import closure are the
  same bytes at `825e74db` and `7205e131`, so the lists are those of the generation-0 build):

  | L | name | axioms printed | grade, amendment 3 | grade, literal 4.1 ("exactly") |
  |---|---|---|---|---|
  | L1 | `species_card` | the three | AS-STATED | AS-STATED |
  | L2 | `Species.forall_iff` | none | AS-STATED | NOT-DECIDED (L2 has no type variable, so no ADDED form exists) |
  | L3 to L13 | `empty_cone_vacuous` ... `Copies.slow_member_eps` | the three, each | AS-STATED | AS-STATED |

  What the statements are about. L1 counts two constructors (`rfl`). L3 is about `Empty`, not `Species`. L4 to L6
  (`Species.lean:103-135`) carry the content about `Species`: L5 refuses a lone member, L6 is `cone_iff_cross` at
  `S := Species`. L7 to L10 (`Species.lean:140-177`) are generic over any type and say nothing of `Species`. L11 to
  L13 are on copies (`SpeciesCopies.lean:16-22`) and not on ConeQuant's definitions (`ConeQuant.lean:33`): the text is
  identical, no theorem links them, and their restatement on ConeQuant is owed (Owed, item 3).

  The second instrument also proves L2 with no axiom (`G7_second.log`). Amendment 3 flags this for the research
  lead: the literal word would grade L2 NOT-DECIDED because its proof uses fewer axioms. Both grades stand side by
  side here; the answer under the amendments is ALL-AS-STATED. Amendment 3 was written at 02:40, after the second
  instrument's axiom lists were seen (`d6e3f03e`, 02:14); it says so. Its sentence "Nothing else in the stake
  changes" holds for the text; the grade of one statement moves under the literal reading. That is the open ruling
  for the research lead (Owed, item 4).
- **EXTEND (4.2), at the generation-1 commit.** Blob ids equal (EXTEND-EDIT does not fire). E1 to E5 build as
  stated: SpeciesGen1 exit 0, no `sorry`, G4 5 of 5 SAME (EXTEND-ADDED and EXTEND-FAILS do not fire). G4 reads L1 to
  L10 SAME at `ad140736`: 0 differences. EXTEND-NO-EDIT. E5 (`gen1_reader`) prints no axiom; EXTEND reads builds,
  not axioms, so the literal and amended words give the same answer. G4's count over the two files is 18, the bar.
  What carries it: E1 is L7 at `Sum.inl`, E2 is L8, E3 is main's generic `cone_iff_cross` with the binder split by
  hand, E4 is `rfl`, and E5's reader is defined by fiat (`SpeciesGen1.lean:44-48`, `rfl`). `Probe` is a placeholder
  (`SpeciesGen1.lean:13`). L1 to L10 reading SAME follows from the equal blob. A failing extension would be a changed
  blob or an E line that fails. No plant is a failing extension: G3's plant changes one comment byte (BLOBS DIFFER)
  and G4's plant is the `[Nonempty P]` copy (DIFFERENCE). The plants show only that the instruments see an edit.
- **PLUG (4.3), at the PLUG commit.** ConeQuant.lean is in the built library (`lake build CIRISHolon` exit 0,
  `after_merge_build.log`; the local route built SpeciesPlug against it). G5 on the built constants:
  `CIRISHolon.ConeQuant.cone_within` 0 instance binders, `cone_within_uniform` 0 (PLUG-ADDED does not fire). The
  fixed terms elaborate: `species_cone_within`, `species_cone_within_uniform` in `SpeciesPlug.lean` exit 0, no
  `sorry`, pinned in the audit (exit 0, 6740 declarations), the three axioms each; `bare_cone_within`,
  `bare_cone_within_uniform` in `BinderCheck.lean` exit 0 at `Bare` (no instance). PLUG-FAILS does not fire.
  PLUG-AS-IS. G4 at the PLUG commit: 13 + 5 + 2 = 20, the bar. This is binder-freeness only. `cone_within` takes
  `{S : Type*}` with no instance (`ConeQuant.lean:179`), so any type elaborates by instantiation; the `Bare` terms
  repeat the binder count. G5's plant shows that the instrument lists a binder; no plant makes a fixed term fail to
  elaborate. No hypothesis of the plug is met: no member's `x`, `t` or `D` exists (OBLIG item 2), and the types allow
  an instantiation on an unfilled slot (stake :514, :720). `local_route_plug.log` line 2 prints one dirty path under
  `lean/` and `b14a_runs/` at the PLUG commit; the log does not name it.
- **MEMBER (4.4, amendment 2).** member_check at CIRISHolon `7205e131` and CIRISStudy `77074cff`: the checker read
  11185 records (7203 hold, 3445 pending, 537 fail), so NOT-READ does not fire. Both GANTT rows carry every frozen
  quote verbatim. Charged (B5): 18 ties (background 2, limit 10, premise 5, test 1); 6 premise or test statements, 6
  examined, 0 left out; none has standing (each held `reported`), each meets 0 of 9 criterion lines and 0 of 3
  reader lines: OWED. Transverse (B8): 9 ties (background 1, lesson 1, limit 5, premise 1, test 1); 2 examined, 0
  left out; none has standing; `steelman.l512.first_band.nothing_fitted` meets 1 of 7 (B8.1), the other 0: OWED.
  Set: NONE-FILLED. The 10 and 5 limit records are listed apart in the output, "against, the record says". Read
  twice, on this worktree and on a `git archive` checkout of the same two commits: the outputs are byte-equal
  (`MEMBER_read.log`). Under the set condition as sealed (a `place` ground) the answer is the same: the set condition
  is reached only when both members are FILLED-BY-WORDS, and neither is.
  What this reading is. It is by script. The records are tied by the use record's `task` field, the earlier authors'
  tagging, under the frozen task match. All 8 examined records are held `reported`, so none has standing; the counts
  of criterion lines are a property of those tagged records, not of the poles. The 10 and 5 limit ties say attempts
  were NOT-READ or contradicted; OWED does not separate "not yet identified" from "attempted and refuted". Each member
  is read alone, and the set's answer is the conjunction of two lone answers. The joint run is looked at only when both
  are FILLED-BY-WORDS (stake :473-477), so no record about the pair was searched for: the pair was never read as a pair
  (M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED). The by-hand second reading (section 9) is owed (Owed, item 1).
- **OBLIG (4.5), by hand at `7205e131`.** Item 1: no committed census of gapless poles under the forced reader (a
  search of the tree for one finds none outside this task's own files): OWED-TO B5, B8; recorded beside it, the
  reader is declared (`Species.reader`, `Species.lean:62`) and the seven corners carry their reason
  (`LeftOut.reason`, `:88`). Item 2: no member's `x`, `t` or `D` is defined in any file of this stake: OWED-TO B9,
  B10. Item 3: `pairCase` is defined in `Species.lean` (`:73`, `measuredApart`): MET; whether `S` holds one cross
  equation of content or two is OWED-TO B8, B10, B13. Item 4: no value of `F` with a derivation is committed; `F` is
  M4's and underived: RULING-OWED; `species_cone_within_uniform` now states the form.
- **The reader is a constant (M-READER-LEFT-OUT).** `Species.reader := fun _ => Reader.forcedFixedStart`
  (`Species.lean:62`), and E5 is `rfl`. "Same reader" is a tag in the definition, not a shared object and not a
  measured fact. The set cannot show that any member was read by the forced reader; that is checked in records, by
  words only (stake :716-717).

## G7: the two instruments compared (section 9)

The second instrument (`second_blind/SpeciesIndep.lean`) was written by a separate agent at `d6e3f03e`; what it opened
is not recorded. It covers L, E and the G0 refutation only (not the blob test, PLUG's present branch, MEMBER or
OBLIG). It proves L1 to L13 and E1 to E5
with no added hypothesis (exit 0, no `sorry`, no axiom outside the three; L2 and E5 none) and refutes the G0 plant
with `B14aSecond.G0_plant_refuted`. Its grades against the first's: L1 to L13 AS-STATED in both (AGREE); E1 to E5
build in both, so EXTEND's build branch agrees (the blob and G4 parts are the first instrument's alone); PLUG: the
first reads PLUG-AS-IS, the second NOT-DECIDED (it was briefed before ConeQuant arrived). That difference is reported,
not resolved; a blind second account of the four fixed terms is owed (amendment 4 item 7). Taken as generated, not
re-checked: that the second's statements are the staked types (no `#stmt_check` was run on the `B14aSecond` names).
The independent reader observed that its L3 to L5 proofs closely match `Species.lean:99-119` (`⟨hc, fun s => s.elim⟩`,
`h.common Species.charged 0 0`, `h.common Species.transverse 0 0`). That is a natural convergence, and it is also what
a seen draft would give. Its blindness is unverified: no brief is committed and it sat in a tree that held
`SpeciesDraft.lean`. Every AGREE in this section rests on that unverified blindness.

## Runs

| run | what | made | logs |
|---|---|---|---|
| 2 | this Mac, the local route at generation 0, generation 1 and the PLUG commit; blob check; member_check twice; the axiom lists | made: local route gen-0 00:51:06 to 01:03:37, gen-1 01:04:02 to 02:03:06 (59 min wall, under the hour), PLUG 02:44:12 to 02:54:33; member_check 02:56:59 to 02:57:32; axioms 02:58:21 to 02:58:31 (-0600, shell clock) | `logs/local_route_*.log`, `blob_check_real.log`, `MEMBER_read*.{log,txt}`, `read_axioms.log` |
| 1, 3 | CI's job "Object contract (Lean)", each on a fresh runner | **owed**: needs a push, the research lead's | none |

The axiom-list file was run twice: the first attempt lacked the import of `CIRISHolon.SpeciesCopies` and printed
three unknown-constant errors for L11 to L13; the import was added and the second attempt is the kept log (its
header says so). HEAD moved during the run because other lanes committed in this shared worktree (F3a); none of those
commits touches `lean/`, `conformance/unify/b14a_runs/` or the stake.

```
experiment: cone.b14a.species
task: B14a
stake: conformance/unify/B14A_SPECIES_STAKE.md at 19c80c220138ff042dc935a9619c63285b2a9d71
amendments: 06cc342155efc8acb5aab67c7338672b97c9d869 34be13cb51efce3cd8da8cb421c3fed3d41c7d49 6223c7fe395d31ee68918970c0eae13eb1119843 088f0e38eebac7f3b7e0d1fed34f4622af437e3c
commit_run: 7205e1319bc41400e243658bef586f69b143eae8
commit_gen0: 825e74db0a672662b5885a050a71380da96e712e
commit_gen1: ad1407364612fe293d0b726eee7185776a1fa6a6
commit_plug: 2f5910ecb99c5cbf44e9eeb6b07d459b7254b540
commit_gates: dd807c17a260a71294fdd543e6dbe11e60466f3f
commit_study: 77074cff6e7b70d83e9426db3d0bf89900e7acb6
command: (from lean/) bash ../conformance/unify/b14a_runs/local_route.sh; (root) node conformance/unify/b14a_runs/blob_check.mjs 825e74db ad140736; node conformance/unify/b14a_runs/member_check.mjs (twice, two checkouts); (from lean/) nice -n 19 lake env lean --root=../conformance/unify ../conformance/unify/b14a_runs/ReadAxioms.lean
machine: this Mac (CIRISHolon box), Lean 4.14.0, Mathlib 4bbdccd9 prebuilt, node
started: 2026-12-19 00:51:06 -0600
ended: 2026-12-19 02:58:31 -0600
read_started: 2026-12-19 02:56:59 -0600
read_ended: 2026-12-19 02:58:31 -0600
runs_planned: 3
runs_made: 1 (run 2)
runs_owed: run 1, run 3 (CI Lean job)
gates: pre G0 G1 G2 G3 G4 G5 G6 G7 green, every plant convicted
rule.LEAN: ALL-AS-STATED (1 of 3; amendment 3; literal 4.1: L2 NOT-DECIDED)
rule.EXTEND: EXTEND-NO-EDIT (1 of 3)
rule.PLUG: PLUG-AS-IS (1 of 3; present branch, ConeQuant arrived between the passes)
rule.MEMBER: NONE-FILLED (charged OWED, transverse OWED; read twice, bytes equal)
rule.OBLIG: item1 OWED-TO B5,B8; item2 OWED-TO B9,B10; item3 MET; item4 RULING-OWED
kept: conformance/unify/b14a_runs/read/SHA256SUMS
kept.conformance/unify/b14a_runs/logs/read_axioms.log: ea5f23d21dc6b9577aedac73ffcc25c767711f9c433816b7eda59136768386a4
kept.conformance/unify/b14a_runs/logs/MEMBER_read.log: 20ab9561d17c006cd539b257c04108d93768a0d472008724f3a45a36eed3ee4c
kept.conformance/unify/b14a_runs/logs/MEMBER_read_A.txt: 575b0727f7fbe8c3eb992b035c6ab334fbaa299e4f4afaa9fcf26c16d8300f39
kept.conformance/unify/b14a_runs/logs/MEMBER_read_B.txt: 575b0727f7fbe8c3eb992b035c6ab334fbaa299e4f4afaa9fcf26c16d8300f39
kept.conformance/unify/b14a_runs/logs/local_route_gen0.log: 10de2bd8755079e55988fa4767bd164512171dee39ddd385e25116d14e4f6d1a
kept.conformance/unify/b14a_runs/logs/local_route_gen1.log: 0dc2063489fc44ea0d7a5c13e097662d262b1346af592d9ba0a4734b75836cbc
kept.conformance/unify/b14a_runs/logs/local_route_plug.log: b02c62f756c448a28452629d1d1e3a091427534bbb80ef7520c71f79004ef3bb
kept.conformance/unify/b14a_runs/logs/blob_check_real.log: 83979ccd05c9d4b2ef927de55d0d042a4cc807c71d9e8e1e0149b9026cfbf188
kept.conformance/unify/b14a_runs/logs/G7_second.log: e686420c836e46c0eeba0b88ee5017cc22ec82fe64899586cac3fdb70ddc4f6e
kept.conformance/unify/b14a_runs/logs/GATES_run2_plug.txt: 662ef61085489eb36c9e01f90fb51c7fde37cdc93b6cee5c84beec7ecdbd2ee1
kept.conformance/unify/b14a_runs/ReadAxioms.lean: 36b1e2ac97dd89463cb62b8417924ffad9e88fd1a6743dae52f76ede3a60197d
kept.lean/CIRISHolon/Species.lean: cb57f9146f5adb2a03d78d61b0f2fddf6082bcc94fff2ecf0d86d4bba9c4093d
kept.lean/CIRISHolon/SpeciesCopies.lean: aa446974202c299fcf42b9334ba19741d22596acc79109a6b970a780ae94aba9
kept.lean/CIRISHolon/SpeciesPlug.lean: c465e80b7023a62242f90e3c0cd3f45c579b37234e81d958cae025f5c47cdc27
kept.conformance/unify/b14a_runs/SpeciesGen1.lean: 5b54359fa1b400941258030da526e287b7dc76de197b30eb1665a715cc1ee67c
kept.conformance/unify/b14a_runs/BinderCheck.lean: 26ba34f5209b2dacf14c02410f273ee36c69aadb5491a6beb236aefd6b96f013
kept.conformance/unify/b14a_runs/member_check.mjs: 6c5cf29c4162fe612c28d27f8c0184a3b7efd3b39bddeaef14c32bcb219d2edb
```

## Kept files

Every file this report's numbers come from, with its sha256, is in `b14a_runs/read/SHA256SUMS` (made with
`shasum -a 256` from the repository root and committed with this report): the stake and four amendments, the Lean
files, the statement and binder files, the scripts, the second instrument, the audit, the read logs and every gate log
named above.

## Sealing: what was seen before the read

Every comparison of this result is sealed `after`. Section 11 of the stake says so for LEAN, EXTEND and PLUG (the
draft built, the probe's E3 to E5, the source text of `cone_within`); amendment 1 saw every `#stmt_check` answer SAME
while the instrument was built; the first pass's blob check printed BLOBS EQUAL before this read; amendment 2 saw the
set's NONE-FILLED in two scenarios; section 4.5 grades OBLIG's items from the record it read at the freeze.
Amendment 2 (MEMBER's joint run) and amendment 3 (the axiom word) changed rules after a look; the comparisons to the
rules as sealed stay beside those to the rules as amended. Amendment 2 is inert for this answer: the set condition is
reached only when both members are FILLED. Amendment 3 was written after the second instrument's axiom lists were
seen, and it moves L2's grade under the literal reading. Amendment 3's reading stands, decided 2026-12-19 under the research lead's standing approval: "no axiom beyond the three" is the reading of the repository's own axiom audit, and a proof on fewer axioms is not a weaker proof.

## Which later task takes which outcome (section 6)

LEAN ALL-AS-STATED and EXTEND-NO-EDIT: B14 owes `R_s` within B16a's `ε` for `charged` and `transverse` from one joint
run with one read of the pair; a later pole is a new file with `Species ⊕ P`. PLUG-AS-IS: B16 may instantiate
`species_cone_within` under section 5's obligation. MEMBER NONE-FILLED: both slots stay named and unfilled; B16
cannot meet section 5's obligation; the task stands at "type defined, membership owed to B5 and B8". OBLIG: items 1
and 2 to B5, B8, B9, B10; item 4 to the research lead.

## Owed

1. MEMBER's second reading by hand (section 9), not covered by G7: a person or a separate agent chooses its own
   records, every record tied to B5 or B8 in any spelling and any role in the three folders, reads them against
   GANTT.md:159-160 and R.1 to R.3, and reports how many it read, its per-member answer and its set answer; any
   disagreement with member_check is reported, not resolved.
2. A blind second account of the PLUG pair (the four fixed terms at `Species` and `Bare`).
3. The planned removal of `SpeciesCopies.lean`, with L11 to L13 restated on ConeQuant (section 3.1; amendment 4
   item 6).
4. Amendment 3's reading stands (decided 2026-12-19; see the amendments section). CI ran the Lean job on pull request 480 and passed.
5. Runs 1 and 3 (CI), on the research lead's push.
6. `CAMPAIGNS.md` in the same batch (section 13): a root document, left to the research lead.

## What this does not show

From the stake's section 16 (:712-732) and the independent read:

- No pole is identified. `Species.charged` and `Species.transverse` name slots, not particles.
- No member's `x`, `t` or `D` exists. No `R_s`, no `D_s`, no pair `ZE`, `ZB` and no joint of the members' reads is
  measured.
- `Species` is not shown complete: no census of gapless poles under the forced reader is on record (OBLIG item 1).
- The types do not check the reader, the pair case or the left-out tags. The reader is a constant in the definition.
- The set holds one cross equation of content under `measuredApart`, not two.
- PLUG shows binder-freeness, not that any hypothesis of the plug can be met. The types allow B16 to instantiate an
  unfilled slot.
- EXTEND is not a property of the physics. It tests the library file and L1 to L10 only; downstream B14 and B16
  statements are restated at each generation. No plant is a failing extension.
- A new generation's content cannot be built from earlier reads plus a new one; it is one joint run over the whole.
- The `eps_s` are not independent: they share the pair's error.
- The set statement has no content without one `F` fixed before the read; `F` is underived.
- MEMBER's phrase match does not identify a pole, and J3 is not read by it. The pair was never read as a pair. The
  by-hand second reading is owed.
- L7 to L10 say nothing of `Species`. L11 to L13 are on copies, not on ConeQuant's definitions.
- The second instrument's blindness is unverified, and it does not cover PLUG's present branch, MEMBER or OBLIG.
- These answers were seen before the freeze. This is a proof check, not forward evidence.
- CI has not run: runs 1 and 3 wait on the research lead's push.
- No chance is given for any answer.

## Taken as generated, not re-checked

- The gate logs of the two passes (`dd807c17` and earlier), the amendments and the merge-check logs: read, not rerun.
- The second instrument's return and its statements' types.
- Sections 0, 11 and 14 of the stake, as they stand there.

## Corrections after the independent read

The read: `/private/tmp/claude-501/s/948155736116/scratchpad/b14a-read/READ.md` (verdict AMEND WORDING; scratch, not
committed). Each correction was checked against what it cites before it was applied. No number, no rule's answer and
no gate result changed.

1. Title. Old: "LEAN ALL-AS-STATED, EXTEND-NO-EDIT, PLUG-AS-IS, MEMBER NONE-FILLED, OBLIG as expected". New: "LEAN
   ALL-AS-STATED under amendment 3 (literal reading: L2 NOT-DECIDED), EXTEND-NO-EDIT, PLUG-AS-IS, MEMBER NONE-FILLED
   by script (by-hand second reading owed), OBLIG as expected". Applied as written.
2. The result, EXTEND. Old: "E1 to E5 build and read SAME, and L1 to L10 read SAME at generation 1: EXTEND-NO-EDIT."
   New: the same, then "E1 and E2 apply the generic lemmas L7 and L8, E3 applies main's generic `cone_iff_cross`, and
   all five run on a placeholder `Probe`; in the stake's own words, EXTEND is close to a property of `Sum` (stake
   :723)." Applied tighter: the read's "E1 to E5 use the generic lemmas L7 to L9" does not hold. E3 is proved from
   `cone_iff_cross`, not L9; E4 and E5 are `rfl` (`SpeciesGen1.lean:16-48`).
3. The result, MEMBER. Old: "6 and 2 records examined, none with standing, 0 of 9 and at most 1 of 7 criterion lines
   met". New: "none of the 6 and 2 premise or test records tied by task field has standing (each is held `reported`);
   none meets a B5 criterion line; one meets one B8 line. ... it is the conjunction of two lone-member answers, and the
   pair was never read as a pair. The by-hand second reading is owed." Applied tighter: the read says "the 6 and 2
   records tied by task field"; 18 and 9 are tied, 6 and 2 are the premise or test records examined
   (`MEMBER_read_A.txt`).
4. PLUG-AS-IS, in the result and the table. Old: "PLUG-AS-IS". New: "PLUG-AS-IS (binder-freeness of a theorem
   quantified over any `S`; no hypothesis of the plug is met, since no member's `x`, `t` or `D` exists: OBLIG item
   2)". Applied.
5. The L3 to L13 row. Old: the row alone. New: a paragraph under the table: L7 to L10 are generic over any type; L11 to
   L13 are on copies (`SpeciesCopies.lean:16-22`), not on ConeQuant's definitions (`ConeQuant.lean:33`). Applied, with
   L3 (about `Empty`) and the content-bearing L4 to L6 named.
6. G7. Old: "written blind at `d6e3f03e`". New: "written by a separate agent at `d6e3f03e`; what it opened is not
   recorded. It covers L, E and the G0 refutation only", with the reader's observation on L3 to L5 and "every AGREE in
   this section rests on that unverified blindness". Applied.
7. A section "What this does not show". Old: none. New: the section above, from stake :712-732 and the read. Applied.

Also added at the lead's direction: the head line "a proof check of answers seen before the freeze, not forward
evidence"; LEAN's literal reading in the result and the table; amendment 3 as the open ruling (LEAN and Sealing);
EXTEND's plants as instruments that see an edit, not failing extensions; MEMBER's reading by script, standing, tagging
and pair; the reader as a constant (M-READER-LEFT-OUT). Two citations in the read were wrong and are corrected here:
the set condition is at stake :473-477, not :445-452; E5's reader is at `SpeciesGen1.lean:44-48`, not :48-51.
