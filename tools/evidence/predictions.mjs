// --predictions: every frozen stake not yet read, with what it predicts, when it was frozen, and what a hit or a miss
// would mean, in the stake's own words. A stake whose head says it is blind or holds sealed values is listed from its
// head only and never opened further. Drafts, pre-freeze copies, reviews and superseded versions are not stakes.
import fs from "node:fs";
import path from "node:path";

const uniq = (a) => [...new Set(a)];
const clean = (s) => String(s ?? "").replace(/\*\*?|`/g, "").replace(/\s+/g, " ").trim();
const cut = (s, n) => { s = clean(s); return s.length > n ? s.slice(0, s.lastIndexOf(" ", n - 1) > n * 0.6 ? s.lastIndexOf(" ", n - 1) : n - 1) + "…" : s; };

export const PREDICTION_RULES = {
  stake: "a file named *STAKE*.md under conformance/ or engine/, not in a pre-freeze, draft, review or archive folder and not a draft, reviewed copy or numbered version (_V1)",
  frozen: "its first 15 lines say FROZEN (the date beside it is the freeze date)",
  read: "a file in its folder whose name starts with its stem and says RESULT or _READ, a folder <stem>_runs/ or <stem>/ holding a file that says RESULT, a Study experiment that names it as its plan, or a comparison citing it that is met or missed",
  blind: "its head says blind or holds sealed values: listed from its head only, contents not opened",
  comparisons: "a comparison record sealed before its read whose state is not_run, unfinished or planned (scored and void ones are read or withdrawn)",
};
const SKIP_DIR = /prefreeze|draft|review|archive|sources|texts/i;
const SKIP_FILE = /DRAFT|as_reviewed|for_review|before_review|_V\d+\.md$|REVIEW/i;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { if (!SKIP_DIR.test(f.name) && f.name !== "node_modules" && f.name !== "target") walk(p, out); }
    else if (/STAKE.*\.md$/.test(f.name) && !SKIP_FILE.test(f.name)) out.push(p);
  }
  return out;
}

// a section's first paragraph and its list or table lines, by heading word
function section(lines, re) {
  const i = lines.findIndex((l) => /^#{2,3}\s/.test(l) && re.test(l));
  if (i < 0) return null;
  const body = [];
  for (let k = i + 1; k < lines.length && !/^#{1,3}\s/.test(lines[k]); k++) body.push(lines[k]);
  const para = []; for (const l of body) { if (!l.trim()) { if (para.length) break; continue; } if (/^\s*[-|*]|^\s*\d+\./.test(l) && !para.length) break; para.push(l); }
  const items = body.filter((l) => /^\s*(-|\d+\.|\|\s*\**[A-Z]?\w)/.test(l) && !/^\|\s*-+/.test(l) && !/^\|\s*(branch|id|line|name)\s*\|/i.test(l));
  return { heading: lines[i].replace(/^#+\s*/, ""), para: para.join(" "), items, line: i + 1 };
}

export function predictions({ tree, m = null, roots = ["conformance", "engine"] }) {
  const files = roots.flatMap((r) => walk(path.join(tree, r)));
  const plans = new Set(); if (m && m._g.exps) for (const e of m._g.exps.values()) for (const x of Array.isArray(e.expected) ? e.expected : []) if (e.report && x && x.plan) plans.add(x.plan);
  const cmpRead = new Set(); if (m) for (const r of m._g.rec.values()) if (r.type === "comparison" && (r.match === "met" || r.match === "missed") && r.stake && r.stake.place) cmpRead.add(r.stake.place.path);
  const out = [];
  for (const f of files.sort()) {
    const rel = path.relative(tree, f);
    const text = fs.readFileSync(f, "utf8"), lines = text.split("\n"), head = lines.slice(0, 15).join(" ");
    const fr = /\bFROZEN\b[^0-9\n]{0,24}(\d{4}-\d{2}-\d{2})?/i.exec(head);
    if (!fr) continue;
    const dir = path.dirname(f), stem = path.basename(f).replace(/_?STAKE.*\.md$/, "");
    const sib = fs.readdirSync(dir).filter((x) => stem && x.startsWith(stem) && /RESULT|_READ/i.test(x) && x !== path.basename(f));
    const runDirs = [`${stem.toLowerCase()}_runs`, stem.toLowerCase()].map((d) => path.join(dir, d)).filter((d) => fs.existsSync(d) && fs.statSync(d).isDirectory());
    const inRuns = runDirs.flatMap((d) => fs.readdirSync(d).filter((x) => /RESULT/i.test(x)).map((x) => path.relative(tree, path.join(d, x))));
    const readBy = [...sib.map((x) => path.join(path.dirname(rel), x)), ...inRuns, ...(plans.has(rel) ? ["a Study experiment's plan"] : []), ...(cmpRead.has(rel) ? ["a comparison met or missed"] : [])];
    if (readBy.length) continue;
    const blind = /\bblind\b|sealed (answers?|records?|envelopes?|values?|numbers?)|\bSEALED\b/i.test(head);
    const title = clean((lines.find((l) => /^#\s/.test(l)) || rel).replace(/^#\s*/, ""));
    const p = { file: rel, frozen: fr[1] || "date not given", title: cut(title, 200), blind };
    if (!blind) {
      const pred = section(lines, /predict|expected|the bar\b/i), q = section(lines, /question/i), br = section(lines, /branch|kill|bar/i);
      p.question = q ? cut(q.para, 240) : null;
      p.predicts = pred ? cut(pred.para || pred.items.join(" "), 300) : null;
      p.predictsAt = pred ? `${rel}:${pred.line}` : null;
      p.branches = br ? br.items.slice(0, 4).map((l) => cut(l.replace(/^\s*[-|]\s*|\s*\|\s*$/g, "").replace(/\s*\|\s*/g, ": "), 180)) : [];
      p.branchesAt = br ? `${rel}:${br.line}` : null;
    }
    out.push(p);
  }
  // comparisons in the stores sealed before their read and not read yet
  const pending = [];
  if (m) for (const r of m._g.rec.values()) if (r.type === "comparison" && r.sealed === "before" && !r.match && (!r.state || /not_run|unfinished|planned/.test(r.state))) pending.push({ id: r.id, statement: r.statement && r.statement.record, expected: cut(r.expected || "", 200), stake: r.stake && r.stake.place ? `${r.stake.place.path}${r.stake.place.at ? `, ${r.stake.place.at}` : ""}` : null, state: r.state || r.match || "not read" });
  return { tree, rules: PREDICTION_RULES, list: out, pending };
}

export function renderPredictions(P) {
  const L = [`PREDICTIONS: ${P.list.length} frozen stakes not yet read, in ${P.tree}`, ...Object.entries(P.rules).map(([k, v]) => `  ${k}: ${v}`), ""];
  for (const p of P.list) {
    L.push(`${p.file} (frozen ${p.frozen})${p.blind ? " SEALED" : ""}`, `  ${p.title}`);
    if (p.blind) { L.push("  what it predicts is sealed: the stake is blind, and its contents are not opened"); continue; }
    if (p.question) L.push(`  question: ${p.question}`);
    L.push(`  predicts: ${p.predicts || "no section named prediction, expected or bar; read the branches"}${p.predictsAt ? ` [${p.predictsAt}]` : ""}`);
    if (p.branches.length) { L.push(`  a hit or a miss, in its branches [${p.branchesAt}]:`); for (const b of p.branches) L.push(`    ${b}`); }
    else L.push("  a hit or a miss: no branch section found");
  }
  L.push("", `COMPARISONS SEALED BEFORE THEIR READ, NOT READ YET (records in the stores): ${(P.pending || []).length}`);
  for (const c of P.pending || []) L.push(`  ${c.id}: expects "${c.expected}"${c.stake ? ` [${c.stake}]` : ""}; ${c.state}`);
  return L;
}
