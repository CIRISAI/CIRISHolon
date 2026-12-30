// The checks of the page docs/charge/, the demo of kernel tier Q1. Node, no dependencies; from anywhere:
//
//   node docs/charge/smoke.mjs            every check; exit 0 when every line holds
//   node docs/charge/smoke.mjs --plants   puts one fault at a time into a copy of the page: each must turn its line red
//
// 1 files    every id the script asks for is in the page, and the page asks nothing of another host.
// 2 module   the page's module is engine/kernel/kernel_q1.wasm byte for byte, the one pinned in pinsq1.sha256 and named in
//            charge.js; it takes nothing from its host, and every call the page makes is one of its exports.
// 3 demo     the page's own laying and frames give the referee's records for the script `demo` (pinsq1.json), digests and
//            all: W 27 after frame 8, no spot that breaks Gauss's law, no refusal. A ninth frame is refused with code 2.
// 4 picture  after every frame each density read for the picture adds up to q_norm to the unit, and at every place of the
//            picture the field drawn going out, less the field drawn coming in, is the + dot less the - dot.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), KERNEL_DIR = path.resolve(HERE, '../../engine/kernel');
const sha = b => createHash('sha256').update(b).digest('hex');
const hex = v => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');

async function check(dir) {
  const red = {}, need = (line, ok, what) => { if (!ok) (red[line] ||= []).push(what); };
  const guard = async (line, f) => { try { await f(); } catch (e) { need(line, false, e.message); } };
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), js = fs.readFileSync(path.join(dir, 'charge.js'), 'utf8');

  await guard('files', () => {
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
    const asked = [...js.matchAll(/(?:\$|getElementById)\('([^']+)'\)/g)].map(m => m[1]);
    need('files', asked.length > 10, 'the ids were not found in the script');
    for (const id of asked) need('files', ids.has(id), `the page has no element ${id}`);
    need('files', !/(?:src|href)="(?:https?:)?\/\//.test(html) && !/https?:\/\//.test(js), 'the page asks something of another host');
  });

  const page = await import(pathToFileURL(path.join(dir, 'charge.js')).href), bytes = fs.readFileSync(path.join(dir, page.KERNEL.file));
  let q = null;
  await guard('module', async () => {
    const h = sha(bytes), pinned = fs.readFileSync(path.join(KERNEL_DIR, 'pinsq1.sha256'), 'utf8').split('\n').map(l => l.split(/\s+\*?/)).find(l => l[1] === 'kernel_q1.wasm');
    need('module', bytes.equals(fs.readFileSync(path.join(KERNEL_DIR, 'kernel_q1.wasm'))), "the module is not engine/kernel's");
    need('module', pinned?.[0] === h, 'the module is not the one pinsq1.sha256 lists');
    need('module', page.KERNEL.sha256 === h && page.KERNEL.size === bytes.length, 'charge.js names another digest or size');
    const m = await WebAssembly.compile(bytes), has = new Set(WebAssembly.Module.exports(m).map(e => e.name));
    need('module', WebAssembly.Module.imports(m).length === 0, 'the module takes something from its host');
    for (const [, name] of js.matchAll(/\bq\.(q_\w+|memory)/g)) need('module', has.has(name), `the module has no ${name}`);
    q = (await WebAssembly.instantiate(m, {})).exports;
  });

  await guard('demo', () => {
    if (!q) throw new Error('no module to run');
    const pins = JSON.parse(fs.readFileSync(path.join(KERNEL_DIR, 'pinsq1.json'), 'utf8')).demo; // the reset, four layings, eight frames
    need('demo', pins.length === 13, `the pins hold ${pins.length} records of the demo`);
    const against = (r, i, name) => {
      const norms = pins[i][4], digs = pins[i][5], now = [0, r.W, r.open, String(r.emax), ...norms.map((_, s) => String(r.norm[s])), r.open];
      need('demo', now.join() === [pins[i][0], pins[i][1], pins[i][2], pins[i][3], ...norms, pins[i][8]].join(), `${name}: not the referee's record`);
      return digs;
    };
    page.lay(q).forEach((r, i) => against(r, i + 1, r.name));
    const digests = i => need('demo', [q.q_dig_x(0), q.q_dig_x(1), q.q_dig_k(), q.q_dig_e()].map(hex).join() === [...pins[i][5], pins[i][6], pins[i][7]].join(), `record ${i}: not the referee's digests`);
    const picture = f => {
      const v = page.look(q), n = page.L;
      for (const s of [0, 1]) need('picture', v.sum[s] === q.q_norm(s), `frame ${f}: density ${s} adds up to ${v.sum[s]}, not ${q.q_norm(s)}`);
      // six doubles under 2, each off by two roundings at most, and five sums of them: under 32 x 2^-52
      let off = 0;
      for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) {
        const i = x + n * z, out = v.right[i] - v.right[(x + n - 1) % n + n * z] + v.up[i] - v.up[x + n * ((z + n - 1) % n)];
        if (!(Math.abs(out - (v.rho[0][i] - v.rho[1][i])) < 32 * 2 ** -52)) off++;
      }
      need('picture', off === 0, `frame ${f}: the field drawn does not fit the dots at ${off} places`);
    };
    digests(4); picture(0);
    page.FRAMES.forEach((r, i) => {
      need('demo', q.q_frame(r) === 0, `frame ${i + 1} is refused`);
      const now = page.ask(q); against(now, i + 5, `frame ${i + 1}`); digests(i + 5); picture(i + 1);
      need('demo', now.open === 0 && now.code === 0, `frame ${i + 1}: ${now.open} spots break the law, code ${now.code}`);
    });
    need('demo', page.FRAMES.length === 8 && q.q_w() === 27, `W is ${q.q_w()} after the last frame`);
    need('demo', q.q_frame(page.NINTH) === 2 && q.q_last() === 2, 'a ninth frame is not refused with code 2'); digests(12);
  });
  return red;
}

