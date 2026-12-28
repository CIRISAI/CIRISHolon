// the final law on trial, formed on any file of S5a's rows: node lay10.mjs NAME [--map FILE.json] [--line a,b,c] [--no-rest] [--past NUMBERS.json[:KEY]] [--no-inner] [--no-lag] [--no-arms] [--base law7|law9b]
//   the arms' words of a triple: b * both + c * own + the moved rest's; of a pair: a / 0.5395 of S4s's word + the moved rest's, and law 7's own where a pair keeps it; --past adds 748 numbers to the near third's
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
const T = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', K = T + 'l8/engine/kernel/', D = T + 'crowd/map/', K9 = T + 'k9/engine/kernel/';
const M = await import(K + 'map5a.mjs'), S = await import(K + 'scripts5s.mjs'), args = process.argv.slice(2), name = args[0], opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; }, has = (k) => args.includes(k), J = (f) => JSON.parse(readFileSync(f)), sha = (b) => createHash('sha256').update(b).digest('hex');
const map = opt('--map', K + 'map5a.json'), file = M.readRows(map), old = J(D + 'words5s_46.json'), base = J(K9 + 'words9br.json.raw_1of1.json'), [a, b, c] = opt('--line', '0.935,1.3094,1.4108').split(',').map(Number), rest = has('--no-rest') ? 0 : 1, rows = M.boundOf(file);
const OLD = 0.53950351616699, bound = M.readRows(K + 'map5a.json'), P = base.two.slice().sort((p, q) => p[0] - q[0]), T0 = base.raw.slice().sort((p, q) => p[0] - q[0]), more = existsSync(map + '.raw.json') ? J(map + '.raw.json') : [];
if (has('--no-arms')) M.armed(file, { rows, by: 'none', head: old.head, pairs: Array(file.counts.pairs).fill(0), thirds: Array(file.counts.thirds).fill(0) });
else {
  const pw = opt('--word', null), PW = pw ? J(pw) : null; if (PW && (PW.rows !== rows || PW.thirds.length !== file.counts.thirds)) throw new Error('the past word is of other rows');
  const pairs = old.pairs.map((v, i) => (Math.abs(v - M.rowOf(bound, 'pairs', i).arms) < 1e-12 ? v : (v * a / OLD) + (rest * P[i][1]))), thirds = [...T0, ...more].map(([, x, y, z]) => (b * x) + (c * y) + (rest * z)).map((v, i) => v + (PW ? PW.thirds[i] : 0.0));
  if (thirds.length !== file.counts.thirds || pairs.length !== file.counts.pairs) throw new Error(`words ${thirds.length} ${pairs.length} for ${JSON.stringify(file.counts)}`);
  M.armed(file, { rows, by: `on trial: the line ${a} ${b} ${c}`, head: old.head, pairs, thirds });
}
if (!has('--no-inner')) { const t = J(D + 'inner5s.json'); M.innered(file, { rows, by: t.by, pairs: t.pairs }); }
if (!has('--no-lag')) { const t = J(D + 'lag5s.json'), L = t.pairs.map((q, k) => { const r = M.rowOf(file, 'pairs', k); return r.solve + r.limit + r.step > 25 || Math.hypot(r.c[9] - r.c[0], r.c[10] - r.c[1], r.c[11] - r.c[2]) * 0.529177210903 > 7.5 ? [0, 0] : q; }); M.lagged(file, { rows, by: t.by, pairs: L }); }
const m = S.fresh(new WebAssembly.Module(readFileSync(K + 'kernel_s5a.wasm'))); m.X.m_boot(); m.X.k_reset(); const own = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376));
const cost = M.formed(m, file); console.log(name, 'line', a, b, c, 'rows', JSON.stringify(file.counts), 'formed', JSON.stringify(cost));
for (const q of ['pairs', 'thirds', 'wide']) console.log(' ', q, 'left a shell', M.leftOf(m, q).shells.map((x) => x.toFixed(3)).join(' '));
const past = opt('--past', null);
if (past) { const [f, key] = past.split(':'), all = J(f), v = key ? all[key] : all; if (v.length !== S.PLACES.length) throw new Error('748 numbers'); const at = [0, 784, 1184, 1409], n = [28, 20, 15, 5]; S.PLACES.forEach(([k, x, y], q) => { for (const [p, r] of x === y ? [[x, y]] : [[x, y], [y, x]]) { const o = S.SNUM5 + 128 + (8 * (at[k] + (p * n[k]) + r)); m.d.setFloat64(o, m.d.getFloat64(o, true) + v[q], true); } }); m.d.setBigUint64(S.SNUM5 + S.DIGEST, BigInt.asUintN(64, m.X.s_hash()), true); }
console.log('  digest', S.recordOf(m).digest.toString(16), 'its own hash', BigInt.asUintN(64, m.X.s_hash()).toString(16));
const record = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376)), walk = readFileSync(D + 'kernel_s5g_4.wasm'), at = walk.indexOf(own); if (at < 0 || walk.indexOf(own, at + 1) >= 0) throw new Error('the record has no one place in the walk\'s module');
const out = Buffer.from(walk); record.copy(out, at); writeFileSync(`${D}ten/${name}.wasm`, out); console.log('  sha256', sha(out));
