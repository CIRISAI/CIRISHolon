# S1P results: cells in three axes on the cycled beat

Contract and stake `SPEC_S1P.md` (daf73124, frozen after one adversarial review and committed
alone). The kernel change is in `src/60_walk3.wat` and `src/70_acuity3.wat` (hand-written), the
table `src/62_table3p.wat` (generated), the referee in `holon-closure/src/walk3.rs` and
`holon-kernel-ref/src/kernel3.rs`, pins `pins3p.json`. Run 2026-12-02.

**Branch (b): 6 of 7 gates green, Q5 red; 7 of 7 plants caught. S1 runs on the cycled beat, bit for
bit with the referee, and the original is untouched: its pins regenerate byte-identical and its
gate is 9 of 9. The simple coarse law is not yet the horizon's at frame 12: the fine second
moments are `1.102`, `1.156` and `1.099` times the coarse value, against a band of `[0.90, 1.10]`.
The coarse law gains its next term before anything is built on it (campaign 106).**

```
Q1 bits: PASS
Q2 the original stands: PASS  (gate3.mjs 9 of 9 and byte-identity of regenerated pins3.json / 61_table3.wat are run separately)
Q3 conservation: PASS
Q4 the derived table: PASS  (|VP192-VP96|/VP192=1.357e-4 vp_bits in binary x1)
Q5 fine meets coarse: FAIL (script=straight3p/coarse12p frame=12 field=fine/coarse m2[0] got=1.102170133311396 want=in [0.90, 1.10]; fine/coarse m2 at frame 12: 1.1022, 1.1560, 1.0986)
Q6 acuity, one holon: PASS
Q7 regime: PASS  (imports=0 pages=496->496; earlier gates (gate.mjs, gate3.mjs, ...) are run separately)
S1P: 6 of 7 gates green
Q8 cost: wasm_bytes=108614 us_per_fine_cycled_frame=1565.8 (best of 5 over 12 frames)
Q8 VP/V: 0.417794 (VP=0.0659894947195571, V=0.1579474209528083; pinned ratio=0.417794)
Q8 cycled fine m2 at frame 12: 41.89343051, 43.93951730, 41.75881836 spread=0.052221
Q8 original fine m2 at frame 12: 91.52936660, 92.07732699, 93.01650106 spread=0.016248; equal to pins.orig12_m2 by bits
```

```
baseline red set (allowed for every plant): Q5
CAUGHT third_order_as_first: red Q1,Q5,Q6 (named Q1; allowed Q1,Q5,Q6)
CAUGHT replay_by_count: red Q1,Q5,Q6 (named Q6; allowed Q6,Q1)
CAUGHT s1_1_for_s1_2_r1: red Q1,Q5,Q6 (named Q1; allowed Q1,Q5,Q6)
CAUGHT vp_bits_one_bit: red Q1,Q4,Q5 (named Q4; allowed Q4,Q1)
CAUGHT coarse_reads_V3_while_cycling: red Q1,Q5 (named Q1; allowed Q1,Q5)
CAUGHT cycle_after_first_frame: red Q2,Q5 (named Q2; allowed Q2)
CAUGHT init_keeps_cycle3: red Q2,Q5 (named Q2; allowed Q2)
plants3p: 7 of 7
```

## Against the original

| | original frame | cycled beat |
|---|---|---|
| spread rate, cells squared per frame squared (`V`, `VP`) | `0.157947` | `0.065989` (`0.4178` of it) |
| fine second moments at frame 12, per axis | `91.53, 92.08, 93.02` | `41.89, 43.94, 41.76` |
| their spread (largest over smallest, less one) | `1.6 %` | `5.2 %` |
| fine over coarse at frame 12 | `1.006, 1.012, 1.022` | `1.102, 1.156, 1.099` |

The cycled walk spreads at `0.42` of the original's rate, as BEAT-CYCLE-1's slow nodes said it
would, and from this start its three axes are less even than the original's, not more. The
excess over the coarse law is about 4 to 6 half-cells squared on every axis in both walks' units
(`0.5` to `2.0` in the original): a term that does not grow like the frame count squared, which
weighs more here because `VP` is smaller.

`VP` by the midpoint rule: `0.065998447` at 96 points per axis and `0.065989495` at 192, differing
by `1.4e-4`; the three axes agree to rounding.

The earlier tiers' gates are green on the joined kernel (S0 9, S1 9, S2 8, S3 7, S4 8, S1R 6).
`ci-gates.sh` runs `pin3p`, `pins3p.sha256` and `gate3p.mjs`, requiring Q1 to Q4, Q6 and Q7.

Not ported, as staked: the exact integer arm and the device shader. The flavour and the read of
S1R run on the same beat beside this spinor and are not coupled to it.
