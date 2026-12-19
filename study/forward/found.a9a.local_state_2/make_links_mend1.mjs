#!/usr/bin/env node
// Association step for draft 2 mend 1 (stake at 3599a31c): writes the link records from the new records to older ones,
// and adds the rests_on grounds the new statements were missing. Idempotent: a ground already present is not added twice.
//   node make_links_mend1.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const rec = join(here, "records");
const AUTHOR = "CIRISHolon forward study, Claude Opus 5.5";
const P = "found.a9a.local_state_2.";
const M = P + "mend1.";
const D1 = "found.a9a.local_state.";
const TAG = " Both records are taken as generated, not re-checked; the newer one is written from an unreviewed draft (stake 2 mend 1 at 3599a31c, LocalStateDraft.lean elaborated here, outside CI).";
const TAG2 = " Both records are taken as generated, not re-checked; the newer one is written from an unreviewed draft (stake 2 at 77a0d760, LocalStateDraft.lean elaborated here, outside CI).";
const r = (id) => ({ record: id });
const write = (o) => writeFileSync(join(rec, o.id + ".json"), JSON.stringify(o, null, 1) + "\n");
const link = (id, from, relation, to, because) =>
  write({ spec: "ciris/study/0", type: "link", id: P + "mend1_" + id, author: AUTHOR, from, relation, to, because });

// ---- links -------------------------------------------------------------------------------------------------------
link("site_pairs_blind.qualifies.l75_thirds_whole_kept_reader", r(M + "proof.site_pairs_blind"), "qualifies",
  r("steelman.l75.thirds_whole_kept_reader"),
  "The older record: \"Three thirds make the whole only on one kept reader\" (one reader bit, one walker eigenvalue). The newer: \"the per-site records of (+,+) and (-,-) overlap by -1 while those of (+,+,+) and (-,-,-) overlap by 0\", so one kept reader shared by two occupants of a fine site does not make each occupant's bit whole; the older statement holds for one walker on its reader and does not carry over to a reader shared by a set." + TAG);

link("site_pairs_blind.qualifies.paid0_kept_reader_only", r(M + "proof.site_pairs_blind"), "qualifies",
  { place: { repo: "CIRISAI/CIRISHolon", commit: "6530b7755bd4fd81b8d28179ecaea2d92af5c9d4", path: "lean/CIRISHolon/Paid0.lean", at: "kept_reader_only, line 143" } },
  "The older: Paid0.kept_reader_only, \"for every split of the three reads among readers, the joint overlap is zero (one bit whole at the beat) exactly when one reader takes all three\". The newer: one reader at a fine site takes all three reads but is read by two occupants, and \"(+,+) and (-,-) overlap by -1\". So 'one reader takes all three' makes the bit whole for one occupant, not for occupants sharing that reader; Paid0 splits reads among readers, not occupants among one reader. Paid0 is on lean/pay-owed (6530b775), not merged, CI pending when read; taken as generated, not re-checked.");

link("site_pairs_blind.supports.rca_n_walker_s4_2", r(M + "proof.site_pairs_blind"), "supports",
  r("conformance.unify.rca_n_walker.s4_2"),
  "The older: \"Pair tests alone cannot establish uniqueness of the extension. A possible extra term vanishes on occupancies 0, 1 and 2 and is one at 3.\" The newer: on the per-site reader \"the pair records are blind to the global flip and the triple sees it\". It is one exact case, on the reader's record rather than on the contact term, of a difference among three that pairs do not show; it does not show the contact term is there." + TAG);

link("readstack_turn_fresh.same_evidence.l75_thirds_whole_kept_reader", r(M + "proof.readstack_turn_fresh"), "same_evidence",
  r("steelman.l75.thirds_whole_kept_reader"),
  "The newer: \"A kept reader adds its turns (ReadStack.turn_step), and fresh readers multiply their overlaps (ReadStack.fresh_two)\". The older, \"Three thirds make the whole only on one kept reader\", is proved by ReadStack.kept_three_thirds and fresh_three_thirds in the same file, built from those two lemmas: both rest on ReadStack.lean, so they are one piece of evidence, not two.");

