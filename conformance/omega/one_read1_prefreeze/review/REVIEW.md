# ONE-READ-1 draft: adversarial review (2026-12-07)

All checks were run off the draft's staked points and grid. Values used:
- chi in {0.5, 7, 8, 13, 14, 17, 22, 28, 31, 37, 44, 46, 50, 52, 53, 54.7, 56, 58, 59.3, 61, 67, 74, 76, 79, 82, 84, 86, 88, 89, 89.5, 89.9} deg (none of 15/30/45/60/75/90);
- width scale s in {0.6, 1.3, 1.7};
- h in {0.0019, 0.0047, 0.0081}, with r = delta G / h in {5.25, 7.1};
- Phi = 3.71, or a scan over 0.05 to 30.

Scripts are in this folder:
- `j_chi.mjs`: J against chi at one Phi;
- `j_scan.mjs`: the zeros of J in Phi;
- `lattice_den.mjs`: the lattice denominator over the 4,096 half-offset modes, a single T = 512 probe with no Richardson;
- `node_cross.mjs`: the node rate against the first-order formula.

These are rough probes, not staked reads.

## What checks out

- **Floors 2 and 3.** `two_sector::sector_walk` `readop` is `u -> u - (1 - e)(m . u) m` with `m = (c2, 0, s2)`, which is `I - (1 - e) m m^T`.
  - On `y = 0` it equals `R_n(e)` with `n = (s2, 0, -c2)`, as the draft says.
  - In 3D it is a different map: it damps one axis and keeps `y`. Read as a qubit map it is `diag(e, 1, 1)` in the `(m, y, n)` frame, which fails the Fujiwara-Algoet condition and so is not completely positive.
  - The identity holds only because the travel is real. The draft says this; keep it explicit.
- **Floor 4.** `Channel::A` has `K0 = sqrt(e^-h)` on the plane and `K1 = sqrt(1 - e^-h) P s_n`, so `(1 + e)/2 = e^-h` and `e = 2 e^-h - 1`. Confirmed.
- **"Rank one does not depend on the width."** This is proved, on paper, by MOVING-READ-1's T1 and T2.
  - The proof covers any Kraus set that is diagonal in position and lies on one class of sites, whatever the read.
  - `J_sq` (rank of the all-ones matrix) is not the theorem behind it. Cite T1 and T2 instead.
- **The origin's zero rate.** It needs both `origin_no_turn` (the beat is the read alone) and `R_n(e) n = n` (n is then an exact fixed vector). The draft states both. It is a consequence of how the class is defined, not a finding about which member is read.
- **The dilation and the CPT identity.** `Theta U^-1 Theta^-1 = U` if and only if `A` is real, which means `n_y = 0`. Confirmed by hand.
- **A T-odd generator** stays in `C` as a reduced map (A4). The draft handles this honestly through `C_T`.

## MUST-FIX

**M1. SPLIT can never fire.**
- FAULT comes first ("Any of G0 to G8 red").
- G0 (ii) already requires every inline copy to equal the shared path within `1e-15`. So if the shared path and an inline copy disagree, G0 is red and FAULT fires. If they agree, a headline red through the shared path is also red inline.
- Replace the SPLIT bullet with:
  > **SPLIT** (checked before FAULT). G0 (i) and (iii) green, G0 (ii) red for exactly one floor's inline copy, and that floor's headline (G1 to G5) green through its inline code. That floor's read is named as a different object, with the operator it uses.
- Otherwise delete SPLIT and remove the "or the two named as different objects" outcome from the claim.

