// R51: the test of kl_bar.mjs (its planted faults are in engine/crates/holon-reason-train/plants_kl.sh).
//
// usage: node engine/kernel/reason/kl_bar.test.mjs     (exit 0 when every case holds)
//
// Made-up lines whose answers are worked here by hand, in numbers exact in binary: se_T = 0.375 and se_A = 0.5 give
// E = sqrt(0.140625 + 0.25) = 0.625 exactly. A script with T = 1 and A = 3 is under the arm by D = 2, ratio 3.2
// (counts); T = 1 and A = 2.875 gives D = 1.875, ratio exactly 3 (does not count: "more than"); T = 1 and A = 0.5
// gives D = -0.5, ratio -0.8 (does not count). The tool is run as a command on files, as it is used.

import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const TOOL = join(dirname(fileURLToPath(import.meta.url)), 'kl_bar.mjs');
const SCRIPTS = ['English', 'Greek', 'Russian', 'Hebrew', 'Arabic', 'Hindi', 'Chinese'];
const dir = mkdtempSync(join(tmpdir(), 'kl_bar_test_'));
let fails = 0;

function check(name, ok, detail) {
  console.log(`${ok ? 'ok' : 'FAILED'}: ${name}${ok ? '' : `\n${detail}`}`);
  if (!ok) fails += 1;
}

// kinds: 'under' (A = 3), 'three' (A = 2.875), 'over' (A = 0.5); chars and windows per script
function files(kinds, { armChars = {}, armWindows = {} } = {}) {
  const t = [], a = [];
  SCRIPTS.forEach((s, i) => {
    const c = 1000 + i, w = 10 + i;
    const arm = { under: '3.000000', three: '2.875000', over: '0.500000' }[kinds[i]];
    t.push(`KL cut8 ${s}: chars ${c} windows ${w} bits 1.000000 se 0.375000`);
    t.push(`KL uncut8 ${s}: chars ${c} windows ${w} bits 9.000000 se 0.375000`);
    a.push(`U1 utf8 a s1 step 1500 ${s}: chars ${armChars[s] ?? c} windows ${armWindows[s] ?? w} bits ${arm} se 0.500000`);
  });
  t.push('KL cut8 all: chars 7021 windows 91 bits 1.000000 se 0.100000');
  const tf = join(dir, 'table.txt'), af = join(dir, 'arm.txt');
  writeFileSync(tf, `# a comment line\n${t.join('\n')}\n`);
  writeFileSync(af, `${a.join('\n')}\nweights: x sha256 y\n`);
  return [tf, af];
}

const LINE = {
  under: (s) => `KL bar: ${s}: table 1.000000, arm 3.000000, arm less table 2.000000 +- 0.625000, ratio 3.20`,
  three: (s) => `KL bar: ${s}: table 1.000000, arm 2.875000, arm less table 1.875000 +- 0.625000, ratio 3.00`,
  over: (s) => `KL bar: ${s}: table 1.000000, arm 0.500000, arm less table -0.500000 +- 0.625000, ratio -0.80`,
};

function expect(kinds, k, verdict) {
  return [...SCRIPTS.map((s, i) => LINE[kinds[i]](s)), `KL bar: under the arm by more than 3 standard errors on ${k} of 7 scripts; bar (at least six): ${verdict}`].join('\n') + '\n';
}

function run(kinds, opts) {
  return execFileSync('node', [TOOL, ...files(kinds, opts)], { encoding: 'utf8' });
}

// exactly six of seven, the seventh at a ratio of exactly 3: MET with K = 6
{
  const kinds = ['under', 'under', 'three', 'under', 'under', 'under', 'under'];
  const out = run(kinds);
  check('six of seven, one at ratio exactly 3: MET', out === expect(kinds, 6, 'MET'), out);
}
// five of seven: MISSED
{
  const kinds = ['under', 'over', 'under', 'under', 'three', 'under', 'under'];
  const out = run(kinds);
  check('five of seven: MISSED', out === expect(kinds, 5, 'MISSED'), out);
}
// seven of seven: MET with K = 7
{
  const kinds = Array(7).fill('under');
  const out = run(kinds);
  check('seven of seven: MET', out === expect(kinds, 7, 'MET'), out);
}
// a ratio of exactly 3 on every script: K = 0
{
  const kinds = Array(7).fill('three');
  const out = run(kinds);
  check('ratio exactly 3 everywhere: 0 of 7', out === expect(kinds, 0, 'MISSED'), out);
}
// lines whose chars differ, or whose windows differ, are refused
for (const [name, opts] of [
  ['chars differ', { armChars: { Hebrew: 999 } }],
  ['windows differ', { armWindows: { Chinese: 99 } }],
]) {
  const r = spawnSync('node', [TOOL, ...files(Array(7).fill('under'), opts)], { encoding: 'utf8' });
  check(`${name}: refused`, r.status === 2 && r.stdout === '' && /refused/.test(r.stderr), `status ${r.status}\n${r.stdout}${r.stderr}`);
}
// a script missing on one side is refused
{
  const [tf, af] = files(Array(7).fill('under'));
  writeFileSync(af, `U1 utf8 a s1 step 1500 English: chars 1000 windows 10 bits 3.000000 se 0.500000\n`);
  const r = spawnSync('node', [TOOL, tf, af], { encoding: 'utf8' });
  check('a script missing: refused', r.status === 2 && r.stdout === '', `status ${r.status}\n${r.stdout}${r.stderr}`);
}

rmSync(dir, { recursive: true, force: true });
console.log(fails === 0 ? 'kl_bar: all cases hold' : `kl_bar: ${fails} cases FAILED`);
process.exit(fails === 0 ? 0 : 1);
