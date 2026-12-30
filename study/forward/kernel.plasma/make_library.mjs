#!/usr/bin/env node
// The plan's proofs as they stand in the library. The plan of the brief for charge on the links (brief 47 when its
// records were made at cfd43f2d and its links at 6c70a595; brief 48 since main took 47) held four statements that were
// scratch drafts in lean_holes/ and two whose other half was there. The twelve link files now carry all six, eight
// more that the brief's basis names, and the encounter, the filled sea, any number of walkers and a field that changes
// in time, on the links, which the record page conformance/unify/LINK_FIELD_PAID.md holds row by row. This step writes one proof
// record for each, at the commit that carries the Lean (LEAN), with the brief or the page as it stands with them
// (DOCS), and a link from a new record to the older one it replaces, qualifies, supports or stands beside. It changes
// no older record.
// Every phrase in double quotes in a "because" is looked for in the two things the link joins; a miss stops the script.
// The line of each theorem, of the brief's row and of the page's is found in the file at its commit, and a miss stops
// the script.
//   node make_links.mjs && node make_library.mjs && node needs_another_look.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), rec = join(here, "records"), forward = dirname(here);
const STUDY = process.env.STUDY || "/Users/macmini/CIRISStudy";
const LEAN = "ac84da2e25e1e1e365cb4b77e4a86e20b3025078";
const DOCS = "403d3ad8b9138b4af96ff6c5fe126b48e03a8ef6";
const MAIN = "b0723690f0576d9de0c4c1f0a2d82c28b28fb565";
const AUTHOR = "CIRISHolon forward study, Claude", P = "kernel.plasma.";
const BRIEF = "engine/kernel/briefs/CHARGE.md", PAGE = "conformance/unify/LINK_FIELD_PAID.md";
const show = (commit, path) => execFileSync("git", ["show", `${commit}:${path}`], { cwd: here, encoding: "utf8", maxBuffer: 1 << 28 });
const place = (commit, path, at) => ({ place: { repo: "CIRISAI/CIRISHolon", commit, path, at } });
const save = (o) => writeFileSync(join(rec, o.id + ".json"), JSON.stringify(o, null, 1) + "\n");
const load = (id) => JSON.parse(readFileSync(join(rec, id + ".json"), "utf8"));
const cache = new Map();
const lines = (commit, path) => { const k = commit + ":" + path; if (!cache.has(k)) cache.set(k, show(commit, path).split("\n")); return cache.get(k); };
function leanLine(file, name) {
  const i = lines(LEAN, `lean/CIRISHolon/${file}.lean`).findIndex((l) => new RegExp(`^(theorem|def) ${name}( |$)`).test(l));
  if (i < 0) throw new Error(`no ${file}.${name} at ${LEAN.slice(0, 8)}`);
  return i + 1;
}
// The row of the brief's basis table that names the theorem: the rows of that table end with their standing.
function briefLine(needle) {
  const hit = lines(DOCS, BRIEF).map((l, i) => [l, i + 1]).filter(([l]) => l.includes(needle) && l.endsWith("| library |"));
  if (hit.length !== 1) throw new Error(`the brief's basis names ${needle} on ${hit.length} rows at ${DOCS.slice(0, 8)}`);
  return hit[0][1];
}
// The row of the record page that names the theorem.
function pageLine(row, name) {
  const hit = lines(DOCS, PAGE).map((l, i) => [l, i + 1]).filter(([l]) => l.startsWith(`| ${row} |`) && l.includes("`" + name + "`"));
  if (hit.length !== 1) throw new Error(`the page's row ${row} names ${name} on ${hit.length} lines at ${DOCS.slice(0, 8)}`);
  return hit[0][1];
}
// Where an older record is held: the two harvested stores, or another forward study on this branch.
const dirs = [rec, join(STUDY, "fields/nature/holon/store/records"), join(STUDY, "fields/nature/holon-documents/store/records"),
  ...readdirSync(forward).filter((d) => d !== "kernel.plasma").map((d) => join(forward, d, "records"))];
