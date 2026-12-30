#!/usr/bin/env node
// What the proof of the read beside a corner found, as Study records beside the goal that was written first. Code only.
// The goal's four files are left byte for byte (make_goal.mjs wrote them, and it is not run again). Every number in a
// statement is looked for in the theorem that states it, or taken from a run kept in runs/.
//
// Before it, from the repository's top:
//   study/forward/words.read/check_lean.sh > study/forward/words.read/runs/check_lean.out
//   node study/forward/words.read/recount.mjs --json > study/forward/words.read/runs/recount.json
//   node study/forward/words.read/recount.mjs > study/forward/words.read/runs/recount.txt
// usage: node study/forward/words.read/make_records.mjs [--commit SHA]
//   --commit SHA  the commit the proofs' ground names (default: the last one that changed the Lean file)
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), FWD = path.dirname(HERE);
const ROOT = path.resolve(HERE, "../../..");
const EXP = "words.read", REPO = "CIRISAI/CIRISHolon", AUTHOR = "CIRISHolon forward study, Claude", TASK = "A12";
const LEAN = "lean/CIRISHolon/CornerRead.lean", GOALFILE = `study/forward/${EXP}/records/${EXP}.goal.json`;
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
const SWEPT = +line(/^AUDIT: (\d+) declarations under CIRISHolon\.CornerRead are sorry-free and use only propext \/ Classical\.choice \/ Quot\.sound$/m, "the sweep");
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
    ...(s.decided_by && { decided_by: s.decided_by }), ...(s.native && { native: { id: s.native, label: "CIRISHolon.CornerRead" } }) });
  put({ spec: "ciris/study/0", type: "use", id: `${EXP}.use.a12.${name}`, author: AUTHOR, statement: { record: id },
    task: TASK, method: { missing: "no signed method yet" }, role: s.use[0], why: s.use[1] });
}
const link = (from, relation, to, because, name) => put({ spec: "ciris/study/0", type: "link",
  id: `${EXP}.${from}.${relation}.${name ?? (typeof to === "string" ? to.replace(`${EXP}.`, "").replace(/\./g, "_") : "")}`, author: AUTHOR,
  from: { record: `${EXP}.${from}` }, relation,
  to: typeof to !== "string" ? to : to.startsWith(`${EXP}.`) ? { record: to } : cite("mentions", to).ref, because });

// ---- what is proved
const TERM = "The term is the library's weak read (NuWeakRead.weakRead) with the reader of the paper's Definition 1.11 in the place of " +
  "one frame's middle part: colour's axis (1, 1, 1) carried back through the hops before each of the beat's fifteen reads, the " +
  "fifteen added, and the beat's three parts taken along that sum. It is first order in the read's angle.";
statement("kept", {
  about: `${LEAN} keptAxis_corner, keptTerm_corner, kept_leaves, keptRate_colour, rate_is_the_hand, above_level`,
  says: "Colour's axis carried back through the hops before each of the beat's fifteen reads, the fifteen added, is 15, 3 or −1 " +
    "along each axis at a corner of the zone. The beat's three parts taken along that sum are zero at a corner, and leave it " +
    "along colour's axis at the rates 135, −45, −1 and 3, at the corners with no, one, two and three π. The sign of the rate is " +
    "the hand of the corner. Over the beat's own sign at the corner the rates are 135, 45, −1 and −3: positive exactly at the " +
    "corners with at most one π, where the hand rule has the weak force act.",
  when: `${TERM} That one read made after hops is the read of the carried axis made before them is proved ` +
    "(words.read.one_read); that the fifteen add up to the reader's turn at first order is a short argument and is not in " +
    "Lean. The rates are read at the corner itself. Nothing is said of the beat's other 28 nodes.",
  grounds: [proof([theorem("axisAt_values", 15, 3, "-1"), theorem("keptAxis_corner"), theorem("keptTerm_corner", 0), theorem("kept_leaves"),
    theorem("keptRate_colour", 135, "-45", "-1", 3), theorem("keptRate_closed", 33, 23, 11), theorem("rate_is_the_hand"),
    theorem("above_level_values", 135, 45, "-1", "-3"), theorem("above_level", 1)]),
    cite("rests_on", "words.hands.derived", "the hands, and the rates at which the beat leaves a corner"),
    cite("rests_on", "paper.clean.def.1_11", "the engine's reader")],
  native: "rate_is_the_hand",
  use: ["premise", "What the engine's reader turns by beside each of the sixteen's corners: by its sign, the hand."] });
