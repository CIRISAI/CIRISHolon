#!/usr/bin/env node
// Association step for the plan of A9b-1 ENCOUNTER-1 (stake draft 2 at a5fd6225, records at 1e72582e). Writes the link
// records from the new records to older ones (and led_to from older to new), and adds the rests_on grounds the new
// records were missing. Idempotent: a ground already present is not added twice, and a link file is rewritten whole.
//   node make_links.mjs && node needs_another_look.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const rec = join(here, "records");
const AUTHOR = "CIRISHolon forward study, Claude Fable 5.2";
const P = "found.a9b.encounter.";
const A2 = "found.a9a.local_state_2.";
const TAG = " The newer record is written from stake draft 2 (mend 1) of A9B_ENCOUNTER1_STAKE.md at a5fd6225, not frozen, its mend unread and reviewed by no person; the older one is taken as generated, not re-checked.";
const r = (id) => ({ record: id });
const path = (id) => join(rec, id + ".json");
const load = (id) => JSON.parse(readFileSync(path(id), "utf8"));
const save = (o) => writeFileSync(path(o.id), JSON.stringify(o, null, 1) + "\n");
const link = (id, from, relation, to, because) =>
  save({ spec: "ciris/study/0", type: "link", id: P + "link." + id, author: AUTHOR, from, relation, to, because: because + TAG });

// ---- links: the new records against the older ---------------------------------------------------------------------
link("model_read.qualifies.a9a_read_reader_w", r(P + "choice.model_read"), "qualifies", r(A2 + "read.reader_w"),
  "The older: \"READER-W reads KEPT-NEEDED-PER-WALKER (lone, repeated) at each of the classes spin, walkOn and walkAll\", read with \"Q3 (ii), which class counts for A9b, is not ruled\". The newer: \"The plan's read is HAND-9's forced reader at the engine's cadence: one reader per walker kept across the beat, turned by pi/60 after each of the fifteen hops\", which is none of the three classes (they read pi/12 once a frame on the three-site ring). For A9b the older holds on the ring's classes only and bears on LONE-BEAT as a value seen, not as its answer. The choice rests on an unruled proposal (the read-class report; the stake's QA asks the lead).");

link("model_read.qualifies.a9a_read_joint", r(P + "choice.model_read"), "qualifies", r(A2 + "read.joint"),
  "The older: \"JOINT reads JOINT-TRIPLE-SEES-BOTH at each of the classes spin, walkOn and walkAll ... for three occupants there are two sector states with equal pair marginals whose kept reader records differ\". The newer adopts a read that is none of those classes: \"turned by pi/60 after each of the fifteen hops along colour's axis\". So the older's existence statements hold for the ring's classes at pi/12 once a frame and are not statements about the read A9b-1 adopts. The choice rests on an unruled proposal (the read-class report; the stake's QA asks the lead).");

link("l75.led_to.model_read", r("steelman.l75.thirds_whole_kept_reader"), "led_to", r(P + "choice.model_read"),
  "The older: \"Three thirds make the whole only on one kept reader.\" The newer takes that reader as the plan's read: \"one reader per walker kept across the beat, turned by pi/60 after each of the fifteen hops along colour's axis, traced at the beat's end\" (five hops a frame, so a third of the quarter turn a frame). The older is amber with four against on --weak.");

link("walker_records.led_to.question", r(A2 + "proof.walker_records"), "led_to", r(P + "question"),
  "The older: \"With one kept reader carried by each occupant, over a beat of 3 frames at pi/12 a frame ... a new reader each frame leaves (3 sqrt 3 / 8)^N, not 0\". The newer asks the same kept-against-fresh contrast at the engine's cadence: \"(i) LONE-BEAT: over the 52 lone starts with k != 0, does the retained state need the kept reader, against a fresh reader after every hop and against a read once a frame?\"");

