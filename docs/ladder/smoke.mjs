// The ladder page's browser artifact, RUN rather than built.
//
// `pages.yml` builds `holon_draw_ladder.wasm` from the commit being deployed and the page loads
// it; nothing in that RUNS the engine through its ABI the way the page does. This does, with a
// text provider that records every string the engine asks the host to draw, so what is checked
// is what a visitor would be shown. It is a WIRING check: the numbers themselves are held by
// `holon-closure/tests/frame.rs` against `conformance/omega/FRAME_SUMMARY.txt`, and by the
// ladder's own tests (`cargo test -p holon-draw-ladder`). What this adds is that the page, the
// exports and the engine agree.
//
// The wasm is not committed. Point `LADDER_WASM` at a build (`engine/crates/holon-draw-ladder/build-web.sh`
// puts one in docs/ladder/), or run after that script; with no wasm the gate says so and exits 2.
//
//   1. THE CONTRACT. Every `hl_*` export the page calls resolves; every element id the page
//      writes exists in its markup; the page formats no number (no toFixed, toPrecision or
//      toExponential: the engine owns the digits).
//   2. THE RANGE. The zoom runs from one cell (z = -38) to the horizon with a drawn rung and the
//      overlay at every step, so no zoom shows nothing.
//   3. THE SENTENCES. At each story scene's home zoom the engine reports the scene it is telling;
//      every sentence it shows contains no digit; every word of it was handed to the host's text
//      provider (what the engine says is what is drawn).
//   4. THE COUNTS. The cells and frames on every view equal the frame module's own, asked through
//      `hl_frame_cells` and `hl_frame_frames`, and the words equal `plain_number` of the export.
//   5. THE FINE PRINT. One tap on a chip opens it; the exact figure drawn for each number equals
//      the export to the figures it prints, and the engine function that made it is named.
//   6. THE HORIZON MOVES. Setting the control to another time changes the share drawn to
//      `hl_frame_fraction_at(t)` squared: a figure typed into the scene would not move.
//   7. THE TWO ENDS. Scene 12's counts, and the final horizon the walk gives, equal `hl_frame_ends`.
//   8. THE TABLE. The page's table of the registry's rows is the engine's, row for row.
//
// Exit 0 on success, 1 with a named failure, 2 when there is no wasm to run. Node only.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.env.LADDER_WASM || join(here, "holon_draw_ladder.wasm");
if (!existsSync(wasmPath)) {
  console.error(`no wasm at ${wasmPath}: build it with engine/crates/holon-draw-ladder/build-web.sh or set LADDER_WASM`);
  process.exit(2);
}
const html = readFileSync(join(here, "index.html"), "utf8");
let failures = 0;
const check = (name, ok, detail = "") => {
  if (!ok) { failures++; console.error(`FAIL  ${name}${detail ? "  " + detail : ""}`); } else console.log(`ok    ${name}`);
};

