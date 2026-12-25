// R51, KL's bar (engine/kernel/briefs/REASON.md part 6.3, row "KL the table on seven scripts").
//
// usage: node kl_bar.mjs TABLE_LINES ARM_LINES [TABLE_NAME]
//
// TABLE_LINES holds the table's lines, "KL <table> <script>: chars <C> windows <N> bits <B> se <S>" (TABLE_NAME,
// default cut8, picks the table); ARM_LINES holds U1's UTF-8 arm with a byte a beat at seed 1 and 1,500 steps,
// "U1 utf8 a s1 step 1500 <script>: chars <C> windows <N> bits <B> se <S>". Other lines are passed over.
//
// For each of the seven scripts, in U1's order: D = A - T (arm less table), E = sqrt(se_T^2 + se_A^2) (unpaired),
// R = D / E, printed "KL bar: <script>: table T, arm A, arm less table D +- E, ratio R". A script counts when D > 0
// and R > 3 (more than three standard errors; a ratio of exactly 3 does not count). Then "KL bar: under the arm by
// more than 3 standard errors on K of 7 scripts; bar (at least six): MET|MISSED".
//
// Refused (exit 2, no bar printed): a script missing or given twice on either side; a script whose chars or windows
// differ between the two sides (the "all" lines are checked the same way when both sides give one).

import { readFileSync } from 'node:fs';

export const SCRIPTS = ['English', 'Greek', 'Russian', 'Hebrew', 'Arabic', 'Hindi', 'Chinese'];
const NUM = '(-?[0-9]+(?:\\.[0-9]+)?)';
const TAIL = `: chars ([0-9]+) windows ([0-9]+) bits ${NUM} se ${NUM}$`;

function parse(text, re, side) {
  const out = new Map();
  for (const raw of text.split('\n')) {
    const m = raw.trim().match(re);
    if (!m) continue;
    const [, script, chars, windows, bits, se] = m;
    if (out.has(script)) throw new Error(`${side}: the script ${script} is given twice`);
    out.set(script, { chars: Number(chars), windows: Number(windows), bits: Number(bits), se: Number(se) });
  }
  return out;
}

// The bar's lines from the two texts; throws on a refusal.
export function bar(tableText, armText, table = 'cut8') {
  const esc = table.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const t = parse(tableText, new RegExp(`^KL ${esc} (\\S+)${TAIL}`), 'table');
  const a = parse(armText, new RegExp(`^U1 utf8 a s1 step 1500 (\\S+)${TAIL}`), 'arm');
  for (const s of SCRIPTS) {
    if (!t.has(s)) throw new Error(`table: no line for ${s}`);
    if (!a.has(s)) throw new Error(`arm: no line for ${s}`);
  }
  for (const s of [...SCRIPTS, 'all']) {
    if (!t.has(s) || !a.has(s)) continue;
    const x = t.get(s), y = a.get(s);
    if (x.chars !== y.chars) throw new Error(`${s}: chars ${x.chars} (table) and ${y.chars} (arm) differ`);
    if (x.windows !== y.windows) throw new Error(`${s}: windows ${x.windows} (table) and ${y.windows} (arm) differ`);
  }
  const lines = [];
  let k = 0;
  for (const s of SCRIPTS) {
    const x = t.get(s), y = a.get(s);
    const d = y.bits - x.bits;
    const e = Math.sqrt(x.se * x.se + y.se * y.se);
    const r = d / e;
    if (d > 0 && r > 3) k += 1;
    lines.push(`KL bar: ${s}: table ${x.bits.toFixed(6)}, arm ${y.bits.toFixed(6)}, arm less table ${d.toFixed(6)} +- ${e.toFixed(6)}, ratio ${r.toFixed(2)}`);
  }
  lines.push(`KL bar: under the arm by more than 3 standard errors on ${k} of 7 scripts; bar (at least six): ${k >= 6 ? 'MET' : 'MISSED'}`);
  return { lines, k };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [tf, af, name] = process.argv.slice(2);
  if (!tf || !af) {
    console.error('usage: node kl_bar.mjs TABLE_LINES ARM_LINES [TABLE_NAME]');
    process.exit(2);
  }
  try {
    const { lines } = bar(readFileSync(tf, 'utf8'), readFileSync(af, 'utf8'), name || 'cut8');
    for (const l of lines) console.log(l);
  } catch (e) {
    console.error(`kl_bar: refused: ${e.message}`);
    process.exit(2);
  }
}
