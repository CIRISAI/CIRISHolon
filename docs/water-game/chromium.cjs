// The page in a real browser, by hand: node docs/water-game/chromium.cjs [DIR] [--only phone,side,small,little,low,desk,frame]
// It needs Playwright with its Chromium. smoke.mjs opens each world for a moment there too, where there is one; this is the
// long look. It serves the page's files from this machine, opens them at six sizes, and reads the page as a player has it:
// the water runs, no error, nothing asked of another host, every button whole on the screen, 44 points or more, none on
// another, and no words under 13. A finger throws, two fingers that spread on the buttons leave the page as large as it was, and each world opens
// and is drawn. The last one is a frame that is shut off from its own address. DIR gets a picture of each. The picture is
// drawn in software where there is no graphics card, and is slow there; the water runs beside it all the same.
// The last line is `water game in Chromium: all lines hold`, and the program ends red where they do not.
const fs = require('fs'), http = require('http'), path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), at = args.indexOf('--only'), only = at < 0 ? null : args.splice(at, 2)[1].split(','), dir = args[0] && path.resolve(args[0]);
const SIZES = { phone: [390, 844, 2], side: [844, 390, 2], small: [360, 640, 2], little: [320, 454, 2], low: [740, 280, 2], desk: [1280, 800, 1] }, WORLDS = ['real', 'planet', 'earth', 'mars', 'icemoon', 'garden', 'pool', 'breaker'];
const KIND = { '.js': 'text/javascript', '.html': 'text/html', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' };
let bad = 0; const line = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}`); if (!ok) bad++; }, and = list => list.length ? `; ${list.join('; ')}` : '';
const server = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/frame') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<body style="margin:0"><iframe sandbox="allow-scripts" src="/index.html" style="border:0;width:100vw;height:100vh"></iframe>'); return; }
  const f = path.join(__dirname, u === '/' ? 'index.html' : u); if (!f.startsWith(__dirname) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': KIND[path.extname(f)] || 'text/plain', 'access-control-allow-origin': '*' }); fs.createReadStream(f).pipe(r); });

// what a player's eye would find wrong: a button off the screen or too small for a finger, words that are too small
const wrong = () => { const off = [], w = innerWidth, h = innerHeight, on = e => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== 'hidden' ? r : null; }, top = document.querySelector('dialog[open]') || document;
  for (const b of top.querySelectorAll('button, input')) { const r = on(b), name = b.getAttribute('aria-label') || b.textContent || b.id; if (!r || b.closest('dialog') !== (top === document ? null : top)) continue; if (r.width < 44 || r.height < 44) off.push(`${name} is ${Math.round(r.width)} by ${Math.round(r.height)}`); if (!b.closest('#tiles, dialog') && (r.left < 0 || r.top < 0 || r.right > w + 0.5 || r.bottom > h + 0.5)) off.push(`${name} is off the screen`); }
  const all = [...document.querySelectorAll('button')].filter(e => !e.closest('dialog, #load, #tiles') && on(e)); if (top === document) all.forEach((a, i) => { for (const b of all.slice(i + 1)) { const [p, q] = [on(a), on(b)]; if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1) off.push(`${a.getAttribute('aria-label') || a.textContent.trim()} lies on ${b.getAttribute('aria-label') || b.textContent.trim()}`); } });
  for (const e of top.querySelectorAll('*')) if (on(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13) off.push(`"${e.textContent.trim().slice(0, 20)}" is ${getComputedStyle(e).fontSize}`);
  if (document.documentElement.scrollWidth > w) off.push('the page is wider than the screen'); return off; };
// how many colours the picture has, read right after it is drawn. One that failed is a single colour
const colours = () => new Promise(done => requestAnimationFrame(() => { const c = document.createElement('canvas').getContext('2d'); c.canvas.width = c.canvas.height = 96; c.drawImage(document.getElementById('view'), 0, 0, 96, 96); done(new Set(new Uint32Array(c.getImageData(0, 0, 96, 96).data.buffer)).size); }));

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done)); const home = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async ([width, height, dots], url = home) => {
    const c = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dots, hasTouch: true, isMobile: width < 900 }), p = await c.newPage(), off = []; p.setDefaultTimeout(60000);
    p.on('pageerror', e => off.push(e.message)); p.on('console', m => { if (m.type() === 'error') off.push(m.text()); }); p.on('requestfailed', q => off.push(`no answer for ${q.url()}`)); p.on('response', r => { if (r.status() >= 400) off.push(`${r.status()} for ${r.url()}`); }); p.on('request', q => { if (!/^(blob|data):/.test(q.url()) && !q.url().startsWith(home)) off.push(`asks for ${q.url()}`); });
    await p.goto(url); return { p, c, off, touch: await c.newCDPSession(p) };
  };
  const ready = f => f.waitForFunction(() => document.getElementById('load').hidden && document.getElementById('pace').textContent, null, { polling: 100 }), pace = f => f.evaluate(() => { const t = document.getElementById('pace').textContent; return /at real speed/.test(t) ? 'at real speed' : `at ${t.match(/\d+/)?.[0]}% of real speed`; });
  const fingers = async (t, type, ...l) => t.send('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) }), shot = async (p, name) => { if (dir) await p.screenshot({ path: path.join(dir, `${name}.png`) }); };
  if (dir) fs.mkdirSync(dir, { recursive: true });
  for (const [name, size] of Object.entries(SIZES)) {
    if (only && !only.includes(name)) continue; const { p, c, off, touch } = await open(size), says = () => p.evaluate(() => document.getElementById('hint').textContent), [w, h] = size; await ready(p); off.push(...await p.evaluate(wrong));
    // a finger throws, and the hint goes on to the next thing to try
    const before = await says(); await fingers(touch, 'touchStart', [w / 2, h * 0.42]); await fingers(touch, 'touchEnd'); await p.waitForFunction(b => document.getElementById('hint').textContent !== b, before).catch(() => off.push('a tap throws nothing'));
    // two fingers spread on a button and on a panel
    const spread = async (x, y) => { await fingers(touch, 'touchStart', [x - 20, y], [x + 20, y]); for (let i = 1; i <= 8; i++) await fingers(touch, 'touchMove', [x - 20 - 8 * i, y], [x + 20 + 8 * i, y]); await fingers(touch, 'touchEnd'); return p.evaluate(() => visualViewport.scale); };
    const tray = await p.evaluate(() => { const r = document.getElementById('what').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }), grown = [await spread(...tray)];
    for (const id of ['more', 'dare', 'where']) { await p.click(`#${id}`); off.push(...(await p.evaluate(wrong)).map(o => `${o} (${id})`)); if (id !== 'dare') grown.push(await spread(w / 2, h / 2)); await p.evaluate(() => document.querySelector('dialog[open]')?.close()); } if (grown.some(s => s !== 1)) off.push(`two fingers blow the page up: ${grown.map(s => s.toFixed(2)).join(', ')}`);
    for (const world of WORLDS) { await p.click('#where'); await p.click(`#worldList [data-id=${world}]`).catch(e => off.push(e.message)); await p.evaluate(() => document.querySelector('dialog[open]')?.close()); await p.waitForFunction(() => !document.body.classList.contains('coming')).catch(() => off.push(`${world} never comes`)); await p.waitForTimeout(1800); off.push(...(await p.evaluate(wrong)).map(o => `${o} (${world})`)); const n = await p.evaluate(colours); if (n < 500) off.push(`${world} is drawn in ${n} colours`); await shot(p, `${name}_${world}`); }
    line(!off.length, `${name}, ${w} by ${h}: the water runs ${await pace(p)}, a finger throws, two leave the page as it is, and the ${WORLDS.length} worlds open and are drawn${and([...new Set(off)])}`); await c.close();
  }
  if (!only || only.includes('frame')) { const { p, c, off } = await open(SIZES.phone, `${home}frame`), f = p.frames().find(f => f !== p.mainFrame()) || await p.waitForEvent('frameattached'); await ready(f).catch(() => off.push('it never starts')); await p.waitForTimeout(1800); const n = await f.evaluate(colours); if (n < 500) off.push(`it is drawn in ${n} colours`); await shot(p, 'frame'); line(!off.length, `frame: a page shut off from its own address runs ${await pace(f)} and is drawn${and([...new Set(off)])}`); await c.close(); }
  await browser.close(); server.close(); console.log(bad ? `water game in Chromium: ${bad} line(s) failed` : 'water game in Chromium: all lines hold'); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.log(`FAIL  ${e.stack || e}`); process.exit(1); });
