// Writes the Study records of the paper config.paper_statements.paper names (papers/one_walk/one_walk.tex): one statement for each numbered result, and links to the
// steelman claim records that state the same result. Run from the repository root:
//   node study/forward/paper.clean/make_records.mjs
// Reads the paper's markers with tools/evidence/appendix.mjs (the same parser --appendix uses) and the forward store's
// records. Writes study/forward/paper.clean/records/*.json, replacing what is there. Code only, no model.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { buildAppendix, leanDecls, resolveDecl } from "../../../tools/evidence/appendix.mjs";
import { theoremOf } from "../../../tools/evidence/graph.mjs";
import { texFields } from "../../../tools/evidence/owed.mjs";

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
const LD = leanDecls(TREE, cfg.appendix || {});
const ROOTTEXT = fs.readFileSync(path.join(TREE, (cfg.appendix || {}).lean_root || "lean/CIRISHolon.lean"), "utf8");
const rootHas = (mod) => !!mod && new RegExp(`^import CIRISHolon\\.${mod.replace(/\./g, "\\.")}\\s*$`, "m").test(ROOTTEXT);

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
  "pred:5.15": ["steelman.l159.nu_gaps1"],
  "pred:5.16": ["steelman.l728.nu_masses_rule"],
  "pred:5.17": ["steelman.l700.dark_sixteen"],
  "pred:5.20": ["steelman.l723.couplings_alpha_em"],
  "pred:5.21": ["steelman.l742.higgs2_read"],
  "pred:5.25": ["steelman.l907.rank_join_root3"],
  "pred:5.26": ["steelman.l651.top_bottom_tau"],
};

