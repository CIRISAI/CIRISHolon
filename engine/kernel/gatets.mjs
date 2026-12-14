// SPEC_TS TSG1 (bits), TSG5 (identities on the kernel) and TSG6's module lines (no import, no memory.grow, memory 1786 1786
// before and after). Replays ts_calls/<script>.calls on kernel.wasm with tsframes' table files and compares every record with
// pinsts.json (written by holon-kernel-ref's pints.rs in kernel mode).
// usage: node gatets.mjs <tables_dir> [--wasm kernel.wasm] [--pins pinsts.json] [--scripts sector,net,sixteen,words,refuse]
//                        [--ref <dir of the referee's records>] [--out <dir for the kernel's records>]
// exit 0 green, 1 red; one line per check.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTable } from './tshost.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const tdir = argv[0];
if (!tdir || tdir.startsWith('--')) { console.error('usage: node gatets.mjs <tables_dir> [--wasm f] [--pins f] [--scripts a,b] [--ref dir] [--out dir]'); process.exit(2); }
const wasmPath = opt('--wasm', join(here, 'kernel.wasm'));
const pins = JSON.parse(readFileSync(opt('--pins', join(here, 'pinsts.json')), 'utf8'));
const callsDir = opt('--calls', join(here, 'ts_calls'));
const names = opt('--scripts', 'sector,net,sixteen,words,refuse').split(',');
const refDir = opt('--ref', null);
const outDir = opt('--out', null);
if (outDir) mkdirSync(outDir, { recursive: true });

const bad = [];
const say = (s) => console.log(s);
const wasmBytes = readFileSync(wasmPath);
const mod = new WebAssembly.Module(wasmBytes);
const imports = WebAssembly.Module.imports(mod);
if (imports.length) {
  say(`TSG6 module: imports ${imports.length} (${imports.map((i) => i.module + '.' + i.name).join(', ')}), want none`);
  say('GATETS RED: TSG6 module');
  process.exit(1);
}
const K = new WebAssembly.Instance(mod, {}).exports;
const mem = K.memory;
const pagesBefore = mem.buffer.byteLength / 65536;
const SLOT = K.ts_base(0), OM = K.ts_base(1), SV = K.ts_base(2), H = K.ts_base(3);
const NREC = 35;
const S = { N00RE: 0, N11RE: 6, EXCESS: 8, WORST: 12, NET: 13 };

const fnv = (words) => {
  let h = 0xcbf29ce484222325n;
  for (let b of words) for (let i = 0; i < 8; i++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; }
  return h;
};
const tmp = new DataView(new ArrayBuffer(8));
const f64bits = (x) => { tmp.setFloat64(0, x, true); return tmp.getBigUint64(0, true); };
const bitsF64 = (s) => { tmp.setBigUint64(0, BigInt('0x' + s), true); return tmp.getFloat64(0, true); };
const ZERO = 0n, NZERO = 0x8000000000000000n;
const isZero = (b) => b === ZERO || b === NZERO;

// ---- the tables
const tabCache = new Map();
function table(name) {
  if (tabCache.has(name)) return tabCache.get(name);
  const L = loadTable(join(tdir, name + '.bin'));
  const buf = L.buf, m = L.m;
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const words = [];
  for (let i = 0; i < buf.byteLength; i += 8) words.push(dv.getBigUint64(i, true));
  const t = { m, decays: dv.getFloat64(8, true), bytes: buf.subarray(16), fnv: fnv(words) };
  tabCache.set(name, t);
  return t;
}
{
  let n = 0, wrong = [];
  for (const [name, p] of Object.entries(pins.tables)) {
    const t = table(name); n++;
    if (t.m !== p.m || t.fnv.toString(16).padStart(16, '0') !== p.fnv) wrong.push(name);
  }
  say(`TSG1 tables: ${n - wrong.length}/${n} table files match their pinned m and digest${wrong.length ? ': ' + wrong.join(' ') : ''}`);
  if (wrong.length) bad.push('TSG1 tables');
}

