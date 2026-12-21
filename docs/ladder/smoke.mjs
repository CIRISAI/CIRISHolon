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
//      overlay pass at every step, so no zoom shows nothing.
//   D. NO CARD (Eric, 2026-12-14). The page has no bottom dock and holds no sentence: the
//      engine draws the story's sentence IN the picture (hl_story_say), and the page keeps a thin
//      progress line at the top, a row of small icons at the top right, and "i" for the scene's
//      name and live line. As the page sets the overlay on rails the engine draws no other text
//      over the scene at any told scene: no caption panel, chip, fine print, readout or control;
//      with the story saying, every sentence of every scene is drawn in the picture at its beat.
//      Exploring freely it draws its navigation control and nothing else.
//      Every told scene has sentences with no digit, shown as beats one at a time; its live line
//      (`hl_story_status`) is never empty and changes across the hold; scene 2's zoom moves and
//      its count of cells climbs; scene 11 says now at 13.8 billion years and runs on. The
//      navigation control stands at the foot. No touch, wheel or key on the canvas pauses.
//   3 to 7. THE ENGINE'S OWN CAPTION, which this page turns off and a host (the twin) may show:
//      its sentences, counts, fine print, the horizon's control and the two ends agree with the
//      frame module's exports, as before.
//   8. THE REGISTRY'S ROWS, asked through the exports, are the engine's.
//   9. THE END PANEL: the end sentence and the two links, in the middle of the window.
//
// Exit 0 on success, 1 with a named failure, 2 when there is no wasm to run. Node only.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { contactSequence } from "./encounter.mjs";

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
const told = [];
for (let i = 0; i < w.hl_story_len(); i++) told.push(w.hl_story_scene(i));
const view = (z, yaw = 0.8, pitch = 0.42) => { captured = []; w.hl_text_stale(); return w.hl_view(z, yaw, pitch, W, H, 1, 0); };
const readouts = () => { const r = []; for (let k = 0; k < w.hl_readouts(); k++) r.push({ value: w.hl_readout_value(k), fn: str(w.hl_readout_text(k, 2)), exact: str(w.hl_readout_text(k, 3)), words: str(w.hl_readout_text(k, 4)), label: str(w.hl_readout_text(k, 0)) }); return r; };
const sentences = () => { const s = []; for (let k = 0; k < w.hl_sentences(); k++) s.push(str(w.hl_sentence(k))); return s; };
// the words the scenes anchor to their own geometry (Scene::overlay), as the engine reports them for the last view
const pictureLabels = () => { const r = []; for (let k = 0; k < w.hl_picture_labels(); k++) r.push(str(w.hl_picture_label(k))); return r; };
const near = (a, b, rel) => Math.abs(a - b) <= rel * Math.abs(b);
const CELL = 4 * Math.sqrt(Math.LN2) / 3; // the cell in Planck lengths (ClosedGroup.lean, cell_of_sixteen); hl_frame_cells and hl_frame_frames count Planck lengths and times

// Exercise the shipped kernel and the renderer's rejection of a damaged pulse.
{
  const samples = await contactSequence(readFileSync(join(here, "kernel_collective_simd.wasm")));
  const bad = samples.slice(); bad[2] = 0;
  check("a damaged exchange sample is rejected", w.hl_contact_sequence(...bad) === 0);
  check("six SIMD probabilities agree with the opposite-spin solution", w.hl_contact_sequence(...samples) === 1);
  const i = told.indexOf(19), hold = w.hl_story_hold(i);
  const phases = ["Two paths", "Meeting", "Shared history", "One larger whole"];
  for (const phase of [0, 1, 2, 3, 0]) {
    if (!phase) w.hl_story_begin(i);
    const t = (phase + 0.5) * hold / phases.length;
    w.hl_story_say(i, t);
    w.hl_advance(0.01);
    view(w.hl_story_home(i, 0));
    const line = str(w.hl_story_status());
    check(`encounter: ${phases[phase]} follows its caption clock`, w.hl_story_beat(i, t) === phase && line.startsWith(phases[phase]) && line.includes("SIMD") && (phase === 1 || line.endsWith(phase ? "14.64%" : "0.00%")), line);
  }
  w.hl_story_say(0, NaN);
}

// ---- 2. the range -----------------------------------------------------------------------
{
  let empty = null;
  for (let z = -37.7; z <= 24.2; z += 0.1) if (view(z) < 2) { empty = z; break; }
  check("a rung and the overlay are drawn at every zoom from one cell to the horizon", empty === null, `nothing drawn at z = ${empty}`);
  check("the range reaches one cell", w.hl_clamp_z(-100) === -38, `clamped to ${w.hl_clamp_z(-100)}`);
}

