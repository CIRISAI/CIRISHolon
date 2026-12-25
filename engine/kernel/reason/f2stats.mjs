#!/usr/bin/env node
// f2stats.mjs: the reads of REASON.md part 6.2, taken from the run logs, each printed with its arithmetic.
// Node 22, built-in modules only.
//
//   node f2stats.mjs paired --logs DIR --x a --y b [--steps 1500]    d_s = b_y(s) - b_x(s) on the seeds both have
//   node f2stats.mjs spread --logs DIR --arm a [--steps 1500]        the arm's sigma over its seeds
//   node f2stats.mjs lead   --logs DIR                               L_s(N) = b_b(s) - b_a(s), Delta_s = L_s(375) - L_s(1500)
//   node f2stats.mjs all    --logs DIR                               every read of part 6.2 the logs allow
//   node f2stats.mjs runs   --logs DIR                               the runs found, ended and not ended
//   node f2stats.mjs tl     --logs DIR                               line TL: arms a, b and f at the last step of the
//                                                                    6,000-step recipe, their checkpoints, the bar
//
// --x and --y take an arm, or an arm and a recipe length as "f:500"; a bare arm is at --steps (default 1500).
// --logs may be given more than once. --seeds 1,2,3,4,5 is the default: the exploring pair's seed 9 is never read.
//
// A run is keyed by (arm, seed, recipe length) from its "weights:" line: arm_<tag>.s<seed>.r<N>.bin is the recipe
// at N steps; arm_<tag>.s<seed>.<M>.bin is the 1,500-step recipe (the header's "of R" when the log has one) stopped
// at step M, a recipe-end score only when M = R. Its score is the last "bits a character" line. A log with a header
// and without both lines is a run that has not ended: listed, never counted.
//
// Terms (REASON.md part 6.2): d_s = b_Y(s) - b_X(s); the mean over the seeds; the standard deviation divides by
// n - 1; the standard error is that deviation over sqrt(n). X is under Y when the mean is over twice the standard
// error, X is over Y when the mean is under minus twice it, otherwise level. The printed numbers are f64 from the
// printed scores. The answer is decided on the same scores in whole units of their last printed decimal, where
// mean > 2 se is S > 0 and S^2 (n - 1) > 4 Q, with S = sum d and Q = n sum d^2 - S^2: exact, so a tie at exactly
// twice the standard error is level.
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const SEEDS_DEFAULT = [1, 2, 3, 4, 5];
const NAME = (arm) => `(${arm})`;

// ---- arguments
function parseArgs(argv) {
  const o = { cmd: argv[0], logs: [], steps: 1500, seeds: SEEDS_DEFAULT };
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i], v = argv[i + 1];
    if (a === '--logs') { o.logs.push(v); i++; }
    else if (a === '--x') { o.x = v; i++; }
    else if (a === '--y') { o.y = v; i++; }
    else if (a === '--arm') { o.arm = v; i++; }
    else if (a === '--steps') { o.steps = Number(v); i++; }
    else if (a === '--seeds') { o.seeds = v.split(',').map(Number); i++; }
    else throw new Error(`unknown argument ${a}`);
  }
  return o;
}
const side = (s, steps) => {
  const m = /^([A-Za-z0-9]+)(?::(\d+))?$/.exec(s ?? '');
  if (!m) throw new Error(`an arm is a tag, or a tag and a recipe length as a:375: ${s}`);
  return { arm: m[1], n: m[2] ? Number(m[2]) : steps };
};

// ---- logs
function listLogs(dirs) {
  const out = [];
  const walk = (p) => {
    const st = fs.statSync(p);
    if (st.isDirectory()) for (const e of fs.readdirSync(p).sort()) walk(path.join(p, e));
    else if (p.endsWith('.log')) out.push(p);
  };
  for (const d of dirs) walk(d);
  return out;
}

