// The planted faults of the water cube page's check (docs/water-cube/smoke.mjs).
//   node t_smoke_plants.mjs
// It copies the page, the sheet and the engine's sources into a fresh folder of the system's temporary
// directory, runs the check there clean, then plants one fault at a time and reads that the check fails on the
// line the fault belongs to. Exit code 1 when a fault passes the check or fails it on another line.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../../../../', import.meta.url));
const ENG = 'conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine';
const FILES = ['docs/water-cube/index.html', 'docs/water-cube/cube-draw.js', 'docs/water-cube/cube-engine.js', 'docs/water-cube/walk-engine.js',
  'docs/water-cube/sheet5.bin', 'docs/water-cube/smoke.mjs', 'engine/kernel/sheet5.bin', `${ENG}/page/build_engine.mjs`, `${ENG}/page/walk_worker_tail.js`,
  `${ENG}/flow3.mjs`, `${ENG}/cube_ctl.mjs`, `${ENG}/cube_fields.mjs`, `${ENG}/k5/phases_model.mjs`];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cube-smoke-'));
const fresh = () => { for (const f of FILES) { const to = path.join(tmp, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), to); } };
const run = () => { const r = spawnSync(process.execPath, [path.join(tmp, 'docs/water-cube/smoke.mjs')], { encoding: 'utf8' }); return { code: r.status, fails: r.stdout.split('\n').filter((l) => l.startsWith('FAIL')) }; };
const edit = (f, from, to) => { const p = path.join(tmp, f), s = fs.readFileSync(p, 'utf8'); if (!s.includes(from)) throw new Error(`the plant's text is not in ${f}: ${from}`); fs.writeFileSync(p, s.replace(from, to)); };
const rebuild = () => { const r = spawnSync(process.execPath, [path.join(tmp, ENG, 'page/build_engine.mjs'), path.join(tmp, 'docs/water-cube/walk-engine.js')], { encoding: 'utf8' }); if (r.status !== 0) throw new Error('the planted engine did not build: ' + r.stderr); };
let bad = 0;
const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };

fresh(); { const r = run(); line(r.code === 0 && r.fails.length === 0, 'clean copy: the check passes'); }

const PLANTS = [
  ['an element the script asks for is taken out of the page', /every element the page's script asks for/,
    () => edit('docs/water-cube/index.html', 'id="faces-rows"', 'id="faces-rows-gone"')],
  ['one byte of the page\'s sheet is changed', /sheet5\.bin is engine\/kernel\/sheet5\.bin/,
    () => { const p = path.join(tmp, 'docs/water-cube/sheet5.bin'), b = fs.readFileSync(p); b[b.length >> 1] ^= 1; fs.writeFileSync(p, b); }],
  ['the engine\'s source is changed and the page\'s engine is not rebuilt', /walk-engine\.js is what its sources build/,
    () => edit(`${ENG}/cube_ctl.mjs`, 'const RHEAT = 2.0e10', 'const RHEAT = 2.5e10')],
  // the old rule in the new engine: with no face held, every cell is still pulled to the set temperature
  ['with no face held the engine cools every cell wherever it is (the old bath)', /no face held, set to 213 K/,
    () => { edit(`${ENG}/cube_ctl.mjs`, "if (c.faces === 'bath') {", "if (c.faces === 'bath' || c.faces === 'none') {"); rebuild(); }],
  // the held top face is taken for the floor
  ['the held top face acts at the floor', /the water at the top face is colder/,
    () => { edit(`${ENG}/cube_ctl.mjs`, 'top: [0, 0, 0, 0, 0, 1]', 'top: [0, 0, 0, 0, 1, 0]'); rebuild(); }],
];
for (const [name, want, plant] of PLANTS) {
  fresh(); plant(); const r = run();
  const hit = r.fails.some((l) => want.test(l));
  line(r.code === 1 && hit, `${name}: the check fails on its line (${r.fails.length} line(s) failed` + (r.fails.length ? `: ${r.fails.map((l) => l.slice(6, 66)).join(' | ')}` : '') + ')');
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(bad ? `${bad} plant(s) not caught as meant` : 'every planted fault is caught on its own line');
process.exit(bad ? 1 : 0);
