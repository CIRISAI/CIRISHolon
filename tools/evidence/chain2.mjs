// The short chain's page, as the page groups it (proved with no input; identified; read; ruled), set beside the legs
// of the graph that cite each link's theorems. Read from the tree given; nothing is judged.
import fs from "node:fs";
import path from "node:path";

const uniq = (a) => [...new Set(a)];
const tick = (s) => uniq([...String(s).matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((x) => /^[A-Za-z_][\w.']*$/.test(x) && /[a-z]/.test(x)));

export function parsePage2(text) {
  const lines = text.split("\n");
  const sec = (re) => { const i = lines.findIndex((l) => re.test(l)); if (i < 0) return []; const j = lines.slice(i + 1).findIndex((l) => /^## /.test(l)); return lines.slice(i + 1, j < 0 ? undefined : i + 1 + j); };
  const proved = [];
  let cur = null;
  for (const l of sec(/^## 1\./)) {
    const m = /^(\d+)\.\s+(.*)/.exec(l);
    if (m) { cur = { n: Number(m[1]), text: m[2], group: "proved" }; proved.push(cur); }
    else if (cur && /^\s+\S/.test(l)) cur.text += " " + l.trim();
    else if (/^\*\*Taken out/.test(l)) cur = null;
  }
  for (const p of proved) { p.theorems = tick(p.text); p.text = p.text.replace(/\s*\*\*proved\*\*\s*$/, ""); }
  const identified = [];
  for (const l of sec(/^## 2\./)) {
    const c = l.split("|").map((x) => x.trim());
    if (c.length < 6 || /^-+$/.test(c[1]) || c[1] === "field") continue;
    identified.push({ field: c[1].replace(/`/g, ""), reading: c[2], test: c[3], gantt: c[4], tasks: uniq((c[4].match(/\b[A-Z]\d+[a-z]?\b/g) || []).filter((x) => !/^M\d/.test(x))), group: "identified" });
  }
  const readT = sec(/^## 3\./).join("\n");
  const read = readT ? [{ text: (/\*\*([^*]+)\*\*/.exec(readT) || [])[1] || "the read", theorems: tick(readT).filter((x) => /^[A-Z]\w*\./.test(x)), group: "read" }] : [];
  const ruled = sec(/^## 4\./).filter((l) => /^- \*\*/.test(l)).map((l) => ({ text: (/^- \*\*([^*]+)\*\*/.exec(l) || [])[1], theorems: tick(l), group: "ruled" }));
  return { proved, identified, read, ruled };
}

export function loadPage2(tree, cfg = {}) {
  const page = path.join(tree, cfg.page || "conformance/unify/END_TO_END_SHORT_2.md");
  const lean = path.join(tree, cfg.lean || "lean/CIRISHolon/ShortChain2.lean");
  if (!fs.existsSync(page)) return null;
  return { page: path.relative(tree, page), lean: fs.existsSync(lean) ? path.relative(tree, lean) : null, ...parsePage2(fs.readFileSync(page, "utf8")) };
}

// an identification row for a leg: the field's words (is/are/the dropped) are the claim id's last segment's words;
// else the row's tasks meet the leg's and every word of the claim's segment is in the field; else the one row sharing a
// long word
const words = (s) => String(s).replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase().split(/[_\W]+/).filter((w) => w && !["is", "are", "the", "a", "of"].includes(w));
export function identificationOf(page, leg) {
  if (!page) return null;
  const seg = words(leg.claim.split(".").pop());
  const eq = page.identified.find((r) => { const f = words(r.field); return f.length === seg.length && f.every((w, i) => w === seg[i]); });
  if (eq) return eq;
  const sub = page.identified.find((r) => r.tasks.some((t) => leg.tasks.includes(t)) && seg.length && seg.every((w) => words(r.field).includes(w)));
  if (sub) return sub;
  // else the one row that shares a long word (six letters or more) with the claim's segment
  const long = seg.filter((w) => w.length >= 6);
  const hits = page.identified.filter((r) => words(r.field).some((w) => long.includes(w)));
  return hits.length === 1 ? hits[0] : null;
}

// a theorem name on the page matches a leg's theorem when the full name is equal or one ends with the other's ".name"
const sameThm = (a, b) => a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`) || a.split(".").pop() === b.split(".").pop() && (a.includes(".") !== b.includes(".") || a.split(".")[0] === b.split(".")[0]);

export function compareChain(page, W) {
  const links = [...page.proved, ...page.read, ...page.ruled].map((l) => ({ ...l, legs: W.legs.filter((g) => (g.theorems || []).some((t) => l.theorems.some((x) => sameThm(t, x)))).map((g) => ({ claim: g.claim, colour: g.colour, identified: g.identified })) }));
  const ids = page.identified.map((r) => ({ ...r, legs: W.legs.filter((g) => (g.identified || g.colour === "grey") && identificationOf(page, g) === r).map((g) => ({ claim: g.claim, colour: g.colour, identified: g.identified })) }));
  const cited = new Set(links.flatMap((l) => l.legs.map((g) => g.claim)));
  const greenNoLink = W.legs.filter((g) => /green/.test(g.colour) && !cited.has(g.claim)).map((g) => ({ claim: g.claim, colour: g.colour, theorems: g.theorems }));
  return { page: page.page, lean: page.lean, links, identified: ids, noLeg: links.filter((l) => !l.legs.length).map((l) => `${l.group} ${l.n || ""} ${l.text.slice(0, 60)}`.replace(/\s+/g, " ")), greenNoLink };
}

export function renderChain2(R) {
  const L = [];
  L.push(`SHORT CHAIN 2 as ${R.page} groups it${R.lean ? `, beside ${R.lean}` : ""}; per link, the graph's legs that cite its theorems.`);
  const leg = (g) => `${g.claim.replace(/^steelman\./, "")} ${g.colour}${g.identified ? " [id]" : ""}`;
  for (const grp of ["proved", "read", "ruled"]) {
    const ls = R.links.filter((l) => l.group === grp);
    if (!ls.length) continue;
    L.push("", `${grp.toUpperCase()}${grp === "proved" ? ", WITH NO INPUT" : ""} (${ls.length})`);
    for (const l of ls) L.push(`  ${l.n ? `${l.n}. ` : ""}${l.text.slice(0, 70)}${l.text.length > 70 ? "…" : ""} | ${l.theorems.slice(0, 3).join(", ")}${l.theorems.length > 3 ? " …" : ""} | legs: ${l.legs.length ? l.legs.map(leg).join("; ") : "none"}`);
  }
  L.push("", `IDENTIFIED (${R.identified.length}): field | what would test it | GANTT | legs`);
  for (const r of R.identified) L.push(`  ${r.field} | ${r.test.slice(0, 60)} | ${r.gantt} | ${r.legs.length ? r.legs.map(leg).join("; ") : "no leg matched"}`);
  L.push("", `Links with no leg (${R.noLeg.length}): ${R.noLeg.join("; ") || "none"}`);
  L.push(`Green legs with no link (${R.greenNoLink.length}): ${R.greenNoLink.map((g) => `${g.claim.replace(/^steelman\./, "")} (${(g.theorems || []).slice(0, 2).join(", ")})`).join("; ") || "none"}`);
  return L;
}
