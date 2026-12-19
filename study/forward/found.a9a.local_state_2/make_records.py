import json, os, sys
OUT = sys.argv[1]
C = "77a0d760bec96c78f2d22fc1a318586aef2a2db7"
P = "found.a9a.local_state_2"
AUTH = "CIRISHolon forward study, Claude Fable 5.2"
REPO = "CIRISAI/CIRISHolon"
STAKE = "conformance/unify/A9A_LOCAL_STATE_STAKE_2.md"
LEAN = "lean/CIRISHolon/LocalStateDraft.lean"
UNREV = ("Written 2026-12-19 from draft 2 of the stake LOCAL-STATE-2 at commit 77a0d760 (local, not pushed, not frozen), "
         "which no person has reviewed.")
LEANW = ("The Lean draft is not imported by lean/CIRISHolon.lean, so CI's Lean job and Audit/AxiomAudit.lean do not see it; "
         "it elaborated on this machine with lake env lean CIRISHolon/LocalStateDraft.lean (Lean 4.14.0, the pinned Mathlib): "
         "exit 0, 0 errors, 11 sorry warnings, all on the theorems the stake lists as owed; #print axioms of the proved "
         "declarations gave propext, Classical.choice, Quot.sound only.")
def place(path, at, how, role="source", commit=C, repo=REPO):
    return {"role": role, "ref": {"place": {"repo": repo, "commit": commit, "path": path, "at": at}}, "how": how}
def rec(role, rid, how):
    return {"role": role, "ref": {"record": rid}, "how": how}
recs = []
def stmt(sid, kind, says, about_what, about_name, when, grounds, strength=None, native=None):
    r = {"spec": "ciris/study/0", "type": "statement", "id": f"{P}.{sid}", "author": AUTH, "held": "reported",
         "kind": kind, "field": "nature", "found": "2026-12-19", "says": says,
         "about": {"what": about_what, "name": about_name}, "when": when}
    if strength: r["strength"] = strength
    r["grounds"] = grounds
    if native: r["native"] = native
    recs.append(r)
def use(sid, role, why):
    recs.append({"spec": "ciris/study/0", "type": "use", "id": f"{P}.{sid}.use.a9a", "author": AUTH,
                 "statement": {"record": f"{P}.{sid}"}, "task": "A9a", "method": {"missing": "no signed method yet"},
                 "role": role, "why": why})
def link(lid, frm, rel, to, because):
    recs.append({"spec": "ciris/study/0", "type": "link", "id": f"{P}.{lid}", "author": AUTH,
                 "from": {"record": frm}, "relation": rel, "to": {"record": to}, "because": because})

g_stake = lambda at: place(STAKE, at, "read in this step; written by this study; the commit is local, not pushed")
g_lean = lambda at: place(LEAN, at, "elaborated here with lake env lean; not imported by the root; not in CI", role="proof")

stmt("question", "question",
     "GANTT A9a, second draft: with the local state of a cell fixed as the state of the SET of occupants WITH its reader, what state space does the record force, what stays open, and what does each open choice give A9b?",
     "model", "the local state space of a cell of the walk, with its reader, in Lean",
     "Asked 2026-12-19 of the worktree at 9402562e after draft 1 (658e11b1) was refused by three readers for repeating the relational misfits in its own types (found.a9a.local_state.choice.redraft). A9a heads the critical chain to M4 under Study's study holon-unify; A9b, A10, B7a and B17a wait on it. A derivation and a Lean definition, not a kernel read. Answered in part by draft 2, which no person has reviewed.",
     [g_stake("section 1 and the stake block"), place("GANTT.md", "line 126, row A9a; line 127, row A9b", "the task row", commit="9402562e50e76d23ccfbb6e783a64b135161ad54"),
      rec("rests_on", "found.a9a.local_state.choice.redraft", "the refusal of draft 1 and its owed list; the author's summary, taken as generated, not re-checked")],
     strength="open", native={"id": "GANTT A9a", "label": "draft 2 written, not frozen"})
use("question", "background", "The question of A9a's second draft.")

stmt("thing", "definition",
     "The thing studied is the index of a cell's state and its amplitudes: N occupants, each with a mode (fine site, spin, word; the copy is the site modulo 3 and not carried), and a kept reader IN the state, either one bit carried by each occupant and exchanged with it (perWalker, counted in N) or one bit at each fine site shared by its occupants (perSite); the outside fresh reader is not a placement in the state but the description the closure statements test. Lean: CellIdx rule r V sigma omega N with fields occ and sites.",
     "model", "LOCAL-STATE-2: CellIdx, Carried, SiteReaders, SetIdx",
     UNREV + " " + LEANW,
     [g_stake("section 2 and section 3"), g_lean("lines 60-131: IndexRule, Sign, ReaderPlace, Mode, Carried, SiteReaders, SetIdx, CellIdx")],
     native={"id": "A9A_LOCAL_STATE_STAKE_2.md section 2", "label": "draft 2, not reviewed"})
