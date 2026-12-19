// Tests of tools/evidence/chains.mjs on a small fixture: a tiny fake registry, rows and
// evidence files written to a temporary folder. Run: node tools/evidence/test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { build, select, renderText, renderHtml, fmt } from "./chains.mjs";

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");

function reader(id, bound, extra = {}) {
  return { id, kind: "target", budget: { quantity: `the error of ${id}`, bound, unit: "relative" }, ...extra };
}

// Each holon: one certificate (or a price), evidence listed by path. Returns the root.
function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "evidence-fixture-"));
  const w = (p, text) => { fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); fs.writeFileSync(path.join(root, p), text); return sha(text); };
  const names = {};
  const file = (p, text) => { const d = w(p, text); names[d] = p; return d; };
  const tools = [file("standard/tools/holonc.py", "# stand-in\n"), file("standard/vocabulary.json", "{}\n")];
  const cut = file("standard/registry/ours.cut.json", JSON.stringify({ spec: "ciris/hsl/0", statement: "cut", id: "ours" }));
  const ev = {
    resA: file("conformance/a/A1_RESULTS.md", "result A\n"),
    stakeA: file("conformance/a/A1_STAKE.md", "stake A\n"),
    resB: file("conformance/b/B1_RESULTS.md", "result B\n"),
    resC: file("conformance/c/C1_RESULTS.md", "result C\n"),
    resD: file("conformance/d/D1_RESULTS.md", "result D\n"),
    gate: file("engine/ci-gates.sh", 'ok "the gate"\n'),
    resG1: file("conformance/g/G1_RESULTS.md", "g1\n"),
    resG2: file("conformance/g/G2_RESULTS.md", "g2\n"),
    resG3: file("conformance/g/G3_RESULTS.md", "g3\n"),
    resP: file("conformance/p/P1_RESULTS.md", "p\n"),
  };
  const claims = [];
  const decl = (id, kind, value, refs, extra = {}) => {
    const j = {
      spec: "ciris/hsl/0", id, name: `the holon ${id}`, status: "measured", standing: "rung",
      reads: [{ id: "r/x", readers: [reader("x", 0.2)], joint: { is: "single" } }],
      certificates: kind === "price" ? [] : [{ kind, for: { read: "r/x", of: "reader", reader: "x" }, bound: { value, unit: "relative" }, basis: "realised", evidence: [] }],
      ...extra,
    };
    const d = file(`standard/registry/${id}.json`, JSON.stringify(j));
    const [e, m] = (() => { const s = String(value); const k = s.includes(".") ? s.split(".")[1].length : 0; return [-k, Number(s.replace(".", ""))]; })();
    claims.push({
      dimension: "holon:claim:v1", cohort_scope: "federation", spec: "ciris/hsl/0", holon: id, read: "r/x", of: "reader", reader: "x", cut,
      kind, score: 1000000, declaration: d, evidence_refs: [d, ...[...tools, cut, ...refs].sort()],
      body: kind === "price" ? { bound: [e, m], unit: "relative", basis: "price" } : { bound: [-1, 2], unit: "relative", basis: "realised", realised: [e, m] },
    });
    return d;
  };
  decl("a.staked", "bound", "0.1", [ev.resA, ev.stakeA]);           // staked, no gate
  decl("b.missing", "bound", "0.1", [ev.resB]);                      // evidence file to be deleted
  decl("c.changed", "bound", "0.1", [ev.resC]);                      // evidence file to be edited
  decl("d.pending", "bound", "0.1", [ev.resD]);                      // the checker says pending
  decl("f.gated", "bound", "0.1", [ev.resA, ev.gate]);               // gate, not staked
  decl("g.three", "bound", "0.1", [ev.resG1, ev.resG2, ev.resG3]);   // three records, no stake, no gate
  decl("h.one", "bound", "0.1", [ev.resG1]);                         // one record
  decl("p.price", "price", "0.039", [ev.resP], { price: { for: { read: "r/x", reader: "x" }, value: 0.039, se: 0.0073, unit: "relative", reads: "carried", evidence: [] }, reads: [{ id: "r/x", readers: [reader("x", 0.02)], joint: { is: "single" } }] });
  w("standard/rows/claims.json", JSON.stringify({ says: "fixture", names, claims }, null, 1));
  w("CAMPAIGNS.md", "# Campaigns\n\n## Open\n\n### Lane\n\n- **7. A campaign.** Records: `G1_RESULTS.md`.\n\n## Closed, with their records\n\n| N | Title | Record |\n|---|---|---|\n| A-ONE-1 | The first | `conformance/a/A1_RESULTS.md` |\n| Z-1 | Unbacked | `conformance/z/Z1_RESULTS.md` |\n");
  w("GANTT.md", "| Tasks | Requires | Deliverable |\n|---|---|---|\n| B4 | — | Read A-ONE-1 again. |\n\n| M4 · x | 3 | B1–B4 |\n");
  w("papers/CLAIMS.tsv", "key\tclaim\nK1\tsee G2_RESULTS.md\n");
  const answers = {};
  for (const c of claims) answers[c.holon + ".json"] = { answer: c.holon === "d.pending" ? "pending" : "holds", waiting: c.holon === "d.pending" ? ["step: held elsewhere"] : [] };
  answers["ours.cut.json"] = { answer: "holds", waiting: [] };
  const check = { ran: true, exit: 0, summary: "registry: fixture", stale: [], refused: [], answers };
  return { root, check, ev };
}

