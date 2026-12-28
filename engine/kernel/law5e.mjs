// One verb: another law's numbers in the pass's module (briefs/KEPT.md, part 8). A law of this tier is one record of
// 25,376 bytes on one page of the module; its last eight are the digest of the rest. The verb finds the one place in
// the module's bytes that holds the record it stands on, writes the new one there, and asks the new module itself
// for the digest of what it holds and to lay the law by it.
// usage: node law5e.mjs lay LAW [--module FILE] --out FILE      (from engine/kernel)
//        node law5e.mjs say FILE                                the digest of the law that a module or a record holds
//        node law5e.mjs folder DIR LAW EDITION [SCALE]          a law's folder: law.bin, law.json and its module
//        node law5e.mjs stand DIR                               lays the folder's module of its law.bin where none stands
//        node law5e.mjs test LAW                                its test: 40 steps of 240 waters under the spread
//   LAW       a module of the tier (its record is read from its memory), or a file of the record's 25,376 bytes
//   --module  the module that takes the record, water_runs/sheet/kernel_row5e.wasm
// Nothing outside the record's bytes moves, and the module's length stays: `lay` says both.
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const AT = 0xAF60000, BYTES = 25376, OWN = '0x7f9d1a3a6df4f7e3';   // the record's page, its length, law 7's digest
const me = fileURLToPath(import.meta.url), HERE = dirname(me), ROWS = join(HERE, 'water_runs', 'sheet', 'kernel_row5e.wasm');
const hex = (x) => `0x${BigInt.asUintN(64, x).toString(16).padStart(16, '0')}`;
const isModule = (b) => b.length > 8 && b.readUInt32LE(0) === 0x6d736100;
const exportsOf = (bytes) => new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
export const shaOf = (bytes) => createHash('sha256').update(bytes).digest('hex');
// FNV-1a 64 of a record's bytes but its last eight, and the word that stands there
const fnv = (b) => { let h = 0xcbf29ce484222325n; for (const x of b) h = BigInt.asUintN(64, (h ^ BigInt(x)) * 0x100000001b3n); return h; };
export function digestOf(rec) {
  if (rec.length !== BYTES) throw new Error(`a record has ${BYTES} bytes, and this has ${rec.length}`);
  const says = rec.readBigUInt64LE(BYTES - 8), is = fnv(rec.subarray(0, BYTES - 8));
  if (says !== is) throw new Error(`the record's digest is ${hex(says)} and its bytes give ${hex(is)}`);
  return hex(is);
}
// the record of a module, from its memory, or a file that is one
export function recordOf(bytes) {
  const rec = isModule(bytes) ? Buffer.from(Buffer.from(exportsOf(bytes).memory.buffer, AT, BYTES)) : Buffer.from(bytes);
  digestOf(rec);
  return rec;
}
// the places in the module's bytes where its own record stands
export function placesOf(bytes, rec) {
  const at = [];
  for (let i = bytes.indexOf(rec); i >= 0; i = bytes.indexOf(rec, i + 1)) at.push(i);
  return at;
}
// the module asked: it lays the law by the digest that it forms of what it holds
export function asks(bytes) {
  const X = exportsOf(bytes);
  X.m_boot(); X.k_reset();
  const hash = X.s_hash(), r = X.s_law(7, 0, hash);
  if (r !== 0) throw new Error(`the module refuses its law: ${r}, reason ${X.s_reason()}`);
  return hex(hash);
}
export function laid(bytes, rec) {
  const want = digestOf(rec), old = recordOf(bytes), at = placesOf(bytes, old);
  if (at.length !== 1) throw new Error(`the module's record stands at ${at.length} places of its bytes, and one is asked`);
  const to = Buffer.from(bytes);
  rec.copy(to, at[0]);
  const has = asks(to);
  if (has !== want) throw new Error(`the module says ${has} and the record is ${want}`);
  return { bytes: to, at: at[0], from: digestOf(old), digest: want };
}

