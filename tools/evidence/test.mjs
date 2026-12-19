// Tests of tools/evidence/chains.mjs on a small fixture: a fake Study (format marker, a field store,
// a disputed list) and a fake CIRISHolon tree, written to a temporary folder.
// Run: node tools/evidence/test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { build, renderText, renderHtml, keyWords } from "./chains.mjs";

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const root = fs.mkdtempSync(path.join(os.tmpdir(), "evidence-fixture-"));
const study = path.join(root, "study"), field = path.join(study, "fields", "f", "x"), tree = path.join(root, "tree");
const w = (p, text) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); return sha(text); };

w(path.join(study, "format", "study.schema.json"), "{}");
const files = [];
// the tree: four reports, plans, one report the store never read
const exps = {
  a: { report: "c/A_RESULTS.md", plan: "c/A_STAKE.md" },   // the strong one
  b: { report: "c/B_RESULTS.md", plan: "c/B_STAKE.md" },   // its report will go missing
  c: { report: "c/C_RESULTS.md", plan: "c/C_STAKE.md" },   // its plan will change
  d: { report: "c/D_RESULTS.md", plan: "c/D_STAKE.md" },   // disputed
  e: { report: "c/E_RESULTS.md", plan: "c/E_STAKE.md" },   // agrees with a, nothing else
};
for (const [k, e] of Object.entries(exps)) {
  e.reportDigest = w(path.join(tree, e.report), `report ${k}\nline two says 1.5\n`);
  e.planDigest = w(path.join(tree, e.plan), `plan ${k}\n`);
  files.push({ at: e.plan, commit: "f".repeat(40), digest: "sha-256:" + e.planDigest, kind: "plan", repo: "R/T" });
  files.push({ at: e.report, commit: "f".repeat(40), digest: "sha-256:" + e.reportDigest, kind: "report", repo: "R/T" });
  const ex = { spec: "ciris/study-experiment/0", id: `exp.${k}`, report: e.report, report_sha256: e.reportDigest, read_at: "f".repeat(40),
    expected: [{ plan: e.plan, sha256: e.planDigest, before_the_report: true }], rerun: { missing: "it has not been run again here" } };
  const text = JSON.stringify(ex);
  e.expDigest = w(path.join(field, "store", "experiments", `exp.${k}.json`), text);
  files.push({ path: `experiments/exp.${k}.json`, digest: "sha-256:" + e.expDigest, kind: "experiment" });
}
w(path.join(tree, "c/NEW_RESULTS.md"), "a report nobody harvested\n");

const recs = [];
const statement = (k, says, extra = {}) => recs.push({
  spec: "ciris/study/0", type: "statement", id: `exp.${k}.s1`, author: "t", held: "reported", kind: "fact", strength: "measured",
  found: "2026-12-01", harvested: "2026-12-17", says, about: { what: "model", name: "x" }, when: "fixture",
  grounds: [{ role: "run", ref: { file: { alg: "sha-256", value: exps[k].expDigest } } },
    { role: "source", ref: { place: { repo: "R/T", commit: "f".repeat(40), path: exps[k].report, at: "line 2" } } }], ...extra });
statement("a", "A holds.");
statement("b", "B holds.");
statement("c", "C holds.");
statement("d", "D holds.");
statement("e", "E holds.", { kind: "conclusion", strength: "open" });
const comparison = (k, match, sealed = "before") => recs.push({ spec: "ciris/study/0", type: "comparison", id: `exp.${k}.s1.vs.r`, author: "t",
  statement: { record: `exp.${k}.s1` }, stake: { file: { alg: "sha-256", value: exps[k].planDigest }, at: exps[k].plan }, clause: `rule ${k}`, expected: `${k} as staked.`,
  chance: { missing: "none" }, sealed, sealed_by: [], runs: { planned: 1, finished: 1 }, state: "scored", match, effect: "found", verdict: "x" });
comparison("a", "met"); comparison("b", "met"); comparison("c", "met"); comparison("d", "met"); comparison("e", "missed");
recs.push({ spec: "ciris/study/0", type: "link", id: "l1", author: "t", from: { record: "exp.e.s1" }, relation: "supports", to: { record: "exp.a.s1" }, because: "E agrees with A." });
recs.push({ spec: "ciris/study/0", type: "link", id: "l2", author: "t", from: { record: "exp.e.s1" }, relation: "corrects", to: { record: "exp.c.s1" }, because: "E puts C right." });
for (const k of Object.keys(exps)) recs.push({ spec: "ciris/study/0", type: "use", id: `u.${k}`, author: "t", statement: { record: `exp.${k}.s1` },
  task: `R GANTT.md T1: do the thing.`, method: { missing: "none" }, role: k === "a" ? "background" : "premise", why: "it bears" });