statement("sixteen", {
  about: `${LEAN} weak_below, weak_above, weak_at, sixteen_below, sixteen_above, sixteen_at`,
  says: "Read by that term just below its own corner along colour's axis, each of the sixteen states takes the second weak bit " +
    "of the hand rule, and the sixteen with the hands of their corners are a family of the Standard Model, colours included. " +
    "Read just above its corner each takes the other bit, and they are the family's mirror image. Read at the corner itself, " +
    "where the term is zero, each takes the bit of the paper's rule, and they are neither.",
  when: "Just below and just above are every small enough step along colour's axis from the corner, to the one side and to the " +
    "other; the theorems do not say how small. A state's second weak bit is its beat bit, turned where the weak read is on, and " +
    "the weak read is the beat's sign against the sign of the term, which is the library's form. The hands are the corners' own " +
    "(words.hands.derived): the reader does not read them. Nothing here says on which side of its corner a state is, or what " +
    "clears the other side, and nothing is said of the beat's other 28 nodes.",
  grounds: [proof([theorem("withKept_above"), theorem("withKept_below"), theorem("beatEven_beside"), theorem("weak_below"),
    theorem("weak_above"), theorem("weak_at"), theorem("bit_below"), theorem("bit_above"), theorem("bit_at"),
    theorem("sixteen_below"), theorem("sixteen_above"), theorem("sixteen_at")]),
    own("rests_on", "kept", "the sign of the term on each side of a corner"),
    cite("rests_on", "words.hands.one_setting", "the hand rule, and that its complement is the mirror image"),
    cite("rests_on", "paper.clean.thm.4_13", "the paper's rule, which is the read at the corner")],
  native: "sixteen_below",
  use: ["premise", "The second weak bit that the engine's reader gives a state beside its corner: the hand rule's on one side, " +
    "the mirror image's on the other, the paper's only at the corner itself."] });
statement("balance", {
  about: `${LEAN} balance_near, balance_far, no_one_sign`,
  says: "For every step in momentum, the rates at which the term leaves the origin and the three corners with one π add to " +
    "zero, and so do the rates at the far corner and the three corners with two π. So for no step does the term leave all " +
    "eight corners with one sign.",
  when: "One and the same step at each of the four corners, and any step. The rates are those of words.read.kept.",
  grounds: [proof([theorem("balance_near", 0), theorem("balance_far", 0), theorem("no_one_sign")]),
    own("rests_on", "kept", "the rate at each corner")],
  native: "balance_near",
  use: ["limit", "No step reads all eight corners alike: the leptons' corner and the corners of one quark of each colour always " +
    "balance."] });
statement("once_a_frame", {
  about: `${LEAN} frameAxis_corner, once_a_frame`,
  says: "A reader turned once a frame reads no hand. At a corner each whole frame returns colour's axis as it was, so three " +
    "reads add to 3 along each axis, and the term leaves the corner along colour's axis at the rates 27, −9, 3 and −9: positive " +
    "exactly at the corners of even parity, which is the beat's own sign there.",
  when: "The same term with three reads, one after each frame, in the place of fifteen. The rate is 3 times the sum of the " +
    "beat's own three rates (words.hands.derived).",
  grounds: [proof([theorem("frameAxis_corner", 3), theorem("once_a_frame", 27, "-9", 3)]),
    cite("rests_on", "words.hands.derived", "the rates at which the beat leaves a corner")],
  native: "once_a_frame",
  use: ["limit", "Only a reader turned at every hop reads the hand. Turned once a frame it reads the beat's sign, which the " +
    "paper's rule already holds."] });
statement("one_read", {
  about: `${LEAN} toMat_tmul, toMat_tconj, carried_is_heisenberg`,
  says: "A read of the spin along an axis, made after some hops, is the read of the spin along that axis carried back through " +
    "the hops, made before them.",
  when: "For every turn P and every axis x with no real part, as two-by-two matrices: P† (σ·x) P = σ·(P⁻¹ x P). It is one read. " +
    "The beat's fifteen reads, each carried so, are fifteen turns of the one kept reader, and at first order in the read's " +
    "angle they add to the term of words.read.kept. That sum is a short argument and is not in Lean.",
  grounds: [proof([theorem("toMat_tmul"), theorem("toMat_tconj"), theorem("carried_is_heisenberg")]),
    cite("rests_on", "paper.clean.def.1_11", "the read as a turn of the reader by the walker's spin")],
  native: "carried_is_heisenberg",
  use: ["background", "Why the term is what the engine's reader turns by at first order."] });