// ---- running a call file
function record(ret, isI32) {
  const dv = new DataView(mem.buffer);
  const r = [isI32 ? BigInt(ret >>> 0) : f64bits(ret)];
  for (let i = 0; i < 32; i++) r.push(dv.getBigUint64(SLOT + 0x100 + 8 * i, true));
  r.push(BigInt(K.ts_refusals() >>> 0));
  r.push(isI32 ? 1n : 0n);
  return r;
}
// a call that traps gives no record of its own: it is recorded as a trap (a record no referee writes) and turns TSG1 red
const TRAP = 0x7ff4dead7ff4deadn;
function run(lines) {
  const recs = [];
  const traps = [];
  const ctx = [];
  let cur = null, prm = null;
  const u8 = () => new Uint8Array(mem.buffer);
  for (const line of lines) {
    const a = line.split(' ');
    let ret = 0, i32 = true;
    try {
    switch (a[0]) {
      case 'I': K.ts_init(); break;
      case 'T': {
        cur = table(a[1]);
        const m = cur.m, b = cur.bytes, U = u8();
        U.set(b.subarray(0, 8 * m), OM); U.set(b.subarray(8 * m, 16 * m), SV); U.set(b.subarray(16 * m, 24 * m), H);
        break;
      }
      case 'W': new DataView(mem.buffer).setFloat64([OM, SV, H][+a[1]] + 8 * +a[2], bitsF64(a[3]), true); break;
      case 'F': ret = K.ts_frames(+a[1], bitsF64(a[2])); break;
      case 'FO': ret = K.ts_frames(cur.m, cur.decays); break;
      case 'P':
        prm = { p: bitsF64(a[1]), kappa: bitsF64(a[2]), t_odd: bitsF64(a[3]), kind: +a[4], w: +a[5], r: +a[6] };
        ret = K.ts_params(prm.p, prm.kappa, prm.t_odd, prm.kind, prm.w, prm.r); break;
      case 'S': ret = K.ts_sector(+a[1]); i32 = false; break;
      case 'N': ret = K.ts_net(+a[1], +a[2]); i32 = false; break;
      case 'X': ret = K.ts_sixteen(+a[1], +a[2]); i32 = false; break;
      case 'D': ret = K.ts_word(+a[1]); i32 = false; break;
      default: throw new Error('bad call line ' + line);
    }
    } catch (e) {
      if (!(e instanceof WebAssembly.RuntimeError)) throw e;
      traps.push(`${line}: ${e.message}`);
      recs.push(Array(NREC).fill(TRAP));
      ctx.push({ a, prm, table: cur });
      continue;
    }
    recs.push(record(ret, i32));
    ctx.push({ a, prm, table: cur });
  }
  return { recs, ctx, traps };
}

