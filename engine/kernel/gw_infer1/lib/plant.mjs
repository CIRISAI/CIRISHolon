// lib/plant.mjs: every plant is a change to a copy (stake section 8; README 2.7, 9.0). Node only.
// A copy lies under <root>/plants/<plant>/ with its record plant.json naming the gate and the plant, which the guard
// reads (README 12, "Open", condition 4); no committed file is changed.

import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, normalize, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { repo, run, S } from './paths.mjs';

// The instrument directory this file belongs to: engine/kernel/gw_infer1/ in the worktree.
const INSTRUMENT = join(dirname(fileURLToPath(import.meta.url)), '..');

const sha = (b) => createHash('sha256').update(b).digest('hex');

// The gate a plant label belongs to: the first P<n> in it (P7b, P9-worded, P10c, 'P9 K-S_C', G7's count_P7) belongs to
// G<n> (stake section 8 numbers each plant by its gate). A label with no P<n> names no gate and is refused.
function gateOf(plant) {
  const m = /P(\d+)/.exec(plant);
  if (!m) throw new Error(`plant: label ${plant} names no gate (P<n>...)`);
  return `G${Number(m[1])}`;
}

function plantDir(plant, session, root) {
  if (typeof plant !== 'string' || plant === '' || plant.includes('/') || plant.includes('..')) {
    throw new Error(`plant: label ${JSON.stringify(plant)} is not a directory name`);
  }
  const base = root == null ? run(session) : normalize(root);
  if (!isAbsolute(base)) throw new Error('plant: root is not an absolute path');
  return join(base, 'plants', plant);
}

// plant.json: {plant, gate, session, files: [{file, sha256}], edits: [{file, find, replace}], flips: [{file, byte, bit}]};
// a later call on the same plant directory adds to it.
function updateRecord(dir, plant, session, add) {
  const f = join(dir, 'plant.json');
  const r = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8'))
    : { plant, gate: gateOf(plant), session: session ?? null, files: [], edits: [], flips: [] };
  for (const k of ['files', 'edits', 'flips']) if (add[k]) r[k].push(...add[k]);
  writeFileSync(f, JSON.stringify(r, null, 1) + '\n');
}

function listTree(dir, prefix = '') {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    const r = prefix ? `${prefix}/${name}` : name;
    if (statSync(p).isDirectory()) out.push(...listTree(p, r));
    else out.push(r);
  }
  return out;
}

function count(text, find) {
  let n = 0;
  for (let i = text.indexOf(find); i !== -1; i = text.indexOf(find, i + 1)) n++;
  return n;
}

// copy({plant, session, files: [str] | 'tree', edits: [{file, find, replace}], root?}) -> Promise<absolute copy root>.
// `files` are relative to engine/kernel/gw_infer1/; each lands at the same relative path under the copy root. Every
// edit is applied to the copy of its file; a `find` that matches no place or more than one throws (README 9.0: the
// caller exits 2), and then no file of the copy is changed by any edit of the call.
export async function copy({ plant, session, files, edits = [], root }) {
  const dir = plantDir(plant, session, root);
  gateOf(plant);
  const list = files === 'tree' ? listTree(INSTRUMENT) : files;
  if (!Array.isArray(list) || list.length === 0) throw new Error('plant: files must be a list or "tree"');
  for (const f of list) {
    if (typeof f !== 'string' || isAbsolute(f) || normalize(f).startsWith('..')) throw new Error(`plant: file ${f} is not relative`);
    if (!existsSync(join(INSTRUMENT, f))) throw new Error(`plant: no file ${f} in the instrument`);
  }
  // Every edit is checked on the source text before anything is written.
  const texts = new Map();
  for (const e of edits) {
    if (!list.includes(e.file)) throw new Error(`plant: edit of ${e.file}, which is not copied`);
    if (typeof e.find !== 'string' || e.find === '' || typeof e.replace !== 'string') throw new Error(`plant: edit of ${e.file}: find and replace`);
    const t = texts.get(e.file) ?? readFileSync(join(INSTRUMENT, e.file), 'utf8');
    const n = count(t, e.find);
    if (n !== 1) throw new Error(`plant: edit of ${e.file}: find matches ${n === 0 ? 'no place' : `${n} places`}`);
    texts.set(e.file, t.replace(e.find, () => e.replace));
  }
  const written = [];
  for (const f of list) {
    const dst = join(dir, f);
    mkdirSync(dirname(dst), { recursive: true });
    if (texts.has(f)) writeFileSync(dst, texts.get(f));
    else copyFileSync(join(INSTRUMENT, f), dst);
    written.push({ file: f, sha256: sha(readFileSync(dst)) });
  }
  updateRecord(dir, plant, session, { files: written, edits: edits.map(({ file, find, replace }) => ({ file, find, replace })) });
  return dir + sep;
}

// copyFile({plant, session, src, name, root?}) -> Promise<path of the copy>: a data file such as a core. `src` is
// absolute, `$S/...`, or repository-relative.
export async function copyFile({ plant, session, src, name, root }) {
  const dir = plantDir(plant, session, root);
  gateOf(plant);
  if (typeof name !== 'string' || name === '' || name !== basename(name) || name === 'plant.json') {
    throw new Error(`plant: copy name ${name}`);
  }
  const from = src.startsWith('$S/') ? join(S(), src.slice(3)) : isAbsolute(src) ? src : join(repo(), src);
  mkdirSync(dir, { recursive: true });
  const dst = join(dir, name);
  copyFileSync(from, dst);
  updateRecord(dir, plant, session, { files: [{ file: name, sha256: sha(readFileSync(dst)) }] });
  return dst;
}

// flipBit(path, byte, bit): bit `bit` (0 = least significant) of byte `byte` of a plant copy flipped in place. Only a
// file inside a plant directory (a `plants/<plant>/` with its plant.json) is changed: a committed file or a staked
// input is never flipped.
export async function flipBit(path, byte, bit) {
  if (!Number.isInteger(byte) || byte < 0 || !Number.isInteger(bit) || bit < 0 || bit > 7) throw new Error('plant: byte or bit');
  const p = normalize(path);
  const parts = p.split(sep);
  const i = parts.lastIndexOf('plants');
  if (i < 0 || i + 2 >= parts.length) throw new Error('plant: flipBit only on a file under plants/<plant>/');
  const dir = parts.slice(0, i + 2).join(sep);
  if (!existsSync(join(dir, 'plant.json'))) throw new Error('plant: flipBit on a directory with no plant.json');
  const b = readFileSync(p);
  if (byte >= b.length) throw new Error(`plant: byte ${byte} past the file's ${b.length} bytes`);
  b[byte] ^= 1 << bit;
  writeFileSync(p, b);
  const rec = JSON.parse(readFileSync(join(dir, 'plant.json'), 'utf8'));
  updateRecord(dir, rec.plant, rec.session, { flips: [{ file: relative(dir, p), byte, bit, sha256: sha(b) }] });
}
