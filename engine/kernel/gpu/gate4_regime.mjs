// L2G4-GPU regime (SPEC_L2_AMEND1 section 5), read on one build directory (gpu/build.sh's output):
//  (i)   the device source names no CUDA Math API function (cuda_math_api.txt, written by mathapi.mjs from the toolkit's
//        headers); floor, rint and sqrt appear only as inline cvt.rmi / cvt.rni / sqrt.rn PTX
//  (ii)  in the PTX, every .func and every call target is one of the kernel's own routines by name
//  (iii) the PTX has no fma, min.f64 or max.f64, and every f64 add, sub, mul, div (and sqrt) carries .rn
//  (iv)  the build flags, read back from build.log
//  (v)   the constants tables in device memory equal c1_table_l2.wat's and 98_table4.wat's bits (read from the
//        fragments here, independently of translate.mjs; needs the GPU: `l2gpu tables`)
// usage: node gate4_regime.mjs [builddir] [--no-device]
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { here, KDIR, runGpu } from './l2gpu_lib.mjs';

const args = process.argv.slice(2);
const B = args.find((a) => !a.startsWith('--')) || join(here, 'build');
const noDevice = args.includes('--no-device');
const res = {};
const say = (g, ok, msg) => { res[g] = ok; console.log(`L2G4-GPU ${g.padEnd(5)} ${ok ? 'PASS' : 'FAIL'}  ${msg}`); };

// (i)
const api = new Set(readFileSync(join(here, 'cuda_math_api.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')));
// the native layout's hand-written source (gpu/native.cuh, NATIVE.md) is read with the rest where the build carries it
const srcs = ['l2gpu.cu', 'l2rt.cuh', 'build/l2dev.cuh', 'build/l2const.cuh', ...(existsSync(join(B, 'native.cuh')) ? ['native.cuh'] : []),
  ...(existsSync(join(B, 'plants')) ? readdirSync(join(B, 'plants')).map((f) => 'plants/' + f) : [])];
const hits = [];
for (const f of srcs) {
  const t = readFileSync(join(B, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/"(\\.|[^"\\])*"/g, '""');
  for (const m of t.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)) if (api.has(m[1])) hits.push(`${f}:${m[1]}`);
}
const asmT = srcs.map((f) => readFileSync(join(B, f), 'utf8')).join('\n');
const asmOk = /cvt\.rni\.f64\.f64/.test(asmT) && /cvt\.rmi\.f64\.f64/.test(asmT) && /sqrt\.rn\.f64/.test(asmT);
say('(i)', hits.length === 0 && asmOk, `${srcs.length} source files, ${api.size} API names; named: ${hits.length ? [...new Set(hits)].join(', ') : 'none'}; inline cvt.rni/cvt.rmi/sqrt.rn ${asmOk ? 'present' : 'MISSING'}`);

