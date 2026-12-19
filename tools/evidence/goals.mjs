// The goals tree, top down, by code: the meta-goal and its constraints as the mission file states them, any Goal,
// Approach or Method declaration on record (proposals marked as such), the plan's publication milestones as its
// progress measures with their ledger tables computed from the claims ledger, readiness, tasks and legs. Nothing
// here is written by hand; every count is computed from the tree and the stores given.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { leanIndex } from "./clusters.mjs";
import { loadPage2 } from "./chain2.mjs";
import { leanStanding } from "./leanviews.mjs";

const uniq = (a) => [...new Set(a)];
const git = (dir, args) => { try { return execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 }).trim(); } catch { return null; } };
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null);
const cut = (s, n) => { s = String(s ?? "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };

// the meta-goal, its commitments and refusals, from the mission file (config goals.mission)
export function parseMission(text, file) {
  if (!text) return null;
  const lines = text.split("\n");
  const i = lines.findIndex((l) => /Meta-Goal\s+M-1/.test(l));
  if (i < 0) return null;
  let j = i; let statement = lines[i]; while (lines[j + 1] && lines[j + 1].trim() && !/^\s*-/.test(lines[j + 1])) statement += " " + lines[++j].trim();
  const commitments = [];
  for (let k = j + 1; k < lines.length && !/^## /.test(lines[k]); k++) { const m = /^-\s+\*\*([^*]+?):?\*\*:?\s*(.*)/.exec(lines[k]); if (m) { let t = m[2]; while (lines[k + 1] && /^\s{2,}\S/.test(lines[k + 1])) t += " " + lines[++k].trim(); commitments.push({ name: m[1].replace(/:$/, ""), text: t, line: k + 1 }); } }
  const r0 = lines.findIndex((l) => /^##\s+Structural refusals/i.test(l));
  const refusals = [];
  if (r0 >= 0) for (let k = r0 + 1; k < lines.length && !/^## /.test(lines[k]); k++) { const m = /^-\s+(.*)/.exec(lines[k]); if (m) { let t = m[1]; while (lines[k + 1] && /^\s{2,}\S/.test(lines[k + 1])) t += " " + lines[++k].trim(); refusals.push({ text: t.replace(/;$/, ""), line: k + 1 }); } }
  const quote = /CIRIS Meta-Goal M-1:\s*(.*)/.exec(statement);
  return { file, line: i + 1, statement: quote ? quote[1].trim() : statement.trim(), commitments, refusals };
}
export function parseDimensions(text) { const m = text ? /`meta_dimension`:\s*one of ([^;\n]+)/.exec(text) : null; return m ? [...m[1].matchAll(/`([a-z]+)`/g)].map((x) => x[1]) : []; }

// Goal, Approach and Method declarations: signed rows in the registry or rows, and proposals under the forward store
export function declarations(tree, forward, cfg = {}) {
  const signed = [];
  for (const d of cfg.declaration_dirs || ["standard/registry", "standard/rows"]) {
    const dir = path.join(tree, d); if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) { if (!/\.json$/.test(f)) continue; const t = read(path.join(dir, f)); if (t && /"meta_dimension"|"family"\s*:\s*"(goal|approach|method)[:"]/.test(t)) signed.push({ file: path.join(d, f) }); }
  }
  const proposals = [];
  const gd = forward ? path.join(forward, cfg.goals_dir || "goals") : null;
  if (gd && fs.existsSync(gd)) for (const f of fs.readdirSync(gd).sort()) if (/\.json$/.test(f)) { try { const j = JSON.parse(read(path.join(gd, f))); for (const g of Array.isArray(j) ? j : [j]) proposals.push({ ...g, file: path.join(path.basename(forward), cfg.goals_dir || "goals", f) }); } catch { /* unreadable */ } }
  return { signed, proposals };
}

// the claims ledger: one row per claim, its paper from the source column
export function parseLedger(text) {
  const rows = [];
  let header = null;
  text.split("\n").forEach((l, i) => {
    if (!l.trim() || l.startsWith("#")) return;
    const c = l.split("\t");
    if (!header) { header = c; return; }
    const o = Object.fromEntries(header.map((h, k) => [h, c[k] ?? ""]));
    const src = o.source || ""; const pm = /^papers\/([IVX]+)\.md(?::(\d+))?/.exec(src);
    rows.push({ ...o, paper: pm ? pm[1] : null, paperLine: pm && pm[2] ? Number(pm[2]) : null, ledgerLine: i + 1 });
  });
  return rows;
}
export const STATUSES = ["PROVED", "NARROWER", "RUN", "ABSENT", "OWED"];
export function tally(rows) { const t = { rows: rows.length }; for (const s of STATUSES) t[s] = rows.filter((r) => r.status === s).length; return t; }

// milestones from the plan's table: id, title, total, tasks added, evidence required and its papers
export function parseMilestoneTable(text) {
  const out = [];
  for (const l of text.split("\n")) {
    const m = /^\|\s*(M\d)\s*·\s*([^|]+)\|\s*(\d+)\s*\|([^|]*)\|(.*)\|\s*$/.exec(l);
    if (m) out.push({ id: m[1], title: m[2].trim(), total: Number(m[3]), adds: m[4].trim(), evidence: m[5].trim(), papers: uniq([...m[5].matchAll(/\(papers\/([IVX]+)\.md\)/g)].map((x) => x[1])) });
  }
  return out;
}

export function buildGoals({ tree, forward, v, W, config, legsByTask }) {
  const cfg = config.goals || {};
  const missionFile = cfg.mission || "engine/MISSION.md";
  const mission = parseMission(read(path.join(tree, missionFile)), missionFile);
  const dims = parseDimensions(read(path.join(tree, cfg.schema || "study/read/SCHEMA_REVIEW.md")));
  const decl = declarations(tree, forward, cfg);
  const gantt = read(path.join(v.tree, (config.path || {}).plan || "GANTT.md")) || "";
  const table = parseMilestoneTable(gantt);
  const ledgerFile = cfg.ledger || "papers/CLAIMS.tsv";
  const ledger = parseLedger(read(path.join(tree, ledgerFile)) || "");
  const lx = leanIndex(tree, config.clusters || {});
  const page = loadPage2(tree, config.chain2 || {});
  const chainSets = page && page.leanParse ? (() => {
    const lean = read(path.join(tree, page.lean)) || "";
    const core = uniq([...page.proved].flatMap((l) => l.theorems)), read_ = uniq(page.read.flatMap((l) => l.theorems)), ruled = uniq(page.ruled.flatMap((l) => l.theorems)), ident = uniq(page.identified.flatMap((r) => r.theorems || []));
    void lean; return { core, read: read_, ruled, ident };
  })() : null;
  const short = (t) => String(t).split(".").pop();
  const inSet = (thm, set) => set && thm && set.some((x) => short(x) === short(thm));
  // which ledger rows changed under them: the row's line last changed (git blame) before its Lean file last changed
  const blame = (() => { const out = git(tree, ["blame", "--line-porcelain", "--", ledgerFile]); if (!out) return null; const m = new Map(); let ln = 0, t = 0; for (const l of out.split("\n")) { const h = /^[0-9a-f]{40} \d+ (\d+)/.exec(l); if (h) ln = Number(h[1]); const a = /^committer-time (\d+)/.exec(l); if (a) { t = Number(a[1]); m.set(ln, t); } } return m; })();
  const fileTime = new Map();
  const timeOf = (f) => { if (!fileTime.has(f)) { const s = git(tree, ["log", "-1", "--format=%ct", "--", f]); fileTime.set(f, s ? Number(s) : null); } return fileTime.get(f); };
  const rowView = (r) => {
    const thm = ((r.lean || "").match(/[A-Z][\w]*\.[A-Za-z_][\w'.]*/) || [])[0] || null;
    const at = thm ? lx.where.get(thm) || lx.where.get(thm.split(".").slice(-2).join(".")) || null : null;
    const leanFile = at ? at.split(":")[0] : null;
    const changed = blame && leanFile && blame.get(r.ledgerLine) && timeOf(leanFile) ? timeOf(leanFile) > blame.get(r.ledgerLine) : null;
    return { id: r.id, paper: r.paper, kind: r.kind, status: r.status, claim: r.claim, lean: r.lean, theorem: thm, at, notFound: !!thm && !at, changed,
      chain: chainSets && thm ? (inSet(thm, chainSets.core) ? "core" : inSet(thm, chainSets.ident) ? "proved and identified" : inSet(thm, chainSets.read) ? "read" : inSet(thm, chainSets.ruled) ? "ruled" : null) : null, note: r.note };
  };
  const rowsByPaper = new Map(); for (const r of ledger) if (r.paper) { if (!rowsByPaper.has(r.paper)) rowsByPaper.set(r.paper, []); rowsByPaper.get(r.paper).push(rowView(r)); }
  const papers = [...rowsByPaper.keys()].sort((a, b) => romanToInt(a) - romanToInt(b)).map((p) => {
    const rs = rowsByPaper.get(p); const t = tally(rs);
    return { paper: p, ...t, core: rs.filter((r) => r.status === "PROVED" && r.chain === "core").length, identified: rs.filter((r) => r.status === "PROVED" && r.chain === "proved and identified").length, notFound: rs.filter((r) => r.notFound).length, changed: rs.filter((r) => r.changed).length, rows_: rs };
  });
  // readiness: every task a milestone adds needs nothing outside the milestone, or only tasks already met; a
  // per-result check (its row's own words) starts on what exists, and its later part is counted where it says
  const byId = new Map(v.all.map((t) => [t.id, t]));
  const met = (id) => /^met\b/.test((byId.get(id) || { standing: { words: "" } }).standing.words);
  const milestones = table.map((m) => {
    const vm = v.milestones.find((x) => x.id === m.id) || { added: [] };
    const beyond = !vm.id || !!vm.shownOnly;
    // a part that needs a later milestone's task (the plan's own "reaching past", e.g. F10c needs B16) is that part's
    // later work: counted where its requirement is, not a blocker of this milestone
    const later = (vm.past || []).map((x) => x.split(" ")[0]);
    const own = (vm.added || []).filter((id) => byId.has(id));
    const inside = new Set(own);
    const blockers = own.filter((id) => !later.includes(id)).flatMap((id) => byId.get(id).requires.filter((r) => !inside.has(r) && !met(r)).map((r) => `${id} needs ${r}`));
    const laterParts = uniq([...later.filter((x) => own.includes(x)).map((x) => (vm.past || []).find((y) => y.startsWith(x + " "))), ...v.all.filter((t) => t.perResultOf && own.includes(t.perResultOf)).map((t) => `${t.id} (at layer ${t.layer})`)]);
    const rs = m.papers.flatMap((p) => (rowsByPaper.get(p) || []));
    const t = tally(rs);
    const checks = own.filter((id) => byId.get(id).perResult);
    const ready = !beyond && !blockers.length;
    const legs = own.map((id) => ({ id, legs: legsByTask ? (legsByTask.get(id) || []) : [] }));
    const audit = rs.filter((r) => r.status === "PROVED" || r.status === "NARROWER").map((r) => ({ paper: r.paper, id: r.id, theorem: r.theorem, at: r.at }));
    const statement = rs.filter((r) => r.status === "ABSENT").map((r) => ({ paper: r.paper, id: r.id, claim: r.claim, note: r.note }));
    const replay = rs.filter((r) => r.status === "RUN").map((r) => ({ paper: r.paper, id: r.id, file: r.lean, note: r.note }));
    const owed = rs.filter((r) => r.status === "OWED").map((r) => ({ paper: r.paper, id: r.id, claim: r.claim }));
    const files = uniq(audit.map((x) => x.at && x.at.split(":")[0]).filter(Boolean));
    const st = files.map((f) => leanStanding({ tree, target: path.basename(f), cacheFile: path.join(path.dirname(new URL(import.meta.url).pathname), "lean_builds.json") }));
    const leanFiles = { total: files.length, imported: st.filter((x) => x.imported).length, built: st.filter((x) => x.built && x.built.state === "built").length, sorry: st.filter((x) => x.sorry).length, notImported: st.filter((x) => x.imported === false).map((x) => x.file) };
    const why = beyond ? `beyond the route to ${v.target}: its ${m.total} tasks are not on this path, so readiness is not computed here; ${t.rows} ledger rows` : ready
      ? `ready: the ${m.total} task${m.total === 1 ? "" : "s"} it adds (${m.adds}) need nothing outside it${checks.length ? `, ${checks.map((c) => c).join(" and ")} being per-result checks that start on what exists` : ""}; ${t.rows} ledger rows: ${t.PROVED} proved in Lean, ${t.ABSENT} with no Lean statement to audit, ${t.RUN} run to replay, ${t.NARROWER} narrower, ${t.OWED} owed${laterParts.length ? `; later parts counted where their words put them: ${laterParts.join(", ")}` : ""}`
      : `not ready: ${blockers.slice(0, 4).join("; ")}${blockers.length > 4 ? ` (+${blockers.length - 4})` : ""}`;
    return { ...m, own, ready, why, laterParts, ledger: t, blockers, checks, legs, toMeet: { audit, statement, replay, owed, leanFiles }, chain: chainSets ? { core: rs.filter((r) => r.chain === "core").length, identified: rs.filter((r) => r.chain === "proved and identified").length, read: rs.filter((r) => r.chain === "read").length, ruled: rs.filter((r) => r.chain === "ruled").length } : null };
  });
  return { mission, dims, decl, milestones, papers, ledgerFile, chain: !!chainSets, tree };
}
function romanToInt(s) { const v = { I: 1, V: 5, X: 10 }; let n = 0; for (let i = 0; i < s.length; i++) { const a = v[s[i]], b = v[s[i + 1]] || 0; n += a < b ? -a : a; } return n; }

export function renderGoals(G, { down = null, standing = null } = {}) {
  const L = [];
  const m = G.mission;
  L.push(m ? `M-1 (${m.file}:${m.line}): "${m.statement}"` : "M-1: no mission file in the tree given");
  if (G.dims.length) L.push(`  its dimensions (the schema's meta_dimension): ${G.dims.join(", ")}; no aggregation rule: not a quantity to maximise`);
  if (m) {
    L.push(`  constraints the work is under: ${m.commitments.length} commitments, ${m.refusals.length} structural refusals`);
    for (const c of m.commitments) L.push(`    ${c.name} (${m.file}:${c.line}): ${cut(c.text, 110)}`);
    if (down === "refusals") for (const r of m.refusals) L.push(`    refuses (${m.file}:${r.line}): ${cut(r.text, 110)}`);
    else L.push(`    refusals: ${m.refusals.length} (--goals --down refusals)`);
  }
  const d = G.decl;
  L.push(`GOAL: ${d.signed.length ? `${d.signed.length} declaration(s) on record: ${d.signed.map((x) => x.file).join(", ")}` : "no signed Goal on record"}`);
  for (const p of d.proposals) L.push(`  ${String(p.status || "proposed").toUpperCase() === "SIGNED" ? "SIGNED" : "PROPOSED, not signed"} (${p.file}): ${cut(p.goal || p.text || "", 100)}${p.meta_dimension ? ` [${p.meta_dimension}]` : ""}${p.approach ? `; approach: ${cut(p.approach, 60)}` : ""}${p.method ? `; method: ${cut(p.method, 50)}` : ""}`);
  if (!d.proposals.length && !d.signed.length) L.push("  APPROACH, METHOD: none on record");
  L.push("MILESTONES (the plan's progress measures; ledger rows from the papers each cites)");
  for (const ms of G.milestones) {
    const t = ms.ledger;
    L.push(`  ${ms.id} ${ms.title} [${ms.papers.join(", ") || "no paper"}]: ${ms.ready ? "READY" : ms.why.startsWith("beyond") ? "not on this route" : "not ready"}. ${ms.why}${ms.chain && (ms.chain.core + ms.chain.identified) ? `; ${ms.chain.core} rows in the short chain's core, ${ms.chain.identified} proved and identified` : ""}`);
    if (down === ms.id || down === "all") {
      L.push(`    evidence required: ${cut(ms.evidence.replace(/\[([IVX]+)\]\([^)]*\)/g, "$1"), 220)}`);
      L.push(`    tasks it adds: ${ms.legs.map(({ id, legs }) => { const c = { G: 0, A: 0, R: 0, grey: 0 }; for (const l of legs) c[/green/.test(l.colour) ? "G" : /amber/.test(l.colour) ? "A" : l.colour === "red" ? "R" : "grey"]++; return `${id}${standing ? ` [${standing(id)}]` : ""} (legs ${c.G} G, ${c.A} A, ${c.R} R, ${c.grey} grey)`; }).join("; ")}`);
      const tm = ms.toMeet;
      L.push(`    to meet it: ${tm.audit.length} proofs to audit, ${tm.statement.length} claims with no Lean statement, ${tm.replay.length} computations to replay, ${tm.owed.length} owed`);
      if (tm.leanFiles) L.push(`      the proofs' Lean files: ${tm.leanFiles.total}, ${tm.leanFiles.imported} in the root import list (built by CI's Lean job with the root), ${tm.leanFiles.built} built here (--lean-standing cache), ${tm.leanFiles.sorry} with sorry, ${tm.leanFiles.notImported.length} not imported${tm.leanFiles.notImported.length ? `: ${tm.leanFiles.notImported.join(", ")}` : ""}`);
      for (const p of uniq(tm.audit.map((x) => x.paper))) L.push(`      ${p}: audit ${tm.audit.filter((x) => x.paper === p).map((x) => `${x.id} (${x.theorem ? `${x.theorem}${x.at ? ` at ${x.at}` : ", not in the tree"}` : "no theorem named"})`).join("; ")}`);
      for (const x of tm.statement) L.push(`      ${x.paper}: no Lean statement: ${x.id}, ${cut(x.claim, 70)}`);
      for (const x of tm.replay) L.push(`      ${x.paper}: replay ${x.id} from ${x.file}${x.note && x.note !== "-" ? ` (${cut(x.note, 50)})` : ""}`);
      for (const x of tm.owed) L.push(`      ${x.paper}: owed ${x.id}, ${cut(x.claim, 70)}`);
    }
  }
  if (!down) L.push(`  (--goals --down M1 opens a milestone: its evidence, its tasks with their legs, and what remains to meet it)`);
  return L;
}

export function renderPapers(G) {
  const L = [`PAPERS (from ${G.ledgerFile} in ${G.tree}; counts by code)`, "paper | rows | proved | narrower | run | absent | owed | proved in the chain's core / proved and identified | theorem not in the tree | Lean file changed since the row"];
  for (const p of G.papers) L.push(`${p.paper} | ${p.rows} | ${p.PROVED} | ${p.NARROWER} | ${p.RUN} | ${p.ABSENT} | ${p.OWED} | ${G.chain ? `${p.core} / ${p.identified}` : "no short chain page in the tree"} | ${p.notFound} | ${p.changed}`);
  return L;
}
export function renderPaper(G, id, legsByTheorem, readers) {
  const p = G.papers.find((x) => x.paper === id);
  if (!p) return [`no paper ${id} in the ledger`];
  const L = [`PAPER ${id}: ${p.rows} ledger rows`];
  for (const r of p.rows_) L.push(`  ${r.id} [${r.kind}, ${r.status}] ${cut(r.claim, 70)} | ${r.theorem ? `${r.theorem}${r.at ? "" : " (not in the tree)"}` : r.lean}${r.chain ? ` | chain: ${r.chain}` : ""}${r.changed ? " | its Lean file changed since the row" : ""}${legsByTheorem && r.theorem && legsByTheorem.get(r.theorem.split(".").pop()) ? ` | legs: ${legsByTheorem.get(r.theorem.split(".").pop()).join(", ")}` : ""}`);
  if (readers) L.push("", "READERS' PROPOSALS (study/forward/papers_reevaluation.json; not records):", ...readers.filter((x) => x.paper === id || !x.paper).slice(0, 20).map((x) => `  ${x.row || x.id || ""}: ${cut(x.proposal || x.text || JSON.stringify(x), 150)}`));
  return L;
}