use("thing", "premise", "The object A9a's second draft defines.")

stmt("choice.reader_in_state", "choice",
     "The plan puts the reader in the state as a listed choice of two placements, perWalker (Carried .perWalker M = M x Bool, so N occupants carry 2^N reader values) and perSite (SiteReaders .perSite V = V -> Bool, 2^|V| values), and treats the outside fresh reader as a description refuted, not as a placement.",
     "method", "LOCAL-STATE-2: where the reader is",
     UNREV + " The two placements are both closed on paper; which the walk takes is not decided by this stake. " + LEANW,
     [g_stake("section 0 row 1, section 2"), g_lean("lines 84-92 (Carried, SiteReaders), theorems card_carried_perWalker and card_siteReaders_perSite")])
use("choice.reader_in_state", "premise", "A choice of draft 2 that answers row 1 of draft 1's refusal; no proof forces either placement.")

stmt("choice.index_sign_apart", "choice",
     "The plan renames draft 1's statistics to what an index decides (labelled, multiset, exclusion: no sign) and keeps the exchange sign (plus, minus) as an open parameter of the amplitudes on the labelled index; the link that the minus sector has the size of the exclusion index is staked as owed (sector_rank_minus).",
     "method", "LOCAL-STATE-2: index rule and sign kept apart",
     UNREV + " sector_rank_plus and sector_rank_minus are stated with sorry in the draft. " + LEANW,
     [g_stake("section 0 row 4, section 3 OWED"), g_lean("IndexRule, Sign, SetIdx, sectorProj, sector_rank_plus, sector_rank_minus")])
use("choice.index_sign_apart", "premise", "Answers row 4 of draft 1's refusal by renaming; the sign is left open.")

stmt("choice.requirements_can_fail", "choice",
     "The plan's walk requirements are three commutations with relabelling on the labelled amplitudes: R1 the lifted free step (proved, lift_relabel), R2 the beat's read with one A for every occupant (owed), R3 the pair-additive encounter (owed); R2 and R3 each carry a labelled variant staked to fail (a label-dependent A; a charge fixed to the label). None of the three selects a sign; the forecast is SIGN-OPEN.",
     "method", "LOCAL-STATE-2: requirements R1 to R3",
     UNREV + " The forecast was made on paper with the requirements in view. R4 (the pair's exchange on ContactEndToEnd.Ports is the spin swap at coincidence) is a reading, not staked. " + LEANW,
     [g_stake("section 4, class R"), g_lean("lift_relabel, frameRead_relabel, labelRead_not_relabel, pairEnc_relabel, labelCharge_not_relabel")])
use("choice.requirements_can_fail", "premise", "Answers row 4 of draft 1's refusal with requirements that have failing variants.")

stmt("proof.joint_table", "proof",
     "On the joint table jointCount (index rule x reader x words, spin of 2 values), the N = 3 one-word entries under exclusion are 0 with no reader in the state, 0 per site and 4 per walker at a fine cell of one site, and 20, 160 and 220 at the walk's cell of three sites; the one-word pair is 1, 2 and 6, and the six PAIR_B pulses times it give 6, 12 and 36 ports, against 24 for labelled with no reader. The one-word entries equal Fintype.card of CellIdx (card_cell_oneWord).",
     "model", "LocalStateDraft.table_fine, table_walk, table_pair_ports, card_cell_oneWord",
     UNREV + " " + LEANW + " Counts on chosen spaces: two spins, one fine site or three, all occupants inside the cell; for labelled the labels are assigned to words in a fixed order. Proved by decide; seen before any freeze, so the OCC3 answer is not a prediction.",
     [g_lean("theorems card_cell_oneWord (line 190), table_fine (200), table_walk, table_pair_ports"), g_stake("section 5")],
     strength="proved", native={"id": "LocalStateDraft.lean table_fine", "label": "elaborated here, not in CI"})
use("proof.joint_table", "test", "Answers row 3 of draft 1's refusal: one joint table whose reader axis changes the occupancy-3 entries.")

