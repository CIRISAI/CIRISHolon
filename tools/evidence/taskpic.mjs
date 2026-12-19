// Pictures an agent reads at the start of work: one task (--picture-task) and one lane (--picture-lane), drawn for a
// reading at about 1,500 px on the long side. Red, amber and green mean one thing only, the strength of evidence, and
// every one of them is doubled by a letter on the mark; everything else is blue, purple, grey or black, with border
// style and shape carrying standing, the critical chain and identifications. Self-contained SVG; PNG by headless Chrome.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fitWords } from "./brief.mjs";

// strength of evidence, the only use of these three hues; data-s marks every element that uses one
export const RAG = { G: "#1b7a3a", A: "#d98c00", R: "#c0392b" };
export const RAG_TINT = { G: "#d7eedd", A: "#fbe9c6", R: "#f6d5d1" };
export const RAG_WORD = { G: "proved", A: "thin, amended or something against", R: "owed or nothing on record" };
export const INK = { black: "#111111", text: "#1d1d1d", soft: "#555555", rule: "#8a8a8a", faint: "#d4d4d4", panel: "#f4f4f6", blue: "#1f4e9c", blueFill: "#dce8f8", purple: "#5b3f8c", purpleFill: "#ece6f5", greyLeg: "#b8b8b8", greyLegFill: "#eeeeee" };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const chars = (w, font) => Math.floor(w / (font * 0.56));
const wrapText = (t, n) => { const out = []; let cur = ""; for (const w of String(t).split(" ")) { if ((cur + " " + w).trim().length > n && cur) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); } if (cur) out.push(cur); return out; };

// standing -> border: solid met, double part done, dashed planned or not started, dotted blocked
export function borderOf(standing) {
  const s = String(standing || "");
  if (/blocked/.test(s)) return { dash: "3 5", double: false, word: "blocked" };
  if (/part done/.test(s)) return { dash: "", double: true, word: "part done" };
  if (/planned|not started/.test(s)) return { dash: "10 6", double: false, word: /planned/.test(s) ? "planned, not run" : "not started" };
  if (/\bmet\b|done/.test(s)) return { dash: "", double: false, word: "met" };
  return { dash: "1 4", double: false, word: "not re-evaluated" };
}

function boxSvg(o, { x, y, w, h, id, title, standing, critical, fill = "#ffffff", font = 18, sub = 16, lines = 1 }) {
  const b = borderOf(standing);
  const sw = critical ? 4.5 : 2;
  o.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${INK.black}" stroke-width="${sw}"${b.dash ? ` stroke-dasharray="${b.dash}"` : ""}/>`);
  if (b.double) o.push(`<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="4" fill="none" stroke="${INK.black}" stroke-width="1.5"/>`);
  o.push(`<text x="${x + 12}" y="${y + font + 8}" font-size="${font}" font-weight="bold" fill="${INK.text}">${esc(id)}</text>`);
  o.push(`<text x="${x + w - 10}" y="${y + font + 8}" font-size="${sub}" text-anchor="end" fill="${INK.soft}">${esc(b.word)}</text>`);
  if (lines === 1) o.push(`<text x="${x + 12}" y="${y + font + 8 + sub + 8}" font-size="${sub}" fill="${INK.text}">${esc(fitWords(title, 6, chars(w - 24, sub)))}</text>`);
  else {
    // up to six words over two lines
    const n = chars(w - 24, sub), all = fitWords(title, 6, 2 * n).split(" ");
    let l1 = ""; while (all.length && (l1 + " " + all[0]).trim().length <= n) l1 = (l1 + " " + all.shift()).trim();
    const l2 = fitWords(all.join(" "), 6, n);
    o.push(`<text x="${x + 12}" y="${y + font + 8 + sub + 8}" font-size="${sub}" fill="${INK.text}">${esc(l1)}</text>`);
    if (l2) o.push(`<text x="${x + 12}" y="${y + font + 8 + 2 * (sub + 6) + 2}" font-size="${sub}" fill="${INK.text}">${esc(l2)}</text>`);
  }
}

