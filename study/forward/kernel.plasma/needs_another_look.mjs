#!/usr/bin/env node
// Makes cited/ and NEEDS_ANOTHER_LOOK.tsv from the records in records/. Run it again whenever a link changes.
//
//   node needs_another_look.mjs
//
// 1. cited/: every older Study record that a record in records/ names by id and that records/ does not hold, copied
//    byte for byte from CIRISStudy's two harvested stores (read only) or, failing those, from another forward study on
//    this branch. study.py reads every *.json under the folder it is given (Path.rglob), so
//      python3 $STUDY/format/study.py check <this folder>
//    sees records/ and cited/ together; no other .json file sits in this folder.
// 2. For every link in records/ of relation qualifies, corrects or contradicts, it asks study.py falls what rests on the
//    older record: in this folder, in the two harvested stores, and in study/forward (all forward studies). Tasks are
//    read from the use records that name the older record. A link to a place (not a record) has no falls.
// It lists what needs another look. It does not say those records are wrong.
import { readdirSync, readFileSync, writeFileSync, rmSync, mkdirSync, copyFileSync, existsSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const STUDY = process.env.STUDY || "/home/user/cirisai/cirisstudy";
const py = join(STUDY, "format", "study.py");
const forward = dirname(here);
const stores = [join(STUDY, "fields/nature/holon/store/records"), join(STUDY, "fields/nature/holon-documents/store/records")];
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

// ---- 1. cited/ ---------------------------------------------------------------------------------------------------
const recs = new Map();
for (const f of readdirSync(join(here, "records")).sort()) if (f.endsWith(".json")) { const r = read(join(here, "records", f)); recs.set(r.id, r); }
const named = new Set();
const walkRefs = (x) => {
  if (Array.isArray(x)) x.forEach(walkRefs);
  else if (x && typeof x === "object") {
    if (typeof x.record === "string" && Object.keys(x).length === 1) named.add(x.record);
    else Object.values(x).forEach(walkRefs);
  }
};
recs.forEach(walkRefs);
const fwdDirs = readdirSync(forward).filter((d) => d !== "kernel.plasma" && statSync(join(forward, d)).isDirectory())
  .map((d) => join(forward, d, "records")).filter(existsSync);
rmSync(join(here, "cited"), { recursive: true, force: true });
mkdirSync(join(here, "cited"));
const notFound = [];
for (const id of [...named].filter((i) => !recs.has(i)).sort()) {
  const src = [...stores, ...fwdDirs].map((d) => join(d, id + ".json")).find(existsSync);
  if (!src) { notFound.push(id); continue; }
  const dst = join(here, "cited", id + ".json");
  copyFileSync(src, dst);
  if (sha(src) !== sha(dst)) throw new Error("copy differs: " + id);
}
if (notFound.length) console.error("cited but not found anywhere: " + notFound.join(", "));

// ---- 2. NEEDS_ANOTHER_LOOK.tsv -----------------------------------------------------------------------------------
const scopes = [["this study (records + cited)", here], ["store", stores[0]], ["documents store", stores[1]], ["forward", forward]];
const links = [...recs.values()].filter((r) => r.type === "link" && ["qualifies", "corrects", "contradicts"].includes(r.relation));

const jsonFiles = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f), s = statSync(p);
  return s.isDirectory() ? (f === "held" || f === "cited" ? [] : jsonFiles(p)) : f.endsWith(".json") ? [p] : [];
});
const uses = [];
for (const dir of [...stores, forward])
  for (const p of jsonFiles(dir)) {
    let r; try { r = read(p); } catch { continue; }
    if (r && r.type === "use" && r.statement && r.statement.record) uses.push(r);
  }

const falls = (dir, id) => {
  let out;
  try { out = execFileSync("python3", [py, "falls", dir, id], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
  catch (e) { if (/no such record/.test(String(e.stderr) + String(e.message))) return null; throw e; }
  const part = (label) => {
    const m = out.split("\n").find((l) => l.startsWith(label + ": "));
    const v = m ? m.slice(label.length + 2).trim() : "nothing";
    return v === "nothing" || v === "none" ? [] : v.split(", ");
  };
  return { rests: part("needs another look"), also: part("comparisons and uses to revisit") };
};

const rows = [["record", "relation", "by which new record", "what falls", "tasks"]];
const byWhom = (x) => x.record || `${x.place.path}, ${x.place.at}`;
// A use names its task as "B7a", "CIRISHolon GANTT.md B4a: ..." or, here, "B7a with B17a, B11 and B20: ...": the ids before the colon.
const ids = (t) => (t.split(":")[0].match(/\b[A-G][0-9]+[a-z]?\b/g) || [t]);
for (const l of links) {
  if (!l.to.record) {
    const p = l.to.place || l.to.file || l.to.row;
    rows.push([`${p.path}, ${p.at} at ${p.commit.slice(0, 8)}`, l.relation, byWhom(l.from), "not a Study record: study.py falls does not apply", ids(p.at.replace(/^.*, /, "")).join(", ")]);
    continue;
  }
  const id = l.to.record, what = [];
  for (const [name, dir] of scopes) {
    const f = falls(dir, id);
    if (f === null) { what.push(`${name}: record not there`); continue; }
    what.push(`${name}: rests on it: ${f.rests.join(", ") || "nothing"}; comparisons and uses: ${f.also.join(", ") || "none"}`);
  }
  const tasks = [...new Set(uses.filter((u) => u.statement.record === id).flatMap((u) => ids(u.task).map((t) => `${t} (${u.role})`)))].sort();
  rows.push([id, l.relation, byWhom(l.from), what.join(" | "), tasks.join(", ") || "none"]);
}
const tsv = rows.map((r) => r.map((c) => String(c).replace(/[\t\n]/g, " ")).join("\t")).join("\n") + "\n";
writeFileSync(join(here, "NEEDS_ANOTHER_LOOK.tsv"), tsv);
process.stdout.write(tsv);