// ---- what was found when the goal was read, and what a recount shows
const ago = (c) => c.slice(0, 12);
statement("checked", { kind: "fact", what: "record", about: `${LEAN} at ${REPO} ${COMMIT}`,
  says: `Lean ${VERSION} checks the file whole with no open proof. Each of its ${REGISTERED.length} registered statements is word ` +
    `for word the one written at ${ago(STATED)} before its proof: between that commit and ${ago(COMMIT)} the file loses ` +
    `${gone.length} lines, each of them the word sorry, and gains ${come.length}. The axiom audit's own commands hold the ${NAMED} ` +
    `theorems it names for the file, and every one of the ${SWEPT} declarations of the file's namespace, to propext, ` +
    "Classical.choice and Quot.sound.",
  when: `The module was built alone (lake build CIRISHolon.CornerRead), and the audit's commands were run in a file of their own ` +
    `that imports it (study/forward/${EXP}/check_lean.sh). The whole library and the whole of lean/Audit/AxiomAudit.lean were ` +
    "not built in that run. The statements are compared by code, each from its name to the start of its proof.",
  grounds: [{ role: "run", ref: { file: { alg: "sha-256", value: CHECK.digest }, at: CHECK.at },
      how: `study/forward/${EXP}/check_lean.sh, its output kept` },
    { role: "source", ref: pinned(STATED, git("show", `${STATED}:${LEAN}`)), how: `the statements, each proof open, ${when(STATED)}` },
    { role: "source", ref: pinned(COMMIT, bytes), how: `the statements with their proofs, ${FOUND}` }],
  wrong_if: "Lean refuses the file at that commit, the audit's commands name another axiom, or a statement differs between the " +
    "two commits.",
  use: ["test", "The goal's own test, read: the statements stand as they were written."] });

const span = (xs, d = 3) => { const lo = Math.min(...xs), hi = Math.max(...xs), f = (x) => x.toFixed(d);
  return f(lo) === f(hi) ? f(lo) : `${f(lo)} to ${f(hi)}`; };
const turns = (p) => span(R.reader_at_pi_60.filter((c) => c.pis === p)
  .flatMap((c) => ["up_above", "up_below", "down_above", "down_below"].map((k) => Math.abs(c[k].whole))));
const least = (key) => Math.min(...R.corners.map((c) => c[key]));
const down = (x) => (Math.floor(x * 100) / 100).toFixed(2);
if (!R.corners.every((c, i) => c.rate_along_colour === [135, -45, -45, -45, -1, -1, -1, 3][i])) throw new Error("the recount's rates");
statement("recount", { kind: "fact", what: "model", about: `study/forward/${EXP}/recount.mjs, its numbers in runs/recount.json`,
  says: "Made again in floating point from the beat's fifteen hops, every number of the theorems comes out: the carried axis, " +
    "the rates along each axis and along colour's, the two balances, and the rates of a reader turned once a frame. With the " +
    `engine's own read angle of π/60, one beat turns the kept reader by ${turns(0)} at the origin, which is its whole quarter turn, by ` +
    `${turns(1)} at the corners with one π, by ${turns(2)} at those with two and by ${turns(3)} at the far corner, in size, and the turn ` +
    `has first order's sign in ${R.signs_of_first_order_at_pi_60} cases. Along colour's axis the weak read is the hand rule's below a ` +
    `corner out to a step of ${down(least("hand_rule_below_to"))} or more, and the mirror image's above it out to ` +
    `${down(least("mirror_above_to"))} or more.`,
  when: "A free walker 0.001 from its corner along colour's axis, in the state above or below its level, moving up or down the " +
    "axis; the reader starts unturned; one beat. The turn is minus the reader's σ_y, which is 1 at a quarter turn. Floating point, one program, written by " +
    "the author of the statements: no second program has made these numbers. The sides are stepped through in steps of 0.0001.",
  grounds: [{ role: "run", ref: { file: { alg: "sha-256", value: RECOUNT.digest }, at: RECOUNT.at },
      how: `node study/forward/${EXP}/recount.mjs --json; it exits 0 only if every number the Lean file states comes out` },
    own("rests_on", "kept", "the numbers that are made again")],
  wrong_if: "The program run again prints other numbers, or a second program finds another sign.",
  use: ["test", "The theorems' numbers by a second way, and the reader's whole turn at the engine's own angle."] });
