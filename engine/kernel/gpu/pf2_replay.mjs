// PRICE-FORM-2 run 2: replay one committed cell on the WASM kernel (CPU, worker threads), no GPU. The same world, the
// same rule (l2_rule2), every direction by the kernel's own l2_dir (run) or l2_cal_dir (cal), the totals by the lane's
// host rule (rising d, Neumaier), then each field the lane recorded compared with the committed record, in bits.
// For a run cell the per-direction words (24 partials and the count as i64, 200 bytes a direction, rising d) are
// hashed exactly as l2gpu_run.mjs hashes the device's output, so lane_digest is compared too: every direction in bits.
// usage: node pf2_replay.mjs <committed cell .json> run|cal [--wasm path] [--threads N] [--out f] [--dirs a:b]
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const H2 = 0x1F10000, PART = H2 + 0x200, CAL = H2 + 0x2C0;
const setup = async (wasm, kind, mask, off, rule) => {
  const X = (await WebAssembly.instantiate(new WebAssembly.Module(readFileSync(wasm)), {})).exports;
  X.l2_init();
  if (X.l2_world(kind, mask, off) !== 1 || X.l2_rule2(...rule) !== 1) throw new Error('refused');
  return X;
};

if (!isMainThread) {
  const { wasm, kind, mask, off, rule, mode, d0, d1 } = workerData;
  const X = await setup(wasm, kind, mask, off, rule);
  const w = mode === 'cal' ? 9 : 25;
  const out = new Float64Array((d1 - d0) * w);
  for (let d = d0; d < d1; d++) {
    const c = mode === 'cal' ? X.l2_cal_dir(d) : X.l2_dir(d);
    out.set(new Float64Array(X.memory.buffer, mode === 'cal' ? CAL : PART, w - 1), (d - d0) * w);
    out[(d - d0) * w + w - 1] = c;
  }
  parentPort.postMessage(out, [out.buffer]);
} else {
  const a = process.argv.slice(2);
  const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const [cellf, mode] = a;
  const ref = JSON.parse(readFileSync(cellf, 'utf8'));
  const wasm = opt('--wasm');
  const threads = Number(opt('--threads', '4'));
  const kind = ref.kind, mask = ref.mask, off = ref.off;
  const ruleS = mode === 'cal' ? ref.rule.join(',') : ref.rule;
  const rule = ruleS.split(',').map(Number);
  const t0 = performance.now();
  const X = await setup(wasm, kind, mask, off, rule);
  const ndir = X.l2_ndir(), nrad = X.l2_nrad();
  const dv = new DataView(X.memory.buffer);
  const header_rule = [52, 56, 60].map((o) => dv.getInt32(H2 + o, true)).concat([dv.getFloat64(H2 + 64, true)],
    [72, 76, 80, 136, 140].map((o) => dv.getInt32(H2 + o, true)), [dv.getFloat64(H2 + 112, true), dv.getFloat64(H2 + 128, true)]);
  const [D0, D1] = opt('--dirs', `0:${ndir}`).split(':').map(Number);
  const chunk = Math.max(1, Math.ceil((D1 - D0) / (threads * 16)));
  const jobs = [];
  for (let d = D0; d < D1; d += chunk) jobs.push([d, Math.min(D1, d + chunk)]);
  const results = new Array(jobs.length);
  let next = 0;
  const self = fileURLToPath(import.meta.url);
  await Promise.all(Array.from({ length: threads }, async () => {
    while (next < jobs.length) {
      const j = next++;
      const [d0, d1] = jobs[j];
      results[j] = await new Promise((res, rej) => {
        const w = new Worker(self, { workerData: { wasm, kind, mask, off, rule, mode, d0, d1 } });
        w.once('message', res); w.once('error', rej);
      });
    }
  }));
  const nch = mode === 'cal' ? 8 : 24, w = nch + 1;
  const s = new Float64Array(nch), c = new Float64Array(nch);
  const hash = createHash('sha256');
  const word = Buffer.alloc(200);
  let pts = 0, bad = 0, dirs = 0;
  for (let j = 0; j < jobs.length; j++) {
    const r = results[j], n = jobs[j][1] - jobs[j][0];
    for (let k = 0; k < n; k++) {
      const o = k * w, cnt = r[o + nch];
      dirs++;
      if (cnt !== nrad) bad++;
      if (mode === 'cal') { if (cnt === nrad) pts += cnt; } else pts += cnt > 0 ? cnt : 0;
      for (let i = 0; i < nch; i++) {
        const p = r[o + i]; const t = s[i] + p;
        if (Math.abs(s[i]) >= Math.abs(p)) c[i] += (s[i] - t) + p; else c[i] += (p - t) + s[i];
        s[i] = t;
      }
      if (mode !== 'cal') {
        for (let i = 0; i < 24; i++) word.writeDoubleLE(r[o + i], 8 * i);
        word.writeBigInt64LE(BigInt(cnt), 192);
        hash.update(word);
      }
    }
  }
  const tot = Array.from(s, (x, i) => x + c[i]);
  const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
  const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };
  const secs = (performance.now() - t0) / 1000;
  const kernel_digest = createHash('sha256').update(readFileSync(wasm)).digest('hex');
  const rec = { cell: cellf.split('/').pop(), mode, rule: ruleS, ndir, nrad, dirs, points: pts, dirs_with_wrong_count: bad,
    secs, threads: `wasm x${threads}`, kernel_digest, host: process.platform + '/' + process.arch, node: process.version };
  const cmp = [];
  const eq = (name, x, y) => cmp.push({ field: name, equal: JSON.stringify(x) === JSON.stringify(y), replay: x, committed: y });
  const partial = D0 !== 0 || D1 !== ndir;
  if (mode === 'cal') {
    rec.cal_hex = tot.map(hex); rec.cal = tot;
    eq('ndir', ndir, ref.ndir); eq('nrad', nrad, ref.nrad);
    if (!partial) { eq('points', pts, ref.points); eq('dirs_with_wrong_count', bad, ref.dirs_with_wrong_count); eq('cal_hex', rec.cal_hex, ref.cal_hex); eq('cal', tot, ref.cal); }
  } else {
    rec.tot = tot.map(hex); rec.header_rule = header_rule;
    rec.lane_digest = hash.digest('hex');
    eq('ndir', ndir, ref.ndir); eq('nrad', nrad, ref.nrad); eq('header_rule', header_rule, ref.header_rule);
    if (!partial) {
      eq('dirs', dirs, ref.dirs); eq('points', pts, ref.points); eq('dirs_with_wrong_count', bad, ref.dirs_with_wrong_count);
      eq('tot', rec.tot, ref.tot); eq('lane_digest', rec.lane_digest, ref.lane_digest);
    }
  }
  eq('kernel_digest', kernel_digest, ref.kernel_digest);
  rec.compare = cmp;
  rec.byte_equal = !partial && cmp.every((x) => x.equal);
  if (partial) rec.dirs_range = [D0, D1];
  const line = JSON.stringify(rec);
  if (opt('--out', null)) writeFileSync(opt('--out'), line + '\n');
  console.log(`${rec.cell} ${mode} ${ruleS} points ${pts} ${secs.toFixed(1)}s ${partial ? 'PARTIAL' : rec.byte_equal ? 'BIT-EQUAL' : 'DIFFERS: ' + cmp.filter((x) => !x.equal).map((x) => x.field).join(',')}`);
}
