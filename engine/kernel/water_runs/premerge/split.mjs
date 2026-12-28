// The gate script cut into the kernel's own blocks and the rest: node split.mjs TREE OUT
import { readFileSync, writeFileSync, readdirSync, renameSync, mkdirSync } from "node:fs";
const [tree, out] = process.argv.slice(2), L = readFileSync(`${tree}/engine/ci-gates.sh`, "utf8").split("\n");
const i0 = L.findIndex((l) => l.startsWith("no(){")), head = L.slice(0, i0 + 1);
const start = /^# (S\d\w*|The sheet in counts)( and S\d\w*|, S\d\w*)* ?.*\(20\d\d-\d\d-\d\d/, rest = [], blocks = [];
for (let i = i0 + 1; i < L.length;) {
  const m = start.exec(L[i]);
  if (m && L[i - 1].trim() === "") { let j = i; while (j < L.length && L[j].trim()) j++; blocks.push([m[1].replace(/[^A-Za-z0-9]/g, "").toLowerCase(), L.slice(i, j)]); i = j; } else rest.push(L[i++]);
}
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (f.endsWith(".sh")) renameSync(`${out}/${f}`, `${out}/${f}.old`);
const names = [];
for (const [n, b] of blocks) { let k = n, c = 2; while (names.includes(k)) k = `${n}_${c++}`; names.push(k); writeFileSync(`${out}/${k}.sh`, [...head, "", ...b, "", "exit $fail", ""].join("\n")); }
writeFileSync(`${out}/rest.sh`, [...head, ...rest].join("\n"));
const count = (ls, re) => ls.reduce((t, l) => t + (l.match(re) ?? []).length, 0);
console.log(`${names.length} blocks: ${names.join(" ")}`);
console.log(`gates in blocks ${blocks.reduce((t, [, b]) => t + count(b, /&& ok "/g), 0)}, in the rest ${count(rest, /ok "/g)}`);
