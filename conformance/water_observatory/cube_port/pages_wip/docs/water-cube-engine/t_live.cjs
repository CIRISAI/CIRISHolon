// Scratch: open the work-in-progress page in the headless browser, press a list of its buttons at given times, and take pictures.
//   node t_live.cjs <docs root | single.html> <path|-> <tag> <script>     script: "wait 6; click b-boil; wait 30; shot boil; ..." (also: tap id; set id v; drag dx dy; read; part cube|ice|water; mread)
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = process.argv[2], rel = process.argv[3], tag = process.argv[4], script = process.argv[5] || 'wait 8; shot first';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.bin': 'application/octet-stream' };
const single = rel === '-';
const srv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (single) { res.writeHead(200, { 'content-type': 'text/html' }); res.end(fs.readFileSync(root)); return; } if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f)); });
srv.listen(0, async () => {
  const port = srv.address().port; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: +(process.env.VW || 1000), height: +(process.env.VH || 760) }, deviceScaleFactor: 1 }); const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror ' + String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 400)); });
  if (process.env.NOWORKER) await page.addInitScript(() => { window.Worker = function () { throw new Error('workers are blocked in this test'); }; });
  await page.goto(`http://127.0.0.1:${port}/${single ? '' : rel}${process.env.Q || ''}`);
  const read = () => page.evaluate(() => { const g = (id) => { const e = document.getElementById(id); return e ? e.textContent : null; }; const n = window.__walk && window.__walk.num;
    return { err: g('err'), badge: g('phase-badge'), scale: g('s-scale'), temp: g('s-temp'), press: g('s-press'), boil: g('s-tboil'), metric: g('s-metric'), cert: g('s-cert'), fps: g('s-fps'), pictures: window.__walk && window.__walk.pictures, onPage: window.__walk && window.__walk.onPage, t: n && +n.time.toFixed(2), rate: n && +n.rate.toFixed(2), cells: n && n.cells, guards: n && n.guards, off: n && n.off, isoFail: n && n.isoFail, tickMs: n && +n.tickMs.toFixed(2), fillMs: n && +n.fillMs.toFixed(1), loopsS: n && +n.loopsS.toFixed(0), asked: n && +n.asked.toFixed(2), ice: n && +(100 * n.ice).toFixed(1), steam: n && +(100 * n.vapour).toFixed(2), facesSet: n && n.facesSet, tSet: n && n.tSet, top: n && n.faces && [n.faces[5].kind, n.faces[5].T, +(+n.faces[5].water).toFixed(1), +n.faces[5].since.toExponential(2)], floor: n && n.faces && [n.faces[4].kind, n.faces[4].T, +(+n.faces[4].water).toFixed(1), +n.faces[4].since.toExponential(2)] }; });
  for (const raw of script.split(';')) { const [op, a, b2] = raw.trim().split(/\s+/); if (!op) continue;
    if (op === 'wait') await page.waitForTimeout(+a * 1e3);
    else if (op === 'click') await page.click('#' + a);
    else if (op === 'tap') await page.evaluate((id) => document.getElementById(id).click(), a);
    else if (op === 'scene') await page.evaluate((n) => document.querySelector(`[data-scene="${n}"]`).click(), a);
    else if (op === 'part') await page.evaluate((n) => document.querySelector(`[data-part="${n}"]`).click(), a);
    else if (op === 'mread') console.log(a || '', JSON.stringify(await page.evaluate(() => { const g = (id) => { const e = document.getElementById(id); return e ? e.textContent : null; }; const cd = document.getElementById('mol-card'); return { badge: g('phase-badge'), zoom: g('v-zoom'), speed: g('v-speed'), card: cd && cd.style.display === 'block' ? cd.textContent : null, what: g('m-what'), num: g('m-num'), clock: g('m-clock'), say: g('mol-say'), mol: document.body.classList.contains('mol'), t: window.__walk && window.__walk.num && +window.__walk.num.time.toFixed(3) }; })));
    else if (op === 'faces') await page.evaluate((n) => document.querySelector(`[data-faces="${n}"]`).click(), a);     // a click by script: the button need not be in view
    else if (op === 'set') await page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event(e.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); }, [a, b2]);
    else if (op === 'view') await page.evaluate(([y, p]) => { /* the page keeps its camera in a closure: drag instead */ }, [a, b2]);
    else if (op === 'drag') { await page.mouse.move(500, 300); await page.mouse.down(); await page.mouse.move(500 + +a, 300 + +b2, { steps: 8 }); await page.mouse.up(); }
    else if (op === 'shot') { const out = `out/live_${tag}_${a}.png`; const r = await read(); await page.screenshot({ path: out }); console.log(a, JSON.stringify(r)); }
    else if (op === 'read') console.log(a || '', JSON.stringify(await read()));
  }
  console.log(errs.length ? errs.slice(0, 10).join('\n') : 'no page errors'); await b.close(); srv.close();
});
