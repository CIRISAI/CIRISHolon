// Scratch: put pictures side by side on one sheet.  node join.cjs <out.png> <cols> <file>...
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [out, cols, ...files] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 100, height: 100 } });
  const imgs = files.map((f) => `<figure style="margin:0"><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}" style="display:block;width:100%"><figcaption style="font:13px system-ui;color:#cfe;padding:2px 6px">${f.replace(/^.*live_[a-z0-9]+_/, '').replace('.png', '')}</figcaption></figure>`).join('');
  await p.setContent(`<body style="margin:0;background:#0b1319"><div id="g" style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;width:${+cols * +(process.env.CW || 640)}px">${imgs}</div></body>`);
  const el = await p.$('#g'); await el.screenshot({ path: out }); await b.close(); })();
