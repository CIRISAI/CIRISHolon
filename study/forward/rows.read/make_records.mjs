#!/usr/bin/env node
// What the proof of the rows read against the frame's phase found, as Study records beside the goal that was written
// first. Code only. The goal's four files are left byte for byte (make_goal.mjs wrote them, and it is not run again).
// Every number in a statement is looked for in the theorem that states it, or taken from a run kept in runs/.
//
// Before it, from the repository's top:
//   study/forward/rows.read/check_lean.sh > study/forward/rows.read/runs/check_lean.out
//   node study/forward/rows.read/recount.mjs --json > study/forward/rows.read/runs/recount.json
//   node study/forward/rows.read/recount.mjs > study/forward/rows.read/runs/recount.txt
// usage: node study/forward/rows.read/make_records.mjs [--commit SHA]
//   --commit SHA  the commit the proofs' ground names (default: the last one that changed the Lean file)
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), FWD = path.dirname(HERE);
const ROOT = path.resolve(HERE, "../../..");
const EXP = "rows.read", REPO = "CIRISAI/CIRISHolon", AUTHOR = "CIRISHolon forward study, Claude", TASK = "C19";
const LEAN = "lean/CIRISHolon/RowRead.lean", GOALFILE = `study/forward/${EXP}/records/${EXP}.goal.json`;
const opt = (k) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? undefined : process.argv[i + 1]; };
const git = (...a) => execFileSync("git", ["-C", ROOT, ...a], { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 });
const sha = (b) => createHash("sha256").update(b).digest("hex");
const first = (file) => git("log", "--diff-filter=A", "--format=%H", "--", file).toString().trim().split("\n").at(-1);
const when = (commit) => git("log", "-1", "--format=%cI", commit).toString().trim();
const place = (commit, file, at) => ({ place: { repo: REPO, commit, path: file, at } });

// ---- the three commits: the statements with open proofs, the goal, the proofs
const STATED = first(LEAN), ASKED = first(GOALFILE);
const COMMIT = git("rev-parse", `${opt("commit") ?? git("log", "-1", "--format=%H", "--", LEAN).toString().trim()}^{commit}`).toString().trim();
for (const early of [STATED, ASKED]) {
  try { git("merge-base", "--is-ancestor", early, COMMIT); } catch { throw new Error(`${early.slice(0, 12)} is not before ${COMMIT.slice(0, 12)}`); }
}
const bytes = fs.readFileSync(path.join(ROOT, LEAN));
if (!git("show", `${COMMIT}:${LEAN}`).equals(bytes)) throw new Error(`${COMMIT.slice(0, 12)} holds another ${LEAN}`);
const lean = bytes.toString("utf8"), before = git("show", `${STATED}:${LEAN}`).toString("utf8");
if (/\bsorry\b|native_decide/.test(lean)) throw new Error(`${LEAN} has an open proof`);
const FOUND = when(COMMIT);

// every statement registered with its proof open stands word for word in the proved file
const REGISTERED = [...before.matchAll(/^theorem (\w+)\b[\s\S]*?:= by\n(?=  sorry\n)/gm)].map((m) => ({ name: m[1], text: m[0] }));
for (const r of REGISTERED) if (!lean.includes(r.text)) throw new Error(`the statement of ${r.name} is not as it was registered`);
const diff = git("diff", STATED, COMMIT, "--", LEAN).toString("utf8").split("\n");
const gone = diff.filter((l) => l.startsWith("-") && !l.startsWith("---")), come = diff.filter((l) => l.startsWith("+") && !l.startsWith("+++"));
if (gone.some((l) => l !== "-  sorry") || gone.length !== REGISTERED.length) throw new Error("the proof changes a line that is not an open proof");

// the goal's own files are as they were committed
const GOALS = git("ls-tree", "--name-only", ASKED, `study/forward/${EXP}/records/`).toString().trim().split("\n");
for (const rel of GOALS) {
  if (!git("show", `${ASKED}:${rel}`).equals(fs.readFileSync(path.join(ROOT, rel)))) throw new Error(`${rel} is not the goal's`);
}
const isGoal = (f) => GOALS.includes(`study/forward/${EXP}/records/${f}`);