// results whose words hold two claims: the declarations of the second part, where its words start, and why
const SPLIT = {
  "cor:2.26": { part: ["ChainPremised.short_chain_of_measured"], at: "A second checked form", suffix: "restates", clause: "that a second checked form, with the computed rows and the three values as named hypotheses, gives the longer statement that adds them", why: "the earlier chain's statement uses the four measured rows of NU-DOSE-1 amendment 8 and three rulings; ChainPremised.short_chain_of_measured states it as an implication from them taken as named premises, and short_chain_of_2 and short_chain (which take NuThirdRead.Rows and EndToEnd.Ruled) are its instances (ChainPremised.short_chain_of_2_recovered, short_chain_recovered), while the core, chain_core and CoreProp, takes none" },
};
// computations run again: each replay on record, a run ground whose "how" starts with "replay" (the tool checks the
// file shows the outputs equal, or that two such files are equal with the scheduler's lines removed)
const REPLAY = {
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
  "comp:C.8": [
    ["conformance/unify/nu_rows_kept1/logs/read_1.txt", null, "replay: the staked read, read 1"],
    ["conformance/unify/nu_rows_kept1/logs/read_2.txt", null, "replay: the staked read, read 2 (the stake compares the two logs byte for byte)"],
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
// ------------------------------------------------------------------ owed tests
// One record for the test of every identification, every prediction not yet compared with a measurement, Conjecture 2.33,
// the owed parts of Computations C.6 and C.7, and every registered check of Remark 2.34 not yet read: a question held
// open (kind question, strength open; FORMAT.md: "a question is open"; a comparison needs a statement of what was found,
// and none is), with a `tests` link to the result it decides. A test a proof already meets is a proof. The WHAT of an
// identification's test is the paper's "The test that would confirm it"; CONFIRMS is read from it by hand, GROUP
// likewise; KILLS is the paper's own Killed by line, written here in the same words. A prediction's are its own fields: Number, Decided by,
// Killed by. `done` lists what is on record toward the test: [paper label, how] (a rests_on ground) or
// [path, at, how] (a proof ground on a Lean place); `reg` the stakes that decide the whole test.
const TESTS = {
  "id:3.1": { group: ["computation"], confirms: "Z_x Z_E = Z_B Z_t on every member of the species set within the residual bound of Theorem 4.1, with the charged and the transverse pole each identified on the walk, and the common speed at the causal bound of one cell a frame", kills: "a species whose cone differs from another's beyond the residual bound of Theorem 4.1 (two cones), or a common speed above the causal bound of one cell a frame",
    done: [["thm:4.1", "the cone within residuals (ConeQuant.cone_within, B16a frozen 2026-12-18 and read): the proved half of \"one cone for every species\""], ["prop:4.2", "the species set declared (B14a frozen 2026-12-19 and read): no member filled, neither pole yet identified on the walk"], ["prop:4.3", "independent stiffness: the cone leaves Z_B/Z_E free, so the gauge measurement is needed unless the gauge action is induced by the walk"]] },
  "id:3.2": { group: ["math", "computation"], confirms: "a local current conserved by the interacting walk whose charge on each of the sixteen words is the word's charge in thirds, and a pole of the walk that carries it", kills: "a word of the sixteen whose charge under the interacting walk's conserved current is off its charge in thirds, or no pole of the walk that carries the charge",
    done: [["thm:4.4", "no lone third: every group of three holds exact thirds and no lone held pattern does (0 of 108)"], ["prop:4.6", "the origin does not turn"]],
    slot: { file: "lean/CIRISHolon/WalkCurrent.lean", rows: ["OW-WalkCurrent-local_law", "OW-WalkCurrent-read"], what: "an exact local continuity equation for the walk's step, frame and beat, conservation of the total, the same for every additive charge commuting with the spin rule, surviving an on-site read that commutes with the charge in both step orders: the proved half of the test", owed: "the reader-dilated read as a channel, the contact, and the interacting walk's current normalised to the word charges with its charged pole" } },
  "id:3.3": { group: ["math"], confirms: "on the interacting walk the CPT map carries the frame run backward to the frame read first, and its discarded-state witness shows it", kills: "on the interacting walk, with the reader-dilated read and the contact, the CPT image of the frame run backward differs from the frame read first",
    done: [["thm:4.7", "the adjoint order is antimatter's step order (Read.read_order_adj, WalkCPT.cpt_travel), on the free walk"], ["thm:4.8", "the antiparticle's frame takes the shares in the opposite step order (Locks.antiparticle_frame)"]],
    slot: { file: "lean/CIRISHolon/WalkCurrent.lean", rows: ["OW-WalkCurrent-read"], only: ["antiRun_local_law"], what: "the local conservation law holds in the read-first order (antiRun), the order of the antiparticle's frame: the proved part of the test where the read-first order is used", owed: "the CPT map and its discarded-state witness on the interacting walk (the reader-dilated read and the contact)" } },
  "id:3.4": { group: ["computation"], confirms: "the interacting rule's sectors are the sixteen under the forced reading, and the physical observables of one generation map one to one onto them", kills: "a sector of the interacting rule outside the sixteen, or an observable of one generation that no word carries",
    done: [["thm:4.9", "the forced reading gives one Standard Model generation"], ["thm:4.10", "of 65,536 assignments only the forced one gives a generation"], ["comp:C.4", "SO10-FORCED-1, frozen 2026-12-19 and read: the ten registered statements hold (a proof check, not forward evidence)"]] },
  "id:3.5": { group: ["computation"], confirms: "the coefficient read at 1e-6 lies within twice its error of 32/9 (Conjecture 2.33 holds)", kills: "the coefficient read at 1e-6 lies more than twice its error from 32/9 (Conjecture 2.33)", reg: ["conj:2.33"],
    done: [["comp:C.3", "the price computed, 0.0205139, converged over six resolutions, within the sixth resolution's error of the closed form 0.0205144"]] },
  "id:3.6": { group: ["computation"], confirms: "something in the walk breaks rank one and gives the second light scale, the three light levels in the ratios 0.064813 : 0.52621 : 1 (Prediction 5.13)", kills: "nothing in the walk breaks rank one (two families stay massless), as for Prediction 5.13", reg: ["pred:5.13"],
    done: [["lemma:2.21", "a kick proportional to the mode is a turn"], ["thm:4.15", "a contact applied once does not turn (F3a G6, frozen 2026-12-19 and read)"]] },
  "id:3.7": { group: ["computation", "measurement"], confirms: "the rule's three rows, read on the beat where the three patterns move at 1, 0.119 and 1/3 along the read, give the masses 1, 4 and 12 + 6√3 over the lightest, and m_1 = ρ_Λ^(1/4) (Predictions 5.1 to 5.4)", kills: "the rows read on the beat give masses over the lightest other than 1, 4 and 12 + 6√3 beyond their error, or a measurement that kills Prediction 5.1 or 5.4",
    done: [["comp:C.2", "at a frame's third of the bit the walk takes the third pattern that moves with the read (NU-DOSE-1 amendment 8)"], ["comp:C.5", "on the engine's reader it does again, by 1.12e-3 a beat (HOP-READ-1)"], ["pred:5.15", "the gap ratio compared after the measurement: consistent, no hit scored below 0.5 % precision"]],
    regNote: "the rows are not registered; NU-GAPS-1 (frozen 2026-12-06, not read) registers the gap ratio, Prediction 5.1" },
  "id:3.9": { group: ["computation"], confirms: "the 8π at the cell, carried with the sixteen one multiplet, gives at the meeting scale the 1/α_U the measured couplings meet at", kills: "the 8π carried to the meeting scale differs from the 1/α_U at which the three measured couplings meet by more than the conversion's error",
    done: [["rul:2.35", "8π at the cell is a ruling from the adopted principle, carried without running (not a proof)"], ["pred:5.20", "one coupling: the engine's two-loop run from α_em at the meeting scale, compared after the measurement"]] },
  "id:3.10": { group: ["computation"], confirms: "the difference of light's price and the electron's, computed on the kept reader's carrier with the carriers as hypotheses, is the one the reading requires", kills: "on that carrier at full strength light's one-loop price and the electron's differ by more than 2e-5, or light's price on the reader's two branches differs by more than 2e-5",
    done: [["thm:2.6", "thirds make the whole only on one kept reader"], ["thm:2.28", "the kept reader is needed per walker and per site at every class"], ["comp:C.5", "the take on the engine's reader (HOP-READ-1)"], ["comp:C.6", "A9b ENCOUNTER-1 (frozen 2026-12-19 and read): the kept reader differs from a fresh one and from one read a frame at 52 of 52, and two readers record a meeting at 17 of 17; six of its eight owed Lean statements are not decided (paper.clean.test.comp_c_6.*)"]] },
  "id:3.11": { group: ["computation"], confirms: "the carriers' reads at the origin give the two origin words the lepton doublet's charges and no colour", kills: "a carrier's read at the origin gives an origin word colour, or charges other than the lepton doublet's",
    done: [["prop:4.6", "the origin does not turn, and the compounded leak vanishes there alone"]] },
  "id:3.12": { group: ["computation"], confirms: "a gapless transverse pole in the beat's first band", kills: "no gapless transverse pole in the beat's first band (light's pole gapped, or outside the band)",
    done: [["thm:2.3", "the three directions are alike on the beat"], ["prop:4.2", "the species set (B14a, read): the transverse pole not yet identified on the walk"]] },
  "conj:2.33": { group: ["computation"], confirms: "the coefficient read at 1e-6 within twice its error of 32/9", kills: "the coefficient read at 1e-6 more than twice its error from 32/9",
    done: [["comp:C.3", "the price computed, 0.0205139, within the sixth resolution's error of 0.0205144"], ["lemma:2.15", "the corners' weight -32/9 and its arithmetic to the closed form, proved"]] },
};
// predictions: group (default measurement), what is on record toward the test
const PRED = {
  "pred:5.1": { done: [["pred:5.15", "compared after the measurement: 33.45 ± 0.64 (JUNO), consistent; the registration scores no hit below 0.5 % precision"]] },
  "pred:5.2": { done: [["pred:5.16", "compared after the measurement: the rule was found after these data, both fits count as zero"]] },
  "pred:5.10": { done: [["pred:5.17", "the ratio today: 16/3 against 5.364 ± 0.065, pull -0.47"]] },
  "pred:5.13": { group: ["computation"] },
  "pred:5.14": { what: "each sealed registration's own reading, by question only: the state at the walk's first frame that carries the large-scale scalar spectrum and its slope; the ladder of ripples a tripling turn gives; the ladder under the doubling history the walk can carry", confirms: "each registration's own outcomes, sealed and not opened here", kills: "each registration's own outcomes, sealed and not opened here", decided: "each sealed registration's own reading" },
};
const stakeGround = (p, c0) => {
  const e = stakeOf.get(p) || {}; const c = c0 || e.commit;
  if (e.blind) return { role: "source", ref: place(p, "head only: sealed, not opened past its first lines", c || COMMIT), how: `registered: ${path.basename(p, ".md")}, sealed, by its question only (${e.title}); frozen ${e.date} at ${String(c).slice(0, 8)}; not read` };
  return { role: "source", ref: place(p, `head: frozen ${e.date || "?"}`, c || COMMIT), how: `registered: ${path.basename(p, ".md")}${e.frozen ? `, frozen ${e.date} at ${String(c).slice(0, 8)}` : ", not frozen"}; ${e.read ? `read by ${(e.readers || []).join(", ")}` : "not read"}` };
};
const regState = (ps) => { const es = ps.map((p) => stakeOf.get(p) || {}); if (!es.length) return "open"; return es.every((e) => e.frozen && !e.read) ? "registered" : es.some((e) => e.read) ? "registered, partly read" : "open"; };
const resultOf = new Map(X.results.map((r) => [r.label, r]));
const testRecs = [], testLinks = [];
const testId = (label, part) => `paper.clean.test.${label.replace(":", "_").toLowerCase().replace(/\./g, "_")}${part ? `.${part}` : ""}`;
function pushTest({ id, tested, says, about, what, confirms, kills, decided, regs = [], regNote = null, done = [], groups, state, kind = "question", extraGrounds = [], line, why }) {
  const r = resultOf.get(tested);
  const grounds = [{ role: "source", ref: place(PAPER, `line ${line || r.line}, {#${tested}}`), how: why || `the paper states the result and the test that decides it (${r.kind} ${r.number})` }];
  for (const p of regs) grounds.push(stakeGround(p));
  for (const d of done) {
    if (d.length === 2) { if (idOfLabel.has(d[0])) grounds.push({ role: "rests_on", ref: { record: idOfLabel.get(d[0]) }, how: `done: ${resultOf.get(d[0]).kind} ${resultOf.get(d[0]).number}, ${d[1]}` }); }
    else grounds.push({ role: "proof", ref: place(d[0], d[1]), how: `done: ${d[2]}` });
  }
  grounds.push(...extraGrounds);
  const regText = regs.length ? regs.map((p) => { const e = stakeOf.get(p) || {}; return `${path.basename(p, ".md")} (${e.blind ? "sealed, by its question only; " : ""}frozen ${e.date} at ${String(e.commit).slice(0, 8)}, ${e.read ? "read" : "not read"})`; }).join("; ") : regNote || "not registered";
  testRecs.push({ spec: "ciris/study/0", type: "statement", id, author: AUTHOR, held: "reported", kind, field: "nature", found: FOUND,
    says, about: { what: about, name: `the test of ${r.kind} ${r.number}${r.name ? ` (${r.name})` : ""}` },
    when: `WHAT: ${what}. CONFIRMS: ${confirms}. KILLS: ${kills}. DECIDED BY: ${decided || what}. REGISTERED: ${regText}. Stated in ${PAPER} on main at ${COMMIT.slice(0, 8)}, line ${line || r.line}; written ${FOUND} by code (make_records.mjs) from the paper's words${r.kind === "Identification" && kind !== "proof" ? "; CONFIRMS read by hand from the test's words, KILLS the paper's own Killed by line" : ""}.`,
    strength: kind === "proof" ? "proved" : "open", grounds,
    native: { id: `${path.basename(PAPER)} ${r.kind} ${r.number}, its test`, label: `owed test; group: ${groups.join(", ")}; state: ${state}` } });
  testLinks.push({ spec: "ciris/study/0", type: "link", id: `${id}.tests`, author: AUTHOR, from: { record: id }, relation: "tests", to: { record: idOfLabel.get(tested) }, because: `The paper names this as the test that decides ${r.kind} ${r.number}; the link says what it would decide, not that it has.` });
}
const texLines = lines;
for (const r of X.results) {
  if (!["Identification", "Prediction", "Conjecture"].includes(r.kind)) continue;
  const F = texFields(texLines, r.line);
  if (r.kind === "Prediction" && (F.Measured || r.mark === "✓" || r.mark === "◇")) continue; // compared: the paper reads it
  const id = testId(r.label);
  if (r.kind === "Identification" && r.mark === "✓") {
    const lean = r.decls.filter((d) => d.status === "proved");
    pushTest({ id, tested: r.label, kind: "proof", state: "read: met", groups: ["math"], about: "model",
      says: `The test of ${r.kind} ${r.number} is met by proof: ${F["The test that would confirm it"] || "proved"}.`,
      what: F["The test that would confirm it"] || "proved", confirms: "the Lean statements named by its marker, checked", kills: "a named declaration missing, with sorry, or out of the root import list",
      done: [...r.uses.map((u) => [u, "the object it names, proved"]), ...lean.map((d) => [d.file, `${d.name.split(".").pop()}, line ${d.line}`, `${d.name}, proved, module ${d.inRoot ? "in" : "NOT in"} the root import list`])] });
    continue;
  }
  const T = TESTS[r.label] || {};
  const P = PRED[r.label] || {};
  const what = r.kind === "Identification" ? F["The test that would confirm it"] : r.kind === "Conjecture" ? "the registered computation of the price at 1e-6" : (P.what || `the value ${F.Number}${F.Freedom && F.Freedom !== "none" ? ` (freedom: ${F.Freedom})` : ""}`);
  const regs = T.reg ? [...new Set(T.reg.flatMap((l) => resultOf.get(l).stake))] : r.stake;
  const slotGrounds = [];
  if (T.slot) {
    const f = path.join(TREE, T.slot.file);
    if (fs.existsSync(f)) {
      // the ledger rows that hold the file's theorems (papers/CLAIMS.tsv: key, where, claim, statement, standing, Lean names,
      // status, scope): each named theorem a proof ground, checked by Appendix F's rule; the row's status and scope beside it
      const rows = fs.readFileSync(path.join(TREE, "papers/CLAIMS.tsv"), "utf8").split("\n").map((l) => l.split("\t")).filter((c) => T.slot.rows.includes(c[0]));
      for (const c of rows) {
        const names = c[5].split(",").map((x) => x.trim()).filter((x) => x && (!T.slot.only || T.slot.only.includes(x.split(".").pop())));
        for (const n of names) {
          const d = resolveDecl(LD, n);
          const ok = d.decl && !/\bsorry\b/.test(d.decl.body) && rootHas(d.module);
          slotGrounds.push({ role: ok ? "proof" : "mentions", ref: place(T.slot.file, `${n.split(".").pop()}, line ${d.decl ? d.decl.line : "?"} (theorem)`), how: ok ? `done: ${n}, ${T.slot.what} (ledger ${c[0]}: ${c[4]}, ${c[6]}; scope: ${c[7]})` : `slot: ${n} named by ledger ${c[0]} is ${d.decl ? "not checked here (sorry, or module outside the root)" : "not declared in this tree"}` });
        }
      }
    } else slotGrounds.push({ role: "mentions", ref: place(PAPER, `line ${r.line}`), how: `slot: ${T.slot.file} (${T.slot.what}) is not in this tree; the generator fills it when the file exists` });
    if (T.slot.owed) slotGrounds.push({ role: "mentions", ref: place(PAPER, `line ${r.line}`), how: `owed: ${T.slot.owed}` });
  }
  pushTest({ id, tested: r.label, about: r.kind === "Conjecture" ? "model" : "world",
    says: r.kind === "Prediction" ? `Owed: does the measurement that decides Prediction ${r.number} (${r.name}) find ${F.Number || what}?` : `Owed: ${what}, the test that decides ${r.kind} ${r.number} (${r.name}).`,
    what, confirms: P.confirms || T.confirms || `the deciding result agrees with ${F.Number}, short of every kill below`, kills: P.kills || T.kills || F["Killed by"], decided: P.decided || F["Decided by"] || r.test || what,
    regs, regNote: T.regNote, done: [...(T.done || []), ...(P.done || [])], groups: T.group || P.group || ["measurement"], state: regState(regs), extraGrounds: slotGrounds });
}
// the owed parts of the computations: C.6's Lean statements not decided, C.7's general-L period set and first run
{
  const dec = fs.readFileSync(path.join(TREE, "conformance/unify/a9b_encounter/DECIDED.md"), "utf8").split("\n");
  const DL = dec.findIndex((l) => /^\| `/.test(l));
  for (let i = DL; i >= 0 && i < dec.length && /^\|/.test(dec[i]); i++) {
    const c = dec[i].split("|").map((x) => x.trim()); const name = c[1].replace(/`/g, "");
    if (!/NOT DECIDED/.test(c[2])) continue;
    const draft = fs.readFileSync(path.join(TREE, "lean/CIRISHolon/EncounterDraft.lean"), "utf8").split("\n");
    const at = draft.findIndex((l) => new RegExp(`^theorem ${name}\\b`).test(l)) + 1;
    pushTest({ id: testId("comp:C.6", name), tested: "comp:C.6", about: "model", groups: ["math"], state: "open",
      says: `Owed: a Lean proof of EncounterDraft.${name}, a statement ENCOUNTER-1 owes (its section 3).`,
      what: `prove EncounterDraft.${name} as stated (lean/CIRISHolon/EncounterDraft.lean line ${at}, sorry there)`, confirms: "proved as stated, or with an added hypothesis named", kills: "refuted: the statement false as stated", decided: "a Lean proof or refutation (the stake: proved as stated, proved with an added hypothesis, refuted, not decided)",
      regs: ["conformance/unify/A9B_ENCOUNTER1_STAKE.md"], why: "Computation C.6 rests on the certificate; DECIDED.md records the statement not decided",
      done: [], extraGrounds: [{ role: "source", ref: place("conformance/unify/a9b_encounter/DECIDED.md", `line ${i + 1}`), how: `the outcome: ${c[2]}; ${c[3]}` }, { role: "mentions", ref: place("lean/CIRISHolon/EncounterDraft.lean", `${name}, line ${at} (theorem, sorry)`), how: "the owed statement, with sorry, outside the root import list" }] });
  }
  pushTest({ id: testId("comp:C.7", "disc_02"), tested: "comp:C.7", about: "model", groups: ["math"], state: "open",
    says: "Owed: DISC-02 for general L, the period set's exclusion and the count of periods on every grid, in Lean.",
    what: "the exclusion (no first return time but the divisors of L, and 3 and 6 when 8 divides L) and the count of periods for general L, in Lean", confirms: "both proved for every L", kills: "a grid with a first return time outside that set, or a count that differs", decided: "a Lean proof (the paper's own proof is by hand: cyclotomic valuations and the referee's axis argument)",
    done: [["lean/CIRISHolon/PeriodsAllL.lean", "divisor_occurs, three_six_occur, period_set_32, table_32", "every divisor occurs and 3, 6 occur when 8 divides L, for every L; the exclusion and the table at L = 32 (PeriodsAllL)"], ["lean/CIRISHolon/PeriodsExclusion.lean", "exclusion_two_pow, period_set_two_pow", "the exclusion for L a power of two (PeriodsExclusion)"]],
    why: "Computation C.7 says: \"Owed: the period set's exclusion and the count of periods for general L\"", extraGrounds: [{ role: "source", ref: place("conformance/m1/M1_STANDING.md", "lines 75-80"), how: "M1's standing: DISC-02 and DISC-02-count NARROWER, the exclusion and the count for general L owed" }] });
  pushTest({ id: testId("comp:C.7", "first_run"), tested: "comp:C.7", about: "model", groups: ["computation"], state: "open",
    says: "Owed: the first run of one of the series' computations, F8's CONTACT-EQUIV-1, scoped and not built.",
    what: "F8's first run, CONTACT-EQUIV-1, on the kernel", confirms: "the run made and its record equal to the paper's numbers", kills: "the run's record differs from the numbers the paper quotes", decided: "the run, made and replayed",
    why: "Computation C.7 says: \"Owed: ... the first run of one of the papers' computations\"", extraGrounds: [{ role: "source", ref: place("conformance/m1/M1_STANDING.md", "line 82"), how: "M1's standing: F8's first run, CONTACT-EQUIV-1, scoped, not built" }] });
}
// the registered checks of the walk and its engine not yet read (Remark 2.34): each its own stake's outcomes
for (const p of (resultOf.get("rem:2.34") || { stake: [] }).stake) {
  const e = stakeOf.get(p) || {};
  if (e.read || !e.frozen) continue;
  const slug = path.basename(p, ".md").toLowerCase().replace(/_stake$/, "").replace(/[^a-z0-9]+/g, "_");
  pushTest({ id: testId("rem:2.34", slug), tested: "rem:2.34", about: "instrument", groups: ["computation"], state: "registered",
    says: `Owed: the read of ${path.basename(p, ".md")}, a registered check of the walk and its engine${e.blind ? " (sealed; by its question only)" : ""}.`,
    what: e.blind ? `${e.title} (sealed, by its question only)` : e.title, confirms: "the stake's own outcomes, written before the run (not restated here)", kills: "the stake's own kill lines, written before the run (not restated here)", decided: "the stake's run and read",
    regs: [p], why: "Remark 2.34 lists it among the registered checks that wait to be read" });
}
out.push(...testRecs); links.push(...testLinks);
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const r of [...out, ...links]) fs.writeFileSync(path.join(OUT, `${r.id}.json`), JSON.stringify(r, null, 1) + "\n");
const byKind = {}; for (const r of out) byKind[r.kind] = (byKind[r.kind] || 0) + 1;
const byRel = {}; for (const l of links) byRel[l.relation] = (byRel[l.relation] || 0) + 1;
process.stdout.write(`${out.length} statements (${Object.entries(byKind).map(([k, n]) => `${n} ${k}`).join(", ")}), ${links.length} links (${Object.entries(byRel).map(([k, n]) => `${n} ${k}`).join(", ")}), from ${PAPER} at ${COMMIT.slice(0, 8)}\n`);
