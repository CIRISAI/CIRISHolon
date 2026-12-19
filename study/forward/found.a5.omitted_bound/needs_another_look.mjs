#!/usr/bin/env node
// Makes NEEDS_ANOTHER_LOOK.tsv from the link records in records/.
//
//   node needs_another_look.mjs
//
// The checker reads every file under the folder it is given, so
//   python3 $STUDY/format/study.py check <this folder>
// sees records/ (the new records) and cited/ (the older records they cite, byte for byte) together. No other .json is
// kept in this folder.
//
// For every link of relation qualifies, corrects or contradicts it lists what needs another look:
//  - where the link's "to" is a record: what study.py falls gives for it in this folder, in CIRISStudy's two harvested
//    stores (read only) and in study/forward, and the tasks of the use records that name it;
//  - where the "to" is a place (a file's lines at a commit): study.py falls cannot be asked of a place, so the records
//    in the same four scopes that name that file in a ground are listed (whatever lines or commit they name), and the
//    tasks are the task ids written in the cited lines themselves, read by git show.
// Added here: for a record target, the link records in any scope that name it at either end (falls follows rests_on
// only, so a link standing on a withdrawn record would otherwise not be listed).
// It lists what needs another look. It does not say those records, or those lines, are wrong.
// Copied unchanged in logic from study/forward/kernel.a5.omitted_bound/needs_another_look.mjs (itself from
// cone.b16a.quantitative) for found.a5.omitted_bound. Links whose "to" is not held in this folder (steelman.l56, a
// forward record of steelman.claims, left out of cited/ because it fails study.py check on its own) are still asked
// of every scope.
// study.py falls over study/forward cannot leave this study out, so the forward column repeats this study's own records.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const STUDY = process.env.STUDY || "/Users/macmini/CIRISStudy";
const py = join(STUDY, "format", "study.py");
const forward = dirname(here);
const tree = dirname(dirname(forward));
const scopes = [
  ["this study", here],
  ["store", join(STUDY, "fields/nature/holon/store/records")],
  ["documents store", join(STUDY, "fields/nature/holon-documents/store/records")],
  ["forward", forward],
];

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f), s = statSync(p);
  return s.isDirectory() ? (f === "held" ? [] : walk(p)) : f.endsWith(".json") ? [p] : [];
});

// every record of every scope, once for each scope (the forward scope leaves this study out: it has its own column)
const all = scopes.map(([name, dir]) => {
  const recs = [];
  for (const p of walk(dir)) {
    if (name === "forward" && p.startsWith(here + "/")) continue;
    let r; try { r = read(p); } catch { continue; }
    if (r && r.spec === "ciris/study/0" && r.id) recs.push(r);
  }
  return [name, recs];
});

const links = readdirSync(join(here, "records")).sort().filter((f) => f.endsWith(".json"))
  .map((f) => read(join(here, "records", f)))
  .filter((r) => r.type === "link" && ["qualifies", "corrects", "contradicts"].includes(r.relation));

const falls = (dir, id) => {
  let out;
  try { out = execFileSync("python3", [py, "falls", dir, id], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
  catch (e) { if (/no such record/.test(String(e.stderr) + String(e.message))) return null; throw e; }
  const part = (label) => {
    const v = out.split("\n").find((l) => l.startsWith(label + ": ")).slice(label.length + 2).trim();
    return v === "nothing" || v === "none" ? [] : v.split(", ");
  };
  return { rests: part("needs another look"), also: part("comparisons and uses to revisit") };
};

const uniq = (a) => [...new Set(a)].sort();
const rows = [["record", "relation", "by which new record", "what falls", "tasks"]];
for (const l of links) {
  const by = l.from.record || JSON.stringify(l.from);
  if (l.to.record) {
    const id = l.to.record, what = [];
    for (const [name, dir] of scopes) {
      const f = falls(dir, id);
      what.push(f === null ? `${name}: record not there`
        : `${name}: rests on it: ${f.rests.join(", ") || "nothing"}; comparisons and uses: ${f.also.join(", ") || "none"}`);
    }
    // links (in any scope, other than this link) that stand on the record from either end: falls does not follow them
    const named = uniq(all.flatMap(([, recs]) => recs)
      .filter((k) => k.type === "link" && k.id !== l.id && (k.from.record === id || k.to.record === id))
      .map((k) => `${k.id} (${k.relation})`));
    what.push(`links that name it: ${named.join(", ") || "none"}`);
    const tasks = uniq(all.flatMap(([, recs]) => recs)
      .filter((u) => u.type === "use" && u.statement && u.statement.record === id).map((u) => `${u.task} (${u.role})`));
    rows.push([id, l.relation, by, what.join(" | "), tasks.join(", ") || "none"]);
  } else if (l.to.place) {
    const { commit, path, at = "" } = l.to.place;
    const name = `${path}${at ? ", " + at : ""} at ${commit.slice(0, 8)}`;
    const what = ["a place, not a record: study.py falls cannot be asked; records that name this file in a ground"];
    for (const [scope, recs] of all) {
      const ids = uniq(recs.filter((r) => (r.grounds || []).some((g) => g.ref.place && g.ref.place.path === path))
        .map((r) => `${r.id} (${uniq(r.grounds.filter((g) => g.ref.place && g.ref.place.path === path).map((g) => g.role)).join("+")})`));
      what.push(`${scope}: ${ids.join(", ") || "none"}`);
    }
    // the task ids written in the cited lines
    const n = (at.match(/\d+/g) || []).map(Number);
    let tasks = [];
    if (n.length) {
      const text = execFileSync("git", ["-C", tree, "show", `${commit}:${path}`], { encoding: "utf8", maxBuffer: 1 << 26 })
        .split("\n").slice(n[0] - 1, n[n.length - 1]).join("\n");
      tasks = uniq(text.match(/\b[A-F]\d{1,2}[a-z]?\b/g) || []);
    }
    rows.push([name, l.relation, by, what.join(" | "), tasks.length ? "named in the cited lines: " + tasks.join(", ") : "none named in the cited lines"]);
  }
}
const tsv = rows.map((r) => r.map((c) => String(c).replace(/[\t\n]/g, " ")).join("\t")).join("\n") + "\n";
writeFileSync(join(here, "NEEDS_ANOTHER_LOOK.tsv"), tsv);
process.stdout.write(tsv);