link("hand9_pk4.led_to.question", r("unify.hand9.gates.pk4"), "led_to", r(P + "question"),
  "The older: \"Under P-K4, the read placed once a frame, the seven corners' masses fell to between 1.6e-32 and 7.6e-32\". The newer makes once a frame one of LONE-BEAT's two comparisons: \"against a fresh reader after every hop and against a read once a frame\". The older was seen before the draft, on HAND-9's momentum carrier, not on the box.");

link("hand9_gk4.led_to.question", r("unify.hand9.gates.gk4"), "led_to", r(P + "question"),
  "The older: \"the staked mass at the seven corners ... runs from 3.6036e-5 at (pi, pi, pi) to 8.489e-2\" at the per-hop read. The newer asks LONE-BEAT at that per-hop read on the box (\"HAND-9's kept read at pi/60 a hop\"); the stake names the older as the source of LONE-BEAT's expectation, seen before the draft, so that expectation is not a prediction.");

link("a9a_read_joint.led_to.question", r(A2 + "read.joint"), "led_to", r(P + "question"),
  "The older: \"for three occupants there are two sector states with equal pair marginals whose kept reader records differ ... At spin per walker this is a control-like reading of the spin patterns' classical record.\" The newer asks for a joint the beat makes: \"(ii) PAIR-JOINT: under MEET-READ, fixed before computing, does one beat leave the seventeen staked product starts holding a joint (J1), and do the two readers record it (J2)?\"");

link("a9a_read_reader_s.led_to.model_read", r(A2 + "read.reader_s"), "led_to", r(P + "choice.model_read"),
  "The older: \"the shared site readers are needed on R, and occupants that share them leave R different from lone walkers with private readers\", the one A9a result where the set is not the lone walker repeated. The newer keeps \"one reader per walker\" and no reader per site, so a joint in A9b-1 must come from the meeting and not from a shared reader.");

link("walker_walk_is_lone.led_to.product_keeps_product", r(A2 + "run2.proof.walker_walk_is_lone"), "led_to", r(P + "proof.product_keeps_product"),
  "The older: \"Per walker, the set's kept beat on the walk's cell is the lone walker's kept beat carried to each occupant, for every A, every N and every state.\" The newer is the control that this shape cannot make a joint on the box: \"for every U, V on one walker with its reader, (lift1 U * lift2 V) maps a product vector to a product vector, so J1 = J2 = 0 for any product description\". The stake does not cite the older for the box beat (its hypotheses are for the ring at pi/12).");

link("third_parity.led_to.controls", r(A2 + "mend1.proof.third_parity"), "led_to", r(P + "choice.controls"),
  "The older: \"On three bits, the pairwise correlation of the parity is 0 ... while the total sees it, S_total parity = log 2\", a joint that no product or pair description holds. The newer stakes the control a product would pass and the pair rule must not: \"C-PRODUCT-ENCOUNTER (17, in Q(zeta_120), a tautology control by product_keeps_product), C-COMMUTE (17, J2 = 0 with the spin-blind shift ...)\".");

link("k0_spine.supports.readstack_turn_fresh", r(P + "proof.k0_spine"), "supports", r(A2 + "mend1.proof.readstack_turn_fresh"),
  "The older: \"A kept reader adds its turns ... and fresh readers multiply their overlaps\". The newer is that law at fifteen hops on the box's k = 0 starts: \"one kept reader at 15 x pi/60 has record overlap cos(pi/2) = 0 (kept_hop_whole) and fifteen fresh readers have cos(pi/30)^15 > 0 (fresh_not_whole)\". It is proved from Paid0, not from ReadStack, so it is a second proof of a case of the older.");

link("k0_spine.repeats.paid0_kept_hop_whole", r(P + "proof.k0_spine"), "repeats", r("paid.theorems.thm.paid0.kept_hop_whole"),
  "The older: \"kept_hop_whole : wholeAtBeat ReaderSchedule.keptEveryHop\" (Paid0.lean:260). The newer: \"At k = 0 every hop is the identity on the spin block, so the lone beat there is Paid0's scalar kept-versus-fresh law: one kept reader at 15 x pi/60 has record overlap cos(pi/2) = 0 (kept_hop_whole)\". The same theorem, now named as the box's k = 0 case; count it once (the stake prints k = 0 apart and reads it in no answer). The older's record is 'open' (CI unchecked).");

