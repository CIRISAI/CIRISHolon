"""Study records for A9a draft 2, mend 1 (step 4), the stake at local commit 3599a31c.

The ids carry the sub-prefix 'mend1' so that draft 2's 33 records (70ca3e02) stay as they were.
Usage: python3 make_records_mend1.py <records folder>
"""
import json, os, sys

OUT = sys.argv[1]
C = "3599a31ccae02b3145374af391e8c5d73dfe9205"
ONT_C = "a9833062a24d63c0e628207e46405d8863cf708c"
P = "found.a9a.local_state_2.mend1"
AUTH = "CIRISHolon forward study, Claude Opus 5.5"
REPO = "CIRISAI/CIRISHolon"
STAKE = "conformance/unify/A9A_LOCAL_STATE_STAKE_2.md"
LEAN = "lean/CIRISHolon/LocalStateDraft.lean"
UNREV = ("Written 2026-12-19 from draft 2, mend 1 (step 4) of the stake LOCAL-STATE-2 at commit 3599a31c (local, not "
         "pushed, not frozen), which no person has reviewed.")
LEANW = ("The Lean draft is not imported by lean/CIRISHolon.lean, so CI's Lean job and Audit/AxiomAudit.lean do not "
         "see it. It elaborated on this machine with lake env lean CIRISHolon/LocalStateDraft.lean (Lean 4.14.0, the "
         "pinned Mathlib): exit 0, 0 errors, 19 sorry, all on statements the stake lists as owed; print_axioms.sh shows "
         "only standard axioms on 43 of 63 declarations and sorryAx on 20 (the 19 owed plus sector_closed_of_relabel).")
TAG = "Taken as generated, not re-checked."

recs = []


def place(path, at, how, role="source", commit=C, repo=REPO):
    return {"role": role, "ref": {"place": {"repo": repo, "commit": commit, "path": path, "at": at}}, "how": how}


def rec(role, rid, how):
    return {"role": role, "ref": {"record": rid}, "how": how}


g_stake = lambda at: place(STAKE, at, "read in this step; the commit is local, not pushed")
g_lean = lambda at: place(LEAN, at, "elaborated here with lake env lean; not imported by the root; not in CI",
                          role="proof")


def held_source_needed(grounds):
    return not any(g["role"] == "source" for g in grounds)


def stmt(sid, kind, says, about_what, about_name, when, grounds, strength=None, native=None):
    r = {"spec": "ciris/study/0", "type": "statement", "id": f"{P}.{sid}", "author": AUTH, "held": "reported",
         "kind": kind, "field": "nature", "found": "2026-12-19", "says": says,
         "about": {"what": about_what, "name": about_name}, "when": when}
    if strength:
        r["strength"] = strength
    if held_source_needed(grounds):
        grounds = grounds + [g_stake("section 3 (statements) and section 12 (what is stood on)")]
    r["grounds"] = grounds
    if native:
        r["native"] = native
    recs.append(r)


def use_own(sid, role, why):
    recs.append({"spec": "ciris/study/0", "type": "use", "id": f"{P}.{sid}.use.a9a", "author": AUTH,
                 "statement": {"record": f"{P}.{sid}"}, "task": "A9a", "method": {"missing": "no signed method yet"},
                 "role": role, "why": why})


def use_prior(rid, role, why):
    recs.append({"spec": "ciris/study/0", "type": "use", "id": f"{P}.use.a9a.{rid}", "author": AUTH,
                 "statement": {"record": rid}, "task": "A9a", "method": {"missing": "no signed method yet"},
                 "role": role, "why": why})


