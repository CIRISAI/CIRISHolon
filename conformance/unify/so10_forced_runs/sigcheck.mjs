// SO10-FORCED-1, gate G4 (signature and body). Written at the run, 2026-12-19, by the CIRISHolon
// forward study. Usage, from the repository root:
//   node conformance/unify/so10_forced_runs/sigcheck.mjs            the gate
//   node conformance/unify/so10_forced_runs/sigcheck.mjs --plant    plant P-G4 (parityBit's body p.1)
//
// What it does (the stake, section 7, G4): lists every def, abbrev, instance, structure and theorem
// of both draft files at the frozen commit (lean/CIRISHolon/SO10ForcedDraft.lean and
// lean/CIRISHolon/SO10ForcedOwed.lean, read with `git show <frozen>:<path>`), by fully qualified
// name, and compares each statement and body with lean/CIRISHolon/SO10Forced.lean, token for token
// (comments stripped). A body that was `sorry` in the draft may be replaced by any body without
// `sorry`; every other body must be equal. It pins the sha256 of Forced.lean and StraightLine.lean at
// the frozen commit and in the tree. The gate is green when there are 0 differences and both hashes
// are equal. Declarations of the frozen file that are in neither draft file are listed as ADDED; an
// added declaration that is not a theorem (a def, abbrev, instance or structure) counts as a
// difference, since it could change what a statement means; an added theorem cannot. Import lines and
// standalone `set_option` commands (resource limits) are listed and do not count.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const FROZEN = "7c4b7330d43687e7a51b32f2f1f8db4d73230e8e";
const DRAFTS = ["lean/CIRISHolon/SO10ForcedDraft.lean", "lean/CIRISHolon/SO10ForcedOwed.lean"];
const TARGET = "lean/CIRISHolon/SO10Forced.lean";
const PINS = {
  "lean/CIRISHolon/Forced.lean": ["eb5749ae", "e04f2e4"],
  "lean/CIRISHolon/StraightLine.lean": ["29f6d5c1", "2ad45"],
};
const plant = process.argv.includes("--plant");

const git = (args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 26 });
const sha = (s) => createHash("sha256").update(s).digest("hex");

function stripComments(src) {
  let out = "", i = 0, depth = 0;
  while (i < src.length) {
    if (src.startsWith("/-", i)) { depth++; i += 2; continue; }
    if (depth > 0 && src.startsWith("-/", i)) { depth--; i += 2; continue; }
    if (depth > 0) { out += src[i] === "\n" ? "\n" : " "; i++; continue; }
    if (src.startsWith("--", i)) { while (i < src.length && src[i] !== "\n") i++; continue; }
    if (src[i] === '"') { // string literal
      let j = i + 1;
      while (j < src.length && src[j] !== '"') j += src[j] === "\\" ? 2 : 1;
      out += src.slice(i, j + 1); i = j + 1; continue;
    }
    out += src[i++];
  }
  return out;
}

const tokenize = (s) => s.match(/"(?:[^"\\]|\\.)*"|[A-Za-z_Ͱ-Ͽᴀ-ᶿ][A-Za-z0-9_'!?.Ͱ-Ͽ₀-ₜ]*|[0-9]+|:=|\S/gu) || [];