stmt("proof.site_reader_sum", "proof",
     "A reader kept at one fine site and read by each occupant there over a beat of 3 frames at pi/12 a frame turns by pi/4 times the sum of the occupants' eigenvalues of A (siteBeat_eq, site_overlap); so at N = 2 the records of (+,+) and (-,-) overlap by -1 and are not told apart, and at N = 3 those of (+,+,+) and (+,-,-) overlap by -1, while (+,+) against (+,-) and (+,+,+) against (+,+,-) overlap by 0 (site_N2, site_N3).",
     "model", "LocalStateDraft.site_N2, site_N3, siteBeat_eq",
     UNREV + " " + LEANW + " The occupants are taken in eigenstates of the walk's A with eigenvalues +-1, the reads applied in sequence on one reader bit started in |0>, the regime ReadStack's (pi/12 a frame, assigned there). Built from ReadStack.turn_step and ReadWidth.record, taken as generated, not re-checked.",
     [g_lean("theorems turnBy_record, overlap_record, siteBeat_eq, site_overlap, site_N2 (line 394), site_N3"),
      place("lean/CIRISHolon/ReadStack.lean", "theorem turn_step", "the lemma the proof rests on; built here; taken as generated, not re-checked", role="proof"), g_stake("section 3, PROVED, the N = 1, 2, 3 items")],
     strength="proved")
use("proof.site_reader_sum", "test", "The reader statement at N = 2, 3 for the per-site placement: its record is a joint of the occupants, not each one's bit.")

stmt("proof.walker_records", "proof",
     "With one kept reader carried by each occupant, over a beat of 3 frames at pi/12 a frame, any two different lists of eigenvalues of A (+-1) at N = 1, 2, 3 leave joint reader records of overlap 0 (walker_N1, walker_N2, walker_N3); a new reader each frame leaves (3 sqrt 3 / 8)^N, not 0 (fresh_beat_N).",
     "model", "LocalStateDraft.walker_N1, walker_N2, walker_N3, fresh_beat_N",
     UNREV + " " + LEANW + " Joint records of product states, overlaps multiplying (ReadStack.fresh_two and fresh_three here); walker_N1 restates ReadStack.kept_three_thirds on the cell's reader.",
     [g_lean("theorems walker_N1 (line 360), walker_N2, walker_N3, fresh_three, fresh_beat_N"), g_stake("section 3, PROVED, the N = 1, 2, 3 items")],
     strength="proved")
use("proof.walker_records", "test", "The reader statement at N = 1, 2, 3 for the per-walker placement and the outside fresh description.")

stmt("conclusion.u2_reader_free", "conclusion",
     "ContactEndToEnd.SpinPair := Fin 4 -> C, the space port_count's 24 counts, holds no reader: in the joint table its 4 is the entry of a two-occupant pair with no reader in the state (labelled, or two words under any index rule), and with the reader in the state the two-word pair at a fine cell holds 8 per site and 16 per walker.",
     "model", "the space of ContactEndToEnd.port_count, read against LOCAL-STATE-2",
     UNREV + " A reading of ContactEndToEnd.lean:12-16 (exists where named; taken as generated, not re-checked) against table_fine; whether SpinPair is meant with the reader traced out is put to the research lead as Q2.",
     [place("lean/CIRISHolon/ContactEndToEnd.lean", "lines 12-16, SpinPair and port_count", "read in this step; taken as generated, not re-checked", commit="9402562e50e76d23ccfbb6e783a64b135161ad54"),
      g_lean("table_fine, N = 2 rows")], strength="open")
use("conclusion.u2_reader_free", "limit", "The use U2 holds only on a pair space with the reader left out.")

stmt("question.u1_reading", "question",
     "For the research lead: are Ripples.pauli_cap's modes (0 <= d a <= 1 for every a) the carried modes of this cell's occupants with the per-walker reader bit, the modes without it, or not the occupants' modes at all?",
     "model", "Q1, the reading of U1",
     UNREV + " Written as a question, not decided. Under the first two readings U1 holds for exclusion and fails for multiset and labelled; under the first, two occupants of one spin and one word share a site when their readers differ.",
     [g_stake("section 6, Q1"), place("lean/CIRISHolon/Ripples.lean", "line 117, theorem pauli_cap", "hypotheses hd0, hd1; taken as generated, not re-checked", commit="9402562e50e76d23ccfbb6e783a64b135161ad54")],
     strength="open")
use("question.u1_reading", "limit", "Waits for the research lead; until ruled, U1 is not a requirement and pauli_cap forces no statistics.")

stmt("question.u_quantifier", "question",
     "For the research lead: is the quantifier U1 and U2 share 'some mode / some pair' or 'every mode / every pair'?",
     "model", "Q2, the quantifier of U1 and U2",
     UNREV + " Written as a question, not decided. Read 'every pair', U2's 4 spin-pair amplitudes is met only where the pair space holds no reader, so U2 and the reader in the state cannot both stand; read 'some pair', U2 selects nothing.",
     [g_stake("section 6, Q2")], strength="open")
use("question.u_quantifier", "limit", "Waits for the research lead.")

