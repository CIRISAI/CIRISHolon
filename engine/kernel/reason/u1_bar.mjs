// U1's bar (engine/kernel/briefs/REASON.md part 6.2, row "U1 the three-unit code"; plan row R29).
//
//   node u1_bar.mjs FILE...     (the files hold, among other lines, the four arms' lines that `u1run` prints)
//
// A line: "U1 <code> <arm> s<seed> step <steps> <script>: chars <C> windows <N> bits <B> se <S>". The four arms:
// utf8 a (UTF-8, a byte a beat), utf8 f (a byte a frame), code3 f (the code, a unit a frame), code3 a (a unit a beat).
// The bar: the code with a unit a frame (code3 f) under UTF-8 with a byte a beat (utf8 a) on at least five of the six
// scripts whose characters take two or three bytes (every script but English), and under the code with a unit a beat
// (code3 a) on at least six of the seven. "Under" is the row's word: bits a character lower. Each difference is
// printed with sqrt(se1^2 + se2^2) beside it, unpaired, for reading; the bar's count does not use it.
// Printed: each clause's count, English's cost (code3 f less utf8 a on English) with its sign, each arm's range
// across the seven scripts, and "U1 bar: MET|MISSED". Beside the bar, read by nothing in it: code3 f less utf8 f on each
// script (the code with the arm held, which the first clause does not hold: it moves the code and the arm at once),
// and each arm's symbols drawn in training, 16 windows a step (train::RECIPE's batch) of 128 predictions for (a) and
// 384 for (f), with the characters they hold: a third of the symbols under code3, and under utf8 the symbols over the
// training text's mean bytes a character (13,809,438 bytes, 7,069,653 characters).
// The bar is judged on lines of 1,500 steps alone (the row's runs); lines of any other step print every number and
// "U1 bar: not judged ...". "Under" on one seed is lower bits a character; the row's terms define "under" through
// five seeds' differences, and the kit's note lists this reading among the choices the row leaves open.
// Refused: an arm or a script missing, a line twice, arms of other seeds or steps, and a script whose `chars`
// differ between arms (every arm counts every character of a block but its first).

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const SCRIPTS = ['English', 'Greek', 'Russian', 'Hebrew', 'Arabic', 'Hindi', 'Chinese'];
export const WIDE = SCRIPTS.slice(1);
export const ARMS = ['utf8 a', 'utf8 f', 'code3 f', 'code3 a'];
export const BAR_STEPS = '1500';
export const BATCH = 16;
export const PREDICTIONS = { a: 128, f: 384 };
export const TRAIN_BYTES = 13809438;
export const TRAIN_CHARS = 7069653;

/** An arm's symbols drawn in `steps` steps, and the characters they hold. */
export function drawn(arm, steps) {
  const [code, a] = arm.split(' ');
  const symbols = BATCH * Number(steps) * PREDICTIONS[a];
  const chars = code === 'code3' ? symbols / 3 : symbols * TRAIN_CHARS / TRAIN_BYTES;
  return { symbols, chars };
}
const LINE = /^U1 (utf8|code3) ([af]) s(\d+) step (\d+) (\S+): chars (\d+) windows (\d+) bits ([0-9.]+) se ([0-9.]+)$/;

/** The four arms' lines of `text`: { 'utf8 a': { English: {chars, windows, bits, se}, ... }, ... }, seed, steps. */
export function parse(text) {
  const arms = {};
  let seed = null, steps = null;
  for (const raw of text.split('\n')) {
    const m = raw.trim().match(LINE);
    if (!m) continue;
    const [, code, arm, s, st, script] = m;
    if (script === 'all') continue;
    if (!SCRIPTS.includes(script)) throw new Error(`a line of an unknown script ${script}`);
    if (seed === null) { seed = s; steps = st; }
    if (s !== seed || st !== steps) throw new Error(`lines of seed ${s} step ${st} beside seed ${seed} step ${steps}`);
    const k = `${code} ${arm}`;
    arms[k] ??= {};
    if (arms[k][script]) throw new Error(`${k} ${script} given twice`);
    arms[k][script] = { chars: +m[6], windows: +m[7], bits: +m[8], se: +m[9] };
  }
  for (const k of ARMS) {
    if (!arms[k]) throw new Error(`no lines of arm ${k}`);
    for (const s of SCRIPTS) if (!arms[k][s]) throw new Error(`no line of ${k} ${s}`);
  }
  for (const s of SCRIPTS) {
    const c = arms[ARMS[0]][s].chars;
    for (const k of ARMS) if (arms[k][s].chars !== c) throw new Error(`${s}: chars ${arms[k][s].chars} in ${k}, ${c} in ${ARMS[0]}`);
  }
  return { arms, seed, steps };
}

