// test/a1.mjs: package A1's development test (README section 12, row A1; Amendment 1, item 5).
//   nice -n 19 node engine/kernel/gw_infer1/test/a1.mjs
// cores.mjs writes all 27 cores and 7 sequences under $S/dev/a1/data (a generator; no digest of a core or sequence
// outside the four pinned cores and T1 to T4 is printed, and no count over its values); the four pinned cores and T1
// to T3 equal pinsgw.json and the lane's gwcores.sha256. produce.mjs (K-S, K-J, R-W), rn.mjs and gwrun run the 16 pins
// (S16, S32, S64, S32P on T1 to T4), each file equal to pinsgw.json, every record with `seconds: null`; the pin files
// are written to $S/dev/pins/<CORE>/<SEQ>.logits for the other packages. `--states 0` on S32/T2 against pinsgw.json's
// gw-state picks; `--states-all` on S32/T1 (and on S32/T2 against gw-state's digest). The adapters' refusal paths run
// on the pinned S32 only, as the lane's gw-refuse rows have them. build_ratchet.sh builds under $S/dev/a1/. No time is
// taken. Every figure printed from an engine run or about a staked quantity is a DEV_SEEN line (README 11), written
// also to $S/dev/seen/a1.tsv, which this test truncates at its start.
// Output: one `ok ...` or `FAIL ...` line per check, then `a1: <n> ok, <m> FAIL`; exit 0 only when m is 0.

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CORES, SEQS, layout, nfloats, core as coreRow } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { assertAllowed } from '../lib/guard.mjs';
import * as cores from '../cores.mjs';
import * as produce from '../node/produce.mjs';
import * as rn from '../node/rn.mjs';
import * as kernel from '../arms/kernel.mjs';
import * as rw from '../arms/rw.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, '..');
const WT = paths.repo();
const S = paths.S();
const DEV = join(S, 'dev', 'a1');
const DATA = join(DEV, 'data');
const RUN = join(DEV, 'run');
const EQ = join(DEV, 'eq');
const PINS = join(S, 'dev', 'pins');
const SEEN = join(S, 'dev', 'seen', 'a1.tsv');
const PINNED = CORES.filter((c) => c.pinned).map((c) => c.name);
const PIN_SEQS = ['T1', 'T2', 'T3', 'T4'];
const PIN_JSON = JSON.parse(readFileSync(join(WT, 'engine/kernel/pinsgw.json'), 'utf8'));
const LANE = join(S, 'lane', 'cores');
// The lane's file names in $S/lane/cores/gwcores.sha256 (engine/crates/holon-kernel-ref/examples/gwcore.rs).
const LANE_FILE = { S16: 'S16_q16_a192.f32', S32: 'S32_q32_a192.f32', S64: 'S64_q64_a192.f32', S32P: 'S32P_q32_a61.f32',
  T1: 'T1.bin', T2: 'T2.bin', T3: 'T3.bin' };

let nOk = 0;
let nFail = 0;
const check = (what, cond, detail = '') => {
  if (cond) { nOk++; console.log(`ok ${what}`); } else { nFail++; console.log(`FAIL ${what}${detail ? ': ' + detail : ''}`); }
};
const sha = (b) => createHash('sha256').update(b).digest('hex');
const eqBytes = (a, b) => a.length === b.length && Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.length), Buffer.from(b.buffer, b.byteOffset, b.length)) === 0;
const DATE = new Date().toISOString().slice(0, 10);

// README 11: DEV_SEEN<TAB>date<TAB>package<TAB>program<TAB>quantity<TAB>cell<TAB>value<TAB>where-printed, and the same
// line without its first field in $S/dev/seen/a1.tsv.
function seen(program, quantity, cell, value, where = 'test/a1.mjs standard output') {
  const row = [DATE, 'A1', program, quantity, cell, String(value), where].join('\t');
  console.log(`DEV_SEEN\t${row}`);
  appendFileSync(SEEN, row + '\n');
}

