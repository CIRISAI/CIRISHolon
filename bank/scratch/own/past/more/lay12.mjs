// a trial law: the final law's module with the near third's 748 numbers moved by a step: node lay12.mjs STEP.json OUT.wasm [SHARE 1]
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const T = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', K = T + 'walks/k/engine/kernel/', S = await import(K + 'scripts5s.mjs'), G = await import(K + 'grow5s.mjs');
const [step, to, share = '1'] = process.argv.slice(2), dc = JSON.parse(readFileSync(step)), AT = 355999, LEN = 25376, file = Buffer.from(readFileSync(T + 'm31/k_w1.wasm')), rec = Buffer.from(file.subarray(AT, AT + LEN)), d = new DataView(rec.buffer, rec.byteOffset, LEN);
const fnv = (b) => { let h = 0xcbf29ce484222325n; for (const x of b) { h ^= BigInt(x); h = (h * 0x100000001b3n) & 0xffffffffffffffffn; } return h; };
const was = d.getBigUint64(25368, true); let kind = null;
const words = (b) => { let h = 0xcbf29ce484222325n; for (let i = 0; i < b.length; i += 8) { h ^= b.readBigUInt64LE(i); h = (h * 0x100000001b3n) & 0xffffffffffffffffn; } return h; };
for (const [n, f] of [['bytes', fnv], ['words', words]]) if (f(rec.subarray(0, 25368)) === was) kind = [n, f];
console.log('digest', was.toString(16), 'kept by', kind?.[0] ?? 'another sum');
const at = []; let o = 128; for (const n of S.KINDS) { at.push([o, n]); o += 8 * n * n; }
let most = 0; S.PLACES.forEach(([k, a, b], q) => { const [p, n] = at[k]; for (const [i, j] of a === b ? [[a, b]] : [[a, b], [b, a]]) { const w = p + (8 * ((i * n) + j)), x = d.getFloat64(w, true); d.setFloat64(w, x + (Number(share) * dc[q]), true); most = Math.max(most, Math.abs(Number(share) * dc[q])); } });
if (kind) d.setBigUint64(25368, kind[1](rec.subarray(0, 25368)), true); rec.copy(file, AT); writeFileSync(to, file);
const m = G.start(new WebAssembly.Module(readFileSync(to)), 7), r = S.recordOf(m); console.log('largest step', most.toFixed(5), 'digest now', r.digest.toString(16), 'C9', r.head.c9, 'sha256', createHash('sha256').update(file).digest('hex').slice(0, 16));