link("k0_spine.repeats.paid0_fresh_not_whole", r(P + "proof.k0_spine"), "repeats", r("paid.theorems.thm.paid0.fresh_not_whole"),
  "The older: \"fresh_not_whole : ¬ wholeAtBeat ReaderSchedule.freshEveryHop\" (Paid0.lean:247). The newer: \"fifteen fresh readers have cos(pi/30)^15 > 0 (fresh_not_whole)\" at the box's k = 0 starts. The same theorem, named as the k = 0 case; count it once. The older's record is 'open' (CI unchecked).");

link("collective_contact.led_to.pair_generator", r("found.a9a.local_state.proof.collective_contact"), "led_to", r(P + "proof.pair_generator"),
  "The older: \"eight times the pair-additive contact equals n(n+2) - Sx^2 - Sy^2 - Sz^2 + 4q(Sa^2 - n) ... ((n-J)(n+J+2)/8 + q(M^2-n)/2)\". The newer places MEET-READ inside it: \"the charge-axis term of the record's pair contact ... with the charge axis on colour's axis, and no exchange term xx + yy + zz\". The newer does not derive the older's exchange term; A9b-2 reads the full contact as an alternative.");

link("meet_offsite.supports.rca_kernel_bridges_step1", r(P + "proof.meet_offsite"), "supports",
  { place: { repo: "CIRISAI/CIRISHolon", commit: "9ed2ee1b4097be20a66a67d1855c876c957968fb", path: "conformance/unify/RCA_KERNEL_BRIDGES.md", at: "lines 50-58 (step 1, Recover the contact)" } },
  "The older (a design document's open step): \"an off-site pair must not scatter\". The newer, proved in EncounterDraft.lean: \"Off-site the meeting is the identity: for every kappa and p, q with the two walkers' sites different in p, meet kappa p q = 1 p q (meet_offsite)\". It meets that one requirement for MEET-READ on the box model only, not for any engine tier.");

link("kept_read1_s3.led_to.meet_rule", r("conformance.unify.kept_read1.s3"), "led_to", r(P + "choice.meet_rule"),
  "The older: \"The stake would still have to fix the plane's place within a frame and the order of turn and hop.\" The newer fixes the order within a hop: \"within a hop both hop, then the meeting, then the reads\".");

link("rca_contact_tier_s0.led_to.meet_when", r("conformance.unify.rca_contact_tier.s0"), "led_to", r(P + "choice.meet_when"),
  "The older: \"With the second walker moved one site away, into a parity sector that cannot meet, interacting and free outputs agreed exactly.\" The newer fixes what meeting is before anything is computed: \"the same site after the same hop, both walkers having hopped. Crossing, two visits to one site at different hops, and a meeting between one walker's hop and the other's are not the rule\". The older had no plan sealed before and is not stood on.");

link("rca_kernel_bridges_s1.led_to.hop_map", r("conformance.unify.rca_kernel_bridges.s1"), "led_to", r(P + "choice.hop_map"),
  "The older: \"The rs_* trajectory contacts do not enter that loop, so the dilute singlet results belong to a different operator.\" The newer ties the box's lone beat to the operator the engine's referee runs: \"The plan fixes G4's map to the engine's referee as q -> q0 - i q.sigma ... list_from(0) = beat_list() in matrix order\".");

link("kept_read1_s2_2.led_to.gates", r("conformance.unify.kept_read1.s2_2"), "led_to", r(P + "choice.gates"),
  "The older: \"its plant was convicted only through rounding of phases, since a common shift leaves F unchanged in exact arithmetic.\" The newer: \"The plan's gates, each with a planted fault that fails by an error in what it breaks\", G3's plants \"refuted by proofs that exist now\".");

