#!/usr/bin/env python3
"""Exact replacements for the pending root-document text. Usage: apply.py <rest|ladder|price> <worktree>."""
import sys

WHICH, ROOT = sys.argv[1], sys.argv[2]


def swap(path, pairs):
    p = f"{ROOT}/{path}"
    s = open(p, encoding="utf-8").read()
    for old, new in pairs:
        n = s.count(old)
        if n != 1:
            raise SystemExit(f"{path}: {n} matches for: {old[:90]!r}")
        s = s.replace(old, new)
    open(p, "w", encoding="utf-8").write(s)
    print(f"{path}: {len(pairs)} replacements, each matched once")


REST_GANTT = [
    # the lanes' table: what starts independently
    ("| Kernel | 8 | A4a, A5, A1, A2, A3 |", "| Kernel | 8 | A1, A2, A3 |"),
    ("| Microscopic foundations | 6 | A9a | A9a → A9b", "| Microscopic foundations | 6 | A14 | A9a → A9b"),
    ("| One-price mechanism | 5 | B1 (land), F3a (G6) |", "| One-price mechanism | 5 | B1 (land), F3b |"),
    ("| Charged spectrum | 4 | B17a's current derivation from A14 |",
     "| Charged spectrum | 4 | B17a's convention document |"),
    ("| Gauge dynamics and cone | 9 | B16a, B14a, B15a's units |", "| Gauge dynamics and cone | 9 | — |"),
    # what can start
    ("""**Startable now**, computed from the Requires columns below with no M4 task met: A4a (the depth `1e-6` asks), A5 (a pair-depth bound that builds no omitted layer),
A1, A2, A3, A9a (statistics and the local state), F3a (G6 in Lean), B14a (`S` from the identified poles), B16a (the quantitative cone theorem),
F8's CONTACT-EQUIV-1 and F9's REPLAY-M4-0; under way, B1 (the landing) and F10a. B15a's signal bound waits on A14; its units need nothing first.""",
     """**Startable now**, computed from the Requires columns below: A14 (the ruled rule on the certified many-walker kernel, brief 52), A1, A2, A3,
F3b (the repeated contact that turns the walk), B17a's convention document, F8's CONTACT-EQUIV-1 and F9's REPLAY-M4-0; under way, B1 (the
landing) and F10a."""),
    # where M4 stands
    ("""**Where M4 stands.** Of M4's tasks, read against the record with B1b and B4a as rows of their own: none met, 5 part done
(B1, B2, B3, B4a, F10), 1 planned, not run (B1b), 13 not started and 18 blocked. The table's longest chain runs
A9a → A9b → A10 → A14 → A11 → A6 → A13a → B7b → B8 → B12b → B13 → B14 → B16, and 32 of M4's other 52 parts sit behind A9a.""",
     """**Where M4 stands.** Of M4's tasks, read against the record with B1b and B4a as rows of their own: 1 decided (A10), 1 next (A14),
14 part done (A4, A5, A9, B1, B2, B3, B4a, B7, B14, B15, B16, B17, F3, F10), 1 planned, not run (B1b), 6 not started and 14 blocked.
The longest chain left runs A14 → A11 → A6 → A13a → B7b → B8 → B12b → B13 → B14 → B16, and 29 of M4's other 52 parts sit behind A14."""),
    # A4a
    ("**Not started:** no record computes `d*`. It waits on nothing. |",
     "**Read with A5** (OMITTED-BOUND, 2026-12-19, `conformance/unify/A5_OMITTED_BOUND_RESULTS.md`): `d*` is 15 at L = 12, 17 at L = 18 and "
     "17 at L = 24, where the binomial chance of more than `d` neighbours in the 216-site window falls under the bar, at the trivial cap "
     "of 2. Whether layer `d*` fits the arena is A4's. Owed: run 3 of 3. |"),
    # A5
    ("**Not started:** no stake or run. The rank bound on record is for the uniform tagged source, not the pair-transfer layers, and its "
     "cost grows with depth. Next: a stake with its planted under-bound; it waits on nothing. |",
     "**Proved and run** (OMITTED-BOUND, 2026-12-19, under amendment 3, `lean/CIRISHolon/A5OmittedBound.lean`, "
     "`conformance/unify/A5_OMITTED_BOUND_RESULTS.md`): every staked statement is proved; the closed-form count K2 stands at or above every "
     "enumerated `h_d`, and no held-out box breaks it. The bound meets `1e-6` at depths 15, 17 and 17 for L = 12, 18 and 24, and it shows "
     "no decay of omitted history from depth 4 on. Owed: run 3 of 3. |"),
    # A4
    ("**Blocked** on A1–A3, A4a and A5. At depth one", "**Blocked** on A1–A3. At depth one"),
    # A9a
    ("**Not started:** no Lean file or stake fixes the statistics or the modes. It waits on nothing. |",
     "**Read** (LOCAL-STATE-2, 2026-12-19, `conformance/unify/A9A_LOCAL_STATE_RESULTS.md`): all 31 statements are proved in "
     "`lean/CIRISHolon/LocalState.lean`; a kept reader is needed, whether each walker holds one or each site does, and the record of three "
     "on a cell is not fixed by its pairs'. A mode is a place, a word and a spin: walkers that are alike share their reader "
     "(`CrewReader.two_alike_iff_as_one`), so its bit is in no walker's mode. The largest occupancy in the signed kind is two of one word "
     "on a site (`CrewReader.most_two_of_a_word`) and six of one charge word with three copies (`most_six_of_a_charge_word`). |"),
    # A10
    ("**Open**, on the pairs' reading of the meeting rule (`conformance/unify/A9B_RULING_2027-01-01.md`); the copy-or-charge question is "
     "undecided. With all three copies equal the zero sits at `k_y = π/288`, and RCA-GAUGE-CONE-1's G-GC2 was missed. |",
     "**Decided: it does neither** (`lean/CIRISHolon/CrewSectors.lean`), on the ruling that a meeting is a read "
     "(`conformance/unify/A9B_RULING_2027-01-01.md`), at every number of walkers and in every field on the links. Each walker's word, "
     "charge and copy are kept, and the crew's charge with them. What else on the words commutes is given exactly (`commutant_iff`). The "
     "copies as a label stand by where the strengths are blind to them (`copies_stand_by`); as classes of sites two walkers of two classes "
     "never meet (`two_classes_never_meet`), and what commutes there is what keeps the pattern of who shares a copy "
     "(`onCopies_gated_iff`). In waves on the classes a meeting hands the wave number across with the pair's total kept (`agree_eq`). The "
     "kinds have projectors that the walk keeps (`walk_kindPart`). From beat to beat walkers that are alike stay alike with one reader "
     "between them, at every number, and two with a fresh reader each do not (`CrewReader.as_one_keeps`, `two_alike_iff_as_one`). The "
     "six-component field's encounter moves a lone walker from copy to copy (`six_moves_copy`), so its zero at `k_y = π/288`, and G-GC2's "
     "miss, are that operator's and not the rule's. |"),
    # A14
    ("the contact tier, the RRA1 return algebra, the effective-cone operator, the six-component field and the collective kernel. "
     "**Blocked** on A9b and A10. The kernel equals `U(k)` to `1.414e-14` on 16 plane waves, one operator only, and there is no one kernel "
     "to pin: `kernel.wasm` differs between main and the landing branches, and six pins files name none of them. Next after A10: one landed "
     "kernel whose digest the pins name. |",
     "the contact tier, the RRA1 return algebra, the effective-cone operator and the collective kernel. **Next.** The rule is written, in "
     "Lean, at every number of walkers (`CrewSectors.theWalk`: the hops, each walker's read, the pairs' meeting), and its sectors are A10's. "
     "With one reader between the walkers, what it leaves of them is the mean of two walks with no reader (`CrewReader.as_one_mean`). The "
     "certified many-walker kernel carries it with no byte changed, by the tables its host writes (`engine/kernel/briefs/CREW.md`): 1,124 "
     "committed rows of ENCOUNTER-1 and ENCOUNTER-2 come back inside their bars. The contact that the contact tier, RRA1, the effective-cone "
     "operator and the collective kernel hold is this meeting at one strength where exchanging the walkers keeps the state and at another "
     "where it turns the sign (`CrewContact.contact_walk_two`, `contact_walk_kind`), and no one strength serves both (`no_one_strength`). The "
     "six-component field is no sector of it (`CrewSectors.six_moves_copy`). Owed: the meeting's strength and its charge dependence (A9b), "
     "whether walkers of two words share a reader, brief 52's host with its referee, gate and pins, its tables as the rule in Lean, and the "
     "four operators' reads at the ruled table. |"),
    # A11
    ("**Blocked** on A9b, A10 and A14; every read so far is on the product state, and the kernel does not evolve the interacting state. |",
     "**Proved in Lean** (`lean/CIRISHolon/CrewRest.lean`): with the reader read off and made fresh at every beat, the beat is the even "
     "mixture of two reversible walks, the even state of each kind rests in every field, and its transverse response is zero. **Blocked** on "
     "A14 and on the research lead's ruling of where the reader goes at the beat's end for the state at rest. Next, after both: the state, "
     "its vacuum density and its two responses on A14's operator. |"),
    # F3
    ("**Not started:** neither part is on record, and campaign 148 lists none. Against: pair tests leave the occupancy-three term open, so "
     "F3b's contact is not unique on the present kernel. Next: F3a in Lean on a machine with Lean; it waits on nothing. |",
     "**F3a is proved** (CONTACT-TURN, 2026-12-19, `lean/CIRISHolon/ContactTurn.lean`, "
     "`conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md`): a contact is the turn of the drive `m` exactly when it lands the thing in the "
     "frame's fibre of `m k`. On the 32-grid a contact at one place, or only where a pair meets, applied once, is the turn of no drive: "
     "from every mode it reaches every mode but at most one. **F3b is not started:** the repeated contact on the kept reader. The "
     "term at three is the pairs' (`conformance/unify/A9B_RULING_2027-01-01.md`). Next: F3b on A14's kernel. |"),
    # B7a
    ("**Blocked** on A9, A10 and A14; `LinkRead.lean` holds only that a pure gauge leaves the read's turn unchanged. Next once A14 holds: "
     "B7a in Lean, contact included. |",
     "**Proved on the rule**, at every number of walkers, for every table of strengths and of whole-number charges, on the torus of every "
     "side: the walk with the meeting passes the local transformation (`CrewMeet.crew_gauge`) and commutes with the Gauss constraint "
     "(`CrewMeet.crew_commutes`). Owed: that A14's kernel is this rule. |"),
    # B14a
    ("**Not started:** no Lean definition of `S`; with no pole identified, a definition now ranges over hypotheses. Next: a type indexed by "
     "B5's and B8's pole certificates; it waits on nothing. |",
     "**Read** (SPECIES, 2026-12-19, under amendment 3, `lean/CIRISHolon/Species.lean`, `conformance/unify/B14A_SPECIES_RESULTS.md`): `S` "
     "is defined, its 13 staked statements build, and a later pole joins it with no edit. Both members, B5's charged pole and B8's "
     "transverse pole, read OWED. Owed: the second reading of MEMBER by hand. |"),
    # B15a
    ("**Not started.** The signal bound waits on A14; the units need nothing first. Only the free walk's `Tower.never_faster_than_one` is on "
     "main. |",
     "**Both proved in Lean.** One cell a frame is two half-cells a frame, three cells a beat and six half-cells a beat "
     "(`Paid0.signal_bound_units`). On the ruled meeting rule, at every number of walkers, for every table of angles, strengths and charges, "
     "in every field on the links and whatever the readers start each beat as, what is read in a region after any run of beats is one "
     "reading of the state before it, in the region widened by the hops (`CrewSignal.reaches_run`): nothing done farther away is felt, one "
     "cell a frame along every axis (`CrewSignal.record_no_signal`). Owed: that A14's kernel is this rule. |"),
    # B16a
    ("**Not started:** written nowhere. `cone_iff_cross` takes `cyc` and `refl` as exact, which the record finds broken on the walks read, "
     "so B16 goes through B16a's `δ`. It waits on nothing. |",
     "**Proved** (CONE-WITHIN, 2026-12-19, `ConeQuant.cone_within` in `lean/CIRISHolon/ConeQuant.lean`, "
     "`conformance/unify/B16A_CONE_WITHIN_RESULTS.md`), with all 35 staked declarations; a second instrument found no violation in 24,000,000 "
     "draws. `cone_iff_cross` takes `cyc` and `refl` as exact, which the record finds broken on the walks read, so B16 goes through B16a's "
     "`δ`. |"),
    # B17a
    ("**Not started; needs A9, A10 and A14.** No current, source or continuity check is on record, and the charge search's "
     "size-and-uniqueness rule on its path was missed. Next once A14 holds: the derivation and the convention document, the continuity check "
     "staked first. |",
     "**Part done: the current is proved in Lean** (`lean/CIRISHolon/CrewCurrent.lean`), at every number of walkers that meet, for every "
     "table of angles, strengths and charges, in every field on the links. It is the walk's derivative in a link's angle "
     "(`current_is_response`) and nothing else is (`current_unique`). It keeps the charge at every site over a walk and over a beat, "
     "whatever the readers start as (`local_law`, `beat_local_law`), and it counts the words' own charges (`whole_is_words`, `taken_mean`, "
     "`record_local_law`). No source `B_w`, convention document or continuity run is on record, and the charge search's size-and-uniqueness "
     "rule on its path was missed. Next: the convention document; the source on A11's state; the continuity run on A14's kernel, staked "
     "first. |"),
]

