# KEY-BEAT-1: the read of the record

**The question** (the research lead, 2026-12-21): does Plato's Key have a 15-step rotational period that mirrors the
Holon walk's beat? GoldWorm v6 is the first model, Qwen3-0.6B gives a larger set of weights, and a bespoke training run
gives the key between models.

This is the read of the record that KEY-BEAT-1's stake (`KEY_BEAT1_STAKE.md`) starts from, read on 2026-12-21. Sources
outside this repository:

- the post, <https://hazyresearch.stanford.edu/blog/2026-11-25-platos-key>, and the paper,
  <https://hazyresearch.stanford.edu/static/posts/2026-11-25-platos-key/platos_key.pdf>, with code at
  <https://github.com/HazyResearch/platos-key>;
- RATCHET (<https://github.com/CIRISAI/ratchet>) at commit `8e3ae80`, its default branch;
- Qwen3-0.6B's `config.json`, <https://huggingface.co/Qwen/Qwen3-0.6B>.

## 1. The walk's 15

`lean/CIRISHolon/StraightLine.lean`, Step 2:

- `frame` (line 156): frame `r` is five sub-steps `a b c b a` of sizes 1, 1, 2, 1, 1 half-cells, with its axes turned
  `r` places;
- `beat := frame 0 ++ frame 1 ++ frame 2` (162), and `beat_length : beat.length = 15` (430);
- `turn` (424) moves a sub-step to the next axis, mod 3; `frame_turn` (435): the turn carries frame `r` to frame
  `r + 1`; `beat_turn` (439); `frame_not_turned` (442): the turn does not carry a frame to itself; `beat_axes_alike`
  (450); `step2_three_frames_one_beat` (474).

The 15 is the least period of a schedule: a five-step frame times a turn of order 3. The beat operator is not the
identity: it is `±1` at exactly 36 nodes in the zone, `+1` at 14 and `-1` at 22 (`papers/II.md`, line 31).

## 2. Plato's Key, as published

- **The map.** `z_B = mu_B + s R (z_A - mu_A)`, with `R = U V^T` from the thin SVD of the centred cross-covariance
  `Z_B Z_A^T = U Sigma V^T`, and `s = ||Z_B||_F / ||Z_A||_F` (paper, section 3, equation 1). `R` is `d_B x d_A`,
  semi-orthogonal, and generalizes Schönemann's orthogonal Procrustes. In the post's words, "rotation" includes
  reflections and semi-orthogonal maps between different hidden dimensions.
- **The authors.** Six: Vivien Cheng, Jerry Liu, Stuart Sul, Yasa Baig, Morris Yau and Chris Ré (the post's byline).
- **The numbers.** 132 directed pairs of 12 base models in eight families (1.5B to 27B parameters), 8,800 facts in 16
  relations. Median 72.5% of within-model transfer retained: 40.3% raw cross-model transfer against 56.5% within-model
  (paper, section 4.1). Chains `f_BC(f_AB(z_A))` over all 1,320 ordered triples of distinct models retain 97.9% of
  direct `A -> C` accuracy, and 12 longer paths of 5 and 11 hops are compared with direct transfer between their
  ends (paper, section 4 and appendix B, table 5).
- **What the record holds of a period.** The paper and the post report no eigenvalue, eigen-angle, spectrum, power,
  determinant or period of `R`. No map is fitted from a model into itself, and no reported chain returns to its
  first model.

## 3. Where a period can live

Each model's hidden basis is its own. A change of basis `Q_A` on `A` and `Q_B` on `B` turns the fitted key into
`Q_B R Q_A^T`, since the SVD of `Q_B Z_B Z_A^T Q_A^T` is `(Q_B U) Sigma (Q_A V)^T`.

- A key between two models has no spectrum of its own. When `d_A != d_B` it has no eigenvalues at all. When
  `d_A = d_B`, the change `Q_B = Q_A R^T` turns it into the identity.
- A key of one model's space into itself changes as `Q R Q^T`, so its eigenvalues are fixed. So are those of a chain
  of keys that returns to the first model: `R_CA R_BC R_AB` changes as `Q_A (R_CA R_BC R_AB) Q_A^T`.

The question therefore has three reads, each on keys of one space into itself:

- **the order:** do `R`'s eigenphases sit on multiples of 24 degrees, so that `R^15 = I`?
- **the return:** does the key fitted directly from step `t` to step `t + 15` come back to the identity?
- **the schedule:** do the step keys repeat every 15 steps (`R_(t+15) = R_t`), with `R_(t+5)` a turned copy of `R_t`,
  equal in spectrum and unequal as a matrix, as frame `r + 1` is frame `r` turned (`frame_turn`) and is not frame `r`
  (`frame_not_turned`)?

The schedule is the mirror of the walk. `R^15 = I` is not, because the walk's own beat operator is not the identity
(section 1).

## 4. Positions: rotary models carry a near-15

- **Qwen3-0.6B** (`config.json`): 28 layers, hidden size 1024, `head_dim` 128, `rope_theta` 1,000,000, no rope
  scaling. Rotary pair `i` turns by `theta^(-2i/128)` radians a position, a period of `2 pi 10^(0.09375 i)` positions:
  6.283, 7.797, 9.676, 12.007, **14.900** (pair 4), 18.490, and so on. Pair 4's turn differs from `2 pi / 15` by
  0.0028 radians a position. Neighbouring periods differ by a factor of 1.2409, so some pair sits within a factor of
  1.114 of any period inside the ladder.
- `rope_theta` 10,000 with `head_dim` 64 gives periods `2 pi 10^(0.125 i)`, and pair 3 is 14.900 again, since
  `3 x 0.125 = 4 x 0.09375 = 0.375`.
- **GoldWorm v6** learns its positions: `wpe.weight` of shape [256, 192] among its 53 tensors, and no rotary table
  (RATCHET `experiments/kindscope/vendor/goldworm-v6/model.safetensors`, sha256 `31729a9d...3753521`; its
  `upstream/config.json`: the 256 byte values, context 256, width 192, 6 blocks, 4 heads). Its learned position signal forms a
  ring, prior art from analyses of GPT-2, with no period stated (`conformance/reasoning/FOLD_THEORY.md`, lines
  105-112). It is the first carrier because no period is built into it.

## 5. RATCHET's record

- **The record page** (`docs/kindscope/record/index.html`, line 401) credits the post to "Cheng, Liu, Yau and Ré"
  (the post lists six) and quotes "a median 41% of facts transfer across 20 pairs of models, against 55% for a swap
  inside one model". The paper's current revision gives 40.3% against 56.5% (72.5% retained) over 132 directed pairs
  of 12 models (section 2).
- **READ-1** (`experiments/kindscope/PREREG_READ1.md`, lines 63-65 and 110-120; `READ1_RESULTS.md`, lines 50-52,
  191-195 and 216-220) fits the one-model form of the key between GoldWorm v6's sites 1 to 12 at the last position,
  over all 132 ordered pairs of sites. T1 and T2 do not hold and T3 holds; the staked measure is defective; the
  reading of 12 pairs made after the staked lines is open. READ-1 reads transfer, not the key's spectrum.
- **READ-1's Procrustes** (`experiments/kindscope/read1.py`, lines 198-201) is `U, _, Vt = np.linalg.svd(Zb.T @ Za)`,
  returning `U @ Vt` and the ratio of the norms. Nothing fixes `det R = +1`, as in the paper, so a fitted turn can be
  a reflection, and neither record reports `det R`. KEY-BEAT-1 reports it for every fit.
- **The hold.** RATCHET's `experiments/kindscope/HOLD.md` (2026-12-08) holds GoldWorm and object work there.
  KEY-BEAT-1 runs in CIRISHolon, reads v6's weights without changing them, and writes nothing in RATCHET.

## 6. What carries into KEY-BEAT-1

- **The text.** TinyStories-valid, 19,447,282 bytes. v6 was trained on bytes 0 to 17,502,553, and outer_val, bytes
  17,764,697 to 19,447,282, is held out (RATCHET `experiments/kindscope/vendor/goldworm-v6/upstream/eval_results.json`).
- **The calibration.** CAL-1 reproduces v6's published outer-val score, 1.007349038 bits a byte against the target
  1.007349040 (RATCHET `experiments/kindscope/CAL1_RESULTS.md`, line 9). A dense slot on lane GW is held to it.
- **The lane.** Lane GW (`engine/kernel/SPEC_GOLDWORM.md`) gives the 13 residual states of every byte through
  `gw_state`, and computes RATCHET's traced GoldWorm bit for bit: GW-INFER-1's first stage
  (`engine/kernel/gw_infer1/STAGE1.md` on branch `forward/gw-infer1`) holds its 16 logits pins equal on five
  producers, 80 of 80 files.
