// B14a rule MEMBER's instrument, member_check (B14A_SPECIES_STAKE.md, frozen at 19c80c22,
// section 4.4; gate G6 in section 8; amendment 2 for the joint run).
//
// From the repository root:
//   node conformance/unify/b14a_runs/member_check.mjs
//     [--fields <CIRISStudy fields/nature>]  default /Users/macmini/CIRISStudy/fields/nature
//     [--forward <study/forward folder>]     default study/forward
//     [--study <CIRISStudy format/study.py>] default /Users/macmini/CIRISStudy/format/study.py
//     [--gantt <GANTT.md>]                   default GANTT.md
//     [--gate-count]  print only G6's work count on these stores (tied uses per member over
//                     all roles and spellings, and whether the checker answered); no answer
//                     of the rule is computed or printed (a gate run, not a read)
//
// It merges the three folders (fields/nature/holon/store, fields/nature/holon-documents/store,
// the forward folder) into one temporary folder of links, as the checker reads one folder,
// runs `study.py check` on it, and reads the records the frozen task match ties to each
// member. Output is deterministic (no paths of the temporary folder, no clock), so two
// reads can be compared byte for byte. It is a read of words: "the record says".
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const FIELDS = arg("--fields", "/Users/macmini/CIRISStudy/fields/nature");
const FORWARD = arg("--forward", "study/forward");
const STUDY = arg("--study", "/Users/macmini/CIRISStudy/format/study.py");
const GANTT = arg("--gantt", "GANTT.md");
const PHRASES = path.join(here, "member_phrases.txt");

const out = [];
const say = (s) => out.push(s);
const finish = (code) => { console.log(out.join("\n")); process.exit(code); };

// ---- the frozen task match (section 4.4)
const MATCH = {
  charged: /^(B5|CIRISHolon GANTT\.md B5:.*)$/,
  transverse: /^(B8|CIRISHolon GANTT\.md B8:.*)$/,
};
const ROW = { charged: "B5", transverse: "B8" };
const LINES = {
  charged: ["B5.1", "B5.1s", "B5.2", "B5.3", "B5.4", "B5.4L", "B5.5", "B5.6", "B5.7"],
  transverse: ["B8.1", "B8.1s", "B8.2", "B8.3", "B8.4", "B8.5", "B8.6"],
};
const READER = ["R.1", "R.2", "R.3"];
const CRITERIA_QUOTES = { // verbatim from GANTT.md as the stake quotes them (section 4.4)
  B5: ["full-zone search", "the common read's state", "isolated", "nonzero residue",
    "stable projector overlap on L = 6 to 24", "spin from the projector under rotations",
    "statistics from exchange", "residue with its bound"],
  B8: ["full-zone search", "the same state", "gapless", "residue", "damping", "projector overlap",
    "independent of Z_B/Z_E"],
};
const NEG_BEFORE = new Set(["not", "no", "never", "without", "cannot", "fails", "failed", "missed",
  "owed", "not-read", "unread", "absent"]);

// ---- phrase list
const phrases = {};
for (const line of fs.readFileSync(PHRASES, "utf8").split("\n")) {
  const m = line.match(/^(\S+)\s+(.*\S)\s*$/);
  if (!m) continue;
  phrases[m[1]] = m[2].split(" | ").map((s) => s.trim().toLowerCase());
}

// ---- merge the three folders
const roots = [
  ["holon", path.join(FIELDS, "holon", "store")],
  ["documents", path.join(FIELDS, "holon-documents", "store")],
  ["forward", FORWARD],
];
const merged = fs.mkdtempSync(path.join(os.tmpdir(), "b14a-member-"));
const files = []; // [mergedName, realPath]
function walk(tag, root, dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(tag, root, p);
    else if (e.isFile()) files.push([tag + "__" + path.relative(root, p).split(path.sep).join("__"), path.resolve(p)]);
  }
}
for (const [tag, root] of roots) {
  if (!fs.existsSync(root)) { say(`NOT-READ: folder absent: ${tag}`); finish(3); }
  walk(tag, root, root);
}
for (const [name, real] of files) fs.symlinkSync(real, path.join(merged, name));