link("joint_table_b.repeats.joint_table", r(M + "proof.joint_table_b"), "repeats", r(P + "proof.joint_table"),
  "The older (draft 2 at 77a0d760): \"the N = 3 one-word entries under exclusion are 0 with no reader in the state, 0 per site and 4 per walker at a fine cell of one site, and 20, 160 and 220 at the walk's cell\". The newer (mend 1 at 3599a31c) gives the same entries, \"0 with no reader, 0 per site and 4 per walker ... 20, 160 and 220\", from the same theorems moved in the file, and adds the reading (b) column; count the shared entries once." + TAG);

link("joint_table_b.qualifies.bars_exact", r(M + "proof.joint_table_b"), "qualifies", r(D1 + "choice.bars_exact"),
  "The older (draft 1): \"the staked counts at one fine cell with 2 spins are ... 8, 0, 4 (three of one word)\" for labelled, fermi, bose, with no reader in the state. The newer: at N = 3, one word, exclusion, \"the fine cell gives 0 with no reader, 0 per site and 4 per walker\". So draft 1's exclusion 0 is the entry with the reader left out (or per site); with a reader carried per walker the same cell holds 4. Draft 1's counts hold only for the reader-free column." + TAG);

link("fresh_beat_n.repeats.walker_records", r(M + "proof.fresh_beat_n"), "repeats", r(P + "proof.walker_records"),
  "The older ends: \"a new reader each frame leaves (3 sqrt 3 / 8)^N, not 0 (fresh_beat_N)\". The newer: \"(3 sqrt 3 / 8)^N is not 0 for every N (fresh_beat_N)\", the same theorem at mend 1; it repeats that part only, not the per-walker kept records." + TAG);

link("sector_closed_of_relabel.supports.requirements_can_fail", r(M + "proof.sector_closed_of_relabel"), "supports",
  r(P + "choice.requirements_can_fail"),
  "The older plan says of R1 to R3, three commutations with relabelling: \"None of the three selects a sign; the forecast is SIGN-OPEN.\" The newer: \"Every operator that commutes with every relabelling leaves both sectors closed ... so a requirement of that form selects no sign.\" The newer gives the reason the older forecast cannot fail on the sign. In the draft it rests on the owed sectorProj_idem." + TAG);

link("sign_structural.qualifies.index_sign_apart", r(M + "choice.sign_structural"), "qualifies", r(P + "choice.index_sign_apart"),
  "The older plan \"keeps the exchange sign (plus, minus) as an open parameter of the amplitudes\" with a SIGN rule to read. The newer \"stops treating the exchange sign as a rule ... SIGN is reported as structural (open on R1..R3), not tested\", because relabelling-commuting operators close both sectors. The sign stays open, but under narrower terms: no rule of the plan can decide it." + TAG);

link("retained_view.qualifies.reader_in_state", r(M + "choice.retained_view"), "qualifies", r(P + "choice.reader_in_state"),
  "The older plan \"treats the outside fresh reader as a description refuted, not as a placement\". The newer reads the reader question \"on one retained view R ... shared by four descriptions: kept per walker, kept per site, fresh as its own channel, and the theta = 0 control\", with closure on R still to be read. So the fresh reader is no longer counted refuted in advance. Fresh_beat_N's non-zero overlap shows only that a fresh reader keeps no record; whether R closes under it is a READER-rule read." + TAG);

link("occ3_rule.qualifies.u1_pauli_modes", r(M + "choice.occ3_rule"), "qualifies", r(D1 + "choice.u1_pauli_modes"),
  "The older (draft 1): \"Requirement U1 takes the modes of Ripples.pauli_cap ... to be the modes of this walk's occupants\". The newer reads OCC3 \"once under Q1 reading (a) and once under reading (b)\", with expected answers that differ (OCC3-SPLIT-BOTH against OCC3-SPLIT-BY-CELL-ONLY). Draft 1's reading of U1 is one of two, and the choice between them waits for the research lead (Q1)." + TAG);

