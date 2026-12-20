// G-W-MEM (SPEC_WGSL amendment 2): the memory map, on S0's memory functions, against the WebAssembly kernel, EXACT.
// Two instance windows (a = 1.0 and a = 0.9) in every dispatch; the kernel's init(a) in V8, its window copied to the
// device; then the scripts straight and acuity, and after every call the result bits, the trap flag and all W bytes of
// each window against the kernel's memory. The step-1 leaves' sha256 is checked unchanged. Plants XM-OFF and XM-GUARD
// must turn the gate red.
// usage: node gate_mem.mjs <outdir>      exit 0 GREEN, 1 RED
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import * as H from './host.mjs';
import * as S from './s0.mjs';
import * as U from './unit_step1.mjs';

const outDir = resolve(process.argv[2] || join(H.here, 'build/mem'));
const work = join(H.here, 'build/mem_work'); mkdirSync(outDir, { recursive: true }); mkdirSync(work, { recursive: true });
const log = []; const say = (s) => { console.log(s); log.push(s); };
const STEP1_LEAVES = JSON.parse(readFileSync(join(H.here, 'runs/unit/unit_record.json'), 'utf8')).build.leaves_sha256;

const gwasm = S.gateBuild(work, 's0mem_exports.wat', 'kernel_s0mem');
const kwasm = join(S.kdir, 'kernel.wasm');
const ROOTS = ['g_step_fine', 'g_coarsen', 'g_refine', 'g_allocate', 'g_norm_fine', 'g_m2_fine', 'g_reach_fine', 'digest', 'set_view', 'set_budget', 't', 'norm', 'second_moment', 'reach'];
const FN = Object.fromEntries(ROOTS.map((r, i) => [r, i + 1]));
const RT = { g_allocate: 'i32', g_norm_fine: 'f64', g_m2_fine: 'f64', g_reach_fine: 'i32', digest: 'i64', t: 'i64', norm: 'f64', second_moment: 'f64', reach: 'i32' };
const main = readFileSync(join(H.here, 's0mem_main.wgsl'), 'utf8');
const lib = readFileSync(join(H.here, 'f64e.wgsl'), 'utf8');
const { dev, info } = await H.device();
const rec = { gate: 'G-W-MEM', contract: 'SPEC_WGSL_AMEND2.md', date: new Date().toISOString(), adapter: info, node: process.version,
  wasm_tools: execFileSync('wasm-tools', ['--version']).toString().trim(), kernel_wasm_sha256: H.sha256(readFileSync(kwasm)), gate_build_sha256: H.sha256(readFileSync(gwasm)),
  f64e_sha256: H.sha256(lib), s0mem_main_sha256: H.sha256(main), window_bytes: S.W, scripts: {}, plants: {} };
say(`G-W-MEM on ${info.device} (${info.description}), Dawn npm ${info.dawn_npm}, Node ${process.version}`);
say(`kernel.wasm ${rec.kernel_wasm_sha256.slice(0, 16)}; gate build ${rec.gate_build_sha256.slice(0, 16)}; f64e.wgsl ${rec.f64e_sha256.slice(0, 16)}`);
let green = true;

// the translation's own check: the step-1 leaves without --mem
{
  const g1 = U.gateBuild(join(work, 'step1'));
  const t1 = U.translate(g1, join(work, 'step1'));
  const sha = H.sha256(t1.leaves); const ok = sha === STEP1_LEAVES; green = green && ok;
  rec.step1_leaves_sha256 = sha; rec.step1_leaves_unchanged = ok;
  say(`step-1 leaves without --mem: ${sha.slice(0, 16)} ${ok ? '= the certified 688897ea' : '!= the certified ' + STEP1_LEAVES.slice(0, 16) + ' RED'}`);
}

const builds = {};
for (const p of ['', 'XM-OFF', 'XM-GUARD']) {
  const t = S.translate(gwasm, work, ROOTS.map((r) => 'export:' + r).join(','), p);
  const code = lib + '\n' + t.leaves + '\n' + main;
  const sg = S.sourceGate(code, t.leaves, main, t.counts);
  builds[p || 'main'] = { code, sg, sha: H.sha256(code), pipe: await H.pipeline(dev, code) };
  say(`build ${p || 'main'}: ${t.log.split('\n')[0]}; shader ${H.sha256(code).slice(0, 16)}; source gate ${sg.gate}${sg.fail.length ? ' (' + sg.fail.join('; ') + ')' : ''}`);
  if (!p) { rec.build = { shader_sha256: H.sha256(code), leaves_sha256: H.sha256(t.leaves), translate: t.log, source_gate: sg }; writeFileSync(join(outDir, 's0mem.wgsl'), code); green = green && sg.gate === 'GREEN'; }
}

// the scripts: [name, args] with the host's t advance as ['t+', n]
const straight = Array.from({ length: 300 }, () => ['g_step_fine']);
const acuity = [...Array.from({ length: 100 }, () => ['g_step_fine']), ['set_view', 2, 300], ['g_allocate'], ['g_coarsen'], ['t+', 50], ['set_view', 8, 75], ['t+', 50],
  ['set_view', 1, 601], ['g_allocate'], ['g_refine'], ['set_budget', 5, 600], ['g_allocate'], ['set_budget', 1024, 601], ...Array.from({ length: 100 }, () => ['g_step_fine'])];
