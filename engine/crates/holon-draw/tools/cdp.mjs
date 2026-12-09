// A just-enough Chrome driver for the holon-draw browser checks, with no dependency: Chrome over its DevTools pipe
// (`--remote-debugging-pipe`: NUL-terminated JSON on fd 3 to it and fd 4 from it) and a static server for web/.
// One browser, started by launch() and closed by close(); every page opened with open() is closed with its handle's
// close(). The flags are the ones tools/webgpu_parity.py found to give WebGPU and a composited canvas headless here.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, rmSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const CHROME = '/usr/bin/google-chrome';
const FLAGS = ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-vulkan=swiftshader', '--use-webgpu-adapter=swiftshader', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch() {
  const server = createServer((req, res) => {
    const p = join(WEB, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(WEB) || !existsSync(p)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
    res.end(readFileSync(p));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const profile = join(process.env.TMPDIR || '/tmp', 'holon-draw-cdp-' + process.pid);
  const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--remote-debugging-pipe', '--window-size=1100,800', '--user-data-dir=' + profile, ...FLAGS, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  let nextId = 1, buf = '';
  const waiting = new Map();
  chrome.stdio[4].on('data', (d) => {
    buf += d.toString('utf8');
    let i;
    while ((i = buf.indexOf('\0')) >= 0) {
      const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
      if (m.id && waiting.has(m.id)) { const [ok, bad] = waiting.get(m.id); waiting.delete(m.id); m.error ? bad(new Error(JSON.stringify(m.error))) : ok(m.result); }
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((ok, bad) => {
    const id = nextId++; waiting.set(id, [ok, bad]);
    chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
  return {
    base,
    send,
    // Open `path` (relative to web/) in a new tab; resolves once document.body.dataset.ready is set (or 60 s pass).
    async open(path, { width = 0, height = 0 } = {}) {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      await send('Page.enable', {}, sessionId);
      if (width) await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, sessionId);
      await send('Page.navigate', { url: base + path }, sessionId);
      const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId)).result.value;
      let ready = false;
      for (let k = 0; k < 300 && !ready; k++) { await sleep(200); ready = await ev('!!(document.body && document.body.dataset.ready)'); }
      return {
        ready,
        ev,
        dataset: async (key) => ev(`document.body.dataset[${JSON.stringify(key)}] || null`),
        png: async () => Buffer.from((await send('Page.captureScreenshot', { format: 'png' }, sessionId)).data, 'base64'),
        close: () => send('Target.closeTarget', { targetId }),
      };
    },
    async close() {
      try { await send('Browser.close'); } catch {}
      chrome.kill('SIGKILL');
      server.close();
      try { rmSync(profile, { recursive: true, force: true }); } catch {}
    },
  };
}
