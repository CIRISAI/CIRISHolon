// ww_gpu.mjs -- WATER-WALK-1's WebGPU layout on Dawn in Node (WATER_WALK1_PREREG.md section 8): the shader text
// (f64e.wgsl with water_walk_main.wgsl appended), its source gate, and the runs: two state buffers swapped each beat,
// one invocation a site in workgroups of 64, each beat split into dispatches of at most `chunk` sites.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as H from './host.mjs';

export const MAIN = 'water_walk_main.wgsl';
// G3's plant (c): the site's x index taken modulo 64, the 64^3 box's wrap, on any box.
export const PLANT_C = { from: 'let x = i32(s % pm.nx);', to: 'let x = i32((s % pm.nx) % 64u);' };

/** The shader text; `plant` 'c' applies G3's plant (c). Returns { code, main, sha256 }. */
export function shader(plant = '') {
  const lib = readFileSync(join(H.here, 'f64e.wgsl'), 'utf8');
  let main = readFileSync(join(H.here, MAIN), 'utf8');
  if (plant === 'c') {
    if (main.split(PLANT_C.from).length !== 2) throw new Error('plant (c): the string is not found exactly once');
    main = main.replace(PLANT_C.from, PLANT_C.to);
  }
  if (!/const PLANT: u32 = 0u;/.test(lib)) throw new Error('f64e.wgsl is not the certified library (PLANT != 0)');
  const code = lib + '\n' + main;
  return { code, main, sha256: H.sha256(code) };
}

const FLOAT_BUILTINS = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'sinh', 'cosh', 'tanh', 'exp', 'exp2', 'log', 'log2', 'pow', 'sqrt',
  'inverseSqrt', 'fma', 'fract', 'floor', 'ceil', 'round', 'trunc', 'mix', 'step', 'smoothstep', 'normalize', 'length', 'distance', 'cross', 'ldexp', 'frexp',
  'modf', 'quantizeToF16', 'degrees', 'radians', 'saturate', 'determinant', 'pack2x16float', 'unpack2x16float', 'dpdx', 'dpdy', 'fwidth'];
/** The source gate of SPEC_WGSL section 5 on the whole text: no float type, float literal or float builtin, and no
 *  f64e_fma call in the hand-written part. */
export function sourceGate({ code, main }) {
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');
  const c = strip(code).replace(/\b0[xX][0-9a-fA-F]+[iu]?\b/g, ' HEX ');
  const fail = [];
  const types = c.match(/\b(f16|f32|f64)\b/g); if (types) fail.push(`float types ${types.length}`);
  const lits = c.match(/(\b\d+\.\d*|\.\d+\b|\b\d+[eE][+-]?\d+|\b\d+[fh]\b)/g); if (lits) fail.push(`float literals ${lits.slice(0, 3).join(' ')}`);
  const fb = [...c.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)].map((m) => m[1]).filter((n) => FLOAT_BUILTINS.includes(n));
  if (fb.length) fail.push(`float builtins ${[...new Set(fb)].join(',')}`);
  const fma = (strip(main).match(/\bf64e_fma\s*\(/g) || []).length; if (fma) fail.push(`f64e_fma calls ${fma}`);
  return { gate: fail.length ? 'RED' : 'GREEN', fail };
}

let pipes = new Map();
export async function pipelineFor(plant = '') {
  const { dev, info } = await H.device();
  if (!pipes.has(plant)) {
    const sh = shader(plant);
    pipes.set(plant, { pipe: await H.pipeline(dev, sh.code), sh });
  }
  return { dev, info, ...pipes.get(plant) };
}

/**
 * Runs `beats` beats from `start` (Float64Array, the kernel's layout) on the device. `table`: ww_lib's gpuTable words.
 * flags: 1 walls, 2 force, 8 carry. Returns { bytes, ms } with bytes the final state.
 */
export async function run({ table, box, nv, np, flags, start, beats, plant = '', chunk = 32768 }) {
  const { dev, pipe } = await pipelineFor(plant);
  const N = box[0] * box[1] * box[2];
  const size = N * nv * 8;
  const sb = new Uint8Array(start.buffer, start.byteOffset, start.byteLength);
  if (sb.length !== size) throw new Error(`start: ${sb.length} bytes, expected ${size}`);
  const bufs = [H.storage(dev, sb), H.storage(dev, size)];
  const tab = H.storage(dev, new Uint8Array(table.buffer, table.byteOffset, table.byteLength));
  const t0 = performance.now();
  let cur = 0;
  for (let b = 0; b < beats; b++) {
    const ds = [];
    for (let s0 = 0; s0 < N; s0 += chunk) {
      const n = Math.min(chunk, N - s0);
      ds.push({ groups: Math.ceil(n / 64), uniforms: [box[0], box[1], box[2], np, nv, flags, s0, n] });
    }
    await H.dispatch(dev, pipe, [bufs[cur], bufs[1 - cur], tab], ds, 3);
    cur = 1 - cur;
  }
  const ms = performance.now() - t0;
  const bytes = await H.readback(dev, bufs[cur], size);
  bufs.forEach((x) => x.destroy()); tab.destroy();
  return { bytes, ms };
}
