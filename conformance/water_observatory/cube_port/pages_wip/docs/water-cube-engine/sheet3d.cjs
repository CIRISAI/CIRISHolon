// Scratch: a contact sheet of the cube pictures.  node sheet3d.cjs out/cube_scenes.png
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const out = process.argv[2] || 'out/cube_scenes.png';
const rows = [['slosh', 'Slosh', [0, 6, 12, 18]], ['dam', 'Dam break', [3, 6, 12, 24]], ['boil', 'Boil', [6, 12, 23]], ['freeze', 'Freeze', [5, 10, 24]], ['sc', 'Supercritical', [8, 16, 24]], ['pump', 'Pump down', [4, 12, 23]], ['triple', 'Triple point', [4, 12, 23]], ['ice6', 'Ice VI', [8, 16, 24]], ['ice7', 'Ice VII', [8, 12, 23]]];
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, f)).toString('base64');
let html = '<html><body style="margin:0;background:#0b1220;color:#dfe8f5;font:15px system-ui,sans-serif"><div style="padding:14px 18px 4px;font-size:20px;font-weight:600">The page\'s own renderer, drawing the new engine. Whole cube, 27 x 27 x 27 cells.</div>';
for (const [name, label, frames] of rows) {
  const meta = JSON.parse(fs.readFileSync(path.join(__dirname, `out/s3_${name}.json`), 'utf8'));
  html += `<div style="display:flex;align-items:center;padding:4px 12px"><div style="width:120px;font-weight:600">${label}</div>`;
  for (const n of frames) { const f = `out/c3_${name}_${n}.png`; if (!fs.existsSync(path.join(__dirname, f))) continue; html += `<div style="margin:3px;position:relative"><img src="${b64(f)}" width="330"><div style="position:absolute;left:8px;top:6px;font-size:13px;background:rgba(0,0,0,.45);padding:1px 6px;border-radius:4px">${meta.frames[n].t.toFixed(0)} s</div></div>`; }
  html += '</div>';
}
html += '</body></html>';
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 })).newPage(); await p.setContent(html); await p.screenshot({ path: path.join(__dirname, out), fullPage: true }); await b.close(); console.log('wrote', out); })();