const find = (id) => { const p = dirs.map((d) => join(d, id + ".json")).find(existsSync); if (!p) throw new Error("no record " + id); return JSON.parse(readFileSync(p, "utf8")); };
// The line of a table's row, by its task, in GANTT.md at main.
function ganttLine(task) {
  const hit = lines(MAIN, "GANTT.md").map((l, i) => [l, i + 1]).filter(([l]) => l.startsWith(`| ${task} |`));
  if (hit.length !== 1) throw new Error(`${task} is on ${hit.length} rows of GANTT.md at ${MAIN.slice(0, 8)}`);
  return hit[0];
}
const LIB = " In the library: the root file imports it, and the whole library was built with it on one machine on 2026-12-29, the axiom audit run after. CI's Lean job passed on it at 5b80800bc (run 52653209878, 2026-12-30). Taken as generated, not re-checked: the theorem was seen where named and read as text. No person has reviewed it.";
const TAG = " The new theorem was checked on one machine and by CI's Lean job at 5b80800bc (run 52653209878, 2026-12-30); no person has reviewed it. The older record is left as it was written.";

for (const f of readdirSync(rec)) if (f.startsWith(P + "proof.lib.") || f.startsWith(P + "link.lib.")) rmSync(join(rec, f));
let np = 0, nl = 0;
// One proof record: id, the Lean file and theorem, where it is named (a phrase of the brief, or a row of the record
// page as { row }), what it says, where it holds.
function proof(id, file, name, needle, says, when) {
  save({
    spec: "ciris/study/0", type: "statement", id: P + "proof.lib." + id, author: AUTHOR, held: "reported", kind: "proof",
    field: "nature", found: "2026-12-29", says, about: { what: "model", name: `${file}.${name}` }, when: when + LIB,
    strength: "proved",
    grounds: [
      { role: "source", ref: needle.row ? place(DOCS, PAGE, `line ${pageLine(needle.row, name)}, row ${needle.row}`)
        : place(DOCS, BRIEF, `line ${briefLine(needle)}, the brief stands on it here`) },
      { role: "proof", ref: place(LEAN, `lean/CIRISHolon/${file}.lean`, `${name}, line ${leanLine(file, name)}`) },
    ],
    native: { id: `${file}.${name}` },
  });
  np++;
}
function link(newId, relation, oldId, because) {
  const a = load(P + "proof.lib." + newId), b = load(P + "proof." + oldId), t = [a.says, a.when, b.says, b.when].join(" ");
  for (const m of because.matchAll(/"([^"]+)"/g)) for (const s of m[1].split(" ... "))
    if (!t.includes(s)) throw new Error(`${newId}: not found in either record: ${s}`);
  save({ spec: "ciris/study/0", type: "link", id: `${P}link.lib.${newId}.${relation}.${oldId}`, author: AUTHOR,
    from: { record: a.id }, relation, to: { record: b.id }, because: because + TAG });
  nl++;
}

// A link from a new record to anything older: a record by its id, or a row of GANTT.md at main.
function linkOut(newId, relation, name, to, because) {
  const a = load(P + "proof.lib." + newId);
  let ref, old;
  if (to.record) { const b = find(to.record); ref = { record: b.id }; old = [b.says, b.when].join(" "); }
  else { const [l, n] = ganttLine(to.gantt); ref = place(MAIN, "GANTT.md", `line ${n}, ${to.gantt}`); old = l; }
  const t = [a.says, a.when, old].join(" ");
  for (const m of because.matchAll(/"([^"]+)"/g)) for (const s of m[1].split(" ... "))
    if (!t.includes(s)) throw new Error(`${newId}: not found in either: ${s}`);
  save({ spec: "ciris/study/0", type: "link", id: `${P}link.lib.${newId}.${relation}.${name}`, author: AUTHOR,
    from: { record: a.id }, relation, to: ref, because: because + TAG });
  nl++;
}

// ---- the four statements that were scratch drafts -------------------------------------------------------------------
proof("ramp_dress_period", "LinkField", "ramp_dress_period", "`LinkField.ramp_dress_period`",
  "The site phase that grows by the angle theta_a a half-cell along each axis takes every field of the torus of side L to a field of that torus exactly when L times theta_a turns no value, on every axis.",
  "For any charge action. Both directions. This is what makes a uniform link angle a transformation of the torus.");
link("ramp_dress_period", "replaces", "ramp_dress_period",
  "The same statement, word for word: \"exactly when L times theta_a turns no value, on every axis\". The older stood on \"a scratch draft in study/forward/kernel.plasma/lean_holes/\"; the newer is a theorem of LinkField.lean, which the root imports.");

