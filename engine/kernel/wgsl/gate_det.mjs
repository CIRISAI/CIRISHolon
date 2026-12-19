// G-W-DET (SPEC_WGSL.md section 5): the same bits again. (a) each of G-W-UNIT's dispatch shapes twice; (b) the records
// split over 1, 2 and 5 dispatches; (c) every adapter here with the identical shader text: Dawn in Node on Metal and
// headless Chrome's WebGPU on Metal (browser/det.html). The bar is EXACT: equal sha256 of each function's whole output
// (values, then flags). Plants: PD1 (lowest bit flipped at local_invocation_id.x == 0; checks across shapes and splits
// convict it), PD2 (each record written to the slot an atomicAdd hands out; the repeat convicts it), PD3 (the shader
// Chrome loads with L1_S1's lowest bit flipped; check (c) convicts it).
// usage: node gate_det.mjs <outdir> [--chrome <path>]     exit 0 GREEN, 1 RED
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import http from 'node:http';
import { join, resolve } from 'node:path';
import * as H from './host.mjs';
import * as U from './unit_step1.mjs';

const args = process.argv.slice(2);
const outDir = resolve(args[0] && !args[0].startsWith('--') ? args[0] : join(H.here, 'build/det'));
const CHROME = args.includes('--chrome') ? args[args.indexOf('--chrome') + 1] : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const work = join(H.here, 'build/det_work'); mkdirSync(outDir, { recursive: true }); mkdirSync(work, { recursive: true });
const log = []; const say = (s) => { console.log(s); log.push(s); };
const gwasm = U.gateBuild(work);
const t = U.translate(gwasm, work);
const code = U.shader(t.leaves);
const sg = U.sourceGate(code, t.leaves, t.counts); if (sg.gate !== 'GREEN') { say('source gate RED: ' + sg.fail.join('; ')); process.exit(1); }
const codePD1 = U.shader(t.leaves, 'PD1'); const codePD2 = U.shader(t.leaves, 'PD2');
const S1 = 'vec2<u32>(0x55555549u, 0xbfc55555u)'; // L1_S1 = 0xBFC5555555555549
if (!code.includes(S1)) throw new Error('L1_S1 literal not found');
const codePD3 = code.replace(S1, 'vec2<u32>(0x55555548u, 0xbfc55555u)');
const { dev, info } = await H.device();
const rec = { gate: 'G-W-DET', unit: 'S1X step 1', date: new Date().toISOString(), node_adapter: info, shader_sha256: H.sha256(code), gate_build_sha256: H.sha256(readFileSync(gwasm)), a: {}, b: {}, c: {}, plants: {} };
say(`G-W-DET, S1X step 1; shader ${rec.shader_sha256.slice(0, 16)}; Node: ${info.device} (${info.description}), Dawn npm ${info.dawn_npm}`);
const pipes = {};
const pipeOf = async (tag, c, wg) => { const k = tag + wg; if (!pipes[k]) pipes[k] = await H.pipeline(dev, c, { WG: wg }); return pipes[k]; };
const inputs = {}; for (const fn of U.FNS) inputs[fn] = U.inputs(fn).inArr;
let green = true;
const nodeC = {};
const pd = { PD1: { shapes: new Set(), splits: new Set() }, PD2: { repeat: 0 } };
for (const fn of U.FNS) {
  const id = U.FN_ID[fn]; const inArr = inputs[fn];
  // (a) each shape twice
  const dig = [];
  for (const sh of U.SHAPES) {
    const p = await pipeOf('main', code, sh.wg);
    const d1 = U.digestOf(await U.deviceRun(dev, p, inArr, id, sh)); const d2 = U.digestOf(await U.deviceRun(dev, p, inArr, id, sh));
    dig.push(d1, d2);
  }
  const aOk = dig.every((d) => d === dig[0]); green = green && aOk; nodeC[fn] = dig[0];
  rec.a[fn] = { digest: dig[0], all_equal: aOk, runs: dig.length };
  // (b) splits over 1, 2, 5 dispatches (one invocation a record)
  const sd = [];
  for (const k of [1, 2, 5]) sd.push(U.digestOf(await U.deviceRun(dev, await pipeOf('main', code, 256), inArr, id, { ...U.SHAPES[2], splits: k })));
  const bOk = sd.every((d) => d === dig[0]); green = green && bOk;
  rec.b[fn] = { digests_equal: bOk, splits: [1, 2, 5] };
  // PD1: across shapes and splits
  const p1 = [];
  for (const sh of U.SHAPES) p1.push(U.digestOf(await U.deviceRun(dev, await pipeOf('PD1', codePD1, sh.wg), inArr, id, sh)));
  for (const k of [2, 5]) p1.push(U.digestOf(await U.deviceRun(dev, await pipeOf('PD1', codePD1, 256), inArr, id, { ...U.SHAPES[2], splits: k })));
  const p1r = U.digestOf(await U.deviceRun(dev, await pipeOf('PD1', codePD1, 64), inArr, id, U.SHAPES[0]));
  pd.PD1[fn] = { distinct_across_shapes_and_splits: new Set(p1).size, repeat_equal: p1r === p1[0] };
  // PD2: the repeat
  const p2a = U.digestOf(await U.deviceRun(dev, await pipeOf('PD2', codePD2, 256), inArr, id, U.SHAPES[2], 'PD2'));
  const p2b = U.digestOf(await U.deviceRun(dev, await pipeOf('PD2', codePD2, 256), inArr, id, U.SHAPES[2], 'PD2'));
  pd.PD2[fn] = { repeat_differs: p2a !== p2b };
  say(`${fn}: (a) ${dig.length} runs over 3 shapes ${aOk ? 'all equal' : 'DIFFER'} ${dig[0].slice(0, 16)}; (b) splits 1,2,5 ${bOk ? 'equal' : 'DIFFER'}; PD1 ${new Set(p1).size} distinct digests over shapes and splits (repeat ${p1r === p1[0] ? 'equal' : 'differs'}); PD2 repeat ${p2a !== p2b ? 'differs' : 'equal'}`);
}

