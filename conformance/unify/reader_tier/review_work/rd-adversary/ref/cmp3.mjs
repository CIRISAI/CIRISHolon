// cmp3.mjs: run G-RD3's script (as the contract words it) on the prototype kernel and on myref.mjs,
// compare every named region byte for byte after every step. usage: node cmp3.mjs kernel.wasm [opt=value ...]
import { readFileSync } from 'node:fs';
import { Ref, OPT } from './myref.mjs';
for (const a of process.argv.slice(3)) { const [k, v] = a.split('='); OPT[k] = v === 'true' ? true : v === 'false' ? false : v; }
const K = (await WebAssembly.instantiate(readFileSync(process.argv[2]), {})).instance.exports;
const TH = Math.PI / 24, Q = -1 / 3, MIX = 0.25;
// the random state of section 8, from the text
function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function randomState(L, seed) { const g = mulberry(seed), f = new Float64Array(12 * L ** 3); for (let i = 0; i < f.length; i++) f[i] = g() - 0.5; let s = 0; for (let i = 0; i < f.length; i++) s = s + f[i] * f[i]; const c = 1 / Math.sqrt(s); for (let i = 0; i < f.length; i++) f[i] = f[i] * c; return f; }
const kb = (p, n) => new Uint8Array(K.memory.buffer, p, n);
const rb = (R, p, n) => new Uint8Array(R.buf, p, n);
const diff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
const report = [];
function compare(R, label, what) {
  const out = {};
  const tiers = R.tiers();
  if (what.includes('header')) out.header = diff(kb(0x300000, 256), rb(R, 0x300000, 256));
  if (what.includes('fields')) { let d = 0; for (let j = 0; j < tiers; j++) { const t = R.t(j); d += diff(kb(t.src, 96 * t.vol), rb(R, t.src, 96 * t.vol)) + diff(kb(t.dst, 96 * t.vol), rb(R, t.dst, 96 * t.vol)); } out.fields = d; }
  if (what.includes('views')) { let d = 0; for (let j = 1; j < tiers; j++) { const t = R.t(j); d += diff(kb(t.view, 192 * t.vol), rb(R, t.view, 192 * t.vol)); } out.views = d; }
  if (what.includes('table')) out.table = diff(kb(0x301000, 864), rb(R, 0x301000, 864));
  if (what.includes('twrot')) out.twrot = diff(kb(0x2e8000, 128), rb(R, 0x2e8000, 128));
  if (what.includes('marks')) { const n = new DataView(K.memory.buffer).getInt32(16, true); out.marks = diff(kb(0x20000, 52 * n), rb(R, 0x20000, 52 * n)) + diff(kb(16, 8), rb(R, 16, 8)); }
  const bad = Object.values(out).reduce((a, b) => a + b, 0);
  report.push(`${label}: ${JSON.stringify(out)}`);
  return bad;
}
const stacks = [
  { side: 18, tiers: 3, mask: 5, sch: 1, tw: [0.3, -0.7, 1.1], org: [[1, 2, 0], [2, 0, 1]] },
  { side: 18, tiers: 3, mask: 7, sch: 0, tw: null, org: [] },
  { side: 12, tiers: 2, mask: 1, sch: 2, tw: [1.9, 0.4, -2.2], org: [[2, 2, 2]] },
  { side: 54, tiers: 4, mask: 0, sch: 1, tw: [0.05, 0.02, -0.03], org: [[1, 0, 2], [0, 1, 1], [2, 2, 0]] },
];
let total = 0;
const R = new Ref();
stacks.forEach((S, si) => {
  const both = (name, ...a) => { const x = K[name](...a), y = R[name](...a); if (!Object.is(x, y)) { total++; report.push(`  return of ${name}(${a.join(',')}): kernel ${x} ref ${y}`); } return x; };
  both('rd_init', S.side, S.tiers, S.mask, S.sch, TH, Q, MIX);
  if (S.tw) { K.fd_set_twist(...S.tw); R.setTwist(...S.tw); }
  S.org.forEach((o, i) => both('rd_set_origin', i + 1, ...o));
  const f = randomState(S.side, 4000 + si);
  new Float64Array(K.memory.buffer, K.rd_field_ptr(0), f.length).set(f); new Float64Array(R.buf, R.rd_field_ptr(0), f.length).set(f);
  const L = `stack ${si} (${S.side}x${S.tiers})`;
  total += compare(R, L + ' init', ['header', 'fields', 'views', 'twrot']);
  both('rd_view'); total += compare(R, L + ' view', ['views']);
  both('rd_sync'); total += compare(R, L + ' sync', ['fields', 'views', 'header']);
  both('rd_hop', S.side === 54 ? 9 : 22); total += compare(R, L + ' hop', ['fields', 'header']);
  for (let j = 1; j < S.tiers; j++) { both('rd_defect', j); total += compare(R, L + ` defect ${j}`, ['header', 'views']); }
  for (let j = 0; j < S.tiers; j++) for (const [m, ax] of [[[0, 0, 0], 0], [[1, -2, 3], 1], [[0, 1, 0], 2], [[-5, 7, 40], 0]]) { both('rd_mode', j, ...m, ax); total += compare(R, L + ` mode ${j} ${m} ${ax}`, ['header', 'table']); }
  for (const j of [0, 1]) for (let a = 0; a < 3; a++) { both('rd_kick', j, a, 1, -2, 3, 0.37 - 0.1 * a, 0.2 * a); total += compare(R, L + ` kick ${j} ${a}`, ['fields', 'table']); }
  both('rd_read', 0, 0.3, -1.1, 0.7, 0.37); total += compare(R, L + ' read 0', ['fields', 'table']);
  both('rd_read', 1, 1, 1, 1, -0.05); total += compare(R, L + ' read 1', ['fields', 'table']);
  both('rd_hop_inv', S.side === 54 ? 5 : 31); total += compare(R, L + ' hop back', ['fields', 'header']);
  for (const [cap, j, what, sc] of [[64, 0, 0, 0.055], [5000, 0, 0, 0.055], [512, 0, 0, 0.055], [513, 0, 0, 0.055], [2048, 1, 1, 0.1], [100, 1, 2, 0.1], [2048, 2, 1, 0.1], [3, 2, 2, 0.1], [0, 0, 0, 0.055]]) {
    if (j >= S.tiers) continue; both('rd_marks', cap, j, what, sc); total += compare(R, L + ` marks ${cap},${j},${what}`, ['marks', 'header']); }
  total += compare(R, L + ' tables', ['twrot']);
});
if (process.env.ALL) console.log(report.join("\n"));
console.log(report.filter((l) => /[1-9]/.test(l.replace(/stack \d \(\d+x\d\)|mode \d [-\d,]+ \d|kick \d \d|defect \d|marks [\d,]+|read \d/g, ''))).join('\n') || 'no difference');
console.log(`OPT ${JSON.stringify(OPT)}: total differing bytes and returns ${total}`);
