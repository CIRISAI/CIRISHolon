// test/e.mjs: the development test of package E (README section 12, row E; section 1). One section per file under
// test: provenance.mjs, gates/g0.mjs (with the guard), gates/g11.mjs, lib/readcells.mjs, then the files' own text.
//
// No engine runs here (stake section 18 item 2; Amendment 1, item 5): G0 hashes files, G11 prints modules with
// wasm-tools, readcells reads a hand-written record (test/fixtures/e/record), and the one browser launched is
// Playwright's for Chromium's version in tools.tsv (run this file under `flock $S/browser.lock`, R9).
// Output: one line per check, `ok ...` or `FAIL ...`, then `e: <n> ok, <m> FAIL`; exit 0 only when m is 0.
// Everything it writes lies under $S/dev/e/ and $S/dev/seen/e.tsv, but the loose git objects of G0's scratch
// commits (git hash-object -w, git mktree, git commit-tree: no ref is made or moved, nothing is pushed; README 12,
// row E). Every figure printed about a module or a plant sector is printed as a DEV_SEEN line and written to
// $S/dev/seen/e.tsv, truncated at the start (README 11).

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync,
  appendFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import * as names from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import * as prov from '../provenance.mjs';
import { readCells, voidOf } from '../lib/readcells.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const REPO = paths.repo();
const SCR = paths.S();
const DEV = join(SCR, 'dev', 'e');
const SEEN = join(SCR, 'dev', 'seen', 'e.tsv');
const FIXTURE = join(HERE, 'fixtures', 'e', 'record');
const DATE = new Date().toISOString().slice(0, 10);

let nOk = 0;
let nFail = 0;
const check = (what, cond, detail = '') => {
  if (cond) { nOk++; console.log(`ok ${what}`); } else { nFail++; console.log(`FAIL ${what}${detail ? ': ' + detail : ''}`); }
};
const throws = (fn, re = null) => {
  try { fn(); return false; } catch (e) { return re == null || re.test(e.message); }
};
const sha = (b) => createHash('sha256').update(b).digest('hex');
const eqJ = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
const rel = (p) => paths.rel(p);

// README 11: DEV_SEEN<TAB>date<TAB>package<TAB>program<TAB>quantity<TAB>cell<TAB>value<TAB>where-printed, and the same
// line less its first field in $S/dev/seen/e.tsv.
function seen(program, quantity, cell, value, where) {
  const f = [DATE, 'E', program, quantity, cell, String(value).replaceAll('\t', ' '), where];
  console.log(['DEV_SEEN', ...f].join('\t'));
  appendFileSync(SEEN, f.join('\t') + '\n');
}

// Development output (README 11, 12): $S/dev/e/ made afresh; the DEV_SEEN file truncated at the start.
if (!DEV.endsWith(join('dev', 'e'))) throw new Error('test: the development directory is not $S/dev/e');
rmSync(DEV, { recursive: true, force: true });
mkdirSync(DEV, { recursive: true });
mkdirSync(dirname(SEEN), { recursive: true });
writeFileSync(SEEN, '');

// A child Node process running an ES module text, its output captured.
function child(code, env = process.env) {
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { env, encoding: 'utf8', cwd: REPO });
  return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}
const urlOf = (rel) => pathToFileURL(join(ROOT, rel)).href;
// A program's main(opts) in a child; its exit code is the child's.
const runMain = (rel, opts, env = process.env) =>
  child(`import { main } from ${JSON.stringify(urlOf(rel))}; process.exitCode = await main(${JSON.stringify(opts)});`, env);
