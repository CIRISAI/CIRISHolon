// Legs: each claim on the route to a milestone (a claim record tied to a task the milestone needs), weighed by what is
// consolidated under it. The weight is computed by fixed rules from the graph and the tree given; the tool judges
// nothing. What would help a weak leg is a reader's proposal, read from weak_links.json if it is there.
//
// The rules, in order (the first that applies):
//   grey, dotted     the claim's class is an identification or a ruling (config legs.grey_classes): it is the claim;
//   red, dashed      the class is owed, or nothing is on record under it (no theorem, no record it rests on);
//   thick green      a theorem found in the tree's Lean files states it, the class is derived and checked, and the
//                    theorem takes no measured, ruled or owed input and the claim rests on no record;
//   medium green     derived and checked GIVEN inputs: each record it rests on has evidence from two or more different
//                    experiments under rules sealed before and met at most, none missed, nothing against, and no
//                    measured Lean input lacks a record; ruled inputs are allowed and counted;
//   amber            anything else on record: one experiment, a rule sealed after, a derivation no machine checked, a
//                    near duplicate that disagrees, a measured input with no record, or something waits for a person.
// Width within a colour: the number of different experiments under the leg, capped.
import fs from "node:fs";
import path from "node:path";
import { drill } from "./clusters.mjs";

const uniq = (a) => [...new Set(a)];
export const ORDER = ["red", "amber, against", "amber", "grey", "medium green", "thick green"];
export const LEG_RULES = [
  ["thick green", "a checked theorem in the tree states it, with no measured, ruled or owed input; restatements folded in"],
  ["medium green", "derived and checked given inputs, each input evidenced by 2+ experiments under rules sealed before, met at most, nothing against"],
  ["amber", "one experiment, a rule sealed after, an unchecked derivation, a disagreeing near duplicate, or a wait for a person"],
  ["red", "owed, or nothing on record under it (no theorem named, no record, no derivation document)"],
  ["grey", "an identification or a ruling: it is the claim, neither weak nor strong"],
];

export function weighLeg(D, opts = {}) {
  const cfg = opts.cfg || {};
  const greyRe = new RegExp(cfg.grey_classes || "theory|definition|ruled|ruling|identification", "i");
  const cls = D.claim.class || "";
  const thms = D.proof.theorems.filter((t) => t.at);
  const unchecked = D.proof.theorems.filter((t) => !t.at).length + (/unchecked/.test(cls) ? 1 : 0);
  const leanIn = thms.flatMap((t) => t.inputs.filter((b) => !["hypothesis", "structure"].includes(b.kind)));
  const recs = D.evidence.filter((e) => !e.lean);
  const exps = uniq(recs.flatMap((e) => (e.near ? e.near.experiments : e.exact ? e.exact.experiments : [])));
  const cmp = recs.flatMap((e) => e.comparisons || []);
  const before = cmp.filter((c) => c.sealed === "before"), after = cmp.filter((c) => c.sealed === "after");
  const has = {
    theorems: { checked: thms.length, unchecked, folded: thms.reduce((a, t) => a + t.corollaries.length, 0) },
    derivations: D.derivations || 0,
    experiments: { count: exps.length, before: before.length, after: after.length, met: cmp.filter((c) => c.match === "met").length, missed: cmp.filter((c) => c.match === "missed").length },
    observations: D.observations || 0,
    rulings: leanIn.filter((b) => b.kind === "ruled").length + D.proof.ruled.length,
    identifications: greyRe.test(cls) ? 1 : 0,
    measuredLeanInputs: leanIn.filter((b) => b.kind === "measured").length,
    waits: D.waits || 0,
  };
  const against = D.claim.against.filter((a) => !/^disagree:/.test(a));
  const disagree = D.claim.against.filter((a) => /^disagree:/.test(a));
  let colour, why;
  const nothing = !D.proof.theorems.length && !recs.length && !leanIn.length && !has.derivations;
  if (greyRe.test(cls) && !/derived|measured/.test(cls)) { colour = "grey"; why = `class ${cls}`; }
  else if (/owed/.test(cls) || nothing) { colour = "red"; why = /owed/.test(cls) ? "class owed" : "nothing on record under it"; }
  else if (thms.length && /derived, checked/.test(cls) && !leanIn.some((b) => ["measured", "ruled", "owed"].includes(b.kind)) && !recs.length) { colour = "thick green"; why = `${thms.map((t) => t.theorem).join(", ")}, no input`; }
  else {
    const evidenced = (e) => e.near && e.near.experiments.length >= 2 && (e.comparisons || []).some((c) => c.sealed === "before" && c.match === "met") && !(e.comparisons || []).some((c) => c.match === "missed" || c.sealed === "after") && !(e.against || []).length;
    const ok = /derived, checked/.test(cls) && thms.length > 0 && !unchecked && recs.every(evidenced) && !leanIn.some((b) => b.kind === "measured" || b.kind === "owed") && !disagree.length && !has.waits;
    if (ok) { colour = "medium green"; why = `derived and checked given ${recs.length} evidenced input${recs.length === 1 ? "" : "s"}${has.rulings ? ` and ${has.rulings} ruling${has.rulings === 1 ? "" : "s"}` : ""}`; }
    else {
      colour = against.length ? "amber, against" : "amber";
      const r = [];
      if (exps.length === 1) r.push("one experiment");
      if (recs.length && !exps.length) r.push("inputs with no experiment");
      if (after.length) r.push(`${after.length} rule${after.length === 1 ? "" : "s"} sealed after`);
      if (recs.some((e) => e.near && (e.comparisons || []).length === 0)) r.push("an input with no rule");
      if (unchecked) r.push(D.proof.theorems.some((t) => !t.at) ? "a theorem named that the tree's Lean files lack" : "a derivation no machine checked");
      if (has.derivations && !thms.length && !recs.length) r.push(`${has.derivations} derivation document${has.derivations === 1 ? "" : "s"}, no checked theorem`);
      if (disagree.length) r.push("a near duplicate that disagrees");
      if (has.measuredLeanInputs) r.push(`${has.measuredLeanInputs} measured Lean input${has.measuredLeanInputs === 1 ? "" : "s"} with no record`);
      if (has.waits) r.push("waits for a person");
      if (!/derived, checked/.test(cls) && /measured/.test(cls)) r.push(`class ${cls}`);
      if (against.length) r.push(`${against.length} against`);
      why = r.join("; ") || `class ${cls}`;
    }
  }
  return { colour, why, has, width: Math.min(opts.cap || 6, Math.max(1, exps.length)), experiments: exps.length };
}

