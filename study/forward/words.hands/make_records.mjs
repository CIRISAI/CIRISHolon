#!/usr/bin/env node
// The Study statements of the corners' hands: what lean/CIRISHolon/CornerHands.lean proves of the sixteen words when
// each corner has the hand that the beat gives it, beside the paper's theorems on one hand for all. Code only. The
// numbers that the words take from a theorem are looked for in that theorem, and one that is not there stops the run.
//
// usage: node study/forward/words.hands/make_records.mjs [--commit SHA] [--store DIR]
//   --commit SHA  the commit the grounds name (default: HEAD); it must hold the Lean file's bytes
//   --store DIR   the harvested store (default: $STUDY_STORE, else store_default of tools/evidence/config.json)
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), FWD = path.dirname(HERE);
const ROOT = path.resolve(HERE, "../../..");
const EXP = "words.hands", REPO = "CIRISAI/CIRISHolon", AUTHOR = "CIRISHolon forward study, Claude", TASK = "A12";
const LEAN = "lean/CIRISHolon/CornerHands.lean";
const opt = (k) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? undefined : process.argv[i + 1]; };
const git = (...a) => execFileSync("git", ["-C", ROOT, ...a], { stdio: ["ignore", "pipe", "ignore"] });
const COMMIT = git("rev-parse", `${opt("commit") ?? "HEAD"}^{commit}`).toString().trim();
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/evidence/config.json"), "utf8"));
const STORE = path.resolve(ROOT, opt("store") ?? process.env.STUDY_STORE ?? CFG.store_default);

const bytes = fs.readFileSync(path.join(ROOT, LEAN));
if (!git("show", `${COMMIT}:${LEAN}`).equals(bytes)) throw new Error(`${COMMIT.slice(0, 12)} holds another ${LEAN}`);
const FOUND = git("log", "-1", "--format=%cI", COMMIT, "--", LEAN).toString().trim();
const lean = bytes.toString("utf8");
if (/\bsorry\b|native_decide/.test(lean)) throw new Error(`${LEAN} has an open proof`);

// a theorem's own statement, and the numbers its words must hold
function theorem(name, ...numbers) {
  const m = new RegExp(`^theorem ${name}\\b([\\s\\S]*?):= `, "m").exec(lean);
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
  const home = [...fs.readdirSync(FWD).filter((d) => d !== EXP).map((d) => path.join(FWD, d, "records")),
    path.join(STORE, "store/records")].map((d) => path.join(d, `${id}.json`)).find((f) => fs.existsSync(f));
  const copy = path.join(HERE, "cited", `${id}.json`);
  if (home) { fs.mkdirSync(path.dirname(copy), { recursive: true }); fs.writeFileSync(copy, fs.readFileSync(home)); }
  else if (!fs.existsSync(copy)) throw new Error(`no store holds ${id}; name the harvested one with --store`);
  return { role, ref: { record: id }, how };
}
const DIGEST = createHash("sha256").update(bytes).digest("hex");
const proof = (names) => ({ role: "proof",
  ref: { file: { alg: "sha-256", value: DIGEST }, at: `${REPO} ${COMMIT} ${LEAN}` },
  how: `${names.slice(0, -1).join(", ")} and ${names.at(-1)}, with no sorry; the axioms are propext, Classical.choice ` +
    "and Quot.sound" });
const REFUSED = "The Lean compiler refuses the file, or #print axioms names one past the standard three.";
const UNREVIEWED = "Unreviewed: no review of this statement is on record.";
function statement(name, s) {
  const id = `${EXP}.${name}`, kind = s.kind ?? "proof";
  put({ spec: "ciris/study/0", type: "statement", id, author: AUTHOR, held: "asserted", kind, field: "nature", found: FOUND,
    says: s.says, about: { what: "model", name: s.about }, when: `${s.when} ${UNREVIEWED}`,
    strength: kind === "proof" ? "proved" : "open", grounds: s.grounds, wrong_if: s.wrong_if ?? REFUSED,
    ...(s.decided_by && { decided_by: s.decided_by }), native: { id: s.native, label: "CIRISHolon.CornerHands" } });
  put({ spec: "ciris/study/0", type: "use", id: `${EXP}.use.a12.${name}`, author: AUTHOR, statement: { record: id },
    task: TASK, method: { missing: "no signed method yet" }, role: s.use[0], why: s.use[1] });
}
const link = (from, relation, to, because) => put({ spec: "ciris/study/0", type: "link",
  id: `${EXP}.${from}.${relation}.${to.replace(`${EXP}.`, "").replace(/\./g, "_")}`, author: AUTHOR,
  from: { record: `${EXP}.${from}` }, relation,
  to: to.startsWith(`${EXP}.`) ? { record: to } : cite("mentions", to).ref, because });

// ---- the statements
const HAND = "A corner's hand is the sign of the determinant of the matrix that turns a small momentum into the beat's three " +
  "parts there, over the beat's own sign.";
statement("derived", {
  about: `${LEAN} frame_leaves, beat_leaves, velocity_det, hand_is_the_beats, corners_derived, frame_det`,
  says: "Beside a corner of the zone the beat is its own sign there times a small turn, and the turn's rates have the " +
    "determinants 27, −3, −1 and 1 at the corners with no, one, two and three π. So the origin and the far corner have " +
    "hand plus and the six coloured corners hand minus. One frame alone gives a corner the sign of one axis, which is " +
    "another list.",
  when: `The walk's beat of three frames, each of five steps, at the eight corners of the zone. ${HAND} The rates are read ` +
    "at the corner itself, along any step in momentum. The theorem says nothing of the beat's other 28 nodes.",
  grounds: [proof([theorem("frame_leaves"), theorem("beat_leaves"), theorem("velocity_det", 27, "-3", "-1", 1),
    theorem("hand_is_the_beats"), theorem("corners_derived"), theorem("frame_det")]),
    cite("rests_on", "paper.clean.def.1_5", "the frame's five steps"),
    cite("rests_on", "paper.clean.def.1_7", "the beat's three frames")],
  native: "hand_is_the_beats",
  use: ["premise", "Which hand each of the sixteen's corners has on the whole beat, derived and not read from a run."] });