const git = (args, input = undefined, env = process.env) => {
  const r = spawnSync('git', args, { cwd: REPO, input, env, encoding: input === undefined ? 'utf8' : undefined,
    stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'] });
  if (r.status !== 0) throw new Error(`git ${args[0]}: ${String(r.stderr)}`);
  return String(r.stdout).trim();
};

// ---------------------------------------------------------------------------------------------------------------
// provenance.mjs --instrument (README 1, 11.1): into $S/dev/e/, never into the repository in a test.
// ---------------------------------------------------------------------------------------------------------------
{
  const repoList = join(REPO, prov.INSTRUMENT_LIST);
  const before = existsSync(repoList) ? sha(readFileSync(repoList)) : null;
  const out = join(DEV, 'instrument');
  const r = runMain('provenance.mjs', { instrument: true, out: '$S/dev/e/instrument', runDir: null });
  check('provenance --instrument (main) exits 0', r.status === 0, r.stdout + r.stderr);
  const file = join(out, 'INSTRUMENT.sha256');
  const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const list = prov.parseSums(text);
  const keys = [...list.keys()];
  check('provenance prints the file, its line count and its sha256',
    r.stdout.trim() === `provenance: $S/dev/e/instrument/INSTRUMENT.sha256: ${keys.length} files, sha256 ${sha(Buffer.from(text))}`,
    r.stdout.trim());
  check('INSTRUMENT.sha256: every line in sha256sum form, LF-ended', text.endsWith('\n') && text.split('\n').length === keys.length + 1);
  check('INSTRUMENT.sha256: sorted in byte order', keys.every((k, i) => i === 0 || prov.byteOrder(keys[i - 1], k) < 0));
  check('INSTRUMENT.sha256: does not list itself', !list.has(prov.INSTRUMENT_LIST));
  check('INSTRUMENT.sha256: lists gwrun.rs when it is in the working tree',
    list.has(prov.GWRUN_RS) === existsSync(join(REPO, prov.GWRUN_RS)));
  check('INSTRUMENT.sha256: lists this test and its fixture record',
    list.has('engine/kernel/gw_infer1/test/e.mjs') && list.has('engine/kernel/gw_infer1/test/fixtures/e/record/final/g10b.sealed.json'));
  check('INSTRUMENT.sha256: holds every file under engine/kernel/gw_infer1/ but itself',
    eqJ(keys.filter((k) => k !== prov.GWRUN_RS), prov.instrumentFiles().filter((k) => k !== prov.GWRUN_RS)));
  const mine = ['provenance.mjs', 'gates/g0.mjs', 'gates/g11.mjs', 'lib/readcells.mjs', 'test/e.mjs']
    .map((f) => `engine/kernel/gw_infer1/${f}`);
  check("INSTRUMENT.sha256: package E's files at their sha256",
    mine.every((f) => list.get(f) === sha(readFileSync(join(REPO, f)))));
  check('provenance --instrument wrote no INSTRUMENT.sha256 into the repository',
    (existsSync(repoList) ? sha(readFileSync(repoList)) : null) === before);
  const cli = spawnSync(process.execPath, [join(ROOT, 'provenance.mjs'), '--instrument', '--out', '$S/dev/e/instrument-cli'],
    { encoding: 'utf8', cwd: REPO });
  check('provenance --instrument (command line) exits 0', cli.status === 0, cli.stdout + cli.stderr);
  check('the command line writes the same list', existsSync(join(DEV, 'instrument-cli', 'INSTRUMENT.sha256')) &&
    eqJ([...prov.parseSums(readFileSync(join(DEV, 'instrument-cli', 'INSTRUMENT.sha256'), 'utf8')).keys()], keys));
  const none = runMain('provenance.mjs', { out: '$S/dev/e/x', runDir: null });
  check('provenance with no mode exits 2', none.status === 2 && /exactly one of/.test(none.stdout), none.stdout);
  check('parseSums refuses a path listed twice', throws(() => prov.parseSums(`${'a'.repeat(64)}  x\n${'b'.repeat(64)}  x\n`), /twice/));
  check('parseSums refuses a line out of form', throws(() => prov.parseSums(`${'a'.repeat(63)}  x\n`), /sha256sum form/));
}

// ---------------------------------------------------------------------------------------------------------------
// provenance.mjs --cores (README 3.8, 3.1) on a stand-in data directory this test writes: the digests are of the
// names, not of cores; no core is read.
// ---------------------------------------------------------------------------------------------------------------
{
  const data = join(DEV, 'data');
  mkdirSync(data, { recursive: true });
  const namesList = prov.coreListNames();
  const text = namesList.map((n) => `${sha(Buffer.from(n))}  ${n}\n`).join('');
  writeFileSync(join(data, 'cores.sha256'), text);
  writeFileSync(join(data, 'cores.counts.json'), JSON.stringify({ ZEROS: { set_pos_zero: 3, set_neg_zero: 4 } }));
  check('the core list holds 27 cores, 7 sequences and 2 reset files', namesList.length === 36 &&
    namesList.filter((n) => n.endsWith('.core')).length === 27 && namesList.filter((n) => n.endsWith('.reset')).length === 2);
  const r = runMain('provenance.mjs', { cores: true, data: '$S/dev/e/data', out: '$S/dev/e/lists', runDir: null });
  check('provenance --cores exits 0', r.status === 0, r.stdout + r.stderr);
  const lists = join(DEV, 'lists');
  check('cores.sha256 copied byte for byte', existsSync(join(lists, 'cores.sha256')) &&
    readFileSync(join(lists, 'cores.sha256')).equals(readFileSync(join(data, 'cores.sha256'))));
  const tsv = existsSync(join(lists, 'cores.tsv')) ? readFileSync(join(lists, 'cores.tsv'), 'utf8').trimEnd().split('\n') : [];
  check('cores.tsv: a head and 27 rows', tsv.length === 28 &&
    tsv[0] === 'name\tsheet\tfamily\tq\tatoms\tfloats\tbytes\tsha256\tset_pos_zero\tset_neg_zero', tsv[0]);
  const z = tsv.find((l) => l.startsWith('ZEROS\t'))?.split('\t') ?? [];
  check("cores.tsv: ZEROS's row carries the two counts", z[8] === '3' && z[9] === '4', z.join(' '));
  const s16 = tsv.find((l) => l.startsWith('S16\t'))?.split('\t') ?? [];
  const c16 = names.core('S16');
  check("cores.tsv: S16's row from section 2.1 and its listed sha256", s16[6] === String(c16.bytes) &&
    s16[7] === sha(Buffer.from('S16.core')) && s16[8] === '-', s16.join(' '));
  // A malformed list: one name dropped. Nothing is written.
  const bad = join(DEV, 'data-bad');
  mkdirSync(bad, { recursive: true });
  writeFileSync(join(bad, 'cores.sha256'), text.split('\n').slice(1).join('\n'));
  writeFileSync(join(bad, 'cores.counts.json'), JSON.stringify({ ZEROS: { set_pos_zero: 3, set_neg_zero: 4 } }));
  const rb = runMain('provenance.mjs', { cores: true, data: '$S/dev/e/data-bad', out: '$S/dev/e/lists-bad', runDir: null });
  check('provenance --cores refuses a list missing a name (exit 2) and writes nothing',
    rb.status === 2 && /missing/.test(rb.stdout) && !existsSync(join(DEV, 'lists-bad')), rb.stdout);
  writeFileSync(join(bad, 'cores.sha256'), [...text.trimEnd().split('\n')].reverse().join('\n') + '\n');
  const ro = runMain('provenance.mjs', { cores: true, data: '$S/dev/e/data-bad', out: '$S/dev/e/lists-bad', runDir: null });
  check('provenance --cores refuses a list out of byte order (exit 2)', ro.status === 2 && /byte order/.test(ro.stdout), ro.stdout);
}

// ---------------------------------------------------------------------------------------------------------------
// provenance.mjs --build (README 3.8): the rows of the files present, the size table on hand rows, the tools.
// ---------------------------------------------------------------------------------------------------------------
{
  const present = names.ENGINE_KEYS.filter((k) => prov.kindOf(k.key) != null && existsSync(prov.keyPath(k.file)));
  const { rows, missing, differs } = prov.buildRows({ keys: present });
  check('build rows: every present file has a row, none missing', rows.length === present.length && missing.length === 0);
  const gw = rows.find((r) => r.key === 'gw.wasm');
  check('build rows: gw.wasm is staked and equal', gw?.note === 'staked' && gw?.kind === 'engine', JSON.stringify(gw));
  const staked = present.filter((k) => k.sha256 != null).map((k) => k.key);
  check('build rows: every present staked file equals its digest', differs.length === 0 &&
    rows.filter((r) => staked.includes(r.key)).every((r) => r.note === 'staked'), differs.join(','));
  const stand = join(DEV, 'standin.bin');
  writeFileSync(stand, 'not the staked file\n');
  const wrong = prov.buildRows({ keys: [{ key: 'gw.wasm', file: '$S/dev/e/standin.bin', sha256: gw?.sha256 ?? 'x', bytes: null }] });
  check('build rows: a file other than the staked one reads DIFFERS', wrong.rows[0]?.note === 'DIFFERS FROM THE STAKED SHA256' &&
    eqJ(wrong.differs, ['gw.wasm']));
  const blind = prov.buildRows({ keys: [{ key: 'blind/eval.mjs', file: '$S/dev/e/absent/eval.mjs', sha256: null, bytes: null }] });
  check("build rows: an absent blind file has a '-' row naming SCRIPTS.sha256", blind.missing.length === 0 &&
    blind.rows[0]?.sha256 === '-' && /SCRIPTS\.sha256/.test(blind.rows[0]?.note ?? ''));
  const lost = prov.buildRows({ keys: [{ key: 'rt/rten.js', file: '$S/dev/e/absent/rten.js', sha256: null, bytes: null }] });
  check('build rows: an absent engine file is missing', eqJ(lost.missing, ['rt/rten.js']) && lost.rows.length === 0);
  check('build: kinds of the keys', prov.kindOf('graph/S16.batch') === 'graph' && prov.kindOf('dense/S16Z') === 'dense' &&
    prov.kindOf('trace') === 'binary' && prov.kindOf('rt/rten.js') === 'glue' && prov.kindOf('core/S16') === null);

  // Sizes on hand rows: every non-core file of every arm at a made-up byte count of 1000 a glue, 10 a weights file.
  const hand = [];
  for (const a of Object.values(prov.SIZE_ARMS)) {
    hand.push({ key: a.engine, bytes: 100000 });
    for (const g of a.glue) hand.push({ key: g, bytes: 1000 });
  }
  for (const c of names.GRAPH_CORES) for (const g of ['batch', 'past']) hand.push({ key: `graph/${c}.${g}`, bytes: 10 });
  for (const c of names.DENSE_CORES) hand.push({ key: `dense/${c}`, bytes: 10 });
  const sizes = prov.sizesRows(hand);
  const ids = new Set();
  for (const c of names.CELLS) for (const s of [c.a, c.b]) if (s) ids.add(`${s.arm}|${s.core}|${s.regime}`);
  check('sizes: one row per arm, core and regime of the cells', sizes.length === ids.size, `${sizes.length} ${ids.size}`);
  const ortStep = sizes.find((r) => r.arm === 'ORT' && r.core === 'S16' && r.regime === 'step');
  check('sizes: ORT step reads the with-past graph and both glue files', ortStep?.glue_bytes === 2000 &&
    ortStep?.weights_bytes === 10 && ortStep?.sum === 102010, JSON.stringify(ortStep));
  const ks = sizes.find((r) => r.arm === 'K-S' && r.core === 'S16');
  check("sizes: K-S counts the core's bytes from section 2.1", ks?.weights_bytes === names.core('S16').bytes && ks?.glue_bytes === 0);
  check('sizes: a file with no row throws', throws(() => prov.sizesRows(hand.filter((r) => r.key !== 'rt/rten.js')), /rt\/rten\.js/));

  // The tools, with Chromium's version from one Playwright launch (the one browser of this test).
  const tools = await prov.toolsRows();
  const t = Object.fromEntries(tools.map((r) => [r.tool, r.version]));
  check('tools: one row per tool of README 3.8', tools.length === prov.TOOLS.length);
  check('tools: node is this process', t.node === process.version, t.node);
  check('tools: wasm-tools 1.263.0', /^wasm-tools 1\.263\.0 /.test(t['wasm-tools']), t['wasm-tools']);
  check('tools: rustc 1.95.0', /^rustc 1\.95\.0 /.test(t.rustc), t.rustc);
  check("tools: Chromium's version read from the browser", /^\d+\.\d+\.\d+\.\d+$/.test(t.chromium), t.chromium);
  seen('provenance.mjs', 'chromium version', '-', t.chromium, 'test/e.mjs standard output');

  // The whole --build: nothing is written while a file of README 2.4 is missing; a whole build writes three lists.
  const b = runMain('provenance.mjs', { build: true, out: '$S/dev/e/build', runDir: null });
  const wrote = existsSync(join(DEV, 'build')) ? readdirSync(join(DEV, 'build')).sort() : [];
  check('provenance --build: exit 2 with nothing written, or the three lists',
    (b.status === 2 && wrote.length === 0 && /not whole/.test(b.stdout)) ||
    ((b.status === 0 || b.status === 1) && eqJ(wrote, ['build.tsv', 'sizes.tsv', 'tools.tsv'])), `${b.status} ${b.stdout}`);
}

// ---------------------------------------------------------------------------------------------------------------
// gates/g0.mjs (README 9.2) against scratch commits built from loose objects (README 12, row E: the one exception to
// the rule on git state). No ref is made or moved; the commits are reachable from nothing.
// ---------------------------------------------------------------------------------------------------------------
const NEUTRAL = { ...process.env, GIT_AUTHOR_NAME: 'gw-infer1-test', GIT_AUTHOR_EMAIL: 'test@invalid',
  GIT_COMMITTER_NAME: 'gw-infer1-test', GIT_COMMITTER_EMAIL: 'test@invalid',
  GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z', GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z' };

// scratchCommit({dir, omit}) -> {commit, text} | null. provenance --instrument into `dir`; every listed file's bytes,
// held to its line, written as a loose blob; the nested trees by mktree; one commit-tree with no parent. `omit` leaves
// a file out of the tree (its line stays in INSTRUMENT.sha256). Null when a file changed between the list and its blob
// (another package's author editing; the caller tries again).
function scratchCommit({ dir, omit = null }) {
  const r = runMain('provenance.mjs', { instrument: true, out: dir, runDir: null });
  if (r.status !== 0) throw new Error(`provenance --instrument: ${r.stdout}`);
  const text = readFileSync(join(paths.record(dir), 'INSTRUMENT.sha256'));
  const list = prov.parseSums(text.toString('utf8'));
  const tree = new Map();
  const put = (path, entry) => {
    const parts = path.split('/');
    let node = tree;
    for (const p of parts.slice(0, -1)) {
      if (!node.has(p)) node.set(p, new Map());
      node = node.get(p);
    }
    node.set(parts.at(-1), entry);
  };
  for (const [path, h] of list) {
    if (path === omit) continue;
    const abs = join(REPO, path);
    const bytes = readFileSync(abs);
    if (sha(bytes) !== h) return null;
    const id = git(['hash-object', '-w', '--stdin'], bytes).trim();
    put(path, { mode: statSync(abs).mode & 0o111 ? '100755' : '100644', id });
  }
  put(prov.INSTRUMENT_LIST, { mode: '100644', id: git(['hash-object', '-w', '--stdin'], text).trim() });
  const mk = (node) => {
    const lines = [...node].map(([name, v]) => (v instanceof Map ? `040000 tree ${mk(v)}\t${name}` : `${v.mode} blob ${v.id}\t${name}`));
    return git(['mktree'], Buffer.from(lines.join('\n') + '\n')).trim();
  };
  const treeId = mk(tree);
  const commit = git(['commit-tree', '--no-gpg-sign', treeId, '-m', 'gw-infer1 development test: scratch commit'],
    Buffer.alloc(0), NEUTRAL).trim();
  return { commit, text };
}

{
  const refsBefore = git(['for-each-ref', '--format=%(refname) %(objectname)']);
  const P0_STAND = 'engine/kernel/gw_infer1/gates/g0.mjs';
  let green = null;
  for (let k = 1; k <= 3 && green == null; k++) {
    const sc = scratchCommit({ dir: `$S/dev/e/g0/list${k}` });
    if (sc == null) continue;
    const rec = `$S/dev/e/g0/green${k}`;
    const r = runMain('gates/g0.mjs', { session: 1, out: rec, runDir: join(DEV, 'g0', `run${k}`), commit: sc.commit,
      plantFile: P0_STAND });
    if (r.status === 0) green = { ...sc, rec, r, k };
    else if (k === 3) check('G0 green on the true tree (three tries)', false, r.stdout);
  }
  check('G0 green on a scratch commit of the true tree', green != null);
  if (green) {
    const json = readJson(paths.gateFile(green.rec, 'G0'));
    const out = readFileSync(paths.gateFile(green.rec, 'G0').replace(/\.json$/, '.out'), 'utf8').split('\n');
    check('G0: the JSON names the commit and the sha256 of its INSTRUMENT.sha256', json.green === true &&
      json.commit === green.commit && json.tree_sha256 === sha(green.text));
    check('G0: one row a file, with the list row and the INSTRUMENT.sha256 row', json.rows.length ===
      prov.parseSums(green.text.toString('utf8')).size + 2 && json.rows[0].id === 'INSTRUMENT.sha256' && json.rows.at(-1).id === 'file list');
    const p0 = json.plants.find((p) => p.plant === 'P0');
    check('G0: P0 convicted, its sector printed before the first row', p0?.convicted === true && p0?.sector?.count === 1 &&
      out[0] === 'G0 plant P0 sector: 1 byte appended to g0.mjs: 1', out[0]);
    check("G0: P0's red row is the planted file", p0?.rows.some((x) => x.id === P0_STAND && x.ok === false));
    check('G0: the plant copy and its plant.json under the run directory',
      existsSync(join(DEV, 'g0', `run${green.k}`, 'plants', 'P0', 'g0.mjs')) &&
      existsSync(join(DEV, 'g0', `run${green.k}`, 'plants', 'P0', 'plant.json')));
    check('G0: last line GREEN', out.includes('G0: GREEN'));
    seen('gates/g0.mjs', 'plant P0 sector', '-', p0?.sector?.count, rel(paths.gateFile(green.rec, 'G0').replace(/\.json$/, '.out')));

    // A file of the instrument substituted by a copy with one byte appended: its row is red.
    const sub = join(DEV, 'g0', 'sub', 'readcells.mjs');
    mkdirSync(dirname(sub), { recursive: true });
    writeFileSync(sub, Buffer.concat([readFileSync(join(ROOT, 'lib', 'readcells.mjs')), Buffer.from('\n')]));
    const rs = runMain('gates/g0.mjs', { session: 1, out: '$S/dev/e/g0/sub-rec', runDir: join(DEV, 'g0', 'sub-run'),
      commit: green.commit, plantFile: P0_STAND, substitute: ['engine/kernel/gw_infer1/lib/readcells.mjs=$S/dev/e/g0/sub/readcells.mjs'] });
    const js = readJson(paths.gateFile('$S/dev/e/g0/sub-rec', 'G0'));
    check('G0 red with a file substituted (exit 1)', rs.status === 1 &&
      js.rows.some((x) => x.id === 'engine/kernel/gw_infer1/lib/readcells.mjs' && !x.ok), rs.stdout.split('\n').slice(-3).join(' | '));

    // The guard (README 12): the scratch commit is no ancestor of forward/gw-infer1, so naming it opens nothing. The
    // variable is set in a child process only, for this check, and the committed-record path is never written.
    const g0Rec = join(REPO, 'conformance/omega/gw_infer1_runs/s1/gates/g0.json');
    const g0Before = existsSync(g0Rec);
    const env = { ...process.env, GW_INFER1_INSTRUMENT_COMMIT: green.commit };
    const gc = child(`import * as guard from ${JSON.stringify(urlOf('lib/guard.mjs'))};
      const a = guard.state(); const b = guard.state({ session: 1 });
      let refused = null; try { guard.assertAllowed({ engines: ['ORT'], session: 1 }); } catch (e) { refused = e.message; }
      console.log(JSON.stringify({ a, b, refused, timed: guard.timedRecord() }));`, env);
    let gs = null;
    try { gs = JSON.parse(gc.stdout.trim()); } catch { gs = null; }
    check('guard: a scratch commit named by GW_INFER1_INSTRUMENT_COMMIT leaves it closed',
      gs?.a?.open === false && gs?.b?.open === false && gs?.a?.reason === 'the commit is not an ancestor of forward/gw-infer1',
      gc.stdout + gc.stderr);
    check('guard: a tolerance arm refused under the scratch commit', /tolerance arm is not started/.test(gs?.refused ?? ''), gs?.refused);
    check('guard: no time recorded under the scratch commit', gs?.timed === false);
    const anc = spawnSync('git', ['merge-base', '--is-ancestor', green.commit, 'refs/heads/forward/gw-infer1'], { cwd: REPO });
    check('guard: the scratch commit lists every instrument file, and git shows it no ancestor of the branch',
      anc.status === 1 && eqJ([...prov.parseSums(green.text.toString('utf8')).keys()], prov.instrumentFiles()));
    check('the committed record holds no g0.json written by this test', existsSync(g0Rec) === g0Before && !g0Before);
  }

  // A commit whose tree lacks one listed file: that file's row and the list row are red.
  let miss = null;
  for (let k = 1; k <= 3 && miss == null; k++) miss = scratchCommit({ dir: `$S/dev/e/g0/miss${k}`, omit: 'engine/kernel/gw_infer1/lib/readcells.mjs' });
  if (miss) {
    const rm = runMain('gates/g0.mjs', { session: 1, out: '$S/dev/e/g0/miss-rec', runDir: join(DEV, 'g0', 'miss-run'),
      commit: miss.commit, plantFile: P0_STAND });
    const jm = readJson(paths.gateFile('$S/dev/e/g0/miss-rec', 'G0'));
    check('G0 red on a commit missing a file (exit 1)', rm.status === 1 &&
      jm.rows.some((x) => x.id === 'engine/kernel/gw_infer1/lib/readcells.mjs' && !x.ok) &&
      jm.rows.some((x) => x.id === 'file list' && !x.ok));
  } else check('G0: a commit missing a file was built', false);

  const rn = runMain('gates/g0.mjs', { session: 1, out: '$S/dev/e/g0/none-rec', runDir: join(DEV, 'g0', 'none-run'),
    commit: '0'.repeat(40), plantFile: P0_STAND });
  check('G0 error (exit 2) on an id that is no commit', rn.status === 2 && /is not a commit here/.test(rn.stdout), rn.stdout);
  const envNo = { ...process.env };
  delete envNo.GW_INFER1_INSTRUMENT_COMMIT;
  const cli = spawnSync(process.execPath, [join(ROOT, 'gates', 'g0.mjs'), '--session', '1', '--out', '$S/dev/e/g0/cli-rec'],
    { encoding: 'utf8', cwd: REPO, env: envNo });
  check('G0 command line with no instrument commit: exit 2', cli.status === 2 && /GW_INFER1_INSTRUMENT_COMMIT is unset/.test(cli.stdout),
    cli.stdout);
  check('G0 tests made and moved no ref', git(['for-each-ref', '--format=%(refname) %(objectname)']) === refsBefore);
}


// ---------------------------------------------------------------------------------------------------------------
// gates/g11.mjs (README 9.3) on this machine, with plant P11. regime.json is a stand-in this test writes in $R.
// ---------------------------------------------------------------------------------------------------------------
{
  const WANT_CHROMIUM = '158.0.8127.88';
  const rec = (name) => `$S/dev/e/g11/${name}`;
  const regime = (name, chromium) => {
    mkdirSync(paths.record(rec(name)), { recursive: true });
    if (chromium != null) writeFileSync(join(paths.record(rec(name)), 'regime.json'), JSON.stringify({ chromium }) + '\n');
  };
  const run = (name, opts) => runMain('gates/g11.mjs', { session: 1, out: rec(name), runDir: join(DEV, 'g11', `${name}-run`), ...opts });
  const jsonOf = (name, part, when) => readJson(paths.gateFile(rec(name), 'G11', part, when));

  regime('green', WANT_CHROMIUM);
  const r = run('green', { part: 'pre', when: 'before' });
  check('G11 pre before: green on this machine (exit 0)', r.status === 0, r.stdout);
  const j = jsonOf('green', 'pre', 'before');
  const outFile = paths.gateFile(rec('green'), 'G11', 'pre', 'before').replace(/\.json$/, '.out');
  const lines = readFileSync(outFile, 'utf8').split('\n').filter((l) => l !== '');
  const p11 = j.plants.find((p) => p.plant === 'P11');
  check('G11: P11 convicted with one import added, its sector the first line', p11?.convicted === true &&
    p11?.sector?.count === 1 && lines[0] === 'G11 plant P11 sector: the import section: 1 import added: 1', lines[0]);
  check("G11: P11's red row is gw.wasm's imports", p11?.rows.some((x) => x.id === 'gw.wasm imports' && !x.ok));
  check('G11: rows for both modules and the four versions', ['gw.wasm imports', 'gw.wasm memory', 'gw.wasm memory.grow',
    'kernel.wasm imports', 'kernel.wasm memory', 'kernel.wasm memory.grow'].every((id) => j.rows.some((x) => x.id === id && x.ok)) &&
    j.rows.filter((x) => /^(wasm-tools|rustc|node|chromium)/.test(x.id)).length === 4, JSON.stringify(j.rows.map((x) => x.id)));
  check("G11: the modules' digests in the JSON", j.modules?.['gw.wasm']?.sha256 === sha(readFileSync(join(REPO, 'engine/kernel/gw.wasm'))));
  check('G11: the plant copy under the run directory', existsSync(join(DEV, 'g11', 'green-run', 'plants', 'P11', 'gw.wasm')));
  seen('gates/g11.mjs', 'plant P11 sector', '-', p11?.sector?.count, rel(outFile));
  for (const x of j.rows) seen('gates/g11.mjs', x.id, '-', x.what, rel(outFile));
  for (const n of j.notes ?? []) seen('gates/g11.mjs', 'beside', '-', n, rel(outFile));

  regime('no-regime', null);
  const rn = run('no-regime', { part: 'pre', when: 'before' });
  check('G11 red with no regime.json (exit 1)', rn.status === 1 &&
    jsonOf('no-regime', 'pre', 'before').rows.some((x) => /^chromium/.test(x.id) && !x.ok));
  regime('other', '157.0.0.0');
  const ro = run('other', { part: 'pre', when: 'before' });
  check('G11 red on another Chromium (exit 1)', ro.status === 1 &&
    jsonOf('other', 'pre', 'before').rows.some((x) => /^chromium/.test(x.id) && !x.ok));
  regime('after', WANT_CHROMIUM);
  const ra = run('after', { part: 'E', when: 'after' });
  const ja = jsonOf('after', 'E', 'after');
  check('G11 E after: green, no plant run outside pre', ra.status === 0 && ja.plants.length === 0, ra.stdout);
  regime('planted', WANT_CHROMIUM);
  const rp = run('planted', { part: 'E', when: 'after', module: join(DEV, 'g11', 'green-run', 'plants', 'P11', 'gw.wasm') });
  check("G11 red on P11's module given as gw.wasm (exit 1)", rp.status === 1 &&
    jsonOf('planted', 'E', 'after').rows.some((x) => x.id === 'gw.wasm imports' && !x.ok));
  const rw = run('green', { part: 'pre', when: 'during' });
  check('G11 refuses a --when other than before or after (exit 2)', rw.status === 2);
}

// ---------------------------------------------------------------------------------------------------------------
// lib/readcells.mjs (README 2.7, 10.3) on the hand-written record test/fixtures/e/record, copied to $S/dev/e/record
// with a `sealed` link in each session and in final/ that points nowhere: any opening of it throws.
// ---------------------------------------------------------------------------------------------------------------
{
  const recDir = join(DEV, 'record');
  cpSync(FIXTURE, recDir, { recursive: true });
  for (const d of ['s1', 's2', 's3', 'final']) symlinkSync(join(DEV, 'nowhere'), join(recDir, d, 'sealed'));
  const R = '$S/dev/e/record';
  const by = (res) => Object.fromEntries(res.cells.map((c) => [c.cell, c]));
  const reasonOf = (res, cell) => by(res)[cell]?.reason ?? null;

  const r5 = readCells({ record: R, rule: 5 });
  check('rule 5: ORT/score/S16 and S32 read', eqJ(r5.read, ['ORT/score/S16', 'ORT/score/S32']), r5.read.join(','));
  check('reason "G8 red" (ORT/score/S64, batch graph red in session 2)', reasonOf(r5, 'ORT/score/S64') === 'G8 red');
  check('reason "did not load the graph" (ORT/score/S32P)', reasonOf(r5, 'ORT/score/S32P') === 'did not load the graph');
  check('reason "a pass\'s digest" (ORT/score/COLD, session 3)', reasonOf(r5, 'ORT/score/COLD') === "a pass's digest");
  check('reason "no passes" (ORT/score/V6Q32, none in session 2)', reasonOf(r5, 'ORT/score/V6Q32') === 'no passes');
  check('reason "stopped by the hour bound" (every ORT/step cell)', names.CELLS.filter((c) => c.group === 'ORT/step')
    .every((c) => reasonOf(r5, c.name) === 'stopped by the hour bound'));
  check('rule 5: the attempt read is the complete one (session 2 attempt 2)',
    eqJ(by(r5)['ORT/score/S16'].sessions, [{ session: 1, part: 'C1', attempt: 1 }, { session: 2, part: 'C1', attempt: 2 },
      { session: 3, part: 'C1', attempt: 1 }]));
  check('rule 5: a warm-up line with a false digest decides nothing (ORT/score/S16 read)', by(r5)['ORT/score/S16'].read === true);
  check("rule 5: a void-load attempt's lines are not read (session 2 attempt 1 holds a false digest of S16)",
    by(r5)['ORT/score/S16'].read === true);
  check('rule 5: readCount 2, unread listed with reasons', r5.readCount === 2 && r5.unread.length === 10 &&
    r5.unread.every((u) => typeof u.reason === 'string'));

  const r6 = readCells({ record: R, rule: 6 });
  check('reason "voided twice by load" (every RT/score cell)', names.CELLS.filter((c) => c.group === 'RT/score')
    .every((c) => reasonOf(r6, c.name) === 'voided twice by load'));
  check('reason "its part did not complete" (RT/step: red-dependency in session 2)', names.CELLS.filter((c) => c.group === 'RT/step')
    .every((c) => reasonOf(r6, c.name) === 'its part did not complete'));
  check('rule 6: readCount 0', r6.readCount === 0 && r6.read.length === 0 && r6.sealedGroups.length === 0);

  const r4 = readCells({ record: R, rule: 4 });
  check('rule 4: KS/S16Z "G8 red", KS/S32Z "did not load the graph"', reasonOf(r4, 'KS/S16Z') === 'G8 red' &&
    reasonOf(r4, 'KS/S32Z') === 'did not load the graph');
  check('rule 4: the two open sealed cells read null, never true or false', by(r4)['KS/S64Z'].read === null &&
    by(r4)['KS/S32PZ'].read === null && !('reason' in by(r4)['KS/S64Z']));
  check("rule 4: group KS's two counts from final/g10b.sealed.json", eqJ(r4.sealedGroups, [{ group: 'KS', open: 2, void: 1 }]));
  check('rule 4: readCount 1 (open 2 less void 1)', r4.readCount === 1);
  const r4o = readCells({ record: R, rule: 4, withSealedCounts: false });
  check('rule 4 with withSealedCounts false: open 2, void null, readCount 0',
    eqJ(r4o.sealedGroups, [{ group: 'KS', open: 2, void: null }]) && r4o.readCount === 0);

  const r7 = readCells({ record: R, rule: 7 });
  check('rule 7: COLDSTART/ORT "G8 red" (S32Z batch red in session 3)', reasonOf(r7, 'COLDSTART/ORT') === 'G8 red');
  check('rule 7: COLDSTART/RT "a pass\'s digest"', reasonOf(r7, 'COLDSTART/RT') === "a pass's digest");
  check('rule 7: COLDSTART/KS and COLDSTART/RW read null', by(r7)['COLDSTART/KS'].read === null && by(r7)['COLDSTART/RW'].read === null);
  check("rule 7: group COLD's two counts, open 2 and void 2", eqJ(r7.sealedGroups, [{ group: 'COLD', open: 2, void: 2 }]));
  check('rule 7: readCount 0 ("no cell read")', r7.readCount === 0 && r7.read.length === 0);

  const r3 = readCells({ record: R, rule: 3 });
  check('rule 3: TRACE/Node "its part did not complete" (no part A), TRACE/Chromium "no passes"', names.CELLS
    .filter((c) => c.rule === 3).every((c) => reasonOf(r3, c.name) === (c.group === 'TRACE/Node' ? 'its part did not complete' : 'no passes')) &&
    r3.readCount === 0);
  const r8 = readCells({ record: R, rule: 8 });
  check('rule 8: six cells, readCount 0', r8.cells.length === 6 && r8.readCount === 0);
  check('every reason of README 10.3 met in the fixture', ['G8 red', "a pass's digest", 'voided twice by load',
    'stopped by the hour bound', 'did not load the graph'].every((x) => [r3, r4, r5, r6, r7, r8].some((res) => res.unread.some((u) => u.reason === x))));

  check('readCells refuses a rule outside 3 to 8', throws(() => readCells({ record: R, rule: 9 }), /not a speed rule/) &&
    throws(() => readCells({ record: R, rule: 'G10' }), /not a speed rule/));
  const g10b = join(recDir, 'final', 'g10b.sealed.json');
  const keep = readFileSync(g10b);
  writeFileSync(g10b, JSON.stringify([{ group: 'KS', open: 3, void: 1 }, { group: 'COLD', open: 2, void: 2 }]));
  check("readCells throws when G10b's open count differs from the record's", throws(() => readCells({ record: R, rule: 4 }), /open count 3/));
  writeFileSync(g10b, JSON.stringify([{ group: 'KS', open: 2, void: 3 }, { group: 'COLD', open: 2, void: 2 }]));
  check('readCells throws on a void count past the open count', throws(() => readCells({ record: R, rule: 4 }), /outside 0 to 2/));
  rmSync(g10b);
  check('readCells throws with no final/g10b.sealed.json for a sealed rule', throws(() => readCells({ record: R, rule: 7 }), /absent/));
  check('readCells reads a rule with no sealed group with no g10b file', readCells({ record: R, rule: 5 }).readCount === 2);
  check('readCells withSealedCounts false needs no g10b file', readCells({ record: R, rule: 7, withSealedCounts: false }).readCount === 0);
  writeFileSync(g10b, keep);

  check('voidOf: a pair whose arm has no pass is void (no passes)', voidOf([
    { cell: 'x', pair: 'real', arm: 'A', warmup: false, digest_ok: true }]) === 'NO_PASSES');
  check('voidOf: a pair label outside the cell refused', throws(() => voidOf([{ cell: 'x', pair: 'plant:P2', arm: 'A', warmup: false }])));

  // Every path readCells opens, read in a child with node:fs's functions wrapped: all under the record, none in sealed.
  const probe = child(`import fs from 'node:fs'; import { syncBuiltinESMExports } from 'node:module';
    const seenPaths = [];
    for (const f of ['readFileSync', 'readdirSync', 'existsSync', 'statSync', 'openSync', 'lstatSync']) {
      const orig = fs[f]; fs[f] = (p, ...a) => { seenPaths.push(String(p)); return orig(p, ...a); };
    }
    syncBuiltinESMExports();
    const { readCells } = await import(${JSON.stringify(urlOf('lib/readcells.mjs'))});
    for (const rule of [3, 4, 5, 6, 7, 8]) readCells({ record: ${JSON.stringify(R)}, rule });
    console.log(JSON.stringify(seenPaths));`);
  let opened = [];
  try { opened = JSON.parse(probe.stdout.trim().split('\n').at(-1)); } catch { opened = null; }
  const recAbs = paths.record(R);
  const mineOpened = (opened ?? []).filter((p) => p.startsWith(recAbs));
  check('readCells opens files of the record (probe ran)', opened != null && mineOpened.length > 0, probe.stderr);
  check('readCells never opens sealed/ (no path through a sealed link)', opened != null &&
    mineOpened.every((p) => !p.slice(recAbs.length).split('/').includes('sealed')));
  check('readCells reads only s1/ to s3/ and final/ of the record', opened != null &&
    mineOpened.every((p) => p === recAbs || /^\/(s[123]|final)(\/|$)/.test(p.slice(recAbs.length))));
}

// ---------------------------------------------------------------------------------------------------------------
// The files' own text (R6, R10): no word of the hedge list, no absolute path, no tolerance arm started.
// ---------------------------------------------------------------------------------------------------------------
{
  const files = ['provenance.mjs', 'gates/g0.mjs', 'gates/g11.mjs', 'lib/readcells.mjs', 'test/e.mjs'];
  const fixtureFiles = [];
  const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else fixtureFiles.push(p); } };
  walk(join(HERE, 'fixtures', 'e'));
  const texts = [...files.map((f) => [f, readFileSync(join(ROOT, f), 'utf8')]), ...fixtureFiles.map((f) => [f, readFileSync(f, 'utf8')])];
  // The list is spelt in pieces so that this file does not hold its own words.
  const hedges = [['m', 'ay'], ['mi', 'ght'], ['sugg', 'ests'], ['app', 'ears'], ['t', 'oy'], ['not', ' yet'], ['still', ' to be'],
    ['indic', 'ative']].map((p) => new RegExp(`\\b${p.join('')}\\b`, 'i'));
  const hits = texts.flatMap(([f, t]) => hedges.filter((re) => re.test(t)).map((re) => `${f}: ${re.source}`));
  check('no hedge word in package E\'s files', hits.length === 0, hits.join('; '));
  const abs = texts.filter(([, t]) => /(\/home\/|\/tmp\/|\/root\/|\/Users\/)/.test(t)).map(([f]) => f);
  check('no absolute home or scratch path in package E\'s files', abs.length === 0, abs.join(', '));
  // An engine starts by instantiating a module, by a runtime's session or model, or by loading a runtime's package; a
  // runtime's name alone (provenance's tools.tsv reads onnxruntime-node's package.json for its version) starts nothing.
  const starts = [['Web', 'Assembly\\.instantiate'], ['Inference', 'Session'], ['create', 'Engine'], ['new ', 'Model'],
    ['(import|require)\\s*\\(?\\s*[\'"]onnx', 'runtime']].map((p) => new RegExp(p.join('')));
  const started = texts.filter(([f]) => !f.includes('fixtures'))
    .flatMap(([f, t]) => starts.filter((re) => re.test(t)).map((re) => `${f}: ${re.source}`));
  check('no engine started by package E\'s programs', started.length === 0, started.join('; '));
  const rc = readFileSync(join(ROOT, 'lib', 'readcells.mjs'), 'utf8');
  check("readcells' source names no sealed path", !/['"`/]sealed\b/.test(rc));
  check('no Python file under the instrument directory', prov.instrumentFiles().every((f) => !f.endsWith('.py')));
}

console.log(`e: ${nOk} ok, ${nFail} FAIL`);
process.exit(nFail === 0 ? 0 : 1);