function badge(o, x, y, rag, identified) {
  const s = 34;
  if (rag === "grey") o.push(`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="5" fill="${INK.greyLegFill}" stroke="${INK.greyLeg}" stroke-width="2"/><text x="${x + s / 2}" y="${y + 24}" font-size="18" font-weight="bold" text-anchor="middle" fill="${INK.soft}">–</text>`);
  else o.push(`<rect data-s="${rag}" x="${x}" y="${y}" width="${s}" height="${s}" rx="5" fill="${RAG[rag]}"/><text x="${x + s / 2}" y="${y + 24}" font-size="19" font-weight="bold" text-anchor="middle" fill="#ffffff">${rag}</text>`);
  if (identified) o.push(`<rect x="${x + s + 6}" y="${y + 7}" width="30" height="20" rx="4" fill="#ffffff" stroke="${INK.purple}" stroke-width="2"/><text x="${x + s + 21}" y="${y + 22}" font-size="16" font-weight="bold" text-anchor="middle" fill="${INK.purple}">id</text>`);
}

function keySvg(o, x, y, w, drawn, extra = []) {
  const items = [
    ["rag", "G", "G green: proved"],
    ["rag", "A", "A amber: thin, amended, or against"],
    ["rag", "R", "R red: owed, or nothing on record"],
    ["grey", null, "– grey: identified, nothing proved"],
    ["id", null, "id: an identification (named reading)"],
    ["fill", null, "blue fill: this task"],
    ["border", "", "solid border: met"], ["border", "double", "double border: part done"],
    ["border", "10 6", "dashed: planned or not started"], ["border", "3 5", "dotted border: blocked"],
    ["thick", null, "thick outline: critical chain"],
    ["line", null, "line: the right needs the left"],
    ...extra,
  ];
  const cols = 3, cw = (w - 40) / cols, rowH = 30, rows = Math.ceil(items.length / cols);
  const dl = wrapText(drawn, chars(w - 36, 16));
  const h = 56 + rows * rowH + 12 + dl.length * 22;
  o.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#ffffff" stroke="${INK.rule}" stroke-width="1.5"/>`);
  o.push(`<text x="${x + 18}" y="${y + 32}" font-size="20" font-weight="bold" fill="${INK.text}">KEY</text>`);
  items.forEach(([k, v, label], i) => {
    const cx = x + 20 + (i % cols) * cw, cy = y + 52 + Math.floor(i / cols) * rowH;
    if (k === "rag") o.push(`<rect data-s="${v}" x="${cx}" y="${cy}" width="26" height="22" rx="4" fill="${RAG[v]}"/><text x="${cx + 13}" y="${cy + 17}" font-size="16" font-weight="bold" text-anchor="middle" fill="#fff">${v}</text>`);
    else if (k === "grey") o.push(`<rect x="${cx}" y="${cy}" width="26" height="22" rx="4" fill="${INK.greyLegFill}" stroke="${INK.greyLeg}" stroke-width="2"/>`);
    else if (k === "id") o.push(`<rect x="${cx}" y="${cy + 1}" width="28" height="20" rx="4" fill="#fff" stroke="${INK.purple}" stroke-width="2"/><text x="${cx + 14}" y="${cy + 16}" font-size="16" font-weight="bold" text-anchor="middle" fill="${INK.purple}">id</text>`);
    else if (k === "border") { o.push(`<rect x="${cx}" y="${cy}" width="40" height="22" rx="4" fill="#fff" stroke="${INK.black}" stroke-width="2"${v && v !== "double" ? ` stroke-dasharray="${v}"` : ""}/>`); if (v === "double") o.push(`<rect x="${cx + 4}" y="${cy + 4}" width="32" height="14" rx="3" fill="none" stroke="${INK.black}" stroke-width="1.3"/>`); }
    else if (k === "thick") o.push(`<rect x="${cx}" y="${cy}" width="40" height="22" rx="4" fill="#fff" stroke="${INK.black}" stroke-width="4.5"/>`);
    else if (k === "fill") o.push(`<rect x="${cx}" y="${cy}" width="40" height="22" rx="4" fill="${INK.blueFill}" stroke="${INK.blue}" stroke-width="2"/>`);
    else if (k === "line") o.push(`<line x1="${cx}" y1="${cy + 11}" x2="${cx + 40}" y2="${cy + 11}" stroke="${INK.soft}" stroke-width="2.5"/>`);
    else if (k === "purple") o.push(`<line x1="${cx}" y1="${cy + 11}" x2="${cx + 40}" y2="${cy + 11}" stroke="${INK.purple}" stroke-width="2.5" stroke-dasharray="7 4"/>`);
    o.push(`<text x="${cx + 52}" y="${cy + 17}" font-size="16" fill="${INK.text}">${esc(label)}</text>`);
  });
  dl.forEach((l, i) => o.push(`<text x="${x + 18}" y="${y + 56 + rows * rowH + 18 + i * 22}" font-size="16" fill="${INK.soft}">${esc(l)}</text>`));
  return h;
}

