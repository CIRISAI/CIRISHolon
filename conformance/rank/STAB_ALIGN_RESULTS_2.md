# STAB-ALIGN Results 2 — the Rust instrument, the plants, and the first n = 7 orbits

*Dated 2026-11-30. Judges the stakes of `STAB_ALIGN_AMENDMENT_2.md` (`cffc776`). Instrument:
`engine/crates/holon/src/stabalign.rs` and `holon-stabalign` at `7907f4d`. Ledger:
`conformance/rank/stab_align_n7_ledger.tsv` (20 lines). All runs were one core, through the scheduler.*

## The finding

Two of the eleven non-zero n = 7 cubic orbits are fully enumerated, and both are ALIGNED. No orbit is
VIOLATED. The Rust module reproduces every frozen n <= 6 result. No state that is not aligned was found at
n = 4, 5 or 6, so the detector has been fired only by mutated instruments, not by a genuinely non-aligned state.

## S-A: n = 7

| orbit (packed rep.) | shards in | F | verdict | A_r, r = 0..7 | margin^2, r = 0..7 |
|---|---|---|---|---|---|
| 1 (CCZ x `+^4`) | 4 of 4 | 9/16 | ALIGNED | 128, 256, 512, 1024, 2048, 3072, 5120, 9216 | 2/81, 4/81, 8/81, 16/81, 32/81, 4/9, 50/81, 1 |
| 36 (`x0x1x4 + x0x2x3` type) | 4 of 4 | 1/2 | ALIGNED | 128, 256, 512, 768, 1280, 2304, 4352, 8192 | 1/32, 1/16, 1/8, 9/64, 25/128, 81/256, 289/512, 1 |
| 656 | 12 of 16 | 1/2 (so far) | no verdict (4 shards owed) | 128, 192, 320, 576, 1088, 2112, 4160, 8192 | 1/32, 9/256, 25/512, 81/1024, 289/2048, 1089/4096, 4225/8192, 1 |

**Coverage: 2 of 11 orbits complete.** The rule fixed in the amendment (20 shards, canonical order) stopped
the run there. The nine orbits not started and the four open shards of orbit 656 are owed. They are cheaper
than the amendment's pricing: a shard seeded with the earlier maxima took 0.07 to 0.7 s once shard 0 of an
orbit had set them (shard 0 itself: 63 s, 36 s, 18 s). The command to resume is
`holon-stabalign n7shard conformance/rank/stab_align_n7_ledger.tsv PACKED K`, one shard per scheduler job,
for packed 656 K = 16 (four more), then 32840, 33424, 36864, 36880, 656576, 656640, 138371997, 34871296 at
K = 16. The heaviest orbit's unseeded shard 0 of 16 took 281 s in the timing probe, so its first shard is the
one to watch against the 600 s limit. Extending the run is a change to the coverage rule and goes in a dated
amendment first.

Both orbits have F >= 1/4, so by the Corollary 4 cited in the amendment their alignment follows without
enumeration: the enumeration is a consistency check on the engine, and it agrees. The earlier unsharded
timing runs (247.5 s and 119.0 s) gave the same maxima as the ledger.

## S-B: the Rust re-derivation of n <= 6

Met. In the test run of `06bef17` (20 passed, 0 failed, release, 380 s), `F` and the per-rank ratios of all
thirteen states of the referee fixture equal the C++ values (n = 4, 5, 6 in two tests), the verdicts are all
ALIGNED, and the orbit sizes are those of the frozen text (n = 4: 1, 15, 16; n = 5: 1, 155, 868; n = 6: 1,
1395, 54684, 166656, 357120, 468720). Also in that run: the pruned search equals the exhaustive one, the
exhaustive subspace counts equal the symplectic Gaussian binomial (n = 2..5), the Pauli table and product signs
equal explicit operator application, the pure-state level equals `brute_fidelity` over all stabilizer states
(n = 2..5, and a non-phase real state), 150 sampled real three-qubit states are aligned, CCZ gives the
prereg's maxima, and shards compose to the unsharded maxima.

## S-C: the plants

Instrument plants fire at every n: P-NEG (rank factor removed), P-MOVED (threshold at 999/1000 of the top
margin), P-SKIP (a rank never evaluated), P-PLUS (plus sign only), P-TRUNC (truncated list, n <= 5) and P-CORR
(a flipped sign) each changed the verdict or a reported maximum at n = 4, 5 and 6. P-NEG also fired on the
three n = 7 orbits above (ranks 0 to 6 flagged each time). P-PLUS needed a non-phase real vector to fire at
n >= 5: every maximum of every phase state in the list is carried by the plus sign. The test was revised
twice for that reason, the instrument was unchanged, and the amendment records it.

State plants: **none found.** Hill-climbing on the largest margin^2 below rank n over integer real vectors
found none at n = 4 (541,341 and 884,979 evaluations), n = 5 (52,779) or n = 6 (219); the best margin^2 was
0.6839 to 0.6859 against 1. S-C is judged on the instrument plants, as the amendment says.

## What now stands, and what is owed

Stands: exact-integer alignment is verified, with the Rust instrument of record and the C++ as referee, for the
thirteen n <= 6 states and for two of the eleven n = 7 cubic orbits (packed 1 and 36). By Theorem 5 of
Bravyi et al. the stabilizer fidelity is multiplicative over tensor products of these with any aligned state.
The orbit count at n = 7 (12 including zero) is confirmed by Burnside over the classes of GL(7,2) and by an
invariant table.

Owed: nine n = 7 orbits and four shards of orbit 656; a genuinely non-aligned state at n >= 4 to fire the detector
on a real violation (none found in the bounded search); and the n = 7 orbits whose F < 1/4, if any, where the
enumeration would be the only evidence.
