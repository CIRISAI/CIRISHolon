#!/usr/bin/env node
// Association step for A12 (words.so10.forced, plan records from stake draft 2 at 21dca5a8, records at 7ba327dc):
// writes the link records from the new records to older ones, adds the rests_on grounds the new statements were
// missing, and copies every older record a link or ground names into cited/ byte for byte.
// Idempotent: a ground already present is not added twice; link files are rewritten.
//   node make_links.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const rec = join(here, "records");
const STUDY = process.env.STUDY || "/Users/macmini/CIRISStudy";
const forward = dirname(here);
const AUTHOR = "CIRISHolon forward study, Claude Fable 5.2";
const P = "words.so10.forced.";
const TAG = " The older record is taken as generated, not re-checked; the newer one is written from stake draft 2 (21dca5a8), unreviewed and not frozen.";
const r = (id) => ({ record: id });
const write = (o) => writeFileSync(join(rec, o.id + ".json"), JSON.stringify(o, null, 1) + "\n");
const short = (id) => id.replace(/^conformance\./, "").replace(/^harvest\./, "").replace(/\./g, "_");
const links = [];
const link = (from, relation, to, because) => {
  const f = from.startsWith(P) ? from.slice(P.length) : short(from);
  const t = to.startsWith(P) ? to.slice(P.length) : short(to);
  const id = P + "link." + f.replace(/\./g, "_") + "." + relation + "." + t.replace(/\./g, "_");
  const o = { spec: "ciris/study/0", type: "link", id, author: AUTHOR, from: r(from), relation, to: r(to), because: because + TAG };
  links.push(o); write(o);
};

// ---- links: SIXTEEN-FORCED-1 -----------------------------------------------------------------------------------
link(P + "proof.reading_forced", "supports", "conformance.omega.sixteen_forced1.s1",
  "The older (a run of sixteen_forced.rs): \"exactly 1 of the 65,536 ways to assign the second weak bit to the 16 states gives one generation's weak isospin and hypercharge\". The newer (Lean, decide!): \"For any 16-bit list bs whose census equals target, bs is the forced reading\", with target the forced reading's own census; with forced_is_generation it is the same count on a second instrument, over the fifth bit only.");
link(P + "proof.forced_iff", "supports", "conformance.omega.sixteen_forced1.s2",
  "The older: \"The single working second-weak-bit function on the split walk is w2 = NOT (b XOR e)\". The newer: \"wordOf s w2 is Allowed if and only if w2 = forcedBit s = not (beat xor odd s)\": the same rule, proved for every state, with corner parity in place of e.");
link(P + "proof.input_parity_is_quasi_energy", "supports", "conformance.omega.sixteen_forced1.s2",
  "The older: \"On the walk, e equals the parity of the corner bits at all 8 nodes.\" The newer: \"the corner parity odd s is true if and only if frameCos at the state's corner momentum is -1\", proved from the frame at the corner momenta; the placement of the nodes at the corners stays GENERATIONS1 N1.");
link(P + "proof.forcedbit_is_parity_rule", "qualifies", "conformance.omega.sixteen_forced1.s3",
  "The older: \"the rule is now forced by the walk ... the parity making one anomaly-free generation is the walk's own identity between corner parity and that label\". The newer: \"forcedBit s equals decide (Allowed (wordOf s true)): the forced bit is the five-bit parity rule solved for the fifth bit\". So 'forced' holds given wordOf and the inherited code's parity rule Allowed; what the walk supplies is only that the parity is the frame's sign at the node (K1).");
link(P + "proof.af_chiral_iff", "qualifies", "conformance.omega.sixteen_forced1.s3",
  "The older: \"the parity making one anomaly-free generation is the walk's own identity\". The newer: \"the four code sums zero and ... chiral if and only if bs is the forced reading fA or its complement cA\". With no target table the code sums and chirality leave two readings, the sixteen and its conjugate; which of the two is the generation is an orientation (the leading ! of forcedBit), not forced by the walk.");
link(P + "proof.be_counts", "supports", "conformance.omega.sixteen_forced1.s2_3",
  "The older: \"Three planted rules for w2 each fail: w2 = b; w2 = b XOR e ...\". The newer: \"Of the 16 rules that read the beat bit and the corner parity, 1 gives the generation table, 6 are anomaly-free and 2 are anomaly-free and chiral\": the two (b, e) plants are members of a counted class whose other members also fail; the chirality plant lies outside that class.");
link("conformance.omega.sixteen_forced1.s1_3", "led_to", P + "choice.classes",
  "The older: \"All 96 tried identifications of colour and beat admit some second weak bit w2.\" The newer chooses to count \"the fifth bit under every injective map of the states to the four-bit prefixes\" (rule PREFIX), because a fifth-bit count with the identification fixed selects nothing on its own.");
