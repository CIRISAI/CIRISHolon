// is $l1_sincos odd/even bit for bit: sin(-x) == -sin(x), cos(-x) == cos(x)? counts only
import { readFileSync } from 'node:fs';
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(process.argv[2])), {}).exports;
const bb = new BigUint64Array(2), ff = new Float64Array(bb.buffer);
let s = 0x1234567n, bad = 0, n = +process.argv[3];
const rnd = () => { s = (s * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn; return Number(s >> 11n) / 9007199254740992; };
for (let i = 0; i < n; i++) {
  const x = (2 * rnd() - 1) * 63.9 * (i % 3 === 0 ? rnd() ** 4 : 1);
  const [a, b] = X.t_sincos(x); const [c, d] = X.t_sincos(-x);
  ff[0] = a; ff[1] = -c; const s1 = bb[0] === bb[1]; ff[0] = b; ff[1] = d; const s2 = bb[0] === bb[1];
  if (!s1 || !s2) bad++;
}
console.log(`sincos symmetry: ${n} arguments in (-64, 64), ${bad} not bit-symmetric`);