link("closure4_s0.led_to.split", r("conformance.gravity.closure4.s0"), "led_to", r(P + "choice.split"),
  "The older: \"Plant (i) missed, because the constructed inclusion-exclusion superposition was not pair-equal\". The newer puts the occupancy-three term in A9b-2 (\"the term at occupancy three by exact enumeration on Z_3^3\"), where the stake's section 12 reads the triple against its pair marginals \"with pair-equality checked exactly first (the closure4.s0 lesson)\".");

link("triple_invisible.led_to.split", r("found.a9a.local_state.proof.triple_invisible"), "led_to", r(P + "choice.split"),
  "The older: \"The counting polynomial triple n = n(n-1)(n-2)/6 is 0 for every n <= 2 and is 1 at n = 3\". The newer: \"A9b-2 holds the term at occupancy three by exact enumeration on Z_3^3\"; A9b-1's pair statements say nothing of that term, which every pair test is blind to.");

link("rca_n_walker_s4_2.led_to.split", r("conformance.unify.rca_n_walker.s4_2"), "led_to", r(P + "choice.split"),
  "The older: \"Pair tests alone cannot establish uniqueness of the extension. A possible extra term vanishes on occupancies 0, 1 and 2 and is one at 3.\" The newer keeps A9b-1 to the pair and sends that term to A9b-2 (\"the term at occupancy three by exact enumeration on Z_3^3\"), where the stake names two readings of the rule that agree at two (C-PAIR, C-SET).");

link("a9a_read_occ3.led_to.split", r(A2 + "read.occ3"), "led_to", r(P + "choice.split"),
  "The older: \"OCC3 reads OCC3-SPLIT-BOTH under Q1 reading (a) and OCC3-SPLIT-BY-CELL-ONLY under reading (b)\". The newer sends occupancy three, and so the unruled Q1 reading it depends on, to A9b-2: \"A9b-2 holds the term at occupancy three ... the occupancy-graded space with the lone restriction derived on it\".");

link("l83.led_to.split", r("steelman.l83.finite_density_owed"), "led_to", r(P + "choice.split"),
  "The older: \"Owed: the finite-density read on kernel_relational_simd.wasm (44), the finite-density CP read (131, 135) ...\". The newer: A9b-2 holds \"the finite-density state written down\"; A9b-1 runs nothing at density and the read stays owed.");

link("relational_return_algebra1_s3_3.led_to.split", r("conformance.unify.relational_return_algebra1.s3_3"), "led_to", r(P + "choice.split"),
  "The older: \"a lone two-walker contact in an empty periodic box dilutes as 1/L^3 ... finite-density many-body encounters or View B gauge links are owed\". The newer reads two walkers on one box (L = 3) in A9b-1 and puts \"the finite-density state written down\" in A9b-2, not run at density.");

link("rca_contact_tier_s4_3.led_to.split", r("conformance.unify.rca_contact_tier.s4_3"), "led_to", r(P + "choice.split"),
  "The older: \"The pair API is a two-particle restriction ... Neither a dynamical gauge field nor a many-body state follows from it alone.\" The newer writes A9b-1's pair on its own box model and gives the many-body state to A9b-2: \"the occupancy-graded space ... and the finite-density state written down\".");

// ---- rests_on grounds the new records were missing -----------------------------------------------------------------
const addRests = (id, ref, how) => {
  const o = load(id);
  if (!o.grounds.some((g) => g.role === "rests_on" && g.ref.record === ref)) o.grounds.push({ role: "rests_on", ref: r(ref), how });
  save(o);
};
addRests(P + "choice.model_read", "steelman.l75.thirds_whole_kept_reader",
  "the forced reader, kept across the beat, which the plan takes as its read; amber with four against; taken as generated, not re-checked");
addRests(P + "choice.starts", P + "proof.k0_spine",
  "the k = 0 starts are printed apart because there the lone beat is Paid0's scalar law");
addRests(P + "choice.controls", P + "proof.product_keeps_product",
  "C-PRODUCT-ENCOUNTER is a tautology control by this proof");
for (const n of ["1", "2", "3"])
  addRests(P + "choice.gates", P + `proof.plant_l${n}_false`, `G3's plant P-L${n} is refuted by this proof`);
console.log("links and grounds written");
