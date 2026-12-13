# MIRROR-1 stake: adversarial review before freeze

Stake reviewed: `conformance/unify/MIRROR1_STAKE.md` at `e408c5d4`. Read with: `MirrorKeeps.lean`, `SixCopies.lean`,
BREAK-RANK-ONE-3's stake, amendments 1 and 2 and results, `mirror1_prefreeze/mirror.mjs` and `tilt.mjs`,
`ODD_PLACE1_STAKE.md` and its review, and `br3ref.rs` in `wt-s1xbr3` (working copy, which already carries an
uncommitted `mirror` subcommand), with the frozen `moving_read.rs` (`up_along`, `Block`) and `held_reads.rs`
(`beat_from_n`) and `one_read.rs` (channel (a)'s Kraus form).

Every number below was computed off the staked point: boxes `L = 15` and `27` (and `L = 9, 18, 33` for counts), turns
`1/300`, `1/375`, `1/750`, `1/1500`. Nothing was computed on `L = 21` or at `1/1024`, `1/512`, `1/256`. Scratch
scripts, Node only, kept outside the repository: `geom.mjs` (conjugation, levels by branch, the unpaired copy),
`pole.mjs`, `diag.mjs` (each start's weight on the read's vectors), `toy.mjs` + `drive.mjs` (a toy of the whole block,
below). Every run went through `grace-sched` at `--peak 0.5`.

**The toy.** One block at a mirror mode: the `2L` momenta `k + q (1,1,1)`, `q = 2 pi m / L`, a spin each; the beat of
`mirror.mjs` at each momentum (SU(2) as `w - i v.sigma`); the base moved back two copies; channel (a) exactly as
`one_read.rs` writes it (`K0 = 1 - (1 - e^(-h/2)) P`, `K1 = sqrt(1 - e^(-h)) P (n.sigma)`, `n = (1,1,1)/sqrt 3`) on
one half-cell site a beat, `x_b = 2 ((27 b) mod L)`; read first, then the walk; density matrix; `F(t) = <psi|rho|psi>`;
rates fitted over beats 64 to 512 as `rate_fit` fits them. AS1's tokens and the kernel's position phases are not
copied, so the toy reads orders and which start touches what, not the kernel's values. Starts built as the stake and
`br3ref mirror` build them, in two gauges (the frozen `up_along`, and phases set by `<u_0|u_c>` real positive). The
two gauges give the same rates to three figures at every mode tried.

## Verdict

**Do not freeze as is.** Claim 1 holds for the pairs `+-1` and `+-2`: copy `-j`'s beat is copy `j`'s conjugated by
a half-turn about the one direction whose `3k` is not a whole turn, to `1e-12`, at 72 of 72 mirror modes on `L = 15`
and 108 of 108 on `L = 27`. The rest fails in three ways. (1) The six-copy block has no exact mirror: copy 3 has no
partner, and at a turn its beat is not mirror-symmetric at first order. In the toy that copy gives the even three a
direct, second-order reach of the same size as the odd pair's, so R-TWO-LAWS and Q-TWO-LAWS fail for a reason the
stake never names. (2) The mirror belongs to the branch the turned step is built on, not to the walk. On
BREAK-RANK-ONE-3's own branch the same modes have no mirror. (3) Line K cannot fail, and plants P6 and P7 cannot
convict under outcomes the stake allows, while line Q has no plant at all.

## BLOCKER

**B1. Copy 3 breaks the mirror at first order, and through it the read reaches the even three directly at second
order. On the stake's definitions the forecast's two laws fail for that reason.**
- The block's six copies sit at `k_1 = 2 pi c / 3`, `c = -2 .. 3`. The mirror `c -> -c (mod 6)` sends copy 3
  (`k_1 = 2 pi`) to itself. Its mirror image would be at `k_1 = -2 pi`, which is a different beat once `eps != 0`:
  the turned step is not periodic in `k_1`. So `B_3 != R B_3 R^-1`. `geom.mjs`, eps `1/300`: `|B_3 - R B_3 R^-1|`
  (quaternion components) has median `6.28e-2`, max `2.15e-1` on `L = 15`, and median `1.56e-1` on `L = 27`. That is
  first order in the turn. For `c = 1, 2` the same difference is `<= 1e-12` at every mode.
- Copy 3's spin stands 3 times as far from the middle copy's as copy 1's does (`diag.mjs`, `L = 15`, mode `(0,0,2)`,
  eps `1/750`: `1.78e-2`, `3.56e-2`, `5.34e-2` rad for `c = 1, 2, 3`). Its tilt is not cancelled by any partner. Every
  mirror-even start contains some copy 3, so every one carries weight of order `eps^2` on the read's opposite-spin
  vector `s0 (x) chi_perp`. That is the vector through which the stake says the odd pair alone is reached. Weights
  at that mode: `o_1 2.64e-5`, `o_2 1.06e-4`, `e_1 9.73e-5`, `e_2 1.47e-6`, `e_3 9.71e-8`. Each grows by `x4` when the
  turn doubles. On `L = 27` at `(0,2,9)` the even start that carries copy 3 has `1.31e-5` against `o_2`'s `1.42e-5`.
  Weight on `s0 (x) u_0` is `eps^4` (`9e-9 -> 1.43e-7` per doubling, `x16`), as the stake has it. The direct channel
  it misses is the one through copy 3.