link(P + "proof.colour_bits_six_of_96", "supports", "conformance.omega.sixteen_forced1.s1_2",
  "The older (a run): \"Of 96 ways to assign the colour and beat bits, only 6 give the walk's read-moment charges.\" The newer (Lean, decide): \"Of the 96 identifications ... exactly 6 give every state charge6 = 6b + 2|n| - 6\": the same count with the charge as a formula on corner bits.");
link(P + "proof.whole_sum_96", "qualifies", "conformance.omega.sixteen_forced1.s1_2",
  "The older: \"only 6 give the walk's read-moment charges\". The newer: \"All 96 identifications give a charge whose sum over the whole sixteen equals readQ6's sum\" (and orbit_six_of_96: the same 6 when compared only on closed orbits). The 6 of 96 needs the charge read per closed colour orbit; read on the whole sixteen it selects nothing.");
link(P + "proof.colour_bits_six_of_96", "supports", "papers.ii.s2_4",
  "The older: \"the colour test admits six of 96 assignments. The report does not say whether this count was computed or argued.\" The newer: \"Of the 96 identifications ... exactly 6 give every state charge6 = 6b + 2|n| - 6\", a Lean theorem proved by decide in the checked tree: the count is computed.");
link(P + "proof.reading_forced", "supports", "papers.ii.s2_5",
  "The older: \"of 65,536 assignments of the last bit on the specified table, one gives the generation ... this uniqueness concerns this encoding only.\" The newer: \"For any 16-bit list bs whose census equals target, bs is the forced reading\", a quantification over the 2^16 fifth-bit lists with wordOf fixed: the count exists in Lean, and only for this encoding.");

// ---- links: FRAME-SIXTEEN-1 ------------------------------------------------------------------------------------
link(P + "proof.charge_sums_vanish", "supports", "conformance.omega.frame_sixteen1.s2",
  "The older: \"The sums of Q, Y, Y^3, Y over the doublets and Y over the coloured words are all exactly 0.\" The newer: \"Over the sixteen allowed words, the sums of charge6, hyper12, hyper12 cubed, hyper12 over the doublets and hyper12 over the coloured words are all 0\", proved in Lean on the inherited code.");
link(P + "proof.forced_is_generation", "supports", "conformance.omega.frame_sixteen1.s2",
  "The older: \"With five signs and even parity there are 16 words. Their (T3, Y) multiset is one generation's\". The newer: \"The (4T3, 12Y) multiset of the forced reading equals smGen\", with smGen entering as a comparison.");
link(P + "proof.complement_other_parity", "supports", "conformance.omega.frame_sixteen1.s2_2",
  "The older: \"With odd parity the multiset of (T3, Y) is a different one from a generation's.\" The newer: \"For every state s, wordOf s (not forcedBit s) is not Allowed\": the complementary fifth bit gives odd parity at every state, whose table is the negated one (StraightLine.other_parity).");
link(P + "proof.hyper12_is_weight", "supports", "conformance.omega.frame_sixteen1.s2_3",
  "The older: \"the table is the spinor construction of SO(10)'s sixteen ... the match was not checked against\" the source. The newer: \"the Cartan U(1) with weight (2,2,2,3,3) on the five signs equals hyper12\": the code's hypercharge is a Cartan weight on the five signs, as in the spinor construction. The source itself is still unopened.");
link("conformance.omega.frame_sixteen1.s1", "led_to", P + "thing",
  "The older: \"The walk gave the eight excesses over the unit as 0, 1/3, 2/3, 1, 1, 4/3, 5/3, 2.\" The newer classes the per-state charge it gave as \"readQ6 IDENTIFICATIONS\": measured on the tick walk and carried to corner bits by assumption.");

// ---- links: GENERATIONS1, GROUP-1, CHARGES-1, END-TO-END -------------------------------------------------------
link(P + "proof.input_parity_is_quasi_energy", "supports", "conformance.unify.generations1.s2",
  "The older: \"8 nodes at the zone corners ... 4 at quasi-energy 0 and 4 at pi.\" The newer: \"the corner parity odd s is true if and only if frameCos at the state's corner momentum is -1\": at the corners the quasi-energy splits by corner parity, four and four.");
link("conformance.unify.generations1.s4", "led_to", P + "choice.label_algebras",
  "The older: \"The walk's exact group is Z_2^6, and every element has the identity permutation ... no exact map relates them.\" The newer computes code or group \"as the commutant in so(10), on the sixteen, of the algebra generated by each walk label's diagonal projectors\", from labels, since no step on the sixteen is in Lean and the exact group permutes no axes.");
