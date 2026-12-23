// Scratch builder: assembles the relational SIMD family's modules the way
// engine/kernel/build_relational_simd.sh and the reader prototype's
// build_reader_simd.sh do (fragments concatenated inside one "(module", the
// family's memory line rewritten), with optional exact text edits, into this
// scratch directory only. Nothing in the repository is written.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

export const REPO = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel';
export const KDIR = join(REPO, 'engine/kernel');
export const FAM = join(KDIR, 'src_relational_simd');
export const PROTO = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/src_reader_simd';
export const OUTDIR = '/tmp/claude-0/s/139123152730/scratchpad/work/amend1/paths/build';
const WASM_TOOLS = '/tmp/claude-0/s/139123152730/scratchpad/bin/wasm-tools';
const MEMLINE = '(memory (export "memory") 48 48)';

export const sha256 = (b) => createHash('sha256').update(b).digest('hex');

// tier: 'relational' | 'contact' | 'walkers' | 'reader'
export function fragments(tier) {
  const f = [join(FAM, '00_memory_simd.wat'), join(FAM, '20_encounter_simd.wat'), join(FAM, '50_marks_simd.wat')];
  if (tier === 'contact' || tier === 'walkers') f.push(join(KDIR, 'src_contact_simd/contact.wat'));
  if (tier === 'walkers') f.push(join(KDIR, 'src_contact_simd/walkers.wat'));
  if (tier === 'reader') f.push(join(PROTO, '60_reader_simd.wat'), join(PROTO, '70_reader_marks_simd.wat'));
  return f;
}

function memReplacement(tier) {
  if (tier === 'relational') return '(memory (export "memory") 48 48)';
  if (tier === 'contact') return '(memory (export "memory") 160 160)';
  if (tier === 'walkers') return '(import "env" "memory" (memory 160 49152 shared)) (export "memory" (memory 0))';
  if (tier === 'reader') return '(memory (export "memory") 549 549)';
  throw new Error('tier ' + tier);
}
const FEATURES = {
  relational: '-relaxed-simd,-bulk-memory,-threads,-reference-types',
  contact: '-relaxed-simd,-bulk-memory,-threads,-reference-types',
  walkers: '-relaxed-simd,-bulk-memory,-reference-types',
  reader: '-relaxed-simd,-bulk-memory,-threads,-reference-types',
};

// edits: [{file: basename, from: exact text, to: text}]; each `from` must occur exactly once in its file.
export function build(tier, name, edits = []) {
  mkdirSync(OUTDIR, { recursive: true });
  const parts = ['(module\n'];
  const applied = [];
  for (const path of fragments(tier)) {
    let text = readFileSync(path, 'utf8');
    for (const e of edits.filter((e) => path.endsWith('/' + e.file))) {
      const n = text.split(e.from).length - 1;
      if (n !== 1) throw new Error(`edit in ${e.file} matches ${n} times: ${e.from.slice(0, 80)}`);
      text = text.replace(e.from, e.to);
      applied.push(e.file);
    }
    // the shell scripts run sed on lines starting with the memory line
    text = text.split('\n').map((l) => (l.startsWith(MEMLINE) ? memReplacement(tier) + l.slice(MEMLINE.length) : l)).join('\n');
    parts.push(text, '\n');
  }
  if (applied.length !== edits.length) throw new Error('an edit found no file');
  parts.push(')\n');
  const wat = join(OUTDIR, name + '.wat'), out = join(OUTDIR, name + '.wasm');
  writeFileSync(wat, parts.join(''));
  execFileSync(WASM_TOOLS, ['parse', wat, '-o', out]);
  execFileSync(WASM_TOOLS, ['validate', '--features=' + FEATURES[tier], out]);
  const bytes = readFileSync(out);
  return { tier, name, path: out, bytes, sha256: sha256(bytes), size: bytes.length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const want = {
    relational: ['kernel_relational_simd.wasm', readFileSync(join(KDIR, 'kernel_relational_simd.wasm'))],
    contact: ['kernel_contact_simd.wasm', readFileSync(join(KDIR, 'kernel_contact_simd.wasm'))],
    walkers: ['kernel_walkers_simd.wasm', readFileSync(join(KDIR, 'kernel_walkers_simd.wasm'))],
    reader: ['kernel_reader_simd.wasm (prototype)', readFileSync('/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/kernel_reader_simd.wasm')],
  };
  for (const [tier, [label, bytes]] of Object.entries(want)) {
    const b = build(tier, 'repro_' + tier);
    console.log(`${tier.padEnd(10)} rebuilt ${b.sha256} ${b.size} B; committed ${label} ${sha256(bytes)} ${bytes.length} B; ${b.sha256 === sha256(bytes) ? 'SAME BYTES' : 'DIFFER'}`);
  }
}
