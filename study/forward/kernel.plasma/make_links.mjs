#!/usr/bin/env node
// Association step for the plan of brief 47 (records at cfd43f2d). Writes the link records between the new records and
// the older ones, and adds the rests_on (a Study record) and source (any other place) grounds the new records lacked.
// study.py lets rests_on name a record only, so a place that a record stands on is held in a ground of role source.
// Idempotent: a ground already there is not added twice, and links/ files are rewritten whole.
// Every phrase in double quotes in a "because" is looked for in the two things the link joins; a miss stops the script.
//   node make_links.mjs && node needs_another_look.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), rec = join(here, "records"), forward = dirname(here);
const STUDY = process.env.STUDY || "/Users/macmini/CIRISStudy";
const COMMIT = "fe5c9f2bd4c220d60dd9371ad19c8106fb7f3147";
const AUTHOR = "CIRISHolon forward study, Claude", P = "kernel.plasma.";
const TAG = " The new record is of brief 47 at fe5c9f2b: proposed, nothing built or run, reviewed by no person. The older one is taken as generated, not re-checked.";
const TAGP = " The new theorem was checked on one machine and by CI's Lean job at 5b80800bc (run 52653209878, 2026-12-30); no person has reviewed it. The older one is taken as generated, not re-checked.";
const R = (id) => ({ record: id }), N = (id) => R(P + id);
const place = (path, at) => ({ place: { repo: "CIRISAI/CIRISHolon", commit: COMMIT, path, at } });
const dirs = [rec, join(STUDY, "fields/nature/holon/store/records"), join(STUDY, "fields/nature/holon-documents/store/records"),
  ...readdirSync(forward).filter((d) => d !== "kernel.plasma").map((d) => join(forward, d, "records"))];
const find = (id) => { const p = dirs.map((d) => join(d, id + ".json")).find(existsSync); if (!p) throw new Error("no record " + id); return JSON.parse(readFileSync(p, "utf8")); };
const text = (ref) => {
  if (ref.record) { const r = find(ref.record); return [r.says, r.when, r.why].join(" "); }
  return execFileSync("git", ["show", `${ref.place.commit}:${ref.place.path}`], { cwd: here, encoding: "utf8", maxBuffer: 1 << 28 });
};
const save = (o) => writeFileSync(join(rec, o.id + ".json"), JSON.stringify(o, null, 1) + "\n");
for (const f of readdirSync(rec)) if (f.startsWith(P + "link.")) rmSync(join(rec, f));
let nl = 0;
const link = (id, from, relation, to, because, tag = TAG) => {
  const t = text(from) + " " + text(to);
  for (const m of because.matchAll(/"([^"]+)"/g)) for (const s of m[1].split(" ... "))
    if (!t.includes(s)) throw new Error(`${id}: not found in either record: ${s}`);
  save({ spec: "ciris/study/0", type: "link", id: P + "link." + id, author: AUTHOR, from, relation, to, because: because + tag });
  nl++;
};
const T = "Taken as generated, not re-checked.";
let ng = 0;
const addGround = (id, g) => {
  const r = find(P + id), key = (x) => x.role + JSON.stringify(x.ref);
  if (g.ref.record) find(g.ref.record);
  if (r.grounds.some((x) => key(x) === key(g))) return;
  r.grounds.push(g); save(r); ng++;
};
const rests = (id, on, how) => addGround(id, { role: "rests_on", ref: R(on), how: `${how}. ${T}` });
const src = (id, path, at, how) => addGround(id, { role: "source", ref: place(path, at), how: `${how}. ${T}` });

