// SPEC_S1X amendment 7, gate XC0t and plant XC-P10:
// Compare the baseline translator (4b32aa85^, sha256 fd2de602...) against the amended translator
// (engine/crates/holon-gpu/s1x/translate.mjs) on lane R's certified kernel.wasm (and the XR0 gate build
// with x0_op, xr_div) over every root list lane M (default mode) and lane R (--slot) use and every
// existing --plant value; verify every .cuh is sha256-equal, and verify --slot-base with --ts is refused.
// With --plant XC-P10: edit a copy of the amended translator setting --slot-base default to HEADC (0x38E0000);
// XC0t must turn RED on lane R's --slot outputs.
// usage: node xc0t.mjs <workdir> [--plant XC-P10]
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../../..');
const kernelDir = join(repo, 'engine/kernel');
const newTransOrig = join(repo, 'engine/crates/holon-gpu/s1x/translate.mjs');
const work = resolve(process.argv[2]);
const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : '';
mkdirSync(work, { recursive: true });

const sha = (buf) => createHash('sha256').update(buf).digest('hex');

// Extract baseline translator (4b32aa85^) and verify its pinned sha256 fd2de602...
const baseTrans = join(work, 'translate_base.mjs');
const baseBuf = execFileSync('git', ['-C', repo, 'show', '4b32aa85^:engine/crates/holon-gpu/s1x/translate.mjs']);
writeFileSync(baseTrans, baseBuf);
const baseSha = sha(baseBuf);

let newTrans = newTransOrig;
let newBuf = readFileSync(newTransOrig);
if (plant === 'XC-P10') {
  const s = newBuf.toString('utf8');
  const target = "argOf('--slot-base', 0x1FC0000)";
  const repl = "argOf('--slot-base', 0x38E0000)";
  if (s.split(target).length !== 2) throw new Error('XC-P10 anchor did not match once');
  const pPath = join(work, 'translate_xcp10.mjs');
  writeFileSync(pPath, s.replace(target, repl));
  newTrans = pPath;
  newBuf = readFileSync(pPath);
}
const newSha = sha(newBuf);

// Lane R's certified kernel.wasm (at 4b32aa85^, before 950-page rebuild)
const certWasm = join(work, 'kernel_cert.wasm');
writeFileSync(certWasm, execFileSync('git', ['-C', repo, 'show', '4b32aa85^:engine/kernel/kernel.wasm'], { maxBuffer: 1 << 28 }));
const certSha = sha(readFileSync(certWasm));

// XR0 gate wasm (baseline src at 4b32aa85^ + gate_s1x/xr0/*.wat) for x0_op and xr_div
const xr0Dir = join(work, 'xr0_src');
mkdirSync(xr0Dir, { recursive: true });
const srcFiles = execFileSync('git', ['-C', repo, 'ls-tree', '--name-only', '4b32aa85^:engine/kernel/src']).toString().trim().split('\n');
for (const f of srcFiles) {
  if (!f.endsWith('.wat')) continue;
  writeFileSync(join(xr0Dir, f), execFileSync('git', ['-C', repo, 'show', `4b32aa85^:engine/kernel/src/${f}`], { maxBuffer: 1 << 27 }));
}
// Place xr0 gate fragments cleanly (remove e0_two_sector.wat name collision by prefixing z_)
for (const f of readdirSync(join(kernelDir, 'gate_s1x/xr0'))) {
  if (f.endsWith('.wat')) copyFileSync(join(kernelDir, 'gate_s1x/xr0', f), join(xr0Dir, 'z_' + f));
}
const xr0Wasm = join(work, 'kernel_xr0.wasm');
const bRes = spawnSync('bash', [join(kernelDir, 'build.sh'), xr0Dir, xr0Wasm], { encoding: 'utf8' });
if (bRes.status !== 0) {
  console.error('failed to build xr0 gate wasm:', bRes.stderr, bRes.stdout);
  process.exit(2);
}

console.log(`XC0t baseline translate.mjs sha256 ${baseSha} (want fd2de602...)`);
console.log(`XC0t amended  translate.mjs sha256 ${newSha}${plant ? ' [PLANT ' + plant + ']' : ''}`);
console.log(`XC0t certified kernel.wasm  sha256 ${certSha}`);

const bad = [];
if (!baseSha.startsWith('fd2de602')) bad.push('baseline sha256 mismatch');

const ROOTS_M = 'sxm_r1,sxm_r2,sxm_r3,sxm_r4,sxm_r5,sxm_r6,sxm_r7,sxm_r8_init,sx_adia_beat,sxm_r9,sxm_r10_init,sx_run_beat,sx_run_end,sxm_r11,sxm_r12,sxm_r13,sxm_r20,sxm_r21,sxm_r22_init,sx_train_beat,sx_train_end,sx_acos,sx_atan2';
const ROOTS_R_A2 = 'sxr_subs_s,sxr_block_s,sxr_pure_s,sxr_rho_set_s,sxr_walk_s,sxr_fid_s,sxr_read_l1,r_read_a2,r_read_a3,sxr_deriv_s,sxr_fid_out_s,sxr_branch_s,a_exp,export:l1_sin,export:l1_cos';
const ROOTS_R_A6 = ROOTS_R_A2 + ',sxr_kread_s,sxr_axis_s';
const ROOTS_R_XR0 = ROOTS_R_A2 + ',x0_op,xr_div';

