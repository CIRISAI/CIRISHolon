// HAND-5 GPU point certificate: gate_hand1_gpu.mjs's regime audit on the HAND-5 build (no CUDA math API name, no fma,
// every f64 add/sub/mul/div/sqrt round to nearest, the contract's nvcc flags, no spill), then pins_hand5.json on the
// device bit for bit: its 16,384 points, 72 special points, 14 refusals (in order on one instance, with the refusal
// count) and 64 box rules, and the plant set: the 72 base points under each plant bit (P-W2, P-W3, P-W5, P-W8, P-W10)
// equal to the planted referee and different from the unplanted one (P-W10 from REV), and REV equal. Then the
// measured rate in points a second on a uniform batch at lam = 1, q = 0.035 on axis 0 (scalar and link A_1).
//
// Run on the GPU under the lock, at or below 75 C:
//   flock /home/emoore/CIRISHolon/.claude/gpu.lock node engine/kernel/gpu/gate_hand5_gpu.mjs
// usage: node gate_hand5_gpu.mjs [--dir build_h5] [--bs N] [--threads T] [--no-device] [--rate N]
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeItems, readOuts, pinSets, plantSets, compare } from './h5items.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const KDIR = join(here, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const B = opt('--dir', join(here, 'build_h5'));
const bin = join(B, 'hand5_gpu');
const bs = opt('--bs', '64');
const threads = opt('--threads', '2048');
const nRate = Number(opt('--rate', '262144'));
const noDevice = args.includes('--no-device');

let allOk = true;
const say = (tag, ok, msg) => {
  if (!ok) allOk = false;
  console.log(`HAND5-GPU ${tag.padEnd(10)} ${ok ? 'PASS' : 'FAIL'}  ${msg}`);
};

// ---- regime (gate_hand1_gpu.mjs's checks). The host survey's branch of h5rt.cuh (#ifdef H5_HOST ... #else) is not
// compiled for the device and is cut from the text before the scan.
const cutHost = (t) => t.replace(/#ifdef H5_HOST\n[\s\S]*?\n#else\n([\s\S]*?)\n#endif/g, '$1');
const api = new Set(readFileSync(join(here, 'cuda_math_api.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')));
const hasRules = existsSync(join(B, 'hand5_rules.ptx'));
const srcs = ['hand5_gpu.cu', 'hand5_native.cuh', 'h5rt.cuh', 'build/h5dev.cuh', ...(hasRules ? ['hand5_rules.cu', 'hand5_rules.cuh'] : []), ...(existsSync(join(B, 'hand5_reg.cuh')) ? ['hand5_reg.cuh'] : []), ...(existsSync(join(B, 'hand5_reg2.cuh')) ? ['hand5_reg2.cuh'] : [])];
const apiHits = [];
for (const f of srcs) {
  const t = cutHost(readFileSync(join(B, f), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/"(\\.|[^"\\])*"/g, '""');
  for (const m of t.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)) if (api.has(m[1])) apiHits.push(`${f}:${m[1]}`);
}
const asmT = cutHost(readFileSync(join(B, 'h5rt.cuh'), 'utf8'));
const asmOk = /cvt\.rni\.f64\.f64/.test(asmT) && /sqrt\.rn\.f64/.test(asmT);
say('regime-i', apiHits.length === 0 && asmOk,
  `${srcs.length} source files, ${api.size} API names; named: ${apiHits.length ? [...new Set(apiHits)].join(', ') : 'none'}; inline cvt.rni/sqrt.rn ${asmOk ? 'present' : 'MISSING'}`);

