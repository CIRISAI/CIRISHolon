// The plants of tier LADDER (SPEC_LADDER.md section 9): each edit is made to a copy of src_ladder/, the
// module is rebuilt with build_ladder.sh, gate_ladder.mjs is run on it, and the plant's named gate must
// turn RED. The unplanted copy is built and run first and every gate must be GREEN (the control).
// Every edit is an exact-string replacement (whitespace-tolerant) that must match exactly once in its
// fragment, else the run stops with an error. P-L6 changes one byte of one pinned mark record in a
// copy of the pin file and runs the unplanted module against it.
// usage: node plants_ladder.mjs   (reads ./pins_ladder.json and ./build/ladder_l6c.txt)
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const work = join(here, 'build', 'plants_ladder');
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
const edit = (anchor, repl) => (s) => { const k = (s.match(ws(anchor)) || []).length; if (k !== 1) return k; return s.replace(ws(anchor), () => repl); };

const WALK = '20_walk.wat', MEET = '30_meet.wat', TOT = '40_totals.wat', MARKS = '50_marks.wat';
const plants = [
  ['P-L1', 'one multiply of the WALK read dropped (r_re is a r_re)', ['G-L1', 'G-L2'], [[WALK,
    edit('(f64.add (f64.mul (local.get $a) (local.get $rre)) (f64.mul (local.get $b) (local.get $lre)))',
         '(f64.mul (local.get $a) (local.get $rre))')]]],
  ['P-L2', 'the read applied where i mod period is cls + 1', ['G-L4'], [[WALK,
    edit('(if (i32.eq (i32.rem_s (local.get $i) (local.get $period)) (local.get $cls))',
         '(if (i32.eq (i32.rem_s (local.get $i) (local.get $period)) (i32.add (local.get $cls) (i32.const 1)))')]]],
  ['P-L3', 'a hop of 2 in place of 3', ['G-L4'], [[WALK,
    edit('(local.set $hop (i32.load offset=24 (global.get $HEADL)))',
         '(local.set $hop (select (i32.const 2) (i32.load offset=24 (global.get $HEADL)) (i32.eq (i32.load offset=24 (global.get $HEADL)) (i32.const 3))))')]]],
  ['P-L4', 'the sign of s2 flipped in the C[2] line of the MEET read', ['G-L6'], [[MEET,
    edit(`(f64.store offset=64 (global.get $PAIR)
        (f64.sub (f64.mul (local.get $c2) (local.get $v)) (f64.mul (local.get $s2) (local.get $u))))`,
         `(f64.store offset=64 (global.get $PAIR)
        (f64.add (f64.mul (local.get $c2) (local.get $v)) (f64.mul (local.get $s2) (local.get $u))))`)]]],
  ['P-L5', 'ld_share summed over every cell of the form in place of the read class', ['G-L5'], [[TOT,
    edit('(if (i32.eq (i32.rem_s (local.get $i) (i32.const 3)) (local.get $cls))', '(if (i32.const 1)')]]],
  ['P-L6', 'one byte of one pinned mark record changed', ['G-L1'], 'pins'],
  ['P-L7', 's2 negated in every line of the MEET read', ['G-L6b'], [[MEET,
    edit('(local.set $s2 (f64.load offset=88 (global.get $HEADL)))', '(local.set $s2 (f64.neg (f64.load offset=88 (global.get $HEADL))))')]]],
  ['P-L8', 'FLASH and turned taken from the new r', ['G-L5'], [[WALK,
    edit('(local.set $x0 (f64.mul (local.get $b) (local.get $rre)))', '(local.set $x0 (f64.mul (local.get $b) (f64.load offset=0 (local.get $p))))')],
    [WALK, edit('(local.set $x1 (f64.mul (local.get $b) (local.get $rim)))', '(local.set $x1 (f64.mul (local.get $b) (f64.load offset=8 (local.get $p))))')],
    [WALK, edit('(local.set $x2 (f64.mul (local.get $b) (local.get $lre)))', '(local.set $x2 (f64.mul (local.get $b) (f64.load offset=16 (local.get $p))))')],
    [WALK, edit('(local.set $x3 (f64.mul (local.get $b) (local.get $lim)))', '(local.set $x3 (f64.mul (local.get $b) (f64.load offset=24 (local.get $p))))')]]],
  ['P-L9', 'the comb drawn where i mod 3 is 0 whatever cls is', ['G-L7'], [[MARKS,
    edit('(if (i32.eq (i32.rem_s (local.get $i) (i32.const 3)) (local.get $cls))', '(if (i32.eq (i32.rem_s (local.get $i) (i32.const 3)) (i32.const 0))')]]],
  ['P-L10', "the pump applied after the fresh partner's numbers are set", ['G-L6e'], [[MEET,
    edit(`(call $ld_meet_pump)
      (call $ld_meet_fresh)`, `(call $ld_meet_fresh)
      (call $ld_meet_pump)`)]]],
];

