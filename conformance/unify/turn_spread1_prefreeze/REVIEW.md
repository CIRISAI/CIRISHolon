**Review of TURN-SPREAD-1 (`conformance/unify/TURN_SPREAD1_STAKE.md`, draft at `0eb58a60`).** I read the stake whole, the record it cites, the instrument at `dd8c9fb6` (`br3ref.rs`, `sixspin_box.mjs`, `ratio_host.mjs`, `drive.sh`, `canon1_L21.txt`, `digests.txt`), `held_reads::beat_from_n` and `split_place_n`, `Carrier::Vc`, and the Lean witnesses. I ran `prereg_audit.py`, which gives ADMITTED. I wrote one scratch copy of the form with a size of turn per axis, a place and any base mode (`/tmp/claude-1000/s/251638134553/scratchpad/ts/form3.mjs`). I ran it only on the box of 33 (tokens `54 b mod 66`, 60 mirror modes) at strength `3/8`, once through grace-sched (159 s). Nothing was run at boxes 15, 21 or 27, at the staked rungs or at the staked strengths.

**Blocking**

**B1. The exponent `n` is read on `r` itself, so the line cannot answer section 1** (section 2, "`n`"; section 6, TWO-SCALE and FIRST).
- What is wrong: `n` is the slope of `ln r` against `ln s`. A power law `r ∝ s^n` with `n > 0` needs `r -> 0` as `s -> 0`. But `r(s = 0)` is about `0.82`, both in the drafter's own table and off the point.
- Evidence, box 33, strength `3/8`, my scratch form (arith):

  | turn | `r` |
  |---|---|
  | three axes, `9.7e-6`, `s = 0, 1/4, 1/2, 1` | `0.8229300, 0.8229270, 0.8229240, 0.8229177` |
  | three axes, `3.88e-5`, same four spreads | `0.8174513 ... 0.8174023` |
  | the spread alone, `3.88e-5 x a_j` | `0.82439` |
  | three axes alike, `1e-7` | `0.82445` |
  | one axis, `3.88e-5` | `1.70e-3` |

- What that means: the spread moves `r` linearly in `s`, by about `1.5e-5` of itself. So `ln(r(0) - r(s))` has slope 1, while the stake's `n` is about `-1.5e-5`. That is in its zero cell for any law the spread could follow.
- Consequence: TWO-SCALE and FIRST say "as a power of the spread", but they can fire only on a jump that has already saturated by `s = 1/4`. They would then name an exponent the data does not carry. ONE-SCALE is set by the baseline at `s = 0`, not by the spread.
- Fix: read the spread's own effect against `s = 0` at the same mode and cell. For example, `D(s) = ln r(s) - ln r(0)`, or `g_1(s) - g_1(0)` over the spacing of the levels at `s = 0`. Take `n` as the slope of `ln |D(s)|`, with its zero cell from the form's own arithmetic, since the per-mode difference cancels the kernel's 12.5 % width. Condition TWO-SCALE and FIRST on `r(s = 0)` as well. Otherwise restate section 1 as "does a three-axis turn keep one scale" and drop the language of an exponent of the spread.

**B2. G-PLACE cannot be built unambiguously, and as written it is likely to go red on its own definition** (section 2, "Places"; section 3, `place=<p>`; section 4, G-PLACE; P-PLACE).
- (a) Unit of place. In the request language, `place` counts sub-steps, not frames (`beat_from_n` with `split_place_n(place, 15)`). In ODD-PLACE-1 the record's "place 1" means after the first half-step. "The beat started at frame `p`" is `Carrier::Vc { start: p }`, which is sub-step `5p`. State it so.
- (b) Direction. `frame_turn` turns the axis labels of the sub-steps. "The mode `pi^p k`" is not defined there. Checked off the point (box 33; sizes `(1.2, 0.5, 1.3)e-4`; mode `(0, 11, 5)`), arith:
  - Place 1 at `(k, e)` equals place 0 at `k'_a = k_(a+1)` with `e'_a = e_(a+1)`. The six rates agree to `2.2e-16`, and the spin vectors satisfy `v'_a = v_(a+1)`.
  - The other direction, mode `(5, 0, 11)`, gives other levels: `2.7606e-4` against `2.8043e-4`.
  - Fix: write the formula with its indices, for `p = 1` and `p = 2`.
- (c) The image modes cannot be produced. The image of a mirror mode `(0, n2, n3)` is `(n2, n3, 0)`, which is outside the mirror set. `br3ref mirror` hard-codes `k0 = (0, n2, n3)`. `sixspin_box` decodes its key as `(0, n2, n3)` and takes its modes from a kernel `.tab`. The stake needs to name a stage option that takes a list of modes.
- (d) Which levels. "On the referee ... the six levels" is unclear: the referee prints the walk's `E_j` and BREAK-RANK-ONE-3's form without spin (`form_rates`), not the six-spin form that `r` is read from. Name the object.
- (e) The bar. `16 L x 2^-52` is G-EVEN's bar on the walk's energy differences, applied here to levels found by root-solving. My test agrees to `2.2e-16`, so the bar most likely holds. Derive it for this object anyway, and say whether it is absolute or relative.

**Major**

