// SPEC_GOLDWORM (lane GW) GW1, and the kernel's halves of GW3, GW4 (the module's regime lines) and GW5: every pin of section 9
// from the kernel (H-W, kernel.wasm; H-S, gw.wasm with --standalone) against the referee's pinsgw.json (H-R, pingw.rs), from the
// same inputs: the core files and sequences gwcore.rs writes, and gwdraws.bin (every drawn input, pinned by sha256 in
// pinsgw.json). Prints every row and every red row. Host arithmetic: none on a logit, a state, a code or a read.
//   node gategw.mjs --data <dir with cores/ and hr/gwdraws.bin> [--wasm kernel.wasm] [--pins pinsgw.json] [--standalone]
//                   [--out <dir for the kernel's logits files>] [--only logits,state,codes,hash,read,leaf,dot,refuse]
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const here = path.dirname(new URL(import.meta.url).pathname);
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const standalone = argv.includes('--standalone');
const wasmPath = opt('--wasm', path.join(here, standalone ? 'gw.wasm' : 'kernel.wasm'));
const pinsPath = opt('--pins', path.join(here, 'pinsgw.json'));
const data = opt('--data', null);
const outDir = opt('--out', null);
const only = opt('--only', null);
const want = (k) => !only || only.split(',').includes(k);
if (!data) { console.error('gategw.mjs: --data <dir> is required'); process.exit(2); }
if (outDir) fs.mkdirSync(outDir, { recursive: true });
const PAGES = standalone ? 126 : 1206;
const producer = standalone ? 'H-S' : 'H-W';

const red = [];
let rows = 0;
const say = (s) => console.log(s);
const row = (gate, ok, what) => { rows++; if (ok) say(`${gate} row: ${what}`); else { say(`${gate} RED row: ${what}`); red.push(`${gate}: ${what}`); } };
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const h32 = (x) => { const b = new Uint32Array(new Float32Array([x]).buffer)[0]; return b.toString(16).padStart(8, '0'); };
const hexes = (f32) => Array.from(new Uint32Array(f32.buffer, f32.byteOffset, f32.length), (b) => b.toString(16).padStart(8, '0'));
const f32file = (p) => { const b = fs.readFileSync(p); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };

const pins = JSON.parse(fs.readFileSync(pinsPath, 'utf8'));
const bytes = fs.readFileSync(wasmPath);
const mod = new WebAssembly.Module(bytes);
say(`GW: ${producer} ${wasmPath} sha256 ${sha(bytes)}, ${bytes.length} bytes; pins ${pinsPath} sha256 ${sha(fs.readFileSync(pinsPath))}`);

// ---------------------------------------------------------------- GW4's module lines (the kernel half)
const imports = WebAssembly.Module.imports(mod);
if (imports.length) { row('GW4', false, `imports ${imports.length}: the module is not instantiable without them`); finish(); }
const insts = [];
const fresh = () => {
  const inst = new WebAssembly.Instance(mod, {});
  insts.push(inst.exports.memory);
  const x = inst.exports;
  const mem = x.memory;
  const HEAD = x.gw_core_base() - 0x250000;
  const f = new Float32Array(mem.buffer), u = new Uint32Array(mem.buffer);
  const k = {
    x, mem, HEAD, f, u,
    pagesAt0: mem.buffer.byteLength / 65536,
    writeCore(core) { f.set(core, (HEAD + 0x250000) >> 2); },
    load(core, q, atoms) { k.writeCore(core); return x.gw_core(q, atoms); },
    writePA(v) { f.set(v, (HEAD + 0x4000) >> 2); },
    writePB(v) { f.set(v, (HEAD + 0x4C00) >> 2); },
    view(addr, n) { return new Float32Array(mem.buffer, addr, n); },
  };
  return k;
};
const k0 = fresh();
const pagesBefore = k0.pagesAt0;