proof("twist_conjugate", "LinkField", "twist_period", "`LinkField.ramp_dress_period`",
  "On the torus of side L, where L times the angle theta_0 turns no value, the walk in the uniform link angle theta + theta_0 is the walk in theta dressed by a site phase that is a bijection of the torus's fields.",
  "For any charge action and any list of steps. The hypothesis is on what the angle does: L times theta_0 turns no value. For the phase that is every angle with L theta_0 a whole number of turns (LinkField.phase_whole_turns; for a value that is not zero only those, LinkField.phase_turns_nothing_only), and for quarter turns every k with 4 dividing L k (LinkKernel.kernel_twist_period).");
link("twist_conjugate", "replaces", "twist_conjugate",
  "The same statement: \"the walk in the uniform link angle theta + theta_0 is the walk in theta dressed by a site phase that is a bijection of the torus's fields\". The older was \"a scratch draft\" with \"the hypothesis moved from the angle to what it does\"; the library's twist_period now has that hypothesis itself.");

proof("quarter_period", "LinkKernel", "words_turn_nothing_iff", "`LinkKernel.words_turn_nothing_iff`",
  "For fields of charges q_w in one field of quarter turns, L links of k quarter turns each turn no value of any field exactly when 4 divides q_w times L times k, for every field w.",
  "Both directions, for any set of fields and the kernel's own spin rule. With the charge counted in thirds, as the brief counts it, q_w is the field's n and the condition is the brief's: 4 divides n L k.");
link("quarter_period", "replaces", "quarter_dress_period",
  "The older has \"One direction only\" and \"for one angle k\". The newer has both directions and the charge in it: \"exactly when 4 divides q_w times L times k\". The older was \"a scratch draft\"; the newer is a theorem of LinkKernel.lean.");

proof("torus_step", "LinkKernel", "onTorus_linkHop_links", "`LinkKernel.onTorus_linkHop_links`",
  "In links of period L along every axis, a step takes a field of period L to a field of period L.",
  "For any spin rule, any charge action and any periodic links. The brief uses it to read the infinite grid's theorems at the torus's own sites. With a ledger of period L the sub-step with its deposit keeps the ledger's period (LinkKernel.ledger_onTorus).");
link("torus_step", "replaces", "torus_step",
  "The same statement, word for word: \"a step takes a field of period L to a field of period L\". The older was \"a scratch draft\"; the newer is a theorem of LinkKernel.lean.");

// ---- the two whose other half was a scratch draft ------------------------------------------------------------------
proof("links_needed_both", "LinkJoin", "links_needed_both", "`LinkJoin.links_needed_both`",
  "If the site phases alone, without the links, pass through one step for every field, then the phases at the step's two ends act alike on every value.",
  "Exact, on the infinite grid Z^3, for any spin rule and any charge action that commutes with it, and a step of any number of half-cells. It is on every value: the part that moves up and the part that moves down together.");
link("links_needed_both", "qualifies", "links_needed",
  "The older is \"stated for the part that moves up only\" and puts the other part in a scratch file. The newer is in the library and is on both parts: \"act alike on every value\".");

proof("bare_pair", "LinkJoin", "bare_pair_sector", "`LinkJoin.bare_pair_sector`",
  "Two opposite charges q and -q some half-cells apart with no field on the links miss Gauss's law at the first charge's site by exactly -q.",
  "Exact, on the infinite grid Z^3, for a separation of at least one half-cell. LinkGauss.dressed_pair is the same pair with its string of field, which solves the law.");
link("bare_pair", "qualifies", "bare_charge",
  "The older is \"of one charge\" and puts the pair in a scratch file. The newer is the pair's statement in the library: the two charges \"miss Gauss's law at the first charge's site by exactly -q\".");

// ---- eight more that the brief's basis names ----------------------------------------------------------------------
proof("pauli", "LinkKernel", "orth_pauli", "`orth_pauli`",
  "S1's rule, the projection (1 + sigma_a)/2 moving up axis a and (1 - sigma_a)/2 moving down, is a spin rule of the walk, and its two parts are orthogonal on every axis.",
  "On C^2 with the three Pauli matrices. The general theorems of the link files hold for every spin rule that meets the conditions each one names; this rule's two parts pass complex numbers and are orthogonal, so with this one each is a statement about the walk the kernel steps. It says nothing of the module's bytes.");
