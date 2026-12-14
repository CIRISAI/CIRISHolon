// LJ2 (b) after a calibration pass (SPEC_L2_AMEND3 JP14): SPEC_L2 section 8's pins (pinsl2.json) run by gatel2.mjs on a
// kernel, with one l2_cal_dir(0) call inserted after every l2_world of the list script, so every list pin is taken after
// a calibration pass. usage: node lj2b_aftercal.mjs [kernel.wasm]
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const here = dirname(fileURLToPath(import.meta.url));
const wasm = resolve(process.argv[2] ?? join(here, 'kernel.wasm'));
const pins = JSON.parse(readFileSync(join(here, 'pinsl2.json'), 'utf8'));
const calls = [];
for (const c of pins.calls) { calls.push(c); if (c.s === 'list' && c.op === 'l2_world') calls.push({ s: 'list', op: 'l2_cal_dir', a: [0] }); }
const d = mkdtempSync(join(tmpdir(), 'lj2b-'));
copyFileSync(join(here, 'gatel2.mjs'), join(d, 'gatel2.mjs'));
writeFileSync(join(d, 'pinsl2.json'), JSON.stringify({ calls }));
const r = spawnSync('node', [join(d, 'gatel2.mjs'), wasm, '--only', 'list'], { encoding: 'utf8' });
process.stdout.write(r.stdout);
console.log(`LJ2b after a calibration pass: ${r.status === 0 ? 'PASS' : 'FAIL'}`);
process.exit(r.status);