**M1. The mode set and place 0 pick out one orientation of the spread** (section 2, "Boxes", "Places"; the regime).
- The mirror modes `(0, n2, n3)` single out axis 0. They were chosen so that a turn on axis 0 alone keeps the mirror's odd and even pairs.
- Off the point, any turn on axes 1 or 2 removes the two-scale structure: one axis gives `r = 1.7e-3`; three axes alike, or the spread alone, give `0.824`.
- With the spread tied to axes, place 0 pairs the special axis with `a_0 = +1.96e-3`, the smallest component. HAND-5's addendum ties the hand's labels to the read's place (the values turn one place per frame). By B2(b), place `p` with the sizes turned is place 0 on the mode set turned `p` places, so all three orientations are equally the hand's.
- Fix: pool the three orientations, either places 0, 1 and 2 with the sizes turned, or place 0 on the union of the three turned mirror sets. Or state the orientation in the regime and give its reason.

**M2. The line reads the form, and the kernel cannot tell the form's levels apart** (section 2, "The form's levels", "The width"; G-FORM).
- `r` is computed in Node. The kernel enters only through a median within `0.125` of the nearest level.
- In the one-scale regime the five levels lie within a factor of about 1.27 (drafter: `2.539e-6` to `3.234e-6`). So "nearest light level" can map several starts to one level, and `g_1` may never be the nearest to any start, leaving it unheld.
- Fix: match sorted kernel rates to sorted `g_i` one to one, and read the line on the kernel's own `r` as well, with a condition that the two agree. Or state why the form stands as the instrument under the rule that instruments run on the kernel.

**M3. `phi` does not follow from G-FORM's band** (section 2, "The width"), arith.
- The band `[0.875, 1.125]` is asymmetric in log: `ln(1/0.875) = 0.133531` against `ln 1.125 = 0.117783`.
- So `phi = (1/0.875)^2 = 1.306122`, `ln phi = 0.267063`, and `delta_n = 0.385289`, not `0.339850`.
- RANK-RATIO-1's G-FORM ruling covered four starts (`o_1, o_2, e_2, e_3`; the host's `[1, 2, 4, 5]`), not five of the walk's own starts. Cite it as such.

**M4. No plant moves the line's deciding condition** (section 5, P-N).
- P-N checks the host's arithmetic on `n`. Under ONE-SCALE, the forecast branch, `n` decides nothing, and no plant touches the bands of `r`.
- Fix: add P-R. With `g_1 x 1/20` at every line cell the line must leave ONE-SCALE; a second plant should put `r` into the middle band and expect BETWEEN or R-NOT-READ.

**M5. G-REPLAY's starts are not stated** (section 4).
- RANK-RATIO-1's tables in `canon1_L21.txt` (`C0 ... C2x34`) were written with the default MIRROR-1 starts (`drive.sh`'s `mir`, no `own=1`). This stake's cells use `own=1`.
- If the replay runs with `own=1`, 0 of 9 digests can match. Say that G-REPLAY's requests are written without `own=1`.

**Minor**

- **S1.** `r` names both the rung index and the ratio. G-BITS "at the cell `r = 1`" is ambiguous. Rename the rung index.
- **S2.** `a_j` is taken "from the three printed `X_j`", but there are two printings: 15 digits in `HAND5_ELECTRON_RESULTS.md` and 17 in `ELECTRON_staked_lam1.txt` line 4. Name the source and print the three IEEE bit patterns of `a`. The values are checked: `+1.963172e-3`, `-1.763707e-2`, `+1.567390e-2`, spread `3.3311e-2`.
- **S3.** Say which band holds `r = 0.1` and `r = 0.5` exactly; a closed middle band fits "from 0.1 to 0.5".
- **S4.** The title says "at the hand's three sizes". The run uses the hand's ratios at turns about 1,000 times smaller than `X` (`eps L = 3.2e-4` to `1.3e-3`, against `X L` near `0.45`). Say "the hand's spread".
- **S5.** P-ONE convicts only if `b` is not one rate. That is on the record for the one-axis turn only (MIRROR-1 P5). State it, or plant a built two-rate series.

**Notes**

- **N1.** At `s = 0` the carrier is the walk at mode `(1 + eps) k`, block diagonal included (`driven_frame_scaled_mode`). Put that in section 0; the `r` of about `0.82` at `s = 0` is that walk's read.
- **N2.** The drafter's arithmetic in "Seen" sits on the staked box of 21 and two staked rungs (`1.526e-5`, `6.104e-5`); only the strength is off the point.
- **N3.** In the hand's view (`eps_j = X_j`) the light rates are about the size of the heavy one. "Heavy = the largest" becomes unclear there, and the root seeds (radius `30 x 1e-3`) may not converge. Print whether they do.
- **N4.** Wording: "may" at lines 180 and 200. "inputs" at line 244 refers to the paper's measured values; "the measured values" is cleaner.
- **N5.** Checked correct (arith):
  - the rungs, the eps L values, the token tracks and the count of 62,208 requests;
  - `Gamma_b`'s closed form;
  - the measured ratios: `1.9793e-3`, `5.0388e-2`, `4.7467e-3`; at M_Z `1.9775e-3`, `5.0327e-2`, `4.7469e-3`; Table 6 `1.9787e-3`, `5.0000e-2`, `4.7448e-3`;
  - `m_1/m_2 = 2.2404 / 8.97 = 0.2498` with line Q's `8.97` (CLAUDE.md's `8.96` would give `0.2500`);
  - the BREAK-RANK-ONE-3, MIRROR-1 and RANK-RATIO-1 numbers quoted in "Seen";
  - the witnesses exist, and `kick_proportional_is_turn` takes three separate `m_j`.

**Counts:** B 2, M 5, S 5, N 5.