REST_CLAUDE = [
    ("I, all L on paper; Lean census at L=32. |",
     "I, all L in Lean (PeriodsEveryL.lean, PeriodsCount.lean); the census at L=32 is a run. |"),
    ("Lean 4.14.0 with the pinned Mathlib is installed on this Mac through elan (`export PATH=$HOME/.elan/bin:$PATH`). Check one file",
     "Lean 4.37.1 with Mathlib pinned at its tag `v4.37.1` (`lean/lean-toolchain`, `lean/lakefile.toml`, `lean/lake-manifest.json`). elan "
     "fetches the toolchain at the first call (`export PATH=$HOME/.elan/bin:$PATH`), and `lake exe cache get`, run once from `lean/`, "
     "fetches Mathlib's built files. Check one file"),
]

REST_CAMPAIGNS = [
    ("  `claude/a9b-encounter2`. Owed: the meeting's strength and its charge dependence; a density; a run that reads the rule\n"
     "  against a measured value.\n",
     "  `claude/a9b-encounter2`. Proved on the rule at every number of walkers since (branch `claude/a11-rest`): what it keeps\n"
     "  (`CrewSectors.lean`), one reader for walkers that are alike (`CrewReader.lean`), no signal faster than one cell a frame\n"
     "  (`CrewSignal.lean`), what charge it carries through each link (`CrewCurrent.lean`) and what rests on its beat\n"
     "  (`CrewRest.lean`). The record's contact is this meeting at one strength a kind (`CrewContact.lean`), and the certified\n"
     "  many-walker kernel carries the rule by its tables (`engine/kernel/briefs/CREW.md`). Owed: the meeting's strength and its charge dependence; a density; a run that reads the rule\n"
     "  against a measured value.\n"),
]