const READS = ['digest', 't', 'norm', 'second_moment', 'reach'];
const COINS = [1.0, 0.9];

function cpuCall(K, name, a) {
  const x = K[name](...a);
  const t = RT[name];
  if (!t) return [0, 0];
  if (t === 'i32') return [x >>> 0, 0];
  if (t === 'i64') return S.i64Words(x);
  return S.f64Words(x);
}
const argsOf = (st) => (st[0] === 'set_view' ? [...S.f64Words(st[1]), st[2]] : st[0] === 'set_budget' ? [st[1], st[2], 0] : [0, 0, 0]);

async function run(build, scriptName, script, stopAtFirst) {
  const K = COINS.map(() => new WebAssembly.Instance(new WebAssembly.Module(readFileSync(gwasm)), {}).exports);
  K.forEach((k, i) => k.init(COINS[i]));
  const win = new S.Windows(dev, builds[build].pipe, 2, K.map((k) => new Uint8Array(k.memory.buffer, 0, S.W).slice()));
  let calls = 0, diffs = 0, traps = 0, windowsCompared = 0, first = null;
  const note = (what) => { diffs++; if (!first) first = what; };
  for (let s = 0; s < script.length; s++) {
    const st = script[s];
    if (st[0] === 't+') {
      for (let i = 0; i < 2; i++) { const dvw = new DataView(K[i].memory.buffer); const t = dvw.getBigInt64(8, true) + BigInt(st[1]); dvw.setBigInt64(8, t, true); win.write(i, 8, new Uint8Array(K[i].memory.buffer, 8, 8).slice()); }
      continue;
    }
    for (const name of [st[0], ...READS]) {
      const a = name === st[0] ? argsOf(st) : [0, 0, 0];
      const cargs = name === st[0] ? st.slice(1) : [];
      const want = K.map((k) => cpuCall(k, name, cargs));
      await win.call(FN[name], a);
      const r = await win.results(); calls += 2;
      for (let i = 0; i < 2; i++) {
        if (r[4 * i + 2]) { traps++; note({ step: s, call: name, coin: COINS[i], device: `trap flag ${r[4 * i + 2]}` }); }
        else if (r[4 * i] !== want[i][0] || r[4 * i + 1] !== want[i][1]) note({ step: s, call: name, coin: COINS[i], kernel: S.hex64(...want[i]), device: S.hex64(r[4 * i], r[4 * i + 1]) });
      }
      if (name === st[0] || name === 'digest') {
        const w = await win.windows(); windowsCompared += 2;
        for (let i = 0; i < 2; i++) {
          const c = new Uint8Array(K[i].memory.buffer, 0, S.W); const d = w.subarray(i * S.W, (i + 1) * S.W);
          if (Buffer.compare(Buffer.from(c), Buffer.from(d)) !== 0) { let b = 0; while (c[b] === d[b]) b++; note({ step: s, call: name, coin: COINS[i], window_first_byte: '0x' + b.toString(16), kernel: c[b], device: d[b] }); }
        }
      }
      if (stopAtFirst && diffs) { win.destroy(); return { calls, diffs, traps, windowsCompared, first }; }
    }
  }
  win.destroy();
  return { calls, diffs, traps, windowsCompared, first };
}

for (const [nm, sc] of [['straight', straight], ['acuity', acuity]]) {
  const t0 = performance.now(); const r = await run('main', nm, sc, false); const ms = performance.now() - t0;
  rec.scripts[nm] = { ...r, ms: Math.round(ms) }; const ok = r.diffs === 0; green = green && ok;
  say(`${nm}: ${r.calls} calls on 2 windows, ${r.windowsCompared} windows of ${S.W} bytes compared, ${r.diffs} differ, ${r.traps} device traps -> ${ok ? 'EXACT' : 'RED first ' + JSON.stringify(r.first)} (${Math.round(ms)} ms)`);
}
for (const p of ['XM-OFF', 'XM-GUARD']) {
  const r = await run(p, 'straight+acuity', [...acuity], true);
  const caught = r.diffs > 0 && builds[p].sg.gate === 'GREEN'; green = green && r.diffs > 0;
  rec.plants[p] = { ...r, source_gate: builds[p].sg.gate, caught: r.diffs > 0 };
  say(`plant ${p}: ${r.diffs > 0 ? 'CAUGHT' : 'MISSED'} at ${JSON.stringify(r.first)}`);
  void caught;
}
rec.verdict = green ? 'GREEN' : 'RED';
say('G-W-MEM ' + rec.verdict);
writeFileSync(join(outDir, 'mem_record.json'), JSON.stringify(rec, null, 1));
writeFileSync(join(outDir, 'mem_record.txt'), log.join('\n') + '\n');
process.exit(green ? 0 : 1);