// ---------------------------------------------------------------- the inputs
const qa = { S32: [32, 192], S16: [16, 192], S64: [64, 192], S32P: [32, 61] };
const coreFile = (c) => path.join(data, 'cores', `${c}_q${qa[c][0]}_a${qa[c][1]}.f32`);
const cores = {};
for (const c of Object.keys(qa)) {
  const b = fs.readFileSync(coreFile(c));
  const pin = pins.cores.find((e) => e.core === c);
  row('GW1', pin && sha(b) === pin.sha256, `input core ${c} sha256 ${sha(b)} equals pinsgw.json's`);
  cores[c] = new Float32Array(b.buffer, b.byteOffset, b.length / 4).slice();
}
const seqs = {};
for (const s of ['T1', 'T2', 'T3']) seqs[s] = fs.readFileSync(path.join(data, 'cores', `${s}.bin`));
const runs = {
  T1: [...seqs.T1].map((b) => ['step', b]), T2: [...seqs.T2].map((b) => ['step', b]), T3: [...seqs.T3].map((b) => ['step', b]),
  T4: [...[...seqs.T2.subarray(0, 100)].map((b) => ['step', b]), ['reset'], ...[...seqs.T1.subarray(0, 100)].map((b) => ['step', b])],
};
const drawsBuf = fs.readFileSync(path.join(data, 'hr', 'gwdraws.bin'));
row('GW1', sha(drawsBuf) === pins.gwdraws.sha256, `input gwdraws.bin sha256 ${sha(drawsBuf)} equals pinsgw.json's`);

// ---------------------------------------------------------------- gw-logits and gw-state
const t1head = {};
let speed = null;
if (want('logits') || want('state')) {
  for (const c of ['S32', 'S16', 'S64', 'S32P']) {
    for (const s of ['T1', 'T2', 'T3', 'T4']) {
      const k = fresh();
      if (k.load(cores[c], ...qa[c]) !== 1) { row('GW1', false, `gw_core refused ${c} (why ${k.x.gw_why()})`); continue; }
      const nsteps = runs[s].filter((o) => o[0] === 'step').length;
      const out = new Float32Array(nsteps * 256);
      const wantStates = (c === 'S32' || c === 'S64') && s === 'T2';
      const states = wantStates ? new Float32Array(nsteps * 13 * 192) : null;
      const picks = [], statePicks = [];
      let st = 0;
      const t0 = process.hrtime.bigint();
      for (const op of runs[s]) {
        if (op[0] === 'reset') { k.x.gw_reset(); continue; }
        const lp = k.x.gw_step(op[1]);
        if (lp === 0) { row('GW1', false, `${c}/${s} step ${st} refused (why ${k.x.gw_why()})`); break; }
        const lg = k.view(lp, 256);
        out.set(lg, st * 256);
        if (st === 0 || st === 127 || st === nsteps - 1) picks.push({ step: st, logits: hexes(lg) });
        if (wantStates) {
          const sv = [];
          for (let w = 0; w < 13; w++) {
            const a = k.x.gw_state(w);
            const v = k.view(a, 192);
            states.set(v, (st * 13 + w) * 192);
            sv.push(hexes(v));
          }
          if (st === 0 || st === 127 || st === nsteps - 1) statePicks.push({ step: st, states: sv });
        }
        st++;
      }
      const ns = Number(process.hrtime.bigint() - t0);
      if (c === 'S32' && s === 'T2') speed = ns / nsteps;
      const buf = Buffer.from(out.buffer);
      if (outDir) fs.writeFileSync(path.join(outDir, `gw-logits_${c}_${s}.f32`), buf);
      const pin = pins['gw-logits'].find((e) => e.core === c && e.seq === s);
      const h = sha(buf);
      if (want('logits')) {
        row('GW1', pin && h === pin.sha256 && pin.steps === nsteps, `gw-logits ${c}/${s}: ${nsteps} steps, sha256 ${h}${pin && h !== pin.sha256 ? `, referee ${pin.sha256}` : ''}`);
        row('GW1', pin && JSON.stringify(picks) === JSON.stringify(pin.at), `gw-logits ${c}/${s}: the logits at steps ${picks.map((p) => p.step).join(', ')} in hex`);
      }
      if (s === 'T1') t1head[c] = buf.subarray(0, 100 * 1024);
      if (s === 'T4') row('GW1', Buffer.compare(buf.subarray(100 * 1024), t1head[c]) === 0, `${c}/T4: steps 100 to 199 equal T1's steps 0 to 99, bit for bit`);
      if (wantStates && want('state')) {
        const sp = pins['gw-state'].find((e) => e.core === c && e.seq === s);
        const hs = sha(Buffer.from(states.buffer));
        row('GW1', sp && hs === sp.sha256, `gw-state ${c}/${s}: the thirteen states at every step, sha256 ${hs}`);
        row('GW1', sp && JSON.stringify(statePicks) === JSON.stringify(sp.at), `gw-state ${c}/${s}: the thirteen states at steps 0, 127, 255 in hex`);
      }
    }
  }
}

