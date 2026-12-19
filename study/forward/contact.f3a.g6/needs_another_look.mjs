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
// It lists what needs another look. It does not say those records, or those lines, are wrong.
// Copied from study/forward/cone.b14a.species/needs_another_look.mjs for contact.f3a.g6 (F3a, G6), same logic, with one
// addition: rows for any older record copied into cited/ that study.py check answers "fails" on in this folder, because a
// record it rests on is now held beside it (the checker could not see the pair before). Those rows name the record, the
// relation "checker: fails", the reason, and its tasks.
// It reads every qualifies, corrects or contradicts link in records/, the first attempt's links of 6e0310b5 and the stake2
// links alike.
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
// older records in cited/ that the checker fails here
let checkOut;
try { checkOut = execFileSync("python3", [py, "check", here], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
catch (e) { checkOut = String(e.stdout); } // the checker exits 1 when any record fails
const checked = checkOut.split("\n");
const citedIds = new Set(walk(join(here, "cited")).map((p) => { try { return read(p).id; } catch { return null; } }));
for (const line of checked) {
  const m = line.match(/^fails\s+(\S+): (.*)$/);
  if (!m || !citedIds.has(m[1])) continue;
  const id = m[1];
  const rec = all[0][1].find((r) => r.id === id);
  const on = (rec.grounds || []).filter((g) => g.role === "rests_on" && g.ref.record).map((g) => g.ref.record);
  const what = [`study.py check fails it in this folder: ${m[2]}; it rests on ${on.join(", ") || "nothing"}, held here`];
  for (const [name, dir] of scopes) {
    const f = falls(dir, id);
    what.push(f === null ? `${name}: record not there`
      : `${name}: rests on it: ${f.rests.join(", ") || "nothing"}; comparisons and uses: ${f.also.join(", ") || "none"}`);
  }
  const tasks = uniq(all.flatMap(([, recs]) => recs)
    .filter((u) => u.type === "use" && u.statement && u.statement.record === id).map((u) => `${u.task} (${u.role})`));
  rows.push([id, "checker: fails", "copied to cited/ beside what it rests on", what.join(" | "), tasks.join(", ") || "none"]);
}
const tsv = rows.map((r) => r.map((c) => String(c).replace(/[\t\n]/g, " ")).join("\t")).join("\n") + "\n";
writeFileSync(join(here, "NEEDS_ANOTHER_LOOK.tsv"), tsv);
process.stdout.write(tsv);
