// The planted faults of the splash, kernel S8a (briefs/SPLASH.md). The list is plants8a.json. A row of it is
// {file, find, put, breaks}: a fragment of src_s8a/, a text that stands in it once, the text that takes its place,
// and what that breaks, in words. A row can say two things more: its `name`, and `tests`, which are asked to be red
// each when it runs alone.
// For each row the fragments are copied into a temporary folder and the fault is planted there. build_s8a.sh builds
// the module, its own check off, and gate8a.mjs is run on it without the cost: P2 to P6 and P8 first, and P1 and P7
// where none of those is red. A fault is caught when a test is red, and the tests that catch it are printed. A fault
// that nothing catches is a missing test. The module with no fault is built and read first, by every test, and it is
// green. A gate that takes six times as long as that one is stopped, for the planted module never comes back: that is
// caught too.
// The build needs wasm-tools on the PATH.
// usage: node plants8a.mjs [--jobs n] [--build-only] [--list file.json] [name ...]
//   --jobs        how many at a time (3)
//   --build-only  builds every planted module and runs no gate
//   --list        another list than plants8a.json
// The last line is `S8a plants: caught/all`, and the program ends red where the two are not the same.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), SRC = join(here, 'src_s8a'), args = process.argv.slice(2);
const opt = (n, or) => { const i = args.indexOf(n); return i < 0 ? or : args[i + 1]; };
const JOBS = Number(opt('--jobs', 3)), BUILD_ONLY = args.includes('--build-only');
const FIRST = 'P2,P3,P4,P5,P6,P8', THEN = 'P1,P7', TESTS = [...FIRST.split(','), ...THEN.split(',')].sort();
const LIST = JSON.parse(fs.readFileSync(resolve(opt('--list', join(here, 'plants8a.json'))), 'utf8'));
const seen = {};
const PLANTS = LIST.map((row) => {
  const part = basename(row.file, '.wat'), k = seen[part] = (seen[part] ?? 0) + 1;
  return { ...row, name: row.name ?? `${part}_${k}` };
});
const fail = (say) => { console.log(`plants8a: ${say}`); process.exit(1); };
const wrong = PLANTS.find((p) => ['file', 'find', 'put', 'breaks'].some((f) => typeof p[f] !== 'string')
  || !/^\w+$/.test(p.name) || (p.tests ?? []).some((t) => !TESTS.includes(t)));
if (wrong) fail(`a row is not {file, find, put, breaks}: ${JSON.stringify(wrong).slice(0, 200)}`);
const twice = PLANTS.find((p, i) => PLANTS.findIndex((q) => q.name === p.name) !== i);
if (twice) fail(`two faults are named ${twice.name}`);
const named = args.filter((a, i) => !a.startsWith('--') && !['--jobs', '--list'].includes(args[i - 1]));
const unknown = named.filter((n) => !PLANTS.some((p) => p.name === n));
if (unknown.length) fail(`no fault is named ${unknown.join(', ')}`);
if (!(JOBS >= 1)) fail('--jobs takes a number');