proof("whole_step", "LinkKernel", "whole_step_xy", "`LinkKernel.whole_step_xy`",
  "In links of quarter turns, the sub-step along the first or the second axis, carried without its halving, takes a field whose parts are whole numbers at every site to such a field; the sub-step along the third axis does so with no doubling.",
  "For the kernel's own spin rule and links of any whole number of quarter turns. The third axis is LinkKernel.whole_step_z. Whole numbers here are the Gaussian integers' two parts.");
proof("kernel_gauss", "LinkKernel", "kernel_gauss_doubled", "`LinkKernel.kernel_gauss_doubled`",
  "For several fields of charges q_w in one field of quarter turns, with the kernel's spin rule, the values doubled on the site and the ledger multiplied by 4 after its deposit, the Gauss residual after the sub-step is 4 times the residual before, at every site.",
  "Exact, on the infinite grid Z^3; it is the sub-step along the first two axes. The third axis, with no doubling, keeps the residual itself (LinkKernel.kernel_gauss_plain). A residual of 0 stays 0.");
proof("torus_neutral", "LinkLedger", "torus_neutral", "`LinkLedger.torus_neutral`",
  "Where Gauss's law holds on one period of a torus of side L and each component of the links' field has the period L along its own axis, the total charge of the period is zero.",
  "For values in any additive group. So a lone charge cannot stand on the torus with Gauss's law solved, which is why the tier's sets are neutral.");
proof("current_is_response", "LinkJoin", "current_is_response", "`current_is_response`",
  "With the phase for the charge and a spin rule whose two parts pass complex numbers and are orthogonal, the angle theta more on one link changes the overlap of the step with the step in the changed links: its imaginary part, summed over the sites where the parts that cross that link arrive, is the sine of theta times the current through the link.",
  "Exact, for the norm density, any links and any field, one step and one link. The derivative in theta at zero is the current (LinkJoin.current_is_derivative). The response of a whole beat is not summed, and a read built of hops carries a current that is not here.");
proof("whole_ledger", "LinkKernel", "whole_ledger_xy", "`whole_ledger_xy`",
  "For fields whose parts are whole numbers at every site, in links of quarter turns with the kernel's spin rule, a ledger of whole numbers is a ledger of whole numbers after the doubled sub-step along the first or the second axis with its deposit and its factor 4.",
  "For any whole-number charges q_w. Along those two axes a part carries a half, and four times its density is a whole number (LinkKernel.deposit_half, wholeR_deposit_xy). The third axis, with no doubling and no factor, is LinkKernel.whole_ledger_z. No value is rounded.");
proof("twist_differs", "LinkKernel", "twist_gate_differs_side_six", "`twist_gate_differs_side_six`",
  "On the torus of side 6, for one field of charge 3 with the kernel's spin rule, the walk of one hop of the side is back at its start after one pass with no link and is not in a uniform link of one quarter turn.",
  "Exact. The read, whether the walk returns, is unchanged by every dress of the torus's fields (LinkTwist.dressBlind_returnsAt), so one quarter turn is no period of such reads on side 6, where two quarter turns meet the period's condition (LinkKernel.twist_gate_side_six). It is one hop of six half-cells along the third axis and not the kernel's frame: the gate's own read is a run.");
proof("gate_round", "LinkKernel", "gate_round_one", "`gate_round_one`",
  "On the torus of side 6, for two fields of charges 3 and -3 with the kernel's spin rule and one quarter turn on every link along the first axis, three steps of two half-cells along that axis take both fields to minus themselves, at every site and from every start.",
  "Exact. With no link and with two quarter turns the same three steps bring both fields back (LinkKernel.gate_round_none, gate_round_two), and with three quarter turns they give minus again (LinkKernel.gate_round_three). Three steps of two are one step of six (LinkField.linkHop_linkHop), once round the side. The steps, the fields and the link are those of the brief's script round. The module's stored numbers carry a factor 8 from the three doublings, and the brief's model returns 8, -8, 8 and -8 times the start.");

// ---- the encounter on record, in a field on the links ---------------------------------------------------------------
proof("encounter_gauge", "LinkMeet", "encounter_gauge_words", { row: "L23" },
  "Two walkers under ENCOUNTER-1's rule, each with a word that carries a whole-number charge, in one field of angles on the links of Z^3: the walk of the pair transformed at its sites, in the links transformed with them, is the transformed walk, at every strength of the meeting and of the reads.",
  "Exact, on the infinite grid Z^3, for any list of hops, every site function, every field of angles on the links and every relation that says where the two meet, with the charges acting by the numbers of a character, as the phase with real angles and the quarter turns do. ENCOUNTER-1 is of one word; here its meeting and its reads are put on words that they leave as they are. On the torus of every side it is LinkMeet.torusEncounter_gauge. Whether a meeting moves a charge is A10's question and is not answered here.");