**M2. R3 and R4 are settled before the run.**
- On NODES-READ-1's carrier the modes do not couple. Every node's flavour vector evolves under the one 3x3 map `Rz(delta G_k) R_n(e)` per beat. Its slowest `|f|^2` rate is `-2 ln |lambda_max| / h`, exact and in closed form for every `(chi, e, delta G)`.
- `min(2 sin^2 chi, 2 - sin^2 chi)` is the first-order average of that eigenvalue. Its error behaves like `1/(1 + r^2)`: measured `-3.38e-2` at chi = 8 deg and `-2.96e-2` at 17 deg (r = 5.25), and `-1.76e-2` at 13 deg (r = 7.1).
- So the 5 % bar is set by an approximation, and the outcome is decided by algebra. R4's ratio of 16 is the small-r limit of the same eigenvalue.
- Replace the R3 bullet with:
  > **G9 the node law** (a gate). At the 35 turning nodes, the slowest `|f|^2` rate per beat over `h` equals `-2 ln |lambda_max(Rz(delta G_k) R_n(e^-h))| / h` within `1e-9` relative, at every `chi` and node-law `h`, with `G_k` the banked node values. `min(2 sin^2 chi, 2 - sin^2 chi)` is reported beside it as the first-order form.
- Do the same for R4.
- In section 7's table, change "**measured** | **R3, R4**" to "theorem (3x3 eigenvalue) | G9".

**M3. The shareability edge is missing, and R2 cannot fail.**
- `J(Phi)` changes sign as Phi varies, and where it does depends on chi and s.
  - Off grid, for chi ≥ 46 deg, the zeros are about 1.05 apart in Phi across `[0, 30]`, which covers the held modes' range.
  - Below that there is only one zero, near Phi 1.3 to 1.6.
- The lattice denominator `sum_k D_k(15)` over the 4,096 modes cancels as chi approaches 90 deg. With T = 512 and no Richardson, `sum D / sum |D|` is:
  - `-0.999` at chi = 14 deg;
  - `-0.317` (s = 0.6) at 67 deg;
  - `-0.026` to `-0.023` at 89.5 deg.
- At chi 79 to 88 deg, 48 to 96 modes have `|D_k(15)|` below 1 % of the mean.
- So a thirds value from the lattice mean near chi = 90 is badly conditioned, a factor of about 40. And a bar of `|D_k(15)| > 1e-6` can fail only by an exact coincidence.
- Replace the R2 bullet with:
  > **R2 shareability across the class** (reported count, edge of the hypothesis). At every `(chi, s)`, the held modes are classed shareable or not by HELD-CHARGE-1's rule (`rem(D_k(15)) < |D_k(15)|/100`). The count that are not shareable, and their orbits, are reported. A mode that is not shareable lies outside the share theorem's hypothesis `J(Phi_k) != 0`. It does not break a forced result, and it does not fire CLASS-BROKEN. CLASS-BROKEN fires on R2 only if a mode classed shareable fails G6 (e)'s identity.
- Add to G6:
  > Thirds across the grid are read per orbit (`F_O(p) = sum_j cum_{sigma^j k}(p) / (3 Phi_k)` for each shareable orbit), never through the lattice mean `F(p)`, whose denominator `sum Phi J(Phi)` cancels near chi = 90 deg.

