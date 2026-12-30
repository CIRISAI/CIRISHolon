#!/usr/bin/env node
// The goal of the neutrino rule's rows read against one frame's phase, written before its proof: one Study question, the
// owed test of the paper's Identification 3.7 at first order, and its tie to the task. Code only. It names the commit
// that holds lean/CIRISHolon/RowRead.lean with its statements and no proof, and the numbers the question takes from a
// statement are looked for in that statement.
//
// usage: node study/forward/rows.read/make_goal.mjs [--commit SHA]
//   --commit SHA  the commit the ground names (default: HEAD); it must hold the Lean file's bytes
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), FWD = path.dirname(HERE);
const ROOT = path.resolve(HERE, "../../..");
const EXP = "rows.read", REPO = "CIRISAI/CIRISHolon", AUTHOR = "CIRISHolon forward study, Claude", TASK = "C19";
const LEAN = "lean/CIRISHolon/RowRead.lean";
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

const NAMES = [stated("frame_phase_one"), stated("frameEven_corner"), stated("frame_backward"), stated("beat_backward"),
  stated("frameEven_opposite"), stated("frameEven_turned"), stated("beat_hand", 2), stated("beat_sign_opposite"),
  stated("frameEven_beside"), stated("weakFrame_beside"), stated("weakFrame_at"), stated("frameL_beside"),
  stated("frame_sixteen_below"), stated("frame_sixteen_above"), stated("keptTerm_rows", 15, 3, 4, 9, 6),
  stated("frameEven_rows"), stated("weakFrame_table"), stated("beat_sign_other_member"),
  stated("keptTerm_rotations", 15), stated("beat_re_turned"), stated("keptTerm_turned"), stated("weakFrame_turned"),
  stated("weakRead_names_an_axis")];
const list = `${NAMES.slice(0, -1).join(", ")} and ${NAMES.at(-1)}`;

const goal = { spec: "ciris/study/0", type: "statement", id: `${EXP}.goal`, author: AUTHOR, held: "asserted",
  kind: "question", field: "nature", found: FOUND,
  says: "Does the engine's reader, kept across the beat and turned after every hop about colour's axis, when it is read " +
    "against one frame's own phase, take exactly the three rows that the neutrino rule gives the masses 1, 4 and " +
    "12 + 6√3, and still give the sixteen states beside their corners as one family of the Standard Model?",
  about: { what: "model", name: `${LEAN}, its statements as written before their proofs` },
  when: "The form of the read is fixed here, before the proof. The parity is the frame's phase, as the spine has it at " +
    "a corner (Forced.corner_phase, Forced.odd_iff_phase, Forced.forced_iff_phase): even where the cosine of the " +
    "frame's phase, cos k0 cos k1 cos k2, is not negative. The direction is the kept reader's term " +
    "(CornerRead.keptTerm), first order in the read's angle. The read is on where the two differ. " +
    "This form was chosen after the term's values on the rows were seen. words.read.rows holds them, −0.75 and " +
    "+0.129 on the third pair, and says that the read which takes the beat's sign for the parity " +
    "(CornerRead.weakKept) gives the third pair's other member. The frame's phase and the beat's sign are one beside " +
    "every corner and part at the third rows, where their cosines are 1/2 and −(1 + 2√2)/4. " +
    "Seen before this was written, in floating point, by working programs that are not in the repository: every " +
    "statement of the file. The kept term on the five rows is 13.8582, −13.8582, −3, −0.75 and 0.128680, and the read " +
    "is on at fastAgainst, rest and thirdWith. The two parities are equal beside all eight corners at steps up to 0.2 " +
    "along colour's axis and first differ at a step of 0.3075. With the directions turned the frame's cosine and the " +
    "kept term are the same at 20,000 random momenta, to 1.1e-16 and 2.5e-14. The beat's cosine at a momentum and at " +
    "its opposite differ by 2 sin k0 sin k1 sin k2 (1 − cos k0 cos k1 cos k2)² to 1.6e-15. At 7,866 of 20,000 random " +
    "momenta the frame's phase and the beat's sign have different parity. Of the third pair's twelve momenta the read " +
    "is on at three, the row at +π/4 and its two turned copies; of the rest row's twelve it is on at six. " +
    "The question says nothing past first order: the reader's record at its own angle of π/60 is a run owed " +
    "(conformance/unify/NU_ROWS_KEPT1_STAKE.md, a draft on its own branch). It says nothing of the speeds that give " +
    "the rows their masses, which are one frame's (NuPass.rule_is_dwell_sq), and nothing of the beat's other 28 " +
    "nodes. Unreviewed: no review of this statement is on record.",
  strength: "open",
  grounds: [
    { role: "source", ref: { file: { alg: "sha-256", value: createHash("sha256").update(bytes).digest("hex") },
      at: `${REPO} ${COMMIT} ${LEAN}` }, how: `the statements, each with its proof open: ${list}` },
    cite("rests_on", "words.read.kept", "the kept reader's term"),
    cite("rests_on", "words.read.rows", "the term's values on the rule's five rows, read with the beat's sign"),
    cite("rests_on", "words.read.sixteen", "the sixteen read beside their corners"),
    cite("rests_on", "paper.clean.def.1_11", "the engine's reader"),
    cite("rests_on", "paper.clean.lemma.2_16", "the rule and its rows")],
  wrong_if: "Lean refuses one of the statements as it is written at this commit, or one of them has to be changed to be " +
    "proved.",
  decided_by: `${LEAN} checked whole with no sorry and the three standard axioms, these statements unchanged: ${list}.`,
  native: { id: "weakFrame_table", label: "CIRISHolon.RowRead" } };
const use = { spec: "ciris/study/0", type: "use", id: `${EXP}.use.c19.goal`, author: AUTHOR,
  statement: { record: goal.id }, task: TASK, method: { missing: "no signed method yet" }, role: "limit",
  why: "Until it is proved, which rows the engine's reader takes with the spine's parity is seen in floating point " +
    "and not shown. Proved, it is first order: the rows on the beat at the reader's own angle stay a run owed." };
const tests = { spec: "ciris/study/0", type: "link", id: `${EXP}.goal.tests.paper_clean_id_3_7`, author: AUTHOR,
  from: { record: goal.id }, relation: "tests", to: cite("mentions", "paper.clean.id.3_7").ref,
  because: "The identification's test is the rule's rows read on the beat. This asks which rows the engine's reader " +
    "takes there at first order, in a form fixed before the proof." };
const qual = { spec: "ciris/study/0", type: "link", id: `${EXP}.goal.qualifies.words_read_rows`, author: AUTHOR,
  from: { record: goal.id }, relation: "qualifies", to: { record: "words.read.rows" },
  because: "That record reads the term against the beat's sign and finds the third pair's other member. The spine's " +
    "parity is the frame's phase, and the two part at the third rows." };

const dir = path.join(HERE, "records");
fs.mkdirSync(dir, { recursive: true });
for (const r of [goal, use, tests, qual]) fs.writeFileSync(path.join(dir, `${r.id}.json`), JSON.stringify(r, null, 1) + "\n");
console.log(`the goal, 1 use and 2 links, on ${COMMIT.slice(0, 12)}`);