// ---- the two runs kept beside the records
const run = (name) => { const b = fs.readFileSync(path.join(HERE, "runs", name)); return { text: b.toString("utf8"), digest: sha(b), at: `study/forward/${EXP}/runs/${name}` }; };
const CHECK = run("check_lean.out"), RECOUNT = run("recount.json");
const line = (re, what) => { const m = re.exec(CHECK.text); if (!m) throw new Error(`check_lean.out does not say ${what}`); return m[1]; };
if (line(/^file: \S+ sha-256 ([0-9a-f]{64})$/m, "which file") !== sha(bytes)) throw new Error("check_lean.out is of another file: run check_lean.sh again");
if (line(/^open proofs in the file: (\d+)$/m, "the open proofs") !== "0") throw new Error("check_lean.out counts an open proof");
line(/^build: (Build completed successfully)\.?$/m, "that the build passed");
const VERSION = line(/^lean: Lean \(version ([\d.]+),/m, "Lean's version");
const SWEPT = +line(/^AUDIT: (\d+) declarations under CIRISHolon\.RowRead are sorry-free and use only propext \/ Classical\.choice \/ Quot\.sound$/m, "the sweep");
const NAMED = +line(/^theorems the audit names for this file: (\d+)$/m, "the named theorems");
if (+line(/^of them, printed on propext, Classical\.choice and Quot\.sound and no other axiom: (\d+)$/m, "the axioms") !== NAMED) throw new Error("an axiom past the three");
if (NAMED !== REGISTERED.length) throw new Error(`the audit names ${NAMED} theorems and ${REGISTERED.length} were registered`);
const again = execFileSync("node", [path.join(HERE, "recount.mjs"), "--json"]);
if (sha(again) !== RECOUNT.digest) throw new Error("runs/recount.json is not what recount.mjs prints now");
const R = JSON.parse(RECOUNT.text);
if (R.faults.length) throw new Error("the recount has faults");

// a theorem's own statement, and the numbers its words must hold
function theorem(name, ...numbers) {
  const m = new RegExp(`^theorem ${name}\\b([\\s\\S]*?):= by\\n`, "m").exec(lean);
  if (!m) throw new Error(`${LEAN} has no theorem ${name}`);
  for (const n of numbers) {
    if (!new RegExp(`(^|[^0-9])${n}(?![0-9])`).test(m[1])) throw new Error(`${name} does not say ${n}`);
  }
  return name;
}

const records = [];
function put(r) {
  if (records.some((x) => x.id === r.id)) throw new Error(`two records are named ${r.id}`);
  records.push(r);
}
const own = (role, name, how) => ({ role, ref: { record: `${EXP}.${name}` }, how });
// an older record, copied byte for byte into cited/
function cite(role, id, how) {
  const home = fs.readdirSync(FWD).filter((d) => d !== EXP).map((d) => path.join(FWD, d, "records", `${id}.json`)).find((f) => fs.existsSync(f));
  const copy = path.join(HERE, "cited", `${id}.json`);
  if (home) { fs.mkdirSync(path.dirname(copy), { recursive: true }); fs.writeFileSync(copy, fs.readFileSync(home)); }
  else if (!fs.existsSync(copy)) throw new Error(`no forward folder holds ${id}`);
  return { role, ref: { record: id }, ...(how && { how }) };
}
const pinned = (commit, b) => ({ file: { alg: "sha-256", value: sha(b) }, at: `${REPO} ${commit} ${LEAN}` });
const proof = (names) => ({ role: "proof", ref: pinned(COMMIT, bytes),
  how: `${names.slice(0, -1).join(", ")} and ${names.at(-1)}, with no sorry; the axioms are propext, Classical.choice and Quot.sound` });
const REFUSED = "The Lean compiler refuses the file, or #print axioms names one past the standard three.";
const UNREVIEWED = "Unreviewed: no review of this statement is on record.";
function statement(name, s) {
  const id = `${EXP}.${name}`, kind = s.kind ?? "proof";
  put({ spec: "ciris/study/0", type: "statement", id, author: AUTHOR, held: "asserted", kind, field: "nature", found: FOUND,
    says: s.says, about: { what: s.what ?? "model", name: s.about }, when: `${s.when} ${UNREVIEWED}`,
    strength: { proof: "proved", fact: "measured", question: "open" }[kind], grounds: s.grounds, wrong_if: s.wrong_if ?? REFUSED,
    ...(s.decided_by && { decided_by: s.decided_by }), ...(s.native && { native: { id: s.native, label: "CIRISHolon.RowRead" } }) });
  put({ spec: "ciris/study/0", type: "use", id: `${EXP}.use.c19.${name}`, author: AUTHOR, statement: { record: id },
    task: TASK, method: { missing: "no signed method yet" }, role: s.use[0], why: s.use[1] });
}
const link = (from, relation, to, because, name) => put({ spec: "ciris/study/0", type: "link",
  id: `${EXP}.${from}.${relation}.${name ?? (typeof to === "string" ? to.replace(`${EXP}.`, "").replace(/\./g, "_") : "")}`, author: AUTHOR,
  from: { record: `${EXP}.${from}` }, relation,
  to: typeof to !== "string" ? to : to.startsWith(`${EXP}.`) ? { record: to } : cite("mentions", to).ref, because });

// ---- what is proved
const READ = "The read is on where exactly one of two things holds: the frame's phase is even (cos k0 cos k1 cos k2 is not " +
  "negative), and the kept reader's term is positive. The term is CornerRead.keptTerm, the reader of the paper's Definition " +
  "1.11 at first order in its angle.";
statement("phase", {
  about: `${LEAN} frame_phase_one, frame_backward, beat_backward, frameEven_opposite, frameEven_turned, beat_hand, beat_sign_opposite`,
  says: "The three frames of the beat have one phase: each has the cosine cos k0 cos k1 cos k2. That phase is the same at a " +
    "momentum, at its opposite and with the three directions turned one place. At the opposite momentum each frame is the " +
    "same frame run backward, and the beat is the three frames in the other order run backward. The beat's cosine at a " +
    "momentum and at its opposite differ by 2 sin k0 sin k1 sin k2 (1 − cos k0 cos k1 cos k2)². At (π/2, π/2, π/2) the beat's " +
    "cosine is not negative and at the opposite momentum it is negative.",
  when: "For every momentum. The opposite momentum is where the walk's CPT map takes a thing (WalkCPT.cpt). At a corner the " +
    "frame's parity is the spine's (frameEven_corner, Forced.odd). So the frame's parity is one that a thing shares with its " +
    "CPT image and with its turned copies, and the beat's sign is not shared with the CPT image.",
  grounds: [proof([theorem("frame_phase_one"), theorem("frameEven_corner"), theorem("frame_backward"), theorem("beat_backward"),
    theorem("frameEven_opposite"), theorem("frameEven_turned"), theorem("beat_hand", 2), theorem("beat_sign_opposite")]),
    cite("rests_on", "paper.clean.def.1_11", "the beat's fifteen hops")],
  native: "beat_hand",
  use: ["premise", "Which parity a thing shares with its CPT image and with its turned copies: the frame's, and not the beat's sign."] });
statement("beside", {
  about: `${LEAN} frameEven_beside, weakFrame_beside, weakFrame_at, frameL_beside, frame_sixteen_below, frame_sixteen_above`,
  says: "Beside every corner of the zone, along every step, the frame's parity is the beat's sign. So the read against the " +
    "frame's phase is there the read against the beat's sign: read just below its own corner along colour's axis each of the " +
    "sixteen states takes the hand rule's second weak bit and the sixteen with their corners' hands are a family of the " +
    "Standard Model, and read just above they are its mirror image. At the corner the read is the paper's rule.",
  when: `${READ} Just below and just above are every small enough step; the theorems do not say how small. The recount has the ` +
    `two parities one along colour's axis out to a step of ${Math.min(...R.beside_corners.corners.map((c) => Math.abs(c.parities_first_differ_at)))} ` +
    "from every corner (rows.read.recount). Nothing is said of the beat's other 28 nodes or of what clears the mirror side.",
  grounds: [proof([theorem("frameEven_beside"), theorem("weakFrame_beside"), theorem("weakFrame_at"), theorem("frameL_beside"),
    theorem("frame_sixteen_below"), theorem("frame_sixteen_above")]),
    own("rests_on", "phase", "the frame's parity"),
    cite("rests_on", "words.read.sixteen", "the sixteen read beside their corners with the beat's sign"),
    cite("rests_on", "words.read.kept", "the kept reader's term beside a corner")],
  native: "frame_sixteen_below",
  use: ["premise", "The sixteen beside their corners are the same family whichever of the two parities is read: the two are one there."] });
statement("table", {
  about: `${LEAN} keptTerm_rows, frameEven_rows, weakFrame_table, beat_sign_other_member`,
  says: "At the neutrino rule's five rows the kept reader's term is 15 sin(3π/8) and −15 sin(3π/8) on the fast pair, −3 on the " +
    "rest row, and −3/4 and (9 − 6√2)/4 on the third pair's members at +π/4 and −π/4. The frame's phase is even at all five. " +
    "So the engine's reader, read against the frame's phase, takes exactly three of the rows: the fast member moving against " +
    "the read, the rest row, and the third pair's member at +π/4. They are the rows the rule gives the masses 1, 4 and " +
    "12 + 6√3. With the beat's sign in the parity's place the same reader takes the third pair's other member.",
  when: `${READ} The rows are the momenta of NuWeakRead.kRow, and the statement has the form of EndToEnd.Owed.weak_light, as ` +
    "NuWeakRead.weakRead_table has it for one frame's part. On the rest row the frame's cosine is 0, counted even as the " +
    "record counts the beat's cosine 0 there: the edge is not settled here. On the four moving rows the term has the sign of " +
    "the beat's part along the middle axis, the quantity of NuWeakRead.beat_turn_form (rows.read.recount). First order: the " +
    "reader's record at its own angle of π/60 is not made. The statement says which rows are read and nothing of the speeds " +
    "that give them their masses.",
  grounds: [proof([theorem("keptTerm_rows", 15, 3, 4, 9, 6), theorem("frameEven_rows"), theorem("weakFrame_table"),
    theorem("beat_sign_other_member")]),
    own("rests_on", "phase", "the frame's parity"),
    cite("rests_on", "words.read.kept", "the kept reader's term"),
    cite("rests_on", "paper.clean.lemma.2_16", "the rule and its rows")],
  native: "weakFrame_table",
  use: ["premise", "Which rows the weak force reads with the engine's reader at first order: the rule's three."] });
statement("turned", {
  about: `${LEAN} keptTerm_rotations, beat_re_turned, keptTerm_turned, weakFrame_turned, weakRead_names_an_axis`,
  says: "The kept reader's term is the beat started after each of its fifteen hops, each one's three parts added: it does " +
    "not depend on where in the beat the reader starts. So the term, the beat's cosine and the read against the frame's " +
    "phase are the same with the three directions turned one place. The one-frame read is not: it takes the third pair's " +
    "member at (π/4, π/4, 0) and not the same member with the directions turned.",
  when: `For every momentum. ${READ} The one-frame read is NuWeakRead.weakRead, which reads frame 0's part along the middle axis.`,
  grounds: [proof([theorem("keptTerm_rotations", 15), theorem("beat_re_turned"), theorem("keptTerm_turned"), theorem("weakFrame_turned"),
    theorem("weakRead_names_an_axis")]),
    own("rests_on", "phase", "the frame's parity with the directions turned"),
    cite("rests_on", "words.read.kept", "the kept reader's term")],
  native: "weakFrame_turned",
  use: ["premise", "The read with the engine's reader treats the three directions alike; the one-frame read names an axis."] });

// ---- what was found when the goal was read, and what a recount shows
const ago = (c) => c.slice(0, 12);
statement("checked", { kind: "fact", what: "record", about: `${LEAN} at ${REPO} ${COMMIT}`,
  says: `Lean ${VERSION} checks the file whole with no open proof. Each of its ${REGISTERED.length} registered statements is word ` +
    `for word the one written at ${ago(STATED)} before its proof: between that commit and ${ago(COMMIT)} the file loses ` +
    `${gone.length} lines, each of them the word sorry, and gains ${come.length}. The axiom audit's own commands hold the ${NAMED} ` +
    `theorems it names for the file, and every one of the ${SWEPT} declarations of the file's namespace, to propext, ` +
    "Classical.choice and Quot.sound.",
  when: `The module was built alone (lake build CIRISHolon.RowRead), and the audit's commands were run in a file of their own ` +
    `that imports it (study/forward/${EXP}/check_lean.sh). The whole library and the whole of lean/Audit/AxiomAudit.lean were ` +
    "not built in that run. The statements are compared by code, each from its name to the start of its proof.",
  grounds: [{ role: "run", ref: { file: { alg: "sha-256", value: CHECK.digest }, at: CHECK.at },
      how: `study/forward/${EXP}/check_lean.sh, its output kept` },
    { role: "source", ref: pinned(STATED, git("show", `${STATED}:${LEAN}`)), how: `the statements, each proof open, ${when(STATED)}` },
    { role: "source", ref: pinned(COMMIT, bytes), how: `the statements with their proofs, ${FOUND}` }],
  wrong_if: "Lean refuses the file at that commit, the audit's commands name another axiom, or a statement differs between the " +
    "two commits.",
  use: ["test", "The goal's own test, read: the statements stand as they were written."] });

const S = R.turned_and_signed, P = R.one_phase;
const onAt = (l) => l.filter((m) => m.on).map((m) => m.momentum).join(", ");
if (S.third_pair_on !== "3 of 12" || S.rest_row_on !== "6 of 12" || S.fast_pair_on !== "3 of 6") throw new Error("the recount's counts at a row's turned momenta");
if (R.beside_corners.reads_differ !== "0 of 80" || R.turned.read_differs !== `0 of ${R.momenta_drawn}`) throw new Error("the recount's counts");
statement("recount", { kind: "fact", what: "model", about: `study/forward/${EXP}/recount.mjs, its numbers in runs/recount.json`,
  says: "Made again in floating point from the beat's fifteen hops, every number of the theorems comes out. Three counts beside " +
    `them. The frame's phase and the beat's sign differ in parity at ${P.parities_differ} drawn momenta, and the beat's sign ` +
    `differs between a momentum and its opposite at ${P.beats_sign_differs_at_the_opposite_momentum}. Along colour's axis the two ` +
    `parities are one out to a step of ${Math.min(...R.beside_corners.corners.map((c) => Math.abs(c.parities_first_differ_at)))} ` +
    "from every corner. Of the twelve momenta that are the third pair's with the directions and the signs turned the read is " +
    `on at three, ${onAt(S.third_pair)}; of the rest row's twelve at six; of the fast pair's six at three.`,
  when: "First order in the reader's angle: no angle enters and no reader's record is made. Floating point, one program, " +
    "written by the author of the statements: no second program has made these numbers. The momenta are drawn by the " +
    "program's own generator from one seed. The numbers the goal names as seen before the statements were written came from " +
    "working programs that are not in the repository, drawn from other seeds; this program was written after the proof.",
  grounds: [{ role: "run", ref: { file: { alg: "sha-256", value: RECOUNT.digest }, at: RECOUNT.at },
      how: `node study/forward/${EXP}/recount.mjs --json; it exits 0 only if every number the Lean file states comes out` },
    own("rests_on", "table", "the numbers that are made again")],
  wrong_if: "The program run again prints other numbers, or a second program finds another sign.",
  use: ["test", "The theorems' numbers by a second way, and the read at a row's momentum with the directions and the signs turned."] });

// ---- what is owed
statement("record_owed", { kind: "question",
  about: "the engine's reader's record on the rule's rows, at its own angle",
  says: "Does the engine's reader, at its own angle of π/60 a hop over the whole beat, keep on the rule's rows the sign that " +
    "first order gives, and what does it read at the other momenta with a row's speed along the read?",
  when: "First order has the sign on every row (rows.read.table). On the third pair and the rest row the first-order turn is " +
    "small against what the later orders can add over a quarter turn, so first order does not fix the sign there; on the " +
    "fast pair it does. At first order, with the directions and the signs turned, the read is on at three of the third " +
    "pair's twelve momenta and at six of the rest row's twelve (rows.read.recount). No read on the kernel is on record. A stake for it is drafted and not frozen " +
    "(conformance/unify/NU_ROWS_KEPT1_STAKE.md, on its own branch).",
  grounds: [own("rests_on", "table", "first order on the rows"), own("rests_on", "recount", "first order at a row's turned momenta")],
  wrong_if: "A record holds the engine's reader's own record for a walker at each of the rule's rows.",
  decided_by: "A registered read on the kernel of the reader's record at the rows and at the momenta of their speeds, its " +
    "branches fixed before it is run.",
  use: ["limit", "The theorem is first order in the reader's angle; the engine's angle is π/60."] });

// ---- the goal, scored
put({ spec: "ciris/study/0", type: "comparison", id: `${EXP}.checked.vs.goal`, author: AUTHOR,
  statement: { record: `${EXP}.checked` }, stake: place(ASKED, GOALFILE, "wrong_if and decided_by"),
  clause: `wrong_if, on the ${REGISTERED.length} statements that decided_by names`,
  expected: "Lean checks the file whole with no sorry and the three standard axioms, and none of the named statements is changed " +
    "to be proved.",
  chance: { missing: "the goal gives none" }, sealed: "before",
  sealed_by: [place(STATED, LEAN, `the statements, each proof open, ${when(STATED)}; an ancestor of the proofs' commit`),
    place(ASKED, GOALFILE, `the goal, ${when(ASKED)}; an ancestor of the proofs' commit`),
    place(COMMIT, LEAN, `the proofs, on record ${FOUND}`)],
  runs: { planned: 1, finished: 1 }, state: "scored", match: "met" });

// ---- what they are to older statements
link("table", "supports", "paper.clean.id.3_7", "The identification's test is the rule's rows read on the beat. At first order " +
  "the engine's reader, read against the frame's phase, takes the rule's three rows and not the row at 12 − 6√3.");
link("table", "qualifies", "words.read.rows", "That record reads the term against the beat's sign and finds the third pair's " +
  "member at −π/4. Read against the frame's phase, which is the corners' parity, the same term takes the member at +π/4.");
link("beside", "qualifies", "words.read.sixteen", "The family beside the corners does not depend on which of the two parities " +
  "is read: beside every corner they are one.");
link("turned", "qualifies", "paper.clean.lemma.2_16", "The rule names a line, the middle axis, and the one-frame read names it " +
  "too. The read with the engine's reader is the same with the three directions turned.");
link("table", "related", "paper.clean.comp.c_5", "The computation is a take, about the axis (1, 0, 1)/√2, and goes to the third " +
  "pair's member at −π/4. The read here is a sign, about colour's axis, and is on at the member at +π/4. They are two " +
  "quantities.");
link("recount", "supports", `${EXP}.table`, "The same numbers by a second way, floating point from the fifteen hops.");
link("table", "led_to", `${EXP}.record_owed`, "The theorems are first order in the reader's angle.");
link("record_owed", "tests", "paper.clean.id.3_7", "The rule's rows read on the beat by the engine's reader at its own angle.");

const dir = path.join(HERE, "records");
const mine = new Set(records.map((r) => `${r.id}.json`));
for (const f of fs.readdirSync(dir)) if (f.endsWith(".json") && !isGoal(f) && !mine.has(f)) fs.rmSync(path.join(dir, f));
for (const r of records) if (isGoal(`${r.id}.json`)) throw new Error(`${r.id} is a name of the goal's`);
for (const r of records) fs.writeFileSync(path.join(dir, `${r.id}.json`), JSON.stringify(r, null, 1) + "\n");
const count = (t) => records.filter((r) => r.type === t).length;
console.log(`${count("statement")} statements, ${count("use")} uses, ${count("link")} links, ${count("comparison")} comparison, on ${COMMIT.slice(0, 12)}; ` +
  `the goal's files as at ${ASKED.slice(0, 12)}`);