// ---------------------------------------------------------------- gw-codes
if (want('codes')) {
  for (const c of ['S32', 'S32P']) {
    const k = fresh();
    k.load(cores[c], ...qa[c]);
    const q = qa[c][0];
    const out = new Float32Array(9216 * q);
    let i = 0, bad = 0;
    for (let l = 0; l < 6; l++) for (let side = 0; side < 2; side++) for (let n = 0; n < 768; n++) {
      const a = k.x.gw_code(l, side, n);
      if (a === 0) bad++;
      else out.set(k.view(a, q), i * q);
      i++;
    }
    const picks = [[0, 0, 0], [0, 1, 0], [5, 1, 767]].map(([l, s, n]) => ({ l, side: s, n, code: hexes(k.view(k.x.gw_code(l, s, n), q)) }));
    const pin = pins['gw-codes'].find((e) => e.core === c);
    const h = sha(Buffer.from(out.buffer));
    row('GW1', pin && h === pin.sha256 && bad === 0, `gw-codes ${c}: 9216 codes, ${bad} refused, sha256 ${h}`);
    row('GW1', pin && JSON.stringify(picks) === JSON.stringify(pin.at), `gw-codes ${c}: (0, 0, 0), (0, 1, 0), (5, 1, 767) in hex`);
  }
}

// ---------------------------------------------------------------- gw-hash
if (want('hash')) {
  const k = fresh();
  k.load(cores.S32, 32, 192);
  const out = new BigUint64Array(36864);
  let i = 0;
  for (let l = 0; l < 6; l++) for (let side = 0; side < 2; side++) for (let n = 0; n < 768; n++) for (let j = 0; j < 4; j++)
    out[i++] = BigInt.asUintN(64, k.x.gw_hash(l, side, n, j));
  const twelve = [];
  for (const [l, s, n] of [[0, 0, 0], [0, 1, 0], [5, 1, 767]]) for (let j = 0; j < 4; j++)
    twelve.push(BigInt.asUintN(64, k.x.gw_hash(l, s, n, j)).toString(16).padStart(16, '0'));
  const h = sha(Buffer.from(out.buffer));
  row('GW1', h === pins['gw-hash'].sha256, `gw-hash: 36864 values, sha256 ${h}`);
  row('GW1', JSON.stringify(twelve) === JSON.stringify(pins['gw-hash'].twelve), `gw-hash: the twelve of section 19 in hex`);
  row('GW-SM', twelve[0] === 'e220a8397b1dcdaf', `kernel half: the stream seeded at 0 gives ${twelve[0]} (published 0xE220A8397B1DCDAF; key (0, 0, 0, 0) is 0, so h_0 is $sm64_at(0, 1))`);
}

// ---------------------------------------------------------------- gwdraws.bin
const draws = { read: [], leaf: null, dot: [] };
{
  const dv = new DataView(drawsBuf.buffer, drawsBuf.byteOffset, drawsBuf.length);
  let p = 0;
  const u32 = () => { const v = dv.getUint32(p, true); p += 4; return v; };
  const f32s = (n) => { const v = new Float32Array(n); for (let i = 0; i < n; i++) { v[i] = dv.getFloat32(p, true); p += 4; } return v; };
  while (p < drawsBuf.length) {
    const tag = u32();
    if (tag === 1) { const n = u32(); const e = f32s(1)[0]; const kind = u32(); draws.read.push({ n, e, kind, f: f32s(n), a: f32s(n) }); }
    else if (tag === 2) { const cnt = u32(); draws.leaf = f32s(cnt); }
    else if (tag === 3) { const n = u32(); const kind = u32(); draws.dot.push({ n, kind, pa: f32s(n), pb: f32s(n) }); }
    else { row('GW1', false, `gwdraws.bin: unknown tag ${tag} at byte ${p - 4}`); break; }
  }
}

