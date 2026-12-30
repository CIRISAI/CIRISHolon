#!/usr/bin/env node
// The goal of the read beside a corner, written before its proof: one Study question, the owed test of the hands' one
// setting, and its tie to the task. Code only. It names the commit that holds lean/CIRISHolon/CornerRead.lean with its
// statements and no proof, and the numbers the question takes from a statement are looked for in that statement.
//
// usage: node study/forward/words.read/make_goal.mjs [--commit SHA]
//   --commit SHA  the commit the ground names (default: HEAD); it must hold the Lean file's bytes
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), FWD = path.dirname(HERE);
const ROOT = path.resolve(HERE, "../../..");
const EXP = "words.read", REPO = "CIRISAI/CIRISHolon", AUTHOR = "CIRISHolon forward study, Claude", TASK = "A12";
const LEAN = "lean/CIRISHolon/CornerRead.lean";
const opt = (k) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? undefined : process.argv[i + 1]; };
const git = (...a) => execFileSync("git", ["-C", ROOT, ...a], { stdio: ["ignore", "pipe", "ignore"] });
const COMMIT = git("rev-parse", `${opt("commit") ?? "HEAD"}^{commit}`).toString().trim();
const bytes = git("show", `${COMMIT}:${LEAN}`);
const FOUND = git("log", "-1", "--format=%cI", COMMIT, "--", LEAN).toString().trim();
const lean = bytes.toString("utf8");

// a statement as it is written at that commit, and the numbers its words must hold
function stated(name, ...numbers) {
  const m = new RegExp(`^theorem ${name}\\b([\\s\\S]*?):= by\\n  sorry`, "m").exec(lean);
  if (!m) throw new Error(`${LEAN} at ${COMMIT.slice(0, 12)} has no open statement ${name}`);
  for (const n of numbers) {
    if (!new RegExp(`(^|[^0-9])${n}(?![0-9])`).test(m[1])) throw new Error(`${name} does not say ${n}`);
  }
  return name;
}
// an older record, copied byte for byte into cited/
function cite(role, id, how) {
  const home = fs.readdirSync(FWD).filter((d) => d !== EXP).map((d) => path.join(FWD, d, "records", `${id}.json`))
    .find((f) => fs.existsSync(f));
  if (!home) throw new Error(`no forward folder holds ${id}`);
  const copy = path.join(HERE, "cited", `${id}.json`);
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.writeFileSync(copy, fs.readFileSync(home));
  return { role, ref: { record: id }, how };
}

const NAMES = [stated("keptAxis_corner"), stated("kept_leaves"), stated("keptRate_colour", 135, "-45", "-1", 3),
  stated("rate_is_the_hand"), stated("above_level"), stated("weak_below"), stated("weak_above"), stated("weak_at"),
  stated("sixteen_below"), stated("sixteen_above"), stated("sixteen_at"), stated("balance_near"), stated("balance_far"),
  stated("no_one_sign"), stated("once_a_frame", 27, "-9", 3), stated("carried_is_heisenberg")];
const list = `${NAMES.slice(0, -1).join(", ")} and ${NAMES.at(-1)}`;

const goal = { spec: "ciris/study/0", type: "statement", id: `${EXP}.goal`, author: AUTHOR, held: "asserted",
  kind: "question", field: "nature", found: FOUND,
  says: "Does the engine's reader, kept across the beat and turned after every hop about colour's axis, give each of the " +
    "sixteen states beside its own corner the second weak bit of the hand rule, so that the sixteen with the corners' " +
    "hands are one family of the Standard Model?",
  about: { what: "model", name: `${LEAN}, its statements as written before their proofs` },
  when: "The form of the read is fixed here, before the proof. It is the library's weak read, the beat's sign read " +
    "against moving with the read (NuWeakRead.weakRead), with the reader of the paper's Definition 1.11 in the place of " +
    "one frame's middle part: colour's axis (1, 1, 1) carried back through the hops before each of the beat's fifteen " +
    "reads, the fifteen added, and the beat's three parts taken along that sum. It is first order in the read's angle. " +
    "A state is read at a small step along colour's axis from its own corner, on each side, and at the corner itself. " +
    "Seen before this was written, by working programs that are not in the repository: along colour's axis the term " +
    "leaves the corners at the rates 135, −45, −1 and 3 by the number of π; the weak read is the hand rule's on the " +
    "side below every corner and its mirror image's on the side above, out to steps of 0.24 or more; at the read's own " +
    "angle of π/60 the reader's turn has the same signs; a reader turned once a frame gives 27, −9, 3 and −9. Also " +
    "seen: on the neutrino rule's five rows the term has the sign of the one-frame part on the two fast rows, gives the " +
    "rest row the same bit, and has the other sign on the two third rows, −0.75 and +0.129. The question says nothing " +
    "of the beat's other 28 nodes. Unreviewed: no review of this statement is on record.",
  strength: "open",
  grounds: [
    { role: "source", ref: { file: { alg: "sha-256", value: createHash("sha256").update(bytes).digest("hex") },
      at: `${REPO} ${COMMIT} ${LEAN}` }, how: `the statements, each with its proof open: ${list}` },
    cite("rests_on", "words.hands.derived", "the hands, and the rates at which the beat leaves a corner"),
    cite("rests_on", "words.hands.one_setting", "the hand rule, the one setting that the hands allow"),
    cite("rests_on", "paper.clean.def.1_11", "the engine's reader"),
    cite("rests_on", "paper.clean.thm.4_13", "the paper's rule, read at the corner momenta")],
  wrong_if: "Lean refuses one of the statements as it is written at this commit, or one of them has to be changed to be " +
    "proved.",
  decided_by: `${LEAN} checked whole with no sorry and the three standard axioms, these statements unchanged: ${list}.`,
  native: { id: "sixteen_below", label: "CIRISHolon.CornerRead" } };
const use = { spec: "ciris/study/0", type: "use", id: `${EXP}.use.a12.goal`, author: AUTHOR,
  statement: { record: goal.id }, task: TASK, method: { missing: "no signed method yet" }, role: "limit",
  why: "Until it is proved, the hand rule is what the sixteen need and not what the engine's reader is shown to give." };
const tests = { spec: "ciris/study/0", type: "link", id: `${EXP}.goal.tests.words_hands_one_setting`, author: AUTHOR,
  from: { record: goal.id }, relation: "tests", to: cite("mentions", "words.hands.one_setting").ref,
  because: "The hands say which rule the sixteen need. This asks whether the engine's reader gives it, in a form fixed " +
    "before the proof." };
const from = { spec: "ciris/study/0", type: "link", id: `${EXP}.goal.related.words_hands_read_owed`, author: AUTHOR,
  from: { record: goal.id }, relation: "related", to: cite("mentions", "words.hands.read_owed").ref,
  because: "That question asks which rule the walk's read takes, and names a read whose form is fixed before it is run. " +
    "This fixes the form: the engine's reader in the library's weak read, beside the corner." };

const dir = path.join(HERE, "records");
fs.mkdirSync(dir, { recursive: true });
for (const r of [goal, use, tests, from]) fs.writeFileSync(path.join(dir, `${r.id}.json`), JSON.stringify(r, null, 1) + "\n");
console.log(`the goal, 1 use and 2 links, on ${COMMIT.slice(0, 12)}`);
