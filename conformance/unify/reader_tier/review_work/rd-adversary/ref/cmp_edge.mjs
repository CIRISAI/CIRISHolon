// cmp_edge.mjs: edge cases the contract's text has to fix, kernel against myref.mjs.
import { readFileSync } from 'node:fs';
import { Ref, OPT, cis } from './myref.mjs';
for (const a of process.argv.slice(3)) { const [k, v] = a.split('='); OPT[k] = v === 'true' ? true : v === 'false' ? false : v; }
const K = (await WebAssembly.instantiate(readFileSync(process.argv[2]), {})).instance.exports;
const R = new Ref();
const kb = (p, n) => new Uint8Array(K.memory.buffer, p, n), rb = (p, n) => new Uint8Array(R.buf, p, n);
const diff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function randomState(L, seed) { const g = mulberry(seed), f = new Float64Array(12 * L ** 3); for (let i = 0; i < f.length; i++) f[i] = g() - 0.5; let s = 0; for (let i = 0; i < f.length; i++) s = s + f[i] * f[i]; const c = 1 / Math.sqrt(s); for (let i = 0; i < f.length; i++) f[i] = f[i] * c; return f; }
const both = (name, ...a) => { const x = K[name](...a), y = R[name](...a); return Object.is(x, y) ? `${x}` : `kernel ${x} ref ${y}`; };
const fields = () => { let d = 0; for (let j = 0; j < R.tiers(); j++) { const t = R.t(j); d += diff(kb(t.src, 96 * t.vol), rb(t.src, 96 * t.vol)) + diff(kb(t.dst, 96 * t.vol), rb(t.dst, 96 * t.vol)); } return d; };
const put = (f) => { new Float64Array(K.memory.buffer, K.rd_field_ptr(0), f.length).set(f); new Float64Array(R.buf, R.rd_field_ptr(0), f.length).set(f); };
const out = [];
// (a) cis(-0): rd_init with theta 0 and q < 0 makes theta*q = -0
out.push('rd_init(12,1,0,1,0,-1/3,0): ' + both('rd_init', 12, 1, 0, 1, 0, -1 / 3, 0) + '; ROT bytes differing ' + diff(kb(0x2e8040, 64), rb(0x2e8040, 64)) + '; kernel ROT row 0 t,s = ' + Array.from(new Float64Array(K.memory.buffer, 0x2e8040, 2)).map((v) => Object.is(v, -0) ? '-0' : String(v)).join(','));
// (b) the twist at -0
K.fd_set_twist(-0, 0, -0); R.setTwist(-0, 0, -0); out.push('fd_set_twist(-0,0,-0): TW bytes differing ' + diff(kb(0x2e8000, 48), rb(0x2e8000, 48)));
// (c) rd_shift with w = side, both directions, a twist on; and tier 3 of the largest stack
K.fd_set_twist(0.3, -0.7, 1.1); R.setTwist(0.3, -0.7, 1.1);
put(randomState(12, 5));
for (const [ax, inv] of [[0, 0], [1, 1], [2, 0], [2, 1]]) out.push(`rd_shift(0,${ax},12,${inv}) ` + both('rd_shift', 0, ax, 12, inv) + ' fields ' + fields());
out.push('rd_init 54x4 ' + both('rd_init', 54, 4, 15, 2, Math.PI / 24, -1 / 3, 0.25)); K.fd_set_twist(0.3, -0.7, 1.1); R.setTwist(0.3, -0.7, 1.1);
put(randomState(54, 6)); out.push('rd_sync ' + both('rd_sync') + ' fields ' + fields());
for (const [w, ax, inv] of [[1, 0, 0], [2, 1, 1], [2, 2, 0], [1, 2, 1]]) out.push(`rd_shift(3,${ax},${w},${inv}) ` + both('rd_shift', 3, ax, w, inv) + ' fields ' + fields());
out.push('rd_encounter(3,1) ' + both('rd_encounter', 3, 1) + ' fields ' + fields());
out.push('rd_hop(40) ' + both('rd_hop', 40) + ' fields ' + fields() + ' header ' + diff(kb(0x300000, 256), rb(0x300000, 256)));
// (d) a tiny axis: bits agree, the turn is not unitary
out.push('rd_read(0,1e-160,0,0,0.3) ' + both('rd_read', 0, 1e-160, 0, 0, 0.3) + ' fields ' + fields() + ' table ' + diff(kb(0x301000, 48), rb(0x301000, 48)) + ' (table order of the reference: ' + OPT.readTableOrder + ')');
const ax = new Float64Array(K.memory.buffer, 0x301000, 6); out.push('  kernel table after the tiny axis: ' + Array.from(ax).map((v) => v.toPrecision(17)).join(' '));
// (e) mode numbers at the ends of i32, the kick at the edge of angle_ok
out.push('rd_mode(1,-2147483648,2147483647,0,2) ' + both('rd_mode', 1, -2147483648, 2147483647, 0, 2) + ' res ' + diff(kb(0x300020, 32), rb(0x300020, 32)) + ' table ' + diff(kb(0x301000, 864), rb(0x301000, 864)));
out.push('rd_kick(1,0,1,1,1,1048576,1048576) ' + both('rd_kick', 1, 0, 1, 1, 1, 1048576, 1048576) + ' fields ' + fields() + ' table ' + diff(kb(0x301000, 864), rb(0x301000, 864)));
out.push('rd_kick(2,2,0,0,0,-1048576,-1048576) ' + both('rd_kick', 2, 2, 0, 0, 0, -1048576, -1048576) + ' fields ' + fields());
console.log(out.join('\n'));