const build = (dir, out) => {
  const r = spawnSync('bash', [join(here, 'build_ladder.sh'), dir, out], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`build failed: ${r.stderr}`);
};
const gate = (wasm, pins) => {
  const a = [join(here, 'gate_ladder.mjs'), wasm];
  if (pins) a.push('--pins', pins);
  const r = spawnSync(process.execPath, a, { encoding: 'utf8', maxBuffer: 1 << 26 });
  const lines = {};
  for (const l of r.stdout.split('\n')) { const m = l.match(/^(G-L\w+) [^:]*: (GREEN|RED)\s+(.*)$/); if (m) lines[m[1]] = { v: m[2], n: m[3] }; }
  return { status: r.status, lines, out: r.stdout };
};

fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });
const src = join(here, 'src_ladder');
const copySrc = (to) => { fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(src)) fs.copyFileSync(join(src, f), join(to, f)); };

// the control
const ctlDir = join(work, 'control'), ctlWasm = join(work, 'control.wasm');
copySrc(ctlDir); build(ctlDir, ctlWasm);
const ctl = gate(ctlWasm);
const ctlGreen = ctl.status === 0;
console.log(`control (unplanted): ${ctlGreen ? 'every gate GREEN' : 'NOT GREEN'}`);
if (!ctlGreen) { console.log(ctl.out); process.exit(1); }

let allCaught = true;
for (const [id, what, gates, edits] of plants) {
  let res;
  if (edits === 'pins') {
    // change one byte of one record in the first call whose marks are written out and hold three records or more
    const lines = fs.readFileSync(join(here, 'pins_ladder.json'), 'utf8').split('\n');
    let done = null;
    for (let li = 1; li < lines.length && !done; li++) {
      if (!lines[li]) continue;
      const o = JSON.parse(lines[li]);
      for (let ci = 0; ci < o.calls.length && !done; ci++) {
        const c = o.calls[ci];
        if (c.marks === '=' || !c.marks) continue;
        const b = Buffer.from(c.marks, 'base64');
        if (b.length < 3 * 52) continue;
        b[2 * 52 + 41] ^= 0x01;   // record 2, its green byte
        c.marks = b.toString('base64');
        // the next call may say "=" for marks; it then compares with this changed record too
        lines[li] = JSON.stringify(o);
        done = `script ${o.script} call ${ci}, record 2, byte 41`;
      }
    }
    const p = join(work, 'pins_P-L6.json');
    fs.writeFileSync(p, lines.join('\n'));
    res = gate(ctlWasm, p);
    res.where = done;
  } else {
    const dir = join(work, id), wasm = join(work, `${id}.wasm`);
    copySrc(dir);
    for (const [file, fn] of edits) {
      const s = fs.readFileSync(join(dir, file), 'utf8');
      const t = fn(s);
      if (typeof t === 'number') throw new Error(`${id}: anchor in ${file} matched ${t} times, not once`);
      fs.writeFileSync(join(dir, file), t);
    }
    build(dir, wasm);
    res = gate(wasm);
  }
  for (const g of gates) {
    const l = res.lines[g];
    const caught = l && l.v === 'RED';
    if (!caught) allCaught = false;
    console.log(`${id} (${what}) -> ${g}: ${caught ? 'RED, caught' : 'NOT CAUGHT'}  ${l ? l.n : '(no line)'}${res.where ? `  [planted at ${res.where}]` : ''}`);
  }
}
console.log(allCaught ? 'LADDER plants: every named gate turned RED' : 'LADDER plants: a plant was NOT caught');
process.exit(allCaught ? 0 : 1);
