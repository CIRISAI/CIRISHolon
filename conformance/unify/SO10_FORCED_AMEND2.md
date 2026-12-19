# SO10-FORCED-1 amendment 2: G5's plant, the instrument's own file, and what its author may carry

Committed alone (this file and the addendum sheet it names, nothing else). Stake: `conformance/unify/SO10_FORCED_STAKE.md`,
frozen at `7c4b7330d43687e7a51b32f2f1f8db4d73230e8e`; its text is not edited, and neither is amendment 1
(`SO10_FORCED_AMEND1.md`) nor the sealed sheet `so10_forced_runs/SECOND_SPEC.md` (sha256 `b917ef27...c4fd9`). Written
2026-12-19 by the CIRISHolon forward study (Claude), during the run, after G5's run 3 was red. No person has reviewed
this amendment.

This amendment fixes three faults of gate G5. It changes no Lean statement, proof or definition, no rule, no answer, no
bar, no expected value, no integer G5 compares, and no other gate (G1-local, G1-CI, G2, G3 under amendment 1, G4, G6)
or plant. No rule has been read.

## What was seen when this was written

Everything below is sealed `after`. Logs in `conformance/unify/so10_forced_runs/logs/`, commits `39d91344` (the
instrument as delivered) and `d59f53f3` (G5 run 3).

- The second instrument `second.mjs` (sha256 `674bd230...`), written by a separate author from a copy of the brief that
  the session lead placed at `scratchpad/so10-second/BRIEF.md`, outside the forward study's scratch folders, because the
  sheet forbids those. The author read `SECOND_SPEC.md` at the stake's pin.
- G5 run 3 (`G5_gate.log`): forward and reversed outputs byte-identical (the author's runs and the gate's). All 41
  comparisons against Lean's and the stake's exact values HOLD (`G5_gate_compare.log`), among them: 2 AFC readings,
  `fA` and `cA`; 1,602 anomaly-free readings; 1 generation reading; 2 chiral readings with `Σ Y = Σ Y^3 = 0`; code plants
  12 and 0; plant2's census carried by 3 readings, none AFC; BE 1, 6, 2 and BN 1, 18, 2; each of the 96 maps and of 1,000
  random maps (seed 20261219) with 1 generation reading and 2 AFC readings, the two parity completions; 6 of 96 maps
  matching `readQ6` per state and 6 per orbit; 322,560 affine maps, 21,504 in the parity class, 6 matching per state and
  6 per orbit, the axis orders, all in the parity class.
- P-G5 as staked (`--plant drop-parity`) changes 2 output lines: the plant's echo and `group_basis_size` 16 to 32. The
  comparator passes on the plant output (41 of 41): NOT CONVICTED (`PG5_plant_compare.log`).
- `opened.log`: 6 of 8 lines are `conformance/unify/so10_forced_runs/second.mjs`, read by itself at run (3 at the
  author's runs, 3 at the gate's). The comparator, applying the sheet's list literally, marks them forbidden.
- The author's return says its harness loaded `CLAUDE.md` into its context at start; the author did not open it and
  says it used nothing from it. `CLAUDE.md` is on the sheet's list and holds two integers this stake stakes ("Of 65,536
  ways to set that bit, the walk's is the only one that gives a generation", and "6 of 96"). `opened.log` does not show it.
- So it is already seen that every staked integer agrees, and that the new plant below will move the AFC count if a new
  instrument computes AFC as anomaly-free and chiral (the delivered instrument's 1,602 anomaly-free readings, Lean's
  `count_af`). That is why the plant is fixed here before any rerun, and why the new instrument is written by a new
  author who has seen none of this.

## Fault 1: the staked plant is zero in the sector it names

The stake (section 7, G5): "Plant P-G5: the instrument with the parity rule dropped (all 32 words), nonzero in the AFC
count. The plant fails if G5 passes with it." The sheet defines the AFC count without the parity rule: "A reading gives
each of the 16 states (in order) a fifth bit. There are `2^16` readings. A reading's sixteen words are the base words
with those fifth bits", and "Outputs, over the `2^16` readings of the base words: 1. the number of AFC readings". ALLOWED
enters only the reachable plant's `F`, the all-or-none test of the prefix maps, and the group part. Lean's
`count_af_chiral` (`cnt isAFC sts Acc.zero`) does not read `Allowed` either. So dropping the parity rule is zero in the AFC
count on both instruments' definitions: the stake's "nonzero in" claim does not hold, and the plant cannot convict. This
is a gap in the stake's plant (M-PLANT-SECTOR), not a disagreement about a staked value.

Amended plant. **P-G5 is the instrument with the chirality test dropped** (`--plant drop-chirality`: CHIRAL taken as
true for every list of words, wherever CHIRAL enters), nonzero in the AFC count: the 1,600 anomaly-free readings that are
not chiral (the AFC count becomes the anomaly-free count, 1,602 against 2, Lean's `count_af` against `count_af_chiral`;
the same sector as G3's PD4 on the Lean side). It also moves the rule classes' AFC counts (BE 2 to 6, BN 2 to 18). The
plant FAILS (convicts nothing) if G5's comparison passes on its output, that is if every gating comparison HOLDS. The
sheet's `drop-parity` plant is retired; its run 3 output stays in the record and gates nothing.

## Fault 2: the sheet's list forbids the instrument's own file

The sheet forbids "every other file in `conformance/unify/` except this one"; the stake places the instrument at
`so10_forced_runs/second.mjs`, and the sheet asks `opened.log` to hold "every file it reads when run". So an instrument that
reads itself, as the brief asked ("it should read none but itself"), is red by the letter whatever it computes.

Amended reading. The files the author writes in `so10_forced_runs/` by the brief's names (`second.mjs`, `opened.log`,
`second_forward.tsv`, `second_reversed.tsv`, `second_plant.tsv`, `second_run.log`) and the addendum
`so10_forced_runs/SECOND_SPEC_AMEND2.md` are not forbidden reads. Every other path of the sheet's list stays forbidden.
The comparator (`g5check.mjs`) is updated after this commit to exempt exactly these seven paths, and to run P-G5 with
`--plant drop-chirality`; its expected values are not touched.

