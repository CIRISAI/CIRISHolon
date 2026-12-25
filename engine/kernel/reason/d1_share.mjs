// D1's share (engine/kernel/briefs/REASON.md part 6.2, row "D1 one walk of the dictionary"; plan row R28).
//
//   node d1_share.mjs --p TABLE.txt [--p-windows TABLE1500.txt] --r-a SPLIT.txt --r-b SPLIT.txt --d-a SPLIT.txt --d-b SPLIT.txt
//
// P: the pair table's bits by class, from the line "pair table: ... inside X (n), start Y (n), other Z (n)" that
//    `f2r table` prints. --p is the table counted on the whole of TinyStories-valid (the row's P); --p-windows, the
//    table counted on seed 1's 24,000 windows (`f2r table --windows 1:1500`), printed beside it. The row does not say
//    which P it means: both are printed, and the bar line is the whole-file P's.
// R: the exploring pair's (arms (a) and (b), seed 9, stories), D: the dictionary arms' (seed 1, the walk), each from
//    the lines "inside N predictions X bits a character" that `f2r split` prints.
// For each class S = (P - D) / (P - R). The bar: S inside at or over 1/2, and the share at a word's start under the
// share inside, decided in whole units of the inputs' fourth decimal (bar()). One line for each arm and each P:
//   D1 bar: arm (a): S inside X, S at a word's start Y; bar (S inside at or over 1/2, and the share at a start under
//   the share inside): MET|MISSED
// A file without its three classes is refused, as is a split whose prediction counts differ from the others'.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const CLASSES = ['inside', 'start', 'other'];

/** The pair table's line of `f2r table` output: { inside, start, other } bits, and the counts. */
export function parseTable(text) {
  const m = text.match(/pair table: ([0-9.]+) bits a character \([0-9.]+\) over (\d+); inside ([0-9.]+) \((\d+)\), start ([0-9.]+) \((\d+)\), other ([0-9.]+) \((\d+)\)/);
  if (!m) throw new Error('no "pair table:" line of f2r table');
  return {
    overall: +m[1],
    bits: { inside: +m[3], start: +m[5], other: +m[7] },
    count: { inside: +m[4], start: +m[6], other: +m[8] },
  };
}

/** The class lines of `f2r split` output. */
export function parseSplit(text) {
  const bits = {}, count = {};
  for (const c of CLASSES) {
    const m = text.match(new RegExp(`^\\s*${c}\\s+(\\d+) predictions ([0-9.]+) bits a character`, 'm'));
    if (!m) throw new Error(`no "${c}" line of f2r split`);
    count[c] = +m[1];
    bits[c] = +m[2];
  }
  const o = text.match(/overall ([0-9.]+) bits a character over (\d+) predictions/);
  return { bits, count, overall: o ? +o[1] : NaN };
}

/** S for each class: (P - D) / (P - R). */
export function shares(P, R, D) {
  const s = {};
  for (const c of CLASSES) s[c] = (P.bits[c] - D.bits[c]) / (P.bits[c] - R.bits[c]);
  return s;
}

/**
 * A printed four-decimal value in whole units of 1e-4. Every input is printed with four decimals (`f2r table`,
 * `f2r split`), so x * 1e4 lies within 2.4e-10 of a whole number for x under 100 (two roundings of a double, each
 * under 1.2e-16 of 1e6); a value with a fifth decimal lies at least 0.1 from one. 1e-6 sits between the two and
 * refuses a value that is not four decimals.
 */
export function units(x) {
  const u = Math.round(x * 1e4);
  if (!(x >= 0 && x < 100) || Math.abs(x * 1e4 - u) > 1e-6) throw new Error(`${x} is not a value of four decimals under 100`);
  return u;
}

/**
 * The row's bar, decided in whole units of 1e-4 so that a share of exactly 1/2 is at 1/2 (in doubles
 * (3.3806 - 2.3883) / (3.3806 - 1.3960) is 0.4999999999999999). With p, r, d the units of P, R, D and P over R in
 * both classes: S inside at or over 1/2 iff 2 (p_i - d_i) >= p_i - r_i; the share at a start under the share inside
 * iff (p_s - d_s)(p_i - r_i) < (p_i - d_i)(p_s - r_s). Products stay under 1e6 * 1e6, whole in doubles.
 */
export function bar(P, R, D) {
  const [pi, ri, di] = [units(P.bits.inside), units(R.bits.inside), units(D.bits.inside)];
  const [ps, rs, ds] = [units(P.bits.start), units(R.bits.start), units(D.bits.start)];
  if (pi - ri <= 0 || ps - rs <= 0) throw new Error('the table is not over the exploring pair in a class: S has no sign');
  return 2 * (pi - di) >= pi - ri && (ps - ds) * (pi - ri) < (pi - di) * (ps - rs);
}

export function barLine(armTag, P, R, D) {
  const s = shares(P, R, D);
  return `D1 bar: arm (${armTag}): S inside ${s.inside.toFixed(4)}, S at a word's start ${s.start.toFixed(4)}; ` +
    `bar (S inside at or over 1/2, and the share at a start under the share inside): ${bar(P, R, D) ? 'MET' : 'MISSED'}`;
}

/** Every line the tool prints, from parsed inputs. */
export function report({ P, Pw, R, D }) {
  const out = [];
  for (const k of ['a', 'b']) {
    for (const c of CLASSES) {
      if (R[k].count[c] !== D[k].count[c] || R[k].count[c] !== R.a.count[c]) {
        throw new Error(`the splits' counts of class ${c} differ: not the same 400 windows`);
      }
      if (P.count[c] !== R[k].count[c]) throw new Error(`the table's count of class ${c} is not the splits'`);
    }
  }
  const tables = [['the whole of TinyStories-valid (the row\'s P)', P]];
  if (Pw) tables.push(["seed 1's 24,000 windows", Pw]);
  for (const [name, p] of tables) {
    out.push(`P: the pair table counted on ${name}: inside ${p.bits.inside}, start ${p.bits.start}, other ${p.bits.other}`);
    for (const k of ['a', 'b']) {
      const s = shares(p, R[k], D[k]);
      out.push(`  arm (${k}): R inside ${R[k].bits.inside}, start ${R[k].bits.start}, other ${R[k].bits.other}; ` +
        `D inside ${D[k].bits.inside}, start ${D[k].bits.start}, other ${D[k].bits.other}; ` +
        `S inside ${s.inside.toFixed(4)}, start ${s.start.toFixed(4)}, other ${s.other.toFixed(4)}`);
    }
  }
  for (const k of ['a', 'b']) out.push(barLine(k, P, R[k], D[k]));
  return out;
}

function main(argv) {
  const get = (f) => {
    const i = argv.indexOf(f);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const need = (f) => {
    const v = get(f);
    if (v === undefined) throw new Error(`${f} is needed`);
    return readFileSync(v, 'utf8');
  };
  const P = parseTable(need('--p'));
  const Pw = get('--p-windows') ? parseTable(readFileSync(get('--p-windows'), 'utf8')) : null;
  const R = { a: parseSplit(need('--r-a')), b: parseSplit(need('--r-b')) };
  const D = { a: parseSplit(need('--d-a')), b: parseSplit(need('--d-b')) };
  for (const l of report({ P, Pw, R, D })) console.log(l);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    console.error(`d1_share: ${e.message}`);
    process.exit(2);
  }
}