// ---- grounds: what each new statement stands on ------------------------------------------------------------------
const S1X = "engine.kernel.s1.s1_2", D = "paper.clean.def.";
for (const p of ["gauge_step", "step_bijection"]) rests("proof." + p, D + "1_3", "the step of the walk, which the link-field step is with every link 0");
rests("proof.gauge_step", D + "1_5", "the frame, one of the lists of steps the statement names");
rests("proof.gauge_step", D + "1_7", "the beat, one of the lists of steps the statement names");
for (const p of ["gauss_kept", "gauss_without_deposit", "word_local_law"]) rests("proof." + p, P + "proof.coupled_local_law", "the Lean proof is made from it");
rests("proof.word_gauss_kept", P + "proof.gauss_kept", "the Lean proof is made from it");
rests("proof.charge_in_thirds", D + "1_13", "the word charges");
rests("proof.each_hand_neutral", D + "1_13", "the word charges");
rests("definition.thing", D + "1_3", "the step of the walk");
rests("definition.thing", D + "1_5", "the frame's five steps and their turning");
rests("definition.thing", D + "1_7", "the beat of three frames");
rests("definition.thing", D + "1_13", "the charges a field may carry");
rests("question", S1X, "S1's whole-number walk, which the tier extends");
rests("choice.instrument", S1X, "S1's whole-number walk, which stands beside the new fragment unchanged");
rests("choice.no_halving", S1X, "the walk carried in whole numbers without its halving, as S1 carries it");
rests("choice.no_halving", P + "proof.gauss_kept_scaled", "a residual of 0 stays 0 under the scaling");
rests("choice.no_halving", P + "proof.quarter_values", "each phase is one of four");
rests("choice.side", S1X, "the side of S1's whole-number walk is 32");
rests("choice.link_unit", P + "proof.charge_in_thirds", "every word's charge is a whole number of thirds");
rests("choice.link_unit", P + "proof.quarter_values", "each phase is one of four");
rests("choice.deposit_before", P + "proof.gauss_kept_scaled", "the order, times 4 and then the deposit at the new scale, is its 4 (E - J)");
rests("choice.residual_when", P + "proof.gauss_kept_scaled", "the residual is kept between the calls that form it");
rests("choice.sixteen_fields", D + "1_13", "the sixteen states");
rests("choice.string_24", P + "proof.charge_in_thirds", "24 is the sum of |charge| in thirds over the sixteen");
rests("choice.links_still", "paid.theorems.thm.paid1.link_action_fork", "the fork that leaves the links' own step open, B7b's");
rests("choice.refuse_at_step", P + "proof.bare_charge", "a bare charge does not solve Gauss's law");
rests("choice.refuse_at_step", "engine.kernel.s2.s1", "a tier that holds an open state and refuses to hand it up, the form this choice names");
rests("choice.block_no_gate", P + "proof.charge_of_region", "the block's sum follows from the residual");
rests("choice.second_instrument", P + "proof.step_bijection", "the run back to its start");
rests("choice.fq1_bar", "engine.kernel.s1.s2_3", "the 12 ms a frame at side 64 that the estimate is scaled from");
rests("choice.fq3_bar", "engine.kernel.s1.s1", "the moment rate with no flux, 0.157947");
rests("choice.gates_and_plants", S1X, "G5 holds the free fields to S1's whole-number digests");
rests("choice.gates_and_plants", "words.hands.derived", "the hands by which G8's two lists are chosen");
rests("choice.gates_and_plants", "words.hands.which_allow", "no single frame's list passes, G8's control");
for (const p of ["gauge_step", "coupled_local_law", "word_gauss_kept", "gauss_kept_scaled", "quarter_dress_period", "each_hand_neutral"])
  rests("choice.gates_and_plants", P + "proof." + p, "the identity a gate reads");
rests("choice.build_mode", S1X, "its walk is S1's");
rests("choice.build_mode", "engine.kernel.s2.s1", "a row of the brief's basis: a tier that refuses");
for (const p of ["gauge_step", "word_local_law", "word_gauss_kept", "gauss_kept_scaled"]) rests("choice.build_mode", P + "proof." + p, "one of the identities the build stands on");
const S1 = "engine/kernel/SPEC_S1.md", S1P = "engine/kernel/SPEC_S1P.md";
src("definition.thing", S1, "lines 9 to 46", "the sub-step and frame 0");
src("definition.thing", S1P, "lines 12 to 23", "the three frames of the beat and their halvings, 4, 3 and 3");
src("choice.instrument", S1, "lines 120 to 126", "S1's whole-number walk and its exports");
src("choice.gates_and_plants", "engine/kernel/pins3.json", "exact3", "the seven digests G5 is held to");
src("choice.refuse_at_step", "engine/kernel/SPEC_S2.md", "lines 44 to 58", "S2's closure rule");
src("choice.build_mode", "engine/kernel/S5F_RESULTS.md", "lines 23 and 24", "a ledger in whole numbers that closes to the unit");
src("choice.build_mode", "conformance/unify/reader_tier/AMEND1_REPORT.md", "lines 231 and 233", "link phases in a kernel already, on the amended binary");

