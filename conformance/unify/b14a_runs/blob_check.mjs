// B14a gate G3, the blob instrument (B14A_SPECIES_STAKE.md, frozen at 19c80c22, section 8).
// From the repository root: node conformance/unify/b14a_runs/blob_check.mjs <c0> <c1>
// Prints `git rev-parse <c>:lean/CIRISHolon/Species.lean` for the two named commits.
// Refuses (exit 2) if c0 = c1 or c0 is not an ancestor of c1. Exit 0 when it compares.
import { execFileSync, spawnSync } from "node:child_process";
const FILE = "lean/CIRISHolon/Species.lean";
const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
const [a0, a1] = process.argv.slice(2);
if (!a0 || !a1) { console.log("usage: blob_check.mjs <c0> <c1>"); process.exit(2); }
const c0 = git("rev-parse", "--verify", a0 + "^{commit}");
const c1 = git("rev-parse", "--verify", a1 + "^{commit}");
console.log(`c0 ${c0}\nc1 ${c1}`);
if (c0 === c1) { console.log("REFUSED: c0 = c1"); process.exit(2); }
const anc = spawnSync("git", ["merge-base", "--is-ancestor", c0, c1]).status;
if (anc !== 0) { console.log("REFUSED: c0 is not an ancestor of c1"); process.exit(2); }
const blob = (c) => { try { return git("rev-parse", `${c}:${FILE}`); } catch { return "ABSENT"; } };
const b0 = blob(c0), b1 = blob(c1);
console.log(`blob ${FILE} at c0 ${b0}\nblob ${FILE} at c1 ${b1}`);
if (b0 === b1) console.log("BLOBS EQUAL");
else {
  console.log("BLOBS DIFFER");
  if (b0 !== "ABSENT" && b1 !== "ABSENT") console.log(git("diff", "--stat", c0, c1, "--", FILE));
}
