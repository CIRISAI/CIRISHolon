// KH's second instrument: the two bars of REASON.md part 6.3, row KH, formed again from the printed per-window bits
// alone (no Rust, no table, no tables file). Each per-window file is one number a line, 400 lines, in the windows'
// order (engine/kernel/reason/KH_SHEET.md section 1). For a cell's bits S_i and its table's T_i: d_i = T_i - S_i;
// m = (sum of d_i in i ascending) / n; v = (sum of (d_i - m)^2 in i ascending) / (n - 1); se = sqrt(v) / sqrt(n);
// ratio = m / se; met when m > 0 and the ratio is over 3 (KH_SHEET.md section 5). Binary64 throughout, one operation at
// a time, as src/kh.rs `bar` forms it.
//
//   node kh_bar2.mjs bar [DIR]             the two bar lines from DIR/win (default /home/user/runs/kh), as "KH bar2:"
//   node kh_bar2.mjs pair TABLE CELL       one paired difference: mean, se, ratio, met
//   node kh_bar2.mjs selftest              the bar's arithmetic on hand values (plants_kh_bar2.sh plants faults in it)
import { readFileSync } from "node:fs";
import { join } from "node:path";

export function readWin(path) {
  const v = readFileSync(path, "utf8").split("\n").filter((l) => l.trim() !== "").map((l) => {
    const x = Number(l.trim());
    if (!Number.isFinite(x)) throw new Error(`${path}: ${l}`);
    return x;
  });
  return v;
}

export function bar(table, sum) {
  if (table.length !== sum.length || table.length < 2) throw new Error("two files of one length, at least 2");
  const n = table.length;
  const d = table.map((t, i) => t - sum[i]);
  let s = 0;
  for (const x of d) s += x;
  const m = s / n;
  let q = 0;
  for (const x of d) q += (x - m) * (x - m);
  const v = q / (n - 1);
  const se = Math.sqrt(v) / Math.sqrt(n);
  const r = m / se;
  return { m, se, r, met: m > 0 && r > 3 };
}

function avg(v) {
  let s = 0;
  for (const x of v) s += x;
  return s / v.length;
}

function selftest() {
  const eq = (a, b, what) => {
    if (a !== b) throw new Error(`${what}: ${a} against ${b}`);
  };
  // table less sum 0.5, 1.5, 2.5, 3.5: mean 2, sample variance 5/3, se sqrt(5/3) / 2
  let b = bar([1.5, 2.5, 3.5, 4.5], [1, 1, 1, 1]);
  eq(b.m, 2, "mean");
  eq(b.se, Math.sqrt(5 / 3) / 2, "se");
  eq(b.r, 2 / (Math.sqrt(5 / 3) / 2), "ratio");
  eq(b.met, true, "met");
  // differences 2 and 4: mean 3, se 1, ratio exactly 3, not over 3
  b = bar([2, 4], [0, 0]);
  eq(b.m, 3, "mean");
  eq(b.se, 1, "se");
  eq(b.r, 3, "ratio");
  eq(b.met, false, "a ratio of exactly 3 is not over 3");
  // a negative mean is never met
  eq(bar([0, 0, 0], [1, 1.1, 1.2]).met, false, "negative mean");
  console.log("selftest: green");
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === "selftest") {
  selftest();
} else if (cmd === "pair") {
  const [t, c] = rest;
  const b = bar(readWin(t), readWin(c));
  console.log(`pair ${c} against ${t}: mean ${b.m.toFixed(6)} se ${b.se.toFixed(6)} ratio ${b.r.toFixed(4)} bar (ratio over 3): ${b.met ? "MET" : "MISSED"}`);
} else if (cmd === "bar") {
  const w = join(rest[0] ?? "/home/user/runs/kh", "win");
  const kt = [["kn_c5", "k32_r32_kn_c5_kt.s9.1500"], ["kn_c5", "k32_whole_kn_c5_kt.s9.1500"], ["kn_c3", "k32_r32_kn_c3_kt.s9.1500"], ["kn_c3", "k32_whole_kn_c3_kt.s9.1500"]];
  let best = null;
  let any = false;
  for (const [tab, cell] of kt) {
    const tb = readWin(join(w, `${tab}.txt`));
    const sb = readWin(join(w, `${cell}.txt`));
    const b = bar(tb, sb);
    any ||= b.met;
    const s = `${cell}: sum ${avg(sb).toFixed(10)}; ${tab} alone ${avg(tb).toFixed(10)}; paired difference ${b.m.toFixed(4)} +- ${b.se.toFixed(4)}; ratio ${b.r.toFixed(2)}`;
    console.log(`# ${s}`);
    if (best === null || b.r > best.r) best = { r: b.r, s };
  }
  console.log(`KH bar2: on KT's tables: ${best.s}; bar (ratio over 3 at one of four cells): ${any ? "MET" : "MISSED"}`);
  const tb = readWin(join(w, "kr_c8.txt"));
  const sb = readWin(join(w, "k32_whole_kr_c8_train80.s9.1500.txt"));
  const b = bar(tb, sb);
  console.log(`KH bar2: on the frontier's table: sum ${avg(sb).toFixed(10)}; KR's cell alone ${avg(tb).toFixed(10)}; paired difference ${b.m.toFixed(4)} +- ${b.se.toFixed(4)}; ratio ${b.r.toFixed(2)}; bar (ratio over 3): ${b.met ? "MET" : "MISSED"}`);
} else {
  console.error("usage: node kh_bar2.mjs bar [DIR] | pair TABLE CELL | selftest");
  process.exit(2);
}