const { root, check } = fixture();
fs.rmSync(path.join(root, "conformance/b/B1_RESULTS.md"));
fs.writeFileSync(path.join(root, "conformance/c/C1_RESULTS.md"), "result C, edited after the row\n");
const model = build(root, check);
const byHolon = Object.fromEntries(model.chains.map((c) => [c.holon, c]));

test("a resolved chain holds, and every reference hashes as cited", () => {
  const a = byHolon["a.staked"];
  assert.equal(a.holdsNow, true);
  assert.deepEqual(a.problems, []);
  assert.ok(a.evidence.every((e) => e.state === "match"));
  assert.ok(a.evidence.some((e) => e.kind === "stake" && e.path === "conformance/a/A1_STAKE.md"));
  assert.deepEqual(a.campaigns.find((k) => k.where === "closed"), { where: "closed", id: "A-ONE-1", title: "The first" });
  assert.deepEqual(a.tasks, ["B4"]);
  assert.equal(a.claim.realised, "0.1");
  assert.equal(a.claim.bound, "0.2");
});

test("a missing evidence file is flagged and the claim does not hold", () => {
  const b = byHolon["b.missing"];
  assert.equal(b.holdsNow, false);
  assert.ok(b.problems.some((p) => p.includes("evidence file missing: conformance/b/B1_RESULTS.md")));
  assert.equal(model.counts.missing, 1);
});

test("a changed evidence file is a digest mismatch and is flagged", () => {
  const c = byHolon["c.changed"];
  assert.equal(c.holdsNow, false);
  assert.ok(c.problems.some((p) => p.startsWith("evidence file changed since the row was written: conformance/c/C1_RESULTS.md")));
  assert.equal(c.evidence.find((e) => e.path === "conformance/c/C1_RESULTS.md").state, "changed");
  assert.equal(model.counts.changed, 1);
});

test("a pending claim is never shown as holding", () => {
  const d = byHolon["d.pending"];
  assert.equal(d.holdsNow, false);
  assert.ok(d.problems.some((p) => p.includes("is pending")));
  const text = renderText(model, select(model, { all: true }), { all: true });
  const block = text.split("\n").find((l) => / d\.pending: /.test(l));
  assert.match(block, /DOES NOT HOLD NOW/);
  assert.doesNotMatch(block, /HOLDS, checked now/);
  assert.ok(model.notCovered.certificateNotHolding.some((x) => x.id === "d.pending" && x.answer === "pending"));
  const html = renderHtml(model);
  const det = html.slice(html.indexOf("<strong>d.pending</strong>"), html.indexOf("</summary>", html.indexOf("<strong>d.pending</strong>")));
  assert.match(det, /does not hold now/);
});

test("the checker not running means nothing holds", () => {
  const m = build(root, { ran: false, why: "no checker", answers: {} });
  assert.equal(m.counts.holdingNow, 0);
});

test("the ordering rule: holds now, staked, CI gate, cited, record files, then id", () => {
  const order = model.chains.map((c) => c.holon);
  // holding first, by the keys; then those that do not hold
  assert.deepEqual(order, ["a.staked", "f.gated", "g.three", "h.one", "p.price", "b.missing", "c.changed", "d.pending"]);
  // g.three and h.one: neither staked nor gated; g.three is cited (G2_RESULTS.md in CLAIMS.tsv) and has more records
  assert.equal(byHolon["g.three"].keys.cited, true);
  assert.equal(byHolon["g.three"].keys.recordFiles, 3);
  assert.equal(byHolon["h.one"].keys.recordFiles, 1);
  assert.match(model.orderRule, /lexicographically/);
  assert.match(renderText(model, select(model, {}), {}), /Order\. Chains are ordered lexicographically/);
});

test("a price is read from its numbers, carried when value minus two standard errors is above the budget", () => {
  const p = byHolon["p.price"];
  assert.equal(p.claim.price.readsByNumbers, "carried");
  assert.equal(p.holdsNow, true);
});

test("filters, milestones and the separate count of closed campaigns without a row", () => {
  assert.deepEqual(select(model, { task: "B4" }).map((c) => c.holon), ["a.staked", "f.gated"]);
  assert.deepEqual(select(model, { task: "M4" }).map((c) => c.holon), ["a.staked", "f.gated"]);
  assert.deepEqual(select(model, { task: "C9" }), []);
  assert.deepEqual(select(model, { holon: "h.one" }).map((c) => c.holon), ["h.one"]);
  assert.deepEqual(model.notCovered.closedCampaignsWithoutRow.map((c) => c.id), ["Z-1"]);
});

test("the page makes no external request", () => {
  const html = renderHtml(model);
  assert.doesNotMatch(html, /(src|href)=["']?(https?:)?\/\//i);
  assert.doesNotMatch(html, /@import|url\(/i);
});

test("exact decimals", () => {
  assert.equal(fmt([-6, 294581]), "0.294581");
  assert.equal(fmt([-9, 4789342]), "0.004789342");
  assert.equal(fmt([0, 2]), "2");
  assert.equal(fmt([-4, -7]), "-0.0007");
});

process.on("exit", () => fs.rmSync(root, { recursive: true, force: true }));
