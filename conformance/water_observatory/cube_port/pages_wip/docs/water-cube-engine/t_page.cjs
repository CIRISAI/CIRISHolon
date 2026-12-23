// Scratch: open a page of the docs tree in the headless browser and take a picture.  node t_page.cjs <docs root> <path> <out.png> [wait s]
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = process.argv[2], rel = process.argv[3], out = process.argv[4], wait = +(process.argv[5] || 6);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' };
const srv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); res.end('no'); return; } res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
srv.listen(0, async () => {
  const port = srv.address().port; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 1 }); const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror ' + String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${port}/${rel}`); await page.waitForTimeout(wait * 1e3);
  const info = await page.evaluate(() => ({ err: document.getElementById('err') && document.getElementById('err').textContent, badge: document.getElementById('phase-badge') && document.getElementById('phase-badge').textContent, fps: document.getElementById('s-fps') && document.getElementById('s-fps').textContent, scale: document.getElementById('s-scale') && document.getElementById('s-scale').textContent, f3: !!window.__holonFluid3D }));
  console.log(JSON.stringify(info)); console.log(errs.length ? errs.slice(0, 8).join('\n') : 'no page errors');
  await page.screenshot({ path: out }); await b.close(); srv.close();
});