for (const r of recs) w(path.join(field, "store", "records", r.id + ".json"), JSON.stringify(r));
w(path.join(field, "store", "files.jsonl"), files.map((f) => JSON.stringify(f)).join("\n") + "\n");
w(path.join(field, "store", "rows.jsonl"), "");
w(path.join(field, "store", "waiting.jsonl"), "");
w(path.join(field, "traced.tsv"), "experiment\tline\tnumber\thow\treach\tfile\tat\tas\tplaces\tchance\tshares\nexp.a\t2\t1.5\tsame\tnamed\tc/a.txt\tline 1\t1.5\t1\t0.0\t\nexp.d\t2\t1.5\tnot found\t\t\t\t\t\t\t\n");
w(path.join(field, "questions.json"), JSON.stringify({ questions: { T1: { words: "do the thing", group: "M1", needs: [] }, T2: { words: "the other thing", group: "M1", needs: ["T1"] } }, groups: { M1: { adds: ["T1", "T2"], words: "the first" } } }));
w(path.join(field, "source.json"), JSON.stringify({ report: ["_RESULTS\\.md$"], leave: [] }));
w(path.join(study, "runs", "disputed.tsv"), "source\ttie\tfirst_made_as\tobjection\nexp.d\texp.d | exp.d.s1 | rule d\t{\"match\": \"met\"}\tthe result does not show it\n");
const config = { task_pattern: "GANTT\\.md ([A-Z]\\d+):", questions: "questions.json", focus: { group: "M1", words: "the first" },
  disputed: [{ record: "comparison", path: "runs/disputed.tsv", tie: ["experiment", "statement", "clause"] }], luck: 0.05 };

// then: B's report goes missing, C's plan changes
fs.rmSync(path.join(tree, exps.b.report));
fs.writeFileSync(path.join(tree, exps.c.plan), "plan c, amended later\n");
const m = build({ store: field, tree, config });
const ch = m.chains;

test("a resolved chain: grounds match, numbers in a kept file, agreed by another experiment, met sealed before", () => {
  const a = ch["exp.a.s1"];
  assert.deepEqual(a.grounds.map((g) => g.state), ["match", "match"]);
  assert.ok(a.evidence.every((e) => e.state === "match"));
  assert.equal(a.keys.digestsMatch, true);
  assert.equal(a.keys.numbersKept, true);
  assert.equal(a.keys.agreedByOther, true);
  assert.equal(a.keys.metBefore, true);
  assert.equal(a.experiment, "exp.a");
  assert.match(a.stands, /^stands/);
});

test("a missing evidence file is flagged", () => {
  const b = ch["exp.b.s1"];
  assert.equal(b.grounds.find((g) => g.role === "source").state, "missing");
  assert.equal(b.keys.digestsMatch, false);
  assert.ok(b.against.some((x) => /missing/.test(x)));
});

test("a changed evidence file is a digest mismatch and is flagged", () => {
  const c = ch["exp.c.s1"];
  const plan = c.evidence.find((e) => e.path === exps.c.plan);
  assert.equal(plan.state, "changed");
  assert.equal(c.keys.digestsMatch, false);
  assert.ok(c.against.some((x) => x.includes("differs in the tree today")));
  assert.equal(m.counts.fileCheck.changed, 1);
  assert.equal(m.counts.fileCheck.missing, 1);
});

test("a corrects link speaks against the statement it points at, beside it", () => {
  const c = ch["exp.c.s1"];
  assert.equal(c.keys.notCorrected, false);
  assert.ok(c.against.some((x) => x.startsWith("exp.e.s1 corrects this")));
  assert.equal(ch["exp.e.s1"].keys.notCorrected, true);
});

test("a disputed comparison waits for a person and is shown", () => {
  const d = ch["exp.d.s1"];
  assert.equal(d.keys.notWaiting, false);
  assert.equal(d.disputed.length, 1);
  assert.match(keyWords(d), /WAITS for a person/);
  assert.ok(renderHtml(m).includes("Objection: the result does not show it"));
});

test("a harvested statement is never shown as a prediction, and met is shown as at most", () => {
  for (const c of Object.values(ch)) assert.match(c.timing, /^harvested 2026-12-17, after the result of 2026-12-01: not a prediction$/);
  const text = renderText(m, { all: true });
  assert.doesNotMatch(text.replace(/not a prediction|none is a prediction/g, ""), /prediction/i);
  assert.match(text, /met 4 at most/);
  assert.match(renderText(m, { task: "T1" }), /Result: met \(at most\)/);
});

test("the ordering rule, task by task", () => {
  const t1 = m.sections[0].tasks.find((t) => t.id === "T1");
  // a: nothing waiting, not corrected, measured, met before, agreed, numbers kept, digests match (tie background)
  // b: met before, no agreement; c: corrected; d: waiting; e: open
  assert.deepEqual(t1.chains.map((x) => x.chain.id), ["exp.a.s1", "exp.b.s1", "exp.e.s1", "exp.c.s1", "exp.d.s1"]);
  assert.match(m.orderText, /lexicographically/);
  const t2 = m.sections[0].tasks.find((t) => t.id === "T2");
  assert.equal(t2.chains.length, 0);
  assert.match(renderText(m, {}), /Nothing tied to it on record\./);
  assert.equal(t1.rules.missed, 1);
  assert.equal(t1.rules.met, 4);
});

test("a report the store never read is listed as not harvested yet, with no chain", () => {
  assert.deepEqual(m.notHarvested.map((x) => x.path), ["c/NEW_RESULTS.md"]);
  assert.ok(!Object.values(ch).some((c) => c.report && c.report.startsWith("c/NEW_RESULTS.md")));
});

test("the page makes no external request", () => {
  const html = renderHtml(m);
  assert.doesNotMatch(html, /(src|href)=["']?(https?:)?\/\//i);
  assert.doesNotMatch(html, /@import|url\(/i);
});

process.on("exit", () => fs.rmSync(root, { recursive: true, force: true }));
