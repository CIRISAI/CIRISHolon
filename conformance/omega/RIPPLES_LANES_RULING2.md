# RIPPLES lanes, ruling 2: lane D's generator is the shared SplitMix64 fragment

COMMITTED 2026-12-08, alone, after `SPEC_S1X_AMEND7.md`
(`61b5b149`) and before the first build step of lane GW (`engine/kernel/SPEC_GOLDWORM.md`). **No branch, edge, bar or
prediction of RIPPLES-1 or RIPPLES-2 moves, and no bit that amendment 7 binds for lane D moves.**

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant below names the pins it is read on and the keys where it is nonzero.
- **M-PROVENANCE-OVERREACH.** The work cited is named by path in a worktree, uncommitted, never as a build that ran.

witness: none (a ruling on which kernel routine computes one bound formula; it states no Lean claim and moves no read).

## What was already seen

- `SPEC_S1X_AMEND7.md` (`61b5b149`), section 3.4: the generator is `z = SEED + key * GAMMA` with
  `SEED = 0x5249_5050_4C45_5332`, `GAMMA = 0x9E37_79B9_7F4A_7C15`, then SplitMix64's finaliser, and
  `u = f64.convert_i64_s(z >> 11) * 2^-53`.
- The draft of `SPEC_GOLDWORM` (section 8: `$sm64_mix`, `$sm64_at` in `src/01_splitmix.wat`, referee
  `holon_unify::splitmix::at`).
- **Lane D's step-1 and step-2 work, uncommitted, in the worktree `.claude/wt-ripples-lanes` on `kernel/ripples-lanes` at
  `61b5b149`** (read only; `git status` lists `holon-unify/src/ripples_c.rs`, `ripples_d.rs`, `holon-kernel-ref/src/walkc.rs`,
  `examples/pinc.rs`, `pind.rs`, `gatec_ref.rs`, `gated_ref.rs`, `kernel/src/d6_corrx.wat`, `d7_digitx.wat`, `gatec.mjs`,
  `gated.mjs`, `plantscd.mjs` and `kernel/ripples_runs/` as untracked):
  - **The referee** computes SplitMix64 inline in `holon_unify::ripples_d::uniform(key)`: `z = SEED.wrapping_add(key
    .wrapping_mul(GAMMA))`, then `(z ^ (z >> 30)) * 0xBF58476D1CE4E5B9`, `(z ^ (z >> 27)) * 0x94D049BB133111EB`, `z ^ (z >> 31)`,
    with `SEED = 0x5249_5050_4C45_5332`, amendment 7's. That is `at(SEED, key)` of `SPEC_GOLDWORM` section 8, term for term.
    `walkc.rs` has no SplitMix64.
  - **The kernel** computes it inline in `d7_digitx.wat`'s `$sd_uniform`, the same operations, with
    `(global $SD_SEED i64 (i64.const 0x5249505045533532))`. **That constant is not amendment 7's `SEED`**: its bytes are
    `52 49 50 50 45 53 35 32` against `52 49 50 50 4C 45 53 32`. The kernel's draws and the referee's differ on every key; XD1's
    `d-draw` pins convict it as built. The fix is the call this ruling binds, with amendment 7's `SEED`.
  - **`holon_unify::splitmix` does not exist** in the worktree or on any branch read.
- No lane D pin has been committed and no staked read of RIPPLES-2 has been taken.

## The ruling

1. **The module.** `engine/crates/holon-unify/src/splitmix.rs` holds `pub fn mix(z: u64) -> u64` (the finaliser) and
   `pub fn at(seed: u64, n: u64) -> u64 { mix(seed.wrapping_add(n.wrapping_mul(GAMMA))) }`, declared `pub mod splitmix;` in
   `holon-unify/src/lib.rs` (zero dependencies, as the crate has). It is written in lane D's step 1, or in lane GW's, whichever
   comes first.
2. **Lane D's referee.** `ripples_d::uniform(key)` is `((splitmix::at(SEED, key) >> 11) as i64 as f64) * 2^-53`, holding no
   copy of the finaliser.
3. **Lane D's kernel.** `$sd_uniform` is `f64.convert_i64_s(i64.shr_u($sm64_at(SEED, key), 11)) * 0x1p-53`, calling
   `src/01_splitmix.wat`; `d7_digitx.wat` holds no copy of the finaliser, and its `SEED` global is amendment 7's,
   `0x5249_5050_4C45_5332` (the ASCII bytes of "RIPPLES2"; the uncommitted constant's are "RIPPES52").

**Why.** The formula is one routine, used by lane D, lane GW and the ladder's trace: `$sm64_at(seed, n) =
$sm64_mix(seed + n * GAMMA)` is amendment 7's `z` and finaliser term for term. One text, one referee and one set of plants serve
every caller.

## Plants (each a one-line change to a copy; each must turn its gate red, and the plant FAILS if the gate stays green)

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| XD-P5 | `SEED` written `0x5249505045533532` (the constant seen in the uncommitted `d7_digitx.wat`) in a copy of the kernel's lane D | XD1 (`d-draw`, the first `2^10` keys of each tier) | every key: `z` moves by a fixed nonzero offset and the finaliser is a bijection, so every output changes, and `u` with it except where the two outputs share their top 53 bits (`2^-53` per key) |
| XD-P6 | `0xBF58476D1CE4E5B9` written `0xBF58476D1CE4E5B8` in a copy of `01_splitmix.wat` (GW's GWP1, read on lane D) | XD1 (`d-draw`); GW-SM (the published vector `0xE220A8397B1DCDAF`) | every key whose `z ^ (z >> 30)` is nonzero |
