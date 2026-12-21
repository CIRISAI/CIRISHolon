import { readFileSync, writeFileSync } from 'node:fs';
const p = process.argv[2];
let s = readFileSync(p, 'utf8');
const reps = [
  [
    "let s5wasm = 'no worktree';\nif (HAVE_ROOT) {\n  const p = join(ROOT, 'engine/kernel/kernel_s5.wasm');\n  s5wasm = existsSync(p) ? `${n0(statSync(p).size)} B, sha256 ${createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 12)}..., written ${statSync(p).mtime.toISOString()}` : 'absent';\n}",
    "// The digest of the 159,451-byte build as it stood at 19:03:31 UTC (sha256sum in this session).\nconst S5_DIGEST_1903 = '6a762bbefb63f5c56c3377c223f5cdf96b540b06dc3626e901abb4ff6163b375';\nlet s5wasm = 'The worktree is not read here.';\nif (HAVE_ROOT) {\n  const p = join(ROOT, 'engine/kernel/kernel_s5.wasm');\n  if (existsSync(p)) {\n    const dg = createHash('sha256').update(readFileSync(p)).digest('hex');\n    s5wasm = `In the worktree now: ${n0(statSync(p).size)} B, sha256 ${dg.slice(0, 12)}..., written ${statSync(p).mtime.toISOString()}; ` +\n      (dg === S5_DIGEST_1903 ? 'the same bytes as at 19:03:31Z.' : `other bytes than at 19:03:31Z (${S5_DIGEST_1903.slice(0, 12)}...).`);\n  } else s5wasm = 'In the worktree now: absent.';\n}",
  ],
  [
    "In the worktree now: ${s5wasm}, untracked (sha256 6a762bbefb63... at 19:03:31Z as well, so the later write is byte-identical). 69fe3b5e",
    "${s5wasm} 69fe3b5e",
  ],
  [
    "the drafts under conformance/water_observatory/cube_port/design/ are tracked (commit b98b9690) and are design drafts, not staked (git, not computed here).`",
    "the drafts under conformance/water_observatory/cube_port/design/ are tracked since b98b9690 (2026-12-21T19:01:05Z, 3 s before 69fe3b5e), and they are design drafts, not staked (git, not computed here).`",
  ],
];
for (const [a, b] of reps) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`expected 1 match, found ${n}: ${a.slice(0, 80)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
writeFileSync(p, s);
console.log('ok', reps.length);
