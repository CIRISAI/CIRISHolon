// SPEC_WGSL.md section 5, G-W-UNIT "the kernel": the printed text of the functions S1X step 1 reaches, and of the
// globals they read, is the same in the gate build made here and in the gate build made from the sources of the
// kernel the CUDA certificate used (kernel.wasm fcb2b1be..., commit 1c10ce21). Both builds add
// gate_s1x/step1_exports.wat as it stands here.
// usage: node kernel_same.mjs <scratch dir>     exit 0 same, 1 different
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, readdirSync, symlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { here, sha256 } from './host.mjs';
const kdir = resolve(here, '..'); const repo = resolve(kdir, '../..');
const tmp = resolve(process.argv[2]); mkdirSync(tmp, { recursive: true });
function gateBuild(tag, srcFiles) {
  const d = join(tmp, tag); rmSync(d, { recursive: true, force: true }); mkdirSync(d);
  for (const [name, text] of srcFiles) writeFileSync(join(d, name), text);
  symlinkSync(join(kdir, 'gate_s1x/step1_exports.wat'), join(d, 'zz_step1_exports.wat'));
  const out = join(tmp, tag + '.wasm');
  execFileSync('bash', [join(kdir, 'build.sh'), d, out]);
  return out;
}
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { maxBuffer: 1 << 28 }).toString();
const OLD = '1c10ce21';
const oldSrc = git('ls-tree', '--name-only', `${OLD}:engine/kernel/src`).split('\n').filter((f) => f.endsWith('.wat')).map((f) => [f, git('show', `${OLD}:engine/kernel/src/${f}`)]);
const newSrc = readdirSync(join(kdir, 'src')).filter((f) => f.endsWith('.wat')).map((f) => [f, git('show', `HEAD:engine/kernel/src/${f}`)]);
const oldK = sha256(execFileSync('git', ['-C', repo, 'show', `${OLD}:engine/kernel/kernel.wasm`], { maxBuffer: 1 << 28 }));
const wOld = gateBuild('old', oldSrc); const wNew = gateBuild('new', newSrc);
function reached(wasm) {
  const t = execFileSync('wasm-tools', ['print', wasm], { maxBuffer: 1 << 28 }).toString().split('\n');
  const fn = {}; let cur = null; const ex = {}; const gl = {};
  for (const l of t) {
    let m;
    if ((m = l.match(/^  \(export "([^"]+)" \(func (\S+)\)\)/))) ex[m[1]] = m[2];
    if ((m = l.match(/^  \(global \$(\S+) \(;\d+;\) (.*)$/))) gl[m[1]] = m[2];
    if ((m = l.match(/^  \(func (?:\$(\S+) )?\(;(\d+);\)(.*)$/))) { cur = m[1] || 'f' + m[2]; fn[cur] = { idx: m[2], head: m[3], body: [] }; continue; }
    if (cur) { if (l === '  )') { cur = null; continue; } fn[cur].body.push(l.trim()); }
  }
  const byIdx = Object.fromEntries(Object.entries(fn).map(([k, v]) => [v.idx, k]));
  const res = (n) => (n.startsWith('$') ? n.slice(1) : byIdx[n]);
  const out = {}; const st = ['l1_sin', 'l1_cos', 'g_atan', 'g_sqrt', 'g_div'].map((e) => ['export:' + e, res(ex[e])]); const seen = new Set(); const globals = new Set();
  while (st.length) {
    const [key, f] = st.pop(); if (seen.has(f)) continue; seen.add(f);
    // a function is named by its export or its $name, never by its index (indices move when functions are added)
    out[key] = fn[f].head.replace(/\(type \d+\)/, '') + '\n' + fn[f].body.map((l) => l.replace(/;;.*$/, '')).join('\n');
    for (const l of fn[f].body) { let m; if ((m = l.match(/^call (\S+)/))) { const c = res(m[1]); st.push([fn[c] && !/^f\d+$/.test(c) ? c : 'idx:' + c, c]); } if ((m = l.match(/^global\.get \$(\S+)/))) globals.add(m[1]); }
  }
  for (const g of globals) out['global:' + g] = gl[g];
  return out;
}
const a = reached(wOld), b = reached(wNew);
const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
let same = true;
for (const k of keys) { const eq = a[k] === b[k]; same = same && eq; console.log(`${eq ? 'same' : 'DIFFERENT'} ${k} (${(b[k] || '').split('\n').length} lines)`); }
console.log(`old kernel.wasm ${oldK.slice(0, 16)} (${OLD}), old gate build ${sha256(execFileSync('cat', [wOld])).slice(0, 16)}, new gate build ${sha256(execFileSync('cat', [wNew])).slice(0, 16)}`);
console.log(same ? 'KERNEL-SAME: the reached functions and globals are the same text' : 'KERNEL-SAME: DIFFERENT');
process.exit(same ? 0 : 1);