link(P + "proof.gauge_group_four_of_132", "supports", "conformance.unify.group1.s1",
  "The older (a run): \"Only 4 of the 52 complex ones have zero cubic anomaly: SO(10) 16 and 16bar, and E6 27 and 27bar.\" The newer (Lean): \"a candidate is complex, cubic-anomaly-free and holds a generation if and only if it is SO(10)'s 16 or 16bar or E6's 27 or 27bar\", over the same hand-made list of 132.");
link(P + "proof.link_gauge_group", "repeats", "conformance.unify.end_to_end.s7_10",
  "The older: \"exactly four are consistent ... The kernel decision is GaugeGroup.gauge_group_four_of_132, linked in EndToEndGroup.link_gauge_group\". The newer: \"The conjunction of the 132-candidate count, the 52 complex ones, the four consistent ones, and Fintype.card {w // Allowed w} = 16\": the same theorem told again; count it once.");
link(P + "proof.walk_compatible_six", "supports", "conformance.unify.group1.s6",
  "The older: \"This is not shown to be what the walk selects alone, since the walk forces only a U(1) connection\". The newer: \"Exactly 6 of W(D5)'s 1,920 elements keep every allowed word's beat bit and number of pis\": the walk's labels keep only colour relabellings of Spin(10)'s Weyl group, so they carry the sixteen as a code, not an action.");
link(P + "proof.bn_counts", "supports", "conformance.unify.charges1.s4_2",
  "The older: \"Every integer t from -30 to 30 on the line Y + t(B-L) over the 16 content ... is anomaly free.\" The newer: \"Of the 256 rules that read the beat bit and the number of pis, 1 gives the generation table, 18 are anomaly-free and 2 are anomaly-free and chiral\": on the walk's labels too, anomaly freedom alone leaves many tables; chirality cuts them to two.");

// ---- links: the relational point (lone word against closed group) ----------------------------------------------
link(P + "proof.corner_alone_all", "supports", "conformance.omega.held_charge1.s2_2",
  "The older: \"No single pattern has charge exactly 1/3 at a word (0 of 108). Every one of the 36 groups read together at a word leaves exact thirds.\" The newer: \"At a corner with one or two pis, a lone word does not hold 1/3\", proved in Lean at the corners, inside the lattice scope the erratum keeps.");
link(P + "proof.corner_thirds", "supports", "harvest.unify.three_families1.ls2",
  "The older: \"the 36 L-orbits each hold exactly 1/3\". The newer: \"At a corner with at least one pi, the three sigma-turned colours read together hold 1/3 and 2/3\": the closed colour orbit holds the third, proved at the corners.");

// ---- links: the evaluation's steelman claims (forward store, 2026-12-18) ---------------------------------------
link(P + "proof.colour_bits_six_of_96", "corrects", "steelman.l387.nothing_off_charges",
  "The older: \"Nothing in the sixteen is read off the charges.\" The newer: \"Of the 96 identifications ... exactly 6 give every state charge6 = 6b + 2|n| - 6\": the colour bits are picked by matching a charge formula (readQ6, an identification carried to corner bits), so the colour assignment is read off the charges; only the fifth bit is free of them (af_chiral_iff).");
link(P + "proof.forcedbit_is_parity_rule", "qualifies", "steelman.l383.second_weak_bit",
  "The older: \"exactly one gives a generation's weak isospin and hypercharge, and it is the beat read against the node's quasi-energy; the parity rule is an identity of the walk.\" The newer: \"the forced bit is the five-bit parity rule solved for the fifth bit\": the parity rule is the inherited code's; the walk's identity is only that the parity is the frame's sign at the node.");
link(P + "thing", "qualifies", "steelman.l381.colour_six_of_96",
  "The older: \"only the six colour relabellings give the walk's measured read-moment charges.\" The newer classes \"wordOf and readQ6 IDENTIFICATIONS\": the charge that selects the six was measured on the tick walk and carried to corner bits by assumption, so the six are selected given that identification.");
link(P + "thing", "qualifies", "steelman.l381.states_nodes_sectors",
  "The older: \"The 16 states of the walk are its 8 Weyl nodes times the beat's 2 sectors, and the first weak bit is the beat.\" The newer: \"the set of sixteen words wordOf s w2 over Forced.State (8 corners times 2 beat sectors)\", with wordOf an IDENTIFICATION: the product is a definition of two records' objects, never read jointly on one walk.");