// regimes ii, iii, iv and v on each PTX the build made: the point runner and, when built, the batched driver's server
const own = new Set(readFileSync(join(B, 'translate.log'), 'utf8').match(/translated \d+ functions: (.*)/)[1].trim().split(/\s+/).map((n) => 'k_' + n.replace(/[^A-Za-z0-9_]/g, '_')));
for (const n of ['kh5_items', 'kr_pass0', 'kr_pass1', 'kr_calls']) own.add(n);
// the register layout's own out-of-line steps (SPEC_HAND5_GPU_AMEND1), when the build is the layout's
if (/layout=hand5_native reg/.test(readFileSync(join(B, 'build.log'), 'utf8'))) {
  for (const f of ['hand5_reg.cuh', 'hand5_reg2.cuh']) {
    if (!existsSync(join(B, f))) continue;
    for (const m of readFileSync(join(B, f), 'utf8').matchAll(/^RGN\s+[\w:<>]+\s+&?(\w+)\(/gm)) own.add(m[1]);
  }
}
const ksha = execFileSync('sha256sum', [join(KDIR, 'kernel_h5.wasm')]).toString().split(' ')[0];
for (const [ptxName, logName] of [['hand5_gpu.ptx', 'build.log'], ...(hasRules ? [['hand5_rules.ptx', 'build_rules.log']] : [])]) {
  const tag = ptxName === 'hand5_gpu.ptx' ? '' : ' (rules)';
  const ptx = readFileSync(join(B, ptxName), 'utf8');
  const funcs = [...ptx.matchAll(/^(?:\.visible\s+|\.weak\s+|\.extern\s+)*\.(?:func|entry)\s+(?:\([^)]*\)\s*)?([\w$]+)/gm)].map((m) => m[1]);
  const calls = [...ptx.matchAll(/\bcall(?:\.uni)?\s+(?:\([^)]*\),\s*)?([\w$]+)/g)].map((m) => m[1]);
  const names = [...new Set([...funcs, ...calls])];
  const dem = names.length ? execFileSync('c++filt', { input: names.join('\n') }).toString().trim().split('\n') : [];
  const base = (d) => { const m = d.match(/(?:^|::)([A-Za-z_]\w*)\s*\(/); return m ? m[1] : d; };
  const foreign = names.filter((n, i) => !own.has(base(dem[i])));
  say('regime-ii' + tag, foreign.length === 0,
    `${funcs.length} .func/.entry, ${calls.length} calls; not the kernel's own: ${foreign.length ? foreign.slice(0, 6).join(', ') : 'none'}`);
  const body = ptx.replace(/\/\/.*$/gm, '');
  const fma = (body.match(/\bfma\.[\w.]+/g) || []).length;
  const mm = (body.match(/\b(min|max)(\.\w+)*\.f64\b/g) || []).length;
  const arith = body.match(/\b(add|sub|mul|div|sqrt)(\.\w+)*\.f64\b/g) || [];
  const noRn = arith.filter((x) => !/\.rn\b/.test(x));
  say('regime-iii' + tag, fma === 0 && mm === 0 && noRn.length === 0,
    `fma ${fma}, min/max.f64 ${mm}, f64 add/sub/mul/div/sqrt ${arith.length} of which without .rn ${noRn.length}`);
  const log = readFileSync(join(B, logName), 'utf8');
  const fl = (log.match(/^nvcc_flags=(.*)$/m) || [])[1] || '';
  const need = ['-fmad=false', '-prec-div=true', '-prec-sqrt=true', '-ftz=false', '-arch=sm_89', '-fno-fast-math', '-ffp-contract=off'];
  const lack = need.filter((f) => !fl.includes(f));
  say('regime-iv' + tag, lack.length === 0 && !/-fmad=true|use_fast_math/.test(fl), `flags "${fl}"${lack.length ? '; missing ' + lack.join(' ') : ''}`);
  const spills = [...log.matchAll(/(\d+) bytes spill stores, (\d+) bytes spill loads/g)].map((m) => Number(m[1]) + Number(m[2]));
  const spillTot = spills.reduce((a, b) => a + b, 0);
  const wsha = (log.match(/^wasm_sha256=(\w+)/m) || [])[1] || '';
  say('regime-v' + tag, spills.length > 0 && spillTot === 0 && wsha === ksha,
    `${spills.length} functions reported by ptxas, spill bytes ${spillTot}; translated from ${wsha.slice(0, 8)}..., kernel_h5.wasm ${ksha.slice(0, 8)}...`);
}
const inl = (readFileSync(join(B, 'build.log'), 'utf8').match(/^inline_max=(\d+)/m) || [])[1];
console.log(`HAND5-GPU build      inline_max=${inl ?? 'unset'} (functions of at most that many instructions forceinline: code placement only)`);