// one log: { file, header, weights, score, steps:[...], secs } or null when it is no F2 run log
export function readLog(file, text) {
  const lines = text.split('\n');
  const r = { file, header: null, weights: null, score: null, stepLines: [], trained: null, checkpoints: [] };
  for (const l of lines) {
    let m;
    if ((m = /^F2 arm (\S+) s(\d+): (\d+) numbers, (\d+) steps of (\d+)/.exec(l))) {
      r.header = { arm: m[1], seed: Number(m[2]), numbers: Number(m[3]), steps: Number(m[4]), of: Number(m[5]) };
    } else if ((m = /^weights: (.*\S)\s*$/.exec(l))) {
      r.weights = m[1];
    } else if ((m = /^F2 arm (\S+) s(\d+) step (\d+): ([0-9]+\.[0-9]+) bits a character/.exec(l))) {
      r.score = { arm: m[1], seed: Number(m[2]), step: Number(m[3]), text: m[4] };
    } else if ((m = /^arm (\S+) s(\d+) step (\d+) ([0-9.]+) bits\/byte/.exec(l))) {
      r.stepLines.push({ step: Number(m[3]), bits: m[4], line: l });
    } else if ((m = /^score at step (\d+): ([0-9]+\.[0-9]+) bits a character/.exec(l))) {
      r.checkpoints.push({ step: Number(m[1]), text: m[2] });
    } else if ((m = /^trained (\d+) steps in ([0-9.]+) s: ([0-9.]+) s a step/.exec(l))) {
      r.trained = { steps: Number(m[1]), secs: m[2], perStep: m[3] };
    }
  }
  if (!r.header && !r.weights && !r.score) return null;
  return r;
}

// the runs: { ended: Map key -> run, unended: [...], refused: [...] }
export function collect(dirs) {
  const ended = new Map(), unended = [], refused = [];
  for (const f of listLogs(dirs)) {
    const r = readLog(f, fs.readFileSync(f, 'utf8'));
    if (!r) continue;
    const who = r.header ? `arm ${r.header.arm} s${r.header.seed}, ${r.header.steps} steps of ${r.header.of}` : 'no header';
    if (!r.weights || !r.score) {
      const last = r.stepLines.length ? r.stepLines[r.stepLines.length - 1].step : 'none';
      unended.push(`${f} (${who}, last step line ${last}${r.weights ? ', weights written, no score' : ''}): has not ended`);
      continue;
    }
    const m = /arm_([A-Za-z0-9]+)\.s(\d+)\.(r?)(\d+)\.bin$/.exec(path.basename(r.weights));
    if (!m) { refused.push(`${f}: the weights line names ${r.weights}, not arm_<tag>.s<seed>.<steps>.bin`); continue; }
    const arm = m[1], seed = Number(m[2]), atN = Number(m[4]);
    const recipe = m[3] ? atN : (r.header ? r.header.of : 1500);
    if (r.score.arm !== arm || r.score.seed !== seed || r.score.step !== atN) {
      refused.push(`${f}: the score line (arm ${r.score.arm} s${r.score.seed} step ${r.score.step}) is not the weights' run (arm ${arm} s${seed} step ${atN})`);
      continue;
    }
    if (atN !== recipe) {
      refused.push(`${f}: arm ${arm} s${seed} stopped at step ${atN} of a ${recipe}-step recipe: not a recipe-end score`);
      continue;
    }
    const key = `${arm}|${seed}|${recipe}`;
    const run = { file: f, arm, seed, n: recipe, text: r.score.text, b: Number(r.score.text), trained: r.trained, numbers: r.header?.numbers ?? null, stepLines: r.stepLines };
    const had = ended.get(key);
    if (had && had.text !== run.text) {
      refused.push(`${f}: arm ${arm} s${seed} at ${recipe} reads ${run.text}, and ${had.file} reads ${had.text}: two scores for one key, neither counted`);
      had.conflict = true;
      continue;
    }
    if (!had) ended.set(key, run);
  }
  for (const [k, v] of [...ended]) if (v.conflict) ended.delete(k);
  return { ended, unended, refused };
}

const score = (R, arm, seed, n) => R.ended.get(`${arm}|${seed}|${n}`);