const KW = /^(theorem|lemma|def|abbrev|instance|structure)\b/;
const TOP = /^(theorem|lemma|def|abbrev|instance|structure|namespace|end|open|set_option|#print|import|section|variable|noncomputable|private|protected|@\[|example)\b|^#|^@\[/;

// Split a comment-stripped file into top-level items; return declarations with qualified names.
function decls(src) {
  const lines = stripComments(src).split("\n");
  const ns = [];
  const items = [];
  let cur = null, imports = [];
  const standalone = [];
  const flush = () => { if (cur) { items.push(cur); cur = null; } };
  for (const line of lines) {
    if (TOP.test(line)) {
      flush();
      let m;
      if ((m = line.match(/^namespace\s+(\S+)/))) { ns.push(m[1]); continue; }
      if ((m = line.match(/^end\s+(\S+)/))) { ns.pop(); continue; }
      if (line.startsWith("import ")) { imports.push(line.trim()); continue; }
      if (line.startsWith("set_option") && /\bin\s*$/.test(line)) { cur = { ns: [...ns], text: line + "\n", pre: true }; continue; }
      if (line.startsWith("set_option")) { standalone.push([...ns, line.trim()].join(" : ")); continue; }
      cur = { ns: [...ns], text: line + "\n" };
      continue;
    }
    if (cur) cur.text += line + "\n";
  }
  flush();
  // merge `set_option ... in` prefixes into the declaration that follows
  const merged = [];
  for (let k = 0; k < items.length; k++) {
    let it = items[k];
    let prefix = "";
    while (it.pre && k + 1 < items.length) { prefix += it.text; it = items[++k]; }
    merged.push({ ...it, prefix });
  }
  const out = [];
  for (const it of merged) {
    const t = it.text.trimStart();
    const m = t.match(KW);
    if (!m) continue;
    const kind = m[1];
    const toks = tokenize(t);
    let name;
    if (kind === "instance") {
      const sigEnd = toks.indexOf(":=");
      name = "instance[" + toks.slice(1, sigEnd < 0 ? toks.length : sigEnd).join(" ") + "]";
    } else name = toks[1];
    const qual = [...it.ns, name].join(".");
    // statement: tokens up to the first top-level `:=` (or `where`/`|` for structures and pattern defs)
    let cut = toks.indexOf(":=");
    if (kind === "structure") cut = toks.length;
    if (cut < 0) { // equation-compiler definitions: statement up to the first `|` at line start
      const j = toks.indexOf("|");
      cut = j < 0 ? toks.length : j;
    }
    const prefixToks = tokenize(it.prefix);
    out.push({ kind, qual, stmt: toks.slice(0, cut), body: toks.slice(cut), prefix: prefixToks });
  }
  return { decls: out, imports, standalone };
}

const isSorryBody = (body) => {
  const b = body.filter((x) => x !== ":=" && x !== "by");
  return b.length === 1 && b[0] === "sorry";
};

let failures = 0;
const report = [];
const say = (s) => report.push(s);

// hashes
for (const [p, [pre, suf]] of Object.entries(PINS)) {
  const atFrozen = sha(git(["show", `${FROZEN}:${p}`]));
  const inTree = sha(readFileSync(p, "utf8"));
  const ok = atFrozen === inTree && atFrozen.startsWith(pre) && atFrozen.endsWith(suf);
  say(`pin\t${p}\tfrozen=${atFrozen}\ttree=${inTree}\t${ok ? "equal" : "DIFFERENT"}`);
  if (!ok) failures++;
}

const draftDecls = new Map();
const draftImports = [];
for (const p of DRAFTS) {
  const { decls: ds, imports } = decls(git(["show", `${FROZEN}:${p}`]));
  draftImports.push(...imports.map((i) => `${p}: ${i}`));
  for (const d of ds) {
    if (draftDecls.has(d.qual)) { say(`duplicate-in-drafts\t${d.qual}`); failures++; }
    draftDecls.set(d.qual, { ...d, file: p });
  }
}

let frozenSrc = readFileSync(TARGET, "utf8");
if (plant) {
  const before = "decide (Allowed (p.1, p.2.1, p.2.2.1, p.2.2.2, true))";
  if (!frozenSrc.includes(before)) { console.log("plant\tP-G4\tcould not place the mutation"); process.exit(2); }
  frozenSrc = frozenSrc.replace(before, "p.1");
  say("plant\tP-G4\tparityBit's body replaced by p.1 (in memory only)");
}
const { decls: fds, imports: fimports, standalone: fopts } = decls(frozenSrc);
const frozenDecls = new Map();
for (const d of fds) {
  if (frozenDecls.has(d.qual)) { say(`duplicate-in-frozen\t${d.qual}`); failures++; }
  frozenDecls.set(d.qual, d);
}

let compared = 0, sorryReplaced = 0, diffs = 0;
const eq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
for (const [q, d] of draftDecls) {
  const f = frozenDecls.get(q);
  if (!f) { say(`MISSING\t${q}`); diffs++; continue; }
  compared++;
  if (f.kind !== d.kind) { say(`KIND\t${q}\t${d.kind} -> ${f.kind}`); diffs++; }
  if (!eq(f.stmt, d.stmt)) { say(`STATEMENT\t${q}\tdraft: ${d.stmt.join(" ")}\n\t\tfrozen: ${f.stmt.join(" ")}`); diffs++; }
  if (isSorryBody(d.body)) {
    const usesSorry = f.body.includes("sorry") || f.body.includes("sorryAx") || f.body.includes("admit");
    if (usesSorry) { say(`STILL-SORRY\t${q}`); diffs++; }
    else { sorryReplaced++; say(`sorry-replaced\t${q}`); }
  } else {
    if (!eq(f.body, d.body)) { say(`BODY\t${q}\tdraft: ${d.body.join(" ").slice(0, 400)}\n\t\tfrozen: ${f.body.join(" ").slice(0, 400)}`); diffs++; }
    if (!eq(f.prefix, d.prefix)) { say(`OPTIONS\t${q}\tdraft: ${d.prefix.join(" ")}\tfrozen: ${f.prefix.join(" ")}`); diffs++; }
  }
}
const added = [...frozenDecls.values()].filter((d) => !draftDecls.has(d.qual));
for (const a of added) {
  const ok = a.kind === "theorem" || a.kind === "lemma";
  say(`ADDED\t${a.kind}\t${a.qual}\t${ok ? "theorem (proof helper; cannot change a statement)" : "NOT A THEOREM: counts as a difference"}`);
  if (!ok) diffs++;
}
for (const i of draftImports) say(`import-draft\t${i}`);
for (const i of fimports) say(`import-frozen\t${i}`);
for (const o of fopts) say(`option-standalone-frozen\t${o}`);

failures += diffs;
console.log(report.join("\n"));
console.log(`summary\tdeclarations in the drafts: ${draftDecls.size}\tcompared: ${compared}\tsorry replaced: ${sorryReplaced}\tadded theorems: ${added.filter((a) => a.kind === "theorem" || a.kind === "lemma").length}\tdifferences: ${diffs}\tpin failures: ${failures - diffs}`);
console.log(`G4\t${failures === 0 ? "GREEN" : "RED"}${plant ? "\t(plant run: RED is the plant convicted)" : ""}`);
process.exit(failures === 0 ? 0 : 1);