const room = fs.mkdtempSync(join(tmpdir(), 'plants8a-'));
process.on('exit', () => fs.rmSync(room, { recursive: true, force: true }));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
let limit = 600000; // in milliseconds
const run = (cmd, a, env = {}) => new Promise((done) => {
  const o = { encoding: 'utf8', cwd: here, timeout: limit, maxBuffer: 1 << 26, env: { ...process.env, ...env } };
  execFile(cmd, a, o, (err, out, e2) => {
    done({ code: err ? (err.code ?? 1) : 0, late: err?.killed === true, out, e2 });
  });
});
// the line of a program's words that says what is wrong: the first with an error in it, or the last one
const told = (s) => {
  const lines = String(s).trim().split('\n');
  return (lines.find((l) => /error/i.test(l)) ?? lines.at(-1)).trim();
};
// the gate on a module: its red tests with their words, or no list where it does not come to its last line
async function gate(wasm, only) {
  const g = await run(process.execPath, ['gate8a.mjs', wasm, '--no-cost', '--only', only]);
  if (g.late) return { out: g.out, red: [['no end', `the gate was stopped after ${Math.round(limit / 1000)} s`]] };
  const red = [...g.out.matchAll(/^(P\d) [^:]*: FAIL -- (.*)/gm)].map((m) => [m[1], m[2]]);
  return { out: g.out, red: /^S8a kernel gates: /m.test(g.out) ? red : null, say: told(g.e2 || g.out || g.code) };
}
async function plant({ name, file, find, put, breaks, tests = [] }, sets) {
  // its own name, so that builds side by side stage apart
  const own = `plant8a_${name}`, dir = join(room, own), wasm = join(room, `${own}.wasm`);
  const end = (o) => {
    fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(wasm, { force: true });
    return { name, ...o };
  };
  fs.mkdirSync(dir);
  for (const f of fs.readdirSync(SRC)) fs.copyFileSync(join(SRC, f), join(dir, f));
  if (file) {
    if (!fs.existsSync(join(dir, file))) return end({ say: `NO EDIT ${name}: there is no ${file}` });
    const s = fs.readFileSync(join(dir, file), 'utf8'), n = s.split(find).length - 1;
    const what = JSON.stringify(find.slice(0, 70));
    if (n !== 1) return end({ say: `NO EDIT ${name}: ${n} matches of ${what} in ${file}` });
    fs.writeFileSync(join(dir, file), s.replace(find, () => put));
  }
  const b = await run('bash', ['build_s8a.sh', wasm, dir], { KERNEL_SKIP_VALIDATE: '1' });
  fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  if (b.code) return end({ say: `NO BUILD ${name}: ${told(b.e2)}` });
  if (BUILD_ONLY) return end({ caught: true, say: `BUILT ${name}` });
  let red = [], out = '';
  for (const only of sets) {
    const g = await gate(wasm, only); out += g.out;
    if (!g.red) return end({ out, say: `NO GATE ${name}: ${g.say}` });
    red = g.red;
    if (red.length) break;
  }
  const by = [];
  for (const test of tests) {
    const g = await gate(wasm, test);
    if (!g.red) return end({ out: out + g.out, say: `NO GATE ${name}: ${g.say}` });
    if (!g.red.length) return end({ red, out, say: `MISSED ${name}: ${test} alone is green on: ${breaks}` });
    by.push([test, g.red[0][1]]);
  }
  if (!red.length) return end({ red, out, say: `MISSED ${name}: ${breaks}` });
  const all = [...red, ...by.filter(([t]) => !red.some(([r]) => r === t))];
  const says = all.map(([t, x]) => `\n  ${t}: ${x.slice(0, 200)}`).join('');
  return end({ red: all, out, caught: true, say: `CAUGHT ${name} (${breaks}): red ${all.map(([t]) => t).join(', ')}${
    by.length ? `, and ${by.map(([t]) => t).join(', ')} alone` : ''}${says}` });
}
if (!BUILD_ONLY) {
  const t0 = performance.now(), control = await plant({ name: 'control', breaks: 'nothing' }, [TESTS.join(',')]);
  if (!control.red || control.red.length) {
    console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`); process.exit(1);
  }
  const took = performance.now() - t0; limit = Math.ceil(6 * took);
  console.log(`control: the module with no fault is green, in ${Math.round(took / 1000)} s`);
}
const todo = PLANTS.filter((p) => !named.length || named.includes(p.name)), out = [], left = [...todo.keys()];
await Promise.all(Array.from({ length: JOBS }, async () => {
  while (left.length) {
    const i = left.shift(); out[i] = await plant(todo[i], [FIRST, THEN]); console.log(out[i].say);
  }
}));
const caught = out.filter((o) => o.caught), missed = out.filter((o) => !o.caught).map((o) => o.name);
if (!BUILD_ONLY && !named.length) {
  const idle = TESTS.filter((t) => !out.some((o) => (o.red ?? []).some(([r]) => r === t)));
  if (idle.length) console.log(`no fault of the list turns ${idle.join(', ')} red: a test without a planted fault`);
}
if (missed.length) console.log(`nobody caught: ${missed.join(', ')}`);
console.log(`S8a plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