linkOut("encounter_gauge", "qualifies", "gantt_b7a", { gantt: "B7a" },
  "The older asks for \"the local gauge transformation on sites and links and the Gauss constraint the beat commutes with\" from \"the encounter rule, contact included\", and calls the row blocked. The newer has the transformation for ENCOUNTER-1's rule, \"at every strength of the meeting and of the reads\"; the constraint is LinkMeet.encounter_commutes_gauss. Which rule the walk takes at every occupancy stays open, so B7a is not closed. The line is the research lead's to change.");

proof("encounter_gauss", "LinkMeet", "encounter_commutes_gauss", { row: "L23" },
  "With the links' own field in the amplitude and a charge on each walker's word, the beat of two walkers under ENCOUNTER-1's rule, its meeting and its reads included, commutes with the multiplication by every number read off the pair's Gauss function, the projector on a sector of the constraint among them.",
  "Exact, on the infinite grid Z^3, for any list of hops, charges in any additive group and every strength of the meeting and of the reads. The words are left as they are. On a torus of every side it is LinkMeet.torusFlux_commutes_gauss, and on a finite torus the constraint generates the transformation, for charges and a links' field in whole numbers (LinkMeet.twave_gauge).");

proof("frozen_beat", "LinkMeet", "frozen_beat", { row: "L17" },
  "With no field on the links, the walk of LinkMeet.lean on the torus of side 3 along the fifteen hops of the beat is the frozen matrix Encounter.pairBeat on each word's state.",
  "Exact, for every strength of the meeting and of the reads. Encounter.lean is ENCOUNTER-1's frozen file, unmodified; LinkMeet.lean imports it, and so it is in the library's build. With the two meeting where they share a site of the box, the grid's own walk on the pair's fields of period 3 is the same beat (LinkMeet.frozen_on_grid).");
linkOut("frozen_beat", "related", "a9b_thing", { record: "found.a9b.encounter.thing" },
  "The older's walkers are on \"Z_3^3 (periodic), spin one half, one word, labelled, each with its own reader bit\", and its beat of two is pairBeat. The newer: that matrix \"on each word's state\" is LinkMeet's walk on the torus of side 3 with no field on the links, so what LinkMeet proves there with a field on the links is about the older's beat with a field put on its box's links.");

// ---- the filled sea's energy, the read RCA-GAUGE-CONE-1 makes ------------------------------------------------------
proof("sea_ward", "LinkSea", "sea_ward", { row: "L22" },
  "The energy of a filled sea on a torus of side n, the sum of the walk's negative quasienergies with one unit of the charge on every component, is the same in a field of real angles on the links and in that field with the change of a site function of the torus added.",
  "Exact, for one walker's levels, any list of hops and of on-site reads, each read one complex-linear map that is the same at every site, and every side. So the static response to such a change is zero, the contact term's part in it (LinkSea.sea_ward_response), at every wave number and amplitude (LinkSea.sea_ward_wave). A field that changes in time is not here; it is LinkTime.time_ward's.");
proof("sea_lengthwise", "LinkSea", "sea_lengthwise_wave", { row: "L22" },
  "A wave on the links of one axis that varies along that same axis leaves the energy of a filled sea on a torus of side n at its value, at every amplitude, for every number of turns round the side that n does not divide.",
  "Exact, for the same sea, with uniform angles on the other axes or none. Each hop gathers the angles of the links it crosses one by one. For the beat of RCA-GAUGE-CONE-1's amendment 1 it is LinkSea.rcaSea_lengthwise, and for its repeat's LinkSea.rcaPlaces_sea. The run did not read this response: its K_xx(0, q) is for a field that varies across its axis.");
proof("sea_period", "LinkSea", "rcaSea_differences", { row: "L22" },
  "For the beat of RCA-GAUGE-CONE-1's amendment 1, the second differences in the twist of the filled sea's energy sum to zero over one period, 2 pi / n on a torus of side n, along every axis, at every strength of its encounter, for every number of steps and about every start.",
  "Exact, with no smoothness asked. The energy has that period (LinkSea.rcaSea_period) and the sum telescopes, so what it says of the energy is the period. The second derivative averages to zero where the energy is smooth (LinkSea.sea_curvature_average_zero); on this beat a level is on the cut at half the period on side 6 (LinkSea.rca_cut_at_half_period).");