// ---- D. no card: the sentence in the picture, small icons at the top -----------------------
{
  check("the page never asks the engine for its caption panel", /w\.hl_overlay\(0, /.test(html) && !/w\.hl_overlay\(1/.test(html));
  check("the page has no card and holds no sentence: no bottom dock, numbers table or fine-print toggle, and it never asks for a sentence to show", !/id="rail"|id="rail-body"|id="numbers"|id="rail-open"|the numbers, in full|hl_story_sentence\(|hl_story_fine|hl_story_slide|hl_story_act|hl_caption_line|bottom: max\(14px/.test(html));
  check("the engine is told the sentence's scene and time every frame on rails, and none off them", /w\.hl_story_say\(rail\.i, rail\.on && !rail\.done \? rail\.t : NaN\);/.test(html));
  check("the progress is a thin line at the top edge", /#bar \{ position: fixed; left: 0; right: 0; top: 0; height: 3px;/.test(html));
  check("the controls are small icons at the top right, 36 CSS pixels, with an \"i\" for the scene's numbers", /#ctl \{ position: fixed; top: max\(8px, env\(safe-area-inset-top\)\); right: max\(8px, env\(safe-area-inset-right\)\);/.test(html) && /width: 36px; height: 36px;/.test(html) && /icon\("info", "i"/.test(html) && /icon\("pause"/.test(html) && /icon\("prev"/.test(html) && /icon\("next"/.test(html) && /icon\("close"/.test(html));
  check("the engine is told no card covers the foot", /w\.hl_inset\(0\);/.test(html) && !/w\.hl_inset\(Math/.test(html));
  check("the story's sentence style is the provider's first own style (holon_draw::ui::STORY = 5)", /createTextProvider\(gl, \{ dpr: DPR, styles: \[\{ px: 21,/.test(html));
  // a touch never pauses: the canvas has no handler that pauses, and on rails takes no gesture
  {
    // the one statement that pauses is in the controls' own click handler, which only the icon row and the end panel carry
    const sets = [...html.matchAll(/rail\.paused = (!rail\.paused|true)/g)].map((m) => m.index);
    const handler = html.indexOf("const railClick = (e) => {");
    check("nothing but the Pause icon pauses the story", !/railPause/.test(html) && sets.length === 1 && handler > html.lastIndexOf("canvas.addEventListener(") && sets[0] > handler && html.indexOf('railEl.addEventListener("click", railClick)') > sets[0] && /data-r="\$\{r\}"/.test(html) && /icon\("pause"/.test(html) && (html.match(/addEventListener\("click", railClick\)/g) || []).length === 2 && /railEl\.addEventListener\("click", railClick\);\s*endEl\.addEventListener\("click", railClick\);/.test(html));
  }
  for (const ev of ["pointerdown", "wheel"]) {
    const at = html.indexOf(`canvas.addEventListener("${ev}"`);
    check(`on rails the canvas takes no ${ev}`, at >= 0 && html.indexOf(`canvas.addEventListener("${ev}"`, at + 1) < 0 && /if \(guided\(\)\) return;/.test(html.slice(at, at + 420)));
  }
  check("on rails no key moves or pauses the view", /addEventListener\("keydown", \(e\) => \{\s*if \(guided\(\)\) return;/.test(html) && (html.match(/addEventListener\("keydown"/g) || []).length === 1);

  const navWords = (s) => /^(N|S|[▲▼◀▶↥↧⌂−+]|-?\d+°)$/.test(s);
  for (let i = 0; i < told.length; i++) {
    const n = told[i];
    const [z, yaw, pitch] = [0, 1, 2].map((k) => w.hl_story_home(i, k));
    // on rails, as the page sets it
    w.hl_overlay(0, 0);
    view(z, yaw, pitch);
    // the horizon names its own rings and its timeline ON the picture; nothing else is drawn in words
    const horizon = n === 11 ? ["the edge we can see", "the biggest it will ever get", "now", "now · 13.8 billion years", "start", "far ahead"] : n === 12 ? ["the edge we can see", "measured in the sky", "worked out by the engine", "less than 2×", "now", "now · 13.8 billion years", "start", "far ahead"] : [];
    let own = horizon.concat(pictureLabels());
    check(`scene ${n} on rails: the engine draws no caption, chip, fine print or control over the scene`, captured.every((x) => own.includes(x)), JSON.stringify(captured.filter((x) => !own.includes(x)).slice(0, 3)));
    if (n === 11 || n === 12) check(`scene ${n}: its rings and its timeline are named on the picture, with NOW`, ["the edge we can see", n === 11 ? "the biggest it will ever get" : "measured in the sky", "now · 13.8 billion years", "start", "far ahead"].concat(n === 12 ? ["worked out by the engine", "right on target"] : []).every((x) => captured.includes(x)), JSON.stringify(captured));
    check(`scene ${n} on rails: nothing on the canvas can be picked`, [[100, 700], [500, 400], [950, 700], [950, 300]].every(([x, y]) => w.hl_pick(x, y) === 0));
    // the story saying: every beat's sentence is drawn in the picture, word for word, on a 360 by 800 phone
    {
      const count = w.hl_story_sentences(i), hold = w.hl_story_hold(i), ok = [];
      for (let k = 0; k < count; k++) {
        let t = 0; while (t < hold && w.hl_story_beat(i, t) < k) t += 0.05;
        let t1 = t; while (t1 < hold && w.hl_story_beat(i, t1) === k) t1 += 0.05;
        w.hl_story_say(i, 0.5 * (t + t1));
        captured = []; w.hl_text_stale(); w.hl_view(z, yaw, pitch, 720, 1600, 2, 0);
        // the sentence's lines are the last labels of the picture, drawn after the scene's own
        const labels = pictureLabels(), want = str(w.hl_story_sentence(i, k));
        const j = labels.findIndex((_, a) => labels.slice(a).join(" ") === want);
        ok.push(j >= 0 && labels.slice(j).every((x) => captured.includes(x)));
      }
      w.hl_story_say(0, NaN);
      check(`scene ${n} on rails: each of its ${count} sentences is drawn in the picture at its beat, word for word`, ok.every(Boolean), JSON.stringify(ok));
    }
    // exploring freely: the navigation control and nothing else
    w.hl_overlay(0, 1);
    view(z, yaw, pitch);
    own = horizon.concat(pictureLabels());
    check(`scene ${n} exploring freely: the only text drawn is the navigation control's and the picture's own labels`, captured.length > 0 && captured.every((x) => navWords(x) || own.includes(x)), JSON.stringify(captured.filter((s) => !navWords(s) && !own.includes(s)).slice(0, 3)));
    // the sentences, as beats
    const count = w.hl_story_sentences(i), ss = [];
    for (let k = 0; k < count; k++) ss.push(str(w.hl_story_sentence(i, k)));
    check(`scene ${n}: it has sentences, none with a digit, none over fifteen words`, count >= 2 && ss.every((x) => x.length > 0 && !/[0-9]/.test(x) && x.split(/\s+/).length <= 15), ss.find((x) => /[0-9]/.test(x)));
    const hold = w.hl_story_hold(i), beats = [];
    for (let t = 0; t < hold; t += 0.1) beats.push(w.hl_story_beat(i, t));
    check(`scene ${n}: its sentences are shown one at a time, in order, each for a second and a half or more`, beats[0] === 0 && beats[beats.length - 1] === count - 1 && beats.every((b, k) => k === 0 || b === beats[k - 1] || b === beats[k - 1] + 1) && [...Array(count).keys()].every((k) => beats.filter((b) => b === k).length >= 15), JSON.stringify(beats.filter((b, k) => k === 0 || b !== beats[k - 1])));
    // the live line, played as the page plays the hold: the scene begun (railGo), then a view and a sixtieth of a second per frame
    w.hl_story_begin(i);
    w.hl_overlay(0, 0);
    w.hl_advance(1 / 60);
    const lines = [], zs = [], cells = [], named = new Set();
    for (let f = 0; f / 60 <= hold; f++) {
      const t = f / 60, zt = w.hl_story_zoom(i, t);
      w.hl_view(zt, yaw, pitch, W, H, 1, t);
      w.hl_advance(1 / 60);
      if (f % 15 === 0) { lines.push(str(w.hl_story_status())); zs.push(zt); cells.push(w.hl_readout_value(0)); pictureLabels().forEach((x) => named.add(x)); }
    }
    const distinct = new Set(lines).size;
    check(`scene ${n}: the live line is never empty and never long`, lines.every((x) => x.trim().length > 0 && x.length <= 96), lines.find((x) => !x.trim() || x.length > 96));
    if ([2, 11, 12, 13, 14, 15, 17].includes(n)) check(`scene ${n}: the live line changes across the hold (${distinct} lines in ${hold} s)`, distinct >= Math.floor(hold), `${distinct}`);
    if (n === 1) {
      const m = lines.map((x) => x.match(/^frame (\d+) · beat (\d+) · front (\d+) cells? out · /));
      check("scene 1: the line counts frames and beats, and the front is as many cells out as frames, from the tier COPIES", m.every((x) => x && x[1] === x[3] && Number(x[2]) === Math.ceil(Number(x[1]) / 3)), lines.find((x, k) => !m[k]));
      check("scene 1: the walk runs to frame 9, three beats", lines.some((x) => x.startsWith("frame 9 · beat 3 · front 9 cells out")), JSON.stringify(lines.filter((x, k) => k % 8 === 0)));
      check("scene 1: the picture names one cell, the three directions and light's front", ["one cell", "three directions", "light: one cell a frame"].every((x) => named.has(x)), JSON.stringify([...named]));
    }
    if (n === 3) {
      // a check once every frame: the line counts the frames and the checks, one each frame after the first
      const c = lines.map((x) => x.match(/^frame (\d+) · checks (\d+) · turned ([0-9.]+) · /));
      check("scene 3: the line counts the frames and the checks, from the tier LINE", c.every(Boolean), lines.find((x, k) => !c[k]));
      check("scene 3: one check every frame: after frame f there are f + 1 checks, and ten by frame 9, the turned share growing", c.every((x) => !x || Number(x[2]) === 0 || Number(x[2]) === Number(x[1]) + 1) && c.some((x) => x && x[1] === "9" && x[2] === "10" && x[3] === "0.564"), JSON.stringify(lines.filter((x, k) => k % 8 === 0)));
      check("scene 3: the picture names the thing and its turned part in white, and names it read only at the last sentence", ["a thing", "a thing, read", "turned around, in white"].every((x) => named.has(x)), JSON.stringify([...named]));
    }
    if (n === 18) {
      const m = lines.map((x) => x.match(/^frame (\d+) · (?:before the read|along kept ([0-9.]+) · across kept ([0-9.]+) · turned ([0-9.]+)) · /));
      check("scene 18: the line says the read's keeps and the share turned, from the tier LINE", m.every(Boolean), lines.find((x, k) => !m[k]));
      check("scene 18: the read keeps 1.000 along the line and 0.879 across it, and turns 0.061 of the thing", m.some((x) => x && x[2] === "1.000" && x[3] === "0.879" && x[4] === "0.061"), JSON.stringify(lines.filter((x, k) => k % 8 === 0)));
      check("scene 18: the picture names the thing read and its turned part in white", ["a thing, read", "turned around, in white"].every((x) => named.has(x)), JSON.stringify([...named]));
    }
    if (n === 20) {
      // a read takes two: one kept reader beside a new reader each frame, the needles turned only by the reads
      const m = lines.map((x) => x.match(/^(start of the beat|frame [123] · (?:steps|read)|end of the beat) · kept: needles (\d+)° each, overlap ([0-9.]+) · fresh: overlap ([0-9.]+)$/));
      check("scene 20: the line gives the frame, each kept needle's turn from blank and both overlaps", m.every(Boolean), lines.find((x, k) => !m[k]));
      check("scene 20: kept, the needles stand at 30, 60 and 90 degrees and the overlap reads 0.8660, 0.5000 and 0.0000; fresh, 0.8660, 0.7500 and 0.6495, never 0", [["30", "0.8660", "0.8660"], ["60", "0.5000", "0.7500"], ["90", "0.0000", "0.6495"]].every(([d, k, f]) => m.some((x) => x && x[2] === d && x[3] === k && x[4] === f)) && m.every((x) => !x || Number(x[4]) >= 0.6495), JSON.stringify(lines.filter((x, k) => k % 8 === 0)));
      check("scene 20: the picture names the thing, its two values, the kept reader, the new readers, the whole bit and the bit never whole", ["a thing", "up", "down", "one reader, kept all beat", "the same thing", "a new reader each frame", "one whole bit · overlap 0.0000", "never a whole bit · overlap 0.6495"].every((x) => named.has(x)), JSON.stringify([...named]));
    }
    if (n === 4) {
      const m = lines.map((x) => x.match(/^frame (\d+) · spread: light ([0-9.]+), matter ([0-9.]+) cells · /));
      check("scene 4: the line gives light's and matter's spread, from the tier COPIES", m.every(Boolean), lines.find((x, k) => !m[k]));
      check("scene 4: at frame 9 light has spread 4.39 cells and matter 2.17", m.some((x) => x && x[1] === "9" && x[2] === "4.39" && x[3] === "2.17"), JSON.stringify(lines.filter((x, k) => k % 8 === 0)));
      check("scene 4: the picture names matter, light and matter's front", ["read: matter", "no read: light", "its front"].every((x) => named.has(x)), JSON.stringify([...named]));
    }
    if (n === 14) {
      check("scene 14: the line gives the copies' frame and digest, then the read copy's mirror, from the tier COPIES", lines.every((x) => /^frame \d+ · (one copy · digest [0-9a-f…]+|three copies, one digest [0-9a-f]+|read on copy one · mirror [0-9.]+) · /.test(x)) && lines.some((x) => /three copies, one digest [0-9a-f]{8} /.test(x)) && lines.some((x) => / mirror 0\.[0-9]*[1-9]/.test(x)), JSON.stringify(lines.filter((x, k) => k % 8 === 0)));
      check("scene 14: the picture names the line through the three directions, where a copy lands, the three copies, the read copy's mirror and the two with none", ["the line through the three directions", "it lands here", "one copy", "copy one", "copy two", "copy three", "three copies, one finer lattice", "copy one, read: its mirror in white", "copies two and three: no read, no mirror"].every((x) => named.has(x)), JSON.stringify([...named]));
      check("scene 14: the view comes round face-on to the layer and turns back to the 3D copies for the read", Math.abs(w.hl_story_pose(i, 0, 0) + Math.PI / 4) < 1e-12 && Math.abs(w.hl_story_pose(i, hold, 0) + Math.PI / 4) < 1e-12 && Math.abs(w.hl_story_pose(i, hold, 1) - 0.45) < 1e-12);
    }
    if (n === 15) {
      check("scene 15: the line says caught: a third, then the whole, with the kernel's number", lines.some((x) => /^frame \d+ · caught: a third · 0\.3333 /.test(x)) && lines.some((x) => /^frame \d+ · caught: the whole · 1\.0000 /.test(x)), JSON.stringify(lines.filter((x, k) => k % 8 === 0)));
      check("scene 15: the three shares fill one whole, and the top quark's line is the banked run's", lines.some((x) => /^frame \d+ · shares 0\.3333 \+ 0\.3333 \+ 0\.3333 = 1\.0000 /.test(x)) && lines.some((x) => /^frame \d+ · top quark: engine 173\.27 GeV, measured 172\.57 /.test(x)), JSON.stringify(lines.filter((x, k) => k % 8 === 0)));
      check("scene 15: the picture names a third read, runs on, read whole and the top quark", ["caught: a third, 0.3333", "runs on", "caught whole", "from the tau's mass: 173.27 GeV", "measured: 172.57 GeV"].every((x) => named.has(x)), JSON.stringify([...named]));
    }
    if (n === 17) {
      const m = lines.map((x) => x.match(/^strength ([0-9.]+) · (lowest square ([0-9.]+)|(\d+) pits? closes?, gap ([0-9.]+)) · /));
      check("scene 17: the line gives the read's strength and the lowest square, or the pits that close, from the tier LANDSCAPE", m.every(Boolean), lines.find((x, k) => !m[k]));
      check("scene 17: the strength rises from 0 to 1, and at 1 the lowest square is 0.11 to 0.15", m.some((x) => x[1] === "0.000") && m.some((x) => x[1] === "1.000" && Number(x[3]) > 0.1 && Number(x[3]) < 0.16), JSON.stringify(lines.filter((x, k) => k % 8 === 0)));
      check("scene 17: the picture names light, a slow way, a ridge, a closing, the lowest and the dials' run", ["light", "a slow way", "a ridge", "the lowest point, 0.111", "light: 0.0341", "the electron: 0.0214", "read once a beat, light and the electron do not meet"].every((x) => named.has(x)) && [...named].some((x) => /^closes at 0\.[0-9]{3}$/.test(x)), JSON.stringify([...named]));
      check("scene 17: the view is held at its home and its pose", Math.abs(w.hl_story_pose(i, 0, 0) + Math.PI / 2) < 1e-12 && Math.abs(w.hl_story_pose(i, hold, 1) - 1.0) < 1e-12);
    }
    if (n === 16) {
      check("scene 16: the line gives the frame and how far the shake has gone, one cell a frame", lines.every((x) => { const m = x.match(/^frame (\d+) · the shake is (-?\d+) cells? out · /); return m && m[1] === m[2]; }), lines.find((x) => !/^frame /.test(x)));
      check("scene 16: the picture names the two twists, one cell a frame, the telescope's reach, the hum and the banked run", ["one twist", "the other twist", "one cell a frame", "what a telescope can reach: 5.3502e-11", "the hum today: 7.1009e-82, 1.327e-71 of the bar", "the engine's banked run"].every((x) => named.has(x)), JSON.stringify([...named]));
    }
    if ([1, 3, 4, 14, 15, 16].includes(n)) check(`scene ${n}: drawn by the referee when no kernel is attached, and it says so`, lines.every((x) => x.endsWith("drawn by the referee")), lines[0]);
    if (n === 2) {
      check("scene 2: the view zooms out all the way through the hold", zs.every((x, k) => k === 0 || x > zs[k - 1]) && zs[zs.length - 1] - zs[0] > 11, `${zs[0]} to ${zs[zs.length - 1]}`);
      check("scene 2: the count of cells across the view climbs, and the line says it in the engine's words", cells.every((x, k) => (k === 0 || x > cells[k - 1]) && lines[k] === "Cells across this view: " + str(w.hl_plain_number(x))), lines[5]);
    } else if (n === 13) {
      // the first frame holds at home through frame 4, then pulls back three times wider a frame through frame 7
      const out = 3 * Math.log10(3);
      check("scene 13: held at home through frame 4, then out by three a frame, and never in", zs[0] === z && zs.every((x, k) => k === 0 || x >= zs[k - 1]) && Math.abs(zs[zs.length - 1] - z - out) < 1e-3 && zs.filter((x) => x === z).length >= 4, `${zs[0]} to ${zs[zs.length - 1]}`);
      check("scene 13: the line counts the frames, and every frame names how far light reaches", lines.some((x) => /^Frame 0 · /.test(x)) && [1, 2, 3, 4, 5, 6, 7].every((f) => lines.some((x) => x.startsWith(`Frame ${f} · `))), JSON.stringify(lines.filter((x, k) => k % 8 === 0)));
      check("scene 13: the picture names the blocks, the light, both halves and the strip", ["three cells wide", "how far light has gone", "how much each size adds", "sharp blocks", "soft blocks"].every((x) => named.has(x)), JSON.stringify([...named]));
      check("scene 13: across the cut, one cell's words are not written on the first frame", !named.has("one beat is three frames") && !named.has("light's limit: one cell per frame"), JSON.stringify([...named]));
      check("scene 13: its control keeps its label", str(w.hl_control_label()) === "Sharp or soft blocks");
    } else if (n === 14) check("scene 14: it starts at its home and its zoom fits the shape, inside its own span", zs[0] === z && zs.every((x) => x >= -36.9 && x <= -36.2) && new Set(zs).size > 3, `${zs[0]} to ${zs[zs.length - 1]}`);
    else if (n === 16) check("scene 16: the view pulls back as space grows, inside its own span", zs[0] === z && zs.every((x, k) => k === 0 || x >= zs[k - 1]) && zs[zs.length - 1] > z + 0.2 && zs.every((x) => x >= -33.9 && x <= -33.5), `${zs[0]} to ${zs[zs.length - 1]}`);
    else check(`scene ${n}: it is held at its home`, zs.every((x) => x === z));
    if (n === 11) {
      check("scene 11: the line says now at 13.8 billion years, with the share of the record written", lines.includes("13.8 billion years · now · 69% of the record is written"), lines.find((x) => /now/.test(x)));
      const ages = lines.map((x) => Number(x.split(" ")[0]));
      check("scene 11: time does not stop: the age climbs from the start past now and far beyond", ages.every((a, k) => k === 0 || a >= ages[k - 1]) && ages[0] < 2 && ages[ages.length - 1] > 30 && /after now · [0-9.]+% written, still growing$/.test(lines[lines.length - 1]), lines[lines.length - 1]);
    }
    if (n === 12) check("scene 12: the line gives the engine's ratio, right on the measured, and is no colour legend", lines.every((x) => /billion years · the engine's size is 0\.98 times the measured size$/.test(x) && !/ring/i.test(x)) && Math.abs(w.hl_frame_ends(4) / w.hl_frame_ends(2) - 1) < 0.1, lines[lines.length - 1]);
  }
  // the navigation control stands inside the window on a phone, at its foot (no card covers it)
  {
    const [pw, ph, dpr] = [1081, 2402, 2.625];
    w.hl_overlay(0, 1);
    w.hl_inset(0);
    w.hl_view(w.hl_story_home(0, 0), 0.8, 0.42, pw, ph, dpr, 0);
    const box = [6, 7, 8, 9].map((k) => w.hl_nav(k));
    check("on a 412 by 915 phone the navigation control stands inside the window, at its foot", box[3] <= ph && box[1] >= 0 && box[2] <= pw && box[2] > box[0] && box[3] > 0.75 * ph, JSON.stringify(box));
  }
  check("exploring freely the \"i\" panel is named by the rung on screen", (() => { w.hl_view(w.hl_story_home(told.indexOf(11), 0), 0, 1.5, W, H, 1, 0); return str(w.hl_rung_name()) === "The horizon"; })());
  w.hl_overlay(1, 1);
}

// ---- K. the kernel's own bytes: the kernel scenes replayed on kernel_ladder.wasm, kernel_copies.wasm, kernel_landscape.wasm and kernel_line.wasm
// The relay the page uses (tier.js) makes each tick's tier calls on the kernel and hands its bytes
// and digest back; the ladder draws them only when the digest is its referee's (hl_tier_source 1).
{
  const kpath = process.env.KERNEL_LADDER_WASM || join(here, "kernel_ladder.wasm");
  check("the tier's exports resolve", ["hl_tier_calls", "hl_tier_calls_ptr", "hl_tier_slots", "hl_tier_marks_buf", "hl_tier_attach", "hl_tier_reset", "hl_tier_source", "hl_story_pose"].every((x) => typeof w[x] === "function"));
  check("the page relays the tier between hl_advance and hl_view", /w\.hl_advance\(dt\);\s*if \(relay\) relay\(\);\s*const epoch/.test(html) && /tierRelay\(w, \{ ladder: "kernel_ladder\.wasm", base: "kernel\.wasm", copies: "kernel_copies\.wasm", landscape: "kernel_landscape\.wasm", line: "kernel_line\.wasm" \}, loadKernel\)/.test(html) && /hl_story_pose\(rail\.i, rail\.t, 0\)/.test(html));
  if (!existsSync(kpath)) console.log(`note  no kernel at ${kpath}: the replay through the kernel is not run (build it with engine/kernel/build_ladder.sh, then build-web.sh)`);
  else {
    const { loadKernel } = await import(join(here, "kernel.js"));
    const { tierRelay } = await import(join(here, "tier.js"));
    const bpath = process.env.KERNEL_WASM || join(here, "kernel.wasm");
    const cpath = process.env.KERNEL_COPIES_WASM || join(here, "kernel_copies.wasm");
    if (!existsSync(cpath)) console.log(`note  no kernel at ${cpath}: scene 14 is drawn by its referee (build it with engine/kernel/build_copies.sh, then build-web.sh)`);
    const lpath = process.env.KERNEL_LANDSCAPE_WASM || join(here, "kernel_landscape.wasm");
    if (!existsSync(lpath)) console.log(`note  no kernel at ${lpath}: scene 17 is drawn by its referee (build it with engine/kernel/build_landscape.sh, then build-web.sh)`);
    const npath = process.env.KERNEL_LINE_WASM || join(here, "kernel_line.wasm");
    if (!existsSync(npath)) console.log(`note  no kernel at ${npath}: scene 3 is drawn by its referee (build it with engine/kernel/build_line.sh, then build-web.sh)`);
    const relay = await tierRelay(w, { ladder: readFileSync(kpath), base: existsSync(bpath) ? readFileSync(bpath) : new Uint8Array(0), copies: existsSync(cpath) ? readFileSync(cpath) : new Uint8Array(0), landscape: existsSync(lpath) ? readFileSync(lpath) : new Uint8Array(0), line: existsSync(npath) ? readFileSync(npath) : new Uint8Array(0) }, loadKernel);
    check("kernel_ladder.wasm loads with its own layout", relay !== null);
    for (const n of [1, 3, 18, 4, 17, 14, 15, 16]) {
      const i = told.indexOf(n);
      const [z, yaw, pitch] = [0, 1, 2].map((k) => w.hl_story_home(i, k));
      w.hl_overlay(0, 0);
      w.hl_story_begin(i);
      w.hl_view(z, yaw, pitch, W, H, 1, 0);
      w.hl_advance(1 / 60);
      relay();
      if ([1, 4].includes(n)) {
        // the mesh: the tier COPIES is made when the scene owns slot 5, then its run starts afresh
        await relay.ready();
        check(`scene ${n}: one instance of kernel_copies.wasm draws the mesh`, relay.slots[5] !== null && w.hl_tier_slots() === 0b100000, `slots ${w.hl_tier_slots()}`);
        w.hl_story_begin(i);
        w.hl_view(z, yaw, pitch, W, H, 1, 0);
        w.hl_advance(1 / 60);
        relay();
      }
      if (n === 3 || n === 18) {
        // the reads on the tier LINE: it is made when the scene owns slot 7, then its run starts
        // afresh; the tier COPIES is let go
        await relay.ready();
        check(`scene ${n}: one instance of kernel_line.wasm draws the reads, and only slot 7 is owned`, relay.slots[7] !== null && w.hl_tier_slots() === 0b10000000, `slots ${w.hl_tier_slots()}`);
        w.hl_story_begin(i);
        w.hl_view(z, yaw, pitch, W, H, 1, 0);
        w.hl_advance(1 / 60);
        relay();
      }
      if (n === 14) {
        // the tier COPIES is made when the scene owns its slot, then its run starts afresh
        await relay.ready();
        check("scene 14: one instance of kernel_copies.wasm is made for its three copies, and no base kernel", relay.slots[5] !== null && relay.slots.slice(1, 4).every((k) => k === null) && w.hl_tier_slots() === 0b100000, `slots ${w.hl_tier_slots()}`);
        w.hl_story_begin(i);
        w.hl_view(z, yaw, pitch, W, H, 1, 0);
        w.hl_advance(1 / 60);
        relay();
      }
      if (n === 17) {
        // the tier LANDSCAPE is made when the scene owns its slot, then its run starts afresh
        await relay.ready();
        check("scene 17: one instance of kernel_landscape.wasm is made for its land, and no other tier but the ladder's", relay.slots[6] !== null && [1, 2, 3, 5].every((k) => relay.slots[k] === null) && w.hl_tier_slots() === 0b1000000, `slots ${w.hl_tier_slots()}`);
        w.hl_story_begin(i);
        w.hl_view(z, yaw, pitch, W, H, 1, 0);
        w.hl_advance(1 / 60);
        relay();
      }
      const hold = w.hl_story_hold(i);
      let calls = 0, frames = 0, kernelFrames = 0, bad = null;
      for (let f = 1; f / 60 <= hold; f++) {
        const t = f / 60;
        w.hl_story_zoom(i, t);
        w.hl_view(z, yaw, pitch, W, H, 1, t);
        frames++;
        if (w.hl_tier_source() === 1) kernelFrames++;
        else if (bad === null && f > 2) bad = `frame ${f}: source ${w.hl_tier_source()}, ${str(w.hl_story_status())}`;
        w.hl_advance(1 / 60);
        calls += relay();
      }
      check(`scene ${n}: replayed on the kernel, every frame's digest is the referee's and the kernel's bytes are drawn (${kernelFrames} of ${frames} frames, ${calls} calls)`, bad === null && kernelFrames >= frames - 2 && calls > 0, bad);
      check(`scene ${n}: and its line says so`, str(w.hl_story_status()).endsWith("drawn by the kernel, bit for bit"), str(w.hl_story_status()));
      if (n === 14) check("after scene 17 the tier LANDSCAPE is let go", relay.slots[6] === null, JSON.stringify(relay.slots.map((k) => k !== null)));
      if (n === 15) check("after scene 14 the tier COPIES is let go", relay.slots[5] === null && relay.slots.slice(1, 4).every((k) => k === null), JSON.stringify(relay.slots.map((k) => k !== null)));
    }
  }
  w.hl_overlay(1, 1); // the engine's own caption again, for the checks below
}

// ---- 3 and 4. the engine's own caption (a host's): every scene told, its sentences, its counts
check("the encounter opens the walk, followed by the cell, the horizon and the return to the first frame and its shake", JSON.stringify(told) === "[19,1,3,18,20,4,17,14,15,2,5,6,9,10,11,12,13,16]", JSON.stringify(told));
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
  check(`scene ${told[i]}: cells across the view equal frame::cells at the cell's own length`, r[0].fn === "cell_length::in_cells(frame::cells)" && near(r[0].value, w.hl_frame_cells(metres) / CELL, 1e-9), `${r[0].value} vs ${w.hl_frame_cells(metres) / CELL}`);
  check(`scene ${told[i]}: frames across the view equal frame::frames at the cell's own length`, r[1].fn === "cell_length::in_frames(frame::frames)" && near(r[1].value, w.hl_frame_frames(metres / 299792458) / CELL, 1e-9), `${r[1].value} vs ${w.hl_frame_frames(metres / 299792458) / CELL}`);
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
  view(w.hl_story_home(told.indexOf(12), 0), 0.8, 0.42); // scene 12 reports the age now, frames
  const nowT = readouts().find((x) => x.fn === "cell_length::in_frames(frame::age_frames)").value * CELL;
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
  const nfin = rs.find((x) => x.fn === "cell_length::in_cells(frame::final_horizon_cells)");
  const cap = rs.find((x) => x.fn === "frame::record_capacity");
  check("the Record's capacity is in nats", cap && cap.label.includes("entropy") && (/nats/).test(str(w.hl_readout_text(rs.indexOf(cap), 1))), cap && cap.label);
  check("the final horizon is 9.243e60 cells", nfin && nfin.exact === "9.243e60", nfin && nfin.exact);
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
  check("scene 12: the measured biggest is the final horizon, 9.243e60 cells", near(by("the biggest, measured").value, w.hl_frame_ends(2), 1e-12) && by("the biggest, measured").exact === "9.243e60", by("the biggest, measured").exact);
  check("scene 12: the walk's final horizon is the engine's closed loop, 9.100e60 cells, right on the measured", near(by("the biggest, from the walk").value, w.hl_frame_ends(4), 1e-12) && by("the biggest, from the walk").exact === "9.100e60" && Math.abs(by("the biggest, from the walk").value / w.hl_frame_ends(2) - 1) < 0.1, by("the biggest, from the walk").exact);
  check("scene 12: the joining constant is the engine's", near(by("the joining constant").value, w.hl_frame_ends(5), 1e-12));
  check("scene 12: the age now is the engine's", near(by("the age now").value, w.hl_frame_ends(3), 1e-12));
  check("scene 12: no sentence or fine print says withdrawn or corrected", sentences().every((s) => !/withdrawn|corrected|not claimed/i.test(s)));
  check("scene 12: its control is a button that flies back to one cell", str(w.hl_control_label()) === "Go back to one cell" && w.hl_story_act(0x51000003) === w.hl_story_home(told.indexOf(1), 0));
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


// ---- 9. the end panel, in the middle of the window ------------------------------------------
{
  const endSentence = str(w.hl_end_sentence());
  const frameMd = readFileSync(join(here, "..", "..", "FRAME.md"), "utf8").split(/\s+/).join(" ");
  check("the end sentence is FRAME.md's last, word for word", endSentence.length > 0 && frameMd.includes(endSentence), endSentence);
  check("the end sentence has no digit", !/[0-9]/.test(endSentence));
  const labels = [0, 1, 2].map((k) => str(w.hl_end_label(k)));
  check("the end panel's three controls are Predictions, For scientists and Start again", JSON.stringify(labels) === '["Predictions","For scientists","Start again"]', JSON.stringify(labels));
  for (const [id, file] of [["end-predictions", "predictions.html"], ["end-scientists", "scientists.html"]]) {
    check(`the end panel's #${id} links to ${file} as a plain link`, new RegExp(`<a class="btn" id="${id}" href="${file}">`).test(html));
    check(`${file} resolves to a file in the tree`, existsSync(join(here, file)));
  }
  check("the end panel has a Start again button, keyboard reachable, with the engine's label", /<button type="button" class="go" data-r="replay">\$\{esc\(str\(w\.hl_end_label\(2\)\)\)\}<\/button>/.test(html));
  check("the end panel shows the engine's end sentence", /id="rail-desc">\$\{esc\(str\(w\.hl_end_sentence\(\)\)\)\}/.test(html));
  check("the end panel's buttons are 44px on a phone", /#end button, #end a\.btn \{[^}]*min-height: 44px/.test(html));
  // the story ends on its one jump back down: the first frame's shake (16), told last
  const last = told[told.length - 1];
  view(w.hl_story_home(told.indexOf(16), 0));
  check("the last scene is the first frame's shake, after the jump back to the cell", w.hl_story_at() === 16 && last === 16);
  view(w.hl_story_home(told.indexOf(11), 0));
  check("the record scene is not the end", w.hl_story_at() === 11);
}

if (failures) { console.error(`${failures} check(s) failed`); process.exit(1); }
console.log("ladder smoke: all checks passed");
