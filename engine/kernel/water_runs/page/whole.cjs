// Two pictures of the whole page on the kernel's own water, as a visitor meets it, and two of its words with the side by side open:
// a phone's and a wide screen's; and the same water boiling.
//   node whole.cjs URL DIR     writes DIR/{whole,boil,words}_{phone,wide}.jpg; red when the page raises an error or
//                              anything in it runs over the screen's width
const { chromium } = require('playwright');
const PNG = process.env.PICTURES === 'png', EXT = PNG ? '.png' : '.jpg', KIND = PNG ? { type: 'png' } : { type: 'jpeg', quality: 80 };   // PICTURES=png asks for whole ones
(async () => {
  const [url, dir] = process.argv.slice(2); let bad = 0;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [name, width, height] of [['phone', 390, 844], ['wide', 1280, 900]]) {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 2 }), errors = []; p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(url + '?water=own'); await p.waitForFunction(() => window.__walks && window.__walks.own.num && window.__walks.own.num.time > 5, null, { timeout: 90000 });
    await p.waitForTimeout(1000); await p.screenshot({ ...KIND, path: `${dir}/whole_${name}` + EXT, timeout: 100000 });
    await p.evaluate(() => { const d = document.getElementById('side'); d.open = true; d.scrollIntoView({ block: 'end' }); }); await p.waitForTimeout(500);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.screenshot({ ...KIND, path: `${dir}/words_${name}` + EXT, timeout: 100000 });
    await p.click('[data-scene=boil]'); await p.click('[data-pace="20"]');
    const steam = await p.waitForFunction(() => { const n = window.__walks.own.num; return n && n.time > 100 && n.time < 200 && n.vapour > 0.005 && n.vapour; }, null, { timeout: 90000 }).then((h) => h.jsonValue());
    await p.click('[data-pace="1"]'); await p.evaluate(() => { const d = document.getElementById('side'); d.open = false; document.querySelector('[data-scene=boil]').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(1500); await p.screenshot({ ...KIND, path: `${dir}/boil_${name}` + EXT, timeout: 100000 });
    const ok = errors.length === 0 && over <= 0; if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'}  the whole page, ${name}: ${over > 0 ? over + ' px too wide' : 'nothing runs over'}; boiling, ${(100 * steam).toFixed(1)}% steam; errors ${errors.length} ${errors.join(' | ')}`); await p.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
