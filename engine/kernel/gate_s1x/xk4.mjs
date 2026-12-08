// SPEC_S1X amendment 5 XK4, the device's bits: every pin of stage k (pinsrk.json's scripts kread, beside, krefuse) run on the device lane
// equals the kernel's (WebAssembly, run here), call by call, with the same refusal count after each call; and the PTX build gate.
// XK4's harness (xr6.mjs) with OP_KREAD = 19 and the host's pins of the scratch and of RHO in full. The scripts are cut into segments at
// each sxr_subs (krefuse kept whole), one block each; six launch shapes, the first twice.
// amendment 6 (XA4): with SXR_PINS=a the scripts are pinsra.json's (turn, akread, eps0axis, eps0plain, arefuse); the device carries
// OP_AXIS = 20 and the host op OP_PINAX = 21; the roots include sxr_axis_s. --plant XA-P6d builds the device with OP_AXIS's n1 and n2 swapped.
// usage: node gate_s1x/xk4.mjs <outdir> [--plant XK-P6|XK-P9] [--shapes 1]   exit 0 green, 1 red
//        slices (the 83 C watchdog): --build-only; then --nobuild --segs <lo>:<hi> --shape <k> (k in 0..6; 6 is shape 0 again), which
//        writes <devdir>/out_s<k>_<lo>_<hi>.txt; the twice check is a byte compare of out_s0 and out_s6 of each slice
import './gpu_guard.mjs';
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const kdir = resolve(here, '..');
const gpudir = resolve(kdir, '../crates/holon-gpu/s1x');
const args = process.argv.slice(2);
const outDir = resolve(args[0]);
const plant = args.includes('--plant') ? args[args.indexOf('--plant') + 1] : '';
const want = process.env.SXR_PINS === 'a' ? ['turn', 'akread', 'eps0axis', 'eps0plain', 'arefuse'] : ['kread', 'beside', 'krefuse'];
const nshapes = args.includes('--shapes') ? Number(args[args.indexOf('--shapes') + 1]) : 6;
const buildOnly = args.includes('--build-only'), noBuild = args.includes('--nobuild');
const segArg = args.includes('--segs') ? args[args.indexOf('--segs') + 1].split(':').map(Number) : null;
const oneShape = args.includes('--shape') ? Number(args[args.indexOf('--shape') + 1]) : null;
mkdirSync(outDir, { recursive: true });
const say = (s) => console.log(s);
const ROOTS_R = 'sxr_subs_s,sxr_block_s,sxr_pure_s,sxr_rho_set_s,sxr_walk_s,sxr_fid_s,sxr_read_l1,r_read_a2,r_read_a3,sxr_deriv_s,sxr_fid_out_s,sxr_branch_s,a_exp,export:l1_sin,export:l1_cos,sxr_kread_s,sxr_axis_s';
const SHAPES = [[64, 1, 1], [128, 0, 1], [256, 127, 1], [1024, 0, 1], [256, 0, 2], [128, 0, 5]];
const wasm = join(kdir, 'kernel.wasm');