// ---- links -------------------------------------------------------------------------------------------------------
const A = (id) => "paid.theorems.thm." + id, C = "conformance.unify.", G = "conformance.gravity.";
link("thm_4_5.led_to.coupled_local_law", R("paper.clean.thm.4_5"), "led_to", N("proof.coupled_local_law"),
  "The older has, for the free step, the current on the link and that the density after the step obeys it \"at every site and exactly\". The newer carries it to a field on the links: the change is \"minus the divergence of the free walk's own current\". It is built from the older, so it is no second proof of it.", TAGP);
link("gauge_step.supports.paid0_unit_gauge", N("proof.gauge_step"), "supports", R(A("paid0.unit_gauge")),
  "The older: \"The dress by unit site phases is the local gauge transformation, and the one-walker beat is covariant.\" The newer proves the travel's part on the grid for every link field, not only links made of site phases: \"the step of the transformed field in the transformed links is the transformed step\". The older's read and spectrum are outside the newer, and its finite index set and the grid are not joined in Lean.", TAGP);
link("gauge_step.supports.rca_contact_tier_s0_2", N("proof.gauge_step"), "supports", R(C + "rca_contact_tier.s0_2"),
  "The older read it in floating point: \"independent site phases gave 4.74e-17\", for two walkers with their contact. The newer proves the travel's part exactly: \"the step of the transformed field in the transformed links is the transformed step\". The contact is not in the newer.", TAGP);
link("links_needed.supports.rca_contact_tier_s0_3", N("proof.links_needed"), "supports", R(C + "rca_contact_tier.s0_3"),
  "The older: \"Omitting contact, dropping links and reversing K gave discrepancies 0.00501, 0.03932 and 0.00737.\" The newer says why dropped links must show: \"a phase that differs along a step needs its links\". It says nothing of the size, or of the other two faults.", TAGP);
for (const [k, now, old] of [["s0_2", "4.86e-17", "4.74e-17"], ["s0_3", "0.03968", "0.03932"]])
  link(`amend1_report.qualifies.rca_contact_tier_${k}`, place("conformance/unify/reader_tier/AMEND1_REPORT.md", k === "s0_2" ? "line 231" : "line 233"), "qualifies", R(C + "rca_contact_tier." + k),
    `The older gives "${old}" with no binary named. The report puts it beside "${now}" for the same check after the pulse places were amended, so the older number holds for the kernel before the amendment only. Brief 47 cites the amended number.`,
    " Both are taken as generated, not re-checked.");
link("ramp_dress_period.qualifies.rca_gauge_cone1_s1_2", N("proof.ramp_dress_period"), "qualifies", R(C + "rca_gauge_cone1.s1_2"),
  "The older: \"K_xx(0,0) was -136.23 against 1e-11\", at a uniform link angle on one grid. The newer: a uniform angle's ramp keeps the torus's fields \"exactly when L times theta_a turns no value, on every axis\", so near angle 0 a uniform angle is no transformation of one torus and that number alone shows no broken invariance. It leaves the red per-k gate (\"worst 0.561 against 1e-7\") as it stands, does not explain the number's size, and does not settle the comparison, which is disputed and waits for a person.", TAGP);
link("rca_gauge_cone1_s1_2.led_to.gates_and_plants", R(C + "rca_gauge_cone1.s1_2"), "led_to", N("choice.gates_and_plants"),
  "The older's own condition: \"K_xx(0,0) on one L^3 grid is the twist curvature\". So the newer's \"G6 the twist\" tests a uniform angle only against its period and on a side the walk goes round, and no gate claims a Ward zero.");
link("word_local_law.related.test_id_3_2", N("proof.word_local_law"), "related", R("paper.clean.test.id_3_2"),
  "The older owes \"a local current conserved by the interacting walk whose charge on each of the sixteen words is the word's charge in thirds, and a pole of the walk that carries it\". The newer has a current weighted by the charges, but \"The charge is a label on a field\" that is put in, and there is no contact and no pole. It does not read the test, which stays open.", TAGP);
