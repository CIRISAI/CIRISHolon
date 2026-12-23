import { readFileSync } from 'node:fs';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
const f = new Float64Array(e.memory.buffer);
const TW = 0x2e8000/8, ROT = 0x2e8040/8;
let worst = 0, worstx = 0, n = 0;
let seed = 99; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
for (const scale of [1e-3, 1, 10, 1000, 1048576]) for (let i = 0; i < 20000; i++) {
  const x = (rnd()*2-1)*scale; if (e.fd_set_twist(x, 0, 0)) throw new Error('rej');
  const d = Math.max(Math.abs(f[TW]-Math.cos(x)), Math.abs(f[TW+1]-Math.sin(x))); n++; if (d > worst) { worst = d; worstx = x; }
}
console.log('cis vs Math.cos/sin over', n, 'angles up to 2^20: worst abs diff', worst.toExponential(3), 'at x=', worstx);
e.fd_init(6, 1, Math.PI/24, -1/3, 0.25);
console.log('ROT spin layer [t,s,sign,0]=', Array.from(f.slice(ROT, ROT+4)), ' expected tan(a/2), sin a for a=theta*q=', Math.PI/24*(-1/3), ':', Math.tan(Math.PI/24*(-1/3)/2), Math.sin(Math.PI/24*(-1/3)));
console.log('ROT copy layer [t,s,sign,0]=', Array.from(f.slice(ROT+4, ROT+8)), ' expected for a=theta*mix=', Math.PI/24*0.25, ':', Math.tan(Math.PI/24*0.25/2), Math.sin(Math.PI/24*0.25));
console.log('TW after fd_init:', Array.from(f.slice(TW, TW+6)));
e.fd_init(6, 1, 3.0, 1, 1); console.log('alpha=3.0 rad (cos<0): ROT=', Array.from(f.slice(ROT, ROT+4)), ' -> hemisphere-reduced: tan((3-pi)/2)=', Math.tan((3-Math.PI)/2), 'sin(3-pi)=', Math.sin(3-Math.PI));
// givens exactness: check effective 2x2 for alpha = 3.0 using one site
e.fd_init(2, 2, 3.0, 1, 0); e.fd_set_cell(0,0,0,0,0,1,0);
// one beat too complex; instead verify unitarity numerically after 1 beat
e.fd_beat(1); console.log('norm2 after 1 STEP beat with alpha_spin=3.0:', e.fd_norm2());
// constants
console.log('THETA hex 0x1.0c152382d7365p-3 =', 0x10c152382d7365 / 2**52 / 8, ' pi/24 =', Math.PI/24, ' equal:', (0x10c152382d7365 / 2**52 / 8) === Math.PI/24);
console.log('CENC==cos(pi/24):', 0.9914448613738104 === Math.cos(Math.PI/24), ' SENC==sin(pi/24):', 0.13052619222005157 === Math.sin(Math.PI/24), ' INVROOT27==1/sqrt(27):', 0.19245008972987526 === 1/Math.sqrt(27), ' C^2+S^2-1=', 0.9914448613738104**2 + 0.13052619222005157**2 - 1);
console.log('2/pi const', 0.63661977236758134308 === 2/Math.PI, ' pi/2 hi+lo', 1.57079632673412561417 + 6.07710050650619224932e-11, Math.PI/2);
