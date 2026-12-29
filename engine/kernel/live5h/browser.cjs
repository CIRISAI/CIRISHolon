// The page in Chromium: node browser.cjs FILE.html|URL DIR [--only phone,desk,fluid,slow,foam,frame]
// A URL is the page on a server (serve.mjs beside the report), and the frame is then passed over, for it is the one
// file's. It opens the file with no server at a phone's size (390 x 844) and a desktop's (1280 x 900), and in a
// sandboxed frame that refuses workers. It presses the page's own buttons and reads what the page says. DIR gets
// phone_own.jpg, phone_real.jpg, desk_own.jpg and desk_real.jpg. The picture is drawn in software here and is slow,
// so the drawing is held while the water runs and let go for a picture. The driver's own word that a screenshot reads
// the picture back is passed over. `fluid` presses Supercritical at both sizes, waits until both waters are one fluid
// in every cell, 10 K or more over their critical points, and gives fluid_phone_own.jpg, fluid_phone_real.jpg,
// fluid_desk_own.jpg and fluid_desk_real.jpg. `slow` is a phone whose frames grow slow after a hard pull, as they do
// where the froth is drawn: the page's clock then moves by whole tenths of a second, and its goals fall right beside
// the ends of the engine's beats. `foam` stops the clock over a slope of froth and counts the dots of it that stand
// out from the four beside them.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { chromium } = require('playwright'), { hold, still, paced } = require('../water_runs/page/still.cjs');
const PNG = process.env.PICTURES === 'png', EXT = PNG ? '.png' : '.jpg', KIND = PNG ? { type: 'png' } : { type: 'jpeg', quality: 80 };   // PICTURES=png asks for whole ones
const [, , file, dir] = process.argv, at = process.argv.indexOf('--only'), only = at > 0 ? process.argv[at + 1].split(',') : ['phone', 'desk', 'fluid', 'slow', 'foam', 'frame'];
if (!file || !dir) { console.log('usage: node browser.cjs FILE.html DIR [--only phone,desk,fluid,slow,foam,frame]'); process.exit(2); }
// a boil loses a read of the sheet now and then: the kernel leaves that cell as it was for the tick, and the page
// counts it. The bar is 1,000 of the 10 million and more that a scene here asks
const OFF = 1000;
// The kernel's own water's numbers, as waters.mjs read them from its sheet. Where its ice melts 20 K or more over the
// freeze scene's cold top, it freezes there. The bar on its ice is a third of real water's 0.3 of the mass: by
// Stefan's rule its ice grows 0.7 times as thick as real water's in the same time (REPORT.md).
let OWN, FREEZES;
let red = 0; const say = (ok, ...a) => { if (!ok) red++; console.log(ok ? 'green' : 'RED  ', ...a); };
const SIZES = { phone: { width: 390, height: 844 }, desk: { width: 1280, height: 900 } };

