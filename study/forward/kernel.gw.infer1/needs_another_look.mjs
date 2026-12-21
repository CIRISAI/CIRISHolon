// Regenerates NEEDS_ANOTHER_LOOK.tsv beside this file from the link records in records/.
// For each link whose relation is qualifies, corrects or contradicts, it runs the Study checker's
// "falls" on this folder for the older record and lists what rests on it, and the tasks of the
// use records that name any of those records.
// Run: node needs_another_look.mjs [path to CIRISStudy's format/study.py]
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const study = process.argv[2] ?? "/home/user/cirisai/cirisstudy/format/study.py";
const WATCH = new Set(["qualifies", "corrects", "contradicts"]);

const recs = [];
for (const sub of ["records", "cited"]) {
  let names = [];
  try { names = readdirSync(join(here, sub)); } catch { continue; }
  for (const n of names.filter((n) => n.endsWith(".json")).sort()) {
    recs.push(JSON.parse(readFileSync(join(here, sub, n), "utf8")));
  }
}
const uses = recs.filter((r) => r.type === "use");
const clean = (s) => String(s).replace(/[\t\n]/g, " ");

const rows = [["record", "relation", "by", "falls", "tasks"]];
for (const l of recs.filter((r) => r.type === "link" && WATCH.has(r.relation)).sort((a, b) => a.id.localeCompare(b.id))) {
  // the older record is the "to" end; "led_to" never enters this table
  const old = l.to.record;
  const out = execFileSync("python3", [study, "falls", here, old], { encoding: "utf8" });
  const pick = (head) => {
    const line = out.split("\n").find((x) => x.startsWith(head)) ?? "";
    const v = line.slice(head.length).trim();
    return v === "nothing" || v === "none" || v === "" ? [] : v.split(", ");
  };
  const down = pick("needs another look:");
  const also = pick("comparisons and uses to revisit:");
  const hit = new Set([old, ...down]);
  const tasks = [...new Set(uses.filter((u) => hit.has(u.statement.record)).map((u) => clean(u.task)))];
  rows.push([old, l.relation, l.from.record, [...down, ...also].join(", ") || "nothing", tasks.join("; ") || "none"]);
}
writeFileSync(join(here, "NEEDS_ANOTHER_LOOK.tsv"), rows.map((r) => r.map(clean).join("\t")).join("\n") + "\n");
console.log(`${rows.length - 1} rows written to NEEDS_ANOTHER_LOOK.tsv`);