const row = (name) => R.rows.find((r) => r.row === name);
const num = (x, d) => (x < 0 ? "−" : "+") + Math.abs(x).toFixed(d);
if (!(row("thirdWith").kept_term < 0 && row("thirdAgainst").kept_term > 0 && row("thirdWith").one_frames_part > 0)) throw new Error("the third rows");
if (!["fastWith", "fastAgainst", "rest"].every((n) => row(n).weak_read === row(n).weak_kept)) throw new Error("the fast rows and the rest row");
statement("rows", { kind: "fact", what: "model", about: `study/forward/${EXP}/recount.mjs, the neutrino rule's five rows`,
  says: `On the neutrino rule's five rows the term is ${num(row("fastWith").kept_term, 3)} and ${num(row("fastAgainst").kept_term, 3)} ` +
    `on the fast pair, ${num(row("thirdWith").kept_term, 2)} and ${num(row("thirdAgainst").kept_term, 3)} on the third pair, and ` +
    `${num(row("rest").kept_term, 0)} on the rest row. On the fast pair and the rest row it gives the weak read that one frame's ` +
    "middle part gives. On the third pair it gives the other: the member with the kept read is the one at −π/4 on the middle " +
    "axis, where one frame's part has the one at +π/4.",
  when: "The rows are the momenta of NuWeakRead.kRow, and the weak read is the library's form with the term in the place of one " +
    "frame's part. Floating point, the same program. HOP-READ-1, a registered run on the kernel with a reader turned at every hop " +
    "and kept across the beat, found that the walk takes more from the third pair's member at −π/4 " +
    "(conformance/unify/HOP_READ1_RESULTS.md). Its read is on a plane across the middle axis and not about colour's axis, so the " +
    "two are not one measurement.",
  grounds: [{ role: "run", ref: { file: { alg: "sha-256", value: RECOUNT.digest }, at: RECOUNT.at },
      how: `node study/forward/${EXP}/recount.mjs --json, its rows` },
    own("rests_on", "kept", "the term")],
  wrong_if: "The program run again prints other numbers, or a second program finds another sign on a row.",
  use: ["limit", "The reader that reads the hand names the other member of the neutrino rule's third pair than one frame's part does."] });

// ---- what is owed
statement("side_owed", { kind: "question",
  about: "the light states beside the corners on the walk with its read and its meetings on",
  says: "What leaves the family's side of each corner light and clears the side where the kept reader gives its mirror image?",
  when: "The reader gives the hand rule's bit on one side of a corner and the mirror image's on the other (words.read.sixteen), so " +
    "the free walk with its reader holds both. A field that pairs states and keeps every charge is the construction on record " +
    "that clears a set of sixteen on a lattice (N. Craig, arXiv:2612.33953). Issue 559 of CIRISAI/CIRISHolon holds what has " +
    "been tried of such a field on the walk. The beat's other 28 nodes are part of the same question.",
  grounds: [own("rests_on", "sixteen", "the two sides of a corner")],
  wrong_if: "A record holds which states beside the corners stay light on the walk with its read and its meetings on.",
  decided_by: "The walk with travel, read and a pairing on, its form fixed before it is run: the light states are the sixteen of " +
    "one side, each once, and nothing else.",
  use: ["limit", "Until then the engine's reader is shown to tell a family from its mirror image, and not to leave one of them."] });
statement("turn_owed", { kind: "question",
  about: "the kernel's reader beside a corner, at its own angle",
  says: "Does the kernel's own reader, at its angle of π/60 and over many beats, keep beside every corner the sign that first " +
    "order gives?",
  when: "First order is proved up to one step (words.read.one_read), and a recount of one beat in floating point has the sign in " +
    `${R.signs_of_first_order_at_pi_60} cases (words.read.recount). No read on the kernel is on record.`,
  grounds: [own("rests_on", "kept", "first order"), own("rests_on", "recount", "one beat, made again in floating point")],
  wrong_if: "A record holds the kernel's reader's own record for a walker beside each of the eight corners.",
  decided_by: "A registered read on the kernel of the reader's record for a walker beside each of the eight corners.",
  use: ["limit", "The theorems are first order in the read's angle; the engine's angle is π/60."] });