export function taskPicture(B, { drawn = "" } = {}) {
  const W = 1500, o = [], body = [];
  const head = 96;
  // left: stands on
  let ly = head + 50;
  body.push(`<text x="20" y="${head + 30}" font-size="20" font-weight="bold" fill="${INK.text}">WHAT ${esc(B.task)} STANDS ON</text>`);
  const leftBoxes = [];
  const dl = B.standsOn.direct.slice(0, 6);
  if (!dl.length) body.push(`<text x="20" y="${ly + 22}" font-size="17" fill="${INK.soft}">nothing: it can start now</text>`), ly += 40;
  for (const b of dl) { boxSvg(body, { x: 20, y: ly, w: 380, h: 66, ...b }); leftBoxes.push(ly + 33); ly += 78; }
  if (B.standsOn.direct.length > 6) { body.push(`<text x="20" y="${ly + 18}" font-size="16" fill="${INK.soft}">+${B.standsOn.direct.length - 6} more it requires</text>`); ly += 30; }
  if (B.standsOn.further.length) {
    body.push(`<text x="20" y="${ly + 22}" font-size="17" font-weight="bold" fill="${INK.soft}">one step further back</text>`); ly += 34;
    for (const b of B.standsOn.further.slice(0, 4)) { boxSvg(body, { x: 40, y: ly, w: 360, h: 62, font: 17, ...b }); ly += 72; }
    if (B.standsOn.further.length > 4) { body.push(`<text x="40" y="${ly + 18}" font-size="16" fill="${INK.soft}">+${B.standsOn.further.length - 4} more: ${esc(B.standsOn.further.slice(4).map((b) => b.id).join(", "))}</text>`); ly += 30; }
  }
  // centre: the task and its legs
  const cx = 440, cw = 640;
  let cy = head + 50;
  body.push(`<text x="${cx}" y="${head + 30}" font-size="20" font-weight="bold" fill="${INK.text}">THE TASK AND THE CLAIMS TIED TO IT</text>`);
  const bd = borderOf(B.standing);
  body.push(`<rect x="${cx}" y="${cy}" width="${cw}" height="118" rx="8" fill="${INK.blueFill}" stroke="${INK.black}" stroke-width="${B.critical ? 5 : 2.5}"${bd.dash ? ` stroke-dasharray="${bd.dash}"` : ""}/>`);
  if (bd.double) body.push(`<rect x="${cx + 6}" y="${cy + 6}" width="${cw - 12}" height="106" rx="6" fill="none" stroke="${INK.black}" stroke-width="1.5"/>`);
  body.push(`<text x="${cx + 16}" y="${cy + 38}" font-size="30" font-weight="bold" fill="${INK.blue}">${esc(B.task)}</text>`);
  body.push(`<text x="${cx + cw - 16}" y="${cy + 36}" font-size="17" text-anchor="end" fill="${INK.text}">${esc(`${bd.word}${B.critical ? " · critical chain" : ""} · layer ${B.layer}`)}</text>`);
  body.push(`<text x="${cx + 16}" y="${cy + 72}" font-size="19" fill="${INK.text}">${esc(fitWords(B.title, 10, chars(cw - 32, 19)))}</text>`);
  body.push(`<text x="${cx + 16}" y="${cy + 102}" font-size="16" fill="${INK.soft}">${esc(`${B.counts.statements} statements tied · ${B.legs.length} claims (legs)`)}</text>`);
  const taskMidY = cy + 59;
  cy += 136;
  const shown = B.legs.slice(0, 7);
  if (!shown.length) { body.push(`<text x="${cx}" y="${cy + 24}" font-size="17" fill="${INK.soft}">no steelman claim is tied to this task</text>`); cy += 40; }
  for (const l of shown) {
    badge(body, cx, cy, l.rag, l.identified);
    const tx = cx + (l.identified ? 84 : 46);
    body.push(`<text x="${tx}" y="${cy + 17}" font-size="17" fill="${INK.text}">${esc(fitWords(l.label, 8, chars(cx + cw - tx, 17)))}</text>`);
    body.push(`<text x="${tx}" y="${cy + 38}" font-size="16" fill="${INK.soft}">${esc(fitWords(l.carrier ? `carried by ${l.carrier}` : "nothing on record carries it", 12, chars(cx + cw - tx, 16)))}</text>`);
    cy += 52;
  }
  if (B.legs.length > shown.length) {
    const rest = B.legs.slice(shown.length), c = { G: 0, A: 0, R: 0, grey: 0 }; for (const l of rest) c[l.rag]++;
    body.push(`<text x="${cx}" y="${cy + 20}" font-size="16" fill="${INK.soft}">${esc(`+${rest.length} more claims: ${c.G} G, ${c.A} A, ${c.R} R, ${c.grey} grey (--task ${B.task} --brief)`)}</text>`); cy += 34;
  }
  // right: what waits on it
  const rx = 1110; let ry = head + 50;
  body.push(`<text x="${rx}" y="${head + 30}" font-size="20" font-weight="bold" fill="${INK.text}">WHAT WAITS ON IT</text>`);
  const rightBoxes = [];
  for (const b of B.dependents.slice(0, 6)) { boxSvg(body, { x: rx, y: ry, w: 370, h: 66, ...b }); rightBoxes.push(ry + 33); ry += 78; }
  if (!B.dependents.length) { body.push(`<text x="${rx}" y="${ry + 22}" font-size="17" fill="${INK.soft}">nothing waits on it</text>`); ry += 40; }
  if (B.dependents.length > 6) { body.push(`<text x="${rx}" y="${ry + 18}" font-size="16" fill="${INK.soft}">+${B.dependents.length - 6} more: ${esc(B.dependents.slice(6).map((b) => b.id).join(", "))}</text>`); ry += 30; }
  body.push(`<text x="${rx}" y="${ry + 26}" font-size="18" font-weight="bold" fill="${INK.text}">${B.behind} task${B.behind === 1 ? "" : "s"} behind it in all</text>`); ry += 44;
  // requires lines
  for (const y of leftBoxes) o.push(`<path d="M400,${y} C420,${y} 420,${taskMidY} ${cx},${taskMidY}" fill="none" stroke="${INK.soft}" stroke-width="2.5"/>`);
  for (const y of rightBoxes) o.push(`<path d="M${cx + cw},${taskMidY} C${cx + cw + 15},${taskMidY} ${rx - 15},${y} ${rx},${y}" fill="none" stroke="${INK.soft}" stroke-width="2.5"/>`);
  o.push(...body);
  // on record
  let y = Math.max(ly, cy, ry) + 24;
  o.push(`<rect x="12" y="${y}" width="${W - 24}" height="2" fill="${INK.faint}"/>`); y += 34;
  o.push(`<text x="20" y="${y}" font-size="20" font-weight="bold" fill="${INK.text}">ALREADY ON RECORD THAT BEARS ON ${esc(B.task)}  (strongest first; ${B.onRecord.length} in all)</text>`); y += 12;
  const recs = B.onRecord.slice(0, 8);
  if (!recs.length) { o.push(`<text x="20" y="${y + 26}" font-size="17" fill="${INK.soft}">nothing tied yet: ask for --task ${esc(B.task)} after the plan's records land</text>`); y += 40; }
  else { y += 8; o.push(`<text x="20" y="${y + 18}" font-size="16" font-weight="bold" fill="${INK.soft}">what it says</text><text x="760" y="${y + 18}" font-size="16" font-weight="bold" fill="${INK.soft}">kind</text><text x="980" y="${y + 18}" font-size="16" font-weight="bold" fill="${INK.soft}">where</text>`); y += 26; }
  recs.forEach((r, i) => {
    if (i % 2 === 0) o.push(`<rect x="14" y="${y + 2}" width="${W - 28}" height="28" fill="${INK.panel}"/>`);
    o.push(`<text x="20" y="${y + 22}" font-size="17" fill="${INK.text}">${esc(fitWords(r.label, 9, chars(720, 17)))}</text>`);
    o.push(`<text x="760" y="${y + 22}" font-size="16" fill="${INK.text}">${esc(fitWords(`${r.kind}${r.kind === "theorem" ? (r.checked ? ", checked" : ", tree lacks it") : r.rules ? `, ${r.rules}` : ""}`, 8, chars(210, 16)))}</text>`);
    o.push(`<text x="980" y="${y + 22}" font-size="16" fill="${INK.soft}">${esc(fitWords(r.where, 1, chars(500, 16)))}</text>`);
    y += 30;
  });
  if (B.onRecord.length > 8) { o.push(`<text x="20" y="${y + 22}" font-size="16" fill="${INK.soft}">+${B.onRecord.length - 8} more, with the commands to request each: --task ${esc(B.task)} --brief</text>`); y += 30; }
  // against and lessons, side by side
  y += 20;
  o.push(`<text x="20" y="${y + 20}" font-size="20" font-weight="bold" fill="${INK.text}">AGAINST</text><text x="780" y="${y + 20}" font-size="20" font-weight="bold" fill="${INK.text}">LESSONS (misfits to guard against)</text>`);
  let ay = y + 30, sy = y + 30;
  const ag = B.against.slice(0, 3);
  if (!ag.length) { o.push(`<text x="20" y="${ay + 22}" font-size="17" fill="${INK.soft}">nothing on record</text>`); ay += 30; }
  for (const a of ag) { o.push(`<text x="20" y="${ay + 22}" font-size="16" fill="${INK.text}">${esc(fitWords(a, 14, chars(740, 16)))}</text>`); ay += 28; }
  if (B.against.length > 3) { o.push(`<text x="20" y="${ay + 22}" font-size="16" fill="${INK.soft}">+${B.against.length - 3} more (--task ${esc(B.task)} --brief)</text>`); ay += 28; }
  for (const l of B.lessons.slice(0, 4)) { o.push(`<text x="780" y="${sy + 22}" font-size="16" fill="${INK.text}">${esc(`${l.id}${l.from.includes("always") ? " (always)" : ` (${l.from.join(", ")})`}`)}</text>`); sy += 28; }
  if (B.lessons.length > 4) { o.push(`<text x="780" y="${sy + 22}" font-size="16" fill="${INK.soft}">+${B.lessons.length - 4} more (--task ${esc(B.task)} --brief)</text>`); sy += 28; }
  y = Math.max(ay, sy) + 24;
  const kh = keySvg(o, 12, y, W - 24, drawn); y += kh + 12;
  const H = Math.ceil(y);
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Helvetica, Arial, sans-serif">`, `<rect width="${W}" height="${H}" fill="#ffffff"/>`,
    `<text x="20" y="40" font-size="28" font-weight="bold" fill="${INK.text}">${esc(`${B.task}: ${fitWords(B.title, 10, 70)}`)}</text>`,
    `<text x="20" y="72" font-size="17" fill="${INK.soft}">${esc(`What is proven relative to this task, and what to request. Red, amber and green mean strength of evidence only.`)}</text>`, ...o, `</svg>`];
  return { svg: out.join("\n"), width: W, height: H };
}