// ---- arithmetic
const decimals = (t) => t.split('.')[1].length;
// whole units of 10^-dec, exact for printed scores
const whole = (t, dec) => { const [i, f] = t.split('.'); return Number(i + f.padEnd(dec, '0')); };

export function stats(ds) {
  const n = ds.length;
  const mean = ds.reduce((s, d) => s + d, 0) / n;
  const sd = n > 1 ? Math.sqrt(ds.reduce((s, d) => s + (d - mean) * (d - mean), 0) / (n - 1)) : NaN;
  const se = sd / Math.sqrt(n);
  return { n, mean, sd, se, se2: 2 * se };
}
// -1: mean under -2 se; 0: level; +1: mean over 2 se. ws are the differences in whole units.
export function decide(ws) {
  const n = ws.length;
  if (n < 2) return null;
  const S = ws.reduce((s, w) => s + w, 0);
  const Q = n * ws.reduce((s, w) => s + w * w, 0) - S * S;
  if (S * S * (n - 1) > 4 * Q) return S > 0 ? 1 : -1;
  return 0;
}
const f = (x) => (Number.isFinite(x) ? x.toPrecision(10) : String(x));

// pairs of scores: [{seed, x, y}] on the seeds both sides have; reports the seeds one side has alone
function pairs(R, X, Y, seeds) {
  const both = [], lone = [];
  for (const s of seeds) {
    const rx = score(R, X.arm, s, X.n), ry = score(R, Y.arm, s, Y.n);
    if (rx && ry) both.push({ seed: s, rx, ry });
    else if (rx || ry) lone.push(`seed ${s}: ${rx ? `${NAME(X.arm)} at ${X.n}` : `${NAME(Y.arm)} at ${Y.n}`} only`);
  }
  return { both, lone };
}

// the paired read; returns { lines, n, answer, word, st }
export function paired(R, X, Y, seeds, words = ['is under', 'is over', 'is level with']) {
  const lines = [];
  const lab = (S) => `${NAME(S.arm)} at ${S.n}`;
  lines.push(`paired: X = ${lab(X)}, Y = ${lab(Y)}, d_s = b_Y(s) - b_X(s), seeds ${seeds.join(',')}`);
  const { both, lone } = pairs(R, X, Y, seeds);
  for (const l of lone) lines.push(`  not paired: ${l}`);
  if (both.length === 0) {
    lines.push(`  no seed has both: n = 0 of ${seeds.length} seeds`);
    return { lines, n: 0, answer: null, word: 'none' };
  }
  const dec = Math.max(...both.flatMap((p) => [decimals(p.rx.text), decimals(p.ry.text)]));
  const ds = [], ws = [];
  for (const p of both) {
    const d = p.ry.b - p.rx.b;
    ds.push(d);
    ws.push(whole(p.ry.text, dec) - whole(p.rx.text, dec));
    lines.push(`  seed ${p.seed}: b_X = ${p.rx.text}, b_Y = ${p.ry.text}, d = ${f(d)}   (${path.basename(p.rx.file)}, ${path.basename(p.ry.file)})`);
  }
  const st = stats(ds);
  lines.push(`  n = ${st.n} (${st.n} of ${seeds.length} seeds)`);
  lines.push(`  mean d = ${f(st.mean)}`);
  lines.push(`  standard deviation (n - 1) = ${f(st.sd)}`);
  lines.push(`  standard error = deviation / sqrt(${st.n}) = ${f(st.se)}`);
  lines.push(`  twice the standard error = ${f(st.se2)}`);
  const c = decide(ws);
  let word;
  if (c === null) word = 'none';
  else word = c > 0 ? words[0] : c < 0 ? words[1] : words[2];
  const answer = c === null ? `one seed: no standard error` : `${NAME(X.arm)} at ${X.n} ${word} ${NAME(Y.arm)} at ${Y.n}`;
  lines.push(`  decided in whole units of 1e-${dec}: S = ${ws.reduce((s, w) => s + w, 0)}, n = ${ws.length}`);
  lines.push(`answer: ${answer}${st.n < seeds.length ? `; n of ${seeds.length} seeds: ${st.n} of ${seeds.length} seeds` : ''}`);
  return { lines, n: st.n, answer, c, word, st };
}

