# CELL-BEAT-3: the one adversarial review of the draft stake (`STAKE_DRAFT_as_reviewed.md`, `651fecbf`)

By a fresh agent, before the freeze. The reviewer ran nothing, opened no sealed record and did not open
`third_join1_runs/LOCATE.txt`. Recovered whole from the reviewer's own transcript by the lead session (the message
that carried it was cut after "F3. **What a"); the text below is the reviewer's, unchanged.

FIX-THEN-FREEZE

I ran nothing and opened neither LOCATE.txt nor anything sealed. Every number below is my own arithmetic on printed rows, or is from memory where marked.

**Blockers**

B1. **The bar's own inputs move it about 10 times more than the band allows.**
- In the join the cell enters only through `rhs = a * D / ETA_OBS * |A|` (`wt-third/.../cell_width.rs:42`). So `a_J` is exactly proportional to eta/d.
- eta is entered as `6.1e-10`, to two figures (`THIRD_JOIN1_STAKE.md:100`, `READ_J.txt` line 2).
  - The measured eta, from memory (Planck 2018): `6.12 +- 0.04 e-10`.
  - The rounding alone is about 0.3 %. The 1-sigma error is 0.66 %, which is `8e-3` in `a_J`.
- `N_meas` comes from `H0 = 67.4`, `Omega_Lambda = 0.685`, about 0.9 % uncertainty (from memory). Through `d ln r / d ln a ~ -1.72` (arithmetic on the rows at `1.23667` and `2`), that is about 0.5 % in `a_J`.
- `d` is given to three figures, about 6e-4 in `a_J`.
- The horizon goes as `v^4` (P-H in `THIRD_JOIN1_RESULTS.md:69`), so a 1 % change in the unit Dirac mass is 2.3 % in `a_J`.
- The band `e_a + p c_E` is about `6.5e-4` (2e-4 plus 3.6e-4 x 1.26).
- So which of MEETS or NARROW fires is set by how eta was rounded.
- **Fix:**
  - Stake a band for the bar's inputs, `e_sys = a_J * sqrt((s_eta/eta)^2 + (s_N/(N|s|))^2 + (dd/d)^2)`, with each figure cited.
  - Add a branch E-NEAR: `e_a + p c_E < |c_E - a_J| <= that + e_sys`.
  - NARROW and WIDE then fire only outside the sum.
  - Section 7 states eta at `6.1e-10` in the bar's regime.

B2. **The strength chosen decides the branch, not P=T.**
- The forecast gap (about 1 %) equals the pilot's movement for one doubling of the strengths (`1.2623` to `1.2746`).
- The "standing strengths" are the means of ABSORB-1's ramps, `delta_t = (Phi/T)(1 + t/T)` and `h_t = (2/T)(1.5 - t/T)` with `Phi = 2`, `T = 512` (`ABSORB1_STAKE.md:19`, `NODES_READ1_STAKE.md:22`). They describe that history, not the wall.
- `HeldRatio.first_order_ratio` and `same_ratio_same_held` are exact only for `M = 1 - eps G` with one fixed `G`. That is first order for `Z R`, and even there the ratio carries `(1 - a)`.
- The ratio hypothesis is therefore about the limit of small strength. The ladder only climbs (`3/512` to `3/64`, line 88), so it cannot reach that limit.
- **Fix:** add line E0:
  - extend the ladder down (`3/1024`, `3/2048`) at G = 64;
  - carry the G = 64 to 256 offset measured at `3/512`;
  - extrapolate in a straight line from the three smallest points;
  - gate it on the third point's residual being under `e_a + p c_E`;
  - use E's branches.
- If E stays alone, sections 1 and 7 must say it reads P=T at ABSORB-1's mean strengths.

B3. **The order of freezing.** Header lines 9 to 12 freeze the stake after LOCATE.txt is committed. The text does not forbid other edits once `a_J` is in view. **Fix:** commit this review's fixes before LOCATE.txt lands, and limit the freeze diff to the two slots on line 84.

**Faults**

F1. **Arm C alone was chosen with the pilot in view.**
- CELL-BEAT-2 read four counts (`CELL_BEAT2_STAKE.md:83-89`), and the pilot file prints only C's cell.
- The other three cells are exact multiples of C's (arithmetic): T = (3/4) c_C, W = c_C / 6, O = c_C / sqrt 48.

