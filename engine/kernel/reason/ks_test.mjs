#!/usr/bin/env node
// ks_test.mjs: the test of host_rsn.mjs ks, KS's procedure here (REASON.md part 6.3, row KS).
//
//   node ks_test.mjs [--host host_rsn.mjs] [--text <scoring text>]
//
// Drawn tables at k = 30, mode 0, n = 1; ks with 1,000 bytes thrown away, three readings of 20,000 bytes. Checks:
// three readings; every reading's bits equal, to the last bit, the bits of host_rsn.mjs time on the same 20,000 bytes
// (the bytes after the ones thrown away, from reset); the printed median and range are the middle, least and most of
// the readings; each reading's host time is its time with the softmax less its time alone to the last bit, and its
// host share is that time over the time with the softmax to the last bit, a finite number. The share is not held to
// [0, 1): its two times come from two runs, and under load the run with the softmax is at times the faster (shares
// down to -0.509 were read at a load of 10 to 11). Exits 1 on any red check.
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const a = process.argv.slice(2);
const opt = (f, d) => { const i = a.indexOf(f); return i < 0 ? d : a[i + 1]; };
const host = resolve(opt('--host', join(here, 'host_rsn.mjs')));
const ref = join(here, 'host_rsn.mjs');
const text = opt('--text', '/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin');
const work = mkdtempSync(join(tmpdir(), 'ks_test_'));
const run = (h, args) => JSON.parse(execFileSync('node', [h, ...args]).toString().trim().split('\n').pop());
const tab = join(work, 'd.tables');
run(ref, ['draw', '--seed', '9', '--mode', '0', '--k', '30', '--P', '5', '--n', '1', '--gain', '1', '--out', tab]);
const ks = run(host, ['ks', '--tables', tab, '--text', text, '--warm', '1000', '--bytes', '20000', '--reps', '3', '--start', '500']);
const t = run(ref, ['time', '--tables', tab, '--text', text, '--start', '1500', '--bytes', '20000']);
const c = {};
c.three = ks.readings.length === 3;
c.bits_equal_time = ks.readings.every((r) => r.bits.x === t.bits.x);
const v = ks.readings.map((r) => r.kernel_bytes_a_second).sort((x, y) => x - y);
c.median_range = ks.kernel.median === v[1] && ks.kernel.min === v[0] && ks.kernel.max === v[2];
c.host_share = ks.readings.every((r) => Number.isFinite(r.host_share) && r.host_seconds === r.with_softmax_seconds - r.kernel_seconds
  && r.host_share === r.host_seconds / r.with_softmax_seconds);
const green = Object.values(c).every(Boolean);
process.stdout.write(JSON.stringify({ test: 'ks', green, checks: c, bits: ks.readings.map((r) => r.bits.x), time_bits: t.bits.x }) + '\n');
process.exit(green ? 0 : 1);