# ---------------------------------------------------------------- question
stmt("question", "question",
     "GANTT A9a, draft 2 mend 1: with the local state of a cell fixed as the state of the SET of occupants WITH its "
     "reader, on one retained view R (the set's modes with the reader traced out), is the kept reader needed (does R "
     "stop closing frame to frame when the reader is kept, against a fresh reader and a control with no reader), what "
     "does the reader hold on states of the set, and what does each open choice give A9b?",
     "model", "the local state space of a cell of the walk, with its reader, in Lean",
     "Asked 2026-12-19 after three readers said 'fix first' on draft 2 (b07610b1): the reader was in the type but not "
     "in the statements that decide closure. A9a heads the critical chain to M4 (A9a, A9b, A10, A14, A11) under "
     "Study's study holon-unify; A9b can only write 'two walkers meet' on a state whose kept history is shown to "
     "matter. A derivation and Lean statements, not a kernel read. " + UNREV,
     [g_stake("WHY THIS WORK, the stake block, section 1, section 15"),
      place("GANTT.md", "line 126, row A9a; line 127, row A9b", "the task row"),
      rec("rests_on", "found.a9a.local_state.choice.redraft",
          "draft 1's refusal and its owed list; the author's summary. " + TAG)],
     strength="open", native={"id": "GANTT A9a", "label": "draft 2 mend 1, written, not frozen"})
use_own("question", "background", "The question of A9a's second draft as mended at step 4.")

# ---------------------------------------------------------------- definition
stmt("thing", "definition",
     "The thing studied is the index of a cell's state: N occupants (N fixed), each with a mode (fine site, spin, "
     "word; the copy is the site modulo 3 and is not carried), and a reader placed per walker (Fin N -> M x Bool) or "
     "per site ((Fin N -> M) x (V -> Bool)); amplitudes sit on the labelled index with the sector projectors. The "
     "beat is three frames, each a travel e_k x id_Bool and then a read (readOne, the dilation for A^3 = A). One "
     "retained view R (traceW / traceS) is shared by four descriptions: kept per walker (keptW), kept per site "
     "(keptS), fresh as its own channel (freshBeatW / freshBeatS), and the theta = 0 control.",
     "model", "LOCAL-STATE-2 mend 1: CellIdx, Carried, SiteReaders, readOne, frameW, beat, traceW, traceS, keptW, "
     "keptS, freshBeatW, freshBeatS",
     UNREV + " Edges: N is fixed (the sum over occupancies is A9b's); per-site content and reader statements are at "
     "one fine site; multi-word table rows are the jointCount formula, not sizes of a typed space. " + LEANW,
     [g_stake("section 2, section 3"),
      g_lean("lines 74-131 (IndexRule, Sign, ReaderPlace, Mode, Carried, SiteReaders, SetIdx, CellIdx); "
             "lines 617-661 (readOne, frameRead, frameW, beat, attach0, traceW, keptW, freshBeatW); "
             "lines 731-781 (siteReadOne, siteFrameRead, siteBeatMat, traceS, keptS, freshBeatS)")],
     native={"id": "A9A_LOCAL_STATE_STAKE_2.md section 2", "label": "mend 1, not reviewed"})
use_own("thing", "premise", "The object A9a's second draft defines, with the reader in the statements that decide "
        "closure.")