// ---- the checker
const chk = spawnSync("python3", [STUDY, "check", merged], { encoding: "utf8", maxBuffer: 1 << 28 });
fs.rmSync(merged, { recursive: true, force: true });
const answer = new Map(); const badFiles = new Map();
let summary = null;
for (const line of (chk.stdout || "").split("\n")) {
  const m = line.match(/^(holds|pending|fails)\s+(\S+?)(?:: (.*))?$/);
  if (m) {
    if (m[2].startsWith(merged)) badFiles.set(path.basename(m[2]), m[3] || "");
    else answer.set(m[2], m[1]);
  } else if (/^\d+ records: /.test(line)) summary = line;
}
if (chk.status === null || chk.status > 1 || !summary) {
  say(`NOT-READ: the checker did not answer (exit ${chk.status}); stderr: ${(chk.stderr || "").slice(0, 400)}`);
  finish(3);
}
const unreadableRecords = [...badFiles].filter(([n, why]) => why === "unreadable" && /__records__/.test(n));
say(`# member_check, B14A_SPECIES_STAKE.md section 4.4 (frozen at 19c80c22)`);
say(`checker: ${summary.replace(/^\d+ records: /, (s) => s)}`);
say(`merged files: ${files.length}; files the checker could not read as a record: ${badFiles.size} (unreadable JSON in a records folder: ${unreadableRecords.length})`);
if (unreadableRecords.length) {
  for (const [n] of unreadableRecords) say(`  unreadable: ${n}`);
  say("SET: NOT-READ (a store does not parse)");
  finish(0);
}

// ---- load records in the checker's order, the first of an id wins (as study.py load does)
const recs = new Map();
for (const [name, real] of [...files].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))) {
  if (!name.endsWith(".json") || badFiles.has(name)) continue;
  let r; try { r = JSON.parse(fs.readFileSync(real, "utf8")); } catch { continue; }
  if (r && typeof r.id === "string" && !recs.has(r.id)) recs.set(r.id, r);
}

if (process.argv.includes("--gate-count")) {
  for (const member of ["charged", "transverse"]) {
    const n = [...recs.values()].filter((r) => r.type === "use" && typeof r.task === "string" && MATCH[member].test(r.task)).length;
    say(`G6 work count, tied uses over all roles and spellings: ${member} ${n}`);
  }
  say("(gate-count mode: no rule answer computed)");
  finish(0);
}

// ---- GANTT rows, read and compared with the frozen quotes (a changed text is reported)
const gantt = fs.existsSync(GANTT) ? fs.readFileSync(GANTT, "utf8").split("\n") : [];
for (const [row, prefix] of [["B5", "| B5 "], ["B8", "| B8"]]) {
  const i = gantt.findIndex((l) => l.startsWith(prefix));
  if (i < 0) { say(`GANTT ${row}: row not found`); continue; }
  const text = gantt[i].replace(/`/g, "");
  const missing = CRITERIA_QUOTES[row].filter((q) => !text.includes(q));
  say(`GANTT ${row} (line ${i + 1}): ${missing.length ? "CHANGED, quotes not found: " + missing.join("; ") : "every frozen criterion quote found verbatim"}`);
}

// ---- phrase matching with the negation guard
const tokenize = (s) => {
  const toks = []; const re = /[^\s,;:.()"\[\]{}]+/g; let m;
  while ((m = re.exec(s))) toks.push({ w: m[0].replace(/^[`'*]+|[`'*]+$/g, ""), start: m.index, end: m.index + m[0].length });
  return toks;
};
function occursUnnegated(text, alt) {
  const toks = tokenize(text);
  let from = 0;
  for (;;) {
    const at = text.indexOf(alt, from);
    if (at < 0) return false;
    from = at + 1;
    const before = toks.filter((t) => t.end <= at).slice(-4).map((t) => t.w);
    const after = toks.filter((t) => t.start >= at + alt.length).slice(0, 2).map((t) => t.w);
    if (before.some((w) => NEG_BEFORE.has(w))) continue;
    if (after.includes("not")) continue;
    return true;
  }
}
const lineMet = (text, key) => (phrases[key] || []).some((alt) => occursUnnegated(text, alt));

// ---- standing in the format's own fields
const refId = (x) => (x && typeof x === "object" ? x.record : undefined);
const badComparison = new Set(); const contradicted = new Set();
for (const r of recs.values()) {
  if (r.type === "comparison" && ["missed", "unclear"].includes(r.match)) badComparison.add(refId(r.statement));
  if (r.type === "link" && ["contradicts", "corrects"].includes(r.relation)) contradicted.add(refId(r.to));
}
const standing = (s) => s.held === "asserted" && ["proved", "measured"].includes(s.strength)
  && !badComparison.has(s.id) && !contradicted.has(s.id);

