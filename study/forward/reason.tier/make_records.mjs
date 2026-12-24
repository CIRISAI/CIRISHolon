// Writes this experiment's ciris/study/0 records from the list below: the goal, the theory, what the build stands
// on, its choices, and the numbers nobody has read (each a question with its bar), and one use for each task a
// record serves. Run from the repository root: node study/forward/reason.tier/make_records.mjs <commit> <ratchet commit>
// The commit is the one whose text the records quote; every ground is a place at it.
import fs from "node:fs";
import path from "node:path";
const [commit, ratchet] = process.argv.slice(2);
if (!/^[0-9a-f]{40}$/.test(commit || "") || !/^[0-9a-f]{40}$/.test(ratchet || "")) { console.error("usage: make_records.mjs <commit, 40 hex> <ratchet commit, 40 hex>"); process.exit(2); }
const dir = path.join(path.dirname(new URL(import.meta.url).pathname), "records");
const X = "reason.tier", AUTHOR = "CIRISHolon forward study, Claude Fable 5.2", FOUND = "2026-12-24";
const BRIEF = "engine/kernel/briefs/REASON.md";
const here = (p, at) => ({ place: { repo: "CIRISAI/CIRISHolon", commit, path: p, at } });
const there = (p, at) => ({ place: { repo: "CIRISAI/RATCHET", commit: ratchet, path: p, at } });
const WHEN = `The build brief ${BRIEF} at ${commit.slice(0, 8)}: build mode, no stake, nothing frozen. No number of GoldWorm v6's states has been read by this work.`;
// [id, kind, what, name, says, grounds [[role, ref, how]], tasks, strength?, wrong_if?]
const L = [
  ["goal.democratize", "definition", "method", "the goal of the reasoning tier build",
    "The goal is to democratize access to intelligence: a reasoning process small enough to run in the kernel in a browser, checkable by anyone by its closure, its cost and its window.",
    [["source", here("study/forward/reason.tier/plan/GANTT.md", "the head"), "the research lead's word of 2026-12-23, quoted in the plan"]], ["R1", "R3", "R5", "R6", "R14", "R15", "R18", "R19"]],
  ["theory.tier", "definition", "model", "reasoning as a tier",
    "Reasoning is a tier like the fluid element: a closed view of the tier below that its consumer carries. No tier of biology stands between; a language model uses it directly, and its carrier is found as water's was.",
    [["source", here(BRIEF, "the head and part 1"), "the research lead's word of 2026-12-23, quoted in the brief"], ["mentions", here("TIERS.md", "section 0"), "what a tier is"], ["proof", here("lean/CIRISHolon/Tier.lean", "Tier, stack"), "the commuting square and the stacking condition"]],
    ["R3", "R5", "R6", "R11", "R12", "R14"]],
  ["basis.beat", "proof", "model", "the walk's beat",
    "A frame is five steps and three frames with the directions turned one place make a beat: fifteen steps.",
    [["proof", here("lean/CIRISHolon/StraightLine.lean", "step2_three_frames_one_beat"), "the spine's step 2"], ["source", here("CLAUDE.md", "The straight line, step 2"), "the line as the record states it"]], ["R1", "R3", "R13", "R16"], "proved"],
  ["basis.fluid", "fact", "world", "the fluid element, water's carrier",
    "Water's carrier is the staggered chart, density in the cells and momentum on the faces: closure defect 0.180 +- 0.058 against the cell chart's 0.31, with a window (0.0033, 0.039) of one decade.",
    [["source", here("TIERS.md", "section 1, the fluid element's row"), "the record's numbers"]], ["R11", "R12"], "measured"],
  ["basis.price_not_cost", "lesson", "method", "a price is not a cost",
    "On a language model a price and a realised cost part in both directions (rank correlation 0.14 to 0.61 by layer), so a carried reading is realised by removal.",
    [["source", here("LESSONS.md", "rule 18"), "the lesson as recorded"]], ["R5", "R12"]],
  ["basis.fold", "fact", "model", "GoldWorm v6's ring and place-in-word clusters",
    "On GoldWorm v6 the widest plane of the state at stages 2 to 10 is a ring that follows position (rank match 1.00 at stages 2 to 4), and at stages 11 to 13 the state gathers by place in the word; the state uses 11 to 58 effective directions of 192. One model, eight stories, looked at and not predicted.",
    [["source", here("conformance/reasoning/FOLD_THEORY.md", "the head"), "the exploratory record"]], ["R11", "R13"], "measured"],
  ["basis.counter", "fact", "model", "the cheapest closed view of reasoning chains is a counter",
    "On reasoning chains a counter is the cheapest closed view and scores 1.000 on parent-to-child links; the search was void. A closed chart that is only a count is not the carrier.",
    [["source", here("conformance/reasoning/REASON_SEARCH0_RESULTS.md", "the finding"), "the record"]], ["R6", "R11"], "measured"],
  ["basis.lane", "fact", "instrument", "the kernel's GoldWorm lane",
    "The kernel runs GoldWorm's traced forward bit for bit with RATCHET's engine on five hosts; the certificate is of equality, not quality.",
    [["source", here("engine/kernel/GOLDWORM_LANE_LOG.md", "GW1, GW4"), "the lane's log"]], ["R5"], "measured"],
  ["basis.cal1", "fact", "model", "GoldWorm v6's recorded score",
    "GoldWorm v6 dense, 53 tensors in 11,231,288 bytes, scores 1.007349040 bits a character on CAL-1's protocol; the bar is 1e-3.",
    [["source", there("experiments/kindscope/vendor/goldworm-v6/upstream/eval_results.json", "the score"), "RATCHET's vendored record, read only"]], ["R5", "R10"], "measured"],
  ["basis.origin", "fact", "instrument", "RATCHET's training script",
    "RATCHET's ORIGIN-1 script trains GoldWorm's architecture from an initialisation on one processor thread: 1,500 steps of 16 windows of 128 bytes, with the exact reverse pass of its own engine.",
    [["source", there("experiments/kindscope/origin_train.py", "the head and RECIPE"), "read only; never run from RATCHET's tree"]], ["R15", "R16"], "measured"],
  ["basis.build_mode", "definition", "method", "how a build runs",
    "A capability is built from a brief: a referee in Rust, pins, a hand-written kernel equal to it after every call, a gate, a planted fault for every test; a first measurement keeps its bar, written before the run.",
    [["source", here("BUILD_MODE.md", "sections 2 to 4"), "the research lead's ruling of 2026-12-23"]], ["R1", "R2", "R3", "R4", "R9"]],
  ["basis.water_module", "fact", "instrument", "the water cube's kernel module",
    "The water cube runs kernel_s5t.wasm, assembled by build_s5t.sh from six hand-written fragments; the beat's price fragment c0_beat2.wat is in kernel.wasm and is not one of the six.",
    [["source", here("engine/kernel/build_s5t.sh", "the head"), "the build script"], ["source", here("docs/water-cube/cube-engine.js", "the module it loads"), "the page"]], ["R3", "R4"], "measured"],
  ["basis.keybeat", "fact", "record", "KEY-BEAT-1 draft 5",
    "The reads of a key's spectrum, their nulls, floors and plants, and the sheet a blind second author works from, stand on the branch forward/key-beat1 at 4ebff411 as draft 5, never frozen: bars z_S 5.3096 over 182,016 tests; cost 9.35e13 multiply-adds against a cap of 1.0e14.",
    [["source", here(BRIEF, "the head and part 2"), "the branch is named in the brief; its text is not on this branch"]], ["R6", "R7", "R8", "R13"], "measured"],
  ["lit.three_phase", "fact", "model", "the Three-Phase Transformer",
    "Abu Ayyash, arXiv 2604.14430: the stream in three groups, each turned in place by a learned angle plus i 2 pi / 3. At 123M parameters, seed 42, perplexity 16.06 against 17.31 for 1,536 more parameters; over three seeds three groups 16.1723 +- 0.0954 and one group 16.0945 +- 0.0800. Its groups never change places, and it says the weight-sharing lever is not present in its architecture.",
    [["source", here(BRIEF, "part 2 and part 2.1"), "the paper read whole on 2026-12-23; quoted in the brief"]], ["R13", "R16", "R17", "R20"], "measured"],
  ["lit.platos_key", "fact", "model", "Plato's Key",
    "Cheng, Liu, Yau and Re (Hazy Research, November 2026): one rotation and one scale carry one model's state to another's on 12 models; median transfer 41% against 55% for the model's own state; a chain of two keys keeps 99% of the direct one.",
    [["source", here(BRIEF, "part 2, the literature on thirds"), "from the published summaries; the post itself is read before it is credited"]], ["R6", "R13", "R20"], "measured"],
  ["choice.process", "choice", "instrument", "the process is the beat's",
    "The chart is three groups of g numbers; a frame is five affine maps, the same five in every frame; at a frame's close the groups turn one place; three frames are a beat. The law at step 5 f + i is the i-th map conjugated by f turns: five maps, not fifteen.",
    [["source", here(BRIEF, "part 3, choice 1; part 4.2, R4"), "the brief"], ["run", here("engine/crates/holon-kernel-ref/tests/kernel_rsn_ref.rs", "t4_beat_in_whole_numbers, t4_beat_is_fifteen_turned_maps"), "the referee's tests, 6 of 6"]], ["R1", "R3", "R4", "R7", "R13"]],
  ["choice.reference", "choice", "instrument", "the model is the reference and is not equalled",
    "GoldWorm v6 runs in Rust off the kernel and is accepted on its score, not on its bits: the research lead's word, 'not to the bit, existing LLMs are bad at what they do, theoretically a kernel driven process would be good at it, so deltas are expected'.",
    [["source", here(BRIEF, "part 1 and part 3, choice 2"), "the brief"]], ["R5", "R14"]],
  ["choice.module", "choice", "instrument", "the module is the water cube's",
    "kernel_rsn.wasm is every fragment of kernel_s5t.wasm unchanged with one memory fragment and one fragment more; the water cube's own gate reads green on it.",
    [["source", here(BRIEF, "part 3, choice 5a; part 5, T4a"), "the brief"]], ["R3", "R4"]],
  ["choice.twice", "choice", "method", "the reader is written twice",
    "The fits and reads are in f64 in Node from one sheet, written by two authors who do not speak, and gated on equal bits.",
    [["source", here(BRIEF, "part 3, choice 10; part 5, T7"), "the brief"]], ["R6", "R7", "R8", "R9"]],
  ["owed.m1", "question", "model", "M1: is a named chart closed",
    "Is the defect of a named chart under its fitted rate below the least defect of 200 random charts of its size at its stage, on the published weights and not on the control?",
    [["source", here(BRIEF, "part 6, M1"), "the bar, written before any run"]], ["R11"], "open", "no named chart is closed: the carrier is not linear at k <= 32 in this model"],
  ["owed.m1a", "question", "model", "M1a: is the carrier the written byte",
    "Does the chart carry what the text does not: at 16 bytes of history, is the defect from the chart and the bytes under the defect from the bytes alone by more than the spread over 200 random charts?",
    [["source", here(BRIEF, "part 6, M1a"), "the bar, written before any run; the research lead's word 'add that line beside M1'"]], ["R6", "R11"], "open", "the bytes do as well: the carrier is the read, and the fifteen is read over depth"],
  ["owed.m2", "question", "model", "M2: is the chart carried",
    "Does removing the chart at its stage raise the model's bits a character over the largest rise of 200 random charts of its size and share of variance?",
    [["source", here(BRIEF, "part 6, M2"), "the bar"]], ["R12"], "open", "closed and not carried: an organised sector"],
  ["owed.m3", "question", "model", "M3: the window",
    "Does the set of closed and carried charts hold over a factor of 3 or more in the budget?",
    [["source", here(BRIEF, "part 6, M3"), "the bar"]], ["R12"], "open", "narrower: the carrier is level-relative and no tier is registered"],
  ["owed.m4", "question", "model", "M4 and M4a: the beat",
    "Does the key have the beat's period at draft 5's bars, and is the turned law (five maps and the turn) the chart's law against free maps at periods 1, 5 and 15 and against one group?",
    [["source", here(BRIEF, "part 6, M4 and M4a"), "the bars"]], ["R13"], "open", "the period-1 law is built and the beat is not this model's law at this chart"],
  ["owed.m6", "question", "instrument", "M6: the delta",
    "Alone, is the kernel process under a byte-pair table's bits a character, and what is its difference from the model's own, alone and framed every 255, 15, 5 and 1 bytes?",
    [["source", here(BRIEF, "part 6, M6"), "the bar; no bar on the difference from the model"]], ["R14", "R18"], "open", "over the byte-pair table alone: the chart does not carry the text by itself"],
  ["owed.f2", "question", "model", "F2: fresh weights on the beat",
    "On five seeds, is the beat's arm under the plain 15-write arm by more than twice the standard error of the paired differences, at a third of its write weights, and is the beat the law on its weights?",
    [["source", here(BRIEF, "part 6.1"), "the bar"]], ["R16", "R17"], "open", "the beat's shape costs the model more than it saves at this size"],
  ["study.valid_text", "question", "record", "study item: TinyStories-valid",
    "Is TinyStories-valid.txt, 19,447,282 bytes, reachable from this machine by the digest the record holds?",
    [["source", here("study/forward/reason.tier/plan/GANTT.md", "R5"), "the plan"]], ["R5", "R10"], "open"],
  ["study.t6_bound", "question", "method", "study item: the bound of T6",
    "What bound, derived from the noise and the count of pairs, holds the fitted tables to the planted ones in test T6?",
    [["source", here("study/forward/reason.tier/plan/GANTT.md", "R6"), "the plan"]], ["R6", "R9"], "open"],
  ["study.cuts", "question", "model", "study item: how a trained chart is cut in three groups",
    "Which three ways of cutting a chart in three equal groups does the fit's spread order, so that M4a reads the turn on a cut named before the run?",
    [["source", here("study/forward/reason.tier/plan/GANTT.md", "R13"), "the plan"]], ["R6", "R13"], "open"],
  ["study.origin_range", "question", "record", "study item: ORIGIN-1's base range and one run's cost",
    "What range of bits a character did ORIGIN-1's own base models reach at step 1,500, and what does one run cost on four cores?",
    [["source", here("study/forward/reason.tier/plan/GANTT.md", "R15"), "the plan"]], ["R15"], "open"],
  ["study.reverse_pass", "question", "instrument", "study item: the reverse pass of a shared write through a turn",
    "Is the reverse pass of five writes shared across three frames, with the groups turned between frames, equal to differences of the forward within a derived bound?",
    [["source", here("study/forward/reason.tier/plan/GANTT.md", "R16"), "the plan"]], ["R16"], "open"],
];
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
let n = 0;
const put = (r) => { fs.writeFileSync(path.join(dir, r.id + ".json"), JSON.stringify(r, null, 1) + "\n"); n++; };
for (const [id, kind, what, name, says, grounds, tasks, strength, wrongIf] of L) {
  const rid = `${X}.${id}`;
  const r = { spec: "ciris/study/0", type: "statement", id: rid, author: AUTHOR, held: "reported", kind, field: what === "method" ? "method" : "nature", found: FOUND, says, about: { what, name }, when: WHEN };
  if (strength) r.strength = strength;
  r.grounds = grounds.map(([role, ref, how]) => ({ role, ref, how }));
  if (wrongIf) r.wrong_if = wrongIf;
  if (kind === "lesson") r.lesson = { spot: "a carried reading on a language model taken from a price", fix: "realise it by removal and read the consumer's cost", refuses: { missing: "no code refuses it yet" } };
  put(r);
  for (const t of tasks) put({ spec: "ciris/study/0", type: "use", id: `${rid}.use.${t.toLowerCase()}`, author: AUTHOR, statement: { record: rid }, task: t, method: { missing: "no signed method yet" }, role: kind === "question" ? "test" : kind === "lesson" ? "lesson" : "premise", why: `${name}: what ${t} stands on or is asked, by the brief and the plan.` });
}
console.log(`${n} records in ${dir}`);