export function spread(R, arm, n, seeds) {
  const lines = [`spread: ${NAME(arm)} at ${n} steps, standard deviation (n - 1) of its score over seeds ${seeds.join(',')}`];
  const bs = [];
  for (const s of seeds) {
    const r = score(R, arm, s, n);
    if (r) { bs.push(r.b); lines.push(`  seed ${s}: b = ${r.text}   (${path.basename(r.file)})`); }
  }
  if (bs.length < 2) {
    lines.push(`sigma: none (${bs.length} of ${seeds.length} seeds)`);
    return { lines, sigma: NaN, n: bs.length };
  }
  const st = stats(bs);
  lines.push(`  mean = ${f(st.mean)}`);
  lines.push(`sigma: ${f(st.sd)} (${st.n} of ${seeds.length} seeds)`);
  return { lines, sigma: st.sd, n: st.n, mean: st.mean };
}

export function lead(R, seeds) {
  const lines = ['lead: L_s(N) = b_b(s) - b_a(s)'];
  const Ns = [...new Set([...R.ended.values()].filter((r) => r.arm === 'a' || r.arm === 'b').map((r) => r.n))].sort((a, b) => a - b);
  const L = new Map();
  for (const N of Ns) {
    for (const s of [...seeds, ...(seeds.includes(1) ? [] : [1])]) {
      const ra = score(R, 'a', s, N), rb = score(R, 'b', s, N);
      if (ra && rb) {
        L.set(`${s}|${N}`, { v: rb.b - ra.b, w: [ra.text, rb.text] });
        lines.push(`  N = ${N}, seed ${s}: b_a = ${ra.text}, b_b = ${rb.text}, L = ${f(rb.b - ra.b)}`);
      }
    }
  }
  if (!Ns.length) lines.push('  no run of arm (a) or (b) has ended');
  // Delta_s = L_s(375) - L_s(1500) = (b_b375 - b_a375) - (b_b1500 - b_a1500)
  // the answer is decided in one common unit: the last printed decimal of every score the reads use
  const ds = [], ws = [];
  const used = seeds.map((s) => [L.get(`${s}|375`), L.get(`${s}|1500`)]).filter(([a, b]) => a && b);
  const dec = used.length ? Math.max(...used.flatMap(([a, b]) => [...a.w, ...b.w]).map(decimals)) : 0;
  for (const s of seeds) {
    const a = L.get(`${s}|375`), b = L.get(`${s}|1500`);
    if (a && b) {
      ds.push(a.v - b.v);
      ws.push(whole(a.w[1], dec) - whole(a.w[0], dec) - (whole(b.w[1], dec) - whole(b.w[0], dec)));
      lines.push(`  Delta_${s} = L(375) - L(1500) = ${f(a.v - b.v)}`);
    }
  }
  let answer = null, c = null;
  if (ds.length >= 2) {
    const st = stats(ds);
    c = decide(ws);
    lines.push(`  n = ${st.n} (${st.n} of ${seeds.length} seeds)`);
    lines.push(`  mean Delta = ${f(st.mean)}`);
    lines.push(`  standard deviation (n - 1) = ${f(st.sd)}`);
    lines.push(`  standard error = ${f(st.se)}`);
    lines.push(`  twice the standard error = ${f(st.se2)}`);
    lines.push(`  decided in whole units of 1e-${dec}: S = ${ws.reduce((s, w) => s + w, 0)}, n = ${ws.length}`);
    answer = c > 0 ? 'the lead narrows' : c < 0 ? 'the lead widens' : 'the lead is level';
    lines.push(`answer: ${answer}${st.n < seeds.length ? `; n of ${seeds.length} seeds: ${st.n} of ${seeds.length} seeds` : ''}`);
  } else {
    lines.push(`answer: none (${ds.length} of ${seeds.length} seeds have L at 375 and at 1500)`);
  }
  const l6 = L.get('1|6000');
  const l15 = seeds.map((s) => L.get(`${s}|1500`)).filter(Boolean).map((x) => x.v);
  if (l6) {
    const st = l15.length >= 2 ? stats(l15) : null;
    lines.push(`  6,000 steps, seed 1 (one seed): L = ${f(l6.v)}; beside the lead at 1,500 on ${l15.length} seeds: mean ${st ? f(st.mean) : 'none'}, standard deviation ${st ? f(st.sd) : 'none'}${st ? `, the 6,000-step lead minus the mean in deviations ${f((l6.v - st.mean) / st.sd)}` : ''}`);
  } else lines.push('  6,000 steps, seed 1: no run of both arms has ended');
  return { lines, answer, c, n: ds.length };
}