// ---- the device build; plant XK-P6 is a copy of the fragment translated in place of the kernel (the kernel itself is unplanted)
let devWasm = wasm;
if (plant === 'XK-P6') {
  const gdir = join(outDir, 'p6_src'); rmSync(gdir, { recursive: true, force: true }); mkdirSync(gdir, { recursive: true });
  for (const f of readdirSync(join(kdir, 'src'))) copyFileSync(join(kdir, 'src', f), join(gdir, f));
  const p = join(gdir, 'd2_kreadx.wat'); let s = readFileSync(p, 'utf8');
  const one = (a, c) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error(`XK-P6 anchor matched ${k} times`); s = s.replace(a, () => c); };
  // A.mul(A)'s k summed in falling order: a copy of k_mul with the k loop reversed, called at step 3 only
  const km = s.slice(s.indexOf('(func $k_mul '), s.indexOf(';; the checks of section 1'));
  let kr = km.replace('(func $k_mul ', '(func $k_mul_rev ');
  const kr0 = kr;
  kr = kr.replace('    (local.set $k (i32.const 0))\n    (loop $lk', '    (local.set $k (i32.sub (local.get $n) (i32.const 1)))\n    (loop $lk');
  kr = kr.replace('      (local.set $k (i32.add (local.get $k) (i32.const 1)))\n      (br_if $lk (i32.lt_s (local.get $k) (local.get $n))))', '      (local.set $k (i32.sub (local.get $k) (i32.const 1)))\n      (br_if $lk (i32.ge_s (local.get $k) (i32.const 0))))');
  if (kr === kr0 || kr.split('i32.ge_s (local.get $k)').length !== 2) throw new Error('XK-P6: the k loop was not reversed');
  s = s + '\n' + kr;
  one('(call $k_mul (local.get $s) (local.get $k0) (local.get $a) (local.get $a) (i32.const 0))', '(call $k_mul_rev (local.get $s) (local.get $k0) (local.get $a) (local.get $a) (i32.const 0))');
  writeFileSync(p, s);
  devWasm = join(outDir, 'kernel_p6.wasm');
  execFileSync('bash', [join(kdir, 'build.sh'), gdir, devWasm]);
}
process.env.SX_INLINE = process.env.SX_INLINE || 'all';
const devDir = join(outDir, 'dev' + (plant ? '_' + plant : ''));
const bp = plant && plant !== 'XK-P6' ? ['--plant', plant] : [];
const b = noBuild ? { status: 0, stdout: readFileSync(join(devDir, 'build.log'), 'utf8') } : spawnSync('bash', [join(gpudir, 'build.sh'), 'sxr', devWasm, ROOTS_R, devDir, ...bp], { encoding: 'utf8' });
const blog = b.stdout || '';
if (b.status !== 0) { say(`build failed: ${(b.stdout + b.stderr).trim().split('\n').slice(-3).join(' | ')}`); say('XK4 RED (build)'); process.exit(1); }
const kv = Object.fromEntries(blog.split('\n').filter((l) => /^[a-z_0-9]+=/.test(l) && !/ /.test(l.split('=')[0])).map((l) => [l.split('=')[0], l.slice(l.indexOf('=') + 1)]));
say(`build: ptx_gate=${kv.ptx_gate}; ${(blog.match(/^ptx_f64_arith=.*$/m) || [''])[0]}; ${(blog.match(/^ptx_allowed:.*$/m) || [''])[0]}; ptx ${kv.ptx_sha256}; leaves ${kv.leaves_sha256}; wasm ${kv.wasm_sha256}; ${kv.nvcc}; driver ${kv.driver}; plant ${plant || 'none'}`);
say(`build: ${(blog.match(/^ptx_forms:.*$/m) || [''])[0]}`);
const red = kv.ptx_gate !== 'GREEN' ? ['the PTX gate'] : [];

// ---- the segments
const pins = JSON.parse(readFileSync(join(kdir, process.env.SXR_PINS === 'a' ? 'pinsra.json' : 'pinsrk.json'), 'utf8'));
const segs = [];
for (const s of pins.scripts) {
  if (!want.includes(s.name)) continue;
  let cur = null;
  for (const [call] of s.calls) {
    if (!cur || (call[0] === 'subs' && s.name !== 'krefuse' && s.name !== 'arefuse' && cur.calls.length)) { cur = { script: s.name, calls: [] }; segs.push(cur); }
    cur.calls.push(call);
  }
}
const OPS = { subs: 0, block: 1, vec: 2, pure: 3, rhoset: 4, walk: 5, read: 6, fid: 7, deriv: 8, fidout: 9, branch: 10, pinrho: 11, pinout: 12, pinbq: 13, pinphi: 14, pinvec: 15, exp: 16, sin: 17, cos: 18, kread: 19, axis: 20, pinax: 21, pinscr: 22, pinrhofull: 23 };
const parse = (s) => (s === '' ? [] : s.split(' '));
const enc = (c) => {
  const [op, ...a] = c; let i0 = 0, i1 = 0, f = [];
  switch (op) {
    case 'subs': i0 = a[0]; f = parse(a[1]).slice(0, 90); break;
    case 'block': i0 = a[0]; i1 = a[2]; f = [...parse(a[1]), ...parse(a[3])]; break;
    case 'vec': case 'rhoset': f = parse(a[0]); break;
    case 'read': case 'branch': i0 = a[0]; i1 = a[1]; f = [a[2]]; break;
    case 'deriv': i0 = a[0]; i1 = a[1]; break;
    case 'exp': case 'sin': case 'cos': f = [a[0]]; break;
    case 'kread': i0 = a[0]; f = [a[1], a[2]]; break;
    case 'axis': f = [a[0], a[1], a[2]]; break;
  }
  if (OPS[op] === undefined) throw new Error('op ' + op);
  return `${OPS[op]} ${i0} ${i1} ${f.length}${f.length ? ' ' + f.join(' ') : ''}`;
};
if (buildOnly) { say(red.length ? 'XK4 RED (the PTX gate)' : 'XK4 build GREEN'); process.exit(red.length ? 1 : 0); }
if (segArg) { const keep = segs.slice(segArg[0], segArg[1]); segs.length = 0; segs.push(...keep); }
const lines = [String(segs.length)];
for (const s of segs) { lines.push(String(s.calls.length)); for (const c of s.calls) lines.push(enc(c)); }
const inPath = join(devDir, segArg ? `calls_${segArg.join('_')}.txt` : 'calls.txt'); writeFileSync(inPath, lines.join('\n') + '\n');
const Ls = segs.map((s) => (s.calls.find((c) => c[0] === 'block') || [0, 0])[1]);
say(`XK4: ${segs.length} segments (${want.join(', ')}), ${segs.reduce((a, s) => a + s.calls.length, 0)} calls; L per segment ${[...new Set(Ls)].sort((x, y) => x - y).join(', ')}`);

