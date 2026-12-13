# NU-ORBITS: the neutrino rule's five rows fall into three CPT orbits, and R3 is the third read in antimatter's order

witness: `NuOrbits.three_orbits` (`lean/CIRISHolon/NuOrbits.lean`: 24 theorems, zero errors, no `sorry`; three planted
false statements refused, each with its error). Spine: `StraightLine.step4_frame_read_backward` and
`Locks.antiparticle_frame` (antimatter's frame is the same read taken before the travel), `TravelCPT.travel_transpose`
(the walk's CPT antiunitary is conjugation with the half-turn about the middle axis), `Locks.ruleMass`,
`Locks.rule_lightest`, `rule_second`, `rule_third` (the neutrino rule). Campaign 118, with 131. No stake: nothing here
is a read. It is a theorem about the record's own CPT map and the rule's own rows.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-BARE-CHARGE, M-VOLUME-SCALE. The sector the plant acts on is the
Lean statement itself: each planted statement is false and the checker refuses it (the image of the third given the
third's own mass `12 + 6 sqrt 3`, refused with a type mismatch; four orbits in place of three, refused by `decide`; a
plane across the first axis carried to itself, refused with unsolved goals). M-LOOP-BLIND: no loop is read.
M-BARE-CHARGE: no charge is read. M-VOLUME-SCALE: "plane" names a set of sites, and no number here scales with a volume.

## The finding

**Under the walk's own CPT, a pattern moving with a read across the middle axis becomes a pattern moving against it.
The neutrino rule's five rows pair into exactly three orbits: the heavy state with the lightest neutrino, the third
neutrino with NU-GAPS-1's R3, and the second neutrino alone. So R3, the state at `12 - 6 sqrt 3 = 1.608` times the
lightest (`3.602` meV at `m1 = 2.2404` meV), is the third neutrino read in antimatter's order, not a fourth species.
Three orbits, three light states.**

## Smallest piece first

1. **The rule's rows.** The rule gives a pattern moving at `v` along the line of a read at light's speed the mass
   `4 / (1 - v)^2`, the lightest one (`Locks.ruleMass`). Paper 2 gives the discrete components along an axis: `+-1`
   (periods 8, 16, 32), `+-3^(-1/2)` (periods 3 and 6), `0` (period 4 at rest). Five rows. The row at `+1` has
   `g = 1 - v = 0` (`heavy_g_zero`): the read never leaves it, and it is the heavy state (`TABLE_ROWS1_NOTE.md`).
2. **The walk's CPT.** It is complex conjugation together with the half-turn of space about the middle axis, which
   carries momentum `(k1, k2, k3)` to `(k1, -k2, k3)` (`TravelCPT.travel_transpose`).
3. **The image has the frame's own turn.** The travel block at the image momentum has the block's trace
   (`trace_middle_even`), so every quantity of the frame read from the trace, the turn among them, is even in the
   middle momentum (`fromTrace_even`).
4. **So the image moves the other way along the middle axis** (`middle_speed_flips`: slope `w` at `k2` is `-w` at
   `-k2`), and the same way along the other two (`side_speed_kept`, `third_speed_kept`).
5. **Only a read across the middle axis is its own image.** The half-turn carries a plane across the middle axis to
   itself (`middle_plane_kept`), and a plane across either other axis at frame `t` to the plane at `-t`
   (`side_plane_moved`), another read whenever `t` is not zero (`side_plane_not_kept`). `Locks.antiparticle_frame`
   takes the same read in both orders, with the frames' sequence held as background, so a moving plane meets its
   hypothesis only across the middle axis.
6. **There, CPT turns "with" into "against".** The image of a row is the row at `-v` (`cpt_v`), the map undoes itself
   (`cpt_cpt`), and the rest row is its one fixed row (`cpt_fixed`). The orbits are `{+1, -1}`,
   `{+3^(-1/2), -3^(-1/2)}` and `{0}`: exactly three (`three_orbits`, `orbits_eq`).
7. **What the orbits hold.** The image of the lightest row is the heavy row (`image_lightest_heavy`): the lightest
   neutrino and the heavy state are one orbit, the seesaw pair the record already writes as `m1 = v_u^2 / M*`
   (`DERIVE_N_NOTE.md`, item 3). The image of the third neutrino's row has the rule's mass `12 - 6 sqrt 3`
   (`rule_image_third`): R3. The third and its image are conjugates in `Q(sqrt 3)`, sum `24`, product `36`
   (`orbit_sum`, `orbit_product`).

## Beside the record

Arithmetic on numbers already on the record. Each counts zero.

| reading of the third orbit | third mass, lightest `= 1` | gap ratio `Dm2_31 / Dm2_21` | source |
|---|---|---|---|
| its matter-order member (the rule as frozen) | `12 + 6 sqrt 3 = 22.392` | `33.361` | `Locks.gapRatio_bounds`, NU-GAPS-1 R1 |
| its sum | `24` | `115/3 = 38.333` | `sum_reading_gap` |
| its product | `36` | `259/3 = 86.333` | `product_reading_gap` |

Today's measurement, as NU-GAPS-1 quotes it: `33.32 +- 0.90` (NuFIT 6.1).

## What this note states and what is owed

- **The theorem:** three CPT orbits on the rule's five rows, for a read across the middle axis; R3 is the third's
  image; the lightest's image is the heavy state.
- **Owed as a derivation (campaign 118):** which member of the third orbit carries the orbit's light mass. The rule as
  frozen takes the matter-order member, `22.392`; the orbit's sum and product give `38.333` and `86.333` beside the
  measured `33.32`. Owed with it: that the rule's read runs across the middle axis, and the rows the rule leaves out
  (the fast and 3-or-6 patterns with no component along the line, and the period-4 patterns moving at `0 < |v| < 1`).
- **Owed as a derivation, carried from `TravelCPT.lean`:** the lattice operator assembled from the blocks, with the
  antiunitary as a group homomorphism, as the hypothesis of `Locks.antiparticle_frame`.
- **Owed as a read (campaign 118, with 131):** the single-pass dose law `1 / g` on the walk. MOVING-READ-1's periodic
  plane fired B-NOT-G (`conformance/omega/MOVING_READ1_RESULTS.md`, line B); on a periodic box the pass rate goes as
  `g` (arith), so a dose per unit time carries no `g`, and the law `1 / g` belongs to one pass.

## Prior art

The seesaw: Minkowski (1977); Gell-Mann, Ramond and Slansky (1979); Yanagida (1979); Mohapatra and Senjanovic (1980).
CPT and the antiparticle as the particle run backward: Lüders (1954), Pauli (1955); Stueckelberg (1941), Feynman
(1949). The walk supplies the rows and the antiunitary. `PRIOR_ART.md` is read for the orbit pairing before any page
calls it new.