- What the toy gives (`L = 15`, strength `1/2`, eps `1/1500, 1/750, 1/375`):

  | mode | `O` | `V` | `p_O` | `p_V` (each doubling) |
  |---|---|---|---|---|
  | `(0,0,2)` | `4.51e-6, 1.80e-5, 7.12e-5` | `3.51e-6, 1.48e-5, 6.96e-5` | `2.00, 1.98` | `2.08, 2.23` |
  | `(0,0,8)` | `2.53e-6, 1.02e-5, 4.09e-5` | `2.06e-6, 9.30e-6, 4.94e-5` | `2.01, 2.00` | `2.17, 2.41` |
  | `(0,1,5)` | `7.24e-7, 2.89e-6, 1.15e-5` | `5.80e-7, 2.82e-6, 1.96e-5` | `2.00, 1.99` | `2.28, 2.80` |
  | `(0,3,0)` | `1.38e-7, 5.59e-7, 2.24e-6` | `1.59e-7, 1.23e-6, 1.42e-5` | `2.02, 2.00` | `2.95, 3.53` |

  `V` is led by the even start that carries copy 3 (`e_1` at `(0,0,2)`: `3.43e-6, 1.43e-5, 6.42e-5`, `p = 2.1`). At
  every mode `O / V` is between `0.16` and `1.3`: the two groups sit at one scale. In the toy the R line would read
  R-ONE-LAW or R-OTHER, and section 7 would then state "1 turn gives 1 light scale" because of a copy with no
  partner, not because of the walk.
- **Smallest fix.** Name copy 3 as the unpaired copy in section 0 and as its own group in section 2. The mirror acts
  exactly on 5 of the 6 copies. Define the even group as the mirror-even vectors off `b` **and** off `|3, u_3>`, two
  dimensions (`e_0`-like and the two pair sums, less `b`). Give copy 3 its own start and its own printed rate. Then
  restate the forecast: the read reaches copy 3 directly, with a spin angle `3x` copy 1's. Restate lines R and Q on
  the two even starts that do not carry copy 3, or add a third group to each line. Add to G-EVEN an exact check of
  what it now leaves out: `|B_c - R B_-c R^-1| <= bar` for `c = 1, 2`, with copy 3's defect printed.

**B2. The mirror is a property of the branch on which the turned step is built, and the stake calls it the walk's.**
- A step of `3 (1 + eps)` half-cells is built per momentum with the representative of `k` that the block is given
  (BREAK-RANK-ONE-3, section 2: "`k` as `mode_k` gives it and `q` over `[0, 4 pi)`"). Moving the base back
  `(4 pi / 3)(1,1,1)` changes the representatives of copies 4 and 5 by `-4 pi` in `k_1`. At `eps != 0` that is a
  different operator. "At `eps = 0` it is the same block" is true, and only at `eps = 0`.
- `geom.mjs`, eps `1/300`, the same mirror modes. On BREAK-RANK-ONE-3's branch (`j = 0 .. 5` from the base) the levels
  are `E_j / E_1 = 1.000, 3.997, 8.985, 15.950, 24.875` (`L = 15`) and `1.000, 3.997, 8.984, 15.947, 24.867`
  (`L = 27`): `j^2` from one end. No pair is degenerate, so there is no mirror. On the middle branch they are
  `4, 1, 0, 1, 4, 9`. The levels are second order on both branches. That comes from the turned direction standing
  perpendicular to the beat's one axis at these modes, not from a mirror. The six-level form depends only on the
  multiset of levels, so its rates differ between the branches: `{0,1,4,9,16,25}` against `{0,1,1,4,4,9}`. For
  BREAK-RANK-ONE-3's straight-line split the multisets differ only by a shift, which is why that stake did not see
  this.
