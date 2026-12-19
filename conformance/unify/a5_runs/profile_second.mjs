import {pairBasis} from '/Users/macmini/CIRISHolon-wt/fwd-b/engine/kernel/pair_depth.mjs';
const theta = Math.PI / 24, T = 6 * Math.abs(theta), absQ = 1/3, V = 216, side = 12, limit = 20;
const truncMax = Math.expm1(12 * 1e-18), m = 12, bar = 1e-6;
const out = [];
const emit = o => out.push(JSON.stringify(o));
emit({kind:'meta', instrument:'profile_second.mjs', node:process.version, started:new Date().toISOString()});

function g(u, n) {
  return (1 + absQ) * Math.sqrt(u * n * V * (n + V)) + 2 * absQ * (n + V) * (n * (u - 1) / 2 + n / Math.sqrt(2));
}
function hhat(n, j) {
  const Uj = Math.min(n, 2*j+1, V), Uj1 = Math.min(n, 2*(j+1)+1, V);
  const C = g(Uj, n) / V, R = g(Uj1, n) / V;
  return Math.sqrt(R * C);
}
const hcache = new Map();
function getH(n, j) {
  const key = n + ',' + j;
  if (hcache.has(key)) return hcache.get(key);
  let res;
  try {
    const b = pairBasis(n, 6, j, -1/3);
    if (j < b.norms.length) res = {h: b.norms[j], source: 'enum'};
    else res = {h: hhat(n, j), source: 'K2'};
    if (j >= b.norms.length) process.stderr.write(`NOTE short norms n=${n} j=${j}\n`);
  } catch (e) {
    if (e instanceof RangeError) res = {h: hhat(n, j), source: 'K2'};
    else throw e;
  }
  hcache.set(key, res);
  return res;
}
for (let n = 1; n <= 19; n++) for (let j = 0; j < n && j <= 18; j++) {
  const r = getH(n, j);
  emit({kind:'h', n, j, h:r.h, source:r.source});
}

const bitlen = x => x.toString(2).length;
function ratioToNumber(num, den) {
  if (num === 0n) return 0;
  const s = BigInt(bitlen(den) - bitlen(num) + 64);
  const q = s >= 0n ? (num << s) / den : num / (den << -s);
  return Number(q) * Math.pow(2, -Number(s));
}
function binom(n, k) { let r = 1n; for (let i = 1n; i <= BigInt(k); i++) r = r * (BigInt(n) - BigInt(k) + i) / i; return r; }
function terms(L, N) {
  const a = 216n, b = BigInt(L) ** 3n; // p = a/b exactly
  const t = [];
  for (let n = 0; n <= N - 1; n++) {
    const num = binom(N - 1, n) * a ** BigInt(n) * (b - a) ** BigInt(N - 1 - n);
    t.push(ratioToNumber(num, b ** BigInt(N - 1)));
  }
  return t;
}
function base(n, d) {
  if (d >= n) return 0;
  let lg = (2*d + 2) * Math.log(2*T);
  let s = 0;
  for (let j = 0; j <= d; j++) s += Math.log(getH(n, j).h);
  lg += 2 * s;
  for (let k = 2; k <= 2*d + 2; k++) lg -= Math.log(k);
  return Math.min(2, Math.exp(lg));
}
const samples = [], rows = [];
for (const L of [12, 18, 24]) {
  const N = L ** 3 / 72;
  const t = terms(L, N);
  let tail = 0;
  for (let n = limit; n <= N - 1; n++) tail += t[n];
  for (let d = 1; d <= 19; d++) {
    let omitted = 0, c = 0;
    for (let n = 0; n < limit; n++) {
      const b = base(n, d);
      samples.push({kind:'sample', L, d, n, base:b});
      omitted += t[n] * b;
      c += t[n] * (b + truncMax);
    }
    c += tail;
    const r2 = c * m * m;
    rows.push({kind:'row', L, N, d, omitted, c, r2, meets: r2 <= bar, tail});
  }
}
for (const s of samples) emit(s);
for (const r of rows) emit(r);
emit({kind:'end', finished:new Date().toISOString()});
process.stdout.write(out.join('\n') + '\n');
