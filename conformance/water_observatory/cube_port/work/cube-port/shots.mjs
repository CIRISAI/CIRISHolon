// scratch: start the prototype server, take screenshots of a few scenarios, stop the server.
import { createRequire } from 'module';
import { spawn } from 'node:child_process';
const require = createRequire('/tmp/claude-0/s/139123152730/scratchpad/shot.mjs');
const { chromium } = require('playwright');
const srv = spawn(process.execPath, ['serve.mjs'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 700));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const cases = process.argv.slice(2);
try {
  for (const c of cases) {
    const [name, query] = c.split('=', 1).concat(c.slice(c.indexOf('=') + 1));
    const vw = /phone/.test(name) ? { width: 390, height: 844 } : { width: 900, height: 700 };
    const page = await browser.newPage({ viewport: vw, deviceScaleFactor: 1 });
    const logs = []; page.on('console', (m) => logs.push(m.text())); page.on('pageerror', (e) => logs.push('PAGEERROR ' + e.message));
    await page.goto('http://127.0.0.1:8791/cube/index.html?' + query, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => window.__done !== undefined, null, { timeout: 60000 }).catch(() => logs.push('TIMEOUT waiting for __done'));
    const done = await page.evaluate(() => JSON.stringify(window.__done));
    const hud = await page.evaluate(() => document.getElementById('hud').textContent);
    await page.screenshot({ path: `shot_${name}.png` });
    console.log('==', name, query, '\n' + hud.split('\n').slice(0,3).join('\n') + '\n' + (done || '').slice(0, 160) + (logs.length ? '\nLOGS ' + logs.slice(0, 6).join(' | ') : ''));
    await page.close();
  }
} finally { await browser.close(); srv.kill(); }
