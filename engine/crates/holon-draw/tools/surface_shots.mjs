// Before and after pictures of the clear surface (web/demo-surface.html), one per backend:
//   node crates/holon-draw/tools/surface_shots.mjs OUTDIR
// writes OUTDIR/surface_{before,after}_{webgl,webgpu}.png (960 x 600): "before" is the same scene without the
// `surface` option (water and ice only translucent), "after" with it. One headless Chrome, closed on exit.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from './cdp.mjs';
const out = process.argv[2];
if (!out) { console.error('usage: surface_shots.mjs OUTDIR'); process.exit(2); }
mkdirSync(out, { recursive: true });
const browser = await launch();
let bad = 0;
try {
  for (const [gpu, name] of [[0, 'webgl'], [1, 'webgpu']]) {
    for (const [on, tag] of [[0, 'before'], [1, 'after']]) {
      const pg = await browser.open(`demo-surface.html?gpu=${gpu}&surface=${on}`, { width: 960, height: 600 });
      const err = await pg.dataset('error');
      if (!pg.ready || err) { console.log(`FAIL ${name} ${tag}: ${err || 'not ready'}`); bad++; await pg.close(); continue; }
      await new Promise((r) => setTimeout(r, 500));
      const png = await pg.png();
      const file = join(out, `surface_${tag}_${name}.png`);
      writeFileSync(file, png);
      console.log(`ok   ${file} (${png.length} bytes), gl error ${await pg.dataset('glError')}`);
      await pg.close();
    }
  }
} finally { await browser.close(); }
process.exit(bad ? 1 : 0);
