// A dive from the whole cube to the molecules, for each water, at a phone's size and wide.
//   node dive.cjs URL DIR [--only own,real] [--part water] [--scene sc] [--sizes phone,wide]
// With --scene the scene's button is pressed first, at the page's fastest pace, and the pictures carry its name. The
// dive begins in the scene sc when its water is one fluid and its coldest cell is 10 K or more over the critical point.
// In ice6 and ice7 it begins when the ice has come to rest: the scene is at its last step, the whole cube is ice, and
// every cell stands within 1 K of the faces. In every other scene it begins when the cube holds the part asked for.
// URL is the page on a server (serve.mjs). For each water and each size it opens the page on that water, presses the
// part's button (Water where none is named), and waits until the molecules stand and have run, or until the page says
// why it shows none. DIR gets dive_<size>_<water>_mid.jpg, in the kernel's heat clock, and dive_<size>_<water>.jpg at
// the end; the scenes sc, ice6 and ice7 give <scene>_<size>_<water>.jpg, the whole cube, before the dive. It prints
// what the page says at the end, and is red where the page reports an error, a kernel's ledger is not 0, an ice does
// not come to rest, or a dive ends neither in molecules nor in the page's own refusal.
// The picture is drawn in software here and is slow, so the drawing is held while the dive runs and let go for one
// picture (still.cjs), and a whole cube is kept at the pace that was asked for.
const path = require('path'), { chromium } = require('playwright'), { hold, still, paced } = require('./still.cjs');
const PNG = process.env.PICTURES === 'png', EXT = PNG ? '.png' : '.jpg', KIND = PNG ? { type: 'png' } : { type: 'jpeg', quality: 80 };   // PICTURES=png asks for whole ones
const [, , url, dir] = process.argv, opt = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
if (!url || !dir) { console.log('usage: node dive.cjs URL DIR [--only own,real] [--part water]'); process.exit(2); }
const only = opt('--only', 'own,real').split(','), part = opt('--part', 'water'), scene = opt('--scene', ''), sizes = opt('--sizes', 'phone,wide').split(','), tag = scene ? `_${scene}` : part !== 'water' ? `_${part}` : '';
let red = 0; const say = (ok, ...a) => { if (!ok) red++; console.log(ok ? 'green' : 'RED  ', ...a); };
const SIZES = { phone: { width: 390, height: 844 }, wide: { width: 1280, height: 900 } };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const size of sizes) for (const water of only) {
    const p = await b.newPage({ viewport: SIZES[size], deviceScaleFactor: 2 }), bad = []; p.setDefaultTimeout(180000);
    p.on('pageerror', (e) => bad.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/GL Driver Message/.test(m.text())) bad.push(m.text()); });
    await p.addInitScript(hold);
    const shot = (name) => still(p, { ...KIND, path: path.join(dir, name + EXT) });
    await p.goto(`${url}?water=${water}${size === 'wide' ? '&ui=1' : ''}`);
    await p.waitForFunction((k) => window.__walks && window.__walks[k].num && window.__walks[k].num.time > 2, water, { polling: 200 });
    if (scene) {
      await p.click('[data-pace="max"]'); await p.click(`[data-scene="${scene}"]`);
      if (scene === 'sc') await p.waitForFunction((k) => { const n = window.__walks[k].num; return (n.supercrit && n.tMin >= n.tCrit + 10) || n.time > 60000; }, water, { polling: 500, timeout: 900000 });
      else if (/^ice\d$/.test(scene)) {
        const T = await p.evaluate(async ([k, s]) => { const of = (f) => import(new URL(f, location.href)); return (await of('own-scenes.js')).scenesOf((await of('waters.js')).default)[k][s].steps.at(-1).T; }, [water, scene]);
        const rests = ([k, T]) => { const n = window.__walks[k].num; return n.tSet === T && n.p === n.pSet && n.ice > 0.999 && n.tMax - T < 1 && T - n.tMin < 1; };
        await p.waitForFunction(([k, T, f]) => new Function(`return ${f}`)()([k, T]) || window.__walks[k].num.time > 3000, [water, T, String(rests)], { polling: 500, timeout: 900000 });
        const n = await p.evaluate((k) => { const { time, ice, tMin, tMax } = window.__walks[k].num; return { time, ice, tMin, tMax }; }, water);
        say(await p.evaluate(rests, [water, T]), `${size}, ${water}: the scene ${scene} at ${n.time.toFixed(0)} s: ${(100 * n.ice).toFixed(1)}% ice, ${n.tMin.toFixed(1)} to ${n.tMax.toFixed(1)} K between faces at ${T} K`);
      }
      else await p.waitForFunction(([k, q]) => { const n = window.__walks[k].num; return (n.time > 20 && n.parts && n.parts[q]) || n.time > 60000; }, [water, part], { polling: 300, timeout: 300000 });
      await p.click('[data-pace="1"]');
      if (/^(sc|ice\d)$/.test(scene)) { await paced(p, water); await shot(`${scene}_${size}_${water}`); }
    }
    await p.click(`[data-part="${part}"]`);
    const see = () => p.evaluate(() => ({ lam: window.__zoom.lam, stage: window.__zoom.stage, dive: window.__zoom.dive, ready: window.__mol.ready, own: !!(window.__mol.host.info && window.__mol.host.info.own), failed: window.__mol.failed, n: window.__mol.n, card: document.getElementById('mol-card').textContent }));
    let s, mid = false; const end = Date.now() + 170000;
    do { await p.waitForTimeout(300); s = await see(); if (!mid && s.lam > 6) { mid = true; await shot(`dive_${size}_${water}${tag}_mid`); } } while (Date.now() < end && !(s.ready && s.n > 0) && s.stage !== 'refused' && s.stage !== 'failed' && !s.failed);
    if (s.ready) await p.waitForTimeout(s.own ? 12000 : 4000);
    await shot(`dive_${size}_${water}${tag}`);
    const words = await p.evaluate(() => ['z-size', 'z-eng', 'z-what', 'm-what', 'm-num', 'm-clock', 'mol-card', 'mol-say'].map((id) => { const e = document.getElementById(id); return e && e.textContent.trim() ? `${id}: ${e.textContent.trim().replace(/\s+/g, ' ')}` : null; }).filter(Boolean).join('\n      '));
    const led = await p.evaluate((k) => window.__walks[k].num.ledgers.join(' '), water);
    const ends = s.ready && s.n > 0 ? `in ${s.n} atoms' worth of molecules, moved by ${s.own ? "the kernel's module" : 'the page\'s model'}` : s.stage === 'refused' ? "in the page's own refusal" : `nowhere (stage ${s.stage}${s.failed ? ', ' + s.failed : ''})`;
    if (s.stage === 'refused') {
      const hid = await p.evaluate(() => { const r = (id) => { const e = document.getElementById(id), b = e.getBoundingClientRect(); return e.offsetParent === null && getComputedStyle(e).display === 'none' ? null : b; }, c = r('mol-card'); if (!c) return ['the card itself']; const over = (b) => b && b.left < c.right && b.right > c.left && b.top < c.bottom && b.bottom > c.top; return ['z-card', 'zoom-strip', 'hud-dock', 'phase-badge'].filter((id) => over(r(id))).concat(c.top < 0 || c.left < 0 || c.right > innerWidth || c.bottom > innerHeight ? ['the edge of the window'] : []); });
      say(hid.length === 0, `${size}: the words that say why the zoom stops can be read${hid.length ? ` (covered by ${hid.join(', ')})` : ''}`);
    }
    say((s.ready && s.n > 0) || s.stage === 'refused', `${size}, ${water === 'own' ? "the kernel's own water" : 'real water'}: the dive into the ${part}${scene ? ' of the scene ' + scene : ''} ends ${ends}, at level ${s.lam.toFixed(2)}`);
    console.log('      ' + words);
    say(led === '0 0 0 0 0' && !bad.length, `${size}, ${water}: the cube's ledgers ${led}; ${bad.length} errors`, bad.slice(0, 3).join(' ; '));
    await p.close();
  }
  await b.close(); console.log(red ? `${red} red` : 'all green'); process.exit(red ? 1 : 0);
})().catch((e) => { console.error(String(e.stack || e)); process.exit(1); });
