// How evenly the page's picture runs while the kernel's own water sloshes, in Chromium:
//   node even.cjs URL NAME [SECONDS]      NAME heads each line; SECONDS of the clock at each pace, 10 if left out
// It opens the page, asks for 5 times, 20 times and as fast as it goes, presses the Slosh button, and reads at every
// picture which time of the water the page shows. A page from before holon-draw-fluid drew the engine's newest state,
// and is read by that: serve its docs/water-cube from an older checkout and name it "before".
const { chromium } = require('playwright'); const [, , url, name, secs = '10'] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 700, height: 560 } }); p.setDefaultTimeout(20000); const bad = [];
  p.on('pageerror', (e) => bad.push(e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) bad.push(m.text()); });
  await p.addInitScript(() => {
    // the drawing itself is held, for a machine without a graphics card draws too slowly to tell the two apart; what is
    // timed is when the page has another picture, and of which time of the water
    WebGL2RenderingContext.prototype.drawArrays = function () {};
  });
  await p.goto(url); await p.waitForFunction(() => window.__walks && window.__walks.own && window.__walks.own.num && window.__walks.real.num, null, { polling: 100 }); await p.waitForTimeout(3000);
  for (const x of ['5', '20', 'max']) {
    await p.click(`[data-pace="${x}"]`); await p.waitForTimeout(1500); await p.evaluate(() => document.getElementById('b-slosh').click());
    const l = await p.evaluate((ms) => new Promise((done) => {
      const o = [], t0 = performance.now(), s = window.__smooth; let at = 0;
      // the time that the smoother shows is what its clock gave last; the page before had none and drew the newest state
      if (s && !s.__tick) { s.__tick = s.tick; s.tick = (dt, pace) => (s.__at = s.__tick(dt, pace)); }
      const f = (now) => { at = s ? s.__at : window.__walks.own.num.time; if (at !== undefined) o.push([now, at]); if (performance.now() - t0 < ms) requestAnimationFrame(f); else done(o); }; requestAnimationFrame(f);
    }), 1000 * secs);
    const at = (q) => { let i = 0, k = l.length - 1; while (i < k) { const m = (i + k + 1) >> 1; if (l[m][0] <= q) i = m; else k = m - 1; } return l[i][1]; }, m = [];
    for (let t = l[0][0] + 500; t + 100 < l[l.length - 1][0]; t += 100) m.push((at(t + 100) - at(t)) / 0.1);
    const v = [...m].sort((q, r) => q - r), Q = (f) => v[Math.min(v.length - 1, Math.floor(f * v.length))].toFixed(1);
    let still = 0, from = l[0], jump = 0; for (const e of l) if (e[1] !== from[1]) { still = Math.max(still, e[0] - from[0]); jump = Math.max(jump, e[1] - from[1]); from = e; }
    console.log(`${name}, ${x}: times real, over each tenth of a second: least ${Q(0)}, a tenth under ${Q(0.1)}, half ${Q(0.5)}, a tenth over ${Q(0.9)}, most ${Q(1)}; one picture stands ${still.toFixed(0)} ms at most, and the next is ${jump.toFixed(2)} s of the water on at most`);
    await p.click('[data-pace="1"]'); await p.waitForTimeout(500);
  }
  if (bad.length) console.log('page: ' + bad.slice(0, 3).join(' | ')); await b.close();
})().catch((e) => { console.log('STOPPED ' + e.stack); process.exit(1); });