statement("one_setting", {
  about: `${LEAN} hand_reading, hand_reading_mirror, product_is_the_hand, written_once, paper_rule_sums, hand_rule_sums`,
  says: "With the corners' own hands exactly one of the 65,536 settings of the second weak bit makes the sixteen words a " +
    "family of the Standard Model, colours included. In it the product of a word's five signs is the hand of its corner. " +
    "The paper's rule, a product of +1 for every word, leaves two anomaly sums there: 2592 for the cube of 12 Y, and −24 " +
    "for 12 Y over the doublets.",
  when: `${HAND} A state of hand minus is written as its antiparticle. The three corner bits are the colour's and the ` +
    "fourth sign is the beat bit, as in the paper. Where all sixteen have one hand the paper's rule is the one setting, " +
    "as its theorem says: the two agree at the origin and at the far corner and part at the six coloured corners. The " +
    "theorem says which rule fits the hands, and nothing of which one the walk takes.",
  grounds: [proof([theorem("hand_reading"), theorem("hand_reading_mirror"), theorem("product_is_the_hand"),
    theorem("written_once"), theorem("rules_agree"), theorem("paper_rule_sums", 2592, "-24"), theorem("hand_rule_sums"),
    theorem("paper_rule_no_family")]),
    own("rests_on", "derived", "the hands"),
    cite("rests_on", "paper.clean.def.1_13", "a word's charges, and the paper's parity"),
    cite("rests_on", "paper.clean.thm.4_9", "the family that the settings are held to")],
  native: "hand_reading",
  use: ["premise", "The second weak bit that a state at a corner has to have, if the sixteen states are one family and " +
    "each has the hand of its corner."] });
statement("which_allow", {
  about: `${LEAN} hands_allow_iff, one_setting, beat_passes, frame_no_family, parity_no_family, hands_40`,
  says: "A list of hands for the eight corners allows a family exactly when the electric charge's own two sums vanish, the " +
    "sum of the charge and the sum of its cube, and then one setting of the second weak bit gives it. 40 of the 256 " +
    "lists of hands pass. The beat's list passes. No list of a single frame's passes, nor the parity taken for a hand.",
  when: "Over every list of hands for the eight corners, with the paper's charges. The second weak bit enters neither sum. " +
    "That the beat's list passes is a weak test, met by 40 lists in 256.",
  grounds: [proof([theorem("hands_allow_iff"), theorem("one_setting"), theorem("charge_free"), theorem("beat_passes"),
    theorem("frame_no_family"), theorem("parity_no_family"), theorem("hands_40", 256, 40)]),
    own("rests_on", "derived", "the beat's list and the frames'"),
    cite("rests_on", "paper.clean.def.1_13", "a word's charge")],
  native: "hands_allow_iff",
  use: ["limit", "How much it says that the beat's hands allow a family: 40 lists in 256 do."] });
statement("read_owed", { kind: "question",
  about: "the second weak bit that the walk's read gives a state at a coloured corner",
  says: "Does the walk's read give a word's five signs the product +1 at every corner, or the hand of the word's corner?",
  when: "The read that the library has gives +1. No function of the beat bit and the beat's value at the corner gives the " +
    "hand, so a read that takes it has to see how the beat turns beside the corner. If a word is a label that a walker " +
    "carries, and not a corner, all sixteen have one hand and the paper's rule stands as it is.",
  grounds: [own("rests_on", "one_setting", "the two rules part at the six coloured corners"),
    { ...proof([theorem("value_does_not_tell"), theorem("read_today")]), role: "source" }],
  wrong_if: "A record holds the second weak bit that the walk itself gives a state at a coloured corner.",
  decided_by: "The interacting walk's own read of a state beside a coloured corner, its form fixed before it is run.",
  native: "value_does_not_tell",
  use: ["limit", "Until then the hand rule is what the sixteen need, and not what the walk is shown to do."] });

// ---- what they are to older statements
link("derived", "supports", "conformance.unify.generations1.s2", "The run found one frame's handedness to be the sign of " +
  "one axis at the corners. The theorem proves it for each of the three frames, and derives the whole beat's, which is " +
  "another list.");
link("one_setting", "qualifies", "paper.clean.thm.4_10", "The paper counts the settings with one hand for all sixteen. " +
  "With the hand that each corner has on the beat the one setting is another.");
link("one_setting", "qualifies", "paper.clean.id.3_4", "Sixteen states at the corners are a generation by the hand rule. " +
  "By the paper's rule they are one where a word is a label and not a corner.");
link("which_allow", "qualifies", `${EXP}.one_setting`, "Of the 256 lists of hands 40 allow a family, so the beat's passing is a " +
  "weak test by itself.");
link("one_setting", "led_to", `${EXP}.read_owed`, "The hands say which rule the sixteen need, and leave open which one the " +
  "walk's read gives.");

const dir = path.join(HERE, "records");
fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) if (f.endsWith(".json")) fs.rmSync(path.join(dir, f));
for (const r of records) fs.writeFileSync(path.join(dir, `${r.id}.json`), JSON.stringify(r, null, 1) + "\n");
const count = (t) => records.filter((r) => r.type === t).length;
console.log(`${count("statement")} statements, ${count("use")} uses, ${count("link")} links, on ${COMMIT.slice(0, 12)}`);