| pilot row (C's cell) | T | W | O |
|---|---|---|---|
| `1.2623` | `0.9467` | `0.2104` | `0.1822` |
| `1.2746` | `0.9560` | `0.2124` | `0.1840` |
| `1.1191` | `0.8393` | `0.1865` | `0.1615` |

- Only C comes near the join's cell. **Fix:** disclose this in the header and print T, W and O beside line E.

F2. **"The pump equals the turn" depends on how the turn is scaled.**
- `a = delta` sets the pump equal to the coefficient of `Phi_eq`.
- Phi averages 15 over the zone and reaches 24 at the corner (each axis term `4(1 - cos x) + (1 - cos 2x)`, cellbeat2.mjs `phiHost`).
- So `a = 15 delta`, or `a = delta Phi` at a node, has an equal claim to the name.
- **Fix:** in section 2, define the turn as Phi_eq's coefficient and say that choice is part of P=T.

F3. **What a met line is worth (rough arithmetic).**
- Simple candidates:
  - pump over turn in {1/2, 2/3, 3/4, 1, 4/3, 3/2, 2};
  - turn over read in {1, 3/2};
  - counts {C, T}.
- That is about 28 candidates, with cells spread over ln 0.6 to ln 2.0.
- About 0.5 of them are expected to land within 1 % of 1.27 by chance.
- Two near misses from the pilot:
  - Pump equal to the read (2/3 of the turn) gives about `1.06`.
  - Turn equal to the read with a pump of 4/3 of the turn gives about `1.29`, interpolating `pilot_g32_means.txt` `1.1291` to `1.5247`.
- P=T was formed as the nearest candidate. At the numerical band, a chance hit is about 1 in 30, but that band sits under B1 and B2.
- **Fix:** section 7 should give this count and say a met line is one candidate out of about 28.

F4. **`Contact.beat_contracts` covers one order only.** The beat is defined as `Read.read n e (turnZ φ v)` (`Contact.lean:44`), proved at line 88: the turn, then the read. Arm E is the read, then the turn. Witness line 31 and section 0 line 49 say "either order". **Fix:** cite `Read.read_contracts` with `turnZ_dot`, or say the theorem is for the turn first. `CELL_BEAT2_STAKE.md:32` repeats the same claim.

F5. **G1E needs new referee code.**
- `pin_cell_on.rs:47-49` fixes the parameters of H and P, plus `--fork192`. It has no seed-4 mode at arm E.
- **Fix:** name the mode and commit it before the gate. G1's digest check must show the frozen outputs unchanged.
- The ladder's four points and E1 are also off the certified points. Add pins for them or label their prints uncertified.

F6. **The host needs more than one entry in its arm table.**
- `read <H|P>` (`cellbeat2.mjs:207`) prints CELL-BEAT-2's lines B to E against their targets (lines 173-176).
- Line E against `a_J`, the ladder, `delta_J` and E1 are new reader code.
- P10 needs the kernel's `a` separate from the host's, but `pump()` (line 183) and `lengthHost` (line 81) take one parameter set.
- **Fix:** list this code in section 3 and commit it before any read.

F7. **`delta_J` is taken at G = 64 but compared with `a_J`,** while `c_E` is at G = 256. "Outside" is undefined if the ladder is not monotone. **Fix:** shift by the printed G = 64 to 256 offset, and define the non-monotone case.

F8. **Section 7 claims more than the line reads.** It says `delta_J` gives "at which strength the two meet". **Fix:** reword to "where the ladder crosses `a_J` on a straight line, at G = 64".

F9. **The turn at 3/2 of the read is neither derived nor staked in NODES-READ-1.**
- It is the ratio of ABSORB-1's ramp means (`ABSORB1_STAKE.md:19`).
- Taken moment by moment, the ratio runs from 2/3 to 4 over the history.
- **Fix:** cite ABSORB-1 and name the ratio's derivation as owed, next to P=T in section 7.

**Notes**

N1. **The join's `a` and the wall's cell are the same length.**
- The bar is CELL-1's step over three (`THIRD_JOIN1_STAKE.md:115`). Arm C's cell is `2 sqrt(k_C) / 3` (`cellOf`).
- `THIRD_JOIN1_RESULTS.md:52-54` gives `k = 3.66 = (3 x 1.275 / 2)^2`, which agrees. A cell of 1.27 needs `k_on = 0.0762` (arithmetic).
- The join's `a` is also the frame in Planck times (`cell_width.rs:2`). The wall's strengths are per beat, and no line ties the two together.

N2. **The tier at arm E's point works as written.**
- `kind = 1` has no refusal (`SPEC_CELL_ON.md:32-33`).
- The solve is Cramer's rule (lines 60-65).
- At the origin, `det ~ a (a + h)^2 = 5.6e-7` (arithmetic), but the solve's relative condition stays at or below about `1/a`. G8E's bar holds.
- The pilot ran these kinds and orders on the frozen tier with no pins there.

N3. **The plants convict.**
- P10 gives a residual of `0.1 a |M f' - n_R|`, about `6e-4` away from the origin. None of seed 38's momenta is at the origin.
- P1, P5, P6, P7 and P9 act as staked.
- Missing: a plant for line E itself, for example `c_E := a_J`, which must fire E-MEETS.

N4. **The header leaves out a fourth row at pump equal to turn:** `delta = h = a = 0.02`, cell `1.1291` (`pilot_g32_means.txt` line 4).

N5. **The forecast's arithmetic checks.**
- `1.2500 + 0.82 x 0.00586 = 1.2548`.
- With the 0.2 % resolution offset it is `1.257`: 0.9 % below `1.268` and 1.4 % below `1.275`.
- E1 forecast about `1.11`.

N6. **Prior art, from memory.**
- `cell_holds` (`a = 2 sqrt k` Planck lengths) matches an entanglement area law to A/4. These are convergent findings, to credit:
  - Bombelli, Koul, Lee and Sorkin 1986;
  - Srednicki 1993 (`S ~ 0.30 R^2 / a^2` for a scalar);
  - Susskind and Uglum 1994;
  - Jacobson 1994.
- The 48-word multiplicity matches Dvali's species bound, `L >= sqrt(N)` Planck lengths.
- `s_on`, half the mutual information of adjacent segments, matches the mutual-information area law of Wolf, Verstraete, Hastings and Cirac 2008.
- I know of no work fixing a horizon cell from a driven-dissipative steady state. Check `PRIOR_ART.md` for one.