if (!noDevice) {
  const pins = JSON.parse(readFileSync(join(KDIR, 'pins_hand5.json'), 'utf8'));
  const runDir = join(B, 'runs');
  mkdirSync(runDir, { recursive: true });
  const run = (tag, rows, extra) => {
    writeItems(join(runDir, tag + '.in'), rows);
    const r = spawnSync(bin, [join(runDir, tag + '.in'), join(runDir, tag + '.out'), '--bs', bs, ...extra], { maxBuffer: 1 << 24 });
    if (r.status !== 0) throw new Error(`hand5_gpu ${tag} exited ${r.status}: ${r.stderr} ${r.stdout}`);
    return { json: JSON.parse(r.stdout.toString().trim().split('\n').pop()), outs: readOuts(join(runDir, tag + '.out'), rows.length) };
  };
  const sets = pinSets(pins);
  for (const [tag, rows] of Object.entries(sets)) {
    const extra = tag === 'refuse' ? ['--seq'] : ['--threads', threads];
    const { json, outs } = run(tag, rows, extra);
    const c = compare(rows, outs);
    say(tag, c.diff === 0 && json.error_flags === 0 && json.err_any === 0,
      `${rows.length} items on ${json.threads} instances, ${c.diff} differ, error_flags=${json.error_flags}, secs_kernel=${json.secs_kernel}`);
    if (c.first) console.log('  first difference:', JSON.stringify(c.first));
  }
  // the same points, one fresh instance a point (an instance's history does not enter its outputs)
  {
    const { json, outs } = run('points_fresh', sets.points, []);
    const c = compare(sets.points, outs);
    say('points-1', c.diff === 0 && json.error_flags === 0, `${sets.points.length} items on ${json.threads} instances, ${c.diff} differ`);
  }
  for (const p of plantSets(pins)) {
    const { json, outs } = run('plant_' + p.name, p.rows, ['--threads', '24']);
    const c = compare(p.rows, outs);
    const dB = p.rows.filter((r, i) => outs[i].re !== r.other.re || outs[i].im !== r.other.im).length;
    if (p.name === 'REV') {
      say('REV', c.diff === 0 && json.error_flags === 0, `mask 0x10 (the reversed carrier, not a plant): ${c.diff} differ from the referee with REV, ${dB} from the forward referee (reported)`);
    } else {
      say(p.name, c.diff === 0 && dB > 0 && json.error_flags === 0,
        `mask 0x${p.mask.toString(16)}: ${c.diff} differ from the planted referee; ${dB} of ${p.rows.length} differ from the ${p.name === 'P-W10' ? 'REV' : 'unplanted'} referee: ${c.diff === 0 && dB > 0 ? 'CAUGHT' : 'NOT CAUGHT'}`);
    }
  }
  // the rate: uniform k in [-pi, pi)^3 from a fixed linear congruential sequence, lam = 1, q = 0.035 on axis 0
  let s = 0x48352027n;
  const u = () => { s = (s * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n); return Number(s >> 11n) / 2 ** 53; };
  for (const field of [0, 2]) {
    const rows = [];
    for (let i = 0; i < nRate; i++) rows.push({ mode: 0, field, plants: 0, lam: 1.0, q: [0.035, 0, 0], x: [(2 * u() - 1) * Math.PI, (2 * u() - 1) * Math.PI, (2 * u() - 1) * Math.PI] });
    for (const t of ['16384', '32768', '65536']) {
      const { json } = run(`rate_f${field}_t${t}`, rows, ['--threads', t, '--reps', '2']);
      console.log(`HAND5-GPU rate       field ${field}: ${nRate} points on ${t} instances in ${json.secs_kernel} s: ${(nRate / json.secs_kernel / 1e6).toFixed(3)} million points a second (error_flags=${json.error_flags})`);
    }
  }
}

console.log(`GATE HAND5-GPU ${allOk ? 'PASS' : 'FAIL'}`);
process.exit(allOk ? 0 : 1);