// ---- the reads of part 6.2
function bar(r, want, seeds) {
  // want: a function of the comparison sign c (1 under, -1 over, 0 level) -> met
  if (r.n === 0 || r.c === null || r.c === undefined) return `bar: owed (${r.n} of ${seeds.length} seeds)`;
  const met = want(r.c);
  if (r.n < seeds.length) return `bar: owed, n of ${seeds.length} seeds (${r.n} of ${seeds.length} seeds); so far ${met ? 'on the met side' : 'on the missed side'}`;
  return `bar: ${met ? 'met' : 'missed'}`;
}

export function all(R, seeds) {
  const out = [];
  const sec = (t) => out.push('', `== ${t}`);
  const arms = [...new Set([...R.ended.values()].map((r) => r.arm))].sort();
  sec('F2 on a second machine: (a) against (b) at 1,500; the bar: (a) is under (b)');
  const f2 = paired(R, { arm: 'a', n: 1500 }, { arm: 'b', n: 1500 }, seeds);
  out.push(...f2.lines, bar(f2, (c) => c > 0, seeds));
  sec('TB the turn: (a) against (e); the bar: (a) is under (e)');
  const tb = paired(R, { arm: 'a', n: 1500 }, { arm: 'e', n: 1500 }, seeds);
  out.push(...tb.lines, bar(tb, (c) => c > 0, seeds));
  sec('TB beside: (e) against (b), the sharing alone (no bar)');
  out.push(...paired(R, { arm: 'e', n: 1500 }, { arm: 'b', n: 1500 }, seeds).lines);
  sec('TA the lead over steps; the bar: the lead narrows');
  const ta = lead(R, seeds);
  out.push(...ta.lines, bar(ta, (c) => c > 0, seeds));
  sec("QQ quantity: each arm at 1,500 against itself at 375 (the bar: under), and seed 1 at 6,000 against 1,500 (under by more than twice the arm's spread)");
  for (const arm of arms) {
    const q = paired(R, { arm, n: 1500 }, { arm, n: 375 }, seeds);
    if (q.n === 0) continue;
    out.push(...q.lines, bar(q, (c) => c > 0, seeds));
  }
  for (const arm of arms) {
    const r15 = score(R, arm, 1, 1500), r6 = score(R, arm, 1, 6000);
    if (!r15 || !r6) continue;
    const sp = spread(R, arm, 1500, seeds);
    out.push(...sp.lines);
    const gap = r15.b - r6.b;
    out.push(`  ${NAME(arm)} seed 1: b(1500) = ${r15.text}, b(6000) = ${r6.text}, b(1500) - b(6000) = ${f(gap)}, twice sigma = ${f(2 * sp.sigma)}`);
    out.push(sp.n < seeds.length ? `bar: owed, n of ${seeds.length} seeds for sigma (${sp.n} of ${seeds.length} seeds)` : `bar: ${gap > 2 * sp.sigma ? 'met' : 'missed'}`);
  }
  sec('RF a read at each frame\'s close: (f) at 1,500 against (a) at 1,500; the bar: (f) is under (a)');
  const rf1 = paired(R, { arm: 'f', n: 1500 }, { arm: 'a', n: 1500 }, seeds);
  out.push(...rf1.lines, bar(rf1, (c) => c > 0, seeds));
  sec('RF at equal bytes: (f) at 500 against (a) at 1,500; the bar: (f) is level with (a) or under it');
  const rf2 = paired(R, { arm: 'f', n: 500 }, { arm: 'a', n: 1500 }, seeds);
  out.push(...rf2.lines, bar(rf2, (c) => c >= 0, seeds));
  return out;
}