const led = (id, from, to, because) => link(id, r(from), "led_to", r(to), because + (to.startsWith(M) ? TAG : TAG2));
led("reader_types.led_to.reader_placements", D1 + "choice.reader_types", M + "choice.reader_placements",
  "Draft 1: \"for outsideFresh and for occupant the reader's type is PUnit, and Mode has no reader slot\". Mend 1 keeps \"two placements of the reader as a listed choice, per walker (Fin N -> M x Bool) and per site ((Fin N -> M) x (V -> Bool))\": the PUnit reader is the fault the placements remove.");
led("reader_in_state.led_to.reader_placements", P + "choice.reader_in_state", M + "choice.reader_placements",
  "Draft 2: \"the reader in the state as a listed choice of two placements, perWalker ... and perSite\". Mend 1 keeps the same two placements and adds \"no proof here forces either, and which one is the walk's is not claimed\".");
led("rule_reader.led_to.reader_rule", D1 + "choice.rule_reader", M + "choice.reader_rule",
  "Draft 1's rule READER read placements under which \"the cell's state is closed over a beat of 3 frames\" and was refused (one walker, one bit, one frame; meet_exchange cannot fail). Mend 1's READER rule reads \"walker_kept_not_divisible and site_kept_not_divisible (N = 1, 2, 3 ...)\" with controls \"that must come out equal\".");
led("d1_gates.led_to.gates", D1 + "choice.gates", M + "choice.gates",
  "Draft 1's G6 JOINT had \"27 cells: 1, 2, 3 occupants by 3 statistics by 3 reader placements\", whose reader axis varied nothing. Mend 1's G6 is \"the whole table with both Q1 columns and a reader axis that changes an entry (plant P-N)\".");
led("d2_gates.led_to.gates", P + "choice.gates", M + "choice.gates",
  "Draft 2: \"G1 build (the draft with 11 sorry must fail it) ... G6 a whole joint table whose reader column must change an entry\". Mend 1: \"G1-local ... (plant: the draft's 19 sorry), G1-CI ... G6 the whole table with both Q1 columns\".");
led("d1_gates.led_to.d2_gates", D1 + "choice.gates", P + "choice.gates",
  "Draft 1's G6 JOINT: \"27 cells ... by 3 reader placements\" (reader axis varied nothing). Draft 2's G6: \"a whole joint table whose reader column must change an entry\".");
led("config_types.led_to.index_sign_apart", D1 + "choice.config_types", P + "choice.index_sign_apart",
  "Draft 1: \"fermi as subsets of M of card N ... No staked statement carries an exchange sign.\" Draft 2 \"renames draft 1's statistics to what an index decides (labelled, multiset, exclusion: no sign) and keeps the exchange sign (plus, minus) as an open parameter\".");
led("collective_contact.led_to.encounter_forms", D1 + "proof.collective_contact", M + "choice.encounter_forms",
  "The older: \"for n labelled operators s : Fin n -> Op d ... the pair-additive contact\". Mend 1 stakes \"the record's pair-additive form with one s for every occupant (pairEnc) and a two-body form pairEncW\"; one s for every occupant is a choice the older record does not make.");
led("redraft.led_to.mend1_question", D1 + "choice.redraft", M + "question",
  "Draft 1's refusal: \"(1) occupant reader absent from the state ... (2) T-READER is one walker, one bit, one frame\". Mend 1 asks \"is the kept reader needed (does R stop closing frame to frame when the reader is kept ...)\" at N = 1, 2, 3.");
led("d2_question.led_to.mend1_question", P + "question", M + "question",
  "Draft 2 asked \"what state space does the record force, what stays open\"; three readers said 'fix first' because the reader was in the type but not in the statements that decide closure. Mend 1 asks the same on \"one retained view R (the set's modes with the reader traced out)\".");