stmt("choice.gates", "choice",
     "The plan gates the read on six gates with planted faults: G1 build (the draft with 11 sorry must fail it), G2 axioms (sorryAx in the draft must show), G3 one false variant a block convicted two ways (P-A to P-D and three #guard_msgs blocks in the draft and passing; P-E to P-I owed), G4 a check of statements AND definition bodies against the frozen draft (plants: SiteReaders .perSite as Unit, Carried .perWalker as M), G5 a second instrument, G6 a whole joint table whose reader column must change an entry.",
     "method", "LOCAL-STATE-2: gates",
     UNREV + " sigcheck.mjs and enumerate.mjs do not exist yet; the plants in the draft elaborated here.",
     [g_stake("section 7"), g_lean("plant_A_convicted to plant_D_convicted and the three #guard_msgs blocks (lines 613, 622, 630)")])
use("choice.gates", "premise", "Answers row 8 of draft 1's refusal.")

stmt("choice.second_instrument", "choice",
     "The plan's second instrument is a Node enumerator with exact rationals, written by an agent that has not seen the Lean file: labelled amplitudes for N = 1, 2, 3 on the box with readers none, per site and per walker, symmetrizer and antisymmetrizer ranks by exact elimination, the per-walker read at rational turns with A = sigma_z and sigma_x, commutators with relabelling, P T (1 - P) for the sector and fresh projectors, per-site records; three controls expected exactly 0 beside three expected nonzero; plant: the exchange sign dropped.",
     "method", "LOCAL-STATE-2: the second instrument",
     UNREV + " Not written. Its rational turns are not pi/12; it checks the algebra, Lean's theorems the turn.",
     [g_stake("section 7 G5 and section 8")])
use("choice.second_instrument", "premise", "Answers row 8 of draft 1's refusal: the second instrument carries the sign and the reader's content.")

stmt("choice.owed_theorems", "choice",
     "The plan stakes eleven theorems stated with sorry in the draft, to be proved after the freeze: sectorProj_idem, sectorProj_relabel, sector_rank_plus, sector_rank_minus, sectorProj_ne_one, frameRead_relabel, labelRead_not_relabel, beat_sector_closed, fresh_not_closed, pairEnc_relabel, labelCharge_not_relabel.",
     "method", "LOCAL-STATE-2: the owed theorems",
     UNREV + " " + LEANW + " At N = 1 the sector projector is the identity, so the kept closure is not read there; the non-identity statement at N = 1 is fresh_not_closed.",
     [g_stake("section 3 OWED table"), g_lean("lines 440-600, the declarations with sorry")])
use("choice.owed_theorems", "premise", "What the draft does not yet prove.")

link("proof_site_reader_sum.qualifies.l75_thirds_whole_kept_reader", f"{P}.proof.site_reader_sum", "qualifies", "steelman.l75.thirds_whole_kept_reader",
     "The older record: \"Three thirds make the whole only on one kept reader\", one reader bit read against one walker. The newer record: a reader kept at one fine site and read by two occupants over the same beat leaves (+,+) and (-,-) with records of overlap -1, so the bit of each occupant is not whole; with one reader per occupant (walker_N2) it is. So the older statement holds per walker and does not carry over to a kept reader shared by a cell's occupants. The newer record is of an unreviewed draft, elaborated here outside CI; the older is taken as generated, not re-checked.")
link("proof_walker_records.supports.l75_thirds_whole_kept_reader", f"{P}.proof.walker_records", "supports", "steelman.l75.thirds_whole_kept_reader",
     "walker_N1 restates ReadStack.kept_three_thirds on the cell's per-walker reader, and walker_N2, walker_N3 extend it to two and three occupants each with its own kept reader. Unreviewed draft, elaborated here outside CI.")
link("conclusion_u2_reader_free.qualifies.l55_contacts_24_amplitudes", f"{P}.conclusion.u2_reader_free", "qualifies", "steelman.l55.contacts_24_amplitudes",
     "The older record: six two-body contacts of a beat reduce to 24 amplitudes. The newer record: 24 is the entry of the pair space with no reader in the state (labelled, or two words); with the reader in the state the same pulses give 48 per site or 96 per walker for two words, and 6, 12 or 36 for one word under exclusion. So 24 holds on a space that leaves the reader out. Unreviewed draft; the older taken as generated, not re-checked.")
link("redraft.led_to.question", "found.a9a.local_state.choice.redraft", "led_to", f"{P}.question",
     "Draft 1's refusal and its owed list are the brief of the second draft.")
link("reader_types.led_to.choice_reader_in_state", "found.a9a.local_state.choice.reader_types", "led_to", f"{P}.choice.reader_in_state",
     "Draft 1's ReaderBits = PUnit for the occupant placement is the fault the second draft's Carried .perWalker removes.")
os.makedirs(OUT, exist_ok=True)
for r in recs:
    with open(os.path.join(OUT, r["id"] + ".json"), "w") as f:
        json.dump(r, f, indent=1, ensure_ascii=False); f.write("\n")
print(len(recs))