// ---- line TL: the lead at 6,000 steps (REASON.md part 6.2, row "TL the lead at 6,000 steps")
const TL_ARMS = ['a', 'b', 'f'];
const TL_STEPS = [1500, 3000, 4500, 6000];
const TL_SEEDS = [1, 2, 3, 4, 5];
const TL_APART = 9;

// the 6,000-step logs of arms a, b and f, each checked; a log that breaks a rule is refused by name (an Error).
// Returns Map "arm|seed" -> { file, arm, seed, numbers, cps: Map step -> text }
// A log with no weights line or no score line has not ended (a run in training) and is passed over, unless a whole
// log of the same (arm, seed) stands beside it: two texts for one run, refused. A log whose score line is there and
// whose last line is not whole (`F2 arm … bits a character on ORIGIN-1's scoring text` and its line end) is cut, refused.
const TL_LAST = /^F2 arm \S+ s\d+ step \d+: [0-9]+\.[0-9]+ bits a character on ORIGIN-1's scoring text\r?$/;
export function tlRuns(dirs) {
  const runs = new Map(), numbers = new Map(), unended = [];
  for (const file of listLogs(dirs)) {
    const text = fs.readFileSync(file, 'utf8');
    const r = readLog(file, text);
    if (!r) continue;
    const wm = r.weights ? /arm_([A-Za-z0-9]+)\.s(\d+)\.(r?)(\d+)\.bin$/.exec(path.basename(r.weights)) : null;
    const is6000 = r.header?.of === 6000 || (wm && wm[3] === 'r' && Number(wm[4]) === 6000) || r.score?.step === 6000;
    if (!is6000) continue;
    const arm = r.header?.arm ?? r.score?.arm ?? (wm && wm[1]);
    if (!TL_ARMS.includes(arm)) continue;
    if (!(r.weights && r.score)) { // a run that has not ended: listed by runs, not read
      unended.push({ file, key: `${arm}|${r.header?.seed ?? r.score?.seed ?? (wm && Number(wm[2]))}` });
      continue;
    }
    const lastLine = text.endsWith('\n') ? text.slice(0, -1).split('\n').pop() : null;
    if (lastLine === null || !TL_LAST.test(lastLine)) throw new Error(`${file}: the last line is not whole (a log cut after its score line)`);
    if (!r.header || r.header.steps !== 6000 || r.header.of !== 6000) {
      throw new Error(`${file}: the header is not "6000 steps of 6000" (${r.header ? `${r.header.steps} steps of ${r.header.of}` : 'no header'})`);
    }
    if (!wm || wm[3] !== 'r' || Number(wm[4]) !== 6000) throw new Error(`${file}: the weights line names ${r.weights}, not arm_<tag>.s<seed>.r6000.bin`);
    if (r.score.step !== 6000) throw new Error(`${file}: the last "F2 arm" line is at step ${r.score.step}, not 6000`);
    const H = r.header, W = { arm: wm[1], seed: Number(wm[2]) }, S = r.score;
    if (H.arm !== W.arm || W.arm !== S.arm) throw new Error(`${file}: the arm differs: header ${H.arm}, weights line ${W.arm}, last line ${S.arm}`);
    if (H.seed !== W.seed || W.seed !== S.seed) throw new Error(`${file}: the seed differs: header ${H.seed}, weights line ${W.seed}, last line ${S.seed}`);
    const had = numbers.get(H.arm);
    if (had && had.n !== H.numbers) throw new Error(`${file}: arm ${H.arm} holds ${H.numbers} numbers by its header, and ${had.file} says ${had.n}`);
    if (!had) numbers.set(H.arm, { n: H.numbers, file });
    const cps = new Map();
    for (const c of r.checkpoints) {
      if (cps.has(c.step) && cps.get(c.step) !== c.text) throw new Error(`${file}: two "score at step ${c.step}" lines, ${cps.get(c.step)} and ${c.text}`);
      cps.set(c.step, c.text);
    }
    for (const st of TL_STEPS) if (!cps.has(st)) throw new Error(`${file}: no "score at step ${st}" line`);
    if (cps.get(6000) !== S.text) throw new Error(`${file}: "score at step 6000" reads ${cps.get(6000)} and the last line reads ${S.text}`);
    const key = `${H.arm}|${H.seed}`;
    const prev = runs.get(key);
    if (prev) {
      if (prev.text !== text) throw new Error(`${file}: arm ${H.arm} s${H.seed} at 6000 is also ${prev.file}, with different text`);
      continue;
    }
    runs.set(key, { file, text, arm: H.arm, seed: H.seed, numbers: H.numbers, cps });
  }
  for (const u of unended) {
    const prev = runs.get(u.key);
    if (prev) throw new Error(`${u.file}: arm ${prev.arm} s${prev.seed} at 6000 is also ${prev.file}, with different text (this copy has not ended)`);
  }
  return runs;
}

