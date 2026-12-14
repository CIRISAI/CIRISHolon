// strip.mjs: print a WAT fragment with every ;; line comment and every (; ;) block comment removed,
// trailing whitespace trimmed and blank lines dropped. Strings are kept whole: a ";;" inside "..." is text.
// usage: node strip.mjs <file.wat>
import { readFileSync } from "node:fs";

const src = readFileSync(process.argv[2], "utf8");
let out = "";
let i = 0;
let inStr = false;
let block = 0;
while (i < src.length) {
  const c = src[i];
  const n = src[i + 1];
  if (block > 0) {
    if (c === "(" && n === ";") { block++; i += 2; continue; }
    if (c === ";" && n === ")") { block--; i += 2; continue; }
    if (c === "\n") out += "\n";
    i++;
    continue;
  }
  if (inStr) {
    out += c;
    if (c === "\\") { out += n; i += 2; continue; }
    if (c === '"') inStr = false;
    i++;
    continue;
  }
  if (c === '"') { inStr = true; out += c; i++; continue; }
  if (c === ";" && n === ";") { while (i < src.length && src[i] !== "\n") i++; continue; }
  if (c === "(" && n === ";") { block = 1; i += 2; continue; }
  out += c;
  i++;
}
const lines = out.split("\n").map((l) => l.replace(/\s+$/, "")).filter((l) => l.length > 0);
process.stdout.write(lines.join("\n") + "\n");
