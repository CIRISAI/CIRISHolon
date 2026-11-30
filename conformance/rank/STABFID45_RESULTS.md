# STABFID-45 Results — Banking the `n = 9` and `n = 10` Exact Stabilizer-Fidelity Runs

*Preregistration `STABFID45_PREREG.md` (`3090831`) + `STABFID45_AMENDMENT_1.md` (`e280cc3`), both committed
before any run. Verifier `aa3590a`; instruments `08495e0`, `843c7af`; run script `03830fe` (the commit the recorded
run quotes). Hardware: one NVIDIA GeForce RTX 4090 Laptop GPU (`sm_89`, driver 580.142), idle before every GPU run
(checked by the script). Everything below is read from `stabfid45_raw.log`; the witnesses are in
`stabfid45_witnesses.json` (machine-readable) and `stabfid45_witnesses.jsonl` (the programs' own hints). Both values
were seen before this campaign; this is a banking campaign, not a blind one.*

## 0. Headline

- **T9 `|CCZ>^{⊗3}` (`n = 9`): `F = 729/4096 = (9/16)^3`.** The argmax is a genuine `9`-qubit stabilizer state (`k = 9`), certified
  by the independent verifier with exact overlap `729/4096`. Branch **B9-2**: a confirmation of a value the multiplicativity theorem already proves.
- **T10 `|K_5^(3)>^{⊗2}` (`n = 10`): `F = 1/4`, and it IS multiplicative.** The single-copy value is `F(K_5^(3)) = 1/2`
  (two independent exhaustive methods over all `2,423,520` states each), so the product bound is `(1/2)^2 = 1/4`,
  not `625/4096`. The `25/64` in the header of `stabfid5_n10_cuda.cu` (and in the brief) is only the value of the
  FULL-SUPPORT sector of the single copy (`k = 5`: `25/64`, below), not `F`. **There is no violation of multiplicativity at `n = 10`.**
  The argmax is a certified `k = 8` stabilizer state with exact overlap `1/4`, and it is a product state across the `5|5` cut
  (exact Schmidt rank `1`). Branch **B10-3**: multiplicative; witnessed from below; supported from above by the exhaustive search AND by the
  alignment theorem (G6: `K_5^(3)` ALIGNED).

## 1. G1 — the independent witness check (the headline gate)

`stabfid45_verify.py` shares no code with the `.cu` files. Each witness is expanded to an explicit `2^n` vector over `Z[i]`;
`n` independent generators `eps X^a Z^u` are derived from the vector and each is APPLIED to it with exact result equal to the vector;
the support is an affine subspace of size `2^k` with unit-modulus amplitudes; the target is rebuilt from its definition (literal count of triples of ones);
the overlap is an exact `Fraction`, compared with the program's claim.

| witness | target | `k` | exact overlap (verifier) | program's claim | stabilizer state? |
|---|---|---|---|---|---|
| `k5-brute5` (`n = 5`, from G2 method A) | `K_5^(3)` | 4 | `1/2` | `1/2` | yes |
| `ccz3-k9` | T9 | 9 | `729/4096` | `729/4096` | yes |
| `ccz3-k8` / `ccz3-k7` | T9 | 8 / 7 | `81/512` / `9/64` | same | yes |
| `k5x2-k10` | T10 | 10 | `625/4096` | `625/4096` | yes |
| `k5x2-k9` | T10 | 9 | `25/128` | `25/128` | yes |
| **`k5x2-k8`** (the T10 argmax) | T10 | **8** | **`1/4`** | `1/4` | yes |

All `7/7` certified, all claims equal. The three `n = 10` witnesses have exact Schmidt rank `1` across qubits `0..4 | 5..9`: no entangled
`10`-qubit stabilizer state beats the product in anything the search returned. **G1: MET.**

## 2. G2 — the single copy, by two exhaustive methods

(A) all `2,423,520` states as flat `+ (c, Q, b)`; (B) all `75,735` Lagrangian subspaces `×` `32` signs through exact Pauli expectations. Both counts equal
`2,423,520`; both return **`F(K_5^(3)) = 1/2`** (`78 s`). Post-hoc diagnostic (not a gate; appended to the raw log): the single copy by sector is
`k=0: 1/32, 1: 1/16, 2: 1/8, 3: 1/4, 4: 1/2, 5: 25/64`. So `25/64` is the `k = 5` sector, and the `T10` `k = 10` sector value `625/4096 = (25/64)^2`
equals `(25/64)^2`; the true `F` comes from a `4`-flat (`k = 4`, `2^{4-5} = 1/2`, the Cauchy-Schwarz bound met). **G2: MET; outcome `F_1 = 1/2`.**
(`STABFID1_RESULTS.md` already recorded `1/2`; this confirms it with two methods unrelated to that program.)

## 3. G3 — each reduction on/off (identical exact maxima)

| part | what was compared | result |
|---|---|---|
| real (`c = 0`) | full complex vs real-only, Python, exhaustive: `CCZ`, `K_4`, `K_5`, `CCZ⊗CCZ` (`n = 6`, `315,057,600` states), `5` seeded random `±1` targets at `n = 4` | EQUAL on all `9`; state counts equal `|S_n|` and `R_n` |
| half-split | plain full-`Q` full-FWHT kernel vs half-split, on whole sectors, per-flat maxima: `n=6 k=6`; `n=7 k=7, 6 (38 flats)`; `n=8 k=8, 7 (28 flats)` | EQUAL, `0` flat mismatches (`k4x2 k=8`: plain `1.26 s`) |
| half-split, per task | GPU `tot` vs brute force over all `2^{K-1}` last columns and `2^K` shifts, `64` seeded tasks each | `n=9`: `64/64`; `n=10`: `64/64` |
| quotient | each labelled flat's own maximum vs its representative's, exhaustive: `n=6 k=5,4`; `n=7 k=6,5`; `n=8 k=7,6`; `n=9 k=8 (1,022), k=7 (173,740)`; identity group (`--group none`) sector maxima equal | `0` mismatches everywhere. `n = 10`, sampled: `32` flats at `k=8`, `32` at `k=9`, `32` labelled `(g0,g1)` pairs vs the `374` reps | `0` mismatches; control (a wrong rep) differs on `6/32`, `12/32`, `16/32`, so the maxima do vary across reps |
| Cauchy-Schwarz | every `k` at `n=6,7`; `n=9 k=6` (all `6,304,280` flats via `15,440` reps); `n=10 k=7` sample of `2,000` | all `F_k <= 2^{k-n}`, all `< ` the top sector; `n=9 k=6`: `1/8` (bound met); `n=10 k=7` sample: `9/128 <= 1/8` |

**G3: MET** for every part, at the scales stated (`n = 10` quotient and `k = 7` are sampled, as the prereg and Amendment 1 said they would be).

## 4. G4 — instrument runs and coverage (device-executed counts against the closed forms)

Clean runs, device-side tallies `Σ orbit × tasks run × states per task`, every flat and pair having run exactly its task count (`tasks_exact`):

| `n` | sector | reps | `Σ orbit weights` (= flats) | covered real states (= closed form, EXACT) | `F` |
|---|---|---|---|---|---|
| 9 | `k=9` | 1 | 1 | `35,184,372,088,832` | `729/4096` |
| 9 | `k=8` | 38 | `1,022` | `70,231,305,224,192` | `81/512` |
| 9 | `k=7` | 1,069 | `173,740` | `46,637,976,125,440` | `9/64` |
| 10 | `k=10` | 374 pairs | `65,536` (`= 2^10 · 2^6`) | `36,028,797,018,963,968` | `625/4096` |
| 10 | `k=9` | 40 | `2,046` | `71,987,225,293,750,272` | `25/128` |
| 10 | `k=8` | 1,103 | `697,004` | `47,897,750,162,898,944` | **`1/4`** |

Enumerated `+` Cauchy-Schwarz-pruned `= R_n` exactly: `n=9`: `152,053,653,438,464 + 15,068,020,366,336 = 167,121,673,804,800`; `n=10`:
`155,913,772,475,613,184 + 15,553,064,848,111,616 = 171,466,837,323,724,800`. The identity `Σ_k [n,k]_2 2^{n-k} 2^{k(k+3)/2} = |S_n|` holds for `n = 1..10`
(verifier self-test: `|S_9| = 42,866,709,330,931,200`, `|S_10| = 87,876,754,128,408,960,000`). The `S_5 × S_4` graph-orbit table the device used
(`34` and `11` classes, sizes summing to `1024` and `64`) is identical to the independent recomputation. Raw flat counts equal `[n,k]_2 2^{n-k}` in every sector.
**G4: MET.** Times: T9 `2.34 s` (`k=9` `1.49 s`), T10 `85.4 s` (`k=9` `61.4 s`); peak host memory `110 MB` and `145 MB`; the longest single run was `173.5 s` (G3-sym `n = 10 k = 9`), none near `600 s`.

## 5. G6 — alignment of `K_5^(3)` (the independent upper-bound route)

`stab_align_exact.cpp::check_state` on `K_5^(3)` built from its ten triples: `F = 1/2`, per-rank ratios `[0.3536, 0.3750, 0.4419, 0.5625, 0.7513]`, **ALIGNED**, subgroup counts equal the
symplectic Gaussian binomials; the control `C5-2` line is identical (same orbit); the SA-NEG mutation fires (`MISALIGNED`, `max 2.0`). **G6: ALIGNED.**

## 6. Plants

| plant | observed | verdict |
|---|---|---|
| **P1** fault (`y = 0` sign of `f0`), `k = n` sector | `n=6`: `361/1024 != 81/256`; `n=9`: `tot 218 != 216` (`11881/65536 != 729/4096`); `n=10`: `tot 402 != 400` (`40401/262144 != 625/4096`) | convicted at all three |
| **P2a** verifier given a target with one amplitude flipped within the witness's flat | overlap `!=` claim on all `6` staked witnesses (e.g. T9 `k9`: `11881/65536` vs `729/4096`) | rejected `6/6` |
| **P2b** program run on a corrupted target (`n=9`: `x = 1`; `n=10`: the ten weight-one strings, invariance re-checked) | `n=9`: `k=9` max `218` vs `216`, tasks at `216`: `0` vs clean `128`; `n=10`: `420` vs `400`, tasks at `400`: `7` vs clean `36` | both entries differ at both `n` |
| **P3** (i) sign flip, (ii) `×i`, (iv) amplitude `2`, on each of the `6` witnesses; (iii) `|CCZ>` | all `19/19` REJECTED, with reasons (X-generator fails to fix the vector / ratio not `±1` / non-unit amplitude) | none accepted |
| **P4** one representative dropped from the `k = n-1` sector | `n=9`: last (1 flat) and largest (81 flats); `n=10`: last (1) and largest (200); deficits `2^36`, `81·2^36`, `2^45`, `200·2^45` real states, each exactly `orbit × tasks × states/task` | `counts_ok = false` in all `4` |

## 7. Outcome branches

X (instrument integrity) = **pass**. T10: W = verified, M = **equal** (`V10 = F_1^2 = 1/4`), A = **ALIGNED** → **B10-3**. T9: W9 = verified, M9 = equal → **B9-2**.
Every gate and plant is in its stated verdict region. One deviation was frozen in advance (Amendment 1: `n = 10` P2b flips an orbit); two development runs (G2, G3-real) preceded their runs of record (disclosed in the amendment).

## 8. What is and is not established

**Established (exact, independently checked):**
- `F(|K_5^(3)>) = 1/2` (two exhaustive methods). `F(|CCZ>^{⊗3}) >= 729/4096` and `F(|K_5^(3)>^{⊗2}) >= 1/4`, each with an explicit certified stabilizer state, exact overlap.
- The `n = 10` instrument value `1/4` equals the product value `(1/2)^2`. The brief's possible non-multiplicativity (`1/4` vs `625/4096`) came from `25/64` being a sector value; it is gone.
- Both programs' "Total states covered" lines were closed-form constants; the witness variants replace them with device-executed counts, which equal the closed forms exactly.

**Strength of "no better state" (the upper bound):**
- (a) The exhaustive search with its reductions: real reduction and half-split are proofs by hand (prereg §1) tested exactly at `n <= 8` (full complex at `n <= 6`; half-split whole-sector at `n <= 8`) and per task at `n = 9, 10`; the quotient exactly at `n <= 9`, sampled at `n = 10` (plus the exact weight and orbit-table identities); Cauchy-Schwarz is one line. This is the branch's "reductions tested at small `n`" strength, with `n = 10` itself sampled, not exhaustive.
- (b) The alignment route: `K_5^(3)` ALIGNED by `stab_align_exact.cpp`, and the cited theorem (BBCCGH Theorem 3 as the repo quotes it) gives `F(K_5⊗K_5) = F(K_5)^2 = 1/4` with no search. **Labelled unverified here:** I did not re-read the paper (no network) and I did not build an independent full alignment check; G6 rests on one program (with its mutation plant), and the `n = 5` independent Python verifier in the repo checks only ranks `0, 1` and `F`.
- Not tested: a second GPU or a CPU run of the `n = 9, 10` searches (the CPU cross-check exists only to `n = 6` in `STABFID-2`); the instrument is one device class (integer output, so `M-DEVICE-CLASS` should not bite, but it is untested).

**Not claimed:** novelty of anything here; no non-multiplicativity was found.

**Housekeeping for the lead (not done here, originals untouched):** the headers of `stabfid4_n9_cuda.cu` and `stabfid5_n10_cuda.cu` print wrong `|S_9|`, `|S_10|`, and `25/64`;
`STANCE.md`'s "`n = 10` (`|K_5^(3)>^2`, `1/4`)" can now cite this file; the `partial-sector` `prune` lines in the raw log (e.g. in the single-sector G3 and plant runs) compare a sector to a bound it was not meant to meet and are not gate quantities.

## CORRECTION 2026-11-29 (appended; the lines above are unchanged)

- Line 109 ("BBCCGH Theorem 3 as the repo quotes it") cites the alignment theorem of Bravyi et al. (arXiv:1808.00128) by the wrong number. It is **Theorem 5** (in both arXiv v1 and v2); Theorem 3 there is the lower bound on the stabilizer rank of `|H>`. Theorem 5: stabilizer-aligned states are multiplicative, and a non-aligned phi gives `F(phi (x) phi*) > F(phi) F(phi*)`.
- No number, gate, branch or verdict in this file changes. (The same correction is appended to `STABFID45_PREREG.md` and `STAB_ALIGN_PREREG.md`.)
