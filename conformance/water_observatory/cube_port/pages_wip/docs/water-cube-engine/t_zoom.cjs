// The water cube page in a headless browser on a software renderer, with the zoom's state read out as it goes.
//   node t_zoom.cjs <the folder docs | the one-file page> <water-cube/ | -> <tag> "<script>"
// The script's steps, split by ';': wait N; tap id; scene name; part cube|ice|water|steam|air; faces name; set id v; drag dx dy;
// shot name (a picture, written as z_<tag>_<name>.png in the folder OUT, or here); z [label] (the zoom's state and the
// page's words); col [label] (the ice in the column of the clock's cells through the focus: '#' all ice, '.' all
// liquid, a digit for tenths; not for the one-file page); until lam X [most seconds] | below X | mol | stage NAME | time X (the cube's own seconds).
// Set VW, VH and DSF for the window, NOWORKER=1 to block workers, Q for a query string. Set LIVE_URL to a published
// page's address to read that page in place of the files here (through HTTPS_PROXY where that is set); each file the
// page loads is then printed with its type, and a file that does not load counts as a page error.
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = process.argv[2], rel = process.argv[3], tag = process.argv[4], script = process.argv[5] || 'wait 8; shot first';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.bin': 'application/octet-stream' };
const single = rel === '-';
const srv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (single) { res.writeHead(200, { 'content-type': 'text/html' }); res.end(fs.readFileSync(root)); return; } if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); res.end('no'); return; } res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f)); });
srv.listen(0, async () => {
  const port = srv.address().port; const live = process.env.LIVE_URL, viaProxy = live && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {};
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...viaProxy });
  const ctx = await b.newContext({ viewport: { width: +(process.env.VW || 1000), height: +(process.env.VH || 760) }, deviceScaleFactor: +(process.env.DSF || 1) }); const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror ' + String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 400)); });
  if (process.env.NOWORKER) await page.addInitScript(() => { window.Worker = function () { throw new Error('workers are blocked in this test'); }; });
  if (live) { page.on('requestfailed', (r) => errs.push('not loaded ' + r.url().split('/').pop() + ' ' + (r.failure() ? r.failure().errorText : '')));
    page.on('response', (r) => { const name = r.url().split('/').pop() || 'index.html'; if (r.status() >= 400) errs.push('http ' + r.status() + ' ' + name); else console.log('loaded', r.status(), name, r.headers()['content-type'] || ''); }); }
  await page.goto(live || `http://127.0.0.1:${port}/${single ? '' : rel}${process.env.Q || ''}`, { timeout: 120000 });
  const z = () => page.evaluate(() => { const g = (id) => { const e = document.getElementById(id); return e ? e.textContent : null; }; const Zm = window.__zoom, M = window.__mol, cd = document.getElementById('mol-card'), n = window.__walk && window.__walk.num;
    return { lam: +Zm.lam.toFixed(3), stage: Zm.stage, held: Zm.held, part: Zm.part, f: Zm.mesh ? Zm.mesh.f : null, places: Zm.mesh ? Zm.mesh.places : null, sharp: Zm.mesh ? Zm.mesh.sharpened : null, dry: Zm.mesh ? Zm.mesh.dryCells : null, led: Zm.led === null ? null : String(Zm.led), edge: Zm.edge, rate: +Zm.rate.toFixed(1), tickMs: +Zm.tickMs.toFixed(3), err: Zm.err,
      mol: { ready: M.ready, n: M.n, L: +M.L.toFixed(2), kind: M.kind, ps: M.host.read ? +M.host.read.rate.toFixed(2) : 0, failed: M.failed && M.failed.title, onPage: M.host.onPage, lines: [M.ns, M.nb],
        info: M.host.info && { molecules: M.host.info.molecules, atoms: M.host.info.atoms, box: M.host.info.box.map((v) => +v.toFixed(2)), counts: M.host.info.counts, crystal: M.host.info.crystal },
        read: M.host.read && JSON.parse(JSON.stringify(M.host.read, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v))) }, kMol: Zm.kMol, fMin: Zm.fMin, mnum: g('m-num'), mclock: g('m-clock'), badge: g('phase-badge'), size: g('z-size'), eng: g('z-eng'), time: g('z-time'), vzoom: g('v-zoom'), card: cd && cd.style.display === 'block' ? cd.textContent : null,
      what: g('z-what'), clock: g('z-clock'), ledt: g('z-led'), mwhat: g('m-what'), fps: g('s-fps'), cubeTime: n && +n.time.toFixed(2), pageErr: g('err') }; });
  for (const raw of script.split(';')) { const [op, a, b2, c3] = raw.trim().split(/\s+/); if (!op) continue;
    if (op === 'wait') await page.waitForTimeout(+a * 1e3);
    else if (op === 'tap') await page.evaluate((id) => document.getElementById(id).click(), a);
    else if (op === 'scene') await page.evaluate((n) => document.querySelector(`[data-scene="${n}"]`).click(), a);
    else if (op === 'part') await page.evaluate((n) => document.querySelector(`[data-part="${n}"]`).click(), a);
    else if (op === 'faces') await page.evaluate((n) => document.querySelector(`[data-faces="${n}"]`).click(), a);
    else if (op === 'set') await page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event(e.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); }, [a, b2]);
    else if (op === 'drag') { await page.mouse.move(500, 300); await page.mouse.down(); await page.mouse.move(500 + +a, 300 + +b2, { steps: 8 }); await page.mouse.up(); }
    else if (op === 'shot') { await page.screenshot({ path: path.join(process.env.OUT || '.', `z_${tag}_${a}.png`) }); const r = await z(); console.log('shot', a, JSON.stringify({ lam: r.lam, stage: r.stage, f: r.f, size: r.size, eng: r.eng, time: r.time, badge: r.badge, card: r.card })); }
    else if (op === 'z') console.log(a || '', JSON.stringify(await z()));
    else if (op === 'col' && single) console.log(a || '', 'col is not read on the one-file page');
    else if (op === 'col') console.log(a || '', JSON.stringify(await page.evaluate(async () => { const Z = await import('./cube-zoom.js'); const Zm = window.__zoom, m = Zm.mesh; if (!m) return { lam: Zm.lam, mesh: null };
      const fc = m.focusCell, fx = fc % 27, fy = Math.floor(fc / 27) % 27, fz = Math.floor(fc / 729); let s = ''; for (let k = 0; k < 27; k++) { const g = m.ice[(k * 27 + fy) * 27 + fx]; s += g >= Z.EDGE_HI ? '#' : g <= Z.EDGE_LO ? '.' : String(Math.min(9, Math.floor(g * 10))); }
      const w = Z.windowAt(Zm.a, Zm.lam, window.__mol.L || Zm.boxA, Zm.kMol); let wc = { lo: [0, 0, 0], size: [0, 0, 0] }; try { wc = Z.windowInCells(Zm.a, w, m.f); } catch (e) {}
      return { lam: +Zm.lam.toFixed(3), f: m.f, col: s, focus: [fx, fy, fz], ice: +m.ice[fc].toFixed(3), win: { lo: wc.lo.map((v) => +v.toFixed(2)), size: wc.size.map((v) => +v.toFixed(2)) }, same: Zm.a.join() === m.a.join(), kernelSame: m.kernelA.join() === m.a.join() }; })));
    else if (op === 'until') { const t0 = Date.now(); for (;;) { const r = await z(); if ((a === 'lam' && r.lam >= +b2) || (a === 'below' && r.lam <= +b2) || (a === 'mol' && r.mol.ready) || (a === 'stage' && r.stage === b2) || (a === 'time' && r.cubeTime >= +b2) || Date.now() - t0 > 1000 * +(c3 || 60)) break; await page.waitForTimeout(100); } }
  }
  console.log(errs.length ? errs.slice(0, 10).join('\n') : 'no page errors'); await b.close(); srv.close();
});
