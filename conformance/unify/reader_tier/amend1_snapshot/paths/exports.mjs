import { readFileSync } from 'node:fs';
const files = {
  relational: '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/kernel_relational_simd.wasm',
  contact: '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/kernel_contact_simd.wasm',
  walkers: '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/kernel_walkers_simd.wasm',
  collective: '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/kernel_collective_simd.wasm',
  reader: '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/kernel_reader_simd.wasm',
  ladder: '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/docs/ladder/kernel_ladder.wasm',
};
for (const [k, f] of Object.entries(files)) {
  try {
    const m = new WebAssembly.Module(readFileSync(f));
    console.log(k, 'imports:', WebAssembly.Module.imports(m).map(i => i.module + '.' + i.name + ':' + i.kind).join(' '));
    console.log(k, 'exports:', WebAssembly.Module.exports(m).map(e => e.name).join(' '));
  } catch (e) { console.log(k, 'ERR', e.message); }
}
