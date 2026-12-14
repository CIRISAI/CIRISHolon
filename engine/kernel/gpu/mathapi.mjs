// Writes cuda_math_api.txt: the CUDA Math API's function names as declared in the toolkit's headers (math functions,
// double and single precision intrinsics, type-casting and integer intrinsics), for L2G4-GPU (i).
// usage: node mathapi.mjs [include dir]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const inc = process.argv[2] || '/usr/include';
const files = ['crt/math_functions.h', 'crt/math_functions.hpp', 'crt/device_functions.h', 'crt/device_double_functions.h',
  'crt/device_double_functions.hpp', 'sm_20_intrinsics.h', 'cuda_fp16.h'];
const names = new Set();
const KW = new Set(['if', 'for', 'while', 'return', 'sizeof', 'switch', 'defined', 'decltype', 'static_assert', 'asm', 'operator']);
for (const f of files) {
  const p = join(inc, f); if (!existsSync(p)) continue;
  const t = readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  // declarations: a line naming a device or host-device qualifier (or extern) and then name(
  for (const line of t.split(/;|\{/)) {
    if (!/__device__|__DEVICE_FUNCTIONS_DECL__|__DEVICE_DOUBLE_FUNCTIONS_DECL__|__MATH_FUNCTIONS_DECL__|_CRTIMP|__func__\(|extern|__SM_20_INTRINSICS_DECL__|__SM_32_INTRINSICS_DECL__|__CUDA_FP16_DECL__|__host__/.test(line)) continue;
    const m = line.match(/\b([A-Za-z_]\w*)\s*\(([^()]|\([^()]*\))*\)\s*(?:__THROW|throw\s*\(\))?\s*$/s);
    if (m && !KW.has(m[1]) && !/^__(device|host|forceinline|DEVICE|MATH|cudart|CUDA|SM)/.test(m[1])) names.add(m[1]);
  }
}
// the C math library the Math API mirrors (in case a header spells a declaration through a macro)
for (const n of 'sin cos tan asin acos atan atan2 sinh cosh tanh asinh acosh atanh exp exp2 exp10 expm1 log log2 log10 log1p pow sqrt rsqrt cbrt rcbrt hypot rhypot norm fma fmin fmax fabs floor ceil rint nearbyint round lround llround trunc fmod remainder remquo modf frexp ldexp scalbn scalbln ilogb logb nextafter copysign fdim erf erfc erfinv erfcinv lgamma tgamma j0 j1 jn y0 y1 yn cyl_bessel_i0 cyl_bessel_i1 sincos sincospi sinpi cospi normcdf normcdfinv min max abs llabs labs signbit isnan isinf isfinite nan'.split(' ')) {
  names.add(n); names.add(n + 'f');
}
const list = [...names].sort();
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), 'cuda_math_api.txt'),
  `# CUDA Math API function names, extracted by mathapi.mjs from ${inc} (${files.filter((f) => existsSync(join(inc, f))).join(', ')}) plus the C math names\n` + list.join('\n') + '\n');
console.log(list.length + ' names; e.g. ' + ['__dadd_rn', '__double_as_longlong', 'sincos', '__dsqrt_rn', 'rint', '__fma_rn', 'atomicAdd', '__shfl_down_sync'].map((n) => n + ':' + names.has(n)).join(' '));
