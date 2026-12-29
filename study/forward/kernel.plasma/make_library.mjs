#!/usr/bin/env node
// The plan's proofs as they stand in the library. The plan of brief 47 (records at cfd43f2d, links at 6c70a595) held
// four statements that were scratch drafts in lean_holes/ and two whose other half was there. The eight link files
// now carry all six, and eight more that the brief's basis names. This step writes one proof record for each, at
// the commit that carries the Lean (LEAN) and the brief as it stands with them (DOCS), and a link from each new
// record to the older one it replaces or qualifies. It changes no older record.
// Every phrase in double quotes in a "because" is looked for in the two records the link joins; a miss stops the script.
// The line of each theorem and of the brief's row is found in the file at its commit, and a miss stops the script.
//   node make_links.mjs && node make_library.mjs && node needs_another_look.mjs
import { readFileSync, writeFileSync, readdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), rec = join(here, "records");
const LEAN = "a15f88234a19060a8c7fd22ff30e715f1f7e1694";
const DOCS = "52a080ac6cba8a326e0f81effa57b84c13636fe1";
const AUTHOR = "CIRISHolon forward study, Claude Fable 5.2", P = "kernel.plasma.";
const BRIEF = "engine/kernel/briefs/CHARGE.md";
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
  const hit = lines(DOCS, BRIEF).map((l, i) => [l, i + 1]).filter(([l]) => l.includes(needle) && l.endsWith("| library, not CI |"));
  if (hit.length !== 1) throw new Error(`the brief's basis names ${needle} on ${hit.length} rows at ${DOCS.slice(0, 8)}`);
  return hit[0][1];
}
const LIB = " In the library: the root file imports it, and the whole library was built with it on one machine on 2026-12-29, the axiom audit run after. CI's Lean job has not run on it, and conformance/unify/LINK_FIELD_PAID.md says that until it passes nothing there is on the record as proved. Taken as generated, not re-checked: the theorem was seen where named and read as text. No person has reviewed it.";
const TAG = " The new theorem was checked on one machine only; CI's Lean job has not run on it and no person has reviewed it. The older record is left as it was written.";

for (const f of readdirSync(rec)) if (f.startsWith(P + "proof.lib.") || f.startsWith(P + "link.lib.")) rmSync(join(rec, f));
let np = 0, nl = 0;
// One proof record: id, the Lean file and theorem, the phrase of the brief that names it, what it says, where it holds.
function proof(id, file, name, needle, says, when) {
  save({
    spec: "ciris/study/0", type: "statement", id: P + "proof.lib." + id, author: AUTHOR, held: "reported", kind: "proof",
    field: "nature", found: "2026-12-29", says, about: { what: "model", name: `${file}.${name}` }, when: when + LIB,
    strength: "proved",
    grounds: [
      { role: "source", ref: place(DOCS, BRIEF, `line ${briefLine(needle)}, the brief stands on it here`) },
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
  "On C^2 with the three Pauli matrices. The general theorems of the link files hold for every spin rule with orthogonal parts, so with this one each is a statement about the walk the kernel steps. It says nothing of the module's bytes.");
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
  "With the phase for the charge and a spin rule whose two parts are orthogonal, the angle theta more on one link changes the overlap of the step with the step in the changed links: its imaginary part, summed over the sites where the parts that cross that link arrive, is the sine of theta times the current through the link.",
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

console.log(`${np} proof records and ${nl} links written at Lean ${LEAN.slice(0, 8)}, brief ${DOCS.slice(0, 8)}`);
