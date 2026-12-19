// Everything tied to one task, by level: claim, proof, evidence, experiments. A task with no steelman claim still shows
// its forward statements: a forward experiment whose use records name the task brings all its records. A stake that is
// not frozen (no comparison and no run ground on record) is "planned, not run"; the misfits its stake registers are ties
// to lessons. A tie is where to read, not a finding; met is "at most"; nothing here says a question is answered.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { theoremOf } from "./graph.mjs";
import { leanIndex } from "./clusters.mjs";

const uniq = (a) => [...new Set(a)];
const cut = (s, n = 110) => { s = String(s ?? "").replace(/\s+/g, " "); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
export const taskOfUse = (u) => { const m = /(?:GANTT(?:\.md)?\s+)?([A-Z]\d+[a-z]?)\b/.exec(String(u.task || "")); return m ? m[1] : null; };

// task -> { uses, statements (direct by use), experiments (forward plans whose every use names it) }
export function taskIndex(m) {
  const T = new Map();
  const get = (t) => { if (!T.has(t)) T.set(t, { uses: [], direct: new Set(), experiments: new Set() }); return T.get(t); };
  for (const r of m._g.rec.values()) if (r.type === "use") { const t = taskOfUse(r); if (!t) continue; const x = get(t); x.uses.push(r); if (r.statement) x.direct.add(r.statement.record); if (r._experiment) x.experiments.add(r._experiment); }
  const byExp = new Map();
  for (const r of m._g.rec.values()) if (r._experiment) { if (!byExp.has(r._experiment)) byExp.set(r._experiment, []); byExp.get(r._experiment).push(r); }
  // a forward experiment is a plan for a task when every use it writes names that one task; only then do all its
  // statements count as tied to the task (a store of re-ties or claims that serves many tasks brings only its uses)
  for (const x of T.values()) for (const e of [...x.experiments]) { const ts = new Set((byExp.get(e) || []).filter((r) => r.type === "use").map(taskOfUse)); if (ts.size !== 1) x.experiments.delete(e); }
  return { T, byExp };
}

// statements tied to a task: by a use, and every statement of a forward experiment whose uses name it
export function tiedStatements(m, t, TI = taskIndex(m)) {
  const x = TI.T.get(t); if (!x) return { direct: [], viaExperiment: [], experiments: [] };
  const via = [];
  for (const e of x.experiments) for (const r of TI.byExp.get(e) || []) if (r.type === "statement" && !x.direct.has(r.id)) via.push(r.id);
  return { direct: [...x.direct], viaExperiment: uniq(via), experiments: [...x.experiments], uses: x.uses };
}

// the misfit ids a stake registers, from its LESSONS REGISTERED section; a stake that calls itself blind is not opened
export function lessonsOf(file, atCommit = null) {
  let text = file && fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null, from = "the tree";
  if (text == null && atCommit) { text = atCommit(); from = "its commit"; }
  if (text == null) return { file, missing: true, ids: [] };
  // blind stakes stay blind: a stake whose head says it is blind or holds sealed answers is not read further
  const head15 = text.split("\n").slice(0, 15).join("\n");
  if (/\bblind\b|sealed (answers?|records?|envelopes?|values?|numbers?)/i.test(head15) || /\bSEALED\b|\bBLIND\b/.test(head15)) return { file, blind: true, ids: [] };
  const i = text.search(/^#+\s*LESSONS REGISTERED/im);
  if (i < 0) return { file, ids: [], none: true };
  const rest = text.slice(i).split("\n").slice(1);
  const j = rest.findIndex((l) => /^#+\s/.test(l));
  const sec = (j < 0 ? rest : rest.slice(0, j)).join("\n");
  const notApply = sec.search(/judged not to apply|do not apply|not apply/i);
  const head = notApply < 0 ? sec : sec.slice(0, notApply);
  return { file, from, ids: uniq(head.match(/\bM-[A-Z0-9]+(?:-[A-Z0-9]+)*\b/g) || []), notApplying: notApply < 0 ? [] : uniq(sec.slice(notApply).match(/\bM-[A-Z0-9]+(?:-[A-Z0-9]+)*\b/g) || []) };
}

export function buildTask({ m, t, tree, config, legs = null }) {
  const cfg = { ...(config.clusters || {}), ...(config.task || {}) };
  const g = m._g, rec = g.rec;
  const TI = taskIndex(m);
  const ts = tiedStatements(m, t, TI);
  const all = uniq([...ts.direct, ...ts.viaExperiment]).filter((id) => rec.has(id));
  const cmpBy = new Map(), linkBy = new Map();
  for (const r of rec.values()) {
    if (r.type === "comparison" && r.statement) { if (!cmpBy.has(r.statement.record)) cmpBy.set(r.statement.record, []); cmpBy.get(r.statement.record).push(r); }
    if (r.type === "link") for (const e of [r.from && r.from.record, r.to && r.to.record]) if (e) { if (!linkBy.has(e)) linkBy.set(e, []); linkBy.get(e).push(r); }
  }
  const lx = leanIndex(tree, cfg);
  const roleOf = new Map(); for (const u of ts.uses || []) if (u.statement) roleOf.set(u.statement.record, u.role);
  const pre = cfg.claim_prefix || "";
  const item = (id) => { const s = rec.get(id); return { id, kind: s.kind, strength: s.strength || null, says: s.says, role: roleOf.get(id) || (s._experiment && ts.experiments.includes(s._experiment) ? `in ${s._experiment}` : null) }; };
  const level = { claim: [], proof: [], evidence: [], other: [] };
  for (const id of all) {
    const s = rec.get(id);
    const proof = (s.grounds || []).filter((x) => x.role === "proof" && x.ref && x.ref.place && /\.lean$/.test(x.ref.place.path || ""));
    const run = (s.grounds || []).some((x) => x.role === "run");
    if ((pre && id.startsWith(pre)) || ["question", "conclusion", "definition"].includes(s.kind)) level.claim.push(item(id));
    else if (proof.length || s.kind === "proof") level.proof.push({ ...item(id), theorems: proof.map((x) => { const k = (theoremOf(x.ref.place) || "").replace(/^theorem:/, ""); return { theorem: k, at: lx.where.get(k) || null, commit: x.ref.place.commit }; }) });
    else if (run || cmpBy.has(id) || s.strength === "measured") level.evidence.push({ ...item(id), comparisons: (cmpBy.get(id) || []).map((c) => ({ sealed: c.sealed, match: c.match || c.state, clause: c.clause })) });
    else level.other.push(item(id));
  }
  const links = uniq(all.flatMap((id) => (linkBy.get(id) || []).map((l) => `${l.from.record} ${l.relation} ${l.to && l.to.record}`)));
  // experiments: forward plans by their records; the stake from a choice statement's ground by place
  const experiments = ts.experiments.map((e) => {
    const rs = TI.byExp.get(e) || [];
    const cmps = rs.filter((r) => r.type === "comparison");
    const runs = rs.some((r) => r.type === "statement" && (r.grounds || []).some((x) => x.role === "run"));
    const stakePlaces = rs.flatMap((r) => (r.grounds || []).map((x) => x.ref && x.ref.place).filter((p) => p && /STAKE|PREREG|PLAN/i.test(p.path || "")));
    const sp = stakePlaces[0] || null, stake = sp ? sp.path : null;
    const atCommit = sp && sp.commit ? () => { try { return execFileSync("git", ["-C", tree, "show", `${sp.commit}:${sp.path}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return null; } } : null;
    const L = stake ? lessonsOf(path.join(tree, stake), atCommit) : { ids: [], missing: true };
    const lessonUses = rs.filter((r) => r.type === "use" && r.role === "lesson").map((r) => r.statement && r.statement.record);
    return { id: e, records: rs.length, kinds: Object.entries(rs.reduce((a, r) => { const k = r.type === "statement" ? r.kind : r.type; a[k] = (a[k] || 0) + 1; return a; }, {})).map(([k, n]) => `${n} ${k}`).join(", "),
      state: cmps.length || runs ? `run: ${cmps.length} comparisons (${cmps.filter((c) => c.sealed === "before").length} sealed before; ${cmps.filter((c) => c.match === "met").length} met at most, ${cmps.filter((c) => c.match === "missed").length} missed)` : "planned, not run",
      stake, lessons: L, lessonUses };
  });
  const legsHere = legs ? legs.legs.filter((l) => l.tasks.includes(t)).map((l) => ({ claim: l.claim, colour: l.colour, why: l.why })) : [];
  return { task: t, statements: all.length, direct: ts.direct.length, viaExperiment: ts.viaExperiment.length, uses: (ts.uses || []).length, legs: legsHere, level, links, experiments };
}

export function renderTask(q) {
  const L = [];
  L.push(`TASK ${q.task}: ${q.statements} statements tied (${q.direct} by a use, ${q.viaExperiment} in a forward plan for it, every use of which names it), ${q.uses} uses. A tie is where to read, not a finding.`);
  const show = (title, xs, f, n = 8) => { L.push(`${title} (${xs.length})`); for (const x of xs.slice(0, n)) L.push(`  ${f(x)}`); if (xs.length > n) L.push(`  (+${xs.length - n} more; --json for all)`); };
  L.push("", "CLAIM");
  if (q.legs.length) for (const l of q.legs) L.push(`  leg ${l.claim}: ${l.colour} (${cut(l.why, 80)})`); else L.push("  no steelman claim is tied to this task");
  show("  statements of the claim level: questions, definitions, conclusions, claims", q.level.claim, (x) => `${x.id} [${x.kind}${x.role ? `; ${x.role}` : ""}] ${cut(x.says, 90)}`);
  L.push("", "PROOF");
  show("  theorems tied", q.level.proof, (x) => `${x.id}: ${x.theorems.map((t) => `${t.theorem} ${t.at ? `at ${t.at}` : "(the tree's Lean files lack it)"}`).join("; ") || "no Lean ground"}`);
  L.push("", "EVIDENCE (met is at most)");
  show("  statements with a run, a rule or a measurement", q.level.evidence, (x) => `${x.id} [${x.strength || x.kind}${x.role ? `; ${x.role}` : ""}]${x.comparisons.length ? ` rules: ${x.comparisons.map((c) => `${c.sealed}/${c.match}`).join(", ")}` : ""} ${cut(x.says, 70)}`);
  if (q.level.other.length) show("  other tied statements (choices, lessons, records of documents)", q.level.other, (x) => `${x.id} [${x.kind}${x.role ? `; ${x.role}` : ""}] ${cut(x.says, 80)}`, 6);
  show("  links", q.links, (x) => x, 6);
  L.push("", "EXPERIMENTS");
  if (!q.experiments.length) L.push("  no forward experiment names this task in its uses");
  for (const e of q.experiments) {
    L.push(`  ${e.id}: ${e.state}; ${e.records} records (${e.kinds})`);
    L.push(`    stake: ${e.stake || "none named by place in its records"}`);
    const ls = e.lessons;
    L.push(`    lessons: ${ls.blind ? "the stake calls itself blind; not opened" : ls.missing ? "stake not found in the tree given or at its commit" : ls.none ? "no LESSONS REGISTERED section" : `ties to ${ls.ids.length} lessons registered (stake read from ${ls.from}): ${ls.ids.join(", ") || "none"}${ls.notApplying && ls.notApplying.length ? `; judged not to apply: ${ls.notApplying.join(", ")}` : ""}`}${e.lessonUses.length ? `; ${e.lessonUses.length} lesson uses` : ""}`);
  }
  return L;
}
