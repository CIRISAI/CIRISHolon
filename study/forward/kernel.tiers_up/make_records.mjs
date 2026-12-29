// The Study statements of the kernel's tiers up from the hadron, one group a tier: the nucleus, the bench, the exact
// solve of a molecule's electrons, the pair of molecules, the molecule's law, its seventh column with the fit of its
// numbers, the law grown from the pairs that its own walk visits, three molecules solved at once, what the third
// adds in the law of the step, a clock for each part of the force, one, two and three waters in a wider space and at
// that space's limit, what their arms give back to a neighbour, the law that joins that space, the law in which the
// whole liquid answers, three waters at their own space's limit and past second order, what pulls a water's arm,
// what a water answers to all of its neighbours at once and what it adds when their arms answer too, what two
// neighbours pull together on the field's own answer, a pair's inner electrons and light's first order, the
// electrons' lag behind the moving nuclei, the law that sees a neighbour finer, the nuclei's motion held in counts,
// the walk that keeps each molecule's spread, the ring of copies that referees that motion, the chain that lays the
// cube's sheet from a walk, that sheet in counts, that count with the walk's step right, heavy water beside ordinary
// water, a trial law's walks beside real water, the final law with each part of its answer apart, that law's walks
// beside real water, the cube's sheet read from walks with the nuclei's width in them, what the final law leaves out
// past three waters, the water cube page's two waters, that page's falls and its smooth picture, what slips from
// layer to layer in the cube's water, the air's push on the cells of it that are open to the air, that water pressed
// between its walk's two walls until it is ice VI and ice VII, the melting of those two ices read again where no
// wall touches them, that page on the pressed water's sheet, with both ices in its cube and at the end of its zoom,
// that page's buttons and the white on its water, what one very short beat does to that water, the lines that its
// drawer left in the froth, the nucleus's weak side with one word turned, two nitrogen molecules with the law of
// their pull, and the row of the cube's clock read from the walk of its molecules. Two groups more hold the trials a
// tier's brief stands on: one pair of molecules solved from end to end, and the fit of the law's numbers. Code only.
// Each number is read from a module's exports, from a pinned results file or from a run's or a trial's log, and none
// is typed here.
//
// usage: node study/forward/kernel.tiers_up/make_records.mjs [options]
//   --commit SHA    the commit the grounds name, for each file whose bytes it holds (default: git rev-parse HEAD)
//   --store DIR     the harvested store (default: $STUDY_STORE, else store_default of tools/evidence/config.json)
//   --only a,b      these groups alone, of nucleus, bench, exact, pair, law, crossing, grown, third, trio, looks,
//                   wide, limit, arms, joined, whole, deep, natural, next, pulls, summed, shared, fields, inner, lag,
//                   fine, motion, spread, ring, sheet, counted, step, heavy, trial, final, walked, kept, past, page,
//                   shown, cells, tow, open, pressed, cores, squeezed, white, sliver, lines, weak, nitrogen, row,
//                   pair_trial and crossing_trial
//   --gates g=N/M   a group's green tests, where no results file names them or in the place of its count
//   --plants g=N/M  a group's caught faults, the same way
//   --time          time the modules again; without it a reading in evidence/ stands while the module's bytes do
//   --search        search the stores again for a force between two nucleons; without it evidence/'s search stands
//   --kernel DIR    the kernel's folder (default: engine/kernel)
//   --out DIR       the folder that takes records/, cited/ and evidence/ (default: this one)
// The records of a group take the place of that group's older ones. A group is left out while its module is absent,
// or while no count of its gate is on record: a reading of a module with no gate has no control. Its older records
// stay, and the last line names it. So is a group whose files have moved on: `page` and `shown` tell an older page,
// and `pressed` tells the first edition of tier S6b. The second edition is told by `cores`. It holds what that
// edition reads otherwise, with a link to each record of `pressed` that it corrects or narrows, and the records of
// `pressed` stay as they are.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../../..");
const EXP = "kernel.tiers_up", REPO = "CIRISAI/CIRISHolon", AUTHOR = "CIRISHolon forward study, Claude";
const UNREVIEWED = "Unreviewed: no review of this statement is on record.";
const TODAY = new Date().toISOString().slice(0, 10);
const TASK = {
  f8: "CIRISHolon GANTT.md F8: Prove implementation equivalence",
  f12: "CIRISHolon GANTT.md F12: reconcile the scorecard, campaigns and evidence (CAMPAIGNS.md item 28 and the " +
    "milestone of the water cube)",
};
const TIER = {
  nucleus: { make: nucleus, module: "kernel_s3c.wasm", tag: "3c", results: "S3C_RESULTS.md" },
  bench: { make: bench, module: "kernel_s5k.wasm", tag: "5k", results: "S5K_RESULTS.md" },
  exact: { make: exact, module: "kernel_s4e.wasm", tag: "4e", results: "S4E_RESULTS.md" },
  pair: { make: pair, module: "kernel_s4p.wasm", tag: "4p", results: "S4P_RESULTS.md" },
  law: { make: law, module: "kernel_s5l.wasm", tag: "5l", results: "S5L_RESULTS.md" },
  crossing: { make: crossing, module: "kernel_s5x.wasm", tag: "5x", results: "S5X_RESULTS.md" },
  grown: { make: grown, module: "kernel_s5y.wasm", tag: "5y", results: "S5Y_RESULTS.md" },
  third: { make: third, module: "kernel_s4t.wasm", tag: "4t", results: "S4T_RESULTS.md" },
  trio: { make: trio, module: "kernel_s5z.wasm", tag: "5z", results: "S5Z_RESULTS.md" },
  looks: { make: looks, module: "kernel_s5o.wasm", tag: "5o", results: "S5O_RESULTS.md" },
  wide: { make: wide, module: "kernel_s4b.wasm", tag: "4b", results: "S4B_RESULTS.md" },
  limit: { make: limit, module: "kernel_s4l.wasm", tag: "4l", results: "S4L_RESULTS.md" },
  arms: { make: arms, module: "kernel_s4d.wasm", tag: "4d", results: "S4D_RESULTS.md" },
  joined: { make: joined, module: "kernel_s5j.wasm", tag: "5j", results: "S5J_RESULTS.md" },
  whole: { make: whole, module: "kernel_s5u.wasm", tag: "5u", results: "S5U_RESULTS.md" },
  deep: { make: deep, module: "kernel_s4w.wasm", beside: "kernel_s4c.wasm", tag: "4w", results: "S4W_RESULTS.md" },
  natural: { make: natural, module: "kernel_s4n.wasm", tag: "4n", results: "S4N_RESULTS.md" },
  next: { make: nextSpace, module: "kernel_s4h.wasm", tag: "4h", results: "S4H_RESULTS.md" },
  pulls: { make: pulls, module: "kernel_s4r.wasm", tag: "4r", results: "S4R_RESULTS.md" },
  summed: { make: summed, module: "kernel_s4m.wasm", tag: "4m", results: "S4M_RESULTS.md" },
  shared: { make: shared, module: "kernel_s4s.wasm", tag: "4s", results: "S4S_RESULTS.md" },
  fields: { make: fields, module: "kernel_s4f.wasm", tag: "4f", results: "S4F_RESULTS.md" },
  inner: { make: inner, module: "kernel_s4i.wasm", tag: "4i", results: "S4I_RESULTS.md" },
  lag: { make: lag, module: "kernel_s4g.wasm", tag: "4g", results: "S4G_RESULTS.md" },
  fine: { make: fine, module: "kernel_s5s.wasm", tag: "5s", results: "S5S_RESULTS.md" },
  motion: { make: motion, module: "kernel_s5n.wasm", tag: "5n", results: "S5N_RESULTS.md" },
  spread: { make: spread, module: "kernel_s5g.wasm", tag: "5g", results: "S5G_RESULTS.md" },
  ring: { make: ring, module: "kernel_s5i.wasm", tag: "5i", results: "S5I_RESULTS.md" },
  sheet: { make: sheet, module: "kernel_s5v.wasm", tag: "5v", results: "S5V_RESULTS.md" },
  counted: { make: countedSheet, trial: "count5v.mjs", results: "COUNTED_RESULTS.md" },
  step: { make: step, module: "kernel_s5c.wasm", tag: "5c", results: "S5C_RESULTS.md" },
  heavy: { make: heavy, trial: "HEAVY_RESULTS.md", results: "HEAVY_RESULTS.md" },
  trial: { make: trial, trial: "TRIAL_WALKS_RESULTS.md", results: "TRIAL_WALKS_RESULTS.md" },
  final: { make: finalLaw, module: "kernel_s5a.wasm", tag: "5a", results: "S5A_RESULTS.md" },
  walked: { make: walked, trial: "FINAL_WALKS_RESULTS.md", results: "FINAL_WALKS_RESULTS.md" },
  kept: { make: keptSheet, module: "kernel_s5e.wasm", tag: "5e", results: "S5E_RESULTS.md" },
  past: { make: pastThree, trial: "PAST_THREE_RESULTS.md", results: "PAST_THREE_RESULTS.md" },
  page: { make: pageNow, trial: "PAGE_RESULTS.md", results: "PAGE_RESULTS.md" },
  shown: { make: shown, trial: "live5h/falls.mjs", results: "PAGE_RESULTS.md" },
  cells: { make: cells, module: "kernel_s5h.wasm", tag: "5h", results: "S5H_RESULTS.md" },
  tow: { make: tow, module: "kernel_s6a.wasm", tag: "6a", results: "S6A_RESULTS.md" },
  open: { make: openToAir, module: "kernel_s6c.wasm", tag: "6c", results: "S6C_RESULTS.md" },
  pressed: { make: pressed, trial: "S6B_RESULTS.md", results: "S6B_RESULTS.md" },
  cores: { make: cores, trial: "S6B_RESULTS.md", results: "S6B_RESULTS.md" },
  squeezed: { make: squeezed, trial: "live5h/scenes.mjs", results: "PAGE_RESULTS.md" },
  white: { make: white, trial: "live5h/browser.cjs", results: "PAGE_RESULTS.md" },
  sliver: { make: sliver, trial: "live5h/slivers.mjs", results: "S6A_RESULTS.md" },
  lines: { make: lines, trial: "live5h/browser.cjs", results: "PAGE_RESULTS.md" },
  weak: { make: weakSide, module: "kernel_s3w.wasm", tag: "3w", results: "S3W_RESULTS.md" },
  nitrogen: { make: nitrogen, module: "kernel_s4a.wasm", beside: "kernel_s4k.wasm", tag: "4a",
    results: "S4A_RESULTS.md" },
  row: { make: row, trial: "s5y_runs/row", results: "ROW_RESULTS.md" },
  pair_trial: { make: pairTrial, trial: "s4p_runs/trial" },
  crossing_trial: { make: crossingTrial, trial: "s5x_runs/trial" },
};

// ---- the options
const OPT = { gates: {}, plants: {} };
for (let a = process.argv.slice(2), i = 0; i < a.length; i++) {
  const k = a[i].replace(/^--/, "");
  if (k === "time" || k === "search") OPT[k] = true;
  else if (k === "gates" || k === "plants") {
    const m = /^(\w+)=(\d+)\/(\d+)$/.exec(a[++i] ?? "");
    if (!m || !TIER[m[1]]) throw new Error(`--${k} takes a group and two counts, as nucleus=8/8`);
    OPT[k][m[1]] = m.slice(2);
  } else if (["commit", "store", "only", "kernel", "out"].includes(k) && a[i + 1]) OPT[k] = a[++i];
  else throw new Error(`no option ${a[i]}`);
}
const git = (...a) => execFileSync("git", ["-C", ROOT, ...a],
  { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
const COMMIT = git("rev-parse", `${OPT.commit ?? "HEAD"}^{commit}`).toString().trim();
const FWD = path.dirname(HERE), OUT = path.resolve(OPT.out ?? HERE);
const KERNEL = path.resolve(OPT.kernel ?? path.join(ROOT, "engine/kernel"));
const CFG = read(path.join(ROOT, "tools/evidence/config.json"));
const STORE = path.resolve(ROOT, OPT.store ?? process.env.STUDY_STORE ?? CFG.store_default);
const OBSERVATORY = path.join(ROOT, "conformance/water_observatory");

// ---- files and what a ground says of them
function read(f) { return JSON.parse(fs.readFileSync(f, "utf8")); }
const kernel = (f) => path.join(KERNEL, f);
const flat = (f) => fs.readFileSync(f, "utf8").replace(/\s+/g, " ");
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const load = (f) => new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(f)), {}).exports;
function write(f, o) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(o, null, 1) + "\n");
}
// where a file is: its commit and path when the commit holds these bytes, else its path alone
const held = new Map();
function at(f) {
  const rel = path.relative(ROOT, f);
  if (!held.has(rel)) {
    let blob = null;
    try { blob = git("show", `${COMMIT}:${rel}`); } catch { /* the commit has no such path */ }
    held.set(rel, blob !== null && blob.equals(fs.readFileSync(f)));
  }
  return held.get(rel) ? `${REPO} ${COMMIT} ${rel}` : rel;
}
// when a result was put on record: its file's commit, else the day given
const since = (f, day) => (fs.existsSync(f) && at(f).startsWith(REPO)
  ? git("log", "-1", "--format=%cI", COMMIT, "--", path.relative(ROOT, f)).toString().trim() : day);
// this tool's own reading, kept with its day; the same reading made again keeps its bytes
function evidence(name, o) {
  const f = path.join(OUT, "evidence", name), { day, ...old } = fs.existsSync(f) ? read(f) : {};
  if (JSON.stringify(old) !== JSON.stringify(o)) write(f, { ...o, day: TODAY });
  return f;
}
// a reading that belongs to its day: evidence/'s own stands until it is asked for again or its key changes
function standing(name, again, key, make) {
  const f = path.join(OUT, "evidence", name);
  const stands = !again && fs.existsSync(f) && Object.entries(key).every(([k, v]) => read(f)[k] === v);
  return stands ? f : evidence(name, { ...key, ...make() });
}

// ---- words and numbers
const big = (n) => Number(n).toLocaleString("en-US");
const WORDS = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const word = (n) => WORDS[n] ?? big(n);
const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
// a small number in plain decimals, as the format has them, to two figures
const plain = (x) => (x === 0 ? "0" : x.toFixed(Math.max(0, 1 - Math.floor(Math.log10(Math.abs(x))))));
const num = (name, value, unit, out_of) =>
  ({ name, value: String(value), unit, ...(out_of && { out_of: String(out_of) }) });
function pick(text, re, whose) {
  const m = re.exec(text);
  if (!m) throw new Error(`${whose} has no words like ${re}`);
  return m.slice(1);
}

// ---- records
const records = [], left = [];
const has = (id) => records.some((r) => r.id === id) || fs.existsSync(path.join(OUT, "records", `${id}.json`));
function put(r) {
  if (records.some((x) => x.id === r.id)) throw new Error(`two records are named ${r.id}`);
  records.push(r);
}
const file = (role, f, how) =>
  ({ role, ref: { file: { alg: "sha-256", value: sha(f) }, at: at(f) }, ...(how && { how }) });
const record = (role, id, how) => ({ role, ref: { record: id }, ...(how && { how }) });
const own = (role, name, how) => (has(`${EXP}.${name}`) ? record(role, `${EXP}.${name}`, how) : null);
// an older record this study stands on or names, copied byte for byte into cited/
function cite(role, id, how) {
  const copy = path.join(OUT, "cited", `${id}.json`);
  const home = [...fs.readdirSync(FWD).filter((d) => d !== EXP).map((d) => path.join(FWD, d, "records")),
    path.join(STORE, "store/records")].map((d) => path.join(d, `${id}.json`)).find((f) => fs.existsSync(f));
  if (home) { fs.mkdirSync(path.dirname(copy), { recursive: true }); fs.writeFileSync(copy, fs.readFileSync(home)); }
  else if (!fs.existsSync(copy)) throw new Error(`no store holds ${id}; name the harvested one with --store`);
  return record(role, id, how);
}
const cited = (id) => read(path.join(OUT, "cited", `${id}.json`));
function statement(name, s) {
  const kind = s.kind ?? "fact", id = `${EXP}.${name}`;
  put({ spec: "ciris/study/0", type: "statement", id, author: AUTHOR, held: "asserted", kind, field: "nature",
    found: s.found, says: s.says, about: { what: s.what ?? "model", name: s.about }, when: `${s.when} ${UNREVIEWED}`,
    strength: { fact: "measured", question: "open", proof: "proved" }[kind], grounds: s.grounds.filter(Boolean), wrong_if: s.wrong_if,
    ...(s.decided_by && { decided_by: s.decided_by }), ...(s.numbers && { numbers: s.numbers }), native: s.native });
  for (const [t, [role, why]] of Object.entries(s.use)) {
    put({ spec: "ciris/study/0", type: "use", id: `${EXP}.use.${t}.${name}`, author: AUTHOR,
      statement: { record: id }, task: TASK[t], method: { missing: "no signed method yet" }, role, why });
  }
}
const link = (from, relation, to, because, keeper) => put({ spec: "ciris/study/0", type: "link",
  id: `${EXP}.${keeper ? `${keeper}.` : ""}${from}.${relation}.${to.split(".").pop()}`, author: AUTHOR,
  from: { record: `${EXP}.${from}` }, relation, to: { record: `${EXP}.${to}` }, because });

// ---- the two statements every tier has: its module held to a referee by bits, and the faults its gate catches
const COUNT = { gates: /`node gate\w+\.mjs[^`]*`[^.|]*?(\d+) of (\d+)/,
  plants: /(?:`node plants\w+\.mjs[^`]*`[^.|]*?|planted fault is caught\*\*: )(\d+) of (\d+)/i };
const results = (g) => (fs.existsSync(kernel(TIER[g].results)) ? flat(kernel(TIER[g].results)) : "");
const counted = (g, what) => OPT[what][g] ?? COUNT[what].exec(results(g))?.slice(1);
// (note: a flag that the gate is read with, a sentence more on the gate and one on its faults, and what the module
// equals its referee on where the results count no call records)
function checks(g, found, note = {}) {
  const T = TIER[g], res = kernel(T.results), text = results(g), mod = kernel(T.module);
  const gate = counted(g, "gates"), caught = counted(g, "plants"), two = T.beside;
  const names = two ? `${T.module} and ${two}` : T.module, module = two ? "modules" : "module";
  const bits = /(?:pins at|each of the) ([\d,]+) (?:call )?records of (?:the )?(\w+) scripts/.exec(text);
  const records_equal = bits?.[1].replace(/,/g, "");
  const given = OPT.gates[g] || OPT.plants[g];
  const run = [text && file("run", res, "the record of the gate's reading and of the planted faults"),
    given && file("run", evidence(`${g}_counts.json`, { module: T.module, module_sha256: sha(mod),
      gates: OPT.gates[g], plants: OPT.plants[g] }), "the counts given to make_records.mjs as arguments"),
    file("run", mod, "the module that was read"), two && file("run", kernel(two), "the module beside it")];
  if (caught) {
    statement(`${g}.plants`, { found, what: "instrument", about: `the planted faults of ${names}`,
      says: `The gate of ${names} catches ${caught[0]} of the ${caught[1]} faults planted in the ${module}.`,
      when: "Each fault is one edit built into a copy of the module, and it is caught when a test of the gate " +
        "reads red. The count speaks of the listed faults and of no other." + (note.plants ?? ""),
      grounds: run.filter(Boolean), wrong_if: `engine/kernel/plants${T.tag}.mjs, run again, leaves one of the caught faults green.`,
      numbers: [num("faults caught", caught[0], "faults", caught[1])], native: { id: `plants${T.tag}.mjs` },
      use: { f8: ["test", "F8 asks for planted faults behind each equality; these are this tier's."] } });
  } else left.push(`${g}.plants (no count in ${T.results} or in --plants)`);
  const pins = kernel(`pins${T.tag}.json`), more = /at the (\w+) last states/.exec(text);
  const states = more ? ` and at the ${more[1]} last states` : "";
  const where = bits && `at ${bits[1]} call records of ${bits[2]} scripts${states}`;
  statement(`${g}.bits`, { found, what: "instrument", about: `${names} against ${two ? "their" : "its"} Rust referee`,
    says: (bits || note.equal ? `${names} ${two ? "equal their" : "equals its"} Rust referee by bits ${where || note.equal}. ` : "") +
      `The gate of ${names} reads ${gate[0]} of ${gate[1]} tests green.`,
    when: `The ${module} ${two ? "are" : "is"} hand-written WebAssembly text and the referee is Rust, and they share no code. The ` +
      "comparison covers the calls of the scripts and no other call. It is a comparison of bits and not a proof." +
      (note.gate ?? ""),
    grounds: [...run, fs.existsSync(pins) && file("run", pins, "what the referee computes at every record"),
      own("control", `${g}.plants`)].filter(Boolean),
    wrong_if: `engine/kernel/gate${T.tag}.mjs${note.flag ?? ""}, run again on these bytes, reads another count of ` +
      "green tests.",
    numbers: [bits && num("call records equal by bits", records_equal, "records", records_equal),
      num("tests green", gate[0], "tests", gate[1])].filter(Boolean),
    native: { id: `gate${T.tag}.mjs`, label: "bits" },
    use: { f8: ["premise", "A second implementation in another language that shares no code, held to the kernel by " +
      "bits, with planted faults: what F8 asks of a kernel tier. No M4 number passes through this tier, and a " +
      "comparison is what F8 calls a check, not its proof."] } });
}

// ---- the time of a call, in one process on this machine: the median, the lowest and the highest of some rounds
function timed(call, rounds, calls) {
  const load_average = Number(os.loadavg()[0].toFixed(2)), t = [];
  for (let r = 0; r < rounds; r++) {
    const s = performance.now();
    for (let i = 0; i < calls; i++) call();
    t.push((performance.now() - s) / calls);
  }
  t.sort((a, b) => a - b);
  return { rounds, calls, median_ms: t[rounds >> 1], lowest_ms: t[0], highest_ms: t.at(-1), load_average };
}
const machine = () => ({ processor: os.cpus()[0].model.replace(/\s+/g, " ").trim(), processors: os.cpus().length,
  system: `${os.platform()} ${os.arch()}`, node: process.version, processes: 1 });
const onMachine = (e) => `One process on one machine on ${e.day}: ${e.processor}, ${e.processors} processors ` +
  `shared with other work, ${e.system}, Node ${e.node}.`;

// ================================================================ the nucleus: kernel_s3c.wasm
// The words of a proton and of a neutron, one of each colour: two ups and a down, an up and two downs (NUCLEUS.md,
// part B4).
const PROTON = [14, 13, 3], NEUTRON = [14, 5, 3];
const ELEMENT = [, "hydrogen", "helium", "lithium", "beryllium", "boron", "carbon", "nitrogen", "oxygen",
  "fluorine", "neon"];
const FORCE = ["two[- ]baryon", "baryon[- ]baryon", "two[- ]nucleon", "nucleon[- ]nucleon", "deuter",
  "nuclear (?:force|potential|binding)",
  "(?:force|potential|interaction|binding)[^.]{0,60}\\b(?:nucleons|baryons|protons)",
  "between (?:two )?(?:nucleons|baryons|protons|nuclei|closed sets|hadrons)"].join("|");

function nucleus(mod) {
  const X = load(mod), D = new DataView(X.memory.buffer), S3 = 0x1E20000;   // S3's declared table
  X.n_init(); X.c_init();
  const words = Array.from({ length: 16 }, (_, w) => X.c_word(w));
  const squares = (ws) => ws.reduce((s, q) => s + q * q, 0), of = (ws) => ws.map((w) => words[w]);
  const triples = { called: 0, closed: 0, charge_not_whole: 0, by_charge: {} };
  for (let i = 0; i < 4096; i++) {
    triples.called++;
    if (X.c_close(i & 15, (i >> 4) & 15, i >> 8) !== 1) continue;
    const q = X.c_charge6() / 6;
    triples.closed++;
    if (!Number.isInteger(q)) triples.charge_not_whole++;
    triples.by_charge[q] = (triples.by_charge[q] ?? 0) + 1;
  }
  const pairs = { nucleons_at_most: 64, called: 0, off: 0 };
  for (let a = 1; a <= pairs.nucleons_at_most; a++) for (let z = 0; z <= a; z++) {
    pairs.called++;
    if (X.c_nucleus(z, a) !== 1 || X.c_charge6() !== 6 * z || X.c_leptons() !== z || X.c_mass() !== a) pairs.off++;
  }
  const ten = Array.from({ length: D.getInt32(S3, true) }, (_, k) => {
    const z = D.getInt32(S3 + 64 + 32 * k, true), a = D.getInt32(S3 + 68 + 32 * k, true);
    X.n_assemble(z, a);
    const declared_u = X.n_mass(), binding_mev = X.n_binding();
    X.c_nucleus(z, a);
    return { name: `${ELEMENT[z]}-${a}`, charge: X.c_charge6() / 6, electrons: X.c_leptons(), count_u: X.c_mass(),
      declared_u, over_u: X.c_over(), over_mev: X.c_over_mev(),
        over_percent_of_declared: 100 * X.c_over() / declared_u,
      binding_mev };
  });
  const sums = { charges: words.reduce((s, q) => s + q, 0), sixteen: squares(words), proton: squares(of(PROTON)),
    neutron: squares(of(NEUTRON)) };
  const seen = evidence("nucleus_read.json", { reads: `engine/kernel/${TIER.nucleus.module}`, module_sha256: sha(mod),
    word_charges_in_sixths: words, squares_in_36ths: sums, triples, pairs, ten });
  const found = since(kernel(TIER.nucleus.results), read(seen).day);
  const run = [file("run", seen, "make_records.mjs's reading of the module's exports"),
    file("run", mod, "the module that was read")];
  checks("nucleus", found);
  const control = own("control", "nucleus.bits");
  const l390 = cite("rests_on", "steelman.l390.forced_charge",
    "a word's charge in closed form, and what of it is measured");

  statement("nucleus.words", { found, about: "the sixteen words of the walk in the kernel",
    says: `The kernel's sixteen words carry charges that sum to ${sums.charges}. The charges' squares sum to ` +
      `${sums.sixteen} in units of 1/36, against ${sums.proton} for a proton's three words and ${sums.neutron} for ` +
      `a neutron's.`,
    when: "A word is three colour places and a beat, and its charge is one closed form of the two. A proton is two " +
      "ups and a down by definition, and a neutron an up and two downs. That the form is the walk's charge is " +
      "measured on another instrument and carried over.",
    grounds: [...run, control, l390, cite("rests_on", "steelman.l700.squared_charge",
      "the three sums of squares, proved")],
    wrong_if: "c_word reads another charge at one of the sixteen words, or the walk's charge is not the closed form.",
    numbers: [num("sum of the sixteen charges", sums.charges, "sixths"),
      num("squares of the sixteen", sums.sixteen, "1/36"),
      num("squares of a proton's three", sums.proton, "1/36"),
      num("squares of a neutron's three", sums.neutron, "1/36")],
    native: { id: "C2", label: "the words" },
    use: { f12: ["background", "The charges from which every nucleus of the cube's water is summed."] } });

  const by = Object.entries(triples.by_charge).map(([q, n]) => [Number(q), n]).sort((a, b) => a[0] - b[0]);
  statement("nucleus.closing", { found, about: "the closing of three words in the kernel",
    says: `Of the ${big(triples.called)} triples of the sixteen words ${triples.closed} close, and each that ` +
      `closes has a whole charge: ${list(by.map(([q, n]) => `${n} at ${q}`))}.`,
    when: "Every ordered triple is called once. Three words close when each has two of its three colour places " +
      "filled and their three empty places differ, which is one word of each colour. The rule is the kernel's, and " +
      "that a closed set is a bound state is not read here.",
    grounds: [...run, control, l390,
      cite("mentions", "conformance.omega.colour1.s0_3", "the rule's basis: a set of one of each colour shifts " +
        "little"),
      cite("mentions", "conformance.unify.links1.s2", "the rule's basis: the link's low states are colour singlets")],
    wrong_if: "c_close takes another number of the triples, or takes one whose charge is not whole.",
    numbers: [num("triples that close", triples.closed, "triples", triples.called),
      num("closed triples whose charge is not whole", triples.charge_not_whole, "triples", triples.closed),
      ...by.map(([q, n]) => num(`closed triples of charge ${q}`, n, "triples", triples.closed))],
    native: { id: "C3", label: "the closing" },
    use: { f12: ["premise", "Item 28 asks for the nucleus as a derived quantity, and which sets of words close is " +
      "its first step."] } });

  statement("nucleus.charge", { found, about: "a nucleus of closed sets in the kernel",
    says: `The charge of a nucleus is the whole number that its words sum to, and its electrons are as many. At ` +
      `each of the ${big(pairs.called)} pairs (Z, A) of ${pairs.nucleons_at_most} nucleons or fewer the kernel ` +
      `reads the charge Z and Z electrons.`,
    when: "A nucleus is Z protons and A - Z neutrons, each a closed set of three words, and the pairs with Z = 0 " +
      "are counted. The electrons are the count that closes the charge, and none is solved for here. The kernel " +
      "builds any pair, and which nuclei hold together is S3's declared table's to say.",
    grounds: [...run, control, own("rests_on", "nucleus.closing", "a proton and a neutron are sets that close"),
      l390],
    wrong_if: "c_nucleus reads a charge other than Z, or another number of electrons, at one of the pairs.",
    numbers: [num("pairs read", pairs.called, "pairs"), num("pairs off", pairs.off, "pairs", pairs.called)],
    native: { id: "C4", label: "the nucleus" },
    use: { f12: ["premise", "Water's charges 8, 1 and 1 and its ten electrons come from words here, where S3 " +
      "declares them."] } });

  const share = (r) => r.over_percent_of_declared, pct = (r) => share(r).toFixed(4);
  const most = [...ten].sort((a, b) => Math.abs(share(b)) - Math.abs(share(a)))[0];
  const O16 = ten.find((r) => r.name === "oxygen-16");
  const bound = (Math.ceil(Math.abs(share(most)) * 100) / 100).toFixed(2);
  const walk = cite("mentions", "conformance.unify.masses1.s1_2", "the walk's own size for a nucleon, not used here");
  const [gev, real, ratio] = pick(cited("conformance.unify.masses1.s1_2").says,
    /proton mass is ([\d.]+) GeV.*?against ([\d.]+) .*?lattice ratio ([\d.]+?)\.?$/, "masses1.s1_2");
  statement("nucleus.mass", { found, about: "the mass of a nucleus by its count of closed sets",
    says: `The count of closed sets is the mass of each of S3's ${word(ten.length)} nuclei within ${bound}%. The ` +
      `declared mass less the count is ${pct(most)}% of the declared mass at ${most.name}, the most, and ` +
      `${pct(O16)}% at oxygen-16.`,
    when: `The count is the first order in the contact, where a closed set's mass is its three words and the ` +
      `neutron weighs what the proton does. The declared masses are S3's ten measured rows, atomic masses in u. ` +
      `The unit is the atomic mass unit, in which carbon-12 is 12 by definition. The walk's own size for a ` +
      `nucleon, a proton of ${gev} GeV against ${real} on the lattice's ratio ${ratio}, is not used. That a ` +
      `nucleus weighs what its nucleons do side by side is the count's reading and no run of a nucleus.`,
    grounds: [...run, control, own("rests_on", "nucleus.closing", "what is counted"),
      cite("rests_on", "steelman.l707.rent_ratio", "at first order every turning word costs one unit, so the " +
        "neutron weighs 1"),
      cite("rests_on", "conformance.unify.word_cost4.s1_2", "the neutron's cost over the proton's, read as 1 on " +
        "the walk"),
      cite("rests_on", "engine.kernel.s3.s1", "the ten declared rows the count is set against"), walk],
    wrong_if: "c_over reads another remainder at one of the ten nuclei, or a row of S3's table is not that " +
      "nucleus's measured mass.",
    numbers: ten.flatMap((r) => [num(`${r.name}, the count`, r.count_u, "u"),
      num(`${r.name}, declared less count`, r.over_u.toFixed(8), "u"),
      num(`${r.name}, the share left over`, pct(r), "% of the declared mass")]),
    native: { id: "C5", label: "what is left over" },
    use: { f12: ["premise", "The count gives water's nuclei the masses 16 and 1 in the place of S3's declared " +
      "rows. That swap is item 28's nucleus path, taken to first order."] } });

  const hunt = standing("nucleus_search.json", OPT.search, { words: FORCE }, search), H = read(hunt);
  const three = ten.filter((r) => ["helium-4", "carbon-12", "oxygen-16"].includes(r.name));
  const plan = "conformance.crystal.gf2a_qcd2.s19_2.vs.g2_two_baryon_interaction_short_ranged";
  statement("nucleus.binding_owed", { found, kind: "question", about: "the binding of a nucleus",
    says: "Which force between two closed sets in 3+1 dimensions gives what a nucleus's declared mass leaves over " +
      "its count? No record searched here holds that force, so the binding stays declared.",
    when: `Searched by words on ${H.day} over ${big(H.records)} records of ${list(H.stores.map((s) => s.store))}: ` +
      `${word(H.hits.length)} ${H.hits.length === 1 ? "names" : "name"} a force between two nucleons or two baryons` +
      (H.hits.includes(plan) ? ", a rule of a plan in 1+1 dimensions that was not run" : "") +
      ". A search by words is no proof of absence. The declared bindings follow from S3's ten measured masses.",
    grounds: [file("run", hunt, "the search, its words and what it found"),
      own("rests_on", "nucleus.mass", "what is left over"),
      cite("rests_on", "engine.kernel.s3.s1", "the declared bindings"),
      H.hits.includes(plan) && cite("mentions", plan, "the one record found: its rule on two baryons is not run")],
    wrong_if: "A record of these stores holds the force between two nucleons in 3+1 dimensions.",
    decided_by: "The force between two closed sets of three words, derived in 3+1 dimensions, and the ten bindings " +
      "it gives beside S3's.",
    numbers: three.map((r) => num(`${r.name}, declared binding`, r.binding_mev.toFixed(4), "MeV")),
    native: { id: "S3C_RESULTS.md, the finding", label: "owed upward" },
    use: { f12: ["limit", "Past the count the nucleus stays declared, so item 28's nucleus is derived to first " +
      "order alone."] } });
  link("nucleus.mass", "led_to", "nucleus.binding_owed", "What the declared mass leaves over the count is what the " +
    "question asks a force for.");

  const clock = standing("nucleus_time.json", OPT.time, { module_sha256: sha(mod) },
    () => ({ call: "c_nucleus(8, 16)", ...timed(() => X.c_nucleus(8, 16), 25, 20000), ...machine() }));
  const t = read(clock), ns = (ms) => (ms * 1e6).toFixed(0);
  statement("nucleus.time", { found: since(clock, t.day), what: "instrument",
    about: `${TIER.nucleus.module}, one call`,
    says: `The kernel builds oxygen-16, sixteen closed sets of three words, in ${ns(t.median_ms)} ns a call.`,
    when: `${onMachine(t)} The time is the median of ${t.rounds} rounds of ${big(t.calls)} calls of ${t.call} from ` +
      `the host. It is this machine's on that day and holds for no other.`,
    grounds: [file("run", clock, "the timing"), file("run", mod, "the module that was timed"), control],
    wrong_if: "The same rounds on this machine and these bytes, with no other work running, read a median over the " +
      "highest round here.",
    numbers: [num("median round", ns(t.median_ms), "ns a call"), num("lowest round", ns(t.lowest_ms), "ns a call"),
      num("highest round", ns(t.highest_ms), "ns a call"), num("processes", t.processes, "processes")],
    native: { id: "gate3c.mjs, its last line", label: "cost" },
    use: { f12: ["background", "What a nucleus costs the kernel under the cube."] } });
}

// every record of the harvested stores and of the other forward studies, read by code for the words of FORCE
function search() {
  const re = new RegExp(FORCE, "i"), hits = [];
  const kept = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()
    .map((f) => read(path.join(dir, f)));
  const said = (r) => [r.says, r.when, r.clause, r.expected, r.because, r.why, r.task, r.decided_by, r.about?.name];
  const count = (store, dirs) => {
    let n = 0;
    for (const d of dirs.filter((x) => fs.existsSync(x))) for (const r of kept(d)) {
      n++;
      if (said(r).some((s) => typeof s === "string" && re.test(s))) hits.push(r.id);
    }
    return { store, records: n };
  };
  const stores = [count("CIRISStudy's holon", [path.join(STORE, "store/records")]),
    ...(CFG.also ?? []).map((a) => count(`CIRISStudy's ${path.basename(a)}`, [path.join(STORE, a, "store/records")])),
    count("CIRISHolon's study/forward", fs.readdirSync(FWD).filter((d) => d !== EXP).sort()
      .map((d) => path.join(FWD, d, "records")))].filter((s) => s.records);
  if (!stores.some((s) => s.store === "CIRISStudy's holon"))
    throw new Error("the harvested store is not there to search; name it with --store");
  return { records: stores.reduce((s, x) => s + x.records, 0), stores, hits };
}

// ================================================================ the bench: S5K_RESULTS.md, on kernel_s5k.wasm
function bench() {
  const res = kernel(TIER.bench.results), md = fs.readFileSync(res, "utf8").split("\n"),
    row = read(kernel("s5k_runs/out/row.json"));
  const table = (head) => {
    const i = md.findIndex((l) => head.test(l)), out = [];
    if (i < 0) throw new Error(`${TIER.bench.results} has no table headed ${head}`);
    for (let k = i + 2; md[k]?.startsWith("|"); k++) out.push(md[k].split("|").slice(1, -1).map((c) => c.trim()));
    return out;
  };
  const asRead = table(/^\| measurement \| before any run \| read \|/);
  const part = (start) => asRead.find((c) => c[0].startsWith(start)) ?? pick("", /./, `the table's ${start}`);
  const from = (start, cell, re) => pick(part(start)[cell], re, `${TIER.bench.results}, ${start},`);
  // a number of the results file is the one of the runs' own row, at the figures it is printed to
  const same = (printed, x) => {
    const figures = printed.split(".")[1]?.length ?? 0;
    if (Number(printed) !== Number(x.toFixed(figures))) throw new Error(`${printed} is printed and the row has ${x}`);
  };
  const found = since(res, TODAY);
  const run = [file("run", kernel("s5k_runs/out/row.json"), "the row and its bars, formed from the runs' files"),
    file("run", res, "the record of the runs"), file("run", kernel(TIER.bench.module), "the module that was run")];
  checks("bench", found);
  const control = own("control", "bench.bits"), about = "the kernel's water, TIP3P cut at 6 Å, on the bench";
  const LAW = "The law is TIP3P, a fitted model of 1983, cut at 6 Å by shifted force, at zero pressure and a step " +
    "of 2.5 fs. It is not real water's, and it is not derived from the walk.";
  const text = flat(res), ROW = "One of the row of six numbers by which the cube's clock freezes water";
  const again = (p) => `Part ${p} of row5k.mjs, run again on these bytes, reads another number, or more columns ` +
    `move it by over three of its errors.`;
  const say = (name, id, s) => statement(`bench.${name}`, { found, about, native: { id }, ...s,
    when: `${s.when} ${LAW}`, grounds: s.grounds ?? [...run, control] });

  const [side, sideErr, rise, riseErr] = from("R1", 2, /^([\d.]+) ± ([\d.]+) \S+; ([\d.]+) ± ([\d.]+) /);
  same(side, row.side); same(rise, row.rise);
  say("lattice", "R1", { says: `The model's ice at 60 K has its lowest energy at a side of ${side} ± ${sideErr} Å, ` +
    `and its cells stand ${rise} ± ${riseErr} Å apart. Its bar is held.`,
    when: `Columns of five cells with two free ends, one laying a side. The side is the lowest point of a parabola ` +
      `through the three lowest of seven sides, and the bar is that it lies inside the sides tried. The errors are ` +
      `the blocks' and hold no spread between layings. The brief wrote ${part("R1")[1].split(";")[0]} before the ` +
      `run.`,
    wrong_if: "Part R1 of row5k.mjs, run again on these bytes, reads another side, or its lowest point lies " +
      "outside the sides tried.",
    numbers: [num("side", side, "Å"), num("side, its error", sideErr, "Å"), num("rise of a cell", rise, "Å"),
      num("rise, its error", riseErr, "Å")],
    use: { f12: ["premise", "The lattice every later reading of the bench is laid on, under the freezing that item " +
      "28 names."] } });

  const [cs, csErr, cs0, cs1] = from("R2", 2, /`c_s` ([\d.]+) ± ([\d.]+) \S+ from (\d+) to (\d+) K/);
  const [csPct] = from("R2", 4, /held, ([\d.]+)%$/), [csBar] = from("R2", 3, /error under (\d+)% of it/);
  const [slope] = from("R2", 2, /, ([\d.]+) of `6·K_B`/);
  same(cs, row.c_s);
  say("heat_ice", "R2", { says: `The heat capacity of the model's ice is ${cs} ± ${csErr} kJ/mol/K from ${cs0} to ` +
    `${cs1} K. Its bar, an error under ${csBar}%, is held at ${csPct}%.`,
    when: `The slope of the energy of a molecule inside, the two ends taken off, on columns of 5 and of 10 cells ` +
      `laid ${word(row.layings)} times each. The same reading from 40 to 80 K gives ${slope} of 6 K_B, the value ` +
      `of a rigid molecule's six quadratic freedoms. The ice is strained by 1% each way across.`,
    wrong_if: again("R2"),
    numbers: [num("heat capacity of the ice", cs, "kJ/mol/K"), num("its error", csErr, "kJ/mol/K"),
      num("its error, the share of it", csPct, "%")],
    use: { f12: ["premise", `${ROW}, read on the kernel with its bar held.`] } });

  const [cl, clErr, cl0, cl1] = from("R3", 2, /^([\d.]+) ± ([\d.]+) \S+ from (\d+) to (\d+) K/);
  const [clPct] = from("R3", 4, /^held, ([\d.]+)%/), [clBar] = from("R3", 3, /error under (\d+)% of it/);
  same(cl, row.c_l);
  say("heat_liquid", "R3", { says: `The heat capacity of the model's liquid is ${cl} ± ${clErr} kJ/mol/K from ` +
    `${cl0} to ${cl1} K. Its bar, an error under ${clBar}%, is held at ${clPct}%.`,
    when: `The slope of a least-squares line through the energy at four temperatures, on one melted column of 5 ` +
      `cells and one of 10. A parabola through five temperatures has a slope of ${row.c_l_at[0].toFixed(5)} at 180 ` +
      `K and ${row.c_l_at[1].toFixed(5)} at 300 K. The error takes the blocks of 2 ps as independent and holds no ` +
      `spread between columns.`,
    wrong_if: again("R3"),
    numbers: [num("heat capacity of the liquid", cl, "kJ/mol/K"), num("its error", clErr, "kJ/mol/K"),
      num("its error, the share of it", clPct, "%")],
    use: { f12: ["premise", `${ROW}, read on the kernel with its bar held.`] } });

  const D = table(/^\| `T`, K \| `D` of the halves/)
    .map((c) => [c[0], ...pick(c[2], /^([\d.]+) ± ([\d.]+)$/, "R8's table")]);
  D.forEach(([, d], i) => same(d, row.r8[i].D));
  pick(part("R8")[4], /^(held at all five); held at all five$/, "R8's bars");
  say("diffusion", "R8", { says: `The model's liquid spreads in the plane at D = ${list(D.map((r) => r[1]))} Å²/ps ` +
    `at ${list(D.map((r) => r[0]))} K. Its two bars are held at all ${word(D.length)} temperatures.`,
    when: "One column of 5 cells a temperature, all from one melt, each read for 400 ps in two halves. D is a " +
      "quarter of the slope of the mean square travel in the plane. The bars are that the halves agree within a " +
      "fifth and that the energy's own slope lies within two of its errors of 0. An error is half the halves' " +
      "difference and holds no spread between columns.",
    wrong_if: again("R8"),
    numbers: D.flatMap(([T, d, e]) => [num(`D at ${T} K`, d, "Å²/ps"), num(`D at ${T} K, its error`, e, "Å²/ps")]),
    use: { f12: ["background", "The liquid that a front of ice stands beside, under the freezing that item 28 " +
      "names."] } });

  // the heat diffusivities: a number, its error, its temperature, and the bars of a tenth it holds and misses
  const zones = ["R4", "R4", "R5"].map((p) => `${p}, zones at (\\d+) and (\\d+) K`).join(" \\| ");
  const three = "([\\d.]+), ([\\d.]+) and ([\\d.]+)";
  const ends = pick(text, new RegExp(zones), "the table of the zones");
  const alone = pick(text, new RegExp(`hot zone's heat alone \`α\` is ${three} .*? by the cold zone's alone ` +
    `${three}\\.`), "the zones");
  const MISS = ["the heats at the two ends are out of balance by", "the two halves of the read differ by",
    "the error is"];
  const OF = ["of the heat carried", "of the heat carried", "of the number"];
  const READ = [["conduct_liquid_warm", "R4 `α_l` at 300 K", "liquid", row.alpha_l_300],
    ["conduct_liquid_cold", "R4 `α_l` at 220 K", "liquid", row.alpha_l], ["conduct_ice", "R5", "ice", row.alpha_s]];
  READ.forEach(([name, start, what, x], i) => {
    const [a, e, T] = from(start, 2, /^([\d.]+) ± ([\d.]+) \S+ at ([\d.]+) K$/);
    const bars = part(start)[4].split("; ").map((b) => pick(b, /^(held|missed), ([\d.]+)$/, `${start}'s bars`));
    const missed = bars.map(([s, v], k) => s === "missed" && `${MISS[k]} ${v} ${OF[k]}`).filter(Boolean);
    const [m, n] = [missed.length, bars.length].map(word), some = m === n ? `all ${n} of its` : `${m} of its ${n}`;
    same(a, x.alpha); same(bars[0][1], x.balance); same(bars[1][1], x.halves);
    say(name, start.slice(0, 2), { says: `The heat diffusivity of the model's ${what} reads ${a} ± ${e} Å²/ps at ` +
      `${T} K, with ${some} bars missed: ${list(missed)}, against a tenth${missed.length > 1 ? " each" : ""}.`,
      when: `One column of 10 cells with its two ends held at ${ends[2 * i]} and ${ends[2 * i + 1]} K, read for ` +
        `${x.ps} ps. The error holds the scatter of the read and not what the imbalance does to the number: by the ` +
        `hot end's heat alone it is ${alone[i]} Å²/ps and by the cold end's alone ${alone[i + 3]}.` +
        (what === "ice" ? " The number is the column's own path's and not the bulk's." : ""),
      wrong_if: again(start.slice(0, 2)),
      numbers: [num("heat diffusivity", a, "Å²/ps"), num("its error", e, "Å²/ps"), num("at", T, "K"),
        num("the heats' imbalance", bars[0][1], "of the heat carried"),
        num("the halves' difference", bars[1][1], "of the heat carried")],
      use: { f12: ["limit", name === "conduct_liquid_warm"
        ? "The liquid's second reading, away from the row's temperature, with bars missed."
        : `${ROW}, read with a bar missed.`] } });
  });

  const kept = table(/^\| `T`, K \| read, ps \| that count's mean/).map((c) => [c[0], c[5], c[1]]);
  const temps = kept.map((c) => c[0]);
  if (!kept.every((c) => Number(c[1]) < 0.5) || row.bound !== null)
    throw new Error("a run of R6 stands: its statement is another one");
  const six = row.bars.filter((b) => b.part === "R6");
  say("no_front", "R6", { says: `The bench reads no front between ice and liquid at ${list(temps)} K. In each of ` +
    `the ${word(kept.length)} runs the ice's middle keeps under half of its molecules in place over 100 ps, and ` +
    `${six.some((b) => b.ok) ? "a bar is" : "both bars are"} missed.`,
    when: `One column of 8 cells a temperature with its two ends melted, read for ` +
      `${list([...new Set(kept.map((c) => c[2]))])} ps. The five are one column for their first 60 ps. A molecule ` +
      `stays when it ends a window of 100 ps within 1 Å of where it began. The program leaves a run out when the ` +
      `middle's share is under a half.`,
    wrong_if: "Part R6 of row5k.mjs, run again on these bytes, reads a run whose ice keeps half of its middle or " +
      "more.",
    numbers: [...kept.map(([T, p]) => num(`the middle's share that stays at ${T} K`, p, "of its molecules")),
      num("bars held", six.filter((b) => b.ok).length, "bars", six.length)],
    use: { f12: ["limit", "Item 28 asks for freezing. No rate of a front stands on the bench, so none of it is " +
      "read."] } });

  const parts = [...new Set(row.bars.map((b) => b.part))].sort().map((p) => {
    const b = row.bars.filter((x) => x.part === p);
    return { p, of: b.length, missed: b.filter((x) => !x.ok).length };
  });
  const [formed, heldBars] = pick(text, /Of the (\d+) bars formed (\d+) are held/, TIER.bench.results).map(Number);
  if (formed !== row.bars.length || heldBars !== row.bars.filter((b) => b.ok).length)
    throw new Error("the two counts of the bars differ");
  say("bars", "R1 to R6 and R8", { what: "instrument", about: "the bars of the bench's readings",
    says: `Of the ${formed} bars formed on the bench's readings ${heldBars} are held and ${formed - heldBars} are ` +
      `missed: ${list(parts.filter((x) => x.missed).map((x) => `${x.missed} of ${x.p}'s ${x.of}`))}. ` +
      `${list(parts.filter((x) => !x.missed).map((x) => x.p))} hold theirs.`,
    when: "R1 is the lattice, R2 and R3 the heat capacities of the ice and of the liquid, R4 and R5 the heat " +
      "diffusivities of the liquid and of the ice, R6 the fronts and R8 the liquid's diffusion. The bars are the " +
      "brief's section 6, written before the runs. The bars of the parts that no run reaches are not formed.",
    wrong_if: "row5k.mjs read, on the same runs' files, forms another count of bars held.",
    numbers: [num("bars held", heldBars, "bars", formed), ...parts.map((x) => num(`${x.p}, bars ` +
      `held`, x.of - x.missed, "bars", x.of))],
    use: { f12: ["background", "What of the cube's row is read as its brief asks, and what is not."] } });

  say("melting_owed", "R7 and R9", { kind: "question", about: "where the kernel's water, TIP3P cut at 6 Å, melts",
    says: "At what temperature does the model's ice melt, and what heat does it take? The bench reads neither, so " +
      "its row of six numbers holds four.",
    when: `Both are read from fronts between ice and liquid, and none of the ${word(kept.length)} runs holds one.`,
    grounds: [own("rests_on", "bench.no_front", "why neither is read"), ...run.slice(0, 2)],
    wrong_if: "A run on record reads the melting temperature or the heat of melting of the kernel's water on this " +
      "module.",
    decided_by: "Four runs or more whose ice keeps half of its middle through the read, each with a front's rate " +
      "over three of its errors.",
    use: { f12: ["limit", "The cube's clock freezes water by a row of six numbers. Without these two it runs on " +
      "real water's row."] } });
  link("bench.no_front", "led_to", "bench.melting_owed", "No run holds a front, so the temperature and the heat " +
    "that a front gives are left open.");

  // why the two ends' heats are out of balance, read since on the same ice with both ends at one temperature
  const why = kernel("s5y_runs/trial/phases.txt"), log = flat(why), here = log.slice(log.lastIndexOf("TIP3P's ice"));
  const lost = (ps) => pick(here, new RegExp(`reset over ${ps} ps: (-?[\\d.]+) \\+- ([\\d.]+) kJ/mol a ps`), "phases.txt");
  const [[each, eachErr], [slow, slowErr]] = [lost("0.0025"), lost("0.2")];
  say("zones_lose", "R4 and R5, the heats' balance", {
    says: `A zone whose temperature is reset at every step, as the bench's were, gives heat that the column does not ` +
      `keep: ${each} ± ${eachErr} kJ/mol a picosecond on the model's ice. With the reset spread over 0.2 ps the ` +
      `column keeps it all, to ${slow} ± ${slowErr}.`,
    when: `Two zones of 8 Å stand at the ends of a column of 5 cells, both at 150 K with the bath off, for 40 ps. ` +
      `The number is the slope in time of the two heats less the column's energy. It says why the heats at the two ` +
      `ends of the bench's runs are out of balance, and it corrects none of the diffusivities read there.`,
    grounds: [file("run", why, "the two readings"), file("run", kernel("rowgate5y.mjs"), "what reads them"),
      file("run", kernel(TIER.grown.module), "the module that ran, with TIP3P laid"),
      own("mentions", "bench.conduct_ice", "a run whose heats are out of balance")],
    wrong_if: "rowgate5y.mjs --zones 0.0025,0.2 --law 0, run again on these bytes, reads two numbers that agree.",
    numbers: [num("not kept, a reset at every step", each, "kJ/mol a ps"), num("its error", eachErr, "kJ/mol a ps"),
      num("not kept, a reset over 0.2 ps", slow, "kJ/mol a ps"), num("its error", slowErr, "kJ/mol a ps")],
    use: { f12: ["premise", "The cube's two diffusivities of heat are read again with zones that lose nothing."] } });
  for (const name of ["conduct_liquid_warm", "conduct_liquid_cold", "conduct_ice"])
    link("bench.zones_lose", "qualifies", `bench.${name}`, "The zones of this run were reset at every step, and " +
      "that is where the heats' balance is lost.");
}

// ================================================================ the exact solve: kernel_s4e.wasm
// an electron's charge times a bohr, in debye, by the constants of 2018
const DEBYE = 1.602176634e-19 * 5.29177210903e-11 * 299792458 / 1e-21;
function exact(mod) {
  const X = load(mod), brief = kernel("briefs/EXACT.md");
  const bent = () => {
    X.e_init();
    if (X.e_bent(8, 16, 1, 1, 1.5, 1.0) !== 1) throw new Error(`e_bent is refused with code ${X.e_why()}`);
  };
  bent();
  const x = X.e_arm_x(), z = X.e_arm_z(), dipole = [0, 1, 2].map((k) => X.e_dipole(k));
  const w = { electrons: X.e_electrons(), orbitals: X.e_orbitals(), determinants: X.e_dets(),
    energy_hartree: X.e_energy(), residual: X.e_resid(), arm_x_bohr: x, arm_z_bohr: z,
    arm_bohr: Math.sqrt(x * x + z * z), angle_degrees: 2 * Math.atan2(x, z) * 180 / Math.PI,
    charge_of_a_hydrogen_e: X.e_charge(), dipole_e_bohr: dipole,
    dipole_debye: Math.sqrt(dipole.reduce((s, d) => s + d * d, 0)) * DEBYE, solves: X.e_solves() };
  const seen = evidence("exact_read.json", { reads: `engine/kernel/${TIER.exact.module}`, module_sha256: sha(mod),
    calls: "e_init(), e_bent(8, 16, 1, 1, 1.5, 1.0)", water: w });
  const found = since(kernel(TIER.exact.results), read(seen).day);
  checks("exact", found);
  const control = own("control", "exact.bits");
  const run = [file("run", seen, "make_records.mjs's reading of the module's exports"),
    file("run", mod, "the module that was read"), control];
  // the measured molecule, as the brief names it
  const MEASURED = new RegExp(["measured ([\\d.]+) bohr", "its angle [\\d.]+° against ([\\d.]+)°",
    "and its dipole [\\d.]+ D against ([\\d.]+?)\\.? "].join(", "));
  const real = fs.existsSync(brief) && MEASURED.exec(flat(brief));
  const [rArm, rAngle, rDipole] = real ? real.slice(1) : [];
  const BASIS = "The basis is STO-3G, declared: three Gaussians a shell. The answer is exact in that basis and " +
    "nowhere else, and the nuclei stand still.";
  const arm = w.arm_bohr.toFixed(5), angle = w.angle_degrees.toFixed(3);
  const q = w.charge_of_a_hydrogen_e.toFixed(4), mu = w.dipole_debye.toFixed(3);
  const ten = own("rests_on", "nucleus.charge", "the nuclei's charges and the count of electrons");
  const atom = "water's electrons solved in the kernel, in the basis STO-3G";

  statement("exact.electrons", { found, about: atom,
    says: `The kernel solves water's ${w.electrons} electrons at once over ${w.determinants} arrangements in ` +
      `${w.orbitals} orbitals, and drops no term of their repulsion. The lowest energy is ` +
      `${w.energy_hartree.toFixed(9)} hartree in the declared basis.`,
    when: `${BASIS} The three nuclei stand at the shape the kernel finds. The residual of the state is ` +
      `${plain(w.residual)}.`,
    grounds: [...run, ten],
    wrong_if: "Another solve of the same electrons in the same basis at the same shape finds a lower state, or " +
      "another energy past the rounding.",
    numbers: [num("electrons", w.electrons, "electrons"), num("orbitals", w.orbitals, "orbitals"),
      num("arrangements", w.determinants, "determinants"), num("energy", w.energy_hartree.toFixed(9), "hartree"),
      num("residual of the state", plain(w.residual), "hartree")],
    native: { id: "X2, X3", label: "whole numbers; the gate's own matrix" },
    use: { f12: ["premise", "The atom's tier under the cube's water: ten electrons solved natively in the kernel " +
      "from the nuclei the words give."] } });
  statement("exact.shape", { found, about: atom,
    says: `In the declared basis water's energy is lowest with each hydrogen ${arm} bohr from the oxygen and ` +
      `${angle} degrees between the two.`,
    when: `${BASIS} The shape is found by Newton's steps on the kernel's own energy, from (1.5, 1.0) bohr.` +
      (real ? ` The measured molecule has ${rArm} bohr and ${rAngle} degrees.` : ""),
    grounds: [...run, ten, real && file("source", brief, "the measured shape")],
    wrong_if: "e_bent from another start settles on another shape, or a solve at another shape in this basis reads " +
      "a lower energy.",
    numbers: [num("arm", arm, "bohr"), num("angle", angle, "degrees"), num("arm, across", x.toFixed(6), "bohr"),
      num("arm, along the axis", z.toFixed(6), "bohr"),
      ...(real ? [num("arm, measured", rArm, "bohr"), num("angle, measured", rAngle, "degrees")] : [])],
    native: { id: "X6", label: "the shape" },
    use: { f12: ["premise", "The shape the kernel's own law of water takes in the place of TIP3P's."] } });
  statement("exact.charge", { found, about: atom,
    says: `In the declared basis each hydrogen of water carries ${q} e and the molecule's dipole is ${mu} debye.`,
    when: `${BASIS} The charge is the one a site must carry for the three sites to have the solve's dipole, at the ` +
      "shape the kernel finds." + (real ? ` The measured dipole is ${rDipole} debye.` : ""),
    grounds: [...run, own("rests_on", "exact.shape", "the shape it is read at"),
      real && file("source", brief, "the measured dipole")],
    wrong_if: "Another solve of the same electrons in the same basis at the same shape reads another dipole past " +
      "the rounding.",
    numbers: [num("charge of a hydrogen", q, "e"), num("dipole", mu, "debye"),
      ...(real ? [num("dipole, measured", rDipole, "debye")] : [])],
    native: { id: "X6", label: "the shape" },
    use: { f12: ["premise", "The charge the kernel's own law of water takes in the place of TIP3P's."] } });
  statement("exact.basis_owed", { found, kind: "question", about: "water's electrons outside the declared basis",
    says: "What shape, charge and dipole do water's ten electrons take without the declared basis? The kernel " +
      "solves them in STO-3G alone, so the basis stays declared.",
    when: "The size of the difference is read against the measured molecule" +
      (real ? `: ${rArm} bohr, ${rAngle} degrees and ${rDipole} debye.` : "."),
    grounds: [own("rests_on", "exact.shape", "the shape in the basis"),
      own("rests_on", "exact.charge", "the charge in the basis"), run[0]],
    wrong_if: "A record holds the kernel's solve of water in a larger basis.",
    decided_by: "The same solve in larger bases, until the shape and the dipole stand still from one to the next, " +
      "beside the measured molecule.",
    native: { id: "EXACT.md, section 2", label: "owed upward" },
    use: { f12: ["limit", "The atom's tier under the cube's water is exact in a declared basis alone, and the " +
      "basis is what it owes upward."] } });
  link("exact.shape", "led_to", "exact.basis_owed", "The shape stands off the measured molecule's, and the basis " +
    "is what is declared in it.");

  const clock = standing("exact_time.json", OPT.time, { module_sha256: sha(mod) },
    () => ({ solve: timed(() => X.e_solve(), 25, 1), shape: timed(bent, 5, 1), ...machine() }));
  const t = read(clock), ms = (v) => v.toFixed(2);
  statement("exact.time", { found: since(clock, t.day), what: "instrument", about: `${TIER.exact.module}, water`,
    says: `The kernel solves water's ten electrons in ${ms(t.solve.median_ms)} ms, and finds the molecule's shape ` +
      `in ${ms(t.shape.median_ms)} ms.`,
    when: `${onMachine(t)} Each time is a median, of ${t.solve.rounds} solves at the shape found and of ` +
      `${t.shape.rounds} searches from (1.5, 1.0) bohr. They are this machine's on that day and hold for no other.`,
    grounds: [file("run", clock, "the timing"), file("run", mod, "the module that was timed"), control],
    wrong_if: "The same rounds on this machine and these bytes, with no other work running, read medians over the " +
      "highest here.",
    numbers: [num("one solve, median", ms(t.solve.median_ms), "ms"),
      num("one solve, highest", ms(t.solve.highest_ms), "ms"),
      num("the shape, median", ms(t.shape.median_ms), "ms"), num("the shape, highest", ms(t.shape.highest_ms), "ms")],
    native: { id: "X9", label: "cost" },
    use: { f12: ["background", "What water's electrons cost the kernel under the cube."] } });
}

// ================================================================ the pair of molecules: kernel_s4p.wasm
// The bond is the engine's record's linear_R2.9, solved here; the 65 pairs and the 48 walls are map4p.json's, which
// map4p.mjs wrote with the same module.
async function pair(mod) {
  const Map4 = await import(pathToFileURL(kernel("map4p.mjs")).href), mapFile = kernel("map4p.json");
  const X = load(mod), map = read(mapFile), list = Map4.jobs(), node = "linear_R2.9";
  if (map.module !== sha(mod)) throw new Error("map4p.json is another module's");
  const unit = read(path.join(OBSERVATORY, "compare0/references.json")).constants.hartree_kj_per_mol.value;
  const job = list.pairs.find((j) => j.node === node), { energies, passes } = Map4.solve(X, job);
  const steps = [0, 1, 2, 3].map((k) => X.p_step(k)), whole = steps.reduce((s, x) => s + x, 0);
  // the record's five energies of a pair, and its four of a wall's geometry
  const file2 = (name) => read(path.join(ROOT, "engine", name));
  const five = ({ row }) => {
    const s = file2(row.sector_source), { e_a0, e_b0, e_hl_undeformed } = s.sector ?? s;
    return [e_a0, e_b0, e_hl_undeformed, row.e_noct, row.e_exact];
  };
  const four = ({ row }) => [row.e_a0, row.e_b0, row.e_hl, row.e_es];
  const most = (rows, jobs, mine, theirs) => Math.max(...rows.flatMap((r, i) => {
    const e = r.energies_hartree, due = theirs(jobs[i]);
    return mine(e).map((x, k) => Math.abs(x - due[k]));
  }));
  const off = { pairs: most(map.pairs, list.pairs, ([a, b, , hl, no, e]) => [a, b, hl, no, e], five),
    walls: most(map.walls, list.walls, ([a, b, es, hl]) => [a, b, hl, es], four) };
  const seen = evidence("pair_read.json", { reads: `engine/kernel/${TIER.pair.module}`, module_sha256: sha(mod),
    calls: `p_init(), p_atom() for the six nuclei of ${node}, p_solve(3)`,
    bond: { node, energies_hartree: energies, steps_hartree: steps, passes, residual_hartree: X.p_resid(),
      electrons: X.p_electrons(), strings: X.p_strings(), determinants: X.p_dets() },
    map: { file: "engine/kernel/map4p.json", pairs: map.pairs.length, walls: map.walls.length, passes: map.passes,
      off_the_record_hartree: off } });
  const found = since(kernel(TIER.pair.results), read(seen).day);
  checks("pair", found);
  const control = own("control", "pair.bits"), brief = kernel("briefs/PAIR.md");
  const run = [file("run", seen, "make_records.mjs's reading of the module's exports"),
    file("run", mod, "the module that was read"), control];
  const BASIS = "The basis is STO-3G, declared. The energies are exact in it and nowhere else, and the nuclei stand " +
    "still.";
  const mha = (x) => (1e3 * x).toFixed(3), kj = (x) => (unit * x).toFixed(2);
  const [es, wall, bend, across] = steps, dets = big(X.p_dets());
  const water = own("rests_on", "exact.electrons", "each water's own electrons, by the same text");

  statement("pair.bond", { found, about: "one hydrogen bond between two waters, solved in the kernel",
    says: `The kernel solves two waters at one hydrogen bond whole: ${X.p_electrons()} electrons at once, over ` +
      `${dets} arrangements. In the declared basis the bond holds them by ${kj(-whole)} kJ/mol.`,
    when: `${BASIS} The oxygens stand 2.9 Å apart, the engine's record's ${node}. The two waters alone are the ` +
      `kernel's own, ${energies[0].toFixed(9)} hartree each.`,
    grounds: [...run, water],
    wrong_if: "Another solve of the same electrons in the same basis at the same places reads another energy past " +
      "the rounding.",
    numbers: [num("energy of the bond", (unit * whole).toFixed(3), "kJ/mol"),
      num("energy of the pair", energies[5].toFixed(9), "hartree"),
      num("energy of a water alone", energies[0].toFixed(9), "hartree"),
      num("arrangements", X.p_dets(), "determinants"), num("electrons", X.p_electrons(), "electrons"),
      num("residual of the state", plain(X.p_resid()), "hartree")],
    native: { id: "PAIR.md, section 1", label: "the demo" },
    use: { f12: ["premise", "The pair is where the kernel's law of water takes its constants, and the kernel now " +
      "solves it."] } });
  statement("pair.steps", { found, about: "one hydrogen bond between two waters, step by step in the kernel",
    says: `The kernel splits the bond into the four kinds of column its law of water has. The two clouds as they ` +
      `stand hold ${mha(es)} thousandths of a hartree, the walls between them ${mha(wall)}, each cloud bending to ` +
      `the other ${mha(bend)}, and an electron crossing ${mha(across)}.`,
    when: `${BASIS} Each step is the difference of two energies of the pair, each state allowed one thing more than ` +
      `the one before. The split is this decomposition's, and another draws the line between the last two elsewhere.`,
    grounds: [...run, own("rests_on", "pair.bond", "the pair's energies")],
    wrong_if: "p_step on these bytes, read again at this pair, gives another step.",
    numbers: [num("the clouds as they stand", mha(es), "thousandths of a hartree"),
      num("the walls", mha(wall), "thousandths of a hartree"),
      num("each cloud bending", mha(bend), "thousandths of a hartree"),
      num("an electron crossing", mha(across), "thousandths of a hartree"),
      num("the whole", mha(whole), "thousandths of a hartree")],
    native: { id: "PAIR.md, section 1", label: "the four states and the law's columns" },
    use: { f12: ["premise", "The law's constants are remainders of the tier below, and these are the remainders, " +
      "read off by the kernel."] } });
  statement("pair.record", { found, about: "the 65 pairs of waters behind the molecule's law, solved in the kernel",
    says: `The kernel solves the ${map.pairs.length} pairs of waters behind its law again, and each pair's five ` +
      `energies stand within ${off.pairs.toExponential(1)} hartree of the engine's record.`,
    when: `${BASIS} The places are the record's, and nothing else is taken from it. At the ${map.walls.length} ` +
      `geometries that the walls are read at, four energies stand within ${off.walls.toExponential(1)}. The record ` +
      `is printed to 1e-10.`,
    grounds: [file("run", mapFile, "the pairs and the walls as the kernel solved them"),
      file("run", kernel("map4p.mjs"), "the program"), ...run,
      file("source", path.join(OBSERVATORY, "compare0/served.json"), "the engine's record")],
    wrong_if: "map4p.mjs, run again on these bytes, reads an energy further from the record than here.",
    numbers: [num("largest difference, the pairs", plain(off.pairs), "hartree"),
      num("largest difference, the walls", plain(off.walls), "hartree"),
      num("pairs", map.pairs.length, "pairs"), num("geometries of the walls", map.walls.length, "geometries"),
      num("passes in all", map.passes, "passes")],
    native: { id: "P6", label: "the engine's record" },
    use: { f12: ["premise", "The walls, the contacts and the crossing of the cube's water can be formed from pairs " +
      "that the kernel solved."] } });
  link("pair_trial.map_owed", "led_to", "pair.record", "The question asked what the 65 pairs read when a module of " +
    "the kernel solves them.", "pair");
  statement("pair.third_owed", { found, kind: "question", about: "three waters at once",
    says: "How much does a third water change the energy that two waters hold between them? The kernel solves two " +
      "molecules at once and no more.",
    when: "Asked in the declared basis. Three waters have 30 electrons in 21 orbitals there, which the exact solve " +
      "of a pair does not reach.",
    grounds: [own("rests_on", "pair.bond", "what two hold"), file("source", brief, "what the pair leaves out")],
    wrong_if: "A record holds the kernel's energy of three waters less the energies of its three pairs.",
    decided_by: "The kernel's energy of three waters less the three pairs and the three waters alone, at places a " +
      "walk of the liquid visits.",
    native: { id: "PAIR.md, section 6", label: "what is not claimed" },
    use: { f12: ["limit", "The cube's water has its molecules act two at a time, and this is what that leaves " +
      "out."] } });
  link("pair.bond", "led_to", "pair.third_owed", "Two are solved whole, and a liquid has more.");

  const clock = standing("pair_time.json", OPT.time, { module_sha256: sha(mod) },
    () => ({ solve: timed(() => Map4.solve(X, job), 3, 1), passes, ...machine() }));
  const c = read(clock), s = (v) => (v / 1000).toFixed(1);
  statement("pair.time", { found: since(clock, c.day), what: "instrument", about: `${TIER.pair.module}, two waters`,
    says: `The kernel solves a pair of waters in ${s(c.solve.median_ms)} s on one thread, ${dets} arrangements and ` +
      `${c.passes} passes over them.`,
    when: `${onMachine(c)} The time is the median of ${c.solve.rounds} solves of ${node}, all five energies each ` +
      `time. It is this machine's on that day and holds for no other.`,
    grounds: [file("run", clock, "the timing"), file("run", mod, "the module that was timed"), control],
    wrong_if: "The same solves on this machine and these bytes, with no other work running, read a median over the " +
      "highest here.",
    numbers: [num("a pair, median", s(c.solve.median_ms), "s"), num("a pair, highest", s(c.solve.highest_ms), "s"),
      num("passes", c.passes, "passes")],
    native: { id: "P9", label: "cost" },
    use: { f12: ["background", "What a pair of waters costs the kernel, which sizes the map its law is read " +
      "from."] } });
}

// ================================================================ the molecule's law: kernel_s5l.wasm
function law(mod) {
  const X = load(mod), D = new DataView(X.memory.buffer), B = new Uint8Array(X.memory.buffer);
  // the bank of molecules and the dimers, where LAW.md's part B1 lays them
  const BANK = 0x53F0100, DIMERS = 0x53F1000, size = D.getInt32(BANK + 4, true), n = D.getInt32(DIMERS, true);
  const rec = (k) => BANK + 32 + size * k, f64 = (p) => D.getFloat64(p, true);
  if (D.getInt32(rec(1) + 4, true) !== 125) throw new Error("record 1 holds other columns than its six");
  const fnv = (p, len) => BigInt.asIntN(64, B.subarray(p, p + len)
    .reduce((h, b) => BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n), 0xcbf29ce484222325n));
  const h0 = fnv(rec(0), size), h1 = fnv(rec(1), size), hd = fnv(DIMERS, 64 + 144 * n);
  const ok = (taken, call) => { if (!taken) throw new Error(`${call} is refused with code ${X.l_why()}`); };
  const take = (k, off, h) => ok(X.l_law(k, off, h) === 0, `l_law(${k}, ${off})`);
  const energies = (off) => {   // kJ/mol a dimer, the columns of off left out
    X.m_boot(); take(1, off, h1);
    return Array.from({ length: n }, (_, k) => {
      ok(X.l_dimer(k, 0, 0, 0, hd) === 1, `l_dimer(${k})`);
      return X.m_e_pot();
    });
  };
  X.m_boot(); X.k_reset();
  const boot = X.l_digest();
  take(1, 1, h1); take(0, 0, h0);
  const back = X.l_digest() === boot;
  const served = path.join(ROOT, "conformance/water_observatory/compare0/served.json");
  const rows = read(served).rows, U = f64(rec(1) + 32);
  if (rows.length !== n) throw new Error(`${n} dimers in the kernel and ${rows.length} in the engine's record`);
  // a column alone: the mask of the others
  const ALONE = { wall_oo: 121, wall_oh: 117, wall_hh: 109, contact_ho: 93, contact_hh: 61 };
  const columns = Object.entries(ALONE).map(([name, off]) => {
    const e = energies(off), d = e.map((v, k) => Math.abs(v / U - rows[k][name]));
    return { name, off, largest_difference_hartree: Math.max(...d), at: rows[d.indexOf(Math.max(...d))].node };
  });
  const six = energies(0), exactly = rows.map((r) => r.de_exact * U), lowest = (e) => e.indexOf(Math.min(...e));
  const low = (e) => ({ kj_mol: e[lowest(e)], at: rows[lowest(e)].node });
  const under_zero = (e) => e.filter((x) => x < 0).length;
  const sites = [0, 1, 2].map((s) => [D.getInt32(rec(1) + 8 + 8 * s, true), D.getInt32(rec(1) + 12 + 8 * s, true)]);
  // the masses as the step reads them, from the molecule's table, and as the module's own copy of S3c counts them
  const masses = [0, 1, 2].map((s) => f64(0x1E8F900 + 32 + 8 * s));
  sites.forEach(([z, a], s) => {
    if (X.c3_nucleus(z, a) !== 1 || X.c3_mass() !== masses[s]) throw new Error(`site ${s}'s mass is not the count's`);
  });
  const mol = { nuclei: sites, masses_u: masses, charge_of_a_hydrogen_e: f64(rec(1) + 88),
    arm_bohr: f64(rec(1) + 120), kj_mol_a_hartree: U };
  const seen = evidence("law_read.json", { reads: `engine/kernel/${TIER.law.module}`, module_sha256: sha(mod),
    record_1_fnv: BigInt.asUintN(64, h1).toString(16), molecule: mol, law_0_back: back, dimers: n, columns,
    six: { lowest: low(six), at_the_exact_lowest_kj_mol: six[lowest(exactly)], under_zero: under_zero(six) },
    exact: { lowest: low(exactly), under_zero: under_zero(exactly) }, six_kj_mol: six });
  const L = read(seen), found = since(kernel(TIER.law.results), L.day);
  checks("law", found);
  const control = own("control", "law.bits");
  const run = [file("run", seen, "make_records.mjs's reading of the module's exports"),
    file("run", mod, "the module that was read"), control];
  const engine = file("source", served, "the engine's record: its seven columns and the exact answer a dimer");
  const solved = has(`${EXP}.exact.shape`) && has(`${EXP}.exact.charge`);
  const REGIME = "Record 1 is one rigid molecule at one shape with one fixed charge a site, and two molecules at a " +
    `time. Its ${solved ? "walls and contacts" : "shape, charge, walls and contacts"} are the engine's record in ` +
    "the minimal basis STO-3G, kept declared.";
  const largest = Math.max(...columns.map((c) => c.largest_difference_hartree)), kj = (e) => e.toFixed(3);

  const shape = own("rests_on", "exact.shape", "the arm and the angle");
  const charge = own("rests_on", "exact.charge", "the charge");
  if (shape && charge) statement("law.molecule", { found,
    about: "record 1 of the kernel's bank of molecules, water from the tiers below",
    says: `The kernel's own water takes its masses, ${list(masses.map(String))}, from the count of closed sets. ` +
      `Each hydrogen carries ${mol.charge_of_a_hydrogen_e.toFixed(4)} e and stands ${mol.arm_bohr.toFixed(5)} bohr ` +
      `from the oxygen, as the exact solve gives them.`,
    when: `${REGIME} The kernel boots on TIP3P, and a call lays this record in its place.`,
    grounds: [...run, own("rests_on", "nucleus.mass", "the masses by the count"), shape, charge],
    wrong_if: "The record's charge or shape is not kernel_s4e.wasm's own solve by bits, or a mass is not the " +
      "count's.",
    numbers: [num("mass of the oxygen", masses[0], "u"), num("mass of a hydrogen", masses[1], "u"),
      num("charge of a hydrogen", mol.charge_of_a_hydrogen_e.toFixed(6), "e"),
      num("arm", mol.arm_bohr.toFixed(6), "bohr")],
    native: { id: "L4", label: "the law's words" },
    use: { f12: ["premise", "The cube's water on numbers from the tiers below it: the masses, the shape and the " +
      "charge."] } });
  else left.push("law.molecule (its shape and its charge rest on the exact group, which is not on record)");
  if (back) statement("law.tip3p_back", { found, what: "instrument", about: `${TIER.law.module}, its two records`,
    says: "TIP3P comes back bit for bit after the kernel's own water has been laid in its place.",
    when: "The digest of every word the law writes is the boot's after record 1 and then record 0 are laid.",
    grounds: run, wrong_if: "l_digest after l_law(1) and l_law(0) reads another number than at the boot.",
    native: { id: "L3", label: "law 0 comes back" },
    use: { f8: ["test", "The new tier leaves the older law's words as they were, so what was read on them " +
      "stands."] } });
  else left.push("law.tip3p_back (the digest is not the boot's)");
  statement("law.reprint", { found, about: "record 1's walls and contacts",
    says: `The kernel's three walls and two contacts reprint the engine's record at its ${n} pairs of molecules. ` +
      `The largest difference over ${columns.length * n} numbers is ${largest.toExponential(1)} hartree.`,
    when: `${REGIME} Each column is laid alone and read as the energy of the pair, against a print of 13 figures. ` +
      `The field's column holds a cut here and none in the record, and is not compared by this reading.`,
    grounds: [...run, engine],
    wrong_if: "One of the five columns, laid alone, stands further from its print than the difference named.",
    numbers: columns.map((c) => num(`${c.name}, largest difference`, plain(c.largest_difference_hartree), "hartree")),
    native: { id: "L5", label: "the reprint" },
    use: { f12: ["premise", "The kernel computes the engine's pair columns natively, where the cube's water ran on " +
      "TIP3P's alone."] } });
  statement("law.six_columns", { found, about: "record 1's six pair columns together",
    says: `With six of the record's seven pair columns the kernel's own water is lowest at ` +
      `${kj(L.six.lowest.kj_mol)} kJ/mol over the record's ${n} pairs of molecules. The exact answer in the same ` +
      `basis is lowest at ${kj(L.exact.lowest.kj_mol)} kJ/mol, and at that pair the six columns read ` +
      `${kj(L.six.at_the_exact_lowest_kj_mol)}.`,
    when: `${REGIME} The seventh column, charge transfer, is not in this law. The two lowest pairs are ` +
      `${L.six.lowest.at} and ${L.exact.lowest.at}. The energies are of two molecules alone and not of a liquid.`,
    grounds: [...run, engine],
    wrong_if: "The module's six columns together read another lowest energy over these pairs.",
    numbers: [num("lowest energy, six columns", kj(L.six.lowest.kj_mol), "kJ/mol"),
      num("lowest energy, exact in the basis", kj(L.exact.lowest.kj_mol), "kJ/mol"),
      num("six columns at the exact answer's lowest pair", kj(L.six.at_the_exact_lowest_kj_mol), "kJ/mol"),
      num("pairs under zero, six columns", L.six.under_zero, "pairs", n),
      num("pairs under zero, exact in the basis", L.exact.under_zero, "pairs", n)],
    native: { id: "LAW.md, section 2", label: "the six pair columns alone hold no hydrogen bond" },
    use: { f12: ["limit", "The six columns are short of the exact answer, so no liquid and no ice of the cube is " +
      "read on this law."] } });
  statement("law.transfer_owed", { found, kind: "question", about: "the seventh column of the kernel's own water",
    says: "What does charge transfer between two molecules add to the kernel's own water? The engine's record " +
      "holds it as a seventh column and the kernel's law does not.",
    when: REGIME, grounds: [own("rests_on", "law.six_columns", "what the six columns read"), engine],
    wrong_if: "The module read here holds the charge-transfer column.",
    decided_by: `The seventh column in the kernel's pass, and its reprint of the record at the ${n} pairs.`,
    native: { id: "LAW.md, section 3, item 1", label: "the table next" },
    use: { f12: ["limit", "The cube's water runs on TIP3P, and this column is what the kernel's own water lacks " +
      "beside the engine's record."] } });
  link("law.six_columns", "led_to", "law.transfer_owed", "The six columns are short of the exact answer, and the " +
    "record's seventh is the one left out.");

  const log = kernel("s5l_runs/out/cost.txt");
  if (!fs.existsSync(log)) { left.push("law.cost (engine/kernel/s5l_runs/out/cost.txt is absent)"); return; }
  const runs = fs.readFileSync(log, "utf8").trim().split("\n").map((l) => pick(l,
    /^cost .*cold0_ms=([\d.]+) cold1_ms=([\d.]+) law1_over_law0=([\d.]+)/, "cost.txt").map(Number));
  const mid = (k) => runs.map((r) => r[k]).sort((a, b) => a - b)[runs.length >> 1];
  statement("law.cost", { found: since(log, TODAY), what: "instrument", about: "a step of the kernel's own water",
    says: `The kernel steps 1,200 molecules of its own water in ${mid(1).toFixed(1)} ms on one thread, ` +
      `${mid(2).toFixed(2)} times what a step of TIP3P takes.`,
    when: `${REGIME} The median of ${word(runs.length)} processes, in seconds of processor, on one machine shared ` +
      `with other work: a column of ice held at 1 K, 40 steps under each law. The law has six of its seven columns.`,
    grounds: [file("run", log, "the processes' lines"), file("run", kernel("step_time5l.mjs"), "what times them"),
      file("run", mod, "the module that was timed"), control],
    wrong_if: "step_time5l.mjs, run again on this machine with no other work running, reads a longer step than the " +
      "longest here.",
    numbers: [num("a step, the kernel's own water", mid(1).toFixed(2), "ms"),
      num("a step, TIP3P", mid(0).toFixed(2), "ms"), num("the first over the second", mid(2).toFixed(3), "times"),
      num("the longest of the processes", Math.max(...runs.map((r) => r[1])).toFixed(2), "ms")],
    native: { id: "LAW.md, FM2", label: "cost" },
    use: { f12: ["background", "What the cube's water costs a step on numbers from the tiers below it."] } });
}

// ---- three waters in a wider space, and past second order (S4w)
function deep(mod) {
  const whose = TIER.deep.results, told = results("deep").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  checks("deep", found);
  const res = file("run", kernel(whose), "the record of the solves"), wide = file("run", mod, "the module of the squares"),
    amps = file("run", kernel(TIER.deep.beside), "the module of the whole integrals"), bare = (x) => x.replace("-", "");
  const host = file("run", kernel("run4w.mjs"), "the program that prints them"), held = own("control", "deep.bits");
  const lines = (part, what) => file("run", kernel(`s4w_runs/${part}_1of1.jsonl`), what);
  const PARTS = "The three waters, each two and each one are solved in the functions of all three, each oxygen's inner pair held, " +
    "the nuclei at rest.";

  const row = (name) => pick(told, new RegExp(`\\| ${name} \\| (-[\\d.]+) \\| ([-+][\\d.]+) \\| (?:\\*\\*)?(-[\\d.]+)(?:\\*\\*)? \\|`), whose);
  const second = row("squares, aug-cc-pVDZ, 123 functions"), limit = row("\\*\\*the limit, by the rule\\*\\*"), ccsd = row("the same by CCSD");
  const last = row("\\*\\*the same by CCSD\\(T\\)\\*\\*"), [apart] = pick(told, /their oxygens ([\d.]+) Å apart, by `node run4w\.mjs show`/, whose);
  statement("deep.third", { found, about: "three waters in a ring, at the limit of their space and past second order",
    says: `Three waters in a ring hold ${bare(second[2])} kJ/mol past their pairs by second order. At the limit of their electrons' space they ` +
      `hold ${bare(limit[2])}. By CCSD(T), in the narrower space, they hold ${bare(last[2])}.`,
    when: `${PARTS} Their oxygens stand ${apart} Å apart. The limit is a declared rule on aug-cc-pVDZ and aug-cc-pVTZ, both by second order. ` +
      `CCSD alone gives ${bare(ccsd[2])}. The two corrections are not added to each other.`,
    grounds: [res, host, wide, amps, held, own("rests_on", "limit.third", "a ring by second order in the narrower space, nothing borrowed")],
    wrong_if: "run4w.mjs show, run again on these bytes, reads another third.",
    numbers: [num("the third by second order", second[2], "kJ/mol"), num("at the limit of the space", limit[2], "kJ/mol"),
      num("by CCSD", ccsd[2], "kJ/mol"), num("by CCSD(T)", last[2], "kJ/mol"), num("the oxygens apart", apart, "Å")],
    native: { id: "DEEP.md, section 1", label: "the demo" },
    use: { f12: ["premise", "How far a triple of the cube's law stands from its space's limit and from a higher method."] } });

  const [many, asked, left] = pick(told, new RegExp("On (\\d+) triples of the walked liquid the far pull's third takes what " +
    "CCSD\\(T\\) adds from ([\\d.]+) kJ/mol rms to ([\\d.]+)\\."), whose);
  const [strength, least] = pick(told, /Formed on the \d+, the strength is ([\d.]+) and leaves ([\d.]+)\./, whose);
  const [bar] = pick(told, /\| FW4 [^|]*\|[^|]*\| none; ([\d.]+) \|/, whose);
  statement("deep.far", { found, about: "what CCSD(T) adds to three waters past second order, beside the far pull's own third",
    says: `Most of what CCSD(T) adds to three waters of the walked liquid is the far pull's own third. Over ${many} triples it adds ${asked} ` +
      `kJ/mol rms, and the third that the pull of a pair gives, with nothing formed on them, leaves ${left}.`,
    when: `${PARTS} The space is aug-cc-pVDZ, declared. The bar was ${bar}. A strength formed on the triples is ${strength} of the pair's, and it leaves ` +
      `${least}. Second order holds no such third.`,
    grounds: [res, host, lines("deep", "the triples and their seven parts"), amps, held, own("rests_on", "whole.far_third", "why the pull of a pair gives it")],
    wrong_if: "run4w.mjs read, run again on more triples of the liquid, leaves more than the bar.",
    numbers: [num("what CCSD(T) adds, rms", asked, "kJ/mol", many), num("left by the far third, rms", left, "kJ/mol", many), num("its bar", bar, "kJ/mol"),
      num("the strength formed on them", strength, "of the pair's", many), num("left by it", least, "kJ/mol", many)],
    native: { id: "DEEP.md, FW4", label: "the far third" },
    use: { f12: ["premise", "Why the cube's law lays the far pull's own third on triples solved by second order."] } });

  const [spread, adds, addsDoubt, pushes, pushesDoubt] = pick(told, new RegExp("(\\d+) of the triples stand at two spreads, so they give the push of a molecule of " +
    "the liquid as well as its energy\\. CCSD\\(T\\) adds ([\\d.]+) ± ([\\d.]+) kJ/mol and (\\d+) ± (\\d+) MPa to second order\\."), whose);
  const [lawAdds, lawAddsDoubt, lawPushes, lawPushesDoubt, off, offDoubt, offPush, offPushDoubt] = pick(told, new RegExp("as the law holds it, gives ([\\d.]+) ± " +
    "([\\d.]+) and (\\d+) ± (\\d+)\\. The first less the second is (-[\\d.]+) ± ([\\d.]+) kJ/mol and (-\\d+) ± (\\d+) MPa"), whose);
  statement("deep.push", { found, about: "the push of what CCSD(T) adds to three waters of the kernel's liquid",
    says: `The sixth law's far third is somewhat too strong. Past second order CCSD(T) takes ${adds} ± ${addsDoubt} kJ/mol off the bond of a molecule ` +
      `of the kernel's liquid and pushes outward by ${pushes} ± ${pushesDoubt} MPa. The law's far third takes ${lawAdds} ± ${lawAddsDoubt} and pushes by ` +
      `${lawPushes} ± ${lawPushesDoubt}.`,
    when: `${PARTS} The space is aug-cc-pVDZ, declared. ${spread} triples with a middle side under 4.6 Å are drawn from a walk at 300 K as a molecule ` +
      `meets them, each at two spreads. The far third is damped by 2.3 a bohr, as the law holds it. The one less the other is ${bare(off)} ± ${offDoubt} ` +
      `kJ/mol and ${bare(offPush)} ± ${offPushDoubt} MPa, toward a denser liquid.`,
    grounds: [res, host, lines("deep", "the triples and their seven parts"), file("run", kernel("s4w_runs/twins_deep.json"), "what each stands for"), amps, held,
      own("rests_on", "deep.far", "the far third on the same triples")],
    wrong_if: "run4w.mjs read, run again on more triples at two spreads, reads the law's far third too weak past its own error.",
    numbers: [num("CCSD(T) past second order, a molecule", adds, "kJ/mol", spread), num("its error", addsDoubt, "kJ/mol"), num("its push", pushes, "MPa", spread),
      num("its error", pushesDoubt, "MPa"), num("the law's far third, a molecule", lawAdds, "kJ/mol", spread), num("its push", lawPushes, "MPa", spread),
      num("the one less the other", off, "kJ/mol", spread), num("its push", offPush, "MPa", spread)],
    native: { id: "DEEP.md, FW4", label: "the push of the far third" },
    use: { f12: ["limit", "The cube's law holds its far third at a strength that its next edition lowers."] } });

  const [twins] = pick(told, /(\d+) triples are drawn from a walk at 300 K as a molecule meets them, each at two spreads/, whose);
  const [energy, doubt, push, pushDoubt] = pick(told, new RegExp("The limit moves a molecule by (-[\\d.]+) ± ([\\d.]+) kJ/mol and " +
    "its push by (-\\d+) ± (\\d+) MPa"), whose);
  const [near, nearOf, away, awayOf] = pick(told, /\| FW3 (?:[^|]*\|){3} ([\d.]+) over (\d+) triples; ([\d.]+) over (\d+) \|/, whose);
  statement("deep.liquid", { found, about: "the triples of the kernel's liquid at the limit of their electrons' space",
    says: `Carried to the limit of their electrons' space, the triples of the kernel's liquid read no thinning of it. They hold a molecule ` +
      `${bare(energy)} ± ${doubt} kJ/mol harder, and their push moves ${bare(push)} ± ${pushDoubt} MPa inward.`,
    when: `${twins} triples are drawn from a walk at 300 K as a molecule meets them, each at two spreads, and solved by second order in ` +
      `aug-cc-pVDZ and aug-cc-pVTZ. Both readings are under one and a half of their own error. The shift of a triple is ${near} kJ/mol rms ` +
      `where its middle side is under 3.3 Å, and ${away} past 4.6.`,
    grounds: [res, host, lines("wide", "the triples, solved in both spaces"), file("run", kernel("s4w_runs/twins.json"), "what each stands for"), wide, held,
      own("rests_on", "limit.two_ways", "parts solved in one space have one limit")],
    wrong_if: "run4w.mjs read, with the last twins solved, reads a push outward past its own error.",
    numbers: [num("the energy of a molecule moves by", energy, "kJ/mol", twins), num("its error", doubt, "kJ/mol"), num("the push moves by", push, "MPa", twins),
      num("its error", pushDoubt, "MPa"), num("shift under 3.3 Å, rms", near, "kJ/mol", nearOf), num("shift past 4.6 Å, rms", away, "kJ/mol", awayOf)],
    native: { id: "DEEP.md, FW3", label: "the shift in the liquid" },
    use: { f12: ["limit", "The cube's law holds its triples without this shift, and none of its excess density is read in it."] } });

  const cost = (row) => pick(told, new RegExp(`\\| ${row} [^|]*\\|[^|]*\\| (\\d+) s \\| (\\d+) s,`), whose);
  const [threeBar, threeS] = cost("FW1"), [deepBar, deepS] = cost("FW2");
  statement("deep.time", { found, what: "instrument", about: `${TIER.deep.module} and ${TIER.deep.beside}, a third in seven parts`,
    says: `The kernel takes three waters to their space's limit in ${threeS} s of one processor, and solves them by CCSD(T) in ${deepS} s.`,
    when: `Each time is the median of three processes, in seconds of processor, on one machine under other work. The bars were ${threeBar} and ${deepBar}.`,
    grounds: [res, wide, amps, held],
    wrong_if: "The same solves on this machine and these bytes, with no other work running, read longer times.",
    numbers: [num("the limit of a third, median", threeS, "s"), num("its bar", threeBar, "s"),
      num("a third by CCSD(T), median", deepS, "s"), num("its bar", deepBar, "s")],
    native: { id: "DEEP.md, FW1 and FW2", label: "cost" },
    use: { f12: ["background", "What a triple past the law's own costs."] } });
  link("limit.third", "led_to", "deep.third", "The same way of solving, in a wider space and past second order.", "deep");
  link("deep.far", "supports", "whole.far_third", "The kernel's own triples hold the third that the theorem gives.", "deep");
  link("deep.push", "qualifies", "whole.far_third", "At two spreads of the triples its strength in the law reads somewhat too large.", "deep");
}

// ---- ice at rest under a law: a molecule's energy inside it, ten cells less five over the 600 between, at the side of
// the cell where it is least. start gives an instance with the law laid, and hash the digest that a column asks for.
// The density is by the masses the step reads, the count's, and the mole's 6.02214076e23
function iceAtRest(start, hash) {
  const cells = (nz, side) => {
    const m = start(), r = m.X.k_column(nz, side, side * Math.sqrt(3) / 5, 40, hash(m));
    if (r !== 1) throw new Error(`k_column(${nz}, ${side}) is refused with code ${m.X.k_why()}`);
    m.X.k_steps(0);
    return m.X.m_e_pot();
  };
  const inside = (side) => (cells(10, side) - cells(5, side)) / 600;
  let lo = 21, hi = 24;
  for (const s = (Math.sqrt(5) - 1) / 2; hi - lo > 1e-3;) {
    const x = hi - s * (hi - lo), y = lo + s * (hi - lo);
    if (inside(x) < inside(y)) hi = y; else lo = x;
  }
  const side = (lo + hi) / 2, volume = side ** 3 * Math.sqrt(3) / 5 / 120, mass = massOf(start());
  return { side_angstrom: side, energy_inside_kj_mol: inside(side), volume_angstrom3: volume, mass_u: mass,
    density_g_cm3: mass / (volume * 0.602214076) };
}
// a molecule's mass as the step reads it, u
const massOf = (m) => [0, 1, 2].reduce((s, k) => s + m.d.getFloat64(0x1E8F900 + 32 + 8 * k, true), 0);

// ================================================================ a pair by CCSD(T) in the wider space, on every empty orbital: kernel_s4n.wasm
// The numbers are S4N_RESULTS.md's, which run4n.mjs and gate4n.mjs print.
function natural(mod) {
  const whose = TIER.natural.results, told = results("natural").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  checks("natural", found);
  const res = file("run", kernel(whose), "the record of the solves"), wasm = file("run", mod, "the module that solved them");
  const host = file("run", kernel("run4n.mjs"), "the program that prints them"), held = own("control", "natural.bits");
  const lines = file("run", kernel("s4n_runs/pairs_1of1.jsonl"), "the pairs and their parts"), least = file("run", kernel("s4n_runs/held.json"),
    "the same pairs in the narrower space");
  const HOW = "The pairs are drawn from walks of the kernel's own liquid. Each is solved by CCSD(T) and by second order, each oxygen's inner " +
    "pair held, the nuclei at rest, in aug-cc-pVTZ, declared.";

  const [pairs, wideGap, narrowLow, narrowGap] = pick(told, new RegExp("Over (\\d+) pairs of the walked liquid the two ways stand ([\\d.]+) kJ/mol apart at the " +
    "most in aug-cc-pVTZ, and ([\\d.]+) to ([\\d.]+) in aug-cc-pVDZ"), whose);
  statement("natural.two_ways", { found, about: "what CCSD(T) adds to second order for a pair of waters, counted two ways",
    says: `In the wider space the two ways of counting what CCSD(T) adds to a pair of waters come within ${wideGap} kJ/mol of each other. In the ` +
      `narrower space they stand ${narrowLow} to ${narrowGap} apart.`,
    when: `${HOW} One way takes each water in its own functions, the other in the pair's. The count is over ${pairs} pairs, and every one of ` +
      "a pair's 174 empty orbitals is kept.",
    grounds: [res, host, lines, least, wasm, held, own("rests_on", "limit.two_ways", "the two ways have one limit")],
    wrong_if: "run4n.mjs read, run again on more pairs of the liquid, reads a wider gap in the wider space than in the narrower.",
    numbers: [num("the two ways apart at the most, wider space", wideGap, "kJ/mol", pairs), num("at the least, narrower space", narrowLow, "kJ/mol", pairs),
      num("at the most, narrower space", narrowGap, "kJ/mol", pairs)],
    native: { id: "NATURAL.md, N4", label: "the gap" },
    use: { f12: ["premise", "What a higher method adds to the cube's pairs, known to a few hundredths of a kJ/mol."] } });

  const [near, nearAt, far, farAt, rms] = pick(told, new RegExp("The map's word binds by ([\\d.]+) kJ/mol too little at ([\\d.]+) Å and by ([\\d.]+) too much at " +
    "([\\d.]+) Å, ([\\d.]+) rms over the \\d+"), whose);
  statement("natural.shift", { found, about: "the pairs of the cube's law beside CCSD(T) in the wider space",
    says: `The cube's law takes what CCSD(T) adds to a pair from the narrower space, and that word is ${rms} kJ/mol rms off the wider one. It binds ` +
      `a pair at ${nearAt} Å by ${near} too little, and one at ${farAt} Å by ${far} too much.`,
    when: `${HOW} The narrower space is aug-cc-pVDZ, each water in its own functions, as the law's map holds it. The count is over ${pairs} pairs.`,
    grounds: [res, host, lines, least, wasm, held],
    wrong_if: "run4n.mjs read, run again on more pairs of the liquid, reads twice this shift or a shift of the other sign near and far.",
    numbers: [num("the shift, rms", rms, "kJ/mol", pairs), num("too little at the nearest pair", near, "kJ/mol"), num("its oxygens apart", nearAt, "Å"),
      num("too much at the farthest", far, "kJ/mol"), num("its oxygens apart, the farthest", farAt, "Å")],
    native: { id: "NATURAL.md, FN3", label: "the shift" },
    use: { f12: ["limit", "The law of the cube's water holds its pairs without this shift until its next edition."] } });

  const [others, kept, whole] = pick(told, /Each pair is read with the three formed on the other (\d+), and ([\d.]+) rms are left of ([\d.]+)\./, whose);
  const [ruleBar] = pick(told, /\| FN4 [^|]*\| [\d.]+ kJ\/mol \| ([\d.]+) \|/, whose), read = `${+others + 1}`;
  statement("natural.rule", { found, about: "the shift that the wider space brings to the pairs that are not solved again",
    says: `Three numbers of a pair's older solves carry the shift to the pairs that are not solved again. Over ${read} pairs of the kernel's liquid, ` +
      `each read with the three formed on the others, they leave ${kept} kJ/mol rms of ${whole}.`,
    when: `${HOW} The three stand on what each water borrows in aug-cc-pVTZ, on what the correlation gains from aug-cc-pVDZ, and on what CCSD(T) ` +
      `adds there. The bar was ${ruleBar}. The brief's own word for the shift, read from eight pairs, was missed at every distance.`,
    grounds: [res, host, file("run", kernel("s4n_runs/pairs_deep.jsonl"), "the pairs, each solved both ways"),
      file("run", kernel("s4n_runs/held_deep.json"), "the older solves of the same pairs"), wasm, held, own("rests_on", "natural.shift", "the shift")],
    wrong_if: "run4n.mjs rule, run again on more pairs of the liquid, leaves more than the bar.",
    numbers: [num("left by the three numbers, rms", kept, "kJ/mol", read), num("the shift, rms", whole, "kJ/mol", read), num("its bar", ruleBar, "kJ/mol")],
    native: { id: "NATURAL.md, FN4", label: "the shift's rule" },
    use: { f12: ["premise", "How the pairs of the cube's law take what a higher method adds in the wider space."] } });

  const [bar, keeps, all, less, more] = pick(told, new RegExp("Over (2\\^-\\d+) of an electron stand (\\d+ to \\d+) of the (\\d+) empty orbitals, and the step on them alone is " +
    "([\\d.]+) to ([\\d.]+) kJ/mol off"), whose);
  statement("natural.cut", { found, about: "the empty orbitals that hold little, in a pair of waters",
    says: `The empty orbitals of a pair that hold under ${bar} of an electron carry ${less} to ${more} kJ/mol of what CCSD(T) adds, as much as the ` +
      "wider space was asked for. So the kernel keeps every one.",
    when: `${HOW} By second order ${keeps} of the ${all} hold more. The count is over three pairs, at 2.73, 2.80 and 3.93 Å.`,
    grounds: [res, host, file("run", kernel("s4n_runs/pairs_bars.jsonl"), "the same pairs over a bar"), lines, wasm, held],
    wrong_if: "run4n.mjs cut, run again on these pairs and bytes, reads under a quarter of this.",
    numbers: [num("taken by the cut, at the least", less, "kJ/mol", 3), num("at the most", more, "kJ/mol", 3), num("empty orbitals", all, "orbitals")],
    native: { id: "NATURAL.md, section 2", label: "the cut" },
    use: { f12: ["background", "Why a pair of the cube's water is solved on every orbital, at four times the time."] } });

  const [barS, seconds] = pick(told, /\| FN1 [^|]*\| 350 s \| (\d+) s \| (\d+) s,/, whose);
  statement("natural.time", { found, what: "instrument", about: `${TIER.natural.module}, a pair of waters by CCSD(T) in 184 functions`,
    says: `The kernel solves a pair of waters by CCSD(T) in 184 functions, both ways, in ${seconds} s of one processor.`,
    when: `The time is the median of five processes, in seconds of processor, on one machine under other work. The bar was ${barS}.`,
    grounds: [res, wasm, held],
    wrong_if: "The same solve on this machine and these bytes, with no other work running, reads a longer time.",
    numbers: [num("a pair, median", seconds, "s"), num("its bar", barS, "s")],
    native: { id: "NATURAL.md, FN1", label: "cost" },
    use: { f12: ["background", "What a pair of the cube's law costs past second order in the wider space."] } });
  link("limit.two_ways", "led_to", "natural.two_ways", "The theorem says that the two ways meet, and a higher method shows it.", "natural");
  link("natural.shift", "qualifies", "limit.rows", "Those limits keep the narrower space's word for what CCSD(T) adds.", "natural");
}

// ================================================================ a pair in the next space, and its limit with nothing declared: kernel_s4h.wasm
// The numbers are S4H_RESULTS.md's, which run4h.mjs and gate4h.mjs print.
function nextSpace(mod) {
  const whose = TIER.next.results, told = results("next").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  checks("next", found);
  const res = file("run", kernel(whose), "the record of the solves"), wasm = file("run", mod, "the module that solved them");
  const host = file("run", kernel("run4h.mjs"), "the program that prints them"), held = own("control", "next.bits");
  const liquid = file("run", kernel("s4h_runs/pairs_liquid.jsonl"), "the pairs, each solved both ways in both spaces"),
    twins = file("run", kernel("s4h_runs/twins.json"), "how many such pairs a molecule has");
  const HOW = "The solves are by second order, each oxygen's inner pair held, in aug-cc-pVTZ and aug-cc-pVQZ, 92 and 172 functions a water, " +
    "both declared. The nuclei stand still.";
  const bare = (x) => x.replace("-", "");

  const [limit, older] = pick(told, /The bond of `S4L_RESULTS\.md` stands at (-[\d.]+) at its limit, for (-[\d.]+)\./, whose);
  const [apart, wide, wideBoth] = pick(told, /a bond, its oxygens ([\d.]+) Å apart .*?\| aug-cc-pVQZ, 172 \| (-[\d.]+) \| (-[\d.]+) \|/, whose);
  statement("next.bond", { found, about: "one hydrogen bond between two waters, in the next space and at its limit",
    says: `Two waters whose oxygens stand ${apart} Å apart along a bond hold ${bare(limit)} kJ/mol at the limit of their electrons' space. The rule of the ` +
      `two narrower spaces had put the bond at ${bare(older)}.`,
    when: `${HOW} In the wider of the two the bond has ${bare(wide)} as solved and ${bare(wideBoth)} in the pair's own functions. The limit is that space's ` +
      "mean field and the correlation of both spaces carried on by the cube rule, in the pair's own functions, and no number of it is declared.",
    grounds: [res, host, file("run", kernel("s4h_runs/pairs_1of1.jsonl"), "the bond's twelve numbers"), wasm, held,
      own("rests_on", "limit.two_ways", "the two ways of counting have one limit")],
    wrong_if: "run4h.mjs show, run again on these bytes, or a solve in a still wider space, reads another limit of the bond.",
    numbers: [num("the bond at its limit", limit, "kJ/mol"), num("by the older rule", older, "kJ/mol"), num("next space, as solved", wide, "kJ/mol"),
      num("next space, in the pair's functions", wideBoth, "kJ/mol"), num("the oxygens apart", apart, "Å")],
    native: { id: "NEXT.md, FH2", label: "one bond" },
    use: { f12: ["premise", "The bond that the cube's water is held by, in a space where nothing of its limit is declared."] } });

  const [pairs, whole] = pick(told, /(\d+) pairs of the walked liquid, (\d+) pairs at two spreads of it, stand over/, whose);
  const [shift, off, push, pushOff] = pick(told, /A molecule of that liquid is bound ([\d.]+) ± ([\d.]+) kJ\/mol less hard, and the same places push outward by (\d+) ± (\d+) MPa more\./, whose);
  const [rowsIn, rowsAll] = pick(told, /\| FH3 [^|]*\|[^|]*\|[^|]*\| (\d+) of (\d+) rows in; \*\*missed\*\*/, whose);
  statement("next.shift", { found, about: "the pairs of the cube's liquid at the limit of the next space, beside the rule of the cube's law",
    says: `The rule that took the pairs of the cube's law to their limit binds them too hard. In the next space a molecule of the kernel's own liquid is ` +
      `bound ${shift} ± ${off} kJ/mol less, and the same places push outward by ${push} ± ${pushOff} MPa more.`,
    when: `${HOW} ${pairs} pairs are solved: ${whole} drawn from walks of the liquid at 300 K, each at two spreads of it. Each is weighed by how many such ` +
      `pairs a molecule has. By distance and by kind the shift was foretold from a published program's solves, and ${rowsIn} of ${rowsAll} rows lie within ` +
      "their bar.",
    grounds: [res, host, liquid, twins, wasm, held, own("rests_on", "next.bond", "the same limit at one bond")],
    wrong_if: "run4h.mjs rule, run again on other pairs of the liquid, reads a shift of another size, or of the other sign.",
    numbers: [num("less bound, a molecule", shift, "kJ/mol", pairs), num("its error", off, "kJ/mol"), num("the push outward", push, "MPa", pairs),
      num("its error, the push", pushOff, "MPa"), num("rows within their bar", rowsIn, "rows"), num("rows foretold", rowsAll, "rows")],
    native: { id: "NEXT.md, FH3", label: "the shift" },
    use: { f12: ["premise", "The largest piece of what makes the cube's liquid too dense, read in the kernel."] } });

  const [left, energy, energyOff, rest, restOff] = pick(told, new RegExp("They leave ([\\d.]+) kJ/mol rms, and over the liquid ([\\d.]+) ± ([\\d.]+) kJ/mol a molecule " +
    "and ([\\d.]+) ± ([\\d.]+) MPa\\."), whose);
  const [low, high] = pick(told, /From 3\.1 to 3\.7 Å they leave a pair ([\d.]+) to ([\d.]+) too deep\./, whose);
  statement("next.rule", { found, about: "the limit of the pairs that the next space has not solved",
    says: `Seven numbers carry the limit of the next space to a pair that only the two narrower spaces have solved. Over ${pairs} pairs of the liquid they leave ` +
      `${left} kJ/mol rms, and nothing past the noise of the liquid's energy or of its push.`,
    when: `${HOW} Each pair is read with the seven formed on the other nine tenths, and a pair's two spreads stay together. Over the liquid ${energy} ± ` +
      `${energyOff} kJ/mol a molecule and ${rest} ± ${restOff} MPa are left. From 3.1 to 3.7 Å they leave a pair ${low} to ${high} kJ/mol too deep.`,
    grounds: [res, host, file("run", kernel("s4h_runs/rule.json"), "the seven numbers"), liquid, twins, wasm, held,
      own("rests_on", "next.shift", "the shift that they carry")],
    wrong_if: "run4h.mjs rule, run again on other pairs of the liquid, leaves twice this.",
    numbers: [num("left by the seven numbers, rms", left, "kJ/mol", pairs), num("left a molecule", energy, "kJ/mol", pairs), num("its error", energyOff, "kJ/mol"),
      num("left of the push", rest, "MPa", pairs), num("its error, the push", restOff, "MPa")],
    native: { id: "NEXT.md, section 3", label: "choice 5" },
    use: { f12: ["premise", "How every pair of the cube's next law takes the next space's limit."] } });

  const [arm, angle, solves] = pick(told, /A lone water rests at ([\d.]+) Å and ([\d.]+)° by the same limit\*\*, second order, from (\d+) solves/, whose);
  const [olderArm, olderAngle] = pick(told, /by `LIMIT\.md`'s rule at ([\d.]+) Å and ([\d.]+)°/, whose);
  statement("next.water", { found, about: "where one water rests at the limit of the next space",
    says: `One water alone rests with arms of ${arm} Å at ${angle}° in the limit of the next space. The rule of the narrower spaces had put it at ${olderArm} Å ` +
      `and ${olderAngle}°.`,
    when: `${HOW} The water is solved at 13 shapes in each of three spaces, ${solves} solves, and a smooth function through them gives its least place.`,
    grounds: [res, host, file("run", kernel("s4h_runs/water_1of1.jsonl"), "the solves of the lone water"), wasm, held],
    wrong_if: "run4h.mjs read, run again on these solves, or a solve in a still wider space, puts the water elsewhere.",
    numbers: [num("arm", arm, "Å"), num("angle", angle, "deg"), num("arm by the older rule", olderArm, "Å"), num("angle by the older rule", olderAngle, "deg")],
    native: { id: "NEXT.md, FH5", label: "the lone water" },
    use: { f12: ["premise", "The shape of the molecule that the cube's next law stands on."] } });

  const [barS, seconds] = pick(told, /\| FH1 [^|]*\| 240 s \| (\d+) s \| (\d+) s,/, whose);
  statement("next.time", { found, what: "instrument", about: `${TIER.next.module}, a pair of waters by second order in 344 functions`,
    says: `The kernel solves a pair of waters by second order in 344 functions, both ways and in both spaces, in ${seconds} s of one processor.`,
    when: `The time is the median of ${pairs} pairs, in seconds of processor, on machines under other work. The bar was ${barS}.`,
    grounds: [res, liquid, wasm, held],
    wrong_if: "The same solve on such a machine and these bytes, with no other work running, reads a longer time.",
    numbers: [num("a pair, median", seconds, "s", pairs), num("its bar", barS, "s")],
    native: { id: "NEXT.md, FH1", label: "cost" },
    use: { f12: ["background", "What a pair of the cube's law costs in the next space."] } });
  link("next.bond", "corrects", "limit.bond", "The rule held a declared number, and the next space's solves put the bond a tenth of a kJ/mol shallower.", "next");
  link("next.shift", "corrects", "limit.rows", "The shifts of the law's map stand on that rule, and it binds the liquid's pairs too hard.", "next");
  link("limit.next_owed", "led_to", "next.shift", "The question asked how much too hard the rule binds a pair, and the kernel's own solves answer it.", "next");
  link("limit.shape_owed", "led_to", "next.water", "The question asked where the limit puts the arms, and the next space moves them once more.", "next");
}

// ================================================================ what pulls an arm: kernel_s4r.wasm
// The numbers are S4R_RESULTS.md's, which run4r.mjs and gate4r.mjs print from the rows in s4r_runs.
function pulls(mod) {
  const whose = TIER.pulls.results, told = results("pulls").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  checks("pulls", found);
  const res = file("run", kernel(whose), "the record of the forming"), wasm = file("run", mod, "the module that forms and answers");
  const rows = file("run", kernel("s4r_runs/rows4r.json"), "the rows it is formed of, with the digests of their solves");
  const run = [res, file("run", kernel("run4r.mjs"), "the program that forms and prints them"), rows, wasm, own("control", "pulls.bits")];
  const bare = (x) => x.replace("-", ""), plainOf = (x) => x.replace(/,/g, "");
  const HOW = "Each water answers by the lowest of ten states of its two arms and its angle, and the slow bodies stand still. The rows are the " +
    "kernel's own solves.";

  const [size, left] = pick(told, /A pair's answer is ([\d.]+) kJ\/mol rms, and the folds that never read a pair leave ([\d.]+) of it out\./, whose);
  const [fresh, miss, of] = pick(told, /(\d+) pairs of a walked liquid that no forming takes miss by ([\d.]+) of ([\d.]+)\./, whose);
  statement("pulls.pair", { found, about: "how a neighbour pulls on a water's two arms and on its angle",
    says: `The kernel forms what a neighbour does to a water's arms from its own solves. On ${fresh} pairs of a walked liquid that it never took, the ` +
      `answer of the arms is missed by ${miss} kJ/mol rms, where the answer itself is ${of}.`,
    when: `${HOW} The pull is three slopes and three curves a neighbour, a function of where the two waters stand. By tenths of its rows that no forming ` +
      `read, the answer is missed by ${left} of ${size} kJ/mol.`,
    grounds: [...run, own("rests_on", "arms.bond", "the ten states and the solves of a pair at thirteen places"), own("rests_on", "next.shift", "the next space's part of the pull")],
    wrong_if: "gate4r.mjs, run again on these bytes, or fresh pairs solved at thirteen places, miss by three times this.",
    numbers: [num("missed on fresh pairs, rms", miss, "kJ/mol", fresh), num("the answer on them, rms", of, "kJ/mol", fresh), num("left out by the folds, rms", left, "kJ/mol"),
      num("the answer of the rows, rms", size, "kJ/mol")],
    native: { id: "PULLS.md, FR1", label: "a pair's answer" },
    use: { f12: ["premise", "What the arms of the cube's waters answer, for every pair of its law."] } });

  const [own3, out3, twins] = pick(told, /That own word is the largest: ([\d.]+) kJ\/mol rms where the middle side is under 2\.9 Å, and ([\d.]+) of it is left out\. It is formed on ([\d,]+) twins of triples\./, whose);
  const [e, eOff, p, pOff] = pick(told, /What the folds leave out holds (-?[\d.]+) ± ([\d.]+) kJ\/mol a molecule of the liquid and (-?[\d.]+) ± ([\d.]+) MPa\./, whose);
  statement("pulls.own", { found, about: "what three waters do to an arm that no two of them do",
    says: `Three waters pull an arm as no two of them do. Where they stand close, what their arms answer past the three pairs' pulls is ${own3} kJ/mol rms a ` +
      "triple.",
    when: `${HOW} The word is formed on ${big(plainOf(twins))} twins of triples, each at two spreads of a walked liquid, by second order in the narrower space. ` +
      `${out3} kJ/mol rms is left out of the closest, whose middle side is under 2.9 Å, and over the liquid ${bare(e)} ± ${eOff} kJ/mol a molecule.`,
    grounds: [...run, own("rests_on", "arms.third", "the solves of a triple with its arms moved"), own("rests_on", "third.always", "why a third holds what no pair shows")],
    wrong_if: "run4r.mjs form, run again on these rows, or triples solved at nineteen places, give a word of another size.",
    numbers: [num("the word of a close triple, rms", own3, "kJ/mol"), num("left out of it, rms", out3, "kJ/mol"), num("twins of triples", plainOf(twins), "twins"),
      num("left of the liquid's energy", e, "kJ/mol a molecule"), num("its error", eOff, "kJ/mol a molecule"), num("left of its push", p, "MPa"), num("its error, the push", pOff, "MPa")],
    native: { id: "PULLS.md, FR2", label: "the own word" },
    use: { f12: ["premise", "An effect of a third water that no pair of the cube's liquid shows."] } });

  const row = (what) => pick(told, new RegExp(`\\| ${what}[^|]* \\| (-[\\d.]+) ± ([\\d.]+) \\| (-\\d+) ± (\\d+) \\|`), whose);
  const pair = row("the pairs' words, "), three = row("the triples' words, "), alone = row("the triples' own words alone, ");
  statement("pulls.liquid", { found, about: "what the arms' answers hold of the kernel's liquid at 300 K",
    says: `In the kernel's own liquid the arms' answers bind a molecule by ${bare(pair[0])} ± ${pair[1]} kJ/mol in its pairs and by ${bare(three[0])} ± ${three[1]} ` +
      `more in its triples. They pull the liquid together by ${bare(pair[2])} and ${bare(three[2])} MPa at the places where it stands.`,
    when: `${HOW} The sums are over twins of pairs and of triples drawn from walks of the liquid, each at two spreads. The triples' own words alone hold ` +
      `${bare(alone[0])} ± ${alone[1]} kJ/mol and ${bare(alone[2])} ± ${alone[3]} MPa. The places stand still, so the push says nothing alone of the density.`,
    grounds: [...run, file("run", kernel("map5s.json"), "the drawn pairs and triples"), own("rests_on", "pulls.pair"), own("rests_on", "pulls.own")],
    wrong_if: "run4r.mjs words, run on other twins of the liquid, reads another sum by three of these errors.",
    numbers: [num("the pairs' words", pair[0], "kJ/mol a molecule"), num("their error", pair[1], "kJ/mol a molecule"), num("the pairs' push", pair[2], "MPa"), num("its error", pair[3], "MPa"),
      num("the triples' words", three[0], "kJ/mol a molecule"), num("error of the triples' words", three[1], "kJ/mol a molecule"), num("the triples' push", three[2], "MPa"),
      num("error of the triples' push", three[3], "MPa"), num("the own words alone", alone[0], "kJ/mol a molecule"), num("the own words' push", alone[2], "MPa")],
    native: { id: "PULLS.md, FR4", label: "the liquid" },
    use: { f12: ["premise", "How much of the cube's water is held by the arms of its molecules."] } });

  const [far, grow, back, gain, ringGrow, ringBack, ringGain] = pick(told, new RegExp("at ([\\d.]+) Å the first water's arms grow by ([\\d.]+) and (-[\\d.]+) thousandths of an ångström " +
    "and it answers (-[\\d.]+) kJ/mol\\. A third water closes the ring: ([\\d.]+) and (-[\\d.]+), and (-[\\d.]+) for each\\."), whose);
  statement("pulls.bond", { found, about: "one hydrogen bond, and the ring that a third water closes",
    says: `In a hydrogen bond the arm that gives it grows by ${grow} thousandths of an ångström, and its water gains ${bare(gain)} kJ/mol. Where a third water ` +
      `closes the ring the same arm grows by ${ringGrow}, and each water gains ${bare(ringGain)}.`,
    when: `${HOW} The oxygens stand ${far} Å apart. The other arm of the water shrinks by ${bare(back)} in the bond and by ${bare(ringBack)} in the ring.`,
    grounds: [...run, own("rests_on", "pulls.pair"), own("rests_on", "pulls.own")],
    wrong_if: "run4r.mjs bond, run again on these bytes, or the bond solved at more places of its arms, reads another growth.",
    numbers: [num("the arm that gives the bond grows", grow, "thousandths of an Å"), num("the other arm", back, "thousandths of an Å"), num("its water gains", gain, "kJ/mol"),
      num("the giving arm in a ring", ringGrow, "thousandths of an Å"), num("each water gains in a ring", ringGain, "kJ/mol"), num("the oxygens apart", far, "Å")],
    native: { id: "PULLS.md, part 1", label: "the demo" },
    use: { f12: ["premise", "What a bond of the cube's water does to the molecule that gives it."] } });

  const [forming, words] = pick(told, /\| FR5 [^|]*\| 40; 20 \| 120; 60 \| ([\d.]+); ([\d.]+): met \|/, whose);
  statement("pulls.time", { found, what: "instrument", about: `${TIER.pulls.module}, the forming of the pulls and the arms' words`,
    says: `The kernel forms the pulls in ${forming} s of one processor, and reads the arms' words of 56,000 triples and 8,000 pairs in ${words} s.`,
    when: "Seconds of processor on a machine under other work. The bars set before the run were 120 and 60.",
    grounds: [res, file("run", kernel("gate4r.mjs"), "the gate that reads the times"), wasm],
    wrong_if: "gate4r.mjs on such a machine and these bytes, with no other work running, reads longer times.",
    numbers: [num("the forming", forming, "s"), num("the words", words, "s"), num("bar of the forming", 120, "s"), num("bar of the words", 60, "s")],
    native: { id: "PULLS.md, FR5", label: "cost" },
    use: { f12: ["background", "What the arms' words cost for the rows of the cube's law."] } });
  link("whole.arms_owed", "led_to", "pulls.liquid", "The question asked what the arms answer in the law's own liquid, and the kernel now forms the word of every pair and triple.", "pulls");
  link("arms.pairs", "led_to", "pulls.pair", "The same answer, formed by the pull itself on every solved pair in the place of 14 numbers on 120.", "pulls");
  link("arms.third", "led_to", "pulls.own", "The share that stood for a triple's answer gives way to a function of its own.", "pulls");
}

// ================================================================ the level in the summed pull: kernel_s4m.wasm
// The numbers are S4M_RESULTS.md's, which run4m.mjs tell prints from the kept lines in s4m_runs.
function summed(mod) {
  const whose = TIER.summed.results, told = results("summed").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  checks("summed", found);
  const res = file("run", kernel(whose), "the record of the readings"), wasm = file("run", mod, "the module that sums the pulls and answers");
  const host = file("run", kernel("run4m.mjs"), "the program that reads the kept frames and tells the means");
  const form = file("run", kernel("s4m_runs/form4m.json"), "the form of a triple's own pull, with what its folds leave out");
  const lines = (name) => [1, 2].map((k) => file("run", kernel(`s4m_runs/${name}_${k}of2.jsonl`), "a line a molecule, from one half of the kept frames"));
  const words = [own("rests_on", "pulls.pair", "what a neighbour pulls, and the pairs' words"), own("rests_on", "pulls.own", "the triples' words")];
  const control = own("control", "summed.bits"), bare = (x) => x.replace("-", ""), plainOf = (x) => x.replace(/,/g, "");
  const two = (what) => pick(told, new RegExp(`\\| ${what} \\| \\**(-[\\d.]+) ± ([\\d.]+)\\** \\| \\**(-[\\d.]+) ± ([\\d.]+)\\** \\|`), whose);
  const level = two("the answer to the sum, twenty states"), holds = two("what the words hold of it"), miss = two("\\*\\*what the words miss\\*\\*");
  const push = two("its push at 1 g/cm3, at places that stand still, MPa");
  const doubt = pick(told, /\| the form's own doubt of that \| ([\d.]+) \| ([\d.]+) \|/, whose);
  const n = pick(told, /\| molecules, frames \| (\d+), (\d+) \| (\d+), (\d+) \|/, whose);
  const near = pick(told, /\| neighbours and triples a molecule \| ([\d.]+), ([\d,]+) \| ([\d.]+), ([\d,]+) \|/, whose);
  const ten = pick(told, /the ten read (-[\d.]+) to (-[\d.]+) in the liquid and (-[\d.]+) to (-[\d.]+) in ice\./, whose);
  const [reach] = pick(told, /the pull of every neighbour under (\d+) bohr/, whose), [solved] = pick(told, /The own pull stands on (\d+) triples\./, whose);
  const [doubts] = pick(told, /In ice the words miss a fifth of a kJ\/mol, (\w+) of the form's doubts from 0\./, whose);
  const [down, up] = pick(told, /carried whole from the origin by e\^-([\d.]+) and e\^\+([\d.]+)/, whose);
  const [dense] = pick(told, /Ice's push at its own density is ([\d.]+) of the row's\./, whose);
  const HOW = "A water answers the sum of what every neighbour and every triple pull on it by the lowest of twenty states of its two arms and its angle, and " +
    "the slow bodies stand still. The words are S4r's: its answer to one neighbour, and to two with the triple's own pull, on ten states.";
  const regime = (k, where, bath) => `${HOW} The mean is over ${n[k]} molecules of ${n[k + 1]} kept frames of law 7's own walk of ${where} ${bath}, and an error is ` +
    `that of the mean. A molecule has ${near[k]} neighbours under ${reach} bohr and ${big(plainOf(near[k + 1]))} triples in the mean. The form's doubt is the jackknife of ` +
    `ten forms that each leave a tenth of the ${solved} solved triples out, and the ten read ${bare(ten[k])} to ${bare(ten[k + 1])} kJ/mol.`;
  const numbersOf = (k) => [num("what the words miss", miss[k], "kJ/mol a molecule"), num("its error", miss[k + 1], "kJ/mol a molecule"),
    num("the form's own doubt of it", doubt[k / 2], "kJ/mol a molecule"), num("the answer to the sum", level[k], "kJ/mol a molecule"),
    num("error of the answer", level[k + 1], "kJ/mol a molecule"), num("what the words hold", holds[k], "kJ/mol a molecule"),
    num("error of what they hold", holds[k + 1], "kJ/mol a molecule"), num("the ten forms read from", ten[k], "kJ/mol a molecule"),
    num("the ten forms read to", ten[k + 1], "kJ/mol a molecule"), num("molecules", n[k], "molecules"), num("frames", n[k + 1], "frames"),
    num("neighbours a molecule", near[k], "waters"), num("triples a molecule", plainOf(near[k + 1]), "triples")];
  const WRONG = "run4m.mjs tell, run again on the kept lines, tells another mean, or run4m.mjs read, run again on the walk's kept frames and these bytes, writes " +
    "other lines.";

  statement("summed.liquid", { found, about: "what the pairs' and the triples' words miss of a water's answer in the kernel's liquid at 300 K",
    says: `In the kernel's own liquid at 300 K a water that answers all of its neighbours at once gains ${bare(level[0])} ± ${level[1]} kJ/mol. The words of its pairs ` +
      `and its triples hold ${bare(holds[0])} ± ${holds[1]} of that. They miss ${bare(miss[0])} ± ${miss[1]} kJ/mol a molecule, which is under the ${doubt[0]} that the ` +
      "form of a triple's own pull leaves in doubt.",
    when: regime(0, "the liquid", "in a bath at 300 K"),
    grounds: [res, host, ...lines("liq300"), form, wasm, control, ...words],
    wrong_if: WRONG,
    numbers: numbersOf(0),
    native: { id: "SUMMED.md, FM1", label: "the liquid" },
    use: { f12: ["premise", "What the words of the cube's law leave out of a water's answer to all of its neighbours, in the liquid."] } });

  statement("summed.ice", { found, about: "what the pairs' and the triples' words miss of a water's answer in the kernel's ice at 240 K",
    says: `In the kernel's own ice at 240 K a water that answers all of its neighbours at once gains ${bare(level[2])} ± ${level[3]} kJ/mol. The words of its pairs and ` +
      `its triples hold ${bare(holds[2])} ± ${holds[3]} of that. They miss ${bare(miss[2])} ± ${miss[3]} kJ/mol a molecule, ${doubts} of the form's own doubts of ` +
      `${doubt[1]} from 0.`,
    when: regime(2, "ice", "at 240 K"),
    grounds: [res, host, ...lines("ice240"), form, wasm, control, ...words],
    wrong_if: WRONG,
    numbers: numbersOf(2),
    native: { id: "SUMMED.md, FM2", label: "ice" },
    use: { f12: ["premise", "What the words of the cube's law leave out of a water's answer to all of its neighbours, in ice."] } });

  statement("summed.push", { found, about: "how what the words miss of a water's answer pushes the kernel's liquid and its ice",
    says: `What the pairs' and the triples' words miss of a water's answer pulls the kernel's liquid together by ${bare(push[0])} ± ${push[1]} MPa at 300 K and its ` +
      `ice by ${bare(push[2])} ± ${push[3]} MPa at 240 K, each at 1 g/cm³ and at places that stand still.`,
    when: `${HOW} Each kept frame is read twice more, its waters carried whole from the origin by e^−${down} and e^+${up}, and the push is the slope of what the ` +
      `words miss between the two readings. At its own density ice's push is ${dense} of this one. Frames walked at two densities are not read, so the push says ` +
      "nothing alone of the density.",
    grounds: [res, host, ...lines("liq300"), ...lines("ice240"), wasm, control, own("rests_on", "summed.liquid"), own("rests_on", "summed.ice")],
    wrong_if: "run4m.mjs tell, run again on the kept lines, tells another push, or run4m.mjs read --spread, run again on the walk's kept frames and these " +
      "bytes, writes other lines.",
    numbers: [num("the liquid's push", push[0], "MPa"), num("its error", push[1], "MPa"), num("the ice's push", push[2], "MPa"),
      num("error of the ice's push", push[3], "MPa"), num("the ice's push at its own density, of the one at 1 g/cm³", dense, "ratio")],
    native: { id: "SUMMED.md, FM1 and FM2", label: "the push" },
    use: { f12: ["background", "Which way the words' miss pushes the cube's water, at places that stand still."] } });
  link("pulls.liquid", "led_to", "summed.liquid", "The pairs' and the triples' words of the liquid are taken off what a water answers to all of its neighbours at once, and " +
    "what they miss is read.", "summed");
  link("summed.ice", "qualifies", "fine.ice", "Law 7 holds the arms' answer of its ice in the words of pairs and triples, and a water that answers all of its neighbours " +
    "at once gains more than those words hold.", "summed");
}

// ================================================================== the arms' shared answer: kernel_s4s.wasm
// The numbers are S4S_RESULTS.md's, which run4s.mjs tells of the kept solves. The module answers its 48 places again
// here, and a number that the results print otherwise stops the group.
async function shared(mod) {
  const whose = TIER.shared.results, told = results("shared").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  const brief = flat(kernel("briefs/SHARED.md")).replaceAll("−", "-"), ICE = "ice240", LIQUID = "liq300", bare = (x) => x.replace("-", "");
  checks("shared", found);

  // a row of the finding's table, ice and the liquid, and the slope that stands under it
  const PAIR = "\\**(-?[\\d.]+) ± ([\\d.]+)\\** \\| \\**(-?[\\d.]+) ± ([\\d.]+)\\** \\|";
  const row = (what) => pick(told, new RegExp(`\\| \\**${what}\\** \\| ${PAIR}`), whose);
  const slope = (what) => pick(told, new RegExp(`\\| \\**${what}\\** \\| [^|]* \\| [^|]* \\| \\| its slope \\| ${PAIR}`), whose);
  const END = "the shared answer at its end", TURNING = "what the turning adds", QUIVER = "what the neighbours' own spread adds";
  const end = row(END), first = row("the shared answer, first pass"), turning = row(TURNING), quiver = row(QUIVER), level = row("the level in the summed pull");
  const endSlope = slope(END), turningSlope = slope(TURNING);
  const [n, , nLiquid] = pick(told, /\| molecules, places \| (\d+), (\d+) \| (\d+), \d+ \|/, whose), [units] = pick(told, /\| ([\d,]+) units stand;/, whose);
  const line = pick(told, /\| \*\*the line\*\* \| \*\*(-[\d.]+)\*\* \| \*\*([\d.]+)\*\* \| \*\*([\d.]+)\*\* \| \*\*([\d.]+)\*\* \|/, whose);
  const [most, byHand] = pick(told, /e ([\d.]+) at the most; the ratio ([\d.]+e-\d+) kJ\/mol off the pull stretched by hand/, whose);
  const [left, ends] = pick(told, /([\d.]+) kJ\/mol rms is left of the 48 places and [\d.]+ of a phase's mean; F at either end moves a mean by ([\d.]+) \|/, whose);
  const [leftRows, rows] = pick(told, /no bar reads it: ([\d.]+) kJ\/mol rms of its ([\d,]+) rows/, whose);
  const [molecules, ofIce, ofLiquid] = pick(told, /The level's list is (\d+) molecules of the spread walk's own frames, (\d+) of ice and (\d+) of the liquid, each at three volumes/, whose);
  const off = pick(told, /\| the spread walk's frames \| the same \| (-?[\d.]+) ± ([\d.]+), \S+ ± [\d.]+ \| (-?[\d.]+) ± ([\d.]+), \S+ ± [\d.]+ \|/, whose);
  const [apart, apartClassic] = pick(told, /so lays the two levels ([\d.]+) kJ\/mol apart from where they stand, and ([\d.]+) on the classical frames\./, whose);
  const [trial, trialMiss] = pick(told, /\| FQ2 the turning's \| (-[\d.]+), [^|]*\|[^|]*: ice misses the trial's by ([\d.]+) \|/, whose);
  const [pullIce, pullLiquid, pull] = pick(brief, /On trial ([\d.]+) kJ\/mol a bohr in ice at 240 K and ([\d.]+) in the liquid at 300 K; the record holds one number, their middle, ([\d.]+),/, "SHARED.md");
  const [near] = pick(brief, /\*\*Two neighbours count where one of them is under ([\d.]+) bohr\.\*\*/, "SHARED.md"), [space] = pick(brief, /second order in (aug-cc-pVDZ);/, "SHARED.md");

  // the 48 places answered again, and the level's rows beside its own line
  const V = await import(pathToFileURL(kernel("scripts4s.mjs")).href), H = await import(pathToFileURL(kernel("run4s.mjs")).href);
  const reading = standing("s4s_read.json", false, { module: TIER.shared.module, module_sha256: sha(mod), script_sha256: sha(V.SCRIPT), results_sha256: sha(kernel(whose)) }, () => {
    const where = V.placesOf(), got = H.lined(V.opened(mod), V.readScript()), N = got.line, to = (x) => Number(x.toFixed(6));
    const phase = (f) => { const g = V.phases(where, got.places.map((p) => V.KJ * f(p))); return Object.fromEntries(V.FRAMES.map((k) => [k, { mean: to(g[k].mean), error: to(g[k].error), slope: to(g[k].slope), slope_error: to(g[k].slopeError) }])); };
    const seen = new Set(), list = V.levelsOf(V.RUNS, true).filter((l) => l.at < 0 && !seen.has(V.keyOf(l)) && seen.add(V.keyOf(l)));
    const miss = (l) => V.KJ * (l.level - N[4] - l.words.reduce((s, w, k) => s + N[5 + k] * w, 0));
    const own = (k) => { const at = new Map(); for (const l of list) if (l.name === k && l.ln === 0) at.set(l.frame, [...(at.get(l.frame) ?? []), miss(l)]);
      const all = [...at.values()]; return { mean: to(V.mean(all.flat())), error: to(V.sem(all.map(V.mean))), molecules: all.flat().length, frames: all.length }; };
    const each = (f) => Object.fromEntries(V.FRAMES.map((k) => [k, f(k)])), shares = (k) => got.places.filter((_, i) => where[i].name === k).map((p) => p.e);
    return { unit: "kJ/mol a water, where none is named", places: where.length, frames: each((k) => new Set(where.filter((p) => p.name === k).map((p) => p.frame)).size),
      phases: { how: "the mean of a molecule's two volumes, its error over the molecules, and the slope in the logarithm of the volume", level: phase((p) => p.level), first_pass: phase((p) => p.G * (1 - p.e)), end: phase((p) => p.G), turning: phase((p) => p.turn), neighbours_quiver: phase((p) => p.still) },
      share_of_two_growths: { how: "the sum of a molecule's two growths with the added pull over the sum before it, less 1; the end is the first pass over 1 less this", least: each((k) => to(Math.min(...shares(k)))), most: each((k) => to(Math.max(...shares(k)))) },
      line: { constant: to(V.KJ * N[0]), pairs: to(N[1]), triples_of_two_pulls: to(N[2]), triples_own: to(N[3]) },
      left_by_the_line: { of_the_places_rms: to(V.rms(got.places.map((p) => V.KJ * (p.G + p.turn + p.still - [8, 12, 16].reduce((s, o) => s + N[o] + p.words.reduce((t, w, k) => t + N[o + 1 + k] * w, 0), 0))))),
        of_the_levels_rows_rms: to(V.rms(list.map(miss))), rows: list.length, at_the_molecules_own_volume: { how: "the mean over the molecules and its error over the frames", ...each(own) } } };
  });
  const E = read(reading), P = E.phases, L = E.left_by_the_line, atOwn = L.at_the_molecules_own_volume;
  const agree = (what, value, printed) => { const digits = printed.split(".")[1]?.length ?? 0; if (value.toFixed(digits) !== printed) throw new Error(`${whose} has ${printed} for ${what}, and the module reads ${value}`); };
  // the quiver's slopes are left out: the results round them twice, 0.1347 by 0.135 to 0.14, and no statement takes them
  for (const [what, by, printed, slopes] of [["the level", P.level, level], ["the first pass", P.first_pass, first], ["the end", P.end, end, endSlope], ["the turning", P.turning, turning, turningSlope], ["the quiver", P.neighbours_quiver, quiver]]) {
    [ICE, LIQUID].forEach((k, i) => { agree(`${what}, ${k}`, by[k].mean, printed[2 * i]); agree(`the error of ${what}, ${k}`, by[k].error, printed[2 * i + 1]);
      if (slopes) { agree(`the slope of ${what}, ${k}`, by[k].slope, slopes[2 * i]); agree(`the slope's error of ${what}, ${k}`, by[k].slope_error, slopes[2 * i + 1]); } });
  }
  Object.values(E.line).forEach((v, k) => agree(`number ${k} of the line`, v, line[k]));
  agree("the largest share", Math.max(...Object.values(E.share_of_two_growths.most)), most);
  agree("what the line leaves of the places", L.of_the_places_rms, left); agree("what it leaves of the level's rows", L.of_the_levels_rows_rms, leftRows);
  [ICE, LIQUID].forEach((k, i) => { agree(`the level's miss, ${k}`, atOwn[k].mean, off[2 * i]); agree(`its error, ${k}`, atOwn[k].error, off[2 * i + 1]); });
  if (big(L.rows) !== rows || n !== nLiquid || E.frames[ICE] !== Number(n) || E.frames[LIQUID] !== Number(n)) throw new Error(`${whose} has other counts of rows, molecules or frames than the kept files`);
  const within = Math.ceil(100 * Math.max(...[ICE, LIQUID].map((k) => 1 - P.first_pass[k].mean / P.end[k].mean)));

  const run = [file("run", kernel(whose), "the record of the readings"), file("run", kernel("run4s.mjs"), "the program that solves the places and tells the means"),
    file("run", V.SCRIPT, "the places' states and every solved unit, as the module takes them"), file("run", mod, "the module that answers"),
    file("run", reading, "this maker's own reading of the module on the kept solves"), own("control", "shared.bits")];
  const solvers = [file("run", kernel("kernel_s4b.wasm"), "the module that solved the molecule and its pairs"), file("run", kernel("kernel_s4l.wasm"), "the module that solved the triples")];
  const WRONG = "run4s.mjs tell, run again on the kept solves, tells another mean, or run4s.mjs solve, run again on the places, writes other energies.";
  const PLACES = `The mean is over ${n} molecules of ${n} kept frames of law 7's classical walk in each phase, each at two volumes, and an error is that of the mean.`;

  statement("shared.answer", { found, about: "what the arms of a water and of its neighbours add when all of them answer each other, in the kernel's ice and liquid",
    says: `In the kernel's own ice at 240 K a water gains ${bare(end[0])} ± ${end[1]} kJ/mol more where its neighbours' arms grow too and all of them answer together. In its liquid at 300 K ` +
      `a water gains ${bare(end[2])} ± ${end[3]} more. What two waters share is counted once.`,
    when: `The sixteen nearest pull a molecule's two arms, and their pull is solved by second order in ${space} with their own arms at rest and as long as they stand, by pairs and by triples ` +
      `with one of the two neighbours under ${near} bohr, ${units} units in all. The molecule answers by the lowest of twenty states of its two arms and its angle, and the slow bodies stand still. ` +
      `The gain is past its answer to the arms at rest. ${PLACES} The energy's slope in the logarithm of the volume is ${endSlope[0]} ± ${endSlope[1]} kJ/mol in ice and ${endSlope[2]} ± ` +
      `${endSlope[3]} in the liquid. The quiver of the neighbours' arms about those lengths adds ${bare(quiver[0])} ± ${quiver[1]} and ${bare(quiver[2])} ± ${quiver[3]} more and is a number of its own. ` +
      "What four waters add to the pull past their triples is not solved.",
    grounds: [...run, ...solvers, own("rests_on", "pulls.pair", "what a neighbour at rest pulls"), own("rests_on", "pulls.own", "what two neighbours at rest pull past that"),
      own("rests_on", "third.fourth", "SharedBit.levels_once, why half of what two waters share comes off each level")],
    wrong_if: WRONG,
    numbers: [num("the shared answer, ice", end[0], "kJ/mol a water"), num("its error, ice", end[1], "kJ/mol a water"), num("the shared answer, the liquid", end[2], "kJ/mol a water"),
      num("its error, the liquid", end[3], "kJ/mol a water"), num("its slope in the logarithm of the volume, ice", endSlope[0], "kJ/mol a water"), num("the slope's error, ice", endSlope[1], "kJ/mol a water"),
      num("its slope in the logarithm of the volume, the liquid", endSlope[2], "kJ/mol a water"), num("the slope's error, the liquid", endSlope[3], "kJ/mol a water"),
      num("the neighbours' quiver, ice", quiver[0], "kJ/mol a water"), num("the quiver's error, ice", quiver[1], "kJ/mol a water"), num("the neighbours' quiver, the liquid", quiver[2], "kJ/mol a water"),
      num("the quiver's error, the liquid", quiver[3], "kJ/mol a water"), num("the answer to the arms at rest, ice", level[0], "kJ/mol a water"), num("the answer to the arms at rest, the liquid", level[2], "kJ/mol a water"),
      num("molecules a phase", n, "molecules")],
    native: { id: "SHARED.md, FQ1", label: "the shared answer" },
    use: { f12: ["premise", "What the arms of a crowd add to the cube's water past the answer of one molecule at a time."] } });

  statement("shared.turning", { found, about: "what the outward pull of a water's own turning adds to its answer, in the kernel's ice and liquid",
    says: `A water that turns pulls its own arms outward. In the crowd that adds ${bare(turning[0])} ± ${turning[1]} kJ/mol to what a water gains in the kernel's ice at 240 K, and ${bare(turning[2])} ± ` +
      `${turning[3]} to what it gains in the liquid at 300 K.`,
    when: `It is what the pull adds beside the neighbours' pull, past what a lone water answers to it. The pull is one outward slope of ${pull} kJ/mol a bohr on each arm in both phases. It lies between ` +
      `${pullIce} in ice and ${pullLiquid} in the liquid, which a trial read of the heat of turning in law 7's spread walk. Either of the two in its place moves a phase's mean by ${ends} kJ/mol at the most. ` +
      `${PLACES} The energy's slope in the logarithm of the volume is ${turningSlope[0]} ± ${turningSlope[1]} kJ/mol in ice and ${turningSlope[2]} ± ${turningSlope[3]} in the liquid. ` +
      `A trial before the build had ${trial.replace("-", "−")} kJ/mol in ice, and the reading misses it by ${trialMiss}.`,
    grounds: [...run, file("source", kernel("briefs/SHARED.md"), "B6, the pull of the turning and where its number is from"), own("rests_on", "shared.answer", "the pull in which the turning is answered"),
      own("mentions", "spread.walk", "the walk whose turning a trial read")],
    wrong_if: WRONG,
    numbers: [num("what the turning adds, ice", turning[0], "kJ/mol a water"), num("its error, ice", turning[1], "kJ/mol a water"), num("what the turning adds, the liquid", turning[2], "kJ/mol a water"),
      num("its error, the liquid", turning[3], "kJ/mol a water"), num("the outward pull on an arm", pull, "kJ/mol a bohr"), num("a phase's mean moved by the pull of either phase, the most", ends, "kJ/mol a water"),
      num("the trial's, ice", trial, "kJ/mol a water"), num("the reading off the trial's, ice", trialMiss, "kJ/mol a water")],
    native: { id: "SHARED.md, FQ2", label: "the turning" },
    use: { f12: ["premise", "What a turning molecule's own pull adds to the arms' answer in the cube's water."] } });

  const worst = [ICE, LIQUID].map((k) => E.share_of_two_growths.most[k]), hand = plain(Number(byHand));
  statement("shared.passes", { found, about: "how soon the passes of the arms' shared answer close, and that the answer is one",
    says: `The first pass of the arms' shared answer stands within ${within}% of its end in both phases, ${first[0].replace("-", "−")} beside ${end[0].replace("-", "−")} kJ/mol a water of ice and ${first[2].replace("-", "−")} beside ` +
      `${end[2].replace("-", "−")} of the liquid. At ${E.places} places the added pull lengthens an arm's growth by at most ${most} of itself. Where that share is under 1, springs that pull on each other have exactly one joint answer.`,
    when: `The means are over ${n} molecules of ice at 240 K and ${n} of the liquid at 300 K, each at two volumes. The end is the first pass over 1 less the share, so a place misses its end by its own share, ` +
      `at most ${worst[0].toFixed(3)} in ice and ${worst[1].toFixed(3)} in the liquid. The theorem holds for linear springs, and it asks for the most that neighbours' answers of size 1 add to a pull. The share is read with the neighbours' ` +
      `arms as long as they stand, and a water of twenty states is no linear spring. The end by the share stands within ${hand} kJ/mol a water of the pull stretched by hand to its end.`,
    grounds: [...run, file("run", kernel("gate4s.mjs"), "test Q3, the pull stretched by hand"), own("rests_on", "third.joint_answer", "one joint answer where the share is under 1, and passes that close on it"),
      own("rests_on", "shared.answer", "the answer that the passes go to")],
    wrong_if: "gate4s.mjs, run again on these bytes, reads Q3 red, or a molecule of another frame lengthens its growth by the whole of itself.",
    numbers: [num("the first pass, ice", first[0], "kJ/mol a water"), num("the end, ice", end[0], "kJ/mol a water"), num("the first pass, the liquid", first[2], "kJ/mol a water"), num("the end, the liquid", end[2], "kJ/mol a water"),
      num("the largest share", most, "of a growth"), num("places", E.places, "places"), num("the end off the pull stretched by hand, the most", hand, "kJ/mol a water")],
    native: { id: "SHARED.md, Q3", label: "the passes" },
    use: { f12: ["premise", "Why one pass and its share carry the arms' answer in the cube's water to its end."] } });

  statement("shared.line", { found, about: "one line of the arms' answer on the words of pairs and triples, for the kernel's ice and its liquid",
    says: `One line for ice and the liquid lays the whole answer of a water's arms on the words of its pairs and its triples: ${line[0].replace("-", "−")} kJ/mol a water, ${line[1]} of the pairs' words, ${line[2]} of the ` +
      `triples' words of two pulls and ${line[3]} of the triples' own. It leaves ${apart} kJ/mol a water between the two phases' levels.`,
    when: `The line is the sum of four: the answer to the arms at rest, the shared answer, the turning and the neighbours' quiver. The first stands on ${molecules} molecules of frames of law 7's spread walk, ${ofIce} of ice at 240 K and ` +
      `${ofLiquid} of the liquid at 300 K, each at three volumes, and the line leaves ${leftRows} kJ/mol rms of those ${rows} rows. At the molecules' own volume it leaves ${off[0]} ± ${off[1]} in ice and ${off[2].replace("-", "−")} ± ${off[3]} in the liquid. ` +
      `No bar reads that, and no cause of it is read. On frames of the classical walk a line formed there leaves ${apartClassic} between the two. The other three stand on ${E.places} places, and the line leaves ${left} kJ/mol rms of their sum. ` +
      "The line was read once on the classical walk's frames before these. No walk takes these words: law 7's rows hold the arms' answers to one and to two neighbours.",
    grounds: [...run, ...[1, 2, 3, 4].map((k) => file("run", kernel(`s4s_runs/levelq_${k}of4.jsonl`), "a line a molecule and volume, from one quarter of the spread walk's frames")),
      own("rests_on", "third.carried", "why a line on every water's words is the same line on the pairs and the triples"), own("rests_on", "shared.answer"), own("rests_on", "shared.turning")],
    wrong_if: "run4s.mjs line, run again on the kept files and these bytes, forms other numbers, or it leaves another mean of either phase.",
    numbers: [num("the constant", line[0], "kJ/mol a water"), num("of the pairs' words", line[1], "ratio"), num("of the triples' words of two pulls", line[2], "ratio"), num("of the triples' own words", line[3], "ratio"),
      num("left between the two phases' levels", apart, "kJ/mol a water"), num("left of the level, ice", off[0], "kJ/mol a water"), num("its error, ice", off[1], "kJ/mol a water"), num("left of the level, the liquid", off[2], "kJ/mol a water"),
      num("its error, the liquid", off[3], "kJ/mol a water"), num("left of the level's rows, rms", leftRows, "kJ/mol a water", rows.replace(/,/g, "")), num("left of the other three at the places, rms", left, "kJ/mol a water", E.places)],
    native: { id: "SHARED.md, FQ3", label: "the line" },
    use: { f12: ["limit", "The arms' words that a law of the cube's water takes from this tier, and what one line for ice and the liquid leaves."] } });

  link("summed.ice", "led_to", "shared.answer", "In that reading of ice the neighbours' own arms stand at rest, and here they stand as long as the crowd makes them.", "shared");
  link("summed.liquid", "led_to", "shared.answer", "In that reading of the liquid the neighbours' own arms stand at rest, and here they stand as long as the crowd makes them.", "shared");
  link("third.joint_answer", "led_to", "shared.passes", "The theorem leaves it to solves how much the answers of waters add to each other's pull, and the solves of 48 places say it.", "shared");
  link("third.carried", "led_to", "shared.line", "The theorem leaves it to solves whether ice and the liquid lie on one line, and the solves lay them on one and tell what it leaves.", "shared");
  link("shared.line", "qualifies", "fine.fit", "Law 7's rows hold the arms' answers to one and to two neighbours at rest, and the line says what the whole crowd's answer is in the same words.", "shared");
}

// ================================================= the triples' own pull on the field's own answer: kernel_s4f.wasm
// The numbers are S4F_RESULTS.md's, which run4f.mjs tells of the kept solves and sums. The folds, the fresh draws, the
// far triples, the slabs and the two counts of states are read again here, and a number that the results print
// otherwise stops the group. The moved rest's part and the trial's numbers are the results' own.
async function fields(mod) {
  const whose = TIER.fields.results, told = results("fields").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  const brief = flat(kernel("briefs/OWN.md")).replaceAll("−", "-"), ICE = "ice240", LIQUID = "liq300", minus = (x) => x.replace("-", "−"), decimal = (x) => String(Number(x));
  const [held, at48, calls, words22] = pick(told, /the four records, (\d+) triples' parts and own pulls, (\d+) places twice, the line, a molecule's (\d+) calls and (\d+) rows are the referee's by bits;/, whose);
  checks("fields", found, { equal: `on ${held} triples, ${at48} places, a molecule's ${calls} calls and ${words22} rows of words` });

  const A = "(-?[\\d.]+) ± ([\\d.]+)", PAIR = `\\**${A}\\** \\| \\**${A}\\** \\|`;
  const shells = pick(told, /\| \| to ([\d.]+) Å \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \| past \|/, whose);
  const row = (what) => pick(told, new RegExp(`\\| \\**${what}\\** \\|${" \\**([\\d.]+)\\** \\|".repeat(7)}`), whose), form = row("this form"), older = row("S4m's numbers, on trial");
  const [triples] = pick(told, /the numbers are formed again on ([\d,]+) solved triples\./, whose), [kept, places] = pick(brief, /[\d,]+ triples, (\d+) of `rows4r\.bin` and ([\d,]+) of `water_runs\/own\/runs\/`,/, "OWN.md");
  const [eighty] = pick(brief, /159 constants; (\d+) numbers; the digest,/, "OWN.md"), count = (x) => x.replace(/,/g, "");
  const [draws, ...missed] = pick(told, new RegExp(`misses nothing that (\\d+) fresh draws can tell\\*\\*: ${A} kJ/mol a molecule of ice at 240 K and ${A} of the liquid at 300 K, with slopes in ln V of ${A} and ${A}\\. On trial S4m's numbers miss ${A} and ${A}\\.`), whose);
  const [mean, slope, before] = [missed.slice(0, 4), missed.slice(4, 8), missed.slice(8, 12)];
  const [far, partsMiss, olderMiss] = pick(told, /\| (\d+) triples: ([\d.]+e-\d+) kJ\/mol a bohr rms is missed, and ([\d.]+e-\d+) by S4m's numbers \|/, whose);
  const [side, whole] = pick(told, /solved triples with every side over (\d+) bohr the four parts by themselves miss the arms' pull by [\d.]+e-\d+ kJ\/mol a bohr rms of ([\d.]+e-\d+),/, whose);
  const [waters, slabs, reads] = pick(told, /every one of the (\d+) waters of (\d+) slabs a phase, at two volumes: ([\d,]+) reads,/, whose);
  const level = pick(told, new RegExp(`\\| \\*\\*the level\\*\\* \\| ${PAIR}`), whose), rise = pick(told, new RegExp(`\\| \\*\\*the level\\*\\* \\| [^|]* \\| [^|]* \\| \\| its slope \\| ${PAIR}`), whose);
  const left = pick(told, new RegExp(`\\| what the lists' line leaves \\| ${PAIR}`), whose), [some, ...rest] = pick(told, new RegExp(`On (\\d+) reads of the slabs the moved rest adds ${A} kJ/mol a molecule in ice and ${A} in the liquid\\.`), whose);
  const [shorter, wider] = pick(told, /S4i's -([\d.]+) bohr an arm and \+([\d.]+) of the angle, raises the level\./, whose);
  const onTrial = ["FN3", "FN4"].flatMap((k) => pick(told, new RegExp(`\\| ${k} [^|]*\\| ${A}; [^|]*\\|`), whose));
  const above = ["ice at 240 K", "the liquid at 300 K"].map((k) => pick(told, new RegExp(`\\| ${k} \\| ([\\d.]+) \\| ([\\d.]+) \\| ([\\d.]+) \\| (-[\\d.]+) \\|`), whose));
  const [lengths] = pick(brief, /at ln\(side\) -([\d.]+) and \+[\d.]+, every water carried whole/, "OWN.md");

  // the module and the kept lines read again
  const [R, W, V, F, H] = await Promise.all(["scripts4r.mjs", "scripts4m.mjs", "scripts4s.mjs", "scripts4f.mjs", "run4f.mjs"].map((f) => import(pathToFileURL(kernel(f)).href)));
  const FOLDS = kernel("s4f_runs/folds_1of1.json"), SUMS = kernel("s4f_runs/slabs4f.json"), LIST = kernel("s4f_runs/levelq_1of1.jsonl");
  const reading = standing("s4f_read.json", false, { module: TIER.fields.module, module_sha256: sha(mod), folds_sha256: sha(FOLDS), draws_sha256: sha(H.CHANCES), slabs_sha256: sha(SUMS), list_sha256: sha(LIST), results_sha256: sha(kernel(whose)) }, () => {
    const to = (x) => Number(x.toFixed(6)), m = F.opened(mod), all = F.triplesOf(), rows = F.rowsOf(m, all), folds = H.foldsRead(rows), fresh = H.levelMiss(rows, folds), by = H.readBy(m);
    // the field's parts alone, S4m's columns at 0, and S4m's own numbers, on the triples whose every side is long
    const alone = F.opened(mod), old = F.opened(mod, { summed: W.readRecord() }), step = R.readRows().json.water.step, miss = [[], [], []];
    alone.u8.fill(0, W.MNUM4 + (8 * W.OWN), W.MNUM4 + W.DIGEST); old.d.setInt32(F.NNUM4, 1, true);
    const long = all.filter((r) => [[0, 1], [0, 2], [1, 2]].every(([a, b]) => R.oxygens(r.x, a, b) > Number(side)));
    for (const r of long) for (let w = 0; w < 3; w++) { const x = W.first(r.x, w), s = R.pullOf(step, r.third[w]), arms = [0, 1];
      [alone, old].forEach((X, k) => { R.layRows(X, [{ x }]); const v = F.pullOf(X, 0); miss[k].push(...arms.map((a) => F.KJ * (v[a] - s[a]))); }); miss[2].push(...arms.map((a) => F.KJ * s[a])); }
    const sums = H.sumsOf(by), T = F.upTo(20, (k) => m.X.t_number(1 + k)), phase = (f) => Object.fromEntries(Object.entries(H.phasesOf(sums, f)).map(([k, p]) => [k, { slabs: p.slabs, mean: to(p.mean), error: to(p.error), slope: to(p.slope), slope_error: to(p.slopeError) }]));
    const { list } = H.lists(by), ten = (k) => V.SPREADS.map((ln) => to(F.KJ * F.mean(list.filter((l) => l.name === k && l.ln === ln).map((l) => m.X.r_answer(...l.sum) - m.X.t_state(...l.sum)))));
    return { unit: "kJ/mol a molecule, where none is named; an arm's pull in kJ/mol a bohr, rms",
      folds: { how: "what numbers formed without a triple's fold leave of the arms' pull, by the triple's middle side", triples: all.length, rows: rows.length, left: folds.arms.map(to) },
      fresh_draws: { how: "what those numbers miss of the fresh triples through the level, by the draws' chances", ...Object.fromEntries(Object.entries(fresh).map(([k, p]) => [k, { draws: p.draws, mean: to(p.mean), error: to(p.error), slope: to(p.slope), slope_error: to(p.slopeError) }])) },
      far_triples: { how: `the triples whose every side is over ${side} bohr, both arms of each water`, triples: long.length, whole_pull: R.rms(miss[2]).toExponential(3), missed_by_the_parts_alone: R.rms(miss[0]).toExponential(3), missed_by_s4ms_numbers: R.rms(miss[1]).toExponential(3) },
      slabs: { how: "the kept sums of every water of the slabs, the mean of two volumes and the slope in the logarithm of the volume, each error over the slabs", sums: sums.length, level: phase((r) => r.level),
        left_by_the_lists_line: phase((r) => H.wantedOf(T, r) - ((F.KJ * T[0]) + (T[1] * r.pairs) + (T[2] * r.both) + (T[3] * r.own))) },
      ten_states_less_twenty: { how: "on the summed pulls of the level's list, at three logarithms of the lengths' factor", at: V.SPREADS, molecules: list.length / V.SPREADS.length, [ICE]: ten(ICE), [LIQUID]: ten(LIQUID) } };
  });
  const E = read(reading), D = E.fresh_draws, X = E.far_triples, S = E.slabs;
  const agree = (what, value, printed) => { if ((/e/.test(printed) ? Number(value).toExponential(printed.split("e")[0].split(".")[1].length) : value.toFixed(printed.split(".")[1]?.length ?? 0)) !== printed) throw new Error(`${whose} has ${printed} for ${what}, and the reading is ${value}`); };
  form.forEach((v, k) => agree(`the folds' shell ${k}`, E.folds.left[k], v));
  [ICE, LIQUID].forEach((k, i) => { const v = (o, printed, what) => [["mean", 0], ["error", 1]].forEach(([p, q]) => agree(`the ${p} of ${what}, ${k}`, o[k][p], printed[(2 * i) + q])), s = (o, printed, what) => [["slope", 0], ["slope_error", 1]].forEach(([p, q]) => agree(`the ${p} of ${what}, ${k}`, o[k][p], printed[(2 * i) + q]));
    v(D, mean, "the fresh draws' miss"); s(D, slope, "the fresh draws' miss"); v(S.level, level, "the slabs' level"); s(S.level, rise, "the slabs' level"); v(S.left_by_the_lists_line, left, "what the line leaves");
    above[i].slice(0, 3).forEach((p, q) => agree(`ten states less twenty, ${k}`, E.ten_states_less_twenty[k][q], p)); });
  agree("the far triples' pull", X.whole_pull, whole); agree("what the parts miss of it", X.missed_by_the_parts_alone, partsMiss); agree("what S4m's numbers miss of it", X.missed_by_s4ms_numbers, olderMiss);
  if (big(E.folds.triples) !== triples || String(X.triples) !== far || String(D[ICE].draws + D[LIQUID].draws) !== draws || big(S.sums * Number(waters)) !== reads || [ICE, LIQUID].some((k) => String(S.level[k].slabs) !== slabs)) throw new Error(`${whose} has other counts of triples, draws or reads than the kept files`);

  const res = file("run", kernel(whose), "the record of the readings"), wasm = file("run", mod, "the module that solves the field and sums the pulls"), host = file("run", kernel("run4f.mjs"), "the program that forms the pull and tells the readings");
  const seen = file("run", reading, "this maker's own reading of the module and of the kept files"), control = own("control", "fields.bits"), sevens = file("run", FOLDS, "what ten folds leave of every triple");
  const SOLVED = "solved by second order in aug-cc-pVDZ", WALK = "law 7's spread walk";

  statement("fields.folds", { found, about: "what two neighbours pull on a water's arms past what each pulls alone, formed on the field's own answer",
    says: `The kernel solves what the field alone makes three bent waters answer, and it forms on that answer what two neighbours pull on a water's arms past each alone. Of triples that are left out of the forming ` +
      `it misses ${form[0]} kJ/mol a bohr rms where the three stand closest and ${form[6]} where they stand farthest.`,
    when: `${triples} triples of waters are ${SOLVED}, each as it stands and at six moves of every water's arms and angle, and the slow bodies stand still. ${kept} are an older tier's, and ${places} are ${draws} fresh draws of ${WALK} at two volumes each, ` +
      `in ice at 240 K and in the liquid at 300 K. Four parts of the field's answer stand beside older columns that gather each neighbour. Each of ten folds leaves a tenth of the draws out, a draw's volumes together. The closest triples have their middle ` +
      `side under ${shells[0]} Å and the farthest over ${shells[5]} Å. The older tier's numbers miss ${older[0]} and ${older[6]} on trial.`,
    grounds: [res, host, sevens, wasm, seen, control, file("source", kernel("briefs/OWN.md"), "B3 to B7, the field's answer, the four parts and the forming"), own("mentions", "pulls.own", "the same pull as an older tier holds it, in finished words")],
    wrong_if: "run4f.mjs folds, run again on the kept triples, tells other numbers, or other draws of the same walk are missed by twice as much.",
    numbers: [...form.map((v, k) => num(`missed, the middle side ${k < 6 ? `to ${shells[k]}` : `over ${shells[5]}`} Å`, v, "kJ/mol a bohr")), num(`missed by the older numbers on trial, to ${shells[0]} Å`, older[0], "kJ/mol a bohr"),
      num(`missed by the older numbers on trial, over ${shells[5]} Å`, older[6], "kJ/mol a bohr"), num("solved triples", count(triples), "triples"), num("fresh draws", draws, "draws")],
    native: { id: "OWN.md, N5", label: "the folds" },
    use: { f12: ["premise", "What two neighbours together pull on the arms of the cube's water, as the kernel forms it."] } });

  statement("fields.fresh", { found, about: "what the kernel's form of three waters' own pull misses through a water's level, in ice and in the liquid",
    says: `Through a water's level the kernel's form of three waters' own pull misses ${minus(mean[0])} ± ${mean[1]} kJ/mol a molecule of its ice at 240 K and ${minus(mean[2])} ± ${mean[3]} of its liquid at 300 K, by ${draws} fresh draws. Neither is past its error.`,
    when: `A draw is one triple of a slab of ${WALK}, ${SOLVED} at two volumes, ${Number(draws) / 2} draws a phase. Its value is what numbers formed without it miss of the pull on each of its three waters, times the level's slopes at that water, over the ` +
      `chance of the draw. An error is the scatter of the draws. In the logarithm of the volume the miss rises by ${slope[0]} ± ${slope[1]} kJ/mol a molecule in ice and by ${slope[2]} ± ${slope[3]} in the liquid. The older tier's numbers miss ` +
      `${minus(before[0])} ± ${before[1]} and ${minus(before[2])} ± ${before[3]} on trial. The draws tell nothing that is smaller than their errors, and nothing of what second order leaves out.`,
    grounds: [res, host, sevens, file("run", H.CHANCES, "each draw's chance, and the level's slopes at its waters"), wasm, seen, control, own("rests_on", "fields.folds", "the form that is read, and its folds")],
    wrong_if: "run4f.mjs folds, run again on the kept triples and chances, tells another mean, or other draws of the same slabs are missed by more than twice their error.",
    numbers: [num("missed, ice", mean[0], "kJ/mol a molecule", Number(draws) / 2), num("its error, ice", mean[1], "kJ/mol a molecule"), num("missed, the liquid", mean[2], "kJ/mol a molecule", Number(draws) / 2), num("its error, the liquid", mean[3], "kJ/mol a molecule"),
      num("its slope in the logarithm of the volume, ice", slope[0], "kJ/mol a molecule"), num("the slope's error, ice", slope[1], "kJ/mol a molecule"), num("its slope in the logarithm of the volume, the liquid", slope[2], "kJ/mol a molecule"),
      num("the slope's error, the liquid", slope[3], "kJ/mol a molecule"), num("missed by the older numbers on trial, ice", before[0], "kJ/mol a molecule"), num("its error, on trial, ice", before[1], "kJ/mol a molecule"),
      num("missed by the older numbers on trial, the liquid", before[2], "kJ/mol a molecule"), num("its error, on trial, the liquid", before[3], "kJ/mol a molecule")],
    native: { id: "OWN.md, N6", label: "the level" },
    use: { f12: ["test", "Whether the pull of two neighbours together is right where the cube's water adds it up over all of a molecule's triples."] } });

  statement("fields.far", { found, about: "what two far waters pull on a third one's arms past what each pulls alone",
    says: `Where three waters all stand over ${side} bohr apart, what two of them pull on the third one's arms past each alone is the field's. On ${far} solved triples it is ${decimal(whole)} kJ/mol a bohr rms, and the kernel's answer of the field misses ${decimal(partsMiss)} of it.`,
    when: `The triples are ${SOLVED}, and the rms is over both arms of every water. The field is that of law 7's charges and of three bent seats solved to their end. The pulled water's charges and its seat's bending at seven shapes come from solves of a lone water in a field. ` +
      `The field's four parts stand by themselves here, with the older columns at 0. Their ${eighty} numbers are formed on all ${triples} triples, these ${far} among them. The older tier's numbers miss ${decimal(olderMiss)} of the same pull.`,
    grounds: [res, file("run", kernel("gate4f.mjs"), "test N3, the far triples"), wasm, seen, control, own("rests_on", "fields.folds", "the field's four parts and their numbers"), own("mentions", "third.joint_answer", "why bodies that pull on each other have one joint answer")],
    wrong_if: "gate4f.mjs, run again on these bytes, reads N3 red, or solves of other triples as far apart part from the field by more than the older numbers do.",
    numbers: [num("missed by the field's answer, rms", decimal(partsMiss), "kJ/mol a bohr", far), num("the pull, rms", decimal(whole), "kJ/mol a bohr", far), num("missed by the older numbers, rms", decimal(olderMiss), "kJ/mol a bohr", far), num("every side over", side, "bohr")],
    native: { id: "OWN.md, N3", label: "far" },
    use: { f12: ["premise", "Why the many far triples of the cube's water need the field's own answer, and what it leaves of them."] } });

  statement("fields.slabs", { found, about: "what the arms of a water answer to all of its neighbours, over every water of whole slabs of the kernel's ice and its liquid",
    says: `Over every water of ${slabs} slabs a phase the arms' answer to all neighbours holds ${minus(level[0])} ± ${level[1]} kJ/mol a molecule in the kernel's ice at 240 K and ${minus(level[2])} ± ${level[3]} in its liquid at 300 K. In the logarithm of the volume it rises by ${rise[0]} ± ${rise[1]} and ${rise[2]} ± ${rise[3]}.`,
    when: `The slabs are frames of ${WALK}, ${waters} waters each, read at lengths times e^−${lengths} and e^+${lengths}, ${reads} reads in all, and an error is that of the mean over the slabs. A water answers the sum of its neighbours' pulls and its triples' own by the lowest of twenty states, and the neighbours' arms stand at rest. ` +
      `The lone water rests where the inner electrons and light move it, an arm ${shorter} bohr shorter and the angle ${wider} wider. On ${some} reads that adds ${rest[0]} ± ${rest[1]} to ice's level and ${rest[2]} ± ${rest[3]} to the liquid's. A trial before the build had ${minus(onTrial[0])} ± ${onTrial[1]} and ${minus(onTrial[2])} ± ${onTrial[3]}. It had no move of the rest, and it answered on ten states, ` +
      `which stand above twenty by ${above[0][1]} in ice and ${above[1][1]} in the liquid on ${E.ten_states_less_twenty.molecules} molecules. The final law's rows hold the words of this answer with its others, and that law's walks of ice and of the liquid are told in FINAL_WALKS_RESULTS.md.`,
    grounds: [res, host, file("run", SUMS, "a line a slab, the level and the words with their slopes"), ...[1, 2, 3, 4].map((k) => file("run", kernel(`s4f_runs/slabs_${k}of4.jsonl`), "every water's level and words, a quarter of the reads")), file("run", LIST, "the summed pulls that ten states and twenty answer"),
      wasm, seen, control, own("rests_on", "fields.fresh", "the triples' own pull that the level sums"), own("rests_on", "pulls.pair", "what one neighbour pulls"), file("source", kernel("S4I_RESULTS.md"), "how the inner electrons and light move the lone water's rest"), own("mentions", "spread.walk", "the walk whose frames are read")],
    wrong_if: "run4f.mjs sums, run again on the kept lines, tells another level, or run4f.mjs slabs, run again on the kept frames and these bytes, writes other lines.",
    numbers: [num("the level, ice", level[0], "kJ/mol a molecule"), num("its error, ice", level[1], "kJ/mol a molecule"), num("the level, the liquid", level[2], "kJ/mol a molecule"), num("its error, the liquid", level[3], "kJ/mol a molecule"),
      num("its slope in the logarithm of the volume, ice", rise[0], "kJ/mol a molecule"), num("the slope's error, ice", rise[1], "kJ/mol a molecule"), num("its slope in the logarithm of the volume, the liquid", rise[2], "kJ/mol a molecule"), num("the slope's error, the liquid", rise[3], "kJ/mol a molecule"),
      num("what the moved rest adds, ice", rest[0], "kJ/mol a molecule"), num("its error, the moved rest, ice", rest[1], "kJ/mol a molecule"), num("what the moved rest adds, the liquid", rest[2], "kJ/mol a molecule"), num("its error, the moved rest, the liquid", rest[3], "kJ/mol a molecule"),
      num("the trial's, ice", onTrial[0], "kJ/mol a molecule"), num("the trial's, the liquid", onTrial[2], "kJ/mol a molecule"), num("ten states above twenty, ice", above[0][1], "kJ/mol a molecule"), num("ten states above twenty, the liquid", above[1][1], "kJ/mol a molecule"),
      num("slabs a phase", slabs, "slabs"), num("reads", count(reads), "waters")],
    native: { id: "OWN.md, FN3 and FN4", label: "whole slabs" },
    use: { f12: ["premise", "What the arms of a crowd hold of the cube's water, summed as a law of pairs and triples meets it."] } });

  const doubt = pick(results("summed"), /\| the form's own doubt of that \| ([\d.]+) \| ([\d.]+) \|/, TIER.summed.results), [solved] = pick(results("summed"), /The own pull stands on (\d+) triples\./, TIER.summed.results);
  const OLD = `That answer sums an own pull of triples that is formed on ${solved} of them. By ${draws} fresh draws of the spread walk`;
  link("pulls.own", "led_to", "fields.folds", "That tier holds the own pull of three waters in finished words, and here it is a pull, with the field's own answer in it.", "fields");
  link("fields.fresh", "qualifies", "summed.ice", `${OLD} that form misses ${minus(before[0])} ± ${before[1]} kJ/mol a molecule of ice on trial, beside the doubt of ${doubt[1]} that the reading tells.`, "fields");
  link("fields.fresh", "qualifies", "summed.liquid", `${OLD} that form misses ${minus(before[2])} ± ${before[3]} kJ/mol a molecule of the liquid on trial, beside the doubt of ${doubt[0]} that the reading tells.`, "fields");
  link("fields.slabs", "qualifies", "shared.line", `The lists of that line are read again on the new own pull and the moved rest. Over every water of the slabs the line of the new lists leaves ${minus(left[0])} ± ${left[1]} kJ/mol a molecule in ice and ${minus(left[2])} ± ${left[3]} in the liquid.`, "fields");
}

// ============================================================ the inner electrons and the light: kernel_s4i.wasm
// The numbers are S4I_RESULTS.md's, which run4i.mjs tells of the kept solves. The module solves the bond again here,
// the kept lines are summed again, and a number that the results print otherwise stops the group.
async function inner(mod) {
  const whose = TIER.inner.results, told = results("inner").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  checks("inner", found);
  const N = "([\\d.]+)", M = "(-[\\d.]+)", words = (...parts) => new RegExp(parts.join(""));
  const bare = (x) => x.replace("-", ""), minus = (x) => x.replace("-", "−");

  const [functions] = pick(told, /on oxygen and aug-cc-pVDZ on hydrogen a water has (\d+) functions\./, whose);
  const [apart, field, outer, innermost, light, both, onField] = pick(told, words(`The bond at ${N} Å, .*? `,
    `\\| ${M} \\| ${M} \\| \\*\\*${M}\\*\\* \\| \\*\\*\\+${N}\\*\\* \\| \\*\\*${M}\\*\\* \\| `,
    `The light on the field alone is \\+${N},`), whose);
  const [pairs, whole] = pick(told, /On (\d+) pairs of the walked liquid, (\d+) pairs at two spreads of it,/, whose);
  const [held, heldOff, push, pushOff] = pick(told, words(`A molecule of that liquid holds ${M} ± ${N} kJ/mol of the `,
    `word, and the same places push by ${M} ± ${N} MPa\\.`), whose);
  const [edge, near] = pick(told, words(`The pairs whose oxygens stand under ${N} Å hold ${M} kJ/mol of the word\\.`), whose);
  const [due, bar] = pick(told, /\| FI5 [^|]*\| (-[\d.]+); [^|]*\| ([\d.]+); [^|]*\|/, whose);
  const [past, foretold] = pick(told, /(\w+) of the (\w+) rows that the brief foretells are past twice their error\./, whose);
  const [contact, oxygens, left, bonded, of, rest, restOff] = pick(told, words(`a pair's word is ${M} times the sum of `,
    `.*? and ${M} times .*? They leave ${N} kJ/mol rms of the (\\d+) bonded pairs' ${N}, .*? Over the liquid they leave `,
    `${M} ± ${N} kJ/mol a molecule\\.`), whose);
  const [density, kept, keptOff] = pick(told, words(`\\| the word by the two numbers on law 7's kept places, at ${N}, `,
    `[^|]* g/cm³ \\| ${M} ± ${N}, `), whose);
  const [arm, angle] = pick(told, words(`A lone water's rest moves by ${M} Å and \\+${N}° with both`), whose);
  const [mean] = pick(told, /\| the light's slope of the field less its mean: a lone water (\S+) hartree,/, whose);
  const alpha = String(Number(pick(told, /The spaces are declared, and so is the fine-structure number, ([\d.]+e-\d+)\./, whose)[0]));

  // the bond solved again, the kept lines summed again
  const V = await import(pathToFileURL(kernel("scripts4i.mjs")).href), H = await import(pathToFileURL(kernel("run4i.mjs")).href);
  const { BONDED } = await import(pathToFileURL(kernel("scripts4h.mjs")).href);
  const LINES = kernel("s4i_runs/pairs_liquid.jsonl"), MANY = kernel("s4i_runs/twins.json"), RULE = kernel("s4i_runs/rule.json");
  const [kelvin, reach] = pick(read(MANY).what, /a walked liquid at (\d+) K .* in all to ([\d.]+) angstrom/, "twins.json");
  const reading = standing("s4i_read.json", false, { module: TIER.inner.module, module_sha256: sha(mod), lines_sha256: sha(LINES),
    twins_sha256: sha(MANY), rule_sha256: sha(RULE), results_sha256: sha(kernel(whose)) }, () => {
    const to = (x) => Number(x.toFixed(6)), kj = (v) => to(V.KJ * v), one = V.innerOf(V.load(mod), V.sidesOf(V.BOND));
    if (one.why) throw new Error(`the bond is refused, code ${one.why}`);
    const p = V.named(one.said), W = read(MANY).weights, by = read(RULE).numbers;
    const P = V.lines(V.RUNS, "pairs").filter((l) => l.file === path.basename(LINES)).map((l) => ({ x: l.x, ...V.named(l.said) }));
    const two = (f, t) => (f(P[2 * t]) + f(P[2 * t + 1])) / 2, within = (t) => two((l) => V.oxygens(l.x), t) < Number(edge);
    const sum = (part, some = () => true) => kj(W.reduce((s, w, t) => s + (some(t) ? w * two((l) => l[part], t) : 0), 0));
    const close = P.filter((l) => V.bonded(l.x)), rests = H.rests({ dir: V.RUNS, kernel: mod }, false).moves;
    return { unit: "kJ/mol, where none is named",
      bond: { how: "solved again by i_pair on the module, the pair less its two waters in the pair's functions",
        oxygens_angstrom: to(V.oxygens(V.BOND)), columns: one.columns[0], field: kj(p.field), outer_electrons: kj(p.outer),
        inner_electrons: kj(p.inner), light: kj(p.light), light_on_the_field: kj(p.slope), light_mean_on_the_field: kj(p.mean), word: kj(p.word) },
      a_molecule_of_the_liquid: { how: "the mean of a pair's two spreads times how many such pairs a molecule has, summed over the kept lines",
        lines: P.length, pairs: W.length, inner_electrons: sum("inner"), light: sum("light"), word: sum("word"), word_of_the_near_pairs: sum("word", within) },
      two_numbers: { how: "rule.json's two on the bonded pairs that they were formed on, with no tenth left out", a_contact: by[0], the_oxygens: by[1],
        bonded: close.length, word_rms: to(V.rms(close.map((l) => V.KJ * l.word))), left_rms: to(V.rms(close.map((l) => V.KJ * l.word - V.wordBy(by, l.x)))) },
      lone_water: { how: "the moves of its rest from the kept solves, angstrom and degrees", inner_electrons: rests.inner.map(to), light: rests.light.map(to),
        both: rests.both.map(to) } };
  });
  const E = read(reading), B = E.bond, L = E.a_molecule_of_the_liquid, T = E.two_numbers;
  const agree = (what, value, printed) => {
    if (value.toFixed(printed.split(".")[1]?.length ?? 0) !== printed) throw new Error(`${whose} has ${printed} for ${what}, and the reading is ${value}`);
  };
  for (const [what, value, printed] of [["the bond's length", B.oxygens_angstrom, apart], ["the bond's field", B.field, field],
    ["its outer electrons", B.outer_electrons, outer], ["its inner electrons", B.inner_electrons, innermost], ["its light", B.light, light],
    ["its light on the field", B.light_on_the_field, onField], ["its word", B.word, both], ["the liquid's word", L.word, held],
    ["the near pairs' word", L.word_of_the_near_pairs, near], ["the lines", L.lines, pairs], ["the pairs", L.pairs, whole],
    ["a contact's number", T.a_contact, contact], ["the oxygens' number", T.the_oxygens, oxygens], ["the bonded pairs", T.bonded, bonded],
    ["the bonded pairs' word", T.word_rms, of], ["the arm's move", E.lone_water.both[0], arm], ["the angle's move", E.lone_water.both[1], angle]]) agree(what, value, printed);

  const res = file("run", kernel(whose), "the record of the solves"), wasm = file("run", mod, "the module that solved them");
  const host = file("run", kernel("run4i.mjs"), "the program that solves the pairs and tells them"), control = own("control", "inner.bits");
  const seen = file("run", reading, "this maker's own solve of the bond and its sums of the kept lines");
  const liquid = file("run", LINES, "the pairs, each with its eight parts"), many = file("run", MANY, "how many such pairs a molecule has");
  const HOW = "The solves are by second order with every electron's pairs, in aug-cc-pwCVTZ on oxygen and aug-cc-pVDZ on hydrogen, " +
    `${functions} functions a water, declared. The nuclei stand still, and a part is the pair less its two waters in the pair's functions.`;

  const lean = path.join(ROOT, "lean/CIRISHolon/FirstOrder.lean");
  if (fs.existsSync(lean)) statement("inner.slope_is_mean", { found: since(lean, TODAY), kind: "proof",
    about: "lean/CIRISHolon/FirstOrder.lean least_le_line, slope_ahead_le_mean, mean_le_slope_behind, centred_slope_near_mean, deriv_eq_mean",
    says: "Let a share of a second quantity join an energy, and take the least over a set of states. Where that least has a slope at no share, " +
      "the slope is the quantity's own value at a state where the least stands. The slope read by a share each way misses that value by at most half the bend.",
    when: "The states are any set, the least at no share is reached at one of them, and with a share the energies have a floor. The bend is twice the " +
      "least at no share, less the two least values by a share each way, over the share. The slope ahead is at most the value and the slope behind at least it. " +
      "The theorem asks for a least, and a mean field takes one. A sum of second order is none, and its slope in light's share stands on the solves alone. " +
      `The theorem does not say how large light's part is. The kernel's gate reads light's slope of a lone water's field ${plain(Number(mean))} hartree off its mean.`,
    grounds: [file("proof", lean, "least_le_line, slope_ahead_le_mean, mean_le_slope_behind, least_bends_down, centred_slope_near_mean and deriv_eq_mean, " +
      "with no sorry; the axioms are propext, Classical.choice and Quot.sound"), own("mentions", "inner.bits", "the gate, whose test I4 holds light's slope to its mean")],
    wrong_if: "The Lean compiler refuses the file, or #print axioms names one past the standard three.",
    native: { id: "deriv_eq_mean", label: "CIRISHolon.FirstOrder" },
    use: { f12: ["premise", "Why light's first order on the cube's water is one number read two ways: the slope of a mean field in light's share, and " +
      "light's mean on that field's own state."] } });

  statement("inner.bond", { found, about: "what the inner electrons and light's speed add to one hydrogen bond between two waters",
    says: `In a hydrogen bond whose oxygens stand ${apart} Å apart the waters' inner electrons bind by ${bare(innermost)} kJ/mol, and light's speed takes ` +
      `${light} of it back. The two together hold ${minus(both)} kJ/mol, and the kernel's seventh law has neither.`,
    when: `${HOW} The inner electrons' part is the sum over every filled orbital less the sum with each oxygen's inner orbital left out. Light's part is its ` +
      "first order: the slope of the energy in a share of one matrix, a mass that grows with an electron's speed and the cloud at a nucleus. The matrix takes " +
      `the fine-structure number as declared, ${alpha}. On the mean field alone it is +${onField}. The field itself holds ${minus(field)} and the outer electrons' second order ${minus(outer)}.`,
    grounds: [res, host, file("run", kernel("s4i_runs/pairs_1of1.jsonl"), "the bond's eight parts"), wasm, seen, control,
      own("mentions", "inner.slope_is_mean", "why light's slope of the field is its mean on the field's state")],
    wrong_if: "run4i.mjs show, run again on these bytes, or another program's solve of the same bond in the same space, reads another part.",
    numbers: [num("the two together", both, "kJ/mol"), num("the inner electrons", innermost, "kJ/mol"), num("light's first order", light, "kJ/mol"),
      num("light's first order on the mean field alone", onField, "kJ/mol"), num("the mean field", field, "kJ/mol"),
      num("the outer electrons' second order", outer, "kJ/mol"), num("the oxygens apart", apart, "Å"), num("functions a water", functions, "functions")],
    native: { id: "INNER.md, FI2", label: "one bond" },
    use: { f12: ["premise", "What a bond of the cube's water gains where every electron is solved and light has its speed."] } });

  const kept3 = (x) => x.toFixed(3);
  statement("inner.liquid", { found, about: "what the inner electrons and light's speed hold a molecule of the kernel's liquid by",
    says: `The inner electrons and light's speed together bind a molecule of the kernel's walked liquid ${bare(held)} ± ${heldOff} kJ/mol harder. Pairs whose ` +
      `oxygens stand under ${edge} Å hold ${bare(near)} of it.`,
    when: `${HOW} Light is taken to first order, with the fine-structure number declared. ${pairs} pairs are solved: ${whole} drawn from walks of the liquid at ${kelvin} K, each at two spreads of it. Each is ` +
      `weighed by how many such pairs a molecule has, to ${reach} Å between the oxygens. The inner electrons hold ${minus(kept3(L.inner_electrons))} and light +${kept3(L.light)}. ` +
      `The same places pull the liquid together by ${bare(push)} ± ${pushOff} MPa while they stand still, and what a liquid that answers keeps of it is read on trial alone. ` +
      `Before the runs ${minus(due)} was foretold, with a bar of ${bar}. By the oxygens' distance ${past.toLowerCase()} of ${foretold} foretold rows are past twice their error.`,
    grounds: [res, host, liquid, many, wasm, seen, control, own("rests_on", "inner.bond", "the same two parts at one bond")],
    wrong_if: "run4i.mjs read, run again on other pairs of the liquid, reads a word of another size, or of the other sign.",
    numbers: [num("the two together, a molecule", held, "kJ/mol", pairs), num("its error", heldOff, "kJ/mol"), num("the inner electrons, a molecule", kept3(L.inner_electrons), "kJ/mol", pairs),
      num("light's first order, a molecule", kept3(L.light), "kJ/mol", pairs), num(`of the pairs under ${edge} Å`, near, "kJ/mol"), num("the push outward", push, "MPa", pairs),
      num("its error, the push", pushOff, "MPa"), num("foretold", due, "kJ/mol"), num("its bar", bar, "kJ/mol")],
    native: { id: "INNER.md, FI5", label: "the liquid" },
    use: { f12: ["limit", "What the seventh law of the cube's water leaves out of a molecule's bond: its solves hold the inner electrons still and have none of light's first order."] } });

  statement("inner.rule", { found, about: "the word of the inner electrons and of light's speed for the pairs that are not solved",
    says: `Two numbers carry the word of the inner electrons and of light's speed to a pair of waters that is not solved. Of the ${bonded} bonded pairs among ${pairs} they leave ` +
      `${left} kJ/mol rms of ${of}, and of the liquid ${minus(rest)} ± ${restOff} kJ/mol a molecule.`,
    when: `${HOW} Light is taken to first order, with the fine-structure number declared. The first number, ${minus(contact)} kJ/mol, stands before the sum of exp(−${V.RATE}(r − ${V.CONTACT})) over the four ways from an oxygen to a ` +
      `hydrogen of the other water, r long. The second, ${minus(oxygens)}, stands before exp(−${V.RATE}(R − ${V.OXYGENS})), R from oxygen to oxygen. Both lengths are in Å, and the form is ` +
      `declared. Each pair is read with the two formed on the other nine tenths, and a pair's two spreads stay together. A pair is bonded where one of the four is under ${BONDED} Å. ` +
      `On trial the two read ${minus(kept)} ± ${keptOff} kJ/mol a molecule on the kept places of law 7's walk at ${density} g/cm³. The final law's rows hold the word with its others, and that law's walks of ice and of the liquid are told in FINAL_WALKS_RESULTS.md.`,
    grounds: [res, host, file("run", RULE, "the two numbers"), liquid, many, wasm, seen, control, own("rests_on", "inner.liquid", "the word that they carry")],
    wrong_if: "run4i.mjs rule, run again on other pairs of the liquid, leaves twice this.",
    numbers: [num("a contact's number", contact, "kJ/mol"), num("the oxygens' number", oxygens, "kJ/mol"), num("left of the bonded pairs, rms", left, "kJ/mol", bonded),
      num("the bonded pairs' word, rms", of, "kJ/mol", bonded), num("left a molecule", rest, "kJ/mol", pairs), num("its error", restOff, "kJ/mol"),
      num("on law 7's kept places, a molecule, on trial", kept, "kJ/mol"), num("its error, on trial", keptOff, "kJ/mol")],
    native: { id: "INNER.md, section 3", label: "choice 5" },
    use: { f12: ["premise", "What carries the inner electrons and light's speed to every pair that a law of the cube's water is formed on."] } });

  link("next.shift", "led_to", "inner.liquid", "The next space's solves hold each oxygen's inner electrons still, and the same 600 pairs are solved here with every electron.", "inner");
  link("inner.bond", "qualifies", "next.bond", "That limit holds each oxygen's inner electrons still and has none of light's first order, and these are the two parts that it leaves out.", "inner");
  link("inner.liquid", "qualifies", "fine.fit", "The solves behind the seventh law's pairs hold each oxygen's inner electrons still and have none of light's first order, and this is what a molecule of the liquid lacks by it.", "inner");
}

// ============================================================ the electrons' lag behind the nuclei: kernel_s4g.wasm
// The numbers are S4G_RESULTS.md's, which run4g.mjs, hear4g.mjs and gate4g.mjs print from the lines and frames in
// s4g_runs.
function lag(mod) {
  const whose = TIER.lag.results, told = results("lag").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  checks("lag", found);
  const res = file("run", kernel(whose), "the record of the solves and of the hearing");
  const wasm = file("run", mod, "the module that solved them"), control = own("control", "lag.bits");
  const gate = file("run", kernel("gate4g.mjs"), "the gate that reads it");
  const host = file("run", kernel("run4g.mjs"), "the program that solves and fits the pairs and the triples");
  const kept = (name, how) => file("run", kernel(`s4g_runs/${name}`), how);
  const pairs = kept("pairs_1.jsonl", "a line a pair, with each nucleus's squares");
  const form = kept("form.json", "the form of a pair's part, with what its folds leave out");
  const bare = (x) => x.replace("-", ""), words = (...parts) => new RegExp(parts.join(""));
  const N = "([\\d.]+)", M = "(-[\\d.]+)", E = `${M} ± ${N}`;
  const HOW = "Each nucleus is moved 2^-7 bohr to each side along each axis, and the mean field is solved at both " +
    "places in aug-cc-pVDZ, 41 functions a water, declared. The nuclei weigh what their words count, 1, 2 and " +
    "16 u. No lag past the mean field is in it.";

  const [sum, twice, off] = pick(told, /\| (\d\.\d+) against (\d\.\d+), ([\d.]+e-\d+) of it \|/, whose);
  statement("lag.known", { found, what: "instrument",
    about: "the kernel's solve of the electrons' lag, on an exact answer",
    says: "Moved whole, a pair of hydrogen nuclei has the lag that its electrons' kinetic energy gives. Its three " +
      `axes sum to ${sum} in atomic units, and twice the kinetic energy is ${twice}.`,
    when: "The mean field in aug-cc-pVDZ, declared. Two electrons in one orbital have no cross term, so the " +
      "slopes' squares sum to twice their kinetic energy. The steps 2^-6, 2^-7 and 2^-8 bohr are carried to no " +
      "step, and the bar is 2^-20 of the answer.",
    grounds: [res, gate, wasm, control],
    wrong_if: "gate4g.mjs, run again on these bytes, reads a sum further off than its bar.",
    numbers: [num("the three axes", sum, "atomic units"), num("twice the kinetic energy", twice, "atomic units"),
      num("their difference, as the results tell it", plain(Number(off)), "of the answer")],
    native: { id: "LAG.md, G3", label: "the exact answer" },
    use: { f12: ["premise", "What shows that the overlap of two places gives the square of the electrons' " +
      "slope."] } });

  const [gates, lone, gatesHeavy, heavy] = pick(told, words(`A lone water costs ${N} kJ/mol at the gate's shape `,
    `and ${N} at the liquid's, and ${N} and ${N} with deuterium\\.`), whose);
  const [arm, angle] = pick(told, words(`has the liquid's shape, arms of ${N} Å at ${N}°`), whose);
  const [gatesArm, gatesAngle] = pick(told, words(`has S4e's shape, arms of ${N} Å at ${N}°`), whose);
  const [half] = pick(told, words(`\\| G4 the step \\| halved, it moves a water's lag by under ${N}% `,
    `\\| ${N}% \\|`), whose).slice(1);
  const [trial] = pick(told, words(`\\| FG1 the lone water, aug-cc-pVDZ \\| ${N} kJ/mol, the trial's \\|`), whose);
  statement("lag.lone", { found,
    about: "what the electrons of one water cost by their lag behind its moving nuclei",
    says: `The electrons of one water lag behind its moving nuclei, and that costs ${lone} kJ/mol. With deuterium ` +
      `in the place of hydrogen it costs ${heavy}.`,
    when: `${HOW} The water has the liquid's shape, arms of ${arm} Å at ${angle}°. With arms of ${gatesArm} Å at ` +
      `${gatesAngle}° it costs ${gates}, and halving the step moves that by ${half}%. An outside program on trial ` +
      `read ${trial}, with the measured masses, a step of 0.01 bohr and a shape that is not on record.`,
    grounds: [res, host, gate, wasm, control, own("rests_on", "lag.known", "the same solve on an exact answer"),
      own("rests_on", "nucleus.mass", "the masses are the count's")],
    wrong_if: "run4g.mjs show, run again on these bytes, reads another cost, or another program's mean field of " +
      "the same water in the same space reads one off by over 1%.",
    numbers: [num("the lone water", lone, "kJ/mol"), num("with deuterium", heavy, "kJ/mol"),
      num("at the gate's shape", gates, "kJ/mol"),
      num("at the gate's shape, with deuterium", gatesHeavy, "kJ/mol"),
      num("the step halved moves it by", half, "%"), num("the trial's", trial, "kJ/mol")],
    native: { id: "LAG.md, FG1", label: "the lone water" },
    use: { f12: ["premise", "The lag that a molecule of the cube's water has alone, which its pairs change."] } });

  const [count, low, high] = pick(told, words(`(\\d+) pairs of S4h's liquid list, the oxygens ${N} to ${N} Å apart`),
    whose);
  const row = (what) => pick(told, words(`\\| ${what} \\| ${M} \\| ${M} \\|`), whose);
  const mean = row(`the mean of the ${count}, aug-cc-pVDZ`), wide = row(`the mean of the ${count}, aug-cc-pVTZ`);
  const near = row(`at ${low} Å, the nearest`);
  const [loose, part] = pick(told, words(`\\| at ${N} Å, with no bond between the two \\| ${M} \\|`), whose);
  statement("lag.pair", { found, about: "what a second water near by takes off the electrons' lag",
    says: `Two waters near each other cost less by their electrons' lag than two alone. Over ${count} pairs of the ` +
      `kernel's liquid, their oxygens ${low} to ${high} Å apart, that binds a pair by ${bare(mean[0])} kJ/mol in ` +
      `the mean, and by ${bare(mean[1])} with deuterium.`,
    when: `${HOW} Each water is solved in the pair's functions. In aug-cc-pVTZ, 92 functions a water, the mean is ` +
      `${bare(wide[0])}. The turnings move a pair's part more than the distance does: it is ${bare(near[0])} at ` +
      `${low} Å, and ${bare(part)} at ${loose} Å where no bond stands between the two.`,
    grounds: [res, host, pairs, kept("pairs_2.jsonl", "the same pairs in the wider space"),
      file("source", kernel("s4h_runs/pairs_liquid.jsonl"), "the places of the pairs"), wasm, control,
      own("rests_on", "lag.lone", "the same solve of one water")],
    wrong_if: "run4g.mjs read, run again on the kept lines, reads another mean, or the same pairs in a still wider " +
      "space move it by a tenth.",
    numbers: [num("the pair's part, mean", mean[0], "kJ/mol", count),
      num("with deuterium, mean", mean[1], "kJ/mol", count),
      num("in the wider space, mean", wide[0], "kJ/mol", count), num("the nearest pair", near[0], "kJ/mol"),
      num("its oxygens apart", low, "Å"), num("a pair with no bond", part, "kJ/mol"),
      num("its oxygens apart, no bond", loose, "Å")],
    native: { id: "LAG.md, FG3", label: "the pair's part" },
    use: { f12: ["premise", "The lag that the nearness of the cube's waters changes, which a law of clamped nuclei " +
      "leaves out."] } });

  const [most, nine] = pick(told, words("\\*\\*Pairs hold the lag within 10%: the three's own part is ",
    `${N}% of the pairs' sum at the most, and under ${N}% on nine of the ten\\.\\*\\*`), whose);
  const [size] = pick(told, words(`\\| the most of the ten \\| ${N} \\|`), whose);
  statement("lag.three", { found, about: "what three waters add to the electrons' lag of their pairs",
    says: `Pairs hold the electrons' lag of three waters. What the three add is ${most}% of their pairs' sum at ` +
      `the most over ten triples, and under ${nine}% on nine of the ten.`,
    when: `${HOW} Four of the triples are rings and six are bonded chains, and each part is solved in the three's ` +
      `functions. The most that the three add is ${size} kJ/mol.`,
    grounds: [res, host, kept("triples_1.jsonl", "a line a triple, with each part's squares"),
      file("source", kernel("s4w_runs/wide_1of1.jsonl"), "the places of the triples"), wasm, control,
      own("rests_on", "lag.pair", "the pairs' part")],
    wrong_if: "run4g.mjs read, run again on the kept lines, reads another share, or other bonded triples solved " +
      "the same way hold a tenth of their pairs' sum.",
    numbers: [num("what three add, the most", most, "% of the pairs' sum"),
      num("on nine of the ten, under", nine, "% of the pairs' sum"), num("the most in energy", size, "kJ/mol")],
    native: { id: "LAG.md, FG4", label: "three waters" },
    use: { f12: ["premise", "Why a term of pairs is enough for the lag of the cube's water."] } });

  const [formed, from, to] = pick(told, words(`from (\\d+) pairs of the same list, ${N} to ${N} Å, aug-cc-pVDZ\\.`),
    whose);
  const [rule] = pick(told, words(`Their three strengths stand as 4 to -2 to 1 within ${N}%, which is an oxygen of `,
    "-2 beside two hydrogens of \\+1"), whose);
  const [oo, oh, hh, folds, size2] = pick(told, words("\\| the hydrogens' squares \\|[^|]*\\|[^|]*\\| ",
    `${N}, ${M}, ${N} \\| ${N} of ${N} \\|`), whose);
  statement("lag.form", { found, about: "how the electrons' lag of two waters falls with the distance",
    says: "Far apart, the lag of two waters comes out as that of charges, an oxygen of −2 beside two hydrogens of " +
      `+1, within ${rule}%. Nothing in the forming asks for that.`,
    when: `${HOW} The form is a sum over the nine pairs of sites, a falling term and a far term for each kind. It ` +
      `is formed on ${formed} pairs of the kernel's liquid, their oxygens ${from} to ${to} Å apart. Ten folds ` +
      `leave ${folds} kJ/mol rms of ${size2}.`,
    grounds: [res, host, form, pairs, wasm, control,
      own("rests_on", "lag.pair", "the same solves on the nearest pairs")],
    wrong_if: "run4g.mjs fit, run again on the kept lines, forms other strengths, or pairs solved past this reach " +
      "fall in another way.",
    numbers: [num("far strength, oxygen with oxygen", oo, "kJ/mol Å"),
      num("oxygen with hydrogen", oh, "kJ/mol Å"), num("hydrogen with hydrogen", hh, "kJ/mol Å"),
      num("off the charges' rule, the most", rule, "%"), num("left by the folds, rms", folds, "kJ/mol", formed),
      num("the hydrogens' squares, rms", size2, "kJ/mol", formed)],
    native: { id: "LAG.md, B7", label: "the fit" },
    use: { f12: ["premise", "How the lag of solved pairs is carried to every pair of the cube's water."] } });

  const [liquidRho, ...liquid] = pick(told, words(`\\| the liquid, a bath of 300 K, ${N} g/cm³ where nothing pushes `,
    `\\| ${E} \\| ${E} \\|`), whose);
  const [iceRho, ...ice] = pick(told, words(`\\| ice, a bath of 240 K, ${N} g/cm³ \\| ${E} \\| ${E} \\|`), whose);
  const [over] = pick(told, words(`\\| ice over the liquid \\| ${N} \\|`), whose);
  const [reach] = pick(told, words(`gives a molecule half of each of its pairs' parts under ${N} Å`), whose);
  const [ps] = pick(told, /keeps a frame a ps of (\d+) ps, after \d+ ps at the bath/, whose);
  const [waters] = pick(told, /own filled box of ([\d,]+) waters/, whose);
  const [column] = pick(told, /Ice is a column of (\d+) with free ends at three sides/, whose);
  const listen = file("run", kernel("hear4g.mjs"), "the program that hears the form on the kept frames");
  const walk = [file("run", kernel("walk4g.mjs"), "the program that walked them"),
    file("run", kernel("kernel_s5s.wasm"), "the law that walked them")];
  const said = kept("heard.json", "what was heard, walk by walk");
  const book = (name) => kept(`walk_${name}.json`, "a walk's frames, with their densities");
  const places = (name) => kept(`walk_${name}.f32`, "the places in its frames");
  const stands = [own("rests_on", "lag.form", "the form that is heard"),
    own("rests_on", "lag.three", "why pairs are enough"),
    own("rests_on", "fine.fit", "the law of the walked places")];
  const HEARD = `${HOW} A molecule takes half of the part of each of its pairs under ${reach} Å, by the form of ` +
    `${formed} solved pairs.`;
  const LAW = "the seventh law, whose electrons are solved with the nuclei standing still";
  const TELLS = "The error is the form's doubt. What three waters add to their pairs is left out.";
  const HEARS = "hear4g.mjs, run again on the kept frames, reads another number, or frames of another walk of the " +
    "same law read one off by three of these errors.";
  const numbersOf = (v) => [num("the lag a molecule", v[0], "kJ/mol a molecule"),
    num("its error", v[1], "kJ/mol a molecule"), num("with deuterium", v[2], "kJ/mol a molecule"),
    num("its error, deuterium", v[3], "kJ/mol a molecule")];
  statement("lag.liquid", { found, about: "the electrons' lag in the kernel's own liquid at 300 K",
    says: `In the kernel's own liquid in a bath at 300 K the electrons' lag binds a molecule by ${bare(liquid[0])} ` +
      `± ${liquid[1]} kJ/mol. With deuterium in the place of hydrogen it binds it by ${bare(liquid[2])} ± ` +
      `${liquid[3]}.`,
    when: `${HEARD} The places are ${ps} frames of ${waters} waters at ${liquidRho} g/cm³, walked by ${LAW}. ` +
      TELLS,
    grounds: [res, listen, said, form, book("liquid_0.88"), places("liquid_0.88"), ...walk, wasm, control, ...stands],
    wrong_if: HEARS,
    numbers: [...numbersOf(liquid), num("density of the places", liquidRho, "g/cm³")],
    native: { id: "LAG.md, FG5", label: "the liquid" },
    use: { f12: ["premise", "A part of the bond of the cube's liquid that its law of clamped nuclei leaves " +
      "out."] } });
  statement("lag.ice", { found, about: "the electrons' lag in the kernel's own ice at 240 K",
    says: `In the kernel's own ice in a bath at 240 K the electrons' lag binds a molecule by ${bare(ice[0])} ± ` +
      `${ice[1]} kJ/mol, ${over} times what it does in the liquid at 300 K. With deuterium it binds it by ` +
      `${bare(ice[2])} ± ${ice[3]}.`,
    when: `${HEARD} The places are ${ps} frames of a column of ${column} waters with free ends, at ${iceRho} ` +
      `g/cm³, walked by ${LAW}. ${TELLS}`,
    grounds: [res, listen, said, form, book("ice_21.9"), places("ice_21.9"), ...walk, wasm, control, ...stands,
      own("rests_on", "lag.liquid", "the liquid's number")],
    wrong_if: HEARS,
    numbers: [...numbersOf(ice), num("ice over the liquid", over, "ratio"),
      num("density of the places", iceRho, "g/cm³")],
    native: { id: "LAG.md, FG6", label: "ice" },
    use: { f12: ["premise", "A part of the bond of the cube's ice that its law of clamped nuclei leaves out."] } });

  const push = pick(told, words(`\\| the liquid's push, MPa, toward a denser liquid \\| ${E} \\| ${E} \\|`), whose);
  const [icePush, icePushOff] = pick(told, words(`\\| ice's push, MPa \\| ${E} \\|`), whose);
  const [middle] = pick(told, words("and the push is the density in molecules times it, -[\\d.]+ ± [\\d.]+ MPa at ",
    `${N} g/cm³`), whose);
  const boxes = [...told.matchAll(/\| (?:the liquid, )?the box of ([\d.]+)[^|]*\| ([\d.]+) \|/g)];
  if (boxes.length !== 5) throw new Error(`${whose} tells ${boxes.length} boxes of the liquid, not five`);
  const dense = boxes.map((m) => m[2]).sort((a, b) => a - b);
  statement("lag.push", { found, about: "how the electrons' lag pushes the kernel's own liquid at 300 K",
    says: `The electrons' lag pulls the kernel's own liquid together by ${bare(push[0])} ± ${push[1]} MPa in a ` +
      `bath at 300 K, and by ${bare(push[2])} ± ${push[3]} MPa with deuterium.`,
    when: `${HEARD} The push is the slope of the lag in the logarithm of the density, a line through five walks ` +
      `from ${dense[0]} to ${dense[4]} g/cm³, times the density in molecules at ${middle}. The walks hold no lag, ` +
      "so no density that it moves is read. Three widths of ice read " +
      `${icePush.replace("-", "−")} ± ${icePushOff} MPa.`,
    grounds: [res, listen, said, form, ...boxes.map((m) => book(`liquid_${m[1]}`)), ...walk, wasm, control,
      own("rests_on", "lag.liquid", "the lag at one of the densities"), own("rests_on", "lag.form")],
    wrong_if: "hear4g.mjs, run again on the kept frames, reads another push, or walks at other densities read one " +
      "off by three of these errors.",
    numbers: [num("the push", push[0], "MPa"), num("its error", push[1], "MPa"),
      num("with deuterium", push[2], "MPa"), num("its error, deuterium", push[3], "MPa"),
      num("the density it is read at", middle, "g/cm³"), num("ice's push", icePush, "MPa"),
      num("its error, ice", icePushOff, "MPa")],
    native: { id: "LAG.md, FG5", label: "the push" },
    use: { f12: ["background", "Which way the lag moves the density of the cube's liquid."] } });
  link("lag.liquid", "qualifies", "fine.liquid", "Law 7's electrons are solved with the nuclei standing still, and " +
    "the lag that it leaves out binds its liquid harder.", "lag");
  link("lag.ice", "qualifies", "fine.ice", "Law 7 leaves the electrons' lag out of its ice as well, and the lag " +
    "binds ice harder than the liquid.", "lag");
}

// ================================================================ the fine law: kernel_s5s.wasm
// The readings are S5S_RESULTS.md's; the walks are s5s_runs/walks' logs, which walk5s.mjs pools.
function fine(mod) {
  const whose = TIER.fine.results, told = results("fine").replaceAll("−", "-"), found = since(kernel(whose), TODAY), bare = (x) => x.replace("-", "");
  checks("fine", found);
  const res = file("run", kernel(whose), "the record of the tier"), wasm = file("run", mod, "the module that ran");
  const run = [file("run", kernel("walk5s.mjs"), "the program that walks and pools them"), wasm, own("control", "fine.bits")];
  const log = (f) => file("run", kernel(`s5s_runs/walks/${f}.txt`), `the walk ${f}`);
  const BASIS = "Each molecule is rigid and of the solve's own shape, and the nuclei are classical.";
  const plainOf = (x) => x.replace(/,/g, "");
  const row = (what) => { const v = pick(told, new RegExp(`\\| ${what} \\| ([\\d.]+)(?: to \\d+)? \\| (\\d+) of ([\\d,]+) molecules, (\\d+) ps \\| (\\d\\.\\d+) ± (\\d\\.\\d+) \\| (-\\d+\\.\\d+) ± (\\d\\.\\d+) \\|[^|]*\\| (\\d\\.\\d+)(?:; (-\\d+\\.\\d+))? \\|`), whose); return [...v.slice(1), v[0]]; };
  // the row, the fronts and the sides of the ice that nothing pushes, S5S_RESULTS.md's second table and what follows it
  const line = (re) => pick(told, re, whose), own7 = (f, how) => file("run", kernel(`s5s_runs/row/${f}`), how);
  const PLACES = (r) => `A bath holds the motion half a step off the places. The places are drawn at ${r[9]} K, and real water is told there.`;

  const lean = path.join(ROOT, "lean/CIRISHolon/Own.lean");
  if (fs.existsSync(lean)) statement("fine.own", { found: since(lean, TODAY), kind: "proof",
    about: "lean/CIRISHolon/Own.lean third_eq, one, two, three, own_eq, own_one, own_third",
    says: "A form that takes every partner's own square off the square of the whole gathering is zero for one partner, and for more it is the sum over " +
      "their pairs. A pair can then have squares of its own, and three waters less their pairs do not feel them.",
    when: "What a molecule gathers of a partner is a vector of any real space, and the form is any symmetric one on it. The partners are finite in number.",
    grounds: [file("proof", lean, "the seven theorems, with no sorry; the axioms are propext, Classical.choice and Quot.sound")],
    wrong_if: "The Lean compiler refuses the file, or #print axioms names one past the standard three.",
    native: { id: "own_eq", label: "CIRISHolon.Own" },
    use: { f12: ["premise", "Why the pairs of the cube's law and its thirds are formed apart, each from its own solves."] } });

  const [pairs, thirds] = pick(told, /holds ([\d,]+) pairs and ([\d,]+) triples, each solved by the kernel/, whose).map(plainOf);
  const left = (what) => pick(told, new RegExp(`\\| the ${what}, ([\\d,]+) twins \\| (-?\\d+\\.\\d+) ± (\\d+\\.\\d+) \\| (-?\\d+\\.\\d+) ± (\\d+\\.\\d+) \\|`), whose);
  const p = left("pairs"), t = left("triples");
  statement("fine.fit", { found, about: "the kernel's seventh law of water, formed from its own solves",
    says: `The kernel forms its law of water from ${big(pairs)} pairs and ${big(thirds)} triples that it solved, by its own arithmetic. Of the liquid's energy ` +
      `the pairs leave ${bare(p[1])} ± ${p[2]} kJ/mol a molecule open, and the triples ${bare(t[1])} ± ${t[2]}.`,
    when: `${BASIS} The pairs are by CCSD(T) with the next space's limit and the step in the wider space, and the triples by second order with their shift in ` +
      `the wider space. Both hold what the molecules' arms answer. The openness is what ten folds leave of ${big(plainOf(p[0]))} twins of pairs and ${big(plainOf(t[0]))} of ` +
      `triples of walked liquids, and ${t[3]} ± ${t[4]} MPa of push goes with it. The form is declared, 748 and 396 numbers, and no measured number of water is read.`,
    grounds: [res, file("run", kernel("map5s.json"), "the solved rows' head"), file("run", kernel("map5s.bin"), "the solved rows"), file("run", kernel("map5s.mjs"), "the program that forms and lays them"),
      wasm, own("control", "fine.bits"), own("rests_on", "whole.fit", "the law before it"), own("rests_on", "next.shift", "the pairs' next space"),
      own("rests_on", "natural.shift", "CCSD(T)'s step"), own("rests_on", "deep.third", "the triples' shift"), own("rests_on", "pulls.pair", "what a pair's arms answer"),
      own("rests_on", "pulls.own", "what three waters do to an arm")],
    wrong_if: "s_form, run again on these rows, or a second arithmetic, leaves more of the liquid open.",
    numbers: [num("pairs", pairs, "pairs"), num("triples", thirds, "triples"), num("the pairs leave of the energy", p[1], "kJ/mol a molecule"), num("its error, pairs", p[2], "kJ/mol a molecule"),
      num("the pairs leave of the push", p[3], "MPa"), num("its error, the pairs' push", p[4], "MPa"), num("the triples leave of the energy", t[1], "kJ/mol a molecule"),
      num("its error, triples", t[2], "kJ/mol a molecule"), num("the triples leave of the push", t[3], "MPa"), num("its error, the triples' push", t[4], "MPa")],
    native: { id: "FINE.md, B4 to B11", label: "the law and its forming" },
    use: { f12: ["premise", "The law of the cube's water, as a remainder of the tier below, with every solved correction in it."] } });

  const [fp, ft, least, most] = pick(told, /(\d+) pair twins and (\d+) triple twins of the law's own walk, solved after it, miss each of eighteen shells by (\d+\.\d+) to (\d+\.\d+) of what the folds leave out/, whose);
  const [first, second] = pick(told, /The first (\d+) pair twins alone read [^.]*\.\d+[^.]*\.\d+[^.]*\. (\d+) more/, whose);
  statement("fine.unseen", { found, about: "the seventh law on pairs and triples that its own walk visits",
    says: `The kernel's seventh law reads ${fp} pair twins and ${ft} triple twins of its own walk, solved after it, within ${most} times what its forming leaves out at their ` +
      "distance. The bar set before the run was 1.5.",
    when: `Eighteen shells by distance, and the least miss is ${least}. The first ${first} pair twins alone went over the bar in two far shells of 22 and 12 rows, by 0.006 kJ/mol, ` +
      `and ${second} more were drawn there by another seed. The triples carry no solve in the wider space.`,
    grounds: [file("run", kernel("s5s_runs/fresh.json"), "the fresh twins and their solves"), file("run", kernel("gate5s.mjs"), "the test that reads them"), res, wasm, own("rests_on", "fine.fit")],
    wrong_if: "gate5s.mjs, run again on these bytes, reads a shell past the bar, or a new draw does.",
    numbers: [num("the largest miss", most, "of what the folds leave out"), num("the bar", 1.5, "of what the folds leave out"), num("pair twins", fp, "twins"), num("triple twins", ft, "twins")],
    native: { id: "FINE.md, S5", label: "the walk's own" },
    use: { f12: ["premise", "How near the law of the cube's water stands to its solves, where the water goes."] } });

  const w = row("liquid, 300 K"), REAL = w[7];
  statement("fine.liquid", { found, about: "the liquid of the kernel's own water at 300 K, under the seventh law",
    says: `In a bath at 300 K the liquid of the kernel's seventh law is ${(100 * (w[3] / REAL - 1)).toFixed(1)}% denser than real water: ${w[3]} ± ${w[4]} g/cm³ beside ${REAL}. The law before it ` +
      "stood 3.4% over.",
    when: `${BASIS} ${word(w[0])} walks of ${w[2]} ps stand behind it, each a slab of ${w[1]} molecules with two free sides, past their first 20 ps. The whole field is looked at every second step of 5 fs. ${PLACES(w)} A molecule is bound by ` +
      `${bare(w[5])} kJ/mol. Real water's numbers are from published tables, with its nuclei's motion in them. By a published rigid water made for it that motion takes 1.0 to ` +
      "1.5% off the density.",
    grounds: [...Array.from({ length: Number(w[0]) }, (_, i) => log(`w300_${i + 1}`)), res, ...run, own("rests_on", "fine.fit"), own("control", "whole.known", "the same slab and clocks on a published water")],
    wrong_if: "walk5s.mjs, run again on these bytes from other starts, reads another density by three of these errors.",
    numbers: [num("density", w[3], "g/cm³", w[0]), num("its error", w[4], "g/cm³"), num("real water's density", REAL, "g/cm³"), num("energy", w[5], "kJ/mol a molecule", w[0]),
      num("its error, the energy", w[6], "kJ/mol a molecule"), num("real water's energy", "-41.5", "kJ/mol a molecule")],
    native: { id: "FINE.md, FS2", label: "the slab" },
    use: { f12: ["premise", "The liquid that the cube's next sheet is laid from, and how far it stands from real water."] } });

  const half = row("the same at half the step");
  statement("fine.step", { found, about: "the liquid of the kernel's own water at half the step",
    says: `At half the step the liquid of the kernel's seventh law stands at the same density: ${half[3]} ± ${half[4]} g/cm³ beside ${w[3]} ± ${w[4]}.`,
    when: `${BASIS} ${word(half[0]).replace(/^./, (c) => c.toUpperCase())} walks of ${half[1]} molecules and ${half[2]} ps at 2.5 fs, with the whole field at every step, stand beside ${word(w[0])} at 5 fs. ` +
      `The baths read 300 K in both, and the places are drawn at ${half[9]} K and at ${w[9]} K.`,
    grounds: [...Array.from({ length: Number(half[0]) }, (_, i) => log(`x300_${i + 9}`)), res, ...run, own("rests_on", "fine.liquid", "the walks at 5 fs")],
    wrong_if: "walk5s.mjs, run again on these bytes at 2.5 fs from other starts, reads another density by three of these errors.",
    numbers: [num("density at half the step", half[3], "g/cm³", half[0]), num("its error", half[4], "g/cm³"), num("energy at half the step", half[5], "kJ/mol a molecule", half[0])],
    native: { id: "FINE.md, B14", label: "the step" },
    use: { f12: ["background", "The step of the walk does not make the density that the cube's sheet is laid from."] } });

  const hot = [["260", row("liquid, 260 K")], ["350", row("liquid, 350 K")], ["400", row("liquid, 400 K")]];
  statement("fine.warmer", { found, about: "the liquid of the kernel's own water from 260 to 400 K, under the seventh law",
    says: `The liquid of the kernel's seventh law reads ${hot.map(([k, r]) => `${r[3]} g/cm³ in a bath at ${k} K`).join(", ").replace(/, ([^,]*)$/, " and $1")}. Real water has ` +
      `${hot.map(([, r]) => r[7]).join(", ").replace(/, ([^,]*)$/, " and $1")}.`,
    when: `${BASIS} Each is the mean of ${word(hot[0][1][0])} slabs of ${hot[0][1][1]} molecules past their first 20 ps, of ${hot[0][1][2]} ps at 260 K and ${hot[1][1][2]} ps at the others. ` +
      `The errors are ${hot.map(([, r]) => r[4]).join(", ").replace(/, ([^,]*)$/, " and $1")}. The places are drawn at ${hot.map(([, r]) => r[9]).join(", ").replace(/, ([^,]*)$/, " and $1")} K, and real water is told there.`,
    grounds: [...["w260", "w350", "w400"].flatMap((g, i) => Array.from({ length: Number(hot[i][1][0]) }, (_, k) => log(`${g}_${k + 1}`))), res, ...run, own("rests_on", "fine.fit")],
    wrong_if: "walk5s.mjs, run again on these bytes from other starts, reads one of them past three of its errors.",
    numbers: hot.flatMap(([k, r]) => [num(`density at ${k} K`, r[3], "g/cm³", r[0]), num(`its error at ${k} K`, r[4], "g/cm³"), num(`real water at ${k} K`, r[7], "g/cm³")]),
    native: { id: "FINE.md, FS3", label: "the other temperatures" },
    use: { f12: ["premise", "How the cube's liquid swells as it warms, from its own molecules."] } });

  const ice = row("ice, 240 K"), rest = pick(told, /\| ice at rest \| 0 \| [^|]* \| (\d\.\d+) \| (-\d+\.\d+) \|[^|]*\| (\d\.\d+); (-\d+\.\d+) \|/, whose);
  statement("fine.ice", { found, about: "ice of the kernel's own water at 240 K and at rest, under the seventh law",
    says: `In a bath at 240 K the ice of the kernel's seventh law stands at ${ice[3]} g/cm³, where real ice has ${ice[7]}. At rest it has ${rest[0]}, and real ice ${rest[2]}. It is lighter than ` +
      "the law's own liquid at both.",
    when: `${BASIS} ${word(ice[0]).replace(/^./, (c) => c.toUpperCase())} columns of ${ice[1]} molecules with two free ends stand ${ice[2]} ps at 240 K, each at a width of its own. A column twice as tall takes off what the free ends pull, and the ice is told at the width where nothing ` +
      `pushes on its sides. It is bound by ${bare(ice[5])} kJ/mol a molecule. The ice at rest is the inside of ` +
      `a column at five sides, at 1 K, bound by ${bare(rest[1])}.`,
    grounds: [...["i240w219_1", "i240w221_1", "i240w223_1", "i240w221t_1"].map(log), file("run", kernel("s5s_runs/out/cold.txt"), "the sides of the ice at rest"), res, ...run, own("rests_on", "fine.fit"),
      own("mentions", "whole.ice", "the ice of the law before it")],
    wrong_if: "walk5s.mjs --ice, run again on these bytes, melts at 240 K within 50 ps, or grow5s.mjs --cold reads another least.",
    numbers: [num("density at 240 K", ice[3], "g/cm³", ice[0]), num("its error", ice[4], "g/cm³"), num("real ice at 240 K", ice[7], "g/cm³"), num("energy at 240 K", ice[5], "kJ/mol a molecule"),
      num("density at rest", rest[0], "g/cm³"), num("energy at rest", rest[1], "kJ/mol a molecule"), num("real ice at rest", rest[2], "g/cm³"), num("real ice's energy at rest", rest[3], "kJ/mol a molecule")],
    native: { id: "FINE.md, FS4 and FS5", label: "the ice" },
    use: { f12: ["premise", "The cube's ice floats on its own liquid, as real ice does."] } });

  const [side, sideE, dense, denseE, K, KE, TK, realRho, realK, K60] = line(/pushing on its sides: ([\d.]+) ± ([\d.]+) Å, ([\d.]+) ± ([\d.]+) g\/cm³ and ([\d.]+) ± ([\d.]+) GPa at (\d+) K, where real ice has ([\d.]+) g\/cm³ and ([\d.]+) GPa\. At 60 K law 7's has ([\d.]+)/);
  statement("fine.warm_ice", { found, about: "how stiff ice of the kernel's own water is near its melting",
    says: `Near its melting the ice of the kernel's seventh law is as stiff as real ice: ${K} ± ${KE} GPa at ${TK} K beside ${realK}. At 60 K it has ${K60}.`,
    when: `${BASIS} Ten columns of 600 and of 1,200 molecules stand 50 ps in a bath at 240 K, at five sides in two heights, and what the free ends pull is taken off at each side. With nothing pushing on its sides the ice ` +
      `has ${dense} ± ${denseE} g/cm³ and real ice ${realRho}. Real ice's numbers are the published equation's of 2006 (IAPWS).`,
    grounds: [own7("R1w.json", "the ten columns read together"), file("run", kernel("row5s.mjs"), "the program that walks and reads them"), res, wasm, own("rests_on", "fine.fit"), own("mentions", "fine.ice")],
    wrong_if: "row5s.mjs R1w, run again on these bytes from other starts, reads another stiffness by three of these errors.",
    numbers: [num("stiffness", K, "GPa"), num("its error", KE, "GPa"), num("real ice's stiffness", realK, "GPa"), num("density with nothing pushing", dense, "g/cm³"), num("its error, the density", denseE, "g/cm³")],
    native: { id: "FINE.md, B14", label: "R1w" },
    use: { f12: ["premise", "How far the cube's ice gives way where a pressure or the nuclei's motion pushes it."] } });

  const [Tm, TmE, realTm] = line(/Ice melts at (\d+) ± (\d+) K, and real ice at (\d+)\./), [front, frontE] = line(/The fronts give (\d+) ± (\d+) K/), [free, freeE] = line(/The free energies give (\d+) ± (\d+) K on trial/);
  const [ell, ellE] = line(/\| R9 the heat of melting \| ([\d.]+) ± ([\d.]+) kJ\/mol \|/);
  statement("fine.melting", { found, about: "where ice of the kernel's own water melts, under the seventh law",
    says: `The ice of the kernel's seventh law melts at ${Tm} ± ${TmE} K, and real ice at ${realTm}. A molecule takes ${ell} ± ${ellE} kJ/mol to melt, and in real ice 6.0.`,
    when: `${BASIS} The number is taken from two readings. Fronts between ice and liquid at five temperatures give ${front} ± ${frontE} K, and none of them grows by over three of its errors, so the bar on the growing side is missed. ` +
      `The free energies of ice and liquid give ${free} ± ${freeE} K and were read on trial, outside the tree.`,
    grounds: [own7("melt.json", "the number taken and how"), ...[260, 275, 290, 305, 320].map((T) => own7(`R6_${T}.json`, `the front at ${T} K`)), res, wasm, own("rests_on", "fine.fit")],
    wrong_if: "Longer fronts, or the free energies read in the tree, cross over 12 K from it.",
    numbers: [num("the melting temperature", Tm, "K"), num("its error", TmE, "K"), num("by the fronts", front, "K"), num("by the free energies", free, "K"), num("the heat of melting", ell, "kJ/mol a molecule"), num("its error, the heat", ellE, "kJ/mol a molecule")],
    native: { id: "RUNS.md, R6 to R9", label: "the melting" },
    use: { f12: ["premise", "The place where the cube's own ice and water balance."] } });

  const [cs, csE] = line(/\| R2 ice's heat, 160 to 220 K \| ([\d.]+) ± ([\d.]+) kJ\/mol\/K/), [cl, clE] = line(/\| R3 the liquid's heat at 300 K \| ([\d.]+) ± ([\d.]+) kJ\/mol\/K/);
  const [aL, aLE, kL, kLE] = line(/\| R4 heat spreads in the liquid at 309 K \| ([\d.]+) ± ([\d.]+) Å²\/ps, ([\d.]+) ± ([\d.]+) W\/m\/K/), [aS, aSE, kS, kSE] = line(/\| R5 heat spreads in ice at 192 K \| ([\d.]+) ± ([\d.]+) Å²\/ps, ([\d.]+) ± ([\d.]+) W\/m\/K/);
  statement("fine.heats", { found, about: "how the kernel's own ice and water hold heat and carry it, under the seventh law",
    says: `A molecule of the kernel's own water takes ${cl} ± ${clE} kJ/mol to warm by a degree at 300 K and one of its ice ${cs} ± ${csE}. The liquid carries heat at ${kL} ± ${kLE} W/m/K and the ice at ${kS} ± ${kSE}.`,
    when: `${BASIS} Real water takes 0.075, and real ice 0.0270 over the same span, 160 to 220 K. The liquid's conduction misses two of its bars: its error is 13% where 10% was set, and its two halves stand 11% apart. Real water carries 0.61.`,
    grounds: [own7("row.json", "the row and its bars"), file("run", kernel("row5s.mjs"), "the program that runs and reads"), res, wasm, own("rests_on", "fine.fit"), own("control", "row.program", "the older law's row, read by the same parts")],
    wrong_if: "row5s.mjs's units, run again on these bytes from other starts, read one of them past three of its errors.",
    numbers: [num("the liquid's heat", cl, "kJ/mol a molecule a K"), num("the ice's heat", cs, "kJ/mol a molecule a K"), num("the liquid's conduction", kL, "W/m/K"), num("its error, the liquid's", kLE, "W/m/K"), num("the ice's conduction", kS, "W/m/K"), num("its error, the ice's", kSE, "W/m/K")],
    native: { id: "RUNS.md, R2 to R5", label: "the heats" },
    use: { f12: ["premise", "What the cube's flow is handed in place of six typed numbers."] } });

  const [lo, hi, from, to] = pick(told, /Steam's second virial coefficient by the same pair is ([\d.]+) to ([\d.]+)% weaker than real steam's from (\d+) to (\d+) K/, whose);
  const at = (k) => { const col = ["400", "450", "500", "600", "700", "800"].indexOf(k), cells = (h) => pick(told, new RegExp(`\\| ${h} \\| ([^\\n]*?) \\|(?= \\|)`), whose)[0].split(" | "); return [cells("law 7, cm³/mol")[col].split(" ± ")[0], cells("real steam")[col]]; };
  const [b4, r4] = at("400"), [b6, r6] = at("600"), [b8, r8] = at("800");
  statement("fine.steam", { found, about: "steam of the kernel's own water, by the seventh law's pair",
    says: `By the kernel's seventh law two waters of steam pull each other ${lo} to ${hi}% less than in real steam, from ${from} to ${to} K. No number of steam is in the law.`,
    when: "The reading is the second virial coefficient, over a million pairs at every distance and turn, with the nuclei's motion counted to first order. Real steam's is the published " +
      "equation's of 1995 (IAPWS). The bar set before the run was 5%.",
    grounds: [file("run", kernel("s5s_runs/out/steam.txt"), "the reading at eleven temperatures"), file("run", kernel("virial5s.mjs"), "the program that reads it"), res, wasm, own("control", "fine.bits"),
      own("rests_on", "fine.fit"), own("rests_on", "motion.counts", "the count of the nuclei's motion")],
    wrong_if: "virial5s.mjs, run again on these bytes with another seed, or a full count of the motion, stands over 5% off.",
    numbers: [num("least weaker by", lo, "%"), num("most weaker by", hi, "%"), num("the law at 400 K", b4, "cm³/mol"), num("real steam at 400 K", r4, "cm³/mol"), num("the law at 600 K", b6, "cm³/mol"),
      num("real steam at 600 K", r6, "cm³/mol"), num("the law at 800 K", b8, "cm³/mol"), num("real steam at 800 K", r8, "cm³/mol")],
    native: { id: "FINE.md, FS6", label: "steam" },
    use: { f12: ["premise", "The steam that the cube's sheet holds, from the pair alone."] } });

  const [h0, h1, h2] = pick(told, /\| 5 \| 2, the kernel's pick \| (\d+\.\d+), (\d+\.\d+) and (\d+\.\d+) \|/, whose), [d0, d1] = pick(told, /\| 5 \| 1, law 7's clock \| (-?\d+\.\d+) and (-?\d+\.\d+) \|/, whose);
  const [ps7, ps6] = pick(told, /\| FS1 [^|]*\| [^|]*\| 18 \| (\d+\.\d+) beside law 6's (\d+\.\d+)[^|]*\|/, whose);
  statement("fine.cost", { found, what: "instrument", about: "a picosecond of the kernel's water under the seventh law, and how level it walks",
    says: `The kernel walks 1,200 molecules a picosecond under its seventh law in ${ps7} s of one processor, and the law before it takes ${ps6} in the same processes. The bar of 18 s is ` +
      `${ps7 > 18 ? "missed" : "met"}. With every look whole two walks with no bath ` +
      `gain ${d0} and ${d1} J/mol a molecule a picosecond.`,
    when: `The step is 5 fs, the kernel's own pick. The host ran a third slower than at the sixth law's own reading, 8.2 s. The bar of the gain was 8 J/mol, read over 24 ps of 600 molecules. Looked at whole at every second step alone, which the pick ` +
      `allows, three such walks gain ${h1} to ${h2}, and one is past the bar.`,
    grounds: [res, file("run", kernel("step_time5s.mjs"), "what times the steps"), file("run", kernel("gate5s.mjs"), "the free walk"), wasm, own("control", "fine.bits"), own("rests_on", "looks.clocks", "the clocks")],
    wrong_if: "step_time5s.mjs, run again on such a machine with no other work running, reads a longer median, or a longer walk with no bath gains more.",
    numbers: [num("a picosecond under the seventh law", ps7, "s"), num("its bar", 18, "s"), num("a picosecond under the law before", ps6, "s"), num("one free walk gains", d0, "J/mol a molecule a ps"),
      num("another gains", d1, "J/mol a molecule a ps"), num("bar of the gain", 8, "J/mol a molecule a ps"), num("most at every second step", h2, "J/mol a molecule a ps")],
    native: { id: "FINE.md, FS1 and S6", label: "cost" },
    use: { f12: ["background", "What a picosecond of the cube's water costs under its finest law."] } });
  link("whole.liquid", "led_to", "fine.liquid", "The next law, on every correction that the sixth law's excess was traced to.", "fine");
  link("whole.fit", "led_to", "fine.fit", "The same walk, with a finer sight of each neighbour and rows of the liquid's own.", "fine");
  link("next.shift", "led_to", "fine.fit", "The pairs' limit put right stands in the rows of the next law.", "fine");
  link("natural.shift", "led_to", "fine.fit", "CCSD(T)'s step stands in the rows of the next law.", "fine");
  link("pulls.liquid", "led_to", "fine.liquid", "The arms' answers stand in the law that the liquid walks by.", "fine");
  link("whole.ice", "related", "fine.ice", "The same lattice at the same temperature under the law before.", "fine");
}

// ================================================================ the seventh column and the fit: kernel_s5x.wasm
async function crossing(mod) {
  const C = await import(pathToFileURL(kernel("cross5x.mjs")).href);
  const M = new WebAssembly.Module(fs.readFileSync(mod)), rows = C.engine("compare0/served.json").rows;
  const REFS = path.join(OBSERVATORY, "compare0/references.json"), refs = read(REFS);
  const U = refs.constants.hartree_kj_per_mol.value, real = refs.rows.map((r) => r.mbpol * U);
  // the fit's numbers, and the crossing at the pairs by each rule
  const f = C.start(M, 2, C.SHORTEST), names = C.numbers();
  const whole = (name, i) => (name === "its rate" ? `${names[i - 1][0]}, its rate` : name);
  const fit = names.map(([n, k, theirs, unit], i) => ({ name: whole(n, i), mine: f.X.x_const(k), theirs, unit }));
  const pairs = rows.map((r, k) => [r.ct_table, f.X.x_pair(k)]), g = C.start(M, 2, 0);
  const blend = rows.map((_, k) => g.X.x_pair(k));
  // the energies of the pairs, kJ/mol, and the bond drawn apart
  const six = C.start(M, 1, 0), seven = C.start(M, 2, 0), kj = (m) => rows.map((_, k) => C.dimer(m, k));
  const E = { six: kj(six), seven: kj(seven), exact: rows.map((r) => r.de_exact * U) };
  const bond = [1, 2].map((k) => C.bond(C.start(M, k, 0), 2.2, 7.2));
  const apart = C.dimer(C.start(M, 2, C.OFF), C.BOND, [0, 0, bond[1].r - C.BOND_OO]);
  const ice = iceAtRest(() => C.start(M, 2, 0), C.ice);
  const seen = evidence("crossing_read.json", { reads: `engine/kernel/${TIER.crossing.module}`,
    module_sha256: sha(mod), source: f.X.x_source(), fit,
    crossing_hartree: { record: pairs.map((p) => p[0]), shortest: pairs.map((p) => p[1]), blend },
    pairs_kj_mol: E, bond: { six: bond[0], seven: bond[1], six_at_the_seven_kj_mol: apart },
    ice_at_rest: ice });
  const L = read(seen), found = since(kernel(TIER.crossing.results), L.day);
  if (L.source !== 1) throw new Error("the module's map is not the kernel's own pairs, which these statements name");
  checks("crossing", found);
  const control = own("control", "crossing.bits");
  const run = [file("run", seen, "make_records.mjs's reading of the module's exports"),
    file("run", mod, "the module that was read"), control];
  const engine = file("source", path.join(OBSERVATORY, "compare0/served.json"),
    "the engine's record: its seven columns and the exact answer a pair");
  const BASIS = "The numbers of the law come from pairs of waters that the kernel solved in the minimal basis " +
    "STO-3G, which is declared. The pairs stand at the places of the engine's record.";
  const RIGID = "Each molecule is rigid, and two molecules act on each other at a time.";
  const gap = (x) => Math.abs(x.mine / x.theirs - 1), largest = L.fit.reduce((a, b) => (gap(b) > gap(a) ? b : a));
  const off = (a) => Math.max(...L.crossing_hartree.record.map((r, k) => Math.abs(a[k] - r)));
  const rms = (a, b, on = () => true) => {
    const d = a.map((x, k) => [x - b[k], k]).filter(([, k]) => on(k)).map(([x]) => x * x);
    return Math.sqrt(d.reduce((s, x) => s + x, 0) / d.length);
  };
  const P = L.pairs_kj_mol, n = rows.length, last = n - 1, two = (x) => x.toFixed(2), one = (x) => x.toFixed(1);
  const deep = P.seven.indexOf(Math.min(...P.seven));

  statement("crossing.fit", { found, about: "the numbers of the kernel's own law of water",
    says: `One call of the kernel forms every number of its law of water from ${n - 1} pairs of waters and 48 ` +
      `readings of the exclusion step that the kernel solved itself: three walls, two contacts, and the crossing of ` +
      `an electron at 60 sites. None of them is typed. They are the engine's own fit within ` +
      `${gap(largest).toExponential(1)} of each number.`,
    when: `${BASIS} The rules of the fit are the engine's, and so are the choices it declares: the grids of rates, ` +
      `the ` +
      `floor of the weights, the cuts, and the 293 K whose kT the contacts may give up. The largest difference is ` +
      `in the ${largest.name}, which the engine finds by halving an interval to 1e-6.`,
    grounds: [...run, engine, own("rests_on", "pair.record", "the kernel's own pairs"),
      file("run", kernel("map4p.json"), "the pairs as the kernel solved them"),
      own("rests_on", "crossing_trial.fit", "the same fit on trial")],
    wrong_if: "x_const, read again after x_fit on these bytes, stands further from the engine's number than here.",
    numbers: L.fit.filter((x) => x.unit !== "").map((x) =>
      num(x.name, x.mine, x.unit === "1/bohr" ? "one over bohr" : x.unit)),
    native: { id: "CROSSING.md, T0", label: "the fit" },
    use: { f12: ["premise", "The cube's water has its constants from the tier below, as remainders of the pairs' " +
      "energies, and the kernel forms them."] } });
  link("crossing_trial.constants_owed", "led_to", "crossing.fit", "The question asked which constants come out when " +
    "the kernel fits them on pairs it has solved itself, and these are they.", "crossing");
  statement("crossing.reprint", { found, about: "the seventh column of the kernel's own water",
    says: `The kernel's seventh column, an electron crossing from one water to the other, reprints the engine's ` +
      `record at its ${n} pairs within ${off(L.crossing_hartree.shortest).toExponential(1)} hartree.`,
    when: `${BASIS} The comparison reads the pair's shortest contact alone, as the record does. The law runs on a ` +
      `blend of the pair's four contacts, which has no jump where two are equal and stands within ` +
      `${off(L.crossing_hartree.blend).toExponential(1)} hartree of the record.`,
    grounds: [...run, engine],
    wrong_if: "x_pair on these bytes stands further from the record's column at one of the pairs.",
    numbers: [num("largest difference, the shortest contact", plain(off(L.crossing_hartree.shortest)), "hartree"),
      num("largest difference, the blend", plain(off(L.crossing_hartree.blend)), "hartree")],
    native: { id: "CROSSING.md, T3", label: "the reprint" },
    use: { f12: ["premise", "The column that the kernel's own water lacked beside the engine's record."] } });
  statement("crossing.bond", { found, about: "two waters under the kernel's own law",
    says: `Under its own law the kernel holds two waters together by ${two(-L.bond.seven.e)} kJ/mol, with their ` +
      `oxygens ${L.bond.seven.r.toFixed(3)} Å apart. Without the seventh column it holds them by ` +
      `${two(-L.bond.six.e)}, at ${L.bond.six.r.toFixed(3)} Å.`,
    when: `${BASIS} ${RIGID} One pair of the record, ${rows[C.BOND].node}, is drawn along the line of its oxygens ` +
      `with ` +
      `its orientation held. The lowest of the record's pairs, ${rows[deep].node}, reads ${two(P.seven[deep])}.`,
    grounds: [...run, own("rests_on", "crossing.reprint", "the seventh column"),
      own("rests_on", "law.reprint", "the other columns")],
    wrong_if: "The same walk on these bytes reads another least energy or another distance.",
    numbers: [num("least energy, seven columns", L.bond.seven.e.toFixed(3), "kJ/mol"),
      num("oxygens apart, seven columns", L.bond.seven.r.toFixed(4), "Å"),
      num("least energy, six columns", L.bond.six.e.toFixed(3), "kJ/mol"),
      num("oxygens apart, six columns", L.bond.six.r.toFixed(4), "Å"),
      num("the crossing at the bond", (L.bond.seven.e - L.bond.six_at_the_seven_kj_mol).toFixed(3), "kJ/mol"),
      num("the other six columns at the bond", L.bond.six_at_the_seven_kj_mol.toFixed(3), "kJ/mol")],
    native: { id: "CROSSING.md, T7", label: "the bond" },
    use: { f12: ["premise", "The kernel's own water holds a hydrogen bond, as the cube's ice and liquid need."] } });
  link("law.transfer_owed", "led_to", "crossing.bond", "The question asked for the seventh column in the kernel's " +
    "pass, and this module holds it.", "crossing");
  statement("crossing.seven_columns", { found, about: "the kernel's own water at the record's pairs",
    says: `Over the record's ${n} pairs of waters the kernel's own law stands ${two(rms(P.seven, P.exact))} kJ/mol ` +
      `from the exact answer in the same basis. With six columns it stands ${two(rms(P.six, P.exact))}.`,
    when: `${BASIS} ${RIGID} The two numbers are root mean squares. The law is fitted on ${n - 1} of these pairs. ` +
      `At ` +
      `the one kept out it reads ${two(P.seven[last])} kJ/mol and the exact answer is ${two(P.exact[last])}.`,
    grounds: [...run, engine],
    wrong_if: "l_dimer under record 2, run again over these pairs, reads another root mean square.",
    numbers: [num("seven columns, root mean square", two(rms(P.seven, P.exact)), "kJ/mol"),
      num("six columns, root mean square", two(rms(P.six, P.exact)), "kJ/mol"),
      num("the pair kept out, the law", two(P.seven[last]), "kJ/mol"),
      num("the pair kept out, exact in the basis", two(P.exact[last]), "kJ/mol")],
    native: { id: "CROSSING.md, T3", label: "the reprint" },
    use: { f12: ["premise", "How near the kernel's own law of water stands to the solves it is read from."] } });
  const bound = (k) => real[k] < 0, held = real.filter((x) => x < 0).length;
  statement("crossing.against_reference", { found, about: "the kernel's own water beside a reference water",
    says: `Over the ${held} of the record's pairs that the reference water MB-pol binds, the kernel's own law ` +
      `stands ` +
      `${one(rms(P.seven, real, bound))} kJ/mol from it. The exact answer in the declared basis stands ` +
      `${one(rms(P.exact, real, bound))}.`,
    when: `The two numbers are root mean squares. MB-pol is another group's potential, fitted to CCSD(T) energies ` +
      `of ` +
      `two waters, and is no measurement. All three are read at the record's own molecule, whose arm and angle are ` +
      `the declared basis's. The exact answer's distance is the basis's own.`,
    grounds: [...run, engine, file("source", REFS, "MB-pol at the same pairs"),
      file("source", path.join(OBSERVATORY, "COMPARE0_PREREG.md"), "what MB-pol is fitted to"),
      own("rests_on", "crossing.seven_columns")],
    wrong_if: "The same root mean squares, formed again from these two files, read otherwise.",
    numbers: [num("the kernel's own law, root mean square", two(rms(P.seven, real, bound)), "kJ/mol"),
      num("the exact answer in the basis, root mean square", two(rms(P.exact, real, bound)), "kJ/mol"),
      num("pairs that the reference binds", held, "pairs", n)],
    native: { id: "CROSSING.md, section 6", label: "what is not claimed" },
    use: { f12: ["limit", "The cube's water on its own constants is the declared basis's water, and this is how " +
      "far that stands from a reference for real water's pairs."] } });
  const I = L.ice_at_rest;
  statement("crossing.ice_at_rest", { found, about: "ice of the kernel's own water, at rest",
    says: `The kernel's own water holds an ice lattice together at ${two(-I.energy_inside_kj_mol)} kJ/mol a ` +
      `molecule. ` +
      `The energy is lowest at a density of ${I.density_g_cm3.toFixed(3)} g/cm³.`,
    when: `${BASIS} ${RIGID} The molecules stand at rest on the bench's lattice of ice, whose three sides grow ` +
      `together. A molecule inside the ice is read, ten cells less five. The density is by the masses the closed ` +
      `sets count, ${I.mass_u} a molecule. Nothing moves, so this is no ice at a temperature.`,
    grounds: [...run, own("rests_on", "crossing.bond", "the bond that holds it")],
    wrong_if: "The same lattice on these bytes has a lower energy at another side between 21 and 24 Å.",
    numbers: [num("energy a molecule inside", I.energy_inside_kj_mol.toFixed(3), "kJ/mol"),
      num("density", I.density_g_cm3.toFixed(4), "g/cm³"), num("side of the cell", I.side_angstrom.toFixed(3), "Å"),
      num("volume a molecule", I.volume_angstrom3.toFixed(3), "Å³")],
    native: { id: "BENCH.md, R1", label: "the lattice, at rest" },
    use: { f12: ["premise", "The cube's ice on constants from the tier below: the lattice has a least energy, " +
      "which six columns did not give near this size."] } });
  statement("crossing.liquid_owed", { found, kind: "question", about: "the constants of the kernel's own water",
    says: "What do the ice and the liquid of the kernel's own water read on the bench: the two heat capacities, " +
      "the two diffusivities of heat, the heat of melting and the melting temperature?",
    when: `${BASIS} The bench has read these on TIP3P alone.`,
    grounds: [own("rests_on", "crossing.ice_at_rest", "the ice at rest"), own("mentions", "bench.heat_ice"),
      file("source", kernel("briefs/BENCH.md"), "the bench's measurements")],
    wrong_if: "A record holds the bench's readings under record 2 of the kernel's bank of laws.",
    decided_by: "The bench's runs with record 2 laid, by the rules of BENCH.md, each number with its error and bar.",
    native: { id: "CROSSING.md, section 7, task 6", label: "the bench under law 2" },
    use: { f12: ["limit", "The coarse clock of the cube takes these numbers, and it has TIP3P's until they are " +
      "read on the kernel's own water."] } });
  link("crossing.ice_at_rest", "led_to", "crossing.liquid_owed", "The lattice holds at rest, and the bench reads " +
    "it in motion.");

  const drift = kernel("s5x_runs/out/drift.txt");
  if (!fs.existsSync(drift)) left.push("crossing.step (engine/kernel/s5x_runs/out/drift.txt is absent)");
  else {
    const arm = (law, fs_) => {
      const [slope, error] = pick(flat(drift), new RegExp(`law ${law}, a step of ${fs_} fs: (\\S+) kJ/mol a ` +
        "molecule a ps, its error ([^\\s,]+)"), "drift.txt");
      return { slope: Number(slope), error: Number(error) };
    };
    const [own1, long, tip] = [arm(2, "0.625"), arm(2, "2.500"), arm(0, "2.500")];
    statement("crossing.step", { found: since(drift, TODAY), what: "model",
      about: "the step in time of the kernel's own water",
      says: `At a step of 2.5 fs the energy of the kernel's own water climbs by ${long.slope.toExponential(1)} ` +
        `kJ/mol a molecule a picosecond. At 0.625 fs it holds within ${own1.error.toExponential(1)}.`,
      when: `${BASIS} The energy is read over 10 ps free of any bath, 600 molecules near 300 K after 5 ps in one, ` +
        "one run a step, and the climb is its least-squares slope. A pair's crossing is a blend of four contacts, " +
        "which turns from one to the next over 0.0096 Å. A hydrogen at 300 K moves 0.029 Å along an axis in 2.5 fs.",
      grounds: [file("run", drift, "the slopes"), file("run", kernel("cross5x.mjs"), "what reads them"),
        file("run", mod, "the module that ran")],
      wrong_if: "cross5x.mjs --drift on these bytes reads a slope at 2.5 fs under three of its errors, or one at " +
        "0.625 fs over three of its own.",
      numbers: [num("the climb at 2.5 fs", long.slope, "kJ/mol a molecule a ps"),
        num("its error", long.error, "kJ/mol a molecule a ps"),
        num("the climb at 0.625 fs", own1.slope, "kJ/mol a molecule a ps"),
        num("its error at 0.625 fs", own1.error, "kJ/mol a molecule a ps"),
        num("TIP3P's error at 2.5 fs, the bar", tip.error, "kJ/mol a molecule a ps")],
      native: { id: "CROSSING.md, FX3", label: "drift" },
      use: { f12: ["limit", "A picosecond of the cube on this law takes four times the steps of one on TIP3P."] } });
    statement("crossing.smooth_owed", { found: since(drift, TODAY), kind: "question",
      about: "the form of the crossing between two waters",
      says: "What form of the crossing keeps the energy of the kernel's water at a step of 2.5 fs, and stands as " +
        "near the exact pairs as the blend of the four contacts?",
      when: `${BASIS}`,
      grounds: [own("rests_on", "crossing.step", "the step the blend needs")],
      wrong_if: "A record holds such a form on this kernel, with its drift and its error on pairs left out of its fit.",
      decided_by: "A law laid in the kernel whose climb at 2.5 fs is inside TIP3P's bar, with the error it makes on " +
        "pairs that its fit did not see.",
      native: { id: "CROSSING.md, choice 7", label: "the step" },
      use: { f12: ["limit", "The cost of a second of the cube on constants from the tier below."] } });
    link("crossing.step", "led_to", "crossing.smooth_owed", "The blend turns faster than a step can follow.");
  }

  const log = kernel("s5x_runs/out/step.txt");
  if (!fs.existsSync(log)) { left.push("crossing.cost (engine/kernel/s5x_runs/out/step.txt is absent)"); return; }
  const cost = flat(log), got = (re) => Number(pick(cost, re, "step.txt")[0]);
  const law2 = got(/under law 2 ([\d.]+) ms/), over = got(/ms, ([\d.]+) of law 1's/);
  const law1 = got(/of law 1's ([\d.]+) ms/), older = got(/law 1's ([\d.]+) of the law module's/);
  const [fitMs] = pick(cost, /(?:the fit|x_fit) ([\d.]+) ms/, "step.txt");
  statement("crossing.cost", { found: since(log, TODAY), what: "instrument",
    about: "a step of the kernel's own water, all seven columns",
    says: `The kernel steps 1,200 molecules of its own water in ${law2.toFixed(1)} ms on one thread with all seven ` +
      `columns, and forms every number of the law in ${Number(fitMs).toFixed(0)} ms.`,
    when: "The medians of five processes, in seconds of processor, on one machine shared with other work: a column " +
      `of ice held at 1 K. Six columns take ${law1.toFixed(1)} ms on this module, ${older} of what they took on ` +
      `${TIER.law.module}.`,
    grounds: [file("run", log, "the medians"), file("run", kernel("step_time5x.mjs"), "what times them"),
      file("run", mod, "the module that was timed"), control],
    wrong_if: "step_time5x.mjs, run again on this machine with no other work running, reads longer medians.",
    numbers: [num("a step, seven columns", law2, "ms"), num("a step, six columns", law1, "ms"),
      num("the first over the second", over, "times"), num("the fit", fitMs, "ms")],
    native: { id: "CROSSING.md, FX1, FX2, FX5", label: "cost" },
    use: { f12: ["background", "What the cube's water costs a step on the kernel's own law, whole."] } });
}

// ================================================================ the law grown where its walk goes: kernel_s5y.wasm
// The module's own readings are made here: the fit, the pairs its walks visited, the bond, the ice at rest, and a
// slab at 300 K. A fresh round of the loop, the drift and the cost are grow5y.mjs's, in s5y_runs/out.
async function grown(mod) {
  const at5 = (f) => import(pathToFileURL(kernel(f)).href), M = new WebAssembly.Module(fs.readFileSync(mod));
  const [C, G, L5, S5] = await Promise.all(["cross5x.mjs", "grow5y.mjs", "law5l.mjs", "scripts5y.mjs"].map(at5));
  const m = G.start(M, 3), { X } = m, n = G.laidRows(m), { E: unit, L: bohr } = L5.bankRecord(m.d, 1);
  const rows = Array.from({ length: n }, (_, i) => G.rowOf(m, i)), most = (a) => Math.max(...a.map(Math.abs));
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length, rms = (a) => Math.sqrt(mean(a.map((x) => x * x)));
  // the fit, and its error on each pair left out, by where the pairs come from
  const errors = rows.map((_, i) => X.y_left(i) * unit), of = (on) => errors.filter((_, i) => on(rows[i]));
  const kinds = G.KINDS.map((name, k) => ({ name, pairs: rows.filter((p) => p.k === k).length }));
  const fit = { source: X.y_const(6), pairs: n, numbers: 136, rate_one_over_bohr: X.y_const(1), ridge: X.y_const(2),
    at_the_pairs_kj_mol: X.y_const(4) * unit, left_out_kj_mol: X.y_const(3) * unit, kinds,
    bound_left_out_kj_mol: rms(of((p) => p.e < 0)) };
  // the pairs that the law's own walks visited, by the numbers formed before them and by the older law, both by the
  // pass with its field's cut. A pair stands as the last of the list of pairs, in angstrom
  const last = S5.LNODE5 + S5.NODE_BYTES - 144, first = rows.findIndex((p) => p.k === G.KINDS.length - 1);
  const energies = (v) => rows.slice(first).map(({ c }) => {
    v.d.setFloat64(S5.LNODE5 + 8, 1, true);
    c.forEach((x, q) => v.d.setFloat64(last + 8 * q, x * bohr, true));
    if (v.X.l_dimer(64, 0, 0, 0, C.hashAt(v, S5.LNODE5, S5.NODE_BYTES)) !== 1) throw new Error("a pair is refused");
    return v.X.m_e_pot();
  });
  const early = G.lay(G.fitted(G.start(M, 3), first), 3), exact = rows.slice(first).map((p) => p.e * unit);
  const miss = (v) => energies(v).map((e, i) => e - exact[i]), [mine, before] = [miss(early), miss(G.start(M, 2))];
  const visited = { pairs: n - first, formed_on: first, law3_rms_kj_mol: rms(mine), law3_largest_kj_mol: most(mine),
    law2_rms_kj_mol: rms(before), law2_largest_kj_mol: most(before) };
  // the engine's 65 pairs, the bond drawn apart, and the ice at rest
  const served = C.engine("compare0/served.json").rows, law3 = G.start(M, 3), two = G.start(M, 2);
  const over = (v) => rms(served.map((r, k) => C.dimer(v, k) - r.de_exact * unit));
  const seen = evidence("grown_read.json", { reads: `engine/kernel/${TIER.grown.module}`, module_sha256: sha(mod), fit,
    visited, record_pairs: { pairs: served.length, law3_rms_kj_mol: over(law3), law2_rms_kj_mol: over(two) },
    bond: C.bond(G.start(M, 3), 2.2, 7.2), ice_at_rest: iceAtRest(() => G.start(M, 3), C.ice) });
  const L = read(seen), found = since(kernel(TIER.grown.results), L.day);
  if (L.fit.source !== 1) throw new Error("the module's map is not the kernel's own pairs, as these statements say");
  checks("grown", found);
  const control = own("control", "grown.bits");
  const run = [file("run", seen, "make_records.mjs's reading of the module's exports"),
    file("run", mod, "the module that was read"), control];
  const BASIS = "The pairs are exact in the minimal basis STO-3G, which is declared, and the law is that basis's.";
  const RIGID = "Each molecule is rigid, and two molecules act on each other at a time.";
  const to = (x, k = 2) => x.toFixed(k), F = L.fit, V = L.visited;

  statement("grown.fit", { found, about: "the kernel's own law of water, grown from the pairs its walks visit",
    says: `One call of the kernel forms its law of water from ${F.pairs} pairs of waters that the kernel solved ` +
      `itself: one function of a hydrogen's contact with an oxygen, ${F.numbers} numbers. A pair left out of the fit ` +
      `is read within ${to(F.left_out_kj_mol)} kJ/mol.`,
    when: `${BASIS} The error is a root mean square by the fit's own weight, 1 for a bound pair and less for one ` +
      `pushed apart. Over the bound pairs it is ${to(F.bound_left_out_kj_mol)}. The function takes what the field ` +
      `and the walls leave. Its form, its cut and the grid of its two scales are declared. By where they come from ` +
      `the pairs are: ${F.kinds.filter((k) => k.pairs).map((k) => `${k.name}, ${k.pairs}`).join("; ")}.`,
    grounds: [...run, own("rests_on", "pair.record", "the solve of a pair"),
      own("rests_on", "crossing.fit", "the walls that the function stands on")],
    wrong_if: "y_fit, run again on these bytes, or a second arithmetic on the same pairs, reads another error on the " +
      "pairs left out.",
    numbers: [num("error of a pair left out", to(F.left_out_kj_mol, 3), "kJ/mol"),
      num("the same over the bound pairs", to(F.bound_left_out_kj_mol, 3), "kJ/mol"),
      num("error at the pairs", to(F.at_the_pairs_kj_mol, 3), "kJ/mol"), num("pairs", F.pairs, "pairs"),
      num("numbers of the function", F.numbers, "numbers"),
      num("the function's rate", F.rate_one_over_bohr, "one over bohr"), num("the ridge", F.ridge.toFixed(-Math.floor(Math.log10(F.ridge))), "of 1")],
    native: { id: "GROWN.md, Y3", label: "the fit" },
    use: { f12: ["premise", "The cube's water has its constants from the tier below, as remainders of the pairs' " +
      "energies at places its own walk goes to."] } });
  statement("grown.visited", { found, about: "the kernel's own law on pairs that its walks visit",
    says: `Formed on ${V.formed_on} pairs, the kernel's own law reads the ${V.pairs} pairs that its walks visited ` +
      `afterwards within ${to(V.law3_rms_kj_mol)} kJ/mol. The law of seven columns reads the same pairs within ` +
      `${to(V.law2_rms_kj_mol)}.`,
    when: `${BASIS} ${RIGID} Both are root mean squares of the pass's own energy, its field cut at 14 Å, less the ` +
      `exact energy of the pair. The walks were the trial's. The law as the module lays it is formed on the visited ` +
      `pairs too.`,
    grounds: [...run, own("rests_on", "grown.fit", "the function and its map"),
      own("mentions", "crossing.seven_columns", "the law it is set beside")],
    wrong_if: "y_fit on the first pairs of the map, run again on these bytes, reads the later ones otherwise.",
    numbers: [num("the grown law, root mean square", to(V.law3_rms_kj_mol, 3), "kJ/mol"),
      num("the grown law, largest miss", to(V.law3_largest_kj_mol), "kJ/mol"),
      num("the law of seven columns, root mean square", to(V.law2_rms_kj_mol, 3), "kJ/mol"),
      num("the law of seven columns, largest miss", to(V.law2_largest_kj_mol), "kJ/mol"),
      num("pairs visited", V.pairs, "pairs"), num("pairs the numbers are formed on", V.formed_on, "pairs")],
    native: { id: "GROWN.md, Y4", label: "the walks' pairs" },
    use: { f12: ["premise", "How near the law of the cube's water stands to the exact solve where the water goes."] } });
  const B = L.bond, R = L.record_pairs, I = L.ice_at_rest;
  statement("grown.bond", { found, about: "two waters under the kernel's grown law",
    says: `Under its grown law the kernel holds two waters together by ${to(-B.e)} kJ/mol, with their oxygens ` +
      `${B.r.toFixed(3)} Å apart.`,
    when: `${BASIS} ${RIGID} One pair of the engine's record, linear_R2.9, is drawn along the line of its oxygens ` +
      `with its orientation held. Over the record's ${R.pairs} pairs the grown law stands ` +
      `${to(R.law3_rms_kj_mol)} kJ/mol from the exact answers and the law of seven columns ` +
      `${to(R.law2_rms_kj_mol)}, as root mean squares.`,
    grounds: [...run, own("rests_on", "grown.fit"), own("mentions", "pair.bond", "the exact answer at 2.9 Å"),
      file("source", path.join(OBSERVATORY, "compare0/served.json"), "the engine's record")],
    wrong_if: "The same walk on these bytes reads another least energy or another distance.",
    numbers: [num("least energy", B.e.toFixed(3), "kJ/mol"), num("oxygens apart", B.r.toFixed(4), "Å"),
      num("the record's pairs, root mean square", to(R.law3_rms_kj_mol), "kJ/mol"),
      num("the same by the law of seven columns", to(R.law2_rms_kj_mol), "kJ/mol")],
    native: { id: "GROWN.md, section 2", label: "the bond" },
    use: { f12: ["premise", "The bond that holds the cube's ice and its liquid, on the kernel's own numbers."] } });
  statement("grown.ice_at_rest", { found, about: "ice of the kernel's own water under its grown law, at rest",
    says: `The kernel's grown law holds an ice lattice together at ${to(-I.energy_inside_kj_mol)} kJ/mol a ` +
      `molecule. The energy is lowest at a density of ${I.density_g_cm3.toFixed(3)} g/cm³.`,
    when: `${BASIS} ${RIGID} The molecules stand at rest on the bench's lattice of ice, whose three sides grow ` +
      `together. A molecule inside the ice is read, ten cells less five. Nothing moves, so this is no ice at a ` +
      `temperature.`,
    grounds: [...run, own("rests_on", "grown.bond", "the bond that holds it"),
      own("mentions", "crossing.ice_at_rest", "the same ice under seven columns")],
    wrong_if: "The same lattice on these bytes has a lower energy at another side between 21 and 24 Å.",
    numbers: [num("energy a molecule inside", I.energy_inside_kj_mol.toFixed(3), "kJ/mol"),
      num("density", I.density_g_cm3.toFixed(4), "g/cm³"), num("side of the cell", I.side_angstrom.toFixed(3), "Å"),
      num("volume a molecule", I.volume_angstrom3.toFixed(3), "Å³")],
    native: { id: "BENCH.md, R1", label: "the lattice, at rest" },
    use: { f12: ["premise", "The cube's ice on constants from the tier below."] } });

  // a slab with two free sides at 300 K, after 10 ps at 500 K as grow5y.mjs walks it: ten frames a picosecond apart
  const SLAB = { molecules: 600, melted_k: 500, melted_ps: 10, held_k: 300, held_ps: 10, frames: 10 };
  const wet = standing("grown_slab.json", OPT.time, { module_sha256: sha(mod) }, () => {
    const w = G.start(M, 3), steps = (ps) => Math.round(ps / L5.bankRecord(w.d, 3).dt), got = [];
    if (w.X.k_column(5, 29.5, 10.22, 10, C.ice(w)) !== 1) throw new Error("the slab's column is refused");
    const go = (kelvin, ps) => {
      w.X.m_set_bath(1, kelvin, 0.05); w.X.k_hold(1);
      w.X.k_steps(steps(ps));
      w.X.k_hold(0);
    };
    go(SLAB.melted_k, SLAB.melted_ps); go(SLAB.held_k, SLAB.held_ps);
    for (let q = 0; q < SLAB.frames; q++) {
      go(SLAB.held_k, 1);
      const N = w.X.m_n(), z = Array.from({ length: N }, (_, i) => w.d.getFloat64(S5.R5 + 72 * i + 16, true));
      z.sort((a, b) => a - b);
      const thick = z[Math.floor(0.75 * N)] - z[Math.floor(0.25 * N)], area = w.X.m_side() ** 2;
      got.push([w.X.m_e_pot() / N, w.X.m_temp(), 0.5 * N * massOf(w) / (area * thick * 0.602214076)]);
    }
    const [energy_kj_mol, kelvin, middle_half_g_cm3] = [0, 1, 2].map((k) => mean(got.map((g) => g[k])));
    return { ...SLAB, energy_kj_mol, kelvin, middle_half_g_cm3 };
  });
  const W = read(wet);
  statement("grown.thins", { found: since(wet, W.day), about: "a slab of the kernel's own water at 300 K",
    says: `At ${W.held_k} K a slab of the kernel's own water thins to ${to(W.middle_half_g_cm3)} g/cm³ in its middle ` +
      `half, ${to(W.middle_half_g_cm3 / I.density_g_cm3)} of the density of its own ice at rest.`,
    when: `${BASIS} ${RIGID} The slab has ${W.molecules} molecules and two free sides, so nothing presses on it. It ` +
      `is held at ${W.melted_k} K for ${W.melted_ps} ps and at ${W.held_k} K for ${W.held_ps}, and read over the ` +
      `${W.frames} ps after. It is one run, and the slab may thin further.`,
    grounds: [file("run", wet, "the slab's reading"), file("run", mod, "the module that ran"), control,
      own("rests_on", "grown.ice_at_rest", "the ice it is set beside")],
    wrong_if: "The same run on these bytes reads another density, or a longer one reads a slab as dense as its ice.",
    numbers: [num("density of the middle half", to(W.middle_half_g_cm3, 3), "g/cm³"),
      num("energy a molecule", to(W.energy_kj_mol), "kJ/mol"), num("temperature read", W.kelvin.toFixed(0), "K")],
    native: { id: "GROWN.md, section 6", label: "what is not claimed" },
    use: { f12: ["limit", "At 300 K the cube's water on constants from below is far thinner than water. What a third " +
      "molecule adds, and the basis, are left out of it."] } });
  statement("grown.bench_owed", { found, kind: "question", about: "the constants of the kernel's own water",
    says: "What do the ice and the liquid of the kernel's grown law read on the bench: the two heat capacities, the " +
      "two diffusivities of heat, the heat of melting and the melting temperature?",
    when: `${BASIS} The bench has read these on TIP3P alone.`,
    grounds: [own("rests_on", "grown.ice_at_rest", "the ice at rest"),
      own("rests_on", "grown.thins", "the slab at 300 K"), own("mentions", "bench.heat_ice"),
      file("source", kernel("briefs/BENCH.md"), "the bench's measurements")],
    wrong_if: "A record holds the bench's readings under record 3 of the kernel's bank of laws.",
    decided_by: "The bench's runs with record 3 laid, at temperatures where this ice and this liquid both stand, " +
      "each number with its error and its bar.",
    native: { id: "GROWN.md, section 1", label: "what it hands up" },
    use: { f12: ["limit", "The coarse clock of the cube takes these numbers, and it has TIP3P's until they are " +
      "read on the kernel's own water."] } });
  link("crossing.liquid_owed", "led_to", "grown.bench_owed", "The grown law takes the place of the seven columns, at " +
    "a step four times as long.", "grown");

  const out = (f) => kernel(`s5y_runs/out/${f}`), absent = (name, f) => left.push(`grown.${name} (${f} is absent)`);
  if (!fs.existsSync(out("walk.txt"))) absent("fresh", "engine/kernel/s5y_runs/out/walk.txt");
  else {
    const text = flat(out("walk.txt"));
    const [off, solved, worst] = pick(text, new RegExp("the law stood within ([\\d.]+) kJ/mol rms of the (\\d+) " +
      "pairs before it saw them, the largest miss ([\\d.]+)"), "walk.txt");
    const [stood, energy, kelvin] = pick(text, new RegExp("the walk stands (\\d+) ps: (-?[\\d.]+) kJ/mol a " +
      "molecule at (\\d+) K"), "walk.txt");
    const [seconds, hands] = pick(text, /in (\d+) s by (\d+) processes/, "walk.txt");
    statement("grown.fresh", { found: since(out("walk.txt"), TODAY), about: "the kernel's own law on a new walk",
      says: `The kernel walks its own water, picks ${solved} pairs that the walk visits, reads each by its law and ` +
        `then solves it exactly. The law stands within ${off} kJ/mol of the answers, which it had not seen.`,
      when: `${BASIS} The error is a root mean square, and a quarter of kT at 293 K is 0.61. The walk is ` +
        `${stood} ps of 600 molecules, and the pairs are drawn alike from five shells of the oxygens' distance up to ` +
        `6 Å. One round is one walk.`,
      grounds: [file("run", out("walk.txt"), "the round's log"), file("run", kernel("grow5y.mjs"), "the loop"),
        file("run", mod, "the module that walked"), file("run", kernel(TIER.pair.module), "the module that solved"),
        own("rests_on", "grown.fit"), own("rests_on", "pair.bits", "the solve against its referee")],
      wrong_if: "grow5y.mjs --walk, run again on these bytes, or with another seed, reads an error over 0.61.",
      numbers: [num("root mean square", off, "kJ/mol"), num("largest miss", worst, "kJ/mol"),
        num("pairs solved after the law read them", solved, "pairs"),
        num("the pairs' solves", seconds, `s in ${word(Number(hands))} processes`),
        num("energy a molecule on the walk", energy, "kJ/mol"), num("temperature read", kelvin, "K")],
      native: { id: "GROWN.md, FY4", label: "a new walk" },
      use: { f12: ["premise", "The loop between the tiers is closed: the molecule's walk says which pairs of the " +
        "tier below it needs, and the kernel solves them."] } });
    link("grown.fit", "led_to", "grown.fresh", "The law was formed before the walk, and the walk tries it.");
  }
  if (!fs.existsSync(out("drift.txt"))) absent("step", "engine/kernel/s5y_runs/out/drift.txt");
  else {
    const text = flat(out("drift.txt")), arm = (law) => {
      const [slope, error] = pick(text, new RegExp(`law ${law}, a step of 2.500 fs: (\\S+) \\+- (\\S+) kJ/mol a ` +
        "molecule a ps"), "drift.txt");
      return { slope: Number(slope), error: Number(error) };
    };
    const [ours, tip] = [arm(3), arm(0)];
    const [free, walks] = pick(text, /then (\d+) ps free, (\d+) walks a law/, "drift.txt");
    statement("grown.step", { found: since(out("drift.txt"), TODAY), about: "the step in time of the grown law",
      says: `At a step of 2.5 fs the energy of the kernel's grown law moves by ${ours.slope.toExponential(1)} ± ` +
        `${ours.error.toExponential(1)} kJ/mol a molecule a picosecond. The law of seven columns needs a quarter of ` +
        `that step.`,
      when: `${BASIS} The slope is the mean of ${word(Number(walks))} walks and its error is from their spread. A ` +
        `walk is ${free} ps free of any bath, 600 molecules after 5 ps or more at 300 K. TIP3P's walks, read alike, ` +
        `move by ${tip.slope.toExponential(1)} ± ${tip.error.toExponential(1)}.`,
      grounds: [file("run", out("drift.txt"), "the slopes"), file("run", kernel("grow5y.mjs"), "what reads them"),
        file("run", mod, "the module that ran"), own("mentions", "crossing.step", "the seven columns' step")],
      wrong_if: "grow5y.mjs --drift on these bytes, over more walks, reads a slope over 1e-3 kJ/mol a molecule a " +
        "picosecond.",
      numbers: [num("the climb at 2.5 fs", ours.slope, "kJ/mol a molecule a ps"),
        num("its error", ours.error, "kJ/mol a molecule a ps"),
        num("TIP3P's climb beside it", tip.slope, "kJ/mol a molecule a ps"),
        num("TIP3P's error", tip.error, "kJ/mol a molecule a ps"), num("a walk", free, "ps"),
        num("walks a law", walks, "walks")],
      native: { id: "GROWN.md, FY3", label: "drift" },
      use: { f12: ["premise", "A picosecond of the cube on constants from below costs as many steps as one on " +
        "TIP3P."] } });
    link("crossing.smooth_owed", "led_to", "grown.step", "The question asked for a form that keeps the energy at " +
      "2.5 fs, and the contacts added one by one keep it.", "grown");
  }
  if (!fs.existsSync(out("step.txt"))) { absent("cost", "engine/kernel/s5y_runs/out/step.txt"); return; }
  const cost = flat(out("step.txt")), got = (re) => Number(pick(cost, re, "step.txt")[0]);
  const step3 = got(/under law 3 ([\d.]+) ms/), over2 = got(/([\d.]+) of law 2's [\d.]+ ms/);
  const step2 = got(/of law 2's ([\d.]+) ms/), fitMs = got(/y_fit ([\d.]+) ms/);
  statement("grown.cost", { found: since(out("step.txt"), TODAY), what: "instrument",
    about: "a step of the kernel's own water under its grown law",
    says: `The kernel steps 1,200 molecules of its own water in ${step3.toFixed(1)} ms on one thread under its grown ` +
      `law, and forms the law from ${F.pairs} pairs in ${fitMs.toFixed(0)} ms. A picosecond costs ` +
      `${(4 * step2 / step3).toFixed(1)} times less than under the law of seven columns.`,
    when: `The medians of five processes, in seconds of processor, on one machine: a column of ice held at 1 K. The ` +
      `step is ${over2} of the older law's on the same module, and it is four times as long in time.`,
    grounds: [file("run", out("step.txt"), "the medians"), file("run", kernel("step_time5y.mjs"), "what times them"),
      file("run", mod, "the module that was timed"), control, own("rests_on", "grown.step", "the step in time")],
    wrong_if: "step_time5y.mjs, run again on this machine with no other work running, reads longer medians.",
    numbers: [num("a step, the grown law", step3.toFixed(1), "ms"),
      num("a step, the law of seven columns", step2.toFixed(1), "ms"), num("the fit", fitMs, "ms")],
    native: { id: "GROWN.md, FY1, FY2", label: "cost" },
    use: { f12: ["background", "What the cube's water costs a step on the kernel's grown law."] } });
}

// ================================================================ three molecules at once: kernel_s4t.wasm
// The places are the pins' own calls, played on the module: three waters in a ring, in a row, as ice has them and far
// apart, four rows of HF, and one water in a field. The rows' exact thirds are read out of SEAM_RESULTS.md's table.
function third(mod) {
  const X = load(mod), calls = read(kernel("pins4t.json")).calls, cell = new DataView(new ArrayBuffer(8));
  const unit = read(path.join(OBSERVATORY, "compare0/references.json")).constants.hartree_kj_per_mol.value;
  const arg = (a) => (typeof a === "string" ? (cell.setBigUint64(0, BigInt(a)), cell.getFloat64(0)) : a);
  const rest = (e) => e[6] - e[3] - e[4] - e[5] + e[0] + e[1] + e[2];
  const seven = (f) => [0, 1, 2, 3, 4, 5, 6].map((k) => f(k)), PAIR = [[0, 1], [0, 2], [1, 2]];
  // what stands after each solve of a script
  const scenes = (name) => calls[name].flatMap(([call, ...a]) => {
    const said = X[call](...a.map(arg));
    if (call !== "t_solve") return [];
    if (said !== 1) throw new Error(`a scene of the script ${name} is refused, code ${X.t_why()}`);
    const energies = seven(X.t_energy);
    return [{ electrons: X.t_electrons(), orbitals: X.t_orbitals(), energies_hartree: energies,
      third_hartree: X.t_third(), mean_field_third_hartree: rest(seven(X.t_mean)),
      pairs_kj_mol: PAIR.map(([a1, b1], k) => unit * (energies[3 + k] - energies[a1] - energies[b1])),
      sweeps: X.t_sweeps(), turns: X.t_turns(), residual_hartree: X.t_resid() }];
  });
  const [ring, row3, ice, far] = scenes("waters"), rows = scenes("rows");
  for (const [call, ...a] of calls.bent) {
    if (X[call](...a.map(arg)) === 0 && call === "t_bend") throw new Error(`t_bend refuses, code ${X.t_why()}`);
  }
  const bends = [0, 1, 2].map((k) => X.t_alpha(k)), CUBE = 0.529177210903 ** 3;
  const seam = path.join(OBSERVATORY, "SEAM_RESULTS.md"), text = fs.readFileSync(seam, "utf8");
  const APART = ["2.6", "2.8", "3.0", "3.5"], exactRow = APART.map((r) =>
    Number(pick(text, new RegExp(`^\\| ${r} \\| \\w+ \\| (\\S+) \\|`, "m"), "SEAM_RESULTS.md")[0]));
  const missed = rows.map((r, i) => unit * (r.third_hartree - exactRow[i]));
  const seen = evidence("third_read.json", { reads: `engine/kernel/${TIER.third.module}`, module_sha256: sha(mod),
    calls: "the scripts waters, rows and bent of pins4t.json", ring, row: row3, ice, far,
    hydrogen_fluoride_rows: rows.map((r, i) => ({ angstrom: Number(APART[i]), third_hartree: r.third_hartree,
      exact_hartree: exactRow[i], off_kj_mol: missed[i] })), bending_bohr3: bends });
  const found = since(kernel(TIER.third.results), read(seen).day);
  checks("third", found);
  const control = own("control", "third.bits"), brief = kernel("briefs/THIRD.md");
  const kj = (x) => (unit * x).toFixed(2), sum = (r) => r.pairs_kj_mol.reduce((s, x) => s + x, 0).toFixed(2);
  const run = [file("run", seen, "make_records.mjs's reading of the module's exports"),
    file("run", mod, "the module that was read"), control];
  const BASIS = "The basis is STO-3G, declared. The energies are coupled cluster's with single and double " +
    "excitations, every electron in them, and the nuclei stand still.";

  const lean = path.join(ROOT, "lean/CIRISHolon/Third.lean");
  if (fs.existsSync(lean)) statement("third.always", { found: since(lean, read(seen).day), kind: "proof",
    about: "lean/CIRISHolon/Third.lean always_a_third, no_rule, no_rule_of_pairs",
    says: "At every number of bodies there are two worlds in which every smaller set of them holds the same energy " +
      "and the whole does not. So no rule that takes the energies of the smaller sets returns the energy of the whole.",
    when: "The bodies are named and an energy is any real number. The theorem says that the smaller sets leave the " +
      "whole open. It does not say how much three waters hold: that is a solve.",
    grounds: [file("proof", lean, "always_a_third, no_rule, pairs_are_blind and no_rule_of_pairs, with no sorry; the " +
        "axioms are propext, Classical.choice and Quot.sound"),
      cite("rests_on", "found.a9a.local_state_2.mend1.proof.third_parity",
        "the same in CIRISOntology, on three coins"),
      cite("mentions", "paper.clean.thm.2_30", "the same for three occupants of a cell of the walk")],
    wrong_if: "The Lean compiler refuses the file, or #print axioms names one past the standard three.",
    native: { id: "always_a_third", label: "CIRISHolon.Third" },
    use: { f12: ["premise", "Why no law of pairs of the cube's water closes on real water, whatever its numbers."] } });
  const bit = path.join(ROOT, "lean/CIRISHolon/SharedBit.lean"), three = path.join(ROOT, "lean/CIRISHolon/SharedThree.lean");
  const PROVED = "with no sorry; the axioms are propext, Classical.choice and Quot.sound";
  const REFUSED = "The Lean compiler refuses the file, or #print axioms names one past the standard three.";
  if (fs.existsSync(bit) && fs.existsSync(three)) {
    statement("third.counted_once", { found: since(bit, TODAY), kind: "proof",
      about: "lean/CIRISHolon/SharedBit.lean blind, remainder_shared, pairs_count, triples_count, no_order_short",
      says: "A bit that more than n places hold together is counted right by no sum over sets of up to n of them. Where " +
        "a cut leaves k places on one side and l on the other, the pairs count the one bit k·l times, and the pairs and " +
        "the triples together k·l·(4 − k − l)/2 times: right at three places, nothing at four, and of the wrong sign " +
        "past four.",
      when: "The places are named. A cut counts 1 where it parts a set and 0 where it does not, and a count is a sum " +
        "over cuts with any weights. What a set holds beyond all its smaller sets is then its own count, with the sign " +
        "of its size. The wrong sign is proved where the cut has places on both sides, and the sum over sets of up to n " +
        "where it parts one place from the rest. The theorem does not say how much of an energy is shared: that is a solve.",
      grounds: [file("proof", bit, `blind, remainder_shared, pairs_count, triples_count, past_four and no_order_short, ${PROVED}`),
        own("rests_on", "third.always", "the smaller sets leave the whole open")],
      wrong_if: REFUSED,
      native: { id: "no_order_short", label: "CIRISHolon.SharedBit" },
      use: { f12: ["premise", "Why what many waters of the cube share is counted once, on all of them, and not by pairs, " +
        "triples and larger sets."] } });
    statement("third.shared_bit", { found: since(three, TODAY), kind: "proof",
      about: "lean/CIRISHolon/SharedThree.lean even_mixture, odd_mixture, sign_at_one, allowed_iff, walk_is_fourth",
      says: "What three occupants of a cell of the walk hold beyond their pairs is one shared bit: the two states of the " +
        "paper's theorem on three occupants differ by one sign, at any one of the three. A word of the walk is allowed " +
        "exactly where its five signs hold one bit together, so its two beat signs are the parity of its three step signs.",
      when: "The states are the ones that LocalState.lean builds: the even and the odd mixture for the read on the spin " +
        "and on the walk at one place, and the two states of one label for the read on the walk at every place. The bit " +
        "is seen as a parity after the change (1, 1; 1, −1) at each place. The theorem names these states and says " +
        "nothing of how a walk comes to them, nor of water.",
      grounds: [file("proof", three, `even_mixture, odd_mixture, one_label, sign_at_one, allowed_iff and walk_is_fourth, ${PROVED}`),
        own("rests_on", "third.counted_once", "the parity that the change makes of a shared bit"),
        cite("rests_on", "paper.clean.thm.2_30", "the two states of three occupants"),
        cite("rests_on", "paper.clean.def.1_13", "the one parity of a word")],
      wrong_if: REFUSED,
      native: { id: "walk_is_fourth", label: "CIRISHolon.SharedThree" },
      use: { f12: ["background", "The walk's own case of what the cube's waters share past their pairs and triples."] } });
    statement("third.fourth", { found: since(bit, TODAY), kind: "proof",
      about: "lean/CIRISHolon/SharedBit.lean whole_of_fourth, fourth_lent, lent_once, joint, levels_once",
      says: "A whole of any number of bodies is its pairs, its triples and one word of its own, the fourth. Where the pairs " +
        "and the triples are solved, the fourth of another answer that is known on the whole can stand in, and what is " +
        "then missed is the difference of the two fourths and nothing else that the answer has wrong.",
      when: "The fourth is an energy less its law of up to three bodies: what every larger set holds, at once. Three bodies " +
        "and fewer have none. It is added once by forming the pairs and the triples on what the answer leaves of the " +
        "energy, and adding the answer of the whole one time. Where every body answers as a spring and the answers pull on " +
        "each other, one joint answer gives the whole with no sum over sets, and the answers' own levels added up hold " +
        "twice what two of them share. The theorem does not say how large a fourth is, nor how good a lent one is.",
      grounds: [file("proof", bit, `whole_of_fourth, fourth_eq, fourth_none, fourth_lent, lent_once, joint and levels_once, ${PROVED}`),
        own("rests_on", "third.counted_once", "why larger and larger sets do not close it")],
      wrong_if: REFUSED,
      native: { id: "fourth_lent", label: "CIRISHolon.SharedBit" },
      use: { f12: ["premise", "How the law of the cube's water takes what its waters hold past three at a time: by one " +
        "answer of all of them, added once."] } });
  }
  const joint = path.join(ROOT, "lean/CIRISHolon/JointArms.lean");
  if (fs.existsSync(joint)) {
    statement("third.joint_answer", { found: since(joint, TODAY), kind: "proof",
      about: "lean/CIRISHolon/JointArms.lean one_answer, passes_close, rest_close, binds_more, binds_more_rest",
      says: "Where answers of size 1 of all the bodies together add to a pull at most c times its own spring, with c under " +
        "1, there is exactly one joint answer, in which every spring times its answer is the whole pull. From any start " +
        "the n-th pass stands within cⁿ·D/(1 − c) of it, and no answers have a lower energy.",
      when: "Every answer stands on a linear spring and adds to the pull on the others. A pass takes every answer anew from " +
        "the answers before it, and D is the most that the first pass changes an answer by. An answer beside others at " +
        "rest misses the joint one by at most c/(1 − c) times the largest such answer. The lowest energy is proved where " +
        "two answers add alike to each other's pull. The theorem does not say how large c is between waters, nor that ice " +
        "and the liquid lie on one line: that is for solves to say, and no theorem.",
      grounds: [file("proof", joint, `one_answer, passes_close, rest_close, binds_more and binds_more_rest, ${PROVED}`),
        own("rests_on", "third.fourth", "SharedBit.joint, which gives the joint answer's energy"),
        own("rests_on", "third.counted_once", "why one answer of all the bodies stands in the place of a sum over sets")],
      wrong_if: REFUSED,
      native: { id: "one_answer", label: "CIRISHolon.JointArms" },
      use: { f12: ["premise", "How the waters of the cube answer each other all at once: by one joint answer that passes " +
        "reach, with no sum over sets."] } });
    statement("third.carried", { found: since(joint, TODAY), kind: "proof",
      about: "lean/CIRISHolon/JointArms.lean carried, carried_misses",
      says: "A line on every body's words is the same line on the pairs and the triples: each set's word is counted once, " +
        "and there is no new sum. What the law of pairs and triples misses of the whole is the sum of the bodies' own " +
        "misses, no more and no less.",
      when: "A body's words are its own parts of the words of the pairs and the triples it stands in. The whole is the sum " +
        "of the bodies' own joint parts, and a body's miss is its part less its line. Where no body's miss is larger than " +
        "r, the law misses the whole by at most r a body. The sums hold for any words, and the joint answer they are made " +
        "for is the one of linear springs. The theorem does not say that ice and the liquid lie on one line: that is for " +
        "solves to say, and no theorem.",
      grounds: [file("proof", joint, `carried and carried_misses, ${PROVED}`),
        own("rests_on", "third.fourth", "what a law of pairs and triples leaves to one answer of the whole"),
        own("mentions", "third.joint_answer", "the answer whose parts the line stands for")],
      wrong_if: REFUSED,
      native: { id: "carried", label: "CIRISHolon.JointArms" },
      use: { f12: ["premise", "What it takes for the cube's law of pairs and triples to hold the joint answer of its " +
        "waters: one line on the words it already has."] } });
  }
  statement("third.waters", { found, about: "three waters, solved at once in the kernel",
    says: `The kernel solves three waters at once. Among three neighbours of ice the three pairs add to ${sum(ice)} ` +
      `kJ/mol, and the three together add ${kj(ice.third_hartree)} more that is in none of the pairs.`,
    when: `${BASIS} The oxygens of ice stand 2.79 Å apart along a bond. In a row, where the first water gives to the ` +
      `second and the second to the third, 2.9 Å apart, the pairs add to ${sum(row3)} and the third adds ` +
      `${kj(row3.third_hartree)}. In a flat ring at 2.9 Å, which is not bound, the pairs add to ${sum(ring)} and the ` +
      `third adds ${kj(ring.third_hartree)}.`,
    grounds: [...run, own("rests_on", "third.always", "no reading of the pairs gives it"),
      own("mentions", "pair.bond", "one pair, solved exactly")],
    wrong_if: "Another solve of the same electrons by the same method in the same basis reads another third past the " +
      "rounding.",
    numbers: [num("the third of three of ice", kj(ice.third_hartree), "kJ/mol"),
      num("the three pairs of ice", sum(ice), "kJ/mol"), num("the third of a row", kj(row3.third_hartree), "kJ/mol"),
      num("the three pairs of the row", sum(row3), "kJ/mol"), num("the third of a ring", kj(ring.third_hartree), "kJ/mol"),
      num("the three pairs of the ring", sum(ring), "kJ/mol"),
      num("the third of ice by the mean field", kj(ice.mean_field_third_hartree), "kJ/mol"),
      num("electrons", ice.electrons, "electrons"), num("orbitals", ice.orbitals, "orbitals"),
      num("turns of the amplitudes, seven energies", ice.turns, "turns"),
      num("residual at the end", plain(ice.residual_hartree), "of 1")],
    native: { id: "THIRD.md, section 1", label: "the demo" },
    use: { f12: ["premise", "The part of water's energy that no law of pairs has, as a remainder of the tier below, " +
      "solved by the kernel."] } });
  link("pair.third_owed", "led_to", "third.waters", "The question asked how much a third water changes what two hold, " +
    "and the kernel now solves three.", "third");
  const worst = Math.max(...missed.map(Math.abs));
  statement("third.exact", { found, about: "the third of four rows of hydrogen fluoride, beside the exact one",
    says: `On four rows of three hydrogen fluorides the kernel's third stands within ${worst.toFixed(3)} kJ/mol of ` +
      `the exact one on record, which is ${kj(exactRow[0])} kJ/mol in the nearest row.`,
    when: `${BASIS} The rows stand ${list(APART)} Å from one to the next. The exact thirds are the engine's record, ` +
      "every arrangement of the electrons in the same basis. Three waters are past an exact solve.",
    grounds: [...run, file("source", seam, "the engine's exact solve of the rows")],
    wrong_if: "The four rows, solved again on these bytes, read a third further from the record than here.",
    numbers: [num("largest miss", worst.toFixed(3), "kJ/mol"),
      ...missed.map((x, i) => num(`miss at ${APART[i]} Å`, x.toFixed(3), "kJ/mol"))],
    native: { id: "THIRD.md, T2", label: "the exact third" },
    use: { f12: ["premise", "How near the method behind the water's third stands to the exact answer, where one " +
      "exists."] } });
  statement("third.bends", { found, about: "one water in a field, solved in the kernel",
    says: `A water bends to a field by ${(bends[0] * CUBE).toFixed(3)} Å³ across its arms, ` +
      `${(bends[1] * CUBE).toFixed(4)} out of its plane and ${(bends[2] * CUBE).toFixed(3)} along its bisector. Far ` +
      `waters hold their third by this bending.`,
    when: `${BASIS} The field is 1/128 of an atomic unit, each way along each axis. The basis holds a part of a real ` +
      "water's bending, and a wider one is owed.",
    grounds: [...run, own("rests_on", "exact.electrons", "one water's own electrons")],
    wrong_if: "t_bend on these bytes reads another bending.",
    numbers: ["across the arms", "out of the plane", "along the bisector"].map((n, k) =>
      num(n, bends[k].toFixed(4), "cubic bohr")),
    native: { id: "THIRD.md, FT2", label: "one water's bending" },
    use: { f12: ["premise", "The far part of what a third water adds, handed up to the law and formed from no " +
      "triple."] } });
  statement("third.fourth_owed", { found, kind: "question", about: "four waters at once",
    says: "How much do four waters hold together that no three of them hold? The kernel solves three molecules at " +
      "once and no more.",
    when: "Asked in the declared basis. No energies of ones, pairs and threes settle it, by the theorem of the third.",
    grounds: [own("rests_on", "third.waters", "what three hold"), own("mentions", "third.always", "the count has no last"),
      file("source", brief, "what the third leaves out")].filter(Boolean),
    wrong_if: "A record holds the kernel's energy of four waters less those of their threes, pairs and ones.",
    decided_by: "The kernel's energy of four waters less their threes and pairs and ones, at places a walk of the " +
      "liquid visits.",
    native: { id: "THIRD.md, section 6", label: "what is not claimed" },
    use: { f12: ["limit", "The cube's water has its molecules act three at a time, and this is what that leaves " +
      "out."] } });
  if (fs.existsSync(bit)) link("third.fourth_owed", "led_to", "third.fourth", "The question asked what four waters hold past " +
    "three. The theorem says how that is added once, whatever its size, and leaves the size to a solve.");
  link("third.waters", "led_to", "third.fourth_owed", "Three are solved, and a liquid has more.");

  const clock = standing("third_time.json", OPT.time, { module_sha256: sha(mod) }, () => {
    const until = calls.waters.findIndex(([c]) => c === "t_solve");
    for (const [call, ...a] of calls.waters.slice(0, until)) X[call](...a.map(arg));
    return { solve: timed(() => X.t_solve(), 9, 1), ...machine() };
  });
  const c = read(clock), sec = (v) => (v / 1000).toFixed(3);
  statement("third.time", { found: since(clock, c.day), what: "instrument", about: `${TIER.third.module}, three waters`,
    says: `The kernel solves three waters, their three pairs and each alone in ${sec(c.solve.median_ms)} s on one ` +
      "thread.",
    when: `${onMachine(c)} The time is the median of ${c.solve.rounds} solves of the ring, all seven energies each ` +
      "time. It is this machine's on that day and holds for no other.",
    grounds: [file("run", clock, "the timing"), file("run", mod, "the module that was timed"), control],
    wrong_if: "The same solves on this machine and these bytes, with no other work running, read a median over the " +
      "highest here.",
    numbers: [num("three waters, median", sec(c.solve.median_ms), "s"),
      num("three waters, highest", sec(c.solve.highest_ms), "s")],
    native: { id: "FT1", label: "cost" },
    use: { f12: ["background", "What three waters cost the kernel, which sizes the map of triples its law is read " +
      "from."] } });
}

// ================================================================ what a third water adds, in the law of the step: kernel_s5z.wasm
// The rounds, the slab, the ice, the drift and the cost are grow5z.mjs's logs in s5z_runs/out.
function trio(mod) {
  const log = (f) => kernel(`s5z_runs/out/${f}.txt`), text = (f) => flat(log(f));
  const whose = TIER.trio.results, told = results("trio"), found = since(kernel(whose), TODAY);
  checks("trio", found);
  const ran = (f, what) => file("run", log(f), what), by = file("run", kernel("grow5z.mjs"), "the program that ran it");
  const run = [by, file("run", mod, "the module that ran"), own("control", "trio.bits")];
  const BASIS = "The thirds are solved by coupled cluster with singles and doubles in the minimal space STO-3G, which is " +
    "declared, and each molecule is rigid. No fourth water is in the law.";

  const r3 = text("round3"), [n, all, rate, ridge, there, apart] = pick(r3, new RegExp("the fit before: (\\d+) triples of " +
    "([\\d.]+) kJ/mol rms; rate ([\\d.]+) a bohr, ridge ([\\d.]+); the error ([\\d.]+) kJ/mol at the triples, ([\\d.]+) on"), "round3.txt");
  statement("trio.fit", { found, about: "what a third water adds to its pairs, as the kernel's own law of the step",
    says: `One call of the kernel forms what a third water adds from ${n} triples that the kernel solved itself: 57 ` +
      `numbers. A triple left out of the fit is read within ${apart} kJ/mol.`,
    when: `${BASIS} The error is a root mean square over triples whose thirds are ${all} kJ/mol. The kinds of number, ` +
      `their cuts and the grid of the two scales are declared. How far one water bends in a field is a solve too, and is ` +
      `not fitted.`,
    grounds: [ran("round3", "the fit's line"), ...run, own("rests_on", "third.waters", "the solve of three waters"),
      own("rests_on", "grown.fit", "the law of pairs that it is added to")],
    wrong_if: "z_fit, run again on these bytes, or a second arithmetic on the same triples, reads another error on the " +
      "triples left out.",
    numbers: [num("error of a triple left out", apart, "kJ/mol"), num("error at the triples", there, "kJ/mol"),
      num("the thirds themselves, root mean square", all, "kJ/mol"), num("triples", n, "triples"),
      num("numbers formed", 57, "numbers"), num("the term's rate", rate, "one over bohr"), num("the ridge", ridge, "of 1")],
    native: { id: "THIRD.md, B4 to B6", label: "the term and its fit" },
    use: { f12: ["premise", "The cube's water has what no pair of molecules can show, as a remainder of the tier below."] } });

  const [seen, carry, off, mean, worst] = pick(r3, new RegExp("the term reads (\\d+) triples of ([\\d.]+) kJ/mol rms; the " +
    "term within ([\\d.]+), (-?[\\d.]+) in the mean, the largest miss ([\\d.]+)"), "round3.txt"), BAR = 0.61;
  statement("trio.unseen", { found, about: "the law of the third water on triples that its own walk visits",
    says: `The law misses what the third water adds to ${seen} triples of its own walk by ${off} kJ/mol. They carry ` +
      `${Number(carry).toFixed(1)}, so the miss is one part in ${Math.round(carry / off)} of it.` +
      (off > BAR ? ` The bar set before the run was ${BAR}, and it is not met.` : ""),
    when: `${BASIS} Both are root mean squares, and the bar is a quarter of kT at 293 K. No fit had seen the triples. Half ` +
      `of them have both arms under 3.0 Å, so the miss is no average over a liquid's triples. It is the third of three ` +
      `rounds; the first two read ${["round1", "round2"].map((f) => pick(text(f), /FZ3: before it saw them the term reads \d+ triples of [\d.]+ kJ\/mol rms; the term within ([\d.]+)/, f)[0]).join(" and ")}.`,
    grounds: [ran("round3", "the round's log"), ran("round1", "the first round's"), ran("round2", "the second's"), ...run,
      own("rests_on", "trio.fit")],
    wrong_if: "grow5z.mjs --round, run again on these bytes, reads another miss, or a fit on more triples meets the bar.",
    numbers: [num("the miss, root mean square", off, "kJ/mol"), num("the miss, mean", mean, "kJ/mol"),
      num("the largest miss", worst, "kJ/mol"), num("the thirds of these triples", carry, "kJ/mol"),
      num("the bar", BAR, "kJ/mol"), num("triples", seen, "triples")],
    native: { id: "THIRD.md, FZ3", label: "a new walk" },
    use: { f12: ["premise", "How near the third in the cube's water stands to its solve, where the water goes."] } });

  const [fell] = pick(text("fall"), /the walk falls at ([\d.]+) ps/, "fall.txt");
  const [before] = pick(text("fall"), /the fit before: (\d+) triples/, "fall.txt");
  statement("trio.hole", { found, about: "a law of three waters formed on triples that walks of pairs visit",
    says: `Formed on ${before} triples that walks under pairs alone visit, the law has a hole: 600 molecules fall into it ` +
      `in ${fell} ps at 500 K. Sixty triples solved from the last frame before the fall close it.`,
    when: `${BASIS} Walks under pairs alone bring no three waters close together, so nothing held the numbers there. The ` +
      `triples are the ones of most doubt in each twenty drawn. After them no walk of the law has fallen.`,
    grounds: [ran("fall", "the walk that falls"), ran("round1", "the first that stands"), ...run, own("rests_on", "trio.fit")],
    wrong_if: "A walk of the law as it stands falls, or one on the first triples alone does not.",
    numbers: [num("the fall", fell, "ps"), num("triples before it", before, "triples"), num("triples that close it", 60, "triples")],
    native: { id: "THIRD.md, B9", label: "the loop" },
    use: { f12: ["premise", "Why the law of the cube's water is grown where its own walk goes."] } });

  const [no, , worstSum] = pick(told, /over (\d+) waters the pass is the sum over every triple within ([\d.]+)e-(\d+) kJ\/mol a molecule/, whose);
  const [small] = pick(told, /the pass is the sum over every triple within ([\d.]+e-\d+) kJ\/mol/, whose);
  const lean = path.join(ROOT, "lean/CIRISHolon/Bodies.lean");
  if (worstSum && fs.existsSync(lean)) statement("trio.sums", { found, kind: "proof",
    about: "lean/CIRISHolon/Bodies.lean bend_two, bend_three, bend_sums",
    says: "What every two neighbours do together to a body that answers in proportion is one constant times the square of " +
      "the neighbours' sum less the sum of their squares. So a step forms the sum over every triple of waters from sums " +
      "over pairs.",
    when: `The theorem has one answer along one direction, and the law's form in 18 numbers is a sum of such terms. In the ` +
      `kernel the pass over ${no} waters is the plain sum over every triple within ${plain(Number(small))} kJ/mol a ` +
      `molecule. The theorem says nothing of how well the form holds the solved thirds.`,
    grounds: [file("proof", lean, "bend_two, bend_three and bend_sums, with no sorry; the axioms are propext, " +
        "Classical.choice and Quot.sound"), file("run", kernel(whose), "the gate's reading of the sum"),
      own("mentions", "third.bends", "the bending of one water, solved")],
    wrong_if: "The Lean compiler refuses the file, or gate5z.mjs reads the pass off the sum over every triple.",
    native: { id: "bend_sums", label: "CIRISHolon.Bodies" },
    use: { f12: ["premise", "Why the cube's water can hold the third at the cost of its pairs."] } });

  if (!fs.existsSync(log("slab"))) left.push("trio.liquid (engine/kernel/s5z_runs/out/slab.txt is absent)");
  else {
    const s = text("slab"), [rho3, rho4] = pick(s, /the middle half holds ([\d.]+) g\/cm3 under law 3 and ([\d.]+) under law 4/, "slab.txt");
    const [count, , ps, held] = pick(s, /two slabs side by side: (\d+) molecules, (\d+) ps at 500 K, then (\d+) ps at (\d+) K/, "slab.txt");
    const row = (k) => fs.readFileSync(log("slab"), "utf8").split("\n").filter((l) => new RegExp(`^ +${k} +\\d`).test(l)).at(-1)
      .trim().split(/ +/).map(Number);
    const [a, b] = [row(3), row(4)], more = Number((0.05 * rho4).toFixed(3));
    const tail = fs.readFileSync(log("slab"), "utf8").split("\n").filter((l) => /^ +4 +\d/.test(l)).slice(-5)
      .map((l) => Number(l.trim().split(/ +/)[2])), [lo, hi] = [Math.min(...tail), Math.max(...tail)];
    statement("trio.liquid", { found, about: "a slab of the kernel's own water at 300 K, with the third water in its law",
      says: `At ${held} K the third water holds the kernel's liquid together. After ${ps} ps the middle half of a slab of ` +
        `${big(Number(count))} molecules holds ${rho4} g/cm³, and ${rho3} under the law of pairs alone.`,
      when: `${BASIS} The two slabs start alike, are held at 500 K for 4 ps and have two free sides, so nothing presses on ` +
        `them. The last five means of 10 ps under the third lie from ${lo} to ${hi} g/cm³. The third holds ` +
        `${(-b[4]).toFixed(1)} of the ${(-b[5]).toFixed(1)} kJ/mol a molecule. It is one run a law, and no balance with a ` +
        `steam is claimed.`,
      grounds: [ran("slab", "the two slabs"), ...run, own("rests_on", "trio.fit"),
        own("mentions", "grown.thins", "the slab under pairs alone that thinned")],
      wrong_if: `The same runs on these bytes read otherwise, or a longer one reads the slab under the third thinner by ` +
        `more than ${more} g/cm³.`,
      numbers: [num("middle half, with the third", rho4, "g/cm³"), num("middle half, pairs alone", rho3, "g/cm³"),
        num("energy with the third", b[5].toFixed(2), "kJ/mol a molecule"), num("of it the third's", b[4].toFixed(2), "kJ/mol a molecule"),
        num("energy, pairs alone", a[5].toFixed(2), "kJ/mol a molecule"), num("molecules", count, "molecules")],
      native: { id: "THIRD.md, FZ4", label: "the slab" },
      use: { f12: ["premise", "The cube's water stands as a pool at 300 K on the kernel's own law, where pairs alone boil away."] } });
    link("grown.thins", "led_to", "trio.liquid", "Pairs alone thin at 300 K, and what they leave out holds the slab.", "trio");
  }

  const ice = text("ice"), [e, side, rho] = pick(ice, /FZ5: the least is (-[\d.]+) kJ\/mol a molecule at the side ([\d.]+) angstrom, ([\d.]+) g\/cm3/, "ice.txt");
  const [keeps, longPs] = pick(ice, /it (?:stands|does not stand): ([\d.]+) after ([\d.]+) ps/, "ice.txt");
  const [warm, kelvin] = pick(ice, new RegExp(`${longPs} ps: (-[\\d.]+) kJ/mol a molecule, [\\d.]+ of the middle half within 1 ` +
    "angstrom of its places as laid, [\\d.]+ g/cm3, (\\d+) K"), "ice.txt");
  statement("trio.ice", { found, about: "ice of the kernel's own water with the third water in its law",
    says: `With the third water in the law the kernel's ice is bound by ${(-e).toFixed(1)} kJ/mol a molecule at rest, at ` +
      `${rho} g/cm³. At 240 K a column of it keeps ${keeps >= 0.995 ? "every place" : `${Math.round(100 * keeps)} in 100 places`} ` +
      `of its middle half through ${longPs} ps.`,
    when: `${BASIS} The lattice is the bench's, its side ${side} Å at the least, and the energy is that of the inside of a ` +
      `column at 1 K. The column that is held at 240 K has 600 molecules and two free ends. The minimal space binds a ` +
      `third too strongly and bends a molecule too little, and this ice is that space's.`,
    grounds: [ran("ice", "the sides and the column"), ...run, own("rests_on", "trio.fit"),
      own("mentions", "grown.ice_at_rest", "the same lattice under pairs alone")],
    wrong_if: "grow5z.mjs --ice, run again on these bytes, reads another least or a column that loses its places.",
    numbers: [num("energy at rest", e, "kJ/mol a molecule"), num("density at rest", rho, "g/cm³"), num("side at the least", side, "Å"),
      num("energy near 240 K", warm, "kJ/mol a molecule"), num("temperature read", kelvin, "K"), num("places kept", keeps, "of 1")],
    native: { id: "THIRD.md, FZ5", label: "the ice" },
    use: { f12: ["premise", "The ice that the cube's water would freeze to, on the kernel's own law."] } });

  if (!fs.existsSync(log("drift"))) left.push("trio.step (engine/kernel/s5z_runs/out/drift.txt is absent)");
  else {
    const d = text("drift"), arm = (k) => pick(d, new RegExp(`law ${k}, a step of 2.500 fs: (\\S+) \\+- (\\S+) kJ/mol a molecule a ps`), "drift.txt").map(Number);
    const [free, walks] = pick(d, /then (\d+) ps free, (\d+) walks a law/, "drift.txt"), [ours, tip] = [arm(4), arm(0)];
    const held = Math.abs(ours[0]) <= Math.max(Math.abs(tip[0]), tip[1]), KT = 2.494, grown100 = 100 * ours[0];
    const more = text("drift_more"), after = (step) => pick(more, new RegExp(`at ${step} fs, after [^:]*: (\\S+) \\+- (\\S+)`), "drift_more.txt").map(Number);
    const [calm, half] = [after("2.5"), after("1.25")];
    statement("trio.step", { found, about: "the step in time of the law with the third water",
      says: `At a step of 2.5 fs the energy of the kernel's water under the third moves by ${ours[0].toExponential(1)} ± ` +
        `${ours[1].toExponential(1)} kJ/mol a molecule a picosecond. In 100 ps that is ${(100 * Math.abs(grown100) / KT).toFixed(1)}% ` +
        `of kT at 300 K.` + (held ? "" : " The bar was TIP3P's own reading, and it is not met."),
      when: `The slope is the mean of ${word(Number(walks))} walks and its error is from their spread. A walk is ${free} ps ` +
        `free of any bath, 600 molecules after 5 ps or more at 300 K. TIP3P's walks, read alike, move by ` +
        `${tip[0].toExponential(1)} ± ${tip[1].toExponential(1)}. The slab still gathers in these walks: four more after ` +
        `40 ps or longer at 300 K read ${calm[0].toExponential(1)} ± ${calm[1].toExponential(1)}, and four at half the step ` +
        `${half[0].toExponential(1)} ± ${half[1].toExponential(1)}.`,
      grounds: [ran("drift", "the slopes"), ran("drift_more", "the settled walks and those at half the step"), ...run,
        own("mentions", "grown.step", "the step of the law of pairs")],
      wrong_if: "grow5z.mjs --drift on these bytes, over more walks, reads another slope past its error.",
      numbers: [num("the climb at 2.5 fs", ours[0], "kJ/mol a molecule a ps"), num("its error", ours[1], "kJ/mol a molecule a ps"),
        num("TIP3P's climb beside it", tip[0], "kJ/mol a molecule a ps"), num("TIP3P's error", tip[1], "kJ/mol a molecule a ps"),
        num("the climb of settled walks", calm[0], "kJ/mol a molecule a ps"), num("its error, settled", calm[1], "kJ/mol a molecule a ps"),
        num("the climb at half the step", half[0], "kJ/mol a molecule a ps"), num("its error, half the step", half[1], "kJ/mol a molecule a ps"),
        num("walks a law", walks, "walks"), num("a walk", free, "ps")],
      native: { id: "THIRD.md, FZ2", label: "drift" },
      use: { f12: ["premise", "The step in time that the cube's water takes with the third in it."] } });
  }
  if (!fs.existsSync(log("step"))) left.push("trio.cost (engine/kernel/s5z_runs/out/step.txt is absent)");
  else {
    const c = text("step"), [ms4, own3, pairs] = pick(c, /under law 4 ([\d.]+) ms, ([\d.]+) of them the third water's over (\d+) pairs/, "step.txt");
    const [ratio, ms3] = pick(c, /([\d.]+) of law 3's ([\d.]+) ms/, "step.txt"), [fitMs] = pick(c, /z_fit ([\d.]+) ms/, "step.txt");
    statement("trio.cost", { found, what: "instrument", about: "a step of the kernel's own water with the third in its law",
      says: `The kernel steps 1,200 molecules with the third water in their law in ${ms4} ms on one thread, ${ratio} times ` +
        `the time under pairs alone. It forms the third's part of the law from ${n} triples in ${Number(fitMs).toFixed(0)} ms.`,
      when: "The medians of five processes, in seconds of processor, on one machine: a column of ice held at 1 K.",
      grounds: [ran("step", "the medians"), file("run", kernel("step_time5z.mjs"), "what times them"),
        file("run", mod, "the module that was timed"), own("control", "trio.bits"), own("rests_on", "trio.sums", "why it costs as pairs do")],
      wrong_if: "step_time5z.mjs, run again on this machine with no other work running, reads longer medians.",
      numbers: [num("a step with the third", ms4, "ms"), num("of it the third's", own3, "ms"), num("a step under pairs alone", ms3, "ms"),
        num("the fit", fitMs, "ms"), num("pairs that the third reads", pairs, "pairs")],
      native: { id: "THIRD.md, FZ1", label: "cost" },
      use: { f12: ["background", "What the third costs a step of the cube's water."] } });
  }

  const trial = kernel("cube_trials/deltas.json"), ledger = kernel("DELTAS.md");
  if (!fs.existsSync(trial) || !fs.existsSync(ledger)) left.push("trio.cube (engine/kernel/cube_trials/deltas.json is absent)");
  else {
    const T = read(trial), pool = T.scenes.oneatm, end = (k) => pool[k].at(-1), of = (w) => T.properties.find((p) => p.what === w);
    const share = (x) => Number((100 * x).toFixed(1)), [mine, pairsOnly] = [share(end("with_third").left), share(end("pairs_only").left)];
    const boil = of("liquid boils at 1 atm"), dense = of("density of the liquid, 300 K and 1 atm");
    const first = (s) => Number(pick(s.replace(/,/g, ""), /(-?[\d.]+)/, "deltas.json")[0]);
    statement("trio.cube", { found, about: "the cube on a sheet of the kernel's own water with the third in its law",
      says: `On a sheet laid from walks of this law the cube's pool at 300 K and one atmosphere stands: ${mine}% of it is ` +
        `there after ${Math.round(end("with_third").t)} s. On a sheet of pairs alone ${pairsOnly}% is left. The pool boils at ` +
        `${first(boil.with_third)} K, and real water at ${first(boil.real)} K.`,
      when: "It is a trial. The sheet is one function through 31 short walks, the walks' law is formed from the first 360 " +
        "triples, and the conductivities are stand-ins. The law's ice is left out: with it the pool is laid as ice and stays " +
        `ice. The liquid is ${big(first(dense.with_third))} kg/m³ and real water ${first(dense.real)}.`,
      grounds: [file("run", trial, "the readings and the scenes"), file("run", ledger, "every difference beside real water"),
        file("run", kernel("kernel_s5f.wasm"), "the engine of the cube"), own("rests_on", "trio.fit"),
        own("mentions", "sheet.known", "the program that lays the next sheet")],
      wrong_if: "The cube on a certified sheet of this law boils away or freezes at 300 K and one atmosphere.",
      numbers: [num("of the pool, with the third", mine, "%"), num("of the pool, pairs alone", pairsOnly, "%"),
        num("the liquid boils, with the third", first(boil.with_third), "K"), num("real water boils", first(boil.real), "K"),
        num("the liquid's density, with the third", first(dense.with_third), "kg/m³"), num("real water's", first(dense.real), "kg/m³")],
      native: { id: "DELTAS.md, parts 2 and 3", label: "the ledger" },
      use: { f12: ["premise", "The first cube that stands on the kernel's own water, and its differences from real water."] } });
  }

  statement("trio.row_owed", { found, kind: "question", about: "the constants of the kernel's own water with the third in its law",
    says: "Where do the ice, the liquid and the steam of this law stand with each other, and how far does a wider space of " +
      "the electrons move them?",
    when: "The law's ice is bound more strongly than its liquid by far, and a third solved in the minimal space is too " +
      "strong for close waters. The page's cube keeps published water until the row is read.",
    grounds: [own("rests_on", "trio.ice", "the ice"), fs.existsSync(log("slab")) && own("rests_on", "trio.liquid", "the liquid"),
      own("mentions", "sheet.runs_owed", "the sheet that waits for the same law"), file("source", kernel("briefs/THIRD.md"), "what is owed upward")]
      .filter(Boolean),
    wrong_if: "A record holds the row of the kernel's own water with the third and a wider space in its law.",
    decided_by: "The pairs and the thirds solved in the wider space, one law formed from them by the same calls, and its row " +
      "and its sheet read by the programs that stand.",
    native: { id: "THIRD.md, section 1", label: "what it hands up" },
    use: { f12: ["limit", "Until then the cube's numbers from this law are a trial's."] } });
  link("third.waters", "led_to", "trio.fit", "Three waters solved at once give what a third adds, and one call makes it a law " +
    "of the step.", "trio");
}

// ================================================================ a clock for each part of the force: kernel_s5o.wasm
// The third looks and the clocks are looks5o.json's, which look5o.mjs writes; the other numbers S5O_RESULTS.md's.
function looks(mod) {
  const whose = TIER.looks.results, told = results("looks"), found = since(kernel(whose), TODAY);
  checks("looks", found);
  const table = kernel("looks5o.json"), of = Object.fromEntries(read(table).laws.map((l) => [l.law, l]));
  const host = file("run", kernel("look5o.mjs"), "the program that reads them"), control = own("control", "looks.bits");
  const res = file("run", kernel(whose), "the record of the walks and of the times"), wasm = file("run", mod, "the module that ran");
  const seen = file("run", table, "the third looks and the clocks, a line a law"), run = [seen, host, wasm, control];
  const each = (l) => l.pick.beat_fs / l.pick.m, two = (x) => Number(x.toFixed(2)), [four, three, tip] = [of[4], of[3], of[0]];
  const loss = (l, part, fs_) => l[part][l.third_look_fs.indexOf(fs_)];

  const lean = path.join(ROOT, "lean/CIRISHolon/Looks.lean");
  if (fs.existsSync(lean)) statement("looks.third", { found: since(lean, TODAY), kind: "proof",
    about: "lean/CIRISHolon/Looks.lean dropped, no_rule_of_two, by_parts",
    says: "A step twice as long loses exactly what the middle one of three looks adds: half a step times the first look, " +
      "less twice the middle one, and the last. No rule from the two outer looks gives it, and each part of a force has its own.",
    when: "The step takes the straight line between two looks for what lies between them. The theorem does not say how large " +
      "the third look is, nor at which step a walk begins to heat. Those are read on the walk.",
    grounds: [file("proof", lean, "dropped, two_are_blind, no_rule_of_two, by_parts and beat_turns_back, with no sorry; the axioms " +
        "are propext, Classical.choice and Quot.sound"),
      own("mentions", "third.always", "the same count, of three bodies"),
      cite("mentions", "found.a9a.local_state_2.mend1.proof.third_parity", "the third in CIRISOntology, on three coins")],
    wrong_if: "The Lean compiler refuses the file, or #print axioms names one past the standard three.",
    native: { id: "dropped", label: "CIRISHolon.Looks" },
    use: { f12: ["premise", "Why the clock of the cube's water is read from three looks and not typed."] } });

  statement("looks.clocks", { found, about: "how long each part of the force between the kernel's waters can wait",
    says: `The kernel reads from its own walk how long each part of its water's force can wait. With the third water in the law ` +
      `the far pairs push every ${four.pick.beat_fs} fs, and the near pairs and the third water every ${two(each(four))} fs.`,
    when: `${big(four.molecules)} molecules near 300 K, ${big(four.looks)} looks at ${four.look_fs} fs. The near pairs stand within ` +
      `4.5 to 5.5 Å. A part's third look says what a longer step loses, and a clock is the longest that keeps it under two ` +
      `bars, a sixth and a sixteenth of kT over the root of the molecules' number. The bars were read on walks. Under pairs ` +
      `alone the clocks are ${three.pick.beat_fs} and ${two(each(three))} fs.`,
    grounds: [...run, own("rests_on", "looks.third", "what three looks say"), own("rests_on", "trio.fit", "the law that walks")],
    wrong_if: "look5o.mjs, run again on these bytes, sets other clocks, or a walk at these heats by more than the gate's bar.",
    numbers: [num("the far pairs' clock", four.pick.beat_fs, "fs"), num("the near pairs' and the third's", two(each(four)), "fs"),
      num("the near pairs' third look at 5 fs", loss(four, "near", 5), "J/mol a molecule"),
      num("the far pairs' at 5 fs", loss(four, "far", 5), "J/mol a molecule"),
      num("the third water's at 5 fs", loss(four, "third", 5), "J/mol a molecule"),
      num("kT over the root of the number", four.e, "J/mol a molecule")],
    native: { id: "LOOKS.md, B5 and B6", label: "the looks and the pick" },
    use: { f12: ["premise", "The step in time of the cube's water is read from the walk itself, a part of the force at a time."] } });

  const minus = (s) => s.replaceAll("−", "-"), rowOf = (law) => pick(minus(told),
    new RegExp(`\\| ${law} \\| \\d+ fs in [^|]+ \\| [^|]+ \\| [^|]+ \\| \\**(-?[\\d.]+)\\** \\| ([\\d.]+) \\| ([\\d.]+) \\|`), whose).map(Number);
  const [slope4, noise4] = rowOf(4), [slope3] = rowOf(3), [slope0] = rowOf(0), BAR = 8;
  const [walks, off, forks, near] = pick(minus(told),
    /\| FO4 [^|]*\|[^|]*\|[^|]*\| walks: (-?[\d.]+) ± ([\d.]+), \*\*not settled\*\*; forks: (-?[\d.]+) ± ([\d.]+) \|/, whose);
  statement("looks.level", { found, about: "the kernel's own water walked at the clocks that it reads",
    says: `Left free for 20 ps at the clocks that it read, the kernel's water with the third in its law gains ${slope4} J/mol a ` +
      `molecule a picosecond. ` + (Math.abs(slope4) < BAR ? `The gate's bar is ${BAR}.` : `The gate's bar is ${BAR}, and it is not met.`),
    when: `600 molecules at 300 K after a warming under a bath. A bath takes the gain out. The energy is read with its potential ` +
      `and its motion at one look, and its noise is ${noise4} J/mol a molecule. Under pairs alone the gain is ${slope3}.` +
      ` In a bath, twelve forks of one walk put the liquid's potential at the clocks ${forks} ± ${near} kJ/mol a molecule off ` +
      `its own at 2.5 fs, over 2 ps each. Three pairs of walks of 40 ps, while the slab still gathers, read ${walks} ± ${off}, which settles nothing.`,
    grounds: [res, ...run, own("rests_on", "looks.clocks"), own("mentions", "trio.step", "the same law at 2.5 fs, on the older reading of its energy")],
    wrong_if: "look5o.mjs --law 4 --ps 20, run again on these bytes, reads a gain over the bar.",
    numbers: [num("the gain with the third", slope4, "J/mol a molecule a ps"), num("the gain, pairs alone", slope3, "J/mol a molecule a ps"),
      num("the noise with the third", noise4, "J/mol a molecule"), num("the bar", BAR, "J/mol a molecule a ps"),
      num("the liquid's potential off its own at 2.5 fs, by forks", forks, "kJ/mol a molecule"), num("the same by three pairs of walks", walks, "kJ/mol a molecule")],
    native: { id: "LOOKS.md, O5 and FO4", label: "it stands level" },
    use: { f12: ["premise", "The cube's water keeps its energy at the longer clocks."] } });
  const heat = (law) => pick(minus(told), new RegExp(`\\| ${law} \\| 5 fs \\| ([\\d.]+), ([\\d.]+) K \\| ([\\d.]+), ([\\d.]+) K \\| ([\\d.]+) ± ([\\d.]+), ([\\d.]+) ± ([\\d.]+) K \\|`), whose).map(Number);
  const [bo, bt, lo, lt, to, , tt] = heat(4), [at25, atPick] = pick(told, /holds this water at ([\d.]+) K at 2\.5 fs, and at ([\d.]+) K at the pick/, whose);
  const apart = (x, y) => Math.abs(x - y).toFixed(1);
  statement("looks.heat", { found, about: "the temperature that the kernel's own water stands at while a bath holds it",
    says: `A step of finite length holds the kernel's water a little colder than its bath. The water stands a third of the way from ` +
      `the temperature read between two looks to the one read at them: under a bath at 300 K, ${at25} K at 2.5 fs and ${atPick} K at the clocks that it reads.`,
    when: `The law with the third water, 600 molecules in a bath of 0.2 ps. The rule holds to the second order of the step, for any ` +
      `smooth force. At 5 fs in one step the molecules' own motion and their turning read ${apart(bo, bt)} K apart between the looks, ` +
      `${apart(lo, lt)} K at them, and ${apart(to, tt)} K a third of the way, with errors of about 1 K.`,
    grounds: [res, ...run, own("rests_on", "looks.clocks")],
    wrong_if: "look5o.mjs --heat --law 4 --ps 8, run again on these bytes, leaves the two motions as far apart a third of the way as between the looks.",
    numbers: [num("the water under a bath at 300 K, at 2.5 fs", at25, "K"), num("the same at the clocks that it reads", atPick, "K"),
      num("the two motions apart between the looks, at 5 fs", apart(bo, bt), "K"), num("at the looks", apart(lo, lt), "K"),
      num("a third of the way", apart(to, tt), "K")],
    native: { id: "S5O_RESULTS.md, Where the walk's temperature stands", label: "look5o.mjs --heat" },
    use: { f12: ["premise", "Every temperature of the cube's own water, its boiling and its melting among them, is read on this scale."] } });
  if (Math.abs(slope0) > BAR) statement("looks.tip3p", { found, about: "TIP3P walked at the clocks that the kernel reads for it",
    says: `The two bars let TIP3P heat. At the clocks that they pass, 10 fs in two steps, its energy goes up by ${slope0} J/mol a ` +
      `molecule a picosecond, over the gate's bar of ${BAR}.`,
    when: "600 molecules at 300 K, 20 ps free. At 5 fs in one step the same walk is level. The bars were read on walks of the " +
      "kernel's own laws, and TIP3P is outside what they hold.",
    grounds: [res, ...run, own("rests_on", "looks.clocks")],
    wrong_if: "look5o.mjs --law 0 --ps 20, run again on these bytes, reads a gain under the bar.",
    numbers: [num("the gain", slope0, "J/mol a molecule a ps"), num("the bar", BAR, "J/mol a molecule a ps"),
      num("the parts' third looks in squares", tip.pick.parts, "J/mol a molecule")],
    native: { id: "S5O_RESULTS.md, The finding", label: "law 0" },
    use: { f12: ["limit", "The published water beside the cube's own walks at 5 fs until the bars are read again."] } });

  const [slow, fast] = pick(told, /1,200 molecules take ([\d.]+) s of processor at 2\.5 fs and ([\d.]+) s at the clocks that the kernel picks/, whose);
  const [slow3, fast3] = pick(told, /Under law 3 it goes from ([\d.]+) s to ([\d.]+) s/, whose);
  const [share] = pick(told, /\| FO1 [^|]*\| [^|]* \| [\d.]+ \| ([\d.]+) \|/, whose), [share3] = pick(told, /\| FO3 [^|]*\| [^|]* \| [^|]* \| the same; ([\d.]+);/, whose);
  statement("looks.speed", { found, what: "instrument", about: "a picosecond of the kernel's own water at the clocks that it reads",
    says: `At the clocks that the kernel reads, a picosecond of 1,200 molecules with the third water in their law takes ${fast} s ` +
      `of one processor, ${share} of what it takes at 2.5 fs.`,
    when: `Medians of five processes on one machine, in seconds of processor. At 2.5 fs it is ${slow} s. Under pairs alone the ` +
      `same picosecond goes from ${slow3} s to ${fast3} s.`,
    grounds: [res, file("run", kernel("step_time5o.mjs"), "what times them"), wasm, control, own("rests_on", "looks.clocks")],
    wrong_if: "step_time5o.mjs, run again on this machine with no other work running, reads a larger share.",
    numbers: [num("a picosecond at the clocks read", fast, "s"), num("at 2.5 fs", slow, "s"), num("the share", share, "of 1"),
      num("pairs alone, at the clocks read", fast3, "s"), num("pairs alone, at 2.5 fs", slow3, "s"), num("the share, pairs alone", share3, "of 1")],
    native: { id: "LOOKS.md, FO1", label: "cost" },
    use: { f12: ["background", "What a picosecond of the cube's own water costs once each part of its force keeps its own time."] } });
  link("trio.cost", "led_to", "looks.speed", "The third made a step dearer, and clocks read part by part take more than that back.", "looks");
  link("looks.third", "led_to", "looks.clocks", "The theorem says what to read, and the walk is read for it.", "looks");
}

// ================================================================ one, two and three waters in a wider space: kernel_s4b.wasm
// The numbers are S4B_RESULTS.md's, which wide4b.mjs, gate4b.mjs and run4b.mjs print.
function wide(mod) {
  const whose = TIER.wide.results, told = results("wide").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  checks("wide", found);
  const res = file("run", kernel(whose), "the record of the solves"), wasm = file("run", mod, "the module that solved them");
  const run = [res, file("run", kernel("wide4b.mjs"), "the program that prints them"), wasm, own("control", "wide.bits")];
  const BASIS = "The space is aug-cc-pVDZ, declared, 41 functions a water. The energies are coupled cluster's with single and " +
    "double excitations and the triples by perturbation, oxygen's inner pair held, and the nuclei stand still.";
  const row = (what) => pick(told, new RegExp(`\\| ${what} \\| ([^|]+) \\| ([^|]+) \\| ([^|]+) \\| ([^|]+) \\|`), whose).map((x) => x.trim());
  const bare = (x) => x.replace(/[°%+]/g, ""), arm = row("the arm, bohr"), angle = row("the angle"), dipole = row("the dipole, D");
  const bend = row("the bending in a field, bohr³"), charge = pick(told, /\| the charge of a hydrogen, e \| ([\d.]+) \| ([\d.]+) \|/, whose);

  statement("wide.water", { found, about: "one water, solved by the kernel in a wider space",
    says: `In a space of 41 functions the kernel's water has its hydrogens ${arm[1]} bohr from the oxygen and ${bare(angle[1])} degrees ` +
      `apart, and a dipole of ${dipole[1]} debye.`,
    when: `${BASIS} The measured molecule has ${arm[2]} bohr, ${bare(angle[2])} degrees and ${dipole[2]} debye. The arm is ` +
      `${bare(arm[3])}% long and the bending in a field ${bend[1]} cubic bohr, ${pick(bend[3], /-(\d+)%/, whose)[0]} to ` +
      `${pick(bend[3], /-\d+%, -(\d+)%/, whose)[0]}% short. No number of real water is read, and nothing is tuned to one.`,
    grounds: [...run, own("mentions", "exact.shape", "the same molecule, exact in the minimal space"),
      own("rests_on", "nucleus.charge", "the charges of the three nuclei")],
    wrong_if: "wide4b.mjs, run again on these bytes, or another program with the same space and method, reads another shape or dipole.",
    numbers: [num("arm", arm[1], "bohr"), num("angle", bare(angle[1]), "degrees"), num("dipole", dipole[1], "D"),
      num("bending in a field", bend[1], "cubic bohr"), num("charge of a hydrogen", charge[1], "e"),
      num("arm of the measured molecule", arm[2], "bohr"), num("its angle", bare(angle[2]), "degrees"), num("its dipole", dipole[2], "D")],
    native: { id: "WIDE.md, FB2", label: "the molecule" },
    use: { f12: ["premise", "The molecule of the cube's water as a remainder of three nuclei, near the real one."] } });

  const ex = pick(told, /`map5y\.json` \| (\d+) \| \*\*([\d.]+)\*\* \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \|/, whose);
  statement("wide.exact", { found, what: "instrument", about: "the wider water's method beside the kernel's exact pairs",
    says: `On ${ex[0]} pairs of waters the method of the wider space stands within ${ex[1]} kJ/mol of the kernel's exact energies, ` +
      `and within ${ex[2]} at the most.`,
    when: `The first is a root mean square. Both are read in the minimal space STO-3G, where the kernel holds exact energies of ` +
      `the same pairs. Without the triples the miss is ${ex[3]}, by second order ${ex[4]} and by the mean field ${ex[5]}. No exact ` +
      `pair of the wider space exists to stand against.`,
    grounds: [...run, file("source", kernel("map5y.json"), "the exact pairs"), own("rests_on", "grown.visited", "the pairs that the walk visited, solved exactly")],
    wrong_if: "gate4b.mjs, run again on these bytes, reads a larger miss.",
    numbers: [num("miss, root mean square", ex[1], "kJ/mol"), num("largest miss", ex[2], "kJ/mol"), num("without the triples", ex[3], "kJ/mol"),
      num("by second order", ex[4], "kJ/mol"), num("by the mean field", ex[5], "kJ/mol"), num("pairs", ex[0], "pairs")],
    native: { id: "WIDE.md, Z2", label: "the exact answers" },
    use: { f12: ["premise", "How near the method behind the cube's pairs stands to the exact answer, where one exists."] } });

  const bond = pick(told, /\| 2\.9 \| (-?[\d.]+) \| ([\d.]+) \| (-?[\d.]+) \| ([\d.]+) \| (-?[\d.]+) \|/, whose);
  statement("wide.bond", { found, about: "one hydrogen bond between two waters in the wider space",
    says: `Two waters whose oxygens stand 2.9 Å apart along a bond hold ${bond[2].replace("-", "")} kJ/mol in the kernel's wider space. ` +
      `Of it ${bond[3]} come from standing in each other's functions, where the minimal space had ${bond[1]}.`,
    when: `${BASIS} What two waters gain alone in each other's functions is an error of the space. With it taken off the bond holds ` +
      `${bond[4].replace("-", "")}. In the minimal space the exact energy is ${bond[0]}, less than its own gain.`,
    grounds: [...run, own("mentions", "pair.bond", "the same bond, exact in the minimal space")],
    wrong_if: "wide4b.mjs, run again on these bytes, reads another bond or another gain.",
    numbers: [num("the bond", bond[2], "kJ/mol"), num("the gain in each other's functions", bond[3], "kJ/mol"), num("the bond less the gain", bond[4], "kJ/mol"),
      num("the gain in the minimal space", bond[1], "kJ/mol")],
    native: { id: "WIDE.md, FB4", label: "one bond" },
    use: { f12: ["premise", "The bond that the cube's water is held by, less of it borrowed from the space."] } });

  const ring = pick(told, /their oxygens ([\d.]+) Å apart, hold (-[\d.]+) kJ\/mol in their pairs and (-[\d.]+) more as three/, whose);
  statement("wide.three", { found, about: "three waters solved at once in the wider space",
    says: `Three waters in a ring, their oxygens ${ring[0]} Å apart, hold ${ring[1].replace("-", "")} kJ/mol in their three pairs and ` +
      `${ring[2].replace("-", "")} more that is in none of them.`,
    when: `The space is aug-cc-pVDZ, declared. The third is coupled cluster's with single and double excitations, and the nuclei stand still.`,
    grounds: [...run, own("rests_on", "third.always", "no reading of the pairs gives it"), own("mentions", "third.waters", "three waters in the minimal space")],
    wrong_if: "wide4b.mjs, run again on these bytes, reads another third.",
    numbers: [num("the three pairs", ring[1], "kJ/mol"), num("the third", ring[2], "kJ/mol"), num("the oxygens apart", ring[0], "Å")],
    native: { id: "WIDE.md, section 1", label: "the demo" },
    use: { f12: ["premise", "What a third water adds, in the space that the cube's next law is formed in."] } });

  const [pairS] = pick(told, /\| FB1 [^|]*\|[^|]*\|[^|]*\| ([\d.]+) s/, whose), [threeS] = pick(told, /\| FB3 [^|]*\|[^|]*\|[^|]*\| ([\d.]+) s/, whose);
  statement("wide.time", { found, what: "instrument", about: `${TIER.wide.module}, a pair and three waters`,
    says: `The kernel solves two waters and each alone in the wider space in ${pairS} s of one processor, and three with their pairs in ${threeS} s.`,
    when: "The first is the median of five processes and the second one process, in seconds of processor, on one machine under other work.",
    grounds: [res, wasm, own("control", "wide.bits")],
    wrong_if: "The same solves on this machine and these bytes, with no other work running, read longer times.",
    numbers: [num("a pair, median", pairS, "s"), num("three waters", threeS, "s")],
    native: { id: "WIDE.md, FB1 and FB3", label: "cost" },
    use: { f12: ["background", "What a map of pairs and of triples in the wider space costs."] } });

  statement("wide.limit_owed", { found, kind: "question", about: "two waters at the limit of their electrons' space",
    says: "How far does a pair of waters in this space stand from the same pair at the limit of all spaces?",
    when: `At one hydrogen bond the two still gain ${bond[3]} kJ/mol from each other's functions, the arm is ${bare(arm[3])}% long and the ` +
      "bending a few parts in a hundred short.",
    grounds: [own("rests_on", "wide.bond", "the gain that is left"), own("rests_on", "wide.water", "the molecule's own debt"),
      file("source", kernel("briefs/WIDE.md"), "what the tier does not claim")],
    wrong_if: "A record holds the kernel's pairs with their distance from the limit of spaces.",
    decided_by: "The same pairs solved in still wider spaces, or by a rule that carries this one to its limit, the difference given a pair.",
    native: { id: "S4B_RESULTS.md, What this tier owes upward", label: "the space's own limit" },
    use: { f12: ["limit", "The cube's next law stands on this space, and this is what the space leaves open."] } });
  link("exact.basis_owed", "led_to", "wide.water", "The question asked for the molecule without the declared basis, and a wider one closes " +
    "most of the difference.", "wide");
  link("third.waters", "led_to", "wide.three", "Three waters were solved in the minimal space, and now in a wider one.", "wide");
}

// ================================================================ what a water's arms give back: kernel_s4d.wasm
// The numbers are S4D_RESULTS.md's, which run4d.mjs and gate4d.mjs print from the solves in s4d_runs.
function arms(mod) {
  const whose = TIER.arms.results, told = results("arms").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  checks("arms", found);
  const res = file("run", kernel(whose), "the record of the solves"), wasm = file("run", mod, "the module that finds the counts");
  const kept = file("run", kernel("arms4d.json"), "the function, the shares and the held water, formed from the solves");
  const run = [res, file("run", kernel("run4d.mjs"), "the program that solves and prints them"), kept, wasm, own("control", "arms.bits")];
  const bare = (x) => x.replace("-", "");
  const HELD = "The arms and the angle are held in their lowest count, and the slow bodies stand still.";

  const lean = path.join(ROOT, "lean/CIRISHolon/Fast.lean");
  if (fs.existsSync(lean)) statement("arms.floor", { found: since(lean, TODAY), kind: "proof",
    about: "lean/CIRISHolon/Fast.lean slow_never_negative, length_moves_less, floor, held",
    says: "Slow bodies walked on the lowest count of the fast ones have an energy that is a floor of the whole's. A whole whose fast " +
      "part does not turn as the slow bodies move meets that floor.",
    when: "The places of the slow bodies and the states of the fast ones are finite in number. The slow motion's own energy is a sum of " +
      "squares of differences between places. The theorem says nothing of how far over the floor a given liquid stands.",
    grounds: [file("proof", lean, "slow_never_negative, length_moves_less, floor and held, with no sorry; the axioms are propext, " +
      "Classical.choice and Quot.sound")],
    wrong_if: "The Lean compiler refuses the file, or #print axioms names one past the standard three.",
    native: { id: "floor", label: "CIRISHolon.Fast" },
    use: { f12: ["premise", "Why the cube's waters can hold their arms in the lowest count and still answer a neighbour."] } });

  const one = (what) => pick(told, new RegExp(`\\| (?:\\*\\*)?${what}(?:\\*\\*)? \\| (?:\\*\\*)?([\\d.]+) Å(?:\\*\\*)? \\| (?:\\*\\*)?([\\d.]+)°(?:\\*\\*)? \\| (?:\\*\\*)?(\\d+)(?:\\*\\*)? \\| (?:\\*\\*)?(\\d+), (\\d+)(?:\\*\\*)? \\|`), whose);
  const at = one("at the limit"), narrow = one("aug-cc-pVDZ"), real = one("real water");
  const [short] = pick(told, /There an arm rests ([\d.]+) bohr shorter than aug-cc-pVDZ puts it/, whose);
  const [dipole, rigid] = pick(told, /a water's dipole is (\d+\.\d+) D, where rigid it is (\d+\.\d+)/, whose);
  statement("arms.water", { found, about: "one water at the limit of its electrons' space, with its arms in their count",
    says: `The kernel's own water rests with its hydrogens ${at[0]} Å from the oxygen and ${at[1]} degrees apart. Its arms and its angle ring ` +
      `at ${at[3]}, ${at[4]} and ${at[2]} a centimetre.`,
    when: `The measured molecule has ${real[0]} Å, ${real[1]} degrees, and ${real[3]}, ${real[4]} and ${real[2]}. The energies are coupled ` +
      `cluster's with single and double excitations and the triples by perturbation, each oxygen's inner pair held, at 196 places of the ` +
      `arms and the angle, and two spaces carry them to their limit. The masses are the nuclei's counts, 16, 1 and 1. No number of real ` +
      `water is read by the solves.`,
    grounds: [...run, own("rests_on", "wide.water", "the same molecule in the narrower space"), own("rests_on", "limit.bond", "the module that solves the wider space"),
      own("rests_on", "nucleus.charge", "the charges of the three nuclei")],
    wrong_if: "run4d.mjs lone, run again on these bytes, or another program with the same spaces and method, reads another arm, angle or colour.",
    numbers: [num("arm at rest", at[0], "Å"), num("angle at rest", at[1], "degrees"), num("the bend", at[2], "per cm"), num("the lower stretch", at[3], "per cm"),
      num("the upper stretch", at[4], "per cm"), num("measured arm", real[0], "Å"), num("measured angle", real[1], "degrees"), num("measured bend", real[2], "per cm"),
      num("measured lower stretch", real[3], "per cm"), num("measured upper stretch", real[4], "per cm"), num("dipole with the arms in their count", dipole, "D"),
      num("dipole at rest in the narrower space", rigid, "D")],
    native: { id: "ARMS.md, choice 5", label: "the lone water" },
    use: { f12: ["premise", "The molecule of the cube's water, near the real one in its shape and in its colours."] } });

  const bond = pick(told, /A bond of ([\d.]+) kJ\/mol gains ([\d.]+), and the arm that gives it grows by ([\d.]+) Å/, whose);
  statement("arms.bond", { found, about: "one hydrogen bond with the arms of its two waters free to answer",
    says: `Two waters in a bond of ${bond[0]} kJ/mol gain ${bond[1]} more when their arms answer each other, and the arm that gives the bond ` +
      `grows by ${bond[2]} Å.`,
    when: `${HELD} A neighbour's pull lengthens an arm and softens it, so the arm's count falls. The pair is solved by coupled cluster in ` +
      "aug-cc-pVDZ, each arm and each angle moved to both sides, and the lone water is the one at the limit of its space.",
    grounds: [...run, fs.existsSync(lean) && own("rests_on", "arms.floor", "the count that falls is a floor of the whole"),
      own("rests_on", "arms.water", "the water whose count falls")].filter(Boolean),
    wrong_if: "run4d.mjs bond, run again on these bytes, reads another gain or another arm.",
    numbers: [num("the bond, arms held", `-${bond[0]}`, "kJ/mol"), num("what the arms add", `-${bond[1]}`, "kJ/mol"), num("the giving arm grows", bond[2], "Å")],
    native: { id: "ARMS.md, FV2", label: "one bond" },
    use: { f12: ["premise", "What a rigid molecule leaves out of the cube's water, read at one bond."] } });

  const [share, left, whole] = pick(told, /There the arms answer ([\d.]+) times what they answer in aug-cc-pVDZ, ([\d.]+) kJ\/mol rms left of ([\d.]+)/, whose);
  const [many, most] = pick(told, /\| V5 the function \|[^|]*a bound pair left out of the (\d+) stands within ([\d.]+) kJ\/mol rms/, whose);
  const [atLimit] = pick(told, /\| FV3 [^|]*\|[^|]*\|[^|]*\| [\d.]+: met; ([\d.]+) with the answers at the limit \|/, whose);
  const near = pick(told, /\| 2\.7 to 2\.9 \| (\d+) \| (-[\d.]+) \| (-[\d.]+) \|/, whose);
  statement("arms.pairs", { found, about: "what the arms of two waters answer, as one function of where they stand",
    says: `One function of two waters' places gives what their arms answer. It is formed from ${many} solved pairs, and a bound pair left out of ` +
      `it stands within ${atLimit} kJ/mol.`,
    when: `The distance is a root mean square. The pairs are places of the joined law's own walk, solved by coupled cluster in aug-cc-pVDZ. On ` +
      `twelve of them solved at the limit of their space the arms answer ${share} times as much, ${left} kJ/mol left of ${whole}, and that one ` +
      `number carries the rest. The ${near[0]} bound pairs whose oxygens stand 2.7 to 2.9 Å apart answer ${bare(near[2])} kJ/mol in the mean, ` +
      `on ${bare(near[1])} that they hold.`,
    grounds: [...run, own("rests_on", "arms.water", "the water whose count falls"), own("rests_on", "joined.fit", "the law whose walk gave the places")],
    wrong_if: "run4d.mjs form, run again on these solves and bytes, reads a larger distance.",
    numbers: [num("a bound pair left out, at the limit", atLimit, "kJ/mol"), num("the same as solved", most, "kJ/mol"), num("pairs", many, "pairs"),
      num("answer at the limit over the narrower space's", share, "1"), num("mean answer from 2.7 to 2.9 Å", near[2], "kJ/mol")],
    native: { id: "ARMS.md, FV3", label: "the function" },
    use: { f12: ["premise", "The arms' part of every pair of the cube's next law, with no new solve for a new pair."] } });

  const third = pick(told, /(\w+) triples are solved with every part in the three's functions, by second order\. Their arms answer ([\d.]+) times the mean field's third, ([\d.]+) kJ\/mol rms left of ([\d.]+)\. On four of them CCSD keeps ([\d.]+) of second order's answer, so the share is (\d+\.\d+)/, whose);
  statement("arms.third", { found, about: "what the arms of three waters answer past their pairs",
    says: `Three waters hold what no pair of them shows, and their arms add ${third[5]} of it again.`,
    when: `It is a mean share over 60 triples of the joined law's own walk, solved by second order with nothing borrowed. ${third[2]} kJ/mol is left ` +
      `of ${third[3]}, root mean square, so one triple can stand off the share by that. Four of them are solved by coupled cluster too, which keeps ` +
      `${third[4]} of second order's answer.`,
    grounds: [...run, own("rests_on", "third.always", "no reading of the pairs gives it"), own("rests_on", "limit.third", "the solve with nothing borrowed")],
    wrong_if: "run4d.mjs form, run again on these solves and bytes, reads another share.",
    numbers: [num("the arms' share of a third", third[5], "1"), num("the same by second order", third[1], "1"), num("left", third[2], "kJ/mol"),
      num("the answers themselves", third[3], "kJ/mol"), num("coupled cluster's part of second order's", third[4], "1"), num("triples", "60", "triples")],
    native: { id: "ARMS.md, FV4", label: "the third's share" },
    use: { f12: ["premise", "The arms' part of what a third water adds to the cube's next law."] } });

  const [deep, again] = pick(told, /FV2's -([\d.]+) is read on the lone water of aug-cc-pVDZ, as it was foretold; on the lone water at its limit the same solves answer -(\d+\.\d+)/, whose);
  statement("arms.shape", { found, about: "how far one water's arms stand from where the limit of its space puts them",
    says: `One water's arms rest ${short} bohr shorter at the limit of its space than in the space its pairs are solved in. With that shape taken ` +
      `in, the deepest bond gains ${again} kJ/mol from its arms and not ${deep}.`,
    when: `The longer arm of the narrower space makes a pair and a third a little too strong, and the kernel takes that off in the arms' answer, ` +
      `whose lone water stands at the limit. At the limit the arm is ${at[0]} Å, still over the measured ${real[0]}.`,
    grounds: [...run, own("rests_on", "arms.water", "the shape at the limit"), own("rests_on", "arms.bond", "the bond it is read on")],
    wrong_if: "run4d.mjs lone and bond, run again on these bytes, read another arm or another gain.",
    numbers: [num("the arm is shorter by", short, "bohr"), num("gain on the lone water at its limit", `-${again}`, "kJ/mol"),
      num("gain on the narrower space's", `-${deep}`, "kJ/mol")],
    native: { id: "ARMS.md, choice 5", label: "the shape" },
    use: { f12: ["premise", "The cube's next law holds its waters with arms that stand where the space's limit puts them."] } });
  link("limit.shape_owed", "led_to", "arms.shape", "The question asked where the limit puts the arms, and what the pairs and the thirds lose by it.", "arms");
  link("limit.shape_owed", "led_to", "arms.third", "The thirds' answer is read on the water whose arms stand at the limit.", "arms");
  link("arms.bond", "led_to", "arms.pairs", "The same moves on every pair of the walk that was kept.", "arms");
}

// ================================================================ a pair at its space's limit, a third with nothing borrowed: kernel_s4l.wasm
// The numbers are S4L_RESULTS.md's, which limit4l.mjs, gate4l.mjs and run4l.mjs print.
function limit(mod) {
  const whose = TIER.limit.results, told = results("limit").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  checks("limit", found);
  const res = file("run", kernel(whose), "the record of the solves"), wasm = file("run", mod, "the module that solved them");
  const run = [res, file("run", kernel("limit4l.mjs"), "the program that prints them"), wasm, own("control", "limit.bits")];
  const bare = (x) => x.replace("-", "");
  const BASIS = "The solves are by second order, each oxygen's inner pair held, in aug-cc-pVDZ and aug-cc-pVTZ, 41 and 92 functions " +
    "a water, both declared. The nuclei stand still.";

  const lean = path.join(ROOT, "lean/CIRISHolon/KeptSpace.lean");
  if (fs.existsSync(lean)) statement("limit.two_ways", { found: since(lean, TODAY), kind: "proof",
    about: "lean/CIRISHolon/KeptSpace.lean bond_split, bond_le, gain_le_debt, lowest_reaches",
    says: "A bond solved over a finite set of states has two numbers: against each body in its own states, and against each in the " +
      "pair's. The first is never the shallower, the two differ by what the bodies gain, and no body gains more than its own set " +
      "still owes.",
    when: "An energy is any function on the states that is bounded below, and a solve takes its lowest value over the states kept. " +
      "What a set owes goes to nothing as the sets grow and leave no state out, so the two numbers go to one limit. The theorem " +
      "speaks of a lowest energy, which the mean field is and second order is not.",
    grounds: [file("proof", lean, "bond_split, bond_le, gain_le_debt and lowest_reaches, with no sorry; the axioms are propext, " +
      "Classical.choice and Quot.sound")],
    wrong_if: "The Lean compiler refuses the file, or #print axioms names one past the standard three.",
    native: { id: "bond_le", label: "CIRISHolon.KeptSpace" },
    use: { f12: ["premise", "Why a pair of the cube's water is solved two ways, and where the two have to meet."] } });

  const two = (what) => pick(told, new RegExp(`\\| ${what} \\| (-[\\d.]+) \\| (-[\\d.]+) \\| ([\\d.]+) \\|`), whose);
  const narrow = two("aug-cc-pVDZ, 41 functions a water"), wider = two("aug-cc-pVTZ, 92"), cube = two("these two carried on by the cube rule");
  const [meet, real, realAt] = pick(told, /\| \*\*the limit, by the rule\*\* \| \*\*(-[\d.]+)\*\* \| \| real water (-[\d.]+) at ([\d.]+) Å/, whose);
  statement("limit.bond", { found, about: "one hydrogen bond between two waters at the limit of its space",
    says: `Two waters whose oxygens stand 2.92 Å apart along a bond hold ${bare(meet)} kJ/mol where the kernel's two ways of solving ` +
      `them meet. In the narrower space the same bond had ${bare(narrow[0])} as solved and ${bare(narrow[1])} in the pair's functions.`,
    when: `${BASIS} In the wider space the two ways give ${bare(wider[0])} and ${bare(wider[1])}, and a declared rule takes both ` +
      `spaces to where they meet. The bond of real water is ${bare(real)} at ${realAt} Å, and it is not read by the solves or by the rule.`,
    grounds: [...run, fs.existsSync(lean) && own("rests_on", "limit.two_ways", "the two ways have one limit"),
      own("rests_on", "wide.bond", "the same bond in the narrower space, and what it borrows")].filter(Boolean),
    wrong_if: "limit4l.mjs, run again on these bytes, or a solve in a still wider space, reads another limit of the bond.",
    numbers: [num("the bond at the limit", meet, "kJ/mol"), num("narrower space, as solved", narrow[0], "kJ/mol"),
      num("narrower space, in the pair's functions", narrow[1], "kJ/mol"), num("wider space, as solved", wider[0], "kJ/mol"),
      num("wider space, in the pair's functions", wider[1], "kJ/mol"), num("by the cube rule, as solved", cube[0], "kJ/mol"),
      num("by the cube rule, in the pair's functions", cube[1], "kJ/mol"), num("the measured bond", real, "kJ/mol")],
    native: { id: "LIMIT.md, FL2", label: "one bond" },
    use: { f12: ["premise", "The bond that the cube's water is held by, with nothing borrowed from the space."] } });

  const ring = pick(told, /their oxygens ([\d.]+) Å apart, hold (-[\d.]+) kJ\/mol past their pairs with each part in its own functions\. With all seven parts in the three's functions they hold (-[\d.]+), and (-[\d.]+) of it is the mean field's/, whose);
  statement("limit.third", { found, about: "three waters solved with nothing borrowed",
    says: `Three waters in a ring, their oxygens ${ring[0]} Å apart, hold ${bare(ring[2])} kJ/mol past their pairs when every part is solved ` +
      `in the three's functions. With each part in its own functions they held ${bare(ring[1])}.`,
    when: `The space is aug-cc-pVDZ, declared, and the solve is by second order, the nuclei at rest. ${bare(ring[3])} of it is the mean ` +
      `field's.`,
    grounds: [...run, own("rests_on", "third.always", "no reading of the pairs gives it"),
      own("rests_on", "wide.three", "the same ring, each part in its own functions")],
    wrong_if: "limit4l.mjs, run again on these bytes, reads another third.",
    numbers: [num("the third", ring[2], "kJ/mol"), num("as solved in its own functions", ring[1], "kJ/mol"), num("of the mean field", ring[3], "kJ/mol"),
      num("the oxygens apart", ring[0], "Å")],
    native: { id: "LIMIT.md, section 1", label: "the demo" },
    use: { f12: ["premise", "What a third water adds to the cube's water, with nothing borrowed."] } });

  const squares = path.join(ROOT, "lean/CIRISHolon/Squares.lean");
  if (fs.existsSync(squares)) statement("limit.squares", { found: since(squares, TODAY), kind: "proof",
    about: "lean/CIRISHolon/Squares.lean rest_nonneg, rest_push, rest_small",
    says: "A repulsion between clouds of charge can be taken down one column at a time as a sum of squares, and what is left is again " +
      "a repulsion. Where no cloud keeps more than a bar of its own, no two keep more than that bar of each other.",
    when: "The repulsion is a symmetric form, linear in each cloud and never negative on a cloud with itself. The bar read on the " +
      "diagonal then bounds every number that is never formed. The rounding of a program is not in the theorem.",
    grounds: [file("proof", squares, "rest_nonneg, rest_push and rest_small, with no sorry; the axioms are propext, Classical.choice and Quot.sound")],
    wrong_if: "The Lean compiler refuses the file, or #print axioms names one past the standard three.",
    native: { id: "rest_small", label: "CIRISHolon.Squares" },
    use: { f12: ["premise", "Why the wider space's solves keep a small part of the electrons' repulsion and lose none that counts."] } });

  const [pairS] = pick(told, /\| FL1 [^|]*\|[^|]*\|[^|]*\| ([\d.]+) s/, whose), [threeS] = pick(told, /\| FL4 [^|]*\|[^|]*\|[^|]*\| ([\d.]+) s/, whose);
  const [columns, rowsAll] = pick(told, /([\d,]+) columns for a pair's ([\d,]+) rows in the wider space/, whose).map((x) => x.replace(",", ""));
  statement("limit.time", { found, what: "instrument", about: `${TIER.limit.module}, a pair at the limit and a third in seven parts`,
    says: `The kernel takes a pair of waters to its space's limit in ${pairS} s of one processor, and solves a third's seven parts in ${threeS} s. ` +
      `It keeps the repulsion of the electrons as a sum of ${columns} squares, where the wider space has ${rowsAll} rows.`,
    when: "Each time is the median of five processes, in seconds of processor, on one machine under other work.",
    grounds: [res, wasm, own("control", "limit.bits"), fs.existsSync(squares) && own("rests_on", "limit.squares", "what the squares leave out is bounded")].filter(Boolean),
    wrong_if: "The same solves on this machine and these bytes, with no other work running, read longer times.",
    numbers: [num("a pair, median", pairS, "s"), num("a third, median", threeS, "s"), num("squares kept", columns, "squares"), num("rows in the wider space", rowsAll, "rows")],
    native: { id: "LIMIT.md, FL1 and FL4", label: "cost" },
    use: { f12: ["background", "What a map of pairs and of triples with nothing borrowed costs."] } });
  const [mapped, bound] = pick(told, /All (\d+) pairs of the joined law's map under 14 bohr are solved, and (\d+) are bound/, whose);
  const [shift, gapRms, gapMost] = pick(told, /\| FL3 [^|]*\|[^|]*\|[^|]*\| \+([\d.]+); ([\d.]+); \*\*missed at the most\*\*, ([\d.]+) \|/, whose);
  const [foretold, gapBar] = pick(told, /\| FL3 [^|]*\| \+([\d.]+); [\d.]+ \| [\d.]+; ([\d.]+) at the most \|/, whose);
  statement("limit.rows", { found, about: "the pairs of the joined law's map at the limit of their space",
    says: `At the limit of the space the ${bound} bound pairs of the joined law's map hold ${shift} kJ/mol less than as solved, in the mean. ` +
      `Before the runs ${foretold} was foretold.`,
    when: `${BASIS} All ${mapped} pairs of the map whose oxygens stand under 14 bohr apart are solved both ways in both spaces. A pair is bound ` +
      `at 6 kJ/mol and more. Half the gap between the two ways, carried on by the cube rule, is ${gapRms} kJ/mol rms and ${gapMost} at the ` +
      `most, past the bar of ${gapBar} set before the runs, so one pair's limit is known to about that.`,
    grounds: [res, file("run", kernel("limit4l.json"), "the shift of every pair and third"), wasm, own("control", "limit.bits"),
      own("rests_on", "joined.fit", "the map whose pairs these are")],
    wrong_if: "run4l.mjs, run again on these pairs and bytes, reads another mean shift.",
    numbers: [num("mean shift of a bound pair", shift, "kJ/mol"), num("foretold", foretold, "kJ/mol"), num("bound pairs", bound, "pairs"),
      num("pairs solved", mapped, "pairs"), num("half the two ways' gap, rms", gapRms, "kJ/mol"), num("the same, at the most", gapMost, "kJ/mol"),
      num("its bar", gapBar, "kJ/mol")],
    native: { id: "LIMIT.md, FL3", label: "the map's shifts" },
    use: { f12: ["premise", "The cube's next law takes these shifts, so its waters hold each other less hard."] } });
  statement("limit.shape_owed", { found, kind: "question", about: "one water's own shape at the limit of its electrons' space",
    says: "How far do the arms of one water stand from where the limit of the space puts them, and what do its pairs and thirds lose by it?",
    when: "Every pair and every third is solved with the arm that the narrower space gives one water, and a wider space gives a shorter one. The " +
      "limit of a pair is taken at that arm.",
    grounds: [own("rests_on", "wide.water", "the arm of the narrower space, beside the measured one"), own("rests_on", "limit.bond", "the limit, at that arm"),
      file("source", kernel("briefs/LIMIT.md"), "what the tier does not claim, with its size at one bond")],
    wrong_if: "A record holds one water's arm at the limit of its space, and what it takes from the pairs and the thirds.",
    decided_by: "One water solved at many shapes in both spaces, its least place at the limit, and the solved pairs and thirds read at that shape.",
    native: { id: "LIMIT.md, section 6", label: "what is not claimed" },
    use: { f12: ["limit", "Until it is answered the cube's next law holds its thirds with arms that are too long."] } });
  const [bonds, deep, deepest, others, deepOther, deepestOther] = pick(told, new RegExp("aug-cc-pV5Z, (\\d+) hydrogen bonds hold ([\\d.]+) kJ/mol less than the rule gives " +
    "them in the mean, ([\\d.]+) at the most, and (\\d+) pairs with no hydrogen bond ([\\d.]+), ([\\d.]+) at the most"), whose);
  statement("limit.next_owed", { found, kind: "question", about: "the rule that takes a pair of waters to its space's limit, beside the next space",
    says: `How much too hard does the rule bind a pair of waters? On trial, solves in aug-cc-pVQZ and aug-cc-pV5Z leave ${bonds} hydrogen bonds ${deep} ` +
      `kJ/mol less bound than the rule in the mean, and ${others} other pairs ${deepOther}.`,
    when: `The trial is second order by a published program, outside the tree. The rule is ${deepest} kJ/mol too deep at the most in a hydrogen bond and ` +
      `${deepestOther} outside one. The rule's 3/4 was read beside aug-cc-pVTZ and aug-cc-pVQZ alone.`,
    grounds: [res, own("rests_on", "limit.bond", "the bond by the rule"), own("rests_on", "limit.rows", "the pairs that the rule carried")],
    wrong_if: "A record holds the kernel's own solves of these pairs in aug-cc-pVQZ, and the rule beside them.",
    decided_by: "The kernel's own solves of the law's pairs in aug-cc-pVQZ, held to a referee by bits, beside the rule's word for each.",
    numbers: [num("too deep in a hydrogen bond, mean", deep, "kJ/mol", bonds), num("the same, at the most", deepest, "kJ/mol"),
      num("too deep outside one, mean", deepOther, "kJ/mol", others), num("the same, at the most, outside one", deepestOther, "kJ/mol")],
    native: { id: "S4L_RESULTS.md", label: "what is not claimed" },
    use: { f12: ["limit", "Until it is answered the cube's law binds its waters too hard, and its liquid is too dense for it."] } });
  link("limit.next_owed", "qualifies", "limit.rows", "The shifts hold the rule, and on trial the next space puts it too deep.", "limit");
  link("wide.limit_owed", "led_to", "limit.bond", "The question asked how far a pair stands from its space's limit, and the two ways meet there.", "limit");
  link("wide.three", "led_to", "limit.third", "The same three waters, with nothing borrowed.", "limit");
  link("limit.bond", "led_to", "limit.rows", "The same solve on every near pair of the law's map.", "limit");
}

// ================================================================ the law on the wider solves: kernel_s5j.wasm
// The fit's numbers and the readings are S5J_RESULTS.md's; the walks are s5j_runs/out's logs.
function joined(mod) {
  const log = (f) => kernel(`s5j_runs/out/${f}.txt`), text = (f) => flat(log(f));
  const whose = TIER.joined.results, told = results("joined"), found = since(kernel(whose), TODAY);
  checks("joined", found);
  const ran = (f, what) => file("run", log(f), what), by = file("run", kernel("grow5j.mjs"), "the program that ran it");
  const run = [by, file("run", mod, "the module that ran"), own("control", "joined.bits")];
  const BASIS = "The solves are CCSD(T) for a pair and the mean field with CCSD for a third, in aug-cc-pVDZ, 41 functions " +
    "a molecule. Each molecule is rigid and of the solve's own shape, and the nuclei are classical.";

  const [pairs, , , there, apart] = pick(told, /\| pairs by CCSD\(T\) \| (\d+) \| ([\d.]+) a bohr, (\S+) \| ([\d.]+) \| ([\d.]+) \|/, whose);
  const [size, thirds, , , at3, apart3] = pick(told, /\| thirds by the mean field, of ([\d.]+) \| (\d+) \| ([\d.]+) a bohr, (\S+) \| ([\d.]+) \| ([\d.]+) \|/, whose);
  const [arm, angle, debye, seat, charge] = pick(told, /arm ([\d.]+) bohr, ([\d.]+)°, ([\d.]+) D, the negative charge on a seat ([\d.]+) bohr up the bisector, ([\d.]+) e a hydrogen/, whose);
  const [c6, c6off, farPairs] = pick(told, /`C6` is ([\d.]+) ± ([\d.]+) hartree bohr⁶ by (\d+) pairs at 18 bohr/, whose);
  const [farOff] = pick(told, /40 pairs at 18 bohr within ([\d.]+) kJ\/mol rms/, whose);
  statement("joined.fit", { found, about: "the kernel's law of water formed from its solves in the wider space",
    says: `Two calls of the kernel form the whole law of the step from ${pairs} pairs and ${thirds} triples that the kernel ` +
      `solved in the wider space. A pair left out of the fit is read within ${apart} kJ/mol, and a third within ${apart3}.`,
    when: `${BASIS} The errors are root mean squares, the thirds' of ${size} kJ/mol. The molecule's shape, its dipole of ` +
      `${debye} D, the seat of its negative charge and the far pull between two molecules are solves too: ${farPairs} pairs ` +
      `at 18 bohr stand within ${farOff} kJ/mol. The kinds of number, their cuts and the grids of the rates are declared, ` +
      `and no measured number of water is read.`,
    grounds: [file("run", kernel(whose), "the fits' table"), file("run", kernel("map5j.json"), "the solved pairs and triples"), ...run,
      own("rests_on", "wide.water", "the molecule out of its three nuclei"), own("rests_on", "wide.exact", "the method held to exact pairs"),
      own("rests_on", "trio.fit", "the form of the third")],
    wrong_if: "y_fit and z_fit, run again on these bytes, or a second arithmetic on the same rows, read other errors on the rows left out.",
    numbers: [num("error of a pair left out", apart, "kJ/mol"), num("error at the pairs", there, "kJ/mol"), num("pairs", pairs, "pairs"),
      num("error of a third left out", apart3, "kJ/mol"), num("error at the thirds", at3, "kJ/mol"), num("triples", thirds, "triples"),
      num("the molecule's arm", arm, "bohr"), num("its angle", angle, "degrees"), num("its dipole", debye, "D"),
      num("the seat of its negative charge", seat, "bohr up the bisector"), num("the charge of a hydrogen", charge, "e"),
      num("the far pull", c6, "hartree bohr^6"), num("its error", c6off, "hartree bohr^6")],
    native: { id: "JOINED.md, B2 to B10", label: "the head, the maps and the fits" },
    use: { f12: ["premise", "The law of the cube's water, whole, as a remainder of the tier below."] } });

  const [seen, off, seen3, off3] = pick(told, /(\d+) pairs of the first round, solved after, stand within ([\d.]+) kJ\/mol rms, the bar 0\.40; (\d+) triples within ([\d.]+), the bar 0\.25/, whose);
  const [near, of, many, all] = pick(told, /Those whose middle side is under 3\.0 Å miss by ([\d.]+) of ([\d.]+), (\d+) of the (\d+)/, whose);
  statement("joined.unseen", { found, about: "the joined law on pairs and triples that its own walk visits",
    says: `The joined law reads ${seen} pairs of its own walk, solved after it, within ${off} kJ/mol, and ${seen3} triples ` +
      `within ${off3}. The bars set before the run were 0.40 and 0.25, so the pairs meet theirs and the triples do not.`,
    when: `${BASIS} Both are root mean squares, over a liquid at 300 K and an ice at 240 K. The nearest triples carry the ` +
      `miss: ${many} of the ${all} have their middle side under 3.0 Å, and there it is ${near} of ${of} kJ/mol. The round ` +
      `walked on the first map of the wider pairs, 871 of them.`,
    grounds: [ran("round_1", "the round's log"), ...run, own("rests_on", "joined.fit")],
    wrong_if: "grow5j.mjs --round, run again on these bytes, reads other misses, or a law with more of the near waters' angles meets the bar.",
    numbers: [num("the miss on pairs", off, "kJ/mol"), num("the bar on pairs", 0.4, "kJ/mol"), num("pairs", seen, "pairs"),
      num("the miss on triples", off3, "kJ/mol"), num("the bar on triples", 0.25, "kJ/mol"), num("triples", seen3, "triples")],
    native: { id: "JOINED.md, J3", label: "a new walk" },
    use: { f12: ["premise", "How near the law of the cube's water stands to its solves, where the water goes."] } });

  const ice = text("ice"), [e, side, rho] = pick(ice, /at rest the least is (-[\d.]+) kJ\/mol a molecule at the side ([\d.]+) angstrom, ([\d.]+) g\/cm3/, "ice.txt");
  const [realE, realRho] = pick(told, /\| ice at rest, kJ\/mol a molecule; g\/cm³ \|[^|]*\|[^|]*\| −([\d.]+); ([\d.]+) \|/, whose);
  statement("joined.ice_at_rest", { found, about: "ice of the kernel's own water at rest, under the joined law",
    says: `At rest the ice of the kernel's own water is bound by ${(-e).toFixed(1)} kJ/mol a molecule at ${Number(rho).toFixed(2)} ` +
      `g/cm³. Real ice at rest has ${realE} and ${Number(realRho).toFixed(2)}.`,
    when: `${BASIS} The lattice is ice's with its hydrogens laid by the bench, its side ${side} Å at the least of nine, and ` +
      `the energy is the inside of a column at 1 K. Real ice's column is from published tables, its nuclei's own motion ` +
      `taken out. No number of it was read by the law.`,
    grounds: [ran("ice", "the sides"), file("run", kernel(whose), "real ice's numbers beside it"), ...run, own("rests_on", "joined.fit"),
      own("mentions", "trio.ice", "the same lattice on the least space")],
    wrong_if: "grow5j.mjs --ice, run again on these bytes, reads another least.",
    numbers: [num("energy at rest", e, "kJ/mol a molecule"), num("density at rest", rho, "g/cm³"), num("side at the least", side, "Å"),
      num("real ice's energy at rest", `-${realE}`, "kJ/mol a molecule"), num("real ice's density at rest", realRho, "g/cm³")],
    native: { id: "JOINED.md, FJ4", label: "the ice at rest" },
    use: { f12: ["premise", "The first bulk number of the kernel's own water that stands at real water's."] } });

  const [kept, long, endRho, endE] = pick(ice, /FJ4: it does not stand, ([\d.]+) after (\d+) ps, at ([\d.]+) g\/cm3 and (-[\d.]+) kJ\/mol a molecule/, "ice.txt");
  const [kept10] = pick(ice, /10 ps: -[\d.]+ kJ\/mol a molecule, ([\d.]+) of the middle half/, "ice.txt");
  statement("joined.ice_melts", { found, about: "ice of the kernel's own water at 240 K, under the joined law",
    says: `At 240 K the ice of the joined law melts. After 10 ps ${Math.round(100 * kept10)} in 100 molecules of its middle half ` +
      `stand where they were laid, and after ${long} ps the column holds ${Number(endRho).toFixed(2)} g/cm³. The brief foretold ` +
      `an ice that stands.`,
    when: `${BASIS} The column has 600 molecules and two free ends, and it is one walk. No melting point is read. Real ice melts at 273 K.`,
    grounds: [ran("ice", "the column at 240 K"), ...run, own("rests_on", "joined.fit"), own("rests_on", "joined.ice_at_rest", "the lattice it starts from")],
    wrong_if: "grow5j.mjs --ice, run again on these bytes, keeps the column's places at 240 K.",
    numbers: [num("places kept at 10 ps", kept10, "of 1"), num("places kept at the end", kept, "of 1"), num("the walk", long, "ps"),
      num("density at the end", endRho, "g/cm³"), num("energy at the end", endE, "kJ/mol a molecule")],
    native: { id: "JOINED.md, FJ4", label: "the ice at 240 K" },
    use: { f12: ["limit", "The cube's ice cannot be laid from this law at the temperatures of real ice."] } });

  const [liqE, liqRho, liqReal, realLiq] = pick(told, /\| liquid at 300 K, kJ\/mol a molecule; g\/cm³ \|[^|]*\| −([\d.]+); ([\d.]+) \| −([\d.]+); ([\d.]+) \|/, whose);
  const slab = text("slab"), [count, slabPs] = pick(slab, /two slabs side by side: (\d+) molecules, \d+ ps at 500 K, then (\d+) ps at 300 K/, "slab.txt");
  const [rhoOff] = pick(told, /it stands: [\d.]+ ± ([\d.]+), and the energy is less deep/, whose);
  statement("joined.liquid", { found, about: "the liquid of the kernel's own water at 300 K, under the joined law",
    says: `At 300 K the liquid of the joined law is ${(100 * (liqRho / realLiq - 1)).toFixed(0)}% denser than real water: ` +
      `${Number(liqRho).toFixed(2)} g/cm³ beside ${Number(realLiq).toFixed(3)}. It is bound by ${Number(liqE).toFixed(1)} kJ/mol a ` +
      `molecule, and real water by ${Number(liqReal).toFixed(1)}.`,
    when: `${BASIS} The reading is the middle half of a slab of ${count} molecules with two free sides, the mean from 100 to ` +
      `${slabPs} ps, and its error of ${rhoOff} g/cm³ is the spread of means of 10 ps. It is one walk. Real water's numbers ` +
      `are from published tables, with its nuclei's own motion in them. The law's known misses are stated beside it: the ` +
      `reach of its charges, the space's own limit and the arms held rigid.`,
    grounds: [ran("slab", "the slab"), file("run", kernel(whose), "real water's numbers beside it"), ...run, own("rests_on", "joined.fit"),
      own("mentions", "trio.liquid", "the slab under the law of the least space")],
    wrong_if: "grow5j.mjs --slab, run again on these bytes, reads the slab at another density past its error.",
    numbers: [num("density", liqRho, "g/cm³"), num("its error", rhoOff, "g/cm³"), num("real water's density", realLiq, "g/cm³"),
      num("energy", `-${liqE}`, "kJ/mol a molecule"), num("real water's energy", `-${liqReal}`, "kJ/mol a molecule"),
      num("molecules", count, "molecules")],
    native: { id: "JOINED.md, FJ3", label: "the slab" },
    use: { f12: ["premise", "The liquid that the cube's next sheet is laid from, and how far it stands from real water."] } });

  const [reach, reachIce] = pick(told, /\*\*red\*\*: −([\d.]+) MPa off the whole sum across a liquid, the bar 6; −([\d.]+) across an ice/, whose);
  statement("joined.reach", { found, about: "the reach of the charges in the joined law",
    says: `The clouds that end the joined law's charges at 14 bohr hold a liquid ${Number(reach).toFixed(0)} MPa tighter than ` +
      `the whole sum of the same charges. The bar was 6, and it is not met.`,
    when: `Across an ice the same reading is ${reachIce} MPa. The whole sum is the gate's own arithmetic over 600 molecules in four ` +
      `frames each. The form was chosen at a smaller charge, where it left 0.1 MPa. The liquid's stiffness makes the push about ` +
      `one part in a hundred of its density. A sum over waves of what the clouds leave out brings it to 7 to 9 MPa on trial, and it is not in the kernel.`,
    grounds: [ran("gate", "the gate's reading"), file("run", kernel("gate5j.mjs"), "the whole sum"), file("run", mod, "the module that ran"),
      own("control", "joined.plants")],
    wrong_if: "gate5j.mjs, run again on these bytes, reads the push inside the bar.",
    numbers: [num("the push off the whole sum, liquid", `-${reach}`, "MPa"), num("the push off the whole sum, ice", `-${reachIce}`, "MPa"),
      num("the bar", 6, "MPa")],
    native: { id: "JOINED.md, J5", label: "the reach" },
    use: { f12: ["limit", "The part of the cube's density that the law's own cut makes, and the wire that closes it."] } });

  const [ratio, , , ms5, ms4] = pick(told, /\| FJ1 the step over law 4's[^|]*\|[^|]*\|[^|]*\| ([\d.]+), ([\d.]+) and ([\d.]+): ([\d.]+) ms against ([\d.]+) \|/, whose);
  const [ps5, ps4] = pick(told, /([\d.]+) s a picosecond against ([\d.]+); clocks of one/, whose);
  statement("joined.cost", { found, what: "instrument", about: "a step of the kernel's water under the joined law",
    says: `The kernel steps 1,200 molecules under the joined law in ${ms5} ms, ${ratio} times the law before it. At the clocks that ` +
      `the kernel picks for itself a picosecond takes ${ps5} s of processor, and ${ps4} under the law before.`,
    when: "The medians of five processes, in seconds of processor, on one machine with other work running beside them. The picked " +
      "clocks push the far pairs every 10 fs, and the near pairs and the third water every 5.",
    grounds: [ran("step", "the medians"), file("run", kernel("step_time5j.mjs"), "what times them"), file("run", mod, "the module that was timed"),
      own("control", "joined.bits"), own("rests_on", "looks.clocks", "the clocks")],
    wrong_if: "step_time5j.mjs, run again on this machine with no other work running, reads longer medians.",
    numbers: [num("a step under the joined law", ms5, "ms"), num("a step under the law before", ms4, "ms"),
      num("a picosecond at the picked clocks", ps5, "s"), num("a picosecond under the law before", ps4, "s")],
    native: { id: "JOINED.md, FJ1", label: "cost" },
    use: { f12: ["background", "What a step of the cube's water costs on the wider solves."] } });

  const seatLean = path.join(ROOT, "lean/CIRISHolon/Seat.lean");
  if (fs.existsSync(seatLean)) statement("joined.seat", { found, kind: "proof", about: "lean/CIRISHolon/Seat.lean",
    says: "A push on a point that a rigid molecule carries is the same as three pushes on its atoms. When the weights add to " +
      "one, the three have the sum, the turning and the work of the one.",
    when: "The theorem is about a point at fixed weights of the three atoms. It says nothing of where the charge of a real molecule sits.",
    grounds: [file("proof", seatLean, "with no sorry; the axioms are propext, Classical.choice and Quot.sound"),
      file("run", kernel(whose), "the force as the energy's slope in the module")],
    wrong_if: "The Lean compiler refuses the file.",
    native: { id: "Seat.lean", label: "CIRISHolon.Seat" },
    use: { f12: ["premise", "Why the kernel can seat a charge off the atoms and keep its step."] } });

  const trial = kernel("cube_trials/deltas5.json"), ledger = kernel("DELTAS.md");
  if (!fs.existsSync(trial) || !fs.existsSync(ledger)) left.push("joined.cube (engine/kernel/cube_trials/deltas5.json is absent)");
  else {
    const T = read(trial), pool = T.scenes.oneatm.last.law5, of = (w) => T.properties.find((p) => p.what === w), still = T.beats27.scenes.find((x) => x.scene === "still");
    const all = (s) => pick(s.replace(/,/g, ""), /(-?[\d.]+)(?: ± ([\d.]+))?/, "deltas5.json").map(Number), first = (s) => all(s)[0];
    const [boils, boilsBy] = all(of("liquid boils at 1 atm").law5), [dense, denseBy] = all(of("density of the liquid, 300 K and 1 atm").law5);
    const real = { boils: first(of("liquid boils at 1 atm").real), dense: first(of("density of the liquid, 300 K and 1 atm").real) };
    const melts = Number(pick(of("ice melts at 1 atm").law5, /at (\d+) K or under: a bound/, "deltas5.json")[0]);
    if (pool.ice !== 0 || pool.steam > 1e-6 || Math.abs(pool.left - 1) > 1e-6) throw new Error("deltas5.json: the pool at one atmosphere is not whole and liquid");
    statement("joined.cube", { found, about: "the cube on a sheet of the kernel's own water under the joined law",
      says: `On a sheet laid from walks of the joined law the cube's pool at 300 K and one atmosphere is liquid, and liquid is ` +
        `its stable form there. All of it stands after ${Math.round(pool.t)} s. It boils at ${boils} ± ${boilsBy} K, and real water at ${real.boils} K.`,
      when: `It is a trial, on a first pass of the walks: a quarter of each span and one laying. The liquid is ${big(dense)} ± ${denseBy} ` +
        `kg/m³ and real water ${real.dense}. The ice melts at ${melts} K or under, and the sheet's ice is tied at that bound. The sheet is ` +
        "red in its gate at the cold end.",
      grounds: [file("run", trial, "the readings and the scenes"), file("run", ledger, "every difference beside real water"),
        file("run", kernel("cube5.mjs"), "the program that runs the two cubes"), file("run", kernel("kernel_s5h.wasm"), "the engine of the cube"),
        own("rests_on", "joined.fit"), own("rests_on", "cells.speed", "the clock it runs on"), own("mentions", "sheet.known", "the program that lays the sheet")],
      wrong_if: "The cube on a certified sheet of this law boils away or freezes at 300 K and one atmosphere.",
      numbers: [num("the liquid boils", boils, "K"), num("its error", boilsBy, "K"), num("real water boils", real.boils, "K"),
        num("the liquid's density", dense, "kg/m³"), num("real water's", real.dense, "kg/m³"), num("the ice melts at this or under", melts, "K"),
        num("a second of it at rest, 27 composites a side", still.law5[0], "s of host")],
      native: { id: "DELTAS.md, parts 2 and 3", label: "the ledger" },
      use: { f12: ["premise", "The cube on the kernel's own water with its ice on the sheet, and what is left beside real water."] } });
    link("trio.cube", "led_to", "joined.cube", "The first cube on the third's law named the wider space as its next wire, and this cube stands on it.", "joined");
  }

  statement("joined.gap_owed", { found, kind: "question", about: "the liquid of the kernel's own water beside real water",
    says: "Which of the parts that the joined law leaves out carry its liquid's extra density and its ice's early melting?",
    when: "Four are named: the charges past their clouds, the limit of the electrons' space, the arms held rigid, and the nuclei's own motion.",
    grounds: [own("rests_on", "joined.liquid", "the liquid"), own("rests_on", "joined.ice_melts", "the ice"), own("rests_on", "joined.reach", "the reach"),
      file("source", kernel(whose), "what is owed upward")],
    wrong_if: "A record holds the liquid and the ice of a law with the four parts in it.",
    decided_by: "Each part solved by the kernel, laid in the law's maps under its own name, and the same walks run again.",
    native: { id: "S5J_RESULTS.md, Owed upward", label: "the gap" },
    use: { f12: ["limit", "Until then the cube's water is denser than real water by this law's own miss."] } });
  link("wide.exact", "led_to", "joined.fit", "Waters solved in the wider space give the pairs and the thirds that two calls make a law of the step.", "joined");
  link("trio.row_owed", "led_to", "joined.fit", "The question of a wider space is answered in part: the law stands on it.", "joined");
}

// ================================================================ the whole liquid answers: kernel_s5u.wasm
// The readings are S5U_RESULTS.md's; the walks are s5u_runs/out's logs.
function whole(mod) {
  const log = (f) => kernel(`s5u_runs/out/${f}.txt`), whose = TIER.whole.results;
  const told = results("whole").replaceAll("−", "-"), found = since(kernel(whose), TODAY), bare = (x) => x.replace("-", "");
  checks("whole", found);
  const ran = (f, what) => file("run", log(f), what), res = file("run", kernel(whose), "the record of the tier");
  const run = [file("run", kernel("grow5u.mjs"), "the program that ran it"), file("run", mod, "the module that ran"), own("control", "whole.bits")];
  const BASIS = "Each molecule is rigid and of the solve's own shape, and the nuclei are classical.";
  const row = (what) => pick(told, new RegExp(`\\| ${what} \\| [^|]* \\| (\\d+\\.\\d+)(?: ± (\\d+\\.\\d+))? \\| (-\\d+\\.\\d+)(?: ± (\\d+\\.\\d+))? \\| (\\d+\\.\\d+); (-\\d+\\.\\d+) \\|`), whose);

  const [pairs, thirds] = pick(told, /holds ([\d,]+) pairs and ([\d,]+) triples, each solved by the kernel/, whose).map((x) => x.replace(/,/g, ""));
  const [doubt, push] = pick(told, /\| U7 the doubt \| (\d+\.\d+) kJ\/mol and (\d+\.\d+) MPa/, whose);
  statement("whole.fit", { found, about: "the kernel's sixth law of water, formed from its own solves",
    says: `One call of the kernel forms its law of water from ${big(pairs)} pairs and ${big(thirds)} triples that it solved. Every ` +
      `molecule of a liquid bends once, in the field of all the others, and the charges and the far pull have no end. The law ` +
      `says its own doubt: ${doubt} kJ/mol a molecule of the liquid.`,
    when: `${BASIS} The pairs are by CCSD(T) with their space's limit. The triples are by second order, and the far pull's own third ` +
      `stands for what CCSD(T) adds to them. Both hold what the molecules' arms answer, from an older function. The doubt is what the ` +
      `triples leave open in the near third, and ${push} MPa of push goes with it. The kinds of number and their cuts are declared, ` +
      `and no measured number of water is read.`,
    grounds: [res, file("run", kernel("map5u.json"), "the solved pairs and triples"), ran("fit", "the fits' lines"), ...run,
      own("rests_on", "joined.fit", "the law before it"), own("rests_on", "limit.rows", "the space's limit of the pairs"),
      own("rests_on", "arms.pairs", "what the arms answer")],
    wrong_if: "u_fit, run again on these bytes, or a second arithmetic on the same rows, reads another doubt.",
    numbers: [num("pairs", pairs, "pairs"), num("triples", thirds, "triples"), num("the doubt of the energy", doubt, "kJ/mol a molecule"),
      num("the doubt of the push", push, "MPa")],
    native: { id: "WHOLE.md, B3 to B9", label: "the law and its fits" },
    use: { f12: ["premise", "The law of the cube's water, with no cut on its field, as a remainder of the tier below."] } });

  const [fresh, least, most, mean, lean] = pick(told, /(\d+) triples of a walk, solved after it, miss each shell by (\d+\.\d+) to (\d+\.\d+) of the shell's own error, the bar 1\.5; in the mean (-\d+\.\d+) kJ\/mol a molecule and (-?\d+) MPa/, whose);
  const [first, of, red] = pick(told, /Law 6 on ([\d,]+) triples read (\d+) of its own walk's next ones, and the nearest shell missed by (\d+\.\d+) times its own error/, whose);
  statement("whole.unseen", { found, about: "the sixth law on triples that its own walk visits",
    says: `The kernel's sixth law reads ${fresh} triples of its own walk, solved after it, within ${most} times the error of their ` +
      `shell. The bar set before the run was 1.5.`,
    when: `Six shells by the middle side, to 5.6 Å, and the least miss is ${least}. In the mean the misses are ${mean} kJ/mol a molecule of ` +
      `the liquid. It is the second round. The first, on ${first} triples, missed the nearest shell by ${red} times its error over ` +
      `${of} triples, and they joined the map.`,
    grounds: [file("run", kernel("s5u_runs/round.json"), "the round's shells"), res, ...run, own("rests_on", "whole.fit")],
    wrong_if: "gate5u.mjs, run again on these bytes, reads a shell past the bar, or a new round does.",
    numbers: [num("the largest miss", most, "of the shell's own error"), num("the bar", 1.5, "of the shell's own error"),
      num("triples", fresh, "triples"), num("the mean miss", mean, "kJ/mol a molecule"), num("its push", lean, "MPa")],
    native: { id: "WHOLE.md, U5", label: "the walk's own" },
    use: { f12: ["premise", "How near the law of the cube's water stands to its solves, where the water goes."] } });

  const [liq, ice] = pick(told, /the charges' push is off the whole sum by (\d+\.\d+) MPa in the liquid and (\d+\.\d+) in the ice, the bar 3/, whose);
  statement("whole.reach", { found, about: "the reach of the charges under the sixth law",
    says: `The kernel's near clouds and its few waves hold the push of the charges within ${liq} MPa of their whole sum across a ` +
      `liquid, and within ${ice} across an ice. The bar was 3. The law before it stood 28.9 off.`,
    when: "Four frames of 600 molecules each. The whole sum is the gate's own arithmetic, with waves up to 0.62 a bohr. The kernel keeps " +
      "those under 0.36.",
    grounds: [res, file("run", kernel("gate5u.mjs"), "the whole sum"), file("run", mod, "the module that ran"), own("control", "whole.plants"),
      own("mentions", "joined.reach", "the same reading under the law before it")],
    wrong_if: "gate5u.mjs, run again on these bytes, reads the push past the bar.",
    numbers: [num("the push off the whole sum, liquid", liq, "MPa"), num("the push off the whole sum, ice", ice, "MPa"), num("the bar", 3, "MPa")],
    native: { id: "WHOLE.md, U3", label: "the reach" },
    use: { f12: ["premise", "The cut of the field no longer moves the density of the cube's water."] } });

  const [rho, rhoOff, e, eOff, realRho, realE] = row("liquid at 300 K");
  statement("whole.liquid", { found, about: "the liquid of the kernel's own water at 300 K, under the sixth law",
    says: `At 300 K the liquid of the kernel's sixth law is ${(100 * (rho / realRho - 1)).toFixed(1)}% denser than real water: ` +
      `${Number(rho).toFixed(3)} g/cm³ beside ${realRho}. The law before it stood 10% over.`,
    when: `${BASIS} The reading is the middle half of a slab of 600 molecules with two free sides, over 200 ps less its first three tenths. ` +
      `It is one walk. It is bound by ${bare(e)} kJ/mol a molecule, and on trial the nuclei's own motion takes 5.9 of that off. Real water's ` +
      `numbers are from published tables, with that motion in them.`,
    grounds: [ran("liquid300", "the slab"), res, ...run, own("rests_on", "whole.fit"), own("control", "whole.known", "the same walk on a published water")],
    wrong_if: "grow5u.mjs --slab, run again on these bytes, reads the slab at another density past its error.",
    numbers: [num("density", rho, "g/cm³"), num("its error", rhoOff, "g/cm³"), num("real water's density", realRho, "g/cm³"),
      num("energy", e, "kJ/mol a molecule"), num("its error", eOff, "kJ/mol a molecule"), num("real water's energy", realE, "kJ/mol a molecule")],
    native: { id: "WHOLE.md, FU2", label: "the slab" },
    use: { f12: ["premise", "The liquid that the cube's next sheet is laid from, and how far it stands from real water."] } });

  const [k6, k6off] = pick(told, /It reads (\d+\.\d+) ± (\d+\.\d+) g\/cm³ under law 6 at 300 K over 100 ps, and its published density is 0\.997/, whose);
  statement("whole.known", { found, what: "instrument", about: "the kernel's fit and walk on a published rigid water",
    says: `The kernel's fit, clocks and slab, given a published rigid water in the place of every solve, read its liquid at ` +
      `${Number(k6).toFixed(3)} g/cm³. Its published density is 0.997.`,
    when: "The water is TIP4P/2005 at 300 K, on the places of the law's own map, with 600 pairs of its own wall beside them. The " +
      "slab has 600 molecules, and the walk is 100 ps less its first three tenths. The law's own map holds no number of that water.",
    grounds: [ran("known", "the slab"), file("run", kernel("map5u.mjs"), "what lays the published water"), res, ...run],
    wrong_if: "grow5u.mjs --slab on a map of map5u.mjs --known reads that water past its error from its published density.",
    numbers: [num("density read", k6, "g/cm³"), num("its error", k6off, "g/cm³"), num("the published density", 0.997, "g/cm³")],
    native: { id: "WHOLE.md, B13", label: "the control" },
    use: { f8: ["premise", "A control with a known answer: what the slab reads is the law's and not the walk's."] } });

  const [iceRho, iceOff, iceE, , realIce] = row("ice at 240 K");
  statement("whole.ice", { found, about: "ice of the kernel's own water at 240 K, under the sixth law",
    says: `At 240 K the ice of the kernel's sixth law stands through 50 ps, at ${Number(iceRho).toFixed(3)} g/cm³. Real ice has ` +
      `${Number(realIce).toFixed(2)}. The ice of the law before it melted there.`,
    when: `${BASIS} The column has 600 molecules, two free ends and a side of 22.3 Å, and it is one walk. The density is by the rise of its cells. It is ` +
      `bound by ${bare(iceE)} kJ/mol a molecule. No melting point is read.`,
    grounds: [ran("ice240", "the column"), res, ...run, own("rests_on", "whole.fit"), own("mentions", "joined.ice_melts", "the ice of the law before it")],
    wrong_if: "grow5u.mjs --slab --ice, run again on these bytes, melts at 240 K within 50 ps.",
    numbers: [num("density", iceRho, "g/cm³"), num("its error", iceOff, "g/cm³"), num("real ice's density", realIce, "g/cm³"), num("energy", iceE, "kJ/mol a molecule")],
    native: { id: "WHOLE.md, FU4", label: "the ice at 240 K" },
    use: { f12: ["premise", "The cube's ice can be laid from this law at a temperature of real ice."] } });

  const [restRho, , restE, , realRest, realRestE] = row("ice at rest");
  statement("whole.ice_at_rest", { found, about: "ice of the kernel's own water at rest, under the sixth law",
    says: `At rest the ice of the kernel's sixth law has ${Number(restRho).toFixed(3)} g/cm³, and real ice ${Number(realRest).toFixed(3)}. It is ` +
      `bound by ${bare(restE)} kJ/mol a molecule, and real ice by ${bare(realRestE)}.`,
    when: `${BASIS} The energy is the inside of a column, the difference of two heights at five sides. The law holds what the molecules' arms ` +
      `answer, and their zero-point motion softens in it. Real ice's column has its nuclei's own motion taken out, so the two energies ` +
      `do not hold the same.`,
    grounds: [ran("cold", "the sides"), res, ...run, own("rests_on", "whole.fit"), own("mentions", "joined.ice_at_rest", "the same lattice under the law before it")],
    wrong_if: "grow5u.mjs --cold, run again on these bytes, reads another least.",
    numbers: [num("density at rest", restRho, "g/cm³"), num("energy at rest", restE, "kJ/mol a molecule"), num("real ice's density at rest", realRest, "g/cm³"),
      num("real ice's energy at rest", realRestE, "kJ/mol a molecule")],
    native: { id: "WHOLE.md, FU5", label: "the ice at rest" },
    use: { f12: ["premise", "The bench's ice under the whole law."] } });

  const [ps6, ps5] = pick(told, /\| 7 \| \*\*missed\*\*: (\d+\.\d+) beside law 5's (\d+\.\d+) \|/, whose);
  const [wholeMs, nearMs] = pick(told, /A whole look is (\d+\.\d+) ms with 145 waves, a near one (\d+\.\d+), and a beat of 10 fs has one of each/, whose);
  statement("whole.cost", { found, what: "instrument", about: "a picosecond of the kernel's water under the sixth law",
    says: `The kernel walks 1,200 molecules a picosecond under its sixth law in ${ps6} s of a processor. The bar was 7, and it is ` +
      `missed. The law before it takes ${ps5}.`,
    when: `The clocks are those the kernel picks for itself. A look at the whole field takes ${wholeMs} ms and a near one ${nearMs}, and a beat of ` +
      `10 fs has one of each. The medians of five processes on one machine with other work running beside them.`,
    grounds: [ran("step", "the medians"), file("run", kernel("step_time5u.mjs"), "what times them"), file("run", mod, "the module that was timed"),
      own("control", "whole.bits"), own("rests_on", "looks.clocks", "the clocks")],
    wrong_if: "step_time5u.mjs, run again on this machine with no other work running, reads a longer median.",
    numbers: [num("a picosecond under the sixth law", ps6, "s"), num("the bar", 7, "s"), num("a picosecond under the law before", ps5, "s"),
      num("a whole look", wholeMs, "ms"), num("a near look", nearMs, "ms")],
    native: { id: "WHOLE.md, FU1", label: "cost" },
    use: { f12: ["background", "What a picosecond of the cube's water costs with its field whole."] } });

  const [many, miss, asked] = pick(told, /the (\d+) of them under 3\.2 Å miss it by (\d+\.\d+) kJ\/mol rms, of (\d+\.\d+) asked/, whose);
  const [one, two] = pick(told, /the words move the liquid of trial walks of 75 ps from 1\.029 to (\d+\.\d+) and to (\d+\.\d+) g\/cm³/, whose);
  const [three, missed, wanted] = pick(told, /and (\d+) fresh triples miss it by (\d+\.\d+) kJ\/mol rms, of (\d+\.\d+)\./, whose);
  statement("whole.arms_owed", { kind: "question", found, about: "what the arms of two and of three close water molecules answer in the liquid",
    says: "How much do the arms of two and of three close water molecules answer to one another in the liquid of the kernel's own water, " +
      "and how far does it move the liquid's density?",
    when: `The words of the arms in the law come from a function of 120 pairs of an older law's walk, and from one share of a triple's third. ` +
      `${many} fresh pairs of the liquid under 3.2 Å miss theirs by ${miss} kJ/mol, where they ask ${asked}. ${three} fresh triples miss theirs ` +
      `by ${missed}, of ${wanted}. Formed anew in two ways, the pairs' words move the liquid of trial walks of 75 ps to ${one} and to ${two} ` +
      `g/cm³, from 1.029.`,
    grounds: [file("run", kernel("s5u_runs/arms_fresh.json"), "the fresh pairs and triples, their answers and their words"), res, own("rests_on", "arms.pairs", "the function"),
      own("rests_on", "arms.third", "the share")],
    wrong_if: "The fresh pairs and triples, solved again, stand at their words.",
    decided_by: "The arms' answers of 360 pairs that the law's doubt chooses and of 592 twins drawn from its liquid, solved by the kernel, and a walk on the words formed from them.",
    native: { id: "S5U_RESULTS.md", label: "what is left, by name" },
    use: { f12: ["limit", "The least tested piece of the law that the cube's next sheet is laid from."] } });

  const far = path.join(ROOT, "lean/CIRISHolon/FarThird.lean");
  if (fs.existsSync(far)) statement("whole.far_third", { found: since(far, TODAY), kind: "proof",
    about: "lean/CIRISHolon/FarThird.lean root_third, pair_has_none, flat, walk_home, c9_of_c6",
    says: "What three far molecules hold past their pairs has one number, and the pull of a pair with the bending of one molecule " +
      "gives it: three quarters of the bending times that pull. Two molecules alone show nothing of it.",
    when: "Each molecule is one cloud that answers a field evenly at one frequency, and the third look at their shared rest energy is taken. " +
      "Three steps from cloud to cloud come home only among three. The theorem says nothing of near molecules.",
    grounds: [file("proof", far, "the five theorems, with no sorry; the axioms are propext, Classical.choice and Quot.sound")],
    wrong_if: "The Lean compiler refuses the file, or #print axioms names one past the standard three.",
    native: { id: "c9_of_c6", label: "CIRISHolon.FarThird" },
    use: { f12: ["premise", "Why the far third of the cube's water has a strength and no choice in it."] } });
  const sums = path.join(ROOT, "lean/CIRISHolon/WholeWater.lean");
  if (fs.existsSync(sums)) statement("whole.counted_once", { found: since(sums, TODAY), kind: "proof",
    about: "lean/CIRISHolon/WholeWater.lean two, three, whole, blind",
    says: "A law may take its pairs from solves and let the whole liquid answer at once, and count nothing twice. Two molecules then " +
      "read their solve, whatever the answer is, and any set reads its pairs and the answer's own parts of three and more.",
    when: "The answer is any number of a finite set that is nothing on one molecule, and the law of a set is its pairs' solves less their " +
      "own answers and then the set's answer. The theorem says nothing of how good an answer is.",
    grounds: [file("proof", sums, "two, three, whole and blind, with no sorry; the axioms are propext, Classical.choice and Quot.sound"),
      file("run", kernel("gate5u.mjs"), "the pass read beside the solves in the module")],
    wrong_if: "The Lean compiler refuses the file, or #print axioms names one past the standard three.",
    native: { id: "whole", label: "CIRISHolon.WholeWater" },
    use: { f12: ["premise", "Why the kernel can bend its whole liquid at once and still hold every pair to its solve."] } });

  link("joined.reach", "led_to", "whole.reach", "The red reading asked for the waves, and they are in the law.", "whole");
  link("joined.gap_owed", "led_to", "whole.liquid", "The question named the wires; this liquid has them.", "whole");
  link("arms.pairs", "led_to", "whole.arms_owed", "The function of the arms, read where the liquid goes.", "whole");
  link("whole.ice", "qualifies", "joined.ice_melts", "The same lattice at the same temperature stands under the next law.", "whole");
}

// ================================================================ the nuclei's motion in counts: kernel_s5n.wasm
// The unit of action and the three moments are read from the module, and the exact number of a free turning body is
// formed from them here (COUNT.md, N5). A kJ/mol is 100 u Å²/ps².
async function motion(mod) {
  const S = await import(pathToFileURL(kernel("scripts5n.mjs")).href);
  const wasm = new WebAssembly.Module(fs.readFileSync(mod)), at = S.regions(mod);
  const { X, d } = S.run(wasm, at, "free", S.hashes(wasm)).m;
  const act = X.u_action(), I = [0, 1, 2].map((a) => d.getFloat64(at.UW5 + 64 + 8 * a, true));
  const others = (a) => I[(a + 1) % 3] * I[(a + 2) % 3];
  const exact = -(100 * act * act / 24) * I.reduce((s, x, a) => s + 2 / x - x / others(a), 0);
  const seen = evidence("motion_read.json", { reads: `engine/kernel/${TIER.motion.module}`, module_sha256: sha(mod),
    calls: "the script free of pins5n.json", unit_of_action_kj_mol_ps: act, moments_u_angstrom2: I,
    free_turning_exact_kj_mol: exact });
  const found = since(kernel(TIER.motion.results), read(seen).day), text = results("motion");
  checks("motion", found);
  const res = file("run", kernel(TIER.motion.results), "the record of the gate's readings"), mod_ = file("run", mod,
    "the module that was read");
  const run = [file("run", seen, "make_records.mjs's reading of the module's exports"), mod_, own("control", "motion.bits")];
  const PLACE = "Rigid waters on the walk of S5 under law 3, six motions a molecule read at every second step of 2.5 fs, " +
    "the last 256 readings kept.";

  statement("motion.counts", { found, about: "the nuclei's motion in the walk, counted in the kernel",
    says: `The kernel hears its own walk and counts the nuclei's motion in units of its frequency times Planck's ` +
      `constant. The unit of action it forms from the law's own units and the electron's mass is ${act.toFixed(7)} ` +
      "kJ/mol·ps.",
    when: `${PLACE} The count is put on the read and not in the force: the walk ends at the same places, velocities ` +
      "and forces as the walk unheard. The electron's mass over the unit of mass is measured, and the atom's tier has it.",
    grounds: [res, ...run, own("rests_on", "nucleus.mass", "the masses that travel and turn"),
      own("mentions", "grown.step", "the step of the walk that is heard")],
    wrong_if: "u_action on these bytes reads another number, or a walk that is heard ends at other bytes than the same " +
      "walk unheard.",
    numbers: [num("the unit of action", act.toFixed(7), "kJ/mol ps")],
    native: { id: "COUNT.md, section 1", label: "what it does" },
    use: { f12: ["premise", "The cube's water has its atoms classical, and this is the read that holds their motion in " +
      "counts."] } });
  const bounds = path.join(ROOT, "lean/CIRISHolon/Count.lean");
  if (fs.existsSync(bounds)) statement("motion.bounds", { found: since(bounds, TODAY), kind: "proof",
    about: "lean/CIRISHolon/Count.lean free_le, energy_ge_half, energy_ge_one, heat_lt_one, spectrum_free, spectrum_heat",
    says: "A motion held in counts has a free energy over the classical one's, and never past the first order in the square of the " +
      "unit of action. It holds at least half a count, and takes less heat than the classical motion does.",
    when: "The motion is a spring of one frequency, or any shares over any frequencies, at any temperature. The theorem says nothing of " +
      "how a liquid whose motions are no springs answers the count.",
    grounds: [file("proof", bounds, "free_pos, free_le, free_slope, energy_ge_half, energy_ge_one, heat_pos, heat_lt_one, spectrum_free " +
      "and spectrum_heat, with no sorry; the axioms are propext, Classical.choice and Quot.sound")],
    wrong_if: "The Lean compiler refuses the file, or #print axioms names one past the standard three.",
    native: { id: "free_le", label: "CIRISHolon.Count" },
    use: { f12: ["premise", "The count can move the cube's water one way alone: more energy, more push, less heat taken up."] } });
  const meanLean = path.join(ROOT, "lean/CIRISHolon/Mean.lean"), spreadLean = path.join(ROOT, "lean/CIRISHolon/Spread.lean");
  const LEAN_PROVED = "with no sorry; the axioms are propext, Classical.choice and Quot.sound";
  const LEAN_REFUSED = "The Lean compiler refuses the file, or #print axioms names one past the standard three.";
  if (fs.existsSync(meanLean)) {
    statement("motion.mean", { found: since(meanLean, TODAY), kind: "proof",
      about: "lean/CIRISHolon/Mean.lean free_slope, free_concave, le_start, end_le, columns_miss, mean_miss, middle_miss, fourth_mean",
      says: "Along the road from the classical walk to the counted one the free energy's slope is the mean of what the count adds, " +
        "and the free energy bends down. The start of the road reads too much and the end too little. The mean of the two ends " +
        "misses by no more than β²·w³/48, and one look at the middle by no more than β²·w³/96. The mean of the classical and the " +
        "counted column misses by at least what the end reads past half of the start's reading.",
      when: "The places are a finite set weighed by exp(−β(V + l·D)). The three bounds with w hold where D lies within a width w at " +
        "every place. The theorem says nothing of the D that a liquid's walk reads.",
      grounds: [file("proof", meanLean, "free_slope, free_concave, le_start, end_le, mean_miss_ends, columns_miss, start_miss, " +
        `mean_miss, middle_miss, fourth_mean, gathered and gathered_all, ${LEAN_PROVED}`)],
      wrong_if: LEAN_REFUSED,
      native: { id: "mean_miss", label: "CIRISHolon.Mean" },
      use: { f12: ["premise", "The cube's classical and counted waters stand on either side of real water, and this is what a mean of " +
        "the count's two ends holds and what a mean of the two columns does not."] } });
    link("motion.bounds", "led_to", "motion.mean", "The bounds hold the count at one end of the road, and the mean is of its two ends.");
  }
  if (fs.existsSync(spreadLean)) {
    statement("motion.spread_spring", { found: since(spreadLean, TODAY), kind: "proof",
      about: "lean/CIRISHolon/Spread.lean spring_sides, spring_push, springs_sides, springs_push, laid_width, counted_width",
      says: "The mean of a spring's two sides, laid off by s, is the spring raised by k s²/2 at every place, and the mean of the two " +
        "pushes is the push at the walker's own place. The spread walk moves a spring's walker as the classical walk does. Laid off " +
        "by the count's own width the walker has the counted spring's width.",
      when: "The law is a spring, or any number of springs that answer one another. The theorem says nothing of a well that is no " +
        "spring.",
      grounds: [file("proof", spreadLean, `spring_sides, spring_push, springs_sides, springs_push, laid_width and counted_width, ${LEAN_PROVED}`)],
      wrong_if: LEAN_REFUSED,
      native: { id: "spring_push", label: "CIRISHolon.Spread" },
      use: { f12: ["premise", "A molecule of the cube's water that keeps its spread through the walk holds a spring's count exactly."] } });
    statement("motion.three_values", { found: since(spreadLean, TODAY), kind: "proof",
      about: "lean/CIRISHolon/Spread.lean gauss_fourth, gauss_sixth, coin_gauss, coin_fourth, two_values, three_gauss, three_sixth",
      says: "A coin's two lay-offs hold a Gaussian's means through the third power. Their mean of the fourth power is s⁴ where the " +
        "Gaussian's is 3 s⁴, and no draw of two values holds the Gaussian's means through the fourth power. Three values, −√3 s, 0 " +
        "and √3 s with the weights 1/6, 2/3 and 1/6, hold them through the fifth power. Their mean of the sixth power is 9 s⁶ where " +
        "the Gaussian's is 15 s⁶.",
      when: "The Gaussian is Mathlib's gaussianReal of mean 0 and variance s². The law is a sum of powers of the lay-off, through the " +
        "third for a coin and through the fifth for three values.",
      grounds: [file("proof", spreadLean, "gauss_step, gauss_fourth, gauss_sixth, coin_gauss, coin_fourth, coin_short, two_fourth, " +
        `two_values, three_gauss, three_sixth, coin_law and three_law, ${LEAN_PROVED}`)],
      wrong_if: LEAN_REFUSED,
      native: { id: "two_values", label: "CIRISHolon.Spread" },
      use: { f12: ["limit", "A draw of two sides reads a well's fourth power at a third of the Gaussian's reading, and three values " +
        "read it whole."] } });
    statement("motion.three_waters", { found: since(spreadLean, TODAY), kind: "proof",
      about: "lean/CIRISHolon/Spread.lean word_add_lt, word_equal, word_sum_lt, no_table, count_add_lt, count_sum_lt, count_no_table, free_stiff",
      says: "The zero-point word of summed springs is less than the sum of the words, and n equal springs hold √n words. At every " +
        "frequency and temperature the count's free energy of summed springs is less than the sum of the free energies. No table of " +
        "one number a neighbour holds either for a molecule with two neighbours. For a stiff turning the count's free energy is the " +
        "zero-point word in kT less ln 2h, and a part that dies as h grows.",
      when: "Each neighbour gives one motion a spring over 0 and the springs sum as numbers. The theorem says nothing of six motions " +
        "whose springs sum as matrices.",
      grounds: [file("proof", spreadLean, "root_add_lt, word_add_lt, word_sum_lt, word_equal, word_four, no_table, wider_lt_free, " +
        `ratio_falls, count_add_lt, count_sum_lt, count_no_table and free_stiff, ${LEAN_PROVED}`)],
      wrong_if: LEAN_REFUSED,
      native: { id: "count_sum_lt", label: "CIRISHolon.Spread" },
      use: { f12: ["premise", "What the count adds to a molecule of the cube's water is read on its summed springs among three waters " +
        "or more, and no table of pairs holds it."] } });
    if (fs.existsSync(meanLean)) link("motion.mean", "led_to", "motion.spread_spring",
      "The mean of the road's two ends is kept in the walk as the mean of two sides.");
    link("motion.three_values", "qualifies", "motion.spread_spring", "Two sides are exact for a spring and short at a well's fourth power.");
  }
  const bathLean = path.join(ROOT, "lean/CIRISHolon/Bath.lean");
  if (fs.existsSync(bathLean)) {
    statement("motion.bath_middle", { found: since(bathLean, TODAY), kind: "proof",
      about: "lean/CIRISHolon/Bath.lean mid_keeps, mid_place, end_place, end_place_iff",
      says: "One spring walked by the kernel's step with the bath's draw in the middle of the move has its places " +
        "at the step at V/w² exactly, at every step and every rate of the bath. With the draw at the step's end " +
        "the places stand at (1 + e)²/(2(1 + e) − (w t)²) of that, which is 1 only where 1 − e² = (w t)².",
      when: "The spring has the frequency w and the mass 1, t is the step and V is the bath's kT over the mass. " +
        "The bath's draw takes the velocity to e times itself and adds a draw of its own, and a rate of the bath " +
        "is a value of e. The places are the mean of x² among the three moments that a whole step keeps. The first " +
        "result holds where w is not 0, and the second where t and V are not 0 too and e is not 1. The theorem " +
        "says nothing of a well that is no spring, nor of how a walk comes to the moments that its step keeps.",
      grounds: [file("proof", bathLean, `mid_keeps, mid_place, end_place and end_place_iff, ${LEAN_PROVED}`)],
      wrong_if: LEAN_REFUSED,
      native: { id: "mid_place", label: "CIRISHolon.Bath" },
      use: { f12: ["premise", "With the bath's draw in the middle of the move the places of a spring in the cube's " +
        "water hold the bath's temperature at the step, whatever the step and the bath's rate."] } });
    if (fs.existsSync(spreadLean)) link("motion.bath_middle", "qualifies", "motion.spread_spring",
      "The lay-off starts from the classical walker's width, and a walk in steps holds that width at the step " +
      "where the bath's draw is in the middle of the move.");
  }
  const [one] = pick(text, /every read stands within ([\d.]+)% of its closed form/, "S5N_RESULTS.md");
  const [waters, free, said] = pick(text, /([\d,]+) waters that never meet read −([\d.]+) kJ\/mol a molecule, and the exact number is −([\d.]+)/,
    "S5N_RESULTS.md");
  if (exact.toFixed(4) !== `-${said}`) throw new Error(`a free turning body reads ${exact.toFixed(4)}, not -${said}`);
  const [push, third3, apart] = pick(text, /the forces read ([\d.]+) kJ\/mol a molecule and read 3 is ([\d.]+), ([\d.]+)% apart/,
    "S5N_RESULTS.md");
  const [warm] = pick(text, /read 3 is 1\.283, ([\d.]+)% apart/, "S5N_RESULTS.md");
  statement("motion.known", { found, about: "the count where its answer is known",
    says: `Where the answer is known the kernel's count gives it: -${free} kJ/mol a molecule on ${waters} waters that ` +
      `never meet, against -${said} exactly, and every number of a motion of one frequency within ${one}%.`,
    when: `${PLACE} The one frequency is 200, 600 or 1,000 cm⁻¹ at 250 K. In a liquid at 252 K the first order of the ` +
      `count by the velocities is ${third3} kJ/mol a molecule and by the forces ${push}, ${apart}% apart. At 300 K the ` +
      `same length of walk leaves them ${warm}% apart.`,
    grounds: [res, ...run],
    wrong_if: "gate5n.mjs, run again on these bytes, reads one of these numbers past its bar.",
    numbers: [num("waters that never meet, counted", `-${free}`, "kJ/mol a molecule"),
      num("the same, exactly", `-${said}`, "kJ/mol a molecule"), num("one frequency, the largest miss", one, "%"),
      num("first order by the velocities", third3, "kJ/mol a molecule"),
      num("first order by the forces", push, "kJ/mol a molecule"), num("these two apart", apart, "%")],
    native: { id: "COUNT.md, N3 to N5", label: "the known cases" },
    use: { f12: ["premise", "What shows that the count reads the quantum part of the motion, before it moves a number of " +
      "the cube."] } });
  const [share] = pick(text, /\| FN1 [^|]*\| [^|]*\| [\d.]+ \| ([\d.]+) \|/, "S5N_RESULTS.md");
  statement("motion.cost", { found, what: "instrument", about: `${TIER.motion.module}, the takes beside the steps`,
    says: `Hearing the walk of 1,200 molecules adds ${share} of the walk's own time.`,
    when: "Seconds of a processor, the medians of five processes on one machine shared with other work, a take at every " +
      "second step of law 3. A take at every step doubles the share.",
    grounds: [res, mod_, own("control", "motion.bits")],
    wrong_if: "step_time5n.mjs, run again on these bytes on a machine with no other work, reads a larger share.",
    numbers: [num("the takes over the steps", share, "of the steps' time")],
    native: { id: "COUNT.md, FN1", label: "cost" },
    use: { f12: ["background", "What the count costs beside the walk that it reads."] } });
  statement("motion.cube_owed", { found, kind: "question", about: "the count on the cube's own numbers",
    says: "By how much does the count of the nuclei's motion move the heat capacities, the heat of melting, the melting " +
      "temperature and the heat of boiling of the kernel's own water?",
    when: "The runs are due under the law that joins the wider space of the electrons with the third water, and none is made.",
    grounds: [own("rests_on", "motion.known", "the count where its answer is known"),
      own("mentions", "grown.bench_owed", "the same numbers with the atoms classical"),
      file("source", kernel("briefs/COUNT.md"), "the runs by name")].filter(Boolean),
    wrong_if: "A record holds the counted row of the kernel's own water.",
    decided_by: "row5n.mjs's forty units, ice at four temperatures and liquid at six, four layings each, and its row.",
    native: { id: "COUNT.md, FN2 to FN5", label: "tasks" },
    use: { f12: ["limit", "Until the runs are made the cube's water has its atoms classical in every number."] } });
  link("motion.known", "led_to", "motion.cube_owed", "The count gives the known answers, and the cube's numbers are next.");
}

// ================================================================ the spread walk: kernel_s5g.wasm
// The readings are S5G_RESULTS.md's. Its walks one by one are the report's (water_runs/baths4/REPORT.md), and what
// was asked of them is the brief's (SPREAD.md, part 5).
function spread(mod) {
  const whose = TIER.spread.results, found = since(kernel(whose), TODAY);
  const brief = kernel("briefs/SPREAD.md"), report = kernel("water_runs/baths4/REPORT.md");
  const plus = (text) => text.replaceAll("−", "-"), minus = (x) => x.replace("-", "−");
  const told = plus(results("spread")), asked = plus(flat(brief)), walked = plus(flat(report));
  const words = (...parts) => new RegExp(parts.join("")), N = "([\\d.]+)", E = "(-?[\\d.]+) ± ([\\d.]+)";

  const [first, of] = pick(told, /The first whole run read (\d+) of (\d+), with T6 red too\./, whose);
  checks("spread", found, {
    flag: " --no-cost",
    gate: " The red test is N3, by the energy of a published ice. Read with --no-cost the gate counts its two " +
      "costs, T6 and N5, with the green tests and reads neither. Read whole, a first run gave " +
      `${first} of ${of}, with T6 red too, and a second gave the count that stands here.`,
    plants: " Two of the list stand outside the module's text: the spring's draw at the step's end in the gate's " +
      "own map, and N3's walks at rates of zero. N3 is red with no fault planted, and that last fault is caught " +
      "by the other reading that is red in it. No fault of the list turns T3, T6 or N5 red.",
  });
  const control = own("control", "spread.bits"), wasm = file("run", mod, "the module that walked");
  const res = file("run", kernel(whose), "the record of the gate's readings");
  const gate = file("run", kernel("gate5g.mjs"), "the gate that reads it");
  const log = (f, how) => file("run", kernel(`s5g_runs/${f}.txt`), how);
  const seeds = [1, 2, 3, 4].map((s) => log(`walks/sq240w220_${s}`, `the walk at 5 fs, seed ${s} of four`));
  const steps = [log("n3_half/sq240w220_1", "the walk at 2.5 fs"),
    log("n3_double/sq240w220_1", "the walk at 5 fs with the baths' rates doubled")];
  const ice = [file("run", kernel("walk5g.mjs"), "the program that walked the ice and pools the kept logs"),
    file("run", report, "the walks one by one"),
    file("source", kernel("map5g.json"), "the published water, laid as pairs for the kernel's law")];

  const [slope] = pick(told, /the pushes are the slope of the spread potential within ([\d.]+e-\d+) \|/, whose);
  const [closed] = pick(told, /the potential and the gap within ([\d.]+e-\d+) of their closed forms/, whose);
  const [shared, low, high] = pick(told, words("On law 7's ice at (\\d+) K that is ", N, " to ", N, "% of the ",
    "density, on trial"), whose);
  statement("spread.walk", { found, about: "a walk of the kernel's water that keeps the spread of its nuclei",
    says: "The kernel walks each rigid water by the mean of the law's pushes at two places, to both sides of its " +
      "own by a width times a draw. With widths of zero the walk is the seventh law's by bits. In a spring it " +
      `holds the counted place and energy within ${closed} of their closed forms.`,
    when: "A side is a shift along the box's axes and a turn about the molecule's own. Travel and the three " +
      "turnings have a bath each, and a bath's noise is drawn in the middle of the move. The widths are handed " +
      "over, or they are each molecule's own by the springs that its two sides show. The pushes are the slope of " +
      `the spread potential within ${slope} of the largest. Coins are the default draw. Each molecule draws its ` +
      "own spread, so a motion that neighbours share is counted by each of them. On the seventh law's ice at " +
      `${shared} K that is ${low} to ${high}% of the density, on trial. No number of the seventh law, of the ` +
      "cube's sheet or of the page is moved.",
    grounds: [res, gate, wasm, control, file("source", brief, "the walk step by step, and the tests' bars"),
      file("run", kernel("kernel_s5s.wasm"), "the walk that it equals at widths of zero"),
      own("rests_on", "motion.spread_spring", "the mean of two sides holds a spring's count"),
      own("rests_on", "motion.bath_middle", "a draw in the middle of the move holds a spring's places"),
      own("rests_on", "fine.fit", "the law that is asked twice")],
    wrong_if: "gate5g.mjs, run again on these bytes, reads T1 or T2 red.",
    numbers: [num("the pushes off the slope, the most", plain(Number(slope)), "of the largest push"),
      num("a spring off its closed forms, the most", plain(Number(closed)), "of the closed form")],
    native: { id: "SPREAD.md, T1 and T2", label: "the spread" },
    use: { f12: ["premise", "The cube's water has its nuclei classical in every older walk, and this is the walk " +
      "that gives them their width."] } });

  const row = `\\| ${N} fs, (\\d+) and (\\d+) a ps, seeds? [\\d to]+ \\| ${N} \\| ${E} \\| ${E} \\| ` +
    "[+-]\\d+ ± \\d+ \\|";
  const rows = [...walked.matchAll(new RegExp(row, "g"))].map((m) => m.slice(1)).map(
    ([fs, slow, quick, side, rho, rhoOff, e, eOff]) => ({ fs, slow, quick, side, rho, rhoOff, e, eOff }));
  if (rows.length !== 4) throw new Error(`REPORT.md tells ${rows.length} of N3's walks, not four`);
  const walk = own("rests_on", "spread.walk", "the walk that is held to it");
  const [whole, wider, finer, faster] = rows, { side } = whole;
  const [waters, kelvin, rest, restOff, bar, barOff] = pick(told, words("(\\d+) molecules of the published water ",
    `of \`map5g\\.json\` at (\\d+) K read ${E} g/cm³ where nothing pushes, against a bar of ${E}\\. At`), whose);
  const [joint] = pick(told, words(`At a side of ${side} Å the walks at ${whole.fs} fs, at ${finer.fs} fs, and at `,
    `${faster.fs} fs with the rates doubled agree within ${N} joint errors in the density and in the energy`), whose);
  const [ps, from] = pick(asked, words(`\\| N3 the control \\| sides of ${side} and ${wider.side} Å, (\\d+) ps past `,
    "\\d+ ps hot, read from (\\d+) ps:"), "SPREAD.md");
  const WATER = "The water is TIP4PQ/2005, a published rigid water, laid as pairs for the kernel's law by the " +
    `tree's own arithmetic. ${waters} molecules are walked by coins with the trial's four widths, ${ps} ps a walk, ` +
    `read past the first ${from}, and the baths' rates are ${whole.slow} and ${whole.quick} a ps.`;
  const AGAIN = "walk5g.mjs read, run again on the kept logs, reads another number, or further walks of the same " +
    "ice on these bytes read one off by three of these errors.";
  statement("spread.ice", { found, about: `a published rigid water's ice at ${kelvin} K on the spread walk`,
    says: `The spread walk holds a published rigid water's ice at ${kelvin} K at ${rest} ± ${restOff} g/cm³ where ` +
      `nothing pushes. The bar stated before the walk was ${bar} ± ${barOff}, and the density meets it. The walks ` +
      `at ${whole.fs} and at ${finer.fs} fs agree.`,
    when: `${WATER} Sides of ${side} and ${wider.side} Å give the place where nothing pushes. At ${side} Å the ` +
      `density is ${whole.rho} ± ${whole.rhoOff} g/cm³ at ${whole.fs} fs, ${finer.rho} ± ${finer.rhoOff} at ` +
      `${finer.fs} fs, and ${faster.rho} ± ${faster.rhoOff} at ${faster.fs} fs with the baths' rates doubled. The ` +
      `three agree within ${joint} joint errors in the density and in the energy. The bar is the trial's own ` +
      "reading of this water by its own host, and no measured value.",
    grounds: [res, ...ice, ...seeds, log("walks/sq240w223_1", "the walk at the wider side"), ...steps, gate, wasm,
      control, walk],
    wrong_if: AGAIN,
    numbers: [num("density where nothing pushes", rest, "g/cm³"), num("its error", restOff, "g/cm³"),
      num("the bar", bar, "g/cm³"), num("the bar's width", barOff, "g/cm³"),
      num(`density at ${side} Å, ${whole.fs} fs`, whole.rho, "g/cm³"),
      num(`density at ${side} Å, ${finer.fs} fs`, finer.rho, "g/cm³"),
      num(`density at ${side} Å, the rates doubled`, faster.rho, "g/cm³"),
      num("the three apart, the most", joint, "joint errors")],
    native: { id: "SPREAD.md, N3", label: "the control's density" },
    use: { f12: ["premise", "What holds the spread walk to a water whose reading stands outside the kernel, " +
      "before the cube's own water is walked on it."] } });

  const [energy, energyOff, asks, asksOff] = pick(told, words(`The energy at ${side} Å and ${whole.fs} fs reads `,
    `${E} kJ/mol a molecule, against ${E}\\. The bar is not moved`), whose);
  if (energy !== whole.e || energyOff !== whole.eOff) throw new Error(`${whose} and REPORT.md tell two energies`);
  const [host, hostOff] = pick(told, words("Four walks of that host, made after the miss, read ", E), whose);
  const [older, olderOff] = pick(told, words(`T4 keeps its older bar, ${E} kJ/mol, beside N3's`), whose);
  const trial = [11, 12, 13, 14].map((s) =>
    file("run", kernel(`water_runs/baths4/trial/tr_${s}.txt`), `the walk of the trial's own host, seed ${s}`));
  statement("spread.energy", { found, about: `the energy of the published ice at ${kelvin} K on the spread walk`,
    says: `On the spread walk the published ice at ${kelvin} K and a side of ${side} Å has ${minus(energy)} ± ` +
      `${energyOff} kJ/mol a molecule. The bar stated before the walk was ${minus(asks)} ± ${asksOff}, and the ` +
      "energy misses it.",
    when: `${WATER} The number is four walks' at ${whole.fs} fs. The bar is not moved, and the gate's test N3 is ` +
      "red by this number. The bar's centre was one walk of the trial's own host. Four walks of that host, made " +
      `after the miss, read ${minus(host)} ± ${hostOff}. An older bar of the gate, ${minus(older)} ± ${olderOff}, ` +
      `stands beside this one, and the same four walks meet it. At ${finer.fs} fs the energy is ` +
      `${minus(finer.e)} ± ${finer.eOff}, and with the baths' rates doubled ${minus(faster.e)} ± ${faster.eOff}.`,
    grounds: [res, ...ice, ...seeds, ...steps, ...trial, gate, wasm, control, walk],
    wrong_if: AGAIN,
    numbers: [num("the energy", energy, "kJ/mol a molecule"), num("its error", energyOff, "kJ/mol a molecule"),
      num("the bar that it misses", asks, "kJ/mol a molecule"),
      num("the bar's width", asksOff, "kJ/mol a molecule"),
      num("the trial's host after the miss", host, "kJ/mol a molecule"),
      num("its error, the trial's host", hostOff, "kJ/mol a molecule"),
      num("the older bar", older, "kJ/mol a molecule"),
      num("the older bar's width", olderOff, "kJ/mol a molecule")],
    native: { id: "SPREAD.md, N3", label: "the control's energy" },
    use: { f12: ["limit", "The control's energy is outside its bar, and a bond of the cube's water read on this " +
      "walk carries that miss."] } });

  const heats = pick(told, words(`\\| N2 the noise's heats \\| ${N}, ${N}, ${N} and ${N} K, each within ${N} K, `,
    `no steer; the bar is ${N} K of (\\d+) K \\|`), whose), [heatOff, heatBar, bath] = heats.splice(4);
  const [few, slow, quick, long, past] = pick(asked, words("\\| N2 the noise's heats \\| (\\d+) waters of law 7 at ",
    "\\d+ K, widths of zero, rates of (\\d+) and (\\d+), no steer, four seeds of (\\d+) ps past (\\d+) ps \\|"),
    "SPREAD.md");
  const [overX, overZ, offX, offZ] = pick(told, words(`the turnings about x and z read ${N} and ${N} K over `,
    `\\d+ K, ${N} and ${N} of their errors`), whose);
  const [hot, scatter] = pick(told, words(`The first reading was ${N} K on one turning, a miss, where the test's `,
    `own error is ${N} K`), whose);
  const [iceHeat] = pick(told, words(`each of seven walks within ${N} K of ${kelvin} K`), whose);
  statement("spread.heats", { found, about: "the heats of travel and of the turnings in the spread walk's four baths",
    says: `In a bath at ${bath} K the noise of the four baths holds travel at ${heats[0]} K and the three turnings ` +
      `at ${heats[1]}, ${heats[2]} and ${heats[3]} K. Each is within the bar of ${heatBar} K.`,
    when: `${few} waters of the seventh law with widths of zero and no steer, at a step of ${whole.fs} fs and ` +
      `rates of ${slow} a ps for travel and ${quick} for the turnings, four seeds of ${long} ps past ${past}. A ` +
      `heat's error is at most ${heatOff} K. The turnings about x and z stand ${overX} and ${overZ} K over the ` +
      `bath, ${offX} and ${offZ} of their errors. A first reading, one short walk, had ${hot} K on one turning ` +
      `and missed the bar, with an error of ${scatter} K of its own. The walks were made longer after it, and the ` +
      "bar was not moved. On the published ice, with the spread and the steer, each of seven walks holds its four " +
      `heats within ${iceHeat} K of ${kelvin} K.`,
    grounds: [res, file("run", kernel("heats5g.mjs"), "the program that walks the four seeds"), gate, wasm,
      file("run", report, "the first reading beside the longer one"), control,
      own("rests_on", "motion.bath_middle", "why the noise is drawn in the middle of the move")],
    wrong_if: "gate5g.mjs, run again on these bytes, reads N2 or N4 red.",
    numbers: [num("travel", heats[0], "K"), num("the turning about x", heats[1], "K"),
      num("the turning about y", heats[2], "K"), num("the turning about z", heats[3], "K"),
      num("a heat's error, the most", heatOff, "K"), num("the bar", heatBar, "K"),
      num("the published ice's heats off its bath, the most", iceHeat, "K")],
    native: { id: "SPREAD.md, N2 and N4", label: "the heats" },
    use: { f12: ["premise", "The walk holds the heat of the bath that it is given, which a number of the cube's " +
      "water read on it needs."] } });
  link("motion.spread_spring", "led_to", "spread.walk", "The mean of two sides holds a spring's count, and the " +
    "kernel walks every molecule by it.", "spread");
  link("motion.bath_middle", "led_to", "spread.heats", "A spring's places hold the bath's heat where the draw " +
    "stands in the middle of the move, and the baths' noise is drawn there.", "spread");
  link("spread.energy", "qualifies", "spread.ice", "The walks whose density meets its bar miss the bar of their " +
    "energy.", "spread");
}

// ================================================================ the ring of copies: kernel_s5i.wasm
// The numbers are S5I_RESULTS.md's. The kept rows of the walks are read again here by the ring's own host, and a
// number that the results print otherwise stops the group. The gate's readings are the results' own.
async function ring(mod) {
  const whose = TIER.ring.results, told = results("ring"), found = since(kernel(whose), TODAY);
  const bare = (x) => x.replace("−", "-").replace("+", ""), words = (...parts) => new RegExp(parts.join(""));
  const N = "([\\d.]+)", E = `${N} ± ${N}`, D = "([+−][\\d.]+) ± ([\\d.]+)";
  const [calls] = pick(told, /(\d+) calls are the referee's;/, whose);
  checks("ring", found, { equal: `at ${calls} calls`,
    gate: " The test of the published ice reads the kept rows of its walks and walks none of them again. The gate " +
      "was read whole, the cost with it, beside two other programs on four processors.",
    plants: " Six of the list are in the module's text. Three stand outside it, in a copy of the rows of the " +
      "published ice, each in each of the four walks in turn. The cost has no fault that turns it red." });

  // the two tables and the liquid, as the results print them
  const [ices, sevens] = told.split("**Law 7's ice is walked by four copies alone"), [, liquids] = told.split("**The liquid ");
  const row = (text, name) => {
    const x = pick(text ?? "", words(`\\| \\**${name}\\** \\| ${E} \\| ${D} \\| ${E} \\| ${D} \\| \\**${E}\\** \\|`), whose);
    return { near: x.slice(0, 2), nearPush: x.slice(2, 4), far: x.slice(4, 6), farPush: x.slice(6, 8), rest: x.slice(8) };
  };
  const P = { classical: row(ices, "the classical walk"), four: row(ices, "four copies"), eight: row(ices, "eight copies"),
    fourWhole: row(ices, "four copies, read whole"), eightWhole: row(ices, "eight copies, read whole"),
    spread: row(ices, "the spread walk") };
  const Q = { classical: row(sevens, "the classical walk"), four: row(sevens, "four copies"),
    fourWhole: row(sevens, "four copies, read whole"),
    spread: pick(sevens ?? "", words("\\| \\*\\*the spread walk\\*\\*, `TRIAL_WALKS_RESULTS\\.md`, a slab of 600 ",
      `(?:\\| ){5}\\*\\*${E}\\*\\* \\|`), whose) };
  const L = pick(liquids ?? "", words(`600 molecules of law 7 at 300 K read ${E} g/cm³ in the classical walk, ${E} with `,
    `four copies and ${E} read whole\\. The spread walk has ${E} by (\\w+) walks of a slab of 600 `), whose);
  const [wide] = pick(told, words(`It stands inside the ring's error, which is ${N}% of the density\\.`), whose);
  const near = pick(told, words(`The ring of eight read whole stands ${E} g/cm³ under the spread walk, ${E}% of the `,
    "density\\."), whose);
  const four = pick(told, words(`It stands ${E} g/cm³ under the spread walk, (\\w+) joint errors, and ${E} under the `,
    "ring of eight\\."), whose);
  const seven = pick(told, words(`The ring read whole stands ${E} g/cm³ under the spread walk, ${E}% of the density and `,
    `${N} joint errors\\.`), whose);
  const shares = pick(told, words(`reads that share on the classical walk: ${N} for eight copies and ${N} for four\\.`), whose);
  const [shareOfSeven] = pick(told, words(`and ${E} beside ${N} for law 7's ice\\.`), whose).slice(2);
  const older = pick(told, words(`where the brief's part 2 has ${E}\\. The cause is not read\\. With the trial's number `,
    `eight copies read whole stand at ${N} and four at ${N}\\.`), whose);
  const [walks, cold, warm] = pick(told, /holds (\d+) walks of 600 molecules at 5 fs, (\d+) ps each of ice and (\d+) of the liquid\./, whose);

  // the kept rows read again, and the other two results' own numbers
  const ROWS = kernel("s5i_runs/rows.jsonl"), HOST = kernel("ring5i.mjs"), LAW = kernel(TIER.fine.module);
  const RI = await import(pathToFileURL(HOST).href);
  const reading = standing("s5i_read.json", false, { module: TIER.ring.module, module_sha256: sha(mod),
    rows_sha256: sha(ROWS), host_sha256: sha(HOST), results_sha256: sha(kernel(whose)) }, () => {
    const to = ([x, dx]) => [Number(x.toFixed(6)), Number(dx.toFixed(6))];
    const rows = fs.readFileSync(ROWS, "utf8").trim().split("\n").map((l) => JSON.parse(l));
    if (rows.some((r) => !r.classical && (r.ring !== sha(mod) || r.module !== sha(LAW)))) {
      throw new Error("a kept row of the ring was walked by another module");
    }
    return { unit: "a value and its error; densities in g/cm³ and pushes in MPa", rows: rows.length,
      picoseconds: rows.reduce((s, r) => s + r.ps, 0),
      groups: RI.beside(rows).map((g) => ({ law: g.law === "q" ? "the published water" : "law 7",
        phase: g.liquid ? "liquid" : "ice", kelvin: g.T, copies: g.P,
        sides: g.sides.map((s) => ({ side: s.side, walks: s.walks, share: to(s.share), classical: to(s.classical.rho),
          classical_push: to(s.classical.push), walked: to(s.rho), walked_push: to(s.push), whole: to(s.wholeRho),
          whole_push: to(s.wholePush) })),
        ...(g.rest && { nothing_pushes: { share: to(g.share), classical: to(g.classicalRest), walked: to(g.rest),
          whole: to(g.wholeRest), sides_whole_first: to(g.wholeSides) } }) })) };
  });
  const seen = read(reading), of = (law, phase, copies) => {
    const g = seen.groups.find((x) => x.law === law && x.phase === phase && x.copies === copies);
    if (!g) throw new Error(`the kept rows hold no ${phase} of ${law} by ${copies} copies`);
    return g;
  };
  const agree = (what, got, printed) => printed.slice(0, got.length).forEach((x, k) => {
    const p = bare(x);
    if (got[k].toFixed(p.split(".")[1]?.length ?? 0) !== p) throw new Error(`${whose} has ${x} for ${what}, and the reading is ${got[k]}`);
  });
  const table = (g, sets) => sets.forEach(([key, r]) => {
    agree(`${key} at ${g.sides[0].side} Å`, g.sides[0][key], r.near); agree(`${key} at ${g.sides[1].side} Å`, g.sides[1][key], r.far);
    agree(`the push, ${key}, at ${g.sides[0].side} Å`, g.sides[0][`${key}_push`], r.nearPush);
    agree(`the push, ${key}, at ${g.sides[1].side} Å`, g.sides[1][`${key}_push`], r.farPush);
    agree(`${key} where nothing pushes`, g.nothing_pushes[key], r.rest);
  });
  const PUB = "the published water", [ice8, ice4] = [8, 4].map((k) => of(PUB, "ice", k)), ice7 = of("law 7", "ice", 4);
  const [slab] = of("law 7", "liquid", 4).sides;
  table(ice8, [["classical", P.classical], ["walked", P.eight], ["whole", P.eightWhole]]);
  table(ice4, [["walked", P.four], ["whole", P.fourWhole]]);
  table(ice7, [["classical", Q.classical], ["walked", Q.four], ["whole", Q.fourWhole]]);
  ["classical", "walked", "whole"].forEach((k, i) => agree(`${k}, the liquid`, slab[k], L.slice(2 * i, (2 * i) + 2)));
  [[ice8, shares[0]], [ice4, shares[1]], [ice7, shareOfSeven]].forEach(([g, s]) => agree("the copies' share", g.nothing_pushes.share, [s]));
  if (String(seen.rows) !== walks) throw new Error(`${whose} tells ${walks} walks, and ${seen.rows} are kept`);
  const same = (what, a, b) => { if (String(a) !== String(b)) throw new Error(`${whose} has ${a} for ${what}, and its own file ${b}`); };
  same("the spread walk's ice", P.spread.rest, pick(results("spread"), words(`published water of \`map5g\\.json\` at 240 K read ${E} `,
    "g/cm³ where nothing pushes"), TIER.spread.results));
  same("the spread walk on law 7's ice", Q.spread, pick(results("trial"), words(`\\| ice at 240 K, a slab of 600 \\| \\| ${E} \\|`), TIER.trial.results));
  same("the spread walk on law 7's liquid", L.slice(6, 8), pick(results("trial"), words(`\\| the liquid at 300 K, a slab of 600 \\| ${N} \\| ${E} `), TIER.trial.results).slice(1));
  const apart = ([a, da], [b, db]) => [Number(a) - Number(b), Math.hypot(da, db)];
  agree("the spread walk less eight copies", apart(P.spread.rest, P.eightWhole.rest), near);
  agree("the spread walk less four copies", apart(P.spread.rest, P.fourWhole.rest), four);
  agree("eight copies less four", apart(P.eightWhole.rest, P.fourWhole.rest), four.slice(3));
  agree("the spread walk less four copies, law 7", apart(Q.spread, Q.fourWhole.rest), seven);

  const res = file("run", kernel(whose), "the record of the readings"), wasm = file("run", mod, "the ring's own arithmetic, which holds no law");
  const gate = file("run", kernel("gate5i.mjs"), "the gate that reads it"), control = own("control", "ring.bits");
  const kept = file("run", ROWS, "a row a walk, each ps of it, its seed and the digests of its modules");
  const host = file("run", HOST, "the program that walks the rings and sets each beside its classical walk");
  const law = file("run", LAW, "the law's module, an instance a copy"), again = file("run", reading, "this maker's own reading of the kept rows");
  const source = (how) => file("source", kernel("briefs/RING.md"), how);
  const AGAIN = "ring5i.mjs read, run again on the kept rows, tells another number, or further walks of the same places on these " +
    "bytes read one off by three of these errors.";

  const free = pick(told, words("\\| I1 a free molecule \\| [^|]* \\| ([\\d,]+) free molecules, (\\d+) copies at (\\d+) K: the springs hold ",
    `${E} kJ/mol beside the closed form's ${N}, ${N}% over it; the centres' spread is ${N}% under its closed form`), whose);
  const [middle] = pick(told, words(`the kinetic energy by the middle is −${N}% off six motions' closed form at the worst`), whose);
  const known = pick(told, words("\\| I2 a known spring \\| [^|]* \\| (\\w+) walks at (\\d+) K, `ħΩ/kT` of 1, 3 and 5 with 4, 8 and 16 copies: ",
    `the centre's energy is ${N}% off the closed form for \`P\` copies at the worst, and carried to all copies ${N}% off the exact`), whose);
  statement("ring.spring", { found, about: "a ring of copies of a rigid water, held to closed forms",
    says: `A ring of copies holds a known spring's quantum energy. For its own number of copies it stands ${known[2]}% off the ` +
      `closed form at the worst, and carried to all copies ${known[3]}% off the exact energy. The springs of a free water's ring ` +
      `hold their closed form within ${free[6]}%.`,
    when: `Each nucleus is tied to itself in the next copy by a spring that its mass, the heat and Planck's constant fix. The known ` +
      `spring is walked ${known[0]} times at ${known[1]} K and a step of 5 fs, its quantum 1, 3 and 5 times the heat, with 4, 8 and 16 ` +
      `copies. It holds each nucleus of the water to its seat, and the energy is that of the water's middle. The count's share for so many ` +
      `copies carries it to all. ` +
      `The free water is ${free[0]} molecules in ${free[1]} copies at ${free[2]} K, ${free[3]} ± ${free[4]} kJ/mol a molecule in its springs ` +
      `against ${free[5]}. The kinetic energy of a held water, read by the middle of the ring, stands ${middle}% off at the worst. The bar ` +
      "on each is 1%. The free water's closed form is of first order in the square of Planck's constant.",
    grounds: [res, gate, wasm, control, source("the ring step by step, the closed forms and the bars"),
      own("rests_on", "motion.counts", "the count whose share for so many copies carries a ring to all")],
    wrong_if: "gate5i.mjs, run again on these bytes, reads I1 or I2 red.",
    numbers: [num("a known spring for its own copies, the most off", known[2], "% of the closed form"),
      num("carried to all copies, the most off", known[3], "% of the exact energy"),
      num("a free water's springs", free[3], "kJ/mol a molecule"), num("their error", free[4], "kJ/mol a molecule"),
      num("their closed form", free[5], "kJ/mol a molecule"), num("the free water's springs off it", free[6], "% of the closed form"),
      num("a held water's kinetic energy, the most off", middle, "% of the closed form"), num("the bar", 1, "% of the closed form")],
    native: { id: "RING.md, I1 and I2", label: "the springs" },
    use: { f12: ["premise", "What holds a ring of copies to a known answer before it referees the nuclei's motion in the cube's water."] } });

  const SLAB = "600 molecules in a slab with two free faces", COLUMN = `The walks take 5 fs a step and ${cold} ps each, and they are read ` +
    "over their last two thirds.", pm = ([v, dv]) => `${v} ± ${dv}`;
  statement("ring.ice", { found, about: "a published rigid water's ice at 240 K on a ring of eight copies, beside the spread walk",
    says: `Two ways of giving the nuclei their width agree on a published rigid water's ice at 240 K within their errors. Where nothing ` +
      `pushes a ring of eight copies, read whole, holds it at ${pm(P.eightWhole.rest)} g/cm³, and the spread walk at ${pm(P.spread.rest)}.`,
    when: `The water is TIP4PQ/2005, a published rigid water, laid as pairs for the kernel's law by the tree's own arithmetic, ${SLAB} at ` +
      `sides of 22.0 and 22.3 Å. ${COLUMN} Two walks stand at each side. The two ways share the law's pass, the column a walk begins on and ` +
      "the reading of a density, and no code of how the nuclei get their width. Read whole is the classical walk and the ring's move from it " +
      `over the share of the move that so many copies hold, by the count ${shares[0]} for eight. As walked the eight stand at ` +
      `${pm(P.eight.rest)}. Four copies read whole stand at ${pm(P.fourWhole.rest)}, ${four[2]} joint errors under the spread walk. The classical ` +
      `walk stands at ${pm(P.classical.rest)}, where an older trial has ${pm(older)}, and the cause is not read. With the trial's number the ` +
      `eight read whole stand at ${older[2]}. No measured value of water stands beside these numbers.`,
    grounds: [res, kept, again, host, wasm, law, file("source", kernel("map5g.json"), "the published water, laid as pairs for the kernel's law"),
      control, own("rests_on", "ring.spring", "the ring held to closed forms"), own("rests_on", "spread.ice", "the same ice on the spread walk")],
    wrong_if: AGAIN,
    numbers: [num("eight copies, read whole", P.eightWhole.rest[0], "g/cm³"), num("their error, read whole", P.eightWhole.rest[1], "g/cm³"),
      num("the spread walk", P.spread.rest[0], "g/cm³"), num("its error, the spread walk", P.spread.rest[1], "g/cm³"),
      num("the spread walk less eight copies", near[0], "g/cm³"), num("the error of that", near[1], "g/cm³"),
      num("eight copies, as walked", P.eight.rest[0], "g/cm³"), num("their error, as walked", P.eight.rest[1], "g/cm³"),
      num("four copies, read whole", P.fourWhole.rest[0], "g/cm³"), num("the error of four, read whole", P.fourWhole.rest[1], "g/cm³"),
      num("the classical walk", P.classical.rest[0], "g/cm³"), num("the error of the classical walk", P.classical.rest[1], "g/cm³"),
      num("the classical walk on trial", older[0], "g/cm³"), num("what eight copies hold of the count's energy", shares[0], "of it")],
    native: { id: "RING.md, I3 and FI1", label: "the published ice" },
    use: { f12: ["test", "Whether the two ways in which the cube's water can hold its nuclei's width agree, on a water that both have walked."] } });

  statement("ring.law7", { found, about: "law 7's ice and its liquid on a ring of four copies, beside the spread walk",
    says: `A ring of four copies, read whole, holds law 7's ice at 240 K at ${pm(Q.fourWhole.rest)} g/cm³ where nothing pushes, and the spread ` +
      `walk holds a slab of the same size at ${pm(Q.spread)}. The two do not agree within their errors.`,
    when: `${SLAB[0].toUpperCase()}${SLAB.slice(1)} stand at sides of 22.1 and 22.3 Å, one walk a side. The faces press such a slab in both walks. ` +
      `${COLUMN} The two stand ${pm(seven)} g/cm³ apart, ${seven[4]} joint errors. Read whole is the classical walk and the ring's ` +
      `move from it over the share that four copies hold, ${shareOfSeven} by the count. On a published water's ice four copies read whole stand ${pm(four.slice(3))} under eight, more than the two ways stand apart here. ` +
      `No eight copies of law 7 are walked. The classical walk stands at ${pm(Q.classical.rest)}. The liquid at 300 K, one walk of ${warm} ps, reads ` +
      `${pm(L.slice(4, 6))} g/cm³ whole, beside the spread walk's ${pm(L.slice(6, 8))}. Its error is ${wide}% of the density, and it settles nothing. ` +
      "No measured value of water stands beside these numbers, and no number of law 7's sheet moves.",
    grounds: [res, kept, again, host, wasm, law, control, own("rests_on", "ring.spring", "the ring held to closed forms"),
      own("rests_on", "ring.ice", "how far four copies stand from eight"), own("rests_on", "trial.ice", "law 7's ice on the spread walk"),
      own("rests_on", "trial.liquid", "law 7's liquid on the spread walk"), own("rests_on", "fine.fit", "the law that is walked")],
    wrong_if: AGAIN,
    numbers: [num("ice, four copies read whole", Q.fourWhole.rest[0], "g/cm³"), num("its error, ice, four copies", Q.fourWhole.rest[1], "g/cm³"),
      num("ice, the spread walk", Q.spread[0], "g/cm³"), num("its error, ice, the spread walk", Q.spread[1], "g/cm³"),
      num("ice, the spread walk less four copies", seven[0], "g/cm³"), num("the error of that", seven[1], "g/cm³"),
      num("ice, four copies as walked", Q.four.rest[0], "g/cm³"), num("ice, the classical walk", Q.classical.rest[0], "g/cm³"),
      num("the liquid, four copies read whole", L[4], "g/cm³"), num("its error, the liquid, four copies", L[5], "g/cm³"),
      num("the liquid, the spread walk", L[6], "g/cm³"), num("its error, the liquid, the spread walk", L[7], "g/cm³"),
      num("what four copies hold of the count's energy, ice", shareOfSeven, "of it")],
    native: { id: "RING.md, FI2 and FI3", label: "law 7" },
    use: { f12: ["limit", `What the nuclei's motion takes off the cube's water hangs on the way it is held, by ${seven[2]}% in ice so far, and in the ` +
      "liquid the ring does not tell."] } });

  link("ring.ice", "supports", "spread.ice", "A ring of eight copies, which shares no code with the spread walk of how the nuclei get their " +
    "width, reads the same ice within the errors of the two.", "ring");
  link("ring.law7", "qualifies", "trial.ice", `A ring of four copies read whole holds law 7's slab of 600 waters ${pm(seven)} g/cm³ lighter than ` +
    "the spread walk does.", "ring");
  link("counted.ring_owed", "led_to", "ring.law7", "The question asks how dense law 7's ice and its liquid are by a ring of copies. Four copies read " +
    "both here, the liquid too loosely to tell, and the eight that it asks for too are not walked.", "ring");
}

// ================================================================ the cube's own sheet from a walk: kernel_s5v.wasm
function sheet(mod) {
  const whose = "S5V_RESULTS.md", text = results("sheet"), found = since(kernel(TIER.sheet.results), TODAY);
  checks("sheet", found);
  const res = file("run", kernel(TIER.sheet.results), "the record of the gates' readings");
  const run = [res, file("run", mod, "the module that was read"), own("control", "sheet.bits")];

  const [gas, box] = pick(text, /moves by the book's sums, but for ([\d.]+)e-11 of what moved in the gas and ([\d.]+)e-12 in the box/, whose);
  const [half, whole] = pick(text, /`v_steps` takes ([\d.]+) of `k_steps` \(bar ([\d.]+)\)/, whose);
  statement("sheet.book", { found, about: "the pressure of a walked water, read in the kernel by two gauges",
    says: "The kernel keeps a book of the push along the column as its water walks, and two gauges read one pressure " +
      "from it: what the walls feel and what the molecules carry. The book misses " +
      `${plain(Number(gas) * 1e-11)} of what moved in a gas and ${plain(Number(box) * 1e-12)} in a dense box.`,
    when: "Rigid waters between two walls along one axis, 400 steps of 2.5 fs under law 3 with no bath. The sums are " +
      "over molecules: no force crosses an edge along the open axis.",
    grounds: run, wrong_if: "gate5v.mjs, run again on these bytes, reads more than 0.0000000001 of what moved out of the book.",
    numbers: [num("what moved and is not in the book, a gas", plain(Number(gas) * 1e-11), "of what moved"),
      num("the same, a dense box", plain(Number(box) * 1e-12), "of what moved"),
      num("the steps with the book over the steps without", half, "of the steps' time")],
    native: { id: "SHEET.md, B2", label: "the book" },
    use: { f12: ["premise", "The pressures from which the cube's own sheet is made."] } });

  const [p, v, l, h] = pick(text, /its boiling pressure comes back within ([\d.]+)%, vapour ([\d.]+)%, liquid ([\d.]+)%, heat of boiling ([\d.]+)%/, whose);
  const [p2, v2, l2, h2] = pick(text, /from 20 sets with their scatter within ([\d.]+), ([\d.]+), ([\d.]+) and ([\d.]+)% rms/, whose);
  statement("sheet.known", { found, about: "the program that lays the cube's sheet, on a water whose answer is known",
    says: `From the exact readings of a declared water the program gives its boiling line back: the pressure within ${p}%, ` +
      `the vapour within ${v}%, the liquid within ${l}% and the heat of boiling within ${h}%.`,
    when: `With the scatter of the runs put on the readings, 20 sets come back within ${p2}, ${v2}, ${l2} and ${h2}% rms from ` +
      "230 to 290 K. The declared water is of the program's own form, one function of 20 numbers, so the test holds the " +
      "arithmetic and the readings asked for, and not the form.",
    grounds: run, wrong_if: "sheetgate5v.mjs, run again, reads one of these past its bar of 1% or, with the scatter, 7%.",
    numbers: [num("the boiling pressure, from exact readings", p, "%"), num("the vapour's density", v, "%"),
      num("the liquid's density", l, "%"), num("the heat of boiling", h, "%"),
      num("the boiling pressure, with the runs' scatter", p2, "% rms")],
    native: { id: "SHEET.md, V3", label: "the builder" },
    use: { f12: ["premise", "What shows that the walk's readings are enough to lay the sheet."] } });

  const [mid, mid2] = pick(text, /middles within ([\d.]+) K, and ([\d.]+) K at twice the `T0`/, whose);
  const [apart, tie] = pick(text, /Where ice and liquid stand together under the medium they stand within ([\d.]+) K of the functions' ([\d.]+) K/, whose);
  const [records] = pick(text, /At each of (\d+) records no read is off the sheet, no amount is refused, and the five ledgers are 0/, whose);
  statement("sheet.flow", { found, about: "the kernel's flow on a sheet laid from the walk's own readings",
    says: "The kernel's reader of phases takes the laid sheet with no change, and the flow freezes and boils on it. Where " +
      `ice and liquid stand together they stand within ${apart} K of the function's ${tie} K.`,
    when: `Six waters were laid, and an element's middle stands within ${mid} K of its function, ${mid2} K for a water of ` +
      "twice the temperatures. The flow ran on law 3's sheet from short walks on trial, 5 composites a side, with six " +
      `numbers handed that no text types. At each of ${records} records no read left the sheet and the five ledgers were 0.`,
    grounds: run, wrong_if: "sheetgate5v.mjs, run again on these bytes, reads a middle, a place of two phases or a ledger " +
      "past its bar.",
    numbers: [num("an element's middle off its function", mid, "K"), num("ice with liquid off the function's line", apart, "K"),
      num("records with every ledger at 0", records, "records", records)],
    native: { id: "SHEET.md, V4 and V5", label: "the sheet and the flow on it" },
    use: { f12: ["premise", "The cube can stand on the kernel's own water as soon as the runs give it."] } });

  statement("sheet.runs_owed", { found, kind: "question", about: "the cube's sheet and its flow's numbers from the kernel's own water",
    says: "Where do the kernel's own ice, water and steam stand with each other, and what do they conduct and hold, by its " +
      "own walk?",
    when: "It was asked when the chain stood and no run of it was made. The page's cube stands on published water.",
    grounds: [own("rests_on", "sheet.known", "the program on a known water"), own("rests_on", "sheet.flow", "the flow on a laid sheet"),
      own("mentions", "grown.bench_owed", "the row of the same molecules"), file("source", kernel("briefs/SHEET.md"), "the runs by name")]
      .filter(Boolean),
    wrong_if: "A record holds the sheet of the kernel's own water with its errors.",
    decided_by: "press5v.mjs's units under a law of the kernel's own after its row, sheet5v's file from them, and sheetgate5v.mjs on it.",
    native: { id: "SHEET.md, W1 to W4", label: "the runs" },
    use: { f12: ["limit", "Until the runs are made the page's cube has published water under it."] } });
  link("sheet.known", "led_to", "sheet.runs_owed", "The program gives a known water back, and the kernel's own is next.");

  // the pass under law 7: S5V_RESULTS.md's own words of it
  const pass = (f, how) => file("run", kernel(`s5s_runs/press/${f}`), how), law7 = [pass("readings.json", "the readings joined"), pass("sheet5v.json", "the function and the water's own numbers"),
    file("run", kernel("press5v.mjs"), "the program that walks and joins them"), res, own("rests_on", "fine.fit", "the law"), own("rests_on", "sheet.known", "the program on a known water")];
  const [rho, rhoE, real] = pick(text, /Law 7's water is a liquid at 300 K and one atmosphere, ([\d.]+) ± ([\d.]+) g\/cm³, and real water has ([\d.]+)\./, whose);
  const [boil, boilE, realB] = pick(text, /It boils at ([\d.]+) ± ([\d.]+) K, real water at ([\d.]+)\./, whose);
  const [readings, over, left7] = pick(text, /Of (\d+) readings (\d+) stand over 3 errors from it, and a reading left out is missed by ([\d.]+) of its errors/, whose);
  statement("sheet.water", { found, about: "the sheet of the kernel's own water, its nuclei classical, under the seventh law",
    says: `On the sheet laid from its own walk the kernel's water is a liquid at 300 K and one atmosphere, with ${rho} ± ${rhoE} g/cm³, and it boils at ${boil} ± ${boilE} K. Real water has ${real} and boils at ${realB}.`,
    when: `The law is formed from the kernel's own solves, and no number of real water is read. The molecules are rigid and the nuclei are classical. One function of 80 numbers goes through ${readings} readings of walks from 100 to 750 K. ` +
      `${word(over).replace(/^./, (c) => c.toUpperCase())} of them stand over three errors from it, and a reading left out is missed by ${left7} of its errors. Between steam and the liquid the function is held by a rule that was made after the readings were seen.`,
    grounds: [...law7, own("rests_on", "fine.melting", "where its ice is tied")],
    wrong_if: "Boxes walked again on these bytes at one atmosphere, or a second function through the same readings, put the liquid's density off by over three of its errors.",
    numbers: [num("density at 300 K", rho, "g/cm³"), num("its error", rhoE, "g/cm³"), num("real water's density", real, "g/cm³"), num("the boiling temperature", boil, "K"), num("its error, the boiling", boilE, "K"), num("real water's boiling temperature", realB, "K")],
    native: { id: "S5V_RESULTS.md, the sheet of the kernel's own water", label: "the classical sheet" },
    use: { f12: ["premise", "A cube of water can stand on the kernel's own molecules from the hadron up."] } });

  const [tc, tcE, pc, pcE, rc, rcE, rt, rp, rr] = pick(text, /The critical point\*\* stands at ([\d.]+) ± ([\d.]+) K, ([\d.]+) ± ([\d.]+) MPa and ([\d.]+) ± ([\d.]+) g\/cm³\. Real water has ([\d.]+), ([\d.]+) and ([\d.]+)\./, whose);
  statement("sheet.critical", { found, about: "the critical point of the kernel's own water, under the seventh law",
    says: `The liquid and the steam of the kernel's own water become one at ${tc} ± ${tcE} K and ${pc} ± ${pcE} MPa. In real water they do at ${rt} K and ${rp} MPa.`,
    when: "It is the place of the function that goes through the walks, and no walk stands on it: at 694 K no box lies between 0.226 and 0.397 g/cm³. The nuclei are classical. It is the least known number of the sheet.",
    grounds: [...law7], wrong_if: "Boxes walked between 0.23 and 0.39 g/cm³ and 640 to 700 K move it by over three of its errors.",
    numbers: [num("the critical temperature", tc, "K"), num("its error", tcE, "K"), num("real water's", rt, "K"), num("the critical pressure", pc, "MPa"), num("its error, the pressure", pcE, "MPa"), num("real water's pressure", rp, "MPa"),
      num("the critical density", rc, "g/cm³"), num("its error, the density", rcE, "g/cm³"), num("real water's density there", rr, "g/cm³")],
    native: { id: "S5V_RESULTS.md, the critical point", label: "the critical point" },
    use: { f12: ["limit", "The hot end of the cube's own water is its least sure part."] } });
  link("sheet.runs_owed", "led_to", "sheet.water", "The question asked where the kernel's own ice, water and steam stand with each other, and the pass under the seventh law reads it.", "sheet");
  link("fine.liquid", "led_to", "sheet.water", "The law whose slabs were read at five baths is read at every place a sheet needs.", "sheet");
}

// ================================================================ the count with the walk's step right: kernel_s5c.wasm
// The numbers are S5C_RESULTS.md's, and COUNTED_RESULTS.md's for the rows heard again and the sheet restated. The kept
// rows and the kept sheets are read again here, and a number that the two files print otherwise stops the group. The
// gate's readings are the results' own.
const HEARD_AGAIN = [["steam at 0.03 g/cm³, 580 to 750 K", "steam", ["W1:0.03"]],
  ["steam at 0.11 g/cm³, 640 to 750 K", "steam", ["W1:0.10"]],
  ["the fluid from 0.22 to 0.73 g/cm³, 620 to 750 K", "fluid", ["W1:0.22", "W1:0.35", "W1:0.50", "W1:0.65"]],
  ["the liquid under its steam, 250 to 500 K", "liquid", ["R3:5:0"]],
  ["the dense liquid, 1.04 g/cm³, 260 to 350 K", "liquid", ["W1:1.04"]],
  ["ice, one column from 40 to 220 K", "ice", ["R2:5:0"]], ["ice at 60 K, three sides", "ice", ["R1"]],
  ["ice at 240 K, three sides", "ice", ["R1w"]]];
function step(mod) {
  const whose = TIER.step.results, told = results("step"), other = TIER.counted.results, found = since(kernel(whose), TODAY);
  const bare = (x) => x.replace("−", "-").replace("+", ""), words = (...parts) => new RegExp(parts.join(""));
  const pm = ([v, dv]) => `${v} ± ${dv}`, N = "([\\d.]+)", E = `${N} ± ${N}`, D = "([+−][\\d.]+)";
  const same = (what, a, b) => { if (String(a) !== String(b)) throw new Error(`${a} is told for ${what}, and ${b} is read`); };
  const farthest = (v) => v.map(bare).reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a)).replace("-", "");
  checks("step", found, { flag: " --walk MODULE --heard s5c_runs/heard120.json",
    gate: " Two of the tests walk law 7 on MODULE, the law's module with this count laid past its last page. They are " +
      "read here on the sums that the gate's own walks kept, and those walks were made once.",
    plants: " Each of the gate's six tests is turned red by two of them at the least, where the kept walks are weighed too." });

  // the results' own words
  const push = pick(told, words(`read 5 stands ${D}%, ${D}%, ${D}% and ${D}% from the pushes for travel and the turnings about `,
    `x, y and z; the bar is ${N}%`), whose), pushBar = push.pop();
  const older = pick(told, words(`S5n's read 3 stands ${N}%, ${N}%, ${N}% and ${N}% over them at 5 fs`), whose);
  const T = pick(told, words(`\\| 5 fs \\| ${E} \\| ${E} \\| \\| 2\\.5 fs \\| ${E} \\| ${E} \\| \\| 1\\.25 fs \\| ${E} \\| ${E} \\|`), whose);
  const [old5, new5, old2, new2, old1, new1] = [0, 2, 4, 6, 8, 10].map((k) => T.slice(k, k + 2));
  const [over, under] = pick(told, words(`At a step of 5 fs S5n's count reads ${N}% too much, and S5c's stands ${N}% under the `,
    "count of finer steps"), whose), finer = (Number(new2[0]) + Number(new1[0])) / 2;
  same("the older count over finer steps", over, (100 * (Number(old5[0]) / finer - 1)).toFixed(1));
  same("the count under finer steps", under, (100 * (1 - Number(new5[0]) / finer)).toFixed(1));
  const pairs = pick(told, words(`the pairs stand ${N}%, ${N}% and ${N}% apart; the bar is ${N}%`), whose), bar = pairs.pop();
  const missed = pick(told, words(`On 60 ps the three counts read ${E}, ${E} and ${E} kJ/mol, ${N}% apart at the most`), whose).pop();
  const [waters, long, places] = pick(told, words("(\\d+) waters of law 7 are walked (\\d+) ps at each of three steps, with the ",
    "soft motions' places at (\\d+) K"), whose);

  // the kept rows read again: what the step takes off each number of a row, over the places that are heard again
  const ROWS = kernel("s5c_runs/rows.json"), SHEETS = kernel("s5c_runs/sheets.txt");
  const [, restated] = results("counted").split("## The walk's step: ");
  if (!restated) throw new Error(`${other} has no section on the walk's step`);
  const reading = standing("s5c_read.json", false, { module: TIER.step.module, module_sha256: sha(mod), rows_sha256: sha(ROWS) }, () => {
    const kept = read(ROWS), heard = kept.pass.filter((r) => r.heard_again), percent = (x) => Number((100 * x).toFixed(2));
    return { unit: "in %: right over read less 1, the least and the most of a group, and what a row left out is missed by, " +
      "root mean square and at the most", rows: kept.pass.length, heard_again: heard.length,
    groups: HEARD_AGAIN.map(([name, of, units]) => {
      const mine = heard.filter((r) => units.includes(r.unit));
      const span = (k) => [Math.max, Math.min].map((f) => percent(f(...mine.map((r) => r.factor[k] - 1))));
      return { name, of, rows: mine.length, free_energy: span("a"), energy: span("e"), heat: span("c"), first_order: span("first") };
    }), left_out: Object.fromEntries(["fluid", "ice"].map((k) =>
      [k, [kept.function[k].a.err, kept.function[k].a.most].map(percent)])) };
  });
  const seen = read(reading), minus = (x) => x.toFixed(2).replace("-", "−"), left_ = seen.rows - seen.heard_again;
  same("the rows that the groups hold", seen.heard_again, seen.groups.reduce((s, g) => s + g.rows, 0));
  for (const g of seen.groups) {
    const spans = ["free_energy", "energy", "heat", "first_order"].map((k) => g[k].map(minus).join(" to "));
    const line = `| ${g.name} | ${g.rows} | ${spans.join(" | ")} |`;
    if (!restated.includes(line)) throw new Error(`${other} has no row like ${line}`);
  }
  const missFluid = pick(restated, words(`A row left out is missed by ${N}%, root mean square, and by ${N}% at the most\\.`), other);
  const missIce = pick(restated, words(`it misses a row left out by ${N}%, and by ${N}% at the most\\.`), other);
  same("a row of the fluid left out", missFluid.map(Number), seen.left_out.fluid);
  same("a row of ice left out", missIce.map(Number), seen.left_out.ice);
  same("the rows heard again", pick(told, words("(\\d+) of its 102 heard rows are heard again by both counts on one walk, and ",
    "each walk is the pass's by bits"), whose)[0], seen.heard_again);
  const falls = pick(told, words(`The free energy that the count adds falls by ${N} to ${N}% in the liquid from 250 to 500 K, by `,
    `${N} to ${N}% in ice from 40 to 240 K, and by ${N} to ${N}% in steam of 0\\.03 to 0\\.11 g/cm³\\.`), whose);
  const fall = Object.fromEntries(["liquid", "ice", "steam"].map((of, k) => {
    const v = seen.groups.filter((g) => g.of === of).flatMap((g) => g.free_energy);
    const span = [Math.max(...v), Math.min(...v)].map((x) => (-x).toFixed(1));
    same(`the fall in ${of}`, falls.slice(2 * k, (2 * k) + 2), span);
    return [of, span];
  }));

  // the sheet laid from the restated rows, each number of it held to the kept sheets' longer one
  const lines = fs.readFileSync(SHEETS, "utf8").split("\n"), row = (name) => {
    const v = pick(restated, words(`\\| ${name} \\| ${E} \\| ${E} \\| [+−]`), other);
    const cells = [...(lines.find((l) => l.startsWith(`${name}  `)) ?? "").slice(name.length).matchAll(/([\d.]+) ± ([\d.]+)/g)];
    [1, 2].forEach((c, k) => v.slice(2 * k, (2 * k) + 2).forEach((x, i) =>
      same(name, x, Number(cells[c]?.[i + 1]).toFixed(x.split(".")[1]?.length ?? 0))));
    return { was: v.slice(0, 2), now: v.slice(2) };
  };
  const dense = row("at 300 K"), boils = row("it boils at one atmosphere, K"), melts = row("ice melts, K");
  const light = row("ice where it melts, g/cm³");
  const beside = pick(restated, words(`Restated, the counted water stands ${E}% under the classical one at 300 K and one atmosphere, `,
    `where the sheet above has ${E}%\\. Its heat of boiling at 300 K stands ${E} kJ/mol under, where that sheet has ${E}, and its `,
    `ice melts ${E} K lower, where it has ${E}\\. \`STEP\\.md\` said ${E}%, ${E} kJ/mol and ${E} K before any row was heard again\\.`), other);
  const [thin, thinWas, heat, heatWas, , , thinSaid] = Array.from({ length: 9 }, (_, k) => beside.slice(2 * k, (2 * k) + 2));

  const res = file("run", kernel(whose), "the record of the readings"), wasm = file("run", mod, "the module that counts");
  const control = own("control", "step.bits"), gate = file("run", kernel("gate5c.mjs"), "the gate that walks and reads it");
  const walks = file("run", kernel("s5c_runs/heard120.json"), "what the gate's walks kept, a part of 5 ps at a time");
  const rows = file("run", ROWS, "the rows heard again by both counts, the function, and the 102 rows as read and as restated");
  const mine = file("run", reading, "this maker's own reading of the kept rows");
  const table = (how) => file("run", kernel(other), how), source = (how) => file("source", kernel("briefs/STEP.md"), how);
  const counts = own("rests_on", "motion.counts", "the count whose weight takes the step");
  const law = own("rests_on", "fine.fit", "the law that is walked"), MOL = "kJ/mol a molecule";

  statement("step.pushes", { found, about: "the first order of the nuclei's motion as the kernel's count hears it, beside the " +
      "walk's own pushes",
    says: `On a walk of 5 fs a step the count with the walk's step in its weight hears the first order of the nuclei's motion ` +
      `within ${farthest(push)}% of what the walk's own pushes hold, for travel and for each of three turnings.`,
    when: `${waters} waters of law 7 are walked under a bath of 300 K, and the pushes are read at every take of 10 ps. The count ` +
      `stands ${push[0]}% from them for travel and ${list(push.slice(1).map((x) => `${x}%`))} for the turnings about x, y and z, ` +
      `and the bar is ${pushBar}%. It takes each spring's own frequency from the heard one by the walk's step. The older count ` +
      `takes the heard frequency for the spring's own, and over ${long} ps at the same step it stands ` +
      `${list(older.map((x) => `${x}%`))} over the pushes.`,
    grounds: [res, gate, walks, wasm, control, source("the sum that is held to the pushes, and the bar"), counts, law],
    wrong_if: "gate5c.mjs, run again on the kept walks or on walks of its own, reads G1 red.",
    numbers: [...["travel", "the turning about x", "the turning about y", "the turning about z"].flatMap((what, k) =>
      [num(`${what}, off the pushes`, bare(push[k]), "%"), num(`${what}, by the older count`, older[k], "%")]),
    num("the bar", pushBar, "%")],
    native: { id: "STEP.md, G1", label: "the pushes" },
    use: { f12: ["test", "Whether the count of the cube's water hears the motion that its walk makes, by a road that no " +
      "spectrum enters."] } });

  statement("step.three", { found, about: "what the nuclei's motion adds to law 7's liquid, counted on walks of three steps",
    says: `On a walk of 5 fs a step the kernel's older count of the nuclei's motion stands ${over}% over the count of finer steps, ` +
      `and the count with the walk's step in its weight stands ${under}% under it.`,
    when: `${waters} waters of law 7 are walked ${long} ps at each of 5, 2.5 and 1.25 fs under a bath of 300 K, the soft motions' ` +
      `places at ${places} K. The free energy that the count adds is ${list([old5, old2, old1].map(([v]) => v))} ${MOL} by the older ` +
      `weight and ${list([new5, new2, new1].map(([v]) => v))} by the new one, and the mean of the last two is the count of finer ` +
      `steps. The bar holds every two of the new three within ${bar}% of each other, and they stand ${farthest(pairs)}% apart at the ` +
      `most. On 60 ps a step the bar was missed, at ${missed}%, and the brief names the longer walk for a miss. The errors are the ` +
      "scatter of parts of 5 ps and hold no slow drift.",
    grounds: [res, gate, walks, wasm, control, source("the three steps, the bar and the longer walk"), counts, law],
    wrong_if: "gate5c.mjs, walking the three steps again, reads G2 red, or the older count at 5 fs stands within two of its errors " +
      "of the finer steps'.",
    numbers: [...[["5", old5], ["2.5", old2], ["1.25", old1]].map(([t, v]) => num(`the older count at ${t} fs`, v[0], MOL)),
      ...[["5", new5], ["2.5", new2], ["1.25", new1]].flatMap(([t, v]) =>
        [num(`the count at ${t} fs`, v[0], MOL), num(`its error, ${t} fs`, v[1], MOL)]),
      num("the older count over finer steps", over, "%"), num("the count under finer steps", under, "%"),
      num("two steps apart, the most", farthest(pairs), "%"), num("the same on 60 ps a step", missed, "%")],
    native: { id: "STEP.md, G2", label: "three steps" },
    use: { f12: ["premise", "The cube's own water is walked at 5 fs, and a count of its nuclei's motion has to give what finer " +
      "steps give."] } });

  statement("step.rows", { found, about: "the count behind the cube's counted sheet, heard again with the walk's step in its weight",
    says: `With the walk's step right the free energy that the nuclei's motion adds to law 7's water falls by ` +
      `${fall.liquid.join(" to ")}% in the liquid from 250 to 500 K, by ${fall.ice.join(" to ")}% in ice from 40 to 240 K and by ` +
      `${fall.steam.join(" to ")}% in steam of 0.03 to 0.11 g/cm³.`,
    when: `${seen.heard_again} of the ${seen.rows} heard rows behind the cube's counted sheet are walked again at 5 fs a step, each ` +
      `by bits the walk that it was, and weighed both ways. The other ${left_} are restated by a smooth function laid on these. ` +
      `It misses a row left out by ${missFluid[0]}% in the fluid and by ${missIce[0]}% in ice, root mean square. The weight is a ` +
      `spring's. What it leaves is ${under}% in the liquid at 300 K, and no test reads it in ice or in steam. The programs that ` +
      "restate the rows stand outside the tree, and the kept rows give their arithmetic.",
    grounds: [res, table("the table of the rows heard again"), rows, mine, wasm, control, counts,
      own("rests_on", "step.three", "what the step does to a count"), law],
    wrong_if: "Rows that the function restates are heard again by both counts, and their falls miss the function's by over three " +
      "times what it misses a row left out by.",
    numbers: [num("rows heard again", seen.heard_again, "rows", seen.rows), ...Object.entries(fall).flatMap(([of, [a, b]]) =>
      [num(`the fall in ${of}, the least`, a, "%"), num(`the fall in ${of}, the most`, b, "%")]),
    num("a row of the fluid left out, missed by", missFluid[0], "% rms"), num("a row of ice left out, missed by", missIce[0], "% rms")],
    native: { id: "STEP.md, B9, FS4 and FS5", label: "the rows" },
    use: { f12: ["premise", "How far each place of the cube's counted sheet stands from the count with the step right."] } });

  statement("step.sheet", { found, about: "the kernel's own water in counts with the walk's step right, on trial",
    says: `With the walk's step right the kernel's own water in counts has ${pm(dense.now)} g/cm³ at 300 K and one atmosphere and ` +
      `boils at ${pm(boils.now)} K, on trial. The counted sheet of the tree, whose weight takes the step for none, has ` +
      `${dense.was[0]} and ${boils.was[0]}.`,
    when: `The same chain lays both sheets from the same walks. Here its ${seen.rows} heard rows are restated, ${seen.heard_again} by ` +
      `their own factor and ${left_} by a function. The classical column does not move. The water stands ${pm(thin)}% under the ` +
      `classical one, where the tree's sheet has ${pm(thinWas)}% and the brief foretold ${pm(thinSaid)}%. Its heat of boiling at 300 K ` +
      `stands ${pm(heat)} kJ/mol under, where the tree's has ${pm(heatWas)}. Its ice melts at ${pm(melts.now)} K with ` +
      `${pm(light.now)} g/cm³, where the tree's has ${melts.was[0]} and ${light.was[0]}. No sheet of the cube is laid on these rows. ` +
      "The structure's own answer to the count is left out, so this column too is neither a match with real water nor a miss.",
    grounds: [table("the two columns side by side"), rows, file("run", SHEETS, "nine sheets side by side, each laid from its own rows"),
      file("run", kernel("s5c_runs/restated.txt"), "the restated sheet's whole reading"),
      file("run", kernel(TIER.counted.trial), "the program that lays them"), own("rests_on", "step.rows", "the rows as they are restated"),
      own("rests_on", "sheet.water", "the classical sheet"), own("rests_on", "counted.known", "the program on a known answer")],
    wrong_if: "The whole pass heard again by the count with the step right moves the density by over three of its errors.",
    numbers: [num("density at 300 K, the step right", dense.now[0], "g/cm³"), num("its error", dense.now[1], "g/cm³"),
      num("the same on the tree's sheet", dense.was[0], "g/cm³"), num("the boiling temperature, the step right", boils.now[0], "K"),
      num("its error, the boiling", boils.now[1], "K"), num("the boiling on the tree's sheet", boils.was[0], "K"),
      num("the density under the classical one", thin[0], "%"), num("the same, as it was foretold", thinSaid[0], "%"),
      num("the heat of boiling under the classical one", heat[0], "kJ/mol"), num("the melting temperature, the step right", melts.now[0], "K"),
      num("its error, the melting", melts.now[1], "K"), num("ice where it melts, the step right", light.now[0], "g/cm³")],
    native: { id: "STEP.md, FS7 to FS9", label: "the counted sheet restated" },
    use: { f12: ["limit", "How far the walk's step alone moves the cube's own water in counts, with the structure's own answer left out."] } });

  link("step.three", "qualifies", "motion.counts", `On a walk of 5 fs a step a count that takes each heard frequency for the spring's ` +
    `own stands ${over}% over the count of finer steps.`, "step");
  link("step.sheet", "corrects", "counted.water", `The counted sheet's weight takes the walk's step for none. With the step right, on ` +
    `trial, the water at 300 K stands at ${dense.now[0]} g/cm³ and boils at ${boils.now[0]} K.`, "step");
  link("step.sheet", "qualifies", "counted.ice", `With the walk's step right, on trial, the ice melts at ${melts.now[0]} K with ` +
    `${light.now[0]} g/cm³, inside the errors of the counted ice.`, "step");
}

// ================================================================ the cube's sheet in counts: hear5v.mjs and count5v.mjs
// No module of its own: the count is kernel_s5n.wasm's, laid past a law's last page. The numbers are COUNTED_RESULTS.md's.
function countedSheet(program) {
  const whose = TIER.counted.results, text = results("counted"), found = since(kernel(whose), TODAY);
  const run = [file("run", kernel(whose), "the record of the tests' readings"),
    file("run", program, "the program that forms the two functions and runs the tests"),
    file("run", kernel("hear5v.mjs"), "the ear of a run")];

  const [caught, planted] = pick(text, /`node count5v\.mjs faults`: (\d+) of (\d+) caught/, whose);
  statement("counted.plants", { found, what: "instrument", about: "the planted faults of count5v.mjs",
    says: `The tests of the sheet in counts catch ${caught} of the ${planted} faults planted in its programs.`,
    when: "Each fault is one switch in the program or in the ear, and it is caught when a test that is green without it " +
      "reads red. The tests that catch them make no walk. The count speaks of the listed faults and of no other.",
    grounds: run, wrong_if: "node count5v.mjs faults, run again, leaves one of the caught faults green.",
    numbers: [num("faults caught", caught, "faults", planted)], native: { id: "count5v.mjs faults" },
    use: { f8: ["test", "F8 asks for planted faults behind each equality; these are the counted sheet's."] } });

  const [n, steps, side, more] = pick(text, /\| D0 the walk \| (\d+) molecules, ([\d,]+) steps: under law 5 .*?, under law 7 .*? are the unheard walk's; so are law 5's R1 at ([\d.]+) Å over ([\d,]+) steps/, whose);
  const [least, most, low, high] = pick(text, /cost ([\d.]+) to ([\d.]+) ms of processor a step of ([\d.]+) to ([\d.]+) ms/, whose);
  statement("counted.heard", { found, about: "the walks from which the cube's sheet is laid, heard while they are made",
    says: "What the nuclei's motion adds is heard in the same steps from which the cube's sheet is read, and the hearing " +
      `moves nothing: ${n} waters end ${steps} steps on the bytes of the walk that nobody hears, and so does a column of ice ` +
      `after ${more}.`,
    when: "Rigid waters in one box between two walls, under law 5 and under law 7, and one column of ice under law 5, " +
      `${side} Å a side. It is a comparison of bits over those three walks and not a proof. The count is of a walk's own ` +
      "motions, one molecule at a time.",
    grounds: [...run, own("control", "counted.plants"), own("mentions", "motion.counts", "the count itself")],
    wrong_if: "node count5v.mjs test --module, run again, ends the heard walk on other bytes than the unheard one's.",
    numbers: [num("steps heard, the box", steps.replace(",", ""), "steps"), num("steps heard, the ice", more.replace(",", ""), "steps"),
      num("the hearing's time at the most", most, "ms of a processor a step"), num("a step's time at the least", low, "ms of a processor")],
    native: { id: "COUNTED.md, D0", label: "the ear" },
    use: { f12: ["premise", "The sheet of the cube and what the nuclei's motion adds to it come from one and the same walk."] } });

  const [push, fine, rough, energy] = pick(text, /the pushes within ([\d.]+e-\d+) MPa, the energies within ([\d.]+e-\d+) kJ\/mol; ten sets with 0\.3% of scatter and a wild row: ([\d.]+) MPa and ([\d.]+) kJ\/mol/, whose);
  const [meet, under] = pick(text, /within ([\d.]+e-\d+) K of the functions' crossing, ([\d.]+) K under the classical front/, whose);
  const [chill, springs] = pick(text, /a liquid of springs at (\d+) K, a fifth under its rows, within ([\d.]+)%/, whose);
  statement("counted.known", { found, about: "the program that moves the cube's sheet by the nuclei's motion, on an answer that is known",
    says: `From rows whose answer is declared the program gives the added push back within ${plain(Number(push))} MPa and the ` +
      `added energy within ${plain(Number(fine))} kJ/mol. It finds the place where ice and liquid balance ${under} K under the ` +
      `classical one, where the declared functions cross, within ${plain(Number(meet))} K.`,
    when: `With a scatter of 0.3% and one wild row, ten sets come back within ${rough} MPa and ${energy} kJ/mol, root mean square. The ` +
      `rows are drawn from functions of the program's own form. A liquid of other springs is held within ${springs}% at ${chill} K, a fifth under its coldest row.`,
    grounds: [...run, own("control", "counted.plants")],
    wrong_if: "node count5v.mjs test, run again, reads one of D1 to D4 past its bar.",
    numbers: [num("the push given back, with the scatter", rough, "MPa rms"), num("the energy given back, with the scatter", energy, "kJ/mol rms"),
      num("the declared balance under the classical one", under, "K")],
    native: { id: "COUNTED.md, D1 to D3", label: "the functions" },
    use: { f12: ["premise", "The density, the boiling and the melting of the cube's water move together by one function, and by its slopes."] } });

  // the pass under law 7, moved by its own count: COUNTED_RESULTS.md's table and its two rows of what was foretold
  const pass = (f, how) => file("run", kernel(`s5s_runs/press/${f}`), how), moved = [pass("counted/readings_counted.json", "the readings moved by the count"), pass("counted/sheet5v.json", "the function and the counted water's numbers"), ...run,
    own("rests_on", "sheet.water", "the classical sheet"), own("rests_on", "counted.known", "the program on a known answer"), own("rests_on", "motion.counts", "the count itself")];
  const cells3 = (what) => { const v = pick(text, new RegExp(`\\| ${what} \\| ([\\d.,]+)(?: ± ([\\d.]+))? \\| ([\\d.,]+)(?: ± ([\\d.]+))? \\| ([\\d.,]+) \\|`), whose); return v.map((x) => x?.replace(/,/g, "")); };
  const d3 = cells3("at 300 K"), b3 = cells3("it boils at one atmosphere, K"), m3 = cells3("ice melts, K"), i3 = cells3("ice where it melts, g/cm³"), h3 = cells3("its heat of boiling at 300 K, kJ/mol");
  const [iceCount, icePath, icePathE] = pick(text, /At 240 K the count takes ([\d.]+)% off the density of its ice where nothing pushes\. Published path integrals of that model take ([\d.]+) ± ([\d.]+)% off/, whose);
  const [stepOver] = pick(text, /takes the walk's step for none, and its count stands ([\d.]+)% over the count with the step right/, whose);
  const TOO = `The count takes too much: on the ice of a published rigid water it takes ${iceCount}% off the density where published path integrals take ${icePath} ± ${icePathE}%. The structure's own answer to it is left out. Its weight takes the walk's step for none too, and it stands ${stepOver}% over the count with the step right.`;
  statement("counted.water", { found, about: "the sheet of the kernel's own water with its nuclei's motion held in counts",
    says: `With the motion of its nuclei held in counts the kernel's own water has ${d3[2]} ± ${d3[3]} g/cm³ at 300 K and one atmosphere and boils at ${b3[2]} ± ${b3[3]} K. With classical nuclei it has ${d3[0]} and boils at ${b3[0]}, and real water has ${d3[4]} and boils at ${b3[4]}.`,
    when: `The law is formed from the kernel's own solves, and no number of real water is read. The molecules are rigid. ${TOO} So the column is neither a match with real water nor a miss.`,
    grounds: [...moved, own("mentions", "counted.heard", "the ear")],
    wrong_if: "count5v.mjs readings, run again on the pass, or a second function through its heard rows, moves the density by over three of its errors.",
    numbers: [num("density at 300 K, counted", d3[2], "g/cm³"), num("its error", d3[3], "g/cm³"), num("the same, classical", d3[0], "g/cm³"), num("real water's density", d3[4], "g/cm³"), num("the boiling temperature, counted", b3[2], "K"), num("the same, classical", b3[0], "K"),
      num("real water's boiling temperature", b3[4], "K"), num("the heat of boiling at 300 K, counted", h3[2], "kJ/mol"), num("the same, classical", h3[0], "kJ/mol"), num("real water's heat of boiling", h3[4], "kJ/mol")],
    native: { id: "COUNTED.md, FD1 to FD3", label: "the counted sheet" },
    use: { f12: ["premise", "The cube's own water with the largest thing left out of its walk put back by a first reckoning."] } });

  const [cold, warm, there, bath, truth] = pick(text, /On trial ice under law 7 is lighter than real ice by ([\d.]+)% at 10, 60 and 100 K and by ([\d.]+)% from 160 to 265 K: .*? and ([\d.]+) at (\d+) K beside ([\d.]+)\./, whose);
  statement("counted.ice", { found, about: "ice of the kernel's own water with its nuclei's motion held in counts",
    says: `In counts the ice of the kernel's own water melts at ${m3[2]} ± ${m3[3]} K with ${i3[2]} ± ${i3[3]} g/cm³. With classical nuclei it melts at ${m3[0]} ± ${m3[1]} K with ${i3[0]}, and real ice at ${m3[4]} K with ${i3[4]}.`,
    when: `The counted ice is too light. ${TOO} Three faults of the count's reading of ice stand in the numbers too. On trial, with those faults out, the ice stands ${cold}% under real ice at 10 to 100 K and ${warm}% at 160 to 265 K, ${there} g/cm³ at ${bath} K beside ${truth}. That is open.`,
    grounds: [...moved, own("rests_on", "fine.warm_ice", "how stiff the ice is"), own("rests_on", "fine.melting", "the classical melting")],
    wrong_if: "A ring of copies walked on the same law reads as light an ice.",
    numbers: [num("the melting temperature, counted", m3[2], "K"), num("its error", m3[3], "K"), num("the same, classical", m3[0], "K"), num("real ice's", m3[4], "K"), num("density where it melts, counted", i3[2], "g/cm³"), num("its error, the density", i3[3], "g/cm³"), num("the same density, classical", i3[0], "g/cm³"), num("real ice's density", i3[4], "g/cm³")],
    native: { id: "COUNTED.md, FD4", label: "the counted ice" },
    use: { f12: ["limit", "The cube's ice in counts floats too high until the structure's own answer is read."] } });

  const g3 = cells3("ice's expansion, 99 to 265 K, 1e-4 a K");
  const settled = pick(text, /\| growth with heat, 99 to 265 K, 1e-4 a K \| ([\d.]+) ± [\d.]+ \| ([\d.]+) ± ([\d.]+) by the whole settling; ([\d.]+) ± ([\d.]+) laid on the walk's classical growth \|/, whose);
  statement("counted.ice_growth", { found, about: "how much ice of the kernel's own water grows with heat",
    says: `The ice of the kernel's own water grows more with heat than real ice, with its nuclei classical and with their motion in counts: by ${g3[0]} and ${g3[2]} parts in 10,000 a degree from 99 to 265 K, where real ice grows by ${g3[4]}.`,
    when: `The law is formed from the kernel's own solves, and no number of real water is read. The number is of the volume, and each is a mean over the span. ${TOO} Real ice's is the published equation's of 2006 (IAPWS). On trial a reading with the crystal's own quantum modes and the whole settling has ${settled[1]} ± ${settled[2]}, and ${settled[3]} ± ${settled[4]} laid on the walk's classical growth, so the most of what the counted ice grows by past real ice is that reading's fault.`,
    grounds: [...moved, pass("W4.json", "the cells' rise at three temperatures"), pass("W4_warm.json", "the same at two more"), own("rests_on", "fine.fit", "the law")],
    wrong_if: "press5v.mjs W4, run again on these bytes from other starts, reads a growth within three of these errors of real ice's.",
    numbers: [num("growth a degree, classical", g3[0], "1e-4 a K"), num("its error", g3[1], "1e-4 a K"), num("the same, counted", g3[2], "1e-4 a K"), num("its error, the counted", g3[3], "1e-4 a K"), num("real ice's", g3[4], "1e-4 a K")],
    native: { id: "SHEET.md, W4", label: "ice's growth" },
    use: { f12: ["limit", "The cube's own ice is too light by more the warmer it is."] } });

  const fd = (n) => pick(text, new RegExp(`\\| FD${n} [^|]*\\| ([^|]*?) \\| [^|]*\\| ([\\d.]+) ± ([\\d.]+)([^|]*) \\|`), whose), F = [1, 2, 3, 4, 5].map(fd), miss = [1, 2, 3, 4, 5].filter((n) => /: \*\*missed\*\*/.test(F[n - 1][3])), hit = [1, 2, 3, 4, 5].filter((n) => !miss.includes(n));
  const WHAT = ["the free energy added to the liquid at 300 K", "the liquid's density at 300 K", "the heat of boiling at 300 K", "the melting temperature", "the liquid's heat"];
  statement("counted.foretold", { found, about: "five numbers of the counted sheet that were foretold before any run",
    says: `Of five numbers of the kernel's own water in counts that were foretold before any run, ${word(hit.length)} came out as foretold and ${word(miss.length)} did not. Missed are ${list(miss.map((n) => WHAT[n - 1]))}.`,
    when: `The density falls by ${F[1][1]}% where ${F[1][0].replace(" less", "")} was said, the heat of boiling by ${F[2][1]} kJ/mol where ${F[2][0].replace(" less", "")} was, the melting by ${F[3][1]} K where ${F[3][0].replace(" K lower", "")} was, and the liquid's heat by ${F[4][1]} kJ/mol/K where ${F[4][0].replace(" less", "")} was. ` +
      "The trial behind the density stood on a stiffer liquid. The melting stands a third of its error past its range. The two heats were said with the spectrum held, and the liquid's springs soften with heat.",
    grounds: [...run, file("source", kernel("briefs/COUNTED.md"), "the numbers as they were foretold"), own("rests_on", "counted.water")],
    wrong_if: "The brief of an earlier commit holds other numbers than these.",
    numbers: F.map((f, k) => num(WHAT[k].replace(/^the /, ""), f[1], ["kJ/mol", "% less", "kJ/mol less", "K lower", "kJ/mol a K less"][k])),
    native: { id: "COUNTED.md, FD1 to FD5", label: "what was foretold" },
    use: { f12: ["background", "How well the size of the nuclei's part could be said before the walks were heard."] } });

  const [liquidE] = pick(text, /Four copies of its liquid at 300 K, read whole, stand at [\d.]+ ± ([\d.]+), [\d.]+ ± [\d.]+% under, and that settles nothing\./, whose);
  statement("counted.ring_owed", { found, kind: "question", about: "the kernel's own water when its structure gives way to its nuclei's motion",
    says: "How dense is the kernel's own water, and how dense its ice, when the structure of each gives way to the motion of its nuclei?",
    when: `The count is of springs at the classical walk's own spectrum. Copies of every nucleus joined in a ring read what it leaves out. The kernel's own ring has walked law 7's ice at 240 K and its liquid at 300 K with four copies, and the liquid's error of ${liquidE} g/cm³ settles nothing. No eight copies of law 7 are walked.`,
    grounds: [own("rests_on", "counted.water", "the counted sheet"), own("rests_on", "counted.ice", "the counted ice"), file("source", kernel(whose), "the count on a published water")],
    wrong_if: "A record holds the density of the kernel's own water by a ring of copies, with its error.",
    decided_by: "Walks of law 7's liquid at 300 K and of its ice at 240 K with four and with eight joined copies of every nucleus, by a pass of the kernel's own.",
    native: { id: "COUNTED_RESULTS.md, its limits", label: "the ring" },
    use: { f12: ["limit", "The largest thing still open between the kernel's own water and real water."] } });
  link("counted.water", "led_to", "counted.ring_owed", "The count is known to take too much, and the ring reads by how much.", "counted");
  link("counted.ice_growth", "led_to", "counted.ring_owed", "Part of the growth is the nuclei's, and the ring reads that part on the ice itself.", "counted");

  statement("counted.runs_owed", { found, kind: "question", about: "the cube's own water with its nuclei's motion held in counts",
    says: "How much lighter is the kernel's water, and how much sooner does it boil and melt, once the motion of its nuclei is held " +
      "in counts at every place its sheet is laid from?",
    when: "It was asked when the program stood and no full pass was heard. The structure's own answer to the count is not in it.",
    grounds: [own("rests_on", "counted.known", "the program on a known answer"), own("rests_on", "counted.heard", "the ear"),
      own("mentions", "sheet.runs_owed", "the same runs, for the classical sheet"), file("source", kernel("briefs/COUNTED.md"), "the runs by name")],
    wrong_if: "A record holds the counted sheet of the kernel's own water with its errors.",
    decided_by: "count5v.mjs readings and count5v.mjs read on the units heard under law 7, with sheet5v's sheet from the counted readings.",
    native: { id: "COUNTED.md, FD1 to FD5", label: "the runs" },
    use: { f12: ["limit", "Until the runs are made the cube's own water is classical in its nuclei."] } });
  link("counted.known", "led_to", "counted.runs_owed", "The program gives a declared answer back, and the kernel's own water is next.");
  link("counted.runs_owed", "led_to", "counted.water", "The question asked how much lighter the water is and how much sooner it boils, and the heard pass reads it.", "counted");
  link("counted.runs_owed", "led_to", "counted.ice", "The question asked how much sooner the ice melts, and the heard pass reads it.", "counted");
}

// ---- heavy water beside ordinary water (HEAVY_RESULTS.md): what law 7 foretold on a branch with the hydrogen's mass
// turned to the deuteron's, read from its sealed table at its own commit, and the measured numbers with their pages
function heavy(res) {
  const whose = TIER.heavy.results, text = results("heavy"), found = since(res, TODAY), dir = "engine/kernel/water_runs/heavy";
  const [branch, commit] = pick(text, /on the branch `([\w/-]+)`\. They stand there at commit `([0-9a-f]{40})`/, whose);
  const reading = standing("heavy_read.json", false, { commit, results_sha256: sha(res) }, () => {
    const show = (f) => git("show", `${commit}:${dir}/${f}`), T = JSON.parse(show("table.json")), words = show("table.txt").toString().replace(/\s+/g, " ");
    const digest = (f) => createHash("sha256").update(show(f)).digest("hex"), ascii = text.replaceAll("−", "-"), from_words = (re) => pick(words, re, "table.txt").map(Number);
    // the measured numbers: the finding's table, and the page or the equation that each is read in
    const lines = fs.readFileSync(res, "utf8").split("\n"), from = [];
    for (let i = lines.indexOf("| number | read in |") + 2; lines[i]?.startsWith("|"); i++) from.push(lines[i].split("|").slice(1, 3).map((x) => x.trim()));
    const measured = (row, re, page) => { const [cell] = pick(ascii, new RegExp(`\\| ${row}[^|]*\\| [^|]* \\| ([^|]*) \\|`), whose), read_in = from.find(([n]) => page.test(n));
      if (!read_in) throw new Error(`${whose} names no page for ${page}`);
      const [value, error] = pick(cell, re, whose); return { value: Number(value), ...(error && { error: Number(error) }), read_in: read_in[1] }; };
    const sealed = (at, v) => (Array.isArray(v) ? { value: v[0], error: v[1], at: `table.json, ${at}` } : { value: v, at: `table.json, ${at}` });
    const steam = T.virial.find((v) => v.T === 423), parts = [steam.arms, steam.travel, steam.turnings], a = /^\+?(-?[\d.]+)/;
    const [asRead, asReadRatio, step, stepRatio, right, , rightRatio, , share88, share88Ratio] = from_words(/the liquid at 300 K,.*?together and the steams' pressures, heavy over light: as read (\S+) and ([\d.]+); with 0\.95 (\S+) and ([\d.]+); frequencies put right (\S+) ± ([\d.]+) and ([\d.]+) ± ([\d.]+); with 0\.88 (\S+) and ([\d.]+)/);
    const [open, openLag, openRatio, openLagRatio] = from_words(/the same on the line to no faces: (\S+) and (\S+); the pressures ([\d.]+) and ([\d.]+)/), [boilsLag, meltsLag] = from_words(/at no faces: boiling ([\d.]+) K and melting ([\d.]+) K with it/);
    const ice = (w) => ({ turning_point: w.all.v, bend: w.all.bend, sums: w.sides.map((p) => ({ volume: p.v, sum: p.rest + p.travel + p.turns })) });
    const [equations, library] = pick(text, /The reference equations are the two fluids' published ones, (.+?), as (CoolProp \d+\.\d+\.\d+) holds them/, whose), [how] = pick(text, /(The issue is read itself\. The other pages are read in search summaries alone, and none is opened\.)/, whose);
    return { branch, files: Object.fromEntries(["REPORT.md", "table.txt", "table.json"].map((f) => [`${dir}/${f}`, digest(f)])),
      measured_ones: { how, the_reference_equations: `${equations}, as ${library} holds them` },
      rows: [
        { name: "the depth of two lone molecules of heavy water", unit: "cm⁻¹", kernel: sealed("pair.heavy.none", T.pair.heavy.none), measured: measured("the depth of a lone pair", /\((\d+) ± (\d+) and/, /^the depth of the heavy pair/) },
        { name: "the depth of two lone molecules of ordinary water", unit: "cm⁻¹", kernel: sealed("pair.light.none", T.pair.light.none), measured: measured("the depth of a lone pair", /and (\d+) ± (\d+)\)/, /^the depth of the light pair/) },
        { name: "steam's pressure at 300 K, heavy over light", unit: "of ordinary steam's", kernel: sealed("depth.ratio", T.depth.ratio), with_the_lag: openLagRatio, measured: measured("steam's pressure at 300 K", a, /^steam at 300 K/) },
        { name: "the liquid's free energy beside steam at 300 K, heavy less light", unit: "kJ/mol a molecule", kernel: sealed("depth.together", T.depth.together), with_the_lag: openLag, measured: measured("the liquid's free energy", a, /^steam at 300 K/) },
        { name: "boiling at one atmosphere, heavy less light", unit: "K", kernel: sealed("faces.boiling", T.faces.boiling), with_the_lag: boilsLag, measured: measured("boiling at one atmosphere", a, /^heavy water boils/) },
        { name: "melting, heavy less light", unit: "K", kernel: sealed("faces.melting", T.faces.melting), with_the_lag: meltsLag, measured: measured("melting, K", a, /^heavy ice melts/) },
        { name: "steam's second virial coefficient at 423 K, heavy less light", unit: "cm³/mol", kernel: sealed("virial at 423 K, arms, travel and turnings", [parts.reduce((s, p) => s + p[0], 0), Math.hypot(...parts.map((p) => p[1]))]), measured: measured("steam's second virial", a, /^the second virial/) },
        { name: "molecules in a volume of the liquid at 300 K, heavy less light, by the arms alone", unit: "%", kernel: sealed("density.arms", T.density.arms), measured: measured("the liquid at 300 K", a, /^the liquid at 300 K/) }],
      steam_read_six_ways: [["the count as read, the slab's words", asRead, asReadRatio], ["the step's 0.95, the slab's words", step, stepRatio], ["the frequencies put right, the slab's words", right, rightRatio], ["0.88 of the count, the slab's words", share88, share88Ratio], ["the frequencies put right, no faces", open, openRatio], ["the same with the electrons' lag", openLag, openLagRatio]]
        .map(([way, kj_mol, ratio]) => ({ way, kj_mol, ratio, at: "table.txt" })),
      ice_at_0_k: { unit: "Å³ and kJ/mol a molecule", at: "table.json, zero.h and zero.d, before the step for the faces", light: ice(T.zero.h), heavy: ice(T.zero.d) } };
  });
  const E = read(reading), [heavyPair, lightPair, steam, energy, boils, melts, virial, liquid] = E.rows, six = E.steam_read_six_ways;
  // a number in words, as the results have it
  const said = (s) => { const t = String(s).replaceAll("-", "−"); if (!text.includes(t)) throw new Error(`${whose} does not hold ${t}`); return t; };
  const both = (r, d) => said(`${r.kernel.value.toFixed(d)} ± ${r.kernel.error.toFixed(d)}`), its = (r) => said(r.measured.error ? `${r.measured.value} ± ${r.measured.error}` : r.measured.value);
  if (!(E.ice_at_0_k.light.bend < 0 && E.ice_at_0_k.heavy.bend < 0)) throw new Error("a parabola of ice at 0 K opens upward, and the results say that both open downward");
  const far = [energy, boils, melts].map((r) => r.kernel.value / r.measured.value).sort((x, y) => x - y), edge = Number(pick(text, /or under ([\d.]+), refutes/, whose)[0]), ranked = [...six].sort((x, y) => x.ratio - y.ratio), under = ranked.filter((w) => w.ratio < edge), over = ranked.filter((w) => w.ratio >= edge);
  const run = [file("run", res, "the table beside the measured numbers"), file("run", reading, "the sealed table's numbers, and where each number comes from"),
    { role: "mentions", ref: { place: { repo: REPO, commit, path: `${dir}/REPORT.md`, at: "section 'The sealed table'" } }, how: "the report of the walks, on its branch" }, own("rests_on", "fine.fit", "the law"), own("rests_on", "nucleus.mass", "the deuteron's mass, by its count")];
  const [green, tests, caught, faults] = pick(text, /`node gate_heavy\.mjs` reads (\d+) of (\d+) tests green and `node plants_heavy\.mjs` catches (\d+) of (\d+) planted faults\. Neither is run again here/, whose), [trial] = pick(text, /The leading session's trial of it stood at ([\d.]+ ± [\d.]+) cm⁻¹/, whose);
  const SAME = `It is one law with the hydrogen's mass turned to the deuteron's, 2 by the hadron's count, and no measured number of heavy water enters a program. The numbers stand at commit ${commit.slice(0, 12)} of the branch ${branch}, and no module of it is in the tree. Its gate reads ${green} of ${tests} tests green there and catches ${caught} of ${faults} planted faults, and neither is run again here.`;
  statement("heavy.pair", { found, about: "how deep two lone molecules of heavy water hold each other, under the kernel's seventh law",
    says: `Under the kernel's seventh law two lone molecules of heavy water hold each other ${both(heavyPair, 1)} cm⁻¹ deep, where ${its(heavyPair)} is measured. Two of ordinary water hold ${both(lightPair, 1)}, where ${its(lightPair)} is measured.`,
    when: `The molecules are rigid and walk with all their motion, and the depth is on the line through two steps to no step. ${SAME} The number is not blind: a trial of the heavy pair stood at ${trial}, beside the measured depth, before this one was committed. The measured depths are read in search summaries of the pages that the results name.`,
    grounds: run, wrong_if: "heavy_pair.mjs of that commit, run again with other draws, reads a depth over three of its errors away, or the page named for it gives another measured depth.",
    numbers: [num("two of heavy water", heavyPair.kernel.value.toFixed(1), "cm⁻¹"), num("its error", heavyPair.kernel.error.toFixed(1), "cm⁻¹"), num("the same, measured", heavyPair.measured.value, "cm⁻¹"), num("the measured one's error", heavyPair.measured.error, "cm⁻¹"),
      num("two of ordinary water", lightPair.kernel.value.toFixed(1), "cm⁻¹"), num("its error, ordinary water", lightPair.kernel.error.toFixed(1), "cm⁻¹"), num("the same, measured, ordinary water", lightPair.measured.value, "cm⁻¹"), num("the measured one's error, ordinary water", lightPair.measured.error, "cm⁻¹")],
    native: { id: "HEAVY_RESULTS.md, the finding", label: "the lone pair" },
    use: { f12: ["test", "The cube's law with the nuclei's mass alone turned, beside a measured number of two molecules."] } });
  statement("heavy.bulk", { found, about: "how far heavy water's steam, boiling and melting stand from ordinary water's, under the kernel's seventh law",
    says: `Under the kernel's seventh law heavy steam at 300 K stands at ${said(steam.kernel.value.toFixed(3))} of ordinary steam's pressure, and heavy water boils ${said(boils.kernel.value.toFixed(2))} K and melts ${said(melts.kernel.value.toFixed(1))} K higher than ordinary water. Measured are ${its(steam)}, ${its(boils)} K and ${its(melts)} K. Each shift goes the measured way and ${far[0].toFixed(1)} to ${far.at(-1).toFixed(1)} times as far.`,
    when: `The walks are classical, with the nuclei's motion counted on their springs, and the three are taken to no faces. Steam's shift is the liquid's free energy beside it, ${said(energy.kernel.value.toFixed(3))} kJ/mol a molecule against ${its(energy)}. The ways to read the walks give steam ${said(ranked[0].ratio.toFixed(3))} to ${said(ranked.at(-1).ratio.toFixed(3))}. ` +
      `Steam's second virial coefficient at 423 K moves by ${both(virial, 2)} cm³/mol, and by ${its(virial)} in the two fluids' reference equations. The liquid's molecules in a volume move by ${both(liquid, 2)}% by the arms alone, and by ${its(liquid)}% in those equations. Ice's volume at 0 K has no reading: the sealed table's is the turning point of a parabola that opens downward. ${SAME} The predictions are not blind, for issue #550 states measured numbers beside its rule. Steam's measured ones are the issue's, and those equations give them again. Boiling's and melting's are read in search summaries.`,
    grounds: [...run, own("rests_on", "counted.water", "ordinary water's own boiling and melting"), own("rests_on", "motion.counts", "the count itself"), own("mentions", "lag.liquid", "the lag, in the kernel since")],
    wrong_if: "heavy_read.mjs of that commit, run again on its walks, forms another of the three numbers, or a page named in the results gives another measured one.",
    numbers: [[steam, 3], [energy, 3], [boils, 2], [melts, 1], [virial, 2], [liquid, 2]].flatMap(([r, d]) => [num(r.name, r.kernel.value.toFixed(d), r.unit), num(`${r.name}, measured`, r.measured.value, r.unit)]),
    native: { id: "HEAVY_RESULTS.md, the finding", label: "steam, boiling and melting" },
    use: { f12: ["limit", "How far the nuclei's part of the cube's water stands off, read where the electrons' law drops out of the difference."] } });
  const ways = (a) => list(a.map((w) => said(w.ratio.toFixed(3))));
  statement("heavy.ruling", { found, kind: "question", about: "the nuclei's part of the kernel's water, by the steam of heavy water",
    says: "Does heavy water's steam refute the nuclei's part of the kernel's water, by the rule that issue #550 set before the table?",
    when: `The rule: a steam ratio of 1.0 or more, or under ${edge}, refutes the nuclei's part. The walks at 300 K are read in ${word(six.length)} ways. ${word(under.length).replace(/^./, (c) => c.toUpperCase())} stand under the edge, ${ways(under)}, and ${word(over.length)} over it, ${ways(over)}. The ruling is the research lead's and is open.`,
    grounds: [own("rests_on", "heavy.bulk", "the steam it turns on"), file("source", res, "the rule's words and the readings"), file("run", reading, "the readings from the sealed table")],
    wrong_if: "A ruling of the research lead on this table is on record.",
    decided_by: "The research lead's ruling. The next test is the same turn of the mass in the spread walk under the final law, with no number to turn, and it is no longer blind.",
    native: { id: "HEAVY_RESULTS.md, the rule, and the ruling", label: "the ruling" },
    use: { f12: ["limit", "Until it is ruled, this table neither refutes the nuclei's part of the cube's water nor keeps it."] } });
  link("counted.water", "led_to", "heavy.bulk", "Heavy water's boiling and melting move about the counted sheet's own numbers of ordinary water.", "heavy");
  link("heavy.bulk", "led_to", "heavy.ruling", "Steam's row stands just over the rule's lower edge, and the ways to read the walk lie on both sides of it.");
}

// ---- the trial law's walks (TRIAL_WALKS_RESULTS.md): law 7 with a trial's words of the arms on S5g's spread walk,
// beside law 7 and real water. The numbers are the results'. The logs are read again at the commits that the results
// name, and a number that they give otherwise stops the group.
async function trial(res) {
  const whose = TIER.trial.results, text = results("trial"), found = since(res, TODAY);
  const LOGS = "engine/kernel/water_runs/crowd", RT = (kelvin) => 8.31446261815324e-3 * kelvin, MOLE = 0.01801528;
  const runs = new Map([...text.matchAll(/\| `(claude\/water-runs-(\d+))` \| `([0-9a-f]{40})` \|/g)]
    .map(([, branch, n, commit]) => [n, { branch, commit }]));
  if (runs.size !== 6) throw new Error(`${whose} names ${runs.size} commits of walks, not six`);

  // the table by the names of its rows: real water's cell, law 7's and the trial's
  const table = new Map(fs.readFileSync(res, "utf8").split("\n").filter((l) => l.startsWith("| "))
    .map((l) => l.split("|").slice(1, 5).map((x) => x.trim())).map(([name, ...cells]) => [name, cells]));
  const cell = (name, k) => {
    const [value, error] = pick(table.get(name)?.[k] ?? "", /^([\d.,]+)(?: ± ([\d.]+))?(?: \(\d+ walks\))?$/,
      `the row "${name}" of ${whose}`);
    return { value, error, said: error ? `${value} ± ${error}` : value };
  };
  const row = (name) => ({ get real() { return cell(name, 0); }, get seven() { return cell(name, 1); }, get trial() { return cell(name, 2); } });
  const liquid = (kelvin) => row(`the liquid at ${kelvin} K${kelvin === 300 ? ", a slab of 600" : ""}`);
  const thick = row("the liquid at 300 K, a slab of 1,200"), pull = (kelvin) => row(`the pull of a face at ${kelvin} K, mN/m`);
  const ice = row("ice at 240 K, no faces"), iceOf = (n, kelvin = 240) => row(`ice at ${kelvin} K, a slab of ${n}`);
  const leaving = (kelvin) => row(`the heat of leaving the liquid at ${kelvin} K, no faces, kJ/mol`);
  const HOLDS = "the liquid's heat capacity, 300 to 360 K, no faces, J/(kg K)", holds = row(HOLDS);

  // the logs again: a slab's law, molecules, kelvin, the ps left out of its density and of its pull, and its walks by
  // their run, folder and name. The pull of two sets of walks is their mean by their errors.
  const SLABS = [["trial", 600, 260, 40, 40, "38 props/trial/s260"], ["trial", 600, 280, 20, 20, "32 props/trial/s280"],
    ["trial", 600, 300, 10, 10, "32 props/trial/s300", "38 props/trial/s300", "40 crowd1/s300"],
    ["trial", 600, 320, 20, 10, "40 props/trial/s320"], ["trial", 600, 340, 10, 10, "40 props/trial/s340"],
    ["trial", 600, 360, 10, 10, "40 props/trial/s360"],
    ["trial", 1200, 300, 40, null, "36 thick/trial/s300", "40 thick/trial/s300"],
    ["trial", 1200, 360, 40, null, "40 thick/trial/s360"],
    ["seven", 600, 300, 10, 10, "35 props/seven/s300", "32 law7/s300"], ["seven", 600, 360, 10, 10, "35 props/seven/s360"],
    ["seven", 1200, 300, 40, null, "35 thick/seven/s300"]];
  const ICES = [["trial", 600, 200, "41 props/trial/i200"], ["trial", 600, 240, "41 props/trial/i240"],
    ["trial", 600, 260, "41 props/trial/i260"], ["trial", 1200, 240, "36 thick/trial/i240"],
    ["seven", 600, 240, "41 props/seven/i240"], ["seven", 600, 260, "41 props/seven/i260"],
    ["seven", 1200, 240, "35 thick/seven/i240"]];
  const commits = [...runs.values()].map((r) => r.commit).join(" "), MODULE = { trial: "crowd1.wasm", seven: TIER.spread.module };
  const of = (all, law, molecules, kelvin) => all.find((s) => s.law === law && s.molecules === molecules && s.kelvin === kelvin);
  const W = await import(pathToFileURL(kernel("walk5g.mjs")).href);
  const reading = standing("trial_read.json", false, { commits, results_sha256: sha(res) }, () => {
    const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length, to = (x, d = 6) => Number(x.toFixed(d));
    const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
    const names = new Map([...runs].map(([n, { commit }]) => [n,
      git("ls-tree", "-r", "--name-only", commit, "--", LOGS).toString().split("\n")]));
    const shown = (n, f) => git("show", `${runs.get(n).commit}:${f}`);
    const digests = new Set([...runs.keys()].map((n) => createHash("sha256").update(shown(n, `${LOGS}/${MODULE.trial}`)).digest("hex")));
    if (digests.size !== 1) throw new Error(`the six commits hold ${digests.size} modules named ${MODULE.trial}`);
    const logs = (law, set) => {
      const [n, start] = set.split(" "), re = new RegExp(`^${LOGS}/${start}(?:w\\d+)?_\\d+\\.txt$`);
      return names.get(n).filter((f) => re.test(f)).map((f) => {
        const words = shown(n, f).toString();
        if (!words.slice(0, words.indexOf("\n")).includes(` on ${MODULE[law]}, spread, `)) {
          throw new Error(`${f} is no spread walk on ${MODULE[law]}`);
        }
        return { name: path.basename(f).replace(/_\d+\.txt$/, ""), log: `${n} ${f.slice(LOGS.length + 1)}`, words };
      });
    };
    // the groups of some walks past `from` ps by the walk's own reader, laid in a folder under names of their own
    const heard = (walks, from) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trial-walks-"));
      try {
        walks.forEach((w, k) => fs.writeFileSync(path.join(dir, `${w.name}_${k + 1}.txt`), w.words));
        const groups = [...W.groupsOf(dir, from).values()];
        if (!groups.length || groups.some((g) => !g)) throw new Error(`a walk of ${walks[0]?.log} has not ended`);
        return groups;
      } finally { fs.rmSync(dir, { recursive: true }); }
    };
    // the pull of a face: a set's mean over its walks past `from` ps, and two sets by their errors
    const pulled = (sets, from) => {
      const each = sets.map((walks) => walks.map(({ words }) => words.split("\n")
        .map((l) => /^\s*([\d.]+) ps .* {2}pull (\S+) mN\/m/.exec(l)).filter((m) => m && Number(m[1]) > from)
        .map((m) => Number(m[2])))).filter((walks) => walks.every((w) => w.length))
        .map((walks) => walks.map(mean)).map((v) => ({ v: mean(v), e: sem(v), walks: v.length }));
      if (!each.length) return null;
      const weight = each.reduce((s, x) => s + (1 / (x.e ** 2)), 0);
      return { mn_m: to(each.reduce((s, x) => s + (x.v / (x.e ** 2)), 0) / weight, 3), error: to(weight ** -0.5, 3),
        sets: each.length, walks: each.reduce((s, x) => s + x.walks, 0), past_ps: from };
    };
    const slabs = SLABS.map(([law, molecules, kelvin, from, pullFrom, ...sets]) => {
      const walks = sets.map((s) => logs(law, s)), all = walks.flat();
      const [g, more] = heard(all, from), late = heard(all, 40)[0];
      if (more || g.n !== molecules || g.kelvin !== kelvin || g.mode !== "spread") {
        throw new Error(`${sets.join(", ")} is not one slab of ${molecules} molecules at ${kelvin} K on the spread walk`);
      }
      const [rho, e] = W.told(g, 1), held = late.walks.map((w) => mean(w.map((l) => l[2] + l[9])));
      const face = pullFrom === null ? null : pulled(walks, pullFrom);
      return { law, molecules, kelvin, walks: g.walks.length, past_ps: from, g_cm3: to(rho), error: to(e),
        potential_and_gap: { kj_mol: to(mean(held)), error: to(sem(held)), past_ps: 40 },
        ...(face && { pull: face }), logs: all.map((w) => w.log) };
    });
    const ices = ICES.map(([law, molecules, kelvin, set]) => {
      const all = logs(law, set), sides = heard(all, 10), rest = W.atRest(sides);
      if (sides.length !== 2 || sides.some((g) => g.n !== molecules || g.kelvin !== kelvin || g.mode !== "spread")) {
        throw new Error(`${set} is not ${molecules} molecules of ice at ${kelvin} K at two sides on the spread walk`);
      }
      return { law, molecules, kelvin, walks: all.length, past_ps: 10, sides: sides.map((g) => g.side),
        g_cm3: to(rest.rho[0]), error: to(rest.rho[1]), logs: all.map((w) => w.log) };
    });
    // no faces: twice the thick slab less the thin one
    const bare = (all, law, kelvin, f) => {
      const [a, b] = [1200, 600].map((n) => f(of(all, law, n, kelvin)));
      return [(2 * a[0]) - b[0], Math.hypot(2 * a[1], b[1])];
    };
    const [constant] = pick(text, /and −([\d.]+) kJ\/mol a molecule that acts on no place/, whose).map(Number);
    const leaves = (law, kelvin) => {
      const [v, e] = bare(slabs, law, kelvin, (s) => [s.potential_and_gap.kj_mol, s.potential_and_gap.error]);
      return { law, kelvin, kj_mol: to(RT(kelvin) - v + (law === "trial" ? constant : 0), 3), error: to(e, 3) };
    };
    const heats = [leaves("trial", 300), leaves("trial", 360), leaves("seven", 300)], [cool, hot] = heats;
    const holding = (warm) => to((((4 * RT(1)) - ((warm.kj_mol - cool.kj_mol) / 60)) * 1000) / MOLE, 0);
    // the slab of 1,200 at 360 K is not settled when it ends: the same heat by three tens of its picoseconds
    const [late] = heard(logs("trial", "40 thick/trial/s360"), 30), thin = of(slabs, "trial", 600, 360).potential_and_gap;
    const tens = [30, 40, 50].map((a) => {
      const v = late.walks.map((w) => mean(w.filter(([ps]) => ps > a && ps <= a + 10).map((l) => l[2] + l[9])));
      return { ps: [a, a + 10], kj_mol: to(RT(360) + constant - ((2 * mean(v)) - thin.kj_mol), 3), error: to(Math.hypot(2 * sem(v), thin.error), 3) };
    });
    return { how: "walk5g.mjs's groupsOf, told and atRest on the logs at the commits; a log is its run and its path " +
        `under ${LOGS}`, runs: Object.fromEntries([...runs].map(([n, r]) => [n, r.branch])),
      modules: { trial: MODULE.trial, trial_sha256: [...digests][0], seven: MODULE.seven }, slabs, ices,
      no_faces: { how: "twice the slab of 1,200 molecules less the slab of 600",
        ice_240: ["trial", "seven"].map((law) => [law, bare(ices, law, 240, (s) => [s.g_cm3, s.error])])
          .map(([law, [v, e]]) => ({ law, g_cm3: to(v), error: to(e) })),
        leaving: { how: "RT less the potential and the gap past 40 ps, and the trial's constant", heats },
        leaving_at_360_k_by_tens_of_ps: { how: "the same with the slab of 1,200 molecules in these ps alone", law: "trial", tens },
        heat_capacity: { how: "4 R less the slope of the heat of leaving from 300 to 360 K", law: "trial",
          j_kg_k: holding(hot), error: to((Math.hypot(hot.error, cool.error) * 1000) / 60 / MOLE, 0),
          by_the_hot_slabs_last_ten_ps: holding(tens.at(-1)) } } };
  });
  const E = read(reading), bareNumber = (x) => Number(x.replace(/,/g, ""));
  // what the results print of a slab, and of the hot slab's drift, is what the logs give, digit by digit. What else is
  // taken to no faces the results form of printed numbers, and it is inside its error
  const agree = (what, value, printed) => {
    if (value.toFixed(printed.split(".")[1]?.length ?? 0) !== printed) throw new Error(`${whose} has ${printed} for ${what}, and the logs give ${value}`);
  };
  const agrees = (what, [value, error], c) => { agree(what, value, c.value); agree(`the error of ${what}`, error, c.error); };
  const inside = (what, value, c) => {
    if (!(Math.abs(value - bareNumber(c.value)) <= Number(c.error))) throw new Error(`${whose} has ${c.said} for ${what}, and the logs give ${value}`);
  };
  for (const s of E.slabs) {
    const what = `the slab of ${s.molecules} at ${s.kelvin} K, ${s.law}`, its = s.molecules === 600 ? liquid(s.kelvin) : s.kelvin === 300 ? thick : null;
    if (its) agrees(what, [s.g_cm3, s.error], its[s.law]);
    if (s.pull) agrees(`the pull of ${what}`, [s.pull.mn_m, s.pull.error], pull(s.kelvin)[s.law]);
  }
  for (const s of E.ices) agrees(`the ice of ${s.molecules} at ${s.kelvin} K, ${s.law}`, [s.g_cm3, s.error], iceOf(big(s.molecules), s.kelvin)[s.law]);
  for (const s of E.no_faces.ice_240) inside(`the ice with no faces, ${s.law}`, s.g_cm3, ice[s.law]);
  for (const h of E.no_faces.leaving.heats) inside(`the heat of leaving at ${h.kelvin} K, ${h.law}`, h.kj_mol, leaving(h.kelvin)[h.law]);
  inside("the heat capacity", E.no_faces.heat_capacity.j_kg_k, holds.trial);
  const TENS = E.no_faces.leaving_at_360_k_by_tens_of_ps.tens, drift = pick(text, new RegExp("By that slab's 30 to 40, 40 to 50 and 50 to 60 ps the heat of leaving is ([\\d.]+) ± ([\\d.]+), ([\\d.]+) ± ([\\d.]+) and " +
    "([\\d.]+) ± ([\\d.]+) kJ/mol\\. On the last 10 ps alone the heat capacity is ([\\d,]+) J/\\(kg K\\), beside the table's ([\\d,]+ ± \\d+)\\. The table's errors of the two leave this drift out\\."), whose);
  TENS.forEach((s, k) => agrees(`the heat of leaving at 360 K from ${s.ps.join(" to ")} ps`, [s.kj_mol, s.error], { value: drift[2 * k], error: drift[(2 * k) + 1] }));
  const [, , , , , , lateHolds, tableHolds] = drift;
  if (big(E.no_faces.heat_capacity.by_the_hot_slabs_last_ten_ps) !== lateHolds || tableHolds !== holds.trial.said) throw new Error(`${whose} has ${lateHolds} beside ${tableHolds} for the heat capacity on the last 10 ps, and the logs give another`);

  // the words of the finding, and the shares that the table gives for them
  const [pairs, two, own3, constant] = pick(text, /It takes ([\d.]+) of the pairs' words, ([\d.]+) of the triples' words of two pulls and ([\d.]+) of the triples' own, and −([\d.]+) kJ\/mol a molecule that acts on no place/, whose);
  const share = (c, real) => 100 * Math.abs((bareNumber(c.value) / bareNumber(real.value)) - 1), WALKED = [260, 280, 300, 320, 340];
  const [within, least, most] = pick(text, /\*\*The trial's liquid stands within about ([\d.]+)% of real water's density from (\d+) to (\d+) K\.\*\*/, whose);
  const [hotOff] = pick(text, /At 360 K it is ([\d.]+)% too light/, whose), [iceOff] = pick(text, /\*\*Its ice at 240 K is ([\d.]+)% too light\.\*\*/, whose);
  const [gap] = pick(text, /less than half of its gap of ([\d.]+)%/, whose), [thin] = pick(text, /from a thin slab alone is too high by some ([\d.]+)%/, whose);
  const [weak] = pick(text, /Ice and liquid are bound some (\d+)% too weakly/, whose);
  const [latticeOff, denseOff, denseError] = pick(text, /in ice the two laws' push agrees within ([\d.]+)% of the volume, and in the liquid law 7 would stand ([\d.]+) ± ([\d.]+)% less dense/, whose);
  const [drawn, drawnError, leave, leaveError] = pick(text, /In the liquid the arms' own quantum motion draws the molecules together by ([\d.]+) ± ([\d.]+)% on the same frames, and with the law's push the two leave ([\d.]+) ± ([\d.]+)%/, whose);
  const [lowLeast, lowMost] = pick(text, /the liquid's heat capacity is (\d+) to (\d+)% low/, whose);
  const [holdsLow, holdsHigh] = pick(table.get(HOLDS)[0], /^([\d,]+) to ([\d,]+)$/, `the row "${HOLDS}" of ${whose}`);
  if (Number(least) !== WALKED[0] || Number(most) !== WALKED.at(-1) || !WALKED.every((k) => Number(share(liquid(k).trial, liquid(k).real).toFixed(1)) <= Number(within))) {
    throw new Error(`${whose} says ${within}% from ${least} to ${most} K, and a row of its table stands further off`);
  }
  for (const [what, printed, value] of [["the liquid at 360 K", hotOff, share(liquid(360).trial, liquid(360).real)], ["the trial's ice", iceOff, share(ice.trial, ice.real)],
    ["law 7's ice", gap, share(ice.seven, ice.real)], ["a thin slab of ice", thin, share(iceOf(600).trial, ice.trial)]]) agree(`${what}, in %`, value, printed);
  agree("what the liquid's two parts leave", denseOff - drawn, leave); agree("the error of what they leave", Math.hypot(denseError, drawnError), leaveError);
  agree("the least that the heat capacity is low by", share(holds.trial, { value: holdsLow }), lowLeast); agree("the most", share({ value: lateHolds }, { value: holdsHigh }), lowMost);
  if (!(share(ice.trial, ice.seven) < Number(gap) / 2)) throw new Error(`${whose} says that the trial closes less than half of the gap, and its table does not`);

  // where the logs of some slabs stand: a place a commit, with the walks' folders and names
  const logsOf = (sets) => [...runs].map(([n, r]) => [n, r, sets.filter((s) => s.startsWith(`${n} `)).map((s) => s.split(" ")[1])]).filter(([, , at]) => at.length)
    .map(([, r, at]) => ({ role: "mentions", ref: { place: { repo: REPO, commit: r.commit, path: LOGS, at: [...new Set(at)].join(", ") } }, how: `the walks' logs, on the branch ${r.branch}` }));
  const run = [file("run", res, "the table beside law 7 and real water"), file("run", reading, "this maker's own reading of the logs at their commits"),
    file("run", kernel("walk5g.mjs"), "the walk's program, and its reader of the logs")];
  const stands = [own("control", "spread.bits", "the module of law 7's walks, held to its referee"), own("rests_on", "spread.walk", "the walk"), own("rests_on", "fine.fit", "law 7, whose words of the arms the trial changes"),
    own("mentions", "shared.line", "the line that a tier of the kernel forms after the trial's")];
  const slabsOf = (f) => SLABS.filter(f).flatMap((s) => s.slice(5)), icesOf = ICES.map((s) => s[3]);
  const LAW = `Of law 7's words of the arms the law takes ${pairs} of the pairs', ${two} of the triples' of two pulls and ${own3} of the triples' own, with −${constant} kJ/mol a molecule that acts on no place. ` +
    "A program on trial read them. S4s's own line differs from these. The final law's is another again, held on whole slabs with no constant.";
  const WALK = "The walks are the spread walk's, by coins at a step of 5 fs, of rigid molecules in slabs with two free faces. No module of this tree holds the trial's record, and the logs stand on the branches of the runs.";
  const AGAIN = "walk5g.mjs's own reader, run again on the logs at the named commits, gives another density of a slab, or ", bareOf = E.no_faces;
  const UNHELD = "No commit named here holds that reading.";
  const REFERENCE = "Real water's numbers are of its reference equations at 1 atm.";
  const each = (a, f) => list(a.map(f)), OTHERS = WALKED.filter((k) => k !== 300), PULLS = [260, 280, 300, 320, 360];

  statement("trial.liquid", { found, about: "the density of the liquid of law 7 with a trial's words of the arms, beside law 7's and real water's",
    says: `Law 7 with a trial's words of the arms holds its liquid within about ${within}% of real water's density from ${least} to ${most} K. At 300 K it reads ${liquid(300).trial.said} g/cm³, ` +
      `where law 7 reads ${liquid(300).seven.said} and real water has ${liquid(300).real.said}.`,
    when: `${LAW} ${WALK} A slab has 600 molecules. Four walks stand behind a temperature, twelve behind 300 K, and eight behind law 7's number. ${REFERENCE} The trial's slabs read ` +
      `${each(OTHERS, (k) => liquid(k).trial.said)} g/cm³ at ${each(OTHERS, String)} K, where real water has ${each(OTHERS, (k) => liquid(k).real.said)}. A slab of 1,200 at 300 K reads ${thick.trial.said}, and law 7's reads ` +
      `${thick.seven.said}. At 360 K the trial's liquid is ${hotOff}% too light, ${liquid(360).trial.said} beside ${liquid(360).real.said}. Beside frames of a published law of many bodies, the results tell, ` +
      `law 7 with its arms as classical points stands ${denseOff} ± ${denseError}% less dense, and the arms' own quantum motion draws it together by ${drawn} ± ${drawnError}%. The two leave ${leave} ± ${leaveError}%. That settles neither ` +
      `that two errors cancel in this density nor that they do not. ${UNHELD}`,
    grounds: [...run, ...logsOf(slabsOf(([law, n, kelvin]) => kelvin !== 360 || (law === "trial" && n === 600))), ...stands],
    wrong_if: `${AGAIN}further walks of this law read one off by three of these errors.`,
    numbers: [...WALKED.flatMap((k) => [num(`the trial's liquid at ${k} K`, liquid(k).trial.value, "g/cm³"), num(`its error at ${k} K`, liquid(k).trial.error, "g/cm³"), num(`real water at ${k} K`, liquid(k).real.value, "g/cm³")]),
      num("law 7's liquid at 300 K", liquid(300).seven.value, "g/cm³"), num("the error of law 7's", liquid(300).seven.error, "g/cm³")],
    native: { id: "TRIAL_WALKS_RESULTS.md, the table", label: "the trial's liquid" },
    use: { f12: ["test", "The density of the cube's own liquid at five temperatures, with new words of the arms and with its nuclei's spread, beside real water's."] } });

  statement("trial.ice", { found, about: "the density of the ice of law 7 with a trial's words of the arms at 240 K, beside law 7's and real ice's, and what a slab's faces do to it",
    says: `Law 7 with a trial's words of the arms holds its ice at 240 K at ${ice.trial.said} g/cm³ where nothing pushes on it and with no faces, ${iceOff}% lighter than real ice's ${ice.real.said}. Law 7's own ice reads ` +
      `${ice.seven.said} there, so the trial closes less than half of a gap of ${gap}%. The free faces of a slab press its ice: 600 waters read ${iceOf(600).trial.said}.`,
    when: `${LAW} ${WALK} The ice is walked at two sides of its box, two walks each, and read where nothing pushes on them, with its errors over blocks of 10 ps. A slab of 1,200 waters reads ${iceOf("1,200").trial.said} g/cm³, and ` +
      `no faces is twice the thick slab less the thin one. Read again from the logs that gives ${bareOf.ice_240[0].g_cm3.toFixed(4)} for the trial's ice and ${bareOf.ice_240[1].g_cm3.toFixed(4)} for law 7's, each inside its error here. Law 7's two slabs read ${iceOf(600).seven.said} and ${iceOf("1,200").seven.said}. At 200 and at 260 K thin slabs alone are walked, and their rows hold the faces' press. Real ice is ` +
      `of the equation of Feistel and Wagner, 2006. The results tell that the gap is not in the law at rest: beside frames of a published law of many bodies the two laws' push on ice agrees within ${latticeOff}% of the volume. ${UNHELD}`,
    grounds: [...run, ...logsOf(icesOf), ...stands],
    wrong_if: `${AGAIN}a slab thicker than these stands off the line through the two by three of its errors.`,
    numbers: [["the trial's ice, no faces", ice.trial], ["law 7's ice, no faces", ice.seven], ["the trial's ice, 1,200 waters", iceOf("1,200").trial], ["the trial's ice, 600 waters", iceOf(600).trial],
      ["law 7's ice, 1,200 waters", iceOf("1,200").seven], ["law 7's ice, 600 waters", iceOf(600).seven]].flatMap(([name, c]) => [num(name, c.value, "g/cm³"), num(`the error of ${name}`, c.error, "g/cm³")])
      .concat(num("real ice at 240 K", ice.real.value, "g/cm³")),
    native: { id: "TRIAL_WALKS_RESULTS.md, the table", label: "the trial's ice" },
    use: { f12: ["limit", "How far the cube's own ice stands off with its nuclei's spread held, and how much of that a thin slab hides."] } });

  statement("trial.misses", { found, about: "what the liquid of law 7 with a trial's words of the arms does not match in real water: its binding, its heat capacity and the pull of its faces",
    says: `Law 7 with a trial's words of the arms holds its liquid too weakly. A molecule leaves it at 300 K for ${leaving(300).trial.said} kJ/mol, and real water for ${leaving(300).real.said}. From 300 to 360 K its heat ` +
      `capacity is ${lowLeast} to ${lowMost}% low: ${holds.trial.said} J/(kg K), and ${lateHolds} on the hot slab's last 10 ps alone, where real water has ${holdsLow} to ${holdsHigh}. At 340 K its face pulls by ${pull(340).trial.said} mN/m, where real water's pulls by ${pull(340).real.said}.`,
    when: `${LAW} ${WALK} ${REFERENCE} The heats are taken to no faces, twice a slab of 1,200 molecules less one of 600, and the trial's constant stands in the heats of leaving. At 360 K a molecule leaves for ${leaving(360).trial.said} kJ/mol, ` +
      `beside ${leaving(360).real.said}. The slab of 1,200 at 360 K still grows denser when its 60 ps end, and that heat and the heat capacity stand on it. ` +
      `By its ${each(TENS, (s) => s.ps.join(" to "))} ps the heat of leaving is ${each(TENS, (_, k) => `${drift[2 * k]} ± ${drift[(2 * k) + 1]}`)} kJ/mol, and the errors told of that heat and of the heat capacity leave this drift out. Read again from the logs past 40 ps the two heats are ${bareOf.leaving.heats[0].kj_mol.toFixed(2)} and ${bareOf.leaving.heats[1].kj_mol.toFixed(2)} kJ/mol and the heat capacity is ${big(bareOf.heat_capacity.j_kg_k)} J/(kg K), each inside its error here. A molecule leaves law 7's liquid at 300 K for ${leaving(300).seven.said}. At ` +
      `${each(PULLS, String)} K the trial's faces pull by ${each(PULLS, (k) => pull(k).trial.said)} mN/m, and real water's by ${each(PULLS, (k) => pull(k).real.said)}. The results tell the ice as bound some ${weak}% too weakly too, and no ` +
      "row of theirs holds that number. The flows, the densest point near 4 °C, the critical point and the melting place are not walked under this law.",
    grounds: [...run, ...logsOf(SLABS.flatMap((s) => s.slice(5))), ...stands],
    wrong_if: "The logs at the named commits, read again past the same picoseconds, give a number off by more than its error here, or longer walks of this law read its binding, its heat capacity and its faces' pull as real water has them.",
    numbers: [["the heat of leaving at 300 K", leaving(300), "kJ/mol"], ["the heat of leaving at 360 K", leaving(360), "kJ/mol"], ...[340, ...PULLS].sort((a, b) => a - b).map((k) => [`the pull of a face at ${k} K`, pull(k), "mN/m"])]
      .flatMap(([name, r, unit]) => [num(name, r.trial.value, unit), num(`the error of ${name}`, r.trial.error, unit), num(`${name}, real water`, r.real.value, unit)])
      .concat([num("the heat capacity from 300 to 360 K", bareNumber(holds.trial.value), "J/(kg K)"), num("the error of the heat capacity", holds.trial.error, "J/(kg K)"),
        num("the heat capacity on the hot slab's last 10 ps", bareNumber(lateHolds), "J/(kg K)"), ...TENS.map((s, k) => num(`the heat of leaving at 360 K by the slab's ${s.ps.join(" to ")} ps`, drift[2 * k], "kJ/mol")),
        num("the heat capacity, real water, the least", bareNumber(holdsLow), "J/(kg K)"), num("the heat capacity, real water, the most", bareNumber(holdsHigh), "J/(kg K)")]),
    native: { id: "TRIAL_WALKS_RESULTS.md, the finding", label: "the binding, the heat and the faces" },
    use: { f12: ["limit", "What the next law of the cube's water has to win past its density: the binding, the heat capacity and the pull of hot water's faces."] } });

  link("fine.liquid", "led_to", "trial.liquid", "Law 7's liquid is walked there with classical nuclei at one temperature, and here with their spread at two. With other words of the arms it is walked at six.", "trial");
  link("fine.ice", "led_to", "trial.ice", "Law 7's ice is walked there with classical nuclei, and here with their spread and with other words of the arms.", "trial");
  link("counted.ring_owed", "led_to", "trial.liquid", "The question asks how dense law 7's liquid is when its structure gives way to its nuclei's motion. The spread walk reads it by another way than the ring.", "trial");
  link("counted.ring_owed", "led_to", "trial.ice", "The question asks how dense law 7's ice is when its structure gives way to its nuclei's motion. The spread walk reads it by another way than the ring.", "trial");
  link("trial.misses", "qualifies", "trial.liquid", "The law whose liquid stands near real water's density holds it too weakly at the same temperatures.", "trial");
}

// ========================================================== the final law, each part of the answer apart: kernel_s5a.wasm
// The numbers are S5A_RESULTS.md's, which gate5a.mjs, words5a.mjs and past5a.mjs tell. The line of the arms' three words
// is solved here again from the kept sums of the slabs, by the normal equations of this file, and a number that the
// results print otherwise stops the group. The tier has no referee of its own: its text is the spread walk's, and law
// 7's pins are read on it with law 7's numbers staged. The walks on its record are the group `walked`.
function finalLaw(mod) {
  const whose = TIER.final.results, told = results("final").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  const minus = (x) => x.replace("-", "−"), bare = (x) => x.replace("-", ""), count = (x) => x.replace(/,/g, ""), A = "(-?[\\d.]+) ± ([\\d.]+)";
  const [bytes, digest] = pick(told, /`engine\/kernel\/kernel_s5a\.wasm` \(`build_s5a\.sh`; ([\d,]+) bytes, .*? its record of the law the digest `(0x[0-9a-f]{16})`/, whose);
  const [record] = pick(told, /The module parts from it in the record's ([\d,]+) bytes alone\./, whose);
  const [pairs, lagged, lagless, armed, thirds, kept] = pick(told, new RegExp("\\| the inner electrons and the light \\| [^|]* \\| ([\\d,]+) pairs \\| .*?\\| the lag \\| [^|]* \\| ([\\d,]+) pairs; (\\d+) of the wall or past 7\\.5 Å have none \\| " +
    ".*?\\| the arms \\| [^|]* \\| ([\\d,]+) pairs, ([\\d,]+) triples; (\\d+) pairs keep law 7's \\|"), whose);
  const line = pick(told, new RegExp(`Plain least squares gives ${A} of the pairs' word, ${A} of the triples' of two pulls and ${A} of their own\\. It leaves ([\\d.]+) of (\\d+) numbers\\. A constant left free comes to ${A} kJ/mol a molecule\\.`), whose);
  const [leaves, asked, free, freeOff] = line.slice(6), [first, trials] = pick(told, /The line of this tier's first trial had one of (-[\d.]+), which no word of the law carried, and the trial law of `TRIAL_WALKS_RESULTS\.md` has one of (-[\d.]+)\./, whose);
  const phases = (head) => pick(told, new RegExp(`\\| the slabs \\| ${head} \\|[-| ]*\\| ice at 240 K \\| ${A} \\| ${A} \\| \\| the liquid at 300 K \\| ${A} \\| ${A} \\|`), whose);
  const off = phases("the energy \\| its slope, a unit of ln V"), binds = phases("the energy, kJ/mol a molecule \\| its slope, a unit of ln V");

  // the line again from the kept sums: two misses a slab, the energy's and the slope's, each over its declared width
  const SLABS = kernel("s5a_runs/slabs.json"), PAST = kernel("s5a_runs/past.json"), [width, slopeWidth] = pick(flat(kernel("briefs/EIGHT.md")), /the least of Σ \(energy's miss\/([\d.]+)\)² \+ \(slope's miss\/([\d.]+)\)² over the slabs/, "EIGHT.md").map(Number);
  const reading = standing("s5a_read.json", false, { module: TIER.final.module, module_sha256: sha(mod), slabs_sha256: sha(SLABS), past_sha256: sha(PAST), results_sha256: sha(kernel(whose)) }, () => {
    const { slabs } = read(SLABS), past = read(PAST), to = (x) => Number(x.toFixed(6));
    const least = (constant) => {
      const n = constant ? 4 : 3, rows = slabs.flatMap((s) => [width, slopeWidth].map((w, k) => ({ x: [...["pairs", "both", "own"].map((c) => s[c][k] / w), ...(constant ? [Number(k === 0) / w] : [])], y: s.wanted[k] / w })));
      const M = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => rows.reduce((t, r) => t + (r.x[i] * r.x[j]), 0)), ...Array.from({ length: n }, (_, j) => Number(i === j)), rows.reduce((t, r) => t + (r.x[i] * r.y), 0)]);
      for (let i = 0; i < n; i++) {
        const p = M.reduce((b, r, k) => (k > i && Math.abs(r[i]) > Math.abs(M[b][i]) ? k : b), i);
        [M[i], M[p]] = [M[p], M[i]]; M[i] = M[i].map((v, _, r) => v / r[i]);
        M.forEach((r, k) => { if (k !== i) M[k] = r.map((v, j) => v - (r[i] * M[i][j])); });
      }
      const line = M.map((r) => r[2 * n]);
      return { line: line.map(to), errors: M.map((r, i) => to(Math.sqrt(r[n + i]))), squares: to(rows.reduce((t, r) => t + ((r.y - r.x.reduce((s, v, i) => s + (v * line[i]), 0)) ** 2), 0)), numbers: rows.length };
    };
    return { how: "the least squares of the slabs' kept sums by this maker's own normal equations; the last number of the second is a constant, kJ/mol a molecule", widths: [width, slopeWidth],
      slabs: slabs.reduce((o, s) => ({ ...o, [s.phase]: (o[s.phase] ?? 0) + 1 }), {}), three_numbers: least(false), with_a_constant: least(true), past: { solves: past.solves, field: to(past.field), c9: to(past.c9), triples: past.thirds.length, deep_rows: past.deep.length } };
  });
  const E = read(reading), agree = (what, value, printed) => { if (value.toFixed(printed.split(".")[1]?.length ?? 0) !== printed) throw new Error(`${whose} has ${printed} for ${what}, and the reading is ${value}`); };
  [0, 1, 2].forEach((k) => { agree(`number ${k + 1} of the line`, E.three_numbers.line[k], line[2 * k]); agree(`the error of number ${k + 1}`, E.three_numbers.errors[k], line[(2 * k) + 1]); });
  agree("the squares that the line leaves", E.three_numbers.squares, leaves); agree("the constant left free", E.with_a_constant.line[3], free); agree("its error", E.with_a_constant.errors[3], freeOff);
  const loose = E.with_a_constant.errors[0].toFixed(3), [ofIce, ofLiquid] = [E.slabs.ice240q, E.slabs.liq300q];
  const [fresh, rowsDeep] = pick(told, /The kernel solved ([\d,]+) fresh triples by CCSD\(T\) in aug-cc-pVDZ, and (\d+) of the law's own rows stand beside them\./, whose);
  const [less] = pick(told, /what the charges and the bending of three waters hold less their pairs': ([\d.]+)% less than by second order;/, whose), [c9, hartrees] = pick(told, /\*\*the far third, C9\*\*: at ([\d.]+) of law 7's strength, ([\d.]+) hartree bohr\^9;/, whose);
  const [near] = pick(told, /\*\*the near third's (\d+) numbers\*\*, held by the map's own rows\./, whose);
  const [formed, of, groups, missed, ...over] = pick(told, new RegExp("The form leaves ([\\d.]+) of the solves' ([\\d.]+) kJ/mol rms\\. Left out by (\\d+) whole groups in ten folds it misses by ([\\d.]+)\\. " +
    "Over the folds the first strength runs from (-[\\d.]+) to (-[\\d.]+) and the second from ([\\d.]+) to ([\\d.]+)\\."), whose);
  const percent = (x) => (-100 * Number(x)).toFixed(2);
  agree("C9's strength", E.past.c9, c9); agree("what the field's third loses, in %", -100 * E.past.field, less);
  if (E.past.solves !== Number(fresh) + Number(rowsDeep) || String(E.past.deep_rows) !== rowsDeep || big(E.past.triples) !== thirds || String(E.three_numbers.numbers) !== asked) throw new Error(`${whose} has other counts of solves or rows than the kept files`);

  const res = file("run", kernel(whose), "the record of the readings"), wasm = file("run", mod, "the module that holds the law"), gate = file("run", kernel("gate5a.mjs"), "the gate that reads it");
  const seen = file("run", reading, "this maker's own solve of the line from the kept sums"), brief = (how) => file("source", kernel("briefs/EIGHT.md"), how), map = file("run", kernel("map5a.json"), "the rows, and who read each word");
  const planted = counted("final", "plants"), green = counted("final", "gates"), WALKS = "The walks of ice and of the liquid on this record are told in FINAL_WALKS_RESULTS.md.";
  const AT = `The law's record has the digest ${digest}.`;

  statement("final.plants", { found, what: "instrument", about: `the planted faults of ${TIER.final.module}, its rows' host and its words' two hosts`,
    says: `The gate of ${TIER.final.module} catches ${planted[0]} of the ${planted[1]} faults planted in the tier.`,
    when: "Each fault is one edit built into a copy: of the host that lays the rows, of the two hosts that make the words, of the law's numbers or of the walk's text, or a flag of the gate. It is caught when a test reads red that is green without it, and where the brief names a test for it, " +
      "when that test is the red one. The costs are not read in these runs, and no fault is listed for them. The count speaks of the listed faults and of no other.",
    grounds: [res, file("run", kernel("plants5a.mjs"), "the faults, one a run"), gate, wasm],
    wrong_if: "engine/kernel/plants5a.mjs, run again, leaves one of the caught faults green.",
    numbers: [num("faults caught", planted[0], "faults", planted[1])], native: { id: "plants5a.mjs" },
    use: { f8: ["test", "F8 asks for planted faults behind each equality, and these are this tier's."] } });

  const costs = pick(told, /\| W4 the walk's cost \| \*\*red\*\*: ([\d.]+) and ([\d.]+) of `kernel_s5g\.wasm`'s in the first two runs, ([\d.]+) in the third; the bar ([\d.]+) \|/, whose), [third, tests] = pick(told, /A third whole run, in the tree that this file ships in, reads (\d+) of (\d+), W4 with the others\./, whose);
  const TURN = `${A}, from ([\\d.]+) to ([\\d.]+)`, turn = (when) => pick(told, new RegExp(`\\| after the ${when}, (\\w+) of each \\| ${TURN} \\| ${TURN} \\|`), whose), [early, late] = [turn("first two runs"), turn("third run")];
  const dearer = pick(told, /By the means this law's step costs ([\d.]+ ± [\d.]+%) more than the older module's on the first machine and ([\d.]+ ± [\d.]+%) more on the third run's\./, whose);
  const [records, answers] = pick(told, /law 7's pins hold on that text, (\d+) records and (\d+) answers of the forming;/, whose);
  statement("final.gate", { found, what: "instrument", about: `${TIER.final.module} at its gate, and the test of its walk's cost`,
    says: `The gate of ${TIER.final.module} reads ${green[0]} of ${green[1]} tests green in two whole runs and ${third} in a third. The test that turns is the cost of a step of the walk: it is ${costs[0]}, ${costs[1]} and ${costs[2]} of the spread walk's module, and the bar is ${costs[3]}.`,
    when: `The tier has no referee of its own. Its text is the spread walk's: staged with law 7's numbers it is kernel_s5g.wasm by its ${bytes} bytes, law 7's pins hold on that text at ${records} records and ${answers} answers of the forming, and the module parts from it in the record's ${record} bytes alone. ` +
      `A reading of the cost is the median of five processes. The first two runs are of one machine and the third is of another. In turn on the first the spread walk's module beside a copy of itself reads ${early[1]} ± ${early[2]}, from ${early[3]} to ${early[4]}, and this law beside it ${early[5]} ± ${early[6]}, ${early[0]} of each. ` +
      `On the other the copy reads ${late[1]} ± ${late[2]}, from ${late[3]} to ${late[4]}, and this law ${late[5]} ± ${late[6]}, ${late[0]} of each. So the stopwatch scatters by the bar's whole margin, and by the means this law's step costs ${dearer[0]} and ${dearer[1]} more. The bar is not moved, and the test is told red by the first two runs. ` +
      "The gate's form in CI reads neither this test nor the cost of the forming.",
    grounds: [res, gate, wasm, file("run", kernel(TIER.spread.module), "the module that the text is with law 7's numbers"), own("control", "final.plants"), own("rests_on", "spread.bits", "that module held to its referee"), own("rests_on", "fine.bits", "law 7's pins")],
    wrong_if: "engine/kernel/gate5a.mjs, run again on these bytes, reads another test than the walk's cost red.",
    numbers: [num("tests green in the first two whole runs", green[0], "tests", green[1]), num("tests green in the third", third, "tests", tests), num("the walk's cost, the first run", costs[0], "of the spread walk's"), num("the second", costs[1], "of the spread walk's"),
      num("the third", costs[2], "of the spread walk's"), num("its bar", costs[3], "of the spread walk's"), num("a module beside itself, the least", early[3], "of itself"), num("a module beside itself, the most", early[4], "of itself"),
      num("law 7's records equal by bits", records, "records", records)],
    native: { id: "gate5a.mjs", label: "the gate and W4" },
    use: { f8: ["premise", "The text is a kernel tier's that has a referee, and with that tier's numbers the module is that tier's by bits. A comparison is what F8 calls a check, not its proof."] } });

  const control = own("control", "final.gate", "the gate, whose one red test is a cost");
  const HOST = file("run", kernel("words5a.mjs"), "the program that lays the words and holds the line"), SUMS = file("run", SLABS, "each slab's three words and what it asks for");
  statement("final.line", { found, about: "the final law of the kernel's water, whose rows hold each part of the answer apart, and the line that lays the arms' answer on them",
    says: `The final law of the kernel's water holds each part of the answer apart. Three numbers with no constant lay the arms' answer of a whole crowd on its pairs and its triples: ${line[0]} ± ${line[1]} of the pairs' word, ${line[2]} ± ${line[3]} of the triples' word of two pulls and ${line[4]} ± ${line[5]} of the triples' own.`,
    when: `${AT} Its rows are law 7's ${pairs} pairs and ${thirds} triples. A pair's line is the sum of six words: the solve, its limit, its step, the arms' answer, the inner electrons with light, and the electrons' lag. A triple's is the sum of three: its third, the arms' answer and what stands past second order. ` +
      `${lagless} pairs of the wall or of far waters have no lag, and ${kept} keep law 7's word of the arms. The three numbers are the least squares over ${ofIce} slabs of ice at 240 K and ${ofLiquid} of the liquid at 300 K, 600 waters each, that stand still. Each slab asks for an energy and for its slope in the logarithm of the volume, at declared widths of ${width} and ${slopeWidth} kJ/mol a molecule, and the errors are by these widths. The line leaves ${leaves} of ${asked}. ` +
      `That it has no constant is chosen, for a law of waters is nothing where the waters stand apart. The slabs bear that out and do not prove it: a constant left free comes to ${minus(free)} ± ${freeOff} kJ/mol a molecule, and the first number's error is then ${loose}. The line is one for two phases at one temperature each. ${WALKS}`,
    grounds: [res, HOST, SUMS, seen, file("run", kernel("s4f_runs/words4f.json"), "the three words of every row"), map, wasm, control, brief("choices 9 to 13, the words and the line"), own("rests_on", "fields.slabs", "what a whole slab asks for"), own("rests_on", "inner.rule", "the inner electrons' word"), own("rests_on", "lag.form", "the lag's word"),
      own("rests_on", "fine.fit", "the rows"), own("rests_on", "third.carried", "why a line on every water's words is the same line on the pairs and the triples")],
    wrong_if: "words5a.mjs --hold, run again on the kept words and these bytes, solves another line, or slabs of a third state of water ask for a constant past its error.",
    numbers: [num("of the pairs' word", line[0], "ratio"), num("its error", line[1], "ratio"), num("of the triples' word of two pulls", line[2], "ratio"), num("its error, two pulls", line[3], "ratio"), num("of the triples' own word", line[4], "ratio"), num("its error, own", line[5], "ratio"),
      num("a constant left free", free, "kJ/mol a molecule"), num("its error, the constant", freeOff, "kJ/mol a molecule"), num("the squares that the line leaves", leaves, "of their widths", asked), num("slabs", ofIce + ofLiquid, "slabs")],
    native: { id: "EIGHT.md, choices 11 to 13", label: "the line" },
    use: { f12: ["premise", "The law that the cube's water is walked on, and how the answer of a whole crowd's arms enters its pairs and triples."] } });

  statement("final.slabs", { found, about: "what the final law leaves of the energy and of the slope that whole slabs of the kernel's ice and its liquid ask for",
    says: `Formed on ${ofIce + ofLiquid} whole slabs, the final law gives them back what their arms ask for within half an error. It is off by ${minus(off[0])} ± ${off[1]} kJ/mol a molecule in ice at 240 K and by ${minus(off[4])} ± ${off[5]} in the liquid at 300 K.`,
    when: `The line is formed on these same slabs. So this says that three numbers are enough for both phases, and it foretells nothing. ${AT} The law is formed with its words and heard on ${ofIce} slabs a phase of 600 waters that stand still, and an error is the scatter of the ${ofIce} over the root of ${ofIce}. ` +
      `In the logarithm of the volume it is off by ${minus(off[2])} ± ${off[3]} kJ/mol a molecule in ice and by ${minus(off[6])} ± ${off[7]} in the liquid. The bar is twice the error. What a slab asks for is the kernel's own level of the arms and no measured number. ${WALKS}`,
    grounds: [res, gate, SUMS, wasm, control, own("rests_on", "final.line", "the line, formed on these slabs"), own("rests_on", "fields.slabs", "what a whole slab asks for")],
    wrong_if: "gate5a.mjs, run again on these bytes, reads L9 red, or fresh slabs of the same two phases ask for more than twice these errors.",
    numbers: [num("off in energy, ice", off[0], "kJ/mol a molecule", ofIce), num("its error, ice", off[1], "kJ/mol a molecule"), num("off in slope, ice", off[2], "kJ/mol a molecule", ofIce), num("the slope's error, ice", off[3], "kJ/mol a molecule"),
      num("off in energy, the liquid", off[4], "kJ/mol a molecule", ofLiquid), num("its error, the liquid", off[5], "kJ/mol a molecule"), num("off in slope, the liquid", off[6], "kJ/mol a molecule", ofLiquid), num("the slope's error, the liquid", off[7], "kJ/mol a molecule")],
    native: { id: "EIGHT.md, L9", label: "the slabs" },
    use: { f12: ["test", "Whether the rows of the cube's law give a whole slab the arms' answer that they are laid by."] } });

  const SOLVED = "solved by CCSD(T) in aug-cc-pVDZ with the nuclei at rest and each oxygen's inner pair held";
  statement("final.past", { found, about: "what CCSD(T) holds of three waters past second order, as a word of the final law",
    says: `What three waters hold past second order is two strengths and a small rest. The field's own third is ${less}% less than by second order. The far pull's third, C9, stands at ${c9} of law 7's, ${hartrees} hartree bohr⁹. Whole groups of triples that are left out of the forming are missed by ${missed} kJ/mol rms of ${of}.`,
    when: `${fresh} fresh triples of waters are ${SOLVED}, and ${rowsDeep} of law 7's own rows stand beside them. The field's own third is what the charges and the bending of three waters hold less their pairs'. The two strengths and the near third's ${near} numbers are formed together, and the rows hold the near third's. ` +
      `${groups} whole groups are left out in ten folds, and over the folds the field's third runs from ${percent(over[1])} to ${percent(over[0])}% less and C9 from ${over[2]} to ${over[3]} of law 7's. The form leaves ${formed} of the solves that it is formed on. By the results the word binds a molecule of the slabs by ${bare(binds[0])} ± ${binds[1]} kJ/mol harder in ice at 240 K and by ` +
      `${bare(binds[4])} ± ${binds[5]} in the liquid at 300 K. Those errors are the slabs' scatter alone, the word's own is not in them, and no test of the gate reads the two. The solves are of one space, and what a wider one adds to the far third is not in the word. ${WALKS}`,
    grounds: [res, file("run", kernel("past5a.mjs"), "the program that forms the word"), file("run", kernel("past_runs/solves.jsonl"), "the fresh solves"), file("run", kernel("past_runs/list.json"), "their places"), file("run", PAST, "the word of every triple, and the two strengths"), wasm, control,
      brief("choices 16 to 19, the word past second order"), own("rests_on", "deep.far", "the far pull's third in what CCSD(T) adds"), own("rests_on", "fine.fit", "the rows, and the strength that C9 is told by")],
    wrong_if: "past5a.mjs, run again on the kept solves, forms other strengths, or solves of other triples are missed by twice what the folds leave out.",
    numbers: [num("the field's own third, less than by second order", less, "%"), num("C9 over law 7's", c9, "ratio"), num("C9", hartrees, "hartree bohr⁹"), num("missed by the folds, rms", missed, "kJ/mol", E.past.solves), num("the solves, rms", of, "kJ/mol", E.past.solves), num("left of the solves it is formed on, rms", formed, "kJ/mol", E.past.solves),
      num("C9 over the folds, the least", over[2], "ratio"), num("C9 over the folds, the most", over[3], "ratio"), num("the word on the slabs, ice", binds[0], "kJ/mol a molecule", ofIce), num("the word on the slabs, the liquid", binds[4], "kJ/mol a molecule", ofLiquid),
      num("fresh triples solved", fresh, "triples"), num("rows solved past second order", rowsDeep, "triples")],
    native: { id: "EIGHT.md, choices 16 to 19", label: "past second order" },
    use: { f12: ["premise", "What a finer solve takes off the thirds of the cube's water, in the form that every triple of its law holds."] } });

  const [walked, more, low, high] = pick(told, /([\d,]+) triples of the spread walk's slabs and ([\d,]+) more, solved after the rows and never formed on, are missed by ([\d.]+) to ([\d.]+) of what the folds leave out, shell by shell\./, whose);
  const shells = pick(told, new RegExp(`\\| L11 fresh triples \\| to ${Array(6).fill("([\\d.]+)").join(", ")} Å and past: ${Array(6).fill("([\\d.]+)").join(", ")} and ([\\d.]+) of the folds' on the [\\d,]+; ${Array(6).fill("([\\d.]+)").join(", ")} and ([\\d.]+) on the [\\d,]+; the bar ([\\d.]+) \\|`), whose);
  const [edges, ones, twos, bar] = [shells.slice(0, 6), shells.slice(6, 13), shells.slice(13, 20), shells[20]], total = Number(count(walked)) + Number(count(more)), every = [...ones, ...twos].map(Number);
  if (Math.min(...every) !== Number(low) || Math.max(...every) !== Number(high)) throw new Error(`${whose} tells ${low} to ${high} of the fresh triples, and its table's shells run from ${Math.min(...every)} to ${Math.max(...every)}`);
  statement("final.fresh", { found, about: "triples of whole slabs of the kernel's water that no row of the final law holds, beside what its thirds give them",
    says: `The final law's thirds foretell triples that they never saw. ${big(total)} fresh ones, solved by second order after the rows, are missed by ${low} to ${high} of what the rows' own folds leave out, shell by shell.`,
    when: `${walked} of them are of the slabs of law 7's spread walk, ice at 240 K and the liquid at 300 K, and ${more} more are of whole slabs. The thirds are read as second order has them, formed with no word of the arms and none past second order. So these triples judge neither of those two words. A shell is by the middle one of a triple's three sides, to ${list(edges)} Å and past. ` +
      `In that order the ${walked} stand at ${list(ones)}, and the ${more} at ${list(twos)}. A shell's bar is ${bar}. The rows are drawn from the liquid, steam and the wall, and none is of ice.`,
    grounds: [res, gate, file("run", kernel("s5a_runs/fresh.json"), `the ${walked}, with their places`), file("run", kernel("s5a_runs/seconds.json"), `the ${more}, with their places`), map, wasm, control, own("rests_on", "fine.fit", "the rows, formed before these triples were solved")],
    wrong_if: `gate5a.mjs, run again on these bytes, reads L11 red, or other triples of the same slabs are missed by more than ${bar} of what the folds leave out.`,
    numbers: [num("the least of a shell", low, "of the folds'", total), num("the most of a shell", high, "of the folds'", total), num("its bar", bar, "of the folds'"), num("triples of the spread walk's slabs", count(walked), "triples"), num("triples of whole slabs more", count(more), "triples")],
    native: { id: "EIGHT.md, L11", label: "fresh triples" },
    use: { f12: ["test", "Whether the thirds of the cube's law hold where its walks go and no solve stood."] } });

  link("fields.slabs", "led_to", "final.line", "That reading says what the arms of a whole slab hold, and the line lays it on the law's pairs and triples.", "final");
  link("inner.rule", "led_to", "final.line", "The two numbers and the 600 solves are a word of every pair of the final law.", "final");
  link("lag.form", "led_to", "final.line", "The form over the nuclei's masses is a word of the final law's pairs.", "final");
  link("spread.walk", "led_to", "final.gate", "The final law stands on that walk's text, and no instruction of it changes.", "final");
  link("deep.push", "led_to", "final.past", "The law's far third is read there as too strong past second order, and here its strength is formed on 1,230 solves.".replace("1,230", big(E.past.solves)), "final");
  link("final.past", "qualifies", "fine.fit", `Law 7 reads the strength of its far third from ${rowsDeep} triples alone. With ${fresh} fresh ones beside them it stands at ${c9} of that.`);
  link("final.line", "qualifies", "trial.misses", `The heats of leaving there add a constant of ${bare(trials)} kJ/mol a molecule that acts on no place. The final law's line has none, for a law of waters is nothing where the waters stand apart.`);
}

// ---- the final law's walks (FINAL_WALKS_RESULTS.md): S5a's law on S5g's spread walk, beside law 7, a trial's law and real
// water. The numbers are the results'. What they print of the final law is formed here again from the walks of
// evidence/final_walks_read.json, each kept there under its log's digest, and a number that comes out otherwise stops
// the group. The walk's own error is formed the same way from evidence/final_control_read.json, and what the law leaves
// out is held against evidence/final_remainders_read.json. The logs stand at the commits that the results name.
function walked(res) {
  const whose = TIER.walked.results, text = results("walked"), found = since(res, TODAY), LOGS = "engine/kernel/water_runs/crowd/props/ten";
  const keptIn = (name) => { const f = [OUT, HERE].map((d) => path.join(d, "evidence", name)).find((x) => fs.existsSync(x)); if (!f) throw new Error(`evidence/${name} is absent`); return f; };
  const kept = keptIn("final_walks_read.json"), outside = keptIn("final_remainders_read.json"), control = keptIn("final_control_read.json"), E = read(kept), wasm = kernel(TIER.final.module);
  const RT = (kelvin) => 8.31446261815324e-3 * kelvin, MOLE = 0.01801528;
  const runs = [...text.matchAll(/\| `(claude\/water-runs-(\d+))` \| `([0-9a-f]{40})` \|/g)].map(([, branch, n, commit]) => ({ branch, n: Number(n), commit }));
  if (runs.length !== Object.keys(E.commits).length || runs.some((r) => E.commits[r.branch] !== r.commit)) throw new Error(`${whose} names other commits than the kept walks`);
  const [digest, many] = pick(text, /its record's digest is ([0-9a-f]{16})\..*?There are (\d+), made on cloud machines\./, whose);
  if (E.law.sha256 !== sha(wasm) || E.law.record_digest !== digest) throw new Error(`the kept walks are of another law than ${TIER.final.module}`);
  if (String(E.walks.length) !== many || E.walks.some((w) => !w.ended)) throw new Error(`${whose} tells ${many} walks, and ${E.walks.filter((w) => w.ended).length} are kept`);

  // the table by the names of its rows: real water's cell, law 7's, the trial law's and the final law's. A cell of a
  // face's pull has a second number, that of the slabs of 600
  const table = new Map(fs.readFileSync(res, "utf8").split("\n").filter((l) => l.startsWith("| "))
    .map((l) => l.split("|").slice(1, 6).map((x) => x.trim())).map(([name, ...cells]) => [name, cells]));
  const cell = (name, k, second) => {
    const [a, ae, b, be] = pick(table.get(name)?.[k] ?? "", /^([\d.,]+?)(?: ± ([\d.]+))?(?: \([^)]*\))?(?:, ([\d.]+) ± ([\d.]+))?$/, `the row "${name}" of ${whose}`), [value, error] = second ? [b, be] : [a, ae];
    return { value, error, said: error ? `${value} ± ${error}` : value };
  };
  const row = (name, second) => ({ get real() { return cell(name, 0); }, get seven() { return cell(name, 1); }, get trial() { return cell(name, 2); }, get final() { return cell(name, 3, second); } });
  const liquid = (kelvin, n = "1,200") => row(`the liquid at ${kelvin} K, a slab of ${n}`), pull = (kelvin, thin) => row(`the pull of a face at ${kelvin} K, mN/m`, thin);
  const ice = row("ice at 240 K, no faces"), iceOf = (n, kelvin = 240) => row(`ice at ${kelvin} K, a slab of ${n}`);
  const leaving = (kelvin) => row(`the heat of leaving the liquid at ${kelvin} K, no faces, kJ/mol`), holds = row("the liquid's heat capacity, 280 to 360 K, no faces, J/(kg K)");

  // the walks' means by their groups, and each printed number of the final law beside them
  const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length, sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
  const set = (name) => E.walks.filter((w) => w.name.replace(/_\d+$/, "") === name), of = (name, key) => { const v = set(name).map((w) => w[key]); return [mean(v), sem(v)]; };
  const bareNumber = (x) => Number(x.replace(/,/g, "")), agree = (what, value, printed) => {
    if (value.toFixed(printed.split(".")[1]?.length ?? 0) !== printed) throw new Error(`${whose} has ${printed} for ${what}, and the walks give ${value}`);
  };
  const agrees = (what, [value, error], c) => { agree(what, value, c.value); agree(`the error of ${what}`, error, c.error); };
  const bare = (f, a, b) => { const [x, y] = [f(a), f(b)]; return [(2 * x[0]) - y[0], Math.hypot(2 * x[1], y[1])]; };
  const WALKED = [260, 270, 280, 300, 320, 340, 360], THIN = [280, 300, 360];
  for (const k of WALKED) { agrees(`the slab of 1,200 at ${k} K`, of(`t${k}`, "g_cm3"), liquid(k).final); agrees(`the pull of the slab of 1,200 at ${k} K`, of(`t${k}`, "face_mn_m"), pull(k).final); }
  for (const k of THIN) { agrees(`the slab of 600 at ${k} K`, of(`s${k}`, "g_cm3"), liquid(k, "600").final); agrees(`the pull of the slab of 600 at ${k} K`, of(`s${k}`, "face_mn_m"), pull(k, true).final); }
  // ice where nothing pushes: the line through its two sides, with the walks' errors carried through it
  const rest = (name) => {
    const [a, b] = [...new Set(E.walks.filter((w) => w.name.startsWith(name)).map((w) => w.name.replace(/_\d+$/, "")))], [p, pe] = of(a, "push_mpa"), [q, qe] = of(b, "push_mpa");
    const [x, xe] = of(a, "g_cm3"), [y, ye] = of(b, "g_cm3"), w = p / (p - q), slope = (y - x) / ((p - q) ** 2);
    return [x + (w * (y - x)), Math.hypot((1 - w) * xe, w * ye, slope * q * pe, slope * p * qe)];
  };
  agrees("the ice of 1,200", rest("j240"), iceOf("1,200").final); agrees("the ice with no faces", bare(rest, "j240", "i240"), ice.final);
  for (const k of [200, 240, 260]) agrees(`the ice of 600 at ${k} K`, rest(`i${k}`), iceOf("600", k).final);
  // no faces: twice the thick slab less the thin one. A heat of leaving is RT less the potential and the gap, and the
  // heat capacity their slope with 3R and the heat of the molecules' own bend, laid by hand beside the kernel's lone one
  const held = (name) => [mean(set(name).map((w) => w.kj_mol + w.gap_kj_mol)), of(name, "kj_mol")[1]], bound = Object.fromEntries(THIN.map((k) => [k, bare(held, `t${k}`, `s${k}`)]));
  for (const k of THIN) agrees(`the heat of leaving at ${k} K`, [RT(k) - bound[k][0], bound[k][1]], leaving(k).final);
  const [bend, lone, more] = pick(text, /with 3R for the molecules' moving and turning and ([\d.]+) J\/\(mol K\) for the heat of their own bend, which a walk of stiff molecules leaves out\. The kernel's lone bend asks for ([\d.]+), (\d+) J\/\(kg K\) more/, whose);
  const tens = (x) => big(10 * Math.round(x / 10)), capacity = [((1000 * ((bound[360][0] - bound[280][0]) / 80)) + (3000 * RT(1)) + Number(bend)) / MOLE, (1000 * Math.hypot(bound[360][1], bound[280][1])) / 80 / MOLE];
  if (tens(capacity[0]) !== holds.final.value || tens(capacity[1]) !== holds.final.error) throw new Error(`${whose} has ${holds.final.said} for the heat capacity, and the walks give ${capacity.join(" ± ")}`);
  const quantum = 0.01196265658 * read(kernel("arms4d.json")).lone.colours[0], warmth = (kelvin) => quantum / (Math.exp(quantum / RT(kelvin)) - 1), bends = (1000 * (warmth(360) - warmth(280))) / 80;
  agree("the heat of the kernel's lone bend", bends, lone); agree("what it adds", (bends - Number(bend)) / MOLE, more);

  // the waters that leave a slab in its hot start: what one of 600 is worth in the potential with no faces, and in the slope from 280 to 360 K; and the slabs that hold none
  const alone = bare((name) => of(name, "kj_mol"), "t300", "s300")[0], one = -alone / 600, counts = pick(text, /They begin with (\d+), (\d+), (\d+) and (\d+) of their 600 waters loose, hold (\d+), (\d+), (\d+) and (\d+) at 75 ps, and end at 100 ps with (\d+), (\d+), (\d+) and (\d+)\./, whose).map(Number);
  const [holds43, each600] = pick(text, /A loose water lacks the (\d+) kJ\/mol that a water of the liquid holds\. That is ([\d.]+) kJ\/mol for each molecule of a slab of 600, and half of that in one of 1,200\./, whose);
  const [none, noneErr, some, someErr, floating, deeperBy, deeperByErr, eachWater, eachWaterErr] = pick(text, /Past 40 ps they read −([\d.]+) ± ([\d.]+) kJ\/mol a molecule\. The four counted ones read −([\d.]+) ± ([\d.]+) there, with ([\d.]+) waters loose in the mean\. So the same slab without them stands ([\d.]+) ± ([\d.]+) kJ\/mol deeper, ([\d.]+) ± ([\d.]+) for each\./, whose);
  const [worth, worthHeat] = pick(text, /Each water of that difference is worth ([\d.]+) kJ\/mol in a heat of leaving and some (\d+) J\/\(kg K\) in the heat capacity\./, whose);
  agree("what a water of the liquid holds", -alone, holds43); agree("a loose water of 600", one, each600); agree("a water of the difference", one, worth);
  agree("the slab without them", none - some, deeperBy); agree("its error", Math.hypot(noneErr, someErr), deeperByErr); agree("each of them", (none - some) / floating, eachWater); agree("the error of each", Math.hypot(noneErr, someErr) / floating, eachWaterErr);
  if (Math.abs((none - some) / floating - one) > 2 * eachWaterErr) throw new Error(`${whose} has ${eachWater} for each loose water, and a water of the liquid is worth ${one}`);
  if (tens((1000 * one) / 80 / MOLE) !== worthHeat) throw new Error(`${whose} has ${worthHeat} for a water of the difference in the heat capacity, and the walks give ${(1000 * one) / 80 / MOLE}`);

  // the words of the finding, and the shares that the table gives for them
  const share = (c, real) => 100 * ((bareNumber(c.value) / bareNumber(real.value)) - 1), low = (c, real) => -share(c, real);
  const over = pick(text, /In slabs of 1,200 waters it stands ([\d.]+) ± ([\d.]+)% over real water's density at 360 K, ([\d.]+) ± ([\d.]+)% over it at 300 K, ([\d.]+) ± ([\d.]+)% at 280 K and ([\d.]+) ± ([\d.]+)% at 260 K\./, whose);
  const off = Object.fromEntries([360, 300, 280, 260].map((k, i) => { const r = liquid(k); agrees(`the liquid over real water at ${k} K, in %`, [share(r.final, r.real), (100 * Number(r.final.error)) / Number(r.real.value)], { value: over[2 * i], error: over[(2 * i) + 1] }); return [k, `${over[2 * i]} ± ${over[(2 * i) + 1]}%`]; }));
  const [thins, thinsOff, realThins, within] = pick(text, /It thins from 300 to 360 K by ([\d.]+) ± ([\d.]+)%, and real water by ([\d.]+)%\. The trial law's liquid stands nearer from 260 to 340 K, within about ([\d.]+)% in slabs of 600/, whose), [warm, hot] = [of("t300", "g_cm3"), of("t360", "g_cm3")];
  agrees("the thinning, in %", [100 * (1 - (hot[0] / warm[0])), (100 * (hot[0] / warm[0])) * Math.hypot(hot[1] / hot[0], warm[1] / warm[0])], { value: thins, error: thinsOff }); agree("real water's thinning, in %", low(liquid(360).real, liquid(300).real), realThins);
  const [iceOff] = pick(text, /\*\*Its ice at 240 K is ([\d.]+)% too light\.\*\*/, whose); agree("the ice, in %", low(ice.final, ice.real), iceOff);
  const closes = (bareNumber(ice.final.value) - bareNumber(ice.seven.value)) / (bareNumber(ice.real.value) - bareNumber(ice.seven.value));
  if (closes.toFixed(2) !== "0.75") throw new Error(`the final law closes ${closes} of law 7's gap in ice, and the statement says three quarters`);
  const lows = pick(text, /The heat of leaving the liquid is ([\d.]+)% low at 280 K, ([\d.]+)% low at 300 K and ([\d.]+)% low at 360 K\. Under the trial law it is ([\d.]+)% low at 300 K and ([\d.]+)% at 360 K\. The liquid's heat capacity from 280 to 360 K is (\d+)% low/, whose);
  [[280, "final"], [300, "final"], [360, "final"], [300, "trial"], [360, "trial"]].forEach(([k, law], i) => agree(`the heat of leaving at ${k} K under the ${law} law, in %`, low(leaving(k)[law], leaving(k).real), lows[i])); agree("the heat capacity, in %", low(holds.final, holds.real), lows[5]);
  const [least, most, densest, climbs, climbsOff, level, stands, standsOff] = pick(text, /From 280 down to 260 K the density stays between ([\d.]+) and ([\d.]+) g\/cm³\. Real water is densest near (\d+) K\. At 270 K the density still climbs when the walks end, by ([\d.]+) ± ([\d.]+) g\/cm³ in 10 ps\. At 260 K it stands level past (\d+) ps, at ([\d.]+) ± ([\d.]+)\./, whose);
  const cold = [260, 270, 280].map((k) => of(`t${k}`, "g_cm3")[0]); agree("the least from 280 to 260 K", Math.min(...cold), least); agree("the most from 280 to 260 K", Math.max(...cold), most);
  const free = pick(text, /By the rule the liquid would read ([\d.]+) ± ([\d.]+) g\/cm³ at 280 K, ([\d.]+)% over real water's, ([\d.]+) ± ([\d.]+) at 300 K and ([\d.]+) ± ([\d.]+) at 360 K\./, whose), dense = (name) => of(name, "g_cm3");
  [[280, 0], [300, 3], [360, 5]].forEach(([k, i]) => agrees(`the liquid with no faces at ${k} K`, bare(dense, `t${k}`, `s${k}`), { value: free[i], error: free[i + 1] })); agree("the liquid with no faces over real water at 280 K, in %", share({ value: free[0] }, liquid(280).real), free[2]);
  // what the law leaves out, by size: the table's cells beside the kept rows. A sign is a word, and a size that prints as zero has none
  const parts = read(outside).rows, size = (what, [value, error], printed) => {
    const [v, e, way] = pick(printed ?? "", /^([\d.]+)(?: ± ([\d.]+))?%(?: (denser|lighter))?$/, `the row "${what}" of ${whose}`);
    agree(what, Math.abs(value), v); if ((e === undefined) !== (error === null)) throw new Error(`${whose} and its source differ on the error of ${what}`); if (e) agree(`the error of ${what}`, error, e);
    if (way !== (Number(v) === 0 ? undefined : value > 0 ? "denser" : "lighter")) throw new Error(`${whose} has another sign for ${what} than its source`);
    return `${v}${e ? ` ± ${e}` : ""}%`;
  };
  const sizes = parts.map((r) => ({ what: r.what, ice: size(r.what, r.ice.density, table.get(r.what)?.[1]), liquid: size(r.what, r.liquid.density, table.get(r.what)?.[2]) }));
  const [noise] = parts, largest = parts.every((r) => Math.abs(r.liquid.density[0]) <= Math.abs(noise.liquid.density[0]));
  if (!largest || !noise.what.startsWith("the noise of the solved triples")) throw new Error("the largest part that the law leaves out is another than the statement says");

  // the walk's own error: another water's liquid by the spread walk and by a ring of eight copies, each mean formed again
  // from its walks, and that water's ice by both ways as the ring's own results print it
  const ways = read(control).groups, both = (g, key) => { const v = g.rows.map((r) => r[key]); return [mean(v), sem(v)]; }, joint = (a, b) => [a[0] - b[0], Math.hypot(a[1], b[1])];
  for (const g of ways) {
    if (g.rows.length !== g.walks || g.rows.some((r) => r.ps <= g.read_past_ps)) throw new Error(`${g.name} keeps other walks than it tells`);
    ["density", "energy"].forEach((key, i) => { const [value, error] = pick(table.get(g.name)?.[1 + i] ?? "", /^(−?[\d.]+) ± ([\d.]+)$/, `the row "${g.name}" of ${whose}`); agrees(`${g.name}, its ${key}`, both(g, key), { value: value.replace("−", "-"), error }); });
  }
  const [, thin, ring8] = ["the spread walk, 1,200 waters", "the spread walk, 600 waters", "a ring of eight copies, 600 waters"].map((name) => { const g = ways.find((x) => x.name === name); if (!g) throw new Error(`the control keeps no ${name}`); return g; });
  const [higher, higherOff, higherShare, higherShareOff, deeper, deeperOff, icePart, icePartOff, iceSpread, iceSpreadOff, iceRing, iceRingOff] =
    pick(text, /In the same slab the ring stands ([\d.]+) ± ([\d.]+) g\/cm³ higher, ([\d.]+) ± ([\d.]+)%, and ([\d.]+) ± ([\d.]+) kJ\/mol a molecule deeper\. In ice at 240 K the two ways differ by ([\d.]+) ± ([\d.]+)%, and there the spread walk is the denser: ([\d.]+) ± ([\d.]+) g\/cm³ beside the ring's ([\d.]+) ± ([\d.]+)/, whose);
  const step = joint(both(ring8, "density"), both(thin, "density")), base = both(thin, "density")[0], fall = joint(both(thin, "energy"), both(ring8, "energy"));
  agrees("the ring over the spread walk", step, { value: higher, error: higherOff }); agrees("the ring over the spread walk, in %", step.map((x) => (100 * x) / base), { value: higherShare, error: higherShareOff }); agrees("the ring under the spread walk in energy", fall, { value: deeper, error: deeperOff });
  const [errors] = pick(text, /The reading is of ([\d.]+) errors on four walks of the ring\./, whose); agree("the reading's size in its errors", step[0] / step[1], errors); if (ring8.walks !== 4) throw new Error(`${whose} tells four walks of the ring, and ${ring8.walks} are kept`);
  const printed = pick(results("ring"), /\| \*\*eight copies, read whole\*\* \|[^*]*\*\*([\d.]+) ± ([\d.]+)\*\* \| \| \*\*the spread walk\*\* \|[^*]*\*\*([\d.]+) ± ([\d.]+)\*\* \|/, TIER.ring.results);
  if (printed.join() !== [iceRing, iceRingOff, iceSpread, iceSpreadOff].join()) throw new Error(`${whose} has other numbers of the ice's two ways than ${TIER.ring.results}`);
  const [r8, r8Off, s1, s1Off] = printed.map(Number); agrees("the ice's two ways, in %", [100 * ((s1 - r8) / r8), (100 * Math.hypot(r8Off, s1Off)) / r8], { value: icePart, error: icePartOff });

  const logsOf = (...names) => runs.map((r) => [r, E.walks.filter((w) => w.run === r.n && names.some((n) => w.name.startsWith(n))).map((w) => w.name)]).filter(([, at]) => at.length)
    .map(([r, at]) => ({ role: "mentions", ref: { place: { repo: REPO, commit: r.commit, path: LOGS, at: at.join(", ") } }, how: `the walks' logs, on the branch ${r.branch}` }));
  const run = [file("run", res, "the table beside law 7, a trial's law and real water"), file("run", kept, `the ${many} walks one by one, each under its log's digest`), file("run", wasm, "the module that holds the law"), file("run", kernel("walk5g.mjs"), "the walk's program, whose walk and lines the runs' own takes")];
  const law = [own("rests_on", "final.line", "the law, whose rows hold each part of the answer apart"), own("rests_on", "spread.walk", "the walk"), own("control", "final.gate", "the gate of the law's module, whose one red test is a cost"), own("control", "spread.bits", "the walk's module, held to its referee")];
  const LAW = `The law is S5a's, by its record ${digest}, and no number of real water enters it or a walk.`, REFERENCE = "Real water's numbers are of its reference equations at 1 atm.";
  const WALK = "The walks are the spread walk's, by coins at a step of 5 fs, of rigid molecules in slabs with two free faces. An error is that of the mean over the walks. The logs stand on the branches of the runs, and no gate of this tree reads them.";
  const AGAIN = "The logs at the named commits, read again past the same picoseconds, give", each = (a, f) => list(a.map(f)), EIGHT = WALKED.filter((k) => set(`t${k}`).length === 8);
  if (WALKED.some((k) => !EIGHT.includes(k) && set(`t${k}`).length !== 4)) throw new Error("a slab of 1,200 has neither four walks nor eight");
  const FACES = "No faces is twice the slab of 1,200 waters less the slab of 600.";

  statement("walked.liquid", { found, about: "the density of the kernel's liquid under its final law from 260 to 360 K, beside real water's",
    says: `Under its final law the kernel's liquid is too dense, most in the cold. In slabs of 1,200 waters it stands ${off[360]} over real water's density at 360 K, ${off[300]} over it at 300 K and ${off[260]} over it at 260 K.`,
    when: `${LAW} ${WALK} The density is that of the middle half of a slab's height, where the push is the free liquid's. Eight walks stand behind ${each(EIGHT, String)} K and four behind each other temperature. ${REFERENCE} The slabs read ${each(WALKED, (k) => liquid(k).final.said)} g/cm³ at ${each(WALKED, String)} K, ` +
      `where real water has ${each(WALKED, (k) => liquid(k).real.said)}. From 300 to 360 K the liquid thins by ${thins} ± ${thinsOff}%, and real water by ${realThins}%. At 270 K it still climbs when the walks end, by ${climbs} ± ${climbsOff} g/cm³ in 10 ps. Slabs of 600 read ${each(THIN, (k) => liquid(k, "600").final.said)} at ${each(THIN, String)} K, and in the cold their faces reach their middle. ` +
      `Twice the thick slab less the thin one is a rule for energies and for ice. Laid on the liquid's density it would give ${free[0]} ± ${free[1]} at 280 K, ${free[2]}% over real water's, and the thick slab's own reading is told instead. The trial's law, whose waters hold each other less, stands nearer from 260 to 340 K: its slabs of 600 are within about ${within}% of real water's density. ` +
      `The walk's own error on a liquid is read on another water alone, TIP4PQ/2005 at 300 K. There a ring of eight copies stands ${higher} ± ${higherOff} g/cm³ over the spread walk in the same slab of 600, ${errors} errors on four walks of the ring. On that reading the walk makes a liquid lighter and not denser, so this miss is not laid to it.`,
    grounds: [...run, file("run", control, "the spread walk beside a ring of eight copies, on another water"), ...logsOf("t", "s"), ...law, own("control", "ring.ice", "the two ways on that water's ice"), own("mentions", "trial.liquid", "the trial's liquid beside real water's")],
    wrong_if: `${AGAIN} another density of a slab, or further walks of this law read one off by three of these errors.`,
    numbers: [...WALKED.flatMap((k) => [num(`the liquid at ${k} K`, liquid(k).final.value, "g/cm³", set(`t${k}`).length), num(`its error at ${k} K`, liquid(k).final.error, "g/cm³"), num(`real water at ${k} K`, liquid(k).real.value, "g/cm³")]), num("the thinning from 300 to 360 K", thins, "%"), num("real water's thinning", realThins, "%"),
      num("on another water, a ring of eight copies over the spread walk", higher, "g/cm³"), num("the error of that", higherOff, "g/cm³")],
    native: { id: "FINAL_WALKS_RESULTS.md, the table", label: "the final law's liquid" },
    use: { f12: ["test", "The density of the cube's own liquid at seven temperatures, under the law whose rows hold each part of the answer apart, beside real water's."] } });

  statement("walked.ice", { found, about: "the density of the kernel's ice at 240 K under its final law, beside real ice's, and what a slab's faces do to it",
    says: `Under its final law the kernel's ice at 240 K reads ${ice.final.said} g/cm³ where nothing pushes on it and with no faces, ${iceOff}% lighter than real ice's ${ice.real.said}. Law 7's ice reads ${ice.seven.said} there, so the final law closes three quarters of that gap.`,
    when: `${LAW} ${WALK} The ice is walked at two sides of its box, two walks each. It is read where nothing pushes, on the line through the two, with the walks' errors carried through that line. The free faces of a slab press its ice: 600 waters read ${iceOf("600").final.said} g/cm³ and 1,200 read ${iceOf("1,200").final.said}. ${FACES} The trial's ice reads ${ice.trial.said} by the same rule. ` +
      `At 200 and at 260 K slabs of 600 alone are walked. They read ${iceOf("600", 200).final.said} and ${iceOf("600", 260).final.said}, beside real ice's ${iceOf("600", 200).real.said} and ${iceOf("600", 260).real.said}, and their rows hold the faces' press. Real ice is of the equation of Feistel and Wagner, 2006.`,
    grounds: [...run, ...logsOf("j", "i"), ...law, own("mentions", "trial.ice", "the trial's ice and law 7's")],
    wrong_if: `${AGAIN} another density of a slab, or a slab thicker than these stands off the line through the two by three of its errors.`,
    numbers: [["the final law's ice, no faces", ice.final], ["law 7's ice, no faces", ice.seven], ["the final law's ice, 1,200 waters", iceOf("1,200").final], ["the final law's ice, 600 waters", iceOf("600").final]]
      .flatMap(([name, c]) => [num(name, c.value, "g/cm³"), num(`the error of ${name}`, c.error, "g/cm³")]).concat(num("real ice at 240 K", ice.real.value, "g/cm³")),
    native: { id: "FINAL_WALKS_RESULTS.md, the table", label: "the final law's ice" },
    use: { f12: ["limit", "How far the cube's own ice stands off under the final law with its nuclei's spread held, and how much of that a thin slab hides."] } });

  statement("walked.heats", { found, about: "what a molecule takes to leave the kernel's liquid under its final law, and that liquid's heat capacity, beside real water's",
    says: `Under its final law the kernel's waters hold each other nearly as hard as real ones. A molecule leaves the liquid at 300 K for ${leaving(300).final.said} kJ/mol, ${lows[1]}% under real water's ${leaving(300).real.said}. From 280 to 360 K the liquid's heat capacity is ${holds.final.said} J/(kg K), ${lows[5]}% under real water's ${holds.real.said}.`,
    when: `${LAW} ${WALK} ${REFERENCE} ${FACES} A heat of leaving is RT less the potential and the gap a molecule. The gap is what the mean of a molecule's two sides holds over its middle, and it stands for the motion that the widths hold. The law has no constant that acts on no place, so nothing is added. At 280 K a molecule leaves for ${leaving(280).final.said} kJ/mol, ${lows[0]}% low, and at 360 K for ` +
      `${leaving(360).final.said}, ${lows[2]}% low. At 300 K it leaves law 7's liquid for ${leaving(300).seven.said} and the trial's for ${leaving(300).trial.said}. The heat capacity is the slope of the potential and the gap from 280 to 360 K, with 3R for the molecules' moving and turning and ${bend} J/(mol K) laid for the heat of their own bend. The kernel's lone bend asks for ${lone}, ${more} J/(kg K) more, inside the error told. The errors are the potential's alone. ` +
      `Each slab of the liquid begins at 500 K, and some of its waters leave it there and stand outside for most of the walk: ${Math.min(...counts)} to ${Math.max(...counts)} of 600 in the four thin walks at 300 K, the only ones counted. They lift a slab's potential: past 40 ps four more thin walks at 300 K, with every loose water laid back after the hot start, stand ${deeperBy} ± ${deeperByErr} kJ/mol deeper. A number with no faces moves by the difference between a thin and a thick slab's counts alone, and each water of it is worth ${worth} kJ/mol in a heat of leaving and some ${worthHeat} J/(kg K) in the heat capacity.`,
    grounds: [...run, ...logsOf("t280", "t300", "t360", "s"), file("run", kernel("arms4d.json"), "the lone molecule's own bend"), ...law, own("mentions", "trial.misses", "the trial's binding and heat capacity")],
    wrong_if: `${AGAIN} a number off by more than its error here, or slabs of a third thickness, or slabs with no loose water, carry the heats to other ones by three of these errors.`,
    numbers: [...THIN.flatMap((k) => [num(`the heat of leaving at ${k} K`, leaving(k).final.value, "kJ/mol"), num(`its error at ${k} K`, leaving(k).final.error, "kJ/mol"), num(`the heat of leaving at ${k} K, real water`, leaving(k).real.value, "kJ/mol")]),
      num("the heat capacity from 280 to 360 K", bareNumber(holds.final.value), "J/(kg K)"), num("the error of the heat capacity", holds.final.error, "J/(kg K)"), num("the heat capacity, real water", bareNumber(holds.real.value), "J/(kg K)")],
    native: { id: "FINAL_WALKS_RESULTS.md, the finding", label: "the binding and the heat" },
    use: { f12: ["test", "Whether the cube's own water asks for real water's heat to warm and to boil."] } });

  statement("walked.misses", { found, about: "what the kernel's water under its final law does not match in real water: how close its molecules stand, its densest place and its heat capacity",
    says: `The final law misses real water in three ways. Its liquid is too dense, by ${off[300]} at 300 K and ${off[260]} at 260 K. No densest place shows: from 280 down to 260 K the density stays between ${least} and ${most} g/cm³, where real water is densest near ${densest} K. Its heat capacity is ${lows[5]}% low.`,
    when: `${LAW} ${WALK} ${REFERENCE} The densities are of slabs of 1,200 waters. No liquid is walked here colder than 260 K. At 270 K the density still climbs when the walks end, by ${climbs} ± ${climbsOff} g/cm³ in 10 ps, and at 260 K it stands level past ${level} ps, at ${stands} ± ${standsOff} g/cm³. The ice at 240 K is ${iceOff}% too light. ` +
      `The slabs' faces pull by ${each(WALKED, (k) => pull(k).final.said)} mN/m at ${each(WALKED, String)} K, where real water's pull by ${each(WALKED, (k) => pull(k).real.said)}. Slabs of 600 at 280 K pull by ${pull(280, true).final.said}. What the law leaves out is read by size on trial, each part beside the law, and no walk holds any of it. ` +
      `Of the ${word(parts.length)} parts read the largest on the liquid is the noise of the triples that its map is formed on: ${big(noise.liquid.draws)} fresh draws ask for a liquid ${sizes[0].liquid} lighter. The melting place, the boiling place and the flows are not read here.`,
    grounds: [...run, file("run", outside, "what the law leaves out, by size, on trial"), ...logsOf("t", "s", "j", "i"), ...law, own("rests_on", "walked.liquid", "the densities"), own("rests_on", "walked.heats", "the heat capacity")],
    wrong_if: `${AGAIN} a number off by more than its error here, or longer and colder walks of this law read a densest place or real water's density.`,
    numbers: [num("over real water at 300 K", over[2], "%"), num("its error at 300 K", over[3], "%"), num("over real water at 260 K", over[6], "%"), num("its error at 260 K", over[7], "%"), num("the least from 280 to 260 K", least, "g/cm³"), num("the most from 280 to 260 K", most, "g/cm³"), num("the heat capacity, too low by", lows[5], "%"),
      ...WALKED.flatMap((k) => [num(`the pull of a face at ${k} K`, pull(k).final.value, "mN/m"), num(`the error of the pull of a face at ${k} K`, pull(k).final.error, "mN/m"), num(`the pull of a face at ${k} K, real water`, pull(k).real.value, "mN/m")])],
    native: { id: "FINAL_WALKS_RESULTS.md, the finding", label: "too dense, no densest place, the heat" },
    use: { f12: ["limit", "What the next law of the cube's water has to win past its binding: the density in the cold, the densest place and the heat capacity."] } });

  link("final.line", "led_to", "walked.liquid", "The law whose rows hold each part of the answer apart is the law of these walks of the liquid.", "walked");
  link("final.line", "led_to", "walked.ice", "The law whose rows hold each part of the answer apart is the law of these walks of ice.", "walked");
  link("trial.liquid", "led_to", "walked.liquid", "The trial's liquid is walked there beside real water's, and the final law's takes its place here in slabs twice as thick.", "walked");
  link("trial.ice", "led_to", "walked.ice", "The trial's ice is read there where nothing pushes and with no faces, and the final law's takes its place here by the same rule.", "walked");
  link("trial.misses", "led_to", "walked.heats", `The trial's waters hold each other ${lows[3]}% too weakly at 300 K, with a constant in their law. The final law's have none and are ${lows[1]}% too weak.`, "walked");
  link("walked.misses", "qualifies", "walked.heats", "The waters that hold each other nearly as hard as real ones stand too close in the liquid.", "walked");
}

// ================================================================ the kept sheet: kernel_s5e.wasm, and the sheet in
// water_runs/sheet/final. The numbers are S5E_RESULTS.md's, by the names of its tables' rows. What stands behind them is
// formed here again from the sheet's own records and kept in evidence/s5e_read.json: the errors' factor from the two
// pushes on every dense box, the melting from the free energies' blocks, the slabs' heat of boiling from their four
// pushes, and the count of rows that stood still. A number that comes out otherwise stops the group.
function keptSheet(mod) {
  const whose = TIER.kept.results, text = results("kept"), res = kernel(whose), found = since(res, TODAY);
  const at = (f) => kernel(`water_runs/sheet/final/${f}`), root = (f) => kernel(`water_runs/sheet/root7/${f}`), laid = read(at("out/sheet5v.json")), factor = read(at("out/widen.json")), readings = read(at("out/readings.json"));
  const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length, bare = (x) => x.replace(/,/g, "").replace("−", "-"), decimals = (x) => x.split(".")[1]?.length ?? 0;
  const [digest, words17] = [pick(text, /The law is tier S5a's, digest `([0-9a-f]{16})`/, whose)[0], pick(text, /with (\d+) words that it keeps and gives/, whose)[0]];
  if (!laid.law.includes(digest) || !readings.law.includes(digest)) throw new Error(`the sheet is laid from another law than ${whose} tells`);

  // the tables by the names of their rows: real water's cell, law 7's classical, law 7's counted and this sheet's
  const table = new Map(fs.readFileSync(res, "utf8").split("\n").filter((l) => l.startsWith("| ")).map((l) => l.split("|").slice(1, -1).map((x) => x.trim()))
    .filter((c) => c.length === 5 && c[1] !== c[2]).map(([name, ...cells]) => [name, cells]));
  const cell = (name, k) => { const [value, error] = pick(table.get(name)?.[k] ?? "", /^(−?[\d.,]+)(?: ± ([\d.]+))?$/, `the row "${name}" of ${whose}`); return { value, error, n: Number(bare(value)), said: error ? `${value} ± ${error}` : value }; };
  const row = (name) => ({ get real() { return cell(name, 0); }, get classical() { return cell(name, 1); }, get counted() { return cell(name, 2); }, get kept() { return cell(name, 3); } });
  const agree = (what, value, printed) => { if (value.toFixed(decimals(printed)) !== bare(printed)) throw new Error(`${whose} has ${printed} for ${what}, and the sheet's files give ${value}`); };
  const agrees = (what, [value, error], c) => { agree(what, value, c.value); agree(`the error of ${what}`, error, c.error); };
  const N = laid.numbers, held = (key, by = 1) => { if (!N[key]) throw new Error(`sheet5v.json has no "${key}"`); return [N[key].value * by, N[key].error * by * (factor.of.includes(key) ? factor.widen : 1)]; };
  const LIQUID = (kelvin, what) => `liquid at ${kelvin} K and 1 atm: ${what}`;
  const dense = [280, 300, 350].map((k) => row(k === 280 ? "the liquid at 280 K, g/cm³" : `at ${k} K`)), [, d300] = dense, boils = row("it boils, K"), heat = row("its heat of boiling there, kJ/mol"), heat300 = row("the same at 300 K"), steam = row("its steam at 300 K, kPa");
  const holds = row("its heat at 300 K, J/kg/K"), grows = row("its expansion at 300 K, 1e-4 a K"), [Tc, pc, rc] = ["the critical point, K", "its pressure, MPa", "its density, g/cm³"].map(row), [melts, melting, ice] = ["ice melts, K", "the heat of melting, kJ/mol", "ice where it melts, g/cm³"].map(row), warm = row("ice's heat, 240 to 260 K, J/kg/K");
  for (const [r, key, by] of [...dense.map((r, i) => [r, LIQUID([280, 300, 350][i], "density")]), [boils, "the liquid boils at 1 atm"], [heat, "heat of boiling at 1 atm"], [heat300, "line at 300 K: heat"], [steam, "line at 300 K: pressure", 1e3], [holds, LIQUID(300, "heat at constant pressure")], [grows, LIQUID(300, "expansion"), 1e4],
    [Tc, "critical temperature"], [pc, "critical pressure"], [rc, "critical density"], [melts, "triple temperature"], [melting, "heat of melting"], [ice, "ice at the triple point"], [warm, "ice's heat"]]) agrees(key, held(key, by), r.kept);
  // a share of real water's number is held to what the rounding of that number and of the share allows
  const share = (what, [value], real, printed) => { const off = 100 * ((value / real.n) - 1), slack = ((50 * (10 ** -decimals(real.value))) / real.n) + (0.5 * (10 ** -decimals(printed)));
    if (Math.abs(Math.abs(off) - Number(printed)) > slack * 1.001) throw new Error(`${whose} has ${printed}% for ${what}, and the sheet's files give ${off}`); return Math.sign(off); };

  const [rowsDense, from, square] = pick(text, /In the (\d+) rows of the boxes from ([\d.]+) g\/cm³ up they part by a mean square of ([\d.]+) of their own errors/, whose);
  const seen = standing("s5e_read.json", false, { module: TIER.kept.module, module_sha256: sha(mod), sheet_sha256: sha(at("out/sheet5v.json")), results_sha256: sha(res) }, () => {
    const to = (x, d = 6) => Number(x.toFixed(d));
    const pushes = (folder) => fs.readdirSync(folder).filter((f) => /^W1_[\d.]+\.json$/.test(f)).sort().map((f) => read(path.join(folder, f))).filter((j) => Number(j.unit.slice(3)) >= Number(from))
      .flatMap((j) => j.rows.map((r) => ({ box: j.unit.slice(3), kelvin: r.T, walls_mpa: [r.walls.mean, r.walls.err].map((x) => to(x, 3)), molecules_mpa: [r.molecules.mean, r.molecules.err].map((x) => to(x, 3)), apart: to((r.walls.mean - r.molecules.mean) / Math.hypot(r.walls.err, r.molecules.err)) })));
    const boxes = pushes(at(".")), older = pushes(kernel("water_runs/sheet/dense/at1")), square2 = (v) => mean(v.map((b) => b.apart ** 2)), mean_square = square2(boxes);
    // the ice's free energy over the liquid's at two temperatures: what the spread adds under law 7 and what this law adds to law 7
    const melt = read(at("melt.json")), { Tc: start, ell } = melt.classical, part = (v, h) => (h === undefined ? v : v.slice(...[[0, v.length >> 1], [v.length >> 1]][h])), over = (h) => {
      const sums = [250, 270].map((t) => ["ice", "liq"].map((phase) => {
        const [still, wide] = ["c", "s"].map((w) => part(read(root(`F_${phase}_${t}_${w}.json`)).kept.segments.at(-1).blocks, h)), [seven, its] = ["7", "n"].map((w) => mean(part(read(at(`L_${phase}_${t}_${w}.json`)).row.apart_blocks, h)));
        return { spread: ((mean(still.map((b) => b.gap)) + mean(wide.map((b) => b.gap))) / 2) + mean(wide.map((b) => b.phi)), law: (seven - its) / 2 };
      })), zero = (what) => { const [a, b] = sums.map(([i, l]) => what(i) - what(l)), slope = (b - a) / 20, k = ell / start; return (ell + melt.eased.w - a + (slope * 250)) / (k + slope); };
      return { at_K: to(zero((x) => x.spread + x.law), 3), law7_at_K: to(zero((x) => x.spread), 3), ...(h === undefined && { ice_and_liquid_250_270: sums.map((s) => s.map((x) => ({ spread: to(x.spread, 4), law: to(x.law, 4) }))) }) };
    }, whole = over(), halves = [over(0).at_K, over(1).at_K];
    // Clapeyron's rule on a weighted line of the logarithm of the slabs' pushes in 1/T. The file's own heat has the function's densities in it
    const slabs = readings.W2.filter((q) => q.T < N["critical temperature"].value).map((q) => ({ kelvin: q.T, x: 1 / q.T, y: Math.log(q.p[0]), e: q.p[1] / q.p[0], push_mpa: q.p.map((v) => to(v, 4)) })).sort((a, b) => a.kelvin - b.kelvin);
    const w = slabs.map((s) => s.e ** -2), W = w.reduce((s, x) => s + x, 0), mx = slabs.reduce((s, q, i) => s + (w[i] * q.x), 0) / W, my = slabs.reduce((s, q, i) => s + (w[i] * q.y), 0) / W;
    const sxx = slabs.reduce((s, q, i) => s + (w[i] * ((q.x - mx) ** 2)), 0), slope = slabs.reduce((s, q, i) => s + (w[i] * (q.x - mx) * (q.y - my)), 0) / sxx, rule = laid.heat_of_boiling_from_the_slabs;
    const told = fs.readFileSync(at("out/settled.txt"), "utf8").split("\n"), stood = told.filter((l) => l.startsWith("still ")).length;
    return { how: "this maker's own reading of the sheet's records: the two pushes of each dense box in their joint errors and their mean square, and that of the first ten at a bath of 1 a ps; where the ice's free energy meets the liquid's, by all blocks and by halves; the weighted line of the slabs' pushes; and a count of the rows told still",
      law: digest, dense: { from_g_cm3: Number(from), rows: boxes, mean_square: to(mean_square), widen: to(Math.sqrt(Math.max(1, mean_square)), 2) }, dense_at_1_a_ps: { rows: older.length, mean_square: to(square2(older)) }, melting: { root_K: [start, melt.classical.err], ...whole, by_halves_K: halves },
      slabs: { pushes: slabs.map(({ kelvin, push_mpa }) => ({ kelvin, push_mpa })), slope_K: to(slope, 3), slope_error_K: to(sxx ** -0.5, 3), chi_square: to(slabs.reduce((s, q, i) => s + (w[i] * ((q.y - my - (slope * (q.x - mx))) ** 2)), 0), 3), freedom: slabs.length - 2,
        middle_K: to(slabs.length / slabs.reduce((s, q) => s + q.x, 0), 3), heat_kj_mol: to(rule.slabs, 4), heat_error_kj_mol: to((rule.slabs * (sxx ** -0.5)) / Math.abs(slope), 4), heat_by_the_function_kj_mol: to(rule.function, 4) },
      rows: { still: stood, of: stood + told.filter((l) => l.startsWith("NOT STILL")).length } };
  });
  const E = read(seen); agree("the mean square of the two pushes", E.dense.mean_square, square);
  const [square1] = pick(text, /At 1 a ps their two pushes parted by a mean square of ([\d.]+) of their own errors/, whose), [good, , first300, this300, slabs300] = pick(text, /The density is good to some ([\d.]+) g\/cm³, for the ± ([\d.]+) is the function's own error alone\. Three readings of it stand at 300 K: the first sheet, by another walk of its ten dense boxes, had ([\d.]+), this one has ([\d.]+), and the same law's walks in slabs read ([\d.]+ ± [\d.]+)\./, whose);
  if (pick(text, /so the density is good to some ([\d.]+) g\/cm³/, whose)[0] !== good) throw new Error(`${whose} tells two numbers that its density is good to`);
  agree("the first ten boxes' mean square", E.dense_at_1_a_ps.mean_square, square1);
  if (String(E.dense.rows.length) !== rowsDense || E.dense.widen !== factor.widen || E.dense.rows.length !== factor.rows) throw new Error(`the errors' factor of ${whose} is not that of the dense boxes' records`);

  const [still, rowsLiquid] = pick(text, /`final\/out\/settled\.txt`, (\d+) of (\d+) rows\./, whose), [past3, asked] = pick(text, /(\d+) of (\d+) lie over 3 errors from the function/, whose), [terms] = pick(text, /Here that is a function of (\d+) numbers/, whose);
  if (laid.fluid.n.length !== Number(terms)) throw new Error(`${whose} tells a function of ${terms} numbers, and the sheet's has ${laid.fluid.n.length}`);
  if (still !== String(E.rows.still) || rowsLiquid !== String(E.rows.of)) throw new Error(`${whose} tells ${still} of ${rowsLiquid} rows still, and its file ${E.rows.still} of ${E.rows.of}`);
  const wider = factor.widen > 1 ? `Those of the liquid, of boiling and of the critical point are widened by ${factor.widen}, the root of the mean square by which the walls' and the molecules' pushes part in ${rowsDense} rows of the dense boxes.`
    : `The walls' and the molecules' pushes in ${rowsDense} rows of the dense boxes part by a mean square of ${square} of their own errors, so no error is widened. A first walk of those boxes, at another rate of the bath, parted by ${square1}. The liquid's density moved with it at 280 and 300 K, and is good to some ${good} g/cm³ there.`;
  const LAW = `The law is S5a's, by its record ${digest}, and no measured number of water enters it, a walk or the sheet.`, REFERENCE = "Real water's numbers are of its reference equations, IAPWS-95.";
  const WALK = "Rigid molecules are walked by coins at a step of 5 fs, each laid to both sides of its place by its own width, and each draws its own spread.";
  const SHEET = `One function of ${terms} numbers is laid on ${asked} readings of boxes, slabs and columns. ${past3} of them lie over 3 errors from it, and ${still} of ${rowsLiquid} rows of the liquid stood still. An error is the scatter of the function's own draws.`;
  const wasm = file("run", mod, "the module that walks"), record5 = file("run", res, "the record of the readings"), gate = file("run", kernel("gate5e.mjs"), "the gate that reads the tier"), pages = file("run", kernel("water_runs/sheet/kernel_row5e.wasm"), "the module of the pass, the same text with the book of the walls over it");
  const mine = file("run", seen, "this maker's own reading of the sheet's records"), brief = (how) => file("source", kernel("briefs/KEPT.md"), how);
  const run = [record5, file("run", at("out/sheet5v.json"), "the function and the water's numbers"), file("run", at("out/widen.json"), "the errors' factor and the numbers that it widens"), mine, pages], law = [own("rests_on", "final.line", "the law"), own("rests_on", "spread.walk", "the walk with the width")];

  const planted = counted("kept", "plants"), green = counted("kept", "gates"), list25 = [...fs.readFileSync(kernel("plants5e.mjs"), "utf8").matchAll(/^ {2}\['(\w+)', ['"]/gm)].map((m) => m[1]), inText = list25.filter((k) => k === "kernel").length;
  if (String(list25.length) !== planted[1]) throw new Error(`plants5e.mjs lists ${list25.length} faults, and ${whose} tells ${planted[1]}`);
  const [none] = pick(text, /([^.|]*) have no fault of their own in this list\./, whose);
  statement("kept.plants", { found, what: "instrument", about: `the planted faults of ${TIER.kept.module} and of the programs that lay the kept sheet`,
    says: `The gate of ${TIER.kept.module} catches ${planted[0]} of the ${planted[1]} faults planted in the tier.`,
    when: `${word(inText).replace(/^./, (c) => c.toUpperCase())} of them are edits of the module's text, and ${list25.length - inText} are edits of the programs that walk a pass, share it, read it and form the sheet. Each is built into a copy and run on the tests named for it alone, and it is caught when one of them reads red. ${none.trim()} have no fault of their own in the list. The count speaks of the listed faults and of no other.`,
    grounds: [record5, file("run", kernel("plants5e.mjs"), "the faults, one a run"), gate, wasm], wrong_if: "engine/kernel/plants5e.mjs, run again, leaves one of the caught faults green.",
    numbers: [num("faults caught", planted[0], "faults", planted[1]), num("of them in the module's text", inText, "faults", planted[1])], native: { id: "plants5e.mjs" },
    use: { f8: ["test", "F8 asks for planted faults behind each equality, and these are this tier's."] } });

  const [equal, scripts] = pick(text, /\| E0 bits \| the referee's pins \| ([\d,]+) records of (\w+) scripts \|/, whose), [tests, once] = pick(text, /`node gate5e\.mjs` from `engine\/kernel`: \d+ of \d+ lines of (\w+) tests are met, (\d+) in one run/, whose);
  const [bar, cost, again] = pick(text, /\| S8 the cost \| at most ([\d.]+) of a step of S5s \| [\d.]+ against [\d.]+ ms, ([\d.]+); read again, [\d.]+ against [\d.]+ ms, ([\d.]+) \|/, whose);
  statement("kept.bits", { found, what: "instrument", about: `${TIER.kept.module} against its Rust referee, and the gate of the kept sheet's tier`,
    says: `${TIER.kept.module} equals its Rust referee by bits at ${equal} records of ${scripts} scripts. The tier's gate has ${tests} tests, and ${green[0]} of their ${green[1]} lines are green.`,
    when: `The module is the spread walk's fourth edition with ${words17} words that it keeps and gives. It is hand-written WebAssembly text, the referee is Rust, and they share no code. The comparison covers the calls of the scripts and no other call. It is a comparison of bits and not a proof. ` +
      `${once} lines are of one run. The cost is read by itself, twice, on a quiet machine: ${cost} and ${again} of a step of the seventh law's module, and its bar is ${bar}. The sheet is walked on the same text with the book of the walls laid over it, and the gate holds the two to the same bits. ` +
      "In CI the gate reads the bits and the programs that share a pass and form a sheet, and neither the springs' walks nor the cost.",
    grounds: [record5, wasm, pages, gate, file("run", kernel("pins5e.json"), "what the referee computes at every record"), own("control", "kept.plants"), own("rests_on", "spread.bits", "the spread walk's module held to its referee")],
    wrong_if: "engine/kernel/gate5e.mjs, run again on these bytes, reads another count of green lines.",
    numbers: [num("records equal by bits", equal, "records", equal), num("lines green", green[0], "lines", green[1]), num("the cost of a step, first", cost, "of the seventh law's"), num("the cost of a step, again", again, "of the seventh law's"), num("its bar", bar, "of the seventh law's")],
    native: { id: "gate5e.mjs", label: "E0, S4, S6 and S8" },
    use: { f8: ["premise", "A second implementation in another language that shares no code, held to the kernel by bits, with planted faults: what F8 asks of a kernel tier. No M4 number passes through this tier, and a comparison is what F8 calls a check, not its proof."] } });

  const control = own("control", "kept.bits", "the gate of the walk and of the programs that form the sheet");
  const [s1] = pick(text, /\| S1 a spring's energy \| within 1% of the closed form \| ([\d.]+)% at most \|/, whose), [s2] = pick(text, /\| S2 a spring's free energy \| within 1% of the closed form \| under ([\d.]+)% \|/, whose), [s3] = pick(text, /\| S3 one function \| the energy within 1% of the free energy's slope \| ([\d.]+)% \|/, whose);
  const [thinAt, thinK, thin] = pick(text, /\| S5 the thin end \| `K` under 1% of `kT` at ([\d.]+) g\/cm³ and (\d+) K \| ([\d.]+) kT \|/, whose), [waters, kelvin, fs1] = pick(flat(kernel("briefs/KEPT.md")), /The springs' scene is T2's of `SPREAD\.md`: (\d+) waters free of each other, each in its own spring, (\d+) K, a step of (\d+) fs\./, "KEPT.md");
  statement("kept.energy", { found, about: "the energy and the free energy that the kernel's spread walk gives with the motion that its widths hold, on springs, whose answer is known",
    says: `The kernel's spread walk gives a molecule's whole energy, with the motion that its width holds. In springs that energy stands within ${s1}% of the closed form, and the free energy within ${s2}%.`,
    when: `The motion's part is half the sum, over the travel and the three turnings, of a width times the slope of the spread potential in it. Words of the module carry the sums, and no place, velocity or push moves by them. The free energy that the spread adds is the mean of what the two sides hold over the middle on the classical walk and on the spread one, with the count's own part. ` +
      `The energy is the slope of that free energy within ${s3}%. The scene is ${waters} waters free of each other, each in its own spring, at ${kelvin} K and a step of ${fs1} fs, and the bars are 1%. In steam of ${thinAt} g/cm³ at ${thinK} K, where the motion is nearly classical, its part is ${thin} kT a molecule. A crowd of waters has no closed form to be held to.`,
    grounds: [record5, gate, wasm, file("run", kernel("kept5e.mjs"), "the arithmetic on the module's sums"), brief("choices 1 to 6 and the tests S1 to S5"), control, own("rests_on", "spread.walk", "the walk"), own("rests_on", "motion.spread_spring", "the mean of two sides holds a spring's count")],
    wrong_if: "gate5e.mjs, run again on these bytes, reads S1, S2 or S3 red.",
    numbers: [num("a spring's energy off its closed form, the most", s1, "%"), num("a spring's free energy off its closed form, under", s2, "%"), num("the energy off the free energy's slope", s3, "%"), num("the motion's part in thin steam", thin, "kT")],
    native: { id: "KEPT.md, S1 to S3", label: "the whole energy" },
    use: { f12: ["premise", "The cube's sheet takes heats and a melting from this energy, so what the nuclei's width holds is in them."] } });

  const [hot, hotOff, heatLow] = pick(text, /\*\*It boils ([\d.]+) ± ([\d.]+) K too hot\*\*, and its heat of boiling there is ([\d.]+)% low\./, whose); if (share("the heat of boiling", held("heat of boiling at 1 atm"), heat.real, heatLow) > 0 || boils.kept.n < boils.real.n) throw new Error("the sheet's boiling parts from real water's with another sign than its words");
  if (hotOff !== boils.kept.error) throw new Error(`${whose} has two errors for the boiling place`);
  const [slabD, slabDOff, sheetD, sheetDOff] = pick(text, /At 300 K they read ([\d.]+) ± ([\d.]+) g\/cm³, and the sheet's ([\d.]+) ± ([\d.]+) stands/, whose), [slabH, slabHOff] = pick(text, /Their heat of leaving the liquid at 300 K is ([\d.]+) ± ([\d.]+) kJ\/mol/, whose); agrees("the liquid at 300 K", held(LIQUID(300, "density")), { value: sheetD, error: sheetDOff }); if (this300 !== sheetD || slabs300 !== `${slabD} ± ${slabDOff}`) throw new Error(`${whose} tells two numbers for one density`);
  statement("kept.water", { found, about: "the sheet of the cube's water under the kernel's final law, read from walks with the nuclei's width in them: the liquid at 300 K and its boiling",
    says: `Walked with its nuclei's width, the water of the kernel's final law stands at ${d300.kept.said} g/cm³ at 300 K and one atmosphere, good to some ${good}, and boils at ${boils.kept.said} K. Real water stands at ${d300.real.said} and boils at ${boils.real.said}.`,
    when: `${LAW} ${WALK} ${SHEET} ${wider} ${REFERENCE} Its heat of boiling is ${heat.kept.said} kJ/mol where it boils, beside ${heat.real.said}, and ${heat300.kept.said} at 300 K, beside ${heat300.real.said}. Its steam at 300 K pushes with ${steam.kept.said} kPa, beside ${steam.real.said}. ` +
      `Law 7's sheet has ${d300.classical.value} g/cm³ and boils at ${boils.classical.value} K with classical nuclei, and ${d300.counted.value} and ${boils.counted.value} with their motion counted. This sheet has another law and another way of giving the nuclei their width, and nothing here parts the two. ` +
      `Three readings of the density stand at 300 K. The first sheet, by another walk of its ten dense boxes, had ${first300} g/cm³, this one has ${this300}, and the same law's walks in slabs with free faces read ${slabs300}. Those slabs give a heat of leaving the liquid of ${slabH} ± ${slabHOff} kJ/mol. The spread walk's own error is read on another water alone. The water cube page runs on the sheet.`,
    grounds: [...run, file("run", at("out/readings.json"), "the readings that the function is laid on"), file("run", at("out/settled.txt"), "which rows stood still"), ...law, control, own("mentions", "sheet.water", "law 7's classical sheet"), own("mentions", "counted.water", "law 7's counted sheet")],
    wrong_if: "finish.sh, run again on the kept records, lays another sheet, or further walks of this law read the density off by three times what it is good to, or the boiling place by three of its errors.",
    numbers: [num("the density at 300 K", d300.kept.value, "g/cm³"), num("its error, the function's own", d300.kept.error, "g/cm³"), num("the density is good to", good, "g/cm³"), num("the density on the first sheet", first300, "g/cm³"), num("the density in slabs of the same law", slabD, "g/cm³"), num("real water's density", d300.real.value, "g/cm³"), num("the boiling temperature", boils.kept.value, "K"), num("its error, the boiling", boils.kept.error, "K"), num("real water's boiling temperature", boils.real.value, "K"),
      num("the heat of boiling there", heat.kept.value, "kJ/mol"), num("real water's heat of boiling there", heat.real.value, "kJ/mol"), num("the heat of boiling at 300 K", heat300.kept.value, "kJ/mol"), num("real water's heat of boiling at 300 K", heat300.real.value, "kJ/mol"), num("the steam's push at 300 K", steam.kept.value, "kPa"), num("real steam's push at 300 K", steam.real.value, "kPa")],
    native: { id: "S5E_RESULTS.md, the finding", label: "the kept sheet" },
    use: { f12: ["premise", "The cube's own water, by a law with each part of its answer apart and by a walk that holds its nuclei's motion from the start."] } });

  const [rootK, rootOff] = pick(text, /law 7's classical melting at (\d+) ± (\d+) K is the root/, whose), [seven, stands, move, moveOff] = pick(text, /so law 7's ice melts at ([\d.]+) K under it\. This law lowers the ice more than the liquid, and the melting stands at ([\d.]+) K\. That is a move of −([\d.]+) ± ([\d.]+) K from the root/, whose);
  const [half1, half2] = pick(text, /By the first halves alone the ice melts at ([\d.]+) K and by the second at ([\d.]+), beside/, whose), [front, frontBy, frontOff] = pick(text, /The fronts do not find the melting\. At (\d+) K the ice grows by ([\d.]+) ± ([\d.]+) molecules a ps, and three errors are asked\./, whose);
  agree("the melting under law 7", E.melting.law7_at_K, seven); agree("the melting", E.melting.at_K, stands); agree("the move", E.melting.root_K[0] - E.melting.at_K, move); agree("the melting by the first halves", E.melting.by_halves_K[0], half1); agree("the melting by the second halves", E.melting.by_halves_K[1], half2);
  if (String(E.melting.root_K[0]) !== rootK || String(E.melting.root_K[1]) !== rootOff || melts.kept.said !== `${E.melting.at_K.toFixed(0)} ± ${rootOff}`) throw new Error(`${whose} has another melting than its records`);
  const adds = table.get("by the spread, under law 7"), lowers = table.get("by this law over law 7, under the spread"); E.melting.ice_and_liquid_250_270.forEach((s, i) => s.forEach((x, j) => { agree("what the spread adds", x.spread, adds[(2 * i) + j].split(" ")[0]); agree("what the law adds", x.law, lowers[(2 * i) + j].split(" ")[0]); }));
  statement("kept.melting", { found, about: "where the ice of the kernel's final law melts, by the free energies of ice and liquid with the nuclei's width in the walks",
    says: `By the free energies the ice of the kernel's final law melts at ${melts.kept.said} K with its nuclei's width in the walk. Real ice melts at ${melts.real.said} K.`,
    when: `${LAW} ${WALK} The root is law 7's classical melting at ${rootK} ± ${rootOff} K, and its error is the one told. Ice and liquid are read at 250 and 270 K on both ends of each change. The spread adds more to the ice than to the liquid: ${adds[0]} beside ${adds[1]} kJ/mol a molecule at 250 K. Under it law 7's ice melts at ${seven} K. ` +
      `The final law lowers the ice more than the liquid, by ${lowers[0].replace("−", "")} beside ${lowers[1].replace("−", "")} there, and the melting stands at ${stands} K. That is ${move} ± ${moveOff} K under the root. By the first halves of the readings alone it stands at ${half1} K and by the second at ${half2}. ` +
      `Fronts of ice and water do not find the place: at ${front} K the ice grows by ${frontBy} ± ${frontOff} molecules a ps, and three errors are asked. The heat of melting is ${melting.kept.said} kJ/mol, beside ${melting.real.said}${factor.widen > 1 ? `, its error widened by ${factor.widen} as the liquid's are` : ""}. Where it melts the ice stands at ${ice.kept.said} g/cm³. Law 7's ice melts at ${melts.counted.said} K with its nuclei's motion counted.`,
    grounds: [...run, file("run", at("melt.json"), "the free energies and their crossing"), file("run", kernel("melt5e.mjs"), "the program that forms them"), brief("choice 11 and part 8, the free energies"), ...law, own("rests_on", "fine.melting", "law 7's classical melting, the root"), own("rests_on", "kept.energy", "the free energy that a spread adds"), control],
    wrong_if: "melt5e.mjs, run again on the kept records, finds another crossing, or fronts of this law's ice and water stand still at a temperature off this one by three of these errors.",
    numbers: [num("the melting temperature", melts.kept.value, "K"), num("its error", melts.kept.error, "K"), num("real ice's", melts.real.value, "K"), num("the move from law 7's classical melting", `-${move}`, "K"), num("the error of the move", moveOff, "K"), num("law 7's ice under the spread", seven, "K"), num("the heat of melting", melting.kept.value, "kJ/mol"), num("its error, the heat", melting.kept.error, "kJ/mol"), num("real ice's heat of melting", melting.real.value, "kJ/mol")],
    native: { id: "KEPT.md, choice 11", label: "the melting by the free energies" },
    use: { f12: ["test", "Whether the cube's own ice melts where real ice does, by a way that needs no front."] } });

  const [pcLow, , rcReal, rcLow, thinBox, denseBox, hotBox] = pick(text, /The pressure is ([\d.]+) errors low\. The density, ([\d.]+ ± [\d.]+) g\/cm³ beside ([\d.]+), is ([\d.]+) errors low, and it is the least sure number of the sheet: between ([\d.]+) and ([\d.]+) g\/cm³ no box is walked under (\d+) K\./, whose), [wasT] = pick(text, /The first sheet had ([\d.]+ ± [\d.]+) K, [\d.]+ ± [\d.]+ MPa and [\d.]+ ± [\d.]+ g\/cm³\. Ten dense boxes far from the place, walked anew, moved it, so it is still the function's place and no reading of it\./, whose);
  const [lineK, bySlabs, bySlabsOff, byFunction, realThere] = pick(text, /\*\*The heat of boiling at (\d+) K is ([\d.]+) ± ([\d.]+) kJ\/mol by the slabs and ([\d.]+) by the function, and real water has ([\d.]+) there\.\*\*/, whose), [chi, freedom, over] = pick(text, /its chi square is ([\d.]+) with (\d+) degrees of freedom\. The function stands ([\d.]+) errors over\./, whose), L = E.slabs;
  agree("the slabs' heat of boiling", L.heat_kj_mol, bySlabs); agree("its error", L.heat_error_kj_mol, bySlabsOff); agree("the function's heat of boiling", L.heat_by_the_function_kj_mol, byFunction); agree("the slabs' chi square", L.chi_square, chi); agree("where the slabs' rule holds", L.middle_K, lineK);
  agree("the function over the slabs, in errors", (L.heat_by_the_function_kj_mol - L.heat_kj_mol) / L.heat_error_kj_mol, over); if (String(L.freedom) !== freedom) throw new Error(`${whose} tells another count of slabs`);
  statement("kept.critical", { found, about: "the critical point of the kernel's water under its final law, by the kept sheet, and its line of boiling in slabs",
    says: `Above ${Tc.kept.said} K and ${pc.kept.said} MPa the water of the kernel's final law is one fluid. Real water's critical point is ${Tc.real.said} K and ${pc.real.said} MPa.`,
    when: `${LAW} ${WALK} ${SHEET} ${wider} ${REFERENCE} The place is the function's own, and hardly a reading stands near it: between ${thinBox} and ${denseBox} g/cm³ no box is walked under ${hotBox} K. Its density there, ${rc.kept.said} g/cm³ beside ${rcReal}, is the least sure number of the sheet, ${rcLow} errors low, and the pressure is ${pcLow} errors low. The first sheet had ${wasT} K, and ten dense boxes far from the place, walked anew, moved it. ` +
      `Under it the liquid and its steam are walked in slabs at ${list(L.pushes.map((p) => String(p.kelvin)))} K. By Clapeyron's rule on their pushes the heat of boiling at ${lineK} K is ${bySlabs} ± ${bySlabsOff} kJ/mol, the function has ${byFunction}, and real water ${realThere}. The pushes do not lie well on one line: its chi square is ${chi} with ${freedom} degrees of freedom. ` +
      `Law 7's sheets have ${Tc.classical.said} K with classical nuclei and ${Tc.counted.said} with their motion counted.`,
    grounds: [...run, file("run", at("out/readings.json"), "the boxes and the slabs"), ...law, control],
    wrong_if: "Slabs or boxes of this law walked between these densities near the place read two fluids above it, or one under it, by three of these errors.",
    numbers: [num("the critical temperature", Tc.kept.value, "K"), num("its error", Tc.kept.error, "K"), num("the critical temperature on the first sheet", wasT.split(" ")[0], "K"), num("real water's", Tc.real.value, "K"), num("the critical pressure", pc.kept.value, "MPa"), num("its error, the pressure", pc.kept.error, "MPa"), num("real water's pressure", pc.real.value, "MPa"), num("the critical density", rc.kept.value, "g/cm³"), num("its error, the density", rc.kept.error, "g/cm³"), num("real water's density there", rcReal, "g/cm³"),
      num(`the heat of boiling at ${lineK} K, the slabs`, bySlabs, "kJ/mol"), num("its error, the slabs", bySlabsOff, "kJ/mol"), num(`the heat of boiling at ${lineK} K, the function`, byFunction, "kJ/mol"), num(`the heat of boiling at ${lineK} K, real water`, realThere, "kJ/mol")],
    native: { id: "S5E_RESULTS.md, the critical point", label: "one fluid" },
    use: { f12: ["limit", "Where the cube's own water stops being two, and how few readings hold that place."] } });

  const [o280, o300, o350] = pick(text, /\*\*The liquid is too dense, most in the cold\*\*: by ([\d.]+)% at 280 K, ([\d.]+)% at 300 K and ([\d.]+)% at 350 K\. That and the expansion are one miss\./, whose), [, , , growsOver, growsBy] = pick(text, /\*\*It expands too much with heat, the largest miss at one atmosphere\.\*\* Its expansion at 300 K is ([\d.]+) ± ([\d.]+) in 1e-4 a K beside ([\d.]+), ([\d.]+) errors over and (\d+)% too large\./, whose);
  [o280, o300, o350].forEach((p, i) => { if (share("the liquid's density", held(LIQUID([280, 300, 350][i], "density")), dense[i].real, p) < 0) throw new Error("the sheet's liquid is lighter than real water where its words say denser"); }); if (!(Number(o280) > Number(o300) && Number(o300) > Number(o350))) throw new Error("the sheet's liquid is not most dense in the cold");
  const [heatOff, heatErrors] = pick(text, /\*\*Its heat at 300 K is (\d+)% low\*\*, ([\d.]+) errors\./, whose); if (share("the heat capacity", held(LIQUID(300, "heat at constant pressure")), holds.real, heatOff) > 0) throw new Error("the sheet's heat capacity is over real water's");
  const [iceThere, iceThereOff, iceK, iceReal, iceOff, iceErrors] = pick(text, /Where it melts the ice stands at ([\d.]+) ± ([\d.]+) g\/cm³, and real ice at the same ([\d.]+) K at ([\d.]+): it is ([\d.]+)% light, ([\d.]+) errors\./, whose); agrees("the ice where it melts", held("ice at the triple point"), { value: iceThere, error: iceThereOff });
  const [g280, g260, gNone] = pick(text, /The function's expansion is (−?[\d.]+ ± [\d.]+) at 280 K and (−?[\d.]+ ± [\d.]+) at 260 K, ([\d.]+) errors from none, so a densest place is not settled here\./, whose), [conducts, conductsOff, conductsReal, conductsErrors] = pick(text, /\*\*The liquid conducts too well\*\*, ([\d.]+) ± ([\d.]+) W\/m\/K beside ([\d.]+), ([\d.]+) errors over\./, whose);
  [[280, g280], [260, g260]].forEach(([k, said]) => { const [value, error] = said.split(" ± "); agrees(`the expansion at ${k} K`, held(LIQUID(k, "expansion"), 1e4), { value, error }); });
  statement("kept.misses", { found, about: "where the sheet of the kernel's final law parts from real water by more than its errors",
    says: `The liquid on the sheet of the kernel's final law expands too much with heat: at 300 K by ${grows.kept.said} parts in 10,000 a degree, and real water by ${grows.real.said}. It is too dense, most in the cold: by ${o280}% at 280 K, ${o300}% at 300 K and ${o350}% at 350 K.`,
    when: `${LAW} ${WALK} ${SHEET} ${wider} ${REFERENCE} The expansion is the sheet's largest miss at one atmosphere, ${growsOver} errors over and ${growsBy}% too large. The density is one miss with it, and slabs of the same law have both. The function has ${g280} at 280 K and ${g260} at 260 K, ${gNone} errors from none, so it settles no densest place. ` +
      `The liquid's heat capacity at 300 K is ${holds.kept.said} J/(kg K) beside ${holds.real.said}, ${heatOff}% low and ${heatErrors} errors. Where it melts the ice stands at ${iceThere} ± ${iceThereOff} g/cm³ and real ice at the same ${iceK} K at ${iceReal}, by the equation of Feistel and Wagner, 2006: ${iceOff}% light, ${iceErrors} errors. ` +
      `The liquid conducts ${conducts} ± ${conductsOff} W/m/K beside ${conductsReal}, ${conductsErrors} errors over, by a classical walk. Ice's heat from 240 to 260 K is ${warm.kept.said} J/(kg K) beside ${warm.real.said}. The law's own remainders are told by size with its walks in slabs, and none is walked.`,
    grounds: [...run, ...law, control, own("rests_on", "walked.misses", "the same miss in slabs, and what the law leaves out by size")],
    wrong_if: "Further walks of this law read the expansion at 300 K, or the density at 280 K, at real water's within one of these errors.",
    numbers: [num("the expansion at 300 K", grows.kept.value, "1e-4 a K"), num("its error", grows.kept.error, "1e-4 a K"), num("real water's expansion", grows.real.value, "1e-4 a K"), num("too dense at 280 K", o280, "%"), num("too dense at 300 K", o300, "%"), num("too dense at 350 K", o350, "%"),
      num("the heat capacity at 300 K", bare(holds.kept.value), "J/(kg K)"), num("its error, the heat capacity", bare(holds.kept.error), "J/(kg K)"), num("real water's heat capacity", bare(holds.real.value), "J/(kg K)"), num("the ice where it melts, too light by", iceOff, "%")],
    native: { id: "S5E_RESULTS.md, what misses", label: "the expansion and the density" },
    use: { f12: ["limit", "What the cube's own water still gets wrong under its final law with its nuclei's motion in the walk."] } });

  link("counted.water", "led_to", "kept.water", "The counted sheet adds the nuclei's motion to a classical walk. This sheet walks with the width, under the final law, and takes its place beside real water.", "kept");
  link("counted.ice", "led_to", "kept.melting", `The counted ice melts at ${melts.counted.said} K, moved by what a count says of a classical walk. Here both ends of the change are walked, and the final law adds its own part.`, "kept");
  link("spread.walk", "led_to", "kept.energy", `The spread walk gives its potential with the width. ${words17} words more give the motion that the widths hold.`, "kept");
  link("final.line", "led_to", "kept.water", "The law whose rows hold each part of the answer apart is the law of every walk behind this sheet.", "kept");
  link("kept.water", "supports", "walked.heats", `Columns of two heights, whose ends fall out, give the sheet ${heat300.kept.said} kJ/mol for the heat of boiling at 300 K, and the slabs give ${slabH} ± ${slabHOff} for leaving the liquid.`, "kept");
  link("kept.misses", "supports", "walked.misses", "Boxes and columns of the same law read the liquid too dense too, most in the cold, and its heat capacity too low.", "kept");
}

// ---- what the final law leaves out past three waters (PAST_THREE_RESULTS.md): whole crowds solved outside the
// kernel, the spread walk beside rings of eight copies, slabs with no loose water, the densest place, ice toward 0 K,
// the critical point by slabs, a next form of the law on trial, and the parts of the misses side by side. Each number
// is the results', read from a sentence or from a named row of a table. recount.mjs forms every number of the tables
// again from the seven files past_three_*.json of evidence/, and one that does not stand in the results stops the
// group. The solves and the walks stand at the commits that the results name for their branches.
function pastThree(res) {
  const whose = TIER.past.results, found = since(res, TODAY), program = path.join(HERE, "recount.mjs");
  const held = (name) => path.join(HERE, "evidence", `past_three_${name}.json`), wasm = kernel(TIER.final.module);
  const told = results("past").replaceAll("**", "");
  const quiet = { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] };
  let recount;
  try { recount = execFileSync(process.execPath, [program, res], quiet); } catch (e) {
    const off = String(e.stdout ?? "").split("\n").filter((l) => l.startsWith("NOT"));
    throw new Error(`recount.mjs forms other numbers than ${whose} has: ${off.join("; ") || e.message}`);
  }
  const [stand] = pick(recount, /(\d+) stand in the file, 0 do not/, "recount.mjs");

  // a number, and a number with its error, as the results print them; and the two in plain decimals, as the format
  // has them
  const D = "\\d+(?:,\\d{3})*(?:\\.\\d+)?", N = `([−+]?${D})`, PM = `([−+]?${D} ± ${D})`;
  const get = (words) => pick(told, new RegExp(words), whose), bare = (x) => x.replace("+", "");
  const plainly = (x) => bare(x).replace("−", "-").replaceAll(",", "");
  const one = (name, said, unit, of) => num(name, plainly(said), unit, of);
  const both = (name, said, unit) => said.split(" ± ").map((x, k) => one(k ? `${name}, its error` : name, x, unit));
  // what the statements tell of the crowds and of the walks in words of their own, as the results have it
  const TOLD = [
    "A crowd is a middle water and its 16 nearest.",
    "Those at 300 K and those of ice at 240 K are cut from classical walks of law 7,",
    "What a crowd of more than 17 adds is not read,",
    "in slabs of 600 waters with two free faces and at a step of 5 fs.",
    "3RT for the travel and the turning.",
    "A liquid slab of the spread walk begins with 10 to 14 ps at 500 K,",
    "At 280 K no ring has its loose waters counted or laid back.",
    "A cell is of four walks of 100 ps, read past 40, and of five for the 600 waters at 360 K.",
    "They are read in slabs of 600 waters, and they are taken to be the whole liquid's.",
    "Slabs of 1,200 waters are walked at nine temperatures.",
    "The density is that of the middle half of a slab's height,",
    "Ice is walked at two sides of its box, and at three in the thin slab at 50 K, two walks each.",
    "No faces is twice the thick slab's number less the thin one's.",
    "All molecules have the same four, those that the springs of this ice at 120 K give at 50 K."];
  const lost = TOLD.filter((x) => !told.includes(x));
  if (lost.length) throw new Error(`${whose} no longer says: ${lost.join(" ")}`);
  // the cells of a table's row, by the words that open the table's head and by the row's own name
  const lines = fs.readFileSync(res, "utf8").replaceAll("**", "").split("\n");
  const row = (head, name) => {
    const from = lines.findIndex((l) => l.startsWith(head)), end = lines.findIndex((l, i) => i > from && l === "");
    const l = from < 0 ? undefined : lines.slice(from + 2, end).find((x) => x.startsWith(`| ${name} |`));
    if (!l) throw new Error(`${whose} has no row "${name}" under "${head}"`);
    return l.split("|").slice(2, -1).map((x) => x.trim());
  };

  // the law, and the logs behind a reading: a place for each branch and folder, at the commit named for the branch
  const [module, bytes, digest] = get("`engine/kernel/(kernel_\\w+\\.wasm)`, sha256 ([0-9a-f]{8})…, and its " +
    "record's digest is ([0-9a-f]{16})\\.");
  if (module !== TIER.final.module || !sha(wasm).startsWith(bytes)) {
    throw new Error(`${whose} tells of another law than ${TIER.final.module}`);
  }
  const branches = new Map([...told.matchAll(/\| `(claude\/water-runs-\d+)` \| `([0-9a-f]{40})` \|/g)]
    .map(([, branch, commit]) => [branch, commit]));
  const logs = (how, sources, home) => {
    const kept = new Map();
    for (const s of sources) {
      const folder = home ?? path.posix.dirname(s.path), key = `${s.branch} ${folder}`;
      kept.set(key, [...(kept.get(key) ?? []), s.name ?? path.posix.relative(folder, s.path)]);
    }
    if (!kept.size) throw new Error(`no source stands behind ${how}`);
    return [...kept].map(([key, names]) => {
      const [branch, folder] = key.split(" "), commit = branches.get(branch);
      if (!commit) throw new Error(`${whose} names no commit of ${branch}`);
      return { role: "mentions", ref: { place: { repo: REPO, commit, path: folder, at: names.join(", ") } },
        how: `${how}, on the branch ${branch}` };
    });
  };
  const [CROWDS, SLABS, RINGS, ICE, HOT] = ["crowds", "slabs", "rings", "ice", "critical"].map((f) => read(held(f)));
  const walks = (E, ...groups) => E.walks.filter((w) => groups.some((g) => w.group.startsWith(g)));
  // the recount stands in none of the folders that the store's checker is given, so a place at the commit names it
  const again = `the program that forms the tables again: all ${stand} of its lines stand in the record`;
  const spot = { place: { repo: REPO, commit: COMMIT, path: path.relative(ROOT, program),
    at: `sha256 ${sha(program)}` } };
  const stands = at(program).startsWith(REPO);
  const tally = stands ? { role: "mentions", ref: spot, how: again } : file("run", program, again);
  const run = (name, how) => [file("run", res, "the record of the readings"), file("run", held(name), how), tally];
  const law = (walk = true) => [file("run", wasm, "the module that holds the law"),
    own("rests_on", "final.line", "the law, whose rows hold each part of the answer apart"),
    walk && own("rests_on", "spread.walk", "the walk"),
    walk && own("control", "spread.bits", "the walk's module, held to its referee")];
  const LAW = `The law is S5a's, by its record ${digest}, and no number of real water enters it`;
  const WALK = `${LAW} or a walk. The walks are the spread walk's, by coins at a step of 5 fs, of rigid molecules ` +
    "in slabs with two free faces.";
  const LOGS = "The logs stand on the branches of the runs, and no gate of this tree reads them.";
  const SOLVES = LOGS.replace("logs", "solves");
  const REFERENCE = "Real water's numbers are of its reference equations at 1 atm.";
  const native = (label) => ({ id: "PAST_THREE_RESULTS.md, the finding", label });

  // ---- whole crowds of 17 waters
  const SETS = "| | the liquid at 300 K | the liquid at 260 K |", WARM = "the liquid at 300 K";
  const COLD = "the liquid at 260 K", FROZEN = "ice at 240 K", PLACES = [WARM, COLD, FROZEN];
  const parted = (cell) => { const [energy, slope] = cell.split("; "); return { energy, slope }; };
  const crowd = row(SETS, "solved less the law").map(parted), listed = row(SETS, "crowds in the list");
  const field = row(SETS, "crowds solved by the mean field"), second = row(SETS, "crowds solved to second order too");
  const [nine, five] = [9, 5].map((n) => row("| the crowd |", `${n} waters`).map(parted));
  const [thins, , thinsIce] = row(SETS, "the density by hand").map((c) => c.replace(" lighter", ""));
  const [left, whole, more] = get(`${N} of the ${N} crowds of 17 are not solved, and ${N} alone are solved to ` +
    "second order\\.");
  const alone = get(`Their slopes are ${PM} at 300 K, ${PM} at 260 K and ${PM} in ice\\.`);
  const [solver, oxygens, hydrogens] = get("solved by (pyscf [\\d.]+), outside the kernel, in (\\S+) on the " +
    "oxygens and (\\S+) on the hydrogens\\.");
  const [between] = get(`solved at two volumes, ${N} apart in the logarithm\\.`), unit = "kJ/mol a middle water";
  const [pairs, triples] = get(`the middle water alone, its ${N} pairs and its ${N} triples\\.`);
  const liquids = (cells) => cells.slice(0, 2).map((c) => bare(c.slope)).join(" and ");
  statement("past.crowds", { found, about: "what sets of more than three waters hold beyond the kernel's final " +
    "law, read on whole crowds of 17 waters, on trial",
    says: "Sets of more than three waters drive the liquid apart harder than the kernel's final law says. On " +
      `crowds of 17 waters at 300 K the solves and the law part by a slope of ${crowd[0].slope} ${unit} in the ` +
      `logarithm of the volume, at 260 K by ${crowd[1].slope}, and in ice at 240 K by ${crowd[2].slope}.`,
    when: `The solves are on trial: ${solver} gives them outside the kernel, in ${oxygens} on the oxygens and ` +
      `${hydrogens} on the hydrogens. ${LAW}. Past three waters it has the field's answer alone. A crowd is a ` +
      `middle water and its 16 nearest, solved at two volumes ${between} apart in the logarithm. With the middle ` +
      `water alone, its ${pairs} pairs and its ${triples} triples taken away, what stays is every larger set that ` +
      `holds it. The list has ${listed[0]} crowds of each place, drawn by chance before any was solved. The mean ` +
      `field stands on ${list(field)} of them, and second order on ${list(second)}. An error is that of the mean ` +
      `over the crowds. The energies part by ${list(crowd.map((c) => bare(c.energy)))} ${unit}. The ${more} crowds ` +
      `solved to both orders, each beside the law alone, have slopes of ${list(alone)}. In crowds of 5 waters the ` +
      `liquid's slopes at 300 and at 260 K part by ${liquids(five)}, and in crowds of 9 by ${liquids(nine)}. By ` +
      `hand the slopes of 17 make the liquid at 300 K ${thins} lighter, and ice at 240 K ${thinsIce}. The crowds ` +
      "at 300 K and those of ice are cut from walks of law 7. No walk holds these sets, and what a crowd of more " +
      `than 17 adds is not read. ${SOLVES}`,
    grounds: [...run("crowds", `the ${whole} crowds one by one, as solved and as the law gives them`), ...law(false),
      file("source", kernel("briefs/WHOLE.md"), "the law's own answer of a whole crowd, in two rounds"),
      ...logs("the solves", CROWDS.sources["crowds of 17"], "engine/kernel/water_runs/crowd/whole"),
      own("mentions", "third.fourth_owed", "the same question of four waters, asked of the kernel's own solves")],
    wrong_if: `The ${left} crowds of the list that are not solved, solved the same way, move one of the three ` +
      "slopes by three of its errors, or a wider space of the electrons takes the difference away.",
    numbers: [...PLACES.flatMap((p, k) => [...both(`the slope, ${p}`, crowd[k].slope, unit),
      ...both(`the energy, ${p}`, crowd[k].energy, unit), one(`crowds solved, ${p}`, field[k], "crowds", listed[k])]),
      ...PLACES.flatMap((p, k) => both(`the slope of the crowds solved to both orders, ${p}`, alone[k], unit)),
      ...both("the liquid at 300 K, lighter by hand", thins.replace("%", ""), "%"),
      ...both("ice at 240 K, lighter by hand", thinsIce.replace("%", ""), "%")],
    native: native("sets of more than three waters"),
    use: { f12: ["limit", "The largest part known of what the law of the cube's water leaves out of its liquid's " +
      "density, by size and on trial."] } });

  // ---- the walk itself, beside rings of eight copies
  const beside = (name) => row("| | the ring less the spread walk |", name), minus = (x) => bare(x).replace("−", "");
  const [liquid, frozen, cool, hot] = [WARM, FROZEN, "the liquid at 280 K", "the liquid at 360 K"].map(beside);
  const [denser, denserCool] = get(`The ring of eight is the denser, by ${PM}% at 300 K, and by ${PM}% at 280 K`);
  const [carried, carriedIce] = get(`Carried so, the ring stands ${PM}% over the spread walk in the liquid at 300 ` +
    `K, and ${PM}% under it in ice\\.`);
  const [noRing, noRingIce] = get(`No ring of copies is walked under ${N} K in the liquid, nor under ${N} K in ` +
    "ice\\.");
  const [ringIce, walkIce] = get(`where nothing pushes, the ring reads ${PM} g/cm³ and the spread walk ${PM},`);
  const [ringWarm, walkWarm] = ["the ring", "the spread walk"].map((way) => row("| the walk |", `300 K, ${way}`)[2]);
  const [half, step] = get(`Eight spread walks at 300 K with half the step read ${PM} g/cm³, where the twelve at 5 ` +
    `fs read ${PM}\\.`);
  const [atCool] = get(`\\| the liquid at 280 K \\| [^|]*\\|[^|]*\\| \\| ${PM} or more \\|`);
  statement("past.walk", { found, about: "the error of the spread walk itself on the water of the kernel's final " +
    "law, beside a ring of eight copies",
    says: "The spread walk holds the water of the kernel's final law too weakly. With what eight copies lack added " +
      `by hand, its whole energy stands over a ring's by ${liquid[3]} kJ/mol a molecule in the liquid at 300 K and ` +
      `by ${frozen[3]} in ice at 240 K, and by ${liquid[4]} and ${frozen[4]} with the lack counted another way. It ` +
      `does not make the liquid too dense: the ring's is the denser, by ${denser}% at 300 K.`,
    when: `${LAW} or a walk. Both ways move slabs of 600 rigid molecules with two free faces at a step of 5 fs. A ` +
      "ring's whole energy is its potential and the energy of its copies' motion. The spread walk's is its " +
      "potential, the gap, and 3RT for the travel and the turning. In the liquid at 300 K every loose water is " +
      `laid back on the slab after the hot start, in both. As walked the ring stands ${minus(liquid[0])} kJ/mol ` +
      `under the spread walk there, and ${minus(frozen[0])} in ice. Eight copies hold less motion than endless ` +
      `ones, and no ring of more is walked. By springs as wide as the walk's own widths they lack ${liquid[1]} ` +
      `kJ/mol in the liquid and ${frozen[1]} in ice. By the count on law 7's walks they lack ${liquid[2]} and ` +
      `${frozen[2]}. No error of either way is known. By springs the walk stands too high by ${atCool} or more at ` +
      `280 K, where the ring's loose waters are not laid back, and by ${hot[3]} at 360 K. As walked the ring reads ` +
      `${ringWarm} g/cm³ at 300 K, and in ice at 240 K ${ringIce} where nothing pushes, beside the spread walk's ` +
      `${walkWarm} and ${walkIce}. At 280 K its liquid is the denser by ${denserCool}%. Carried to endless copies ` +
      `it stands ${carried}% over the spread walk at 300 K, and ${carriedIce}% under it in ice. With half the step ` +
      `the spread walk's liquid reads ${half} g/cm³ at 300 K, and with the whole ${step}. No ring is walked under ` +
      `${noRing} K in the liquid, nor under ${noRingIce} K in ice. ${LOGS}`,
    grounds: [...run("rings", "the rings' walks one by one, line by line"),
      file("run", held("slabs"), "the spread walks of the liquid, line by line"),
      file("run", held("ice"), "the spread walks of ice, line by line"), ...law(),
      ...logs("the rings' logs", walks(RINGS, "begun at 500 K", "ice", "loose waters laid back")),
      ...logs("the spread walks' logs", [...walks(SLABS, "thin, ").filter((w) => [280, 300, 360].includes(w.kelvin)),
        ...walks(ICE, "240 K")]),
      own("rests_on", "ring.spring", "what a ring's springs hold of a known motion"),
      own("control", "ring.bits", "the ring's module, held to its referee"),
      own("mentions", "ring.ice", "the two ways on another water's ice")],
    wrong_if: "Rings of sixteen copies of this law's water, or further walks of eight, put the walk's error at 300 " +
      "K or in ice at none, or the spread walk's liquid at 300 K over the ring's in density by three of these " +
      "errors.",
    numbers: [[WARM, liquid], [FROZEN, frozen]].flatMap(([p, c]) => [
      ...both(`the ring less the spread walk, ${p}`, c[0], "kJ/mol"),
      one(`eight copies lack, by springs, ${p}`, c[1], "kJ/mol"),
      one(`eight copies lack, by the count, ${p}`, c[2], "kJ/mol"),
      ...both(`the walk too high, by springs, ${p}`, c[3], "kJ/mol"),
      ...both(`the walk too high, by the count, ${p}`, c[4], "kJ/mol")]).concat(
      both("the walk too high at the least, by springs, the liquid at 280 K", atCool, "kJ/mol"),
      both("the walk too high, by springs, the liquid at 360 K", hot[3], "kJ/mol"),
      both("the ring's liquid at 300 K", ringWarm, "g/cm³"), both("the ring's ice at 240 K", ringIce, "g/cm³"),
      both("the ring's liquid over the walk's in density at 300 K", denser, "%"),
      both("the ring's liquid over the walk's in density at 280 K", denserCool, "%"),
      both("the same carried to endless copies, at 300 K", carried, "%"),
      both("the ring's ice under the walk's, carried to endless copies", carriedIce, "%")),
    native: native("the walk's own error"),
    use: { f12: ["limit", "The walk behind the cube's sheet errs by this much itself, and a heat of leaving the " +
      "liquid stands low by as much."] } });

  // ---- the heats, with every loose water laid back
  const LAID = "| | 280 K | 300 K | 360 K |", AT = [280, 300, 360];
  const [heats, older, real] = ["the heat of leaving, no faces", "the same in `FINAL_WALKS_RESULTS.md`",
    "the same, real water"].map((name) => row(LAID, name));
  const [moves] = get(`The heats of leaving move by no more than ${N} kJ/mol, inside their errors\\.`);
  const [holds, held300, holdsReal] = get(`The heat capacity from 280 to 360 K is ${PM} J/\\(kg K\\), where that ` +
    `file has ${PM} and real water ${N}\\.`);
  const [lacks, part, lacksHot, partHot] = get(`With no loose water it lacks ${N} kJ/mol at 300 K, and the walk's ` +
    `part is ${PM}\\. At 360 K it lacks ${N}, and the walk's part is ${PM}\\.`);
  const [thin, thick] = get(`At 360 K waters leave these slabs again: in the mean ${N} of 600 and ${N} of 1,200 ` +
    "stand loose\\.");
  if (part !== liquid[3] || partHot !== hot[3]) throw new Error(`${whose} tells two numbers of the walk's own error`);
  statement("past.heats", { found, about: "what a molecule takes to leave the liquid of the kernel's final law, " +
    "read on slabs with every loose water laid back, and that liquid's heat capacity",
    says: "Loose waters are not why the heats of the kernel's final law stand low. With every loose water laid " +
      `back a molecule leaves the liquid at 300 K for ${heats[1]} kJ/mol, and real water for ${real[1]}. Slabs ` +
      `that keep their loose waters gave ${older[1]}. The heat capacity from 280 to 360 K is ${holds} J/(kg K), ` +
      `and real water's is ${holdsReal}.`,
    when: `${WALK} ${REFERENCE} A slab of the liquid begins at 500 K, and some of its waters leave it there. Here ` +
      "each of them is put back on the slab's face after that start, in slabs of 1,200 waters and of 600. A " +
      "reading is of four walks of 100 ps, read past 40, and of five for the 600 at 360 K. No faces is twice the " +
      `thick slab less the thin one. At 280 and 360 K a molecule leaves for ${heats[0]} and ${heats[2]}, beside ` +
      `${older[0]} and ${older[2]} with the loose waters kept and ${real[0]} and ${real[2]} in real water. The ` +
      `three move by no more than ${moves}. The heat capacity was ${held300}. What lacks at 300 K is ${lacks} ` +
      `kJ/mol, and the walk's own error is ${part} of it by springs. At 360 K it is ${lacksHot}, and the walk's is ` +
      `${partHot}. That error is read in slabs of 600, and it is taken to be the whole liquid's. How much of the ` +
      "heat capacity's miss is the walk's is not read, for no ring at 280 K has its loose waters laid back. At 360 " +
      `K waters leave these slabs again, in the mean ${thin} of 600 and ${thick} of 1,200. ${LOGS}`,
    grounds: [...run("slabs", "the walks one by one, line by line"), ...law(),
      ...logs("the walks' logs", walks(SLABS, "thin, loose waters laid back", "thick, loose waters laid back")),
      own("rests_on", "past.walk", "the walk's own error"),
      own("mentions", "walked.heats", "the same heats by slabs that keep their loose waters")],
    wrong_if: "Further slabs of this law with every loose water laid back give one of the three heats of leaving " +
      "off by three of its errors, or reach real water's.",
    numbers: [...AT.flatMap((k, i) => [...both(`the heat of leaving at ${k} K`, heats[i], "kJ/mol"),
      one(`the heat of leaving at ${k} K, real water`, real[i], "kJ/mol")]),
      ...both("the heat capacity from 280 to 360 K", holds, "J/(kg K)"),
      one("the heat capacity, real water", holdsReal, "J/(kg K)"),
      one("what lacks at 300 K", lacks, "kJ/mol"), one("what lacks at 360 K", lacksHot, "kJ/mol")],
    native: { id: "PAST_THREE_RESULTS.md, slabs with no loose water", label: "the heats" },
    use: { f12: ["test", "Whether the heat that the cube's own water takes to boil stands when no water is lost " +
      "from the slabs it is read on."] } });

  // ---- the densest place
  const DENSE = "| the liquid at | walks |", CHILL = [240, 250, 260, 270, 280, 300, 320, 340, 360];
  const slabs = CHILL.map((k) => row(DENSE, `${k} K`)), [settles, settled] = [slabs[0][1], slabs[0][0]];
  const [coldest, warmest, low, high, middle] = get(`Curves through slabs from ${N} to ${N} K have their tops ` +
    `between ${N} and ${N} K, and the middle one stands at ${N} K\\.`);
  const DEGREES = "| the densities taken | second degree | third degree | fourth degree |";
  const tops = [300, 320, 360].flatMap((k) => row(DEGREES, `240 to ${k} K`).map(parseFloat)).sort((a, b) => a - b);
  if (tops.length !== 9 || [tops[0], tops[8], tops[4]].join() !== [low, high, middle].join()) {
    throw new Error(`${whose} tells other tops of the curves than its table has`);
  }
  const [densest] = get(`Real water is densest near ${N} K\\.`);
  const [colder] = get(`the law's place is ${N} K too cold\\.`);
  const [least, most] = get(`From 240 to 280 K the density stays between ${N} and ${N} g/cm³\\.`);
  const [falls, errors] = get(`from 260 to 240 K it is ${PM} g/cm³, ${N} errors\\.`);
  const [warmFrom, warmTo] = get(`through real water's seven densities have their tops from ${N} to ${N} K,`);
  const [climbs] = get(`its last 100 ps stand ${PM} g/cm³ over the 100 before them\\.`);
  if (Number(densest) - Number(middle) !== Number(colder) || slabs[2][2] === undefined) {
    throw new Error(`${whose} has ${colder} K between ${middle} and ${densest}`);
  }
  statement("past.densest", { found, about: "where the liquid of the kernel's final law is densest, by curves " +
    "through its slabs from 240 to 360 K, beside real water's place",
    says: `The liquid of the kernel's final law is densest near ${middle} K by curves through its slabs from ` +
      `${coldest} to ${warmest} K. Real water is densest near ${densest} K, ${colder} K warmer. The walks alone do ` +
      `not show the fall on the cold side: from 260 to 240 K it is ${falls} g/cm³, ${errors} errors.`,
    when: `${WALK} ${REFERENCE} The slabs hold 1,200 waters, and the density is that of the middle half of a ` +
      `slab's height. They read ${list(slabs.map((c) => c[2]))} g/cm³ at ${list(CHILL.map(String))} K, by ` +
      `${list(slabs.map((c) => word(Number(c[0]))))} walks. Nine curves, of second, third and fourth degree ` +
      `through the densities from 240 to 300, to 320 and to 360 K, have their tops between ${low} and ${high} K, ` +
      `and ${middle} K is the middle one of the nine. The same curves through real water's seven densities have ` +
      `theirs from ${warmFrom} to ${warmTo} K. From 240 to 280 K the density stays between ${least} and ${most} ` +
      `g/cm³. The cold side is not settled. The ${word(Number(settled))} walks at 240 K are read from ${settles} ` +
      `ps, and their last 100 ps stand ${climbs} g/cm³ over the 100 before them. If the density climbs on there, ` +
      "the place moves to the cold. The walk's own error pushes the same way, for a ring of eight copies stands " +
      `over the spread walk by more at 280 K than at 300 K. ${LOGS}`,
    grounds: [...run("slabs", "the walks one by one, line by line"), ...law(),
      ...logs("the walks' logs", walks(SLABS, "thick, begun at 500 K")),
      own("rests_on", "past.walk", "the walk's own error at 280 and at 300 K"),
      own("mentions", "walked.liquid", "seven of the nine temperatures, with less of each walk's start left out")],
    wrong_if: `Longer walks at 240 K, or colder ones, take the middle one of the nine tops out of ${low} to ` +
      `${high} K, or leave the curves with no top.`,
    numbers: [one("the densest place, the middle curve", middle, "K"), one("the coldest top of a curve", low, "K"),
      one("the warmest top of a curve", high, "K"), one("the densest place, real water", densest, "K"),
      ...both("the fall from 260 to 240 K", falls, "g/cm³"), one("that fall in its errors", errors, "errors"),
      ...CHILL.flatMap((k, i) => [...both(`the liquid at ${k} K`, slabs[i][2], "g/cm³"),
        ...(slabs[i][4] ? [one(`real water at ${k} K`, slabs[i][4], "g/cm³")] : [])])],
    native: native("the densest place"),
    use: { f12: ["test", "Whether the cube's own water has a densest place as real water has, and where."] } });

  // ---- ice toward 0 K
  const DEEP = "| | 120 K | 50 K |", ice = row(DEEP, "density, no faces"), iceReal = row(DEEP, "density, real ice");
  const [iceOff, iceOff240, iceOff50, loses, gains] = get(`The ice is ${PM}% too light at 120 K, as at 240 K, ` +
    `where it is ${PM}%\\. At 50 K it is ${PM}% too light\\. From 120 to 50 K it loses ${PM} g/cm³, and real ice ` +
    `gains ${N}\\.`);
  const [given] = get(`with given widths at both temperatures slabs of 600 lose ${PM} g/cm³\\.`);
  const [energy, energyCold] = get(`With no faces the whole energy is ${PM} kJ/mol at 120 K and ${PM} at 50 K\\. ` +
    "It rises on cooling, and no body's does\\.");
  const [errs] = get(`errs by more than the one at 120 K, by ${PM} kJ/mol at the least\\.`);
  const [forms] = get(`forms a molecule's widths from the pushes on it, and only down to ${N} K\\.`);
  statement("past.ice", { found, about: "the density of the ice of the kernel's final law from 120 to 50 K, beside " +
    "real ice's, and the spread walk's own fault at 50 K",
    says: "The ice of the kernel's final law swells when it cools from 120 to 50 K, and real ice shrinks. With no " +
      `faces it reads ${ice[0]} g/cm³ at 120 K and ${ice[1]} at 50 K, where real ice has ${iceReal[0]} and ` +
      `${iceReal[1]}. The walk is not sound at 50 K: the ice's whole energy rises on cooling there, and no body's ` +
      "does.",
    when: `${WALK} Ice is walked in slabs of 1,200 waters and of 600, at two sides of its box and at three in the ` +
      "thin slab at 50 K, two walks each. It is read where nothing pushes, on the lines through the sides, and no " +
      "faces is twice the thick slab's number less the thin one's. An error is the scatter of two walks at one " +
      "side, carried through the lines. The module forms a molecule's widths from the pushes on it, and only down " +
      `to ${forms} K. So at 50 K the widths are given: all molecules have the same four, those that the springs of ` +
      `this ice at 120 K give at 50 K. The whole energy is ${energy} kJ/mol a molecule at 120 K and ${energyCold} ` +
      `at 50 K. So the walk at 50 K errs by ${errs} kJ/mol more than the one at 120 K, at the least. With given ` +
      `widths at both temperatures slabs of 600 lose ${given} g/cm³, so the giving does not make the swelling. How ` +
      `much of it is the walk's error is not read, for no ring of copies is walked under ${noRingIce} K. The ice ` +
      `is ${iceOff}% too light at 120 K, as at 240 K, where it is ${iceOff240}%, and ${iceOff50}% at 50 K. Real ` +
      `ice is of the equation of Feistel and Wagner, 2006. ${LOGS}`,
    grounds: [...run("ice", "the walks one by one, line by line"), ...law(),
      ...logs("the walks' logs", walks(ICE, "120 K", "50 K")),
      own("mentions", "walked.ice", "the same law's ice from 200 to 260 K")],
    wrong_if: "A walk of this law at 50 K whose module forms the widths there, or a ring of copies there, reads " +
      "the ice at or over its density at 120 K.",
    numbers: [[120, 0, iceOff, energy], [50, 1, iceOff50, energyCold]].flatMap(([k, i, off, e]) => [
      ...both(`the ice at ${k} K, no faces`, ice[i], "g/cm³"), one(`real ice at ${k} K`, iceReal[i], "g/cm³"),
      ...both(`too light at ${k} K`, off, "%"), ...both(`the whole energy at ${k} K, no faces`, e, "kJ/mol")]).concat(
      both("lost from 120 to 50 K", loses, "g/cm³"), one("real ice's gain", gains, "g/cm³"),
      both("lost by slabs of 600 with given widths", given, "g/cm³"),
      both("the walk's error at 50 K past that at 120 K, at the least", errs, "kJ/mol")),
    native: native("ice from 120 to 50 K"),
    use: { f12: ["limit", "What the cube's own ice does in the deep cold, and that the walk it stands on is not " +
      "sound at 50 K."] } });

  // ---- the critical point
  const PLACE = "| | temperature | push | density |", critical = row(PLACE, "the law's critical point");
  const criticalReal = row(PLACE, "real water's"), over = get(`The three are ${N}, ${N} and ${N} errors over\\.`);
  const [firsts, seconds, joint] = get(`The first walks alone put the place at ${PM} K and the second at ${PM} K, ` +
    `${N} joint errors apart\\.`);
  const four = get(`The four hot slabs without the sheet's two put it at ${PM} K, ${PM} MPa and ${PM} g/cm³\\.`);
  const omits = get(`With any one temperature left out it stands from ${N} to ${N} K\\.`);
  const sheet = get(`The sheet's function has ${PM} K, ${PM} MPa and ${PM} g/cm³,`);
  const [power] = get(`falls as the power ${N} of the distance to it, as in every fluid\\.`);
  const [picoseconds, first] = get(`A walk is read for ${N} ps\\. Its first ${N} are left out,`);
  const warmed = [...new Set(HOT.parts.map((p) => p.kelvin))].sort((a, b) => a - b), UNITS = ["K", "MPa", "g/cm³"];
  const [sheets, hots] = [warmed.slice(0, 2), warmed.slice(2)].map((v) => list(v.map(String)));
  get(`600 waters between two walls at ${hots} K, two walks each\\.`);
  get(`The sheet's own two slabs, at ${sheets} K, stand beside them`);
  statement("past.critical", { found, about: "the critical point of the kernel's water under its final law, by hot " +
    "slabs of its liquid beside its steam",
    says: `Hot slabs put the critical point of the kernel's final law at ${critical[0]}, ${critical[1]} and ` +
      `${critical[2]}. Real water's is at ${criticalReal[0]}, ${criticalReal[1]} and ${criticalReal[2]}. The law's ` +
      `stands over it in all three, by ${list(over)} errors.`,
    when: `${LAW} or a walk. Slabs of 600 waters stand between two walls at ${hots} K, two walks each of ` +
      `${picoseconds} ps with the first ${first} left out, and two slabs of the cube's sheet, at ${sheets} K, ` +
      "stand beside them. A part of a walk whose liquid stands in two bodies is left out. The liquid's density and " +
      `the steam's part by the power ${power} of the distance to the place, as in every fluid. The place's density ` +
      "is on the line of the two densities' mean, and its push on the line of the push's logarithm by 1/T. The " +
      `errors are the lines' own, and the walks part by more: the first walks alone put it at ${firsts} K and the ` +
      `second at ${seconds} K, ${joint} joint errors apart. The four hot slabs without the sheet's two have ` +
      `${four[0]} K, ${four[1]} MPa and ${four[2]} g/cm³. With any one temperature left out it stands from ` +
      `${omits[0]} to ${omits[1]} K. The sheet's function has ${sheet[0]} K, ${sheet[1]} MPa and ${sheet[2]} ` +
      `g/cm³, with no reading near the place. Real water's numbers are of its reference equations. ${LOGS}`,
    grounds: [...run("critical", "the parts of the walks, each with its liquid, its steam and its push"), ...law(),
      ...logs("the reading of the slabs and its programs", HOT.sources),
      own("mentions", "kept.critical", "the place by the sheet's function")],
    wrong_if: "Longer slabs of this law at these temperatures, or slabs nearer the place, put one of the three " +
      "numbers off by three of its errors.",
    numbers: ["temperature", "push", "density"].flatMap((what, k) => {
      const cut = (x) => x.slice(0, -UNITS[k].length - 1);
      return [...both(`the critical ${what}`, cut(critical[k]), UNITS[k]),
        one(`real water's critical ${what}`, cut(criticalReal[k]), UNITS[k]),
        one(`the critical ${what} over real water's, in its errors`, over[k], "errors")];
    }).concat(both("the critical temperature by the first walks alone", firsts, "K"),
      both("the critical temperature by the second walks alone", seconds, "K")),
    native: native("the critical point"),
    use: { f12: ["test", "Where the cube's own water and its steam become one, beside real water's place, by slabs " +
      "walked near it."] } });

  // ---- a next form of the law, on trial
  const formed = (name) => row("| | the next form, on trial |", name).map((c) => c.replace(/ \(\d+ walks\)$/, ""));
  const LIQUIDS = [[260, 100], [280, 60], [300, 40]], ICES = [200, 240, 260];
  const next = LIQUIDS.map(([k, past]) => formed(`the liquid at ${k} K, a slab of 1,200, past ${past} ps`));
  const nextIce = ICES.map((k) => formed(`ice at ${k} K, a slab of 600`));
  const [numbers, solved] = get(`is a map of ${N} numbers, formed on solved triples\\. The next form has the \\d+ ` +
    `formed again on every triple that is solved, ${N} of the cold liquid among them\\.`);
  const dense = get(`It stays too dense in the liquid, by ${PM}% at 300 K, ${PM}% at 280 K and ${PM}% at 260 K\\.`);
  const [grows] = get(`still grows from 280 to 260 K, by ${PM} g/cm³, and it is walked no colder\\.`);
  const lighter = get(`Its ice is lighter than the final law's by ${N} to ${N}%\\.`);
  const [takes, foretold] = get(`The new numbers take ${PM}% off the liquid at 300 K\\. ` +
    `\`FINAL_WALKS_RESULTS\\.md\` has ${PM}% for the noise of the solved triples there`);
  const [home, nextBytes] = get("Its module is `(\\S+/law12\\.wasm)` on the branches that walk it, sha256 " +
    "([0-9a-f]{8})…");
  if (SLABS.trial.module !== home || !SLABS.trial.sha256.startsWith(nextBytes)) {
    throw new Error(`${whose} names another module of the next form than the evidence`);
  }
  const trialWalks = [...walks(SLABS, "the law on trial"), ...walks(ICE, "the law on trial")];
  statement("past.next", { found, about: "a next form of the kernel's law of water, on trial: the density of its " +
    "liquid and of its ice beside the final law's and real water's",
    says: "A next form of the kernel's law of water, on trial, mends part of the liquid's density and none of " +
      `ice's. Its liquid reads ${next[2][0]} g/cm³ at 300 K and ${next[0][0]} at 260 K, where the final law's ` +
      `reads ${next[2][1]} and ${next[0][1]} and real water has ${next[2][2]} and ${next[0][2]}. Its ice is ` +
      `lighter than the final law's by ${lighter[0]} to ${lighter[1]}%.`,
    when: "The form is on trial. It has no tier and no gate, and the water cube page does not run on it. The final " +
      `law's word for three near waters is a map of ${numbers} numbers, and this form has them formed again on ` +
      `every triple that is solved, ${solved} of the cold liquid among them. It was formed before the crowds of 17 ` +
      "waters were read, so nothing past three waters is new in it. No number of real water enters it or a walk. " +
      "The walks are the spread walk's, by coins at a step of 5 fs, in slabs of 1,200 waters for the liquid and of " +
      `600 for ice, and the two laws are read over the same stretch. At 280 K the liquid reads ${next[1][0]} g/cm³ ` +
      `beside the final law's ${next[1][1]} and real water's ${next[1][2]}. It stays too dense, by ${dense[0]}% at ` +
      `300 K, ${dense[1]}% at 280 K and ${dense[2]}% at 260 K, and it still grows denser from 280 to 260 K, by ` +
      `${grows} g/cm³. Its ice reads ${list(nextIce.map((c) => c[0]))} at ${list(ICES.map(String))} K beside the ` +
      `final law's ${list(nextIce.map((c) => c[1]))}, which with no faces is too light already. The new numbers ` +
      `take ${takes}% off the liquid at 300 K, where ${foretold}% was formed by hand for the noise of the solved ` +
      `triples. ${LOGS}`,
    grounds: [...run("slabs", "the walks of the liquid, line by line"),
      file("run", held("ice"), "the walks of ice, line by line"), ...logs("the walks' logs", trialWalks),
      ...logs("the form's module", [{ branch: SLABS.trial.by.branch, path: home,
        name: `${path.posix.basename(home)}, sha256 ${SLABS.trial.sha256}` }]),
      own("rests_on", "final.line", "the law that it is formed from"), own("rests_on", "spread.walk", "the walk"),
      own("mentions", "final.fresh", "the fresh triples that miss the final law's map")],
    wrong_if: "Further walks of this form read its liquid at 260 or at 280 K as dense as the final law's, or its " +
      "ice at 240 K denser, by three of these errors.",
    numbers: [...LIQUIDS.map(([k], i) => [`the liquid at ${k} K`, next[i]]),
      ...ICES.map((k, i) => [`ice at ${k} K, a slab of 600`, nextIce[i]])].flatMap(([name, c]) => [
      ...both(`${name}, the next form`, c[0], "g/cm³"), ...both(`${name}, the final law`, c[1], "g/cm³"),
      one(`${name}, real`, c[2], "g/cm³")]),
    native: native("a next form, on trial"),
    use: { f12: ["background", "What the triples solved since the final law do to the cube's water, before the " +
      "sets of more than three waters have a form."] } });

  // ---- what the misses are made of, by hand
  const PARTS = "| | the liquid at 300 K | ice at 240 K |", share = (name) => row(PARTS, name);
  const named = lines.slice(lines.indexOf(PARTS) + 2).map((l) => l.split("|")[1]?.trim());
  const parts = named.slice(0, named.indexOf("all of them")), [sum, miss, rest] = ["all of them",
    "the final law beside real water", "what they leave"].map(share), of = (k) => list(parts.map((p) => share(p)[k]));
  if (parts.length < 2 || !parts.includes("the walk's own error")) throw new Error(`${whose} has no table of parts`);
  const remainders = path.join(HERE, "evidence", "final_remainders_read.json");
  const size = (p) => Math.abs(parseFloat(plainly(share(p)[0])));
  if (parts.some((p) => size(p) > size(parts[0])) || share(parts[0])[0] !== `−${thins.replace("%", "")}`) {
    throw new Error(`${whose} has a larger part of the liquid's miss than the sets of more than three waters`);
  }
  statement("past.parts", { found, about: "the parts that the kernel's final law leaves out, laid side by side by " +
    "hand, beside the misses of its liquid at 300 K and of its ice at 240 K",
    says: "By hand, the parts read so far of what the kernel's final law leaves out add up to its liquid's miss at " +
      `300 K, and to none of its ice's. Together they change the liquid's density by ${sum[0]}%, where it stands ` +
      `${bare(miss[0])}% over real water's. They change that of ice at 240 K by ${sum[1]}%, where it stands ` +
      `${minus(miss[1])}% under real ice's already, and ${minus(rest[1])}% is left there.`,
    when: `The ${word(parts.length)} parts are each read beside the final law, and no walk holds them all. They ` +
      `are ${parts.slice(0, -1).join("; ")}; and ${parts.at(-1)}. On the liquid they read ${of(0)}%, and on ice ` +
      `${of(1)}%, where + is denser. All but the walk's are on trial. A part with no error has none known, and ` +
      `none is counted in the sum's. What they leave of the liquid's miss is ${rest[0]}%. A sum is formed before ` +
      "it is rounded. What makes ice too light is not among the parts. No sum is formed for the cold liquid, where " +
      "the miss is twice as large.",
    grounds: [...run("given", "the numbers that the tree already holds, each with its file"),
      file("run", remainders, `${word(read(remainders).rows.length)} of the parts, by size, on trial`),
      own("rests_on", "past.crowds", "the sets of more than three waters"),
      own("rests_on", "past.walk", "the walk's own error"),
      own("rests_on", "walked.liquid", "the liquid's miss"), own("rests_on", "walked.ice", "the ice's miss")],
    wrong_if: "A walk of a law that holds these parts reads its liquid at 300 K, or its ice at 240 K, off the sums " +
      "here by three of their errors.",
    numbers: [[WARM, 0], [FROZEN, 1]].flatMap(([p, k]) => [
      ...parts.flatMap((name) => both(`${name}, ${p}`, share(name)[k], "%")),
      ...both(`all of them, ${p}`, sum[k], "%"), ...both(`the final law beside real water, ${p}`, miss[k], "%"),
      ...both(`what they leave, ${p}`, rest[k], "%")]),
    native: { id: "PAST_THREE_RESULTS.md, what the misses are made of", label: "by hand" },
    use: { f12: ["limit", "What the next law of the cube's water has to hold for its liquid, and how much of its " +
      "ice's miss has no known cause."] } });

  // ---- what is owed
  const tried = (name) => row("| the form | 17 waters, 300 K |", name)[0], [crowding] = get("At the solves' own " +
    `strength the same crowds ask for ${PM}, which is none\\.`);
  statement("past.owed", { found, kind: "question", about: "the kernel's law of water with the sets of more than " +
    "three waters in it",
    says: "How dense are the kernel's liquid and its ice when its law holds the sets of more than three waters as " +
      "the solves of whole crowds have them?",
    when: "No form tried on the crowds of 17 holds the difference. Beside the mean field at 300 K the law's two " +
      `rounds of the field's answer leave a slope of ${tried("the law's two rounds")} ${unit}. The rounds taken to ` +
      `their end leave ${tried("the rounds to their end")}, and a bending shared by a water's three atoms ` +
      `${tried("three atoms bend, to the end")}. At the solves' own strength the crowds ask for ${bare(crowding)} ` +
      "kJ/mol of a term for the crowding of three contacts, which is none. By hand these sets make the liquid " +
      `${thins} lighter at 300 K, and ice ${thinsIce} lighter still. What makes ice too light is not among the ` +
      `parts read. ${left} of the ${whole} crowds are not solved, and ${more} alone are solved to second order. No ` +
      "solver of the kernel takes four waters, so the solves are on trial.",
    grounds: [own("rests_on", "past.crowds", "the solves beside the law"),
      own("rests_on", "past.parts", "what the misses are made of"), file("run", res, "the forms tried"),
      own("mentions", "third.fourth_owed", "four waters solved in the kernel")],
    wrong_if: "A record holds the liquid and the ice of a law that has a form for these sets in it.",
    decided_by: "The rest of the crowds solved, a form for the sets of more than three waters formed on them and " +
      "gated as a tier of the kernel, and walks of the liquid and of ice under that law beside real water's.",
    native: { id: "PAST_THREE_RESULTS.md, what is not done", label: "a form for the larger sets" },
    use: { f12: ["limit", "Until it is answered the law of the cube's water lacks the largest part known of its " +
      "liquid's miss, and the cause of its ice's."] } });

  const tie = (from, relation, to, because) => link(from, relation, to, because, "past");
  tie("past.densest", "corrects", "walked.misses", "That record finds no densest place down to 260 K. Walks at 250 " +
    `and 240 K, and curves through nine temperatures, put one near ${middle} K. The walks alone still do not show ` +
    "the fall on the cold side, and that record's other misses stand.");
  tie("past.walk", "qualifies", "walked.liquid", "That record takes the walk's own error from another water. On " +
    `this law's own a ring of eight copies stands ${denser}% over the spread walk at 300 K, and ${carried}% ` +
    "carried to endless copies. So no part of the miss there is laid to the walk.");
  tie("past.walk", "qualifies", "kept.water", "That record says that the walk's own error is read on another water " +
    `alone. On this law's own the walk holds the liquid at 300 K too weakly, by ${liquid[3]} kJ/mol a molecule, ` +
    "and a heat of boiling stands low by as much.");
  tie("past.heats", "supports", "walked.heats", "Slabs with every loose water laid back give the same heats of " +
    "leaving and the same heat capacity within their errors.");
  tie("past.critical", "qualifies", "kept.critical", "That record's place is the sheet's function's own, with " +
    `hardly a reading near it. Slabs from ${hots.split(",")[0]} to ${warmed.at(-1)} K put the temperature inside ` +
    `its error, the push at ${critical[1]} where the function has ${sheet[1].split(" ± ")[0]}, and the density at ` +
    `${critical[2]} where it has ${sheet[2].split(" ± ")[0]}.`);
  tie("walked.ice", "led_to", "past.ice", "The law's ice is walked there from 200 to 260 K, and here at 120 and 50 " +
    "K.");
  tie("walked.misses", "led_to", "past.next", "The largest part read there of what the law leaves out is the noise " +
    "of the triples that its map is formed on, and the next form has that map formed again on every triple that is " +
    "solved.");
  tie("final.line", "led_to", "past.crowds", "Past three waters that law has the field's answer alone, and whole " +
    "crowds read what that answer leaves out.");
  tie("third.fourth_owed", "led_to", "past.crowds", "What four waters hold together is asked there of the kernel's " +
    "own solves. Here a program outside the kernel solves whole crowds, on trial, and that question stays open.");
  tie("counted.ring_owed", "led_to", "past.walk", "That question asks for eight joined copies of law 7's water. " +
    "Here eight copies walk the final law's, in the liquid at 300 K and in ice at 240 K.");
  tie("past.parts", "led_to", "past.owed", "The largest of the liquid's parts has no form, and the cause of ice's " +
    "miss is not among the parts.");
}

// ---- the water cube page's two waters: real water and the kernel's own, as a visitor meets them. No module of its own: the page runs
// kernel_s5h.wasm and walks the own water's molecules on kernel_s5g.wasm, each held to its referee in its own tier. The numbers are read here from
// the page's files and from the logs of its runs, and PAGE_RESULTS.md's are held to them.
async function pageNow(res) {
  const found = since(res, TODAY), whose = TIER.page.results, all = fs.readFileSync(res, "utf8"), from = all.indexOf("\n## The page now: two waters\n"), to = all.indexOf("\n## ", from + 5);
  if (from < 0 || to < 0) throw new Error(`${whose} has no section on the page now`);
  const lines = all.slice(from, to).split("\n"), text = all.slice(from, to).replace(/\s+/g, " ");
  const site = (f) => path.join(ROOT, "docs/water-cube", f), runs = (f) => kernel(`water_runs/page/${f}`), sheetOf = (f) => kernel(`water_runs/sheet/final/${f}`), log = (f) => fs.readFileSync(runs(`shots/${f}`), "utf8").split("\n");
  const same = (what, a, b) => { if (String(a) !== String(b)) throw new Error(`${what}: ${whose} tells ${a}, and the files ${b}`); };
  const digits = (x, d) => Number(x.toFixed(d)), minus = (x) => String(x).replace("-", "−"), pull = (f) => import(pathToFileURL(f).href);

  // the page's copies beside the tree's own files, by their digests
  const COPIES = [["kernel_s5h.wasm", kernel("kernel_s5h.wasm")], ["kernel_s5g.wasm", kernel("kernel_s5g.wasm")], ["kernel_s5t.wasm", kernel("kernel_s5t.wasm")], ["kernel_s5f.wasm", kernel("kernel_s5f.wasm")],
    ["sheet5.bin", kernel("sheet5.bin")], ["sheet5v.bin", sheetOf("out/sheet5v.bin")], ["own-law.bin", sheetOf("law.bin")]];
  const copies = COPIES.map(([f, home]) => { const [a, b] = [sha(site(f)), sha(home)]; if (a !== b) throw new Error(`docs/water-cube/${f} is not ${path.relative(ROOT, home)}`); return { file: f, of: path.relative(ROOT, home), bytes: fs.statSync(home).size, sha256: a }; });

  // the two columns: the numbers that the page's program read from the two sheets, and the table that is printed of them
  const { real, own: mine } = (await pull(site("waters.js"))).default, R = real.side, O = mine.side, ATM = 101325, built = read(kernel("live5h/own/sheet5v.json")).numbers;
  const CALLED = ["the ice where it melts", "the liquid at 300 K", "ice melts at", "the liquid boils at", "water and steam are one above", "and above a push of", "heat that boils 1 kg away", "heat that warms 1 kg by 1 K", "the swelling at 300 K"];
  const ROWS = [["Ice weighs, where it melts", R.ice, O.ice, "kg/m³", 0, true], ["Water weighs, at 300 K", R.liquid, O.liquid, "kg/m³", 0, true], ["Ice melts at", R.melt, O.melt, "K", 0], ["Water boils at", R.boil, O.boil, "K", 0],
    ["Water and steam are one above", real.crit[0], mine.crit[0], "K", 0], ["and above", real.crit[1] / ATM, mine.crit[1] / ATM, "atm", 0, true], ["Heat that boils 1 kg away", R.away / 1e3, O.away / 1e3, "kJ", 0, true], ["Heat that warms 1 kg by 1 K", R.warm / 1e3, O.warm / 1e3, "kJ", 2, true],
    ["Swells, for 1 K of warming at 300 K", R.swell, O.swell, "in 10,000", 1, true]];
  const table = ROWS.map(([name, r, o, unit, d, part]) => {
    const show = (x) => x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }), off = part ? digits(100 * ((o / r) - 1), 1) : Number(o.toFixed(d)) - Number(r.toFixed(d)), sign = off < 0 ? "−" : "+";
    const row = `| ${name} | ${show(r)} ${unit} | ${show(o)} ${unit} | ${sign}${part ? Math.abs(off).toFixed(1) : Math.abs(off)}${part ? "%" : " K"} |`;
    if (!lines.includes(row)) throw new Error(`${whose} has no row ${row}`);
    return { name, unit, real: digits(r, d + 3), own: digits(o, d + 3), printed: [show(r), show(o)], off, off_in: part ? "%" : "K, of the printed numbers", percent: digits(100 * ((o / r) - 1), 2) };
  }), row = (name) => table.find((t) => t.name === name), swell = row("Swells, for 1 K of warming at 300 K"), next = table.filter((t) => t !== swell).map((t) => Math.abs(t.percent)).sort((a, b) => b - a)[0];
  // the builder's own numbers of the same sheet, for what the page's program reads of it
  const beside = [["the boiling at 1 atm, K", O.boil, built["the liquid boils at 1 atm"].value], ["the melting at 1 atm, K", O.melt, built["ice melts at 1 atm"].value], ["the weight at 300 K, kg/m³", O.liquid, 1e3 * built["liquid at 300 K and 1 atm: density"].value],
    ["the swelling at 300 K, 1 in 10,000 a K", O.swell, 1e4 * built["liquid at 300 K and 1 atm: expansion"].value]].map(([name, page, builder]) => ({ name, page: digits(page, 4), builder: digits(builder, 4) }));

  // the states of the zoom's molecules under the kernel, one a line
  const STATE = /^ok +(.+?): (\d+) molecules, .*?; heat ([\d.]+) K of ([\d.]+); weight ([\d.]+) kg\/m3 of ([\d.]+) \((-?[\d.]+)%.*?; energy with the bath off drifts (-?[\d.]+) J\/mol a molecule in ([\d.]+) ps and swings ([\d.]+), of ([\d.]+)/;
  const walked = fs.readFileSync(runs("own_runs.txt"), "utf8").split("\n").filter((l) => l.startsWith("ok ")).map((l) => { const m = STATE.exec(l); if (!m) throw new Error(`own_runs.txt has another line: ${l.slice(0, 80)}`);
    const [heat, of, weight, cell, told, drift, , swing] = m.slice(3).map(Number), off = 100 * ((weight / cell) - 1); if (Math.abs(off - told) > 0.06) throw new Error(`own_runs.txt tells ${told}% at ${m[1]}, and its weights ${off}%`);
    return { state: m[1], molecules: Number(m[2]), kelvin: of, heat_off_percent: digits(100 * ((heat / of) - 1), 2), kg_m3: weight, of_kg_m3: cell, weight_off_percent: told, drift_j_mol: drift, swing_j_mol: swing }; });
  const [law] = pick(fs.readFileSync(runs("own_runs.txt"), "utf8"), /under the kernel's law 0x([0-9a-f]{16}), a step of 5 femtoseconds/, "own_runs.txt"), [states] = pick(text, /(\d+) states were walked before the page showed any \(`water_runs\/page\/own_runs\.txt`\), and all held/, whose);
  same("the zoom's states", states, walked.length); same("the law of the zoom", pick(text, /its record's digest ([0-9a-f]{16})/, whose)[0], law);
  const ends = (v) => [Math.min(...v), Math.max(...v)], weights = (test) => ends(walked.filter(test).map((s) => s.weight_off_percent)), kind = (w) => (s) => s.state.startsWith(w);
  const iceOff = weights(kind("ice")), cold = weights((s) => kind("water")(s) && s.kelvin <= 450), hot = weights((s) => kind("water")(s) && s.kelvin > 450), heatOff = Math.ceil(10 * Math.max(...walked.map((s) => Math.abs(s.heat_off_percent)))) / 10;
  const [low, high, a0, a1] = pick(text, /the liquid from (\d+) to (\d+) K is ([\d.]+) to ([\d.]+)% heavier than its sheet/, whose), beside300 = weights((s) => kind("water")(s) && s.kelvin >= Number(low) && s.kelvin <= Number(high) && !s.state.includes("pressed"));
  same("the liquid's weight over the sheet's", `${a0} ${a1}`, beside300.join(" ")); const [thin] = pick(text, /The box holds steam from ([\d.]+) kg\/m³ up/, whose); same("the thinnest steam", thin, Math.min(...walked.filter(kind("steam")).map((s) => s.kg_m3)));
  const modelled = fs.readFileSync(runs("model_steam.txt"), "utf8").split("\n").filter((l) => l.startsWith("ok ")).length, [atOne] = pick(text, /The own water's steam at 1 atm weighs about ([\d.]+) kg\/m³/, whose);

  // the air's law by the page's own function, read again: its places and its second virial coefficients
  const airLaw = (await pull(site("air-law.js"))).default, sent = read(kernel("water_runs/air/air_laws.json")), air = await pull(runs("air.mjs"));
  for (const k of ["half", "damping", "pairs", "tests", "virials"]) if (JSON.stringify(airLaw[k]) !== JSON.stringify(sent[k])) throw new Error(`the page's air law is not air_laws.json in ${k}`);
  const pairs = Object.keys(airLaw.pairs), places = air.places(airLaw), virials = pairs.map((k) => { const v = airLaw.virials[k], got = air.virial(airLaw, k, v.kelvin); return { pair: k, kelvin: v.kelvin, page_cm3_mol: got.map((x) => digits(x, 4)), sent_cm3_mol: v.classical.map((x) => digits(x, 4)) }; });
  const apart = Math.max(...virials.flatMap((v) => v.page_cm3_mol.map((x, i) => Math.abs(x - v.sent_cm3_mol[i])))), airStates = fs.readFileSync(runs("air_runs.txt"), "utf8").split("\n").filter((l) => l.startsWith("ok ")).length;
  const [placesTold, within, virialTold, barTold] = pick(text, /The page's function gives the (\d+) places that came with the law within (\S+) kJ\/mol, and each of the six pairs' second virial coefficients, classical, within ([\d.]+) cm³\/mol of the number sent at 273\.15, 300 and 373\.15 K \(bar ([\d.]+)\)/, whose);
  same("the places of the air's law", placesTold, airLaw.tests.length); if (places.off > Number(within) || apart > Number(virialTold) + 5e-4) throw new Error(`${whose} tells ${within} and ${virialTold} of the air's law, and it reads ${places.off} and ${apart}`);
  const [tenAir, a208, a640, thinAir, thickAir] = pick(text, /(\w+) states, from (\d+) to (\d+) K and ([\d.]+) to (\d+) atm, were run and stayed a gas/, whose); same("the air's states", tenAir.toLowerCase(), word(airStates));

  // the checks and their planted faults: the lists of the programs beside the logs of their runs
  const faults = (f) => [...fs.readFileSync(f, "utf8").matchAll(/^ {2}\[(['"])/gm)].length, two = kernel("live5h/plants.mjs"), older = path.join(OBSERVATORY, "cube_port/pages_wip/docs/water-cube-engine/t_smoke_plants.mjs"), caught = (l, re) => l.filter((x) => re.test(x)).length;
  const halves = ["plants.txt", "plants_w7.txt"].map((f) => pick(log(f).join("\n"), /(\d+) of (\d+) planted faults caught/, f).map(Number)), olderCaught = caught(log("cube_port_plants.txt"), /^ok .*: the check fails on its line/), olderMissed = caught(log("cube_port_plants.txt"), /^FAIL/);
  const inTwo = faults(two), inOlder = faults(older), [toldTwo] = pick(text, /`node engine\/kernel\/live5h\/plants\.mjs` \| (\d+) planted faults, all caught/, whose);
  same("the faults in the two waters", toldTwo, inTwo); same("their halves", inTwo, halves[0][1] + halves[1][1]); same("the older faults caught", inOlder, olderCaught); if (olderMissed || halves.some(([x, y]) => x !== y)) throw new Error("a planted fault is not caught");
  // the older faults have two logs: all of them on an older page, whose script asks for fewer elements than the page's does now, and those run on the page as it stands
  const asked = (f) => Number(pick(log(f).join("\n"), /every element the page's script asks for is in the page \((\d+)/, f)[0]), onThis = "cube_port_plants_second_sheet.txt", askedNow = new Set([...fs.readFileSync(site("index.html"), "utf8").matchAll(/\$\("([^"]+)"\)/g)].map((m) => m[1])).size;
  if (asked("cube_port_plants.txt") >= askedNow || asked(onThis) !== askedNow) throw new Error("one of the two logs of the older faults is of another page than page.plants tells");
  const older_ = [...fs.readFileSync(older, "utf8").matchAll(/^ {2}\[(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/gm)].map((m) => (m[1] ?? m[2]).replace(/\\(.)/g, "$1")), ranNow = log(onThis).map((l) => /^ok +(.*): the check fails on its line/.exec(l)?.[1]).filter(Boolean);
  if (older_.length !== inOlder || new Set(ranNow).size !== ranNow.length || ranNow.some((n) => !older_.includes(n)) || caught(log(onThis), /^FAIL/)) throw new Error(`${onThis} is not a log of the older faults, each caught once`);
  const [toldAll, toldNow] = pick(text, /`t_smoke_plants\.mjs`[^|]*\| (\d+) planted faults, all caught on the page with law 7's sheet \(`[^`]*cube_port_plants\.txt`\); (\d+) of them run on the page as it stands, all \2 caught/, whose); same("the older faults", toldAll, inOlder); same("the older faults on the page as it stands", toldNow, ranNow.length);
  const smoke = log("smoke.txt").filter((l) => /^(ok|FAIL) /.test(l)), [lineCount] = pick(text, /`smoke-waters\.mjs` in it \| (\d+) lines, all hold/, whose); same("the check's lines", lineCount, smoke.filter((l) => l.startsWith("ok ")).length); same("the check's lines", lineCount, smoke.length);
  const seen = evidence("page_read.json", { how: "this maker's own reading of the page: its copies beside the tree's files, the two columns that its program read from the two sheets beside the builder's numbers, the log of the zoom's states, the air's law by the page's own function, and the lists of the planted faults beside their logs",
    copies, table, beside_the_builder: beside, slider_ends_at_K: mine.thi, one_fluid_above_K: digits(mine.crit[0], 1), law, states: walked, thin_steam_states_of_the_model: modelled, air: { places: airLaw.tests.length, places_within_kj_mol: Number(places.off.toExponential(1)), virials, states: airStates }, faults: { two_waters: inTwo, older: inOlder, older_run_on_the_page_as_it_stands: ranNow }, lines_of_the_check: smoke.length });

  const record5 = file("run", res, "the record of the page as it stands"), mineRead = file("run", seen, "this maker's own reading of the page's files and logs"), wasmH = file("run", site("kernel_s5h.wasm"), "the page's copy of the flow's module"), wasmG = file("run", site("kernel_s5g.wasm"), "the page's copy of the module that walks molecules");
  const numbers = file("run", site("waters.js"), "the numbers that the page's program read from the two sheets"), bothSheets = [file("run", site("sheet5.bin"), "real water's table"), file("run", site("sheet5v.bin"), "the own water's table, from the kernel's walks")];
  statement("page.plants", { found, what: "instrument", about: "the planted faults of the water cube page's checks",
    says: `The checks of the water cube page catch ${inTwo} of the ${inTwo} faults planted in its two waters. Of the ${inOlder} older faults, planted in the page, its picture, its zoom, its published models and its engine on single ticks, ${ranNow.length} were run on the page as it stands, and all ${ranNow.length} are caught.`,
    when: `${halves[0][1]} of the ${inTwo} stand in the two waters' numbers, words, scenes, module and engine, and ${halves[1][1]} in the own water's molecules and the air's law. Each is laid into a copy of the page. One of the ${inTwo} is caught when a line of the check is red, and one of the ${inOlder} when the line that it belongs to is red. ` +
      `All ${inOlder} were run on the page when its own water stood on the seventh law's sheet, and all ${inOlder} were caught. ${ranNow.length < inOlder ? `${inOlder - ranNow.length} of them have no run on record on the page as it stands. ` : ""}The count speaks of the listed faults and of no other. No fault is planted in the check that runs in a browser.`,
    grounds: [record5, file("run", two, `the ${inTwo} faults`), file("run", older, `the ${inOlder} faults`), ...["plants.txt", "plants_w7.txt"].map((f) => file("run", runs(`shots/${f}`), "the log of a run")), file("run", runs(`shots/${onThis}`), "the log of the older faults run on the page as it stands"), file("run", runs("shots/cube_port_plants.txt"), `the log of all ${inOlder}, on the page with the seventh law's sheet`), file("run", site("smoke.mjs"), "the check"), mineRead],
    wrong_if: "engine/kernel/live5h/plants.mjs or t_smoke_plants.mjs, run again, leaves one of the caught faults green.",
    numbers: [num("faults caught in the two waters", inTwo, "faults", inTwo), num("older faults caught on the page as it stands, of those run", ranNow.length, "faults", ranNow.length), num("older faults caught on the page with the seventh law's sheet", inOlder, "faults", inOlder)], native: { id: "live5h/plants.mjs and t_smoke_plants.mjs" },
    use: { f8: ["test", "F8 asks for planted faults behind each equality, and these are the page's."] } });

  const control = own("control", "page.plants", "the checks of the page and their planted faults"), [kelvinOff, weightOff] = pick(text, /ends within ([\d.]+) K and ([\d.]+) kg\/m³ of the engine on single ticks, root mean square over the cells/, whose);
  statement("page.two_waters", { found, what: "instrument", about: "the water cube page, docs/water-cube/, on the kernel's flow module",
    says: "The water cube page moves two waters side by side, real water and the kernel's own, on one module of the kernel: kernel_s5h.wasm, byte for byte. Real water stands on its published table, and the own water on the sheet that the kernel's walks gave under the final law, both the tree's own files byte for byte.",
    when: `The page's copies of the module and of both tables are compared with the tree's files by their digests. The page's engine moves the cells by their own beats, and it is not held to the referee's pins itself. Over 30 s of real water under a cold top, at 9 cells a side, it ends within ${kelvinOff} K and ${weightOff} kg/m³ of the engine on single ticks, root mean square over the cells, and that engine gives the pins. ` +
      `The check of the page reads ${lineCount} lines, and all hold. The flow is a declared model. The page shows the own water nowhere as one fluid: its slider ends at ${mine.thi} K, and its liquid and its steam part up to ${Math.round(mine.crit[0])} K.`,
    grounds: [record5, wasmH, ...bothSheets, file("run", site("beat-engine.js"), "the page's engine"), file("run", runs("shots/smoke.txt"), "the log of the check"), mineRead, control, own("rests_on", "cells.bits", "the module held to its referee by bits"), own("rests_on", "kept.water", "the sheet of the kernel's own water")],
    wrong_if: "One of these files of the page parts from the tree's by a byte, or docs/water-cube/smoke.mjs, run again on them, reads a red line.",
    numbers: [num("lines of the check that hold", lineCount, "lines", lineCount), num("the engine on beats off the engine on ticks, heat", kelvinOff, "K"), num("the engine on beats off the engine on ticks, weight", weightOff, "kg/m³"), num("the own water's slider ends at", mine.thi, "K"), num("the own water is one fluid above", Math.round(mine.crit[0]), "K")],
    native: { id: "PAGE_RESULTS.md, The page now", label: "two waters" }, use: { f12: ["premise", "The milestone's cube is run here on the kernel's own water, beside real water, for a visitor to see."] } });

  const [good, firstSheet, thisSheet] = pick(text, /Its weight at 300 K is good to about (\d+) kg\/m³: the first sheet of the same law gave ([\d,]*\d) and this one ([\d,]*\d)/, whose), [eMelt, eBoil, eCrit, eAtm] = pick(text, /melting (\d+) K, boiling ([\d.]+) K, the one fluid (\d+) K and (\d+) atm/, whose), cell = (name) => row(name).printed;
  statement("page.table", { found, about: "nine numbers of the kernel's own water at one atmosphere as the water cube page prints them beside real water's",
    says: `The water cube page prints nine numbers of the kernel's own water beside real water's. At one atmosphere its ice melts at ${cell("Ice melts at")[1]} K against ${cell("Ice melts at")[0]}, its liquid boils at ${cell("Water boils at")[1]} K against ${cell("Water boils at")[0]}, and near 300 K the liquid swells by ${swell.printed[1]} parts in 10,000 a kelvin against ${swell.printed[0]}, ${swell.off}% too much.`,
    when: `Both columns are read by the kernel from the page's two tables, real water's published one and the one that the spread walk gave under the final law. No other row is off by more than ${digits(next, 1)}%. The swelling is read from 295 to 305 K. ` +
      `The liquid's weight at 300 K, ${cell("Water weighs, at 300 K")[1]} kg/m³ against ${cell("Water weighs, at 300 K")[0]}, is good to about ${good} kg/m³, for two sheets of the same law gave ${firstSheet} and ${thisSheet}. The errors of the other rows are the builder's: ${eMelt} K for the melting, ${eBoil} K for the boiling, and ${eCrit} K and ${eAtm} atm for the point above which water and steam are one. ` +
      "Neither table holds surface tension, and the page prints none.",
    grounds: [record5, numbers, ...bothSheets, file("run", kernel("live5h/waters.mjs"), "the program that reads the sheets and writes the numbers"), mineRead, control, own("rests_on", "kept.water", "the sheet of the kernel's own water"), own("rests_on", "kept.critical", "the point above which it is one fluid"), own("rests_on", "kept.melting", "where its ice melts")],
    wrong_if: "engine/kernel/live5h/waters.mjs, run again on the two sheets, writes another of these numbers.",
    numbers: table.flatMap((t, i) => ["the kernel's own water", "real water"].map((who, k) => num(`${CALLED[i]}: ${who}`, t.printed[1 - k].replace(/,/g, ""), t.unit === "in 10,000" ? "parts in 10,000 a kelvin" : t.unit))),
    native: { id: "PAGE_RESULTS.md, The page now", label: "the table" }, use: { f12: ["premise", "What the milestone's own water misses, as a visitor is told it. The swelling is the largest miss at one atmosphere."] } });

  statement("page.molecules", { found, about: "the molecules at the end of the water cube page's zoom under the kernel's own water",
    says: `At the end of the zoom into the kernel's own water the kernel moves the molecules. Its ice, its liquid and its steam of ${thin} kg/m³ and more are walked by kernel_s5g.wasm, byte for byte, under the law that the water's own table was walked with.`,
    when: `The law is the final law's record, ${law}. ${Math.min(...walked.map((s) => s.molecules))} to ${Math.max(...walked.map((s) => s.molecules))} rigid molecules walk at a step of 5 fs, each at its classical place. The table was walked spread, so from ${low} to ${high} K the liquid stands ${a0} to ${a1}% over the table's weight, and the page prints both weights. ` +
      `${states} states were walked before the page showed any, and all held. Their heat is the cell's within ${heatOff}%. Their weight is ${iceOff[0]} to ${iceOff[1]}% over the cell's in ice, and in the liquid ${minus(cold[0])} to ${cold[1]}% off it up to 450 K and ${hot[0]} to ${hot[1]}% above 450 K. The box is a few nanometres wide, and it is begun at the temperature of the clock's finest cell by the page's own rule. Nothing that the zoom shows is certified.`,
    grounds: [record5, wasmG, file("run", site("own-law.bin"), "the law's record"), file("run", runs("own_runs.mjs"), "the program of the states and its bars"), file("run", runs("own_runs.txt"), "the log of the states"), mineRead, control, own("rests_on", "spread.bits", "the module held to its referee by bits"), own("rests_on", "final.line", "the law")],
    wrong_if: "engine/kernel/water_runs/page/own_runs.mjs, run again on these files, finds a state that does not hold its heat, its weight or its energy.",
    numbers: [num("states that held", states, "states", states), num("heat off the cell's, at most", heatOff, "%"), num("weight over the cell's in ice, at most", iceOff[1], "%"), num("weight over the cell's in the liquid, at most", hot[1], "%"), num("the thinnest steam that the module's box holds", thin, "kg/m³")],
    native: { id: "own_runs.mjs", label: "the zoom's molecules" }, use: { f12: ["premise", "The zoom of the milestone's cube ends in the kernel's own walk under the law of the cube's table."] } });

  statement("page.models", { found, what: "instrument", about: "which molecules of the water cube page are a published model's and not the kernel's",
    says: `On the water cube page all of real water's molecules, the own water's steam under ${thin} kg/m³ and water among the air are published models. No module of the kernel moves them, and the page says so where it shows them.`,
    when: `Rigid water is TIP4P/2005, a published model of real water. The box of the kernel's module is at most 6.5 nm a side, and it holds steam from ${thin} kg/m³ up. The own water's steam at one atmosphere weighs about ${atOne} kg/m³, so what is seen there is real water's model at the own water's heat and weight. ${word(modelled).replace(/^./, (c) => c.toUpperCase())} states of such steam were run in the model, and each stayed a gas. The page's words on the model are read by its check, with planted faults.`,
    grounds: [record5, file("run", site("cube-atoms.js"), "the published models"), file("run", site("cube-molecules.js"), "which box is whose, and the page's words"), file("run", runs("model_steam.txt"), "the log of the thin steam"), mineRead, control],
    wrong_if: "One of these boxes is moved by a module of the kernel, or the page shows one with no word that it is a model.",
    numbers: [num("the thinnest steam that the module's box holds", thin, "kg/m³"), num("the own water's steam at one atmosphere, about", atOne, "kg/m³"), num("states of thin steam run in the model", modelled, "states", modelled)],
    native: { id: "PAGE_RESULTS.md, The page now", label: "published models" }, use: { f12: ["limit", "Where the page's molecules are not the kernel's: thin steam, real water, and water among the air."] } });

  statement("page.air", { found, what: "instrument", about: "the law by which nitrogen, oxygen and argon push each other on the water cube page",
    says: "Nitrogen, oxygen and argon push each other on the water cube page by a law that is solved from their electrons in an outside program, pyscf. The law is on trial, and no tier of the kernel solves it.",
    when: `The six pairs are solved by the kernel's method, second order with the step to CCSD(T). By the page's own function, read again here, the ${placesTold} places that came with the law come out within ${within} kJ/mol, and each pair's second virial coefficient within ${apart.toFixed(3)} cm³/mol of the number that came with it at 273.15, 300 and 373.15 K. ` +
      `So the page holds the law, and how near the law is to real air is not read here. ${tenAir} states of air from ${a208} to ${a640} K and ${thinAir} to ${thickAir} atm were run, and each stayed a gas. What water vapour does to air is not in the law. The page tells a visitor that the numbers are on trial and whose they are.`,
    grounds: [record5, file("run", kernel("water_runs/air/air_laws.json"), "the six pairs' sums as they came, with their places and virial coefficients"), file("run", site("air-law.js"), "the page's copy of them"), file("run", runs("air.mjs"), "the checks"), file("run", runs("air_runs.txt"), "the log of the air's states"), mineRead, control],
    wrong_if: "engine/kernel/water_runs/page/air.mjs, run again, reads a place or a coefficient past its bar, or a module of the kernel on record holds these six pairs.",
    numbers: [num("pairs", pairs.length, "pairs", pairs.length), num("places that came with the law", placesTold, "places"), num("the page's function off them, at most", plain(Number(within)), "kJ/mol"), num("a second virial coefficient off the one that came, at most", apart.toFixed(3), "cm³/mol"), num("states of air run", airStates, "states", airStates)],
    native: { id: "air.mjs", label: "the air's law" }, use: { f12: ["limit", "The page's air waits for a tier of the kernel that solves these pairs."] } });

  link("kept.water", "led_to", "page.table", "The sheet's numbers are what the page prints of the kernel's own water.", "page");
  link("cells.clock", "led_to", "page.two_waters", "The cells' own beats let two cubes run side by side on a visitor's machine.", "page");
  link("spread.walk", "led_to", "page.molecules", "The spread walk's module moves the molecules at the zoom's end, here at classical places.", "page");
  link("page.models", "qualifies", "page.molecules", "Steam too thin for the module's box is a published model's.", "page");
}

// ---- the page since: a fall no longer leaves the own water's table, and the picture follows the engine evenly. The group `page` speaks of the
// page at its own commit. The table has since been built past the run's sheet, so that group is left out on this tree and its older records stand.
async function shown() {
  const res = kernel(TIER.shown.results), whose = TIER.shown.results, found = since(res, TODAY), all = fs.readFileSync(res, "utf8"), from = all.indexOf("\n## The page now: two waters\n"), to = all.indexOf("\n## ", from + 5), text = all.slice(from, to).replace(/\s+/g, " ");
  const site = (f) => path.join(ROOT, "docs/water-cube", f), run_ = (f) => kernel(`water_runs/page/shots/${f}`), log = (f) => fs.readFileSync(run_(f), "utf8"), crate = (f) => path.join(ROOT, "engine/crates/holon-draw-fluid", f);
  const same = (what, a, b) => { if (String(a) !== String(b)) throw new Error(`${what}: ${whose} tells ${a}, and the files ${b}`); };

  // the table: the run's readings with one number changed, and the builder's numbers of both sheets
  const { own: mine } = (await import(pathToFileURL(site("waters.js")).href)).default, long = read(kernel("live5h/own/readings.json")), short = read(kernel("water_runs/sheet/final/out/readings.json")), ends = [short.region.pmax, long.region.pmax];
  if (JSON.stringify({ ...long, region: { ...long.region, pmax: ends[0] } }) !== JSON.stringify(short)) throw new Error("own/readings.json is not the run's readings with another end");
  const was = read(kernel("water_runs/sheet/final/out/sheet5v.json")).numbers, is = read(kernel("live5h/own/sheet5v.json")).numbers, names = Object.keys(is).filter((k) => is[k].value !== null), apart = Math.max(...names.map((k) => Math.abs((is[k].value / was[k].value) - 1)));
  if (!(apart < 1e-8)) throw new Error(`a number of the two sheets parts by ${apart}`);
  const walked = Math.round(mine.walked / 1e6); same("how far the walks read", pick(text, /The walks behind the table read up to (\d+) MPa/, whose)[0], walked);

  // the falls
  const falls = log("falls.txt"), FALL = (name) => pick(falls, new RegExp(`the check's fall, ${name} \\(to (\\d+) MPa\\), 1 g, 9 a side, 24 s: ([\\d.]+)% ice, the heaviest cell (\\d+) kg/m3, \\d+ MPa at most, (\\d+) reads`), "falls.txt").map(Number), kept = FALL("the page's table"), left_ = FALL("the run's sheet");
  const [span, ice, heavy, press, reads, crumbs, pressed] = pick(falls, /the hardest falls, the page's table, 3 g, 15 a side, (\d+) s: ([\d.]+)% ice, the heaviest cell (\d+) kg\/m3, (\d+) MPa at most \(at \d+ s\), (\d+) reads off the table \(\d+ traced\), (\d+) of them in cells that hold under 1 kg\/m3, the fullest [\d.]+, none of them pressed past (\d+) MPa/, "falls.txt").map(Number);
  same("the packed cell", pick(text, /a cell packed to ([\d,]+) kg\/m³ where ice weighs/, whose)[0], big(left_[2])); same("the cell that no longer packs", pick(text, /no cell passes ([\d,]+) kg\/m³ and no read leaves the table/, whose)[0], big(kept[2]));
  same("the hardest fall", pick(text, /thrown from wall to wall by the page's own controls, met (\d+) MPa/, whose)[0], press); same("the reads that find no state", pick(text, /Over (\d+) s of the hardest falls that was (\d+) reads, (\d+) of them in cells that held under 1 kg\/m³\. None of the cells was pressed past (\d+) MPa/, whose).join(" "), [span, reads, crumbs, pressed].join(" "));
  if (kept[1] !== 100 || kept[3] !== 0 || kept[0] !== ends[1] || left_[0] !== ends[0]) throw new Error("falls.txt is not of these two tables");

  // the picture: the page in a browser before and after, and the crate's own tests
  const even = log("even.txt"), EVEN = (name, pace) => pick(even, new RegExp(`${name}, ${pace}: times real, over each tenth of a second: least ([\\d.]+), .*?, most ([\\d.]+); one picture stands (\\d+) ms at most, and the next is ([\\d.]+) s`), "even.txt").map(Number), at5 = [EVEN("before", 5), EVEN("now", 5)], at20 = [EVEN("before", 20), EVEN("now", 20)];
  const about = fs.readFileSync(crate("README.md"), "utf8").replace(/\s+/g, " "), [off9, off15, off27] = pick(about, /places off, rms \| ([\d.]+), ([\d.]+), ([\d.]+) \|/, "holon-draw-fluid/README.md"), [offBefore, turnBefore] = pick(about, /stood ([\d.]+) places off \(rms\) and faced ([\d.]+)° off \(rms\)/, "holon-draw-fluid/README.md"), [turn15] = pick(about, /degrees off, rms \| [\d.]+, ([\d.]+), [\d.]+ \|/, "holon-draw-fluid/README.md"), [behind, behindSlow] = pick(about, /the picture behind the engine, at most \| ([\d.]+) s; ([\d.]+) s on a machine three times slower/, "holon-draw-fluid/README.md");
  const smoke = log("smoke.txt"), wires = smoke.split("\n").filter((l) => /^ok +W9/.test(l)).length, [digests] = pick(smoke, /W9b the page's module draws the (\d+) pictures of the crate's tests to their digests/, "smoke.txt"); if (/^FAIL/m.test(smoke)) throw new Error("smoke.txt has a red line");
  const [caught, of] = pick(text, /`node engine\/kernel\/live5h\/plants\.mjs` \| (\d+) planted faults, all caught/, whose).concat(null), halves = ["plants.txt", "plants_w7.txt"].map((f) => pick(log(f), /(\d+) of (\d+) planted faults caught/, f).map(Number)), inFile = [...fs.readFileSync(kernel("live5h/plants.mjs"), "utf8").matchAll(/^ {2}\[(['"])/gm)].length; void of;
  same("the planted faults", caught, inFile); same("their halves", inFile, halves[0][0] + halves[1][0]); if (halves.some(([x, y]) => x !== y)) throw new Error("a planted fault is not caught");
  const seen = evidence("shown_read.json", { how: "this maker's own reading of the page's files and logs: the two builds of the own water's table beside each other, the falls, the picture's pace in a browser before and after, and the planted faults", table: { file: "docs/water-cube/sheet5v.bin", sha256: sha(site("sheet5v.bin")), ends_at_MPa: ends[1], the_run_s_ends_at_MPa: ends[0], numbers_compared: names.length, farthest_apart: Number(apart.toExponential(1)), walks_read_to_MPa: walked },
    the_check_s_fall: { on_the_page_s_table: { ice_percent: kept[1], heaviest_kg_m3: kept[2], reads_off: kept[3] }, on_the_run_s_sheet: { ice_percent: left_[1], heaviest_kg_m3: left_[2], reads_off: left_[3] } }, the_hardest_falls: { seconds: span, ice_percent: ice, heaviest_kg_m3: heavy, at_most_MPa: press, reads_off: reads, of_them_in_cells_under_1_kg_m3: crumbs, and_in_cells_pressed_to_at_most_MPa: pressed },
    pace_shown: { at_5: { before: at5[0].slice(0, 2), now: at5[1].slice(0, 2) }, at_20: { before: at20[0].slice(0, 2), now: at20[1].slice(0, 2) } }, faults: inFile });
  const record5 = file("run", res, "the record of the page as it stands"), mineRead = file("run", seen, "this maker's own reading of the page's files and logs"), checkLog = file("run", run_("smoke.txt"), "the log of the page's check");

  statement("shown.plants", { found, what: "instrument", about: "the planted faults of the water cube page's two waters, its falls and its smooth picture",
    says: `The check of the water cube page's two waters catches ${caught} of the ${inFile} faults planted in them. The faults are laid in the waters' tables, in the module that draws the picture, in the page's engine and in the page.`,
    when: "Each fault is laid into a copy of the page, and it is caught when the line that is named with it reads red, or any line where none is named. The count speaks of the listed faults and of no other. No fault is planted in the check that runs in a browser.",
    grounds: [record5, file("run", kernel("live5h/plants.mjs"), "the faults"), file("run", run_("plants.txt"), "the log of a run"), file("run", run_("plants_w7.txt"), "the log of the molecules' faults"), file("run", site("smoke-waters.mjs"), "the check"), mineRead],
    wrong_if: "engine/kernel/live5h/plants.mjs, run again, leaves one of the caught faults green.", numbers: [num("faults caught", caught, "faults", inFile)], native: { id: "live5h/plants.mjs" }, use: { f8: ["test", "F8 asks for planted faults behind each check, and these are the page's."] } });
  const control = own("control", "shown.plants", "the check and its planted faults");

  statement("shown.falls", { found, about: "the kernel's own ice in the page's cube when it falls on a wall",
    says: `When the water cube page's cube is tilted, the kernel's own ice falls on a wall and stays ice. On the page's table, which ends at ${big(ends[1])} MPa, no cell packs past ${big(kept[2])} kg/m³. On the run's own sheet, which ends at ${ends[0]} MPa, a cell packs to ${big(left_[2])} kg/m³ in the same fall.`,
    when: `The ice stands at 205 K under 691 atm of air at one gravity, 9 cells a side, and the cube is tilted by 60° at once and run for 24 s. Both tables are built from the same readings and differ in their end alone: each of the ${names.length} numbers that the builder writes of the two is the same to one part in 100 million. In the hardest falls that the page's controls were found to make, over ${span} s at 15 cells a side, the water met ${press} MPa and stayed ${ice}% ice. ${reads} reads found no state there, ${crumbs} of them in cells that held under 1 kg/m³ and none in a cell pressed past ${pressed} MPa, and each such cell kept the state it had. ` +
      `The walks behind the table read up to ${walked} MPa. Past that the table is the function that was fitted to them, carried on, and no walk checks it.`,
    grounds: [record5, file("run", kernel("live5h/falls.mjs"), "the program of the falls"), file("run", run_("falls.txt"), "its log"), file("run", site("sheet5v.bin"), "the page's table"), file("run", kernel("live5h/own/readings.json"), "the readings that it is built from"), file("run", kernel("water_runs/sheet/final/out/sheet5v.bin"), "the run's sheet"), mineRead, control, own("rests_on", "kept.water", "the sheet of the kernel's own water")],
    wrong_if: "engine/kernel/live5h/falls.mjs, run again on these files, finds a cell more than 5% over the weight of the ice at rest, or a read that finds no state on the page's table in the check's fall.",
    numbers: [num("the page's table ends at", ends[1], "MPa"), num("the heaviest cell on it", kept[2], "kg/m³"), num("the heaviest cell on the run's sheet", left_[2], "kg/m³"), num("the hardest fall found", press, "MPa"), num("the walks behind the table read up to", walked, "MPa")],
    native: { id: "live5h/falls.mjs", label: "the falls" }, use: { f12: ["limit", "How far the milestone's own water can be pressed on the page, and where its table stands on no walk."] } });

  statement("shown.picture", { found, what: "instrument", about: "how the water cube page's picture follows its engine, by the module holon-draw-fluid",
    says: `The water cube page's picture runs evenly while the kernel's own water sloshes. Asked for 5 times real time, it runs at ${at5[1][0].toFixed(1) === at5[1][1].toFixed(1) ? `${at5[1][0].toFixed(1)} throughout` : `${at5[1][0].toFixed(1)} to ${at5[1][1].toFixed(1)}`}, where the page that drew each new state of the engine ran at ${at5[0][0].toFixed(1)} to ${at5[0][1].toFixed(1)}.`,
    when: `The speeds are the water's time on the screen over each tenth of a second, in Chromium on one machine of four processors with the drawing held, at 15 cells a side. Asked for 20 times, which that machine does not reach, the picture runs at ${at20[1][0].toFixed(1)} to ${at20[1][1].toFixed(1)} against ${at20[0][0].toFixed(1)} to ${at20[0][1].toFixed(1)} before. On a recorded slosh the picture stands up to ${behind} s of the clock behind the engine, and up to ${behindSlow} s with the machine taken three times slower; the numbers beside it are the engine's newest. ` +
      `A leaning plane of water is drawn ${off15} of a place off and ${turn15}° off its slope, root mean square, where the picture before stood ${offBefore} places and ${turnBefore}° off; a place is one of the picture's 64 a side. The module is built from Rust, and in the browser's form it draws the ${digests} test pictures of the native build by bits. It changes no number of the engine.`,
    grounds: [record5, file("run", run_("even.txt"), "the log of the speeds, before and now"), file("run", crate("README.md"), "the module's record"), file("run", crate("tests/smooth.rs"), "its tests"), file("run", site("holon_draw_fluid.wasm"), "the module"), checkLog, mineRead, control],
    wrong_if: "The page, sloshed at 5 times real time on a machine that can reach it, shows the water's time at a speed more than 5% off, or the module draws one of the test pictures otherwise than the native build.",
    numbers: [num("least speed at 5 times, now", at5[1][0].toFixed(1), "times real"), num("most speed at 5 times, now", at5[1][1].toFixed(1), "times real"), num("least speed at 5 times, before", at5[0][0].toFixed(1), "times real"), num("most speed at 5 times, before", at5[0][1].toFixed(1), "times real"), num("a leaning plane off its place", off15, "places"), num("a leaning plane off its slope", turn15, "degrees"), num("lines of the page's check on the module", wires, "lines", wires)],
    native: { id: "holon-draw-fluid", label: "the smooth picture" }, use: { f12: ["premise", "The milestone's cube is watched through this picture."] } });

  link("shown.falls", "qualifies", "page.two_waters", "The page's own table is no longer the run's sheet byte for byte: it is built from the same readings and carried further, so that a fall does not leave it.", "shown");
  link("shown.picture", "qualifies", "page.two_waters", "The page draws its engine's states through this module and no longer draws each as it comes.", "shown");
}

// ---- the cells' own clock and size (S5h): what a cube of water costs once its slow parts wait and a like direction is held once
function cells(mod) {
  const whose = TIER.cells.results, text = results("cells").replaceAll("−", "-"), found = since(kernel(whose), TODAY);
  checks("cells", found);
  const res = file("run", kernel(whose), "the record of the scenes and of the times"), wasm = file("run", mod, "the module that ran");
  const run = [res, file("run", kernel("cells5h.mjs"), "the program that sets the beat beside the older flow"), wasm, own("control", "cells.bits")];
  const timed_ = [res, file("run", kernel("step_time5h.mjs"), "what times them"), wasm, own("control", "cells.bits")];
  const scene = (name) => pick(text, new RegExp(`\\| ${name} \\| [^|]*?([\\d.]+) \\| ([\\d.e-]+), ([\\d.e-]+) \\| ([\\d.]+), ([\\d.]+) \\| ([\\d.]+), ([\\d.]+) \\|`), whose).map(Number);
  const wave = scene("wave, 27, 5\\.4 s, 2 s"), cold = scene("freezing, 27, 10\\.2 s, 1\\.5 s"), hot = scene("boiling, 27, 10\\.4 s, 2 s");
  const fall = scene("the medium let down, 27, 7\\.6 s, 2 s"), steam = scene("boiling with steam on the floor, 15, 61 s, 20 s"), four = [wave, cold, hot, fall];
  const least = Math.min(...four.map((s) => s[0])), most = Math.max(...four.map((s) => s[0])), worst = (i) => Math.max(...four.map((s) => s[i]));
  statement("cells.clock", { found, about: "how long the slow parts of the cube's water can wait for its sound",
    says: `The kernel reads from three looks at the cube how long its water can move between two exchanges of mass and heat. At 27 ` +
      `cells a side that is ${least} to ${most} ticks of the sound, and the water ends within ${worst(1).toFixed(2)} K and ` +
      `${worst(3).toFixed(2)} kg/m³ of the same water moved at every tick.`,
    when: `A wave, a freezing pool, a boiling pool and a medium let down, 1.5 to 2 s each, the box held whole; the distances are root ` +
      `mean squares over the wet cells. Speed and pressure keep the sound's tick. The bars are the reader's: 0.3 K, a thousandth of ` +
      `the density and 3% of the pressure's span. Boiling with steam on the floor, 15 cells a side, takes ${steam[0]} ticks and ends ` +
      `within ${steam[1]} K and ${steam[3]} kg/m³ after 20 s.`,
    grounds: [...run, own("rests_on", "looks.third", "what three looks say")],
    wrong_if: "cells5h.mjs, run again on these bytes, ends one of these scenes farther than 0.3 K or 1 kg/m³ from the older flow.",
    numbers: [num("ticks a beat, the wave", wave[0], "ticks"), num("freezing", cold[0], "ticks"), num("boiling", hot[0], "ticks"),
      num("the medium let down", fall[0], "ticks"), num("the farthest in temperature", worst(1), "K"), num("the farthest in density", worst(3), "kg/m³"),
      num("boiling with steam on the floor", steam[0], "ticks")],
    native: { id: "CELLS.md, B3 to B6", label: "the beat and its looks" },
    use: { f12: ["premise", "The cube's step in time is read from its own water, as the walk's is."] } });

  const [places, folded] = pick(text, /the five summed from memory are 0 at each of ([\d,]+) places, ([\d,]+) of them on a folded box/, whose).map((x) => Number(x.replace(/,/g, "")));
  const [arrays, accounts] = pick(text, /(\d+) arrays and (\d+) accounts are the whole box's by bits/, whose);
  statement("cells.fold", { found, about: "a direction of the cube along which every cell is its neighbour's equal",
    says: "Where every cell equals its neighbour along a direction to the last bit, the kernel holds that direction once. Opened again, " +
      `the box is the whole box's own in ${arrays} arrays and ${accounts} accounts, by bits.`,
    when: `Freezing, boiling and a wave at 27 cells a side, folded, moved, broken by a call and opened. Still water, freezing, boiling ` +
      `and the thaw hold 27 cells for 19,683 and the wave 729. A held wall or a push along the direction keeps the box whole. The ` +
      `ledgers of mass, energy and momentum summed from memory are 0 at each of ${big(places)} places, ${big(folded)} of them folded.`,
    grounds: run, wrong_if: "gate5h.mjs, run again on these bytes, reads an array or an account that is not the whole box's.",
    numbers: [num("arrays equal by bits", arrays, "arrays", arrays), num("accounts equal by bits", accounts, "accounts", accounts),
      num("places with every ledger at 0", places, "places", places), num("cells held for 19,683", 27, "cells")],
    native: { id: "CELLS.md, B7", label: "the fold" },
    use: { f12: ["premise", "The cube's coarse cells are exact where its water is alike, so nothing is lost by them."] } });

  const cost = (name) => pick(text, new RegExp(`\\| ${name} \\| [^|]+ \\| \\**([\\d.]+)\\**, \\**([\\d.]+)\\** \\| ([\\d.]+) \\|`), whose).map(Number);
  const quick = { "still water": cost("still, `rest9`"), waves: cost("waves, `wave9`"), freezing: cost("freezing, `freeze9`"), boiling: cost("boiling, `boil9`"), "the thaw": cost("the thaw, `thaw`") };
  const slow = { "ice VI": cost("ice VI, `ice6_9`"), "the triple point": cost("the triple point, `triple9`"), "the one fluid": cost("the one fluid, `sc9`"), "ice VII": cost("ice VII, `ice7_9`") };
  const of = (o, i) => Object.values(o).map((x) => x[i]), BAR = 1;
  if (Math.max(...of(quick, 1)) >= BAR || Math.min(...of(slow, 1)) <= BAR) throw new Error(`${whose}: the scenes have changed sides of the bar`);
  statement("cells.speed", { found, what: "instrument", about: "the time that a second of the cube's water takes the host",
    says: `Still water, waves, freezing, boiling and the thaw at 27 cells a side take the host ${Math.min(...of(quick, 0))} to ` +
      `${Math.max(...of(quick, 0))} s for a second of the water.`,
    when: `Seconds of one processor over 150 s of the water, with ${Math.max(...of(quick, 1))} in the worst 10 s. The machine did other ` +
      "work beside it. Each of these scenes is alike along one direction or two, and the kernel holds such a direction once. They stand on " +
      "published water, and the module takes the kernel's own by the same call.",
    grounds: [...timed_, own("rests_on", "cells.clock"), own("rests_on", "cells.fold")],
    wrong_if: "step_time5h.mjs, run again on these bytes, reads one of the five over 1 s of the host in any 10 s of the water.",
    numbers: [...Object.entries(quick).map(([k, v]) => num(k, v[0], "s of the host a second")), num("the worst 10 s", Math.max(...of(quick, 1)), "s of the host a second")],
    native: { id: "CELLS.md, FH1", label: "cost" },
    use: { f12: ["background", "The cube's water runs far under its own time where the scene has a like direction."] } });
  statement("cells.slow", { found, what: "instrument", about: "the scenes of the cube that the cells' clock does not free",
    says: `Ice VI, ice VII, the triple point and the one fluid at 27 cells a side miss the bar of ${BAR} s of the host a second of the ` +
      `water: their worst 10 s read ${Object.values(slow).map((x) => x[1]).sort((a, b) => a - b).map((x) => x.toFixed(2)).join(", ").replace(/, ([^,]*)$/, " and $1")}.`,
    when: `Over 150 s ice VII takes ${slow["ice VII"][0]} and the other three ${Math.min(...of(slow, 0).filter((x) => x < BAR))} to ` +
      `${Math.max(...of(slow, 0).filter((x) => x < BAR))}. Their six walls are held, so no direction is alike, and one loud place holds ` +
      `the whole box at ${Math.min(...of(slow, 2)).toFixed(1)} to ${Math.max(...of(slow, 2)).toFixed(1)} ticks a beat. The machine did other work beside it.`,
    grounds: timed_, wrong_if: "step_time5h.mjs, run again on these bytes, reads all four under 1 s of the host in every 10 s of the water.",
    numbers: Object.entries(slow).flatMap(([k, v]) => [num(k, v[0], "s of the host a second"), num(`${k}, the worst 10 s`, v[1], "s of the host a second")]),
    native: { id: "S5H_RESULTS.md, FH1", label: "red" },
    use: { f12: ["limit", "Four of the cube's scenes are not in real time at 27 cells a side on this machine."] } });
  statement("cells.place_owed", { found, kind: "question", about: "a clock of the cube's cells that goes by place",
    says: "Does a clock that goes by place, and not one for the whole box, bring ice VI, ice VII, the triple point and the one fluid under " +
      "a second of the host for a second of the water?",
    when: "27 cells a side with six held walls. One loud place now sets the beat of every cell. A clock by place needs a register of what " +
      "crosses between two beats, so that the ledgers stay at 0.",
    grounds: [own("rests_on", "cells.slow", "where the one clock holds back"), own("rests_on", "cells.clock", "the looks that would set it"),
      file("source", kernel("briefs/CELLS.md"), "what the brief leaves out")],
    wrong_if: "A record holds the four scenes' times with a clock by place.",
    decided_by: "step_time5h.mjs's four scenes on a module whose beat goes by place, with every ledger at 0.",
    native: { id: "CELLS.md, 3.1", label: "by part, not by place" },
    use: { f12: ["limit", "Until it is answered the four scenes run behind their own time."] } });
  // a pool whose surface crosses the layers of the cells
  const pool = (side) => scene(`tilted by 10 degrees, ${side}, 0 s, ${side === 15 ? 30 : 8} s`), [near, wide] = [pool(15), pool(27)];
  const [own_, picks] = pick(text, /The means are ([\d.]+) and ([\d.]+)\. Where/, whose).map(Number);
  const [m15, m27] = [/\| tilted by 10 degrees, 15, 0 s, 30 s \|(?: [^|]* \|){3} ([\d.]+), ([\d.]+) \|/, /\| tilted by 10 degrees, 27, 0 s, 8 s \|(?: [^|]* \|){3} ([\d.]+), ([\d.]+) \|/].map((re) => pick(text, re, whose).map(Number));
  statement("cells.tilt", { found, about: "a pool whose surface crosses the layers of the cube's cells",
    says: `A beat ends where the water's surface crosses a layer of cells, and single ticks walk the crossing. A pool tilted by 10 ` +
      `degrees then sloshes at ${near[0]} to ${wide[0]} ticks a beat, for ${plain(Number((m15[0] / m15[1]).toFixed(1)))} to ${plain(Number((m27[0] / m27[1]).toFixed(1)))} times less of the host's time.`,
    when: `15 cells a side over 30 s and 27 over 8 s, six walls held. The pool ends ${near[3]} and ${wide[3]} kg/m³ from the older ` +
      `flow, root mean square over the wet cells. The slosh spreads by itself: over five tilts the older flow ends ${own_} from itself ` +
      `in the mean when its ticks are a thousandth shorter, and the kernel's pick ends ${picks} from it.`,
    grounds: [...run, own("rests_on", "cells.clock")],
    wrong_if: "Over the same five tilts the pick ends farther from the older flow in the mean than twice what the older flow ends from itself.",
    numbers: [num("ticks a beat, 15 cells a side", near[0], "ticks"), num("ticks a beat, 27 cells a side", wide[0], "ticks"),
      num("from the older flow at the end, 15 a side", near[3], "kg/m³"), num("from the older flow at the end, 27 a side", wide[3], "kg/m³"),
      num("the older flow from itself, five tilts", own_, "kg/m³"), num("the pick from the older flow, five tilts", picks, "kg/m³")],
    native: { id: "S5H_RESULTS.md, FH2", label: "the tilted pools" },
    use: { f12: ["premise", "A tilted or sloshing cube keeps its water's own answer, and runs faster for it."] } });

  link("cells.clock", "led_to", "cells.tilt", "The clock misread a surface that crosses a layer, and the beat ends there now.", "cells");
  link("looks.third", "led_to", "cells.clock", "The same three looks that set the walk's clocks set the cube's.", "cells");
  link("cells.slow", "qualifies", "cells.speed", "The five fast scenes have a like direction, and these four have none.");
  link("cells.slow", "led_to", "cells.place_owed", "One loud place holds the whole box back.");
}

// ---- what slips from layer to layer in the cube's water takes its motion along (S6a), and a film over the ice no longer runs away
function tow(mod) {
  const whose = TIER.tow.results, text = results("tow"), found = since(kernel(whose), TODAY);
  checks("tow", found);
  const [was, loud, beats, stop] = pick(text, /a level face reaches ([\d,]+) m\/s, (\d+) of ([\d,]+) beats hold one over 60 m\/s, and at ([\d.]+) s of the water the kernel refuses/, whose), [now, span] = pick(text, /The fastest level face of the same scene is ([\d.]+) m\/s in (\d+) s\./, whose);
  statement("tow.film", { found, about: "a film of water over the ice of the kernel's own water, in the scene of the triple point",
    says: `In the water cube page's Triple point scene a film of the kernel's own water stays under ${Math.ceil(now)} m/s for ${span} s, because what slips from one layer to the next now takes its motion along. Without that rule the film reached ${was} m/s and the kernel refused its numbers at ${stop} s.`,
    when: "15 cells a side, from a fresh pool with the page's start push. Steam rises and denser water sinks between two layers by a declared rule of thumb. The older module moved their mass and heat and left their motion behind, so a film that drained sped up. The new rule adds no number: each layer's motion is shared out by the mass that comes and goes, in whole numbers, and the ledgers stay 0. The gate plays the scene to 60 s on both modules. No measured speed of a film is compared.",
    grounds: [file("run", kernel(whose), "the record of the scenes and of the gate"), file("run", kernel("gate6a.mjs"), "the gate, which plays the scene on both modules"), file("run", mod, "the module that ran"), file("run", kernel("kernel_s5h.wasm"), "the module before it"), own("control", "tow.bits"), own("rests_on", "kept.water", "the sheet of the kernel's own water")],
    wrong_if: "engine/kernel/gate6a.mjs, run again on these bytes, finds a level face over 60 m/s in that scene, an amount that the kernel refuses, or a ledger that is not 0.",
    numbers: [num("the fastest level face, now", now, "m/s"), num("the fastest level face, before", was.replace(",", ""), "m/s"), num("the older module stopped at", stop, "s"), num("beats of the older module over 60 m/s", loud, "beats", beats.replace(",", ""))],
    native: { id: "TOW.md, T1", label: "the tow" }, use: { f12: ["premise", "The milestone's page plays its Triple point scene to the end on this rule."] } });
  link("tow.film", "qualifies", "cells.clock", "The cells' own beats now carry the motion of what slips from layer to layer. Mass, heat and the upright motion of a beat are the older module's by bits.", "tow");
  link("tow.film", "led_to", "page.two_waters", "The page runs both of its waters on this module.", "tow");
}

// ---- the cells of the cube's water that are open to pressed air and fall behind its push (S6c)
function openToAir(mod) {
  const whose = TIER.open.results, text = results("open"), found = since(kernel(whose), TODAY);
  checks("open", found);
  const read_ = (re) => pick(text, re, whose), count = (s) => Number(s.replace(/,/g, ""));
  const res = file("run", kernel(whose), "the record of the runs"), ran = file("run", mod, "the module that ran");
  const gate = file("run", kernel("gate6c.mjs"), "the gate"), control = own("control", "open.bits");
  const before = file("run", kernel("kernel_s6a.wasm"), "the module before it");
  const counter = file("run", kernel("presses6c.mjs"), "the program that counts the presses");

  const [turned, kept] = read_(/(\d+) composites are turned, each foreseen by the gate, and ([\d,]+) keep/);
  const [gone, stale] = read_(/(\d+) composites that were not full lose their read, up to ([\d.,]+) atm under/);
  const [thin] = read_(/S6a's (\d+) scripts in air of ten atmospheres and under have S6a's records/);
  const sums = read_(/0 after each of ([\d,]+) calls of the beat and at each of (\d+) records/).map(count);
  const places = sums[0] + sums[1];
  statement("open.rule", { found, about: "the cells of the cube's water that are open to pressed air",
    says: "In the water cube's kernel a cell that shares its room with the air now takes the air's push where its " +
      "read is lost. A full cell open to the air shares its room once its own push lies far under the air's. In " +
      `air of ten atmospheres and under, all ${thin} scripts of the module before it keep their records by bits.`,
    when: "A read is lost where the water's table gives no state for a cell. Far under is more than ten " +
      "atmospheres and a fiftieth of the air's push, and both numbers are a choice. One beat beside the older " +
      `module, from one memory, turns ${turned} full cells, and the gate foretells each. The other ${kept} cells ` +
      `keep the older read's words by bits. In a pinned script ${gone} lost cells stand up to ${stale} atm under ` +
      "the air on the older module and at its push on this one. The ledgers of mass, energy and motion, summed " +
      `from memory, are 0 at each of ${big(places)} places.`,
    grounds: [res, gate, ran, before, control, own("rests_on", "tow.film", "the module that takes two clauses more")],
    wrong_if: "engine/kernel/gate6c.mjs, run again on these bytes, finds a cell in another state than it " +
      "foretells, a lost cell under another push, a record of those scripts that is not the older module's, or a " +
      "ledger that is not 0.",
    numbers: [num("full cells turned as the gate foretells", turned, "cells", turned),
      num("lost cells at the air's push", gone, "cells", gone),
      num("scripts in thin air with the older module's records", thin, "scripts", thin),
      num("places with every ledger at 0", places, "places", places)],
    native: { id: "OPEN.md, O1", label: "the rules" },
    use: { f12: ["premise", "The milestone's cube can be pressed harder on these rules."] } });

  // a side's row of the counts: the presses, then how many break and how many lose a read on each of the five builds
  const row = (side) => {
    const [all, ...c] = read_(new RegExp(`\\| ${side} \\| \\d+ atm \\| (\\d+) ` + "\\| (\\d+); (\\d+) ".repeat(5)));
    const [old, ten, first, second, both] = [0, 2, 4, 6, 8].map((i) => ({ broken: +c[i], lost: +c[i + 1] }));
    return { all: +all, old, ten, first, second, both };
  };
  const [five, seven, nine, fifteen] = [5, 7, 9, 15].map(row), rows = [five, seven, nine, fifteen];
  const sum = (who) => rows.reduce((n, r) => n + r[who].broken, 0), all = rows.reduce((n, r) => n + r.all, 0);
  const none = (n) => (n ? word(n) : "none");
  const [cold, hot] = read_(new RegExp("stops in the first at ([\\d.]+) s with \\d+ amounts refused, and in the " +
    "second at ([\\d.]+) s"));
  const [cuts, more] = read_(/S6a's module breaks in (\w+) of eight cuts and in the hot one in (\w+)/);
  statement("open.presses", { found, about: "the water cube's kernel under air that is pressed towards 50,000 atm",
    says: `Of ${all} presses towards 50,000 atm the water cube's kernel breaks ${none(sum("both"))}. The module ` +
      `before it breaks ${sum("old")}: ${none(nine.old.broken)} of ${nine.all} at 9 cells a side and ` +
      `${none(fifteen.old.broken)} of ${fifteen.all} at 15.`,
    when: "Published water at 300 K between six faces of one temperature, 220 to 550 K, to 40 s: ten start pushes " +
      "a hundredth apart at 5, 7 and 9 cells a side, and four at 15. A press breaks where the kernel refuses an " +
      `amount or its time stands still. In the gate's two scenes, which stop on the older module at ${cold} s and ` +
      `at ${hot} s, this one plays to 30 s. The older one breaks in ${cuts} of eight cuts of the first scene's ` +
      `time and in ${more} of eight of the second's. The page's cubes have 9 to 27 cells a side.`,
    grounds: [res, counter, gate, ran, before, control],
    wrong_if: "engine/kernel/presses6c.mjs, run again at 5, 7, 9 and 15 cells a side on these bytes, counts " +
      "otherwise, or gate6c.mjs finds a scene stopped on this module.",
    numbers: [num("presses broken", sum("both"), "presses", all), num("by the module before", sum("old"), "presses",
      all)],
    native: { id: "presses6c.mjs", label: "the counts" },
    use: { f12: ["limit", "How hard the milestone's cube can be pressed, counted at two of its sizes."] } });

  const [many, few] = read_(new RegExp("At 9 a side the second rule alone loses ([\\d,]+) reads in \\d+ presses, " +
    "and both rules lose ([\\d,]+) in"));
  statement("open.lost", { found, about: "a cell of the cube's water whose read is lost under rising air",
    says: "It is the old push of a lost cell that breaks the pressed cube. With the rule for lost cells alone " +
      `${none(sum("second"))} of the ${all} presses breaks either. The rule for full cells takes away most of the ` +
      `lost reads: at 9 cells a side ${few} are left of ${many}.`,
    when: "On the older module a lost cell keeps the push of its last read, and rising air leaves that push " +
      "behind. In one press a film drained in one beat to 1.8e-5 kg/m³ and stood 3.1 atm under the air, and the " +
      "next kick left its face 2.5 million m/s. The rule for full cells was built alone at first, with a bar of " +
      `ten atmospheres. It broke ${seven.ten.broken} presses of ${seven.all} at 7 cells a side, which the older ` +
      `module plays, and with a fiftieth of the air's push more ${none(nine.first.broken)} of ${nine.all} at 9. ` +
      `With both rules a read is still lost in ${none(nine.both.lost)} presses of ${nine.all} at 9.`,
    grounds: [res, counter, ran, before, control, own("rests_on", "open.presses")],
    wrong_if: "presses6c.mjs on a build with the rule for lost cells alone counts a broken press, or as many lost " +
      "reads with both rules as with that one alone.",
    numbers: [num("presses broken with the rule for lost cells alone", sum("second"), "presses", all),
      num("reads lost at 9 cells a side with both rules", count(few), "reads", count(many)),
      num("presses broken at 7 cells a side by the first build", seven.ten.broken, "presses", seven.all)],
    native: { id: "S6C_RESULTS.md, the presses", label: "what each rule does" },
    use: { f12: ["premise", "Which of the two rules keeps the milestone's cube whole."] } });

  const [trials] = read_(new RegExp("All (\\d+) trials with published water to 50,000 atm and the kernel's own to " +
    "60,000 atm run whole"));
  const [stops, seen] = read_(/Published water breaks under 60,000 atm in (\w+) trial of (\w+)/);
  const placeOf = (w) => WORDS.indexOf(w);
  statement("open.rough", { found, about: "the water cube's kernel under rough handling in pressed air",
    says: "Let go, tilted, shoved and heated under pressed air, the water cube's kernel stays whole in all " +
      `${trials} trials with published water to 50,000 atm and with its own to 60,000. Published water under ` +
      `60,000 atm still breaks in ${stops} trial of ${seen}. Its table ends at 6.5 GPa.`,
    when: "9 and 15 cells a side, faces from 205 to 640 K, 60 to 185 s of the water, through the page's own " +
      `engine. No amount is refused and no read is lost in the ${trials}, and their ledgers are 0. The kernel's ` +
      "own water stood on the table of tier S6b, which comes into this repository after this tier. Until then its " +
      "trials cannot be repeated from here. The page still runs on the older module, and its slider for published " +
      "water goes to 60,000 atm.",
    grounds: [res, ran, file("run", kernel("sheet5.bin"), "published water's table"), control,
      own("rests_on", "open.rule")],
    wrong_if: "One of the whole trials, played again on these bytes and tables in the same pieces of time, has an " +
      "amount refused, or all of the trials of published water under 60,000 atm play to their end.",
    numbers: [num("trials whole", trials, "trials", trials),
      num("trials of published water under 60,000 atm that stop", placeOf(stops), "trials", placeOf(seen))],
    native: { id: "S6C_RESULTS.md, FX2", label: "rough handling" },
    use: { f12: ["limit", "Where the milestone's cube still breaks: at the end of published water's table."] } });

  statement("open.root_owed", { found, kind: "question", about: "a cell's face that has lost its mass",
    says: "Does a face that has lost its mass, and keeps only its mass times its speed, end the lost reads that " +
      "are left in the pressed cube?",
    when: "The beat takes a drained cell's momentum away at its mean speed, and the store holds the speed of its " +
      "start. What is left stays on nearly no mass, and the water's table gives no state for it. The rest would go " +
      "to the face that the water went to. Bits would change in calm scenes too.",
    grounds: [own("rests_on", "open.lost", "the reads that are still lost"),
      file("source", kernel("briefs/OPEN.md"), "what the brief leaves out")],
    wrong_if: "A record holds the counts of presses6c.mjs on a module with such a face.",
    decided_by: "presses6c.mjs at 7, 9 and 15 cells a side on a module with such a face, beside this one, with the " +
      "ledgers of its gate at 0.",
    native: { id: "OPEN.md, part 1", label: "the root" },
    use: { f12: ["limit", "Until it is answered a drained cell of that cube can still lose its read."] } });

  link("open.rule", "qualifies", "tow.film", "Two clauses more in the same beat's read. In air of ten atmospheres " +
    "and under every bit is the older module's while no cell that shares its room loses its read.", "open");
  link("open.presses", "qualifies", "page.two_waters", "The page runs on the module before this one, which breaks " +
    "in some presses at the page's sizes.", "open");
  link("open.lost", "led_to", "open.root_owed", "The rules keep the cube whole where a read is lost, and leave " +
    "what gives a drained cell its speed.", "open");
}

// ---- the cube's water pressed to 60,000 atm (S6b, first edition): the walks kept between two walls, what they read
// of the liquid and of ices VI and VII, and the sheet that is laid of them. The group has no module of its own: the
// walks run on S5a's text and on S5e's, and the cube plays the sheet on S6c's. The sheet's numbers stand in
// sheet6b.json, and what the results print of them is held to that file. What the results tell of real water, of the
// gate and of the trials is read from their own sentences.
async function pressed(res) {
  const whose = TIER.pressed.results, found = since(res, TODAY), text = results("pressed").replaceAll("**", "");
  const get = (re) => pick(text, re, whose), mine = (f) => kernel(`live5h/own/${f}`);
  const bin = path.join(ROOT, "docs/water-cube/sheet6b.bin"), walked = kernel("water_runs/pressed");
  const laid = read(mine("sheet6b.json")), asked = read(mine("pressed.json")), N = laid.numbers;
  const plainly = (x) => x.replace("−", "-").replaceAll(",", ""), count = (x) => Number(plainly(x));
  const one = (name, said, unit, of) => num(name, plainly(said), unit, of);
  const both = (name, said, unit) => said.split(" ± ").map((x, k) => one(k ? `${name}, its error` : name, x, unit));
  // a number of the results held to a number of the tier's files, by the decimals that the results print
  const agree = (what, said, value, error) => {
    const [v, e] = said.split(" ± "), to = (x) => x.split(".")[1]?.length ?? 0;
    if (value.toFixed(to(v)) !== plainly(v) || (e !== undefined && error.toFixed(to(e)) !== e)) {
      throw new Error(`${whose} has ${said} for ${what}, and the files ${value} ± ${error}`);
    }
  };
  const same = (what, a, b) => { if (a !== b) throw new Error(`${whose} tells ${a} ${what}, and the files ${b}`); };
  const ends = (v) => [Math.min(...v), Math.max(...v)];

  // the finding's table: real water measured, the water cube page's real water, and this sheet
  const table = fs.readFileSync(res, "utf8").split("**Real water, measured**")[0].split("\n");
  const row = (name) => {
    const line = table.find((l) => l.startsWith(`| ${name} |`));
    if (!line) throw new Error(`${whose} has no row "${name}" in its finding`);
    const [real, page, its] = line.split("|").slice(2, -1).map((x) => x.trim());
    return { real, page, its };
  };
  const held = (name, key) => {
    const r = row(name);
    agree(name, r.its, N[key].value, N[key].error);
    return r;
  };
  // the weight of an ice by the numbers of its function, g/cm³ at 300 K and so many GPa
  const ofIce = (name, { T, p, v0, a1, a2, k0, k1, gain }, gpa) => {
    const d = 300 - T, v = v0 * (1 + (a1 * d) + (a2 * d * d)), k = k0 + (k1 * d), r = row(name);
    agree(name, r.its, 1e-3 / (v * ((1 + ((gain * ((1e9 * gpa) - p)) / k)) ** (-1 / gain))));
    return r;
  };
  const VI15 = held("ice VI at 300 K and 1.5 GPa", "ice VI at 300 K and 1.5 GPa: density");
  const VI20 = held("at 300 K and 2.0 GPa", "ice VI at 300 K and 2.0 GPa: density");
  const VII35 = ofIce("ice VII at 300 K and 3.5 GPa", laid.ices.vii, 3.5);
  const VII507 = held("at 300 K and 5.07 GPa", "ice VII at 300 K and 5.066 GPa: density");
  const VII608 = ofIce("at 300 K and 6.08 GPa", laid.ices.vii, 6.08);
  const [six1, six15, six2] = [["ice VI melts at 1.0 GPa, K", 1], ["at 1.5 GPa", 1.5], ["at 2.0 GPa", 2]]
    .map(([name, p]) => held(name, `the liquid freezes at ${p} GPa`));
  const seven35 = row("ice VII melts at 3.5 GPa, K"), seven507 = held("at 5.07 GPa", "ice VII melts at 5.066 GPa");
  const toSix = held("the liquid turns to ice VI at 305 K, GPa", "the liquid turns to ice VI at 305 K: pressure");
  const toSeven = held("ice VI turns to ice VII at 300 K, GPa", "ice VI turns to ice VII at 300 K: pressure");
  // the readings that the functions were formed on, each with the function's own number beside it
  const P = laid.pressed_readings, tie = (ice, p) => P.find((r) => r.what.startsWith(`tie ${ice},`) && r.p === p);
  const liquid = P.filter((r) => r.what.startsWith("liquid"));
  agree("ice VII's melting at 3.5 GPa", seven35.its, tie("vii", 3.5).function);

  // the walks: their count, their ps, their waters and their kinds
  const units = read(path.join(walked, "units6b.json")).units.length;
  const files = fs.readdirSync(walked).filter((f) => f.endsWith(".json") && f !== "units6b.json");
  const walks = files.map((f) => read(path.join(walked, f))), waters = ends(walks.map((w) => w.n));
  const kindOf = (w) => (w.kind === "ice" ? `ice ${w.crystal}` : w.kind), kinds = new Set(walks.map(kindOf)).size;
  const ofKind = (k) => walks.filter((w) => kindOf(w) === k).length;
  const [many, ps, liquids, sixes, sevens] = get(new RegExp("(\\d+) walks, ([\\d,]+) ps together, give (\\d+) " +
    "weights of the liquid, (\\d+) weights and \\d+ energies of ice VI, and (\\d+) of each of ice VII\\."));
  same("walks", count(many), walks.length);
  same("walks", count(many), units);
  same("ps", count(ps), walks.reduce((s, w) => s + w.rows.length, 0));
  same("rows", [liquids, sixes, sevens].join(), [asked.liquid, asked.vi, asked.vii].map((l) => l.length).join());
  same("weights of the liquid", count(liquids), liquid.length);
  const [least, most] = get(/A slab of ([\d,]+) to ([\d,]+) waters stands between the two walls/);
  same("waters", [least, most].map(count).join(" to "), waters.join(" to "));
  const [hard] = get(/they push with the pressure that is asked, 0\.3 to ([\d.]+) GPa\./);
  const [joinAt, more] = get(new RegExp("Under ([\\d.]+) MPa it is the present sheet's function\\. Over that " +
    "stands the same function with one number more, ([\\d.]+), on the square of `ln"));
  agree("the join", joinAt, laid.join / 1e6);
  agree("the number over the join", more, laid.liquid_over.C2[0]);

  // this maker's own reading of the forms: each liquid walk's weight by liquid6b.mjs's arithmetic, under the form
  // that is taken and under each of the others that it takes as equal. The taken one's weights are held to
  // pressed.json
  const program = (f) => import(pathToFileURL(kernel(f)).href);
  const [R6, L6] = [await program("readings6b.mjs"), await program("liquid6b.mjs")];
  const [margin] = get(/those within (\d+)% of the least left-out error are taken as equal/);
  const moves = standing("pressed_forms.json", false, { liquid6b_sha256: sha(kernel("liquid6b.mjs")),
    readings6b_sha256: sha(kernel("readings6b.mjs")), pressed_sha256: sha(mine("pressed.json")) }, () => {
    const WATER = 29.9146, GAP = 0.05, LAYERS = 0.012, to = (x, d) => Number(x.toFixed(d));
    const given = R6.walksOf().filter((j) => j.kind === "on" || j.unit in R6.MOLTEN).map((j) => {
      const { walls, middle, gap } = R6.meansOf(j, R6.MOLTEN[j.unit]).means;
      return { T: j.kelvin, room: (j.n * WATER) / (j.side ** 2), push: walls, middle, gap };
    });
    const hides = (p, T) => { const l = Math.log(p), t = (T - 450) / 150; return [1, l, l * l, t, t * l]; };
    const weights = (f) => given.map((w) => {
      const { T, room, push: [p, dp], middle: [m, dm], gap: [h, dh] } = w, by = f.law(w)[1] * dp;
      const high = h + L6.dot(f.x.slice(f.k), hides(p, T)), rho = room / high, wide = Math.sqrt(f.chi2 / f.free);
      const open = Math.hypot(dh, GAP, f.open(p, T));
      const [a, b] = [Math.hypot((rho * open) / high, by), Math.hypot(dm, LAYERS * m)].map((e) => e ** -2);
      return { T, p, rho: ((a * rho) + (b * m)) / (a + b), error: Math.max(1, wide) / Math.sqrt(a + b) };
    });
    const degrees = (f) => f.form.map((d) => (d < 0 ? "none" : d)).join(", ");
    const { all, taken } = L6.formsOf(given), sound = all.filter((f) => f.cp > 0 && f.cv > 0);
    const bar = (1 + (margin / 100)) * Math.min(...sound.map((f) => f.left));
    const equal = sound.filter((f) => f.left <= bar);
    const its = weights(taken), beside = [...its].sort((a, b) => a.T - b.T || a.p - b.p)
      .map((r, i) => Math.abs(r.rho - asked.liquid[i].rho[0]));
    if (Math.max(...beside) > 1e-5) throw new Error("the liquid's weights formed here are not those of pressed.json");
    const moved = equal.filter((f) => f !== taken).flatMap((f) => weights(f).map((r, i) => {
      const by = Math.abs(r.rho - its[i].rho);
      return { form: degrees(f), kelvin: r.T, gpa: to(r.p, 4), g_cm3: to(by, 5), errors: to(by / its[i].error, 3) };
    }));
    const far = (by) => [...moved].sort((a, b) => b[by] - a[by]).slice(0, 3);
    return { how: "this maker's own reading of the kept walks by liquid6b.mjs's forms: the liquid's weights formed " +
      "again, and how far each moves under a form that fits as well as the taken one, in g/cm³ and in its own " +
      "error; a form is told by the degrees of C2 and C3 in T0/T", walks: given.length,
      forms: all.map((f) => ({ form: degrees(f), left_out: to(f.left, 4), sound: sound.includes(f),
        equal: equal.includes(f), taken: f === taken })),
      farthest: far("g_cm3"), farthest_in_errors: far("errors") };
  });
  const forms = read(moves);

  const [digest] = get(/The law is tier S5a's, digest `([0-9a-f]{16})`\./);
  if (!laid.law.includes(digest)) throw new Error(`${whose} tells another law than sheet6b.json`);
  const LAW = `The law is S5a's, by its record ${digest}. No measured weight, heat or push of water enters it, a ` +
    "walk or the sheet.";
  const WALK = `Slabs of ${least} to ${most} rigid waters are walked by coins at a step of 5 fs, each water at its ` +
    "own widths. They stand between two walls of springs, which move until they push with what is asked, and the " +
    "box's sides are fixed.";
  const ERRORS = `An error is the scatter of ${laid.pressed_draws.made} drawings of the pressed readings, and it ` +
    "holds no part of the older function's own.";
  const record6 = file("run", res, "the record of the readings");
  const brief = file("source", kernel("briefs/PRESSED.md"), "the brief");
  const sheet6 = file("run", mine("sheet6b.json"), "the sheet's functions and numbers, and its readings beside them");
  const readings = file("run", mine("pressed.json"), "what the kept walks read");
  const list6 = file("run", path.join(walked, "units6b.json"), "the units, a line each; their walks stand beside it");
  const table6 = file("run", bin, "the sheet");
  const wasm = [file("run", kernel("kernel_s5a.wasm"), "the module that walks the liquids and the fronts"),
    file("run", kernel("water_runs/sheet/kernel_row5e.wasm"), "the module that walks the ices, under the same law")];
  const law = [own("rests_on", "final.line", "the law"), own("rests_on", "spread.walk", "the walk with the width")];
  const label = (part, name) => ({ id: `S6B_RESULTS.md, ${part}`, label: name });

  // ---- the chain from the walks to the sheet
  const [took, laying] = get(new RegExp("forms `pressed\\.json` of them in (\\d+) s, and no number of that file is " +
    "laid by hand\\. The builder makes `sheet6b\\.bin` of it in (\\d+) s"));
  const [again] = get(/\| the bits of its kept rows \| one unit of each of (\w+) kinds \|/);
  same("kinds of walk", WORDS.indexOf(again), kinds);
  const [shortest, longest] = get(/A unit takes (\d+) to (\d+) minutes of one core\./);
  const crate = (f) => path.join(ROOT, "engine/crates/holon-kernel-ref", f);
  statement("pressed.chain", { found, what: "instrument", about: "the chain from the kept walks of the kernel's " +
    "pressed water to the sheet that is laid of them",
    says: `The ${many} kept walks alone form the pressed sheet. One program reads them, a second lays the sheet of ` +
      `what was read, and both files come out byte for byte. A walk of each of the ${again} kinds, walked again, ` +
      "gives its kept rows by bits.",
    when: `The reader takes ${took} s and the builder ${laying}, and no number between them is laid by hand. The ` +
      `builder takes the kept sheet's own readings too, for the water under ${joinAt} MPa. The repository's checks ` +
      "do both again and compare the bytes, and they walk nothing. A kept walk holds its rows and the digest of " +
      `its last places, and a unit takes ${shortest} to ${longest} minutes of one core. The ${many} hold ${ps} ps: ` +
      `${ofKind("liquid")} liquids and ${ofKind("on")} walks more that take them further, ${ofKind("ice vi")} ` +
      `slabs of ice VI and ${ofKind("ice vii")} of ice VII, ${ofKind("front")} fronts of ice VII, and ` +
      `${ofKind("front6")} of ice VI with ${ofKind("on6")} walks more that take them further. A liquid's first ` +
      "walk is kept as a start and gives no reading.",
    grounds: [record6, list6, readings, sheet6, table6,
      file("run", kernel("press6b.mjs"), "the program that walks a unit, or a kept one again"),
      file("run", kernel("readings6b.mjs"), "the reader"),
      file("run", kernel("liquid6b.mjs"), "the reader's part on the liquid"),
      file("run", crate("examples/sheet6b.rs"), "the builder"),
      file("run", crate("src/water5/fluid6b.rs"), "the builder's functions"), ...wasm],
    wrong_if: "readings6b.mjs on the kept walks, or sheet6b on pressed.json, gives another byte, or press6b.mjs " +
      "--again finds a row of a kept walk apart from its bits.",
    numbers: [one("kept walks", many, "walks"), one("what they hold", ps, "ps"),
      num("kinds of walk walked again by bits", kinds, "kinds", kinds),
      num("the sheet", fs.statSync(bin).size, "bytes")],
    native: label("Where the units stand", "the chain"),
    use: { f12: ["premise", "The cube's own pressed water can be formed again from its walks, with nothing laid by " +
      "hand."] } });

  // ---- the sheet and its gate
  const [nodes, elements, bytes, cold, warm, top] = get(new RegExp("`sheet6b\\.bin` has ([\\d,]+) nodes and " +
    "([\\d,]+) elements, ([\\d,]+) bytes, from (\\d+) to (\\d+) K and to ([\\d.]+) GPa\\."));
  same("of the sheet", [nodes, elements, bytes, cold, warm, top].map(count).join(), [laid.sheet.nodes,
    laid.sheet.elements, fs.statSync(bin).size, laid.region.Tmin, laid.region.Tmax, laid.top / 1e9].join());
  const [declared, tests, green] = get(new RegExp("functions are known: (\\d+) of (\\d+), in about a minute\\. " +
    "With `--water` it reads the seven on this sheet, in \\d+ s: (\\d+) of \\d+\\. P1 to P6 are green, and P7 is " +
    "red on three readings, as declared\\."));
  const [caught, faults, caught2, faults2] = get(new RegExp("`node sheetgate6b\\.mjs --plants`: (\\d+) of (\\d+) " +
    "caught on a declared water in \\d+ s, and with `--water` (\\d+) of (\\d+) on this sheet's own readings"));
  // a test's bar, its reading on this sheet and its worst on the declared waters
  const test = (k) => {
    const line = fs.readFileSync(res, "utf8").split("\n").find((l) => l.startsWith(`| ${k} `));
    return line.split("|").slice(2, -1).map((x) => x.trim());
  };
  const [[, slopes], [, joins], [, older], [, middles], [, phases]] = ["P1", "P2", "P3", "P5", "P6"].map(test);
  if (phases !== "0 wrong") throw new Error(`${whose} has a phase wrong in P6`);
  const [step, stiff] = joins.split("; "), [far, , bits] = older.split("; ");
  const [sameBits] = pick(bits, /^([\d,]+) by the same bits$/, whose), [inside] = middles.split("; ");
  const [places, coldPlaces, unwalked] = get(/\| P6 the phases, ([\d,]+) places, (\d+) of them under (\d+) K \|/);
  const [under] = get(/\| P3 the older water stands, ([\d,]+) places \|/);
  const gate = file("run", kernel("sheetgate6b.mjs"), "the gate and its planted faults");
  statement("pressed.sheet", { found, about: "the sheet of the kernel's own water to 7.5 GPa, with ices VI and VII",
    says: `One sheet holds the kernel's own water from ${cold} to ${warm} K and to ${top} GPa: its steam, its ` +
      `liquid and its ices Ih, VI and VII. Under ${joinAt} MPa it has the function of the sheet before, and at ` +
      `that join the volume, the energy, the entropy and the stiffness have no step. Its gate reads ${declared} of ` +
      `${tests} tests green on seven declared waters, and ${green} of ${tests} on this sheet.`,
    when: `${LAW} The file has ${nodes} nodes and ${elements} elements in ${bytes} bytes. Over ${joinAt} MPa the ` +
      `liquid stands by the older function with one number more, ${more} on the square of ln(1 + (p − p_j)/1 GPa). ` +
      "Each of the two ices has a function of its own, fitted to its weights and energies and tied to the liquid's " +
      "at three melting places. On every row the phase of the least free energy has the place. The gate forms the " +
      "functions again by its own arithmetic. On this sheet the volume, the entropy and the energy are the slopes " +
      `of the free energy within ${slopes} of themselves. At the join they step by ${step} of themselves, and the ` +
      `stiffness by ${stiff}. Of ${under} places under the join the kernel's reader finds ${sameBits} by the same ` +
      `bits as on the sheet before, and the others within ${far}. In the middle of every element it stands within ` +
      `${inside} of the function. At ${places} places, ${coldPlaces} of them under ${unwalked} K, it finds the ` +
      "phase of the least free energy. The seventh test holds the readings to the functions, and it is red on " +
      `three. ${caught} of ${faults} planted faults are caught on a declared water, and ${caught2} of ${faults2} ` +
      `on this sheet's own readings. The walks end at ${hard} GPa. From there on, over 640 K at high pressure and ` +
      `under ${unwalked} K the functions are carried on.`,
    grounds: [record6, sheet6, table6, readings, gate, brief,
      own("control", "pressed.chain", "the sheet formed again byte for byte"), ...law,
      own("rests_on", "kept.water", "the sheet before")],
    wrong_if: "engine/kernel/sheetgate6b.mjs, run again on these bytes with --water or without, reads another " +
      "count of green tests, or leaves one of the faults uncaught with --plants.",
    numbers: [one("the coldest row", cold, "K"), one("the warmest row", warm, "K"), one("the top", top, "GPa"),
      one("the join", joinAt, "MPa"), one("nodes", nodes, "nodes"), one("elements", elements, "elements"),
      one("the file", bytes, "bytes"), num("tests green on the declared waters", declared, "tests", tests),
      num("tests green on this sheet", green, "tests", tests),
      num("faults caught on a declared water", caught, "faults", faults),
      num("faults caught on this sheet's readings", caught2, "faults", faults2)],
    native: label("The tests", "the pressed sheet"),
    use: { f8: ["test", "The gate's own arithmetic beside the builder's, with planted faults behind the tests."],
      f12: ["premise", "On this sheet the milestone's cube can press its own water until it freezes."] } });

  // ---- the two ices
  const control = own("control", "pressed.sheet", "the gate, with its planted faults");
  const [light, lighter] = get(/ice VII is (\d) to (\d)% too light, and both ices melt too cold/), F = "([\\d.]+)";
  const F4 = [F, F, F].join(", ") + ` and ${F}`;
  const less = get(new RegExp(`Ice VII is too light, by ${F4}% at 300 K and ${F4} GPa`));
  const [fits] = get(/Ice VI's weight fits, within ([\d.]+)% at 300 K\./);
  const [proportion] = get(/and the cell's proportion, ([\d.]+)\./);
  const [vi, vii] = [asked.vi, asked.vii].map((l) => ends(l.map((r) => r.T)).join(" to "));
  // the line on which ice Ih gives way to ice VI, from the coldest row to the liquid: its temperatures and pressures
  const cross = laid.line_tables.find(({ phases: [a, b] }) => a === 2 && b === 4).at;
  const [low, high] = ends(cross.map(([, p]) => p / 1e6)).map((x) => x.toFixed(0));
  const [from, until] = ends(cross.map(([T]) => T)).map((x) => x.toFixed(0));
  statement("pressed.ices", { found, about: "the water of the kernel's final law, pressed to 6.2 GPa between its " +
    "walk's own two walls",
    says: "Pressed between its walk's own two walls, the water of the kernel's final law turns to ice VI and to " +
      `ice VII, and no measured weight, heat or push is in it. At 300 K its ice VI weighs ${VI20.its} g/cm³ at 2.0 ` +
      `GPa and its ice VII ${VII507.its} at 5.07 GPa, where measurements have ${VI20.real} and ${VII507.real}.`,
    when: `${LAW} ${WALK} An ice's weight and energy are the difference of two thicknesses of one crystal, so no ` +
      `wall and no face is in them. Ice VI is read at ${word(count(sixes))} places from ${vi} K, and ice VII at ` +
      `${word(count(sevens))} from ${vii} K. No walk asks a liquid to freeze by itself. A crystal is laid, and ` +
      "beside its melt it grows where it is cold enough. Ice VI's crystal starts from the published places of its " +
      `ten waters and the published proportion of its cell, ${proportion}. The hydrogens stand as they were drawn. ` +
      `At 1.5 GPa ice VI weighs ${VI15.its}, beside ${VI15.real}, and it fits within ${fits}% at 300 K. Ice VII ` +
      `weighs ${VII35.its} at 3.5 GPa there, beside ${VII35.real}, and ${VII608.its} at 6.08, beside ` +
      `${VII608.real}. It is ${light} to ${lighter}% too light: four rows of its walks at 300 K and ` +
      `${list(less.slice(4))} GPa lie ${list(less.slice(0, 4))}% under the X-ray fit. On the sheet the liquid at ` +
      `305 K turns to ice VI at ${toSix.its} GPa, where the water cube page's real water does at ${toSix.page}. At ` +
      `300 K ice VI gives way to ice VII at ${toSeven.its} GPa, and there at ${toSeven.page}. From ${from} to ` +
      `${until} K ice Ih gives way to ice VI at ${low} to ${high} MPa. Real water has ices II and III there, and ` +
      `they are not walked. ${ERRORS} Ice VI's measured weight is of the fit of Journaux and others, 2020, and ice ` +
      "VII's of the X-ray fit of Frank, Fei and Hu, 2004, read at second hand.",
    grounds: [record6, sheet6, readings, list6, file("run", kernel("press6b.mjs"), "the program that walks"), ...wasm,
      brief, ...law, control],
    wrong_if: "Walks of either ice under this law by another program, or in a box pressed from all three sides, " +
      "read its weight at 300 K more than 1% off the one told here, or its crystal falls apart where it is told to " +
      "stand.",
    numbers: [...both("ice VI at 300 K and 2.0 GPa", VI20.its, "g/cm³"),
      one("ice VI at 2.0 GPa, measured", VI20.real, "g/cm³"), one("ice VI at 300 K and 1.5 GPa", VI15.its, "g/cm³"),
      one("ice VI at 1.5 GPa, measured", VI15.real, "g/cm³"),
      ...both("ice VII at 300 K and 5.07 GPa", VII507.its, "g/cm³"),
      one("ice VII at 5.07 GPa, by X-rays", VII507.real, "g/cm³"),
      one("ice VII at 300 K and 3.5 GPa", VII35.its, "g/cm³"),
      one("ice VII at 3.5 GPa, by X-rays", VII35.real, "g/cm³"),
      one("ice VII at 300 K and 6.08 GPa", VII608.its, "g/cm³"),
      one("ice VII at 6.08 GPa, by X-rays", VII608.real, "g/cm³"),
      ...both("the liquid at 305 K turns to ice VI at", toSix.its, "GPa"),
      ...both("ice VI at 300 K gives way to ice VII at", toSeven.its, "GPa")],
    native: label("The finding", "ice VI and ice VII"),
    use: { f12: ["premise", "What the cube's own water becomes under 60,000 atm, by its own walks and not by a " +
      "published table."] } });

  // ---- the liquid
  const [square, everywhere, besidePage] = get(new RegExp("From 0\\.21 to 1\\.0 GPa and 300 to 740 K it stands " +
    "within ([\\d.]+)% of the reference equation in the mean square and within ([\\d.]+)% everywhere\\. Over 1 GPa " +
    "it stands within ([\\d.]+)% of the page's real water\\."));
  const [off, within, near, worst, worstT, worstP] = get(new RegExp("Beside the \\d+ pressed liquids it is " +
    "([\\d.]+)% off in the mean square, and (\\d+) of them stand within ([\\d.]+)%\\. The largest miss is " +
    "([\\d.]+)%, at (\\d+) K and ([\\d.]+) GPa\\."));
  const [p1, p2] = ends(liquid.map((r) => r.p)).map((x) => x.toFixed(2));
  const kelvins = ends(liquid.map((r) => r.T)).join(" to ");
  const some = ["the liquid at 300 K and 0.3 GPa, g/cm³", "at 300 K and 0.5 GPa", "at 300 K and 0.7 GPa"].map(row);
  statement("pressed.liquid", { found, about: "the liquid of the kernel's final law under pressure, beside real " +
    "water and beside the function that its walks under 212.6 MPa gave",
    says: `Pressed to 1 GPa the liquid of the kernel's final law stands within ${everywhere}% of real water's ` +
      `weight, and within ${square}% in the mean square. The function that was fitted to its walks under ${joinAt} ` +
      `MPa, carried on to ${hard} GPa, stands ${off}% off ${liquids} pressed walks in the mean square.`,
    when: `${LAW} ${WALK} Real water's weight is of its reference equation, IAPWS-95, from ${joinAt} MPa to 1 GPa ` +
      `and 300 to 740 K. At 300 K the sheet has ${list(some.map((r) => r.its))} g/cm³ at 0.3, 0.5 and 0.7 GPa, and ` +
      `real water ${list(some.map((r) => r.real))}. Over 1 GPa the liquid stands within ${besidePage}% of the ` +
      `water cube page's real water, which is a published table. The ${liquids} walks stand from ${p1} to ${p2} ` +
      `GPa and from ${kelvins} K. Of them ${within} lie within ${near}% of the function carried on, and the ` +
      `farthest is ${worst}% off, at ${worstT} K and ${worstP} GPa. The sheet adds one number to that function. A ` +
      `liquid's weight is read from the height of its slab, less a thickness that the walls hide. ${ERRORS}`,
    grounds: [record6, sheet6, readings, list6, file("run", kernel("liquid6b.mjs"), "how a slab's height is read"),
      ...wasm, ...law, control, own("rests_on", "kept.water", "the function that is carried on")],
    wrong_if: "Boxes of this law with no walls, walked between 0.3 and 6.2 GPa, read the liquid's weight more than " +
      "2% off the sheet's, or to 1 GPa more than 2% off real water's.",
    numbers: [one("off real water to 1 GPa, at the most", everywhere, "%"),
      one("off real water to 1 GPa, mean square", square, "%"),
      one("off the page's real water over 1 GPa, at the most", besidePage, "%"),
      one("the function carried on, off the walks, mean square", off, "%"),
      one("the function carried on, off the walks, at the most", worst, "%"),
      num(`walks within ${near}% of the function carried on`, within, "walks", liquids)],
    native: label("The finding", "the liquid"),
    use: { f12: ["premise", "The cube's own liquid weighs right under pressure, and what misses is its ices."] } });

  // ---- the melting of both ices
  const seven = get(/The sheet has it (\d+) K too cold at 3\.5 GPa and (\d+) K at 5\.07\./);
  const six = get(/Ice VI melts too cold as well, by (\d+), (\d+) and (\d+) K at 1\.0, 1\.5 and 2\.0 GPa\./);
  [seven35, seven507, six1, six15, six2].forEach((r, k) => {
    const apart = count(r.real) - count(r.its.split(" ± ")[0]), said = [...seven, ...six][k];
    if (Math.abs(apart - count(said)) > 1) throw new Error(`${whose} has ${said} K for ${r.its} beside ${r.real}`);
  });
  const [fronts7, fronts6] = get(/Ice VII has (\d+) such fronts and ice VI (\d+), each at three pressures\./);
  const alone = (ice, ...at) => list(at.map((p) => tie(ice, p))
    .map((t) => `${t.read.toFixed(0)} ± ${t.error.toFixed(0)}`));
  const [narrow507, narrow35] = get(new RegExp("lowers the reading by some (\\d+) K at 5\\.07 GPa, some (\\d+) K " +
    "at 3\\.5 and none at 2\\.5\\. It is not laid in\\."));
  const span = (v) => ends(v.map(count)).join(" to ");
  statement("pressed.melting", { found, about: "where ices VI and VII of the kernel's final law melt",
    says: `Both pressed ices of the kernel's final law melt too cold. Ice VII melts at ${seven35.its} K at 3.5 GPa ` +
      `and at ${seven507.its} K at 5.07 GPa, where measurements have ${seven35.real} and ${seven507.real}. Ice VI ` +
      `melts at ${six1.its}, ${six15.its} and ${six2.its} K at 1.0, 1.5 and 2.0 GPa, where they have ${six1.real}, ` +
      `${six15.real} and ${six2.real}.`,
    when: `${LAW} ${WALK} The misses are ${span(seven)} K for ice VII and ${span(six)} K for ice VI. They count ` +
      "against the law or against its walk until their cause is found. A melting place is read by fronts: the " +
      "upper half of a crystal is melted, and the side that grows tells on which side of the line the place lies. " +
      `${fronts7} fronts of ice VII and ${fronts6} of ice VI, each at three pressures, are read by one law of ` +
      `growth an ice. Alone they give ${alone("vii", 3.5, 5.07)} K at 3.5 and 5.07 GPa, and ` +
      `${alone("vi", 1, 1.5, 2)} K at 1.0, 1.5 and 2.0. The sheet's lines join them with the weights and the ` +
      "energies of each ice. Ice VI's growth is seen in the energy alone, and ice VII's in the crystal's order " +
      "too. Ice VII's fronts stood on sides a little too narrow. By hand that lowers their reading by some " +
      `${narrow507} K at 5.07 GPa and some ${narrow35} K at 3.5, and it is not laid in. ${ERRORS} Ice VI's ` +
      "measured line is of the international equation of 2011, and ice VII's is Frank, Fei and Hu's, 2004, read at " +
      "second hand.",
    grounds: [record6, sheet6, readings, list6,
      file("run", kernel("readings6b.mjs"), "the law of growth and its fit"), ...wasm, brief, ...law,
      own("rests_on", "pressed.liquid", "the function that both ices are tied to"), control],
    wrong_if: "Larger or longer fronts of this law, or its free energies counted another way, put ice VII's " +
      "melting at 3.5 or 5.07 GPa, or ice VI's at 1.5 or 2.0, within 10 K of the measured one.",
    numbers: [one("ice VII melts at 3.5 GPa", seven35.its, "K"), one("measured at 3.5 GPa", seven35.real, "K"),
      ...both("ice VII melts at 5.07 GPa", seven507.its, "K"), one("measured at 5.07 GPa", seven507.real, "K"),
      ...[["1.0", six1], ["1.5", six15], ["2.0", six2]].flatMap(([p, r]) => [
        ...both(`ice VI melts at ${p} GPa`, r.its, "K"), one(`measured at ${p} GPa`, r.real, "K")]),
      num("fronts of ice VII", fronts7, "fronts"), num("fronts of ice VI", fronts6, "fronts")],
    native: label("The finding", "the melting"),
    use: { f12: ["limit", "Under a push the cube's own water freezes some tens of kelvins too cold, so its scenes " +
      "of these ices want more air than real water's."] } });

  // ---- the readings that the gate names, and the brief's test of one tie
  const bar = test("P7")[0].split("; ").map((x) => Number(x.split(" ")[0]));
  const red = P.filter((r) => Math.abs(r.errors_apart) > bar[r.what.startsWith("tie") ? 1 : 0]);
  const missed = [["the liquid at 300 K and 0.33 GPa", "g/cm³"], ["the liquid at 300 K and 0.72 GPa", "g/cm³"],
    ["ice VI's melting at 1.0 GPa", "K"]].map(([name, unit], i) => {
    const [reading, by, errors] = get(new RegExp(`- ${name.replace(".", "\\.")}: read ([\\d.]+ ± [\\d.]+) ${unit}, ` +
      "the function ([\\d.]+), (−?[\\d.]+) errors[;.]"));
    agree(name, reading, red[i].read, red[i].error);
    agree(name, by, red[i].function);
    agree(name, errors, red[i].errors_apart);
    return { name, unit, reading, by, errors };
  });
  same("readings over the bar", missed.length, red.length);
  const [rough, rest, calm, parts, pairs, calmer] = get(new RegExp("The four rows of the liquid at 300 K lie " +
    "([\\d.]+) of their errors off in the mean square, and the other (\\d+) rows ([\\d.]+)\\. Two walks there, 7 " +
    "MPa apart, part by ([\\d.]+) of their joint errors, and (\\w+) such pairs at warmer places by ([\\d.]+) at " +
    "the most\\."));
  const root = (l) => Math.sqrt(l.reduce((s, r) => s + (r.errors_apart ** 2), 0) / l.length);
  agree("the rows at 300 K", rough, root(liquid.filter((r) => r.T === 300)));
  agree(`the other ${rest} rows`, calm, root(liquid.filter((r) => r.T !== 300)));
  const [rise, line6] = get(new RegExp("The fronts of ice VI rise by (\\d+ ± \\d+) K from 1 to 2 GPa, and its " +
    "line, whose slope the weights and the heats give, by (\\d+)\\."));
  const [allowed, a35, a507, b25, b507, c25, c35, joint] = get(new RegExp("FP3 is missed\\. Tied to the liquid at " +
    "one pressure alone, ice VII's function gives the melting at the two others, and (\\d+) K from the fronts were " +
    "allowed\\. Tied at 2\\.5 GPa it melts (\\d+) K over them at 3\\.5 GPa and (\\d+) K over at 5\\.07\\. Tied at " +
    "3\\.5 it is (\\d+) K under at 2\\.5 and (\\d+) K over at 5\\.07\\. Tied at 5\\.07 it is (\\d+) K under at " +
    "2\\.5 and (\\d+) K under at 3\\.5\\. The farthest is ([\\d.]+) joint errors"));
  const ONE = [["2.5", "3.5", a35], ["2.5", "5.07", a507], ["3.5", "2.5", `-${b25}`], ["3.5", "5.07", b507],
    ["5.07", "2.5", `-${c25}`], ["5.07", "3.5", `-${c35}`]];
  statement("pressed.misses", { found, about: "where the pressed sheet of the kernel's own water misses its own " +
    "readings",
    says: `The pressed sheet misses ${word(red.length)} of the ${P.length} readings that it is laid of by more ` +
      `than its gate allows: the liquid at 300 K by ${missed[0].errors} errors at 0.33 GPa and by ` +
      `${missed[1].errors} at 0.72, where ${bar[0]} are allowed, and ice VI's melting at 1.0 GPa by ` +
      `${missed[2].errors}, where ${bar[1]} are. Tied to the liquid at one pressure alone, ice VII's function ` +
      `misses its melting at the two others by ${span([a35, a507, b25, b507, c25, c35])} K, where the brief ` +
      `allowed ${allowed}.`,
    when: "The gate names the three readings with their errors and stands red on them, and no bar is moved for " +
      `them. Errors count from the reading to the function. The liquid is read ${missed[0].reading} g/cm³ at 0.33 ` +
      `GPa, where the function has ${missed[0].by}, and ${missed[1].reading} at 0.72, where it has ` +
      `${missed[1].by}. Ice VI is read to melt at ${missed[2].reading} K, and the function has ${missed[2].by}. ` +
      `The four rows of the liquid at 300 K lie ${rough} of their errors off in the mean square, and the other ` +
      `${rest} rows ${calm}. Two walks there, 7 MPa apart, part by ${parts} of their joint errors, and ${pairs} ` +
      `such pairs at warmer places by ${calmer} at the most. So the slow slabs at 300 K tell their errors too ` +
      `small. The fronts of ice VI rise by ${rise} K from 1 to 2 GPa, and its line, whose slope its weights and ` +
      `energies give, by ${line6}. Tied at 2.5 GPa alone, ice VII's function melts ${a35} K over the fronts at 3.5 ` +
      `GPa and ${a507} K over at 5.07. Tied at 3.5 it melts ${b25} K under at 2.5 and ${b507} K over at 5.07, and ` +
      `tied at 5.07 it melts ${c25} K under at 2.5 and ${c35} K under at 3.5. The farthest is ${joint} joint ` +
      `errors, for the fronts at 2.5 GPa have one of ${tie("vii", 2.5).error.toFixed(0)} K. The brief then asks ` +
      "for the liquid's function to be read again, and that is not done.",
    grounds: [record6, sheet6, readings, gate, brief, control],
    wrong_if: "engine/kernel/sheetgate6b.mjs --water, run again on these bytes, names other readings than these " +
      `three, or sheet6b, given one tie of ice VII at a time, melts it within ${allowed} K of the fronts at both ` +
      "others from each of the three.",
    numbers: [...missed.flatMap((m) => [...both(`${m.name}, read`, m.reading, m.unit),
      one(`${m.name}, the function`, m.by, m.unit), one(`${m.name}, apart`, m.errors, "errors")]),
      num("readings over the gate's bar", red.length, "readings", P.length),
      ...ONE.map(([tied, at, k]) => num(`ice VII tied at ${tied} GPa alone, over the fronts at ${at}`, k, "K")),
      one("the brief's bar on them", allowed, "K")],
    native: label("The tests", "P7 and FP3"),
    use: { f12: ["limit", "Where the sheet under the cube's own pressed water parts from the walks it is laid " +
      "of."] } });

  // ---- the form that the liquid's weights lean on
  const [shift, shiftT, shiftP, shiftE, besideT, besideP] = get(new RegExp("The other forms under its bar move a " +
    "row by up to ([\\d.]+) g/cm³, at (\\d+) K and ([\\d.]+) GPa, and by up to ([\\d.]+) of its errors, at (\\d+) " +
    "K and ([\\d.]+) GPa\\. No row's error holds this\\."));
  const [farthest] = forms.farthest, inErrors = forms.farthest_in_errors.slice(0, 2);
  const equal = forms.forms.filter((f) => f.equal), told6 = inErrors.find((r) => r.kelvin === count(besideT));
  same("K, where a weight moves farthest", count(shiftT), farthest.kelvin);
  agree("the farthest shift", shift, farthest.g_cm3);
  agree("its pressure", shiftP, farthest.gpa);
  inErrors.forEach((r) => agree("the farthest shift in errors", shiftE, r.errors));
  agree("its pressure", besideP, told6?.gpa ?? NaN);
  const [leaves, carried] = get(/It leaves out ([\d.]+) where the present function carried on leaves ([\d.]+)\./);
  const over = laid.liquid_over.forms, turned = over.filter((x) => x.turned).length;
  agree("the form taken", leaves, laid.liquid_over.left_out);
  agree("the function carried on", carried, over.find((x) => !x.C2.length && !x.C3.length).left_out);
  statement("pressed.form", { found, about: "the form by which the weight of the kernel's pressed liquid is read",
    says: "The weights of the kernel's pressed liquid lean on a form that is chosen. The other forms that fit the " +
      `walks as well move a weight by up to ${shift} g/cm³, and by up to ${shiftE} of its errors. No error of a ` +
      "weight holds this.",
    when: "A wall hides a part of a slab's height. What it hides is one smooth function over all walks, and it is " +
      "fitted together with the liquid's volume. A form of that volume is judged by how far it misses the readings " +
      `when each is left out of its fit in turn. Of ${word(forms.forms.length)} forms ${word(equal.length)} miss ` +
      `by at most ${margin}% more than the best one, which is among them. They are taken as equal, and the one of ` +
      `the fewest numbers has the place. The weight that moves farthest stands at ${shiftT} K and ${shiftP} GPa. ` +
      `In their errors the one at ${inErrors[0].kelvin} K and ${inErrors[0].gpa.toFixed(2)} GPa and the one at ` +
      `${inErrors[1].kelvin} K and ${inErrors[1].gpa.toFixed(2)} GPa move farthest. The builder takes the function ` +
      `over ${joinAt} MPa by the same rule. Of ${over.length} forms it turns ${word(turned)} away, for the liquid ` +
      `would come back over an ice. The one that it takes misses the readings left out by ${leaves} of their ` +
      `errors in the mean square, and the older function carried on by ${carried}.`,
    grounds: [record6, file("run", moves, "this maker's own reading of the forms"), readings, sheet6,
      file("run", kernel("liquid6b.mjs"), "the forms, and the rule that takes one"),
      own("rests_on", "pressed.liquid", "the weights"), control],
    wrong_if: "The other forms of liquid6b.mjs, fitted again to the kept walks, move no weight by more than 0.01 " +
      "g/cm³ or by more than two of its errors.",
    numbers: [one("a weight moves by up to", shift, "g/cm³"), one("in its errors, by up to", shiftE, "errors"),
      num("forms that fit as well", equal.length, "forms", forms.forms.length),
      one("the builder's form, off the readings left out", leaves, "errors"),
      one("the older function carried on, off the same", carried, "errors")],
    native: label("What the build learned", "the form"),
    use: { f12: ["limit", "An error of the cube's pressed liquid that its numbers do not tell."] } });

  // ---- why the sheet begins colder than any face
  const [first, face, swells, warmStop] = get(new RegExp("The first sheet began at (\\d+) K, as the older one " +
    "does, and the page's faces end at (\\d+) K\\. Where 60,000 atm of air are let go over cold ice, ice VII turns " +
    "to ice VI and swells by a (\\w+) within a fraction of a second, and thin spray flies up and cools by several " +
    "kelvins in a tick\\. The read then has no answer, and the cube stopped at \\d+ to (\\d+) K\\."));
  const [goesOn] = get(/So the rows go on to (\d+) K, the coldest at which the liquid's function is sound\./);
  same("K, the coldest row", goesOn, cold);
  const [face1, face2] = get(new RegExp("\\| P10 60,000 atm let go in the cold, 9 a side \\| [^|]* \\| 0, 0 at " +
    "(\\d+) K and at (\\d+) K \\|"));
  const [coldFirst, offFew, offMost] = get(new RegExp("On the module as it stands the same scenes run to their end " +
    "on a sheet from (\\d+) K too, but ([\\d,]+) to ([\\d,]+) reads leave that sheet\\. None leaves this one, so " +
    "the colder rows stay\\."));
  same("K, the first sheet's cold end", coldFirst, first);
  const theirs = kernel(TIER.open.results), told = results("open").replaceAll("**", "").replaceAll("*", "");
  const [mended, stop, refused] = pick(told, new RegExp("A table that begins at 200 K is not cold enough\\. On " +
    "such a trial table the kernel's own water, let go over faces at (\\d+) K at 9 a side, stops at ([\\d.]+) s " +
    "with (\\d+) amounts refused\\. That was played on the first build,"), TIER.open.results);
  const [half, end] = pick(told, new RegExp("- Let go: every face at that temperature, the most air for \\d+ s, " +
    "([\\d,]+) atm for \\d+ s, (\\d+) atm for \\d+ s\\."), TIER.open.results);
  statement("pressed.cold_end", { found, about: "the cold end of the sheet of phases that the water cube's kernel " +
    "reads",
    says: "A sheet of water's phases needs a colder end than any face of the cube, or reads leave it. On a pressed " +
      `sheet that began at ${first} K the cube stopped where 60,000 atm of air were let go over cold ice, with no ` +
      `face under ${face} K. On the sheet from ${cold} K the same scene plays to its end with no read off it.`,
    when: `Ice VII turns to ice VI there and swells by a ${swells} within a fraction of a second. Thin spray flies ` +
      "up and cools by several kelvins in a tick, and the read then finds no state. The first sheet was played on " +
      `trial, over faces of ${face} to ${warmStop} K. On this one the air is let go over faces at ${face1} and at ` +
      `${face2} K, at 9 and at 15 cells a side, from 60,000 atm to ${half} and to ${end}. No amount is refused and ` +
      "no read leaves the sheet, on kernel_s6c.wasm. The sheet is not the whole cause. Published water's cube " +
      "breaks under fast rising air as well, and that module mends two causes in its read. Its first build had the " +
      `one that was found first, and on the sheet from ${first} K it stopped at ${stop} s with ${refused} amounts ` +
      `refused, over faces at ${mended} K. On the module as it stands the same scenes run to their end on a sheet ` +
      `from ${first} K too, but ${offFew} to ${offMost} reads leave it. So on this module the scenes do not need ` +
      `the colder rows, and their reads do. ${cold} K is the coldest row at which the liquid's function is sound. ` +
      `No walk stands under ${unwalked} K, and the rows there are for spray alone.`,
    grounds: [record6, file("run", theirs, "the module's own trials"), sheet6, table6, brief,
      own("rests_on", "open.rough", "the scenes on this sheet"), control],
    wrong_if: `On kernel_s6c.wasm a sheet that sheet6b lays of the same readings from ${first} K on plays the ` +
      `scene over faces at ${face1} and at ${face2} K with no read off it, or the sheet from ${cold} K does not.`,
    numbers: [one("the first sheet began at", first, "K"), one("the coldest face of the page", face, "K"),
      one("the sheet begins at", cold, "K")],
    native: label("What the build learned", "the cold end"),
    use: { f12: ["lesson", "What a sheet needs before the milestone's cube can play it under pressed air with no " +
      "read lost."] } });

  // ---- what is not done
  const [ices1, ices2] = get(/Real water has ices II, III and V between, from ([\d.]+) to ([\d.]+) GPa,/);
  statement("pressed.owed", { found, kind: "question", about: "what the kernel's pressed water still lacks",
    says: "Why do ices VI and VII of the kernel's final law melt too cold, and where do its ices II, III, V and " +
      "VIII stand?",
    when: `Ice VII melts ${span(seven)} K too cold and ice VI ${span(six)} K. Parts of the law were read anew at ` +
      "places of these walks, on trial and not in the repository, and no cause is found. Real water has ices II, " +
      `III and V from ${ices1} to ${ices2} GPa, and ice VIII in the cold where the sheet has ice VII. None of the ` +
      "four is walked. The liquid's function is not read again, as the brief asks where one tie of ice VII misses " +
      "the others. The errors of the pressed numbers hold no part of the older function's own.",
    grounds: [own("rests_on", "pressed.melting", "the miss"),
      own("rests_on", "pressed.misses", "the brief's bar on one tie"), record6, brief],
    wrong_if: "A record of the kernel's holds the cause with the melting places that it moves, and the four ices " +
      "on one sheet with these.",
    decided_by: "The law's parts solved again at places of ice VII and of its melt, until their sum moves the " +
      "melting by its miss or leaves the miss to the walk; and walks of ices II, III, V and VIII between the same " +
      "walls, laid on the sheet and read by the same gate.",
    native: label("Not done, and not claimed", "owed"),
    use: { f12: ["limit", "Until it is answered the cube's own water freezes at the wrong places under a push."] } });

  // the falls on the page's older table, and the pressure at which ice VI takes the place at their temperature
  const falls = results("shown").replaceAll("**", ""), fell = (re) => pick(falls, re, TIER.shown.results);
  const [tableEnd] = fell(/The own water's table ends at ([\d,]+) MPa\./);
  const [checked] = fell(/The walks behind the table read up to (\d+) MPa\./);
  const [fallAt, hardest, others] = fell(new RegExp("ice at (\\d+) K under \\d+ atm, thrown from wall to wall by " +
    "the page's own controls, met (\\d+) MPa in the run that is kept, and up to (\\d+) MPa in others"));
  const next = cross.findIndex(([T]) => T >= Number(fallAt)), [[Ta, pa], [Tb, pb]] = cross.slice(next - 1, next + 1);
  const gives = ((pa + (((pb - pa) * (fallAt - Ta)) / (Tb - Ta))) / 1e6).toFixed(0);
  link("kept.water", "led_to", "pressed.sheet", `The kept sheet's walks end at ${joinAt} MPa. The same law's water ` +
    `is walked on from there to ${hard} GPa, and the kept function stands under the join.`, "pressed");
  link("spread.walk", "led_to", "pressed.ices", "The walk with the width has two walls of springs. Here they move " +
    "until they press.", "pressed");
  link("pressed.cold_end", "led_to", "pressed.sheet", `The first pressed sheet began at ${first} K and stopped the ` +
    `cube. This one begins at ${cold} K.`, "pressed");
  link("pressed.sheet", "related", "open.rough", "The kernel's own water stood on this table in those trials. It " +
    "is in the repository now, so they can be repeated from here.", "pressed");
  link("pressed.ices", "qualifies", "shown.falls", `The table of those falls carries ice Ih on to ${tableEnd} MPa, ` +
    `with no walk beside it past ${checked}. By the pressed walks ice VI has the place over ${gives} MPa at the ` +
    `falls' ${fallAt} K. The hardest fall that is kept met ${hardest} MPa, and others met up to ` +
    `${others}.`, "pressed");
  link("pressed.misses", "qualifies", "pressed.sheet", "The sheet's functions go through its readings but for " +
    "three, and through ice VII's three melting places less well than the brief asks.", "pressed");
  link("pressed.form", "qualifies", "pressed.liquid", "The walks that the liquid is held to have weights that lean " +
    `on a chosen form, by up to ${shift} g/cm³.`, "pressed");
  link("pressed.melting", "led_to", "pressed.owed", "Both ices melt too cold, and no cause is found.", "pressed");
}

// ---- the two pressed ices' melting read again (S6b, second edition): an ice between two layers of its melt touches
// no wall. Such cores were walked with thin melts first and with thick ones after them. The thick ones give the
// melting places, and the thin ones and those of other sizes stand beside them as a check of size. The group
// `pressed` speaks of the first edition, at commit 1ca4778303, and its melting places come from ices on a wall. The
// second edition's walks, readings, sheet and results have taken those files' place, so that group is left out on
// this tree and its older records stand. This one tells what the second edition reads otherwise, with a link to each
// older record that it corrects or narrows. The older numbers are read from those records.
async function cores(res) {
  const whose = TIER.cores.results, found = since(res, TODAY), text = results("cores").replaceAll("**", "");
  const get = (re) => pick(text, re, whose), mine = (f) => kernel(`live5h/own/${f}`);
  const bin = path.join(ROOT, "docs/water-cube/sheet6b.bin"), walked = kernel("water_runs/pressed");
  const laid = read(mine("sheet6b.json")), asked = read(mine("pressed.json")), N = laid.numbers;
  const plainly = (x) => x.replace(/^\+/, "").replace("−", "-").replaceAll(",", "").replace(/^-(0(?:\.0+)?)$/, "$1"),
    count = (x) => Number(plainly(x));
  const one = (name, said, unit, of) => num(name, plainly(said), unit, of);
  const both = (name, said, unit) => said.split(" ± ").map((x, k) => one(k ? `${name}, its error` : name, x, unit));
  // a number of the results held to a number of the tier's files: no further off than its last decimal rounds
  const near = (x, value, more = 1e-9) =>
    Math.abs(count(x) - value) <= (0.5 * (10 ** -(x.split(".")[1]?.length ?? 0))) + more;
  const agree = (what, said, value, error) => {
    const [v, e] = said.split(" ± ");
    if (!near(v, value) || (e !== undefined && !near(e, error))) {
      throw new Error(`${whose} has ${said} for ${what}, and the files ${value} ± ${error}`);
    }
  };
  const same = (what, a, b) => { if (a !== b) throw new Error(`${whose} tells ${a} ${what}, and the files ${b}`); };
  const ends = (v) => [Math.min(...v), Math.max(...v)],
    span = (v) => [...new Set(ends(v.map((x) => (typeof x === "number" ? x : count(x)))))].join(" to ");
  const first = (x) => x.replace(/^./, (c) => c.toUpperCase());
  // a number of a record of the first edition
  const told = (name, what) => {
    const all = read(path.join(OUT, "records", `${EXP}.pressed.${name}.json`)).numbers;
    const of = (k) => all.find((n) => n.name === k)?.value;
    if (of(what) === undefined) throw new Error(`the record pressed.${name} has no number "${what}"`);
    return [of(what), of(`${what}, its error`)].filter(Boolean).join(" ± ");
  };

  // the finding's table: real water measured, the water cube page's real water, and this sheet
  const table = fs.readFileSync(res, "utf8").split("**Real water, measured**")[0].split("\n");
  const row = (name) => {
    const line = table.find((l) => l.startsWith(`| ${name} |`));
    if (!line) throw new Error(`${whose} has no row "${name}" in its finding`);
    const [real, page, its] = line.split("|").slice(2, -1).map((x) => x.trim());
    return { real, page, its };
  };
  const held = (name, key) => {
    const r = row(name);
    agree(name, r.its, N[key].value, N[key].error);
    return r;
  };
  const [six1, six15, six2] = [["ice VI melts at 1.0 GPa, K", 1], ["at 1.5 GPa", 1.5], ["at 2.0 GPa", 2]]
    .map(([name, p]) => held(name, `the liquid freezes at ${p} GPa`));
  const seven35 = row("ice VII melts at 3.5 GPa, K"), seven507 = held("at 5.07 GPa", "ice VII melts at 5.066 GPa");
  const toSix = held("the liquid turns to ice VI at 305 K, GPa", "the liquid turns to ice VI at 305 K: pressure");
  const toSeven = held("ice VI turns to ice VII at 300 K, GPa", "ice VI turns to ice VII at 300 K: pressure");
  const P = laid.pressed_readings, tie = (ice, p) => P.find((r) => r.what.startsWith(`tie ${ice},`) && r.p === p);
  agree("ice VII's melting at 3.5 GPa", seven35.its, tie("vii", 3.5).function);
  // the table of the melting places: what the fronts, the thin cores and the thick ones read, and the sheet beside
  // the thick ones. Where the thick cores show no place the table has `none`, pressed.json no tie, and the sheet its
  // own line
  const lines = fs.readFileSync(res, "utf8").split("\n"), cellsOf = (l) => l.split("|").slice(1, -1)
    .map((x) => x.trim());
  const tableOf = (head) => {
    const at = lines.indexOf(head);
    if (at < 0) throw new Error(`${whose} has no table "${head}"`);
    return lines.slice(at + 2, lines.indexOf("", at)).map(cellsOf);
  };
  // a table by the first words of its head, each row as its cells in the order of the columns that are named
  const columnsOf = (start, ...names) => {
    const [head, ...more] = lines.filter((l) => l.startsWith(start));
    if (!head || more.length) throw new Error(`${whose} has ${head ? "more than one" : "no"} table "${start}"`);
    const at = names.map((re) => cellsOf(head).findIndex((x) => re.test(x)));
    return tableOf(head).map((cells) => at.map((k) => cells[k]));
  };
  // the paragraph that the results have where ice VII's ties are laid over the thick cores' own places: what each is
  // laid over them by, and the ties
  const PM = "([−+]?[\\d.]+ ± [\\d.]+)", LAIDSO = new RegExp("The ties of ice VII at 3\\.5 and 5\\.07 GPa are laid " +
    `over the thick cores' own places\\. .{0,400}? stands over that of the ice of ten, ${PM} and ${PM} K, and the ` +
    `three errors are joined\\. So the ties are ${PM} and ${PM} K\\.`).exec(text)?.slice(1);
  const alikeTo = (x, [v, e]) => { const [a, b] = x.split(" ± "); return near(a, v) && near(b, e); };
  const six6 = columnsOf("| melting, K |", /^melting, K$/, /^the thin cores$/, /^the thick cores$/, /^the sheet$/,
    /^errors off /, /^the ties?\b/);
  const PLACED = [["vi", 1], ["vi", 1.5], ["vi", 2], ["vii", 2.5], ["vii", 3.5], ["vii", 5.07]].map(([ice, p], k) => {
    const [name, thin, said, its, off, laidAt] = six6[k], of = asked.ties.find((t) => t.a === ice && t.p === p),
      none = said === "none";
    if (!name.endsWith(`at ${p.toFixed(p === 5.07 ? 2 : 1)} GPa`)) {
      throw new Error(`${whose} has "${name}" where ice ${ice} at ${p} GPa is looked for`);
    }
    if (none === Boolean(of) || none !== (off === "")) throw new Error(`${whose} has ${said} for ice ${ice} at ` +
      `${p} GPa, and pressed.json ${of ? "a" : "no"} tie there`);
    if (none) return { ice, p, thin, its };
    // the table has the tie, or the thick cores' own place where a tie is laid off it. That one is held to this
    // maker's reading below
    if (laidAt) agree(`the tie of ice ${ice} at ${p} GPa`, laidAt, ...of.T);
    if (!LAIDSO) agree(`ice ${ice} by the thick cores at ${p} GPa`, said, ...of.T);
    agree(`ice ${ice} on the sheet at ${p} GPa`, its, tie(ice, p).function);
    agree(`ice ${ice}'s errors apart at ${p} GPa`, off, tie(ice, p).errors_apart);
    return { ice, p, said, thin, its, tied: alikeTo(said, of.T) };
  });
  same("melting places", PLACED.filter((x) => x.said).length, asked.ties.length);

  // the walks: all that are listed are kept, and the results count them
  const listed = read(path.join(walked, "units6b.json")).units;
  const files = fs.readdirSync(walked).filter((f) => f.endsWith(".json") && f !== "units6b.json").sort();
  const walks = files.map((f) => read(path.join(walked, f))), ofKind = (k) => walks.filter((w) => w.kind === k);
  const longest = (k) => Math.max(...ofKind(k).map((w) => w.ps));
  // the kinds of the thick cores, which the places are read from, and of the thin ones, for ices VII and VI, and of
  // the walks that take each further
  const THICK = ["thick", "thick6"], THIN = ["core", "core6"], SIZES = "size", further = (k) => `on${k}`;
  const [many, ps] = get(/(\d+) walks, ([\d,]+) ps together, give/);
  same("walks", count(many), walks.length);
  same("ps", count(ps), walks.reduce((s, w) => s + w.rows.length, 0));
  same("units", listed.length, walks.length);
  const [many7, many6, warmths, first7, first6, on7, on6] = get(new RegExp("There are (\\d+) such cores of ice VII " +
    "and (\\d+) of ice VI, at three pressures each and at ([\\w ]+?) temperatures a pressure\\. Each walks (\\d+) " +
    "ps for ice VII and (\\d+) ps for ice VI, and where ice is left it goes on from its last places, (\\d+) ps and " +
    "(\\d+) ps\\."));
  const kept6 = (of) => THICK.map(of).join();
  same("thick cores", `${many7},${many6}`, kept6((k) => ofKind(k).length));
  same("ps of a thick core", `${first7},${first6}`, kept6(longest));
  same("ps further", `${on7},${on6}`, kept6((k) => longest(further(k))));
  const heats = THICK.flatMap((k) => [...new Set(ofKind(k).map((w) => w.gpa))]
    .map((p) => new Set(ofKind(k).filter((w) => w.gpa === p).map((w) => w.kelvin)).size));
  same("temperatures a pressure", warmths, span(heats.map(String)));

  // this maker's own reading of the kept walks by readings6b.mjs's functions: the places by the thick cores and by
  // the thin ones, by either half of them and by the older fronts, what parts the two sets, the cores of ice VII by
  // their size, and what the order of those fronts does on the wall's side and on the melt's
  const all6 = createHash("sha256");
  files.forEach((f) => all6.update(sha(path.join(walked, f))));
  const R6 = await import(pathToFileURL(kernel("readings6b.mjs")).href);
  // the steps between two sets of ice VII's cores, by the reader's names, and the sets that each sets side by side
  const PAIRED = { "a box of 6 cells less one of 7, seven layers of melt": [["six", "thin"]],
    "the same, five layers of melt": [["narrow", "seven"]], "the same, both": [["six", "thin"], ["narrow", "seven"]],
    "a box of 7 cells with ten layers of ice less one of 8 with eight": [["seven", "eight"]],
      "a box of 6 cells less one of 8, eight layers of ice": [["lean", "eight"]],
    "ten layers of ice less eight, five layers of melt": [["narrow", "lean"]],
      "eighteen layers of ice less ten, seven layers of melt": [["deep", "six"]],
    "seventeen layers of melt less eleven": [["over", "thick"]],
      "five layers of melt less five": [["under", "narrow"]] };
  const reading = standing("cores_sides.json", false, { readings6b_sha256: sha(kernel("readings6b.mjs")),
    walks_sha256: all6.digest("hex"), pressed_sha256: sha(mine("pressed.json")) }, () => {
    const given = R6.walksOf(walked), all7 = R6.readOf(given), found6 = all7.melts,
      to = (x, d) => Number(x.toFixed(d));
    if (R6.textOf(R6.pressedOf(all7)) !== fs.readFileSync(mine("pressed.json"), "utf8")) {
      throw new Error("what the kept walks read here is not pressed.json");
    }
    const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
    const scatter = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length - 1) / v.length);
    const both6 = (v) => [mean(v), scatter(v)].map((x) => to(x, 4)), short = (v) => v.map((x) => to(x, 5));
    // a place that the law only carries on, more than ten kelvins outside the temperatures walked at its push, is
    // none
    const places = (m) => m.melts.map(({ p, T, error, walked: walked6, out }) => (out
      ? { gpa: p, kelvin: null, error: null, carried_on: [to(T, 2), to(error, 2)], walked: walked6 }
      : { gpa: p, kelvin: to(T, 2), error: to(error, 2) }));
    // the cores of ice VII by their size, each set by a law of growth of its own over the two pressures at which all
    // of them stand, and how much faster a face of the first set of a step grows than one of the second at like
    // temperatures. Beside a step stands what it comes to over the pairs with ice left in both cores, and the names
    // of the others: two ices of unlike thickness part most where the thinner one has melted through
    const by6 = all7.sizes, gone = (name) => PAIRED[name].flatMap(([a, b]) => by6.sets[a].F.flatMap((f) => by6.sets[b]
      .F
      .filter((g) => g.p === f.p && g.T === f.T && !(f.left && g.left))
        .map((g) => ({ gpa: f.p, kelvin: f.T, melted_through: [[a, f], [b, g]].filter(([, x]) => !x.left)
        .map(([x]) => x).join(" and ") }))));
    const other = {
      sets: Object.fromEntries(Object.entries(by6.sets).filter(([, { F }]) => F.length)
        .map(([name, { wide, ice, melt, one, F }]) => {
        const own6 = R6.meltsOf(F.filter((c) => c.p > 3), "vii");
        return [name, { cells_wide: wide, layers_of_ice: ice, layers_of_melt: melt, faces_read: one ? 1 : 2,
          cores: own6.walks.length, chi2: to(own6.chi2, 2), free: own6.free, places: places(own6) }];
      })),
      steps: Object.fromEntries(by6.steps.filter(({ all }) => all.pairs).map(({ name, by, all, left }) => [name,
        { pairs: all.pairs, faster: all.by.map((y) => to(y, 6)),
        by: by.map(({ p, slower, pairs: n }) => ({ gpa: p, pairs: n, faster: slower.map((y) => to(y, 6)) })),
        ice_left_in_both: { pairs: left.pairs, ...(left.pairs > 0 && { faster: left.by.map((y) => to(y, 6)) }) },
          others: gone(name) }])),
      // how far ice VII's ties stand over the thick cores' places, where ten layers of ice are too few
      ties_over: all7.lift.map(({ p, T, error }) => ({ gpa: p, kelvin: to(T, 2), error: to(error, 2) })),
    };
    const ices = found6.map((x) => {
      const [wall, melt, whole] = [[0, 4], [4, 10], [0, 10]].map((part) => R6.frontsOf(given, x.ice, part));
      const line = Object.fromEntries(x.melts.filter(({ out }) => !out).map(({ p, T }) => [p, T]));
      const lacks = (...l) => l.some(({ out }) => out);
      const off = (a, b) => a.melts.map((y, i) => (lacks(y, b.melts[i]) ? null
        : to((y.T - b.melts[i].T) / Math.hypot(y.error, b.melts[i].error), 4)));
      const chi = ({ chi2, free }) => ({ chi2: to(chi2, 2), free });
      // the places of one set of cores, and beside them those by its lower and its upper half and those of the older
      // fronts
      const setOf = (F, kinds) => {
        const [lower, upper, beside] = R6.besideOf(given, x.ice, F.Q, kinds).map(([, m]) => m);
        const without = F.melts.filter(({ out }) => out).map(({ p }) => ({ gpa: p, cores: F.walks
          .filter((c) => c.p === p).map(({ unit, T, order }) => ({ unit, kelvin: T, order: short(order) })) }));
        return { cores: F.walks.length, ...chi(F), pushed_over: to(mean(F.walks.map((c) => c.over)), 4),
          places: places(F), ...(without.length > 0 && { without_a_place: without }), lower: places(lower),
          upper: places(upper),
          lower_off_upper: off(lower, upper), fronts_by_the_melts_side: places(beside), fronts_off_cores: off(beside,
            F) };
      };
      const size = R6.sizeOf(given, x.ice);
      // which side of the melting a front stands on is told where the thick cores show a place
      const fronts = wall.map((f, i) => ({ unit: f.unit, kelvin: f.T, gpa: f.p, under: line[f.p] === undefined ? null
        : f.T < line[f.p],
        wall: short(f.order), melt: short(melt[i].order) }));
      const group = (under) => {
        const of = wall.map((f, i) => [f.order[0], melt[i].order[0]]).filter((_, i) => fronts[i].under === under);
        const [w, m] = [0, 1].map((k) => of.map((drifts) => drifts[k]));
        return { fronts: of.length, wall_falls_in: w.filter((d) => d < 0).length, wall: both6(w), melt: both6(m) };
      };
      return { ice: x.ice, thick: setOf(x, THICK), thin: setOf(size.thin, THIN),
        size: size.by.map(({ p, slower, pairs }, i) => {
          const [a, b] = [x, size.thin].map((m) => m.melts[i]), error = Math.hypot(a.error, b.error);
          return { gpa: p, pairs, face_melts_slower: slower.map((y) => to(y, 4)),
            ...(!lacks(a, b) && { kelvin_over: to(a.T - b.T, 2),
            error: to(error, 2), joint_errors: to((a.T - b.T) / error, 4) }) };
        }), one_law: chi(size.both), ...(x.ice === "vii" && other),
        fronts_by_all_slices: places(R6.meltsOf(whole, x.ice, x.Q)), under: group(true), over: group(false),
        fronts };
    });
    return { how: "this maker's own reading of the kept walks by readings6b.mjs's functions. The height of a front " +
      "is cut in ten slices: the first four are the wall's side and the other six the melt's. A drift is the slope " +
      "of the order in time, a ps, with its error. A mean of drifts stands with the scatter of that mean, and a " +
      "place with its error, K. Where the law puts a place more than ten kelvins outside the temperatures walked " +
      "at its push there is none: `carried_on` is what the law gives, `walked` the coldest and the warmest of " +
      "those cores, and `without_a_place` has their drifts. The fronts at such a push count on neither side of the " +
      "melting. `pushed_over` is how far the walls push over what is asked, GPa, in the mean over the cores. " +
      "Beside the places of the thick cores and of the thin ones stand those by their lower and their upper half, " +
      "and those of the older fronts by the melt's side, each with the same cores' rise of the speed. What stands " +
      "off is told in joint errors. `size` is the thick cores less the thin ones: how much slower a face melts at " +
      "like temperatures, angstrom a ps, and how far the place stands over. `one_law` holds both sets to one law " +
      "of growth, each drift as the speed of a face. `sets` has the cores of ice VII by their size at 3.5 and 5.07 " +
      "GPa, each set by a law of its own. `steps` is the speed of a face of the first set less that of the second " +
      "at like temperatures, angstrom a ps, over nought where the ice grows. `ice_left_in_both` is that step over " +
      "the pairs with ice left in both cores at the end, and `others` names the rest. `ties_over` is how far ice " +
      "VII's ties are laid over the thick cores' places", ices };
  });
  const [seven, six] = ["vii", "vi"].map((ice) => read(reading).ices.find((x) => x.ice === ice));
  const LINES = pick(flat(kernel("readings6b.mjs")), /const LINE = \{ vii: (\d+), vi: (\d+) \};/, "readings6b.mjs");
  const OWNPUSH = get(new RegExp("So each walk has the melting place of its own mean push, along a line of (\\d+) " +
    "K a GPa in ice VII and (\\d+) in ice VI\\."));
  same("K a GPa, the lines along which a walk's own push is told", OWNPUSH.join(), LINES.join());
  const PUSHED = ` The walls push by more than what is asked, by ${seven.thick.pushed_over.toFixed(2)} GPa in the ` +
    `mean over these cores of ice VII and by ${six.thick.pushed_over.toFixed(2)} over those of ice VI. So each ` +
    `walk is held to the melting place at its own mean push, along ${LINES[0]} K a GPa in ice VII and ${LINES[1]} ` +
    "in ice VI, and a place is told at the push that is asked.";
  const inK = ({ kelvin, error }) => `${kelvin.toFixed(0)} ± ${error.toFixed(0)}`, under6 = (p) => (p === 1 || p === 2
    ? p.toFixed(1) : String(p));
  // the places of a set and the pressures at which it has them: "402 ± 7 and 486 ± 2 K at 3.5 and 5.07 GPa"
  const has = (l) => l.filter((x) => x.kelvin !== null), gpas = (l) => list(l.map((x) => under6(x.gpa)));
  const lacking = (l) => (has(l).length < l.length ? " and show no place at " +
    `${gpas(l.filter((x) => x.kelvin === null))}` : "");
  const placesAt = (l, unit = " GPa") => `${list(has(l).map(inK))} K at ${gpas(has(l))}${unit}${lacking(l)}`;
  // the pressures at which ice VII's thick cores show no place
  const bare = seven.thick.places.filter((x) => x.kelvin === null);
  if (has(six.thick.places).length !== 3 ||
    bare.length > 1) throw new Error("other places are missing than one of ice VII's");

  const [digest] = get(/The law is tier S5a's, digest `([0-9a-f]{16})`\./);
  if (!laid.law.includes(digest)) throw new Error(`${whose} tells another law than sheet6b.json`);
  const LAW = `The law is S5a's, by its record ${digest}. No measured weight, heat or push of water enters it, a ` +
    "walk or the sheet.";
  const [hot] = get(new RegExp("The middle waters of a crystal are held at their places while the others melt at " +
    "([\\d,]+) K, and then all are let go: a core\\."));
  const [melt7, melt6] = get(new RegExp("Each of its two melts is some (\\d+) Å thick beside ice VII and (\\d+) Å " +
    "beside ice VI\\."));
  const [melt12] = get(/their melts were thin, some (\d+) Å each\./);
  const CORE = "A core is an ice between two layers of its melt. The middle waters of a crystal are held while the " +
    `others melt at ${hot} K, and then all are let go. So the ice touches no wall, and both of its faces are fronts.`;
  const only = (k, what) => {
    const all = [...new Set(ofKind(k).map(what))];
    if (all.length !== 1) throw new Error(`the kept walks of the kind ${k} differ: ${all.join(" and ")}`);
    return all[0];
  };
  const [thick7, thick6, thin7, thin6] = [...THICK, ...THIN].map((k) => big(only(k, (w) => w.n)));
  // the walks of some kinds of cores that the kernel stopped before their time, by the list. A kind has one time, the
  // longest of its walks
  const stopped = (kinds, whose6) => {
    const soon = kinds.flatMap((k) => [k, further(k)]).flatMap((k) => {
      const v = listed.filter((u) => u.kind === k).map((u) => u.ps), whole = Math.max(...v);
      return v.filter((x) => x < whole).map((x) => ({ x, whole }));
    });
    if (!soon.length) return "";
    const alone1 = soon.length === 1, their = alone1 ? "its" : "their",
      wholes = [...new Set(soon.map(({ whole }) => whole))].sort((a, b) => a - b);
    const times = wholes.map((whole) => {
      const v = soon.filter((y) => y.whole === whole).map(({ x }) => x),
        after = `after ${[...new Set(ends(v))].join(" to ")} of ${their} ${whole} ps`;
      return wholes.length > 1 ? `${word(v.length)} ${after}` : after;
    });
    return ` ${first(word(soon.length))} of ${whose6} ended sooner, ${list(times)}, for the kernel stops where a ` +
      "molecule has more partners than its pass has room for.";
  };
  const WALK = "The waters are rigid and are walked by coins at a step of 5 fs, each at its own widths, between " +
    "two walls of springs that push with what is asked.";
  const ERRORS = `An error is the scatter of ${laid.pressed_draws.made} drawings of the pressed readings, and it ` +
    "holds no part of the older function's own.";
  const record6 = file("run", res, "the record of the readings");
  const brief = file("source", kernel("briefs/PRESSED.md"), "the brief, with the rule of the reading in its part 8");
  const sheet6 = file("run", mine("sheet6b.json"), "the sheet's functions and numbers, and its readings beside them");
  const readings = file("run", mine("pressed.json"), "what the kept walks read");
  const list6 = file("run", path.join(walked, "units6b.json"), "the units, a line each; their walks stand beside it");
  const own6 = file("run", reading, "this maker's own reading of the kept walks, front by front");
  const reader = file("run", kernel("readings6b.mjs"), "the reader: the law of growth and its fit");
  const wasm = file("run", kernel("kernel_s5a.wasm"), "the module that walks the cores and the fronts");
  const law = [own("rests_on", "final.line", "the law"), own("rests_on", "spread.walk", "the walk with the width")];
  const label = (part, name) => ({ id: `S6B_RESULTS.md, ${part}`, label: name });

  // ---- why the fronts told too low
  const [slices, fronts] = get(new RegExp("Read apart, the (\\w+) slices on the wall lose order in all (\\d+) of " +
    "them, on both sides of the melting line\\."));
  const X = "([+−]?[\\d.]+ ± [\\d.]+)";
  // where no place is read, no front stands under one or over it, and the text says so
  const NOFRONTS = bare.length ? ` Its fronts at ${gpas(bare).replaceAll(".", "\\.")} GPa are in none of these ` +
    "means, for no place is read there\\." : "";
  const moves = get(new RegExp(`In ice VII the wall's side falls by ${X} a ps under the melting places and by ${X} ` +
    `over them, and the melt's side moves by ${X} and ${X}\\.${NOFRONTS} In ice VI the wall's side falls by ${X} ` +
    `and ${X}, and the melt's side moves by ${X} and ${X}\\.`));
  const every = [seven, six].flatMap((x) => x.fronts), aside = every.filter((x) => x.under === null);
  same("slices on the wall", WORDS.indexOf(slices), 4);
  same("fronts whose wall's side loses order", count(fronts), every.filter(({ wall: [d] }) => d < 0).length);
  same("fronts", count(fronts), every.length);
  [seven, six].forEach((x, i) => [x.under, x.over].forEach((g, k) => {
    agree("the wall's side", moves[(4 * i) + k], -g.wall[0], g.wall[1]);
    agree("the melt's side", moves[(4 * i) + 2 + k], g.melt[0], g.melt[1]);
  }));
  const small = every.filter(({ wall: [d, error] }) => Math.abs(d) < error).length;
  // how much warmer the same fronts melt by the side of their melt alone than by their whole height
  const best = [seven, six].map((x) => {
    const pairs = x.thick.fronts_by_the_melts_side.map((melt, i) => ({ gpa: melt.gpa, melt,
      whole: x.fronts_by_all_slices[i] }))
      .filter(({ melt, whole }) => has([melt, whole]).length === 2);
    const far = ({ melt, whole }) => Math.hypot(melt.error, whole.error);
    return pairs.reduce((p, q) => (far(q) < far(p) ? q : p));
  });
  if (!best.every(({ melt, whole }) => melt.kelvin > whole.kelvin)) throw new Error("a front by its whole height " +
    `melts no colder: ${JSON.stringify(best)}`);
  const goes = (d) => `${d.startsWith("−") ? "falls" : "rises"} by ${d.replace(/^[+−]/, "")}`;
  const [w7, o7, m7, n7, w6, o6, m6, n6] = moves;
  const molten = walks.filter((w) => w.kind === "front" && R6.moltenAt(w)).length;
  same("fronts of ice VII", seven.fronts.length + molten, ofKind("front").length);
  if (aside.some((x) => x.gpa !== bare[0]?.gpa)) throw new Error("a front stands on neither side of the melting at " +
    "a pressure where the cores show a place");
  const ASIDE = !aside.length ? "" : ` The ${aside.length} fronts of ice VII at ${gpas(bare)} GPa are in none of ` +
    "these means, for the thick cores show no melting place there.";
  // the places of the same fronts read in two ways, told with their pressures again only where those differ
  const twoWays = ({ fronts_by_all_slices: a, thick: { fronts_by_the_melts_side: b } }, how) => `${placesAt(a)}, ` +
    `and ${how}${gpas(has(a)) === gpas(has(b)) ? list(has(b).map(inK)) : placesAt(b)}`;
  statement("cores.wall", { found, about: "an ice that stands on a wall of the kernel's walk, beside its own melt",
    says: "An ice that stands on a wall of the kernel's walk loses order there on both sides of its melting line, " +
      `so a front that is read by its whole height melts too cold. All ${fronts} kept fronts lose order on the ` +
      `wall's side. By the side of their melt alone the same fronts melt at ${inK(best[0].melt)} K in ice VII at ` +
      `${under6(best[0].gpa)} GPa, where their whole height gives ${inK(best[0].whole)}, and at ` +
      `${inK(best[1].melt)} K in ice VI at ${under6(best[1].gpa)} GPa, where it gives ${inK(best[1].whole)}.`,
    when: `${LAW} ${WALK} A front is a crystal whose lower part stands on a wall under its own melt. Its height is ` +
      `cut in ten slices: ${slices} on the wall, and six over them on the melt's side. A drift is the slope of the ` +
      `order in time. In ${small} of the ${fronts} fronts the fall on the wall's side is smaller than its own ` +
      "error, and its sign is the same in all. The numbers here are means over some fronts, each with the scatter " +
      `of that mean. Under the places where the thick cores melt, the wall's side of ${seven.under.fronts} fronts ` +
      `of ice VII falls by ${w7} a ps, and the melt's side ${goes(m7)}. Over them the wall's side of ` +
      `${seven.over.fronts} fronts falls by ${o7}, and the melt's side ${goes(n7)}. In ice VI the wall's side of ` +
      `${six.under.fronts} fronts falls by ${w6} under those places, and the melt's side ${goes(m6)}. Over them ` +
      `that of ${six.over.fronts} falls by ${o6}, and the melt's side ${goes(n6)}.${ASIDE} By the order of their ` +
      `whole height the fronts of ice VII melt at ${twoWays(seven, "by the melt's side at ")}. Those of ice VI ` +
      `melt at ${twoWays(six, "by the melt's side at ")}. These places are read by the order alone, with the thick ` +
      "cores' own rise of the speed with the temperature. The first edition read the energy too. " +
      `${first(word(molten))} fronts more of ice VII have molten whole and are left out.`,
    grounds: [record6, own6, reader, list6, wasm, brief, ...law],
    wrong_if: "Fronts of either ice, walked anew under the places where the thick cores melt, keep the order of " +
      "the four slices on the wall in the mean, or the kept fronts of an ice, read by their whole height, melt no " +
      "colder at the push told here than by the side of their melt.",
    numbers: [num("fronts that lose order on the wall's side", fronts, "fronts", fronts),
      num("fronts whose fall there is smaller than its own error", small, "fronts", fronts),
      ...both("ice VII under its melting, the wall's side loses", w7, "of the order a ps"),
      ...both("ice VII over its melting, the wall's side loses", o7, "of the order a ps"),
      ...both("ice VI under its melting, the wall's side loses", w6, "of the order a ps"),
      ...both("ice VI over its melting, the wall's side loses", o6, "of the order a ps"),
      ...["VII", "VI"].flatMap((ice, k) => [["melt", "the melt's side"], ["whole", "their whole height"]]
        .flatMap(([by, name]) =>
        both(`ice ${ice}'s fronts melt at ${under6(best[k].gpa)} GPa by ${name}`, inK(best[k][by]), "K")))],
    native: label("What the build learned", "the wall"),
    use: { f12: ["lesson", "How the melting of the cube's own ices was read too cold, and what a reading of it has " +
      "to leave out."] } });

  const shifted = seven.ties_over, tiesNow = [["vii", seven], ["vi", six]].flatMap(([ice, x]) => has(x.thick.places)
    .map(({ gpa, kelvin, error }) => {
    const more = (ice === "vii" && shifted.find((y) => y.gpa === gpa)) || { kelvin: 0, error: 0 };
    return { ice, gpa, place: kelvin + more.kelvin, error: Math.hypot(error, more.error),
      said: asked.ties.find((t) => t.a === ice && t.p === gpa).T };
  }));
  const astray = tiesNow.filter(({ place, error, said: [T, e] }) => Math.abs(T - place) > 0.06 ||
    Math.abs(e - error) > 0.06).map(({ gpa, ice }) => `${gpa} GPa in ice ${ice.toUpperCase()}`);
  if (astray.length) throw new Error(`the ties at ${list(astray)} are neither the thick cores' places nor those ` +
    "with what a thicker ice adds");
  if (Boolean(shifted.length) !== Boolean(LAIDSO)) throw new Error("ice VII's ties stand over the thick cores' " +
    `places by ${JSON.stringify(shifted)}, and ${whose} has ${LAIDSO ? "a" : "no"} paragraph on ties that are laid ` +
    "over the thick cores' own places");
  const RISEN = shifted.map(({ gpa, kelvin, error }, i) => {
    const by = LAIDSO[i].replace("+", ""), at = LAIDSO[i + shifted.length];
    agree(`the shift of the tie at ${gpa} GPa`, by, kelvin, error);
    agree(`the tie at ${gpa} GPa`, at, ...asked.ties.find((t) => t.a === "vii" && t.p === gpa).T);
    return { by, at, gpa };
  });
  const OFTEN = `by what the place of an ice of ${seven.sets.deep.layers_of_ice} layers stands over that of one of ` +
    "ten";
  const MOVED = !RISEN.length ? "" : ` The ties of ice VII at ${gpas(RISEN)} GPa are laid over the thick cores' ` +
    `own places by ${list(RISEN.map((x) => x.by))} K, ${OFTEN}. With the errors joined they are ` +
    `${list(RISEN.map((x) => x.at))} K.`;
  // what speaks against the shift: the thick cores hold to one law of growth, and the set that the thicker ice is set
  // beside does not
  const chi = ({ chi2, free }) => `${chi2.toFixed(0)} for ${free}`, beside6 = seven.sets.six;
  const MAYBE = new RegExp("The shift may be more than the thick cores need: they hold to their one law of growth, " +
    "with a chi2 of (\\d+ for \\d+), and the ice of ten layers under \\d+ Å does not, with (\\d+ for \\d+)\\.")
    .exec(text);
  if (MAYBE) same("chi2, the thick cores and the ice of ten layers that the thicker one is set beside",
    `${MAYBE[1]}, ${MAYBE[2]}`, `${chi(seven.thick)}, ${chi(beside6)}`);
  const TOOFAR = RISEN.length && MAYBE ? " That shift may be more than the thick cores need. They hold to their " +
    `one law of growth, with a chi2 of ${chi(seven.thick)}, and the ice of ten layers that stood beside the ` +
    `thicker one does not, with ${chi(beside6)}.` : "";
  const TIEDBY = RISEN.length ? "which give the sheet its ties" : "which the sheet is tied to";
  const BYTIES = RISEN.length ? `${MOVED} The first bar, the fourth and the last are read by those ties.` : "";
  const RAISED = RISEN.length ? ", ice VII's moved for what a thicker ice does," : ",";
  const NORICE = RISEN.length ? `, and neither is what an ice of ${seven.sets.deep.layers_of_ice} layers still does`
    : "";
  const ICELEFT = RISEN.length ? ` An ice VII of ${seven.sets.deep.layers_of_ice} layers melts later than one of ` +
    `ten, and whether ${seven.sets.deep.layers_of_ice} are enough is not read.`
    : " Ten layers of ice VII are enough within the errors.";
  const OVERTHEM = RISEN.length ? ` An ice of ${seven.sets.deep.layers_of_ice} layers melts later than one of ten, ` +
    "so ice VII's ties are laid over those places." : "";
  PLACED.filter(({ said, tied }) => said && !tied).forEach(({ ice, p, said }) => {
    const { kelvin, error } = (ice === "vi" ? six : seven).thick.places.find((y) => y.gpa === p);
    agree(`ice ${ice} by the thick cores at ${p} GPa`, said, kelvin, error);
  });
  // the places that the thick cores give by themselves: the table's, and this maker's own reading where a tie is laid
  // off one
  const [alone6, alone7] = [six, seven].map((x) => has(x.thick.places).map(({ gpa, kelvin, error }) => {
    const { said } = PLACED.find((y) => y.ice === x.ice && y.p === gpa), [T, wideness] = said.split(" ± ").map(count);
    return { gpa: under6(gpa), said: Math.max(Math.abs(T - kelvin), Math.abs(wideness - error)) < 0.06 ? said
      : `${kelvin.toFixed(1)} ± ${error.toFixed(1)}` };
  }));

  // ---- how thick a melt a core wants
  const X3 = `${X}, ${X} and ${X}`, SOME = `(${X.slice(1, -1)}(?:(?:, | and )${X.slice(1, -1)})*)`,
    parted = (x) => x.split(/, | and /);
  const slower = get(new RegExp(`a face of the thick cores of ice VII melts slower by ${X3} Å a ps at the three ` +
    "pressures\\."));
  const [thickest, over7, thinnest, at7, over6, at6] = get(new RegExp("The thick cores of ice VII, with (\\d+) Å " +
    `of melt on either side, stand ${SOME} K over the thin ones, with (\\d+) Å, at ([\\d., and]+) GPa, and ice ` +
    `VI's stand ${SOME} K over at ([\\d., and]+)\\.(?= )`));
  same("Å of melt", `${thickest},${thinnest}`, `${melt7},${melt12}`);
  slower.forEach((x, i) => agree("a face of ice VII, slower", x, ...seven.size[i].face_melts_slower));
  const apart2 = [[seven, over7, at7], [six, over6, at6]].map(([x, said, at]) => {
    const l = x.size.filter((y) => y.kelvin_over !== undefined);
    same("GPa, where both sets of cores show a place", at, gpas(l));
    return l.map((y, i) => { agree("the thick cores' places over the thin ones'", parted(said)[i], y.kelvin_over,
      y.error); return { ...y, said: parted(said)[i], at: under6(y.gpa) }; });
  });
  const [apart7, apart6] = apart2;
  PLACED.forEach(({ ice, p, thin }) => {
    const { kelvin, error } = (ice === "vi" ? six : seven).thin.places.find((y) => y.gpa === p);
    agree(`ice ${ice} by the thin cores`, thin, kelvin, error);
  });
  same("chi2, both sets of ice VII by one law",
    ...[get(/One law of growth does not hold both sets: its chi2 is (\d+ for \d+)\./)[0], chi(seven.one_law)]);
  const [alike6, chi6] = get(new RegExp("In ice VI a face of the two sets moves alike, within ([\\d.]+) joint " +
    "errors, and one law holds both: chi2 (\\d+ for \\d+)\\."));
  const far6 = Math.max(...six.size.map(({ face_melts_slower: [d, e] }) => Math.abs(d) / e)),
    places6 = Math.max(...apart6.map((x) => Math.abs(x.joint_errors)));
  agree("a face of ice VI in the two sets", alike6, far6);
  same("chi2, both sets of ice VI by one law", chi6, chi(six.one_law));
  // a crystal's box: its cells along a side and up
  const boxes = [THICK[0], THIN[0]].map((k) => only(k, (w) => `${w.na} × ${w.na} × ${w.nz}`));
  const minus = (x, d) => (Math.abs(x) < 0.5 * (10 ** -d) ? 0 : x).toFixed(d).replace("-", "−"),
    pm = (x, e, d) => `${minus(x, d)} ± ${e.toFixed(d)}`;
  // the pressures at which ice VII's place is further off than its error, and those at which it is not
  const told7 = apart7.filter((x) => x.joint_errors > 1), not7 = apart7.filter((x) => !told7.includes(x));
  if (!told7.some((x) => x.face_melts_slower[0] > 2 * x.face_melts_slower[1])) {
    throw new Error(`thick melts move ice VII by ${over7} K: no reading of size`);
  }
  // the sets of ice VII's cores by their size: each row of the results' table is one set of this maker's own reading,
  // found by its box, its cores and its places
  const wide6 = tableOf(lines.find((l) => l.startsWith("| cores of ice VII |"))),
    at6s = cellsOf(lines.find((l) => l.startsWith("| cores of ice VII |")));
  const column = (re) => at6s.findIndex((x) => re.test(x)), [cCells, cIce, cMelt, cMany] = [/^cells wide/,
    /^layers of ice/, /^melt beside a face/, /^cores$/].map(column);
  const rowOf = ([name, its]) => {
    const l = wide6.filter((x) => count(x[cCells]) === its.cells_wide && count(x[cIce]) === its.layers_of_ice &&
      count(x[cMany]) === its.cores && its.places.every((y, k) => {
      const [T, e] = x.at(k - 2).split(" ± ");
      return y.kelvin === null ? T === "none" : near(T, y.kelvin, 0.006) && near(e, y.error, 0.006);
    }));
    if (l.length !== 1) throw new Error(`${l.length} rows of the table of sizes in ${whose} are the set "${name}" ` +
      "of the kept walks");
    return [name, { ...its, melt: l[0][cMelt] }];
  };
  const byName = Object.fromEntries(Object.entries(seven.sets).map(rowOf)), sets = Object.values(byName);
  same("sets of cores", wide6.length, sets.length);
  const thickOf = new Map(sets.map((x) => [x.layers_of_melt, x.melt]));
  sets.forEach((x) => same(`Å for ${x.layers_of_melt} layers of melt`, x.melt, thickOf.get(x.layers_of_melt)));
  same("Å of the thin cores' melts and of the thick ones'", [byName.thin.melt, byName.thick.melt].join(),
    [melt12, melt7].join());
  // a step between two sets: how much higher a face's speed stands in the first, over nought where the ice grows. The
  // results tell each by its number
  const step = (name) => {
    const { pairs, faster: [d, e], ice_left_in_both: rest, others } = seven.steps[name],
      told6 = ([x, y]) => `${Math.abs(x).toFixed(3)} ± ${y.toFixed(3)}`, said = told6([d, e]);
    if (!text.includes(said)) throw new Error(`${whose} nowhere has ${said}, the step "${name}" of the kept walks`);
    const way = d < 0 ? "lower" : "higher", held = Math.abs(d) <= 2 * e;
    // a step past two of its errors is told with their number
    return { said, way, pairs, held, rest, others, tells: `${said} ${way}`,
      over: `${held ? "" : `${(Math.abs(d) / e).toFixed(1)} errors `}over ${pairs}`,
      faster: `${d < 0 ? "−" : ""}${said}`,
      alone: rest.faster && `${told6(rest.faster)} ${rest.faster[0] < 0 ? "lower" : "higher"}`,
        alone_held: !rest.faster || Math.abs(rest.faster[0]) <= 2 * rest.faster[1] };
  };
  const [W12, W8, W, W78, L8, N8, D18, U29, C8] = Object.keys(PAIRED).map(step);
  same("steps between sets", Object.keys(seven.steps).length, Object.keys(PAIRED).length);
  // what follows from each, by the rule in the brief's part 8: the width at 6 and 7 cells and the melt of 19 Å have
  // to stand for the ties to be the thick cores' own
  const [WORDWIDTH] = get(/The box's width ([^.]*)\./);
  if (!WORDWIDTH.startsWith("is cleared") || ![W, U29, C8].every((x) => x.held)) {
    throw new Error(`${whose} says that the box's width ${WORDWIDTH}, and the kept walks have ` +
      `${[W, U29, C8].map((x) => x.faster).join("; ")}`);
  }
  if ((!D18.held && D18.way === "higher") !== Boolean(RISEN.length)) throw new Error("a thicker ice melts " +
    `${D18.tells} Å a ps, and ice VII's ties are ${RISEN.length ? "" : "not "}laid over the thick cores' places`);
  if (D18.held && !/ten layers of ice are enough within the errors/.test(text)) throw new Error(`${whose} does not ` +
    `say that ten layers of ice are enough, and the kept walks have ${D18.faster}`);
  const SIX8 = `With ices of ${word(byName.lean.layers_of_ice)} layers it is ${L8.tells} in a box of 6 cells than ` +
    `in one of 8, ${L8.over}${L8.held ? "" : ", so a box of 8 cells parts from one of 6 at like heights"}.`;
  const BOX = `In a box of 6 cells a face's speed is ${W.said} Å a ps ${W.way} than in one of 7, over ${W.pairs} ` +
    `pairs: ${W12.tells} with melts of ${byName.six.melt} Å, ${W12.over}, and ${W8.tells} with melts of ` +
    `${byName.narrow.melt}, ${W8.over}. ` +
    `${SIX8}${[W, W12, W8, L8].every((x) => x.held) ? " Each of these steps is within two of its errors." : ""}`;
  const MELT = `Beside ${byName.over.melt} Å of melt it is ${U29.tells} than beside ${melt7}, ${U29.over}. Those ` +
    `faces are the upper ones of ices set low in their box. The lower ones, with ${byName.under.melt} Å, are the ` +
    `control: they are ${C8.tells} than faces with ${byName.narrow.melt} Å on either side, ${C8.over}.`;
  // the steps between two ices of unlike thickness. The step to the boxes of eight cells holds the width as well, for
  // want of room, and the results say where it sits: in the warmest cores, whose ice melted through
  const gone8 = W78.others, warmest = seven.sets.eight.places.every(({ gpa }) => {
    const heats8 = ofKind(SIZES).filter((w) => w.gpa === gpa && w.na === byName.eight.cells_wide)
      .map((w) => w.kelvin), there = gone8.filter((x) => x.gpa === gpa).map((x) => x.kelvin);
    return there.every((T) => heats8.filter((x) => x > T).every((x) => there.includes(x)));
  });
  if (!W78.held && !(W78.alone_held && gone8.length && warmest)) throw new Error("the step to the boxes of 8 cells " +
    `does not sit in the warmest cores alone: ${JSON.stringify(W78.rest)}`);
  const ROOM = `A box of 8 cells has room for an ice of ${word(byName.eight.layers_of_ice)} layers and not of ten, ` +
    `for the module lays 1,200 waters at the most. In one of 7 with ten layers the speed is ${W78.tells} than ` +
    `there, ${W78.over}.`;
  const INSIX = `In boxes of 6 cells it is ${N8.tells} on ten layers of ice than on ` +
    `${word(byName.lean.layers_of_ice)}, with melts of ${byName.narrow.melt} Å, ${N8.over}, and ${D18.tells} on ` +
    `${word(byName.deep.layers_of_ice)} than on ten, with melts of ${byName.deep.melt} Å, ${D18.over}.`;
  // those that stand past two of their errors, named as such before they are told, and after it what they come to
  // over the pairs in which neither ice melted through
  const PAST = [W78, N8, D18].filter((x) => !x.held), one6 = PAST.length === 1;
  const STANDPAST = one6 ? "step stands past two of its errors, and in it the ice's thickness differs"
    : "steps stand past two of their errors, and in each the ice's thickness differs";
  const BYICE = PAST.length ? `${first(word(PAST.length))} ${STANDPAST}. ` : "";
  const SITS = PAST.every((x) => x.alone_held) ? `${one6 ? "This step sits" : "Each of these steps sits"} in the ` +
    "pairs in which an ice melted through before its walk ended. Over those with ice left in both"
    : "Over the pairs with ice left in both";
  const ALONE = !PAST.length ? "" : ` ${SITS} ${one6 ? "it is" : "they are"} ` +
    `${list(PAST.map((x) => `${x.alone}`))}, over ${list(PAST.map((x) => String(x.rest.pairs)))}.`;
  const DEEP18 = `an ice of ${word(byName.deep.layers_of_ice)} layers`;
  const UNLESS = D18.held ? `${DEEP18} in place of ten moves it by more than two errors` : `a face on ${DEEP18} ` +
    `melts ${D18.way === "higher" ? "no slower" : "no faster"} than one on an ice of ten`;
  const LATER = "So the steps come of ices that melt through, and the law of growth goes through such cores as " +
    `well.${MOVED}${TOOFAR} The brief's rule asks for the shift, and that rule was set before a row of the ices of ` +
    `${word(byName.deep.layers_of_ice)} layers was read.`;
  const SOONER = "So a thicker ice melts sooner, and by the brief's rule nothing is moved for it.";
  const ENOUGH = D18.held ? "So ten layers of ice are enough within the errors." : D18.way === "higher" ? LATER
    : SOONER;
  const ICE = `${BYICE}${ROOM} ${INSIX}${ALONE} ${ENOUGH}`;
  const more7 = ofKind(SIZES).length, [told80] = get(/So (\d+) more cores of ice VII were walked/);
  same("cores of other sizes", count(told80), more7);
  same("ps of such a core, and further", [SIZES, further(SIZES)].map(longest).join(), [THICK[0], further(THICK[0])]
    .map(longest).join());
  // the sizes that they have, and what the rule leaves open
  const more6 = Object.entries(byName).filter(([name]) => name !== "thin" && name !== "thick").map(([, x]) => x);
  const all7 = (what) => list([...new Set(more6.map(what))].sort((a, b) => a - b).map(String)),
    CELLS = all7((x) => x.cells_wide);
  const OFSIZE = `in boxes of ${CELLS} cells, with melts of ${all7((x) => Number(x.melt))} Å and with ices of ` +
    `${all7((x) => x.layers_of_ice)} layers`;
  if (!text.includes(OFSIZE)) throw new Error(`${whose} tells other sizes than ${OFSIZE}`);
  const [leaves] = get(/leaves? ([\d.]+ ± [\d.]+) K to the thick cores \(on trial\)/), CLEARED = L8.held ? CELLS
    : "6 and 7";
  const SAME6 = list(["narrow", "six", "thick", "over"].map((x) => [byName[x].places.at(-1), byName[x].melt])
    .filter(([y]) => y.kelvin !== null).map(([y, d], i) => `${inK(y)}${i ? "" : " K"} with ${d}${i ? "" : " Å"}`));
  const WITHIN7 = !not7.length ? "" : `At ${list(not7.map((x) => x.at))} GPa the place moves by ` +
    `${list(not7.map((x) => x.said))} K, ${not7.length > 1 ? "each " : ""}less than its error. `;
  const BARE7 = !bare.length ? "" : `At ${gpas(bare)} GPa the thick cores show no melting place, and their faces ` +
    "alone are held against those of the thin ones. ";
  const COLDER = list(told7.map((x) => `${x.said} K colder at ${x.at} GPa`)),
    PAIRS7 = list(seven.size.map((x) => word(x.pairs)));
  const faces6 = six.size.filter((x) => Math.abs(x.face_melts_slower[0]) > 2 * x.face_melts_slower[1]);
  // what a thicker ice moves, and what is left open
  const HIGHER = RISEN.length ? " So ice VII's ties are laid over the thick cores' places, " +
    `${list(RISEN.map((x) => `by ${x.by} K at ${under6(x.gpa)} GPa`))}.` : "";
  const DEEPEST = Math.max(...sets.map((x) => x.layers_of_ice)), ICES = all7((x) => x.layers_of_ice);
  const LEFTOPEN = RISEN.length ? [`The width is read at ${CLEARED} cells alone.`, `Whether an ice of ${DEEPEST} ` +
    "layers is thick enough is not read, for none thicker was walked."] : [`The width is read at ${CLEARED} cells ` +
    `alone, and the ice at ${ICES} layers.`];
  const SLOWER6 = faces6.length ? `more than twice its error at ${gpas(faces6)} GPa`
    : "less than twice its error everywhere";
  statement("cores.size", { found, about: "an ice of the kernel's final law between two layers of its melt, each " +
    "of which ends at a wall",
    says: "Ice VII of the kernel's final law melts at a lower temperature between thin layers of its melt that end " +
      `at walls than between thicker ones. With melts of some ${melt12} Å in place of some ${melt7} its melting ` +
      `place comes out ${COLDER}. At like temperatures a face of it melts faster between the thin ones, by ` +
      `${list(slower)} Å a ps at ${gpas(seven.size)} GPa. A box of 6 cells in place of 7 moves a face's speed by ` +
      `${W.faster} Å a ps, and an ice of ${word(byName.deep.layers_of_ice)} layers in place of ten by ` +
      `${D18.faster}.${HIGHER}`,
    when: `${LAW} ${CORE} ${WALK} A thin core has ${boxes[1]} cells, ${thin7} waters, and a thick one ${boxes[0]}, ` +
      `${thick7} waters, each with ten layers of ice. So these two sets differ in the width of the box as well. To ` +
      `read the box, the melts and the ice each by itself, ${more7} cores more were walked, ${OFSIZE}. None of ` +
      `them lays a place by itself.${stopped([THIN[0], SIZES], "the walks of the thin cores and of these")} A ` +
      "drift of the order is told as the speed of one face, over nought where the ice grows, and each difference " +
      "is a mean over pairs of cores at one temperature and one push. The thick cores and the thin ones have " +
      `${PAIRS7} such pairs at the three pressures. ${BOX} ${MELT} ${ICE} In boxes of 6 cells alone, with ten ` +
      `layers of ice and each set by a law of its own, the melting place at 5.07 GPa is ${SAME6}. ` +
      `${WITHIN7}${BARE7}One law of growth for the thick and the thin cores leaves a chi2 of ` +
      `${chi(seven.one_law)}, and a law for each leaves ${chi(seven.thick)} and ${chi(seven.thin)}. The check was ` +
      "set because the fronts, read by the side of their melt alone, stood warmer than the thin cores. By all " +
      `walks they do so by ${list(seven.thin.fronts_off_cores.filter((x) => x !== null).map((x) => minus(x, 1)))} ` +
      `joint errors. ${first(word(2 + LEFTOPEN.length))} things are left open. On trial, a law by which a wall ` +
      `lowers the place less and less with the melt's thickness leaves ${leaves} K to the thick cores. ` +
      `${LEFTOPEN.join(" ")} And ice VI has no such walks. It was walked with melts of some ${melt12} and ${melt6} ` +
      "Å: a face of it is slower between the thick ones by " +
      `${list(six.size.map((x) => pm(...x.face_melts_slower, 2)))} Å a ps at ${gpas(six.size)} GPa, ${SLOWER6}, ` +
      `and its places part by ${places6.toFixed(1)} joint errors at the most.`,
    grounds: [record6, own6, reader, list6, wasm, brief, ...law],
    wrong_if: `Cores of ice VII walked anew in boxes of one width, with melts of some ${melt12} Å and of ${melt7} ` +
      `Å or more, melt at places that part by less than their joint error at ${list(told7.map((x) => x.at))} GPa, ` +
      "or a box of 6 cells in place of 7 moves a face's speed by half as much as the thicker melt does, or " +
      `${UNLESS}.`,
    numbers: [...apart7.flatMap((x) => both(`ice VII between thick melts melts warmer at ${x.at} GPa`, x.said, "K")),
      ...seven.size.flatMap((x, i) => both(`a face of it melts slower at ${under6(x.gpa)} GPa`, slower[i], "Å a ps")),
      num("cores of other sizes", more7, "cores"),
      ...[["a face grows faster in a box of 6 cells than in one of 7", W],
        [`the same with melts of ${byName.six.melt} Å`, W12], [`the same with melts of ${byName.narrow.melt} Å`, W8],
        ["a face grows faster in a box of 6 cells than in one of 8, ices of eight layers", L8],
          [`a face grows faster beside ${byName.over.melt} Å of melt than beside ${melt7}`, U29],
        [`the control, two sets of faces with ${byName.narrow.melt} Å`, C8], ["a face grows faster in a box of 7 " +
          "cells on ten layers of ice than in one of 8 on eight", W78],
        ["a face grows faster on ten layers of ice than on eight", N8],
          [`a face grows faster on ${word(byName.deep.layers_of_ice)} layers of ice than on ten`, D18]]
        .flatMap(([name, x]) => [...both(name, x.faster, "Å a ps"), num(`${name}, its pairs`, x.pairs, "pairs")]),
      ...apart6.flatMap((x) => both(`ice VI between thick melts melts warmer at ${x.at} GPa`, x.said, "K"))],
    native: label("What the build learned", "the thin melt"),
    use: { f12: ["lesson", "What size of a core an ice wants before its melting place can be told."] } });

  // ---- the bars that were set with the rule
  const cellOf = (name, said) => {
    const met = said.includes(": green"), its = said.replace(/( at the most)?: .*$/, "").replace(" K", "");
    if (met === said.includes("**missed**")) throw new Error(`${whose} tells a bar neither met nor missed: ${name}`);
    return { said: its, met };
  };
  const bars = columnsOf("| bar of the new reading |", /^bar of the new reading$/, /^allowed$/,
    /^the (?:thick cores|ties)\b/, /^the thin cores$/).map(([name, allowed, thick, thin]) =>
    ({ name, allowed: /([\d.]+)(?: K)?$/.exec(allowed)[1], ...cellOf(name, thick), thin: thin ? cellOf(name, thin)
      : null }));
  const [wide, halves, apart, alone, tied] = bars;
  [[wide, "a melting place, and its error"], [halves, "the lower and the upper half"],
    [apart, `the ${fronts} fronts`],
    [alone, "ice VII tied at one pressure alone"], [tied, "the ties on the sheet (P7)"]].forEach(([bar, name]) => {
    if (!bar?.name.startsWith(name)) throw new Error(`${whose} has another bar than "${name}": ${bar?.name}`);
  });
  const errorsOf = asked.ties.map((t) => t.T[1]), ties6 = P.filter((r) => r.what.startsWith("tie"));
  const farthest = (set, k) => Math.max(...[seven, six].flatMap((x) => x[set][k]).filter((x) => x !== null)
    .map(Math.abs));
  const errors12 = [seven, six].flatMap((x) => has(x.thin.places).map((y) => y.error)), bare12 = [seven, six]
    .flatMap((x) => x.thin.places).length - errors12.length;
  same("K, the errors of the melting places", wide.said, ends(errorsOf).map((x) => x.toFixed(1)).join(" to "));
  const lowHigh = wide.thin.said.split(" to ");
  if (!ends(errors12).every((x, i) => near(lowHigh.at(-i), x, 0.006))) throw new Error(`${whose} tells ` +
    `${wide.thin.said} K, and the files ${errors12}`);
  agree("the two halves of the thick cores", halves.said, farthest("thick", "lower_off_upper"));
  agree("the two halves of the thin cores", halves.thin.said, farthest("thin", "lower_off_upper"));
  agree("the fronts by the melt's side", apart.said, farthest("thick", "fronts_off_cores"));
  agree("the fronts beside the thin cores", apart.thin.said, farthest("thin", "fronts_off_cores"));
  const farTie = Math.max(...ties6.map((r) => Math.abs(r.errors_apart)));
  agree("the ties", tied.said, farTie);
  // the first bar asks a place at every pressure, and an error that is small enough
  bars.forEach((bar) => {
    [[bar, errorsOf, bare.length], [bar.thin, errors12, bare12]].filter(([its]) => its)
      .forEach(([cell, errors, lacking]) => {
      const its = bar === wide ? Math.max(...errors) : bar === tied ? farTie : count(cell.said),
        green = its <= count(bar.allowed) && !(bar === wide && lacking);
      if (cell.met !== green) throw new Error(`${whose} tells ${its} of ${bar.allowed} wrongly`);
    });
  });
  // where ice VII is tied at one pressure alone, its other ties
  const OTHERS = has(seven.thick.places).length > 2 ? "the two others" : "the other", MANY6 = word(ties6.length);
  same("ties on the sheet", ties6.length, asked.ties.length);
  const misses = [
    [wide, [...(bare.length ? [`ice VII shows no melting place at ${gpas(bare)} GPa`] : []),
      ...(Math.max(...errorsOf) > count(wide.allowed)
        ? [`${bare.length ? "the errors of the others are" : "the error of a melting place is"} ${wide.said} K ` +
        `where ${wide.allowed} were allowed`] : [])].join(", and ")],
    [halves, `the two halves of the slab stand ${halves.said} joint errors apart where ${halves.allowed} were ` +
      "allowed"],
    [apart, `the older fronts by their melt's side stand ${apart.said} joint errors off the cores where ` +
      `${apart.allowed} were allowed`],
    [alone, `ice VII tied at one pressure alone gives its melting at ${OTHERS} up to ${alone.said} K off where ` +
      `${alone.allowed} were allowed`],
    [tied, `the ties stand ${tied.said} errors off the sheet's functions where ${tied.allowed} were allowed`],
  ].filter(([bar]) => !bar.met).map(([, said]) => said);
  const met = bars.length - misses.length;
  const [set] = get(new RegExp("How the cores are read, with (\\w+) bars, was written down before a row of them " +
    "was read\\."));
  same("bars", WORDS.indexOf(set), bars.length);
  const howMany = misses.length ? `${word(met)} of them ${met > 1 ? "are" : "is"} met` : "all are met";
  const which = !misses.length ? "" : ` ${misses.length > 1 ? "Missed are these" : "One is missed"}: ` +
    `${misses.join("; ")}.`;
  const rule = flat(kernel("briefs/PRESSED.md"))
    .split("**What was changed while they walked**")[1]?.split(" **")[0] ?? "";
  const [day] = pick(rule, /each change written down with its hour, (\d{4}-\d\d-\d\d) UTC/, "PRESSED.md");
  // a change may have more than one hour, and the changes stand by their first ones
  const hours = [...rule.matchAll(/ - (\d\d:\d\d)(?:(?:, | and )\d\d:\d\d)*[,:] /g)].map((m) => m[1]);
  if (!hours.length || hours.join() !== [...hours].sort()
    .join()) throw new Error(`the brief's changes are not told by their hours: ${hours}`);
  const [firstRule] = get(/By the rule as it was first written the thick cores read (.*?)\.(?= [A-Z|]|$)/);
  const [otherLaw] = get(new RegExp("By another law of growth, whose units are several waters and whose slowing is " +
    "the melt's own, they read (.*?)\\.(?= [A-Z|]|$)"));
  // the bars that the thin cores were read by, and how they came out
  const thinOf = bars.filter((b) => b.thin), thinMissed = thinOf.filter((b) => !b.thin.met);
  const SHORT = new Map([[wide, "a place and its error"], [halves, "the two halves"], [apart, "the older fronts"]]);
  const thinSaid = !thinMissed.length ? "and met them" : `and missed ${thinMissed.length > 1 ? "these" : "one"}: ` +
    `${thinMissed.map((b) => `${SHORT.get(b)}, ${b.thin.said}${b === wide ? " K" : " joint errors"}`).join("; ")}`;
  statement("cores.bars", { found, what: "instrument", about: "the reading of the pressed ices' melting by an ice " +
    "between two layers of its melt",
    says: `${first(set)} bars were set for the reading of the pressed ices' melting by cores before a row of its ` +
      `walks was read, and by the cores with thick melts, ${TIEDBY}, ${howMany}.${which}`,
    when: `${CORE} This reading is the third. The first was by fronts, an ice on a wall under its melt, and the ` +
      "second by cores with thin melts. Each was left after its places had been seen beside the measured ones: the " +
      "first for what the wall takes from an ice, and the second when cores of another size moved its places. So " +
      "the bars say how well the new reading agrees with itself, and each change of it was made with the miss " +
      `known. The thin cores were read by the first ${word(thinOf.length)} of these bars, ${thinSaid}. The rule ` +
      "stands in the brief with its bars, and with each change and its hour. No commit holds it from before the " +
      `rows were read, so the brief's word alone tells that order. It dates what was changed or added on ${day} ` +
      `from ${hours[0]} to ${hours.at(-1)} UTC. By the rule as it was first written the thick cores read ` +
      `${firstRule}. By another law of growth, whose units are several waters, they read ${otherLaw}. The bars, ` +
      `and what the thick cores read: a melting place at every pressure with an error of ${wide.allowed} K or ` +
      `less, ${wide.said} K${bare.length ? ` and none for ice VII at ${gpas(bare)} GPa` : ""}; the lower and the ` +
      `upper half of the slab, each by itself, within ${halves.allowed} joint errors, ${halves.said} at the most; ` +
      `the ${fronts} older fronts by the side of their melt alone within ${apart.allowed} joint errors of the ` +
      `cores, ${apart.said}; ice VII tied to the liquid at one pressure alone within ${alone.allowed} K at ` +
      `${OTHERS}, ${alone.said}; and the ${MANY6} places within ${tied.allowed} errors of the sheet's functions, ` +
      `${tied.said}.${BYTIES}`,
    grounds: [record6, brief, own6, readings, sheet6, reader, list6,
      own("rests_on", "cores.wall", "why the first reading was left"),
      own("rests_on", "cores.size", "why the second one was left")],
    wrong_if: "readings6b.mjs on the kept walks, or sheet6b on pressed.json with one tie of ice VII at a time, " +
      "puts one of these numbers on the other side of its bar.",
    numbers: [num("bars met", met, "bars", bars.length),
      num("the least error of a melting place", Math.min(...errorsOf).toFixed(1), "K"),
      num("the largest error of a melting place", Math.max(...errorsOf).toFixed(1), "K"),
      one("the two halves of the cores apart, at the most", halves.said, "joint errors"),
      one("the older fronts by their melt's side off the thick cores, at the most", apart.said, "joint errors"),
      one("the older fronts by their melt's side off the thin cores, at the most", apart.thin.said, "joint errors"),
      num("pressures at which the thick cores show no place", bare.length, "pressures", 6),
      one(`ice VII tied at one pressure alone, off at ${OTHERS}, at the most`, alone.said, "K"),
      one(`the ${MANY6} places off the sheet's functions, at the most`, tied.said, "errors")],
    native: label("What it does", "the five bars"),
    use: { f12: ["test", "What the reading was asked to hold before its walks were read, and what of it held."] } });

  // ---- the melting of both ices
  const cold7 = get(/The sheet has it (\d+) K too cold at 3\.5 GPa and (\d+) K at 5\.07\./).map(count);
  const [within6] = get(new RegExp("The sheet has its melting within (\\d+) K of the measured one at 1\\.0, 1\\.5 " +
    "and 2\\.0 GPa\\.")).map(count);
  const PLACES = [["VII", "3.5", seven35], ["VII", "5.07", seven507], ["VI", "1.0", six1], ["VI", "1.5", six15],
    ["VI", "2.0", six2]].map(([ice, gpa, r]) => {
    const name = `ice ${ice} melts at ${gpa} GPa`, its = count(r.its.split(" ± ")[0]), was = told("melting", name);
    return { ice, gpa, name, ...r, was, off: its - count(r.real), rose: its - count(was.split(" ± ")[0]) };
  });
  PLACES.slice(0, 2).forEach((x, k) => {
    if (Math.abs(x.off + cold7[k]) > 1) throw new Error(`${whose} has ${cold7[k]} K too cold for ${x.its} beside ` +
      `${x.real}`);
  });
  const gap6 = Math.max(...PLACES.slice(2).map((x) => Math.abs(x.off))), within = Math.max(within6, gap6);
  if (within - Math.min(within6, gap6) > 1) throw new Error(`${whose} has ice VI within ${within6} K, and its ` +
    `table ${gap6}`);
  if (!(within < Math.max(...cold7) && Math.min(...cold7) > 0)) {
    throw new Error(`ice VI misses by ${within} K and ice VII by ${cold7}: these words are of ice VII's miss, the ` +
      "largest");
  }
  const errors6 = PLACES.slice(2).map((x) => count(x.its.split(" ± ")[1])), sure6 = [...new Set(ends(errors6))]
    .join(" to ");
  // how far other cores would have to put a place for this statement to be wrong: half of ice VII's least miss, and
  // twice ice VI's largest error
  const five = (x, up) => Math.max(5, 5 * Math[up ? "ceil" : "floor"](x / 5));
  const far7 = five(Math.min(...cold7) / 2, false), farVI = five(2 * Math.max(...errors6), true);
  const alone3 = (ice, l) => l.flatMap((x) => both(`ice ${ice} by its cores alone at ${x.gpa} GPa`, x.said, "K"));
  // ice VII's ties where they are laid over those places, and by what
  const TIES7 = RISEN.flatMap((x) => [...both(`ice VII's tie at ${under6(x.gpa)} GPa`, x.at, "K"),
    ...both(`that tie over the thick cores' place at ${under6(x.gpa)} GPa`, x.by, "K")]);
  const aloneAt = (l) => `${list(l.map((x) => x.said))} K at ${list(l.map((x) => x.gpa))}`;
  // the pressure at which ice VII's cores show no place: what the law of growth would give, what each core does, and
  // the sheet's own line
  const NOPLACE = bare.map(({ gpa, carried_on: [T, error], walked: [coldest, warmest] }) => {
    const its = seven.thick.without_a_place.find((x) => x.gpa === gpa).cores, at = under6(gpa).replace(".", "\\.");
    const [law7, from, until6] = get(new RegExp(`At ${at} GPa ice VII's cores show no melting place, and no tie is ` +
      `laid there\\. The law of growth puts it at ${X} K, outside the (\\d+) to (\\d+) K that were walked, and a ` +
      "place that is only carried on is none\\."));
    agree(`ice VII at ${gpa} GPa, carried on`, law7, T, error);
    same("K, the coldest and the warmest core", `${from} to ${until6}`, `${coldest} to ${warmest}`);
    const [calm, a, b, melting, rest6, c] = get(new RegExp("The (\\w+) cores from (\\d+) to (\\d+) K stand still " +
      "within two of their errors, and (\\w+) of the (\\w+) from (\\d+) K on melt by more\\. None grows\\."));
    const does = ({ order: [d, e] }) => d / e, [low, high] = [its.filter((x) => x.kelvin <= count(b)),
      its.filter((x) => x.kelvin >= count(c))];
    same("cores that stand still, and that melt", [calm, a, melting, rest6].join(), [word(low.length), coldest,
      word(high.filter((x) => does(x) <= -2).length), word(high.length)].join());
    if (low.length + high.length !== its.length || low.some((x) => Math.abs(does(x)) >= 2) ||
      its.some((x) => does(x) >= 2)) throw new Error(`the cores at ${gpa} GPa do otherwise than ${whose} tells`);
    const [line6, how] = get(new RegExp("The sheet's own line there, tied at 3\\.5 and 5\\.07 GPa, stands at " +
      "([\\d.]+) K\\. (.*?)(?= Two readings stood before this one)"));
    same("K, the sheet's own line there", line6, PLACED.find((x) => x.ice === "vii" && x.p === gpa).its);
    // how that line lies to the cores: none that melts under it, and none that stands still more than 20 K over it
    const amiss = its.filter((x) => (does(x) <= -2 ? x.kelvin < count(line6) : x.kelvin > count(line6) + 20));
    same("that the cores and the sheet's line go together", how.startsWith("No core that melts lies under it, and " +
      "none that stands still lies over it"), !amiss.length);
    const [real7, still7, melt9] = get(new RegExp(`At ${at} GPa, where measurements have (\\d+), the cores show no ` +
      "place: up to (\\d+) K they stand still, and from (\\d+) K on they melt\\."));
    same("K, up to which they stand still and from which they melt", `${still7}, ${melt9}`, `${b}, ${c}`);
    return { said: ` At ${under6(gpa)} GPa ice VII's cores show no melting place, and the sheet is not tied there. ` +
      `The ${calm} from ${a} to ${b} K stand still within two of their errors, ${melting} of the ${rest6} from ` +
      `${c} K on melt by more, and none grows. The law of growth would put the place at ${law7} K, outside the ` +
      `${from} to ${until6} K that were walked. The sheet's own line, tied at the two other pressures, stands at ` +
      `${line6} K there, where measurements have ${real7}. ${how}`,
      says: ` At ${under6(gpa)} GPa its cores show no melting place: up to ${b} K they stand still, and from ${c} ` +
        "K on they melt.",
      wrong: `, or cores of ice VII walked longer at ${under6(gpa)} GPa grow at one of the temperatures told here`,
      numbers: [one(`the warmest core of ice VII that stands still at ${under6(gpa)} GPa with all colder ones`, b,
        "K"), one(`the coldest one that melts there`, c, "K"), one("the sheet's own line there", line6, "K"),
        one("measured there", real7, "K")] };
  })[0] ?? { said: "", says: "", wrong: "", numbers: [] };
  const [was35, was507, was1, was15, was2] = PLACES.map((x) => x.was);
  statement("cores.melting", { found, about: "where ices VI and VII of the kernel's final law melt",
    says: `Read by an ice between two layers of its melt, some ${melt6} to ${melt7} Å each, ice VII of the ` +
      `kernel's final law melts too cold: at ${seven35.its} K at 3.5 GPa and at ${seven507.its} K at 5.07 GPa, ` +
      `where measurements have ${seven35.real} and ${seven507.real}.${NOPLACE.says} Ice VI melts within ${within} ` +
      `K of the measured places, at ${six1.its}, ${six15.its} and ${six2.its} K at 1.0, 1.5 and 2.0 GPa, where ` +
      `they have ${six1.real}, ${six15.real} and ${six2.real}.`,
    when: `${LAW} ${CORE} ${WALK} A core of ice VII has ${thick7} waters and one of ice VI ${thick6}. There are ` +
      `${many7} of ice VII and ${many6} of ice VI, at three pressures each and at ${warmths} temperatures a ` +
      `pressure. They are walked ${first7} ps in ice VII and ${first6} in ice VI, and those with ice left ${on7} ` +
      `and ${on6} ps more.${stopped(THICK, "these walks")} One law of growth goes through all cores of an ice, by ` +
      `the drift of the crystal's order and by that of the energy, and its zeros are the melting places.${PUSHED} ` +
      `Alone they give ${aloneAt(alone7)} GPa for ice VII, and ${aloneAt(alone6)} for ice ` +
      `VI.${MOVED}${TOOFAR}${NOPLACE.said} The sheet's lines join the places with the weights and the energies of ` +
      `each ice, and the places told first are the sheet's. Cores of ice VII with melts of some ${melt12} Å give ` +
      `${placesAt(seven.thin.places)}, and those of ice VI ${placesAt(six.thin.places, "")}. The first edition's ` +
      "fronts, ices on a wall, read by the side of their melt alone, give " +
      `${placesAt(seven.thick.fronts_by_the_melts_side)} and ${placesAt(six.thick.fronts_by_the_melts_side, "")}. ` +
      `Neither set lays a place. What a melt of ${melt6} to ${melt7} Å still takes off a place is in no ` +
      `error${NORICE}. Ice VII's misses, ${cold7[0]} K at 3.5 GPa and ${cold7[1]} at 5.07, count against the law ` +
      `or against its walk until their cause is found. The first edition's sheet had ice VII's places at ${was35} ` +
      `and ${was507} K and ice VI's at ${was1}, ${was15} and ${was2}. This reading took the place of the two ` +
      "before it after their numbers had been seen beside the measured ones, and no measured number enters it. " +
      `${ERRORS} Ice VI's measured line is of the international equation of 2011, and ice VII's is Frank, Fei and ` +
      "Hu's, 2004, read at second hand.",
    grounds: [record6, sheet6, readings, list6, reader, own6, wasm, brief, ...law,
      own("rests_on", "pressed.liquid", "the function that both ices are tied to"),
      own("control", "cores.bars", "how well the reading agrees with itself"),
      own("control", "cores.size", "what the size of a core does to the places"),
      own("mentions", "pressed.melting", "the first edition's places")],
    wrong_if: "Larger or longer cores of this law, or its free energies counted another way, put ice VII's melting " +
      `at 3.5 or 5.07 GPa within ${far7} K of the measured one, or one of ice VI's three places more than ${farVI} ` +
      `K off the one told here${NOPLACE.wrong}.`,
    numbers: [...PLACES.flatMap((x) => [...both(x.name, x.its, "K"), one(`${x.name}, measured`, x.real, "K")]),
      ...alone3("VII", alone7), ...alone3("VI", alone6), ...TIES7, ...NOPLACE.numbers,
      num("cores of ice VII", many7, "cores"), num("cores of ice VI", many6, "cores")],
    native: label("The finding", "the melting"),
    use: { f12: ["premise", "Where the cube's own water freezes under a push: ice VI near where real ice VI does, " +
      "and ice VII " + `${span(cold7)} K too cold.`] } });

  // ---- the sheet as it is laid now, and its gate
  const [nodes, elements, bytes, cold, warm, top] = get(new RegExp("`sheet6b\\.bin` has ([\\d,]+) nodes and " +
    "([\\d,]+) elements, ([\\d,]+) bytes, from (\\d+) to (\\d+) K and to ([\\d.]+) GPa\\."));
  same("of the sheet", [nodes, elements, bytes, cold, warm, top].map(count).join(), [laid.sheet.nodes,
    laid.sheet.elements, fs.statSync(bin).size, laid.region.Tmin, laid.region.Tmax, laid.top / 1e9].join());
  const [declared, tests, green, reds] = get(new RegExp("functions are known: (\\d+) of (\\d+), in about a " +
    "minute\\. With `--water` it reads the seven on this sheet, in \\d+ s: (\\d+) of \\d+\\. P1 to P6 are green, " +
    "and P7 is red on (\\w+) readings?, as declared\\."));
  const [caught, faults, caught2, faults2] = get(new RegExp("`node sheetgate6b\\.mjs --plants`: (\\d+) of (\\d+) " +
    "caught on a declared water in \\d+ s, and with `--water` (\\d+) of (\\d+) on this sheet's own readings"));
  const allowed7 = lines.find((l) => l.startsWith("| P7 the readings |")).split("|")[2].split("; ")
    .map((x) => parseInt(x, 10));
  const red = P.filter((r) => Math.abs(r.errors_apart) > allowed7[r.what.startsWith("tie") ? 1 : 0]);
  const NAMED = new RegExp("- (the liquid at|ice VII?'s melting at) ([^:;|]*?): read ([\\d.]+ ± [\\d.]+) " +
    "(g/cm³|K|kJ/mol), the function ([\\d.]+), (−?[\\d.]+) errors[;.]", "g");
  const named = [...text.matchAll(NAMED)].map(([, what, place, was, unit, by, errors]) =>
    ({ name: `${what} ${place}`, was, unit, by, errors }));
  same("readings over the gate's bar", named.length, red.length);
  same("readings over the gate's bar", WORDS.indexOf(reds), red.length);
  named.forEach((n, i) => {
    agree(n.name, n.was, red[i].read, red[i].error);
    agree(n.name, n.by, red[i].function);
    agree(n.name, n.errors, red[i].errors_apart);
  });
  const [low7, bar7] = get(new RegExp("FP3 (?:holds|is missed): tied to the liquid at [\\d.]+(?: or at [\\d.]+)* " +
    "GPa alone, ice VII's function gives the melting at the others? (?:within|up to) ([\\d.]+) K (?:of|off) the " +
    "ties? there, where (\\d+) K were allowed\\."));
  same("K, ice VII tied at one pressure alone", `${low7} of ${bar7}`, `${alone.said} of ${alone.allowed}`);
  const [took, laying] = get(new RegExp("forms `pressed\\.json` of them in (\\d+) s, and no number of that file is " +
    "laid by hand\\. The builder makes `sheet6b\\.bin` of it in (\\d+) s, byte for byte the committed one\\."));
  const [joinAt] = get(/Under ([\d.]+) MPa it is the present sheet's function\./);
  agree("the join", joinAt, laid.join / 1e6);
  const crate = (f) => path.join(ROOT, "engine/crates/holon-kernel-ref", f), few = red.length > 1;
  // how a tie is taken out where ice VII is tied at one pressure alone
  const LIGHT = OTHERS === "the other" ? "the tie at the other with an error of 100,000 K, so that it bears"
    : "the ties at the two others with errors of 100,000 K, so that they bear";
  const rows = red.every((r) => r.what.startsWith("liquid")) ? (few ? "rows of the liquid" : "row of the liquid")
    : (few ? "readings" : "reading");
  statement("cores.sheet", { found, about: "the sheet of the kernel's own water to 7.5 GPa, laid on the melting " +
    "places that the cores with thick melts give",
    says: `Laid on the melting places that the cores with thick melts give${RAISED} the pressed sheet of the ` +
      `kernel's own water stands within its gate's bars at ${P.length - red.length} of its ${P.length} readings. ` +
      `${few ? "The others are these" : "The other is this"}: ` +
      `${named.map((n) => `${n.name}, ${n.errors} errors off`).join("; ")}. Tied to the liquid at one pressure ` +
      `alone, ice VII's function gives its melting at ${OTHERS} ` +
      `${alone.met ? `within ${low7} K of` : `up to ${low7} K off`} the ${OTHERS === "the other" ? "tie" : "ties"} ` +
      `there, where the brief allowed ${bar7}.`,
    when: `${LAW} The file has ${nodes} nodes and ${elements} elements in ${bytes} bytes, from ${cold} to ${warm} ` +
      `K and to ${top} GPa. It takes the place of the first edition's, which had ${big(told("sheet", "nodes"))} ` +
      `nodes in ${big(told("sheet", "the file"))} bytes. Under ${joinAt} MPa both have the function of the sheet ` +
      `before. The reader forms the readings of the ${many} kept walks in ${took} s, and the builder the sheet of ` +
      `them in ${laying}, byte for byte the files told here. The gate reads ${declared} of ${tests} tests green on ` +
      `seven declared waters and ${green} of ${tests} on this sheet. The seventh holds a row to ${allowed7[0]} of ` +
      `its errors and a melting place to ${allowed7[1]}, and no bar is moved for the ` +
      `${few ? `${word(red.length)} ` : ""}${rows} that it names. The ${MANY6} melting places stand within ` +
      `${tied.said} errors of the functions. ${caught} of ${faults} planted faults are caught on a declared water, ` +
      `and ${caught2} of ${faults2} on this sheet's own readings. For ice VII at one pressure alone the builder is ` +
      `given ${LIGHT} nothing. No program of the repository makes that run by itself.`,
    grounds: [record6, sheet6, file("run", bin, "the sheet"), readings,
      file("run", kernel("sheetgate6b.mjs"), "the gate and its planted faults"), reader,
      file("run", crate("examples/sheet6b.rs"), "the builder"),
      file("run", crate("src/water5/fluid6b.rs"), "the builder's functions"), brief, ...law,
      own("rests_on", "kept.water", "the sheet before"),
      own("rests_on", "cores.melting", "the places that the ices are tied at"),
      own("mentions", "pressed.sheet", "the first edition's sheet")],
    wrong_if: "engine/kernel/sheetgate6b.mjs, run again on these bytes with --water, names other readings than " +
      `${few ? "these" : "this one"} or another count of green tests, or sheet6b, given one tie of ice VII at a ` +
      `time, melts it more than ${low7} K off the tie at ` +
      `${OTHERS === "the other" ? "the other" : "one of the others"}.`,
    numbers: [one("nodes", nodes, "nodes"), one("elements", elements, "elements"), one("the file", bytes, "bytes"),
      num("tests green on the declared waters", declared, "tests", tests),
      num("tests green on this sheet", green, "tests", tests),
      num("readings over the gate's bar", red.length, "readings", P.length),
      ...named.flatMap((n) => [...both(`${n.name}, read`, n.was, n.unit), one(`${n.name}, the function`, n.by,
        n.unit),
        one(`${n.name}, apart`, n.errors, "errors")]),
      one(`ice VII tied at one pressure alone, off at ${OTHERS}, at the most`, low7, "K"),
      one("the brief's bar on it", bar7, "K"),
      num("faults caught on a declared water", caught, "faults", faults),
      num("faults caught on this sheet's readings", caught2, "faults", faults2)],
    native: label("The tests", "the pressed sheet, second edition"),
    use: { f8: ["test", "The gate's own arithmetic beside the builder's, on the sheet as it is laid now."],
      f12: ["premise", "The sheet on which the milestone's cube can press its own water until it freezes."] } });

  // ---- where this water turns to ice VI and to ice VII
  const [air, airReal] = get(new RegExp("At 305 K this water turns to ice VI at ([\\d,]+) atm, where (?:the page's " +
    ")?real water does at ([\\d,]+)\\."));
  const atm = N["the liquid turns to ice VI at 305 K: pressure"].value / 1.01325e-4;
  same("atm, the liquid turns to ice VI", count(air), 100 * Math.round(atm / 100));
  const [stays, stays7] = get(new RegExp("So at 300 K and 2\\.5 GPa the sheet still has ice VI, at ([\\d.]+) " +
    "g/cm³, where real water is ice VII at ([\\d.]+)\\."));
  const [wasSix, wasSeven] = ["the liquid at 305 K turns to ice VI at", "ice VI at 300 K gives way to ice VII at"]
    .map((x) => told("ices", x));
  const three = (name) => pick(text, new RegExp(`\\| ${name} \\| ([\\d.]+ ± [\\d.]+) \\| ([\\d.]+ ± [\\d.]+) GPa ` +
    "\\|"), whose);
  const [T1, p1] = three("the liquid, ice Ih and ice VI"), [T2, p2] = three("the liquid, ice VI and ice VII");
  // the line on which ice Ih gives way to ice VI, from the coldest row to the liquid: its temperatures and pressures
  const cross = laid.line_tables.find(({ phases: [a, b] }) => a === 2 && b === 4).at;
  const [low, high] = ends(cross.map(([, p]) => p / 1e6)).map((x) => x.toFixed(0));
  const [from, until] = ends(cross.map(([T]) => T)).map((x) => x.toFixed(0));
  // which of the two places the new ties have moved past the joint error of the two editions
  const pastBoth = (now, was) => {
    const [[a, ea], [b, eb]] = [now, was].map((x) => x.split(" ± ").map(count));
    return Math.abs(a - b) > Math.hypot(ea, eb);
  };
  const [SIXMOVED, SEVENMOVED] = [pastBoth(toSix.its, wasSix), pastBoth(toSeven.its, wasSeven)];
  const NEWTIES = SIXMOVED && SEVENMOVED ? "The new ties move both."
    : SIXMOVED ? "The new ties move the first. The second stands, within the errors of both sheets."
      : SEVENMOVED ? "The new ties move the second. The first stands, within the errors of both sheets."
        : "Both stand, within the errors of both sheets.";
  // twice the error of a place, to a tenth
  const twice = (r) => Math.max(0.1, Math.ceil(20 * count(r.its.split(" ± ")[1])) / 10).toFixed(1);
  statement("cores.turns", { found, about: "where the water of the kernel's final law turns to ice VI and to ice VII",
    says: "On the sheet laid by the cores the liquid of the kernel's final law turns to ice VI at 305 K under " +
      `${toSix.its} GPa, where the water cube page's real water does under ${toSix.page}. Its ice VI holds against ` +
      `ice VII at 300 K up to ${toSeven.its} GPa, where that water's holds up to ${toSeven.page}.`,
    when: `${LAW} The two places are where the free energies of two phases are equal on the sheet's functions, and ` +
      `no walk was asked to turn. ${air} atm of air turn the liquid at 305 K, where the page's real water wants ` +
      `${airReal}. The first edition's sheet was tied at melting places that were read too cold, and it had these ` +
      `places at ${wasSix} and ${wasSeven} GPa. ${NEWTIES} The liquid, ice Ih and ice VI meet at ${T1} K and ${p1} ` +
      `GPa, and the liquid, ice VI and ice VII at ${T2} K and ${p2} GPa. From ${from} to ${until} K ice Ih gives ` +
      `way to ice VI at ${low} to ${high} MPa. Real water has ices II, III and V between, and they are not walked. ` +
      `At 300 K and 2.5 GPa the sheet still has ice VI, at ${stays} g/cm³, where real water is ice VII at ` +
      `${stays7}. So this law holds ice VII too loosely beside its ice VI, as it does beside its liquid. The ` +
      `page's real water is a published table, and its ice VII a published computer model. ${ERRORS}`,
    grounds: [record6, sheet6, readings, ...law,
      own("rests_on", "cores.melting", "the places that the ices are tied at"),
      own("control", "cores.sheet", "the gate, with its planted faults"),
      own("mentions", "pressed.ices", "the weights, and the first edition's places")],
    wrong_if: "The free energies of these phases under this law, counted another way or tied at places read by " +
      `longer cores, put the liquid's turn to ice VI at 305 K more than ${twice(toSix)} GPa off the one told here, ` +
      `or ice VI's to ice VII at 300 K more than ${twice(toSeven)} GPa.`,
    numbers: [...both("the liquid at 305 K turns to ice VI at", toSix.its, "GPa"),
      one("the page's real water does at", toSix.page, "GPa"), ...both("the first edition had it at", wasSix, "GPa"),
      ...both("ice VI at 300 K gives way to ice VII at", toSeven.its, "GPa"),
      one("the page's real water's does at", toSeven.page, "GPa"),
      ...both("the first edition had that at", wasSeven, "GPa")],
    native: label("The finding", "where one gives way to another"),
    use: { f12: ["premise", "The air that the cube's own water wants before it turns to ice VI, and what it wants " +
      "for ice VII."] } });

  // ---- what is still owed: ice VII alone
  const [need, need35] = get(new RegExp("Some ([\\d.]+) kJ/mol a molecule more between ice VII and its melt would " +
    "close the gap in its melting at 5\\.07 GPa, and some ([\\d.]+) at 3\\.5\\."));
  const parts = tableOf("| read anew | solved less the law, kJ/mol a molecule |");
  const [sum] = get(/Together they come to ([−\d.]+ ± [\d.]+) kJ\/mol, where/), [much, unsure] = sum.split(" ± ")
    .map(count);
  const added = parts.reduce((s, [, x]) => s + count(x.split(" ± ")[0]), 0);
  if (Math.abs(much - added) > 0.051) throw new Error(`${whose} tells ${sum} for parts that come to ${added}`);
  // the parts lift the melting where they are under zero: how far they reach, with their error, towards what is
  // missing at either pressure
  const reach = Number((unsure - much).toFixed(2)), closed = [[need35, "3.5"], [need, "5.07"]]
    .filter(([n]) => reach >= count(n)).map(([, p]) => p);
  const REACH = !closed.length ? "so they do not close the gap"
    : `so within their error they may close the gap at ${list(closed)} ` +
      `GPa${closed.length > 1 ? "" : ", and not the other"}`;
  const [rings, spreads] = get(new RegExp("Other fronts were walked on trial at 5\\.07 GPa and read by the melt's " +
    "side alone\\. By rings of four copies, [^.]*?, they melt at ([\\d.]+ ± [\\d.]+) K, and by the spread walk at " +
    "([\\d. ±and]+) K\\."));
  // what a wall still takes from a core through its melt, by the results' own words
  const [rest] = get(new RegExp("A core's melts end at a wall\\. (.*?)(?= - [A-Z])"));
  const [light, lighter] = get(/Ice VII comes out (\d) to (\d)% too light/);
  const [ices1, ices2] = get(/Real water has ices II, III and V between, from ([\d.]+) to ([\d.]+) GPa,/);
  statement("cores.owed", { found, kind: "question", about: "what the kernel's pressed water still lacks",
    says: "Why does ice VII of the kernel's final law melt too cold, and where do its ices II, III, V and VIII " +
      "stand?",
    when: `Ice VII melts ${span(cold7)} K too cold and is ${light} to ${lighter}% too light, and ice VI melts ` +
      `within ${within} K of its measured places, with errors of ${sure6} K. Some ${need} kJ/mol a molecule more ` +
      `between ice VII and its melt would close the gap at 5.07 GPa, and some ${need35} at 3.5. Parts of the law ` +
      "were read anew near 5 GPa, on trial and not in the repository. Each is ice VII's less its melt's, solved " +
      "less the law, in kJ/mol a molecule, and one under zero lifts the melting: " +
      `${parts.map(([name, x]) => `${name}, ${x}`).join("; ")}. Together they come to ${sum}, ${REACH}. A core's ` +
      `melts end at walls. ${rest}${ICELEFT} The nuclei are not its cause: on trial too, fronts walked by rings of ` +
      `four copies melt at ${rings} K at 5.07 GPa and fronts by the spread walk at ${spreads}, all by the side of ` +
      `their melt. Real water has ices II, III and V from ${ices1} to ${ices2} GPa, and ice VIII in the cold where ` +
      "the sheet has ice VII. None of the four is walked. The errors of the pressed numbers hold no part of the " +
      "older function's own.",
    grounds: [own("rests_on", "cores.melting", "the miss"),
      own("rests_on", "cores.wall", "why ice VI is out of the question"),
      own("rests_on", "cores.size", "what the size of a core does to the places"), record6, brief],
    wrong_if: "A record of the kernel's holds the cause with the melting places that it moves, and the four ices " +
      "on one sheet with these.",
    decided_by: "The law's parts solved again at places of ice VII and of its melt, in crowds that no longer " +
      "change with their size, until their sum moves the melting by its miss or leaves the miss to the walk; and " +
      "walks of ices II, III, V and VIII between the same walls, laid on the sheet and read by the same gate.",
    native: label("Not done, and not claimed", "owed"),
    use: { f12: ["limit", "Until it is answered the cube's own ice VII stands in the wrong places under a " +
      "push."] } });

  // ---- how the two editions stand to each other
  link("cores.wall", "led_to", "cores.size", "The fronts lose order on the wall, so an ice was walked that touches " +
    "none. The same fronts, read by the side of their melt alone, stood warmer than those cores of ice VII, so " +
    "cores with thicker melts were walked.", "cores");
  link("cores.size", "led_to", "cores.melting", "The cores of ice VII with thin melts melt at a lower temperature, " +
    `so the places are read by those with thick ones alone.${OVERTHEM}`, "cores");
  const kept = misses.length ? `${word(met)} of its ${set} bars ${met > 1 ? "are" : "is"} met`
    : `its ${set} bars are met`;
  link("cores.bars", "qualifies", "cores.melting", "Two readings were left for this one after their numbers had " +
    `been seen, and ${kept}.`, "cores");
  // the places that the older record names in its own `wrong_if`: ice VI's at 1.0 GPa is not one of them
  const rose = (ice) => PLACES.filter((x) => x.ice === ice).map((x) => x.rose), warmth = (v) => v.every((x) => x > 0)
    ? `${span(v)} K warmer` : `${list(v.map((x) => String(x).replace("-", "−")))} K off the older ones`;
  const reached = PLACES.filter((x) => x.gpa !== "1.0" && Math.abs(x.off) <= 10), ices = ["VI", "VII"]
    .map((ice) => reached.filter((x) => x.ice === ice)).filter((l) => l.length);
  const near10 = ices.map((l) => `ice ${l[0].ice}'s at ${list(l.map((x) => x.gpa))} GPa`), many10 = reached.length > 1
    ? "do" : "does";
  const OWN = !reached.length ? "" : " By that record's own words it is wrong when a place comes within 10 K of " +
    `the measured one, and ${list(near10)} ${many10}.`;
  link("cores.melting", "corrects", "pressed.melting", "Its places were read by ices on a wall, which takes order " +
    `from an ice at every temperature. By this reading the sheet has ice VI's places ${warmth(rose("VI"))} and ice ` +
    `VII's ${warmth(rose("VII"))}.${OWN} Ice VII still melts too cold.`, "cores");
  link("cores.sheet", "corrects", "pressed.sheet", "That file's ices are tied at melting places that were read too " +
    `cold. This one takes its place, with ${nodes} nodes and ${elements} elements. Its count of green tests, its ` +
    "span and its join are the same.", "cores");
  same("tests green, as the first edition", green, told("sheet", "tests green on this sheet"));
  same("the span and the join, as the first edition", [cold, warm, top, joinAt].join(),
    ["the coldest row", "the warmest row", "the top", "the join"].map((x) => told("sheet", x)).join());
  // the rows that both editions name
  const again = named.filter((n) => n.name.startsWith("the liquid"));
  again.forEach((n) => {
    same(`g/cm³, ${n.name}, as the first edition`, n.was, told("misses", `${n.name}, read`));
    same(`g/cm³, ${n.name}, as the first edition`, n.by, told("misses", `${n.name}, the function`));
  });
  same("rows of the liquid over the bar, as the first edition", again.length,
    Number(told("misses", "readings over the gate's bar")) - 1);
  const sixNow = Math.abs(tie("vi", 1).errors_apart).toFixed(1), single = alone.met
    ? `Ice VII tied at one pressure alone gives its melting at ${OTHERS} within ${low7} K of the tie there, inside ` +
      "the brief's bar."
    : `Ice VII tied at one pressure alone still misses the brief's bar, by up to ${low7} K beside the tie there.`;
  link("cores.sheet", "corrects", "pressed.misses", "By the thick cores ice VI's melting at 1.0 GPa stands " +
    `${sixNow} errors off its function, ` +
    `${tied.met ? "so it is no miss of the sheet" : "and a melting place is over the bar still"}. ${single} The ` +
    `${word(again.length)} rows of the liquid stand as that record tells them.`, "cores");
  const moved = Math.max(...[["ice VI at 300 K and 2.0 GPa", "at 300 K and 2.0 GPa"], ["ice VI at 300 K and 1.5 GPa"],
    ["ice VII at 300 K and 5.07 GPa", "at 300 K and 5.07 GPa"], ["ice VII at 300 K and 3.5 GPa"],
    ["ice VII at 300 K and 6.08 GPa", "at 300 K and 6.08 GPa"]].map(([name, now = name]) =>
    Math.abs(count(told("ices", name).split(" ± ")[0]) - count(row(now).its.split(" ± ")[0]))));
  link("cores.turns", "qualifies", "pressed.ices", "The weights told there " +
    `stand${moved < 0.0005 ? "" : ` within ${moved.toFixed(3)} g/cm³`}. The places where one phase gives way to ` +
    "another, told among its conditions, hang on the melting. On the sheet laid by the cores the liquid turns to " +
    `ice VI at 305 K under ${toSix.its} GPa, from ${wasSix}, and ice VI gives way to ice VII at 300 K under ` +
    `${toSeven.its}, from ${wasSeven}. ${NEWTIES}`, "cores");
  // the falls on the page's older table, and the pressure at which ice VI takes the place at their temperature
  const falls = read(path.join(OUT, "records", `${EXP}.pressed.pressed.ices.qualifies.falls.json`)).because;
  const [gaveWay, fallAt, hardest, others] = pick(falls, new RegExp("ice VI has the place over (\\d+) MPa at the " +
    "falls' (\\d+) K\\. The hardest fall that is kept met (\\d+) MPa, and others met up to (\\d+)\\."),
    "the link of pressed.ices to shown.falls");
  const next = cross.findIndex(([T]) => T >= Number(fallAt)), [[Ta, pa], [Tb, pb]] = cross.slice(next - 1, next + 1);
  const gives = ((pa + (((pb - pa) * (fallAt - Ta)) / (Tb - Ta))) / 1e6).toFixed(0);
  // the line's own error, MPa: the one of the place where the liquid, ice Ih and ice VI meet
  const wideline = 1000 * count(p1.split(" ± ")[1]), over8 = (x) => Number(x) - Number(gives);
  const UNDER = over8(others) <= 0 ? "All stay under it." : over8(hardest) > wideline ? "Both are over it."
    : Math.abs(over8(hardest)) <= wideline ? "The first stands at it within the line's error of " +
      `${wideline.toFixed(0)} MPa, and the others are over it.` : "The kept ones stay under it.";
  link("cores.turns", "qualifies", "shown.falls", `By the cores' places ice VI has the place over ${gives} MPa at ` +
    `the falls' ${fallAt} K, where the first edition's sheet had ${gaveWay}. The hardest fall that is kept met ` +
    `${hardest} MPa, and others met up to ${others}. ${UNDER} The table of those falls carries ice Ih on to there.`,
    "cores");
  link("cores.melting", "led_to", "cores.owed", "Ice VII alone melts too cold, and the whole cause is not found.",
    "cores");
  link("cores.owed", "corrects", "pressed.owed", `Ice VI melts within ${within} K of its measured places, with ` +
    `errors of ${sure6} K, once no wall touches it. So that half of the question falls. Ice VII's stands, and so ` +
    "does the one on the four other ices.", "cores");
}

// ---- the water cube page on the pressed sheet: the own water's ice VI and ice VII in its cube and at the end of its
// zoom, that water as one fluid, how hard both waters are pressed when they are thrown about, and where the page
// stops real water. The numbers come from the page's files and from the logs of its last runs.
async function squeezed() {
  const whose = TIER.squeezed.results, found = since(kernel(whose), TODAY);
  const site = (f) => path.join(ROOT, "docs/water-cube", f), page = (f) => kernel(`water_runs/page/${f}`);
  const shot = (f) => page(`shots/${f}`), text = (f) => fs.readFileSync(f, "utf8"), log = (f) => text(shot(f))
    .split("\n");
  const pull = (f) => import(pathToFileURL(f).href), near = (x, d = 0) => Number(x).toFixed(d),
    least = (a) => Math.min(...a);
  const most = (a) => Math.max(...a), ATM = 101325, about = flat(page("REPORT.md"));
  const same = (what, a, b) => { if (String(a) !== String(b)) throw new Error(`${what}: ${a} and ${b}`); };
  const one = (lines, re, where) => {
    const m = lines.map((l) => re.exec(l)).filter(Boolean);
    if (m.length !== 1) throw new Error(`${where} has ${m.length} lines like ${re}`);
    return m[0].slice(1);
  };

  // the page's modules beside the tree's own, and the sheets that waters.js names beside those that are laid
  for (const f of ["kernel_s6c.wasm", "kernel_s5g.wasm"]) same(f, sha(site(f)), sha(kernel(f)));
  const { real, own: mine } = (await pull(site("waters.js"))).default;
  for (const w of [real, mine]) same(w.sheet.file, sha(site(w.sheet.file)), w.sheet.sha256);
  const scenes = (await pull(site("own-scenes.js"))).scenesOf({ real, own: mine });
  const { OWN_RANGES: shownIn, plan: laysOut } = await pull(site("cube-own.js"));
  const atm = (p) => Number((p / ATM).toPrecision(3)), gpa = (p, d = 1) => (p / 1e9).toFixed(d);

  // the logs. A red line in one of them stops the maker, but for the falls between colder faces, which tell their
  // stops
  const smoke = log("smoke.txt"), played = log("scenes.txt").filter(Boolean), cold = log("falls_cold.txt")
    .filter(Boolean);
  const thrown = log("falls.txt").filter((l) => /^(ok|FAIL)/.test(l));
  const planted = (f) => log(f).filter((l) => /^(ok|FAIL)/.test(l) && !/clean copy/.test(l)),
    hit = (l) => /^ok .*: caught by /.test(l);
  const faults = [...planted("plants.txt"), ...planted("plants_w7.txt")], again = planted("plants_w7_after.txt");
  const states = text(page("own_runs.txt")).split("\n").filter((l) => /^(ok|MISS)/.test(l));
  const red = [...smoke, ...played, ...thrown, ...again, ...states].find((l) => /^(FAIL|BAD|RED|MISS)/.test(l));
  if (red) throw new Error(`a log of the page's checks has a red line: ${red.slice(0, 160)}`);
  const record6 = file("run", kernel(whose), "the record of the page as it stands");
  const report = file("run", page("REPORT.md"), "the page's runs, its section 18");
  const checked = [file("run", shot("smoke.txt"), "the log of the page's check"),
    file("run", site("smoke-waters.mjs"), "the check")];
  const engine = [file("run", site("beat-engine.js"), "the page's engine"),
    file("run", site("kernel_s6c.wasm"), "the module it calls, tier S6c's byte for byte")];
  const ownSheet = file("run", site("sheet6b.bin"), "the own water's sheet, tier S6b's byte for byte");
  const hard = file("run", kernel("live5h/falls.mjs"), "the program of the falls and the sloshes");

  // the planted faults: the list, the line that has to catch each, and how many were caught
  const laid = [...text(kernel("live5h/plants.mjs")).matchAll(/^ {2}\[["'`].*'(W\d+)([a-z]?)'(?:, '\w+')?\],?$/gm)];
  const caught = faults.filter(hit).length, passed = faults.filter((l) => !hit(l)), name = (l) => l.replace(/^\w+ +/,
    "").split(": ")[0];
  same("the faults that are laid and those that were planted", laid.length, faults.length);
  same("the faults that passed", passed.map(name), "the one fluid's walls stand where a hot liquid's would");
  if (!again.every(hit) ||
    !again.some((l) => name(l) === name(passed[0]))) throw new Error("the fault that passed is not caught since");
  same("the faults planted again", again.length, laid.filter(([, line]) => ["W7", "W8"].includes(line)).length);
  const hardOnes = laid.filter(([, line, part]) => ["W5", "W12"].includes(line) || ["W6h", "W7d"]
    .includes(line + part));
  statement("squeezed.plants", { found, what: "instrument",
    about: "the planted faults of the water cube page's two waters, their pressed ices and their hard handling",
    says: `The check of the water cube page's two waters catches all ${laid.length} faults planted in them, one of ` +
      "them only since " +
      `that check was mended. ${hardOnes.length} are laid in the scenes' steps and words, in the pressed ices and ` +
        "their molecules, " +
      "and in the hard handling under the most air.",
    when: "Each fault is laid into a copy of the page. It is caught when the line that is named with it reads red, " +
      "or " +
      "when the check cannot start. The long runs planted all of them, caught " + caught +
        " and let one pass: the walls of the " +
      "one fluid laid by a hot liquid's rule. The check walked that fluid for 1 ps where it is coolest and " +
        "heaviest. There " +
      "the two rules lie close, and one short walk cannot tell them apart. Now it walks the fluid as its scene " +
        "shows it, and " +
      `no bar was moved. The ${again.length} faults in the molecules and in the air's law were planted again after ` +
        "that, and all " +
      "were caught. The count speaks of the listed faults and of no other. No fault is planted in the " +
      "check that runs in a browser, or in the programs that play the scenes past their ends and throw the waters " +
        "about.",
    grounds: [record6, file("run", kernel("live5h/plants.mjs"),
      "the faults, each with the line that has to catch it"),
      file("run", shot("plants.txt"), "the log of one part of them"),
      file("run", shot("plants_w7.txt"), "the log of the other, with the one that passed"),
      file("run", shot("plants_w7_after.txt"), "that other part once more, after the mend"), checked[1]],
    wrong_if: "engine/kernel/live5h/plants.mjs, run again, leaves one of the caught faults green.",
    numbers: [num("faults caught, since the check was mended", laid.length, "faults", laid.length),
      num("faults caught in the long runs before that", caught, "faults", laid.length),
      num("faults planted again after it and caught", again.length, "faults", again.length)],
        native: { id: "live5h/plants.mjs" },
    use: { f8: ["test", "F8 asks for planted faults behind each check, and these are the page's."] } });
  const control = own("control", "squeezed.plants", "the check and its planted faults");

  // the scenes past their ends: the page's engine tells how much of the water is ice when a run ends
  const SCENE = new RegExp("^ok +(own|real) (\\d+) (\\w+): ([\\d.]+) s, ends at .*?; ice ([\\d.]+)%, .*?, most " +
    "([\\d.]+) GPa; " +
    "refused 0, under none 0, off 0, guards \\d+, ledgers 0 0 0 0 0;");
  const runs = played.map((l) => SCENE.exec(l)), dirty = played.filter((l, i) => !runs[i]);
  if (dirty.length) throw new Error(`a run of scenes.txt is not clean: ${dirty[0].slice(0, 200)}`);
  const SIDES = [15, 18, 27], names = Object.keys(scenes.own);
  same("the runs of the scenes", runs.length, 2 * SIDES.length * names.length);
  const at = (n, scene) => {
    const m = runs.filter((r) => r[1] === "own" && r[2] === String(n) && r[3] === scene);
    if (m.length !== 1) throw new Error(`scenes.txt has ${m.length} runs of the own ${scene} at ${n} cells a side`);
    return { s: near(m[0][4]), ice: m[0][5] };
  };
  const six = SIDES.map((n) => at(n, "ice6")), seven = SIDES.map((n) => at(n, "ice7"));
  if (seven.some((r) =>
    r.ice !== "100.0")) throw new Error("a cube is not whole ice at the end of the scene Ice VII");
  if (six[0].s !== six[1].s ||
    six.some((r) => r.ice === "100.0")) throw new Error("the scene Ice VI reads otherwise");
  const furthest = near(most(runs.filter((r) => r[2] === "27").map((r) => Number(r[4]))));
  const step6 = scenes.own.ice6.steps[0], [press7, hold7] = scenes.own.ice7.steps, real6 = scenes.real.ice6.steps[0];
  const turnsAt = (w, T) => atm(w.ice6.stands.find((s) => s[0] === T)[1]);
  const [melts7] = pick(hold7.say, /the kernel's own ice VII melts at (\d+) K/, "the words of the scene Ice VII");
  const [whole6] = one(smoke,
    /W6h the own water plays ice6 at 15 cells a side: by (\d+) s it is all ice VI; .*? 100\.0% ice/, "smoke.txt");
  const [whole7] = one(smoke,
    /W6h the own water plays ice7 at 15 cells a side: .*?by (\d+) s it is all ice VII; .*? 100\.0% ice/, "smoke.txt");
  statement("squeezed.ices", { found, about: "ice VI and ice VII of the kernel's own water in the water cube " +
    "page's cube",
    says: "The water cube page presses the kernel's own water to its own ice VI and its own ice VII. In the scene " +
      "Ice VII " +
      `all the water of a cube of ${list(SIDES)} cells a side is ice at the end. In the scene Ice VI ` +
        `${six[0].ice}% of it is ` +
      `ice after ${six[0].s} s at ${SIDES[0]} cells a side, and ${six[1].ice}% at ${SIDES[1]}. At ${SIDES[2]} it ` +
        "is " +
      `${six[2].ice}% after ${six[2].s} s, where that run ends.`,
    when: `The scene Ice VI holds every face at ${step6.T} K under ${big(step6.p)} atm. By its sheet this water ` +
      "turns to ice " +
      `VI there at ${big(turnsAt(mine, step6.T))} atm. Real water does at ${big(turnsAt(real, real6.T))}, and its ` +
        "own scene " +
      `presses to ${big(real6.p)}. The scene Ice VII presses to ${big(press7.p)} atm at ${press7.T} K and then ` +
        "holds every " +
      `face at ${hold7.T} K, where this water's ice VII melts at ${melts7} K. The page's check plays both at ` +
        `${SIDES[0]} cells ` +
      `a side until every cell is that ice, by ${whole6} s for ice VI and by ${whole7} s for ice VII, and for 60 s ` +
        "more. At " +
      `${SIDES[2]} no scene was played past ${furthest} s. In all ${runs.length} runs, the ${word(names.length)} ` +
        "scenes of both " +
      "waters at the three sizes, nothing is refused, no read leaves a sheet and the ledgers are 0. The flow is a " +
        "declared " +
      "model, and its cells turn by the sheet of water at rest. So the time that an ice takes here is the model's.",
    grounds: [record6, file("run", kernel("live5h/scenes.mjs"), "the program that plays the scenes past their ends"),
      file("run", shot("scenes.txt"), "its lines"), ...checked, file("run", site("own-scenes.js"),
        "the scenes and their words"),
      ...engine, ownSheet, control, own("rests_on", "cores.turns", "where this water turns to either ice"),
      own("rests_on", "open.rule", "the module's rule for cells that are open to pressed air")],
    wrong_if: "engine/kernel/live5h/scenes.mjs, run again on these files, gives other shares of ice, or " +
      "docs/water-cube/smoke-waters.mjs reads its line W6h red.",
    numbers: [...SIDES.map((n, i) => num(`ice in the scene Ice VI after ${six[i].s} s at ${n} cells a ` +
      "side", six[i].ice, "% of the mass")),
      ...SIDES.map((n, i) => num(`ice in the scene Ice VII after ${seven[i].s} s at ${n} cells a side`, seven[i].ice,
        "% of the mass")),
      num("every cell is ice VI at 15 cells a side by", whole6, "s"),
        num("every cell is ice VII at 15 cells a side by", whole7, "s"),
      num("runs in which nothing is refused and no read is lost", runs.length, "runs", runs.length)],
    native: { id: "live5h/scenes.mjs", label: "the scenes" },
    use: { f12: ["premise", "In the milestone's cube the kernel's own water now has an ice VI and an ice VII."] } });

  // the one fluid: the check's line on the scene, and the states of its molecules
  const [by, cells, of, cool, warm, thin, dense] = one(smoke,
    new RegExp("W6g the own water in its scene Supercritical from a pushed " +
    "pool, pressed by \\d+ s, at (\\d+) s: one fluid in (\\d+) of (\\d+) cells, ([\\d.]+) to ([\\d.]+) K, weighing " +
      "(\\d+) to " +
    "(\\d+) kg/m3"), "smoke.txt");
  same("the cells of one fluid", cells, of);
  const browsed = log("browser_served.txt"), BROWSED = (size) => one(browsed,
    new RegExp(`^green fluid, ${size}: Supercritical at (\\d+) s, ` +
    "the kernel's own water: one fluid in every cell, the coldest ([\\d.]+) K over its critical point"),
      "browser_served.txt");
  if (browsed.some((l) => /^RED/.test(l))) throw new Error("browser_served.txt has a red line");
  const [desk, coldDesk] = BROWSED("desk"), [phone, coldPhone] = BROWSED("phone");
  const over = scenes.own.sc.steps.at(-1), Q = shownIn.fluid, fluid = states.filter((l) => /^ok +fluid /.test(l))
    .length;
  const older = read(path.join(OUT, "records", `${EXP}.page.two_waters.json`)),
    oldest = read(path.join(OUT, "records", `${EXP}.page.molecules.json`));
  const [ended] = pick(older.when, /its slider ends at (\d+) K/, "page.two_waters");
  statement("squeezed.fluid", { found, about: "the kernel's own water as one fluid on the water cube page",
    says: "The water cube page now shows the kernel's own water as one fluid. Its scene Supercritical holds every " +
      "face at " +
      `${over.T} K under ${over.p} atm, over the ${near(mine.crit[0])} K and ${near(mine.crit[1] / ATM)} atm of ` +
        "this water's " +
      "critical point, and every cell of the cube comes to hold one fluid.",
    when: `At 9 cells a side, by the page's check, all ${of} cells are one fluid at ${by} s, at ${cool} to ${warm} ` +
      `K and ${thin} to ` +
      `${dense} kg/m³, and no steam stands apart. At 15 cells a side, in Chromium, every cell is by ${desk} s at a ` +
        "desktop's size and " +
      `by ${phone} s at a phone's, the coldest ${coldDesk} and ${coldPhone} K over that point. The point is the ` +
        "sheet's, within " +
      `${near(mine.errors.crit[0])} K and ${near(mine.errors.crit[1] / ATM)} atm by its builder. The own water's ` +
        "slider now ends at " +
      `${mine.thi} K, where it ended at ${ended}. At the end of the zoom the ` +
      `kernel moves the fluid's molecules between ${Q.tLo} and ${Q.tHi} K and ${Q.rhoLo} and ${Q.rhoHi} kg/m³, ` +
        `where ${word(fluid)} ` +
      "states of it were walked. Past that the page shows none and says why, and no published model stands in.",
    grounds: [record6, ...checked, file("run", shot("browser_served.txt"), "the log of the page in Chromium"),
      file("run", site("own-scenes.js"), "the scene, laid over the sheet's critical point"),
      ...engine, ownSheet, file("run", page("own_runs.txt"), "the states of the molecules"),
      file("run", site("cube-own.js"), "what the page shows, and what it says where it shows none"), control,
      own("rests_on", "kept.critical", "the critical point")],
    wrong_if: "docs/water-cube/smoke-waters.mjs, run again on these files, reads its line W6g or W4 red.",
    numbers: [num("cells that hold one fluid, 9 a side", cells, "cells", of), num("the scene holds every face at",
      over.T, "K"),
      num("the scene's air", over.p, "atm"), num("the own water's slider ends at", mine.thi, "K")],
    native: { id: "own-scenes.js, sc", label: "the one fluid" },
    use: { f12: ["premise", "The milestone's own water past its critical point, short of which its slider stopped " +
      "before."] } });

  // the molecules of the two ices: the states that were walked, and the two that missed before the ranges were
  // narrowed
  const ICE = new RegExp("^ok +ice (VI|VII) [^:]+: (\\d+) molecules, ([\\d.]+) by [\\d.]+ by ([\\d.]+) angstrom, " +
    "(\\d+) ps; .*?; weight " +
    "[\\d.]+ kg/m3 of \\d+ \\((-?[\\d.]+)%\\); .*?; (\\d+) of \\d+ oxygens off their sites, .*?; of the (\\d+) " +
      "inner ones (\\d+) off");
  const ices = states.map((l) => ICE.exec(l)).filter(Boolean)
    .map(([, kind, n, side, tall, ps, off, left_, inner, inLeft]) =>
    ({ kind, n, side: +side, tall: +tall, ps: +ps, off: +off, left: +left_, inner, inLeft: +inLeft }));
  same("the ices' states", ices.length, states.filter((l) => /^ok +ice V/.test(l)).length);
  const of6 = ices.filter((s) => s.kind === "VI"), of7 = ices.filter((s) => s.kind === "VII"),
    atMost = most(ices.map((s) => Math.abs(s.off)));
  if (ices.some((s) => s.inLeft)) throw new Error("a molecule of an ice's inner half is off its site");
  const holds = (crystal, rho) => laysOut({ phase: "ice", crystal, T: 300, rho }).n;
  same("the molecules of the crystals", `${holds("VI", 1400)} ${holds("VII", 1650)}`, `${of6[0].n} ${of7[0].n}`);
  const [t6, w6, over6, bar6, t7, w7, off7, bar7, under7] = pick(about,
    new RegExp("Ice VI at (\\d+) K and ([\\d,]+) kg/m³ weighed " +
    "([\\d.]+)% over its cell \\(bar ([\\d.]+)%\\)\\. Ice VII at (\\d+) K and ([\\d,]+) kg/m³ had (\\d+) of 432 " +
      "molecules off their " +
    "sites \\(bar: fewer than (\\d+)\\) and weighed ([\\d.]+)% under it"), "REPORT.md");
  const [beneath] = pick(about, /So the page shows ice VII from (\d+) K under that line on\./, "REPORT.md");
  const [, stood] = pick(oldest.when, /()(\d+) states were walked before the page showed any/, "page.molecules");
  statement("squeezed.molecules", { found, about: "the molecules of ice VI and ice VII at the end of the water " +
    "cube page's zoom",
    says: "At the end of the zoom into the kernel's own water the kernel now moves the molecules of its ice VI and " +
      "its ice VII " +
      `too, ${of6[0].n} and ${of7[0].n} of them. ${ices.length} states of the two were walked. In each the weight ` +
        "stands within " +
      `${near(atMost, 1)}% of the cell's, and no molecule of the crystal's inner half leaves its site.`,
    when: `The law is the final law's, and the module kernel_s5g.wasm. A crystal stands between two soft walls, ` +
      `${near(least(ices.map((s) => s.side)) / 10, 1)} to ${near(most(ices.map((s) => s.side)) / 10, 1)} nm wide ` +
        "and " +
      `${near(least(ices.map((s) => s.tall)) / 10, 1)} to ${near(most(ices.map((s) => s.tall)) / 10, 1)} nm high, ` +
        "and walks for " +
      `${least(ices.map((s) => s.ps))} to ${most(ices.map((s) => s.ps))} ps. What the picture does not show: each ` +
        "molecule moves by " +
      "Newton's law at its classical place, where the sheet was walked spread. The crystal is laid and nothing " +
        "freezes. The " +
      "stacking of ice VI and its cell's proportions are measured ones, and no weight, heat or push is. The layers " +
        "at the walls " +
      `loosen: up to ${most(of6.map((s) => s.left))} of ${of6[0].n} and ${most(of7.map((s) => s.left))} of ` +
        `${of7[0].n} molecules are ` +
      "off their sites, and the page counts them. Two states missed on the first pass, and were seen by reading " +
        "the lines. Ice VI " +
      `at ${t6} K and ${w6} kg/m³ weighed ${over6}% over its cell, for a bar of ${bar6}%. Ice VII at ${t7} K and ` +
        `${w7} kg/m³, on its ` +
      `melting line, had ${off7} of ${of7[0].n} molecules off, for a bar of fewer than ${bar7}, and weighed ` +
        `${under7}% under it. The ` +
      "ranges that the page shows were narrowed after that, and no bar was moved. So ice VII is shown by the " +
        "kernel's molecules " +
      `from ${beneath} K under its melting line on. Nearer to it the page shows a published model's, or none, and ` +
        "says which.",
    grounds: [record6, report, file("run", page("own_runs.mjs"), "the program of the states, with its bars"),
      file("run", page("own_runs.txt"), "its log"), file("run", site("cube-own.js"),
        "the page's part that lays the molecules"),
      file("run", site("kernel_s5g.wasm"), "the module, tier S5g's byte for byte"), ...checked, control,
      own("rests_on", "cores.melting", "where ice VII melts on the sheet"),
      own("rests_on", "spread.bits", "the module that moves the molecules"), own("rests_on", "final.line",
        "the law")],
    wrong_if: "engine/kernel/water_runs/page/own_runs.mjs, run again on these files, misses a bar in one of the " +
      "states, or " +
      "docs/water-cube/smoke-waters.mjs reads its line W7d red.",
    numbers: [num("states of the pressed ices that held", ices.length, "states", ices.length),
      num("states walked in all", states.length, "states", states.length), num("molecules of ice VI", of6[0].n,
        "molecules"),
      num("molecules of ice VII", of7[0].n, "molecules"), num("a weight off its cell's, at most", near(atMost, 1),
        "%"),
      num("molecules of the inner half off their sites", 0, "molecules")],
    native: { id: "own_runs.mjs", label: "the pressed ices' molecules" },
    use: { f12: ["premise", "The milestone's zoom ends in the kernel's own molecules in the two pressed ices " +
      "too."] } });

  // how hard the own water is pressed when it is thrown about under the most air
  const THROWN = new RegExp("^ok +own, the (check's fall|hardest falls|hardest slosh), (\\d) g, (\\d+) a side, " +
    "(\\d+) s: ([\\d.]+)% ice, " +
    "[\\d.]+ to [\\d.]+ K, (?:the heaviest cell (\\d+) kg/m3, )?([\\d.]+) GPa at most \\(at [\\d.]+ s\\): " +
      "([\\d.]+) GPa of the room's " +
    "([\\d.]+) GPa; (\\d+) reads off the table(?:, (\\d+) of them in cells that hold under 1 kg/m3)?; refused 0, " +
      "ledgers 0 0 0 0 0$");
  const throws_ = thrown.map((l) => THROWN.exec(l));
  if (throws_.some((m) => !m)) throw new Error("falls.txt reads otherwise: " +
    `${thrown[throws_.findIndex((m) => !m)].slice(0, 200)}`);
  const top = near(most(throws_.map((m) => Number(m[7]))), 2), falls = throws_.find((m) => m[1] === "hardest falls");
  const pushOf = near(most(throws_.map((m) => Number(m[8]))), 2), lost = throws_.reduce((s, m) => s + Number(m[10]),
    0);
  if (lost !== Number(falls[10]) || falls[10] !== falls[11] ||
    falls[5] !== "100.0") throw new Error("falls.txt loses reads elsewhere");
  const [told, rest] = pick(about,
    /heaviest cell holds ([\d,]+) kg\/m³ in \d+ s of the same .*?, where its ice VII weighs ([\d,]+)\./, "REPORT.md");
  same("the heaviest cell", told, big(falls[6]));
  statement("squeezed.room", { found, about: "how hard the kernel's own water is pressed in the water cube page's " +
    "cube when it is thrown about",
    says: "In the hardest falls and sloshes that the water cube page's controls were found to make, the kernel's " +
      "own water under " +
      `${big(atm(mine.ptop))} atm of air is pressed to ${top} GPa at the most, and its sheet ends at ` +
        `${gpa(mine.end)}. In the falls no cell packs: ` +
      `the heaviest holds ${big(falls[6])} kg/m³, where ice VII at rest weighs ${rest} there.`,
    when: "The cube is tilted by 60° and back under up to three gravities, with the page's Push between. In the " +
      "hardest falls every " +
      `face stands at ${mine.tlo} K, for ${falls[4]} s at ${falls[3]} cells a side, and the water stays ` +
        `${falls[5]}% ice. In the sloshes ` +
      `the faces go from 300 to 640 K. The air alone is ${gpa(mine.ptop, 2)} GPa, so the throwing adds ${pushOf} ` +
        `at the most. ${falls[10]} reads find no ` +
      "state, all in cells that hold under 1 kg/m³. Nothing is refused and the ledgers are 0. The walks behind the " +
        "sheet read up to " +
      `${gpa(mine.walked, 2)} GPa. Past that it is the function that was fitted to them, carried on, and no walk ` +
        "checks it. The " +
      "controls were searched by hand, and nothing shows that no harder way to throw the cube is left.",
    grounds: [record6, hard, file("run", shot("falls.txt"), "its log"), ...engine, ownSheet, report, control,
      own("rests_on", "cores.sheet", "the sheet, and how far its walks read"),
      own("rests_on", "open.rule", "the module's rule for cells that are open to pressed air")],
    wrong_if: "engine/kernel/live5h/falls.mjs, run again on these files, presses the own water past its sheet's " +
      "end, or finds a cell " +
      "more than 5% over the weight of the ice at rest.",
    numbers: [num("the own water is pressed to at most", top, "GPa"), num("its sheet ends at", gpa(mine.end), "GPa"),
      num("the walks behind the sheet read up to", gpa(mine.walked, 2), "GPa"), num("the heaviest cell", falls[6],
        "kg/m³"),
      num("reads that find no state in the hardest falls", falls[10], "reads")],
    native: { id: "live5h/falls.mjs", label: "the falls under the most air" },
    use: { f12: ["limit", "How far the milestone's own water is pressed on the page, and from where on no walk " +
      "checks its sheet."] } });

  // where the page stops real water's air and its faces, and what the hardest falls do past that
  const COLD = new RegExp("^(ok|FAIL) +real, the hardest falls, 3 g, 15 a side, faces at (\\d+) K, the guard at " +
    "(\\d+) K, (with|without) the " +
    "Push, (\\d+) s: .*?the heaviest cell (\\d+) kg/m3 \\(at ([\\d.]+) s\\) and (\\d+) at rest, (\\d+) cells at " +
      "once over twice that, ([\\d.]+) " +
    "GPa at most \\(at ([\\d.]+) s\\): ([\\d.]+) GPa of the room's ([\\d.]+) GPa; (\\d+) reads off the table, " +
      "(\\d+) of " +
    "them in cells that hold under 1 kg/m3; refused (\\d+), ledgers 0 0 0 0 0(?:; IT STOPPED: .*? at ([\\d.]+) s " +
      "of the cube)?");
  const colds = cold.map((l) => COLD.exec(l)).map((m, i) => {
    const wrong = !m || (m[1] === "FAIL") !== (m[17] !== undefined);
    if (wrong) throw new Error(`falls_cold.txt reads otherwise: ${cold[i].slice(0, 200)}`);
    return { T: Number(m[2]), guard: Number(m[3]), push: m[4] === "with", s: Number(m[5]), heavy: Number(m[6]),
      rest: m[8], twice: Number(m[9]),
      most: m[10], when: m[11], full: m[12] === m[13], off: Number(m[14]), crumbs: Number(m[15]), stops: m[17] };
  });
  const run = (T, push, s) => {
    const m = colds.filter((c) => c.T === T && c.push === push && (s === undefined ? c.stops : c.s === s &&
      !c.stops));
    if (m.length !== 1) throw new Error(`falls_cold.txt has ${m.length} runs at ${T} K, push ${push}, like ${s}`);
    return m[0];
  };
  const [stop5, stop5bare, stop8] = [run(205, true), run(205, false), run(208, true)], bare8 = run(208, false, 400);
  const [long9, long9bare, first9] = [run(real.tlo, true, 400), run(real.tlo, false, 400), run(real.tlo, true, 200)];
  const others = colds.filter((c) => c.stops && !(c.T === 205 || (c.T === 208 && c.push)));
  if (others.length) throw new Error(`the falls stop at ${others[0].T} K too`);
  same("the guard over real water's coldest face", real.guards[1], long9.guard);
  const warmer = colds.filter((c) => c.T > real.tlo), packed = warmer.filter((c) => c.heavy > 2 * Number(c.rest))
    .sort((a, b) => b.heavy - a.heavy);
  if (!packed.length) throw new Error("no cell packs between warmer faces");
  if (!long9.full || long9bare.full ||
    Number(long9.most) !== real.end / 1e9) throw new Error("the falls of 400 s take other room");
  const heavy9 = most([long9.heavy, long9bare.heavy]), sec = (x) => near(Math.floor(10 * x) / 10, 1);
  statement("squeezed.cold_end", { found, about: "where the water cube page stops real water's air and its faces",
    says: `The water cube page stops real water's air at ${big(atm(real.ptop))} atm and its coldest face at ` +
      `${real.tlo} K. In the hardest ` +
      `falls that its controls were found to make, the cube stops between faces at 205 K after ${sec(stop5.stops)} ` +
        "s with the page's Push " +
      `and after ${sec(stop5bare.stops)} s without it, and at 208 K after ${sec(stop8.stops)} s with it. At ` +
        `${real.tlo} K it runs whole ` +
      `for ${long9.s} s both ways.`,
    when: "15 cells a side, three gravities, 60° of tilt and back every 12 s, the guard 3 K over the faces. Real " +
      "water's sheet begins at " +
      `${real.sheet.span[0]} K and ends at ${gpa(real.end)} GPa. Cold spray of its ice VII falls under that ` +
        "beginning, its reads find no " +
      "state, and where the cube stops the kernel refuses an amount. The air stops at the greatest whole ten " +
        "thousand atmospheres that " +
      `lies 1 GPa under the sheet's end. At 208 K without the Push the falls run whole for ${bare8.s} s as well. ` +
        `At ${real.tlo} K ` +
      `${big(first9.off)} reads still find no state in the first ${first9.s} s with the Push, ` +
        `${big(first9.crumbs)} of them in cells that ` +
      `hold under 1 kg/m³, and no cell holds over ${big(heavy9)} kg/m³ in ${long9.s} s, where ice VII at rest ` +
        `weighs ${big(long9.rest)}. ` +
      `But at ${long9.when} s of the run with the Push one cell comes to ${long9.most} GPa, within 0.01 of the ` +
        `sheet's end. So ${real.tlo} K is better than ` +
      `208 K, and it is not proven safe. A warmer end is no safeguard by itself: at ${packed[0].T} K with the Push ` +
        "up to " +
      `${word(packed[0].twice)} cells hold over twice what that ice weighs, the heaviest ${big(packed[0].heavy)} ` +
        "kg/m³, and " +
      `${big(packed[0].off)} reads find no state in ${packed[0].s} s. The ` +
      `kernel's own sheet begins at ${mine.sheet.span[0]} K, and its faces go to ${mine.tlo} K and its air to ` +
        `${big(atm(mine.ptop))} atm.`,
    grounds: [record6, hard, file("run", shot("falls_cold.txt"), "its lines between colder and warmer faces"),
      ...engine,
      file("run", site("sheet5.bin"), "real water's sheet"), file("run", site("waters.js"),
        "the ends of both sliders"),
      file("run", kernel("live5h/waters.mjs"), "the two rules that set them"), report, control,
      own("rests_on", "open.lost", "a cell whose read is lost")],
    wrong_if: `engine/kernel/live5h/falls.mjs --water real --cold ${real.tlo}, run again on these files for ` +
      `${long9.s} s, stops, with the ` +
      "Push or with --no-push, or a sheet of real water with a colder and a higher end is laid in the page.",
    numbers: [num("real water's most air", atm(real.ptop), "atm"), num("its coldest face", real.tlo, "K"),
      num("the falls stop at 205 K with the Push after", stop5.stops, "s"), num("and without it after",
        stop5bare.stops, "s"),
      num("the falls stop at 208 K with the Push after", stop8.stops, "s"),
        num(`the falls run whole at ${real.tlo} K for`, long9.s, "s"),
      num(`a cell is pressed there to at most`, long9.most, "GPa"), num("real water's sheet ends at",
        gpa(real.end, 2), "GPa")],
    native: { id: "live5h/falls.mjs --cold", label: "the coldest face" },
    use: { f12: ["limit", "Where the milestone's page stops real water's sliders, and what is left of the fault " +
      "behind it."] } });

  // what stays owed
  const [pace, half] = [pick(text(path.join(ROOT, "engine/crates/holon-draw-fluid/src/play.rs")),
    /dt\.clamp\(0\.0, ([\d.]+)\)/, "play.rs")[0],
    pick(about, /a device that draws (\d+) pictures a second shows it at half the pace asked for/, "REPORT.md")[0]];
  const slow8 = run(208, true, 200);
  statement("squeezed.owed", { found, kind: "question", about: "what the water cube page still owes under the most " +
    "air and on a slow device",
    says: "Does a guard that goes by a lost cell's heat keep every cell of the pressed cube from packing, does the " +
      "cube in front keep the pace " +
      "asked for on a device that draws under ten pictures a second, and does the scene Ice VI end in whole ice at " +
        "27 cells a side?",
    when: "A cell whose read is lost keeps the temperature of its last read, and its guard goes by that. So " +
      "nothing warms it, and its " +
      `neighbours close into it: between faces at 208 K one packs to ${big(slow8.heavy)} kg/m³ in the falls that ` +
        "stop at " +
      `${sec(stop8.stops)} s. The guard is the module's, and no page mends it. The clock of the cube in front goes ` +
        `on by ${pace} s a picture ` +
      `at the most, so a device that draws ${half} a second shows half the pace asked for. The scene Ice VI at ` +
        `${SIDES[2]} cells a side ` +
      `was left at ${six[2].ice}% ice after ${six[2].s} s.`,
    grounds: [own("rests_on", "squeezed.cold_end", "the falls between colder faces"), own("rests_on", "squeezed.ices",
      "the scene at 27 cells a side"),
      record6, report, file("run", path.join(ROOT, "engine/crates/holon-draw-fluid/src/play.rs"),
        "the clock of the cube in front"),
      file("source", kernel("briefs/FLOW.md"), "the guard and the temperature of a lost read, B6 and B10")],
    wrong_if: "A record holds the falls on a module whose guard goes by a lost cell's heat, the front cube's pace " +
      "at five pictures a second, " +
      "and the scene Ice VI at 27 cells a side played until its ice stands still.",
    decided_by: "live5h/falls.mjs --water real --cold 208 for 400 s on a module with such a guard, with the " +
      "ledgers of its gate at 0; the water's " +
      "time on the screen over the time asked for with the drawing held to five pictures a second; and " +
        "live5h/scenes.mjs own 27 on the scene " +
      "ice6 until its share of ice no longer moves.",
    native: { id: "water_runs/page/REPORT.md, Not done", label: "owed" },
    use: { f12: ["limit", "Until then the milestone's page keeps real water off its coldest falls, and a slow " +
      "device shows it slower."] } });

  link("cores.turns", "led_to", "squeezed.ices", "The scene's step is the least whole thousand atmospheres at " +
    "which this water's ice VI stands " +
    "with a tenth of the push to spare.", "squeezed");
  link("squeezed.fluid", "qualifies", "page.two_waters", "Its slider no longer ends short of the critical point, " +
    "so the page does show the own " +
    "water as one fluid. Its sheet is now the pressed one, and its module the one for cells that are open to " +
      "pressed air.", "squeezed");
  link("squeezed.molecules", "qualifies", "page.molecules", `${states.length} states stand now where that record ` +
    `has ${stood}. They are of the ` +
    "pressed sheet's weights, with the two pressed ices and the one fluid among them.", "squeezed");
  link("squeezed.room", "qualifies", "shown.falls", "Those falls met 253 MPa under the slider's older end of 691 " +
    "atm. The slider now goes to 60,000, " +
    `and the hardest handling comes to ${top} GPa, on another sheet.`, "squeezed");
  link("squeezed.cold_end", "qualifies", "open.rough", "The page no longer runs on the older module, and its " +
    "slider for published water ends at " +
    `${big(atm(real.ptop))} atm. In harder falls than those trials the cube on this module still stops between ` +
      "faces at 205 and at 208 K, so the " +
    `page's coldest face is ${real.tlo} K.`, "squeezed");
  link("squeezed.cold_end", "led_to", "squeezed.owed", "A cell that has lost its read packs before the cube stops.",
    "squeezed");
}

// ---- the page's buttons and the white on its water: Boil heats the ice that stands, an even pool is given a push, and froth is worked out from the speeds
function white() {
  const whose = TIER.white.results, found = since(kernel(whose), TODAY), shot = (f) => kernel(`water_runs/page/shots/${f}`), smoke = fs.readFileSync(shot("smoke.txt"), "utf8"), seen = fs.readFileSync(shot("browser_served.txt"), "utf8"), site = (f) => path.join(ROOT, "docs/water-cube", f);
  if (/^FAIL/m.test(smoke) || /^RED/m.test(seen)) throw new Error("a log of the page's checks has a red line");
  const record6 = file("run", kernel(whose), "the record of the page as it stands"), logs = [file("run", shot("smoke.txt"), "the log of the page's check"), file("run", site("smoke-waters.mjs"), "the check")], page = [file("run", site("own-scenes.js"), "the scenes, and which of them go on from the cube as it stands"), file("run", site("index.html"), "the page")], control = own("control", "shown.plants", "the check and its planted faults");

  const [iced, kept, gone, steam, pools] = pick(smoke, /W10d Freeze for 60 s and then Boil, as the page plays them: ([\d.]+)% is ice and ([\d.]+)% as Boil begins; the ice is gone after (\d+) s, and over 0\.5% is steam after (\d+) s; (\d+) fresh pools/, "smoke.txt"), [through] = pick(smoke, /W10d .*; the steam breaks through its flat layer after (\d+) s/, "smoke.txt");
  if (pools !== "0") throw new Error("Boil laid a fresh pool");
  const BY = (size) => pick(seen, new RegExp(`${size}: boil after the freeze, in the same pools: from ([\\d.]+)% ice at (\\d+) s to steam ([\\d.]+)% at (\\d+) s in real water, from ([\\d.]+)% at (\\d+) s to ([\\d.]+)% at (\\d+) s in the kernel's own`), "browser_served.txt"), desk = BY("desk"); BY("phone");
  statement("white.boil_on_ice", { found, what: "instrument", about: "Boil pressed on a frozen cube, on the water cube page",
    says: `On the water cube page Boil heats the cube as it stands. After 60 s of Freeze ${iced}% of the kernel's own water is ice and Boil keeps it; over the hot floor the ice is gone after ${gone} s, and over 0.5% of the water is steam after ${steam} s. The steam lies flat under the water until ${through} s, then it breaks through.`,
    when: `9 cells a side, by the page's own functions on its engine. Pressed in Chromium at a desktop's size, 15 cells a side, the two buttons take real water from ${desk[0]}% ice at ${desk[1]} s to ${desk[2]}% steam at ${desk[3]} s, and the kernel's own from ${desk[4]}% at ${desk[5]} s to ${desk[6]}% at ${desk[7]} s. Boil and Freeze go on where both cubes stand near 1 atm and hold over half of their water. Every other scene but Water lays two fresh pools.`,
    grounds: [record6, ...logs, ...page, file("run", kernel("live5h/browser.cjs"), "the program that presses the buttons"), file("run", shot("browser_served.txt"), "its log"), control],
    wrong_if: "docs/water-cube/smoke-waters.mjs, run again, reads its line W10d red, or live5h/browser.cjs finds a fresh pool after Boil is pressed on a frozen cube.",
    numbers: [num("ice as Boil begins", kept, "% of the mass"), num("the ice is gone after", gone, "s"), num("over 0.5% is steam after", steam, "s"), num("the steam breaks through after", through, "s")], native: { id: "own-scenes.js, goesOn" }, use: { f12: ["premise", "The milestone's page is used by its buttons, one after another."] } });

  const [apart, low, , , stack, bare] = pick(smoke, /W10c Boil from a pool the page lays: the dense shares in one layer are ([\d.]+) apart by 90 s and ([\d.]+) in a layer of the lowest three by 200 s; with no push they are ([\d.]+) and ([\d.]+); the most dense water that a layer holds over one under it at 200 s is ([\d.]+) with the push and ([\d.]+) without/, "smoke.txt");
  statement("white.even_pool", { found, about: "a pool of the kernel's own water that is even to the last bit, over a hot floor",
    says: `A pool that is even to the last bit stays even over a hot floor in the water cube page's engine, and its steam stacks under the water in flat layers. After one small push at the start its boil is uneven within 90 s, and at 200 s a layer holds more water than a layer under it by at most ${Math.ceil(100 * stack)}% of its volume.`,
    when: `9 cells a side, 640 K under 1 atm, 200 s. Unpushed, one layer ends with more water than a layer under it by ${Math.round(100 * bare)}% of its volume. The push is 2.4 and 1.5 m/s² along two sides and dies away over 1.5 s. The flow has no noise of its own, so nothing in it breaks an even pool; real water is never that even. The page gives the push to every fresh pool.`,
    grounds: [record6, ...logs, ...page, file("run", site("beat-engine.js"), "the engine"), control],
    wrong_if: "docs/water-cube/smoke-waters.mjs, run again, reads its line W10c red.",
    numbers: [num("water in one layer over a layer under it, pushed", stack, "of the volume"), num("water in one layer over a layer under it, not pushed", bare, "of the volume"), num("shares in one layer apart by 90 s, pushed", apart, "of the volume"), num("shares apart in the lowest three layers by 200 s, pushed", low, "of the volume")],
    native: { id: "own-scenes.js, PUSH" }, use: { f12: ["limit", "The cube's flow breaks no symmetry by itself, and the page says how it starts."] } });

  const [d1, d2, most] = pick(smoke, /W11a the white never moves the water: 8 s after the start of a hard pull the kernel's digest of the water is (\w{16}) with the froth and (\w{16}) with its work taken out \((\d+) and 0 white columns\)/, "smoke.txt"), [at8, of, fastest] = pick(smoke, /W11b a pull of 12, 9 and 3 m\/s2 for 3 s whitens (\d+) of (\d+) columns over half by 8 s; the page's push alone, with water at ([\d.]+) m\/s at most, gives no mist, no thrown water, no froth and no bubbles in 20 s/, "smoke.txt"); void most;
  if (d1 !== d2) throw new Error("the froth moved the water");
  statement("white.froth", { found, what: "instrument", about: "the froth that the water cube page works out beside the kernel",
    says: `The water cube page whitens breaking water by the energy that the flow loses at its surface. A pull of 12, 9 and 3 m/s² for 3 s turns ${at8} of the cube's ${of} columns more than half white by 8 s, and the push that starts the page whitens none in 20 s. The water is the same by bits with the froth and without it.`,
    when: `The kernel's own water at 15 cells a side; the start push moves it at up to ${fastest} m/s. Froth starts where the loss in a kilogram can lift the surface against its weight and its pull at one size, 1.6 W/kg, and a tenth of what is over carries air down. That tenth, froth of 5% air, bubbles of 2 mm and their rise of 0.25 m/s are declared rules of thumb. No whitecap was measured beside it. The kernel keeps the air as a pressure alone, so the water does not feel the froth.`,
    grounds: [record6, ...logs, file("run", site("beat-engine.js"), "the engine, with its class Froth"), control],
    wrong_if: "docs/water-cube/smoke-waters.mjs, run again, reads its line W11a or W11b red.",
    numbers: [num("columns more than half white 8 s after the pull began", at8, "columns", of)], native: { id: "beat-engine.js, Froth" }, use: { f12: ["limit", "What the milestone's picture adds to the kernel's water, and by which declared numbers."] } });
  link("white.boil_on_ice", "qualifies", "page.two_waters", "Two of the page's scenes no longer lay a fresh pool: they go on from the cubes as they stand.", "white");
  link("white.froth", "qualifies", "shown.picture", "The picture now shows froth, which the page works out beside the kernel.", "white");
}

// ---- one very short beat, which the kernel makes where a host asks for a time a hair past the last beat
function sliver() {
  const whose = TIER.sliver.results, found = since(kernel(whose), TODAY), shot = (f) => kernel(`water_runs/page/shots/${f}`), site = (f) => path.join(ROOT, "docs/water-cube", f);
  const read = fs.readFileSync(shot("slivers.txt"), "utf8"), smoke = fs.readFileSync(shot("smoke.txt"), "utf8"), seen = fs.readFileSync(shot("browser_served.txt"), "utf8"), faults = fs.readFileSync(shot("plants.txt"), "utf8");
  if (/^FAIL/m.test(smoke) || /^RED/m.test(seen)) throw new Error("a log of the page's checks has a red line");
  if (!/^ok .*however short: caught by W6f$/m.test(faults)) throw new Error("the planted fault of W6f is not on record as caught");
  if ((seen.match(/^green slow: three hard drags .* it runs on, 0 reads off its sheet/gm) || []).length !== 2) throw new Error("the slow phone is not on record in both waters");
  // own water and real water in the drag: with no short beat, cut in half, after a beat of 1/256 of a tick and of 1/2^30
  const block = (water) => pick(read, new RegExp(`${water} water, drag: a tick is ([\\d.]+) ms; with no short beat ([\\d.]+) atm at most\\n((?:  .*\\n)+)`), "slivers.txt"), row = (rows, e) => pick(rows, new RegExp(`1/2\\^${e} tick +([\\d.]+) K apart, [\\d.]+ atm root mean square, ([\\d.]+) atm at most, (\\d+) reads off the table`), "slivers.txt");
  const [tick, calm, mine] = block("own"), [, realCalm, theirs] = block("real"), half = row(mine, 1), fine = row(mine, 8), worst = row(mine, 30), realWorst = row(theirs, 30);
  if (Number(fine[0]) > Number(half[0]) || Number(fine[2]) !== 0) throw new Error("a beat of 1/256 of a tick does more than a beat cut in half");
  const [d1, d2] = pick(smoke, /W6f after a hard pull a time 1e-9 s past the last beat is asked for 20 times: the own water's digest is (\w{16}) with the asks and (\w{16}) without/, "smoke.txt"); if (d1 !== d2) throw new Error("the asks moved the water");
  const [least] = pick(fs.readFileSync(site("beat-engine.js"), "utf8"), /^const SLIVER = 1 \/ (\d+);$/m, "beat-engine.js");
  statement("sliver.short_beat", { found, about: "a beat of the water cube's kernel that follows a far shorter one",
    says: `In a hard wave one beat 2^30 times shorter than a tick breaks the water cube's flow: within 0.4 s the highest pressure in the kernel's own water goes from ${calm} to ${Number(worst[1]).toFixed(0)} atm. A beat of 1/256 of a tick does less than cutting one beat in half does. The page's engine now makes no beat under 1/${least} of a tick.`,
    when: `15 cells a side, a tick of ${tick} ms, 1.3 s after the last of three hard drags. The kernel divides what the pressure missed by the length of the beat before. It cuts no such beat itself, but makes one where its host asks for a time a hair past the last beat, as the page did when its frames were slow. Real water breaks the same way, from ${realCalm} to ${Number(realWorst[1]).toFixed(0)} atm. A still pool does not. The rule stands in the page's engine and not in the kernel.`,
    grounds: [file("run", kernel(whose), "the record, with the table by length"), file("run", kernel("live5h/slivers.mjs"), "the program that lays the short beat"), file("run", shot("slivers.txt"), "its output"), file("run", site("beat-engine.js"), "the engine with the rule"), file("run", shot("smoke.txt"), "the page's check, whose line W6f asks for such times"), file("run", shot("browser_served.txt"), "the page in Chromium with slow frames after hard drags"), own("control", "shown.plants", "the check and its planted faults"), own("rests_on", "cells.clock", "the beat that divides by the length of the one before")],
    wrong_if: "engine/kernel/live5h/slivers.mjs, run again on these bytes, gives other lines, or docs/water-cube/smoke-waters.mjs reads its line W6f red.",
    numbers: [num("the highest pressure after a beat of 1/2^30 of a tick", worst[1], "atm"), num("the highest pressure without it", calm, "atm"), num("a cell's temperature apart after a beat cut in half, at most", half[0], "K"), num("a cell's temperature apart after a beat of 1/256 of a tick, at most", fine[0], "K"), num("reads off the water's table after a beat of 1/2^30 of a tick", worst[2], "reads")],
    native: { id: "beat-engine.js, SLIVER" }, use: { f12: ["limit", "Another host of the milestone's kernel needs the same rule."] } });
  link("sliver.short_beat", "qualifies", "cells.clock", "The clock's beats are safe for a host that names no time nearer than 1/256 of a tick to the last beat.", "sliver");
}

// ---- the drawer's line of sight: what it meets is counted on its own side of the surface, and the froth has no fine lines
function lines() {
  const whose = TIER.lines.results, found = since(kernel(whose), TODAY), shot = (f) => kernel(`water_runs/page/shots/${f}`), site = (f) => path.join(ROOT, "docs/water-cube", f);
  const seen = fs.readFileSync(shot("browser_served.txt"), "utf8"), smoke = fs.readFileSync(shot("smoke.txt"), "utf8"), faults = fs.readFileSync(shot("plants.txt"), "utf8"), told = fs.readFileSync(kernel("water_runs/page/REPORT.md"), "utf8");
  if (/^FAIL/m.test(smoke) || /^RED/m.test(seen)) throw new Error("a log of the page's checks has a red line");
  if (!/^ok .*in front of the surface.*: caught by W9a$/m.test(faults)) throw new Error("the planted fault of the drawer's line of sight is not on record as caught");
  const [dots, now, bar] = pick(seen, /^green foam: three hard drags at [\d.]+ s, the clock stopped after 6 s more: (\d+) white dots, ([\d.]+)% of them stand out from the four beside them \(under (\d+)%\)$/m, "browser_served.txt"), [dotsWas, was] = pick(told, /^\| before \| ([\d,]+) \| ([\d.]+)% \|$/m, "REPORT.md");
  const [coat] = pick(fs.readFileSync(site("cube-draw.js"), "utf8"), /^const float FOAM = ([\d.]+);$/m, "cube-draw.js");
  statement("lines.froth", { found, what: "instrument", about: "the picture of a steep slope of froth on the water cube page",
    says: `The water cube page's drawer counts the white that a line of sight meets on the side of the surface where that stretch lies. After three hard drags ${now}% of the white dots of a slope of froth stand out from the four beside them. By the drawer before, which counted some of it in front of the surface, ${was}% did, as fine lines.`,
    when: `Chromium at a phone's size, the kernel's own water at 15 cells a side, the clock stopped 6 s after the drags. A dot stands out by over 4 of 255; the check's bar is ${bar}%. The froth's coat now gives back ${coat} of the light, the most that dense foam does in the visible by Whitlock and others 1982, read at second hand (doi 10.1029/2000GL012657); before, it gave back all of it. No photograph of foam was laid beside the picture, and a slope that is froth all over looks flat.`,
    grounds: [file("run", kernel(whose), "the record of the page as it stands"), file("run", kernel("water_runs/page/REPORT.md"), "the page's runs, section 16"), file("run", kernel("live5h/browser.cjs"), "the program that drags the cube and reads the picture"), file("run", shot("browser_served.txt"), "its log"), file("run", site("cube-draw.js"), "the drawer"), file("run", shot("smoke.txt"), "the page's check"), own("control", "shown.plants", "the check and its planted faults")],
    wrong_if: "engine/kernel/live5h/browser.cjs, run again on the page, reads its part foam red.",
    numbers: [num("white dots that stand out, now", now, "%", dots), num("white dots that stand out, by the drawer before", was, "%", dotsWas.replace(",", ""))],
    native: { id: "cube-draw.js, march" }, use: { f12: ["limit", "What the milestone's picture shows of froth, and by which declared number."] } });
  link("lines.froth", "qualifies", "white.froth", "The froth is drawn with no fine lines, and its coat gives back a part of the light and not all of it.", "lines");
}

// ---- the nucleus's weak side (S3w): one word of a nucleon turned, the hand read beside its corner. The module is run here, and a number that
// the results print otherwise stops the group. The measured numbers are the results' own.
function weakSide(mod) {
  const neg = (x) => String(x).replace("-", "−"), whose = TIER.weak.results, text = results("weak"), found = since(kernel(whose), TODAY), X = load(mod);
  checks("weak", found);
  X.w_init();
  const get = (re) => pick(text, re, whose).map((s) => Number(s.replace("−", "-"))), whole = (i) => X.w_num(i), same = (a, b, what) => { if (a !== b) throw new Error(`${whose} prints ${what} ${b}, and the module gives ${a}`); };
  const pis = (w) => (w & 1) + (w >> 1 & 1) + (w >> 2 & 1), corners = Array.from({ length: 16 }, (_, w) => { const read = X.w_read(w); return { w, pis: pis(w), read, hand: whole(2), acts: whole(3) }; });
  const by = [0, 1, 2, 3].map((n) => corners.filter((c) => c.pis === n)), reads = by.map((c) => { if (new Set(c.map((x) => `${x.read} ${x.hand} ${x.acts}`)).size !== 1) throw new Error("corners alike by their πs read apart"); return c[0]; });
  const [r0, r1, r2, r3] = get(/The read beside a corner is (\d+) with no `π`, (−\d+) with one, (−\d+) with two and (\d+) with three/);
  [r0, r1, r2, r3].forEach((r, n) => same(reads[n].read, r, `the read with ${n} πs`));
  const acts = corners.filter((c) => c.w < 8 && c.acts).length;
  const sets = [0, 1].flatMap((z) => [0, 1, 2].map((i) => { X.w_set(z, i); return { from: z, words: [whole(4), whole(5), whole(6)], charge: whole(7) / 6, gone: whole(8) / 6, kind: whole(9) }; }));
  const turned = (from, to) => sets.filter((s) => s.from === from && s.kind === to), stray = sets.filter((s) => s.kind === -1);
  X.w_strengths(); const [F, G, N, muP, muN] = [10, 11, 12, 13, 14].map(whole);
  X.w_hands(); const [a, A, B, D] = [16, 17, 18, 19].map(whole);
  X.w_neutron(); const [energy, , integral, rate, life] = [0, 1, 2, 3, 4].map((i) => X.w_val(i));
  const [ratio, ratioErr] = get(/It is −5\/3\. The measured value is (−[\d.]+) ± ([\d.]+)\./), over = Math.abs(G / F / ratio) - 1;
  const [printed, lived, livedErr] = get(/The kernel reads ([\d.]+) s\. The measured life is ([\d.]+) ± ([\d.]+) s/), [with_] = get(/with the measured `λ` the same sum reads (\d+) s/);
  same(life.toFixed(1), String(printed), "a life of");
  const again = life * (1 + 3 * (G / F) ** 2) / (1 + 3 * ratio ** 2);
  same(again.toFixed(0), String(with_), "with the measured ratio a life of");
  const [sum, measuredSum] = get(new RegExp(`The kernel reads ${A + B}/${D}, which is ([\\d.]+)\\. The measured sum is ([\\d.]+)\\.`)), [paper] = get(new RegExp(`The module with the paper's rule planted in it reads (−\\d+)/${D}\\.`));
  same(((A + B) / D).toFixed(3), sum.toFixed(3), "A + B as");
  const mirrors = [["beryllium-7", 2], ["boron-9", 3], ["carbon-11", 4], ["neon-19", 8]].map(([name, row]) => {
    if (X.w_mirror(row) !== 1) throw new Error(`row ${row} has no mirror`);
    const q = X.w_val(0), [said, real] = get(new RegExp(`\\| ${name} \\| [^|]+ \\| [^|]+ \\| ([\\d.]+) \\| ([\\d.]+) \\|`));
    same(q.toFixed(4), said.toFixed(4), `for ${name}`);
    return { name, q, real, off: 100 * (q / real - 1), positron: whole(21) === 1 };
  });
  const run = [file("run", mod, "the module, run by make_records.mjs"), file("run", kernel(whose), "the record of the gate, and the measured numbers beside")], control = own("control", "weak.bits"), known = "The measured number was known before the brief was written, and no test reads it.";

  statement("weak.hand", { found, about: "the hand of a corner of the walk, read in the kernel",
    says: `Beside a corner of the walk the kernel reads a whole number: ${r0} with no π, ${neg(r1)} with one, ${neg(r2)} with two and ${r3} with three. Its sign is the corner's hand. Laid against the beat's own sign it picks ${word(acts)} of the eight corners, those with one π or none, and there the weak force acts.`,
    when: "The reader is kept over a beat's fifteen hops and turned a little after each about the axis on which the three colours lie alike. The numbers are counted at the corner in whole numbers, and the gate reads them a second way from the true beat. They are not proved here. That the weak force goes by the corner's hand is the brief's choice, and the printed paper's rule is another.",
    grounds: [...run, control, cite("rests_on", "words.hands.derived", "the hands of the eight corners, proved another way"), cite("rests_on", "words.hands.one_setting", "with these hands the sixteen words are one family of the Standard Model"), cite("mentions", "words.hands.read_owed", "the question that this read bears on")],
    wrong_if: "w_read gives another number at one of the sixteen words, or its sign is not the hand that words.hands.derived proves.",
    numbers: [...reads.map((c, n) => num(`the read with ${n} πs`, c.read, "a whole number")), num("corners where the weak force acts", acts, "corners", 8)],
    native: { id: "WEAK.md, B2", label: "the read beside a corner" }, use: { f12: ["premise", "The nucleus's words turn by this hand, and it is read and not declared."] } });
  statement("weak.turn", { found, about: "one word of a nucleon turned in the kernel",
    says: `The kernel turns one down of a neutron into an up. The three words still close, a proton stands, and a charge of ${neg(turned(0, 1)[0].gone)} has left. Of the six ways to turn one word of a nucleon ${word(turned(0, 1).length)} make a neutron a proton, ${word(turned(1, 0).length)} a proton a neutron, and ${word(stray.length)} leave a closed set that is neither.`,
    when: "A turn moves a word's beat bit and leaves its colour. Each set's charge is summed from its words before and after. Which turns a free nucleus has the energy for is not this statement's.",
    grounds: [...run, control, own("rests_on", "nucleus.closing", "which three words close"), own("rests_on", "weak.hand", "where a word turns"), cite("rests_on", "steelman.l390.forced_charge", "a word's charge in closed form")],
    wrong_if: "w_set gives another set, charge or kind at one of the six turns.",
    numbers: [num("a neutron made a proton", turned(0, 1).length, "turns", 3), num("a proton made a neutron", turned(1, 0).length, "turns", 3), num("a set that is neither", stray.length, "turns", 6), num("the charge that leaves a neutron", turned(0, 1)[0].gone, "of a proton's")],
    native: { id: "WEAK.md, B4", label: "the set" }, use: { f12: ["premise", "Item 28's nucleus can change its charge from here on, a word at a time."] } });
  statement("weak.strengths", { found, about: "how strongly a nucleon turns with its spin and without it",
    says: `By the count of its three words a neutron turns with its spin ${G / 6}/${F / 6} as strongly as without it, and with the other sign: −1.667. The measured ratio is ${neg(ratio)} ± ${ratioErr}, and the count is ${Math.round(100 * over)}% over it.`,
    when: `The three words share one place state, which leaves one state for a nucleon of spin up. Their own motion is left out. The same count gives the neutron's moment as ${neg(muN / 18)}/${muP / 18} of the proton's, −0.667, where the measured one is ${neg(get(/\| the neutron's moment over the proton's \| [^|]+ \| (−[\d.]+) \|/)[0])}. ${known}`,
    grounds: [...run, control, own("rests_on", "weak.hand", "the sign: the quark and the electron have the same hand"), own("rests_on", "nucleus.closing", "the three words, one of each colour")],
    wrong_if: "The sum over the six orders of three words gives another strength, or the measured ratio is another.",
    numbers: [num("without the spin", F, "tops over 18"), num("with the spin", G, "tops over 18"), num("the state's norm", N, "the bottom"), num("the count's ratio", (-G / F).toFixed(4), "the strength with the spin over the one without"), num("the measured ratio", ratio, "the same"), num("its error", ratioErr, "the same"), num("the count over the measured", (100 * over).toFixed(1), "%")],
    native: { id: "WEAK.md, B5", label: "the strengths" }, use: { f12: ["limit", "The largest gap of the nucleus's weak side is this ratio."] } });
  statement("weak.leaving", { found, about: "how an electron and an antineutrino leave a turned neutron",
    says: `The kernel gives the three numbers of a neutron's fall as a = ${neg(a)}/${D}, A = ${neg(A)}/${D} and B = ${B}/${D}. A + B is ${A + B}/${D}, over 0 as the measured ${measuredSum} is. With the printed paper's rule in the module it is ${neg(paper)}/${D}.`,
    when: `a goes with the angle between the electron and the antineutrino, A with the angle between the electron and the neutron's spin, B with the antineutrino's. All three follow from the ratio of the strengths. B less A is 1 less a for every ratio. The sign of A + B tells the two rules apart, whatever the ratio's size. ${known} The sign was measured long before.`,
    grounds: [...run, file("run", kernel("plants3w.mjs"), "the planted faults, the paper's rule among them"), control, own("rests_on", "weak.strengths", "the ratio, with its sign"), cite("mentions", "words.hands.one_setting", "the paper's rule beside these hands")],
    wrong_if: "The measured A + B is under 0, or w_hands gives another top.",
    numbers: [num("a", a, "tops over 84"), num("A", A, "tops over 84"), num("B", B, "tops over 84"), num("A + B", ((A + B) / D).toFixed(4), "the kernel's"), num("A + B, measured", measuredSum, "as measured"), num("A + B by the paper's rule", (paper / D).toFixed(4), "the module with that rule planted")],
    native: { id: "WEAK.md, B6", label: "the hands" }, use: { f12: ["premise", "Of the two rules on record for the second weak bit, the one laid in the kernel gives the sign that is measured."] } });
  statement("weak.life", { found, about: "the mean life of a free neutron by the kernel's count",
    says: `The kernel reads a free neutron's mean life as ${life.toFixed(1)} s. The measured one is ${lived} ± ${livedErr} s, so the kernel's is ${Math.round(100 * (1 - life / lived))}% short. With the measured ratio of the strengths the same sum reads ${again.toFixed(0)} s.`,
    when: `Fermi's constant, the electron's mass, light's coupling and the masses of a neutron and a hydrogen atom are declared, and no number is fitted. Light's pull on the electron is the simple factor, and light's own correction is left out. ${known}`,
    grounds: [...run, control, own("rests_on", "weak.strengths", "the strengths, and the miss that makes the life short"), cite("rests_on", "engine.kernel.s3.s1", "the declared masses")],
    wrong_if: "A sum over the electron's energy with the same numbers gives another life, or the measured ratio in it does not bring it near the measured life.",
    numbers: [num("the kernel's life", life.toFixed(2), "s"), num("the measured life", lived, "s"), num("its error", livedErr, "s"), num("with the measured ratio", again.toFixed(1), "s"), num("the energy set free", energy.toFixed(6), "MeV"), num("the sum over the energies", integral.toFixed(6), "in the electron's mass"), num("the rate", rate.toFixed(9), "a second")],
    native: { id: "WEAK.md, B7", label: "the rate" }, use: { f12: ["limit", "The life is short by the ratio's miss alone, within 1.4%."] } });
  statement("weak.mirrors", { found, about: "the energies of four mirror nuclei by the kernel's count",
    says: `By the count the kernel gives the energy between four pairs of mirror nuclei: ${list(mirrors.map((m) => `${m.q.toFixed(2)} MeV at ${m.name}`))}. The measured ones are ${list(mirrors.map((m) => m.real.toFixed(2)))}.`,
    when: `Two mirror nuclei differ in one word's kind and in their charge's own energy, taken as spread evenly in a ball of the declared radius. ${mirrors[1].name[0].toUpperCase() + mirrors[1].name.slice(1)} is ${Math.round(mirrors[1].off)}% over, and the cause is not read. That such a nucleus holds together is not claimed: boron-9 does not. ${known}`,
    grounds: [...run, control, own("rests_on", "nucleus.mass", "the count: a neutron weighs what a proton does"), cite("rests_on", "engine.kernel.s3.s1", "the declared radii and masses")],
    wrong_if: "w_mirror gives another energy at one of the four rows.",
    numbers: mirrors.flatMap((m) => [num(`${m.name}, the kernel's`, m.q.toFixed(4), "MeV"), num(`${m.name}, measured`, m.real, "MeV"), num(`${m.name}, the kernel's over the measured`, m.off.toFixed(2), "%")]),
    native: { id: "WEAK.md, B7", label: "the mirrors" }, use: { f12: ["background", "What the count and the charge alone say of a nucleus's weak side, beside what is measured."] } });
  statement("weak.ratio_owed", { found, kind: "question", about: "the ratio of a neutron's two strengths",
    says: "Does the motion of the three words in a nucleon take the ratio of its strengths from the count's −1.667 to the measured −1.275?",
    when: "The count holds the three words in one place state. The brief lays the gap to their motion, which it leaves out, and no run shows it.",
    grounds: [own("rests_on", "weak.strengths", "the gap"), own("rests_on", "weak.life", "what the gap does to the life"), file("source", kernel("briefs/WEAK.md"), "the brief's choice 2")],
    wrong_if: "A record holds the ratio read on a nucleon of three moving words.",
    decided_by: "The hadron's state of three moving words, derived on the walk with no measured ratio in it, and the two strengths read on that state.",
    native: { id: "WEAK.md, choice 2", label: "owed by the hadron" }, use: { f12: ["limit", "Until it is answered a neutron's life in the kernel is 38% short."] } });
  link("nucleus.closing", "led_to", "weak.turn", "The sets that close are the ones whose words the weak side turns.", "weak");
  link("weak.strengths", "led_to", "weak.ratio_owed", "The ratio is 31% over the measured one, and the words' motion is what the count leaves out.", "weak");
}

// ================================================ two nitrogen molecules: kernel_s4a.wasm and kernel_s4k.wasm
// The numbers are S4A_RESULTS.md's. The parts of a place, the law and the gas are formed again here from the lines of
// s4a_runs/ by the tier's own host, and a lone N2 is solved again in both modules beside the brief's table. A number
// that the results print otherwise stops the group.
async function nitrogen(mod) {
  const T = TIER.nitrogen, whose = T.results, told = results("nitrogen").replaceAll("−", "-");
  const brief = kernel("briefs/NITROGEN.md"), asked = flat(brief).replaceAll("−", "-");
  const found = since(kernel(whose), TODAY), minus = (x) => String(x).replace("-", "−");
  const N = "([-+]?[\\d.]+)", E = "([\\d.]+e-\\d+)", THREE = ` \\| ${N} \\| ${N} \\| ${N} \\|`;
  const get = (words) => pick(told, new RegExp(words), whose);
  const ask = (words) => pick(asked, new RegExp(words), "briefs/NITROGEN.md");
  // a number that the results print, held at its own digits to the reading here
  const same = (what, value, printed) => {
    const digits = printed.split(/[.e]/)[1]?.length ?? 0, sign = printed.startsWith("+") && value > 0 ? "+" : "";
    const read = printed.includes("e") ? value.toExponential(digits) : sign + value.toFixed(digits);
    if (read !== printed) throw new Error(`${whose} has ${printed} for ${what}, and the reading is ${value}`);
    return printed.replace("+", "");
  };
  const [older, scripts] = get("and S4h's and S4b's pins, (\\d+) records of (\\d+) scripts, on every field but ");
  checks("nitrogen", found, {
    gate: " Where no nitrogen stands the two meet the pins of kernel_s4h.wasm and kernel_s4b.wasm as well, " +
      `${older} records of ${scripts} scripts, on every field but the digest of the table that grew. The gate's ` +
      "bars on a lone molecule were moved after a reading, as nitrogen.moved_bars tells.",
    plants: " Three of the list stand outside the modules' text, in copies of the two scripts beside them that " +
      "form a pair's parts, the law and the gas." });

  const host = (f) => import(pathToFileURL(kernel(f)).href), most = (v) => Math.max(...v.map(Math.abs));
  const V = await host("scripts4a.mjs"), H = await host("run4a.mjs"), Law = await host("law4a.mjs");
  const run = { dir: V.RUNS, wide: mod, step: kernel(T.beside), places: V.PLACES };
  const { numbers, parts, left } = H.lawOf(run), { got } = H.standing(run);
  const kj = (v) => V.KJ * v, up = (v) => [...v].sort((a, b) => a - b), length = (V.LENGTH * V.BOHR).toFixed(4);

  // ---- one place, and the ten that the outside trial solved
  const of = (i) => { const l = got.find((g) => g.i === i); return { ...l, ...V.partsOf(l.said, l.level) }; };
  const P = of(302), row = get(`\\| 302 \\| ${N} \\| ${N} \\([^)]*\\) \\| ${N} \\([^)]*\\) \\| ${N} \\|`);
  const [apart, cubes, step, whole] = [V.middles(P.x), kj(P.limit), kj(P.step), kj(P.whole)]
    .map((value, k) => same(`number ${k + 1} of place 302`, value, row[k]));
  const off = H.TRIAL.map(([i, , limit, more, by]) => [kj(of(i).limit) - limit - more, kj(of(i).step) - by]);
  const [cubesOff, cubesBar, stepOff, stepBar] = get(`the cubes within ${N} kJ/mol, bar ${N}; the step within ` +
    `${N}, bar ${N} `);
  [cubesOff, stepOff].forEach((printed, k) => same(`part ${k + 1} beside the trial's`, most(off.map((v) => v[k])),
    printed));
  // how the two stand: each axis's lean from the line of the middles, and the angle between the axes
  const axis = (from, to) => to.map((v, k) => v - from[k]), one = axis(P.x[0], P.x[1]), other = axis(P.x[2], P.x[3]);
  const line = P.x[0].map((v, k) => P.x[2][k] + P.x[3][k] - v - P.x[1][k]);
  const [leans, leansToo, crossed] = [[one, line], [other, line], [one, other]].map(([a, b]) => (180 / Math.PI *
    Math.acos(Math.abs(a.reduce((s, v, k) => s + v * b[k], 0)) / Math.hypot(...a) / Math.hypot(...b))).toFixed(0));
  const [quad] = get("the field, aug-cc-pVQZ, (\\d+) functions"), [triple] = get("aug-cc-pVTZ, (\\d+) functions");
  const [double] = get("aug-cc-pVDZ, (\\d+) functions");
  const [seconds, places] = get("\\| (\\d+) s, the median of (\\d+), ");
  same("a place's seconds", up(got.map((l) => l.seconds[0] + l.seconds[1]))[got.length >> 1], seconds);
  same("the places", got.length, places);
  // the trial at that place: its cubes over the limit of wider spaces, its step in this space and in the next
  const [, over, stepHere, stepNext] = ask(`\\| 302 \\| ${N} \\| -[\\d.]+ \\| \\+${N} \\| ${N} \\| ${N} \\|`);

  // ---- the law, each place read by the numbers formed on the other nine tenths
  const [low, two, five, ten, sixteen] = [["under 0", -Infinity, 0], ["under 2, A6's", -Infinity, 2],
    ["2 to 5", 2, 5], ["5 to 10", 5, 10], ["10 to 16", 10, 16]].map(([name, from, to]) => {
    const some = left.filter((r) => !r.far && r.e >= from && r.e < to).map((r) => r.off);
    const [n, rms] = get(`\\| ${name} \\| (\\d+) \\| ${N} \\|`);
    return { n: same(`the places ${name}`, some.length, n), rms: same(`the rms ${name}`, V.rms(some), rms) };
  });
  const [lawBar] = get(`over the \\d+ near ones under 2 kJ/mol; the bar is ${N}\\.`);
  const past = left.filter((r) => r.far), away = up(past.map((r) => r.apart)), ends = up(left.map((r) => r.e));
  const close = up(left.filter((r) => !r.far).map((r) => r.apart));
  const [near, end, many, far] = get(`\\| the far ones, ${N} to ${N} Å \\| (\\d+) \\| ${N} \\|`);
  same("the nearest far place", away[0], near);
  same("the farthest", away.at(-1), end);
  same("the far places", past.length, many);
  same("the rms of the far places", V.rms(past.map((r) => r.off)), far);
  const [bottom, top] = get(`The places go from ${N} to ${N} kJ/mol`)
    .map((printed, k) => same(`end ${k + 1} of the places`, ends.at(-k), printed));
  const { e: deep, x } = Law.least(numbers), turn = Math.abs(x[1]) % Math.PI;
  const [least, at, lean] = get(`Its least is ${N} kJ/mol, two parallel molecules ${N} Å apart that lean (\\d+) ` +
    "degrees");
  same("the least of the law", deep, least);
  same("the middles at the least", x[0], at);
  same("the lean at the least", Math.min(turn, Math.PI - turn) * 180 / Math.PI, lean);

  // ---- the gas
  const gas = (how, by = numbers) => Law.virial(by, H.HEAT, how), full = gas(), bare = (v) => v.replace("+", "");
  const three = (name, read) => get(`\\| ${name}${THREE}`).map((v, k) => same(`${name}, ${H.HEAT[k]} K`, read[k], v));
  const B = three("whole", full), still = three("the nuclei classical", gas({ quantum: 0 }));
  const stiff = three("the turns' part of the quantum term left out", gas({ spin: 0 }));
  const [tail] = get(`What stands past 16 Å holds ${N} at 273\\.15 K`);
  same("what stands past 16 Å", full[0] - gas({ tail: false })[0], tail);
  const [moved, movedBar] = get(`a tenth left out moves the second virial coefficient by ${N} cm³/mol at the most, ` +
    `bar ${N};`);
  same("a tenth left out", most(parts.flatMap((c) => gas({}, c).map((v, k) => v - full[k]))), moved);
  const [bar, ...trial] = get(`The bars are ${N} about ${N}, ${N} and ${N}, the outside trial's`).map(bare);
  const deeper = ask(`With second order carried from aug-cc-pV5Z it is ${N}, ${N} and ${N}\\.`).map(bare);

  // ---- a lone N2 in both modules, beside the brief's table of a published program
  const [A, K] = [mod, run.step].map(V.load);
  const beside = (space, read) => {
    const printed = ask(`\\| ${space} \\| \\d+${" \\| (-[\\d.]+)".repeat(read.length)} \\|`);
    return most(read.map((v, k) => v - Number(printed[k])));
  };
  const second = (space) => {
    const [field, pairs, cc, all] = V.stepAlone(K, space, V.lone()).level;
    return [field, pairs - field, cc - field, all - cc];
  };
  const miss = get(`the first ${E}, ${E} and ${E}, bar ${E}; the second ${E}, bar ${E}, and ${E} in STO-3G, bar ` +
    `${E} \\|`);
  const SPACES = ["STO-3G", "aug-cc-pVDZ", "aug-cc-pVTZ", "aug-cc-pVQZ"];
  const lone = [...[1, 2, 3].map((k) => beside(SPACES[k], V.wideAlone(A, k, V.lone()).said)),
    ...[1, 0].map((k) => beside(SPACES[k], second(k)))];
  const [d, t, q, d2, sto] = lone.map((v, k) => {
    same(`a lone molecule, number ${k + 1}`, v, miss[[0, 1, 2, 4, 6][k]]);
    return plain(v);
  });
  const digit = (v) => Number(v).toFixed(-Math.round(Math.log10(v)));
  const [ref, asks, refSto, asksSto] = get(`in the referee at the brief's bars: ${E} at the most in the three ` +
    `wider spaces, bar ${E}, and ${E} in STO-3G, bar ${E}\\.`);
  const [coarse, finer] = get("squares end at 2\\^(-\\d+) hartree, as S4h's do, and that alone is the miss: with " +
    "squares down to 2\\^(-\\d+) the referee stands");

  const res = file("run", kernel(whose), "the record of the solves, of the law and of the gas");
  const source = file("source", brief, "the brief, with its bars and the outside trial's numbers");
  const teller = file("run", kernel("run4a.mjs"), "the program that solves the places and tells the law and the gas");
  const modules = [file("run", mod, "the module of the two wide spaces"),
    file("run", run.step, "the module of the narrower one")];
  const kept = fs.readdirSync(V.RUNS).filter((f) => /^pairs_.*\.jsonl$/.test(f)).sort()
    .map((f) => path.join(V.RUNS, f));
  const home = kept.find((f) => fs.readFileSync(f, "utf8").includes('"i":302,'));
  const control = own("control", "nitrogen.bits");
  const sum = file("run", kernel("law4a.mjs"), "the law's form, and the sum that gives the gas");
  const law = file("run", path.join(V.RUNS, "law.json"), "the law's numbers, each with its function");

  statement("nitrogen.place", { found,
    about: "two nitrogen molecules at one place, solved from their electrons in the kernel",
    says: `Two nitrogen molecules at one place, their middles ${apart} Å apart, hold ${minus(whole)} kJ/mol in the ` +
      `kernel. Second order at its limit gives ${minus(cubes)}, and what CCSD(T) adds to second order gives ` +
      `${step} back.`,
    when: `The pair is place 302 of the runs. The two axes lean ${leans} and ${leansToo} degrees from the line of ` +
      `the middles and stand ${crossed} degrees apart. The energy is the pair's, less that of each molecule alone ` +
      `in the pair's own functions. Second order is solved in aug-cc-pVTZ and aug-cc-pVQZ, ${triple} and ${quad} ` +
      `functions, and carried on by the cubes of the two. CCSD(T) is solved in aug-cc-pVDZ, ${double} functions. ` +
      "The spaces are declared, and no number of a solve is fitted. The two inner orbitals of each molecule are " +
      `frozen, and its nuclei are held ${length} Å apart. At ten places a published program's two parts by the ` +
      `same recipe stand within ${cubesOff} and ${stepOff} kJ/mol. In that program's wider spaces the first part ` +
      `at this place is ${over} lower and the second ${(stepNext - stepHere).toFixed(3)} higher.`,
    grounds: [res, teller, file("run", home, "the place's line, every part by its bits"), ...modules, source, control,
      own("rests_on", "nucleus.charge", "the charge 7 of a nitrogen, which its words sum to")],
    wrong_if: "A solve of place 302 on these bytes reads another part, or another program's in the same spaces " +
      `stands over ${cubesBar} kJ/mol from the first part or over ${stepBar} from the second.`,
    numbers: [num("whole", whole, "kJ/mol"), num("second order at its limit", cubes, "kJ/mol"),
      num("what CCSD(T) adds, aug-cc-pVDZ", step, "kJ/mol"),
      ...[["the mean field, aug-cc-pVQZ", P.Q.field], ["second order, aug-cc-pVTZ", P.T.correlation],
        ["second order, aug-cc-pVQZ", P.Q.correlation], ["what the cubes carry on", P.carried],
        ["CCSD past second order", P.D.ccsd], ["the triples", P.D.triples]].map(([name, v]) =>
        num(name, kj(v).toFixed(3), "kJ/mol")), num("the middles apart", apart, "Å"),
      num("the first part off the published program's, at the most", cubesOff, "kJ/mol", H.TRIAL.length),
      num("the second part off the published program's, at the most", stepOff, "kJ/mol", H.TRIAL.length),
      num("one processor's time a place, the middle one", seconds, "s", places)],
    native: { id: "NITROGEN.md, FA2", label: "place 302" },
    use: { f12: ["premise",
      "The first pull between two molecules of the cube's air that a tier of the kernel solves."] } });
  statement("nitrogen.law", { found, about: "the kernel's law of two nitrogen molecules",
    says: `A law of ${Law.MANY} numbers carries the kernel's solves to the places of two nitrogen molecules that ` +
      `are not solved. On the ${two.n} near places under 2 kJ/mol it leaves ${two.rms} kJ/mol rms, each read by ` +
      "numbers formed without it.",
    when: `The law is formed on ${places} solved places, from ${minus(bottom)} to ${top} kJ/mol: ` +
      `${left.length - past.length} near ones with their middles ${close[0].toFixed(1)} to ` +
      `${close.at(-1).toFixed(1)} Å apart, and ${many} far ones at ${near} to ${end}. A molecule is five points on ` +
      "its axis. Each kind of two points has two exponentials of their distance and one or two damped powers, and " +
      "three numbers stand before products of charges. The form and its rates are declared, after an outside " +
      `trial. Where the molecules are pressed together the law leaves more: ${five.rms} kJ/mol rms from 2 to 5 ` +
      `kJ/mol, ${ten.rms} from 5 to 10 and ${sixteen.rms} from 10 to 16. Past 16 no place stands. The law's least ` +
      `is ${minus(least)} kJ/mol at ${at} Å, two parallel molecules that lean ${lean} degrees, and no solve stands ` +
      "there.",
    grounds: [res, teller, law, sum,
      ...kept.map((f) => file("run", f, "solved places, a line each")), control,
      own("rests_on", "nitrogen.place", "what a solve of a place is made of")],
    wrong_if: `run4a.mjs law, on other places of two nitrogen molecules solved the same way, leaves over ${lawBar} ` +
      "kJ/mol rms under 2 kJ/mol.",
    numbers: [num("numbers in the law", Law.MANY, "numbers"), num("places solved", places, "places"),
      num("left under 2 kJ/mol, rms", two.rms, "kJ/mol", two.n), num("left under 0, rms", low.rms, "kJ/mol", low.n),
      num("left from 2 to 5 kJ/mol, rms", five.rms, "kJ/mol", five.n),
      num("left from 5 to 10 kJ/mol, rms", ten.rms, "kJ/mol", ten.n),
      num("left from 10 to 16 kJ/mol, rms", sixteen.rms, "kJ/mol", sixteen.n),
      num(`left at ${near} to ${end} Å, rms`, far, "kJ/mol", many), num("the law's least", least, "kJ/mol"),
      num("the middles there", at, "Å")],
    native: { id: "NITROGEN.md, A6", label: "the law" },
    use: { f12: ["premise",
      "What carries the pull of two N2 to every such pair of the cube's air, where a walk asks for it."] } });
  statement("nitrogen.virial", { found, about: "the second virial coefficient of nitrogen gas by the kernel's law",
    says: "By the kernel's law of two nitrogen molecules nitrogen gas has a second virial coefficient of " +
      `${minus(B[0])} cm³/mol at 273.15 K, ${minus(B[1])} at 300 K and ${B[2]} at 373.15 K.`,
    when: "The coefficient is a mean over the turns and the distance of two stiff molecules. The nuclei's motion " +
      `enters by its first quantum part, and with classical nuclei it reads ${list(still.map(minus))}. A molecule ` +
      `weighs ${Law.MASS} u, the count of its closed sets of words. A tenth of the solved places left out moves it ` +
      `by ${moved} at the most. An outside trial of the same recipe reads ${list(trial.map(minus))}, and the ` +
      `brief's bar is ${bar} about them. With second order carried on from a wider space that trial reads ` +
      `${list(deeper.map(minus))}, so what stands past aug-cc-pVQZ moves it by more than the law's own doubt. No ` +
      "measured value of nitrogen enters the law or stands beside a number here.",
    grounds: [res, teller, law, sum, source, control,
      own("rests_on", "nitrogen.law", "the law that the mean is taken of"),
      own("rests_on", "nucleus.mass", "the count that is a nucleus's mass")],
    wrong_if: "Another sum of the same law gives another number at one of the three heats, or the law formed on " +
      `other solved places moves one by over ${movedBar} cm³/mol.`,
    numbers: [...B.map((v, k) => num(`at ${H.HEAT[k]} K`, v, "cm³/mol")),
      ...still.map((v, k) => num(`with classical nuclei, at ${H.HEAT[k]} K`, v, "cm³/mol")),
      ...stiff.map((v, k) => num(`with the turns' quantum part left out, at ${H.HEAT[k]} K`, v, "cm³/mol")),
      num("of it past 16 Å, at 273.15 K", tail, "cm³/mol"),
      num("moved by a tenth left out, at the most", moved, "cm³/mol"),
      ...trial.map((v, k) => num(`the outside trial's, at ${H.HEAT[k]} K`, v, "cm³/mol")),
      ...deeper.map((v, k) => num(`that trial's from a wider space, at ${H.HEAT[k]} K`, v, "cm³/mol")),
      num("the brief's bar", bar, "cm³/mol")],
    native: { id: "NITROGEN.md, FA3", label: "the gas" },
    use: { f12: ["premise",
      "The first number of a gas of the cube's air that comes from the kernel's own solves."] } });
  statement("nitrogen.moved_bars", { found, what: "instrument",
    about: "a lone nitrogen molecule in kernel_s4a.wasm and kernel_s4k.wasm beside a published program",
    says: "Both modules miss a bar that the brief set on a lone nitrogen molecule, and the bars were moved after " +
      `the reading. kernel_s4a.wasm stands ${d} and ${t} hartree off a published program in two spaces, where the ` +
      `bar was ${digit(asks)}. kernel_s4k.wasm stands ${sto} off in a third, where it was ${digit(asksSto)}.`,
    when: `The two nuclei stand ${length} Å apart. The first module's squares end at 2^${coarse} hartree, as ` +
      `kernel_s4h.wasm's do, and with squares down to 2^${finer} the referee stands ${plain(Number(ref))} hartree ` +
      "off. The second module has the published digits of STO-3G and the program fewer, and on the program's " +
      `digits the referee stands ${plain(Number(refSto))} off. So the referee meets the brief's bars where the ` +
      `modules miss them. The first module is read at ${digit(miss[3])} hartree now, and the second at ` +
      `${digit(miss[7])} in STO-3G. The largest miss is ${kj(lone[0]).toFixed(3)} kJ/mol of a lone molecule.`,
    grounds: [res, source, ...modules, file("run", kernel("gate4a.mjs"), "the gate, with the bars as they stand"),
      control],
    wrong_if: "A lone nitrogen molecule solved again on these bytes stands inside the brief's bars, or the referee " +
      "with the finer squares stands outside them.",
    numbers: [num("the first module, aug-cc-pVDZ", d, "hartree"), num("the first module, aug-cc-pVTZ", t, "hartree"),
      num("the first module, aug-cc-pVQZ", q, "hartree"), num("the second module, aug-cc-pVDZ", d2, "hartree"),
      num("the second module, STO-3G", sto, "hartree"),
      num("the brief's bar in the wider spaces", digit(asks), "hartree"),
      num("the brief's bar in STO-3G", digit(asksSto), "hartree"),
      num("the first module's bar now", digit(miss[3]), "hartree"),
      num("the second module's bar in STO-3G now", digit(miss[7]), "hartree"),
      num("the referee with finer squares, at the most", plain(Number(ref)), "hartree"),
      num("the referee on the program's digits of STO-3G", plain(Number(refSto)), "hartree")],
    native: { id: "NITROGEN.md, part 8", label: "A2's bars" },
    use: { f12: ["limit", "The gate's green on a lone nitrogen molecule is read at bars that a reading moved."] } });
  statement("nitrogen.owed", { found, kind: "question", about: "the cube's air with a pull between its molecules",
    says: "What does the cube's air do when its molecules pull on each other?",
    when: "The kernel has the pull of two nitrogen molecules and of no other pair of air. Oxygen's two odd " +
      "electrons and argon's inner shells want solvers of their own. Three nitrogen molecules at once are not " +
      "solved. No walk and no cube takes the law. The water cube page moves its air by an outside program's law, " +
      "on trial.",
    grounds: [own("rests_on", "nitrogen.law", "the one pull that the kernel has"), source,
      own("mentions", "page.air", "the law that moves the page's air")],
    wrong_if: "A record holds a walk of the cube's air under a pull that the kernel solved.",
    decided_by: "The pairs with oxygen and with argon solved in the kernel, three nitrogen molecules solved at " +
      "once, and the cube's air walked under those laws beside the same air with no pull.",
    native: { id: "NITROGEN.md, part 1", label: "not in it" },
    use: { f12: ["limit",
      "Until it is answered no molecule of the cube's air feels a pull that the kernel solved."] } });
  link("nitrogen.place", "qualifies", "page.air",
    "That record says that no tier of the kernel solves the air's pairs. One of the six, two nitrogen molecules, " +
      "is solved by kernel_s4a.wasm and kernel_s4k.wasm here, and the page's law for it is still the outside " +
      "program's.",
    "nitrogen");
  link("nitrogen.moved_bars", "qualifies", "nitrogen.bits",
    "The gate's green holds a lone molecule to bars that were moved after a reading.", "nitrogen");
  link("nitrogen.law", "led_to", "nitrogen.owed",
    "The law is of one pair of air, and no walk and no cube takes it.", "nitrogen");
}

// ================================================================ the row of the kernel's own water: s5y_runs/row
// The six numbers of the cube's clock, with their errors and bars, as `row5y.mjs read` forms them from the files of
// ROW.md's 24 units. A number is printed at the figures its error has.
function row(dir) {
  const at5 = (f) => path.join(dir, f), mod = kernel(TIER.grown.module), R = read(at5("row.json")), r1 = read(at5("R1.json"));
  if (R.scale !== 1) throw new Error("the row on file is a trial's");
  if (R.kernel_sha256 !== sha(mod)) throw new Error("the row on file is another module's");
  const found = since(at5("row.json"), TODAY), about = "the kernel's own water under its grown law, on the bench";
  const run = [file("run", at5("row.json"), "the row and its bars, formed from the runs' files"),
    file("run", kernel(TIER.row.results), "the record of the runs"),
    file("run", kernel("row5y.mjs"), "the program that runs and reads"), file("run", mod, "the module that ran"),
    own("control", "row.program"), own("rests_on", "grown.fit", "the law, from pairs the kernel solved")];
  const LAW = "The law is the kernel's own, from pairs solved exactly in the minimal basis STO-3G, two molecules at a " +
    "time. Each molecule is rigid and its atoms are classical. Nothing presses on the column, and the step is 2.5 fs. " +
    "It is not real water's.";
  const figures = (e) => Math.max(0, 1 - Math.floor(Math.log10(e))), at = ({ mean, err }) =>
    [mean.toFixed(figures(err)), err.toFixed(figures(err))];
  const barsOf = (part) => R.bars.filter((b) => b.part === part);
  // the bars of a number, in words: all held, or which are missed
  const stand = (...parts) => {
    const b = parts.flatMap(barsOf), missed = b.filter((x) => !x.ok), n = word(b.length);
    if (!b.length) throw new Error(`no bar is formed for ${parts}`);
    return missed.length ? `${missed.length === b.length ? `${b.length > 1 ? "All " : ""}${n} of its bars` :
      `${word(missed.length)} of its ${n} bars`} missed: ${missed.map((x) => x.what).join("; ")}.`
      : `Its ${b.length > 1 ? `${n} bars are` : "bar is"} held.`;
  };
  const [aS, aL, L0, cS, cL, tM] = R.water, again = (p) => `Part ${p} of row5y.mjs, run again on these bytes, reads ` +
    "another number, or more layings move it by over three of its errors.";
  const ROW = "One of the row of six numbers by which the cube's clock freezes water, on constants from the tier below";
  const say = (name, id, s) => statement(`row.${name}`, { found, about, native: { id: `ROW.md, ${id}` },
    grounds: [...run, ...(s.more ?? [])], ...s, when: `${s.when} ${LAW}` });

  const gate = flat(kernel(TIER.row.results));
  const [green, tests] = pick(gate, /`node rowgate5y\.mjs`[^.|]*?(\d+) of (\d+)/, TIER.row.results);
  const [caught, faults] = pick(gate, /`node rowgate5y\.mjs --plants`[^.|]*?(\d+) of (\d+)/, TIER.row.results);
  statement("row.program", { found, what: "instrument", about: "the program that reads the row of the cube's clock",
    says: `The program that reads the six numbers gives back a known row and its errors from files made of it. Its ` +
      `gate reads ${green} of ${tests} tests green and catches ${caught} of ${faults} planted faults.`,
    when: "A unit run twice writes one and the same file, and two zones and a column at one temperature keep what " +
      "the zones give. The count speaks of the listed faults and of no other.",
    grounds: [file("run", kernel(TIER.row.results), "the record of the gate's reading"),
      file("run", kernel("rowgate5y.mjs"), "the gate and its faults"), file("run", kernel("row5y.mjs"), "the program"),
      own("control", "grown.bits", "the module against its referee")],
    wrong_if: "rowgate5y.mjs, run again on these bytes, reads another count of green tests or of faults caught.",
    numbers: [num("tests green", green, "tests", tests), num("faults caught", caught, "faults", faults)],
    native: { id: "ROW.md, Q1 to Q3" },
    use: { f8: ["test", "F8 asks for planted faults behind each equality; these are the measuring program's."] } });

  const [side, sideErr] = at({ mean: r1.side_star, err: r1.side_star_err });
  const [rise, riseErr] = at({ mean: r1.rise_star, err: r1.rise_star_err });
  say("lattice", "R1", { says: `The ice of the kernel's own water has its lowest energy at 60 K at a side of ${side} ` +
    `± ${sideErr} Å, and its cells stand ${rise} ± ${riseErr} Å apart. ${stand("R1")}`,
    when: `Columns of five cells with two free ends, one laying a side, ${r1.sides.length} sides. The side is the ` +
      `lowest point of a parabola through the three lowest. The errors are the blocks' and hold no spread between ` +
      `layings. The brief foretold 22.6 to 22.9 Å.`, wrong_if: again("R1"),
    numbers: [num("side", side, "Å"), num("side, its error", sideErr, "Å"), num("rise of a cell", rise, "Å"),
      num("rise, its error", riseErr, "Å")],
    use: { f12: ["premise", "The lattice that the cube's ice is laid on, on constants from the tier below."] } });

  const [cs, csErr] = at(R.c_s), [cl, clErr] = at(R.c_l), K6 = R.method.mean / (6.0 * 0.00831446261815324);
  say("heat_ice", "R2", { says: `The heat capacity of the ice of the kernel's own water is ${cs} ± ${csErr} kJ/mol/K ` +
    `from 160 to 200 K. ${stand("R2")}`,
    when: `The slope of the energy of a molecule inside, the two ends taken off, on columns of 5 and of 10 cells laid ` +
      `${word(R.c_s.each.length)} times each. The same reading from 40 to 80 K gives ${K6.toFixed(3)} of 6 K_B, the ` +
      `value of a rigid classical molecule's six motions. Real water's is ${cS} near melting.`, wrong_if: again("R2"),
    numbers: [num("heat capacity of the ice", cs, "kJ/mol/K"), num("its error", csErr, "kJ/mol/K"),
      num("the slope from 40 to 80 K", K6.toFixed(3), "of 6 K_B")],
    use: { f12: ["premise", `${ROW}.`] } });
  say("heat_liquid", "R3", { says: `The heat capacity of the liquid of the kernel's own water is ${cl} ± ${clErr} ` +
    `kJ/mol/K from 230 to 270 K. ${stand("R3")}`,
    when: `The least-squares slope of the energy of a molecule inside at five temperatures, on melted columns of 5 and ` +
      `of 10 cells laid ${word(R.c_l.each.length)} times each. The liquid stands at ` +
      `${list(R.rho.map((x) => x.mean.toFixed(2)))} g/cm³ at ${list(R.rho.map((x) => x.T))} K. Real water's heat ` +
      `capacity is ${cL}.`, wrong_if: again("R3"),
    numbers: [num("heat capacity of the liquid", cl, "kJ/mol/K"), num("its error", clErr, "kJ/mol/K"),
      ...R.rho.map((x) => num(`density at ${x.T} K`, x.mean.toFixed(3), "g/cm³"))],
    use: { f12: ["premise", `${ROW}.`] } });

  for (const [name, part, what, x, real] of [["conduct_liquid", "R4", "liquid", R.alpha_l, aL],
    ["conduct_ice", "R5", "ice", R.alpha_s, aS]]) {
    const [a, e] = at(x);
    say(name, part, { says: `The heat diffusivity of the ${what} of the kernel's own water is ${a} ± ${e} Å²/ps at ` +
      `${x.T.toFixed(0)} K. ${stand(part)}`,
      when: `One column of 10 cells between two zones of 8 Å, each reset over 0.2 ps, read for ${x.ps.toFixed(0)} ps. ` +
        `The error is the scatter of one column and holds no spread between columns.` +
        (what === "ice" ? " The number is the column's own path's, a lower bound of the bulk's." : "") +
        ` Real water's is ${real}.`, wrong_if: again(part),
      numbers: [num("heat diffusivity", a, "Å²/ps"), num("its error", e, "Å²/ps"), num("at", x.T.toFixed(1), "K")],
      more: [own("mentions", "bench.zones_lose", "why the zones are reset slowly")],
      use: { f12: [barsOf(part).every((b) => b.ok) ? "premise" : "limit", `${ROW}.`] } });
  }

  if (R.T_m && R.ell) {
    const [tm, tmErr] = at(R.T_m), [l, lErr] = at(R.ell);
    say("melting", "R6 and R7", { says: `The kernel's own water melts at ${tm} ± ${tmErr} K: there its front between ` +
      `ice and liquid stands still. ${stand("R6", "R7")}`,
      when: `A column of 8 cells whose two ends are melted, one at each of ${list(R.r6.map((x) => x.T))} K, read for ` +
        `200 ps. The rate is the energy's slope over what a molecule takes to melt, and the number is the zero of a ` +
        `line through the five rates. Real water's is ${tM}.`, wrong_if: again("R6"),
      numbers: [num("melting temperature", tm, "K"), num("its error", tmErr, "K"),
        ...R.r6.flatMap((x) => [num(`rate at ${x.T} K`, x.rate.toFixed(3), "molecules a ps"),
          num(`rate at ${x.T} K, its error`, x.rate_err.toFixed(3), "molecules a ps")])],
      use: { f12: ["premise", `Item 28 asks for freezing. ${ROW}.`] } });
    say("heat_of_melting", "R9", { says: `The kernel's own water takes ${l} ± ${lErr} kJ/mol to melt at ` +
      `${tm} K. ${stand("R9")}`,
      when: `The energy of a molecule inside the liquid less that of one inside the ice, each carried to the melting ` +
        `temperature by its own readings. Real water's is ${L0}.`, wrong_if: again("R2 or R3"),
      numbers: [num("heat of melting", l, "kJ/mol"), num("its error", lErr, "kJ/mol")],
      use: { f12: ["premise", `${ROW}.`] } });
  } else left.push("row.melting and row.heat_of_melting (no melting temperature is formed)");
  if (R.front && !R.front.refused) say("clock", "R10", { says: `The cube's clock freezes water on the row that the ` +
    `kernel reads from its own molecules. Its ice stands within ${R.front.worst.toFixed(2)} composites of Neumann's at ` +
    `all ${R.front.reads.length} reads.${R.front.ok ? "" : " Its bar of 0.5 is missed."}`,
    when: `The clock is kernel_s5t.wasm's, 20 K under the row's melting temperature and 4 K over it. Neumann's is the ` +
      `known answer for one front in a half space. It says that the clock runs on this row, and nothing of real water.`,
    grounds: [...run, file("run", kernel("kernel_s5t.wasm"), "the clock")],
    wrong_if: "row5y.mjs read, run again on the same files, reads the clock's ice 0.5 composites or more from Neumann's.",
    numbers: [num("the farthest from Neumann's", R.front.worst.toFixed(3), "composites"),
      num("reads", R.front.reads.length, "reads")],
    use: { f12: ["premise", "The clock runs on constants that are remainders of the molecules' own walk, and on no " +
      "number of real water's."] } });
  else left.push("row.clock (the clock refuses the row, or the row is not whole)");
  if (has(`${EXP}.row.melting`)) link("grown.bench_owed", "led_to", "row.melting", "The question asked what the bench " +
    "reads under the grown law, and the 24 runs read it.", "row");
  link("grown.bench_owed", "led_to", "row.heat_ice", "The question asked what the bench reads under the grown law, " +
    "and the 24 runs read it.", "row");
}

// ================================================================ the trial of a pair: s4p_runs/trial
// One hydrogen bond between two waters, solved from end to end in the steps the kernel is to take (PAIR.md). The
// numbers are the logs' and the engine's record's, in hartree.
function pairTrial(dir) {
  const T = (f) => path.join(dir, f), text = (f) => flat(T(f)), node = "linear_R2.9";
  const sectorAt = path.join(OBSERVATORY, `ct1/sector_${node}.json`), wholeAt = path.join(OBSERVATORY,
    `ct2/gd0_${node}.json`), sector = read(sectorAt), whole = read(wholeAt);
  const unit = read(path.join(OBSERVATORY, "compare0/references.json")).constants
    .hartree_kj_per_mol.value;
  const found = since(T("solve.txt"), TODAY);
  const S = text("solve.txt"), one = (re) => pick(S, re, "solve.txt");
  const [strings] = one(/, (\d+) strings/), [hl] = one(/E_HL (-[\d.]+)/);
  const state = (name) => one(new RegExp(`${name}: E (-[\\d.]+) residual (\\S+) passes (\\d+) in ([\\d.]+) s`));
  const [no, noLeft, noPasses] = state("E_no"), [ex, exLeft, exPasses] = state("E");
  const [passMs, passes, wholeS] = one(/a pass (\d+) ms, (\d+) passes, whole ([\d.]+) s/);
  const E = [["the two clouds brought together unchanged", hl, sector.e_hl_undeformed],
    ["no electron crossing", no, sector.e_noct], ["the lowest of all", ex, whole.e_full]];
  const off = Math.max(...E.map(([, a, b]) => Math.abs(Number(a) - b)));
  if (off > 1e-10) throw new Error(`the trial's energies stand ${off} hartree off the record`);
  const dets = Number(strings) ** 2;
  if (dets !== whole.n_det) throw new Error("the trial and the record count other arrangements");
  const WHERE = `The two waters stand with their oxygens ${sector.r_oo_angstrom} Å apart, the record's ${node}, in ` +
    `the basis STO-3G, which is declared. `;
  const WHAT = "The trial is a JavaScript program round a pass typed by hand in WebAssembly, and no module of the " +
    "kernel. Each water's own state and the integrals come from the engine's crates, so the trial tests the solve " +
    "that follows them.";
  const run = [file("run", T("solve.txt"), "the solve's log"), file("run", T("solve.mjs"), "the solve"),
    file("run", T("lib_pass.mjs"), "the lists the pass reads"), file("run", T("pass.wat"), "the pass"),
    file("run", T("start.rs"), "what writes the starting point from the engine's crates")];
  const engine = [file("source", sectorAt, "the engine's record with no electron crossing"),
    file("source", wholeAt, "the engine's record of the whole space")];

  const P = text("pass.txt"), all = (t, re) => [...t.matchAll(re)].map((m) => Number(m[1]));
  const least = all(P, /least pass ([\d.]+)/g).sort((a, b) => a - b), median = least[least.length >> 1];
  const [n, a, miss, entry] = pick(P,
    /dense check, (\d+) orbitals, (\d+) a spin: worst miss (\S+) largest entry (\S+)/, "pass.txt");
  statement("pair_trial.pass", { found, what: "instrument", about: "one pass of the pair's Hamiltonian, on trial",
    says: `One pass of the pair's Hamiltonian over ${big(dets)} arrangements, typed by hand in WebAssembly, takes ` +
      `${median.toFixed(0)} ms on one thread.`,
    when: `The median of the ${word(least.length)} processes in the log, on one machine shared with other work. ` +
      `Against a dense matrix built by the rules for determinants at ${n} orbitals and ${a} electrons a spin the ` +
      `pass's largest miss is ${Number(miss).toExponential(1)} where the largest entry is ` +
      `${Number(entry).toFixed(1)}.`,
    grounds: [file("run", T("pass.txt"), "the timing and the dense check"), file("run", T("pass.wat"), "the pass"),
      file("run", T("pass.mjs"), "what times and checks it"), file("run", T("lib_pass.mjs"), "the lists it reads")],
    wrong_if: "pass.mjs, run again on this machine with no other work running, reads a median over the highest " +
      "here or a miss over 1e-14 on the dense case.",
    numbers: [num("a pass, median", median.toFixed(1), "ms"), num("a pass, lowest", least[0].toFixed(1), "ms"),
      num("a pass, highest", least.at(-1).toFixed(1), "ms"), num("arrangements", dets, "determinants"),
      num("largest miss on the dense case", plain(Number(miss)), "hartree")],
    native: { id: "PAIR.md, section 2", label: "the pass, on trial" },
    use: { f12: ["background", "The cost that sizes a pair of waters in the kernel."] } });

  const line = ["(\\d+)\\+(\\d+) orbitals", "(\\d+) a spin", "(\\d+) strings: shears (\\d+)",
    "rows moved (\\d+); worst miss of the minors (\\S+) of (\\S+); transpose (\\S+)"].join(", ");
  const rows = [...text("shears.txt").matchAll(new RegExp(line, "g"))].map((m) => m.slice(1));
  const last = rows.at(-1), worst = Math.max(...rows.map((r) => Number(r[6])));
  if (Number(last[3]) !== Number(strings)) throw new Error("the shears were not read at the pair's own size");
  statement("pair_trial.shears", { found, what: "instrument", about: "a change of the pair's orbitals, on trial",
    says: `A change of the pair's orbitals acts on a state of ${big(last[3])} strings a spin as ${last[4]} shears ` +
      `of its rows, within ${worst.toExponential(1)} of the determinants' minors.`,
    when: `Read at ${word(rows.length)} sizes, up to ${last[0]} orbitals a molecule and ${last[2]} electrons a ` +
      `spin. One application moves ${big(last[5])} rows. The transpose is met within ` +
      `${Math.max(...rows.map((r) => Number(r[8]))).toExponential(1)}.`,
    grounds: [file("run", T("shears.txt"), "the reading"), file("run", T("shears.mjs"), "the program")],
    wrong_if: "shears.mjs, run again, reads a miss over 1e-14 at one of the sizes.",
    numbers: [num("shears", last[4], "shears"), num("rows moved", last[5], "rows"),
      num("largest miss of a minor", plain(worst), "of 1")],
    native: { id: "PAIR.md, choice 2", label: "shears" },
    use: { f12: ["background", "The step that gives the kernel the product of two waters and the space with no " +
      "crossing from one triangle."] } });

  statement("pair_trial.energies", { found, about: "one hydrogen bond between two waters, on trial",
    says: `A trial of the kernel's solve of a pair gives the three energies of one hydrogen bond between two ` +
      `waters as the engine's record has them. The largest difference is ${off.toExponential(1)} hartree, and the ` +
      `record is printed to 1e-10.`,
    when: `${WHERE}${WHAT} It stops at a residual of 2^-18, ${(2 ** -18).toExponential(1)} hartree, and the ` +
      `record's solves at 1e-8. An energy's own miss goes as the residual's square.`,
    grounds: [...run, ...engine, own("control", "pair_trial.pass"), own("control", "pair_trial.shears")],
    wrong_if: "solve.mjs, run again on what start.rs writes for this pair, reads an energy over 1e-10 hartree off " +
      "the record's.",
    numbers: [...E.flatMap(([what, x, r]) => [num(`energy, ${what}`, x, "hartree"),
      num(`${what}, its difference from the record`, plain(Number(x) - r), "hartree")]),
      num("arrangements", dets, "determinants"), num("residual, no electron crossing", plain(Number(noLeft)),
        "hartree"), num("residual, the lowest of all", plain(Number(exLeft)), "hartree")],
    native: { id: "PAIR.md, section 2", label: "the whole solve on trial" },
    use: { f12: ["premise", "The pair is where the kernel's law of water takes its constants, and this is the " +
      "solve that is to give them in the kernel."] } });

  const alone = sector.e_a0 + sector.e_b0, mha = (x) => (1e3 * x).toFixed(3);
  const step = [hl - alone, no - hl, ex - no], sum = ex - alone, share = (100 * step[2] / sum).toFixed(0);
  statement("pair_trial.steps", { found, about: "one hydrogen bond between two waters, step by step",
    says: `In the declared basis this bond holds two waters by ${mha(sum)} thousandths of a hartree, ` +
      `${(sum * unit).toFixed(2)} kJ/mol. The two clouds brought together unchanged give ${mha(step[0])}, each ` +
      `bending to the other ${mha(step[1])}, and an electron crossing between them ${mha(step[2])}.`,
    when: `${WHERE}Each step is the difference of two adjacent energies of the pair, each state allowed one thing ` +
      `more than the one before. The two waters alone are the engine's record's, ${sector.e_a0} hartree each. A ` +
      `crossing is an electron of one water in an orbital of the other, by the split of the orbitals the record ` +
      `makes.`,
    grounds: [own("rests_on", "pair_trial.energies", "the pair's three energies"), run[0], engine[0]],
    wrong_if: "A solve of the same pair in the same basis reads one of the four energies over 1e-9 hartree off.",
    numbers: [num("the whole", mha(sum), "thousandths of a hartree"),
      num("the whole, a mole", (sum * unit).toFixed(3), "kJ/mol"),
      num("the clouds unchanged", mha(step[0]), "thousandths of a hartree"),
      num("each bending to the other", mha(step[1]), "thousandths of a hartree"),
      num("an electron crossing", mha(step[2]), "thousandths of a hartree"),
      num("an electron crossing, over the whole", share, "%")],
    native: { id: "PAIR.md, section 1", label: "the four states and the law's columns" },
    use: { f12: ["premise", "Each step is a kind of column in the kernel's law of water: the field with the walls, " +
      "the contacts, and charge transfer. The law's constants are remainders of the tier below, read off these " +
      "steps."] } });

  const cpu = sector.cpu_seconds + whole.cpu_seconds;
  statement("pair_trial.cost", { found, what: "instrument", about: "one hydrogen bond between two waters, on trial",
    says: `The trial solves this bond in ${wholeS} s on one thread. The engine's record took ` +
      `${big(Math.round(cpu))} processor seconds for the same two states.`,
    when: `The trial makes ${passes} passes of ${passMs} ms, ${noPasses} for the state with no crossing, ` +
      `${exPasses} for the lowest and one for the product. The record's solves ran on ${sector.threads} threads of ` +
      `another machine and to a smaller residual, 1e-8 against ${(2 ** -18).toExponential(1)} hartree. The two ` +
      `differ in method, in stop and in machine. The trial's times are one run's, on a machine shared with other ` +
      `work.`,
    grounds: [run[0], ...engine, own("rests_on", "pair_trial.energies", "both give the same energies")],
    wrong_if: "solve.mjs, run again on this machine with no other work running, takes longer than here.",
    numbers: [num("the whole solve", wholeS, "s"), num("passes", passes, "passes"), num("a pass", passMs, "ms"),
      num("the engine's record, no crossing", sector.cpu_seconds, "processor seconds"),
      num("the engine's record, the whole space", whole.cpu_seconds, "processor seconds")],
    native: { id: "PAIR.md, section 6", label: "cost" },
    use: { f12: ["background", "What a pair of waters costs in the kernel's own steps, which sizes the 65 pairs " +
      "the law is read from."] } });

  const brief = kernel("briefs/PAIR.md");
  statement("pair_trial.map_owed", { found, kind: "question",
    about: "the 65 pairs of waters behind the molecule's law",
    says: "What do the engine's 65 pairs of waters read when a module of the kernel solves them, with its own " +
      "integrals and its own state of each water? One pair is solved on trial and none in a module.",
    when: `The trial's one pair is ${node}. The basis stays declared.`,
    grounds: [own("rests_on", "pair_trial.energies", "what one pair reads"), file("source", brief, "the build")],
    wrong_if: "A module of the kernel on record holds the 65 pairs.",
    decided_by: "The module of PAIR.md held to its referee by bits, and its energies of the 65 pairs beside the " +
      "engine's record.",
    native: { id: "PAIR.md, section 7", label: "tasks" },
    use: { f12: ["limit", "Until the kernel solves the pairs, the walls, the contacts and the charge transfer of " +
      "its water are the engine's record."] } });
  link("pair_trial.energies", "led_to", "pair_trial.map_owed", "One pair on trial meets the record, and the other " +
    "64 and the module are what is left.");
}

// ================================================================ the trial of the fit: s5x_runs/trial
function crossingTrial(dir) {
  const log = path.join(dir, "fit.txt"), prog = path.join(dir, "fit.mjs"), F = flat(log);
  const got = (re) => pick(F, re, "fit.txt").map(Number), found = since(log, TODAY);
  const three = "\\[? ?([\\d.]+), ([\\d.]+), ([\\d.]+) \\]";
  const wall = got(new RegExp(`a: ${three.replace("\\[? ?", "\\[ ")} \\} record \\[ ([\\d.]+), [\\d.]+, ([\\d.]+), ` +
    `[\\d.]+, ([\\d.]+),`));
  const [nodes, table] = got(/the table against ct_table at (\d+) pairs, worst (\S+) ;/);
  const [mine, , exact] = got(/held out: \[ (-[\d.]+), (-[\d.]+), (-[\d.]+) \]/);
  const f = "([\\d.]+)", four = `${f}, ${f}, ${f}, ${f}`;
  const c = got(new RegExp(`contacts \\[ [\\d.]+, ${four}, [\\d.]+, [\\d.]+ \\] record \\[ ${four} \\]`));
  const [sites] = got(/sites (\d+) spread/), blend = got(/beta ([\d.]+) \S+ record ([\d.]+)/);
  const rel = (x, r) => Math.abs(x / r - 1);
  const walls = Math.max(...[0, 1, 2].map((k) => rel(wall[k], wall[k + 3]))), contacts = Math.max(rel(c[2], c[6]),
    rel(c[3], c[7]));
  if (c[0] !== c[4] || c[1] !== c[5]) throw new Error("the contacts' rates are not the record's");
  const served = path.join(OBSERVATORY, "compare0/served.json"), wallFile = path.join(OBSERVATORY,
    "ct3/wall_ct3.json"), tableFile = path.join(OBSERVATORY, "ct3/ct_table.json");
  const engine = [file("source", served, "the engine's 65 pairs"), file("source", wallFile, "the engine's walls " +
    "and contacts"), file("source", tableFile, "the engine's table of charge transfer")];
  const run = [file("run", log, "the fit's log"), file("run", prog, "the fit")];
  const WHAT = "The fit is a JavaScript program in the order the kernel is to take, and no module of the kernel. " +
    "The energies it is given are the engine's record's, in the declared basis STO-3G, and none is the kernel's own.";
  statement("crossing_trial.fit", { found, about: "the constants of the molecule's law, fitted on trial",
    says: `One fit over the engine's solved pairs of waters gives the constants of the molecule's law again: the ` +
      `three walls within ${walls.toExponential(1)} of the engine's, the two contacts within ` +
      `${contacts.toExponential(1)}, and the charge transfer at ${nodes} pairs within ${table.toExponential(1)} ` +
      `hartree.`,
    when: `${WHAT} The walls are taken from the 48 pairs of the engine's own fit, and the contacts and the charge ` +
      `transfer from ${nodes} of its 65. The walls and the contacts are compared by their sizes, at the same ` +
      `rates. The contacts differ by where the engine's own search stops. The table holds ${sites} distances.`,
    grounds: [...run, ...engine],
    wrong_if: "fit.mjs, run again on the record's files, gives a wall, a contact or a table further off than here.",
    numbers: ["O-O", "H-O", "H-H"].map((s, k) => num(`the wall ${s}`, wall[k], "hartree"))
      .concat([num("the contact H-O", c[2], "hartree"), num("the contact H-H", c[3], "hartree"),
        num("the blend's rate", blend[0], "one over bohr"), num("distances in the table", sites, "distances"),
        num("walls, largest difference", plain(walls), "of the engine's"),
        num("contacts, largest difference", plain(contacts), "of the engine's"),
        num("charge transfer, largest difference", plain(table), "hartree")]),
    native: { id: "CROSSING.md, section 2", label: "the fit on trial" },
    use: { f12: ["premise", "The fit turns the energies of pairs into the constants of the kernel's water, and " +
      "takes no measured number of water's."] } });
  statement("crossing_trial.held_out", { found, about: "the charge transfer at the pair kept out of the fit",
    says: `At the one pair of waters kept out of the fit the law's charge transfer reads ${mine.toFixed(5)} ` +
      `hartree, where the exact answer in the same basis is ${exact.toFixed(5)}.`,
    when: `${WHAT} One pair is one reading, and says nothing of a liquid.`,
    grounds: [own("rests_on", "crossing_trial.fit", "the table it is read from"), ...run, engine[0]],
    wrong_if: "fit.mjs, run again on the record's files, reads another charge transfer at this pair.",
    numbers: [num("the law's", mine.toFixed(7), "hartree"), num("the exact answer", exact.toFixed(7), "hartree"),
      num("their difference", (100 * (mine / exact - 1)).toFixed(1), "% of the exact answer")],
    native: { id: "CROSSING.md, section 2", label: "the pair held out" },
    use: { f12: ["limit", "How far the law's seventh column stands off outside the pairs it is made from, at the " +
      "one pair there is to read it."] } });
  statement("crossing_trial.constants_owed", { found, kind: "question", about: "the constants of the kernel's water",
    says: "Which constants of the molecule's law come out when the kernel fits them on pairs of waters that it has " +
      "solved itself?",
    when: "The fit on trial takes the engine's record. The basis stays declared.",
    grounds: [own("rests_on", "crossing_trial.fit", "the fit on the engine's pairs"),
      own("rests_on", "pair_trial.map_owed", "the kernel's own pairs"),
      file("source", kernel("briefs/CROSSING.md"), "the build")],
    wrong_if: "A module of the kernel on record holds constants fitted on its own pairs.",
    decided_by: "The fit's module held to its referee by bits, run on the kernel's own 65 pairs, and the two sets " +
      "of constants side by side.",
    native: { id: "CROSSING.md, section 7", label: "tasks" },
    use: { f12: ["limit", "Until then the constants of the kernel's water are remainders of the engine's solves " +
      "and not of the kernel's."] } });
  link("crossing_trial.fit", "led_to", "crossing_trial.constants_owed", "The fit gives the engine's constants " +
    "again from the engine's pairs, and the kernel's own pairs are what is left.");
}

// ================================================================ the run
let red = 0;
for (const [g, T] of Object.entries(TIER)) {
  if (OPT.only && !OPT.only.split(",").includes(g)) continue;
  const source = T.trial ?? T.module;
  if (!fs.existsSync(kernel(source))) { left.push(`${g} (engine/kernel/${source} is absent)`); continue; }
  if (!T.trial && !counted(g, "gates")) {
    left.push(`${g} (engine/kernel/${T.module} stands, and no ${T.results} or --gates counts its gate)`);
    continue;
  }
  const before = records.length, skipped = left.length;
  try { await T.make(kernel(source)); } catch (e) {
    records.length = before; left.length = skipped; left.push(`${g} (${e.message})`); red++;
    continue;
  }
  const dir = path.join(OUT, "records"), mine = new RegExp(`^kernel\\.tiers_up\\.(use\\.f\\d+\\.)?${g}\\.`);
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (mine.test(f)) fs.rmSync(path.join(dir, f));
  const made = records.slice(before), count = (t) => made.filter((r) => r.type === t).length;
  for (const r of made) write(path.join(dir, `${r.id}.json`), r);
  console.log(`${g}: ${count("statement")} statements, ${count("use")} uses, ${count("link")} links`);
}
const loose = [...held].filter(([f, same]) => !same && !path.resolve(ROOT, f).startsWith(OUT + path.sep));
if (loose.length) {
  const names = loose.map(([f]) => f).join(", ");
  console.log(`named by path and digest, their bytes not in ${COMMIT.slice(0, 12)}: ${names}`);
  console.log("run again once they are committed, and their grounds name the commit");
}
console.log(`left out: ${left.join("; ") || "nothing"}`);
process.exit(red ? 1 : 0);