// (ii)
const ptx = readFileSync(join(B, 'l2gpu.ptx'), 'utf8');
const own = new Set(readFileSync(join(B, 'translate.log'), 'utf8').match(/translated \d+ functions: (.*)/)[1].trim().split(/\s+/).map((n) => 'k_' + n.replace(/[^A-Za-z0-9_]/g, '_')));
// a native build's own routines: the n_ functions native.cuh defines (NDEV, NIN), read from the build's copy
const nativeOwn = /-DL2_NATIVE/.test(readFileSync(join(B, 'build.log'), 'utf8')) && existsSync(join(B, 'native.cuh'))
  ? [...readFileSync(join(B, 'native.cuh'), 'utf8').matchAll(/^(?:NDEV|NIN)\s+[\w:<>]+\s+(n_\w+)\(/gm)].map((m) => m[1]) : [];
for (const f of nativeOwn) own.add(f);
const funcs = [...ptx.matchAll(/^(?:\.visible\s+|\.weak\s+|\.extern\s+)*\.func\s+(?:\([^)]*\)\s*)?([\w$]+)/gm)].map((m) => m[1]);
const calls = [...ptx.matchAll(/\bcall(?:\.uni)?\s+(?:\([^)]*\),\s*)?([\w$]+)/g)].map((m) => m[1]);
const names = [...new Set([...funcs, ...calls])];
const dem = names.length ? execFileSync('c++filt', { input: names.join('\n') }).toString().trim().split('\n') : [];
const base = (d) => { const m = d.match(/(?:^|::)([A-Za-z_]\w*)\s*\(/); return m ? m[1] : d; };
const foreign = names.filter((n, i) => !own.has(base(dem[i])));
say('(ii)', foreign.length === 0, `${funcs.length} .func, ${calls.length} calls${nativeOwn.length ? ` (native layout: ${nativeOwn.length} n_ routines of native.cuh counted as the kernel's own)` : ''}; not the kernel's own: ${foreign.length ? foreign.map((n) => execFileSync('c++filt', { input: n }).toString().trim()).slice(0, 6).join(', ') : 'none'}`);

// (iii)
const body = ptx.replace(/\/\/.*$/gm, '');
const fma = (body.match(/\bfma\.[\w.]+/g) || []).length;
const mm = (body.match(/\b(min|max)(\.\w+)*\.f64\b/g) || []).length;
const arith = body.match(/\b(add|sub|mul|div|sqrt)(\.\w+)*\.f64\b/g) || [];
const noRn = arith.filter((s) => !/\.rn\b/.test(s));
say('(iii)', fma === 0 && mm === 0 && noRn.length === 0, `fma ${fma}, min/max.f64 ${mm}, f64 add/sub/mul/div/sqrt ${arith.length} of which without .rn ${noRn.length}${noRn.length ? ' (' + [...new Set(noRn)].join(' ') + ')' : ''}`);

// (iv)
const log = readFileSync(join(B, 'build.log'), 'utf8');
const fl = (log.match(/^nvcc_flags=(.*)$/m) || [])[1] || '';
const need = ['-fmad=false', '-prec-div=true', '-prec-sqrt=true', '-ftz=false', '-arch=sm_89', '-fno-fast-math', '-ffp-contract=off'];
const lack = need.filter((f) => !fl.includes(f));
say('(iv)', lack.length === 0 && !/-fmad=true|use_fast_math/.test(fl), `flags "${fl}"${lack.length ? '; missing ' + lack.join(' ') : ''}`);

// (v)
if (!noDevice) {
  const bits = (s) => {
    s = s.trim(); const neg = s[0] === '-'; if (neg || s[0] === '+') s = s.slice(1);
    const m = s.match(/^0x([0-9a-f])\.([0-9a-f]{13})p([+-]?\d+)$/i) || s.match(/^0x(0)p\+?0$/);
    if (!m) throw new Error('form ' + s);
    if (m[1] === '0' && !m[2]) return neg ? 0x8000000000000000n : 0n;
    if (m[1] !== '1') throw new Error('form ' + s);
    return (neg ? 0x8000000000000000n : 0n) | (BigInt(Number(m[3]) + 1023) << 52n) | BigInt('0x' + m[2]);
  };
  const wat = readFileSync(join(KDIR, 'src', 'c1_table_l2.wat'), 'utf8');
  // n = 4, 5, 6, 8 at words 0, 16, 32, 48 (8 + 8); SPEC_L2_AMEND3: n = 10, 12, 16 at words 64, 96, 128 (16 + 16)
  const gl = new Array(160).fill(0n);
  for (const m of wat.matchAll(/\(global \$L2_G([XW])(\d+)_(\d+) f64 \(f64\.const (\S+)\)\)/g)) {
    const n = Number(m[2]);
    gl[{ 4: 0, 5: 16, 6: 32, 8: 48, 10: 64, 12: 96, 16: 128 }[n] + (m[1] === 'W' ? (n > 8 ? 16 : 8) : 0) + Number(m[3])] = bits(m[4]);
  }
  const t4 = readFileSync(join(KDIR, 'src', '98_table4.wat'), 'utf8');
  const seg = [...t4.matchAll(/\(data \(i32\.const 0x1E34000\) "((?:[^"\\]|\\.)*)"\)/g)][0][1];
  const by = []; for (let i = 0; i < seg.length; i++) { if (seg[i] === '\\') { by.push(parseInt(seg.slice(i + 1, i + 3), 16)); i += 2; } else by.push(seg.charCodeAt(i)); }
  const exp4 = []; for (let i = 0; i + 8 <= by.length; i += 8) exp4.push(Buffer.from(by.slice(i, i + 8)).readBigUInt64LE());
  const out = join(B, 'tables.bin');
  const { json } = runGpu('tables', '-', out, [], join(B, 'l2gpu'));
  const dev = readFileSync(out);
  const dw = []; for (let i = 0; i + 8 <= dev.length; i += 8) dw.push(dev.readBigUInt64LE(i));
  const want = [...gl, ...exp4];
  let diff = 0, first = -1;
  for (let i = 0; i < Math.max(want.length, dw.length); i++) if (want[i] !== dw[i]) { diff++; if (first < 0) first = i; }
  say('(v)', diff === 0 && json.gl_words === 160, `${dw.length} device words (GL ${json.gl_words}, EXP4 ${json.exp4_words}) against the fragments' ${want.length}: ${diff} differ${first >= 0 ? ' (first at word ' + first + ')' : ''}`);
}
const ok = Object.values(res).every(Boolean);
console.log(`GATE L2G4-GPU ${ok ? 'PASS' : 'FAIL'}`);
process.exit(ok ? 0 : 1);