// ---------------------------------------------------------------- gw-read
if (want('read')) {
  const k = fresh();
  const chunks = [];
  let refused = 0;
  const picks = [];
  for (const r of draws.read) {
    k.writePA(r.f); k.writePB(r.a);
    const a = k.x.gw_read(r.n, r.e);
    if (a === 0) { refused++; chunks.push(Buffer.from(new Uint32Array([k.x.gw_why()]).buffer)); continue; }
    const out = k.view(a, r.n).slice(), across = k.view(a + 0xC00, r.n).slice();
    chunks.push(Buffer.from(out.buffer), Buffer.from(across.buffer));
    if (r.n === 3 && (r.e === 0.25 || r.e === 1.0)) picks.push({ n: 3, axis: r.kind, e: h32(r.e), out: hexes(out), across: hexes(across) });
  }
  const h = sha(Buffer.concat(chunks));
  const pin = pins['gw-read'];
  row('GW1', h === pin.sha256 && draws.read.length === pin.cases && refused === pin.refused, `gw-read: ${draws.read.length} cases, ${refused} refused, sha256 ${h}`);
  row('GW1', JSON.stringify(picks) === JSON.stringify(pin.at), `gw-read: the ${picks.length} width-3 reads at e = 0.25 and 1 in hex`);
}

// ---------------------------------------------------------------- gw-leaf
if (want('leaf')) {
  const k = fresh();
  const chunks = [];
  const got = new Map();
  for (const name of ['exp', 'tanh', 'gelu']) {
    const xs = name === 'gelu' ? [...draws.leaf] : [...draws.leaf, -Infinity];
    for (const x of xs) {
      const before = k.x.gw_refusals();
      const r = k.x[`gw_${name}`](x);
      const refused = k.x.gw_refusals() !== before;
      chunks.push(Buffer.from(new Float32Array([r]).buffer), Buffer.from(new Uint32Array([refused ? 1 : 0]).buffer));
      const key = `${name} ${h32(x)}`;
      if (!got.has(key)) got.set(key, { r: h32(r), refused });
    }
  }
  const h = sha(Buffer.concat(chunks));
  const pin = pins['gw-leaf'];
  row('GW1', h === pin.sha256 && draws.leaf.length === pin.inputs, `gw-leaf: ${draws.leaf.length} inputs per leaf, sha256 ${h}`);
  let namedBad = 0;
  for (const nm of pin.named) { const g = got.get(`${nm.leaf} ${nm.x}`); if (!g || g.r !== nm.r || g.refused !== nm.refused) namedBad++; }
  row('GW1', namedBad === 0, `gw-leaf: the ${pin.named.length} named inputs (XLO, XHI, 0x42B0C0A6 and neighbours, zeros, infinities, 1e-30), ${namedBad} differ`);
}

// ---------------------------------------------------------------- gw-dot
if (want('dot')) {
  const k = fresh();
  const got = draws.dot.map((d) => { k.writePA(d.pa); k.writePB(d.pb); return { n: d.n, kind: d.kind, r: h32(k.x.gw_dot(d.n)) }; });
  row('GW1', JSON.stringify(got) === JSON.stringify(pins['gw-dot']), `gw-dot: ${got.length} cases (drawn, subnormal, products below 2^-126) equal`);
}

