// KH's second instrument: the two bars of REASON.md part 6.3, row KH, formed again from the printed per-window bits
// alone (no Rust, no table, no tables file). Each per-window file is one number a line, 400 lines, in the windows'
// order (engine/kernel/reason/KH_SHEET.md section 1). For a cell's bits S_i and its table's T_i: d_i = T_i - S_i;
// m = (sum of d_i in i ascending) / n; v = (sum of (d_i - m)^2 in i ascending) / (n - 1); se = sqrt(v) / sqrt(n);
// ratio = m / se; met when m > 0 and the ratio is over 3 (KH_SHEET.md section 5). Binary64 throughout, one operation at
// a time, as src/kh.rs `bar` forms it.
//
//   node kh_bar2.mjs bar [DIR]             the two bar lines from DIR/win (default /home/user/runs/kh), as "KH bar2:"
//   node kh_bar2.mjs pair TABLE CELL       one paired difference: mean, se, ratio, met
//   node kh_bar2.mjs nobar [DIR]           the lines with no bar that pair KR's own per-window files (KR's format: the
//                                          window's start, a tab, the value) with the sum's: KR's table alone within
//                                          12,804,360 bytes less the sum (k = 32 and 48), and within the sum's bytes
//                                          (5,515,640) when job ag-kh-eqbytes has written its file
//   node kh_bar2.mjs selftest              the bar's arithmetic and the KR-format pairing on hand values
//                                          (plants_kh_bar2.sh plants faults in it)
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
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

// A per-window file in KR's format: one window a line, its start, a tab, its value. Refused unless every line has
// exactly two fields, an integer start and a finite value.
export function readKrWin(text, what) {
  const st = [];
  const v = [];
  text.split("\n").filter((l) => l !== "").forEach((l, i) => {
    const f = l.split("\t");
    if (f.length !== 2) throw new Error(`${what} line ${i + 1}: ${f.length} fields`);
    const s = Number(f[0]);
    const x = Number(f[1]);
    if (!Number.isInteger(s) || !Number.isFinite(x)) throw new Error(`${what} line ${i + 1}: ${l}`);
    st.push(s);
    v.push(x);
  });
  return { st, v };
}

// Two lists of window starts are the same windows in the same order, else refused.
export function sameStarts(a, b, what) {
  if (a.length !== b.length) throw new Error(`${what}: ${a.length} windows against ${b.length}`);
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) throw new Error(`${what}: window ${i} starts at ${a[i]} against ${b[i]}`);
  }
}

// KR's table alone (a KR-format file) less the sum, window by window, on the reference starts (the windows' order of
// the sum's per-window file): the table's bits first, as every line of KH forms it.
export function pairKr(krText, refStarts, sum, what) {
  const k = readKrWin(krText, what);
  sameStarts(k.st, refStarts, what);
  return { ...bar(k.v, sum), table: avg(k.v) };
}

function sha256(b) {
  return createHash("sha256").update(b).digest("hex");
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
  // KR's format: start, tab, value
  const k = readKrWin("5\t1.5\n9\t2.25\n", "hand");
  eq(k.st.join(","), "5,9", "KR format starts");
  eq(k.v.join(","), "1.5,2.25", "KR format values");
  let refused = false;
  try {
    sameStarts([5, 9], [5, 10], "hand");
  } catch {
    refused = true;
  }
  eq(refused, true, "other windows refused");
  // the table's bits 2 and 4, the sum's 0 and 0: table less sum 2 and 4, mean 3, se 1, ratio 3
  const p = pairKr("5\t2\n9\t4\n", [5, 9], [0, 0], "hand");
  eq(p.m, 3, "KR pairing mean");
  eq(p.se, 1, "KR pairing se");
  eq(p.table, 3, "KR pairing table mean");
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
} else if (cmd === "nobar") {
  const dir = rest[0] ?? "/home/user/runs/kh";
  const w = join(dir, "win");
  // the windows' order: KR's pinned per-window file within 4,400,248 bytes, whose values are KH's table alone (test 8)
  const KR = "/home/user/runs/kr/win";
  const files = [
    [`${KR}/kr_wholefile_c8_b4400248.txt`, "132ca4bf81565b7168032bbc446a2af61a7d4d12e9827cec81d64105eec54661"],
    [`${KR}/kr_wholefile_c8_b12804360.txt`, "9c9b44456d32a840862632aa72a9031759a5a1844248133849234baebffd6835"],
  ];
  const texts = files.map(([f, want]) => {
    const b = readFileSync(f);
    const got = sha256(b);
    if (got !== want) throw new Error(`${f}: sha256 ${got}, recorded ${want}`);
    console.log(`# ${f} sha256 ${got}`);
    return b.toString("utf8");
  });
  const ref = readKrWin(texts[0], files[0][0]).st;
  if (ref.length !== 400) throw new Error(`${files[0][0]}: ${ref.length} windows`);
  const eqf = join(dir, "eqbytes", "win", "kr_wholefile_c8_b5515640.txt");
  for (const cell of ["k32_whole_kr_c8_train80.s9.1500", "k48_whole_kr_c8_train80.s9.1500"]) {
    const sb = readWin(join(w, `${cell}.txt`));
    const p = pairKr(texts[1], ref, sb, files[1][0]);
    console.log(`KH nobar: KR's table alone within 12,804,360 bytes less the sum: ${cell}: sum ${avg(sb).toFixed(10)}; KR's table alone within 12,804,360 bytes ${p.table.toFixed(10)}; paired difference ${p.m.toFixed(4)} +- ${p.se.toFixed(4)}; ratio ${p.r.toFixed(2)}`);
    if (existsSync(eqf)) {
      const e = readFileSync(eqf);
      const q = pairKr(e.toString("utf8"), ref, sb, eqf);
      console.log(`KH nobar: KR's table alone within the sum's bytes (5,515,640) less the sum: ${cell}: sum ${avg(sb).toFixed(10)}; KR's table alone within 5,515,640 bytes ${q.table.toFixed(10)} (${eqf}, sha256 ${sha256(e)}); paired difference ${q.m.toFixed(4)} +- ${q.se.toFixed(4)}; ratio ${q.r.toFixed(2)}`);
    }
  }
  if (!existsSync(eqf)) console.log(`KH nobar: KR's table alone within the sum's bytes (5,515,640): queued as job ag-kh-eqbytes (kr read --c 8 --budget 5515640); its per-window file ${eqf} is not written; not formed`);
} else {
  console.error("usage: node kh_bar2.mjs bar [DIR] | pair TABLE CELL | nobar [DIR] | selftest");
  process.exit(2);
}
