// Writes the Study records of the paper config.paper_statements.paper names (papers/one_walk/one_walk.tex): one statement for each numbered result, and links to the
// steelman claim records that state the same result. Run from the repository root:
//   node study/forward/paper.clean/make_records.mjs
// Reads the paper's markers with tools/evidence/appendix.mjs (the same parser --appendix uses) and the forward store's
// records. Writes study/forward/paper.clean/records/*.json, replacing what is there. Code only, no model.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { buildAppendix } from "../../../tools/evidence/appendix.mjs";
import { theoremOf } from "../../../tools/evidence/graph.mjs";

const TREE = process.cwd();

const OUT = path.join(TREE, "study/forward/paper.clean/records");
const FWD = path.join(TREE, "study/forward");
const REPO = "CIRISAI/CIRISHolon";
const AUTHOR = "CIRISHolon forward study, Claude Opus 5.5";
const FOUND = "2026-12-19";
const git = (args) => execFileSync("git", ["-C", TREE, ...args], { encoding: "utf8" }).trim();
const COMMIT = git(["rev-parse", "HEAD"]);
const full = (c) => (c && c.length < 40 ? git(["rev-parse", `${c}^{commit}`]) : c);
const cfg = JSON.parse(fs.readFileSync(path.join(TREE, "tools/evidence/config.json"), "utf8"));
const PAPER = (cfg.paper_statements || {}).paper || "papers/one_walk/one_walk.tex";
const TEX = /\.tex$/.test(PAPER);
const X = buildAppendix({ tree: TREE, paper: path.join(TREE, PAPER), cfg: cfg.appendix || {} });
const lines = fs.readFileSync(path.join(TREE, PAPER), "utf8").split("\n");

const KIND = { Definition: "def", Theorem: "thm", Proposition: "prop", Lemma: "lemma", Corollary: "cor", Remark: "rem", Computation: "comp", Ruling: "rul", Identification: "id", Prediction: "pred", Conjecture: "conj" };
const idOf = (kind, number) => `paper.clean.${KIND[kind]}.${number.toLowerCase().replace(/\./g, "_")}`;
const idOfLabel = new Map(X.results.map((r) => [r.label, idOf(r.kind, r.number)]));
const place = (p, at, commit = COMMIT) => ({ place: { repo: REPO, commit: full(commit), path: p, at } });