- **Smallest fix.** Name the carrier for what it is: T(eps) on the branch centred on the middle copy,
  `k_1` in `[-4 pi / 3, 2 pi]`. Give the record's reason for that branch, or read both branches. In the lead's own
  words, "why not both and compare?": a line M on BREAK-RANK-ONE-3's branch at the same modes and rungs, whose
  forecast has no degenerate pair. Section 7's "the walk gives the light copies two laws" becomes "the walk on the
  centred branch".

**B3. Line K cannot fail, plant P6 cannot convict under the forecast, plant P7 cannot convict under R-ONE-LAW, and
line Q has no plant.**
- K-KEPT needs `|ln F(512)| <= 5.457e-12` for both odd starts at every mode-rung. The stake's own seen arithmetic
  (`u_1` and `u_-1` `3.42e-2` rad apart) puts weight of order `eps^2` of each odd start on the read's plane at beat
  0 (`diag.mjs`: `2.64e-5` at `L = 15`, eps `1/750`). The first read takes about `s` of that. So K-WORN is fixed by the
  definitions and the disclosed arithmetic before any run. In the toy every odd start loses `1e-7` to `1e-5` a beat.
- P6 builds the odd pair as sums. Those carry `1/3` of their weight on `b` and are worn harder. If the unplanted read
  is K-WORN, which is the forecast, P6 leaves line K on K-WORN, and by section 4 that plant has failed. The stake
  blocks itself under its own forecast.
- P7 squares the rung labels, which halves both `p_O` and `p_V`. If the unplanted read is R-ONE-LAW, which is what
  the toy gives, the planted read is still R-ONE-LAW and P7 fails.
- Line Q has no plant. Section 4 lists P1 to P7 for five gates and lines K and R.
- **Smallest fix.** Make K quantitative or fold it into R. For example, K-DIRECT if `O` is within `3f` of
  `Gamma_b w_o`, with `w_o` the odd pair's weight on the read's plane at beat 0 from the referee's `u_c`; otherwise
  K-OTHER. With that, P6 (sums) moves the line. Replace P7 with one that moves every branch: `V` multiplied by
  `eps^-2` before the fit, which takes TWO-LAWS to ONE-LAW and ONE-LAW to OTHER. Add P8 for Q: `O` multiplied by
  `Gamma_b(s)^-2`, which takes `(1, -1)` to `(-1, -1)` and `(1, 1)` to `(-1, 1)`.

## MAJOR

**M1. Section 0 and the witness lines say that the mirror commutes with the walk and with the read. Neither holds as
stated.**
- The walk: false at copy 3 (B1), and false for the block's other `L/3 - 1` momentum orbits. The mirror `q -> -q`
  about the middle copy sends orbit `m` to orbit `-m`, whose angles along the two whole-hop directions differ.
- The read: `K0 = 1 - a P` commutes with the mirror on the six copies, since both spins are read. `K1 = sqrt(1 -
  e^(-h)) P (n.sigma)` does not. A half-turn about `e_3` takes `n = (1,1,1)/sqrt 3` to `(-1,-1,1)/sqrt 3`, not to
  `+-n`. Channel (a) is a two-Kraus channel, not the rank-one linear read `x - (1 - keep) phi(x) r` of
  `MirrorKeeps`.
- `MirrorKeeps` therefore fails on three hypotheses, not one: `hc` (copy 3, the other orbits), `hφ` (spin turned),
  and the form of the read. "The hypothesis of these that the run constructs is `hφ`" reads as if the run builds
  `hφ`. It builds the case off it. On the six copies the half-turn squares to `-1` in SU(2), so the mirror is `-i R`
  (or `i R`), and "odd" and "even" are fixed only once that phase is fixed by `b` being even. State it.
- Fix: rewrite section 0's last bullet and the hypothesis paragraph with the three failed hypotheses and the phase
  convention. The stake does not test what the spine proves, since every theorem's hypotheses fail on the carrier,
  so M-SPINE-UNREAD is answered once this is stated correctly.

**M2. `Gamma_b(s)` is not the odd pair's read rate, and line Q's cells assume a power law the toy does not show.**
The odd pair is reached through `s0 (x) chi_perp`, which lies in the *other band*. It is detuned from band `+` by the
mode's band gap, and it is read with `K1` spin flips. The odd pair's rate is then a function of `s` and of the gap,
not `Gamma_b` to a power. Toy, `L = 15`, eps `1/750`, strengths `3/4, 1/2, 1/4`:

