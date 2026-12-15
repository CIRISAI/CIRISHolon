// build.mjs: writes loops-one-file.html, the page with its two scripts inlined. Run: node docs/loops/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
let html = readFileSync(join(here, 'index.html'), 'utf8');
for (const name of ['loops-math.js', 'loops-app.js']) {
  const tag = `<script src="${name}"></script>`;
  const js = readFileSync(join(here, name), 'utf8');
  if (!html.includes(tag)) throw new Error(`missing ${tag}`);
  if (/<\/script/i.test(js)) throw new Error(`${name} holds a closing script tag`);
  html = html.split(tag).join(`<script>\n${js}\n</script>`);
}
if (/<script[^>]+src=|<link[^>]+href=|https?:\/\//i.test(html.replace(/<!--[\s\S]*?-->/g, ''))) throw new Error('a network reference is left in the page');
writeFileSync(join(here, 'loops-one-file.html'), html);
console.log(`wrote loops-one-file.html, ${html.length} bytes`);
