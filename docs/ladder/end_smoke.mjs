// The checks for the story's two end pages, docs/ladder/predictions.html ("Predictions") and
// docs/ladder/scientists.html ("For scientists"). Node, no dependencies; run from anywhere:
//
//   node docs/ladder/end_smoke.mjs
//
// (a) every number on either page is a number that appears in FRAME.md, PREDICTIONS.md or one of the
//     cited records (the list SOURCES below); commit and digest tokens in `.hash` are checked apart;
// (b) every GitHub link on the pages points at a path that exists in the tree, or, pinned to a commit,
//     at a path that commit holds in this history; the scientists page's
//     other links off the repository are the paper's archive (ARCHIVE below), and the three
//     declaration digests on the scientists page are the files' SHA-256 and the prefixes HOLONS.md lists;
// (c) all sixteen predictions are on both pages;
// (d) the plain page: no sentence over 15 words, no digit, symbol or unit outside the small number
//     lines (class `num`) and experiment names (class `name`);
// (e) both pages have the two foot buttons and they resolve to files.
// Also: the fact line is said once per page, the voice words are absent, and the pages request nothing.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const GH = "https://github.com/CIRISAI/CIRISHolon/blob/main/";
const rd = p => fs.readFileSync(path.join(root, p), "utf8");
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; } else { fails++; console.log("FAIL  " + m); } };
const say = m => console.log(m);

const SOURCES = [
  "FRAME.md", "PREDICTIONS.md", "README.md", "OBJECT.md", "STEELMAN.md", "STANCE.md", "conformance/sources/SOURCES1.md", "formal/tla/README.md", "conformance/omega/DBETA1_RESULTS.md", "conformance/omega/FIRST_HEAT2_STAKE.md", "conformance/omega/RIPPLES1_STAKE.md", "conformance/omega/RIPPLES1_AMEND1.md", "conformance/omega/RIPPLES2_STAKE.md", "conformance/omega/NODES_READ1_RESULTS.md", "conformance/omega/COLOUR1_RESULTS.md", "conformance/omega/DIAL2_RESULTS.md", "conformance/omega/BEAT_CYCLE1_RESULTS.md", "conformance/sources/SOURCES2.md", "conformance/unify/ONE_CONTENT1_RESULTS.md", "conformance/ARITH1_RESULTS.md", "archive/2026-12-02/OBJECT.md", "archive/2026-12-02/CAMPAIGNS.md", "archive/2026-12-02/STANCE.md", "conformance/omega/CELL_WIDTH1_RESULTS.md", "conformance/omega/FRAME_CHECKS1_RESULTS.md", "conformance/omega/FRAME_WORDS1_RESULTS.md", "conformance/omega/FRAME_DERIVE1_RESULTS.md", "conformance/omega/FRAME_SIXTEEN1_RESULTS.md", "conformance/omega/FRAME_THIRDS1_RESULTS.md",
  "conformance/omega/FRAME_SUMMARY.txt", "conformance/omega/FRAME_JOIN1_RESULTS.md",
  "conformance/baryo/overshoot1/CONST_TAU_WALK.md", "conformance/unify/RUNNING1_RESULTS.md",
  "conformance/unify/CHARGES1_RESULTS.md", "conformance/unify/ORDER_LIMIT1_RESULTS.md",
  "conformance/unify/LINKS1_STAKE.md", "conformance/unify/CELL1_RESULTS.md", "conformance/unify/TRIPLET_C1_RESULTS.md", "conformance/unify/RCHARGES1_RESULTS.md", "conformance/unify/SPLIT1_RESULTS.md", "conformance/unify/CELL1_STAKE.md",
  "conformance/rank/STABFID6B_PREREG.md", "conformance/crystal/VACUUM_GAP1_RESULTS.md",
  "standard/registry/cosmos.frame.json", "standard/registry/cosmos.frame_walk.json", "standard/registry/cosmos.frame_join.json",
  "conformance/unify/LORENTZ1_RESULTS.md", "PRIOR_ART.md", "conformance/unify/GROUP1_RESULTS.md", "conformance/unify/GENERATIONS1_RESULTS.md", "conformance/unify/LINKS1_RESULTS.md", "conformance/unify/MASSES1_RESULTS.md", "conformance/unify/SPECTRUM1_RESULTS.md", "conformance/unify/TRIPLET1_RESULTS.md", "conformance/rank/STABFID45_RESULTS.md",
  "engine/kernel/S0_RESULTS.md", "engine/kernel/S1_RESULTS.md", "engine/kernel/S2_RESULTS.md", "engine/kernel/S3_RESULTS.md", "engine/kernel/S4_RESULTS.md",
  "CAMPAIGNS.md", "conformance/omega/FRAME_JOIN1_STAKE.md", "engine/crates/holon-closure/src/frame.rs", "conformance/unify/LORENTZ2_RESULTS.md", "conformance/unify/LORENTZ3C_ROUTE_R.md", "conformance/BENCHMARKS.md", "conformance/rank/WITNESS_EQUIVALENCE.md",
  "papers/one_walk/one_walk.tex", "conformance/omega/NU_GAPS1_STAKE.md", "conformance/sources/SOURCES3.md",
];
// The paper's archive, the only links off the repository besides the stabrank board: its three DOIs, its
// two Zenodo records, the author's ORCID iD as the record gives it, and the two archived tags. The identifiers in
// these links are numbers the scientists page shows.
const ARCHIVE = [
  "https://doi.org/10.5281/zenodo.25430562", "https://doi.org/10.5281/zenodo.25430729",
  "https://zenodo.org/records/25430729", "https://orcid.org/0009-0005-2860-3676",
  "https://github.com/CIRISAI/CIRISHolon/tree/one-walk",
  "https://doi.org/10.5281/zenodo.25807179", "https://zenodo.org/records/25807179",
  "https://github.com/CIRISAI/CIRISHolon/tree/one-walk-2026-12-30",
];
const NUM = /(?<![A-Za-z_\d])\d[\d,]*(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z_])/g;
const norm = t => t.replace(/,/g, "");
const known = new Set();
// Opposite spins after six coincident turns. Check the rounded final value
// independently of both the SIMD module and the text on the page.
const exchangePercent = (100 * Math.sin(6 * Math.PI / 48) ** 2).toFixed(2);
known.add(exchangePercent);
let allSrc = "";
for (const s of SOURCES) { const t = rd(s); allSrc += t + "\n"; for (const m of t.matchAll(NUM)) known.add(norm(m[0])); }
for (const u of ARCHIVE) for (const m of u.matchAll(NUM)) known.add(norm(m[0]));
say(`sources (${SOURCES.length}): ${SOURCES.join(", ")}`);

