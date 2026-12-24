// The water cube page in a headless browser, as a person uses it: the scenes by their buttons, the side's choice.
//   node t_browser.cjs <docs root> <folder for the pictures>
// It reads the page's own words and numbers. Exit code 1 when a line fails. Outside the gate: it needs a browser.
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve(process.argv[2]), out = process.argv[3];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.bin': 'application/octet-stream' };
const srv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); res.end('no'); return; } res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
let bad = 0; const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };
srv.listen(0, async () => {
  const port = srv.address().port; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 900, height: 1100 }, deviceScaleFactor: 1 }); const errs = [];
  const open = async (query) => { const page = await ctx.newPage(); page.on('pageerror', (e) => errs.push('pageerror ' + String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 300)); });
    await page.goto(`http://127.0.0.1:${port}/water-cube/index.html?ui=1${query}`); await page.waitForFunction(() => document.getElementById('loading').style.display === 'none', null, { timeout: 60000 }); return page; };
  const text = (page, id) => page.evaluate((i) => document.getElementById(i).textContent, id);
  const until = async (page, id, re, seconds) => { const t0 = Date.now(); for (;;) { const t = await text(page, id); if (re.test(t)) return { t, s: (Date.now() - t0) / 1000 }; if (Date.now() - t0 > seconds * 1000) return { t, s: -1 }; await page.waitForTimeout(250); } };
  const shot = (page, name) => page.screenshot({ path: path.join(out, name) });
  try {
    // 15 cells a side, the page's first side
    const page = await open('');
    await page.waitForTimeout(3000);
    const cert = await text(page, 's-cert'), err0 = await text(page, 'err');
    line(err0 === '' && /moved by the kernel's flow module/.test(cert) && /All five add up to the last unit/.test(cert) && /No cell has left the table of water/.test(cert), `the page starts on the kernel's module at 15 cells a side, and its panel says: "${cert.slice(0, 150)}…"`);
    await shot(page, 'b_water15.png');
    // the triple point's scene: three steps, each set by the page when the cube's numbers meet the step's end
    await page.click('#scenes button[data-scene="triple"]');
    const s2 = await until(page, 'scene-say', /^Step [23] of 3/, 30), s3 = await until(page, 'scene-say', /^Step 3 of 3/, 120);
    line(s2.s >= 0 && s3.s >= 0, `the Triple point button: the page reached step 3 of 3 by itself, ${s3.s < 0 ? 'never' : (s2.s + s3.s).toFixed(1) + ' s'} after the click ("${s3.t.slice(0, 60)}…")`);
    await page.waitForTimeout(25000);
    const held = await text(page, 's-metric'), press = await text(page, 's-press'), cert3 = await text(page, 's-cert');
    line(/ice (\d+(?:\.\d)?)%/.test(held) && Number(/ice (\d+(?:\.\d)?)%/.exec(held)[1]) > 5 && /0\.006/.test(press) && /All five add up/.test(cert3), `25 s later the panel reads: ${held.trim()} · ${press.trim().slice(0, 60)}`);
    await shot(page, 'b_triple15.png');
    // a scene's own controls are the faces, their temperature and the pressure: a hand on one of them ends the scene.
    // Gravity and tilt are no scene's, and a scene goes on under them.
    const litNow = () => page.evaluate(() => [...document.getElementById('scenes').children].filter((x) => x.classList.contains('on')).length);
    const nudge = (id) => page.evaluate((i) => { const el = document.getElementById(i); el.value = String(Number(el.value) + Number(el.step || 1)); el.dispatchEvent(new Event('input', { bubbles: true })); }, id);
    await nudge('sl-grav'); const litG = await litNow(); await nudge('sl-temp'); const litT = await litNow();
    line(litG === 1 && litT === 0, `a hand on the gravity slider leaves the scene lit (${litG} button), and a hand on the temperature slider ends it (${litT} buttons)`);
    // ice VII from the water the triple point left: two steps, pressure first
    await page.click('#scenes button[data-scene="ice7"]');
    const p1 = await until(page, 'scene-say', /^Step 1 of 2/, 10), p2 = await until(page, 'scene-say', /^Step 2 of 2/, 120);
    line(p1.s >= 0 && p2.s >= 0, `the Ice VII button, from the water the triple point left: step 1 of 2, then step 2 of 2 after ${p2.s < 0 ? 'never' : p2.s.toFixed(1) + ' s'}`);
    await page.waitForTimeout(20000);
    const badge = await text(page, 'phase-badge'), held7 = await text(page, 's-metric'), cert7 = await text(page, 's-cert'), err7 = await text(page, 'err');
    line(err7 === '' && /ice (99|100)%/.test(held7) && /All five add up/.test(cert7), `20 s later: the badge reads "${badge.trim()}", the panel "${held7.trim()}", and "${(/No cell has left the table of water|[\d,]+ times a cell's numbers fell outside the table of water/.exec(cert7) || ['?'])[0]}"`);
    await shot(page, 'b_ice7_15.png');
    await page.close();
    // 27 cells a side: a scene's button lays a fresh pool first
    const big = await open('&cells=27');
    await big.waitForTimeout(2000);
    await big.click('#scenes button[data-scene="freeze"]'); await big.waitForTimeout(6000);
    await big.click('#scenes button[data-scene="sc"]');
    const f1 = await until(big, 'scene-say', /^At 27 cells a side each scene starts from a fresh pool\. Step 1 of 2/, 10);
    await big.waitForTimeout(1500);
    const held27 = await text(big, 's-metric'), temp27 = await text(big, 's-temp');
    line(f1.s >= 0 && /ice 0\.0%/.test(held27), `at 27 cells a side the Supercritical button, pressed while the pool was freezing, starts from a fresh pool: "${f1.t.slice(0, 75)}…", and the panel reads "${held27.trim()}" (${temp27.trim().slice(0, 40)})`);
    const f2 = await until(big, 'scene-say', /Step 2 of 2/, 180);
    await big.waitForTimeout(15000);
    const cert27 = await text(big, 's-cert'), err27 = await text(big, 'err'), run27 = await text(big, 's-run');
    line(f2.s >= 0 && err27 === '' && /All five add up/.test(cert27), `it reached step 2 of 2 after ${f2.s < 0 ? 'never' : f2.s.toFixed(1) + ' s'}; 15 s later the engine has not stopped, and the panel says "${(/No cell has left the table of water|[\d,]+ times a cell's numbers fell outside the table of water/.exec(cert27) || ['?'])[0]}" (${run27.trim().slice(0, 90)})`);
    await shot(big, 'b_sc27.png');
    await big.close();
  } catch (e) { line(false, 'the run stopped: ' + String(e).slice(0, 300)); }
  line(errs.length === 0, errs.length ? `the page raised errors: ${errs.slice(0, 4).join(' | ')}` : 'the page raised no error');
  await b.close(); srv.close();
  console.log(bad ? `${bad} line(s) failed` : 'the page in a browser: all lines hold'); process.exit(bad ? 1 : 0);
});