// ---------------------------------------------------------------- gw-refuse
if (want('refuse')) {
  const rows_ = [];
  const k = fresh();
  const rec = (kk, call, ret) => rows_.push({ call, ret, refusals: kk.x.gw_refusals(), why: kk.x.gw_why() });
  const ok = (a) => (a !== 0 ? 1 : 0);
  rec(k, 'gw_step(65) before gw_core', ok(k.x.gw_step(65)));
  for (const [q, at] of [[0, 192], [65, 192], [32, 0], [32, 193]]) rec(k, `gw_core(${q}, ${at})`, k.x.gw_core(q, at));
  const nan = cores.S32.slice(); nan[12345] = NaN;
  rec(k, 'gw_core(32, 192), one NaN', k.load(nan, 32, 192));
  const inf = cores.S32.slice(); inf[54321] = Infinity;
  rec(k, 'gw_core(32, 192), one +inf', k.load(inf, 32, 192));
  rec(k, 'gw_core(32, 192), S32', k.load(cores.S32, 32, 192));
  rec(k, 'gw_state(0) before a step', ok(k.x.gw_state(0)));
  for (const b of [256, -1]) rec(k, `gw_step(${b})`, ok(k.x.gw_step(b)));
  rec(k, 'gw_step(65)', ok(k.x.gw_step(65)));
  rec(k, 'gw_state(13)', ok(k.x.gw_state(13)));
  for (const [l, s, n] of [[6, 0, 0], [0, 2, 0], [0, 0, 768]]) rec(k, `gw_code(${l}, ${s}, ${n})`, ok(k.x.gw_code(l, s, n)));
  rec(k, 'gw_hash(0, 0, 0, 4)', Number(BigInt.asIntN(64, k.x.gw_hash(0, 0, 0, 4))));
  const one = [1, 1], big = [Math.fround(3e38), Math.fround(3e38)];
  const reads = [
    ['gw_read(0, 0.5)', 0, 0.5, one, one], ['gw_read(769, 0.5)', 769, 0.5, one, one], ['gw_read(2, 1.5)', 2, 1.5, one, one],
    ['gw_read(2, NaN)', 2, NaN, one, one], ['gw_read(2, 0.5), an operand +inf', 2, 0.5, [Infinity, 1], one],
    ['gw_read(2, 0.5), PB . PB = 0', 2, 0.5, one, [0, 0]], ['gw_read(2, 0.5), a NaN result', 2, 0.5, big, big],
  ];
  for (const [name, n, e, pa, pb] of reads) {
    const a = new Float32Array(768), b = new Float32Array(768);
    a.set(pa); b.set(pb); k.writePA(a); k.writePB(b);
    rec(k, name, ok(k.x.gw_read(n, e)));
  }
  rec(k, 'gw_exp(NaN)', h32(k.x.gw_exp(NaN)));
  rec(k, 'gw_gelu(-inf)', h32(k.x.gw_gelu(-Infinity)));
  k.writePA(new Float32Array(768)); k.writePB(new Float32Array(768));
  rec(k, 'gw_dot(0)', h32(k.x.gw_dot(0)));
  const a = new Float32Array(768), b = new Float32Array(768);
  a.set(big); b.set([2, -2]); k.writePA(a); k.writePB(b);
  rec(k, 'gw_dot(2), products overflowing to inf - inf', h32(k.x.gw_dot(2)));
  a[0] = Infinity; k.writePA(a);
  rec(k, 'gw_dot(2), an operand +inf', h32(k.x.gw_dot(2)));
  k.x.gw_reset();
  let full = true;
  for (let bb = 0; bb < 256; bb++) if (k.x.gw_step(bb) === 0) full = false;
  row('GW5', full, `S32 on T1 after gw_reset: 256 steps, none refused`);
  rec(k, 'gw_step(0) at pos 256', ok(k.x.gw_step(0)));
  const g2 = fresh();
  g2.load(f32file(path.join(data, 'cores', 'S32_OVERFLOW_q32_a192.f32')), 32, 192);
  let at = -1;
  for (let bb = 0; bb < 256; bb++) if (g2.x.gw_step(bb) === 0) { at = bb; break; }
  rec(g2, `the overflow core on T1: refused at step ${at < 0 ? 'none' : at}`, at);
  row('GW5', at === 65 && g2.x.gw_why() === 5, `${producer}: the overflow core on T1 refused at step ${at} with why ${g2.x.gw_why()} (section 9: 65, why 5)`);
  rec(g2, 'gw_step(66) after the refusal', ok(g2.x.gw_step(66)));
  rec(g2, 'gw_pos() after the refusal', g2.x.gw_pos());
  g2.x.gw_reset();
  rec(g2, 'gw_step(0) after gw_reset', ok(g2.x.gw_step(0)));
  const pr = pins['gw-refuse'];
  let diff = 0;
  for (let i = 0; i < Math.max(pr.length, rows_.length); i++) {
    const same = JSON.stringify(pr[i]) === JSON.stringify(rows_[i]);
    if (!same) { diff++; say(`GW5 RED row: gw-refuse ${i}: kernel ${JSON.stringify(rows_[i])}, referee ${JSON.stringify(pr[i])}`); }
  }
  row('GW5', diff === 0, `gw-refuse: ${rows_.length} rows (return, refusals, why), ${diff} differ from the referee's ${pr.length}`);
}

// ---------------------------------------------------------------- GW4's module lines, after
const after = [...new Set(insts.map((m) => m.buffer.byteLength / 65536))];
row('GW4', imports.length === 0 && pagesBefore === PAGES && after.length === 1 && after[0] === PAGES,
  `${producer} module: imports ${imports.length}, memory ${pagesBefore} pages at instantiation, ${after.join(', ')} after every run on ${insts.length} instances (want ${PAGES})`);
if (speed !== null) say(`speed (decides nothing): ${producer} S32 on T2, ${(speed / 1e6).toFixed(3)} ms per byte (${Math.round(speed)} ns), node ${process.version}`);
finish();

function finish() {
  say(`GW (${producer}): ${rows} rows, ${red.length} red`);
  if (red.length) { say('GW RED'); process.exit(1); }
  say('GW EXACT');
  process.exit(0);
}