**M4. No plant can turn the staked reads red.**
- Section 9's plants target only gates, so R1 (and R2 as revised) have no plant that would make CLASS-BROKEN fire.
- Add:
  > | P9 a width that depends on the place (HELD-CHARGE-1's `WidthByPlace`, `h (1 + 0.1 p/15)`) | G6 (e), R2 | the share departs from `cum/Phi` at every place, by the record's landing value | every held mode |
  >
  > | P10 the floor-2 width ramped by read moment (`kappa (1 + 0.2 j/3)`) | R1 | excesses off the offsets by more than 0.2 % | both sectors, every frame |

  Give P10's landing value from the referee before the freeze.

**M5. No branch covers tiers that do not exist yet.**
- Section 5 says reads count only on a certified tier. TS, MR, WC's `wc_axis(chi)` and a carrier for the 36 nodes do not exist, so R1 and the floor 2 to 4 read-outs cannot be read, and ONE cannot fire.
- Add, after FAULT:
  > **NOT-READ.** All gates green on the referee, and a tier needed by R1, R2 or section 8 is not certified bit for bit. The reads are not made; the referee's numbers are reported as uncounted.
- Alternatively, freeze only after the tiers are certified.

## SHOULD-FIX

**S1. The scope sentence is false for floors 3 and 4.**
- Section 3 reads: "Every floor of this stake runs on a carrier whose turns commute (floors 1 and 5: all about `z`; floors 2 and 3: a diagonal travel; floor 4: one read per beat on a fixed class of sites)."
- Problems:
  - The floor 2 and 3 travel is affine: a source `sv` and a washout on `A` only. At `0 < p < 1` it does not commute with the read, and that is where the matter comes from.
  - Floor 4's walk is not a walk of commuting turns. It is in scope only because T1 and T2 make the class rates independent of the read.
- Replace with:
  > Floors 1 and 5 run on a carrier whose turns all commute (all about `z`). On floors 2 and 3 the travel does not commute with the read; the order is the measured effect (ER against RE), and the place is not a coordinate of the class. Floor 4 is in scope through T1 and T2 alone: any read diagonal in position on one class of sites leaves the other two classes untouched. On the bare spinor walk H2 is already refuted by KERNEL-READ-1's B3, and this stake makes no claim there.

**S2. H3 as written contradicts the draft's own check C7.**
- Replace "**H3.** The sizes (the upkeep, the excess per decay) are functions of the read's axis and width, which the first frame has to give (campaign 117)." with:
  > **H3.** The sizes (the upkeep, the excess per decay) are functions of `(chi, e, delta, a, K)`. This stake reads their dependence on `(chi, e)` at the record's `delta`, `a`, `K`, and on `delta`, `a`, `K` at one read beside it; the first frame owes all five (campaign 117).

**S3. Wrong distance to the crossing.**
- "The two rates cross at `sin^2 chi = 2/3`; no grid angle is within `9°` of it."
- The crossing is at 54.74 deg, so 60 deg is 5.26 deg away. The first-order form holds there: the departure is 0.2 % at 58 to 61 deg, r = 5.25.
- Replace with: "The two rates cross at `sin^2 chi = 2/3` (54.74 deg); the nearest grid angle, 60 deg, is 5.26 deg from it."
- This is moot if M2 is applied.

**S4. Gates that involve no read, credits, and bars.**
- **G6 (a), (b) and (d), and section 8's `R_A`, involve no read.** Their value is the same at every grid point. Replace "G6 the spine on the grid" with "G6 the spine, checked once", and drop "`R_A` ... at every `(chi, h)`" in favour of one check.
- **G6 (e) is already banked.** It is HELD-CHARGE-1's theorem, and COR-1 ("the read axis drops out") already covers every axis. Add: "Floor 1's share theorem across the class is HELD-CHARGE-1 Part A and COR-1, banked; G6 (e) reproduces it and earns nothing."
- **P8 has no landing value.** "the edge's net moves off `0`" needs a number, computed off the grid and before the freeze (M-PLANT-OBS).
- **R1's bar is not derived.** The 0.2 % is FRAME-SIXTEEN-1's bar at `kappa = 0.0358`, carried unchanged to `0.1432`. The departure from linearity in the offset is second order in `kappa w`. Derive the bar from that term, or state it as chosen.

## What the run can and cannot establish about "one read"

H1 holds by construction. The shared function is written to equal `R_n(e)`, and G0 checks the identity the drafter already proved by algebra. For `readop` that identity holds only on real states. The "admissible class" is drawn floor by floor along the lines where results fail: `chi != 0`, `0 < p < 1`, `n_y = 0`, and colour on floor 4. Its axis lives on different carriers on different floors: a flavour Bloch vector, a `(p, perp)` pair, a spin. So "one read" means one formula, not one shared `(n, e)`.

Most of the class-wide gates restate theorems that involve no read. The node law is a 3x3 eigenvalue. The share theorem across axes is already banked. What remains open:
- R1's departure from linearity at large `kappa`;
- the shareability count across `(chi, s)` that M3 adds, which is a real read that depends on the member.

Section 8's sizes are reported, not tested. The run cannot say anything about the walk itself, where B3 already shows that the choice of member matters at zeroth order. ONE would show that the tower's reformulated carriers share one formula, not that the walk's read is one class.
