// drawer.mjs: the drawer's own refusal() and tile() over the reader's marks; and memory snapshots
// around the four pointer exports.
import { readFileSync } from 'node:fs';
const { loadKernel } = await import('/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/docs/holon-draw/kernel.js');
const k = await loadKernel(readFileSync(process.argv[2]), { marksPtrExport: 'rs_marks_ptr', countExport: 'rs_mark_count' });
const K = k.exports;
function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function randomState(L, seed) { const g = mulberry(seed), f = new Float64Array(12 * L ** 3); for (let i = 0; i < f.length; i++) f[i] = g() - 0.5; let s = 0; for (let i = 0; i < f.length; i++) s = s + f[i] * f[i]; const c = 1 / Math.sqrt(s); for (let i = 0; i < f.length; i++) f[i] = f[i] * c; return f; }
const TH = Math.PI / 24;
const snap = () => new BigUint64Array(K.memory.buffer).slice();
const diff = (a) => { const b = new BigUint64Array(K.memory.buffer); let n = 0; for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) n++; return n; };
K.rd_init(18, 3, 0, 1, TH, -1 / 3, 0.25); K.rd_set_origin(1, 1, 0, 2); K.rd_set_origin(2, 2, 1, 0);
new Float64Array(K.memory.buffer, K.rd_field_ptr(0), 12 * 5832).set(randomState(18, 60)); K.rd_view();
const out = [];
for (const [cap, j, what, scale] of [[64, 0, 0, 0.055], [2048, 0, 0, 0.055], [512, 0, 0, 0.055], [513, 0, 0, 0.055], [2048, 1, 1, 0.1], [100, 1, 2, 0.1], [2048, 2, 1, 0.1], [3, 2, 2, 0.1], [2048, 0, 0, 1e300], [2048, 1, 2, 1e39]]) {
  const n = K.rd_marks(cap, j, what, scale); const r = k.refusal(); const t = k.tile();
  out.push(`rd_marks(${cap},${j},${what},${scale}) -> ${n}: refusal ${r ? JSON.stringify(r) : 'null'}; tile batches ${t.length}, kind ${t[0]?.kind}, coarse ${t[0]?.coarse}`);
}
for (const [name, args] of [['rd_header_ptr', []], ['rd_field_ptr', [0]], ['rd_field_ptr', [4]], ['rd_view_ptr', [1]], ['rd_view_ptr', [0]], ['rd_hopcode', [7]], ['rd_hopcode', [15]], ['rd_hopcode', [-1]]]) { const s = snap(); const v = K[name](...args); out.push(`${name}(${args}) -> ${v}, words changed ${diff(s)}`); }
console.log(out.join('\n'));