// ---- the kernel, segment by segment on a fresh instance (gater.mjs's calls)
const MOD = new WebAssembly.Module(readFileSync(wasm));
const HR = 0x1FC0000;
const bitsF = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const isNaNb = (x) => (x & 0x7ff0000000000000n) === 0x7ff0000000000000n && (x & 0xfffffffffffffn) !== 0n;
const canon = (x) => (isNaNb(x) ? 0x7ff8000000000000n : x);
const B = (s) => BigInt('0x' + s);
const f64 = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, B(s), true); return d.getFloat64(0, true); };
const fnv = (list) => { let h = 0xcbf29ce484222325n; for (const b0 of list) { let x = canon(b0); for (let i = 0; i < 8; i++) { h ^= x & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; x >>= 8n; } } return h; };
const kres = [];
for (const s of segs) {
  const K = new WebAssembly.Instance(MOD, {}).exports;
  const dv = () => new DataView(K.memory.buffer);
  const hdr = (o) => dv().getInt32(HR + o, true);
  const r64 = (a, n) => { const d = dv(); return Array.from({ length: n }, (_, i) => d.getBigUint64(a + 8 * i, true)); };
  const w64 = (a, l) => { const d = dv(); l.forEach((x, i) => d.setBigUint64(a + 8 * i, x, true)); };
  const out = [];
  for (const c of s.calls) {
    const [op, ...a] = c; const n = hdr(16); let r;
    switch (op) {
      case 'subs': w64(HR + 0x100, parse(a[1]).map(B).slice(0, 90)); r = K.sxr_subs(a[0]); break;
      case 'block': { const k = parse(a[1]).map(f64), ax = parse(a[3]).map(f64); r = K.sxr_block(a[0], k[0], k[1], k[2], a[2], ax[0], ax[1], ax[2]); break; }
      case 'vec': { const v = parse(a[0]).map(B); if (v.length === 2 * n) w64(HR + 0x3000, v); r = 1; break; }
      case 'pure': r = K.sxr_pure(); break;
      case 'rhoset': { const v = parse(a[0]).map(B); if (hdr(28) !== 0 && v.length === 2 * n * n) w64(HR + 0x10000, v); r = K.sxr_rho_set(); break; }
      case 'walk': r = K.sxr_walk(); break;
      case 'read': r = K.sxr_read(a[0], a[1], f64(a[2])); break;
      case 'fid': r = bitsF(K.sxr_fid()).toString(16); break;
      case 'deriv': r = K.sxr_deriv(a[0], a[1]); break;
      case 'fidout': r = bitsF(K.sxr_fid_out()).toString(16); break;
      case 'branch': r = K.sxr_branch(a[0], a[1], f64(a[2])); break;
      case 'pinrho': r = fnv(r64(HR + 0x10000, 2 * n * n)).toString(16); break;
      case 'pinout': r = fnv(r64(HR + 0x50000, 2 * n * n)).toString(16); break;
      case 'pinbq': r = hdr(28) ? fnv(r64(HR + 0x1000, 8 * hdr(12))).toString(16) : '0'; break;
      case 'pinphi': r = r64(HR + 0x2000, 2 * hdr(12)).map((x) => x.toString(16)).join(' '); break;
      case 'pinvec': r = r64(HR + 0x3000, 2 * n).map((x) => canon(x).toString(16)).join(' '); break;
      case 'exp': r = bitsF(K.a_exp(f64(a[0]))).toString(16); break;
      case 'sin': r = bitsF(K.l1_sin(f64(a[0]))).toString(16); break;
      case 'cos': r = bitsF(K.l1_cos(f64(a[0]))).toString(16); break;
      case 'kread': r = K.sxr_kread(a[0], f64(a[1]), f64(a[2])); break;
      case 'axis': r = K.sxr_axis(f64(a[0]), f64(a[1]), f64(a[2])); break;
      case 'pinax': r = hdr(28) ? r64(HR + 40, 3).map((x) => x.toString(16).padStart(16, '0')).join(' ') : '0'; break;
      case 'pinscr': r = fnv([...r64(HR + 0x90000, 2 * n * n), ...r64(HR + 0xA0000, 2 * n * n), ...r64(HR + 0xB0000, 2 * n * n)]).toString(16); break;
      case 'pinrhofull': r = r64(HR + 0x10000, 2 * n * n).map((x) => canon(x).toString(16)).join(' '); break;
    }
    out.push(`${r}\t${K.sx_refusals()}`);
  }
  kres.push(out);
}