// ---- the test -----------------------------------------------------------------------------------------------------
// 240 waters of ice at 23 angstrom, 40 steps of 5 fs at 300 K, coins, each molecule's own widths, baths of 10 and 40
// a ps, step by step: the state's digest, the potential, the heat of travel and the two sides. The spread page's own
// digest is left out, for a law's module of the plain spread tier keeps no sums there
async function walk(bytes) {
  const G = await import('./scripts5e.mjs'), m = G.seven(new WebAssembly.Module(bytes)), { X } = m, out = [];
  G.column(m, 2, 300.0, { side: 23.0, rise: 23.0 * (Math.sqrt(3) / 5.0), head: 10.0 });
  if (X.o_beat(0.005, 1, 1) !== 0) throw new Error('o_beat refused');
  G.spread(m, { seed: 53, widths: 'own', kelvin: 300, keep: 200, bath: [10, 40] });
  for (let i = 0; i < 40; i++) {
    if (X.k_steps(1) !== 0) throw new Error(`k_steps refused at step ${i + 1}`);
    out.push(G.record(m, 0).filter((_, f) => G.FIELDS[f] !== 'g_digest').map(String).join(' '));
  }
  return out;
}
async function test(file) {
  const say = (ok, s) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${s}`); if (!ok) process.exitCode = 1; };
  // a record alone is walked beside the plain spread tier's module, kernel_s5g.wasm, that takes it
  const given = readFileSync(file), rec = recordOf(given), base = readFileSync(ROWS), l = laid(base, rec);
  const law = isModule(given) ? given : laid(readFileSync(join(HERE, 'kernel_s5g.wasm')), rec).bytes;
  const apart = [...base.keys()].filter((i) => base[i] !== l.bytes[i]);
  say(base.length === l.bytes.length && apart[0] >= l.at && apart.at(-1) < l.at + BYTES, `L1 the module takes ${l.digest} `
    + `at byte ${l.at}: ${apart.length} bytes move, all inside the record's ${BYTES}`);
  const back = laid(l.bytes, recordOf(base));
  say(back.bytes.equals(base), 'L2 law 7 laid again gives the module as it was, byte for byte');
  const [a, b, own] = await Promise.all([l.bytes, law, base].map(walk)), same = (p, q) => p.every((x, i) => x === q[i]);
  say(same(a, b), `L3 40 steps of 240 waters under the spread are the law's own module's by bits: ${a.at(-1).split(' ')[2]}`);
  say(!same(a, own), `L4 and are not law 7's: ${own.at(-1).split(' ')[2]}`);
  // the planted fault: one byte of the record left as law 7's. The verb refuses it by its digest; written past the
  // verb, the module's own digest and the walk tell it
  const old = recordOf(base), k = [...rec.keys()].filter((i) => i < BYTES - 8 && rec[i] !== old[i])[1000], bad = Buffer.from(rec);
  bad[k] = old[k];
  let refused = null;
  try { laid(base, bad); } catch (e) { refused = e.message; }
  say(refused !== null, `P1 a record with byte ${k} left as law 7's is refused: ${refused}`);
  const slip = Buffer.from(l.bytes); slip[l.at + k] = old[k];
  let told = null;
  try { told = asks(slip); } catch (e) { told = e.message; }
  say(told !== l.digest, `P2 written past the verb the module itself says ${told}`);
  // and where the digest is formed again over the same slip, the module takes it and the walk tells it
  const tried = [0.25, 0.5, 0.75].map((x) => {
    const w = [...Array((BYTES - 8) / 8).keys()].filter((i) => !rec.subarray(8 * i, (8 * i) + 8).equals(old.subarray(8 * i, (8 * i) + 8)));
    const i = w[Math.floor(x * w.length)], by = [6, 5, 4, 3, 2, 1, 0].map((q) => (8 * i) + q).find((q) => rec[q] !== old[q]);
    const c = Buffer.from(rec); c[by] = old[by]; c.writeBigUInt64LE(fnv(c.subarray(0, BYTES - 8)), BYTES - 8);
    return laid(base, c).bytes;
  });
  const felt = (await Promise.all(tried.map(walk))).filter((t) => !same(t, b)).length;
  say(felt > 0, `P3 with the digest formed over the slip the module takes it, and the walk leaves the law's bits: ${felt} of ${tried.length} bytes tried`);
}

if (process.argv[1] && resolve(process.argv[1]) === me) {
  const argv = process.argv.slice(2), flag = (n, or) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : or);
  const [verb, file] = argv, put = (f, b) => { writeFileSync(`${f}.${process.pid}`, b); renameSync(`${f}.${process.pid}`, f); };
  if (verb === 'say' && file) { const b = readFileSync(file); console.log(`${digestOf(recordOf(b))} ${isModule(b) ? `the module says ${asks(b)}` : 'a record'}`); }
  else if (verb === 'test' && file) await test(file);
  else if (verb === 'folder' && argv.length >= 4) {
    const [, dir, from, edition, scale = '1'] = argv, l = laid(readFileSync(ROWS), recordOf(readFileSync(from))), f = join(dir, 'law.json');
    const its = { digest: l.digest, edition, module: 'kernel.wasm', sha256: shaOf(l.bytes), of: shaOf(readFileSync(ROWS)), scale: Number(scale) };
    if (existsSync(f) && JSON.stringify(JSON.parse(readFileSync(f, 'utf8'))) !== JSON.stringify(its)) throw new Error(`${dir} is another law's folder, another edition's or another scale's: ${f}`);
    put(join(dir, 'law.bin'), recordOf(readFileSync(from))); put(join(dir, 'kernel.wasm'), l.bytes); put(f, `${JSON.stringify(its)}\n`);
    console.log(`${dir}: ${l.digest}, edition ${edition}, scale ${scale}; its module's sha256 ${its.sha256}`);
  } else if (verb === 'stand' && file) {
    const its = JSON.parse(readFileSync(join(file, 'law.json'), 'utf8')), f = join(file, its.module);
    if (!existsSync(f) || shaOf(readFileSync(f)) !== its.sha256) put(f, laid(readFileSync(ROWS), recordOf(readFileSync(join(file, 'law.bin')))).bytes);
    const has = shaOf(readFileSync(f)), says = asks(readFileSync(f));
    if (has !== its.sha256 || says !== its.digest) throw new Error(`${f}: sha256 ${has}, law ${says}; law.json asks ${its.sha256} and ${its.digest}`);
    console.log(`${f}: ${says}, edition ${its.edition}, scale ${its.scale}`);
  }
  else if (verb === 'lay' && file && flag('--out')) {
    const l = laid(readFileSync(flag('--module', ROWS)), recordOf(readFileSync(file)));
    writeFileSync(flag('--out'), l.bytes);
    console.log(`${flag('--out')}: ${l.digest} in the place of ${l.from}, at byte ${l.at}; the module says so itself; sha256 ${shaOf(l.bytes)}`);
  } else { console.log('usage: node law5e.mjs lay LAW [--module FILE] --out FILE | say FILE | test LAW'); process.exit(2); }
}