(async () => {
  OWN = (await import(pathToFileURL(path.join(__dirname, '../../../docs/water-cube/waters.js')).href)).default.own; FREEZES = OWN.melt !== undefined && OWN.melt - 20 >= 213;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const served = /^https?:/.test(file), url = served ? file : pathToFileURL(path.resolve(file)).href, origin = served ? new URL(file).origin + '/' : null;
  const open = async (name, viewport, more = {}) => {
    const p = await b.newPage({ viewport, ...more }), bad = []; p.setDefaultTimeout(120000);
    p.on('pageerror', (e) => bad.push(e.message)); p.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/GL Driver Message.*ReadPixels/.test(m.text())) bad.push(m.text()); });
    p.on('request', (q) => { if (served ? !/^(blob|data):/.test(q.url()) && !q.url().startsWith(origin) : !/^(file|blob|data):/.test(q.url()) || (q.url().startsWith('file:') && q.url().split('?')[0] !== url)) bad.push('asks for ' + q.url()); });
    p.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' for ' + r.url()); });
    await p.addInitScript(hold); return [p, bad];
  };
  const nums = (p) => p.evaluate(() => Object.fromEntries(['own', 'real'].map((k) => { const n = window.__walks[k].num; return [k, { time: n.time, ice: n.ice, vapour: n.vapour, tMean: n.tMean, rate: n.rate, off: n.off, failed: n.failed, ledgers: n.ledgers.join(' '), pools: n.pools, over: n.supercrit ? n.tMin - n.tCrit : NaN, onPage: window.__walks[k].onPage }]; })));
  const both = (p) => p.waitForFunction(() => window.__walks && window.__walks.own && window.__walks.real && window.__walks.own.num && window.__walks.real.num, null, { polling: 100 });
  const words = (p) => p.evaluate(() => [...document.querySelectorAll('#cmp tr')].map((r) => [...r.children].map((c) => c.textContent).join(' | ')).join('\n      ') + '\n      ' + document.getElementById('v-pace').textContent + ' / ' + document.getElementById('phase-badge').textContent + ' / ' + document.getElementById('scene-say').textContent);
  const until = async (p, f, ms) => { const end = Date.now() + ms; let n; do { await p.waitForTimeout(200); n = await nums(p); } while (!f(n) && Date.now() < end); return n; };
  const shot = async (p, name, water) => { await paced(p, water); await still(p, { ...KIND, path: path.join(dir, name + EXT) }); };
  // a control or a line of words that runs over its panel
  const over = (p) => p.evaluate(() => [...document.querySelectorAll('.panel button, .panel p, .panel td, .panel th, .panel .val, .panel label, .ui-open')].filter((e) => { const r = e.getBoundingClientRect(); if (!r.width) return false; const row = e.closest('.scenes'); return (!row && (r.right > innerWidth + 1 || r.left < -1)) || e.scrollWidth > e.clientWidth + 2; }).map((e) => (e.id || e.tagName) + ':' + e.textContent.slice(0, 40)));

  for (const name of ['phone', 'desk']) {
    if (!only.includes(name)) continue;
    const [p, bad] = await open(name, SIZES[name], { deviceScaleFactor: 2, colorScheme: name === 'phone' ? 'light' : 'dark' });
    await p.goto(url); await both(p);
    let n = await until(p, (q) => q.own.time > 6 && q.real.time > 6, 30000);
    say(n.own.time > 6 && n.real.time > 6 && !n.own.onPage, `${name}: both waters step in workers, ${n.own.time.toFixed(1)} s and ${n.real.time.toFixed(1)} s`);
    say(await p.evaluate(() => document.body.classList.contains('own')), `${name}: opens on the kernel's own water`);
    console.log('      ' + await words(p));
    let wide = await over(p); say(!wide.length, `${name}: nothing runs over`, wide.join('; '));
    await shot(p, `${name}_own`, 'own');
    const t0 = await p.evaluate(() => { const k = window.__walks.real.num.time; document.querySelector('[data-water=real]').click(); return k; });
    await p.waitForTimeout(400); say(await p.evaluate(() => /^REAL/.test(document.getElementById('phase-badge').textContent)), `${name}: the switch turns to real water at ${t0.toFixed(1)} s, with no reload`);
    if (name === 'desk') {
      for (const x of ['1', '20', 'max', '5']) { await p.click(`[data-pace="${x}"]`); await p.waitForTimeout(6000); n = await nums(p); console.log(`      pace ${x}: real water ${n.real.rate.toFixed(2)}, the kernel's own ${n.own.rate.toFixed(2)} s a second`); }
    }
    // the cold top, then the slider at its coldest; the hot floor
    // the pools go on, so the clock is past 0 when the button is pressed: 100 s of the water from there
    const at0 = await nums(p); await p.click('[data-scene=freeze]'); await p.click('[data-pace="20"]');
    n = await until(p, (q) => ['own', 'real'].every((k) => q[k].time > at0[k].time + 100), 90000);
    say(n.real.ice > 0.3 && (FREEZES ? n.own.ice > 0.1 : n.own.ice === 0), `${name}: freeze, at ${n.real.time.toFixed(0)} s: real water ${(100 * n.real.ice).toFixed(1)}% ice, the kernel's own ${(100 * n.own.ice).toFixed(1)}%`);
    await p.click('[data-pace="1"]'); console.log('      ' + await words(p));
    if (name === 'phone') await shot(p, 'phone_real', 'real');
    await p.evaluate(() => { document.querySelector('[data-water=own]').click(); const s = document.getElementById('sl-temp'); s.value = s.min; s.dispatchEvent(new Event('input')); }); await p.click('[data-pace="20"]');
    // a water that is all ice already can make no more: there the ice must stay, through the same 40 s
    const ice0 = FREEZES ? n.own.ice : 0.005; n = await until(p, (q) => q.own.ice > ice0 + 0.005, 40000);
    say((ice0 > 0.995 ? n.own.ice > 0.995 : n.own.ice > ice0) && n.own.off === 0, `${name}: the top at the slider's coldest, ${OWN.tlo} K, at ${n.own.time.toFixed(0)} s: the kernel's own ${(100 * n.own.ice).toFixed(1)}% ice, ${n.own.off} reads off its sheet`);
    // the hot plate comes under the ice as it stands: it melts, and then the water boils, in the pools of the start
    const iced = n; await p.click('[data-scene=boil]');
    n = await until(p, (q) => ['own', 'real'].every((k) => q[k].ice < 0.01 && q[k].vapour > 0.002), 150000);
    say(['own', 'real'].every((k) => n[k].ice < 0.01 && n[k].vapour > 0.002 && n[k].pools === 1), `${name}: boil after the freeze, in the same pools: from ${(100 * iced.real.ice).toFixed(1)}% ice at ${iced.real.time.toFixed(0)} s to steam ${(100 * n.real.vapour).toFixed(2)}% at ${n.real.time.toFixed(0)} s in real water, from ${(100 * iced.own.ice).toFixed(1)}% at ${iced.own.time.toFixed(0)} s to ${(100 * n.own.vapour).toFixed(2)}% at ${n.own.time.toFixed(0)} s in the kernel's own`);
    await p.click('[data-pace="1"]'); console.log('      ' + await words(p));
    if (name === 'desk') { await p.click('[data-water=real]'); await p.waitForTimeout(500); await shot(p, 'desk_real', 'real'); await p.click('[data-water=own]'); await p.waitForTimeout(500); await shot(p, 'desk_own_boil', 'own'); }
    n = await nums(p); say(['own', 'real'].every((k) => n[k].ledgers === '0 0 0 0 0' && n[k].off <= OFF && !n[k].failed), `${name}: ledgers ${n.own.ledgers} and ${n.real.ledgers}, off the sheets ${n.own.off} and ${n.real.off}`);
    say(!bad.length, `${name}: ${bad.length} errors or warnings`, bad.join(' ; ')); await p.close();
  }

  for (const name of ['phone', 'desk']) {
    if (!only.includes('fluid')) continue;
    const [p, bad] = await open(`fluid_${name}`, SIZES[name], { deviceScaleFactor: 2, colorScheme: 'dark' });
    await p.goto(url); await both(p); await p.click('[data-pace="max"]'); await p.click('[data-scene=sc]');
    const n = await until(p, (q) => ['own', 'real'].every((k) => q[k].failed || q[k].over >= 10), 900000); await p.click('[data-pace="1"]');
    for (const k of ['own', 'real']) {
      await p.click(`[data-water=${k}]`); await p.waitForTimeout(600); const badge = await p.evaluate(() => document.getElementById('phase-badge').textContent), wide = await over(p);
      say(n[k].over >= 10 && !n[k].failed && /SUPERCRITICAL FLUID$/.test(badge) && !wide.length, `fluid, ${name}: Supercritical at ${n[k].time.toFixed(0)} s, ${k === 'own' ? "the kernel's own" : 'real'} water: one fluid in every cell, the coldest ${n[k].over.toFixed(1)} K over its critical point, ${n[k].tMean.toFixed(1)} K in the mean; the page says ${badge}`, wide.join('; '));
      console.log('      ' + await words(p)); await shot(p, `fluid_${name}_${k}`, k);
    }
    say(['own', 'real'].every((k) => n[k].ledgers === '0 0 0 0 0' && n[k].off <= OFF), `fluid, ${name}: ledgers ${n.own.ledgers} and ${n.real.ledgers}, off the sheets ${n.own.off} and ${n.real.off}`);
    say(!bad.length, `fluid, ${name}: ${bad.length} errors or warnings`, bad.join(' ; ')); await p.close();
  }

  if (only.includes('slow')) {
    const [p, bad] = await open('slow', SIZES.phone);
    await p.addInitScript(() => { const next = window.requestAnimationFrame.bind(window); window.__late = 0; window.requestAnimationFrame = (f) => next(window.__late ? () => setTimeout(() => f(performance.now()), window.__late) : f); });
    await p.goto(url); await both(p); await p.click('[data-pace="1"]'); await p.click('#b-mode');
    for (const k of ['own', 'real']) {
      await p.evaluate(() => { window.__late = 0; }); await p.click(`[data-water=${k}]`); const at0 = (await until(p, (q) => q[k].time > 1, 30000))[k].time;
      for (let stroke = 0; stroke < 3; stroke++) { await p.mouse.move(65, 230); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(65 + 22 * i, 230 + 3 * i); await p.waitForTimeout(30); } await p.mouse.up(); await p.waitForTimeout(120); }
      await until(p, (q) => q[k].failed || q[k].time > at0 + 3, 30000); await p.evaluate(() => { window.__late = 250; });
      const n = (await until(p, (q) => q[k].failed || q[k].time > at0 + 9, 60000))[k];
      say(!n.failed && n.time > at0 + 9 && n.off === 0 && n.ledgers === '0 0 0 0 0', `slow: three hard drags at ${at0.toFixed(1)} s, ${k === 'own' ? "the kernel's own" : 'real'} water: at ${n.time.toFixed(1)} s ${n.failed ? 'the engine has stopped' : 'it runs on'}, ${n.off} reads off its sheet, ledgers ${n.ledgers}`);
    }
    say(!bad.length, `slow: ${bad.length} errors or warnings`, bad.join(' ; ')); await p.close();
  }

  if (only.includes('foam')) {
    const [p, bad] = await open('foam', SIZES.phone);
    await p.goto(url); await both(p); await p.click('[data-pace="1"]'); await p.click('#b-mode');
    const at0 = (await until(p, (q) => q.own.time > 1, 30000)).own.time;
    for (let stroke = 0; stroke < 3; stroke++) { await p.mouse.move(65, 230); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(65 + 22 * i, 230 + 3 * i); await p.waitForTimeout(30); } await p.mouse.up(); await p.waitForTimeout(120); }
    await until(p, (q) => q.own.failed || q.own.time > at0 + 6, 30000); await p.click('#b-pause');
    const png = await still(p, { type: 'png' });
    if (PNG) fs.writeFileSync(path.join(dir, 'foam_own.png'), png); else await still(p, { ...KIND, path: path.join(dir, 'foam_own' + EXT) });
    // a dot is white where it is bright and has no colour. One that stands out differs by over 4 of the 255 from the
    // mean of the four beside it, all of them white. The panel under the picture is left out.
    const got = await p.evaluate(async (b64) => {
      const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()), c = new OffscreenCanvas(im.width, im.height).getContext('2d'); c.drawImage(im, 0, 0);
      const w = im.width, h = Math.floor(document.querySelector('canvas').getBoundingClientRect().height), d = c.getImageData(0, 0, w, Math.min(h, im.height)).data, H = d.length / 4 / w, L = new Float32Array(w * H), W = new Uint8Array(w * H);
      for (let i = 0; i < w * H; i++) { const r = d[4 * i], g = d[4 * i + 1], b = d[4 * i + 2]; L[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b; W[i] = L[i] > 150 && Math.max(r, g, b) - Math.min(r, g, b) < 40 ? 1 : 0; }
      let white = 0, out = 0; for (let y = 1; y < H - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!(W[i] && W[i - 1] && W[i + 1] && W[i - w] && W[i + w])) continue; white++; if (Math.abs(L[i] - (L[i - 1] + L[i + 1] + L[i - w] + L[i + w]) / 4) > 4) out++; }
      return { white, out };
    }, png.toString('base64'));
    say(got.white > 3000 && got.out < 0.1 * got.white, `foam: three hard drags at ${at0.toFixed(1)} s, the clock stopped after 6 s more: ${got.white} white dots, ${(100 * got.out / Math.max(1, got.white)).toFixed(1)}% of them stand out from the four beside them (under 10%)`);
    say(!bad.length, `foam: ${bad.length} errors or warnings`, bad.join(' ; ')); await p.close();
  }

  if (only.includes('frame') && !served) {
    const [p, bad] = await open('frame', { width: 420, height: 800 });
    // an app's side panel: a frame with scripts and nothing else, whose rules allow no worker, no eval and no request
    const text = fs.readFileSync(file, 'utf8').replace('<head>', () => `<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'unsafe-inline'; worker-src 'none'">`);
    await p.setContent('<iframe sandbox="allow-scripts" style="width:400px;height:780px;border:0"></iframe>');
    await p.evaluate((t) => { document.querySelector('iframe').srcdoc = t; }, text);
    await p.waitForTimeout(3000); const f = p.frames()[1]; await both(f); const n = await until(f, (q) => q.own.time > 4 && q.real.time > 4, 60000);
    say(n.own.time > 4 && n.real.time > 4 && n.own.onPage && n.real.onPage, `frame: both waters step on the page's thread, ${n.own.time.toFixed(1)} s and ${n.real.time.toFixed(1)} s, at ${n.own.rate.toFixed(1)} and ${n.real.rate.toFixed(1)} s a second`);
    say(!bad.some((x) => !/worker|Content Security/i.test(x)), `frame: ${bad.length} messages, all of the refused worker`, [...new Set(bad)].map((x) => x.slice(0, 160)).join(' ; ')); await p.close();
  }
  await b.close(); console.log(red ? `${red} red` : 'all green'); process.exit(red ? 1 : 0);
})().catch((e) => { console.error(String(e.stack || e)); process.exit(1); });
