// Scratch: a picture drawn smaller and saved as JPEG.  node shrink.cjs <in.png> <out.jpg> [scale = 0.5] [quality = 82]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [src, out, sc = '0.5', q = '82'] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 1 });
  const data = 'data:image/png;base64,' + fs.readFileSync(src).toString('base64');
  await p.setContent(`<body style="margin:0;background:#000"><img id="i" src="${data}"></body>`);
  const dim = await p.evaluate(() => new Promise((res) => { const i = document.getElementById('i'); const go = () => res([i.naturalWidth, i.naturalHeight]); if (i.complete) go(); else i.onload = go; }));
  const w = Math.round(dim[0] * +sc), h = Math.round(dim[1] * +sc);
  await p.evaluate(([w, h]) => { const i = document.getElementById('i'); i.style.width = w + 'px'; i.style.height = h + 'px'; i.style.display = 'block'; }, [w, h]);
  await p.setViewportSize({ width: w, height: h });
  await p.screenshot({ path: out, type: 'jpeg', quality: +q, clip: { x: 0, y: 0, width: w, height: h } });
  console.log(path.basename(out), w + ' x ' + h, fs.statSync(out).size + ' bytes'); await b.close();
})();
