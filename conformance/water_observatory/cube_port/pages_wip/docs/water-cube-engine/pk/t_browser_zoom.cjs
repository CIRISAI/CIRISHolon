// The water cube page in a headless browser: a scene by its button, then the zoom into a part of the cube, down to
// the molecules, with the page's own words and the zoom's state read at each stop.
//   node t_browser_zoom.cjs <docs root> <folder for the pictures> <tag> "<script>"
// script, steps parted by ';':  wait N | scene name | part cube|ice|water|steam|air | set id value | tap id |
//   shot name | read label | until mol|card|out [most seconds] | step k (wait until the scene says "Step k of")
// Outside the gate: it needs a browser. Exit code 1 when the page raised an error.
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve(process.argv[2]), out = process.argv[3], tag = process.argv[4], script = process.argv[5] || 'wait 5; read start';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.bin': 'application/octet-stream' };
const srv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); res.end('no'); return; } res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f)); });
srv.listen(0, async () => {
  const port = srv.address().port; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 900, height: 1100 }, deviceScaleFactor: 1 }); const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror ' + String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${port}/water-cube/index.html?ui=1`); await page.waitForFunction(() => document.getElementById('loading').style.display === 'none', null, { timeout: 60000 });
  const read = () => page.evaluate(() => { const g = (id) => { const e = document.getElementById(id); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; };
    const Zm = window.__zoom, M = window.__mol, cd = document.getElementById('mol-card'), n = window.__walk && window.__walk.num, num = (x, d) => (typeof x === 'number' && isFinite(x) ? +x.toFixed(d) : x === undefined ? null : x);
    return { lam: num(Zm.lam, 2), stage: Zm.stage, held: Zm.held, part: Zm.part, verdict: Zm.verdict && (Zm.verdict.kind || Zm.verdict.why || JSON.stringify(Zm.verdict).slice(0, 120)), zoomErr: Zm.err,
      mol: { ready: M.ready, kind: M.kind, n: M.n, L: num(M.L, 2), failed: M.failed && (M.failed.title || String(M.failed)) },
      badge: g('phase-badge'), scene: g('scene-say'), zhead: g('z-head'), vzoom: g('v-zoom'), molSay: g('mol-say'), card: cd && cd.style.display === 'block' ? g('mol-card') : null,
      zwhat: g('z-what'), zsize: g('z-size'), zclock: g('z-clock'), zled: g('z-led'), ztime: g('z-time'), mwhat: g('m-what'), metric: g('s-metric'), press: g('s-press'), cert: g('s-cert'), fps: g('s-fps'),
      cube: n && { time: num(n.time, 1), ice: num(n.ice, 4), vapour: num(n.vapour, 5), off: n.off, bad: n.bad, neg: n.neg, guards: n.guards, ledgers: n.ledgers && Array.from(n.ledgers).join() }, pageErr: g('err') }; });
  for (const raw of script.split(';')) { const [op, a, b2] = raw.trim().split(/\s+/); if (!op) continue;
    if (op === 'wait') await page.waitForTimeout(+a * 1e3);
    else if (op === 'tap') await page.evaluate((id) => document.getElementById(id).click(), a);
    else if (op === 'scene') await page.evaluate((n) => document.querySelector(`[data-scene="${n}"]`).click(), a);
    else if (op === 'part') await page.evaluate((n) => document.querySelector(`[data-part="${n}"]`).click(), a);
    else if (op === 'set') await page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event(e.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); }, [a, b2]);
    else if (op === 'shot') { await page.screenshot({ path: path.join(out, `z_${tag}_${a}.png`) }); }
    else if (op === 'read') { const r = await read(), cut = (t, n) => (t ? (t.length > n ? t.slice(0, n) + '…' : t) : '');
      console.log(`${tag} ${a || ''}: badge "${r.badge}" · ${r.metric} · ${r.press} · cube ${r.cube ? `${r.cube.time} s, off ${r.cube.off}, refused ${r.cube.bad}, under0 ${r.cube.neg}, guards ${r.cube.guards}, ledgers ${r.cube.ledgers}` : 'no numbers'} · zoom ${r.stage}, ${r.vzoom}${r.held ? ', the cube held' : ''}`
        + `${r.mol.ready ? ` · molecules: ${cut(r.mwhat, 330)}` : ''}${r.card ? ` · card: ${cut(r.card, 420)}` : ''}${r.scene && /^Step/.test(r.scene) ? ` · ${cut(r.scene, 40)}` : ''}${r.pageErr ? ` · ERROR ${r.pageErr}` : ''}${r.zoomErr ? ` · ZOOM ERROR ${r.zoomErr}` : ''}`); }
    else if (op === 'step') { const t0 = Date.now(); for (;;) { const r = await read(); if (new RegExp(`^Step ${a} of`).test(r.scene || '') || Date.now() - t0 > 1000 * +(b2 || 180)) break; await page.waitForTimeout(250); } console.log(`${tag} step ${a} after ${((Date.now() - t0) / 1000).toFixed(1)} s`); }
    else if (op === 'until') { const t0 = Date.now(); let r; for (;;) { r = await read();
        if ((a === 'mol' && (r.mol.ready || r.card || r.mol.failed)) || (a === 'card' && r.card) || (a === 'out' && r.lam <= 0.01) || Date.now() - t0 > 1000 * +(b2 || 120)) break; await page.waitForTimeout(200); }
      console.log(`${tag} until ${a}: ${((Date.now() - t0) / 1000).toFixed(1)} s, lam ${r.lam}, stage ${r.stage}, molecules ${r.mol.ready ? 'ready' : 'not ready'}${r.card ? ', card: ' + r.card.slice(0, 200) : ''}`); }
  }
  console.log(errs.length ? `${tag} PAGE ERRORS: ` + errs.slice(0, 10).join(' | ') : `${tag} no page errors`); await b.close(); srv.close(); process.exit(errs.length ? 1 : 0);
});