// ---- the goal, scored
put({ spec: "ciris/study/0", type: "comparison", id: `${EXP}.checked.vs.goal`, author: AUTHOR,
  statement: { record: `${EXP}.checked` }, stake: place(ASKED, GOALFILE, "wrong_if and decided_by"),
  clause: "wrong_if, on the sixteen statements that decided_by names",
  expected: "Lean checks the file whole with no sorry and the three standard axioms, and none of the named statements is changed " +
    "to be proved.",
  chance: { missing: "the goal gives none" }, sealed: "before",
  sealed_by: [place(STATED, LEAN, `the statements, each proof open, ${when(STATED)}; an ancestor of the proofs' commit`),
    place(ASKED, GOALFILE, `the goal, ${when(ASKED)}; an ancestor of the proofs' commit`),
    place(COMMIT, LEAN, `the proofs, on record ${FOUND}`)],
  runs: { planned: 1, finished: 1 }, state: "scored", match: "met" });

// ---- what they are to older statements
link("kept", "supports", "words.hands.derived", "Two ways to one list of hands. The hands come from the determinant of the " +
  "beat's rates at a corner. The sign of the rate at which the kept reader's term leaves the corner along colour's axis is the " +
  "same list.");
link("sixteen", "qualifies", "words.hands.read_owed", "The engine's reader, at first order and on the free walk, gives the hand " +
  "of the corner on one side of it, the mirror image on the other, and +1 for every word only at the corner itself. The " +
  "interacting walk's own read, which that question asks for, is not made.");
link("sixteen", "qualifies", "paper.clean.thm.4_13", "The paper's rule is the read at the corner momenta, where the kept reader's " +
  "term is zero. Beside the corner the kept reader gives the hand rule or its mirror image.");
link("sixteen", "qualifies", "paper.clean.id.3_4", "Read just below their corners by the engine's reader, the sixteen with the " +
  "corners' hands are a generation. Read just above they are its mirror image.");
link("once_a_frame", "qualifies", `${EXP}.kept`, "The hand is read only by a reader turned at every hop. Turned once a frame the " +
  "same reader reads the beat's sign.");
link("recount", "supports", `${EXP}.kept`, "The same numbers by a second way, floating point from the fifteen hops.");
link("rows", "related", "paper.clean.comp.c_2", "The computation reads which member of the third pair the walk takes. The kept " +
  "reader's term has the sign of the member at −π/4 on that pair, where one frame's part has the one at +π/4.");
link("sixteen", "led_to", `${EXP}.side_owed`, "The reader tells a family from its mirror image and leaves both on the walk.");
link("kept", "led_to", `${EXP}.turn_owed`, "The theorems are first order in the read's angle.");
link("side_owed", "tests", "paper.clean.id.3_4", "Sixteen is a generation only if the side that reads as its mirror image is not " +
  "light as well.");
link("turn_owed", "tests", `${EXP}.kept`, "Whether the engine's reader at its own angle keeps first order's signs.");
// A credit to work outside the repository. Its text was read: the letter, and section 8B of its supplement.
link("sixteen", "credits", { file: { alg: "sha-256", value: "fd02d6b27c15eb4bb55ff1d2f86a8395eeee17a561dfbe20f6fe49c813793c6d" },
  at: "N. Craig, Hamiltonian Formulation of Chiral Lattice Gauge Theories, arXiv:2612.33953 (21 December 2026): its source file chiral-gauge.tex" },
  "A convergent finding, credited to N. Craig. His lattice holds a family of left-handed states with its right-handed mirror " +
  "image, clears the mirror image with a field that pairs sixteen states and keeps every charge, and tells the theory from its " +
  "reflection by the third of a turn about the cube's body diagonal. On the walk that third of a turn is the step from one " +
  "frame to the next and the diagonal is the read's own axis: the reader turned about it at every hop gives a family on one " +
  "side of each corner and its mirror image on the other. The walk has no proof that the mirror side or its other 28 nodes are " +
  "cleared. Read on 2026-12-29: the letter, and section 8B of its supplement.", "craig_2612_33953");

const dir = path.join(HERE, "records");
const mine = new Set(records.map((r) => `${r.id}.json`));
for (const f of fs.readdirSync(dir)) if (f.endsWith(".json") && !isGoal(f) && !mine.has(f)) fs.rmSync(path.join(dir, f));
for (const r of records) if (isGoal(`${r.id}.json`)) throw new Error(`${r.id} is a name of the goal's`);
for (const r of records) fs.writeFileSync(path.join(dir, `${r.id}.json`), JSON.stringify(r, null, 1) + "\n");
const count = (t) => records.filter((r) => r.type === t).length;
console.log(`${count("statement")} statements, ${count("use")} uses, ${count("link")} links, ${count("comparison")} comparison, on ${COMMIT.slice(0, 12)}; ` +
  `the goal's files as at ${ASKED.slice(0, 12)}`);
