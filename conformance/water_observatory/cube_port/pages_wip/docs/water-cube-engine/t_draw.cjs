// Scratch: pictures of the engine's dumps through the page's raymarcher.
//   node t_draw.cjs <scene> <frames, e.g. 0,4,8,12> [yaw] [pitch] [zoom] [tag]
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = __dirname, name = process.argv[2], frames = (process.argv[3] || '0').split(',').map(Number);
const yaw = +(process.argv[4] || 0.72), pitch = +(process.argv[5] || 0.44), zoom = +(process.argv[6] || 0.18), tag = process.argv[7] || '';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.bin': 'application/octet-stream' };
const srv = http.createServer((req, res) => { const p = decodeURIComponent(req.url.split('?')[0]); const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); res.end('no'); return; } res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
srv.listen(0, async () => {
  const port = srv.address().port; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await b.newContext({ viewport: { width: 900, height: 760 }, deviceScaleFactor: 1 })).newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror ' + String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${port}/cube_draw.html`); await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
  const meta = await page.evaluate((n) => window.__load(n), name);
  for (const n of frames) { if (n >= meta.frames.length) continue;
    const r = await page.evaluate(([n, y, p, z]) => window.__frame(n, y, p, z), [n, yaw, pitch, zoom]);
    const out = `out/c3_${name}${tag}_${n}.png`; await page.locator('#c').screenshot({ path: path.join(root, out) });
    console.log(`${out}: t ${r.t.toFixed(1)} s, p ${r.p.toExponential(3)} Pa, mean T ${r.tMean.toFixed(1)} K, ice ${(100 * r.ice).toFixed(1)}% at ${(r.rhoIce * 1000).toFixed(0)} kg/m3, fill ${r.tFill.toFixed(1)} ms`); }
  console.log(errs.length ? errs.slice(0, 6).join('\n') : 'no page errors'); await b.close(); srv.close();
});