CONE = "For quantum walks the strict cone is standard; a targeted search is owed.\n"
REST_PRIOR = [
    (CONE, CONE
     + "- **No signal outruns the walk at any number of walkers, with the reads, the meetings and a shared reader in** "
       "(`lean/CIRISHolon/CrewSignal.lean`). CLOSE RELATIVES: B. Schumacher and R. F. Werner, arXiv:quant-ph/0405174, and P. Arrighi, "
       "V. Nesme and R. Werner, arXiv:0711.3975 (reversible steps that bring nothing from far, and that they are made of local ones); "
       "D. Beckman, D. Gottesman, M. A. Nielsen and J. Preskill, arXiv:quant-ph/0102043 (steps two parties make with something shared and no "
       "word passed carry no signal); L. Piroli and J. I. Cirac, arXiv:2007.15371 (steps that carry no signal and still tie far places); Lieb "
       "and Robinson (1972), in the entry above. Ours: the bound for the crew's beat, its reader read off, from the walk's own hops, in Lean. "
       "Read in abstract; the full texts UNREAD.\n"
       "- **The charge current of any number of walkers that meet, as the walk's own derivative in a link's angle** "
       "(`lean/CIRISHolon/CrewCurrent.lean`). CONVERGENT FINDINGS on one walker: P. Arnault and F. Debbasch, Phys. Rev. A 93, 052301 (2016), "
       "arXiv:1508.00038 (exact local phases on the lattice and a current that is kept); P. Arnault and C. Cedzich, New J. Phys. 24, 123031 "
       "(2022), arXiv:2208.14997 (that current from the walk's action). CLOSE RELATIVE: A. Foligno, P. Calabrese and B. Bertini, PRX Quantum 6, "
       "010324 (2025), arXiv:2407.21786 (circuits that keep a charge). The derivative in a link's phase is the standard definition of a lattice "
       "current. Ours: the current of the whole crew and of the beat with its readers read off, exact, in Lean. Read in abstract; the full "
       "texts UNREAD.\n"
       "- **Walkers that are alike share one reader** (`lean/CIRISHolon/CrewReader.lean`). CONVERGENT FINDINGS: nothing that treats particles "
       "alike takes them out of their kind, A. M. L. Messiah and O. W. Greenberg, Phys. Rev. 136, B248 (1964); one bath shared by several parts "
       "against a bath for each, G. M. Palma, K.-A. Suominen and A. K. Ekert, arXiv:quant-ph/9702001, and P. Zanardi and M. Rasetti, "
       "arXiv:quant-ph/9705044. Ours: on the record's beat two alike walkers stay alike from every start exactly when their readers start as "
       "one, in Lean. Read in abstract; the full texts UNREAD.\n"
       "- **What rests on the beat when its reader is made fresh, and that it answers no push** (`lean/CIRISHolon/CrewRest.lean`). CONVERGENT "
       "FINDINGS: what rests under a mixture of reversible steps is what passes every step in it, A. Arias, A. Gheondea and S. Gudder, "
       "J. Math. Phys. 43, 5872 (2002), and D. W. Kribs, arXiv:math/0309390; mixtures of reversible steps that keep the even state, "
       "L. J. Landau and R. F. Streater (1993). Ours: the crew's even state of each kind rests in every field on the links and its response is "
       "zero, in Lean. Landau and Streater read in a search summary, the others in abstract; the full texts UNREAD.\n"
       "- **The record's contact is the ruled meeting, at one strength where exchanging the walkers keeps the state and another where it turns "
       "the sign** (`lean/CIRISHolon/CrewContact.lean`). CONVERGENT FINDINGS: the exchange of two spins as an operator, P. A. M. Dirac (1929); "
       "products of contact terms read in another order, M. Fierz (1937); one price for two on a site, J. Hubbard (1963). CLOSE RELATIVES: two "
       "walkers with a turn where they share a site, A. Ahlbrecht et al., New J. Phys. 14, 073050 (2012), arXiv:1105.1051; a walk of fermions "
       "with an on-site turn, C. Destri and H. J. de Vega (1987), and A. Bisio et al., Phys. Rev. A 97, 032132 (2018), arXiv:1711.03920. Ours: "
       "the two contacts as one along the record's whole beat, at every number of walkers of one kind and in every field on the links, in "
       "Lean. Ahlbrecht and Bisio read in search summaries; the full texts UNREAD.\n"),
    ("The walk supplies the gate from its own read. |",
     "The walk supplies the gate from its own read. The density is proved in Lean (`lean/CIRISHolon/Reach.lean`) through a rank theorem by the "
     "anonymous author of `constantterm/gln`, used under the Apache License 2.0 (`lean/vendor/gln/README.md`). |"),
]