/** The bar's numbers. */
export function judge(arms) {
  const f3 = arms['code3 f'], a8 = arms['utf8 a'], a3 = arms['code3 a'];
  const under8 = WIDE.filter((s) => f3[s].bits < a8[s].bits);
  const under3 = SCRIPTS.filter((s) => f3[s].bits < a3[s].bits);
  const range = {};
  for (const k of ARMS) {
    const v = SCRIPTS.map((s) => arms[k][s].bits);
    range[k] = { min: Math.min(...v), max: Math.max(...v) };
  }
  return {
    under8, under3,
    english: f3.English.bits - a8.English.bits,
    range,
    met: under8.length >= 5 && under3.length >= 6,
  };
}

const sign = (x) => (x >= 0 ? '+' : '-') + Math.abs(x).toFixed(6);

export function report({ arms, seed, steps }) {
  const j = judge(arms);
  const out = [`U1 bar: seed ${seed}, step ${steps}`];
  for (const s of SCRIPTS) {
    const d8 = arms['code3 f'][s].bits - arms['utf8 a'][s].bits;
    const e8 = Math.hypot(arms['code3 f'][s].se, arms['utf8 a'][s].se);
    const d3 = arms['code3 f'][s].bits - arms['code3 a'][s].bits;
    const e3 = Math.hypot(arms['code3 f'][s].se, arms['code3 a'][s].se);
    const df = arms['code3 f'][s].bits - arms['utf8 f'][s].bits;
    const ef = Math.hypot(arms['code3 f'][s].se, arms['utf8 f'][s].se);
    out.push(`U1 bar: ${s}: utf8 a ${arms['utf8 a'][s].bits.toFixed(6)}, utf8 f ${arms['utf8 f'][s].bits.toFixed(6)}, ` +
      `code3 f ${arms['code3 f'][s].bits.toFixed(6)}, code3 a ${arms['code3 a'][s].bits.toFixed(6)}; ` +
      `code3 f less utf8 a ${sign(d8)} +- ${e8.toFixed(6)}, code3 f less code3 a ${sign(d3)} +- ${e3.toFixed(6)}; ` +
      `beside the bar, code3 f less utf8 f ${sign(df)} +- ${ef.toFixed(6)}`);
  }
  out.push(`U1 bar: code3 f under utf8 a on ${j.under8.length} of the 6 scripts of two or three bytes (${j.under8.join(', ')}); bar (at least five)`);
  out.push(`U1 bar: code3 f under code3 a on ${j.under3.length} of 7 scripts (${j.under3.join(', ')}); bar (at least six)`);
  out.push(`U1 bar: English's cost, code3 f less utf8 a: ${sign(j.english)} bits a character`);
  for (const k of ARMS) {
    out.push(`U1 bar: ${k} across the scripts: ${j.range[k].min.toFixed(6)} to ${j.range[k].max.toFixed(6)}, range ${(j.range[k].max - j.range[k].min).toFixed(6)}`);
  }
  for (const k of ARMS) {
    const d = drawn(k, steps);
    const how = k.startsWith('code3') ? 'a third of the symbols' : `at the training text's ${(TRAIN_BYTES / TRAIN_CHARS).toFixed(4)} bytes a character`;
    out.push(`U1 bar: ${k} drew ${BATCH} x ${steps} windows of ${PREDICTIONS[k.split(' ')[1]]} predictions: ${d.symbols} symbols, ${Math.round(d.chars)} characters (${how})`);
  }
  if (steps !== BAR_STEPS) {
    out.push(`U1 bar: not judged: lines of step ${steps}; the row's bar is read on its runs of ${BAR_STEPS} steps`);
  } else {
    out.push(`U1 bar: ${j.met ? 'MET' : 'MISSED'}`);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const files = process.argv.slice(2);
    if (files.length === 0) throw new Error('usage: node u1_bar.mjs FILE...');
    for (const l of report(parse(files.map((f) => readFileSync(f, 'utf8')).join('\n')))) console.log(l);
  } catch (e) {
    console.error(`u1_bar: ${e.message}`);
    process.exit(2);
  }
}
