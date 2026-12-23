import { readFileSync, writeFileSync } from 'node:fs';
const p = process.argv[2];
let s = readFileSync(p, 'utf8');
const reps = [
  [
    "import { readFileSync, existsSync, statSync } from 'node:fs';",
    "import { readFileSync, existsSync, statSync } from 'node:fs';\nimport { createHash } from 'node:crypto';",
  ],
  [
    "s5wasm = existsSync(p) ? `${n0(statSync(p).size)} B, written ${statSync(p).mtime.toISOString()}` : 'absent';",
    "s5wasm = existsSync(p) ? `${n0(statSync(p).size)} B, sha256 ${createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 12)}..., written ${statSync(p).mtime.toISOString()}` : 'absent';",
  ],
  [
    "`K5 kernel_s5.wasm. Reader 3: \"not built at 69fe3b5e\"; reader 4: built and untracked. In the worktree now: ${s5wasm}, untracked; 69fe3b5e was committed at 2026-12-21T19:01:08Z, so both hold at their own moments.",
    "`K5 kernel_s5.wasm. Reader 3: \"kernel_s5.wasm is not built at 69fe3b5e\"; reader 4: \"(159,451 bytes) is untracked; it was built at 19:03 by engine/kernel/build_s5.sh\". In the worktree now: ${s5wasm}, untracked (sha256 6a762bbefb63... at 19:03:31Z as well, so the later write is byte-identical). 69fe3b5e was committed at 2026-12-21T19:01:08Z and holds no wasm: reader 3 is right of the commit, reader 4 of the disk.",
  ],
  [
    " Reader 4's 0.545 of liquid between the walls and reader 3's 12.42 Å film are the same slab.`",
    " Reader 4's \"0.0182 a cubic Å between the walls, 0.545 of liquid water at 293 K\" and reader 3's 12.42 Å of liquid inside 22.815 Å are the same 144 molecules: ${f(NMOL / (L_A ** 2 * (ZHI_A - ZLO_A)), 4)} a cubic Å, ${f(NMOL / (L_A ** 2 * (ZHI_A - ZLO_A)) / (RHO293 * 1e-30), 4)} of 33.368 a cubic nm.`",
  ],
  [
    "and the sentence sits under \"the 1 km x 1 km water cube\" (WORKBENCH_FSD.md:366-367).",
    "and the sentence sits under \"THE HERO DEMO: the 1 km × 1 km water cube\" (WORKBENCH_FSD.md:366-367).",
  ],
  [
    "which is the Rust referee path (a mixed-dt quench with tip3p.rs's Verlet list, s5-build.md:440-447), not the kernel.",
    "which is the Rust referee path (19,000 steps at 0.5, 1 and 2.5 fs, s5-build.md:440-447, on WaterMd's Verlet list, s5-build.md:496), not the kernel.",
  ],
];
for (const [a, b] of reps) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`expected 1 match, found ${n}: ${a.slice(0, 80)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
writeFileSync(p, s);
console.log('ok', reps.length);
