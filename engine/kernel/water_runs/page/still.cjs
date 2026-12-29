// The kept pictures of the page, each at the pace of the engine. dive.cjs, whole.cjs and live5h/browser.cjs take
// theirs through it. Without a graphics card one picture takes 2 to 4 s to draw. The clock of the water in front goes
// on by a tenth of a second a picture at the most (engine/crates/holon-draw-fluid, play.rs). So with the drawing on it
// runs at 0.03 of the pace asked for, and the page says so. With the drawing held it runs at the pace.
//   hold                 the page's first script (addInitScript): nothing is cleared or drawn until a picture is asked
//   still(p, options)    one picture, and nothing after it: the page draws once, stands on that picture with the
//                        numbers of its moment, is kept by Playwright's options, and goes on. Gives the picture's bytes
//   paced(p, water)      waits until that cube, drawn in front, stands within 3% of the pace asked for, by the page's
//                        own number, or 30 s. Gives the number
const hold = () => {
  const G = WebGL2RenderingContext.prototype, next = window.requestAnimationFrame.bind(window); let draw = false, kept = null;
  for (const f of ['clear', 'drawArrays', 'drawArraysInstanced']) { const real = G[f]; G[f] = function (...a) { if (draw) real.apply(this, a); }; }
  window.requestAnimationFrame = (f) => next((t) => {
    if (kept) { kept.push(f); return; }
    const done = window.__one; if (!done) { f(t); return; }
    window.__one = null; kept = []; draw = true; try { f(t); } finally { draw = false; done(); }
  });
  window.__on = () => { const k = kept || []; kept = null; for (const f of k) window.requestAnimationFrame(f); };
};
const still = async (p, options) => {
  await p.evaluate(() => new Promise((done, no) => { window.__one = done; setTimeout(() => no(new Error('the page draws no picture')), 60000); }));
  const got = await p.screenshot({ timeout: 170000, ...options }); await p.evaluate(() => window.__on()); return got;
};
const paced = async (p, water) => {
  const end = Date.now() + 30000, ask = () => p.evaluate((k) => [window.__walks[k].num.rate, Number(document.querySelector('[data-pace].on').dataset.pace)], water);
  for (;;) { const [r, x] = await ask(); if (Math.abs(r / x - 1) < 0.03 || Date.now() > end) return r; await p.waitForTimeout(250); }
};
module.exports = { hold, still, paced };
