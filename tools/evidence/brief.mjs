// One task's brief: what it stands on, the task and its legs, what waits on it, what is already on record that bears
// on it, what is against, the lessons registered, and the commands to pull each item in full. The same content feeds
// the picture (taskpic.mjs) and the text (--task ID --brief). Computed each time from the tree, the plan and the stores.
import { buildTask, lessonsOf, tiedStatements, taskIndex } from "./task.mjs";

const uniq = (a) => [...new Set(a)];

// a plain label: markdown and code marks dropped, the first n words, cut at a word, "…" when cut. Never empty: an
// empty text falls back to the next one given (never to a bare id unless nothing else is there).
export function cutWords(text, n = 8, ...fallbacks) {
  const clean = (s) => String(s ?? "").replace(/`([^`]*)`/g, "$1").replace(/\*\*?|__|#+\s/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/`/g, "").replace(/\s+/g, " ").trim().replace(/\s*[:;,]$/, "");
  let t = clean(text);
  for (const f of fallbacks) { if (t) break; t = clean(f); }
  const w = t.split(" ").filter(Boolean);
  if (w.length <= n) return w.join(" ");
  return w.slice(0, n).join(" ").replace(/[,;:.(\-–—]+$/, "") + "…";
}
// the same, also held under a number of characters (for a box of known width)
export function fitWords(text, n, maxChars) {
  const full = cutWords(text, 1e9).split(" ").filter(Boolean);
  let k = Math.min(n, full.length);
  const mk = (k) => full.slice(0, k).join(" ").replace(/[,;:.(\-–—]+$/, "") + (k < full.length ? "…" : "");
  while (k > 1 && mk(k).length > maxChars) k--;
  const s = mk(k);
  return s.length > maxChars ? s.slice(0, Math.max(1, maxChars - 1)) + "…" : s;
}

export const RELATIONAL = ["M-LONE-READ-FOR-A-JOINT", "M-READER-LEFT-OUT", "M-JOINT-NOT-MEASURED"];

export function buildBrief({ m, v, W, t, tree, config }) {
  const byTask = new Map(v.all.map((x) => [x.id, x]));
  const me = byTask.get(t);
  if (!me) return { task: t, missing: `${t} is not on the route to ${v.target}` };
  const succ = new Map(); for (const x of v.all) for (const r of x.requires) { if (!succ.has(r)) succ.set(r, []); succ.get(r).push(x.id); }
  const box = (id) => { const x = byTask.get(id); return x ? { id, title: cutWords(x.title, 6, id), standing: x.standing.words, critical: v.critical.some((c) => c.id === id), layer: x.layer } : { id, title: "not on the route", standing: "" }; };
  const direct = me.requires.slice();
  const further = uniq(direct.flatMap((r) => (byTask.get(r) ? byTask.get(r).requires : []))).filter((x) => !direct.includes(x));
  const dependents = (succ.get(t) || []).slice();
  const behind = new Set(); { const st = [...dependents]; while (st.length) { const x = st.pop(); if (behind.has(x)) continue; behind.add(x); st.push(...(succ.get(x) || [])); } }
  const rag = (c) => (/green/.test(c) ? "G" : /amber/.test(c) ? "A" : c === "red" ? "R" : "grey");
  const legs = (W ? W.legs.filter((l) => l.tasks.includes(t)) : []).map((l) => ({
    claim: l.claim, label: cutWords(l.says, 8, l.claim), colour: l.colour, rag: rag(l.colour), identified: !!l.identified,
    grey: l.colour === "grey", carrier: (l.theorems && l.theorems[0]) || (l.tied && l.tied[0] && l.tied[0].id) || null, why: l.why, against: l.against || [],
    test: l.identification ? l.identification.test : null, owner: l.identification ? l.identification.owner : null,
  })).sort((a, b) => ["G", "A", "R", "grey"].indexOf(a.rag) - ["G", "A", "R", "grey"].indexOf(b.rag) || (b.identified - a.identified));
  // on record: the task's statements by level, strongest first
  const q = buildTask({ m, t, tree, config, legs: W });
  const rec = [];
  for (const x of q.level.proof) for (const th of x.theorems.length ? x.theorems : [{ theorem: null, at: null }]) rec.push({ rank: th.at ? 0 : 3, label: cutWords(x.says, 8, th.theorem, x.id), kind: "theorem", where: th.at || x.id, checked: !!th.at, id: x.id, theorem: th.theorem });
  for (const x of q.level.evidence) {
    const metBefore = x.comparisons.some((c) => c.sealed === "before" && c.match === "met");
    const missed = x.comparisons.some((c) => c.match === "missed");
    rec.push({ rank: metBefore && !missed ? 1 : 2, label: cutWords(x.says, 8, x.id), kind: "read", where: x.id, id: x.id, rules: x.comparisons.length ? `${x.comparisons.filter((c) => c.match === "met").length} met at most, ${x.comparisons.filter((c) => c.match === "missed").length} missed` : "no rule" });
  }
  for (const x of [...q.level.claim, ...q.level.other]) {
    if (x.id.startsWith((config.clusters || {}).claim_prefix || "\u0000")) continue;
    const kind = /ruled|ruling/i.test(`${x.kind} ${x.says}`) ? "ruling" : x.kind === "definition" ? "identification" : "derivation";
    rec.push({ rank: 4, label: cutWords(x.says, 8, x.id), kind, where: x.id, id: x.id });
  }
  rec.sort((a, b) => a.rank - b.rank || a.where.localeCompare(b.where));
  const onRecord = uniq(rec.map((r) => r.id)).map((id) => rec.find((r) => r.id === id));
  // against
  const against = uniq([
    ...legs.flatMap((l) => l.against.map((a) => `${cutWords(l.label, 5)}: ${cutWords(a, 14)}`)),
    ...q.level.evidence.filter((x) => x.comparisons.some((c) => c.match === "missed")).map((x) => `${cutWords(x.says, 8, x.id)}: a rule missed`),
    ...q.links.filter((l) => /\b(qualifies|contradicts|corrects)\b/.test(l)).map((l) => cutWords(l, 14)),
  ]);
  // lessons: the task's stakes and its neighbours', and the three relational ones always
  const TI = taskIndex(m);
  const lessonsFrom = new Map();
  const addL = (id, src) => { if (!lessonsFrom.has(id)) lessonsFrom.set(id, new Set()); lessonsFrom.get(id).add(src); };
  for (const e of q.experiments) for (const id of e.lessons.ids || []) addL(id, t);
  for (const n of [...direct, ...dependents]) if (tiedStatements(m, n, TI).experiments.length) for (const x of buildTask({ m, t: n, tree, config }).experiments) for (const id of x.lessons.ids || []) addL(id, n);
  for (const id of RELATIONAL) addL(id, "always");
  const lessons = [...lessonsFrom].map(([id, s]) => ({ id, from: [...s] })).sort((a, b) => (RELATIONAL.includes(b.id) - RELATIONAL.includes(a.id)) || a.id.localeCompare(b.id));
  // to request
  const req = [];
  for (const l of legs) req.push(`node tools/evidence/graph.mjs --claim ${l.claim} --down`);
  for (const r of onRecord.slice(0, 12)) req.push(r.kind === "theorem" && r.checked ? `${r.where.split(":")[0]}  (theorem ${r.theorem}, line ${r.where.split(":")[1]})` : `node tools/evidence/graph.mjs --record ${r.id}`);
  req.push(`node tools/evidence/graph.mjs --task ${t}`);
  return {
    task: t, target: v.target, title: cutWords(me.title, 10, t), standing: me.standing.words, critical: v.critical.some((c) => c.id === t), layer: me.layer,
    standsOn: { direct: direct.map(box), further: further.map(box) }, dependents: dependents.map(box), behind: behind.size,
    legs, onRecord, against, lessons, request: uniq(req),
    drawnFrom: { plan: `${v.planFile} at ${v.commit ? v.commit.slice(0, 8) : "?"}${v.branch ? ` (${v.branch})` : ""} in ${v.tree}`, lean: v.leanTree || v.tree, store: m.forward ? m.forward.dir || null : null },
    counts: { statements: q.statements, legs: legs.length },
  };
}

export function renderBrief(B, { forward = null, date = new Date().toISOString().slice(0, 10) } = {}) {
  if (B.missing) return [B.missing];
  const L = [];
  const st = (b) => `${b.id} ${b.title} [${b.standing || "?"}]${b.critical ? " (critical chain)" : ""}`;
  L.push(`BRIEF FOR ${B.task}: ${B.title}${B.title.endsWith("…") ? "" : "."} Standing: ${B.standing}.${B.critical ? " On the critical chain." : ""} Layer ${B.layer} of the route to ${B.target}.`);
  L.push(`Drawn from ${B.drawnFrom.plan}; Lean files from ${B.drawnFrom.lean}${forward ? `; forward store ${forward}` : ""}; ${date}. A tie is where to read, not a finding; met is at most.`);
  L.push("", "STANDS ON", ...B.standsOn.direct.map((b) => `  ${st(b)}`), ...(B.standsOn.further.length ? ["  one step further back:", ...B.standsOn.further.map((b) => `    ${st(b)}`)] : []));
  if (!B.standsOn.direct.length) L.push("  nothing: it can start now");
  L.push("", `LEGS (claims tied to ${B.task}; G proved, A thin, amended or with something against, R owed or nothing on record, grey an identification or ruling with nothing proved)`);
  if (!B.legs.length) L.push("  no steelman claim is tied to this task");
  for (const l of B.legs) L.push(`  ${l.rag}${l.identified ? " id" : ""}  ${l.label} | ${l.carrier || "nothing carries it"} | ${l.claim}${l.test ? ` | test: ${l.test}; owner: ${l.owner}` : ""}`);
  L.push("", `WAITS ON IT: ${B.dependents.map((b) => b.id + " " + b.title).join("; ") || "nothing"}; ${B.behind} tasks behind it in all`);
  L.push("", `ALREADY ON RECORD THAT BEARS ON THIS TASK (strongest first; ${B.onRecord.length} in all)`);
  if (!B.onRecord.length) L.push("  nothing tied yet");
  for (const r of B.onRecord.slice(0, 12)) L.push(`  ${r.label} | ${r.kind}${r.kind === "theorem" ? (r.checked ? ", checked" : ", the tree lacks it") : r.rules ? `, ${r.rules}` : ""} | ${r.where}`);
  if (B.onRecord.length > 12) L.push(`  (+${B.onRecord.length - 12} more: --task ${B.task})`);
  L.push("", "AGAINST", ...(B.against.length ? B.against.slice(0, 10).map((a) => `  ${a}`) : ["  nothing on record"]));
  L.push("", "LESSONS (misfit ids; the three relational ones always)", `  ${B.lessons.map((l) => `${l.id}${l.from.includes("always") ? "" : ` (${l.from.join(", ")})`}`).join("; ")}`);
  L.push("", "TO REQUEST (run from the repository root)", ...B.request.map((r) => `  ${r}`));
  return L;
}