// the result's words: a paragraph result from its heading to its marker; a table row as "column: cell"
const strip = (s) => s.replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ").trim();
// a LaTeX result's words: from its opening line to its \end, comment lines dropped and the text commands unwrapped
const unTex = (t) => { let x = t.replace(/\\begin\{\w+\}\[[^\]]*\]/g, "").replace(/\\mk\w+(\{\})?/g, ""); for (let k = 0; k < 4; k++) x = x.replace(/\\(?:textit|emph|textbf|texttt|path)\{([^{}]*)\}/g, "$1"); return x.replace(/\\allowbreak\{\}/g, "").replace(/\s+/g, " ").trim(); };
function wordsOf(r) {
  if (TEX) { const out = []; for (let i = r.line - 1; i < lines.length; i++) { if (i > r.line - 1 && /^\s*\\end\{/.test(lines[i])) break; if (!/^\s*%/.test(lines[i])) out.push(lines[i]); } return unTex(out.join(" ")); }
  const head = lines[r.line - 1];
  if (/^\|/.test(head)) {
    let h = r.line - 2; while (h >= 0 && /^\|/.test(lines[h])) h--;
    const cols = lines[h + 1].split("|").slice(1, -1).map((c) => c.trim());
    const cells = head.split("|").slice(1, -1).map((c) => strip(c));
    const first = cells[0].replace(/\*\*/g, "").replace(/\s*[✓◇○]\s*$/, "").replace(/\.$/, "");
    return `${first}: ${cells.slice(1).map((c, i) => `${cols[i + 1]}: ${c}`).join("; ")}.`;
  }
  const out = [];
  for (let i = r.line - 1; i < lines.length; i++) { if (i > r.line - 1 && (/<!--\s*\{#/.test(lines[i]) || /^\*\*[A-Z]/.test(lines[i]) || /^#/.test(lines[i]))) break; out.push(lines[i]); if (/<!--\s*\{#/.test(lines[i])) break; }
  return strip(out.join(" ")).replace(/^\*\*[^*]+\*\*\s*[✓◇○]?\s*/, "");
}

// the forward store's statements, and the proof grounds each holds
const recs = [];
for (const d of fs.readdirSync(FWD)) { const rd = path.join(FWD, d, "records"); if (d === "paper.clean" || !fs.existsSync(rd)) continue; for (const f of fs.readdirSync(rd)) if (f.endsWith(".json")) { try { recs.push(JSON.parse(fs.readFileSync(path.join(rd, f), "utf8"))); } catch { /* not a record */ } } }
const byId = new Map(recs.map((r) => [r.id, r]));
const proofKeys = (s) => (s.grounds || []).filter((g) => g.role === "proof" && g.ref && g.ref.place && /\.lean$/.test(g.ref.place.path || "")).map((g) => (theoremOf(g.ref.place) || "").replace(/^theorem:/, "")).filter(Boolean);
const leanKeyOf = (d) => `${path.basename(d.file, ".lean")}.${d.name.split(".").pop()}`;
const checkedKeys = new Set(X.results.flatMap((r) => r.decls.filter((d) => d.status === "proved" && d.inRoot).map(leanKeyOf)));
const holders = new Map(); // key -> forward statements (not steelman claims) that ground on it, every proof ground checked here
const steelmanOn = new Map(); // key -> steelman claims that ground on it
for (const s of recs) {
  if (s.type !== "statement") continue;
  const ks = proofKeys(s);
  for (const k of ks) {
    if (s.id.startsWith("steelman.")) { if (!steelmanOn.has(k)) steelmanOn.set(k, []); steelmanOn.get(k).push(s.id); continue; }
    if (s.kind !== "proof" || !ks.every((x) => checkedKeys.has(x))) continue;
    if (!holders.has(k)) holders.set(k, []); holders.get(k).push(s.id);
  }
}
const linksFrom = new Map();
for (const l of recs) if (l.type === "link" && l.from && l.to && String(l.to.record || "").startsWith("steelman.") && ["supports", "qualifies"].includes(l.relation)) { if (!linksFrom.has(l.from.record)) linksFrom.set(l.from.record, []); linksFrom.get(l.from.record).push(l); }
const runHolders = new Map(); // results path -> forward statements with a run ground on it
for (const s of recs) if (s.type === "statement" && !s.id.startsWith("steelman.")) for (const g of s.grounds || []) if (g.role === "run" && g.ref && g.ref.place) { const p = g.ref.place.path; if (!runHolders.has(p)) runHolders.set(p, new Set()); runHolders.get(p).add(s.id); }

// identifications and predictions: the steelman claim that states the same reading or value, read by hand from both
const SAME = {
  "id:3.1": ["steelman.l67.top_speed_is_light", "steelman.l235.top_speed_is_light"],
  "id:3.2": ["steelman.l69.thirds_are_charge", "steelman.l647.charge_thirds"],
  "id:3.3": ["steelman.l400.antimatter.read_first"],
  "id:3.4": ["steelman.l23.one_generation", "steelman.l375.sixteen_one_generation"],
  "id:3.6": ["steelman.l649.three_families"],
  "id:3.7": ["steelman.l728.nu_masses_rule"],
  "id:3.9": ["steelman.l650.eight_pi_couplings"],
  "id:3.10": ["steelman.l915.reader_forced"],
  "id:3.11": ["steelman.l564.origin_words_leptons"],
  "id:3.12": ["steelman.l503.first_band.region"],
  "pred:5.1": ["steelman.l159.nu_gaps1"],
  "pred:5.2": ["steelman.l728.nu_masses_rule"],
  "pred:5.4": ["steelman.l888.neutrino_sum"],
  "pred:5.5": ["steelman.l887.neutrino_own_anti"],
  "pred:5.6": ["steelman.l816.proton_stable", "steelman.l929.proton_tree_level"],
  "pred:5.7": ["steelman.l817.no_b_modes"],
  "pred:5.8": ["steelman.l882.charge_off_thirds"],
  "pred:5.9": ["steelman.l657.dark_energy_row"],
  "pred:5.10": ["steelman.l700.dark_sixteen"],
  "pred:5.11": ["steelman.l910.tau_yukawa_need"],
  "pred:5.13": ["steelman.l649.three_families"],
  "pred:5.16": ["steelman.l159.nu_gaps1"],
  "pred:5.17": ["steelman.l728.nu_masses_rule"],
  "pred:5.18": ["steelman.l700.dark_sixteen"],
  "pred:5.21": ["steelman.l723.couplings_alpha_em"],
  "pred:5.22": ["steelman.l742.higgs2_read"],
  "pred:5.26": ["steelman.l907.rank_join_root3"],
  "pred:5.27": ["steelman.l651.top_bottom_tau"],
};

// results whose words hold two claims: the declarations of the second part, where its words start, and why
const SPLIT = {
  "cor:2.25": { part: ["ChainPremised.short_chain_of_measured"], at: "A second checked form", suffix: "restates", clause: "that a second checked form, with the computed rows and the three values as named hypotheses, gives the longer statement that adds them", why: "the earlier chain's statement uses the four measured rows of NU-DOSE-1 amendment 8 and three rulings; ChainPremised.short_chain_of_measured states it as an implication from them taken as named premises, and short_chain_of_2 and short_chain (which take NuThirdRead.Rows and EndToEnd.Ruled) are its instances (ChainPremised.short_chain_of_2_recovered, short_chain_recovered), while the core, chain_core and CoreProp, takes none" },
};
// computations run again: each replay on record, a run ground whose "how" starts with "replay" (the tool checks the
// file shows the outputs equal, or that two such files are equal with the scheduler's lines removed)
const REPLAY = {
  "comp:C.3": [
    ["conformance/unify/price_form2/RUN2.md", "lines 1-8", "replay: the price's committed cells (32 calibration cells, 5 band cells) recomputed on the certified WASM kernel f48c20f7, 37 of 37 bit-equal to the committed records"],
  ],
  "comp:C.1": [
    ["conformance/unify/a9a_local_state/read/run3_second.log", "lines 2-4", "replay: the second instrument run forward and reversed, both outputs sha-256 748fd64d, byte-equal (cmp), and equal to G5 run 3's"],
    ["conformance/unify/a9a_local_state/logs/g5_runs_sha256.log", "lines 2-5", "replay: the second instrument's runs A, B, C and this pass's run 1, one sha-256"],
  ],
  "comp:C.2": [
    ["conformance/unify/nu_dose1_run/logs_a8/amend8_1.txt", null, "replay: the amendment 8 stage read, read 1"],
    ["conformance/unify/nu_dose1_run/logs_a8/amend8_2.txt", null, "replay: the amendment 8 stage read, read 2 (the stake compares the two logs byte for byte, scheduler lines removed)"],
  ],
  "comp:C.3": [
    ["conformance/unify/PRICE_FORM1_RESULTS.md", "line 9", "replay: PRICE-FORM-1's gate G-L2 (i), the GPU native layout's rows above level 2 bit-equal to the port, the same cells on two tiers"],
    ["engine/kernel/L2J_RESULTS.md", "line 24", "replay: outcome (g)'s LJ1 totals check, P level 2's per-direction partials and the lane's 24 totals equal to the referee's, bit for bit"],
    ["conformance/unify/price_form2/RUN2.md", "lines 3-6", "replay: PRICE-FORM-2 run 2, the committed cells of P (all 32 calibration cells; band cells A9, As12, ST2, ST4, ST8) recomputed on the certified WASM kernel f48c20f7 on the CPU, 37 of 37 bit-equal to the GPU lane's records"],
  ],
  "comp:C.4": [
    ["conformance/unify/so10_forced_runs/logs/G5_run3.log", "lines 4-5", "replay: the second instrument forward and reversed, one sha-256 (fa2fa8bf)"],
  ],
  "comp:C.5": [
    ["conformance/unify/hop_read1/logs/hread_1.txt", null, "replay: the staked stage read, read 1"],
    ["conformance/unify/hop_read1/logs/hread_2.txt", null, "replay: the staked stage read, read 2 (the stake compares the two logs byte for byte, lines starting grace-sched removed)"],
  ],
  "comp:C.6": [
    ["conformance/unify/a9b_encounter/logs/compare.txt", null, "replay: run 1 (staked order), run 2 (reversed) and the blind second instrument compared: 726 of 726 certificate residues identical, 607 of 607 rows within 2 eps"],
  ],
  "comp:C.7": [
    ["conformance/m1/PASS_EQUALITY.tsv", null, "replay: M1's two passes on this Mac, line by line (27 byte-equal, 11 equal apart from elapsed times)"],
    ["conformance/m1/iii_rate/CI_RUN_50491004804.log", "line 11", "replay: the III-rate replay on Linux CI, REPRODUCED (byte-equal to the record)"],
  ],
};
const stakeOf = new Map(X.P.map((p) => [p.stake, p]));
const out = [];
const links = [];
for (const r of X.results) {
  const id = idOf(r.kind, r.number);
  const proved = r.mark === "✓" && r.decls.length > 0;
  const ruling = r.kind === "Ruling";
  const kind = ruling ? "choice" : r.kind === "Definition" ? "definition" : proved ? "proof" : r.kind === "Computation" ? "fact" : ["Identification", "Prediction", "Conjecture", "Remark"].includes(r.kind) ? "conclusion" : "proof";
  const strength = kind === "definition" || kind === "choice" ? null : { proof: "proved", fact: "measured" }[kind] || (r.kind === "Identification" ? "wager" : "open");
  const cls = ruling ? "ruling" : r.kind === "Definition" ? (proved ? "stated in Lean and checked" : "definition, not formalised") : proved ? (r.kind === "Prediction" ? "derived and checked; compared with a measurement" : "derived and checked") : r.kind === "Computation" ? "computed" : r.kind === "Identification" ? "identification" : r.kind === "Conjecture" ? "conjecture" : r.kind === "Remark" ? "remark" : "prediction";
  const grounds = [{ role: "source", ref: place(PAPER, `line ${r.line}, {#${r.label}}`), how: `the paper states it (${r.kind} ${r.number}, mark ${r.mark || "none"})` }];
  for (const d of r.decls) {
    const code = fs.readFileSync(path.join(TREE, d.file), "utf8").split("\n")[d.line - 1] || "";
    const kw = (/\b(theorem|lemma|def|abbrev|structure|inductive|instance|class)\b/.exec(code) || [])[1] || "declaration";
    grounds.push({ role: ruling ? "mentions" : "proof", ref: place(d.file, `${d.name.split(".").pop()}, line ${d.line} (${kw})`), how: ruling ? `the ruled value as Lean states it (${d.name}); a ruling, not a proof` : `${d.name}: ${d.status}, no sorry in its code; module CIRISHolon.${d.module} ${d.inRoot ? "in" : "NOT in"} the root import list lean/CIRISHolon.lean; axioms ${d.axioms}` });
  }
  for (const p of r.run) grounds.push({ role: "run", ref: place(p, "the results document"), how: "the run's results, as the paper's Appendix C reads them" });
  for (const [p, at, how] of REPLAY[r.label] || []) grounds.push({ role: "run", ref: place(p, at || "the whole file"), how });
  const stakes = [...new Set([...r.stake, ...X.C.filter((c) => c.ref === r.ref && c.stake).map((c) => c.stake)])];
  for (const p of stakes) {
    const e = stakeOf.get(p) || {};
    const c = (X.C.find((x) => x.ref === r.ref && x.stake === p) || {}).freeze || e.commit;
    if (e.blind) grounds.push({ role: "source", ref: place(p, "head only: sealed, not opened past its first lines", c), how: `sealed stake, by its question only: ${e.title}; frozen ${e.date} at ${String(c).slice(0, 8)}; not read` });
    else grounds.push({ role: "source", ref: place(p, `head: frozen ${e.date || "?"}`, c || COMMIT), how: `the stake${e.frozen ? `, frozen ${e.date} at ${String(c).slice(0, 8)}` : ", not frozen"}; ${e.read ? `read by ${(e.readers || []).join(", ")}` : "not read"}` });
  }
  for (const p of r.source) grounds.push({ role: "source", ref: place(p, "the document"), how: "the paper reads the result from it" });
  // rests_on: the results it uses (its marker), then forward records that already hold the same checked result
  const rests = [];
  for (const u of r.uses) if (idOfLabel.has(u)) rests.push({ id: idOfLabel.get(u), how: `the paper's marker: uses ${u}` });
  if (!ruling) {
    for (const d of r.decls) for (const h of holders.get(leanKeyOf(d)) || []) if (!rests.some((x) => x.id === h)) rests.push({ id: h, how: `holds the same checked declaration ${d.name}` });
    if (!proved) for (const p of r.run) for (const h of [...(runHolders.get(p) || [])].sort()) if (!rests.some((x) => x.id === h) && byId.get(h).kind === "fact") rests.push({ id: h, how: `a statement of the same run (${p})` });
  }
  for (const x of rests) grounds.push({ role: "rests_on", ref: { record: x.id }, how: x.how });
  const rec = {
    spec: "ciris/study/0", type: "statement", id, author: AUTHOR, held: "reported", kind, field: "nature", found: FOUND,
    says: wordsOf(r),
    about: { what: r.kind === "Identification" || r.kind === "Prediction" ? "world" : "model", name: `${r.kind} ${r.number}${r.name ? ` (${r.name})` : ""}` },
    when: `Stated in ${PAPER} on main at ${COMMIT.slice(0, 8)}, line ${r.line}, draft for the research lead of 2026-12-19, not posted. ${r.decls.length ? `${r.decls.length} Lean declaration${r.decls.length === 1 ? "" : "s"} named by its marker, each found in this tree with no sorry, ${r.decls.every((d) => d.inRoot) ? "every module in the root import list" : "a module outside the root import list"}; no Lean or lake build was run for this record (the tree's CI builds the root). ` : ""}${r.convergent.length ? `Convergent declarations in another repository, cited by name and not checked here: ${r.convergent.join(", ")}. ` : ""}${r.test ? `The test that decides it: ${r.test}. ` : ""}${ruling ? "A value the research lead ruled. " : ""}Written from the paper's own words and marker, ${FOUND}, by code (make_records.mjs).`,
    ...(strength ? { strength } : {}),
    grounds,
    ...(rec_wrong(r, kind, ruling)),
    native: { id: `CLEAN_PAPER.md ${r.kind} ${r.number}`, label: `${{ "✓": "proved and checked", "◇": "computed", "○": "open" }[r.mark] || (ruling ? "ruling" : "no mark")}; class: ${cls}` },
  };
  out.push(rec);
  // one claim for each record: a result whose words hold two claims of different strength is split, the second part a
  // record of its own (PREFIX.<kind>.<number>.<part>) that rests on the first
  const sp = SPLIT[r.label];
  if (sp) {
    const words = rec.says, cut = words.indexOf(sp.at);
    const partDecls = new Set(sp.part);
    const partGrounds = rec.grounds.filter((g) => g.role === "proof" && partDecls.has(g.how.split(":")[0]));
    rec.grounds = rec.grounds.filter((g) => !partGrounds.includes(g));
    rec.says = `${words.slice(0, cut).trim().replace(/,$/, "")}.`;
    rec.when += ` The paper's last clause, ${sp.clause}, is the record ${id}.${sp.suffix}: ${sp.why}.`;
    out.push({ ...rec, id: `${id}.${sp.suffix}`, says: `${r.kind} ${r.number} (${r.name}), its last clause: ${words.slice(cut).trim().replace(/^and\s+/, "")}`,
      about: { what: "model", name: `${r.kind} ${r.number} (${r.name}), ${sp.suffix}` },
      when: `Stated in ${PAPER} on main at ${COMMIT.slice(0, 8)}, line ${r.line}, as the last clause of ${r.kind} ${r.number}. ${sp.why}. Written ${FOUND} by code (make_records.mjs).`,
      grounds: [rec.grounds[0], ...partGrounds, { role: "rests_on", ref: { record: id }, how: `the core it restates (${r.kind} ${r.number})` }] });
  }
  // links to the steelman claims that state the same result
  const targets = new Map();
  if (proved) for (const d of r.decls) { const from = sp && sp.part.includes(d.name) ? `${id}.${sp.suffix}` : id; for (const s of steelmanOn.get(leanKeyOf(d)) || []) if (!targets.has(`${s}|supports`)) targets.set(`${s}|supports`, { from, to: s, relation: "supports", because: `Both ground on ${d.name} (${d.file}); the paper's ${r.kind} ${r.number} states it, checked in this tree.` }); }
  for (const x of rests) for (const l of linksFrom.get(x.id) || []) if (!targets.has(`${l.to.record}|supports`)) targets.set(`${l.to.record}|${l.relation}`, { to: l.to.record, relation: l.relation, because: `As ${x.id}, which this result rests on, ${l.relation} it (${l.id}).` });
  for (const s of SAME[r.label] || []) if (![...targets.values()].some((t) => t.to === s)) targets.set(`${s}|supports`, { to: s, relation: "supports", because: `The steelman line states the same ${r.kind === "Prediction" ? "value" : "reading"} as the paper's ${r.kind} ${r.number}; matched by hand from both texts.` });
  for (const t of targets.values()) {
    if (!byId.has(t.to)) continue;
    const from = t.from || id;
    links.push({ spec: "ciris/study/0", type: "link", id: `${from}.${t.relation}.${t.to.replace(/^steelman\./, "steelman_").replace(/\./g, "_")}`, author: AUTHOR, from: { record: from }, relation: t.relation, to: { record: t.to }, because: t.because });
  }
}
function rec_wrong(r, kind, ruling) {
  if (kind === "definition" || ruling) return {};
  if (kind === "proof") return { wrong_if: "A Lean declaration named in its proof grounds is missing from the tree, carries sorry, or its module leaves the root import list; or a reader finds that the declarations do not state what the paper's words say." };
  if (kind === "fact") return { wrong_if: "The run, repeated with the instrument and stake its results document names, gives a different value or verdict." };
  if (r.kind === "Identification") return { wrong_if: `Its test fails: ${r.test || "the test the paper names"}.` };
  return { wrong_if: `The measurement or run that decides it falls outside the stated value or branch${r.test ? ` (${r.test})` : ""}.` };
}
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const r of [...out, ...links]) fs.writeFileSync(path.join(OUT, `${r.id}.json`), JSON.stringify(r, null, 1) + "\n");
const byKind = {}; for (const r of out) byKind[r.kind] = (byKind[r.kind] || 0) + 1;
const byRel = {}; for (const l of links) byRel[l.relation] = (byRel[l.relation] || 0) + 1;
process.stdout.write(`${out.length} statements (${Object.entries(byKind).map(([k, n]) => `${n} ${k}`).join(", ")}), ${links.length} links (${Object.entries(byRel).map(([k, n]) => `${n} ${k}`).join(", ")}), from ${PAPER} at ${COMMIT.slice(0, 8)}\n`);