linkOut("sea_period", "qualifies", "rca_gauge_cone1_s1_2", { record: "conformance.unify.rca_gauge_cone1.s1_2" },
  "The older's amendment calls K_xx(0,0) \"the twist curvature: zero in the twist average\". The newer proves that for the run's own beat and for \"the second differences in the twist\"; for the second derivative it holds where the energy is smooth. It says nothing of the value -136.23 on one grid. The twist-averaged run is owed, and the comparison is disputed and waits for a person.");
proof("gapped_sea", "LinkSea", "gapped_sea_curvature", { row: "L22" },
  "On the torus of side N = 2n, the sea of the beat of two hops of n along one axis with one rotation by m between them in the plane of the two spin parts the hop sends forward and back has the curvature -N^5 cos m / |sin m| in the twist at twist zero, the twist along that axis, and that curvature integrates to zero over one period of the twist.",
  "Exact, for sin m not zero, where no level is at 0 or at pi at any twist. It is a small beat chosen for its closed form and not the run's. A site it is -N^2 cos m / |sin m| at twist zero.");
linkOut("gapped_sea", "qualifies", "rca_gauge_cone1_s1_2", { record: "conformance.unify.rca_gauge_cone1.s1_2" },
  "The older: \"K_xx(0,0) was -136.23 against 1e-11\". The newer is a sea with a gap whose curvature is \"-N^5 cos m / |sin m| in the twist at twist zero\" and \"integrates to zero over one period of the twist\", so a curvature at twist zero that is not zero is no failure of an identity. It is another beat, does not give the number's size, and leaves the red per-k gate (\"worst 0.561 against 1e-7\") as it stands.");

// ---- any number of walkers that meet -------------------------------------------------------------------------------
proof("crew_gauge", "LinkCrew", "crew_gauge_words", { row: "L24" },
  "Any number of walkers, each with a word that carries a whole-number charge, in one field of angles on the links: under every rule where they stand that leaves the words as they are and passes complex numbers, the walk of the transformed walkers in the transformed links is the transformed walk.",
  "Exact, on the infinite grid and on a torus of every side, for any number of walkers at one site, any list of hops and charges that act by the numbers of a character. The rule's strength and its dependence on the places and on the words are free. ENCOUNTER-1's pair is the crew of two (LinkCrew.pair_is_crew). In general a rule passes exactly when it commutes with the angles that are equal for walkers on one site (LinkCrew.crewRule_covariant_iff). Which rule the walk takes is A9b's question.");
proof("crew_gauss", "LinkCrew", "crewFluxRule_commutes_iff", { row: "L24" },
  "A linear rule where any number of walkers stand, over finitely many words, commutes with the multiplication by every number read off their Gauss constraint exactly when it keeps the charge held at each site.",
  "Both directions, with the links' own field in the amplitude, on the infinite grid and on a torus of every side, for charges in any additive group. A hand-over of two walkers' words at one site, where one table of charges serves every walker, is such a rule (LinkCrew.handover_keepsHeld). For whole-number charges it then passes the local transformation too (LinkCrew.keepsHeld_keepsCrew).");
linkOut("crew_gauss", "related", "gantt_a10", { gantt: "A10" },
  "The older: \"Decide whether an encounter acts on the copy index or changes a charge.\" The newer decides neither. It is the test for a rule that changes a charge: it commutes with the constraint \"exactly when it keeps the charge held at each site\". A rule that acts on the copies and leaves the words as they are has none to pass (LinkCrew.wordwise_commutes).");
proof("kind_levels", "LinkCrew", "kindLevels_gauge", { row: "L24" },
  "For any number of alike walkers with one table of charges that all hop at every sub-step, under a rule that passes their turns, the levels of each kind of state that an exchange of walkers tells apart are the same in a field on the links and in that field with the change of a site function added.",
  "Exact, on the infinite grid and on a torus of every side, for whole-number charges. On a torus of side n those levels are also left by a field along its own axis that sums to zero round the side (LinkCrew.kindLevels_lengthwise) and by one period of the twist (LinkCrew.kindLevels_twist). Under a rule that treats them alike and passes complex numbers the walk keeps each kind (LinkCrew.kind_kept).");
