// SPEC_S1X amendment 4 section 6: XR3 (1)'s records on the device lane. Every request the host made (the runner's requests: S, R, P)
// runs as one segment of `sxr calls`, one block each, and must give the kernel's answer bit for bit (XR6's comparison): the fidelity
// series and PHI word for word, RHO by the device's FNV digest against the digest of the kernel's words, every call accepted with no
// flag and no refusal. The device table is then written in the kernel table's format (an R answer carries the kernel's words, admitted
// only where the digests are equal), and the host prints its lines from it.
// usage: node dev_r6.mjs <requests> <kernel table> <device table out> <sxr binary> <batch> <workdir>     exit 0 equal, 1 not
import './gpu_guard.mjs';
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
const [reqPath, ktabPath, dtabPath, sxr, batchS, work] = process.argv.slice(2);
const batch = +batchS;
mkdirSync(work, { recursive: true });
rmSync(dtabPath, { force: true });
const ktab = new Map();
for (const l of readFileSync(ktabPath, 'utf8').split('\n')) { if (!l) continue; const i = l.indexOf(' '); ktab.set(l.slice(0, i), l.slice(i + 1)); }
const reqs = readFileSync(reqPath, 'utf8').split('\n').filter((x) => x.length);
const fnv = (words) => { let h = 0xcbf29ce484222325n; for (const w of words) { let b = BigInt('0x' + w); if ((b & 0x7ff0000000000000n) === 0x7ff0000000000000n && (b & 0xfffffffffffffn) !== 0n) b = 0x7ff8000000000000n; for (let i = 0; i < 8; i++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; } } return h.toString(16); };
// one request -> its call list (sxr.cu's ops: subs 0, block 1, vec 2, pure 3, rhoset 4, walk 5, read 6, fid 7, pinrho 11, pinphi 14)
function prog(line) {
  const sp = line.indexOf(' ');
  const key = line.slice(0, sp), t = line.slice(sp + 1).split(' ');
  let i = 0; const kind = t[i++];
  const l = +t[i++], k = [t[i++], t[i++], t[i++]], place = +t[i++], ax = [t[i++], t[i++], t[i++]], ns = +t[i++];
  const subs = t.slice(i, i + 2 * ns); i += 2 * ns;
  const n = 4 * l, nq = 2 * l;
  const c = [`0 ${ns} 0 ${subs.length} ${subs.join(' ')}`, `1 ${l} ${place} 6 ${[...k, ...ax].join(' ')}`];
  if (kind === 'S') {
    const ch = t[i++], h = t[i++], beats = +t[i++];
    c.push(`2 0 0 ${2 * n} ${t.slice(i, i + 2 * n).join(' ')}`); i += 2 * n;
    c.push('3 0 0 0');
    for (let b = 0; b < beats; b++) { c.push(`6 ${ch} ${t[i + b]} 1 ${h}`, '5 0 0 0', '7 0 0 0'); }
  } else if (kind === 'R') {
    const ch = t[i++], s2 = t[i++], h = t[i++];
    c.push(`4 0 0 ${2 * n * n} ${t.slice(i, i + 2 * n * n).join(' ')}`, `6 ${ch} ${s2} 1 ${h}`, '11 0 0 0');
  } else if (kind === 'P') {
    const s2 = t[i++], h = t[i++];
    const e0 = new Array(2 * n).fill('0'); e0[0] = '3ff0000000000000';
    c.push(`2 0 0 ${2 * n} ${e0.join(' ')}`, '3 0 0 0', `6 0 ${s2} 1 ${h}`, '14 0 0 0');
  } else throw new Error('request ' + kind);
  return { key, kind, c, nq };
}
let equal = 0, differ = 0, firstBad = null, segs = 0;
for (let lo = 0; lo < reqs.length; lo += batch) {
  const part = reqs.slice(lo, lo + batch).map(prog);
  const inP = join(work, 'calls.txt'), outP = join(work, 'out.txt');
  writeFileSync(inP, [String(part.length), ...part.flatMap((p) => [String(p.c.length), ...p.c])].join('\n') + '\n');
  const r = spawnSync(sxr, ['calls', inP, outP, '128', '0', '1'], { encoding: 'utf8', timeout: 86400000 });
  if (r.status !== 0) { console.log(`sxr failed (rc ${r.status}): ${(r.stderr || '').trim()}`); process.exit(1); }
  const per = part.map(() => []);
  for (const ln of readFileSync(outP, 'utf8').split('\n')) { if (!ln) continue; const a = ln.split('\t'); per[+a[0]].push([a[1], a[2]]); }
  const rows = [];
  part.forEach((p, s) => {
    segs++;
    const res = per[s];
    const kw = ktab.get(p.key);
    let ok = res.length === p.c.length && res.every(([v, rf]) => v !== 'FLAG' && rf === '0') && kw !== undefined;
    let ans = null;
    if (ok) {
      if (p.kind === 'S') { ans = res.filter((_, j) => j >= 4 && (j - 4) % 3 === 2).map((x) => x[0]).join(' '); ok = res.slice(0, 4).every((x) => x[0] === '1') && ans === kw; }
      else if (p.kind === 'R') { ok = res.slice(0, 4).every((x) => x[0] === '1') && res[4][0] === fnv(kw.split(' ')); ans = kw; }
      else { ans = res[5][0]; ok = res.slice(0, 5).every((x) => x[0] === '1') && ans === kw; }
    }
    if (ok) { equal++; rows.push(p.key + ' ' + ans); } else { differ++; if (!firstBad) firstBad = `${p.key.slice(0, 40)} (${p.kind}): ${JSON.stringify(res.slice(-2))}`; }
  });
  if (rows.length) appendFileSync(dtabPath, rows.join('\n') + '\n');
  console.log(`batch ${lo / batch}: ${part.length} segments; so far ${equal} equal, ${differ} not`);
}
console.log(`XR3 (1) device: ${segs} records; ${equal} equal to the kernel bit for bit (RHO by digest), ${differ} not${firstBad ? ' (first: ' + firstBad + ')' : ''}`);
process.exit(differ ? 1 : 0);