link("word_local_law.qualifies.l69_thirds_are_charge", N("proof.word_local_law"), "qualifies", R("steelman.l69.thirds_are_charge"),
  "The older: \"the charge operator is owed (B17a)\". The newer gives part of it: for a charge laid as a label, \"the change of the charge density, the sum of q_w times each density, is minus the divergence of the sum of q_w times each field's own current\". What stays owed is that the walk's share of a turn is that label, the contact, and the charged pole; the identification is no nearer.", TAGP);
link("coupled_local_law.related.rca_kernel_bridges_s1_2", N("proof.coupled_local_law"), "related", R(C + "rca_kernel_bridges.s1_2"),
  "The older: \"fd_charge_current sums on-site Pauli expectations\" and does not compute the local current. The newer is the law of that missing kind of current, \"The charge that crosses a link\", which the plan's ledger takes. That it is the older's derivative in the link is not in this record.", TAGP);
link("each_hand_neutral.supports.words_hands_which_allow", N("proof.each_hand_neutral"), "supports", R("words.hands.which_allow"),
  "The older: \"The beat's list passes\", where passing asks that the hand-weighted sum of the charge and of its cube vanish. The newer is stronger for that list: the charges \"of the four states of hand plus sum to zero, and so do those of the twelve states of hand minus; the sums of their cubes vanish too\". It uses the same hands and charges, so it is no independent evidence.", TAGP);
link("words_hands_which_allow.led_to.gates_and_plants", R("words.hands.which_allow"), "led_to", N("choice.gates_and_plants"),
  "The older: \"No list of a single frame's passes\". The newer's \"G8 the hands' charge lists\" takes the frame's list as its control, which has to be refused.");
link("words_hands_derived.led_to.each_hand_neutral", R("words.hands.derived"), "led_to", N("proof.each_hand_neutral"),
  "The older: \"the origin and the far corner have hand plus and the six coloured corners hand minus\". The newer sums the charges over those two sets: \"With the hands the beat gives the corners\".", TAGP);
link("definition_thing.related.words_hands_read_owed", N("definition.thing"), "related", R("words.hands.read_owed"),
  "The older leaves open whether \"a word is a label that a walker carries, and not a corner\". The newer takes one side by definition, \"A word is a label on a field here\", and so gives no evidence for either.");
link("definition_thing.related.a9a_reader_w", N("definition.thing"), "related", R("found.a9a.local_state_2.read.reader_w"),
  "The older: \"READER-W reads KEPT-NEEDED-PER-WALKER\". The newer puts \"the kept reader, and with it the read's mass and the third pattern\" outside its edges, so the tier carries the travel's part of the beat only and can neither support nor test the older. The older's results file was amended after the commit the record names.");
link("definition_thing.related.a9b_pair_joint", N("definition.thing"), "related", R("found.a9b.encounter.read.pair_joint"),
  "The older: \"PAIR-JOINT reads JOINT-WRITTEN\", a joint made by a meeting. The newer has \"a contact between fields\" outside its edges and \"each field walks alone\", so its joint is the Gauss residual and not the older's.");
link("definition_thing.related.linkread_spectrum_kept", N("definition.thing"), "related", R("weak.reties.thm.linkread.spectrum_kept"),
  "The older needs \"the link on the walk's hops and on the read's\". The newer has no read, with \"the kept reader\" outside its edges, so the older says what a later tier's read must carry and is not tested here.");
link("links_still.related.rca_contact_tier_s4_3", N("choice.links_still"), "related", R(C + "rca_contact_tier.s4_3"),
  "The older, of its own tier: \"Neither a dynamical gauge field nor a many-body state follows from it alone.\" The newer has the same limit by choice: \"The links stand still\", so \"two charges exert no force on each other in this tier\".");
link("link_action_fork.led_to.links_still", R(A("paid1.link_action_fork")), "led_to", N("choice.links_still"),
  "The older: \"With positive terms of its own the ratio can be any positive speed squared\", and with none it is matter's alone. The newer takes neither branch: \"What moves the links is B7b's question.\"");
link("links_still.related.independent_stiffness", N("choice.links_still"), "related", R("steelman.l59.independent_stiffness"),
  "The older: \"whether the walk's link carries such terms or only what matter induces is B7b's question\". The newer puts no such term in, \"The links stand still\", so it reads neither stiffness and says nothing of light's speed.");