proof("most_four", "LinkCrew", "most_four_on_a_site", { row: "L24" },
  "In the kind of state that an exchange of two walkers multiplies by minus one, each walker holding a spin and a reader bit of its own, a state is zero where more than four walkers of one word stand on one site; with one reader bit at the site it is zero where more than two do.",
  "Exact, for any number of walkers in all, on the infinite grid and on a torus of every side. The second part is LinkCrew.most_two_on_a_site. The count is of the states, whatever the rule. Which kind the walkers are, and where the bit sits, is A9a's question, and no theorem here chooses.");
linkOut("most_four", "supports", "a9a_occ3", { record: "found.a9a.local_state_2.read.occ3" },
  "The older counts three walkers of one word on one fine cell: \"at the fine cell under exclusion none 0, site 0, walker (a) 4 and walker (b) 0\". The newer, for any number of walkers: with the bit at the site a state is zero \"where more than two do\", so three give 0, and with a bit of each walker's own it is zero only \"where more than four walkers of one word stand on one site\", so three are allowed.");

proof("read_passes", "LinkCrew", "read_passes", { row: "L24" },
  "A walker's read built of hops, the value less a share of twice its turn, with the links' angles on the read's own hops, passes the local transformation at any number of walkers, where its share passes the walkers' turns.",
  "Exact, on the infinite grid and on a torus of every side, for every hop of the read and in every field on the links. With the links' own field in the amplitude such a read commutes with every number read off the walkers' Gauss function that its share passes (LinkCrew.crewFluxRead_mul). For one walker on the grid twice its turn is LinkTurn's (LinkTime.solo_twice), and the read with its share is LinkJoin.linkShare (LinkTime.solo_share). Every beat made of moves that pass, this read among them, passes (LinkCrew.moves_gauge).");
linkOut("read_passes", "qualifies", "gantt_b7a", { gantt: "B7a" },
  "The older asks for the transformation \"in Lean, extending `LinkRead`\", and says that file \"holds only that a pure gauge leaves the read's turn unchanged\". The newer has a read built of hops \"with the links' angles on the read's own hops\", at any number of walkers, where its share passes; no theorem takes `LinkRead`'s finite matrices to the walk. Which rule the walk takes stays open, so B7a is not closed. The line is the research lead's to change.");

// ---- a field on the links that changes in time ---------------------------------------------------------------------
proof("time_ward", "LinkTime", "time_ward", { row: "L25" },
  "In a field of angles on the links that changes from sub-step to sub-step, with an angle in time at every site, take any number of walkers under moves that the transformation passes, from a start that a function of the sites and the time, as it starts, transforms. The change of that function moves no read that the transformation leaves as it is, at any amplitude and after any number of sub-steps.",
  "Exact, on the infinite grid and on a torus of every side. A hop passes, and so does a rule where the walkers stand that passes their turns. A density that the charges keep is such a read, and so is each part of a walker's current (LinkTime.kept_parts, LinkTime.solo_reads_kept). It says nothing of the answer to a field that is no such change.");
proof("wave_for_wave", "LinkTime", "wave_for_wave", { row: "L25" },
  "At every wave number of a torus and every frequency, a wave on the links of size 2 s sin(q/2) along each axis, q its angle a site there, does to every read that the transformation leaves as it is what a wave of size 2 s sin(W/2) on the links in time does, W its angle a sub-step, at every amplitude s.",
  "Exact, for any number of walkers that meet and moves that the transformation passes. The wave on the links is the change of a wave of the sites, and the start on that side is the one that this wave, as it starts, transforms; on the other side it is the start as it is. With the links held through each beat it is LinkTime.wave_by_beats, W the angle a beat. An angle in time the same at every site moves no such read (LinkTime.uniform_time); in the walk's equation, at a unit charge, its sum over the walk is minus the A_0 of RCA-GAUGE-CONE-1's stake (LinkTime.walk_equation).");
linkOut("wave_for_wave", "qualifies", "gantt_b11", { gantt: "B11" },
  "The older: \"Verify Ward identities with periodic site-phase pure gauges at allowed momenta and the contact term, on the instrument B8, B9 and B10 use\". The newer is that identity in Lean, \"At every wave number of a torus and every frequency\", so the instrument has two answers to form, each by itself, and to set side by side. The instrument and its run are owed, so B11 is not closed. The line is the research lead's to change.");

console.log(`${np} proof records and ${nl} links written at Lean ${LEAN.slice(0, 8)}, brief ${DOCS.slice(0, 8)}`);
