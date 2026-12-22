# Certified kernel modules, by digest

Each file is the byte copy of a kernel module that a certificate or a read on the record names. It is
kept here so every read stays replayable on the exact bytes it was taken on, after `kernel.wasm` moves
(tower item B6, 2026-12-13). The file name is the module's sha256. "First at" is the commit where the
bytes were committed. "Cited by" lists records that name the digest (branch:path, path under `engine/kernel/` or
`conformance/`; at most six).

| sha256 | bytes | first at | cited by |
|---|---|---|---|
| `00eb556fc7f2cda75fde063838713549f84774a7856e36b99c10d3283967b73a` | 182496 | `4b242114` | kernel/b2x:S1X_RESULTS.md, kernel/goldworm:S1X_RESULTS.md, kernel/lane-w:S1X_RESULTS.md, kernel/ripples-lanes:S1X_RESULTS.md, kernel/s1x-build:S1X_RESULTS.md, kernel/ts-build:S1X_RESULTS.md |
| `06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24` | 194308 | `d21e1c04` | kernel/b2x:omega/ONE_READ1_TS_RULING2.md, kernel/b2x:SPEC_TS_AMEND1.md, kernel/goldworm:omega/ONE_READ1_TS_RULING2.md, kernel/goldworm:SPEC_TS_AMEND1.md, kernel/lane-w:omega/ONE_READ1_TS_RULING2.md, kernel/lane-w:SPEC_TS_AMEND1.md |
| `1a79f3223fec90affcb58b007554afff2ab07952b20e08edd3b5f022be78b2a3` | 134045 | `5e17139f` | kernel/l2-build:L2GPU_RESULTS.md, kernel/l2-build:L2_LESSONS.md, kernel/l2-build:L2_RESULTS.md, kernel/l2-build:SPEC_L2_AMEND2.md |
| `240c722d3f60a2a1b1cb76593b65753281ec70417cb949e4d136f3307e74c811` | 123931 | `898eddcd` | kernel/b2x:S1X_RESULTS.md, kernel/goldworm:S1X_RESULTS.md, kernel/lane-w:S1X_RESULTS.md, kernel/ripples-lanes:S1X_RESULTS.md, kernel/s1x-build:S1X_RESULTS.md, kernel/ts-build:S1X_RESULTS.md |
| `35fa0825707d85d904e3572d162ade22c703fb181f49bebbd2918a166749d17c` | 173100 | `fc7eab54` | kernel/b2x:omega/B2_BRIDGE_AMEND2.md, kernel/b2x:omega/B2X_RESULTS.md, kernel/b2x:omega/BARRINGTON_KERNEL_LOG.md, kernel/b2x:s1x_amend5_prefreeze/REVIEW.md, kernel/b2x:s1x_amend6_prefreeze/REVIEW.md, kernel/b2x:S1X_RESULTS.md |
| `36f539a719a56204474263a021ceb7642ecef6cd8abee061f20b5ff40b61f733` | 170569 | `f7960c46` | kernel/b2x:S1X_RESULTS.md, kernel/goldworm:S1X_RESULTS.md, kernel/lane-w:S1X_RESULTS.md, kernel/ripples-lanes:S1X_RESULTS.md, kernel/s1x-build:S1X_RESULTS.md, kernel/ts-build:S1X_RESULTS.md |
| `488faa8aaea2e4f77d7a1d5f323349764bf65ac4e775610dcfe15e13c33ebf35` | 233166 | `6d5f57ee` | kernel/lane-w:LANE_W_LOG.md, kernel/lane-w:S1X_RESULTS.md, kernel/lane-w:unify/RANK_JOIN1_RESULTS.md, main:omega/DL2_WASH1_STAKE.md, main:omega/FIRST_FILL1_AMEND1.md, main:omega/FIRST_FILL1_RESULTS.md |
| `539bbb3a0b38d6cd1d6ef6aa1ef57037650cfafc0d37506a22ab0c4185bd480d` | 125827 | `78661ee0` | kernel/b2x:omega/ONE_READ1_AMEND5.md, kernel/b2x:omega/ONE_READ1_AMEND6.md, kernel/goldworm:omega/ONE_READ1_AMEND5.md, kernel/goldworm:omega/ONE_READ1_AMEND6.md, kernel/lane-w:omega/ONE_READ1_AMEND5.md, kernel/lane-w:omega/ONE_READ1_AMEND6.md |
| `60a466815a693614e8848bbc1bd7323139b418eaacafde498a3d5170ece73be9` | 227674 | `be32078d` | kernel/b2x:omega/B2_BRIDGE_AMEND2.md, kernel/b2x:omega/B2X_RESULTS.md, kernel/b2x:omega/BARRINGTON_KERNEL_LOG.md, kernel/b2x:omega/RIPPLES_LANES_RULING4.md, kernel/b2x:ripples_runs/LANES_LOG.md, kernel/b2x:ripples_runs/step2/RECORD.md |
| `6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481` | 183030 | `53116cda` | kernel/b2x:s1x_amend5_prefreeze/REVIEW.md, kernel/b2x:S1X_RESULTS.md, kernel/b2x:SPEC_S1X_AMEND3.md, kernel/b2x:unify/BREAK_RANK_ONE1_AMEND1.md, kernel/b2x:unify/BREAK_RANK_ONE1_AMEND2.md, kernel/b2x:unify/BREAK_RANK_ONE1_AMEND3.md |
| `6fe2bdea1fb6065e066af32f7a619c9dc76b053cf0f4b3bcd61c799878f368b8` | 126420 | `55bd3404` | kernel/b2x:omega/ONE_READ1_AMEND6.md, kernel/goldworm:omega/ONE_READ1_AMEND6.md, kernel/lane-w:omega/ONE_READ1_AMEND6.md, kernel/ripples-lanes:omega/ONE_READ1_AMEND6.md, kernel/wc-build:SPEC_WC_AMEND3.md, kernel/wc-build:WC_A2_RESULTS.md |
| `7a6214de8c4accbfddfb90930a930ce4e3977d5f864faac030c981bd49f1cf6c` | 184711 | `2135a4e6` | kernel/b2x:omega/ONE_READ1_AMEND5.md, kernel/b2x:S1X_RESULTS.md, kernel/goldworm:omega/ONE_READ1_AMEND5.md, kernel/goldworm:S1X_RESULTS.md, kernel/lane-w:omega/ONE_READ1_AMEND5.md, kernel/lane-w:S1X_RESULTS.md |
| `889e70220bd08b8998a05e8ca3a7f2b8928ed5d0101e5f012b69bc241feee40d` | 233639 | `d08ca92b` | kernel/b2x:omega/B2X_RESULTS.md, kernel/b2x:omega/BARRINGTON_KERNEL_LOG.md |
| `b083eb503d8825822fbff8f9a271e521d1e6e3159e2ec4c5674ed4eabcd25596` | 124649 | `8605e0be` | kernel/b2x:S1X_RESULTS.md, kernel/goldworm:S1X_RESULTS.md, kernel/lane-w:S1X_RESULTS.md, kernel/ripples-lanes:S1X_RESULTS.md, kernel/s1x-build:S1X_RESULTS.md, kernel/ts-build:S1X_RESULTS.md |
| `b135185d616c8e5e24b33e1ff8770fb7f9a9ce291646bd910a48434f7bc0d5e9` | 233166 | `a18f5f19` | kernel/lane-w:LANE_W_LOG.md |
| `b442687a9138947d4f110f1ac220f317e639953f580090c46ec4a52406027b99` | 124456 | `49abe763` | kernel/b2x:unify/WORD_COST_RESULTS.md, kernel/b2x:WC_RESULTS.md, kernel/goldworm:unify/WORD_COST_RESULTS.md, kernel/goldworm:WC_RESULTS.md, kernel/lane-w:unify/WORD_COST_RESULTS.md, kernel/lane-w:WC_RESULTS.md |
| `c2e47b50e4a8f8f1c08c69c3264b9803445fe1c45b1aa3f4a334fd6d08bb1502` | 184869 | `216f35f6` | kernel/b2x:omega/ONE_READ1_AMEND5.md, kernel/goldworm:omega/ONE_READ1_AMEND5.md, kernel/lane-w:omega/ONE_READ1_AMEND5.md, kernel/ripples-lanes:omega/ONE_READ1_AMEND5.md, kernel/s1x-build:S1X_RESULTS.md, main:omega/ONE_READ1_AMEND5.md |
| `f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac` | 138603 | `676ec4e1` | kernel/l2-build:L2J_RESULTS.md |
| `fcb2b1bea4f9c5ec62f1828787604614dd465051476a621f44d725c1ce3aace0` | 119108 | `1c10ce21` | kernel/b2x:L1_AMEND1_RESULTS.md, kernel/b2x:omega/B2_BRIDGE_AMEND2.md, kernel/b2x:omega/B2_BRIDGE_CORRESPONDENCE.md, kernel/b2x:omega/B2_BRIDGE_RESULTS.md, kernel/b2x:omega/B2_BRIDGE_STAKE.md, kernel/b2x:omega/BARRINGTON_KERNEL_LOG.md |
| `3694277fa89d53b6a604e3112d09e199d33528dc69ccd773553984ebcc0cc745` | 130090 | `3ae0c409` | main:unify/hand1_runs/KERNEL_B_LOG.md |
| `519ce282d92284b09029eef66242a64e589989935d1da9c06c450eaebd432d3d` | 134712 | `3ae0c409` | main:unify/hand1_runs/KERNEL_B_LOG.md |
| `a6a863fe37e5564879cc01ef6253acd90bf8c9a25b1f4e33e93c01419f2051a9` | 163809 | `7599d6ac` | claude/laughing-heisenberg-jrdlp6:S5_RESULTS.md, claude/laughing-heisenberg-jrdlp6:S5B_RESULTS.md |