// ---- TSG1 and TSG5 per script
const t5 = { sameOrder: [0, 0], antisym: [0, 0], kappa0: [0, 0], read0: [0, 0], pEnds: [0, 0], sixteen: [0, 0], worst0: [0, 0] };
const t5first = {};
const t5row = (k, ok, what) => { t5[k][0]++; if (!ok) { t5[k][1]++; if (!t5first[k]) t5first[k] = what; } };
for (const name of names) {
  const t0 = Date.now();
  const lines = readFileSync(join(callsDir, name + '.calls'), 'utf8').split('\n').filter((l) => l.length);
  const { recs, ctx, traps } = run(lines);
  const pin = pins.scripts[name];
  const d = fnv(recs.flat()).toString(16).padStart(16, '0');
  let firstOk = true;
  pin.first.forEach((s, i) => { if (s !== recs[i].map((b) => b.toString(16).padStart(16, '0')).join(' ')) firstOk = false; });
  let where = '';
  if (d !== pin.digest && refDir) {
    const rb = readFileSync(join(refDir, name + '.bin'));
    const rv = new DataView(rb.buffer, rb.byteOffset, rb.byteLength);
    let nd = 0;
    for (let i = 0; i < recs.length; i++) {
      for (let j = 0; j < NREC; j++) {
        const want = rv.getBigUint64(8 * (NREC * i + j), true);
        if (want !== recs[i][j]) {
          if (nd === 0) where = `; first differing call ${i} (${lines[i]}) field ${j}: kernel ${recs[i][j].toString(16)} referee ${want.toString(16)}`;
          nd++; break;
        }
      }
    }
    where += `; ${nd} of ${recs.length} calls differ`;
  }
  const ok = d === pin.digest && firstOk && recs.length === pin.calls && traps.length === 0;
  if (traps.length) say(`TSG1 ${name}: ${traps.length} calls trapped on the kernel; first: ${traps[0]}`);
  say(`TSG1 ${name}: ${recs.length} calls, digest ${d} ${ok ? 'equals' : 'DIFFERS from'} the pin ${pin.digest}${firstOk ? '' : ', first records differ'}${where} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (!ok) bad.push('TSG1 ' + name);
  if (outDir) {
    const b = Buffer.alloc(recs.length * NREC * 8);
    recs.forEach((r, i) => r.forEach((v, j) => b.writeBigUInt64LE(v, 8 * (NREC * i + j))));
    writeFileSync(join(outDir, name + '.bin'), b);
  }

  // TSG5 rows on the kernel's own records
  const f = (r, o, s) => r[1 + 16 * o + s];
  for (let i = 0; i < recs.length; i++) {
    const { a, prm } = ctx[i], r = recs[i];
    if (!prm || r[0] === 0xfff0000000000000n || r[0] === TRAP) continue;
    const what = `${name} call ${i} (${lines[i]})`;
    if (a[0] === 'N') {
      const lo = +a[1], ao = +a[2];
      if (lo === ao) t5row('sameOrder', isZero(r[0]), what);
      if (lo === 2 && ao === 1 && ctx[i + 1] && ctx[i + 1].a[0] === 'N' && ctx[i + 1].a[1] === '1' && ctx[i + 1].a[2] === '2') {
        tmp.setBigUint64(0, r[0], true); const x = tmp.getFloat64(0, true);
        tmp.setBigUint64(0, recs[i + 1][0], true); const y = tmp.getFloat64(0, true);
        t5row('antisym', x + y === 0, what);
      }
      if (prm.kind === 0 && prm.kappa === 0) t5row('kappa0', isZero(r[0]), what);
      if (prm.kind === 0 && (prm.p === 0 || prm.p === 1)) {
        t5row('pEnds', isZero(r[0]) && f(r, 0, S.N00RE) === f(r, 1, S.N00RE) && f(r, 0, S.N11RE) === f(r, 1, S.N11RE), what);
      }
      if (prm.kind >= 3 && prm.t_odd === 0) t5row('worst0', f(r, 0, S.WORST) === 0n && f(r, 1, S.WORST) === 0n, what);
    }
    if (a[0] === 'S' && prm.kind >= 3 && prm.t_odd === 0) t5row('worst0', f(r, 0, S.WORST) === 0n, what);
    if (a[0] === 'X' && a[1] === '3' && a[2] === '1' && prm.kind === 0) {
      // the (0, 0) call of the same parameters is the first of this block of eight
      const r00 = recs[i - 7];
      t5row('sixteen', ctx[i - 7].a.join(' ') === 'X 0 0' && r00[0] === r[0], what);
    }
  }
  // the read = 0 row: every kind 0 point of the net script, rerun with read = 0 (kernel-only calls, not pinned)
  if (name === 'net') {
    for (let i = 0; i < ctx.length; i++) {
      const { a, prm, table: tb } = ctx[i];
      if (a[0] !== 'P' || prm.kind !== 0) continue;
      const U = new Uint8Array(mem.buffer), m = tb.m, b = tb.bytes;
      U.set(b.subarray(0, 8 * m), OM); U.set(b.subarray(8 * m, 16 * m), SV); U.set(b.subarray(16 * m, 24 * m), H);
      K.ts_frames(m, tb.decays);
      K.ts_params(prm.p, prm.kappa, 0, 0, 1, 0);
      for (const [lo, ao] of [[2, 1], [1, 2], [0, 0]]) t5row('read0', isZero(f64bits(K.ts_net(lo, ao))), `net read=0 at ${lines[i]} (${lo}, ${ao})`);
    }
  }
}
const t5names = {
  sameOrder: 'the same order in both sectors gives net +-0',
  antisym: 'net(ER, RE) + net(RE, ER) == 0',
  kappa0: 'kind 0 at kappa = 0: net +-0',
  read0: 'kind 0 with read = 0: net +-0',
  pEnds: 'kind 0 at p = 0 and p = 1: A and B equal in both sectors, net +-0',
  sixteen: 'ts_sixteen(0, 0) == ts_sixteen(3, 1)',
  worst0: 'kinds 3 and 4 at t_odd = 0: worst = 0',
};
for (const [k, [n, nb]] of Object.entries(t5)) {
  if (n === 0) { say(`TSG5 ${t5names[k]}: not in these scripts`); continue; }
  say(`TSG5 ${t5names[k]}: ${n - nb}/${n} hold${nb ? '; first failing: ' + t5first[k] : ''}`);
  if (nb) bad.push('TSG5 ' + k);
}

// ---- TSG6's module lines
const printed = execFileSync('wasm-tools', ['print', wasmPath], { maxBuffer: 1 << 28 }).toString();
const nGrow = (printed.match(/memory\.grow/g) || []).length;
const memLine = (printed.match(/\(memory \(;0;\)[^\n]*/) || [''])[0];
const pagesAfter = mem.buffer.byteLength / 65536;
const reg = imports.length === 0 && pagesBefore === 1786 && pagesAfter === 1786 && /1786 1786/.test(memLine) && nGrow === 0;
say(`TSG6 module: imports ${imports.length}, memory.grow ${nGrow}, ${memLine.trim()}, memory ${pagesBefore} -> ${pagesAfter} pages (want 1786)`);
if (!reg) bad.push('TSG6 module');

say(bad.length ? `GATETS RED: ${bad.join('; ')}` : `GATETS GREEN (${names.join(' ')})`);
process.exit(bad.length ? 1 : 0);
