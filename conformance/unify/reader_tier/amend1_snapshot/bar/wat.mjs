// wat.mjs: the flat text of `wasm-tools print`, cut into functions and straight-line segments,
// and an instrumented copy of it.
//
// The counted operation is one instruction line of the flat text inside a function body (one opcode
// of the binary), counted each time control passes over it in sequence: `block`, `loop` and `if` on
// entry; `br_if` and `if` whether taken or not; `else` on the then-arm's path (it jumps past the
// else-arm); `end` when control falls into it, not when a branch leaves the construct; `call` and
// `return` once. A function's closing `)` is not an instruction line and is not counted.
//
// A segment is a run of instruction lines that control enters only at its first line and leaves
// only after its last: it ends at loop, if, else, end, br, br_if, br_table, return or unreachable.
// Every line of a segment runs as often as its first line, so one counter added at its first line,
// by the segment's length, counts every line.

export const ENDERS = new Set(['loop', 'if', 'else', 'end', 'br', 'br_if', 'br_table', 'return', 'unreachable']);

export function parse(text) {
  const lines = text.split('\n');
  const funcs = [];
  let cur = null;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const m = l.match(/^  \(func (\$\S+ )?\(;(\d+);\)/);
    if (m) {
      cur = { name: m[1] ? m[1].trim() : `(;${m[2]};)`, idx: +m[2], header: i, body: [] };
      funcs.push(cur);
      continue;
    }
    if (!cur) continue;
    if (l === '  )') { cur.close = i; cur = null; continue; }
    const t = l.trim();
    if (t === '' || t.startsWith('(local')) continue;
    if (t.startsWith('(')) throw new Error(`unexpected line in a function body at ${i + 1}: ${t}`);
    cur.body.push({ line: i, text: t.replace(/\s*;;.*$/, ''), op: t.split(/\s+/)[0] });
  }
  for (const f of funcs) {
    if (f.close === undefined) throw new Error(`function ${f.name} has no closing line`);
    f.segs = [];
    let s = [];
    for (const ins of f.body) { s.push(ins); if (ENDERS.has(ins.op)) { f.segs.push(s); s = []; } }
    if (s.length) f.segs.push(s);
  }
  const byName = new Map(funcs.map((f) => [f.name, f]));
  const byIdx = new Map(funcs.map((f) => [f.idx, f]));
  const exportsMap = new Map();
  for (const l of lines) {
    const m = l.match(/^  \(export "([^"]+)" \(func (\d+)\)\)/);
    if (m) exportsMap.set(m[1], byIdx.get(+m[2]));
  }
  return { lines, funcs, byName, byIdx, exports: exportsMap };
}

// The opcode counts of a function's segments, in text order, each with its last line (for asserting
// which segment a formula names).
export function segTable(f) {
  return f.segs.map((s, k) => ({ k, n: s.length, first: s[0].text, last: s[s.length - 1].text }));
}

// An instrumented copy: global $__ic_<idx> (mut i64) per function, added to by each segment's length
// at the segment's first line; global $__lp<k> (mut i64) per loop of the module, added to by 1 at the
// first line of the loop's body. All exported. The original lines are kept as they are; the added
// lines are not counted.
export function instrument(mod) {
  const before = new Map(); // line index -> lines to insert before it
  const add = (i, ls) => { if (!before.has(i)) before.set(i, []); before.get(i).push(...ls); };
  const loops = [];
  for (const f of mod.funcs) {
    const g = `$__ic_${f.idx}`;
    for (const s of f.segs) add(s[0].line, [`global.get ${g}`, `i64.const ${s.length}`, 'i64.add', `global.set ${g}`]);
    for (let b = 0; b < f.body.length; b++) {
      const ins = f.body[b];
      if (ins.op !== 'loop') continue;
      const k = loops.length;
      loops.push({ k, func: f.name, idx: f.idx, label: ins.text.split(/\s+/)[1] ?? '', line: ins.line });
      const next = f.body[b + 1];
      if (!next) throw new Error('a loop with no body');
      add(next.line, [`global.get $__lp${k}`, 'i64.const 1', 'i64.add', `global.set $__lp${k}`]);
    }
  }
  const out = [];
  const last = mod.lines.length - 1 - [...mod.lines].reverse().findIndex((l) => l.trim() !== '');
  if (mod.lines[last].trim() !== ')') throw new Error('the module does not end with )');
  for (let i = 0; i < mod.lines.length; i++) {
    if (i === last) {
      for (const f of mod.funcs) out.push(`  (global $__ic_${f.idx} (export "__ic_${f.idx}") (mut i64) (i64.const 0))`);
      for (const l of loops) out.push(`  (global $__lp${l.k} (export "__lp${l.k}") (mut i64) (i64.const 0))`);
    }
    const pre = before.get(i);
    if (pre) {
      const ind = mod.lines[i].match(/^\s*/)[0];
      for (const p of pre) out.push(ind + p);
    }
    out.push(mod.lines[i]);
  }
  return { text: out.join('\n'), loops };
}
