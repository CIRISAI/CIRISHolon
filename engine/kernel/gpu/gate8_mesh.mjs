// L2G8 the mesh rule (SPEC_L2_AMEND1 section 5): for P at levels 1 and 2 and d9 at level 2, the 24 totals are the same
// bits under (a) block sizes 32, 64, 128, 256; (b) three grid shapes: one direction a block (A), a fixed number of points
// a block across directions in chunks of 997 directions (B), the whole level in one launch (C); (c) one, two and eight
// concurrent worlds in one launch (P, or d9, with other pinned worlds of W at the dir script's 38 directions only: their
// partials are compared in bits with the WASM kernel's l2_dir and reported only as equal or not; nothing is summed over
// their directions); (d) the direction range split into 1, 3 and 7 shards, run as separate launches and combined on the
// host.
// usage: node gate8_mesh.mjs [--bin path] [--rows P_L1,P_L2,d9_L2]
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { wasmKernel, Images, writeJob, runGpu, tmpdir, hex, PART, BIN } from './l2gpu_lib.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const bin = opt('--bin', BIN);
const rows = opt('--rows', 'P_L1,P_L2,d9_L2').split(',');
const WORLD = { P: [0, 0x00, 0], d9: [0, 0x55, 0] };
// the other worlds of W carried alongside (SPEC_L2 section 8's list), only at the 38 directions
const OTHERS = [[0, 0x08, 0], [0, 0x14, 0], [0, 0x01, 0], [1, 0x00, 4], [2, 0x40, 0], [0, 0x2a, 0], [1, 0x14, 2]];
const dir = tmpdir('gate8');
let allOk = true;
const report = {};

// the dir script's 38 directions (SPEC_L2 section 8): d = 0, 1, L-1, L, ndir/2, ndir-1 and 32 drawn; any fixed 38 serve
// the comparison, so they are taken from pinsl2.json's own dir script at this level
import { readFileSync } from 'node:fs';
import { KDIR } from './l2gpu_lib.mjs';
const pins = JSON.parse(readFileSync(join(KDIR, 'pinsl2.json'), 'utf8'));
function dirsAtLevel(level) {
  let lv = 0; const ds = [];
  for (const c of pins.calls) {
    if (c.s !== 'dir') continue;
    if (c.op === 'l2_level') { lv = c.a[0]; continue; }
    if (c.op === 'l2_dir' && lv === level && !ds.includes(c.a[0])) ds.push(c.a[0]);
  }
  return ds.slice(0, 38);
}

for (const row of rows) {
  const [w, L] = row.split('_L'); const level = Number(L);
  const X = await wasmKernel();
  X.l2_world(...WORLD[w]); X.l2_level(level);
  const ndir = X.l2_ndir(), nrad = X.l2_nrad();
  const images = new Images(); images.add(X);
  const fin = join(dir, `${row}.in`);
  writeJob(fin, images, [[['u32', 0], ['i32', 0], ['i32', ndir]]]);
  const runs = [];
  const go = (name, opts, file = fin) => {
    const { json } = runGpu('run', file, join(dir, `${row}_${name}.out`), opts, bin);
    const t = json.totals && json.totals[0] ? json.totals[0].tot : null;
    runs.push({ name, tot: t, secs: json.secs_run, flags: json.error_flags });
    return t;
  };
  for (const bs of [32, 64, 128, 256]) go(`a_bs${bs}`, ['--bs', String(bs), '--shape', 'B']);
  go('b_A_dirblock', ['--shape', 'A', '--chunk', '997']);
  go('b_B_points128_chunk997', ['--shape', 'B', '--bs', '128', '--chunk', '997']);
  go('b_C_whole', ['--shape', 'B', '--bs', '128', '--chunk', '0']);
  for (const k of [1, 3, 7]) go(`d_shards${k}`, ['--shards', String(k)]);
  // (c) concurrency: the row's world with 1 and 7 others at 38 directions
  const d38 = dirsAtLevel(level);
  let othersEq = 0, othersN = 0;
  for (const nw of [1, 2, 8]) {
    const im = new Images(); im.add(X);
    const items = [[['u32', 0], ['i32', 0], ['i32', ndir]]];
    const want = [];
    for (let k = 0; k < nw - 1; k++) {
      const Y = await wasmKernel();
      Y.l2_world(...OTHERS[k]); Y.l2_level(level);
      const ix = im.add(Y);
      for (const d of d38) {
        items.push([['u32', ix], ['i32', d], ['i32', d + 1]]);
        const c = Y.l2_dir(d);
        want.push([...Array.from(new Float64Array(Y.memory.buffer, PART, 24)).map(hex), String(c)]);
      }
    }
    const f = join(dir, `${row}_c${nw}.in`);
    writeJob(f, im, items);
    const { json, out } = runGpu('run', f, join(dir, `${row}_c${nw}.out`), ['--shape', 'B', '--bs', '128'], bin);
    runs.push({ name: `c_worlds${nw}`, tot: json.totals && json.totals[0] ? json.totals[0].tot : null, secs: json.secs_run, flags: json.error_flags });
    // the other worlds' partials: records after the first ndir, compared one direction at a time, reported equal or not
    for (let j = 0; j < want.length; j++) {
      const o = (ndir + j) * 200;
      const got = [];
      for (let k = 0; k < 24; k++) got.push('0x' + out.readBigUInt64LE(o + 8 * k).toString(16).padStart(16, '0'));
      got.push(String(Number(out.readBigInt64LE(o + 192))));
      othersN++; if (JSON.stringify(got) === JSON.stringify(want[j])) othersEq++;
    }
  }
  const ref = runs[0].tot;
  const same = runs.filter((r) => r.tot && JSON.stringify(r.tot) === JSON.stringify(ref)).length;
  const flags = runs.reduce((s, r) => s + (r.flags || 0), 0);
  const ok = same === runs.length && othersEq === othersN && flags === 0;
  allOk &&= ok;
  report[row] = { runs: runs.map((r) => ({ name: r.name, same: JSON.stringify(r.tot) === JSON.stringify(ref), secs: r.secs })), others_equal: othersEq, others: othersN, ndir, nrad };
  console.log(`L2G8 ${row}: ${same} of ${runs.length} configurations give the same 24 totals; the other worlds' partials at 38 directions: ${othersEq} of ${othersN} equal to the WASM kernel's; error flags ${flags} -> ${ok ? 'PASS' : 'FAIL'}`);
  for (const r of runs) if (JSON.stringify(r.tot) !== JSON.stringify(ref)) console.log(`  differs: ${r.name}`);
}
writeFileSync(join(dir, 'result.json'), JSON.stringify(report, null, 1));
console.log(`GATE L2G8 ${allOk ? 'PASS' : 'FAIL'}`);
process.exit(allOk ? 0 : 1);