const PAGES = { plain: "docs/ladder/predictions.html", sci: "docs/ladder/scientists.html" };
const html = {}; for (const [k, p] of Object.entries(PAGES)) { ok(fs.existsSync(path.join(root, p)), `${p} exists`); html[k] = rd(p); }
ok(html.sci.includes(`sin²(<i>n</i>π/48), reaching ${exchangePercent}%`), "the encounter's final exchange matches the contact law");

const decode = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const stripSkip = (h, classes) => {
  // remove whole elements carrying one of the classes (they are never nested in these pages)
  const re = new RegExp(`<(\\w+)[^>]*class="[^"]*\\b(?:${classes.join("|")})\\b[^"]*"[^>]*>[\\s\\S]*?</\\1>`, "g");
  return h.replace(re, " ");
};
const body = h => h.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<script[\s\S]*?<\/script>/g, "");
const lines = h => decode(body(h).replace(/<\/(p|li|dd|dt|h1|h2|h3|a|td|th|pre|div)>|<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "")).split("\n").map(s => s.replace(/\s+/g, " ").trim()).filter(Boolean);

// (a) numbers
for (const [k, h] of Object.entries(html)) {
  const text = lines(stripSkip(h, ["hash", "credit"])).join("\n");
  const toks = [...text.matchAll(NUM)].map(m => norm(m[0]));
  const bad = [...new Set(toks.filter(t => !known.has(t)))];
  ok(bad.length === 0, `(a) ${k}: numbers not in any source: ${bad.join(" ")}`);
  say(`(a) ${k}: ${toks.length} numbers checked, ${new Set(toks).size} distinct, ${bad.length} not found in a source`);
  // commit tokens
  for (const m of h.matchAll(/<code class="hash">([0-9a-f]{7,8})<\/code>/g)) {
    const inSrc = allSrc.includes(m[1]);
    let inGit = false; try { execFileSync("git", ["-C", root, "cat-file", "-e", m[1] + "^{commit}"], { stdio: "ignore" }); inGit = true; } catch {}
    ok(inSrc || inGit, `(a) ${k}: commit ${m[1]} is in a source or the repository`);
  }
}

