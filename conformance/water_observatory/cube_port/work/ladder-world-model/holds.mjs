import { readFileSync } from "node:fs";
const src = readFileSync(process.argv[2], "utf8");
const at = src.indexOf("pub static SCENES");
const body = src.slice(at, src.indexOf("pub const TOLD"));
const re = /StoryScene\s*\{\s*n:\s*(\d+),\s*name:\s*"([^"]*)",\s*built:\s*(true|false),\s*sentences:\s*&\[([\s\S]*?)\],\s*chips:/g;
let m; const rows = [];
while ((m = re.exec(body))) {
  const sentences = [...m[4].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) => x[1]);
  const words = sentences.reduce((a, s) => a + s.split(/\s+/).filter(Boolean).length, 0);
  const longest = Math.max(...sentences.map((s) => s.split(/\s+/).filter(Boolean).length));
  rows.push({ n: +m[1], name: m[2], built: m[3], sentences: sentences.length, words, hold: Math.max(6, 3 + 0.25 * words), longest });
}
for (const r of rows) console.log([r.n, r.name, r.built, r.sentences, r.words, r.hold.toFixed(2), r.longest].join("\t"));
console.log("scenes parsed", rows.length);