link(P + "proof.link_gauge_group", "qualifies", "steelman.l645.gauge_group_4_of_132",
  "The older: \"Gauge group: selected 4 of 132 (GaugeGroup.lean, EndToEndGroup.link_gauge_group)\". The newer: \"The conjunction of the 132-candidate count ... and Fintype.card {w // Allowed w} = 16\": the walk side enters only through the number 16; the selection is the standard chiral and anomaly-free filter.");
link(P + "proof.charge_ignores_w2", "qualifies", "steelman.l390.forced_charge",
  "The older: \"The forced word's charge is the walk's read-moment charge b + |n|/3 - 1\". The newer: \"charge6 (wordOf s b) = charge6 (wordOf s (not b)): charge6 does not read the fifth bit\": the charge identity holds for either fifth bit, so it does not depend on the forcing.");
link(P + "proof.forced_is_generation", "supports", "steelman.l375.sixteen_one_generation",
  "The older: \"the forced sixteen carry exactly one Standard Model generation's weak isospin and hypercharge\". The newer: \"The (4T3, 12Y) multiset of the forced reading equals smGen\", in the checked tree.");

// ---- rests_on grounds the new statements were missing ----------------------------------------------------------
// A proved statement may not rest on a measured one (the checker fails rests_on_something_weaker): the Lean theorem
// does not depend on the record, only its reading as the walk's does. Those ties are written as mentions, and the
// reading is said in "how". Statements that are not proofs get rests_on.
const addRest = (id, old, how) => {
  const p = join(rec, id + ".json"), o = JSON.parse(readFileSync(p, "utf8"));
  const role = o.strength === "proved" ? "mentions" : "rests_on";
  o.grounds = o.grounds.filter((g) => !(g.ref.record === old && g.role !== role));
  if (!o.grounds.some((g) => g.role === role && g.ref.record === old)) {
    o.grounds.push({ role, ref: r(old), how: role === "mentions" ? how + "; the theorem itself does not depend on it, its reading as the walk's does" : how });
    writeFileSync(p, JSON.stringify(o, null, 1) + "\n");
  }
};
addRest(P + "proof.forced_charge", "conformance.omega.frame_sixteen1.s1",
  "that the right side is the walk's charge rests on FRAME-SIXTEEN-1 S1 and the corner-bit transfer; taken as generated, not re-checked");
addRest(P + "proof.orbit_six_of_96", "conformance.omega.frame_sixteen1.s1",
  "readQ6 is the charge measured on the tick walk, carried to corner bits by assumption; taken as generated, not re-checked");
addRest(P + "proof.input_parity_is_quasi_energy", "conformance.unify.generations1.s2",
  "the states sit at the corner momenta by GENERATIONS1 N1; taken as generated, not re-checked");
addRest(P + "proof.parityl_is_quasi_energy", "conformance.unify.generations1.s2",
  "the corner placement is GENERATIONS1 N1; taken as generated, not re-checked");
addRest(P + "choice.label_algebras", "conformance.unify.generations1.s2",
  "K5, the node handedness sign cos q_b, is GENERATIONS1's label; taken as generated, not re-checked");

// ---- cited/: every older record named, byte for byte -----------------------------------------------------------
const stores = [join(STUDY, "fields/nature/holon/store/records"), join(STUDY, "fields/nature/holon-documents/store/records")];
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  if (["cited", "held", "words.so10.forced"].includes(f)) return [];
  const s = statSync(p);
  return s.isDirectory() ? walk(p) : f.endsWith(".json") ? [p] : [];
});
let fwdIndex = null;
const findForward = (id) => {
  if (!fwdIndex) { fwdIndex = new Map(); for (const p of walk(forward)) { const b = p.split("/").pop().slice(0, -5); if (!fwdIndex.has(b)) fwdIndex.set(b, p); } }
  return fwdIndex.get(id);
};
const named = new Set();
for (const f of readdirSync(rec)) {
  if (!f.endsWith(".json")) continue;
  const o = JSON.parse(readFileSync(join(rec, f), "utf8"));
  const scan = (x) => { if (x && typeof x === "object") { if (typeof x.record === "string" && !x.record.startsWith(P)) named.add(x.record); Object.values(x).forEach(scan); } };
  scan(o);
}
mkdirSync(join(here, "cited"), { recursive: true });
const missing = [];
for (const id of [...named].sort()) {
  let src = stores.map((d) => join(d, id + ".json")).find(existsSync) || findForward(id);
  if (!src) { missing.push(id); continue; }
  copyFileSync(src, join(here, "cited", id + ".json"));
}
console.log(`links ${links.length}; cited ${named.size - missing.length}; not found ${missing.join(", ") || "none"}`);