// (b) links
// A link pinned to a commit (a registration record as it was frozen) names a commit in this branch's
// history and a path that commit holds.
const PIN = /^https:\/\/github\.com\/CIRISAI\/CIRISHolon\/blob\/([0-9a-f]{7,40})\/([^#]+)/;
const pinHolds = l => {
  const [, rev, p] = l.match(PIN);
  try {
    execFileSync("git", ["-C", root, "merge-base", "--is-ancestor", rev, "HEAD"], { stdio: "ignore" });
    execFileSync("git", ["-C", root, "cat-file", "-e", `${rev}:${decodeURI(p)}`], { stdio: "ignore" });
    return true;
  } catch { return false; }
};
for (const [k, h] of Object.entries(html)) {
  const links = [...h.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  const gh = links.filter(l => l.startsWith(GH));
  let missing = gh.filter(l => !fs.existsSync(path.join(root, decodeURI(l.slice(GH.length).split("#")[0]))));
  ok(missing.length === 0, `(b) ${k}: GitHub paths missing from the tree: ${missing.join(" ")}`);
  const badPins = links.filter(l => PIN.test(l) && !pinHolds(l));
  ok(badPins.length === 0, `(b) ${k}: links pinned to a commit outside this history, or to a path it does not hold: ${badPins.join(" ")}`);
  const other = links.filter(l => !l.startsWith(GH) && !PIN.test(l) && !l.startsWith("#") && !/^[a-z]+\.html$/.test(l) && l !== "../frame/" && !l.startsWith("https://github.com/unitaryfoundation/stabrank") && !(k === "sci" && ARCHIVE.includes(l)));
  ok(other.length === 0, `(b) ${k}: unexpected links: ${other.join(" ")}`);
  say(`(b) ${k}: ${gh.length} GitHub links (${new Set(gh).size} distinct), all paths exist: ${missing.length === 0}`);
}
{ // declarations and digests
  const holons = rd("standard/HOLONS.md");
  for (const id of ["cosmos.frame", "cosmos.frame_walk", "cosmos.frame_join"]) {
    const sha = crypto.createHash("sha256").update(fs.readFileSync(path.join(root, `standard/registry/${id}.json`))).digest("hex");
    ok(html.sci.includes(sha), `(b) the scientists page lists the SHA-256 of ${id}`);
    const row = holons.split("\n").find(l => l.startsWith("| `" + id + "` "));
    ok(row && row.includes("`" + sha.slice(0, 16)), `(b) HOLONS.md lists ${id} with the digest prefix ${sha.slice(0, 16)}`);
    ok(html.sci.includes(`${GH}standard/registry/${id}.json`), `(b) the scientists page links ${id}`);
  }
}

// (c) the sixteen
const plainCards = {}, sciRows = {};
for (const m of html.plain.matchAll(/<article class="card" data-p="(\d+)">[\s\S]*?<h3>([\s\S]*?)<\/h3>[\s\S]*?<\/article>/g)) plainCards[m[1]] = decode(m[2]);
for (const m of html.sci.matchAll(/<tr data-p="(\d+)">/g)) sciRows[m[1]] = true;
for (let n = 1; n <= 16; n++) {
  ok(plainCards[n], `(c) plain page has prediction ${n}`);
  ok(sciRows[n], `(c) scientists page has prediction ${n}`);
}
ok(Object.keys(plainCards).length === 16 && Object.keys(sciRows).length === 16, "(c) exactly sixteen on each page");
say(`(c) ${Object.keys(plainCards).length} cards on the plain page, ${Object.keys(sciRows).length} rows on the scientists page`);
{ // the plain page's groups are PREDICTIONS.md's
  const groups = [...rd("PREDICTIONS.md").matchAll(/^## (In the sky|At colliders|Deep underground|In the laboratory|When matter began|Staked in the engine, reading now)$/gm)].map(m => m[1]);
  const mine = [...html.plain.matchAll(/<section aria-labelledby="g-[^"]+">\s*<h2[^>]*>([^<]+)<\/h2>/g)].map(m => m[1]);
  ok(groups.length === 6 && mine.length === 6, `(c) six groups (${groups.length} in PREDICTIONS.md, ${mine.length} here)`);
  ok(mine.slice(0, 5).join("|") === groups.slice(0, 5).join("|"), "(c) the first five group names are PREDICTIONS.md's");
  ok(mine[5] === "Being worked out in the engine now", "(c) the sixth group is the engine's");
}

// (d) the plain page
{
  const t = stripSkip(html.plain, ["num", "name", "credit"]);
  const ls = lines(t);
  let worst = 0, worstS = "", n = 0, digits = [], syms = [], units = [], voice = [];
  for (const line of ls) {
    for (const s of line.split(/(?<=[.!?])\s+/)) {
      if (!s) continue; n++;
      const w = s.split(/\s+/).filter(Boolean).length;
      if (w > worst) { worst = w; worstS = s; }
      if (w > 15) ok(false, `(d) sentence over 15 words (${w}): ${s}`);
      if (/\d/.test(s)) digits.push(s);
      if (/[%=\/²³×÷±°√∑π<>^]/.test(s)) syms.push(s);
      if (/\b(GeV|TeV|MeV|meV|eV|km|Mpc|Gyr|kg|m\/s)\b/.test(s)) units.push(s);
      if (/\b(may|might|could|perhaps|possibly)\b/i.test(s)) voice.push(s);
    }
  }
  ok(digits.length === 0, `(d) digits outside the number lines: ${digits.join(" | ")}`);
  ok(syms.length === 0, `(d) symbols in sentences: ${syms.join(" | ")}`);
  ok(units.length === 0, `(d) units in sentences: ${units.join(" | ")}`);
  ok(voice.length === 0, `(d) hedging words: ${voice.join(" | ")}`);
  say(`(d) plain page: ${n} sentences, longest ${worst} words ("${worstS}"), digits outside number lines ${digits.length}`);
  // each prediction card has the number line and a who line
  for (const m of html.plain.matchAll(/<article class="card" data-p="(\d+)">([\s\S]*?)<\/article>/g))
    ok(/<p class="who">/.test(m[2]) && /<p class="num">/.test(m[2]), `(d) card ${m[1]} has a who line and a number line`);
}
{ // the scientists page's voice
  const text = lines(html.sci).join("\n");
  const voice = [...text.matchAll(/\b(may|might|could|perhaps|possibly)\b/gi)].map(m => m[0]);
  ok(voice.length === 0, `scientists page hedging words: ${voice.join(" ")}`);
}

// (e) the foot buttons
for (const [k, want] of [["plain", [["For scientists", "scientists.html"], ["Back to the story", "index.html"]]], ["sci", [["Predictions", "predictions.html"], ["Back to the story", "index.html"]]]]) {
  const nav = (html[k].match(/<nav class="feet"[\s\S]*?<\/nav>/) || [""])[0];
  for (const [label, href] of want) {
    ok(new RegExp(`<a class="btn[^"]*" href="${href}">${label}</a>`).test(nav), `(e) ${k}: foot button "${label}" -> ${href}`);
    ok(fs.existsSync(path.join(root, "docs/ladder", href)), `(e) ${k}: ${href} resolves to a file`);
  }
}
say("(e) both pages: two foot buttons each, targets resolve");

// the page contract
for (const [k, h] of Object.entries(html)) {
  ok(/<meta name="viewport" content="width=device-width, initial-scale=1">/.test(h), `${k}: viewport meta`);
  ok(/prefers-color-scheme:dark/.test(h), `${k}: dark scheme`);
  ok(!/<script|<link|@import|url\(|src=|<img|<iframe/i.test(h), `${k}: no script, stylesheet link, image or other request`);
  const fact = (decode(body(h)).match(/Measured in a model of how matter began, run in this repository's engine/g) || []).length;
  ok(fact === 1, `${k}: the fact line is said once (${fact})`);
  ok(/<a class="skip"/.test(h) && /<main id="main">/.test(h) && /<h1>/.test(h), `${k}: skip link, main, h1`);
}
say(`end_smoke: ${passes} checks pass, ${fails} fail`);
process.exit(fails ? 1 : 0);
