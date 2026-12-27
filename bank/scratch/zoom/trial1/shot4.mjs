// shot4: as shot3, and the dive waits until the cube's coldest cell is at COLDEST kelvins (655) or more.
// shot3: as shot2, and between pictures the window is made small (SMALL=1), so that the software renderer's frames stay short;
// before each picture the window is its full size again and three frames are drawn. The device scale factor never changes.
// trial copy of the lead's shot.mjs, the same to the second picture; after it: the readout opened on the molecules' words (c_words.png),
// the words of the panel in the log, and one more look after MORE seconds (d_later.png). node shot2.mjs OUTDIR [phone|wide] [scene]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const ROOT = '/tmp/claude-0/s/584917408965/scratchpad/wt/page/docs', out = process.argv[2], phone = (process.argv[3] || 'phone') === 'phone', scene = process.argv[4] || 'sc'; fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.bin': 'application/octet-stream', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
const srv = http.createServer((q, a) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); const g = f.endsWith('/') ? f + 'index.html' : f; if (!g.startsWith(ROOT) || !fs.existsSync(g)) { a.writeHead(404); a.end(); return; } a.writeHead(200, { 'content-type': TYPES[path.extname(g)] || 'application/octet-stream' }); fs.createReadStream(g).pipe(a); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/water-cube/`;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }), p = await ctx.newPage(), t0 = Date.now(), say = (s) => console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s', s);
p.on('console', (m) => { if (m.type() === 'error') say('console: ' + m.text().slice(0, 200)); }); p.on('pageerror', (e) => say('page error: ' + String(e).slice(0, 300)));
const FULL = phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, LITTLE = phone ? { width: 195, height: 422 } : { width: 320, height: 200 }, SMALL = process.env.SMALL === '1';
const frames = (n) => p.evaluate((n) => new Promise((res) => { let k = 0; const f = () => (++k >= n ? res() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const little = async () => { if (SMALL) { await p.setViewportSize(LITTLE); } };
const full = async () => { if (SMALL) { await p.setViewportSize(FULL); await frames(3); const d = await p.evaluate(() => { const c = document.getElementById('c'); return [c.width, c.height, devicePixelRatio, innerWidth, innerHeight]; }); say('full size: canvas ' + d[0] + ' x ' + d[1] + ', device scale factor ' + d[2] + ', window ' + d[3] + ' x ' + d[4]); } };
p.setDefaultTimeout(0);
await p.goto(url); await p.waitForTimeout(3000); await little();
const get = () => p.evaluate(() => { const t = (id) => (document.getElementById(id) || {}).textContent || ''; return { badge: t('phase-badge'), temp: t('s-temp'), zoom: t('v-zoom'), eng: t('z-eng'), time: t('z-time'), what: t('m-what'), num: t('m-num'), clock: t('m-clock'), card: [...document.querySelectorAll('#zoom-card, .card')].map((x) => x.textContent.trim()).join(' | ').slice(0, 400) }; });
await p.evaluate((s) => document.querySelector(`[data-scene="${s}"]`).click(), scene); say('scene ' + scene);
const want = scene === 'sc' ? /SUPERCRITICAL/ : /./; const coldest = (t) => { const m = / · (\d+) K to (\d+) K/.exec(t); return m ? +m[1] : 0; }; let g; for (let k = 0; k < 2400; k++) { g = await get(); if (want.test(g.badge) && (scene !== 'sc' || coldest(g.temp) >= +(process.env.COLDEST || 655))) break; await p.waitForTimeout(1000); if (k % 15 === 0) say(JSON.stringify([g.badge, g.temp])); }
await p.waitForTimeout(+(process.env.SETTLE || 30) * 1000); await full(); g = await get(); say(JSON.stringify([g.badge, g.temp])); await p.screenshot({ path: path.join(out, 'a_cube.png') }); await little();
await p.evaluate(() => document.getElementById('b-dive').click()); say('zoom in');
let last = ''; for (let k = 0; k < 240; k++) { await p.waitForTimeout(1000); g = await get(); const s = JSON.stringify([g.badge, g.zoom, g.eng]); if (s !== last && k % 3 === 0) { say(s); last = s; } if (/MOLECULES/.test(g.badge)) break; }
await p.waitForTimeout(9000); await full(); g = await get(); say(JSON.stringify(g)); await p.screenshot({ path: path.join(out, 'b_molecules.png') });
try {
  await p.evaluate(() => { document.body.classList.remove('no-info'); const w = document.getElementById('m-what'); if (w) w.scrollIntoView({ block: 'start' }); });
  await p.waitForTimeout(1500); await p.screenshot({ path: path.join(out, 'c_words.png') });
  const words = await p.evaluate(() => [...document.querySelectorAll('#hud-top .zoom-only p.note, #mol-say, #z-head, #s-scale, #mol-card')].filter((x) => x.offsetParent !== null).map((x) => (x.id || 'note') + ': ' + x.textContent.trim()));
  for (const w of words) say('WORDS ' + w);
  await p.evaluate(() => document.body.classList.add('no-info')); await little();
  await p.waitForTimeout(+(process.env.MORE || 40) * 1000); await full(); g = await get(); say(JSON.stringify(g)); await p.screenshot({ path: path.join(out, 'd_later.png') });
} catch (e) { say('the added part failed: ' + String(e).slice(0, 300)); }
await b.close(); srv.close(); process.exit(0);
