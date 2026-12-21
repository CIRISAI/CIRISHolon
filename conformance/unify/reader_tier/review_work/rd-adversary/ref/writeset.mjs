// writeset.mjs: for each rd_ call, which bytes of the module's memory change, grouped by region.
// Refusals must change nothing (rd_marks excepted, by its rule). Below 0x300000 only the named family
// regions may change.
import { readFileSync } from 'node:fs';
const K = (await WebAssembly.instantiate(readFileSync(process.argv[2]), {})).instance.exports;
const mem = () => new BigUint64Array(K.memory.buffer);
function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function randomState(L, seed) { const g = mulberry(seed), f = new Float64Array(12 * L ** 3); for (let i = 0; i < f.length; i++) f[i] = g() - 0.5; let s = 0; for (let i = 0; i < f.length; i++) s = s + f[i] * f[i]; const c = 1 / Math.sqrt(s); for (let i = 0; i < f.length; i++) f[i] = f[i] * c; return f; }
const REG = [
  ['count/cap 16..23', 16, 24], ['family header other', 0, 0x100], ['STAGE 0x15000+208', 0x15000, 0x150d0], ['MARKS', 0x20000, 0x20000 + 2048 * 52],
  ['TW', 0x2e8000, 0x2e8030], ['ROT', 0x2e8040, 0x2e8080], ['fd field A', 0x40000, 0x184000], ['fd field B', 0x190000, 0x2d4000],
  ['family other', 0, 0x300000], ['RDH', 0x300000, 0x300100], ['RDTAB', 0x301000, 0x301360], ['RDHEAP', 0x302000, 0x30a010],
  ['reader regions', 0x310000, 0x2250000], ['reader gaps', 0x300000, 0x2250000]];
function regionOf(addr) { for (const [n, a, b] of REG) if (addr >= a && addr < b) return n; return 'none'; }
function changes(before) { const now = mem(), set = {}; for (let i = 0; i < now.length; i++) if (now[i] !== before[i]) { const r = regionOf(8 * i); set[r] = (set[r] ?? 0) + 1; } return set; }
const TH = Math.PI / 24, Q = -1 / 3, MIX = 0.25;
const lines = [];
const call = (name, ...a) => { const before = mem().slice(); const ret = K[name](...a); const c = changes(before); lines.push(`${name}(${a.map((v) => typeof v === 'number' && !Number.isInteger(v) ? v.toPrecision(3) : v).join(',')}) -> ${ret}  ${JSON.stringify(c)}`); return ret; };
// no stack yet
for (const [n, a] of [['rd_hop', [3]], ['rd_hop_inv', [3]], ['rd_view', []], ['rd_sync', []], ['rd_defect', [1]], ['rd_mode', [0, 0, 0, 0, 0]], ['rd_kick', [0, 0, 0, 0, 0, 0.1, 0]], ['rd_read', [0, 1, 0, 0, 0.1]], ['rd_marks', [10, 0, 0, 1]], ['rd_shift', [0, 0, 1, 0]], ['rd_encounter', [0, 0]], ['rd_set_origin', [1, 0, 0, 0]]]) call(n, ...a);
K.fd_init(12, 1, TH, Q, MIX); new Float64Array(K.memory.buffer, K.fd_field_ptr(), 12 * 1728).set(randomState(12, 3));
call('rd_init', 18, 3, 1, 1, TH, Q, MIX);
new Float64Array(K.memory.buffer, K.rd_field_ptr(0), 12 * 5832).set(randomState(18, 4));
const fdg = () => [K.fd_side(), K.fd_volume(), K.fd_field_bytes(), K.fd_field_ptr()].join(',');
const g0 = fdg();
for (const [n, a] of [['rd_set_origin', [1, 1, 2, 0]], ['rd_view', []], ['rd_sync', []], ['rd_hop', [7]], ['rd_hop_inv', [2]], ['rd_shift', [1, 2, 2, 0]], ['rd_encounter', [2, 1]], ['rd_defect', [2]], ['rd_mode', [1, 1, 2, 3, 1]], ['rd_kick', [0, 1, 1, 0, 2, 0.2, 0.1]], ['rd_read', [2, 1, 1, 1, 0.2]], ['rd_marks', [100, 1, 2, 0.1]], ['rd_marks', [7, 0, 0, 0.1]], ['rd_marks', [10, 3, 0, 1]],
  ['rd_init', [18, 3, 1, 3, TH, Q, MIX]], ['rd_init', [17, 1, 0, 0, TH, Q, MIX]], ['rd_set_origin', [1, 3, 0, 0]], ['rd_shift', [0, 0, 19, 0]], ['rd_shift', [0, 0, 0, 0]], ['rd_encounter', [0, 2]], ['rd_defect', [0]], ['rd_mode', [0, 0, 0, 0, 3]], ['rd_kick', [0, 0, 0, 0, 0, 2e6, 0]], ['rd_read', [0, 0, 0, 0, 0.1]], ['rd_read', [0, NaN, 0, 1, 0.1]], ['rd_hop', [-5]], ['rd_hop_inv', [0]]]) call(n, ...a);
lines.push(`family field globals before ${g0}, after ${fdg()}`);
console.log(lines.join('\n'));
