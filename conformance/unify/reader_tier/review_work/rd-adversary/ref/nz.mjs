// cis(-0.0) with two readings of "nearest": the kernel's ROT after rd_init with theta 0 and q = -1/3.
import { readFileSync } from 'node:fs';
const K = (await WebAssembly.instantiate(readFileSync(process.argv[2]), {})).instance.exports;
K.rd_init(12, 1, 0, 1, 0, -1 / 3, 0);
const show = (v) => (Object.is(v, -0) ? '-0' : String(v));
console.log('kernel ROT row 0 [t, s, sign]:', Array.from(new Float64Array(K.memory.buffer, 0x2e8040, 3)).map(show).join(' '));
function cisWith(nearest, x) { const n = nearest(x * 0.63661977236758134308); const r = (x - n * 1.57079632673412561417) - n * 6.07710050650619224932e-11; return [1, r]; }
const keep = (x) => x; // nearest(-0) = -0
const naive = (x) => Math.floor(x + 0.5); // nearest(-0) = +0
for (const [name, f] of [['keeps the sign', keep], ['floor(x + 0.5)', naive]]) { const [c, r] = cisWith(f, 0 * (-1 / 3)); console.log(`nearest ${name}: r = ${show(r)}, so t = s/(1+c) = ${show(r / 2)}`); }