// Calls a program's main with its printed lines captured; each line is printed and recorded as a DEV_SEEN row.
async function quiet(program, fn) {
  const lines = [];
  const log = console.log;
  console.log = (...a) => lines.push(a.join(' '));
  let code;
  let err = null;
  try { code = await fn(); } catch (e) { err = e; } finally { console.log = log; }
  return { code, err, lines };
}
function showRunLines(program, lines) {
  for (const l of lines) {
    const m = /^(\S+) (\S+) (\S+) (steps .*)$/.exec(l);
    if (m) seen(program, 'run line', `${m[1]}/${m[2]}/${m[3]}`, m[4]);
    else console.log(`  ${program}: ${l}`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// The development directories (README 11, 12): $S/dev/a1/ made afresh; the DEV_SEEN file truncated at the start.
// ---------------------------------------------------------------------------------------------------------------
if (!DEV.endsWith(join('dev', 'a1'))) throw new Error('a1: the development directory is not $S/dev/a1');
for (const d of ['data', 'run', 'eq', 'p3', 'states', 'adapt']) rmSync(join(DEV, d), { recursive: true, force: true });
mkdirSync(DEV, { recursive: true });
mkdirSync(dirname(SEEN), { recursive: true });
writeFileSync(SEEN, '');

// ---------------------------------------------------------------------------------------------------------------
// cores.mjs (README 3.1, 9.6, 11.1; stake sections 4 and 5)
// ---------------------------------------------------------------------------------------------------------------
{
  const r = await quiet('cores.mjs', () => cores.main({ out: DATA }));
  check('cores.mjs --out $S/dev/a1/data exits 0', r.code === 0 && r.err == null, r.err?.message);
  for (const l of r.lines) console.log(`  ${l}`);
  const coreFiles = readdirSync(join(DATA, 'cores')).sort();
  check('cores: 27 .core files, one per CORES row', coreFiles.length === 27 && CORES.every((c) => coreFiles.includes(`${c.name}.core`)));
  check('cores: every file holds 4 nfloats(q, atoms) bytes (README 3.1)',
    CORES.every((c) => statSync(join(DATA, 'cores', `${c.name}.core`)).size === 4 * nfloats(c.q, c.atoms)));
  const seqFiles = readdirSync(join(DATA, 'seq')).sort();
  check('sequences: 7 .seq files and T4.reset, T7.reset',
    JSON.stringify(seqFiles) === JSON.stringify(['T1.seq', 'T2.seq', 'T3.seq', 'T4.reset', 'T4.seq', 'T5.seq', 'T6.seq', 'T7.reset', 'T7.seq']));
  check('sequences: every file holds its steps (T4 200, the rest 256)',
    SEQS.every((s) => statSync(join(DATA, 'seq', `${s.name}.seq`)).size === s.steps));
  check('resets: T4.reset is "100\\n", T7.reset is "173\\n" (README 3.1)',
    readFileSync(join(DATA, 'seq', 'T4.reset'), 'utf8') === '100\n' && readFileSync(join(DATA, 'seq', 'T7.reset'), 'utf8') === '173\n');

  // cores.sha256: sha256sum form, bare names, sorted by name in byte order, each digest the file's (taken here, never
  // printed for a core or sequence outside the four pinned and T1 to T4).
  const listText = readFileSync(join(DATA, 'cores.sha256'), 'utf8');
  const lines = listText.split('\n').filter((l) => l !== '');
  const parsed = lines.map((l) => /^([0-9a-f]{64}) {2}([^/\s]+)$/.exec(l));
  check('cores.sha256: 36 lines in sha256sum form with bare file names, LF-ended', listText.endsWith('\n') && lines.length === 36 && parsed.every(Boolean));
  const names = parsed.filter(Boolean).map((m) => m[2]);
  const sorted = [...names].sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
  check('cores.sha256: sorted by name in byte order', JSON.stringify(names) === JSON.stringify(sorted));
  const listed = new Map(parsed.filter(Boolean).map((m) => [m[2], m[1]]));
  const fileOf = (n) => join(DATA, n.endsWith('.core') ? 'cores' : 'seq', n);
  check('cores.sha256: every listed digest is the sha256 of its file', [...listed].every(([n, h]) => existsSync(fileOf(n)) && sha(readFileSync(fileOf(n))) === h));

  // The four pinned cores and T1 to T3 against pinsgw.json and the lane's gwcores.sha256; T4 against T2's and T1's bytes.
  const lane = new Map(readFileSync(join(LANE, 'gwcores.sha256'), 'utf8').split('\n').filter((l) => l).map((l) => [l.slice(66), l.slice(0, 64)]));
  for (const c of PINNED) {
    const h = listed.get(`${c}.core`);
    const pin = PIN_JSON.cores.find((x) => x.core === c).sha256;
    check(`cores: ${c} equals pinsgw.json and gwcores.sha256`, h === pin && h === lane.get(LANE_FILE[c]) && sha(readFileSync(fileOf(`${c}.core`))) === pin);
    seen('cores.mjs', 'core sha256', c, h);
  }
  for (const t of ['T1', 'T2', 'T3']) {
    const h = listed.get(`${t}.seq`);
    check(`sequences: ${t} equals gwcores.sha256 and the lane's file`, h === lane.get(LANE_FILE[t]) &&
      eqBytes(readFileSync(fileOf(`${t}.seq`)), readFileSync(join(LANE, LANE_FILE[t]))));
    seen('cores.mjs', 'sequence sha256', t, h);
  }
  {
    const t1 = readFileSync(join(LANE, 'T1.bin'));
    const t2 = readFileSync(join(LANE, 'T2.bin'));
    const t4 = readFileSync(fileOf('T4.seq'));
    check('sequences: T4 is T2\'s first 100 bytes then T1\'s first 100 (stake line 285)', eqBytes(t4, Buffer.concat([t2.subarray(0, 100), t1.subarray(0, 100)])));
    seen('cores.mjs', 'sequence sha256', 'T4', listed.get('T4.seq'));
  }
  {
    const s = cores.sequences();
    const t5 = readFileSync(fileOf('T5.seq'));
    const t7 = readFileSync(fileOf('T7.seq'));
    check('sequences: T6 is 256 bytes of 0xFF; T7 is T5\'s first 173 then T2\'s first 83 (stake lines 287, 288)',
      readFileSync(fileOf('T6.seq')).every((b) => b === 0xFF) && eqBytes(t7, Buffer.concat([t5.subarray(0, 173), Buffer.from(s.T2.subarray(0, 83))])));
  }
  // The hash: SPEC_GOLDWORM section 8's published vector, the stream seeded at 0.
  check('hash: the stream seeded at 0, at(0, 1) and at(0, 2), gives 0xE220A8397B1DCDAF, 0x6E789E6AA1B965F4 (SPEC_GOLDWORM section 8)',
    cores.at(0n, 1n) === 0xE220A8397B1DCDAFn && cores.at(0n, 2n) === 0x6E789E6AA1B965F4n);

  // cores.counts.json: its form only (README 3.1); its counts are a count over ZEROS's values and are not printed.
  const counts = JSON.parse(readFileSync(join(DATA, 'cores.counts.json'), 'utf8'));
  check('cores.counts.json: {"ZEROS": {"set_pos_zero", "set_neg_zero"}} with integer counts',
    JSON.stringify(Object.keys(counts)) === '["ZEROS"]' && JSON.stringify(Object.keys(counts.ZEROS)) === '["set_pos_zero","set_neg_zero"]' &&
    Number.isInteger(counts.ZEROS.set_pos_zero) && Number.isInteger(counts.ZEROS.set_neg_zero));

  // The derived cores against the cores they are derived from, entry by entry (stake lines 270 to 275).
  const f32 = (n) => { const b = readFileSync(join(DATA, 'cores', `${n}.core`)); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
  const u32 = (f) => new Uint32Array(f.buffer, f.byteOffset, f.length);
  const T = (q, atoms, name, block = null) => layout(q, atoms).filter((t) => t.name === name && (block == null || t.block === block));
  const inTensors = (q, atoms, list) => { const m = new Uint8Array(nfloats(q, atoms)); for (const n of list) for (const t of T(q, atoms, n)) m.fill(1, t.offset, t.offset + t.n); return m; };
  const HOT = f32('HOT'); const COLD = f32('COLD'); const ZER = f32('ZEROS');
  const wpe = T(32, 192, 'wpe')[0];
  const row131 = (i) => i >= wpe.offset + 131 * 192 && i < wpe.offset + 132 * 192;
  check('HOT: every entry of wpe row 131 has the bits 0x7F61B1E6 (stake line 270)', u32(HOT).subarray(wpe.offset + 131 * 192, wpe.offset + 132 * 192).every((b) => b === 0x7F61B1E6));
  const shifted = inTensors(32, 192, ['ut', 'az', 'v']);
  const isV = inTensors(32, 192, ['v']);
  let coldOk = true;
  for (let i = 0; i < HOT.length && coldOk; i++) {
    if (row131(i)) continue;
    if (!shifted[i]) coldOk = u32(COLD)[i] === u32(HOT)[i];
    else coldOk = COLD[i] === HOT[i] * (isV[i] ? 2 ** 120 : 2 ** -64);
  }
  check('COLD: GI(32, 192) with ut and az times 2^-64 and v times 2^120, every other entry as drawn (stake line 271; HOT as the draw off wpe row 131)', coldOk);
  let zOk = true;
  for (let i = 0; i < HOT.length && zOk; i++) if (!row131(i)) zOk = u32(ZER)[i] === u32(HOT)[i] || ZER[i] === 0;
  check('ZEROS: every entry is the draw or a signed zero (stake line 272)', zOk);
  for (const [z, g] of [['S16Z', 'S16'], ['S32Z', 'S32'], ['S64Z', 'S64'], ['S32PZ', 'S32P'], ['V6Q16Z', 'V6Q16'], ['V6Q32Z', 'V6Q32'], ['V6Q64Z', 'V6Q64']]) {
    const c = coreRow(g);
    const gated = inTensors(c.q, c.atoms, ['s', 's2']);
    const a = u32(f32(z)); const b = u32(f32(g));
    let ok = a.length === b.length;
    for (let i = 0; i < a.length && ok; i++) ok = gated[i] ? a[i] === 0 : a[i] === b[i];
    check(`${z}: ${g} with every entry of s and s2 +0.0 (stake lines 273, 275)`, ok);
  }
  // The skeleton cores: the v6 tensors as stored, the object tensors DRAW(SEED_GI, q, 192)'s (HOT's at q = 32 off wpe,
  // GI_64_192's at q = 64).
  const st = cores.readSafetensors(new Uint8Array(readFileSync(join(process.env.GW_INFER1_RATCHET, 'docs/kindscope/workbench/model.safetensors'))));
  const stName = { wte: 'wte.weight', wpe: 'wpe.weight', lnf_w: 'ln_f.weight', lnf_b: 'ln_f.bias' };
  const blockName = { ln1_w: 'ln1.weight', ln1_b: 'ln1.bias', qkv: 'attn.qkv.weight', proj: 'attn.proj.weight', ln2_w: 'ln2.weight', ln2_b: 'ln2.bias' };
  for (const [k, q, drawn] of [['V6Q16', 16, null], ['V6Q32', 32, HOT], ['V6Q64', 64, f32('GI_64_192')]]) {
    const c = f32(k);
    const bytes = new Uint8Array(c.buffer, c.byteOffset, c.byteLength);
    let copied = true;
    let object = true;
    for (const t of layout(q, 192)) {
      const src = t.block == null ? stName[t.name] : (blockName[t.name] ? `blocks.${t.block}.${blockName[t.name]}` : null);
      if (src) copied &&= eqBytes(bytes.subarray(4 * t.offset, 4 * (t.offset + t.n)), st[src].data);
      else if (drawn) object &&= eqBytes(u32(c).subarray(t.offset, t.offset + t.n), u32(drawn).subarray(t.offset, t.offset + t.n));
    }
    check(`${k}: wte, wpe, ln_f and every block's ln1, qkv, proj, ln2 are the skeleton file's bytes (stake line 274)`, copied);
    if (drawn) check(`${k}: ut, s, s2, v, az, ay are DRAW(SEED_GI, ${q}, 192)'s at their own index`, object);
  }

  // --only and plant P3 (README 9.6): the planted core differs from the instrument's; the core alone equals the full run's.
  const p3 = join(DEV, 'p3');
  const plain = await quiet('cores.mjs', () => cores.main({ out: join(p3, 'plain'), only: 'GI_7_61' }));
  const plant = await quiet('cores.mjs', () => cores.main({ out: join(p3, 'P3'), only: 'GI_7_61', seedGiPlusOne: true }));
  const g = readFileSync(join(DATA, 'cores', 'GI_7_61.core'));
  check('cores.mjs --only GI_7_61 writes the full run\'s bytes and a one-line cores.sha256',
    plain.code === 0 && eqBytes(readFileSync(join(p3, 'plain', 'cores', 'GI_7_61.core')), g) &&
    readFileSync(join(p3, 'plain', 'cores.sha256'), 'utf8').split('\n').filter((l) => l).length === 1);
  const pb = readFileSync(join(p3, 'P3', 'cores', 'GI_7_61.core'));
  check('cores.mjs --only GI_7_61 --seed-gi-plus-one (plant P3): the same size, other bytes', plant.code === 0 && pb.length === g.length && !eqBytes(pb, g));
  const s32 = await quiet('cores.mjs', () => cores.main({ out: join(p3, 'S32'), only: 'S32' }));
  check('cores.mjs --only S32 equals the pinned S32', s32.code === 0 && sha(readFileSync(join(p3, 'S32', 'cores', 'S32.core'))) === PIN_JSON.cores.find((x) => x.core === 'S32').sha256);
}

// ---------------------------------------------------------------------------------------------------------------
// build_ratchet.sh (README 1, 2.4, 5.3; stake lines 193, 194): built under $S/dev/a1/, gwrun and pingw by name.
// ---------------------------------------------------------------------------------------------------------------
{
  const r = spawnSync('bash', [join(PKG, 'build_ratchet.sh'), '--src', join(DEV, 'ratchet_src'), '--target', join(DEV, 'target-ratchet')],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const out = r.stdout.split('\n').filter((l) => l);
  for (const l of out) {
    const m = /^build_ratchet: (?:RED )?(.+?) sha256 ([0-9a-f]{64}), (\d+) bytes/.exec(l);
    if (m) { seen('build_ratchet.sh', 'sha256', m[1], m[2]); seen('build_ratchet.sh', 'bytes', m[1], m[3]); } else console.log(`  ${l}`);
  }
  check('build_ratchet.sh exits 0', r.status === 0, `exit ${r.status}; ${r.stderr.split('\n').slice(-4).join(' | ')}`);
  check('build_ratchet.sh: R-N trace and R-W trace_engine.wasm are the staked files', out.filter((l) => l.endsWith(': the staked file')).length === 2);
  for (const f of ['release/trace', 'wasm32-unknown-unknown/release/trace_engine.wasm']) {
    check(`build_ratchet.sh: the development build's ${f.split('/').pop()} equals $S/target/ratchet's`,
      eqBytes(readFileSync(join(DEV, 'target-ratchet', f)), readFileSync(join(S, 'target', 'ratchet', f))));
  }
  check('build_ratchet.sh: gwrun and pingw built in $S/target/release/examples', ['gwrun', 'pingw'].every((e) => existsSync(join(S, 'target/release/examples', e))));
}

// ---------------------------------------------------------------------------------------------------------------
// The 16 pins (README 12, row A1; stake section 18 item 2): K-S, K-J, R-W (produce.mjs), R-N (rn.mjs), H-R (gwrun).
// ---------------------------------------------------------------------------------------------------------------
const pinOf = (c, t) => PIN_JSON['gw-logits'].find((x) => x.core === c && x.seq === t);
const seqSha = (t) => sha(readFileSync(join(DATA, 'seq', `${t}.seq`)));
const coreSpec = (c) => ({ name: c, sha256: sha(readFileSync(join(DATA, 'cores', `${c}.core`))), file: join(DATA, 'cores', `${c}.core`) });
const seqSpec = (t) => ({ name: t, sha256: seqSha(t), reset: SEQS.find((s) => s.name === t).reset });
{
  for (const arm of ['K-S', 'K-J', 'R-W']) {
    const r = await quiet('node/produce.mjs', () => produce.main({ arm, session: 1, out: join(EQ, arm), cores: PINNED, seqs: PIN_SEQS,
      data: DATA, runDir: RUN }));
    showRunLines('node/produce.mjs', r.lines);
    check(`produce.mjs --arm ${arm} on the 16 pins exits 0`, r.code === 0 && r.err == null, r.err?.message);
  }
  {
    const r = await quiet('node/rn.mjs', () => rn.main({ session: 1, out: join(EQ, 'R-N'), cores: PINNED, seqs: PIN_SEQS, data: DATA, runDir: RUN }));
    showRunLines('node/rn.mjs', r.lines);
    check('rn.mjs on the 16 pins exits 0', r.code === 0 && r.err == null, r.err?.message);
  }
  {
    const gwrun = join(S, 'target/release/examples/gwrun');
    // README 12: the guard before the referee opens any core (gwrun is a Rust binary; its caller asks the guard).
    let allowed = true;
    try {
      assertAllowed({ engines: ['H-R'], modules: [{ key: 'gwrun', sha256: sha(readFileSync(gwrun)) }], cores: PINNED.map(coreSpec),
        seqs: PIN_SEQS.map(seqSpec), timing: null, cold: false, recorded_time: false, pageEngine: false, session: 1 });
    } catch (e) { allowed = false; check('guard allows gwrun on the 16 pins', false, e.message); }
    let codes = 0;
    if (allowed) {
      for (const c of PINNED) {
        mkdirSync(join(EQ, 'H-R', c), { recursive: true });
        for (const t of PIN_SEQS) {
          const row = coreRow(c);
          const s = SEQS.find((x) => x.name === t);
          const args = [join(DATA, 'cores', `${c}.core`), String(row.q), String(row.atoms), join(DATA, 'seq', `${t}.seq`),
            ...(s.reset != null ? [join(DATA, 'seq', `${t}.reset`)] : []), join(EQ, 'H-R', c, t)];
          const r = spawnSync(gwrun, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
          if (r.status !== 0) codes++;
          showRunLines('gwrun', r.stdout.split('\n').filter((l) => l));
        }
      }
      check('gwrun on the 16 pins exits 0 every time', codes === 0);
    }
  }
  for (const [p, dir] of [['K-S', 'K-S'], ['K-J', 'K-J'], ['R-W', 'R-W'], ['R-N', 'R-N'], ['H-R', 'H-R']]) {
    let eq = 0; let recs = 0;
    const bad = [];
    for (const c of PINNED) {
      for (const t of PIN_SEQS) {
        const pin = pinOf(c, t);
        const f = join(EQ, dir, c, `${t}.logits`);
        const j = join(EQ, dir, c, `${t}.json`);
        if (!existsSync(f) || !existsSync(j)) { bad.push(`${c}/${t} missing`); continue; }
        const b = readFileSync(f);
        if (sha(b) === pin.sha256 && b.length === pin.steps * 1024) eq++; else bad.push(`${c}/${t}`);
        const rec = JSON.parse(readFileSync(j, 'utf8'));
        const keys = ['producer', 'core', 'seq', 'session', 'steps', 'reset_step', 'written', 'refused', 'why', 'first_refused',
          'logits_sha256', 'logits_bytes', 'inputs', 'host', 'page_sha256', 'seconds', ...(p === 'R-N' ? ['processes', 'split'] : [])];
        const doesRefuse = p !== 'R-N' && p !== 'R-W';
        const ok = JSON.stringify(Object.keys(rec)) === JSON.stringify(keys) && rec.seconds === null && rec.producer === p &&
          rec.core === c && rec.seq === t && rec.steps === pin.steps && rec.written === pin.steps && rec.logits_sha256 === sha(b) &&
          rec.reset_step === SEQS.find((s) => s.name === t).reset && rec.first_refused === null &&
          (doesRefuse ? (JSON.stringify(rec.refused) === '[]' && JSON.stringify(rec.why) === '{}') : (rec.refused === null && rec.why === null)) &&
          (p !== 'R-N' || rec.processes.every((x) => x.stderr === null));
        if (ok) recs++; else bad.push(`${c}/${t} record`);
      }
    }
    check(`${p}: 16 of 16 logits files equal pinsgw.json's gw-logits sha256 and step count`, eq === 16, bad.join(', '));
    check(`${p}: 16 records in README 3.3's key order, written = steps, no refusal, "seconds": null`, recs === 16, bad.join(', '));
  }
  {
    // R-N's split (README 5.2, G5's R-N rows): T4 as two processes of 100 steps; the tail equals the sequence from the reset.
    const rec = JSON.parse(readFileSync(join(EQ, 'R-N', 'S32', 'T4.json'), 'utf8'));
    check('R-N S32/T4: two processes of 100 steps, the tail equal to T4 from step 100, stderr dropped',
      rec.processes.length === 2 && rec.processes.every((x) => x.steps === 100 && x.stderr === null) && rec.split.reset_step === 100 &&
      rec.split.tail_equals_seq_from_reset === true && rec.split.tail_sha256 === sha(readFileSync(join(RUN, 'rn_tail', 'T4.tail'))) &&
      rec.processes.every((x) => x.argv.every((a) => !a.startsWith('/'))));
  }
  // The pin files for the other packages (README 12; section 7.6's `dev: {dir}`): K-S's files, each equal to the pin.
  let written = 0;
  for (const c of PINNED) {
    mkdirSync(join(PINS, c), { recursive: true });
    for (const t of PIN_SEQS) {
      const b = readFileSync(join(EQ, 'K-S', c, `${t}.logits`));
      if (sha(b) !== pinOf(c, t).sha256) continue;
      writeFileSync(join(PINS, c, `${t}.logits`), b);
      written++;
    }
  }
  check('$S/dev/pins/<CORE>/<SEQ>.logits: 16 files written, each equal to pinsgw.json', written === 16 &&
    PINNED.every((c) => PIN_SEQS.every((t) => sha(readFileSync(join(PINS, c, `${t}.logits`))) === pinOf(c, t).sha256)));
}

// ---------------------------------------------------------------------------------------------------------------
// The states (README 5.1, 9.5): --states 0 on S32/T2 against gw-state's picks; --states-all on S32/T1 and S32/T2.
// ---------------------------------------------------------------------------------------------------------------
{
  const gs = PIN_JSON['gw-state'].find((x) => x.core === 'S32' && x.seq === 'T2');
  const STATE = 13 * 192 * 4;
  const hexOf = (buf, off) => Array.from({ length: 13 }, (_, w) => Array.from({ length: 192 }, (_, i) =>
    buf.readUInt32LE(off + (w * 192 + i) * 4).toString(16).padStart(8, '0')));
  for (const arm of ['K-S', 'K-J']) {
    const dir = join(DEV, 'states', arm, 's0');
    const r = await quiet('node/produce.mjs', () => produce.main({ arm, session: 1, out: dir, cores: ['S32'], seqs: ['T2'], states: 0, data: DATA, runDir: RUN }));
    showRunLines('node/produce.mjs', r.lines);
    const f = join(dir, 'S32', 'T2.states.0');
    const ok = r.code === 0 && existsSync(f) && statSync(f).size === STATE &&
      JSON.stringify(hexOf(readFileSync(f), 0)) === JSON.stringify(gs.at.find((a) => a.step === 0).states);
    check(`${arm} --states 0 on S32/T2: the 13 states equal pinsgw.json's gw-state picks at step 0`, ok, r.err?.message);
    check(`${arm} --states 0 on S32/T2: .logits and .json equal the run without the flag`,
      eqBytes(readFileSync(join(dir, 'S32', 'T2.logits')), readFileSync(join(EQ, arm, 'S32', 'T2.logits'))) &&
      readFileSync(join(dir, 'S32', 'T2.json'), 'utf8') === readFileSync(join(EQ, arm, 'S32', 'T2.json'), 'utf8'));
  }
  for (const t of ['T1', 'T2']) {
    const dir = join(DEV, 'states', 'K-S', `all-${t}`);
    const r = await quiet('node/produce.mjs', () => produce.main({ arm: 'K-S', session: 1, out: dir, cores: ['S32'], seqs: [t], statesAll: true, data: DATA, runDir: RUN }));
    showRunLines('node/produce.mjs', r.lines);
    const f = join(dir, 'S32', `${t}.states`);
    check(`K-S --states-all on S32/${t}: 256 steps of 13 x 192 f32, logits equal to the run without the flag`,
      r.code === 0 && existsSync(f) && statSync(f).size === 256 * STATE &&
      eqBytes(readFileSync(join(dir, 'S32', `${t}.logits`)), readFileSync(join(EQ, 'K-S', 'S32', `${t}.logits`))), r.err?.message);
    if (t === 'T2') {
      const b = readFileSync(f);
      check('K-S --states-all on S32/T2: equals gw-state\'s sha256 over every step, and its picks at steps 0, 127, 255',
        sha(b) === gs.sha256 && gs.at.every((a) => JSON.stringify(hexOf(b, a.step * STATE)) === JSON.stringify(a.states)));
      seen('node/produce.mjs', 'gw-state sha256', 'K-S/S32/T2', sha(b));
    } else {
      const d1 = join(DEV, 'states', 'K-S', 's255');
      const r1 = await quiet('node/produce.mjs', () => produce.main({ arm: 'K-S', session: 1, out: d1, cores: ['S32'], seqs: ['T1'], states: 255, data: DATA, runDir: RUN }));
      showRunLines('node/produce.mjs', r1.lines);
      check('K-S --states-all on S32/T1: its step 255 equals --states 255', r1.code === 0 &&
        eqBytes(readFileSync(f).subarray(255 * STATE), readFileSync(join(d1, 'S32', 'T1.states.255'))));
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// The guard in the producers (README 12, "Closed"): --first-run-only and a sequence outside T1 to T4 are refused
// before any engine starts.
// ---------------------------------------------------------------------------------------------------------------
{
  const dir = join(DEV, 'run', 'refused');
  const a = await quiet('node/produce.mjs', () => produce.main({ arm: 'K-S', session: 1, out: dir, cores: ['S32'], seqs: ['T1'], firstRunOnly: true, data: DATA, runDir: RUN }));
  check('produce.mjs --first-run-only is refused by the closed guard', a.err != null && /^guard: /.test(a.err.message) && !existsSync(join(dir, 'S32')));
  const b = await quiet('node/rn.mjs', () => rn.main({ session: 1, out: dir, cores: ['S32'], seqs: ['T1'], firstRunOnly: true, data: DATA, runDir: RUN }));
  check('rn.mjs --first-run-only is refused by the closed guard', b.err != null && /^guard: /.test(b.err.message) && !existsSync(join(dir, 'S32')));
  const c = await quiet('node/produce.mjs', () => produce.main({ arm: 'K-S', session: 1, out: dir, cores: ['S32'], seqs: ['T5'], data: DATA, runDir: RUN }));
  check('produce.mjs on T5 is refused by the closed guard', c.err != null && /^guard: /.test(c.err.message) && !existsSync(join(dir, 'S32')));
  const p = produce.parse(['--arm', 'K-S', '--session', '2', '--out', '$S/dev/a1/x']);
  check('produce.mjs command line: the staked lists of lib/names.mjs and $RUN as runDir',
    JSON.stringify(p.cores) === JSON.stringify(CORES.map((x) => x.name)) && JSON.stringify(p.seqs) === JSON.stringify(SEQS.map((x) => x.name)) &&
    p.runDir === paths.run(2) && p.out === '$S/dev/a1/x');
}

// ---------------------------------------------------------------------------------------------------------------
// The adapters (README 4) on the pinned S32 only; the refusal paths are the lane's gw-refuse rows.
// ---------------------------------------------------------------------------------------------------------------
{
  const why = (call) => PIN_JSON['gw-refuse'].find((r) => r.call === call).why;
  const s32 = new Uint8Array(readFileSync(join(DATA, 'cores', 'S32.core')));
  const t1 = new Uint8Array(readFileSync(join(DATA, 'seq', 'T1.seq')));
  const pinT1 = readFileSync(join(PINS, 'S32', 'T1.logits'));
  const mods = { 'K-S': readFileSync(join(WT, 'engine/kernel/gw.wasm')), 'K-J': readFileSync(join(WT, 'engine/kernel/kernel.wasm')),
    'R-W': readFileSync(join(S, 'target/ratchet/wasm32-unknown-unknown/release/trace_engine.wasm')) };
  const key = { 'K-S': 'gw.wasm', 'K-J': 'kernel.wasm', 'R-W': 'trace_engine.wasm' };
  const pages = { 'K-S': 126, 'K-J': 1786 };
  for (const arm of ['K-S', 'K-J', 'R-W']) {
    assertAllowed({ engines: [arm], modules: [{ key: key[arm], sha256: sha(mods[arm]) }], cores: [coreSpec('S32')], seqs: [seqSpec('T1')],
      timing: null, cold: false, recorded_time: false, pageEngine: false, session: 1 });
    const ad = arm === 'R-W' ? rw : kernel;
    const wasm = new Uint8Array(mods[arm]);
    const make = (q, atoms) => ad.create({ id: arm, source_core: { name: 'S32', sha256: sha(s32) }, wasm, glue: null, runtimeUrls: null,
      core: { name: 'S32', q, atoms, bytes: s32 }, graph: null, dense: null, regime: 'pass' });
    if (arm !== 'R-W') {
      const got = [];
      for (const [q, a] of [[0, 192], [65, 192], [32, 0], [32, 193]]) {
        try { await make(q, a); got.push('created'); } catch (e) { got.push(e.message); }
      }
      check(`${arm} create on S32's bytes with gw_core(0, 192), (65, 192), (32, 0), (32, 193): refused: why ${why('gw_core(0, 192)')} each`,
        got.every((m, i) => m === `refused: why ${why(['gw_core(0, 192)', 'gw_core(65, 192)', 'gw_core(32, 0)', 'gw_core(32, 193)'][i])}`), got.join('; '));
    }
    const inst = await make(32, 192);
    const info = inst.info();
    check(`${arm} info(): threads 1, simd false, pages from memory${pages[arm] ? ' (README 2.4)' : ''}`,
      info.threads === 1 && info.simd === false && (pages[arm] == null || info.pages === pages[arm]) && typeof info.info_source === 'string');
    check(`${arm} meta and inst.id (README 4)`, ad.meta.klass === 'bit' && JSON.stringify(ad.meta.regimes) === '["pass"]' &&
      ad.meta.refuses === (arm !== 'R-W') && inst.id === arm);
    if (arm !== 'R-W') {
      let st;
      try { inst.states(); st = 'returned'; } catch (e) { st = e.message; }
      check(`${arm} states() before a step: refused: why ${why('gw_state(0) before a step')}`, st === `refused: why ${why('gw_state(0) before a step')}`, st);
      const a = inst.step(256); const b = inst.step(-1);
      check(`${arm} step(256), step(-1): refused with why ${why('gw_step(256)')}`, !a.ok && a.why === why('gw_step(256)') && !b.ok && b.why === why('gw_step(-1)'));
    }
    const out = new Uint8Array(257 * 1024);
    const r = inst.pass(t1, { out, offset: 1024 });
    check(`${arm} pass(T1, {offset: 1024}): 256 steps written at the offset, equal to the S32/T1 pin`,
      r.steps === 256 && r.written === 256 && r.refused.length === 0 && eqBytes(out.subarray(1024), pinT1) && out.subarray(0, 1024).every((x) => x === 0));
    if (arm !== 'R-W') {
      const c = inst.step(0);
      check(`${arm} step(0) at pos 256: refused with why ${why('gw_step(0) at pos 256')}`, !c.ok && c.why === why('gw_step(0) at pos 256'));
      const s = inst.states();
      check(`${arm} states() after the pass: 13 x 192 f32`, s instanceof Float32Array && s.length === 13 * 192);
    } else {
      let st;
      try { inst.states(); st = 'returned'; } catch (e) { st = e.message; }
      check('R-W states() throws (README 4)', st !== 'returned');
    }
    const f = inst.first(0);
    check(`${arm} first(0): the S32/T1 pin's step 0`, f instanceof Float32Array && f.length === 256 && eqBytes(new Uint8Array(f.buffer), pinT1.subarray(0, 1024)));
    inst.reset();
    const st0 = inst.step(0);
    check(`${arm} reset() then step(0): the S32/T1 pin's step 0`, st0.ok && eqBytes(new Uint8Array(st0.logits.buffer), pinT1.subarray(0, 1024)));
    inst.dispose();
    let idErr = null;
    try { await ad.create({ id: 'NEUTRAL', wasm, core: { name: 'S32', q: 32, atoms: 192, bytes: s32 } }); } catch (e) { idErr = e.message; }
    check(`${arm} adapter refuses an id it does not serve`, idErr != null && !/^refused: why/.test(idErr));
    if (arm === 'R-W') {
      let lenErr = null;
      try { await make(16, 192); } catch (e) { lenErr = e.message; }
      check('R-W create with a length other than the layout\'s is an error, not a refusal', lenErr != null && !/^refused: why/.test(lenErr));
    }
  }
  // README 9.0: the plant markers of kernel_host.mjs; README 4: the adapters are pure (no node: import, no fetch, no file).
  const kh = readFileSync(join(PKG, 'kernel_host.mjs'), 'utf8').split('\n');
  const p5 = kh.filter((l) => l.includes('// PLANT-P5'));
  const p12 = kh.filter((l) => l.includes('// PLANT-P12'));
  check('kernel_host.mjs: one // PLANT-P5 on the gw_reset before the reset step, one // PLANT-P12 on the loop bound',
    p5.length === 1 && /gw_reset\(\)/.test(p5[0]) && /resetAt/.test(p5[0]) && p12.length === 1 && /for \(let t = 0; t < n; t\+\+\)/.test(p12[0]));
  const pure = ['kernel_host.mjs', 'arms/kernel.mjs', 'arms/rw.mjs', 'arms/neutral.mjs'].every((f) => {
    const s = readFileSync(join(PKG, f), 'utf8');
    return !/from 'node:/.test(s) && !/\bfetch\(/.test(s) && !/readFile/.test(s) && !/import\(/.test(s);
  });
  check('kernel_host.mjs and arms/*.mjs import no node: module, fetch nothing and read no file', pure);
}

// ---------------------------------------------------------------------------------------------------------------
// The neutral module (README 1, 4): its held bytes, the guard's digest, one pass of run(200000000).
// ---------------------------------------------------------------------------------------------------------------
{
  const neutral = await import('../arms/neutral.mjs');
  const b = neutral.wasmBytes();
  check('arms/neutral.mjs: 120 held bytes, sha256 the guard\'s NEUTRAL and $S/jitter/loop.wasm\'s', b.length === 120 &&
    sha(b) === neutral.SHA256 && eqBytes(b, readFileSync(join(S, 'jitter', 'loop.wasm'))));
  assertAllowed({ engines: ['NEUTRAL'], modules: [{ key: 'neutral', sha256: sha(b) }], cores: [], seqs: [], timing: null, cold: false,
    recorded_time: false, pageEngine: false });
  const inst = await neutral.create({ id: 'NEUTRAL' });
  const info = inst.info();
  const out = new Uint8Array(8);
  const r = inst.pass(new Uint8Array(0), { out, offset: 4 });
  let a = 0x9E3779B9 | 0;
  for (let i = 0; i < 200000000; i++) a = ((a + i) | 0) ^ 0x5bd1e995;
  check('neutral: meta NEUTRAL, info 1, false, 0 pages; pass writes run(200000000)\'s i32 little-endian at the offset',
    neutral.meta.id === 'NEUTRAL' && info.threads === 1 && info.simd === false && info.pages === 0 &&
    r.refused.length === 0 && new DataView(out.buffer).getInt32(4, true) === a && out.subarray(0, 4).every((x) => x === 0));
  inst.dispose();
}

// ---------------------------------------------------------------------------------------------------------------
// gwrun's argument and shape paths (README 5.3) on the pinned S32: exit 2 on a wrong count or a length other than the
// layout's; a shape outside the box is the referee's own refusal, every step refused (the lane's gw-refuse rows).
// ---------------------------------------------------------------------------------------------------------------
{
  const gwrun = join(S, 'target/release/examples/gwrun');
  const dir = join(DEV, 'run', 'gwrun');
  mkdirSync(dir, { recursive: true });
  const core = join(DATA, 'cores', 'S32.core');
  const t1 = join(DATA, 'seq', 'T1.seq');
  assertAllowed({ engines: ['H-R'], modules: [{ key: 'gwrun', sha256: sha(readFileSync(gwrun)) }], cores: [coreSpec('S32')],
    seqs: [seqSpec('T1')], timing: null, cold: false, recorded_time: false, pageEngine: false, session: 1 });
  const noCore = PIN_JSON['gw-refuse'].find((r) => r.call === 'gw_step(65) before gw_core').why;
  const a = spawnSync(gwrun, [core, '32', '192', t1], { stdio: 'ignore' });
  check('gwrun with four arguments exits 2', a.status === 2);
  const b = spawnSync(gwrun, [core, '16', '192', t1, join(dir, 'len')], { stdio: 'ignore' });
  check('gwrun on S32\'s file with q 16 exits 2 and writes nothing', b.status === 2 && !existsSync(join(dir, 'len.json')));
  const c = spawnSync(gwrun, [core, '0', '192', t1, join(dir, 'shape')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  showRunLines('gwrun', c.stdout.split('\n').filter((l) => l));
  const rec = c.status === 0 ? JSON.parse(readFileSync(join(dir, 'shape.json'), 'utf8')) : null;
  check('gwrun with q 0 on S32: every step refused, nothing written (Gw::core refused with why 6, each step then why 1)',
    rec != null && rec.written === 0 && rec.refused.length === 256 && rec.first_refused === 0 &&
    Object.values(rec.why).every((w) => w === noCore) && rec.logits_bytes === 0 && rec.seconds === null);
}

console.log(`a1: ${nOk} ok, ${nFail} FAIL`);
process.exitCode = nFail === 0 ? 0 : 1;