// one lane of the plan: its tasks by layer, titled boxes, the edges inside the lane, outside requirements named
export function lanePicture(v, laneName, laneMap, { drawn = "" } = {}) {
  const names = v.lanes.map((l) => l.name);
  const li = names.findIndex((n) => n.toLowerCase().startsWith(laneName.toLowerCase()));
  if (li < 0) return { missing: `no lane "${laneName}"; lanes: ${names.join("; ")}` };
  const tasks = v.all.filter((t) => laneMap.get(t.id) === li);
  const byId = new Map(v.all.map((t) => [t.id, t]));
  const layers = [...new Set(tasks.map((t) => t.layer))].sort((a, b) => a - b);
  const W = 1500, colW = (W - 40) / Math.max(1, layers.length), bw = Math.min(330, colW - 24), bh = 116, gap = 26;
  const cols = layers.map((L) => tasks.filter((t) => t.layer === L));
  const H0 = 150 + Math.max(...cols.map((c) => c.length)) * (bh + gap);
  const pos = new Map(); cols.forEach((c, i) => c.forEach((t, j) => pos.set(t.id, { x: 20 + i * colW + (colW - bw) / 2, y: 150 + j * (bh + gap) })));
  const crit = new Set(v.critical.map((c) => c.id));
  const o = [];
  layers.forEach((L, i) => o.push(`<text x="${20 + i * colW + colW / 2}" y="132" font-size="17" text-anchor="middle" fill="${INK.soft}">layer ${L}</text>`));
  for (const t of tasks) for (const r of t.requires) if (pos.has(r)) { const a = pos.get(r), b = pos.get(t.id); o.push(`<path d="M${a.x + bw},${a.y + bh / 2} C${a.x + bw + 20},${a.y + bh / 2} ${b.x - 20},${b.y + bh / 2} ${b.x},${b.y + bh / 2}" fill="none" stroke="${INK.soft}" stroke-width="2.5"/>`); }
  for (const t of tasks) {
    const p = pos.get(t.id);
    boxSvg(o, { x: p.x, y: p.y, w: bw, h: bh, id: t.id, title: t.title, standing: t.standing.words, critical: crit.has(t.id), font: 19, sub: 16, lines: 2 });
    const outside = t.requires.filter((r) => !pos.has(r));
    if (outside.length) o.push(`<text x="${p.x + 12}" y="${p.y + bh - 12}" font-size="16" fill="${INK.purple}">${esc(fitWords(`needs ${outside.join(", ")}`, 8, chars(bw - 24, 16)))}</text>`);
  }
  let y = H0 + 10;
  const kh = keySvg(o, 12, y, W - 24, drawn, [["purple", null, "purple text: a requirement in another lane"]]);
  const H = Math.ceil(y + kh + 12);
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Helvetica, Arial, sans-serif">`, `<rect width="${W}" height="${H}" fill="#ffffff"/>`,
    `<text x="20" y="42" font-size="28" font-weight="bold" fill="${INK.text}">${esc(`Lane: ${names[li]} (${tasks.length} tasks on the route to ${v.target})`)}</text>`,
    `<text x="20" y="74" font-size="17" fill="${INK.soft}">${esc(`One of ${names.length} lanes; the whole plan has ${v.all.length} tasks and parts on ${v.layers} layers, too many to read at 1,500 px in one picture.`)}</text>`, ...o, `</svg>`];
  return { svg: out.join("\n"), width: W, height: H };
}

// a PNG of an SVG by headless Chrome (config picture.chrome or $CHROME); returns the path or null
export function renderPng(svgFile, pngFile, width, height, chrome) {
  const bin = chrome || process.env.CHROME;
  if (!bin || !fs.existsSync(bin)) return { png: null, why: "no Chrome: set picture.chrome in config.json or CHROME" };
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), "evidence-chrome-"));
  try {
    execFileSync(bin, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${prof}`, `--screenshot=${path.resolve(pngFile)}`, `--window-size=${width},${height}`, `file://${path.resolve(svgFile)}`], { stdio: "ignore", timeout: 60000 });
  } catch { /* Chrome exits non-zero on some builds after writing */ }
  fs.rmSync(prof, { recursive: true, force: true });
  return fs.existsSync(pngFile) ? { png: path.resolve(pngFile) } : { png: null, why: "Chrome wrote nothing" };
}
