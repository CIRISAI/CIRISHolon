// B14a gate G6, the planted records for member_check (B14A_SPECIES_STAKE.md, frozen at
// 19c80c22, section 8 G6). From the repository root:
//   node conformance/unify/b14a_runs/member_plants.mjs [--forward study/forward]
// For each scenario it copies the forward folder to a temporary folder, adds the scenario's
// planted records (each held asserted, kind fact, strength measured, each tied by a use
// record of role test), runs member_check.mjs on the three folders with that copy, and prints
// ONLY the answers the plant is about (the member it plants, or the set for the joint
// scenarios) against the answer the stake requires. It never prints the per-record lines of
// the real records: a gate run, not a read.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const FORWARD = arg("--forward", "study/forward");
const AUTHOR = "CIRISHolon forward study, Claude Fable 5.2 (B14a G6 plant)";
const FREEZE = "19c80c220138ff042dc935a9619c63285b2a9d71";

const B5_SAYS = "On the common read's state a full-zone search found the charged pole isolated with nonzero residue and a stable projector overlap on L = 6 to 24; spin from the projector under rotations, statistics from exchange, residue with its bound.";
const B8_SAYS = "On the same state a full-zone search found a gapless pole of the transverse propagator, with residue, damping and projector overlap, independent of Z_B/Z_E.";
const READER_WHEN = "PLANTED record for gate G6, not a finding. Read by the forced reader: one reader kept across the beat, turned at every hop, from the frame's own start.";
const B5_SPELLINGS = ["B5", "CIRISHolon GANTT.md B5: Identify the massive charged pole, spin, statistics and residue",
  "CIRISHolon GANTT.md B5: On the common read's state, find the charged pole of"];
const B8_SPELLINGS = ["B8", "CIRISHolon GANTT.md B8: Track an independent gapless transverse pole and damping"];

function statement(id, says, when, ground) {
  return { spec: "ciris/study/0", type: "statement", id, author: AUTHOR, held: "asserted", kind: "fact",
    strength: "measured", says, about: { what: "instrument", name: "member_check plant" }, when,
    grounds: [ground], wrong_if: "the planted text is read as a finding" };
}
const use = (id, task) => ({ spec: "ciris/study/0", type: "use", id: id + ".use", author: AUTHOR,
  statement: { record: id }, task, method: { missing: "planted record, no method" }, role: "test", why: "G6 plant" });

// a run ground the checker can hold: a file of the plant folder, by digest
function fileGround(dir, name) {
  const body = `B14a G6 plant run file ${name}\n`;
  fs.writeFileSync(path.join(dir, name), body);
  return { role: "run", ref: { file: { alg: "sha-256", value: crypto.createHash("sha256").update(body).digest("hex") } }, how: "planted" };
}
// a run ground as the stake's joint condition names it: a place
const placeGround = (p) => ({ role: "run", ref: { place: { repo: "CIRISAI/CIRISHolon", commit: FREEZE, path: p } }, how: "planted" });

const scenarios = [];
B5_SPELLINGS.forEach((t, i) => scenarios.push({ name: `R+ B5 spelling ${i + 1}`, member: "charged", want: "FILLED-BY-WORDS",
  recs: (d) => [[statement(`b14a.g6.plant.rplus.b5.${i + 1}`, B5_SAYS, READER_WHEN, fileGround(d, "run_b5.txt")), t]] }));
B8_SPELLINGS.forEach((t, i) => scenarios.push({ name: `R+ B8 spelling ${i + 1}`, member: "transverse", want: "FILLED-BY-WORDS",
  recs: (d) => [[statement(`b14a.g6.plant.rplus.b8.${i + 1}`, B8_SAYS, READER_WHEN, fileGround(d, "run_b8.txt")), t]] }));
scenarios.push({ name: "R- (B5 R+ without line B5.7)", member: "charged", want: "OWED",
  recs: (d) => [[statement("b14a.g6.plant.rminus", B5_SAYS.replace(", residue with its bound", ""), READER_WHEN, fileGround(d, "run_b5.txt")), "B5"]] });
scenarios.push({ name: "R-neg (statistics not from exchange)", member: "charged", want: "OWED",
  recs: (d) => [[statement("b14a.g6.plant.rneg", B5_SAYS.replace("statistics from exchange", "statistics not from exchange"), READER_WHEN, fileGround(d, "run_b5.txt")), "B5"]] });
scenarios.push({ name: "R-reader (a fresh reader each frame)", member: "charged", want: "OWED-READER",
  recs: (d) => [[statement("b14a.g6.plant.rreader", B5_SAYS, "PLANTED record for gate G6, not a finding. Read by a fresh reader each frame.", fileGround(d, "run_b5.txt")), "B5"]] });
scenarios.push({ name: "R-apart (B5 R+ and B8 R+, run grounds at different places)", member: "set", want: "BOTH-FILLED-APART",
  recs: () => [[statement("b14a.g6.plant.apart.b5", B5_SAYS, READER_WHEN, placeGround("conformance/unify/b14a_runs/plants/run_A.txt")), "B5"],
    [statement("b14a.g6.plant.apart.b8", B8_SAYS, READER_WHEN, placeGround("conformance/unify/b14a_runs/plants/run_B.txt")), "B8"]] });
scenarios.push({ name: "R-joint (B5 R+ and B8 R+, one run place)", member: "set", want: "BOTH-FILLED",
  recs: () => [[statement("b14a.g6.plant.joint.b5", B5_SAYS, READER_WHEN, placeGround("conformance/unify/b14a_runs/plants/run_J.txt")), "B5"],
    [statement("b14a.g6.plant.joint.b8", B8_SAYS, READER_WHEN, placeGround("conformance/unify/b14a_runs/plants/run_J.txt")), "B8"]] });

let convicted = 0;
for (const sc of scenarios) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "b14a-g6-"));
  const fwd = path.join(tmp, "forward");
  fs.cpSync(FORWARD, fwd, { recursive: true });
  const dir = path.join(fwd, "b14a.g6.plants", "records");
  fs.mkdirSync(dir, { recursive: true });
  for (const [r, task] of sc.recs(dir)) {
    fs.writeFileSync(path.join(dir, r.id + ".json"), JSON.stringify(r, null, 1));
    fs.writeFileSync(path.join(dir, r.id + ".use.json"), JSON.stringify(use(r.id, task), null, 1));
  }
  const res = spawnSync("node", [path.join(here, "member_check.mjs"), "--forward", fwd], { encoding: "utf8", maxBuffer: 1 << 28 });
  fs.rmSync(tmp, { recursive: true, force: true });
  const lines = (res.stdout || "").split("\n");
  const plantLines = lines.filter((l) => l.includes("b14a.g6.plant"));
  const pick = sc.member === "set" ? lines.find((l) => l.startsWith("SET: ")) : lines.find((l) => l.startsWith(`MEMBER ${sc.member}: `));
  const got = pick ? pick.replace(/^(SET|MEMBER \w+): /, "").split(" ")[0] : `NO ANSWER (exit ${res.status})`;
  const ok = got === sc.want;
  if (ok) convicted++;
  console.log(`== ${sc.name}\n  member_check on the planted records (lines naming a plant):`);
  for (const l of plantLines) console.log("  " + l.trim());
  console.log(`  answer ${sc.member === "set" ? "SET" : sc.member}: ${got}; required: ${sc.want}; ${ok ? "CONVICTED" : "NOT CONVICTED"}`);
}
console.log(`\nG6 plants convicted: ${convicted} of ${scenarios.length}`);