| mode | `O` | `V` |
|---|---|---|
| `(0,0,2)` | `3.45e-5, 1.80e-5, 7.56e-6` | `2.75e-5, 1.48e-5, 7.56e-6` |
| `(0,1,5)` | `5.58e-6, 2.89e-6, 1.21e-6` | `4.43e-6, 2.82e-6, 2.58e-6` |
| `(0,0,8)` | `9.04e-6, 1.02e-5, 6.67e-6` | |
| `(0,3,0)` | `4.58e-7, 5.59e-7, 3.96e-7` | `8.01e-7, 1.23e-6, 2.02e-6` |

The toy's own `Gamma_b` was not printed. With the record's `Gamma_b` ratio (`ln(Gamma(3/4) / Gamma(1/4)) = 1.372`, box
of 12) as the scale, the toy gives:
- `(0,0,2)`: `q_O ~ 1.1`, `q_V ~ +0.9`.
- `(0,1,5)`: `q_O ~ 1.1`, `q_V ~ +0.4`.
- `(0,0,8)` and `(0,3,0)`: `O` is not monotone in the strength, `q_O ~ 0.2` and `0.1`.
- `(0,3,0)`: `q_V ~ -0.7`.

So the median `q` lands in different cells by mode, and `V` is not frozen where copy 3 leads it. Fix: print each
start's weight on `s0 (x) chi_perp` and on `s0 (x) u_0` at beat 0, from the referee. Fit `O` against
`1 - e^(-h)` as well as against `Gamma_b`. Stake Q on per-mode counts by cell, as BREAK-RANK-ONE-3's Q-FROZEN did
("at every included mode"), not on one median.

**M3. Section 7's "three scales from one turn and one read, each step down a square of the turn" does not follow from
the forecast's laws.** Under the forecast, heavy goes as `Gamma`, odd as `kappa Gamma eps^2`, even as
`C^2 eps^4 / Gamma`. The second step is `(C^2 / (kappa Gamma^2)) eps^2`: it carries `Gamma^-2` and a mode
coefficient, so it is not a square of the turn alone. With the stake's own seen numbers on `L = 15`
(`E_1 - E_0 = 4.45e-4` at `1/256`, so `C ~ 29`; spin angle `3.42e-2`, so `kappa ~ 1.6`) and `Gamma ~ 0.14`, the
ratio `V / O` is about `2.7e4 eps^2`. That is `0.4` near the top rung, so the two groups are within a factor of 2.5
inside the staked range. In the toy they are within a factor of 6 everywhere. Fix: state the scales as the three laws
with their coefficients. Drop "each step down a square of the turn", or keep it only as the exponent statement
(`2` and `4`) with the coefficient printed beside.

**M4. The fit and the inclusion depend on the size of the rate being fitted, and some outcomes have no branch.**
- `p_O`, `p_V` pool every included mode over the 3 rungs, and inclusion is set per rung and strength. The smallest
  rates (lowest rung, the `eps^4` starts) are the likeliest to miss one-rate, so the included set changes with
  `eps` in a way that is correlated with the slope. Fix: fit only modes included at all 3 rungs, or take a per-mode
  slope and its median, as `q` already does.
- "Included when each of its 5 light starts is kept or one rate" lets a kept start (rate about `0`, or negative
  from rounding) into `ln O` or `ln V`. In the first, unfixed pass of the toy, rates at rounding level came out
  negative. Fix: restore BREAK-RANK-ONE-3's NOT-READ branch, checked first on R and Q: a rate that is not finite, or
  is at or under `n eps = 1.07e-14` a beat, fires X-NOT-READ with the mode named. A kept start excludes the mode
  from that line.
- The one-rate halves are `64-256 / 256-512`, while the cited amendment 1 uses `64-288 / 288-512`. Cite it as a
  change or use the amendment's halves.

**M5. Stake and instrument disagree on the zone, and the instrument was written before the freeze without being
disclosed.** The stake says "base moved back two copies, `(4 pi / 3)(1,1,1)`, `j = -2 .. 3`". `br3ref mirror`'s
default is `mid=3`: back `2 pi (1,1,1)`, copies `-3 .. 2`, with the unpaired copy at `k_1 = -2 pi`. The physics is
the mirror image, but G-TURN's "its base is the middle zone's" is then ambiguous, and the plants' "BREAK-RANK-ONE-3's
zone" is `mid=0`. The `mirror` subcommand exists uncommitted in `wt-s1xbr3`. The stake's "Seen before this draft"
must say whether it has been run and what it printed, if anything, before the freeze. Fix: one zone (`mid=2` or the
stake rewritten to `-3 .. 2`), passed explicitly in every call, plus a disclosure line.

