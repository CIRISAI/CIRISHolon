#!/usr/bin/env node
// Association step for the read of A9a LOCAL-STATE-2 (commit fdcc6bbc: the ten read.* records, one fact and one
// comparison per rule). Writes the link records from the new records to older ones (and led_to from older to new),
// and adds the rests_on grounds the five read facts were missing. Idempotent: a ground already present is not added
// twice, and a link file is rewritten whole.
//   node make_links_read.mjs && node needs_another_look.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const rec = join(here, "records");
const AUTHOR = "CIRISHolon forward study, Claude Fable 5.2";
const P = "found.a9a.local_state_2.";
const R = P + "read.";
const TAG = " Both records are taken as generated, not re-checked; the newer one is a read that no person or independent reader has reviewed (read at 7ae40dc3, written at fdcc6bbc).";
const r = (id) => ({ record: id });
const path = (id) => join(rec, id + ".json");
const load = (id) => JSON.parse(readFileSync(path(id), "utf8"));
const save = (o) => writeFileSync(path(o.id), JSON.stringify(o, null, 1) + "\n");
const link = (id, from, relation, to, because) =>
  save({ spec: "ciris/study/0", type: "link", id: P + id, author: AUTHOR, from, relation, to, because });

// ---- links -------------------------------------------------------------------------------------------------------
link("read_reader_w.supports.l75_thirds_whole_kept_reader", r(R + "reader_w"), "supports",
  r("steelman.l75.thirds_whole_kept_reader"),
  "The older: \"Three thirds make the whole only on one kept reader.\" The newer: READER-W reads \"KEPT-NEEDED-PER-WALKER (lone, repeated) at each of the classes spin, walkOn and walkAll\", each walker's kept reader leaving R different from the fresh channel; it agrees that the kept reader is what the fresh ones do not replace, on the walk's cell with one A for every occupant, and says nothing of thirds or of the beat's whole bit." + TAG);

link("read_reader_s.qualifies.l75_thirds_whole_kept_reader", r(R + "reader_s"), "qualifies",
  r("steelman.l75.thirds_whole_kept_reader"),
  "The older: \"Three thirds make the whole only on one kept reader.\" The newer: READER-S reads KEPT-NEEDED-SET at spin, walkOn and walkAll, and \"occupants that share them leave R different from lone walkers with private readers\" (site_walk_not_lone). So with more than one occupant 'one kept reader' is not one thing: a reader kept per site and readers kept per walker leave different states, and the older statement holds as said for one walker on its own reader." + TAG);

link("read_joint.supports.rca_n_walker_s4_2", r(R + "joint"), "supports",
  r("conformance.unify.rca_n_walker.s4_2"),
  "The older: \"Pair tests alone cannot establish uniqueness of the extension. A possible extra term vanishes on occupancies 0, 1 and 2 and is one at 3.\" The newer: \"for three occupants there are two sector states with equal pair marginals whose kept reader records differ, per walker and per site\", at the classes spin, walkOn and walkAll. It is a difference among three that pairs do not show, on the reader's record and not on the contact term; it does not show such a term is there." + TAG);

link("read_occ3.repeats.joint_table_b", r(R + "occ3"), "repeats", r(P + "mend1.proof.joint_table_b"),
  "The older: \"at N = 3, one word, exclusion, the fine cell gives 0 with no reader, 0 per site and 4 per walker, the walk's cell of three sites 20, 160 and 220 ... under Q1 reading (b) ... the walk's cell 160\". The newer reads OCC3 from \"the proved N = 3 one-word entries: at the fine cell under exclusion none 0, site 0, walker (a) 4 and walker (b) 0; at the walk's cell 20, 160, 220 and 160\": the same entries from the same theorems (table_fine, table_walk, table_readingB), now at the frozen file; count them once." + TAG);

link("mend1_reader_rule.led_to.read_reader_w", r(P + "mend1.choice.reader_rule"), "led_to", r(R + "reader_w"),
  "The older: \"The plan's READER rule reads four statements, walker_kept_not_divisible and site_kept_not_divisible ... forecast KEPT-NEEDED-BOTH.\" The frozen stake split it per placement and per class; the newer is the per-walker half as read: \"READER-W reads KEPT-NEEDED-PER-WALKER (lone, repeated) at each of the classes spin, walkOn and walkAll\"." + TAG);

link("mend1_reader_rule.led_to.read_reader_s", r(P + "mend1.choice.reader_rule"), "led_to", r(R + "reader_s"),
  "The older: \"The plan's READER rule reads four statements, walker_kept_not_divisible and site_kept_not_divisible ... forecast KEPT-NEEDED-BOTH.\" The frozen stake split it per placement and per class; the newer is the per-site half as read: \"READER-S reads KEPT-NEEDED-SET at each of the classes spin, walkOn and walkAll\"." + TAG);

link("mend1_content_rule.led_to.read_content", r(P + "mend1.choice.content_rule"), "led_to", r(R + "content"),
  "The older: \"The plan's CONTENT rule reads walker_sector_record ... and site_sector_record ... forecast CONTENT-DIFFERS.\" The newer is that rule as read: \"CONTENT reads CONTENT-DIFFERS: all 12 instances of walker_sector_record (6) and site_sector_record (6) are proved as stated\"." + TAG);