const cases = [
  // Lane M (default mode)
  ['laneM default', certWasm, ROOTS_M, []],
  ['laneM XP26', certWasm, ROOTS_M, ['--plant', 'XP26']],
  // Lane R amend 2 (--slot)
  ['laneR_a2 default', certWasm, ROOTS_R_A2, ['--slot']],
  ['laneR_a2 XP26', certWasm, ROOTS_R_A2, ['--slot', '--plant', 'XP26']],
  ['laneR_a2 XR-P18', certWasm, ROOTS_R_A2, ['--slot', '--plant', 'XR-P18']],
  ['laneR_a2 XR-P20', certWasm, ROOTS_R_A2, ['--slot', '--plant', 'XR-P20']],
  // Lane R amend 5+6 (--slot)
  ['laneR_a6 default', certWasm, ROOTS_R_A6, ['--slot']],
  ['laneR_a6 XP26', certWasm, ROOTS_R_A6, ['--slot', '--plant', 'XP26']],
  ['laneR_a6 XR-P18', certWasm, ROOTS_R_A6, ['--slot', '--plant', 'XR-P18']],
  ['laneR_a6 XR-P20', certWasm, ROOTS_R_A6, ['--slot', '--plant', 'XR-P20']],
  // Lane R XR0 gate roots (--slot, exercises XR-P17, XR-P21, XR-P22)
  ['laneR_xr0 default', xr0Wasm, ROOTS_R_XR0, ['--slot']],
  ['laneR_xr0 XR-P17', xr0Wasm, ROOTS_R_XR0, ['--slot', '--plant', 'XR-P17']],
  ['laneR_xr0 XR-P18', xr0Wasm, ROOTS_R_XR0, ['--slot', '--plant', 'XR-P18']],
  ['laneR_xr0 XR-P20', xr0Wasm, ROOTS_R_XR0, ['--slot', '--plant', 'XR-P20']],
  ['laneR_xr0 XR-P21', xr0Wasm, ROOTS_R_XR0, ['--slot', '--plant', 'XR-P21']],
  ['laneR_xr0 XR-P22', xr0Wasm, ROOTS_R_XR0, ['--slot', '--plant', 'XR-P22']],
];

let eq = 0;
for (let i = 0; i < cases.length; i++) {
  const [label, wasm, roots, extra] = cases[i];
  const outA = join(work, `base_${i}.cuh`);
  const outB = join(work, `new_${i}.cuh`);
  const rA = spawnSync('node', [baseTrans, wasm, outA, roots, ...extra], { encoding: 'utf8' });
  const rB = spawnSync('node', [newTrans, wasm, outB, roots, ...extra], { encoding: 'utf8' });
  if (rA.status !== 0 || rB.status !== 0) {
    console.log(`  RED ${label}: rc base=${rA.status} new=${rB.status}`);
    bad.push(label);
    continue;
  }
  const hA = sha(readFileSync(outA));
  const hB = sha(readFileSync(outB));
  if (hA === hB) {
    eq++;
    console.log(`  GREEN ${label}: ${hA.slice(0, 16)}`);
  } else {
    console.log(`  RED ${label}: base ${hA.slice(0, 16)} != new ${hB.slice(0, 16)}`);
    bad.push(label);
  }
}

// Refusal checks: --slot-base with --ts; --slot-base without --slot; --slot-bytes without --slot
const refCases = [
  ['--slot-base with --ts', [certWasm, join(work, 'ref1.cuh'), ROOTS_R_A2, '--slot', '--slot-base', '0x38E0000', '--ts']],
  ['--slot-base without --slot', [certWasm, join(work, 'ref2.cuh'), ROOTS_R_A2, '--slot-base', '0x38E0000']],
  ['--slot-bytes without --slot', [certWasm, join(work, 'ref3.cuh'), ROOTS_R_A2, '--slot-bytes', '0x1000']],
];
let refOk = 0;
for (const [label, argv] of refCases) {
  const r = spawnSync('node', [newTrans, ...argv], { encoding: 'utf8' });
  if (r.status === 2) {
    refOk++;
    console.log(`  GREEN refuse ${label}: rc 2 (${r.stderr.trim()})`);
  } else {
    console.log(`  RED refuse ${label}: rc ${r.status}`);
    bad.push('refuse ' + label);
  }
}

console.log(`XC0t summary: ${eq}/${cases.length} .cuh sha256-equal, ${refOk}/${refCases.length} refusals`);
console.log(bad.length ? `XC0t RED: ${bad.join('; ')}` : 'XC0t GREEN');
process.exit(bad.length ? 1 : 0);
