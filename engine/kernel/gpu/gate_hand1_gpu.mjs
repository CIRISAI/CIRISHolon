// HAND-1 GPU native point certificate (stage B deliverable B5):
// Verifies PTX/source regime (no CUDA math API, no fma, .rn on all f64 ops, exact nvcc flags)
// and checks that on the GPU the native form's two f64 equal pins_hand1.json bit for bit at all
// 65,536 main points (plus the 40 special points and 12 refusal checks).
//
// Run on the GPU under the mandatory lock after verifying GPU temp <= 75 C:
//   flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock node engine/kernel/gpu/gate_hand1_gpu.mjs
//
// usage: node gate_hand1_gpu.mjs [--dir build_hand1] [--bin path] [--bs N] [--no-device]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const KDIR = join(here, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const B = opt('--dir', join(here, 'build_hand1'));
const bin = opt('--bin', join(B, 'hand1_gpu'));
const bs = opt('--bs', '64');
const noDevice = args.includes('--no-device');

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
const hexU64 = (v) => '0x' + v.toString(16).padStart(16, '0');

let allOk = true;
const say = (tag, ok, msg) => {
  if (!ok) allOk = false;
  console.log(`HAND1-GPU ${tag.padEnd(8)} ${ok ? 'PASS' : 'FAIL'}  ${msg}`);
};

// ---- Regime checks (mirroring gpu/gate4_regime.mjs)
const api = new Set(readFileSync(join(here, 'cuda_math_api.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')));
const srcs = ['hand1_gpu.cu', 'hand1_native.cuh', 'l2rt.cuh', 'build/l2dev.cuh', 'build/l2const.cuh'];
const apiHits = [];
for (const f of srcs) {
  const t = readFileSync(join(B, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/"(\\.|[^"\\])*"/g, '""');
  for (const m of t.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)) {
    if (api.has(m[1])) apiHits.push(`${f}:${m[1]}`);
  }
}
const asmT = srcs.map((f) => readFileSync(join(B, f), 'utf8')).join('\n');
const asmOk = /cvt\.rni\.f64\.f64/.test(asmT) && /cvt\.rmi\.f64\.f64/.test(asmT) && /sqrt\.rn\.f64/.test(asmT);
say('regime-i', apiHits.length === 0 && asmOk,
  `${srcs.length} source files, ${api.size} API names; named: ${apiHits.length ? [...new Set(apiHits)].join(', ') : 'none'}; inline cvt.rni/cvt.rmi/sqrt.rn ${asmOk ? 'present' : 'MISSING'}`);