# ---------------------------------------------------------------- choices
CH = [
    ("choice.retained_view",
     "The plan reads the reader question on one retained view R, the set's modes with the reader traced out "
     "(traceW per walker, traceS per site), shared by four descriptions: kept per walker, kept per site, fresh as its "
     "own channel, and the theta = 0 control; the closure tested is whether R closes frame to frame.",
     "LOCAL-STATE-2 mend 1: the one retained view R",
     UNREV + " freshBeatW / freshBeatS are divisible frame to frame by definition, so their closure is not tested. "
     "freshBeatW is built in the Kraus form; that it is the same channel as Antiparticle.dilatedRead_eq_kraus is "
     "taken as generated, not re-checked. " + LEANW,
     [g_stake("section 2, section 3, section 15"), g_lean("traceW (line 649), keptW (653), freshBeatW (661), "
                                                         "traceS (772), keptS (776), freshBeatS (781)")]),
    ("choice.reader_placements",
     "The plan keeps two placements of the reader as a listed choice, per walker (each occupant carries a bit, "
     "Fin N -> M x Bool) and per site (one bit at each fine site shared by its occupants, (Fin N -> M) x (V -> Bool)); "
     "no proof here forces either, and which one is the walk's is not claimed.",
     "LOCAL-STATE-2 mend 1: where the reader is",
     UNREV + " " + LEANW,
     [g_stake("section 2, section 14"), g_lean("Carried (line 96), SiteReaders (101), card_carried_perWalker (145), "
                                              "card_siteReaders_perSite (153)")]),
    ("choice.reader_rule",
     "The plan's READER rule reads four statements, walker_kept_not_divisible and site_kept_not_divisible (N = 1, 2, "
     "3; A diagonal +-1; theta = pi/12; no travel; N + 1 <= card M with both eigenvalues present) with "
     "walker_noread_divisible and site_noread_divisible as controls that must come out equal, each as PROVED, "
     "REFUTED or NOT DECIDED, into exclusive branches NOT-READ, NOT-DECIDED, CONTROL-BROKEN, KEPT-NEEDED-BOTH, "
     "KEPT-NEEDED-WALKER-ONLY, KEPT-NEEDED-SITE-ONLY, KEPT-NOT-NEEDED; forecast KEPT-NEEDED-BOTH.",
     "LOCAL-STATE-2 mend 1: rule READER",
     UNREV + " The forecast at N = 1 is ReadStack's kept/fresh arithmetic on R (kept_three_thirds, "
     "fresh_three_thirds; taken as generated, not re-checked); at N = 2, 3 it is on paper only. theta = pi/12 is "
     "ReadStack's regime, put in by hand there; the non-degeneracy hypothesis N + 1 <= card M is underived. The "
     "research lead rules no chances on this lane. All four statements are owed (sorry) in the draft.",
     [g_stake("the stake block, rule READER; section 3 OWED"),
      g_lean("walker_kept_not_divisible (line 693), walker_noread_divisible (703), site_kept_not_divisible (790), "
             "site_noread_divisible (801)")]),
    ("choice.content_rule",
     "The plan's CONTENT rule reads walker_sector_record (on sector states the per-walker coherence is erased iff "
     "the eigenvalue multisets differ) and site_sector_record (factor cos(3 theta (sum a.f - sum a.g)), any theta, "
     "one fine site) into branches NOT-READ, NOT-DECIDED, CONTENT-REFUTED, CONTENT-DIFFERS; forecast "
     "CONTENT-DIFFERS ((+,+) against (-,-) at N = 2 erased per walker, kept with factor -1 per site at pi/12).",
     "LOCAL-STATE-2 mend 1: rule CONTENT",
     UNREV + " Forecast on paper. Both statements are owed (sorry) in the draft. The research lead rules no chances "
     "on this lane.",
     [g_stake("the stake block, rule CONTENT"),
      g_lean("walker_sector_record (line 712), site_sector_record (810)")]),
    ("choice.occ3_rule",
     "The plan's OCC3 rule reads the N = 3 one-word rows of the joint table (table_fine, table_walk, table_readingB) "
     "once under Q1 reading (a) and once under reading (b), as zero / non-zero across reader, cell and index rule, "
     "into exclusive branches in order; expected under (a) OCC3-SPLIT-BOTH and under (b) OCC3-SPLIT-BY-CELL-ONLY.",
     "LOCAL-STATE-2 mend 1: rule OCC3",
     UNREV + " Both expected answers were SEEN (proved by decide before staking), so OCC3 is not a prediction. Q1 "
     "(which modes pauli_cap's d ranges over) waits for the research lead.",
     [g_stake("the stake block, rule OCC3; section 5; section 6 Q1"),
      g_lean("table_readingB (line 245), table_fine (252), table_walk (295)")]),
    ("choice.sign_structural",
     "The plan stops treating the exchange sign as a rule: since every operator that commutes with relabelling "
     "closes both sectors (sector_closed_of_relabel) and the record's permutation travel imprints no exchange phase "
     "(active_exchange_eq_swap), SIGN is reported as structural (open on R1..R3), not tested.",
     "LOCAL-STATE-2 mend 1: SIGN reported structural",
     UNREV + " sector_closed_of_relabel rests on the owed sectorProj_idem. The search is scoped to passive "
     "relabelling and the permutation travel; R4 on ContactEndToEnd.Ports, a phase on the travel and the 2 pi turn "
     "were not searched. " + LEANW,
     [g_stake("section 4, section 15"),
      g_lean("sector_closed_of_relabel (line 558), active_exchange_eq_swap (597)")]),
    ("choice.encounter_forms",
     "The plan stakes the encounter in two forms: the record's pair-additive form with one s for every occupant "
     "(pairEnc) and a two-body form pairEncW, each with a labelled variant staked to fail commuting with relabelling "
     "(labelCharge_not_relabel, labelPair_not_relabel).",
     "LOCAL-STATE-2 mend 1: requirement R3 and its forms",
     UNREV + " One s for every occupant is a choice the record does not make (ContactDensity.pairs; taken as "
     "generated, not re-checked). pairEnc_relabel, pairEncW_relabel and the two labelled failures are owed.",
     [g_stake("section 4, class R"),
      g_lean("pairEnc (line 831), pairEncW (839), pairEncLab (843), pairEnc_relabel (847), pairEncW_relabel (852), "
             "labelCharge_not_relabel (857), labelPair_not_relabel (864)")]),
    ("choice.owed_statements",
     "The plan stakes 19 statements with sorry in the draft, to be proved after the freeze into LocalState.lean "
     "imported by the root, among them sectorProj_idem, sectorProj_relabel, sector_rank_plus, sector_rank_minus, "
     "sectorProj_ne_one, frameRead_relabel, labelRead_not_relabel, beat_sector_closed, siteBeat_sector_closed, the "
     "four READER statements, the two CONTENT statements and the R3 relabelling statements.",
     "LOCAL-STATE-2 mend 1: the owed statements",
     UNREV + " beat_sector_closed and siteBeat_sector_closed hold by symmetry with the reader deleted; they are "
     "labelled structural and used for no branch. " + LEANW,
     [g_stake("section 3, OWED"), g_lean("the declarations with sorry, lines 546-864")]),
    ("choice.instrument",
     "The plan's instrument is Lean 4.14.0 with the pinned Mathlib, lake env lean on the frozen LocalState.lean from "
     "lean/, with axioms printed by conformance/unify/a9a_local_state/print_axioms.sh and then AxiomAudit once the "
     "file is imported; every rule comparison is EXACT (PROVED / REFUTED / NOT DECIDED on Lean statements, table "
     "entries by decide).",
     "LOCAL-STATE-2 mend 1: the instrument",
     UNREV + " On the draft: exit 0, 0 errors, 19 sorry, 6.24 s to 142.8 s wall over six runs; log at "
     "/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/found.a9a.local_state_2/stake3/elab_mend1.out "
     "(scratch, not kept). lake build is not run (the repo's CLAUDE.md).",
     [g_stake("the stake block, instrument; section 7 G1, G2"),
      place("conformance/unify/a9a_local_state/print_axioms.sh", "whole file", "the axiom printer for P-G2")]),
    ("choice.second_instrument",
     "The plan's second instrument is conformance/unify/a9a_local_state/enumerate.mjs (owed): Node with BigInt exact "
     "rationals, written by an agent given only section 8 (definitions in words, no counts, no Lean), computing "
     "symmetrizer and antisymmetrizer ranks and the reading (b) index by Gaussian elimination, commutators of the "
     "per-walker and per-site reads with relabelling, P T (1 - P), and R after the kept beat, the fresh channel and "
     "theta = 0, at the rational turns (4/5, 3/5) and (12/13, 5/13), on a box of one word at 1 and 3 sites and "
     "multi-word at 1 site, largest side 1,728.",
     "LOCAL-STATE-2 mend 1: the second instrument",
     UNREV + " Not written. A pilot timing at side 1,728 is a precondition of the freeze. Its rational turns are not "
     "pi/12.",
     [g_stake("section 7 G5, section 8")]),
    ("choice.gates",
     "The plan gates the read on G1-local (frozen file, 0 errors, 0 sorry; plant: the draft's 19 sorry), G1-CI "
     "(confirming only, needs the research lead's push), G2 axioms (plant: sorryAx on 20 of 63 in the draft), G3 "
     "plants each convicted by a negation theorem or #guard_msgs (P-A, P-B, P-C, P-D, P-J, P-P passing; P-E, P-F, "
     "P-F2, P-G, P-H, P-H2 owed), G4 sigcheck.mjs on statements and 44 definition bodies (plants P-K, P-L, P-Q), G5 "
     "the second instrument in exact agreement (plant P-M, the sign dropped), G6 the whole table with both Q1 "
     "columns and a reader axis that changes an entry (plant P-N).",
     "LOCAL-STATE-2 mend 1: gates",
     UNREV + " sigcheck.mjs and enumerate.mjs do not exist yet. The passing plants elaborated here.",
     [g_stake("section 7"),
      g_lean("plant_A_convicted (line 877), plant_B_convicted (880), plant_C_convicted (885), plant_D_convicted "
             "(889), plant_P_convicted (927)")]),
    ("choice.runs",
     "The plan plans 3 runs, varying the instrument: run 1 lake env lean here (G1-local); run 2 CI full=true on a "
     "pushed commit (G1-CI, confirming, the research lead's word); run 3 the second instrument in three orders "
     "(forward, reversed, a second Node major).",
     "LOCAL-STATE-2 mend 1: runs",
     UNREV + " If the push is withheld the read says 'CI not run'. Not timed beyond the draft's elaboration.",
     [g_stake("section 9")]),
]
for sid, says, name, when, grounds in CH:
    stmt(sid, "choice", says, "method", name, when, grounds)
    use_own(sid, "premise", "A choice of mend 1 that no proof forces; " + name.split(": ", 1)[1] + ".")