// ---- 1. the page's contract -------------------------------------------------------------
const called = [...new Set([...html.matchAll(/\bw\.(hl_[a-z0-9_]+)/g)].map((m) => m[1]))];
const ids = [...new Set([...html.matchAll(/getElementById\("([^"]+)"\)/g)].map((m) => m[1]))];
check("the page formats no number", !/toFixed|toPrecision|toExponential/.test(html));
check("the page builds the ladder (hl_band) before it reads the story's homes", html.indexOf("w.hl_band(") >= 0 && html.indexOf("w.hl_band(") < html.indexOf("hl_story_len()"));
for (const id of ids) check(`the page's element #${id} exists in its markup`, new RegExp(`id="${id}"`).test(html));

// ---- the engine, with a recording text provider -----------------------------------------
let w = null;
const dec = new TextDecoder();
let captured = [];
const env = {
  host_text(ptr, len, style, out) {
    const s = dec.decode(new Uint8Array(w.memory.buffer, ptr, len));
    captured.push(s);
    const o = new Float32Array(w.memory.buffer, out, 8);
    o[0] = 7 * len; o[1] = 15; o[2] = 0; o[3] = 0; o[4] = 1; o[5] = 1; o[6] = 0; o[7] = 0;
  },
};
const { instance } = await WebAssembly.instantiate(readFileSync(wasmPath), { env });
w = instance.exports;
for (const name of called) check(`export ${name} resolves`, typeof w[name] === "function");
const str = (len) => dec.decode(new Uint8Array(w.memory.buffer, w.hl_text_ptr(), len));
const W = 1000, H = 800;
w.hl_band(0, 0, 0);
w.hl_overlay(1, 1);
const view = (z, yaw = 0.8, pitch = 0.42) => { captured = []; w.hl_text_stale(); return w.hl_view(z, yaw, pitch, W, H, 1, 0); };
const readouts = () => { const r = []; for (let k = 0; k < w.hl_readouts(); k++) r.push({ value: w.hl_readout_value(k), fn: str(w.hl_readout_text(k, 2)), exact: str(w.hl_readout_text(k, 3)), words: str(w.hl_readout_text(k, 4)), label: str(w.hl_readout_text(k, 0)) }); return r; };
const sentences = () => { const s = []; for (let k = 0; k < w.hl_sentences(); k++) s.push(str(w.hl_sentence(k))); return s; };
const near = (a, b, rel) => Math.abs(a - b) <= rel * Math.abs(b);

// ---- 2. the range -----------------------------------------------------------------------
{
  let empty = null;
  for (let z = -37.7; z <= 24.2; z += 0.1) if (view(z) < 2) { empty = z; break; }
  check("a rung and the overlay are drawn at every zoom from one cell to the horizon", empty === null, `nothing drawn at z = ${empty}`);
  check("the range reaches one cell", w.hl_clamp_z(-100) === -38, `clamped to ${w.hl_clamp_z(-100)}`);
}

// ---- 3 and 4. every scene told: its sentences, its counts ---------------------------------
const told = [];
for (let i = 0; i < w.hl_story_len(); i++) told.push(w.hl_story_scene(i));
check("the story tells scenes 1, 2, 9, 10, 11 and 12", JSON.stringify(told) === "[1,2,9,10,11,12]", JSON.stringify(told));
for (let i = 0; i < told.length; i++) {
  const [z, yaw, pitch] = [0, 1, 2].map((k) => w.hl_story_home(i, k));
  view(z, yaw, pitch);
  const at = w.hl_story_at();
  check(`scene ${told[i]}: the engine says it is telling it at z = ${z}`, at === told[i], `says ${at}`);
  const ss = sentences();
  check(`scene ${told[i]}: it shows sentences`, ss.length >= 3, `${ss.length}`);
  check(`scene ${told[i]}: no sentence has a digit`, ss.every((s) => !/[0-9]/.test(s)), ss.find((s) => /[0-9]/.test(s)));
  const drawn = new Set(captured.flatMap((s) => s.split(/\s+/)));
  const missing = ss.flatMap((s) => s.split(/\s+/)).filter((t) => t && !drawn.has(t));
  check(`scene ${told[i]}: every word of every sentence was handed to the text provider`, missing.length === 0, missing.slice(0, 4).join(" "));
  const r = readouts();
  const metres = Math.pow(10, z) * W;
  check(`scene ${told[i]}: cells across the view equal frame::cells`, r[0].fn === "frame::cells" && near(r[0].value, w.hl_frame_cells(metres), 1e-9), `${r[0].value} vs ${w.hl_frame_cells(metres)}`);
  check(`scene ${told[i]}: frames across the view equal frame::frames`, r[1].fn === "frame::frames" && near(r[1].value, w.hl_frame_frames(metres / 299792458), 1e-9), `${r[1].value} vs ${w.hl_frame_frames(metres / 299792458)}`);
  for (let k = 0; k < 2; k++) {
    check(`scene ${told[i]}: the words for number ${k} are plain_number of the export`, r[k].words === str(w.hl_plain_number(r[k].value)) && r[k].words.length > 0, r[k].words);
    check(`scene ${told[i]}: those words are in the sentence shown`, ss.some((s) => s.includes(r[k].words)), r[k].words);
  }
}

// ---- 5. the fine print ------------------------------------------------------------------
{
  const z = w.hl_story_home(told.indexOf(11), 0);
  view(z);
  const closed = captured.flatMap((s) => s.split(/\s+/));
  check("the fine print is closed until a chip is tapped", !closed.includes("[frame::dark_energy_fraction]"));
  const was = w.hl_story_fine_open();
  const r = w.hl_story_act(0x51000001);
  check("a tap on a chip opens the fine print and asks the host to fly nowhere", Number.isNaN(r) && w.hl_story_fine_open() === 1 && was === 0);
  // the scene's clock starts at the start when the scene is entered; the control sets it to now
  view(w.hl_story_home(told.indexOf(12), 0)); // scene 12 reports the age now, frames
  const nowT = readouts().find((x) => x.fn === "frame::age_frames").value;
  view(z); // entering scene 11 starts its clock at the start
  w.hl_control_set(nowT);
  view(z);
  const words = new Set(captured.flatMap((s) => s.split(/\s+/)));
  const rs = readouts();
  for (const x of rs) {
    check(`fine print: ${x.fn} is named`, words.has(`[${x.fn}]`));
    check(`fine print: the figure drawn for ${x.fn} is the export's, to four figures`, words.has(x.exact) && near(Number(x.exact), x.value, 6e-4), `${x.exact} vs ${x.value}`);
  }
  const share = rs.find((x) => x.fn === "frame::dark_energy_fraction");
  check("the horizon opens at now: dark energy's share is 0.685", share && near(share.value, 0.685, 1e-3) && share.exact === "0.6850", share && share.exact);
  const nfin = rs.find((x) => x.fn === "frame::final_horizon_cells");
  const cap = rs.find((x) => x.fn === "frame::record_capacity");
  check("the Record's capacity is in nats", cap && cap.label.includes("entropy") && (/nats/).test(str(w.hl_readout_text(rs.indexOf(cap), 1))), cap && cap.label);
  check("the final horizon is 1.026e61 cells", nfin && nfin.exact === "1.026e61", nfin && nfin.exact);
  const age = rs.find((x) => x.fn === "Universe::frames_to_gyr" && x.label.includes("billions"));
  check("the age is 13.80 billion years", age && age.exact === "13.80", age && age.exact);

  // ---- 6. the horizon moves ----
  check("scene 11 has a control with a label", str(w.hl_control_label()).length > 0);
  const now = w.hl_control_value(), far = w.hl_control_range(1);
  for (const t of [0.25 * now, 2 * now, far]) {
    w.hl_control_set(t);
    view(z);
    const got = readouts().find((x) => x.fn === "frame::dark_energy_fraction");
    const f = w.hl_frame_fraction_at(t);
    check(`time ${t.toExponential(2)}: dark energy's share on screen is hl_frame_fraction_at squared`, near(got.value, f * f, 1e-9) || Math.abs(got.value - f * f) < 1e-12, `${got.value} vs ${f * f}`);
    const shown = new Set(captured.flatMap((s) => s.split(/\s+/)));
    check(`time ${t.toExponential(2)}: and the figure drawn for it changed with it`, shown.has(got.exact) && (t === now || got.exact !== "0.6850"), got.exact);
  }
  w.hl_control_set(now);
  w.hl_story_fine(0);
}

// ---- 7. the two ends --------------------------------------------------------------------
{
  const i = told.indexOf(12);
  const z = w.hl_story_home(i, 0);
  view(z);
  const rs = readouts();
  const by = (p) => rs.find((x) => x.label.startsWith(p));
  check("scene 12: the smallest is one cell, from frame::cells", by("the smallest").fn === "frame::cells" && by("the smallest").value === w.hl_frame_ends(0));
  check("scene 12: the horizon now is the engine's", near(by("the horizon now").value, w.hl_frame_ends(1), 1e-12));
  check("scene 12: the measured biggest is the final horizon, 1.026e61 cells", near(by("the biggest, measured").value, w.hl_frame_ends(2), 1e-12) && by("the biggest, measured").exact === "1.026e61", by("the biggest, measured").exact);
  check("scene 12: the walk's final horizon is the engine's, 1.979e61, inside a factor of two of the measured", near(by("the biggest, from the walk").value, w.hl_frame_ends(4), 1e-12) && by("the biggest, from the walk").exact === "1.979e61" && by("the biggest, from the walk").value / w.hl_frame_ends(2) < 2);
  check("scene 12: the joining constant is the engine's", near(by("the joining constant").value, w.hl_frame_ends(5), 1e-12));
  check("scene 12: the age now is the engine's", near(by("the age now").value, w.hl_frame_ends(3), 1e-12));
  check("scene 12: no sentence or fine print says withdrawn or corrected", sentences().every((s) => !/withdrawn|corrected|not claimed/i.test(s)));
  check("scene 12: its control is a button that flies back to one cell", str(w.hl_control_label()) === "Go back to one cell" && w.hl_story_act(0x51000003) === w.hl_story_home(0, 0));
}

// ---- chips ------------------------------------------------------------------------------
{
  view(w.hl_story_home(told.indexOf(11), 0));
  const chips = str(w.hl_chips()).split("\t");
  check("scene 11 wears two chips, the first crediting whose result it is", chips.length === 2 && chips[0] === "others found this first: Friedmann; Bekenstein, Gibbons and Hawking" && chips[1] === "this is our claim", JSON.stringify(chips));
}

// ---- 8. the table -----------------------------------------------------------------------
{
  const n = w.hl_frame_summary_len();
  check("the registry's summary has twenty-one rows", n === 21, `${n}`);
  const rows = [];
  for (let i = 0; i < n; i++) rows.push([str(w.hl_frame_summary_text(i, 0)), str(w.hl_frame_summary_text(i, 1)), w.hl_frame_summary(i)]);
  const nfin = rows.find((r) => r[0] === "n_final");
  check("the table's n_final is 1.026e61, the registry's", nfin && nfin[1] === "1.026e61" && near(nfin[2], 1.026028e61, 1e-6));
  check("the table's written fraction is the registry's 0.685", near(rows.find((r) => r[0] === "record_written_fraction")[2], 0.685, 1e-3));
}


// ---- 9. the end panel -------------------------------------------------------------------
{
  const endSentence = str(w.hl_end_sentence());
  const frameMd = readFileSync(join(here, "..", "..", "FRAME.md"), "utf8").split(/\s+/).join(" ");
  check("the end sentence is FRAME.md's last, word for word", endSentence.length > 0 && frameMd.includes(endSentence), endSentence);
  check("the end sentence has no digit", !/[0-9]/.test(endSentence));
  const labels = [0, 1, 2].map((k) => str(w.hl_end_label(k)));
  check("the end panel's three controls are Predictions, For scientists and Start again", JSON.stringify(labels) === '["Predictions","For scientists","Start again"]', JSON.stringify(labels));
  for (const [id, file] of [["end-predictions", "predictions.html"], ["end-scientists", "scientists.html"]]) {
    check(`the end panel's #${id} links to ${file} as a plain link`, new RegExp(`<a id="${id}" href="${file}">`).test(html));
    check(`${file} resolves to a file in the tree`, existsSync(join(here, file)));
  }
  check("the end panel has a Start again button, keyboard reachable", /<button id="end-again" type="button">/.test(html));
  check("the panel is wrapped for a phone: a width cap with a gutter, and 44px controls", /width: min\(560px, calc\(100% - 32px\)\)/.test(html) && /min-height: 44px/.test(html));
  // it shows at the top of the range on the last scene and nowhere else
  const last = told[told.length - 1];
  view(w.hl_story_home(told.indexOf(12), 0));
  check("the last scene is the end scene", w.hl_story_at() === 12 && last === 12);
  view(w.hl_story_home(told.indexOf(11), 0));
  check("the record scene is not the end", w.hl_story_at() === 11);
}

if (failures) { console.error(`${failures} check(s) failed`); process.exit(1); }
console.log("ladder smoke: all checks passed");