const LINES = {
  files: "every id the script asks for is in the page, and it asks nothing of another host",
  module: "the page's module is the kernel's, byte for byte, pinned, with no import, and has every call the page makes",
  demo: "the page's script gives the referee's records: W 27 after eight frames, 0 spots that break Gauss's law, a ninth refused",
  picture: 'each density adds up to its norm to the unit, and the field drawn fits the dots at every place, after every frame',
};

if (!process.argv.includes('--plants')) {
  const red = await check(HERE);
  for (const [k, what] of Object.entries(LINES)) console.log(`${red[k] ? 'FAIL' : 'ok  '}  ${k}: ${what}${red[k] ? `; ${red[k].slice(0, 4).join('; ')}` : ''}`);
  process.exitCode = Object.keys(red).length ? 1 : 0;
} else {
  const PLANTS = [
    ['files', 'index.html', 'id="open"', 'id="opened"'],
    ['files', 'index.html', 'src="charge.js"', 'src="https://example.org/charge.js"'],
    ['module', 'kernel_q1.wasm', null, null],
    ['module', 'charge.js', /sha256: '../, "sha256: 'zz"],
    ['module', 'charge.js', 'open: q.q_gauss()', 'open: q.q_open ? 1 : q.q_gauss()'],
    ['demo', 'charge.js', 'q.q_string(0, site(15, 16, 16), 3, 3)', 'q.q_string(0, site(15, 16, 16), 3, -3)'],
    ['demo', 'charge.js', 'q.q_lay(1, -3, site(18, 16, 16), 0)', 'q.q_lay(1, -3, site(18, 16, 16), 1)'],
    ['demo', 'charge.js', 'q.q_flux(0, 2, 1)', 'q.q_flux(0, 1, 1)'],
    ['demo', 'charge.js', '[0, 1, 2, 0, 1, 2, 0, 1]', '[0, 1, 2, 0, 1, 2, 0]'],
    ['demo', 'charge.js', '[0, 1, 2, 0, 1, 2, 0, 1]', '[0, 1, 2, 0, 2, 1, 0, 1]'],
    ['picture', 'charge.js', 'c < 4 * i + 4', 'c < 4 * i + 3'],
    ['picture', 'charge.js', 'QX + s * 0x80000', 'QX + (s ^ 1) * 0x80000'],
    ['picture', 'charge.js', 'up: flat(2)', 'up: flat(1)'],
    ['picture', 'charge.js', 'QE = 0x26E0000', 'QE = 0x26E0008'],
  ];
  const clean = await check(HERE); let caught = 0;
  console.log(`${Object.keys(clean).length ? 'FAIL' : 'ok  '}  the page with no fault is green`);
  for (const [line, file, from, to] of PLANTS) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'charge-'));
    try {
      for (const f of ['index.html', 'charge.js', 'kernel_q1.wasm']) fs.copyFileSync(path.join(HERE, f), path.join(dir, f));
      fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
      const at = path.join(dir, file);
      if (from === null) { const b = fs.readFileSync(at); b[b.length - 1] ^= 1; fs.writeFileSync(at, b); } else {
        const t = fs.readFileSync(at, 'utf8'); if (t.split(from).length !== 2) throw new Error(`the plant's text is not in ${file} once: ${from}`);
        fs.writeFileSync(at, t.replace(from, to));
      }
      const red = await check(dir), hit = !!red[line]; if (hit) caught++;
      console.log(`${hit ? 'ok  ' : 'FAIL'}  ${line}: ${file}, ${from === null ? 'one bit of its last byte' : `${from} -> ${to}`}`);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  }
  console.log(`charge page faults: ${caught} of ${PLANTS.length} caught`);
  process.exitCode = caught === PLANTS.length && !Object.keys(clean).length ? 0 : 1;
}