// L = b - a in whole units of the last printed decimal of the two scores, printed signed
function lead1(ta, tb) {
  const dec = Math.max(decimals(ta), decimals(tb));
  const w = whole(tb, dec) - whole(ta, dec);
  const a = String(Math.abs(w)).padStart(dec + 1, '0');
  const t = `${a.slice(0, a.length - dec)}.${a.slice(a.length - dec)}`;
  return { w, t: w > 0 ? `+${t}` : w < 0 ? `-${t}` : t };
}

// the checkpoint lines and the sign-change lines of one seed: { cp, sign }
function tlSeed(runs, s) {
  const ra = runs.get(`a|${s}`), rb = runs.get(`b|${s}`);
  const cp = [], lines = [], ls = [];
  for (const S of TL_STEPS) {
    const ta = ra.cps.get(S), tb = rb.cps.get(S), L = lead1(ta, tb);
    ls.push({ S, w: L.w });
    cp.push(`TL seed ${s} step ${S}: a ${ta} b ${tb} L ${L.t}${S < 6000 ? ' (checkpoint inside the recipe, no bar)' : ''}`);
  }
  for (const x of ls) if (x.w === 0) lines.push(`TL seed ${s}: L is 0 at step ${x.S}`);
  const nz = ls.filter((x) => x.w !== 0);
  if (nz.length === TL_STEPS.length && nz.every((x) => x.w < 0)) lines.push(`TL seed ${s}: L is under 0 from step ${TL_STEPS[0]}`);
  else if (nz.length === TL_STEPS.length && nz.every((x) => x.w > 0)) lines.push(`TL seed ${s}: L is over 0 at every checkpoint`);
  else if (nz.length && nz.every((x) => x.w > 0)) lines.push(`TL seed ${s}: L is not under 0 at any checkpoint`);
  else if (nz.length && nz.every((x) => x.w < 0)) lines.push(`TL seed ${s}: L is not over 0 at any checkpoint`);
  else {
    for (let i = 1; i < nz.length; i++) {
      const p = nz[i - 1], q = nz[i];
      if (p.w > 0 && q.w < 0) lines.push(`TL seed ${s}: the lead changes sign between steps ${p.S} and ${q.S}`);
      else if (p.w < 0 && q.w > 0) lines.push(`TL seed ${s}: the lead changes sign between steps ${p.S} and ${q.S} (from under 0 to over 0)`);
    }
  }
  return { cp, sign: lines };
}