## MINOR

1. **R-ONE-LAW is not on cell edges:** `|p_O - p_V| <= 0.5` while Q-ONE-LAW uses cells. `(2.4, 2.6)` is ONE-LAW on
   R, but the analogous pair would be OTHER on Q. Use the same cells on both lines.
2. **Overlap under K-KEPT:** R-OTHER and Q-OTHER fire "or line K fired K-KEPT", but nothing stops R-ONE-LAW or
   Q-ONE-LAW firing at the same time. Order the evaluation: K-KEPT first sends R and Q to OTHER.
3. **The slope precision:** two fits each good to `0.125` give a slope good to `(0.125 + 0.125) / ln 4 = 0.18`, not
   `0.09`. The cells (`0.5`) still clear it.
4. **G-EVEN's bars `1e-12` and `1e-9` are not derived.** Use `n eps` on the phases (`15` sub-steps, `48 eps ~ 1e-14`
   as in `z_R`), and for the split a bar from the smallest `|E_1 - E_0|` the referee prints at the lowest rung.
   `mirror.mjs` reports "within `1e-12`", which is at the bar.
5. **The count of mirror modes is known on paper:** `2 x 3 x 18 = 108` on the box of 21 (every such mode is off the
   cone, since the beat is a turn of `9 k` about one axis and `6 pi n / 7` is never a whole turn there). State it,
   with the split: 54 with the beat's axis along `e_3`, 54 along `e_2`. Boxes `L = 9` and `18` have 0 mirror modes,
   because every such mode is on the cone. That is worth a line, since it shows the class depends on the box.
6. **Gauge (checked, no fault in the referee):** the frozen two-chart `up_along` is regular at `-e_3`. The naive
   one-chart formula in `mirror.mjs`'s style gives `NaN` for the middle copy at 18 of 72 modes on `L = 15`
   (`pole.mjs`). In the toy the frozen gauge and the transported gauge give the same rates to three figures. State
   in section 2 that `u_c` is the frozen `moving_read::up_along`, and that `b` is mirror-even under `-i R` (or
   `i R`) with that gauge.
7. **The read's plane still touches sector 0 after the move:** checked. A shift of `(4 pi / 3)(1,1,1)` puts the phase
   `e^(-i 4 pi m)` on sector-0 sites. AS1's schedule on 21 is `sigma_b = 6 b mod 21`, period 7, with `2 sigma_b`
   a multiple of 6. No fault.
8. **The regime is measurable:** in the toy, at eps `1/1500` (below the lowest rung) and strength `1/2`, every light
   start loses `5e-9` to `4e-6` a beat. The two halves agree within `0.03` for every light start at strength `1/2`
   and within `0.032` at `1/4`, so the rungs are measurable and one rate. The heavy `b` sits at its floor from beat
   ~50 on and is not one rate, which no line reads.
9. **P1 is weaker than BREAK-RANK-ONE-3's** ("at 1 mode or more" against every mode). Harmless, but say why.
10. **Section 7, the K-KEPT bullet** speaks of "the second light scale waits on what breaks the mirror". After B1
    the mirror is broken by copy 3 on every carrier of this stake, so that branch's statement has no case to fire.

## Answers to the brief's questions

- **Claim 1:** true for `+-1`, `+-2` (conjugation to `1e-12`, all mirror modes on `L = 15` and `27`; levels
  `E_2 / E_1 = 3.9975` and `3.9985`). It holds on the centred branch only (B2), and copy 3 breaks it (B1).
- **Claim 2:** the odd pair is reached directly at second order: confirmed in the toy, `p_O = 1.98` to `2.02` at 4 of
  4 modes. It is first order in the read at 2 of 4 modes only (M2). The even three are not reached at fourth order
  only: copy 3 gives them a second-order direct reach of the same size (B1).
- **Does the stake test what the spine proves?** No. Every `MirrorKeeps` hypothesis fails on the carrier (M1). The
  witness lines must say which ones.
- **Line Q's `Gamma_b(s)`:** not sound for the odd pair (M2).
- **Section 7's three scales:** overreaches (M3).

Counts: 3 BLOCKER, 5 MAJOR, 10 MINOR.
