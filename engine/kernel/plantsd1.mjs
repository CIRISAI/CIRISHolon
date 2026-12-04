// The tier D1 plants (SPEC_D1 section 12, PD1..PD35, plus PD10b). The edits and the red/green columns are in plantsd1.edits.mjs. Each plant is made to a copy of
// src/ (build/plantd1_<id>/) as one or two whitespace-tolerant exact-string edits, each of which must match exactly once and keep the parenthesis balance of
// its file; the kernel is rebuilt with build.sh; gated1.mjs is run against it with the arguments of the plant's `run` and `scripts` (the leaves that name
// it); the plant is CAUGHT iff gated1 exits non-zero AND every leaf in its `red` list printed FAIL AND every leaf in its `green` list printed no FAIL.
// The unplanted control copy runs first (the whole gate with DD10 and the cheap scripts) and must have no red leaf.
// usage: node plantsd1.mjs [PD1,PD7,...]   (no argument: every plant)   exit 0 iff every plant run was caught and none is unfilled
// Plants that edit the Rust (PD30, PD31, PD32) or the DB1 harness (PD35) need `cargo run --release --example pind1` on the edited Rust or the browser/wasm
// harness: this runner pre-checks that each Rust anchor occurs exactly once in its file, then reports the plant OWED with the exact procedure.
import fs from 'node:fs'; import { dirname, join, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { A, T } from './plantsd1.edits.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
const count = (s, anchor) => (s.match(ws(anchor)) || []).length;
const balance = (s) => { let b = 0; for (const ch of s) { if (ch === '(') b++; else if (ch === ')') b--; } return b; };
// apply every edit of a plant to the copy; returns null on success or a message
function apply(dir, edits) {
  const done = new Map();
  for (const e of edits) {
    const p = join(dir, e.file); const s = done.get(p) ?? fs.readFileSync(p, 'utf8');
    const k = count(s, e.anchor); if (k !== 1) return `edit matched ${k} times in ${e.file} (need exactly 1): ${e.anchor.slice(0, 70)}`;
    done.set(p, s.replace(ws(e.anchor), () => e.repl));
  }
  for (const [p, s] of done) {
    const orig = fs.readFileSync(p, 'utf8');
    if (balance(s) !== balance(orig)) return `parenthesis balance of ${p.split('/').pop()} changed (${balance(orig)} -> ${balance(s)}): the edit is malformed`;
    fs.writeFileSync(p, s);
  }
  return null;
}
function copySrc(dir) {
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src'))) fs.copyFileSync(join(here, 'src', f), join(dir, f));
}
function buildRun(dir, tag, gateArgs, timeoutMs) {
  const wasm = join(dir, `${tag}.wasm`);
  try { execFileSync(join(here, 'build.sh'), [dir, wasm], { stdio: 'pipe' }); }
  catch (e) { return { status: 99, out: `BUILD FAILED: ${(e.stderr || e.message).toString().slice(0, 600)}`, built: false }; }
  const r = spawnSync('node', [join(here, 'gated1.mjs'), '--wasm', wasm, ...gateArgs], { encoding: 'utf8', timeout: timeoutMs, maxBuffer: 1 << 26 });
  const timedOut = r.status === null;
  return { status: timedOut ? 124 : r.status, out: (r.stdout || '') + (r.stderr || '') + (timedOut ? `\nTIMEOUT after ${timeoutMs / 1000} s (a non-terminating build counts as caught)\n` : ''), built: true, timedOut };
}
const parse = (out) => { const red = new Set(), seen = new Set(); for (const l of out.split('\n')) { const m = l.match(/^(DD\d+b?|DB\d) (ok|FAIL)\b/); if (m) { seen.add(m[1]); if (m[2] === 'FAIL') red.add(m[1]); } } return { red, seen }; };

// ---- pre-check: every anchor matches exactly once in its file BEFORE anything is built -----------------------------------------------
{
  let bad = 0, n = 0;
  for (const [name, a] of Object.entries(A)) {
    if (!T[name]) { console.log(`${name}: no row in T`); bad++; continue; }
    if (a.rust) {
      if (!a.edit) continue;
      const p = resolve(here, a.edit.file);
      if (!fs.existsSync(p)) { console.log(`${name}: Rust file ${a.edit.file} not found`); bad++; continue; }
      const k = count(fs.readFileSync(p, 'utf8'), a.edit.anchor);
      if (k !== 1) { console.log(`${name}: RUST ANCHOR MATCHES ${k} TIMES in ${a.edit.file} (need exactly 1): ${a.edit.anchor}`); bad++; }
      continue;
    }
    for (const e of a.edits) {
      n++;
      const p = join(here, 'src', e.file);
      const k = count(fs.readFileSync(p, 'utf8'), e.anchor);
      if (k !== 1) { console.log(`${name}: ANCHOR MATCHES ${k} TIMES in src/${e.file} (need exactly 1): ${e.anchor.slice(0, 80)}`); bad++; }
    }
  }
  if (bad) { console.log(`${bad} anchors do not match exactly once; nothing was built`); process.exit(1); }
  console.log(`anchors: ${n} fragment anchors each match exactly once (and ${Object.values(A).filter((a) => a.rust && a.edit).length} Rust anchors)`);
}
// ---- the control -------------------------------------------------------------------------------------------------------------------------
{
  const dir = join(here, 'build', 'plantd1_control'); copySrc(dir);
  const c = buildRun(dir, 'plantd1_control', ['--run', 'DD10,DD1,DD2,DD2b,DD7x,DD8,SCRIPTS', '--scripts', 'cold,dt,owed,caps,weights,poke'], 3600000);
  const { red } = parse(c.out);
  if (!c.built || red.size) { console.log(`CONTROL RED: the unplanted copy has red leaves (${[...red].join(',') || c.out.slice(0, 300)}); plants not run\n` + c.out); process.exit(1); }
  console.log('control GREEN (the unplanted copy has no red leaf on DD10, DD1, DD2, DD2b, DD7x, DD8 and the scripts cold, dt, owed, caps, weights)');
}
const only = process.argv[2] ? process.argv[2].split(',') : null;
let caught = 0, run = 0, owedN = 0;
for (const name of Object.keys(A)) {
  if (only && !only.includes(name)) continue;
  const a = A[name], t = T[name];
  if (a.owed) { owedN++; console.log(`${name} OWED (${a.desc}): needs ${a.owed}`); continue; }
  if (a.rust || a.db) {
    owedN++;
    const proc = a.db ? 'the browser/wasm harness of DB1 with a screen tile mark added to the Rust side: the digest of pass 0 must change (DB1 red), proving the exclusion is by screen'
      : `copy the Rust tree, apply in ${a.edit.file}: \`${a.edit.anchor}\` -> \`${a.edit.repl}\`; cargo run --release --example pind1 into a scratch pins file; node gated1.mjs --pins <scratch>; wanted red ${t.red.join(',') || 'none (recorded)'}${t.green.length ? ', green ' + t.green.join(',') : ''}${t.maybeInert ? '; report inert if no value differs on the machine' : ''}`;
    console.log(`${name} OWED (${a.desc}): needs ${proc}`);
    continue;
  }
  const dir = join(here, 'build', `plantd1_${name}`); copySrc(dir);
  const m = apply(dir, a.edits);
  if (m) { console.log(`${name}: ${m}`); process.exit(1); }
  run++;
  const gateArgs = ['--run', t.run, ...(t.scripts ? ['--scripts', t.scripts] : [])];
  const r = buildRun(dir, `plantd1_${name}`, gateArgs, 1800000);
  if (!r.built) { console.log(`${name} BUILD FAILED (a plant must compile): ${r.out}`); continue; }
  const { red: got } = parse(r.out);
  const missRed = t.red.filter((g) => !got.has(g)), badGreen = t.green.filter((g) => got.has(g));
  const ok = r.status !== 0 && got.size > 0 && missRed.length === 0 && badGreen.length === 0;
  if (ok) caught++;
  console.log(`${name} ${ok ? 'caught' : 'NOT CAUGHT'} (${a.desc}; red wanted ${t.red.join(',')}${missRed.length ? ' MISSING ' + missRed.join(',') : ''}; green wanted ${t.green.join(',') || 'none named'}${badGreen.length ? ' BUT RED ' + badGreen.join(',') : ''}; actually red: ${[...got].join(', ') || 'none'}${r.timedOut ? '; TIMED OUT' : ''})`);
}
console.log(`D1 plants: ${caught}/${run} caught, ${owedN} owed (Rust or DB1 harness)`);
process.exit(caught === run ? 0 : 1);
