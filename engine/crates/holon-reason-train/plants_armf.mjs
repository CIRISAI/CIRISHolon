// The planted faults of arm (f) (REASON R23). Each is an edit of the crate's text that matches exactly once.
//   node plants_armf.mjs --list                  the plants' names, one a line
//   node plants_armf.mjs --apply NAME DIR        applies the plant NAME to the copy of the crate at DIR
//   node plants_armf.mjs --check DIR             checks that every edit matches exactly once in DIR
// plants_armf.sh runs the tests on each plant, the slot taken once for each.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const P = [
  // the start: the symbol before turned by the turns of the wrong symbol
  ["start-turn-swapped", "src/beat.rs",
    "                        let gs = (i / G + 3 - turns[rr - b]) % 3;\n                        v += wte",
    "                        let gs = (i / G + 3 - turns[b]) % 3;\n                        v += wte"],
  // the start's reverse pass: the turn forward instead of its inverse
  ["start-reverse-not-inverse", "src/beat.rs",
    "                    let gs = (i / G + 3 - turns[rr - b]) % 3;\n                    g0[0]",
    "                    let gs = (i / G + turns[rr - b]) % 3;\n                    g0[0]"],
  // the start holds a later symbol: u[R p + 1] in place of u[R p - 1]
  ["start-reads-later", "src/beat.rs",
    "                        v += wte[win[rr * p - b] as usize * D + gs * G + i % G];",
    "                        v += wte[win[(rr * p + b).min(n - 1)] as usize * D + gs * G + i % G];"],
  // the row added before the read that predicts it
  ["add-before-read", "src/beat.rs",
    "                    let j = rr * p + r + 1;\n                    if j >= n {\n                        continue;\n                    }\n                    let row = &wte[win[j] as usize * D..(win[j] as usize + 1) * D];",
    "                    let j = rr * p + r + 2;\n                    if j >= n {\n                        continue;\n                    }\n                    let row = &wte[win[j] as usize * D..(win[j] as usize + 1) * D];"],
  // the added row's gradient dropped
  ["added-row-no-gradient", "src/beat.rs",
    "                            g[0][o + i] += dx[p * D + i];",
    "                            g[0][o + i] += 0.0 * dx[p * D + i];"],
  // the read-out's gradient scaled by the wrong count
  ["readout-gradient-count", "src/beat.rs",
    "                        dl[p * V + v] = self.rprob[r][p * V + v] / kept as f32;",
    "                        dl[p * V + v] = self.rprob[r][p * V + v] / (kept + 1) as f32;"],
  // the loss a mean over n, not over the n - 1 predictions
  ["loss-count", "src/beat.rs",
    "        nats / kept as f64\n",
    "        nats / n as f64\n"],
  // the scoring window cut short: 42 positions for 129 bytes
  ["positions-floor", "src/beat.rs",
    "        let real = kept.div_ceil(rr);\n        assert!(real <= T",
    "        let real = (kept / rr).max(1);\n        assert!(real <= T"],
  // the write of each read's own step skipped
  ["read-write-skipped", "src/beat.rs",
    "            self.write_fwd(k, t);\n            if k != self.shape.reads[r] {",
    "            if k != self.shape.reads[r] {\n                self.write_fwd(k, t);"],
  // (f)'s table moved: reads after writes 3, 9, 14
  ["table-moved", "src/beat.rs",
    "reads: if arm == Arm::Frame { vec![4, 9, 14] } else { vec![14] },",
    "reads: if arm == Arm::Frame { vec![3, 9, 14] } else { vec![14] },"],
  // (f) without the sharing: fifteen weight sets
  ["frame-not-shared", "src/beat.rs",
    "        let shared = matches!(arm, Arm::Beat | Arm::BeatRamp | Arm::Shared | Arm::Frame);",
    "        let shared = matches!(arm, Arm::Beat | Arm::BeatRamp | Arm::Shared);"],
  // the training window drawn from its own range, not (a)'s
  ["window-own-range", "src/train.rs",
    "    let mut a = rng.below((len - 4 * (T + 1)) as u64) as usize / align * align;",
    "    let mut a = rng.below((len - n) as u64) as usize / align * align;"],
  // --align not applied
  ["align-dropped", "src/train.rs",
    "    let mut a = rng.below((len - 4 * (T + 1)) as u64) as usize / align * align;",
    "    let mut a = rng.below((len - 4 * (T + 1)) as u64) as usize;"],
  // the move back from the text's end off the multiple
  ["moved-off-multiple", "src/train.rs",
    "        a = (len - n) / align * align;",
    "        a = len - n;"],
  // --align 0 taken
  ["align-zero-taken", "src/run.rs",
    "                0 => return Err(\"--align 0: the least is 1\".into()),",
    "                0 => 1,"],
  // the training window of (f) one position short
  ["window-len", "src/beat.rs",
    "            self.shape.reads.len() * T + 1\n",
    "            self.shape.reads.len() * T - 2\n"],
];

const [mode, a1, a2] = process.argv.slice(2);
const count = (s, x) => s.split(x).length - 1;
if (mode === "--list") {
  for (const p of P) console.log(p[0]);
} else if (mode === "--apply") {
  const p = P.find((q) => q[0] === a1);
  if (!p) { console.error(`no plant ${a1}`); process.exit(2); }
  const f = join(a2, p[1]);
  const s = readFileSync(f, "utf8");
  if (count(s, p[2]) !== 1) { console.error(`${a1}: matches ${count(s, p[2])} times in ${p[1]}`); process.exit(2); }
  writeFileSync(f, s.replace(p[2], p[3]));
} else if (mode === "--check") {
  let bad = 0;
  for (const p of P) {
    const c = count(readFileSync(join(a1, p[1]), "utf8"), p[2]);
    if (c !== 1) { console.log(`${p[0]}: matches ${c} times`); bad++; }
  }
  console.log(`${P.length - bad} of ${P.length} edits match exactly once`);
  process.exit(bad ? 1 : 0);
} else {
  console.error("usage: node plants_armf.mjs --list | --apply NAME DIR | --check DIR");
  process.exit(2);
}
