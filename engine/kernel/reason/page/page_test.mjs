#!/usr/bin/env node
// page_test.mjs: the phone page's test (REASON.md part 6.3, row KS). Playwright's Chromium, as installed.
//
//   node page_test.mjs [--html kernel_speed.html] [--shots <dir>] [--text <u1_held.txt>] [--tables <n=1 file>]
//
// At a desktop's size and at a Pixel 7's, it opens the page from its file, waits for the page's own numbers, and
// checks: (1) no request leaves the file (every request's URL is the page's own file: or a data: URL); (2) the page
// read the three rates and the cold time, and refused nothing; (3) the bits a character the page printed equal, to
// the last bit of the f64, the host's (host_rsn.mjs time on the same bytes and the same tables, the kernel's own
// calls in Node); (4) a typed text: the page's bytes and mean bits equal the host's on the same bytes, and five next
// bytes are shown. Prints one JSON line a size; exits 1 on any red check. Screenshots go to --shots.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, mkdtempSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const a = process.argv.slice(2);
const opt = (f, d) => { const i = a.indexOf(f); return i < 0 ? d : a[i + 1]; };
const html = resolve(opt('--html', join(here, 'kernel_speed.html')));
const shots = opt('--shots', null);
const textPath = opt('--text', '/home/user/data/u1/u1_held.txt');
const tablesN1 = opt('--tables', '/home/user/runs/kd/kd_m1_k32_P1_n1.s9.6000.tables');
const host = join(here, '..', 'host_rsn.mjs');
const work = mkdtempSync(join(tmpdir(), 'page_test_'));
const hex = (v) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, v); return d.getBigUint64(0).toString(16).padStart(16, '0'); };
const hostBits = (bytes) => {
  const p = join(work, 'text.bin'); writeFileSync(p, bytes);
  const o = JSON.parse(execFileSync('node', [host, 'time', '--tables', tablesN1, '--text', p, '--bytes', String(bytes.length)]).toString());
  return o.bits.x;
};
const TYPED = 'Once upon a time there was a little girl named Lily. She';

let red = 0;
const browser = await chromium.launch();
for (const [name, ctxOpt] of [['desktop', { viewport: { width: 1280, height: 900 } }], ['pixel7', { ...devices['Pixel 7'] }]]) {
  const ctx = await browser.newContext(ctxOpt);
  const page = await ctx.newPage();
  const self = pathToFileURL(html).href;
  const outside = [];
  page.on('request', (r) => { const u = r.url(); if (u !== self && !u.startsWith('data:')) outside.push(u); });
  await page.goto(self);
  await page.waitForFunction(() => window.__ks && (window.__ks.done || window.__ks.error), null, { timeout: 120000 });
  const ks = await page.evaluate(() => window.__ks);
  const checks = {};
  checks.no_request = outside.length === 0;
  checks.no_error = ks.error === null;
  checks.rates = ['n1', 'n5', 'n15'].every((k) => ks.rates[k] && ks.rates[k].bytes_a_second > 0) && ks.cold_ms > 0;
  // the page's text is the first text_bytes of the file, cut back to its last newline (make_page.mjs)
  const tb = await page.evaluate(() => TEXT_BYTES);
  const text = readFileSync(textPath).subarray(0, tb);
  const hb = hostBits(text);
  checks.bits_equal_host = ks.bits !== null && hex(ks.bits) === hb;
  await page.fill('#box', '');
  await page.type('#box', TYPED, { delay: 5 });
  const ty = await page.evaluate(() => window.__ks.typed);
  const tbytes = Buffer.from(TYPED, 'utf8');
  const th = hostBits(tbytes);
  checks.typed_equal_host = ty && ty.bytes === tbytes.length && hex(ty.mean_bits) === th;
  checks.five_next = ty && ty.next.length === 5 && (await page.locator('#next span').count()) === 5;
  if (shots) { mkdirSync(shots, { recursive: true }); await page.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); }
  const green = Object.values(checks).every(Boolean);
  if (!green) red++;
  process.stdout.write(JSON.stringify({ size: name, green, checks, outside, error: ks.error, rates: ks.rates, cold_ms: ks.cold_ms, cold_parts: ks.cold_parts, digest_by: ks.digest_by,
    bar_met: ks.bar_met, bits: ks.bits, bits_x: ks.bits === null ? null : hex(ks.bits), host_bits_x: hb, typed: ty,
    typed_host_x: th, device: ks.device }) + '\n');
  await ctx.close();
}
await browser.close();
process.exit(red ? 1 : 0);
