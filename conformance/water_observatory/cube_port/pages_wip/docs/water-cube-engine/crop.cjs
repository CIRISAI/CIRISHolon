// Scratch: cut a rectangle out of a picture, scaled.  node crop.cjs <in.png> <out.png> <x> <y> <w> <h> [scale=2]
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [inp, out, x, y, w, h, sc] = process.argv.slice(2); const s = +(sc || 2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: Math.round(+w * s), height: Math.round(+h * s) } });
  await p.setContent(`<body style="margin:0;overflow:hidden;background:#000"><div style="width:${+w * s}px;height:${+h * s}px;overflow:hidden;position:relative"><img src="data:image/png;base64,${fs.readFileSync(inp).toString('base64')}" style="position:absolute;left:${-x * s}px;top:${-y * s}px;transform-origin:0 0;transform:scale(${s});image-rendering:pixelated"></div></body>`);
  await p.screenshot({ path: out }); await b.close(); })();
