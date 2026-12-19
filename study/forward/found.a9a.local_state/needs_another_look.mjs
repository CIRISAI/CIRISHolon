#!/usr/bin/env node
// Makes NEEDS_ANOTHER_LOOK.tsv from the link records in records/, and the folder held/ that the checker reads.
// (The same script as unify.hand_carrier1.line_c2/needs_another_look.mjs; no JSON file sits beside records/ here, so
// study.py check on this folder with held/ removed would also do, but held/ keeps the two studies alike.)
//
//   node needs_another_look.mjs
//
// held/ holds one relative link for each file of records/ and cited/, so that
//   python3 $STUDY/format/study.py check held
// sees the new records and the older records they cite together (the checker reads every file under the folder it is
// given, so held/ is the folder to give it: this folder itself would show each record twice, once through held/).
//
// For every link of relation qualifies, corrects or contradicts whose "to" is a record, it asks study.py falls what
// rests on that record: in held/ (this study with its cited records), in CIRISStudy's two harvested stores (read only),
// and in study/forward (every forward study on this branch). The tasks are read from the use records that name it.
// It lists what needs another look. It does not say those records are wrong.
import { readdirSync, readFileSync, writeFileSync, rmSync, mkdirSync, symlinkSync, existsSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const STUDY = process.env.STUDY || "/Users/macmini/CIRISStudy";
const py = join(STUDY, "format", "study.py");
const forward = dirname(here);
const scopes = [
  ["held", join(here, "held")],
  ["store", join(STUDY, "fields/nature/holon/store/records")],
  ["documents store", join(STUDY, "fields/nature/holon-documents/store/records")],
  ["forward", forward],
];

// 1. held/: records and cited, seen together
rmSync(join(here, "held"), { recursive: true, force: true });
for (const d of ["records", "cited"]) {
  mkdirSync(join(here, "held", d), { recursive: true });
  for (const f of readdirSync(join(here, d)).sort())
    if (f.endsWith(".json")) symlinkSync(join("..", "..", d, f), join(here, "held", d, f));
}

// 2. the links that narrow, correct or contradict an older record
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const links = readdirSync(join(here, "records")).sort().filter((f) => f.endsWith(".json"))
  .map((f) => read(join(here, "records", f)))
  .filter((r) => r.type === "link" && ["qualifies", "corrects", "contradicts"].includes(r.relation) && r.to.record);

// 3. every use record, for the tasks
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f), s = statSync(p);              // statSync follows held/'s links; they are skipped below
  return s.isDirectory() ? (f === "held" ? [] : walk(p)) : f.endsWith(".json") ? [p] : [];
});
const uses = [];
for (const [name, dir] of scopes.slice(1))
  for (const p of walk(dir)) {
    let r; try { r = read(p); } catch { continue; }
    if (r && r.type === "use" && r.statement && r.statement.record) uses.push({ where: name, ...r });
  }

const falls = (dir, id) => {
  let out;
  try { out = execFileSync("python3", [py, "falls", dir, id], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
  catch (e) { return /no such record/.test(String(e.stderr) + String(e.message)) ? null : (() => { throw e; })(); }
  const part = (label) => {
    const m = out.split("\n").find((l) => l.startsWith(label + ": "));
    const v = m.slice(label.length + 2).trim();
    return v === "nothing" || v === "none" ? [] : v.split(", ");
  };
  return { rests: part("needs another look"), also: part("comparisons and uses to revisit") };
};

const rows = [["record", "relation", "by which new record", "what falls", "tasks"]];
for (const l of links) {
  const id = l.to.record, what = [];
  for (const [name, dir] of scopes) {
    const f = falls(dir, id);
    if (f === null) { what.push(`${name}: record not there`); continue; }
    what.push(`${name}: rests on it: ${f.rests.join(", ") || "nothing"}; comparisons and uses: ${f.also.join(", ") || "none"}`);
  }
  const tasks = [...new Set(uses.filter((u) => u.statement.record === id).map((u) => `${u.task} (${u.role})`))].sort();
  rows.push([id, l.relation, l.from.record, what.join(" | "), tasks.join(", ") || "none"]);
}
const tsv = rows.map((r) => r.map((c) => String(c).replace(/[\t\n]/g, " ")).join("\t")).join("\n") + "\n";
writeFileSync(join(here, "NEEDS_ANOTHER_LOOK.tsv"), tsv);
process.stdout.write(tsv);