// the read of line TL: { lines, code }; code 1 when the bar is not read (fewer than five paired seeds)
export function tl(dirs) {
  const runs = tlRuns(dirs);
  const R = collect(dirs);
  const out = [];
  const both = (s) => runs.has(`a|${s}`) && runs.has(`b|${s}`);
  const read = TL_SEEDS.filter(both).map((s) => tlSeed(runs, s));
  for (const r of read) out.push(...r.cp);
  for (const r of read) out.push(...r.sign);
  const p = paired(R, { arm: 'a', n: 6000 }, { arm: 'b', n: 6000 }, TL_SEEDS);
  out.push(...p.lines.map((l) => `  ${l}`));
  const ans = (c, X, Y) => (c === null || c === undefined ? 'none (fewer than two seeds)' : c > 0 ? `${NAME(X)} is under ${NAME(Y)}` : c < 0 ? `${NAME(X)} is over ${NAME(Y)}` : 'level');
  const ms = (r) => (r.n ? `mean d ${f(r.st.mean)} twice the standard error ${f(r.st.se2)}` : 'no seed');
  let code = 0, barWord;
  if (p.n < TL_SEEDS.length) { barWord = `NOT READ (${p.n} of ${TL_SEEDS.length} seeds)`; code = 1; }
  else barWord = p.c > 0 ? 'MET' : 'MISSED';
  out.push(`TL bar: (a) under (b) at 6,000 steps, seeds 1 to 5: ${p.n ? `mean L ${f(p.st.mean)} twice the standard error ${f(p.st.se2)}` : 'no seed'}; n ${p.n} of ${TL_SEEDS.length}; answer: ${ans(p.c, 'a', 'b')}; bar: ${barWord}`);
  out.push(`TL seed ${TL_APART} (the exploring seed, in no statistic):${both(TL_APART) ? '' : ' arms (a) and (b) not both at 6000'}`);
  if (both(TL_APART)) { const r = tlSeed(runs, TL_APART); out.push(...[...r.cp, ...r.sign].map((l) => `  ${l}`)); }
  for (const Y of ['a', 'b']) {
    const q = paired(R, { arm: 'f', n: 6000 }, { arm: Y, n: 6000 }, TL_SEEDS);
    out.push(...q.lines.map((l) => `  ${l}`));
    out.push(`TL (f) against (${Y}): ${ms(q)}; n ${q.n} of ${TL_SEEDS.length}; answer: ${ans(q.c, 'f', Y)} (the row's clause for (a) over (b); read complete at n = ${TL_SEEDS.length})`);
  }
  return { lines: out, code };
}

function runsLines(R) {
  const out = [];
  for (const r of [...R.ended.values()].sort((p, q) => (p.arm + p.seed + p.n).localeCompare(q.arm + q.seed + q.n))) {
    out.push(`ended: arm ${r.arm} s${r.seed} recipe ${r.n}: ${r.text} bits a character${r.trained ? `, ${r.trained.perStep} s a step` : ''}${r.numbers ? `, ${r.numbers} numbers` : ''} (${r.file})`);
  }
  for (const u of R.unended) out.push(`not ended: ${u}`);
  for (const u of R.refused) out.push(`not counted: ${u}`);
  return out;
}

// ---- main
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const o = parseArgs(process.argv.slice(2));
    if (!o.logs.length) throw new Error('--logs DIR is required');
    const R = collect(o.logs);
    let lines, code = 0;
    if (o.cmd === 'tl') {
      if (o.seeds !== SEEDS_DEFAULT) throw new Error('tl reads seeds 1 to 5 and seed 9 apart; it takes no --seeds');
      ({ lines, code } = tl(o.logs));
    } else if (o.cmd === 'paired') lines = paired(R, side(o.x, o.steps), side(o.y, o.steps), o.seeds).lines;
    else if (o.cmd === 'spread') lines = spread(R, o.arm, o.steps, o.seeds).lines;
    else if (o.cmd === 'lead') lines = lead(R, o.seeds).lines;
    else if (o.cmd === 'all') lines = all(R, o.seeds);
    else if (o.cmd === 'runs') lines = [];
    else throw new Error(`unknown command ${o.cmd}: paired, spread, lead, all, runs, tl`);
    console.log([...runsLines(R), ...(lines.length ? ['', ...lines] : [])].join('\n'));
    if (code) process.exit(code);
  } catch (e) {
    console.error(`f2stats: ${e.message}`);
    process.exit(2);
  }
}