// ---- per member
const result = {};
let tiedAll = {};
for (const member of ["charged", "transverse"]) {
  const uses = [...recs.values()].filter((r) => r.type === "use" && typeof r.task === "string" && MATCH[member].test(r.task));
  tiedAll[member] = uses.length;
  const byRole = {}; const spellings = new Map();
  for (const u of uses) { byRole[u.role] = (byRole[u.role] || 0) + 1; spellings.set(u.task, (spellings.get(u.task) || 0) + 1); }
  say(`\n## ${member} (${ROW[member]})`);
  say(`tied uses, all roles and spellings: ${uses.length}; by role: ${Object.keys(byRole).sort().map((k) => k + " " + byRole[k]).join(", ") || "none"}`);
  for (const [t, n] of [...spellings].sort()) say(`  task text matched (${n}): ${t}`);
  const ids = [...new Set(uses.filter((u) => ["premise", "test"].includes(u.role)).map((u) => refId(u.statement)).filter(Boolean))].sort();
  const examined = []; const left = { fails: [], pending: [], absent: [] };
  for (const id of ids) {
    const r = recs.get(id);
    if (!r || r.type !== "statement") { left.absent.push(id); continue; }
    const a = answer.get(id);
    if (a === "holds") examined.push(r); else left[a === "fails" ? "fails" : a === "pending" ? "pending" : "absent"].push(id);
  }
  say(`premise or test statements tied: ${ids.length}; examined (hold): ${examined.length}; left out: fails ${left.fails.length}, pending ${left.pending.length}, not held ${left.absent.length}`);
  for (const k of ["fails", "pending", "absent"]) for (const id of left[k]) say(`  left out (${k}): ${id}`);
  let best = "OWED"; const fillers = [];
  for (const r of examined) {
    const text = ((r.says || "") + " " + (r.when || "")).toLowerCase();
    const met = LINES[member].filter((k) => lineMet(text, k));
    const rmet = READER.filter((k) => lineMet(text, k));
    const st = standing(r);
    say(`  examined ${r.id}: standing ${st ? "yes" : "no"} (held ${r.held}, strength ${r.strength ?? "none"}); criterion lines met ${met.length}/${LINES[member].length} [${met.join(" ")}]; reader lines met ${rmet.length}/3 [${rmet.join(" ")}]`);
    if (!st || met.length !== LINES[member].length) continue;
    if (rmet.length === 3) { best = "FILLED-BY-WORDS"; fillers.push(r); }
    else if (best !== "FILLED-BY-WORDS") best = "OWED-READER";
  }
  if (examined.length === 0) best = "NO-CANDIDATE";
  const limits = uses.filter((u) => u.role === "limit").map((u) => refId(u.statement)).filter(Boolean);
  say(`against, the record says (limit ties, never counted toward FILLED): ${limits.length}`);
  for (const id of [...new Set(limits)].sort()) {
    const r = recs.get(id);
    say(`  ${id}: ${r ? JSON.stringify((r.says || "").slice(0, 300)) : "(not held)"}`);
  }
  say(`MEMBER ${member}: ${best}  (the record says; a FILLED-BY-WORDS is opened by a person, who checks J3 and that the record is about the pole)`);
  result[member] = { answer: best, fillers };
}

// ---- the set
const c = result.charged.answer, t = result.transverse.answer;
let set;
if ((c === "NO-CANDIDATE" && t !== "FILLED-BY-WORDS") || (t === "NO-CANDIDATE" && c !== "FILLED-BY-WORDS")) set = "NO-CANDIDATE";
else if (c === "FILLED-BY-WORDS" && t === "FILLED-BY-WORDS") {
  // amendment 2: a run is named by a pinned ref, the same file digest or the same place
  const places = (r) => (r.grounds || []).filter((g) => g.role === "run" && g.ref && (g.ref.place || g.ref.file))
    .map((g) => g.ref.file ? `file ${g.ref.file.alg}:${g.ref.file.value}`
      : "place " + [g.ref.place.repo, g.ref.place.commit, g.ref.place.path].join(" @ "));
  let joint = null;
  for (const a of result.charged.fillers) for (const b of result.transverse.fillers) {
    const pb = new Set(places(b));
    const shared = places(a).find((p) => pb.has(p));
    say(`run refs compared: ${a.id} [${places(a).join("; ") || "none"}] with ${b.id} [${places(b).join("; ") || "none"}]; reader lines R.1 to R.3 met by both`);
    if (shared && !joint) joint = shared;
  }
  set = joint ? "BOTH-FILLED" : "BOTH-FILLED-APART";
  if (joint) say(`one joint run: ${joint}`);
} else if (c === "FILLED-BY-WORDS") set = "CHARGED-ONLY";
else if (t === "FILLED-BY-WORDS") set = "TRANSVERSE-ONLY";
else set = "NONE-FILLED";
say(`\nG6 work count, tied uses over all roles and spellings: charged ${tiedAll.charged}, transverse ${tiedAll.transverse}`);
say(`SET: ${set}`);
finish(0);