# ---------------------------------------------------------------- proofs (draft, unchecked)
DRAFT = "The theorem is in an unchecked draft. " + UNREV + " " + LEANW
PR = [
    ("proof.joint_table_b",
     "On the joint table, by decide: at N = 3, one word, exclusion, the fine cell gives 0 with no reader, 0 per site "
     "and 4 per walker, the walk's cell of three sites 20, 160 and 220 (table_fine, table_walk); under Q1 reading "
     "(b) per walker the fine cell gives 4, 4, 0 at N = 1, 2, 3 and the walk's cell 160 (table_readingB); the "
     "one-word entries equal Fintype.card of the typed index (card_cell_oneWord, card_cellNone_oneWord, "
     "card_exclMode_oneWord).",
     "LocalStateDraft.table_fine, table_walk, table_readingB, card_cell_oneWord, card_cellNone_oneWord, "
     "card_exclMode_oneWord",
     " Counts on chosen spaces: two spins, one fine site or three; multi-word rows are the jointCount formula only. "
     "Seen before staking, so OCC3's answers are not predictions.",
     [g_lean("card_cell_oneWord (line 200), card_cellNone_oneWord (214), card_exclMode_oneWord (238), "
             "table_readingB (245), table_fine (252), table_walk (295)"), g_stake("section 5")]),
    ("proof.comm_sector",
     "An operator on the labelled amplitudes that commutes with every relabelling commutes with both sector "
     "projectors (comm_sectorProj).",
     "LocalStateDraft.comm_sectorProj", " Proved with standard axioms only.",
     [g_lean("comm_sectorProj (line 536)")]),
    ("proof.sector_closed_of_relabel",
     "Every operator that commutes with every relabelling leaves both sectors closed, P T (1 - P) = 0 for either "
     "sign (sector_closed_of_relabel), so a requirement of that form selects no sign.",
     "LocalStateDraft.sector_closed_of_relabel",
     " Proved from comm_sectorProj and closed_of_comm, resting on the owed sectorProj_idem (stated with sorry); "
     "print_axioms shows sorryAx on it.",
     [g_lean("sector_closed_of_relabel (line 558), closed_of_comm (531), sectorProj_idem (546, sorry)")]),
    ("proof.active_exchange",
     "The record's free step as a permutation of modes that carries two occupants into each other's modes moves the "
     "labelled amplitude exactly as the passive relabelling swap 0 1 does, entry for entry, with factor +1 "
     "(active_exchange_eq_swap): the permutation travel imprints no exchange phase.",
     "LocalStateDraft.active_exchange_eq_swap",
     " N = 2. That the record's step carries no phase (StraightLine.Step1, Drive.shiftFn) is taken as generated, "
     "not re-checked.",
     [g_lean("active_exchange_eq_swap (line 597), liftMat (587)")]),
    ("proof.site_pairs_blind",
     "At one fine site, over a beat of three frames at pi/12, the per-site records of (+,+) and (-,-) overlap by -1 "
     "while those of (+,+,+) and (-,-,-) overlap by 0: the pair records are blind to the global flip and the triple "
     "sees it (site_pairs_blind_triple_sees).",
     "LocalStateDraft.site_pairs_blind_triple_sees",
     " The analogue on the per-site record of CIRISOntology Core/Third.lean pairwise_blind_to_parity / "
     "third_sees_parity (checked to exist). Rests on site_N2 and site_overlap.",
     [g_lean("site_pairs_blind_triple_sees (line 482), site_N2 (449), site_overlap (371)")]),
    ("proof.walker_pairs_see",
     "The count k of + eigenvalues among three occupants is fixed by the pair marginal (the counts of ordered label "
     "pairs with (+,+), one +, and (-,-)): the map is injective on k = 0..3 (walker_pairs_see).",
     "LocalStateDraft.walker_pairs_see",
     " Arithmetic by decide. It bears on the reader only through walker_sector_record, which is owed (sorry): per "
     "walker, the triple holds nothing the pairs do not.",
     [g_lean("walker_pairs_see (line 495), walker_sector_record (712, sorry)")]),
    ("proof.fresh_beat_n",
     "(3 sqrt 3 / 8)^N is not 0 for every N (fresh_beat_N).",
     "LocalStateDraft.fresh_beat_N",
     " Arithmetic only, from ReadStack.fresh_three_thirds; not a statement about the cell or N occupants.",
     [g_lean("fresh_beat_N (line 504)")]),
]
for sid, says, name, extra, grounds in PR:
    stmt(sid, "proof", says, "model", name, DRAFT + extra, grounds, strength="proved",
         native={"id": "LocalStateDraft.lean", "label": "elaborated here, not in CI, unreviewed"})
    use_own(sid, "premise" if sid in ("proof.joint_table_b", "proof.sector_closed_of_relabel",
                                      "proof.active_exchange", "proof.comm_sector") else "background",
            "A theorem of the draft that the mend stands on: " + name + ".")