// (c) headless Chrome, the identical shader text; and PD3 (the page served a one-bit change)
async function chrome(shaderText, tag) {
  const prof = join(work, 'chrome-' + tag); rmSync(prof, { recursive: true, force: true }); mkdirSync(prof, { recursive: true });
  const page = readFileSync(join(H.here, 'browser/det.html'));
  let ch; let done;
  const result = new Promise((r) => { done = r; });
  const srv = http.createServer((q, s) => {
    const u = new URL(q.url, 'http://x');
    if (u.pathname === '/result') { let b = ''; q.on('data', (d) => { b += d; }); q.on('end', () => { s.end(); done(JSON.parse(b)); }); return; }
    if (u.pathname === '/det.html') { s.setHeader('content-type', 'text/html'); s.end(page); return; }
    if (u.pathname === '/step1.wgsl') { s.setHeader('content-type', 'text/plain'); s.end(shaderText); return; }
    const m = u.pathname.match(/^\/in\/(\w+)\.bin$/);
    if (m && inputs[m[1]]) { s.setHeader('content-type', 'application/octet-stream'); s.end(Buffer.from(inputs[m[1]].buffer)); return; }
    s.statusCode = 404; s.end();
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  ch = spawn(CHROME, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--enable-unsafe-webgpu', `--user-data-dir=${prof}`, `http://127.0.0.1:${srv.address().port}/det.html`], { stdio: 'ignore' });
  const timer = setTimeout(() => done({ error: 'timeout after 600 s' }), 600000);
  const r = await result; clearTimeout(timer);
  ch.kill(); srv.close(); await new Promise((x) => setTimeout(x, 500)); rmSync(prof, { recursive: true, force: true });
  return r;
}
const chromeVersion = execFileSync(CHROME, ['--version']).toString().trim();
const cr = await chrome(code, 'main');
rec.c = { chrome: chromeVersion, adapter: cr.adapter, ua: cr.ua, error: cr.error, shader_sha256_in_page: cr.shader_sha256, fns: {} };
if (cr.error) { say('Chrome: ' + cr.error); green = false; }
else {
  say(`Chrome: ${chromeVersion}; adapter ${JSON.stringify(cr.adapter)}; shader in page ${cr.shader_sha256.slice(0, 16)} ${cr.shader_sha256 === rec.shader_sha256 ? '= Node\'s' : 'DIFFERS from Node\'s'}`);
  green = green && cr.shader_sha256 === rec.shader_sha256;
  for (const fn of U.FNS) {
    const eq = cr.fns[fn].sha256 === nodeC[fn]; green = green && eq;
    rec.c.fns[fn] = { chrome: cr.fns[fn].sha256, node: nodeC[fn], equal: eq, chrome_ms: cr.fns[fn].ms };
    say(`(c) ${fn}: Chrome ${cr.fns[fn].sha256.slice(0, 16)} ${eq ? '=' : '!='} Node ${nodeC[fn].slice(0, 16)}`);
  }
}
const cr3 = await chrome(codePD3, 'pd3');
const pd3 = cr3.error ? { error: cr3.error } : Object.fromEntries(U.FNS.map((fn) => [fn, cr3.fns[fn].sha256 !== nodeC[fn]]));
// the plants' verdicts
const pd1c = U.FNS.some((fn) => pd.PD1[fn].distinct_across_shapes_and_splits > 1);
const pd2c = U.FNS.some((fn) => pd.PD2[fn].repeat_differs);
const pd3c = !cr3.error && U.FNS.some((fn) => pd3[fn]);
rec.plants = { PD1: { ...pd.PD1, convicted: pd1c }, PD2: { ...pd.PD2, convicted: pd2c }, PD3: { differs_by_fn: pd3, convicted: pd3c } };
say(`plant PD1: ${pd1c ? 'CONVICTED' : 'MISSED'} (across shapes and splits)`);
say(`plant PD2: ${pd2c ? 'CONVICTED' : 'MISSED'} (repeat) ${JSON.stringify(Object.fromEntries(U.FNS.map((f) => [f, pd.PD2[f].repeat_differs])))}`);
say(`plant PD3: ${pd3c ? 'CONVICTED' : 'MISSED'} (Chrome against Node) ${JSON.stringify(pd3)}`);
green = green && pd1c && pd2c && pd3c;
rec.verdict = green ? 'GREEN' : 'RED';
say('G-W-DET ' + rec.verdict);
writeFileSync(join(outDir, 'det_record.json'), JSON.stringify(rec, null, 1));
writeFileSync(join(outDir, 'det_record.txt'), log.join('\n') + '\n');
process.exit(green ? 0 : 1);