led("pauli_cap.led_to.u1_reading", D1 + "proof.pauli_cap", P + "question.u1_reading",
  "The older: pauli_cap holds \"if ... 0 <= d a <= 1\", occupation in [0,1] as a hypothesis. The newer asks the lead \"are Ripples.pauli_cap's modes (0 <= d a <= 1 for every a) the carried modes ... with the per-walker reader bit, the modes without it, or not the occupants' modes at all?\"");
led("u1_pauli_modes.led_to.u1_reading", D1 + "choice.u1_pauli_modes", P + "question.u1_reading",
  "Draft 1 chose: \"Requirement U1 takes the modes of Ripples.pauli_cap ... to be the modes of this walk's occupants\". Draft 2 puts that choice to the research lead as Q1 instead of making it.");
led("d2_second_instrument.led_to.second_instrument", P + "choice.second_instrument", M + "choice.second_instrument",
  "Draft 2: \"a Node enumerator with exact rationals, written by an agent that has not seen the Lean file\". Mend 1 names it \"conformance/unify/a9a_local_state/enumerate.mjs (owed)\", adds the reading (b) index and R after the kept beat, the fresh channel and theta = 0.");
led("owed_theorems.led_to.owed_statements", P + "choice.owed_theorems", M + "choice.owed_statements",
  "Draft 2 staked \"eleven theorems stated with sorry\"; mend 1 stakes \"19 statements with sorry\", adding siteBeat_sector_closed, the four READER statements and the two CONTENT statements.");

// ---- rests_on grounds the new statements lacked ------------------------------------------------------------------
const ground = (id, target, how) => {
  const p = join(rec, id + ".json");
  if (!existsSync(p)) throw new Error("no record " + id);
  const o = JSON.parse(readFileSync(p, "utf8"));
  if (o.grounds.some((g) => g.role === "rests_on" && g.ref.record === target)) return;
  o.grounds.push({ role: "rests_on", ref: r(target), how });
  writeFileSync(p, JSON.stringify(o, null, 1) + "\n");
};
const TG = "; taken as generated, not re-checked";
ground(M + "thing", "steelman.l45.copies_mod_three", "the copy is the site modulo 3 and is not carried (ForcedThree.three_copies, classPlace)" + TG);
ground(P + "thing", "steelman.l45.copies_mod_three", "the copy is the site modulo 3 and is not carried (ForcedThree.three_copies, classPlace)" + TG);
ground(M + "proof.site_pairs_blind", P + "proof.site_reader_sum", "site_pairs_blind_triple_sees is built on site_N2 and site_overlap, the theorems of draft 2's site_reader_sum, moved in the file" + TG);
ground(M + "choice.encounter_forms", D1 + "proof.collective_contact", "pairEnc is the record's pair-additive form (ContactDensity.collective_contact); one s for every occupant is a choice it does not make" + TG);
ground(M + "choice.retained_view", D1 + "proof.fresh_reader_kraus", "freshBeatW / freshBeatS are built in the Kraus form of Antiparticle.dilatedRead_eq_kraus; that the two are one channel" + TG);
ground(M + "choice.retained_view", "steelman.l50.closure_iff", "the closure read on R is closure_iff's condition P T (1 - P) = 0, with P not the identity" + TG);
ground(M + "choice.reader_rule", "steelman.l75.thirds_whole_kept_reader", "the N = 1 forecast is ReadStack's kept_three_thirds (0) against fresh_three_thirds (3 sqrt 3 / 8)" + TG);
ground(M + "choice.occ3_rule", P + "question.u1_reading", "the two columns (a) and (b) are the two readings of Q1, which waits for the research lead");
ground(P + "question.u1_reading", D1 + "proof.pauli_cap", "the question is about the modes pauli_cap's hypotheses 0 <= d a <= 1 range over" + TG);
console.log("done");