link("mend1_occ3_rule.led_to.read_occ3", r(P + "mend1.choice.occ3_rule"), "led_to", r(R + "occ3"),
  "The older: \"The plan's OCC3 rule reads the N = 3 one-word rows of the joint table ... expected under (a) OCC3-SPLIT-BOTH and under (b) OCC3-SPLIT-BY-CELL-ONLY.\" The newer is that rule as read: \"OCC3 reads OCC3-SPLIT-BOTH under Q1 reading (a) and OCC3-SPLIT-BY-CELL-ONLY under reading (b)\"." + TAG);

// ---- rests_on grounds ---------------------------------------------------------------------------------------------
// study.py allows a place only under "mentions" and rests_on only on a record (or row): files that are not Study
// records are grounded as "source", pinned by the sha-256 of the file at the named commit (git show C:P | shasum -a 256).
const pin = (value, at) => ({ file: { alg: "sha-256", value }, at });
const STAKE = (at) => pin("6b865fb7ddbeb912fea0b69d85f3090d638689897470e3c5d0779b29bb6977e2", "CIRISAI/CIRISHolon 2082dcf2bc2f38e44e1b41c191664f66943bdc08 conformance/unify/A9A_LOCAL_STATE_STAKE_2.md, " + at);
const AT = "CIRISAI/CIRISHolon 7ae40dc3941d61a8800f5e6c55be742dc730dc3b ";
const Q3 = [
  [pin("55bf02927c8e5ae58ead24b79b1736eb031509c4e45bf5378f53758d5b0d612c", AT + "conformance/omega/ONE_READ1_STAKE.md, lines 92 and 124 (A^2 = 1, A^2 = P_on)"),
    "Q3 (i), one A for every occupant, and the classes walkAll and walkOn; taken as generated, not re-checked"],
  [pin("40b2aa040c7995ea0ce9825326addd10d14c5bc889a9cace1ff407d6453ef1b5", AT + "lean/CIRISHolon/ReaderWalks.lean, whole file (A^2 = P)"),
    "the class walkOn's A; taken as generated, not re-checked"],
];
const GATES = [
  [P + "run5.freeze_check", "the frozen stake unchanged since 2082dcf2"],
  [P + "run5.owed_left", "none of the 31 owed statements left with sorry"],
  [P + "run5.gate.g1_local", "G1-local green"],
  [P + "run5.gate.g2", "G2 green"],
  [P + "run5.gate.g4", "G4 green"],
];
const W_CTRL = [[P + "run.proof.walker_noread_divisible", "control"], [P + "run2.proof.walker_walk_is_lone", "control"]];
const S_CTRL = [[P + "run.proof.site_noread_divisible", "control"], [P + "run.proof.siteonly_kept_fixes_r", "control"]];
const need = {
  reader_w: [[P + "run.proof.walker_kept_not_divisible", "instances, still regime"],
    [P + "run4.proof.walker_kept_not_divisible_walk", "instances on the walk, all three classes"], ...W_CTRL],
  reader_s: [[P + "run.proof.site_kept_not_divisible", "instances, still regime"],
    [P + "run5.proof.site_kept_not_divisible_walk", "instances on the walk, all three classes"],
    [P + "run5.proof.site_walk_not_lone", "instances, all three classes"], ...S_CTRL],
  joint: [[P + "run5.proof.walker_joint_triple_sees", "instances per walker, all three classes"],
    [P + "run5.proof.site_joint_triple_sees", "instances per site, all three classes"],
    [P + "run.proof.joint_noread_blind", "control"], [P + "run.proof.joint_siteonly_blind", "control"],
    [P + "run.proof.walker_spin_record_patterns", "the control-like reading at spin per walker"]],
  content: [[P + "run2.proof.walker_sector_record", "instances per walker"],
    [P + "run.proof.site_sector_record", "instances per site"], ...W_CTRL, ...S_CTRL],
  occ3: [[P + "mend1.proof.joint_table_b", "the N = 3 one-word entries read"]],
};
const ruleAt = { reader_w: "rule.READER-W", reader_s: "rule.READER-S", joint: "rule.JOINT", content: "rule.CONTENT", occ3: "rule.OCC3" };
for (const [k, list] of Object.entries(need)) {
  const o = load(R + k);
  o.grounds = o.grounds.filter((g) => !(g.role === "rests_on" && g.ref.place)); // an earlier run of this script wrote these
  const have = new Set(o.grounds.filter((g) => g.role === "rests_on").map((g) => JSON.stringify(g.ref)));
  const all = new Set(o.grounds.map((g) => JSON.stringify(g.ref)));
  const add = (ref, how, role = "rests_on") => { const s = JSON.stringify(ref); if (!have.has(s) && !all.has(s)) { o.grounds.push({ role, ref, how }); have.add(s); all.add(s); } };
  for (const [id, how] of [...list, ...GATES]) { load(id); add(r(id), how + "; taken as generated, not re-checked"); }
  add(STAKE("the stake block, " + ruleAt[k]), "the rule's answers and order, frozen", "source");
  if (k !== "occ3") for (const [ref, how] of Q3) add(ref, how, "source");
  save(o);
}