link("wilson1_s1_2.led_to.links_still", R(G + "wilson1.s1_2"), "led_to", N("choice.links_still"),
  "The older: \"the electric term must be a function of shift operators\". The brief answers that lesson (M-ELECTRIC-BASIS) by having no term of the links' own in the step; the newer's words are \"no later call changes them\".");
link("bridge5_s1.led_to.refuse_at_step", R(G + "bridge5.s1"), "led_to", N("choice.refuse_at_step"),
  "The older: \"Gauss failed at vertex 1\" after a step built on bare indices. The brief answers that lesson (M-BARE-CHARGE) with the newer: a state that does not solve Gauss's law \"is refused at the first sub-step asked of it\".");
link("dressed_pair.related.bridge6_s1", N("proof.dressed_pair"), "related", R(G + "bridge6.s1"),
  "The older: \"the Wilson-dressed projector commutes with the joint Gauss action at every vertex\", on finite groups. The newer is the same remedy for whole-number charges on the grid: a pair with its string of field will \"solve Gauss's law at every site\". The models differ, so neither is evidence for the other.", TAGP);
link("punctured_torus_s3.led_to.second_instrument", R(G + "punctured_torus.s3"), "led_to", N("choice.second_instrument"),
  "The older: \"the refined step is non-bijective\" and \"breaks the refined Gauss constraint\". The brief answers that lesson (M-NONBIJECTIVE-STEP) with a proof that the step is one to one and, in the newer, \"beat run back to its start by bits\".");
link("s1_s1_2.led_to.instrument", R(S1X), "led_to", N("choice.instrument"),
  "The older: \"Every float cell times 2^28 equals the integer walk at frame 7.\" The newer builds on that whole-number walk: \"a module of its own with S1's whole-number walk beside it unchanged\".");
link("s1_s1.led_to.fq3_bar", R("engine.kernel.s1.s1"), "led_to", N("choice.fq3_bar"),
  "The older: \"The mean squared speed V is 0.157947420952808\". The newer divides \"One walker's second moment in a flux of a quarter turn a cell, over its moment with no flux\", and the band estimate behind its sides takes the older's V for no flux.");
link("s1_s2_3.led_to.fq1_bar", R("engine.kernel.s1.s2_3"), "led_to", N("choice.fq1_bar"),
  "The older: \"A fine frame took 12 ms in Node\", at 262 144 sites and before the cut. The newer's estimate, \"9.8 ms\", scales that time by the sites and the operations a site.");
link("s2_s1.led_to.refuse_at_step", R("engine.kernel.s2.s1"), "led_to", N("choice.refuse_at_step"),
  "The older: \"A state of four open charges (Casimir 2) was refused all eight times it was handed up\". The newer takes that form, \"may be laid, and is refused\", with one difference: S2's open state \"kept stepping\", and here the step itself is what is refused.");
link("s5f.led_to.no_halving", place("engine/kernel/S5F_RESULTS.md", "line 23, F0"), "led_to", N("choice.no_halving"),
  "The older: \"the five ledgers are 0 after each of 12,352,826 calls of 37 scripts\", with stores in whole numbers. The newer keeps its values and its ledger so that \"they stay whole numbers\", for the same exact zero.");
link("word_local_law.qualifies.gantt_b17a", N("proof.word_local_law"), "qualifies", place("GANTT.md", "line 160, B17a"),
  "The older: \"No current, source or continuity check is on record\". The newer puts a current weighted by the word charges and its law in Lean, \"For several fields with whole-number charges q_w in one link field\", and the free walk's was there before it (paper.clean.thm.4_5). The interacting walk's current, the source and the continuity run stay owed. The line is the research lead's to change.", TAGP);
link("gauge_step.qualifies.gantt_b7a", N("proof.gauge_step"), "qualifies", place("GANTT.md", "line 163, B7a"),
  "The older: \"`LinkRead.lean` holds only that a pure gauge leaves the read's turn unchanged\", with B7a's Lean still to come. The newer has the travel's transformation for every link field: \"The same holds for every list of steps, so for a frame and the beat.\" The contact from the encounter rule stays owed, so B7a is not closed. The line is the research lead's to change.", TAGP);
console.log(`${nl} links written, ${ng} grounds added`);