## Fault 3: what the author carries in its context is not in opened.log

The stake: G5's instrument is "Written by an agent that gets only `SECOND_SPEC.md` ..., and none of the paths it lists as
forbidden"; the red trigger it names is a forbidden path in `opened.log`, which lists files opened. A harness that loads
a file into an agent's context at start opens it for the agent, and the log did not show it. The delivered author got
`CLAUDE.md` that way.

Amended reading.

1. The instrument is written afresh by a NEW separate author, who has not seen the delivered instrument, its outputs, its
   author's return, this amendment, the stake or any log. The delivered instrument (`674bd230...`, commit `39d91344`) and
   its outputs stay in the record, reported, and gate nothing.
2. The new author's session starts with a working directory outside the repository, so that no file of the repository is
   loaded at start. `opened.log` holds, after the brief's line, every file its harness put into its context at start that
   the author can name, each marked `# loaded by harness`. A path of the sheet's list there is a red G5, exactly as in
   `opened.log`'s other lines.
3. The new author gets `SECOND_SPEC.md` (unchanged, still sealed at `b917ef27...c4fd9`) and the addendum
   `so10_forced_runs/SECOND_SPEC_AMEND2.md` (committed with this amendment; definitions only: the working directory, the
   self-read exemption, the plant `drop-chirality`, the three runs), and a brief placed outside the forward study's scratch
   folders. It does not list any folder under `conformance/unify/`.
4. Whether the delivered instrument could stand instead, its author having carried `CLAUDE.md`, is a ruling on a blind
   stake and is the research lead's alone (question Q5 below). Until that ruling, items 1 to 3 hold.

## The gate after this amendment

G5 is green when: no path of the sheet's list, less the seven exempted, is in `opened.log` (opened or loaded by harness);
the forward and reversed outputs are byte-identical; every gating comparison of `g5check.mjs` HOLDS (EXACT, the same 41
comparisons and the per-map and axis-order checks); and P-G5 (`drop-chirality`) is convicted, at least 1 gating
comparison DIFFERS on its output (the AFC count 2 must not hold). Each part is EXACT.

## Questions for the research lead (added; not decided here)

- **Q5.** May the delivered second instrument (`674bd230...`), whose author's harness loaded `CLAUDE.md` (two staked
  integers in it) and which computes every count by enumeration, stand as G5's instrument once fault 1 and fault 2 are
  fixed, instead of a new author's? Until ruled, a new author writes it.

## What this amendment does not change

Every Lean file; the stake's text; amendment 1; `SECOND_SPEC.md`; G1-local, G1-CI, G2, G3, G4, G6 and their plants; every
expected value G5 compares; every rule (INPUT, AFC, PREFIX, PARCLASS, MAP, SUMS, TARGET, PLANTS, CLASS, GROUP), every
answer and every bar. The rules G5 gates stay NOT-READ until G5 is green; section 7's "A red gate means no rule is read"
stands.

## Audit form (to bring this file to `Audit/prereg_audit.py`; no content beyond the text above)

witness: `CIRISHolon.SO10ForcedDraft.count_af_chiral` (the AFC count P-G5 must move; fault 1)
witness: `CIRISHolon.SO10ForcedDraft.count_af` (the anomaly-free count the new plant gives; fault 1)
witness: `CIRISHolon.SO10ForcedDraft.af_chiral_iff` (the AFC readings G5 compares; unchanged)

misfits: M-PLANT-SECTOR, M-PLANT-OBS, M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS, M-PROVENANCE-OVERREACH,
M-INSTRUMENT-NOT-THE-STATEMENT, M-PARITY-PROTECT, M-HOMOG.
- M-PLANT-SECTOR: the staked plant was zero in the sector it named (the parity rule does not enter the AFC count); the new
  plant acts in it, the 1,600 non-chiral anomaly-free readings.
- M-PLANT-OBS: the new plant is the PD4 sector, seen on both the Lean side (G3) and the delivered instrument (1,602).
- M-CONTROL-CANNOT-FAIL: the plant fails when every gating comparison holds on its output; that outcome is named.
- M-VACUOUS-SUCCESS: the comparator counts its checks (41, plus 96 and 1,000 per-map checks and the axis-order check) and
  reports each; a pass on 0 checks is not a pass.
- M-PROVENANCE-OVERREACH: contacted by "sha256". Each pin names the file it hashed, nothing more.
- M-INSTRUMENT-NOT-THE-STATEMENT: G5 compares the instrument's outputs with Lean's statements by name and place, one line each.
- M-PARITY-PROTECT: contacted by "parity" as a word of the stake's definitions (the parity rule, the parity class); no
  protected sector is read here.
- M-HOMOG: contacted by "local" as a word of the gate's name (G1-local); no grid is read here.

plants: P-G5, the second instrument with CHIRAL taken as true (`--plant drop-chirality`), carrier the instrument's AFC
count over the 65,536 readings of the base words, nonzero in the sector of the 1,600 anomaly-free readings that are not
chiral (and the rule classes' AFC counts, BE and BN); it fails (convicts nothing) when every gating comparison of
`g5check.mjs` holds on its output. All other plants unchanged from the stake's section 7 and amendment 1.