export function hasLine(h) {
  const p = [];
  p.push(`theorems ${h.theorems.checked} checked, ${h.theorems.unchecked} unchecked${h.theorems.folded ? ` (+${h.theorems.folded} folded)` : ""}`);
  p.push(`derivations ${h.derivations}`);
  p.push(`experiments ${h.experiments.count} (rules ${h.experiments.before} before, ${h.experiments.after} after; ${h.experiments.met} met at most, ${h.experiments.missed} missed)`);
  p.push(`observations ${h.observations}`, `rulings ${h.rulings}`, `identifications ${h.identifications}`);
  if (h.waits) p.push(`${h.waits} wait${h.waits === 1 ? "s" : ""} for a person`);
  return p.join("; ");
}

// the legs on the route to the path's target: claims tied to a task it needs
export function buildLegs({ C, m, v, tree, forward, config }) {
  const cfg = { ...(config.clusters || {}), ...(config.picture || {}), ...(config.legs || {}) };
  const pre = cfg.claim_prefix || "";
  const onRoute = new Set(v.all.map((t) => t.id));
  const succ = new Map();
  for (const t of v.all) for (const r of t.requires) { if (!succ.has(r)) succ.set(r, []); succ.get(r).push(t.id); }
  const down = (ids) => { const s = new Set(), st = [...ids]; while (st.length) { const x = st.pop(); for (const y of succ.get(x) || []) if (!s.has(y)) { s.add(y); st.push(y); } } return s; };
  const { byId } = C._c;
  const claims = [...byId.keys()].filter((id) => id.startsWith(pre));
  const disputed = m._g.disputed || { byStatement: new Map() };
  const obsRe = cfg.observation_what ? new Set(cfg.observation_what) : new Set(["value"]);
  const rd = (f) => { const p = path.resolve(forward || ".", f || ""); return f && fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null; };
  const help = rd(cfg.weak_links || "weak_links.json");
  const helpOf = (id, line) => { if (!help) return null; const xs = Array.isArray(help) ? help : help.legs || []; return xs.find((x) => x.claim === id || (line && x.line === line)) || null; };
  const legs = [];
  for (const id of claims) {
    const D0 = drill(C, m, { claim: id, tree, forward, cfg });
    const tasks = D0.claim.tasks.filter((t) => onRoute.has(t));
    if (!tasks.length) continue;
    const s = byId.get(id);
    const D = { ...D0,
      derivations: uniq((s.grounds || []).filter((g) => g.ref && g.ref.place && /\.md$/.test(g.ref.place.path) && !(cfg.claim_source && g.ref.place.path === cfg.claim_source)).map((g) => g.ref.place.path)).length,
      observations: D0.evidence.filter((e) => !e.lean && byId.get(e.record) && obsRe.has((byId.get(e.record).about || {}).what)).length,
      waits: [id, ...D0.evidence.map((e) => e.record)].reduce((a, r) => a + ((disputed.byStatement.get(r) || []).length), 0) };
    const w = weighLeg(D, { cfg, cap: cfg.width_cap || 6 });
    const dt = down(tasks);
    const downstreamLegs = claims.filter((c) => c !== id && (byId.get(c).grounds || []).some((g) => g.role === "rests_on" && g.ref && g.ref.record === id)).length;
    legs.push({ claim: id, says: s.says, line: D0.claim.line, class: D0.claim.class, tasks, next: uniq(tasks.flatMap((t) => succ.get(t) || [])), ...w, downstream: { tasks: dt.size, legs: downstreamLegs }, downstreamTasks: [...dt], help: helpOf(id, D0.claim.line) });
  }
  // downstream legs also through the route: claims tied to a task downstream of this leg's tasks
  const byTask = new Map(); for (const l of legs) for (const t of l.tasks) { if (!byTask.has(t)) byTask.set(t, []); byTask.get(t).push(l.claim); }
  for (const l of legs) l.downstream.legs += uniq(l.downstreamTasks.flatMap((t) => byTask.get(t) || [])).filter((c) => c !== l.claim).length;
  legs.sort((a, b) => ORDER.indexOf(a.colour) - ORDER.indexOf(b.colour) || b.downstream.legs - a.downstream.legs || a.claim.localeCompare(b.claim));
  const counts = {}; for (const l of legs) counts[l.colour] = (counts[l.colour] || 0) + 1;
  return { target: v.target, legs, counts, helpFile: help ? cfg.weak_links || "weak_links.json" : null, rules: LEG_RULES };
}

