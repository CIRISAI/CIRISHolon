# Two ships more: a correction of the trial walks' file, then tier S4i (the inner electrons and the light)

S = /tmp/claude-0/s/584917408965/scratchpad; everything of S/tmp/ship7/BRIEF.md on the worktree, git, voice, attribution and load
holds here too. Never push: the lead reads the commits and pushes.

## Part 1: the trial walks' file says its own drift (two commits on df7dc245c)

Your doubts 1, 2, 4 and 5 are right. Put into engine/kernel/TRIAL_WALKS_RESULTS.md:

1. The heat capacity: "is some 6% low" becomes "is 6 to 12% low", in the file's finding and in CAMPAIGNS.md's paragraph. In the
   paragraph on numbers with no faces, after "still grows denser when its 60 ps end": the heat of leaving at 360 K by that slab's 30 to
   40, 40 to 50 and 50 to 60 ps (39.14 ± 0.31, 39.53 ± 0.14, 39.97 ± 0.10 kJ/mol), and the heat capacity on the last 10 ps alone, 3,702
   J/(kg K), beside the table's 3,931 ± 110. So the table's error leaves out this drift: say it.
2. Real values: the pull at 280 K 74.7, ice at 200 K 0.9261. The trial's pull at 300 K 70.9 ± 1.5.
3. The frames of the published model, ice and liquid alike, are of `github.com/paesanilab/Quantum-phase-diagram-of-water` alone
   (Model/TrainingSet/test). The other repository is not their source: take it out.
4. The statement trial.misses: the heat capacity with its drift, and the values of 2. The other two statements keep their links true.

Commits "Trial walks: the hot slab's drift told with its size" and "Study: the trial's misses with the hot slab's drift". Then tell the lead in one
line by SendMessage to "main" (the two ids, the checker's count) and go on with part 2 at once.

## Part 2: tier S4i, the inner electrons and the light's first order, as a pair's word

It is built and gated in the worktree S/wt/b_w15 (detached at main, sparse, its files UNCOMMITTED). Its own report is
S/tmp/gap/build/w15/REPORT.md: read it whole first, then engine/kernel/briefs/INNER.md there. State: `S4i kernel gates: 8/8 (169
records)`, `S4i plants: 15/15`, the referee's tests 4 passed; kernel_s4i.wasm 147,348 bytes, sha256 083ad9b9f4f8cd7948eafe69b6836c1f109ae41302ff704f28b7750e894eb7eb.

1. FILL engine/kernel/S4I_RESULTS.md: every `@@...@@` place from the runs and logs that stand (S/tmp/gap/build/w15/logs/: read.txt,
   rule.txt, liquid.txt, law.txt, shells.txt, fi8.txt, far.txt, arms_read.txt, gate_*.log, plants.log; `node run4i.mjs read` and `rule` print again). A number that
   no log holds is told as not read, never guessed. Where a reading is on trial (FI7, FI8), say so. Bars stand as the brief has them; a miss is told.
   Mend PINS4I_SHAPE.md's last sentence as the report says (count the columns over all 600 lines).
2. TAKE the files into A: the untracked list of `git status --short` in S/wt/b_w15 (engine/kernel: PINS4I_SHAPE.md, S4I_RESULTS.md, briefs/INNER.md,
   build_s4i.sh, gate4i.mjs, kernel_s4i.wasm, pins4i.json, pins4i.sha256, plants4i.mjs, run4i.mjs, scripts4i.mjs, s4i_runs/, src_s4i/; the crate's
   examples/pin4i.rs, tests/kernel4i_ref.rs; lean/CIRISHolon/FirstOrder.lean) and the edit of engine/crates/holon-kernel-ref/src/lim4.rs (as a patch: look
   whether A's lim4.rs has moved since main). s4i_runs/pairs_1of1.jsonl and pairs_liquid.jsonl: look whether both are needed; the hosts say it.
3. LEAN: FirstOrder.lean compiles by `bash S/lean/one.sh FirstOrder` (Lean by hand: S/lean/join.sh, S/lean/audit.sh; never `lake update`). Lay `import
   CIRISHolon.FirstOrder` in lean/CIRISHolon.lean and the 24 lines of S/tmp/gap/build/w15/lean/audit_block.txt into lean/Audit/AxiomAudit.lean, after the
   model of commit b3f7327a4; its axioms are the standard ones.
4. BUILD AND GATE in A: build_s4i.sh gives the committed module by bits; sha256sum -c pins4i.sha256; the gate in the form CI is to run (ci_block.txt says which), and
   the whole gate once if it ends in under some ten minutes on two processes; the plants once; the referee's test; the older pins that share lim4.rs (pin4h
   and whoever the report names) by their sha256 files.
5. The CI block (S/tmp/gap/build/w15/ci_block.txt), the register's entry (reg_s4i.mjs, by S/tmp/index/reg.mjs), DELTAS.md's row W15, a paragraph of at
   most six lines in CAMPAIGNS.md after S4s's: a word a pair, about −0.24 kJ/mol a molecule of the liquid; no walk of this commit takes it; the next law does.
6. COMMITS "S4i: the inner electrons and the light, solved in the kernel" and "Study: N statements of the inner electrons and the light" (group and evidence
   file as for S4s; statements: what the word is at the bond (measured); what a molecule of the liquid holds; the two numbers that carry it to every pair and what they leave;
   the theorem that a slope at zero share is the mean, resting on FirstOrder's declarations).
7. The light gates, holonc, and the report as before: ids, counts, what you did not check, every doubt.