LADDER_GANTT = [
    ("Locate λ* on each compounded form, F3 and F5, by a ladder below λ = 1, staked before any line, with strengths chosen so `d` changes "
     "sign. **Planned, not run:** a draft stake (`0d72c8e4`, local) sets the F5 brackets and the F3 rungs, written with HAND-8's `d(1)` and "
     "read 1's line C seen; no rung is read. Against: nine of its numbers are underived and left to the research lead, and the unruled bars "
     "proposal finds the F3 rungs and the 0.99 rung steer the outcome. Next: the research lead's ruling, then the stake frozen alone; it also "
     "waits on B1 on main. |",
     "Locate λ* on each compounded form, F3 and F5, by a ladder below λ = 1, staked before any line. **F3 is read and needs no ladder:** the "
     "slope of `d` holds it at `-0.0597278` or under at every strength, so light's price is under the electron's and F3 has no strength of one "
     "price (`conformance/unify/DERIVED_BARS.md` section 8, `conformance/unify/hand_ladder1_runs/slope/`). **F5 is planned, not run:** no zero "
     "stands above its last closing, `0.9736`, and four are forced below it; every bar of the draft stake (`HAND_LADDER1_STAKE.md`) is "
     "derived, and no rung is read. Next: one adversarial review, the research lead's freeze, and B1 on main. |"),
    ("and the derived bar `6.367e-5` is a proposal, unruled, its Lean file unchecked. Next: that file checked on a machine with Lean and the "
     "proposal ruled. |",
     "and the derived bar `6.367e-5` is adopted (the research lead, 2026-12-30), its Lean file in the library (`DerivedBars.lean`). Next: "
     "B4a's decision. |"),
]

PRICE_CAMPAIGNS = [
    ("  there, the queue pushing after each cell: W10_18, C12 and C15 are run, the two split cells follow them, C18\n"
     "  and C21 are left, and its read waits on those two. Plant P5's second clause",
     "  there, the queue pushing after each cell: W10_18, C12 and C15 are run, and the two split cells, which the stake\n"
     "  reports and no branch reads; C18 and C21 are left, and its read waits on those two. Plant P5's second clause"),
]

if WHICH == "rest":
    swap("GANTT.md", REST_GANTT)
    swap("CLAUDE.md", REST_CLAUDE)
    swap("CAMPAIGNS.md", REST_CAMPAIGNS)
    swap("PRIOR_ART.md", REST_PRIOR)
elif WHICH == "ladder":
    swap("GANTT.md", LADDER_GANTT)
elif WHICH == "price":
    swap("CAMPAIGNS.md", PRICE_CAMPAIGNS)
else:
    raise SystemExit("rest, ladder or price")
