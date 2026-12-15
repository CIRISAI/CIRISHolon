# NU-DOSE-1 results: at the record's strength the moving read takes more from the third pattern moving with it

Stake `NU_DOSE1_STAKE.md`, frozen at e2b30e3e; amendments 1 (53011609), 2 (b8f902b8), 3 (62a5b5b2), each committed alone
before its rerun. Run on the processor through the scheduler, one stage a job (`nu_dose1_run/run.sh`, logs in
`nu_dose1_run/logs/`). Kernel: lane R's certified source at 53116cda, sha256 `6e83934a1fb0c82e...`, and its fork with
`kernel/e0_blockm.wat` appended, sha256 `3920bcb84c34108f...`; G-FORK's plant kernel `3b6b3b3e76f2f40a...`; host
`nudose1.mjs` `3ea9f3f312565dff...`; driver `run.sh` `9385ad42bb7e9961...`.

## The finding

**M3 fired DOSE-WITH.** Under one read moving at light's speed across the middle axis, at the record's strength
`h = 2/512`, the walk takes more from the third orbit's member moving with the read than from the member against it:
`G_with = 1.149279335e-4`, `G_against = 1.149278490e-4` a frame, `Delta_3 = G_against - G_with = -8.442e-11`, 772 times the
bar `2 z_G = 1.094e-13`, a part in `1.36e6` of the rate. Under the reading fixed before the run (the dose sets the coupling
to the heavy state; the light mass is the coupling squared over the heavy mass, `TABLE_ROWS1_NOTE.md` section 2), that is
the rule's member: the third orbit carries the mass of the pattern moving with the read, `12 + 6 sqrt 3 = 22.392` times the
lightest, `50.17` meV, and the gap ratio `33.361`.

**The difference changes sign with the read's strength.** At `h/2` and `h/4`, `Delta_3 = +1.771e-11` and `+8.957e-12`, so
there the walk takes more from the member against the read; between those two, the difference scales as `h^0.98`. At
`h = 2/512` a term of higher order in `h` carries it to the other side. The stake's order rule (`p = log2 (Delta(h) /
Delta(h/2))`) has no value across the change of sign; `p' = 0.983`.

## Every line and control

| line | branch fired | numbers |
|---|---|---|
| M3, the third orbit, staked | **DOSE-WITH** | `Delta_3 = -8.442e-11` at `h`; `+1.771e-11` at `h/2`; `+8.957e-12` at `h/4`; bar `1.094e-13` |
| C1, the first orbit, control | WITH-STANDS (holds) | `Delta_1 = +4.187e-5`: the read takes more from the member against it, the lightest; the member with it, the heavy state, keeps `F(512) = 0.9610` against `0.9431` |
| D, the dose law, control | FLAT (holds) | `A_with = 3.108718227e-2`, `A_against = 3.108718139e-2`, D-LAW `3.108723958e-2` both; `|A - D| = 5.7e-8`, `5.8e-8` against `r + 3 z_R = 2.1e-5`; `A_with / A_against = 1.000000028`, beside `2 + sqrt 3 = 3.732` |

Read beside them: the rest row, `A = 3.076172196e-2` against D-LAW `3.076171875e-2`; the first orbit's `A` `3.1145e-2` and
`3.1224e-2` against `3.125e-2`. Under the same reading the first orbit's take goes to the member against the read, the
rule's lightest, and the third orbit's to the member with it, the rule's third: the rule's two signs, at `h = 2/512`. C1 is
the comoving read (the fast pattern with the read is read at the same site every frame) and is a control, not a staked line.

The dose law on a periodic block: the first-order take is the plane's share of the pattern, `f (1 - f c^2)`, with no `1 / g`
(FLAT), as MOVING-READ-1's B-NOT-G found; the single pass that carries `1 / g` is not held by a periodic block.

## Gates (run in order; each green, each plant convicted)

| gate | read | plant |
|---|---|---|
| G-FORK | 6 blocks bit-equal at `a = (1,1,1)`; the certified kernel's 363 function bodies byte-equal in the fork (366) | `B_0`'s first entry negated: differs on all 6 |
| G-REPLAY | 64 frames byte-equal at V-C `L = 12` and the frame `L = 16` | the plane moved one cell at frame 0: differs |
| G-REF | 32 of 32 `B_m` bit-equal to the certified `B_0` at base `(k0, k1 + q_m, k2)`, three blocks | `a = (1,1,0)`: differs at 31 of 32 |
| G-CPT | `|B(-k1) - B(k1)^T| <= 1.1e-16`, bar `1.78e-14` | no transpose: `0.77`, `1.41` |
| G-MODE | each member returns at its period (deviations `7.8e-16` to `1.53e-14`, bars `3.6e-14` to `1.7e-13`), none earlier; `v1` as tabled to `1e-12` | third with at `m = 3`: no return at 6 |
| G-ZERO | `max |F - 1| <= 2.3e-13` at `h = 0`, bar `7.3e-12` | `h = 2/512`: `5.7e-2` |
| G-RANGE | `F(512) >= 0.9413` for every staked series | start scaled by `2^(-1/2)`: `F(512) = 0.236` |

## Disclosed

- Before the freeze, the reviewer's model off the staked point gave a third-orbit difference of one sign growing as about
  `h^2.8` (`nu_dose1_prefreeze/REVIEW.md`).
- Amendment 3: G-RANGE printed `F(512)` at the staked point before M3 was read (third orbit with `0.942505148`, against
  `0.942502005`), so M3 was read knowing the end-point fidelities; M3 reads the slope over frames 64 to 512, as staked.
- Amendments 1 and 2 fixed a host draw and an underived return bar; amendment 3 an underived plant. Each states what was seen.

## What this gives the row

The walk itself, under the read the record puts across the middle axis, takes more from the third pattern moving with the
read at the record's strength, the member the rule writes (`w = 1`), and more from the first pattern moving against it,
the rule's lightest. The difference in the third orbit is a part in `1.36e6` of the rate and turns over between `h` and
`h/2`. Owed (campaign 118): the single-pass take, on a carrier that is not periodic along the read's line (lane L), where
the dose's `1 / g` lives; and what fixes the read's strength at `h = 2/512` in the take's sign.

## Prior art

Discrete-time walks with antiparticles: D'Ariano, Mosco, Perinotti and Tosini, arXiv:1603.06442; Mlodinow and Brun,
arXiv:1802.03910 (search summaries, `NU_MEMBER_NOTE.md`). The walk is Cedzich, Joye, Werner and Werner's (paper 2). The
comoving read of C1 and the Zeno effect: no match read for this note; `PRIOR_ART.md` is checked before any page uses it.