const ptx = readFileSync(join(B, 'hand1_gpu.ptx'), 'utf8');
const own = new Set(readFileSync(join(B, 'translate.log'), 'utf8').match(/translated \d+ functions: (.*)/)[1].trim().split(/\s+/).map((n) => 'k_' + n.replace(/[^A-Za-z0-9_]/g, '_')));
for (const m of readFileSync(join(B, 'hand1_native.cuh'), 'utf8').matchAll(/^(?:H1DEV|H1IN)\s+[\w:<>]+\s+(h1n_\w+)\(/gm)) {
  own.add(m[1]);
}
const funcs = [...ptx.matchAll(/^(?:\.visible\s+|\.weak\s+|\.extern\s+)*\.func\s+(?:\([^)]*\)\s*)?([\w$]+)/gm)].map((m) => m[1]);
const calls = [...ptx.matchAll(/\bcall(?:\.uni)?\s+(?:\([^)]*\),\s*)?([\w$]+)/g)].map((m) => m[1]);
const names = [...new Set([...funcs, ...calls])];
const dem = names.length ? execFileSync('c++filt', { input: names.join('\n') }).toString().trim().split('\n') : [];
const base = (d) => { const m = d.match(/(?:^|::)([A-Za-z_]\w*)\s*\(/); return m ? m[1] : d; };
const foreign = names.filter((n, i) => !own.has(base(dem[i])));
say('regime-ii', foreign.length === 0,
  `${funcs.length} .func, ${calls.length} calls; not the kernel's own: ${foreign.length ? foreign.slice(0, 6).join(', ') : 'none'}`);

const body = ptx.replace(/\/\/.*$/gm, '');
const fma = (body.match(/\bfma\.[\w.]+/g) || []).length;
const mm = (body.match(/\b(min|max)(\.\w+)*\.f64\b/g) || []).length;
const arith = body.match(/\b(add|sub|mul|div|sqrt)(\.\w+)*\.f64\b/g) || [];
const noRn = arith.filter((s) => !/\.rn\b/.test(s));
say('regime-iii', fma === 0 && mm === 0 && noRn.length === 0,
  `fma ${fma}, min/max.f64 ${mm}, f64 add/sub/mul/div/sqrt ${arith.length} of which without .rn ${noRn.length}`);

const log = readFileSync(join(B, 'build.log'), 'utf8');
const fl = (log.match(/^nvcc_flags=(.*)$/m) || [])[1] || '';
const need = ['-fmad=false', '-prec-div=true', '-prec-sqrt=true', '-ftz=false', '-arch=sm_89', '-fno-fast-math', '-ffp-contract=off'];
const lack = need.filter((f) => !fl.includes(f));
say('regime-iv', lack.length === 0 && !/-fmad=true|use_fast_math/.test(fl),
  `flags "${fl}"${lack.length ? '; missing ' + lack.join(' ') : ''}`);

if (!noDevice) {
  const pins = JSON.parse(readFileSync(join(KDIR, 'pins_hand1.json'), 'utf8'));
  const qVecs = pins.q_vecs.map((q) => q.map(F));
  const runDir = join(B, 'runs');
  mkdirSync(runDir, { recursive: true });

  function runBatch(tag, rows) {
    const fin = join(runDir, `${tag}.in`);
    const fout = join(runDir, `${tag}.out`);
    const buf = Buffer.alloc(4 + rows.length * 64);
    buf.writeUInt32LE(rows.length, 0);
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const o = 4 + i * 64;
      buf.writeInt32LE(r.listId | 0, o + 0);
      buf.writeInt32LE(r.field | 0, o + 4);
      buf.writeInt32LE(r.plants | 0, o + 8);
      buf.writeInt32LE(0, o + 12);
      buf.writeDoubleLE(r.q[0], o + 16);
      buf.writeDoubleLE(r.q[1], o + 24);
      buf.writeDoubleLE(r.q[2], o + 32);
      buf.writeDoubleLE(r.k[0], o + 40);
      buf.writeDoubleLE(r.k[1], o + 48);
      buf.writeDoubleLE(r.k[2], o + 56);
    }
    writeFileSync(fin, buf);
    const res = spawnSync(bin, [fin, fout, '--bs', bs], { maxBuffer: 1 << 24 });
    const stdout = res.stdout.toString().trim();
    const stderr = res.stderr.toString().trim();
    if (res.status !== 0) {
      throw new Error(`hand1_gpu ${tag} exited ${res.status}: ${stderr} ${stdout}`);
    }
    const json = JSON.parse(stdout.split('\n').pop());
    const out = readFileSync(fout);
    let diff = 0;
    let firstBad = null;
    for (let i = 0; i < rows.length; i++) {
      const o = i * 24;
      const gre = hexU64(out.readBigUInt64LE(o + 0));
      const gim = hexU64(out.readBigUInt64LE(o + 8));
      const rc = out.readUInt32LE(o + 16);
      const wantRc = rows[i].wantRc;
      const pre = rows[i].pre;
      const pim = rows[i].pim;
      if (rc !== wantRc || gre !== pre || gim !== pim) {
        diff++;
        if (!firstBad) firstBad = { i, listId: rows[i].listId, field: rows[i].field, rc, wantRc, got: [gre, gim], want: [pre, pim] };
      }
    }
    const ok = diff === 0 && json.error_flags === 0 && json.err_any === 0;
    say(tag, ok, `${rows.length} points, ${diff} differ, error_flags=${json.error_flags}, secs_kernel=${json.secs_kernel}, secs_total=${json.secs_total}`);
    if (firstBad) console.log('  first difference:', JSON.stringify(firstBad));
  }

  runBatch('points', pins.points.map(([listId, field, qIdx, k0, k1, k2, pre, pim]) => ({
    listId, field, plants: 0, q: qVecs[qIdx], k: [F(k0), F(k1), F(k2)], pre, pim, wantRc: 1,
  })));
  runBatch('special', pins.special.map(([listId, field, qIdx, k0, k1, k2, pre, pim]) => ({
    listId, field, plants: 0, q: qVecs[qIdx], k: [F(k0), F(k1), F(k2)], pre, pim, wantRc: 1,
  })));
  runBatch('refuse', pins.refuse.map((c) => {
    const [listId, field, plants, q0, q1, q2, k0, k1, k2] = c.a;
    return {
      listId, field, plants, q: [F(q0), F(q1), F(q2)], k: [F(k0), F(k1), F(k2)],
      pre: '0x0000000000000000', pim: '0x0000000000000000', wantRc: c.ret,
    };
  }));
}

console.log(`GATE HAND1-GPU ${allOk ? 'PASS' : 'FAIL'}`);
process.exit(allOk ? 0 : 1);
