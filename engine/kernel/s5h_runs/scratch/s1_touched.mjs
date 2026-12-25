// s1_touched.mjs -- scratch read 1: what a stack that leaves the window holds when it is not its generated form.
// For a look of f frames at a focus, then away, one frame and a far placement, the bank's records are read:
// how many stacks, each one's count against the record's column, its momentum, its kinetic energy.
import { fresh, begin, look, frames, away, frame, place, bankRecords, genColumns, genColumnRows, sums, tempOf, colOf, KB } from './lib.mjs';

const e3 = (x) => x.toExponential(3);
const hist = {}, rowsOut = [];
let stacks = 0, differ = 0, maxAbs = 0, maxP = 0, maxK = 0, minK = Infinity, maxN = 0, minN = 99;
const runs = [];
for (const f of [8, 24, 48, 96, 192]) {
  for (const [a, b] of [[0, 0], [1, 0], [2, 1], [1, 2]]) {
    for (const [u, v] of [[512, 512], [128, 896]]) {
      const s = begin(fresh(), [4n + BigInt(a), 4n + BigInt(b), 0n]);
      const G = genColumns(s);
      look(s, u, v); frames(s, f); away(s); frame(s);
      place(s, [4n + BigInt(a) + 9000n, 4n + BigInt(b), 0n]);
      const bank = bankRecords(s);
      let dn = 0, moved = 0;
      for (const rec of bank) {
        const c = colOf(rec.X, rec.Y), g = G.count[c], t = sums(rec.rows);
        const dlt = rec.n - g;
        hist[dlt] = (hist[dlt] ?? 0) + 1; stacks++; if (dlt !== 0) { differ++; moved += Math.abs(dlt); }
        dn += dlt; maxAbs = Math.max(maxAbs, Math.abs(dlt));
        maxP = Math.max(maxP, Math.abs(t.P[0]), Math.abs(t.P[1]), Math.abs(t.P[2])); maxK = Math.max(maxK, t.K); minK = Math.min(minK, t.K);
        maxN = Math.max(maxN, rec.n); minN = Math.min(minN, rec.n);
      }
      runs.push({ f, a, b, u, v, banked: bank.length, differ: bank.filter((r) => r.n !== G.count[colOf(r.X, r.Y)]).length, net: dn, moved });
    }
  }
}
console.log('look frames, focus residue, look offset: stacks banked, of them with a count that is not the record\'s, net count, sum |n - g|');
const by = {};
for (const r of runs) { (by[r.f] ??= []).push(r); }
for (const f of Object.keys(by)) {
  const L = by[f];
  const mean = (k) => (L.reduce((x, r) => x + r[k], 0) / L.length).toFixed(2);
  console.log(`  ${String(f).padStart(3)} frames (${L.length} runs): banked ${mean('banked')} (min ${Math.min(...L.map((r) => r.banked))}, max ${Math.max(...L.map((r) => r.banked))}); count differs in ${mean('differ')} (max ${Math.max(...L.map((r) => r.differ))}); net ${L.map((r) => r.net).join(' ')}`);
}
console.log(`all ${stacks} banked stacks: n - g histogram ${JSON.stringify(hist)}; ${differ} differ (${(100 * differ / stacks).toFixed(1)} %), largest |n - g| ${maxAbs}; n from ${minN} to ${maxN}`);
console.log(`largest |P| component ${e3(maxP)} amu A/ps; K from ${minK.toFixed(3)} to ${maxK.toFixed(3)} kJ/mol`);

// the record's own columns
{
  const s = begin(fresh());
  const G = genColumns(s);
  const counts = {}, Ts = [], Ks = [], Ps = [];
  for (let c = 0; c < 81; c++) {
    const rows = genColumnRows(s, c), t = sums(rows);
    counts[G.count[c]] = (counts[G.count[c]] ?? 0) + 1;
    Ts.push(tempOf(t.K, t.n)); Ks.push(t.K); Ps.push(Math.max(...t.P.map(Math.abs)));
  }
  const lone = []; let nl = 0, ne = 0;
  for (let q = 0; q < 1296; q++) { const g = s.d.getInt32(0x1F86000 + 320 * q + 296, true); if (g < 0) nl++; else ne++; }
  console.log(`the record: column counts ${JSON.stringify(counts)}; lone molecules ${nl}, in elements ${ne}`);
  console.log(`the record: a column's temperature from ${Math.min(...Ts).toFixed(1)} to ${Math.max(...Ts).toFixed(1)} K (mean ${(Ts.reduce((a, b) => a + b, 0) / 81).toFixed(2)}); K from ${Math.min(...Ks).toFixed(3)} to ${Math.max(...Ks).toFixed(3)} kJ/mol; largest |P| ${e3(Math.max(...Ps))}`);
  console.log(`half k_B T a degree at 300 K: ${(0.5 * KB * 300).toFixed(5)} kJ/mol; a 16-molecule stack at 300 K holds ${(16 * 6 * 0.5 * KB * 300).toFixed(3)} kJ/mol`);
}
process.exit(0);