export function renderWeak(W, { all = false, top = 40 } = {}) {
  const L = [];
  L.push(`LEGS on the route to ${W.target}: ${W.legs.length} claims tied to a task it needs. ${Object.entries(W.counts).sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0])).map(([k, n]) => `${n} ${k}`).join(", ")}.`);
  L.push("Rules (fixed, computed, not a judgment):", ...W.rules.map(([k, r]) => `  ${k}: ${r}`));
  L.push(W.helpFile ? `"What would help" is read from ${W.helpFile}: a reader's proposal, not a record.` : `"What would help": no weak_links.json; the slot is left for a reader's proposal (a derivation, a theorem, an experiment, an observation; the class it would move to; the downstream legs that move with it).`);
  const weak = W.legs.filter((l) => all || !/green/.test(l.colour));
  L.push("", `WEAK LEGS, weakest first (red, amber with something against, amber, grey): ${weak.length}`);
  for (const l of weak.slice(0, top)) {
    L.push(`${l.colour.toUpperCase()}  ${l.claim}${l.line ? ` (line ${l.line})` : ""} → ${l.tasks.join(", ")} | ${l.why} | downstream: ${l.downstream.legs} legs, ${l.downstream.tasks} tasks`);
    L.push(`    ${l.says.length > 110 ? l.says.slice(0, 109) + "…" : l.says}`);
    L.push(`    has: ${hasLine(l.has)}`);
    if (l.help) L.push(`    would help (a reader's proposal): ${["derivation", "theorem", "experiment", "observation"].map((k) => l.help[k] ? `${k}: ${typeof l.help[k] === "string" ? l.help[k] : JSON.stringify(l.help[k])}` : null).filter(Boolean).join("; ")}`);
    else L.push(`    would help: [derivation | theorem | experiment | observation] -> moves to ? ; carries ${l.downstream.legs} downstream legs`);
  }
  if (weak.length > top) L.push(`(+${weak.length - top} more; --json for all)`);
  return L;
}