# ---------------------------------------------------------------- proofs (checked tree, no store record yet)
CHK = ("In the checked tree (imported by lean/CIRISHolon.lean), built on this machine; present at 3599a31c. " + TAG)
PC = [
    ("proof.readstack_turn_fresh",
     "A kept reader adds its turns, turnBy theta a (record theta' a) = record (theta + theta') a for a^2 = 1 "
     "(ReadStack.turn_step), and fresh readers multiply their overlaps, overlap2 = overlap(u1,v1) overlap(u2,v2) "
     "(ReadStack.fresh_two).",
     "ReadStack.turn_step, ReadStack.fresh_two",
     " One reader bit, one walker eigenvalue; product reader states only for fresh_two.",
     [place("lean/CIRISHolon/ReadStack.lean", "line 37 turn_step, line 66 fresh_two", "built here; " + TAG,
            role="proof")]),
    ("proof.readwidth_overlap",
     "The overlap of the reader records of eigenvalues +1 and -1 at turn theta is cos 2 theta "
     "(ReadWidth.record_overlap).",
     "ReadWidth.record_overlap", " One bit, one walker eigenvalue.",
     [place("lean/CIRISHolon/ReadWidth.lean", "line 35 record_overlap", "built here; " + TAG, role="proof")]),
    ("proof.six_pulses",
     "The PAIR_B schedule has six pulses (RelationalEndToEnd.six_pulse_geometry), the factor table_pair_ports uses.",
     "RelationalEndToEnd.six_pulse_geometry",
     " Counted; table_pair_ports is not a theorem on ContactEndToEnd.Ports (R4 owed).",
     [place("lean/CIRISHolon/RelationalEndToEnd.lean", "line 32 six_pulse_geometry", "built here; " + TAG,
            role="proof")]),
]
for sid, says, name, extra, grounds in PC:
    stmt(sid, "proof", says, "model", name, CHK + extra, grounds, strength="proved")
    use_own(sid, "premise", "A checked-tree theorem the draft's proved part is built on: " + name + ".")