// ---- the device at each shape
const runs = [];
let bad = 0;
const fbits = (s) => (/^[0-9a-f]+$/.test(s) ? BigInt('0x' + s) : null);
const sameRes = (d, k) => {
  if (d === k) return true;
  const [dr, df] = d.split('\t'), [kr, kf] = k.split('\t');
  if (df !== kf) return false;
  const x = fbits(dr), y = fbits(kr);
  return x !== null && y !== null && isNaNb(x) && isNaNb(y);
};
const shapeList = oneShape === null ? [...SHAPES.slice(0, nshapes), SHAPES[0]] : [[...SHAPES, SHAPES[0]][oneShape]];
for (const sh of shapeList) {
  const outPath = oneShape === null ? join(devDir, 'calls_out.txt') : join(devDir, `out_s${oneShape}_${segArg ? segArg.join('_') : 'all'}.txt`);
  const r = spawnSync(join(devDir, 'sxr'), ['calls', inPath, outPath, String(sh[0]), String(sh[1]), String(sh[2])], { encoding: 'utf8', timeout: 7200000 });
  if (r.status !== 0) { say(`  shape ${sh}: device run failed: rc ${r.status} ${(r.stderr || '').trim().slice(0, 200)}`); bad++; runs.push(''); continue; }
  const txt = readFileSync(outPath, 'utf8'); runs.push(txt);
  const per = segs.map(() => []);
  for (const l of txt.split('\n')) { if (!l) continue; const t = l.indexOf('\t'); per[Number(l.slice(0, t))].push(l.slice(t + 1)); }
  let nd = 0, first = null; const byScript = {};
  for (let i = 0; i < segs.length; i++) {
    const sc = segs[i].script; byScript[sc] = byScript[sc] || [0, 0];
    for (let j = 0; j < segs[i].calls.length; j++) {
      byScript[sc][0]++;
      const d = per[i][j] ?? '(none)', k = kres[i][j];
      if (sameRes(d, k)) byScript[sc][1]++;
      else { nd++; if (!first) first = `segment ${i} (${segs[i].script}, L ${Ls[i]}) call ${j} ${JSON.stringify(segs[i].calls[j]).slice(0, 60)}: device ${d.slice(0, 40)} kernel ${k.slice(0, 40)}`; }
    }
  }
  say(`  shape (block ${sh[0]}, grid ${sh[1] || 'largest'}, ${sh[2]} launch${sh[2] > 1 ? 'es' : ''}): ${Object.entries(byScript).map(([k, v]) => `${k} ${v[1]}/${v[0]}`).join(', ')}; ${nd} differ${first ? ' (first: ' + first + ')' : ''}`);
  bad += nd;
}
const tw = oneShape !== null ? 0 : runs[0] === runs[runs.length - 1] ? 0 : 1;
if (oneShape === null) say(`  twice: the first shape's two runs ${tw ? 'DIFFER' : 'are byte-identical'}`);
if (bad + tw) red.push('XK4 bits');
say(red.length ? `XK4 RED: ${red.join('; ')}` : 'XK4 GREEN');
process.exit(red.length ? 1 : 0);