stmt("proof.third_parity", "proof",
     "On three bits, the pairwise correlation of the parity is 0 (pairwise_blind_to_parity) while the total sees it, "
     "S_total parity = log 2 (third_sees_parity).",
     "model", "CIRISOntology Core/Third.lean pairwise_blind_to_parity, third_sees_parity",
     "In the CIRISOntology repository, checked to exist at a9833062; not built in this step. " + TAG +
     " Cited as the template site_pairs_blind_triple_sees follows; not on the stake's witness line because the "
     "audit resolves witnesses only in CIRISHolon.",
     [place("CIRISOntology/Core/Third.lean", "line 157 pairwise_blind_to_parity, line 164 third_sees_parity",
            "checked to exist; " + TAG, role="proof", commit=ONT_C, repo="CIRISAI/CIRISOntology")],
     strength="proved")
use_own("proof.third_parity", "background", "The template the per-site pairs-blind statement is the analogue of.")

# ---------------------------------------------------------------- uses of prior Study records
PRI = [
    ("found.a9a.local_state.choice.redraft", "premise", "Draft 1's refusal and owed list, the binding list draft 2 and its mend answer. " + TAG),
    ("found.a9a.local_state.choice.reader_types", "lesson", "Draft 1's PUnit reader, the fault (M-READER-LEFT-OUT) the mend removes by putting the reader in the closure statements."),
    ("found.a9a.local_state.choice.gates", "lesson", "Draft 1's reader axis varied nothing (M-JOINT-NOT-MEASURED); the mend's G6 requires the reader axis to change an entry."),
    ("found.a9a.local_state.choice.rule_reader", "lesson", "Draft 1's reader rule could not fail (M-LONE-READ-FOR-A-JOINT); the mend's READER rule has a control that must come out equal."),
    ("found.a9a.local_state.choice.config_types", "premise", "Draft 1's three index types, reused as the index part with the sign and the reader added."),
    ("found.a9a.local_state.choice.copy_not_a_mode", "premise", "The copy is the site modulo 3 and is not carried in the mode."),
    ("found.a9a.local_state.choice.bars_exact", "limit", "Every staked quantity is exact; counts hold on the stated spaces only."),
    ("found.a9a.local_state.choice.u1_pauli_modes", "limit", "U1 and its quantifier wait for the research lead (Q1, Q2); U1 stays a use, not a requirement."),
    ("found.a9a.local_state.proof.collective_contact", "premise", "The pair-additive encounter R3 builds on; labelled, one word charge, selects no statistics."),
    ("found.a9a.local_state.proof.triple_invisible", "limit", "Pair tests are blind to occupancy three; it does not show the term present or absent."),
    ("found.a9a.local_state.proof.pauli_cap", "limit", "Occupation in [0,1] is a hypothesis, so pauli_cap forces no statistics; U1 is put as Q1."),
    ("found.a9a.local_state.proof.fresh_reader_kraus", "background", "The Kraus form freshBeatW is built in; same channel taken as generated, not re-checked."),
    ("found.a9a.local_state.proof.meeting_pair", "background", "The only checked joint type holding a pair with its partner; a template, two parties on one axis."),
    ("found.a9a.local_state.proof.reader_walks_span", "background", "A^2 = P form of the read; readOne covers A^2 = 1 and A^2 = P (A^3 = A). " + TAG),
    ("steelman.l45.copies_mod_three", "premise", "The three copies are translations modulo three, so the copy is a class of sites, not a mode field. " + TAG),
    ("steelman.l50.closure_iff", "premise", "The closure condition P T (1 - P) = 0 the READER rule and closed_of_comm use; vacuous at P = 1. " + TAG),
    ("steelman.l75.thirds_whole_kept_reader", "premise", "ReadStack.kept_three_thirds and fresh_three_thirds give the N = 1 forecast of READER on R (kept 0, fresh 3 sqrt3/8). " + TAG),
    ("steelman.l55.contacts_24_amplitudes", "limit", "port_count's 24 is the reader-free pair entry; U2 stays a use (Q2), not a requirement."),
    ("steelman.l83.finite_density_owed", "test", "What A9a's state space must make possible for A9b's finite-density reads; A9a cannot turn it green."),
    ("found.a9a.local_state_2.question", "background", "Draft 2's question, which this mend continues."),
    ("found.a9a.local_state_2.proof.joint_table", "background", "Draft 2's joint table; the mend adds the Q1 reading (b) column."),
    ("found.a9a.local_state_2.proof.walker_records", "background", "Draft 2's walker_N1..N3, now labelled controls only, not the reader theorem on R."),
    ("found.a9a.local_state_2.proof.site_reader_sum", "background", "Draft 2's site_N2, site_N3, now labelled controls only; site_pairs_blind_triple_sees rests on site_N2."),
    ("conformance.unify.rca_collective1.s1_2", "limit", "The orbit-sum fold is a quotient on a symmetric product state, not a choice of statistics; no sealed plan."),
    ("conformance.unify.rca_collective1.s1", "lesson", "Omitting tag exchange lost 8.338: the exchange content cannot be dropped from the state. Kernel changed since. " + TAG),
    ("conformance.unify.rca_collective1.s0", "background", "The symmetric-spectator calculation matched the labelled one; no plan sealed, kernel changed."),
    ("conformance.unify.rca_n_walker.s4", "background", "Labelled tier through occupancy five under an assumed pair-sum; kernel changed."),
    ("conformance.unify.rca_n_walker.s1_3", "background", "Triple collision against the Cartesian exponential of the same pair-sum; self-consistency only."),
    ("conformance.unify.rca_cluster.s2_4", "background", "Three-walker connected part under the assumed pair-sum, not a measured three-body term."),
    ("conformance.unify.rca_contact_tier.s0", "background", "Two distinguishable walkers only; reader-free pair space."),
    ("conformance.unify.rca_contact_tier.s4_3", "limit", "The pair API is a two-particle restriction, not a finite-density state."),
    ("conformance.unify.rca_kernel_bridges.s1", "limit", "The encounter kernel's linear loop does not evolve the interacting state; no kernel runs this space."),
    ("conformance.unify.relational_return_algebra1.s2", "background", "Two-walker PAIR_A read; sibling gates disputed, prereg audit refuses the file."),
    ("conformance.unify.relational_return_algebra1.s2_2", "background", "Two-walker PAIR_B read; numbers not found in a kept file, gates disputed."),
    ("conformance.unify.relational_return_algebra1.s3_3", "limit", "The relational return's limit is argued without a scaling fit."),
    ("conformance.unify.effective_cone1.s6_2", "lesson", "A read taken under an amendment made after a look (M-BAR-FROM-THE-READ); the mend's bars are exact and fixed before."),
    ("conformance.gravity.closure4.s0", "lesson", "A triple-sensitivity control must be able to fail; the mend's P-H2 requires the active-reader control to come out unequal."),
    ("credits.2026_12.none_integrable_occ3", "background", "No integrability or exact solution at occupancy three was found; a narrow search."),
    ("conformance.unify.word_cost.s7", "limit", "No operator in the record mixes momentum corners, so the word stays open (WORD-OPEN, A10's question)."),
    ("conformance.unify.rca_gauge_cone1.s0_2", "background", "Equal-copy sector only; G-GC2 missed."),
]
for rid, role, why in PRI:
    use_prior(rid, role, why)

os.makedirs(OUT, exist_ok=True)
for r in recs:
    with open(os.path.join(OUT, r["id"] + ".json"), "w") as f:
        json.dump(r, f, indent=1, ensure_ascii=False)
        f.write("\n")
print(len(recs))
