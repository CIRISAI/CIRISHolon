# THIRD-SHARE: one read on three copies gives each copy a third

witness: `ThirdShare.copy_holds_third` (`lean/CIRISHolon/ThirdShare.lean`: 12 theorems, zero errors, no `sorry`; three
planted false statements refused, each with its errors). Spine: `Locks.rate_rank_one` and `Locks.rate_class_vector`
(the read's rate matrix on the three copies), `ForcedThree.three_copies` (why there are three),
`OneClass.one_class_read` (the read sits on one class). Campaigns 130 and 136. No stake: nothing here is a read. It is
a theorem about the keystone's own matrix. The read that uses it is THIRD-JOIN-1 (branch `unify/third-join1`, frozen
at `13a8fe73`).

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-BARE-CHARGE, M-VOLUME-SCALE. The sector the plant acts on is the
Lean statement itself: each planted statement is false, and the checker refuses each (a half in place of the third;
`3 (1/sqrt 3)^2 = 2`; `sqrt 3 < 1.7320`). M-LOOP-BLIND: "the closed loop" names THIRD-JOIN-1's fixed-point iteration,
and this note reads no loop. M-BARE-CHARGE: "the charged family" names the heavy family's charged words, and no charge
is read. M-VOLUME-SCALE: "lattice" names the sites and their three classes, and no number here scales with a volume.

## The finding

**Whichever class of sites the read sits on, it takes exactly a third of its whole rate from each of the three copies
taken alone, and the three thirds add to the whole. A rate is a squared coupling, so one copy's coupling is the whole's
divided by the square root of three: `1 / sqrt 3 = 0.5774` of a unit.**

## Smallest piece first

1. **Three copies.** A frame moves the front one cell in each of three directions, so along colour's axis the walk's
   step is three cells. A step of three cells is a lattice three times finer: the sites fall into three classes, and
   every word comes in three identical copies (`ForcedThree.three_copies`, `step_three_is_the_walk_on_a_class`).
2. **One read, on one class.** A read has a place, and its plane stays in one class of sites at every beat
   (`OneClass.plane_in_one_class`). It takes its whole rate `Gamma` from a state on its own class and nothing from the
   other two: rates `(Gamma, 0, 0)`, read on 1,296 of 1,296 modes (KEYSTONE-1).
3. **One copy is spread evenly over the three classes.** The heavy state, the class vector taken at length one, has
   weight exactly `1/3` on each copy (`class_weight_third`). Seen from the copies, the read's rates are the matrix
   `(Gamma / 3) w^(l (a - b))` (`Locks.rate`): every entry the same size (`entries_alike`), which is the democratic
   matrix of Harari, Haut and Weyers.
4. **So each copy alone holds a third.** The copy's own rate, the matrix's diagonal, is `Gamma / 3` for each of the
   three copies and for the read on any class (`copy_holds_third`). The three add to `Gamma`, the one nonzero rate
   (`thirds_make_whole`).
5. **The same three, counted in sites.** A plane inside one class fills that class three times as densely as it fills
   the whole lattice (`class_occupancy_thrice`): KEYSTONE-1's occupancy `3 f` for a state on one class against `f`.
6. **The coupling of a third.** A rate goes as a coupling squared. The coupling whose square is a third of `y^2` is
   `y / sqrt 3` (`third_coupling`); three copies at `1 / sqrt 3` make the unit, `3 (1 / sqrt 3)^2 = 1`
   (`three_thirds_unit`); the whole's coupling is `sqrt 3` times one copy's, and that factor squared is `3`
   (`whole_over_copy`). `1.7320 < sqrt 3 < 1.7321` and `0.5773 < 1 / sqrt 3 < 0.5774` (`root_three_window`,
   `third_root_window`).

## Beside the record

Arithmetic on numbers already on the record. Each counts zero; each is stated with the regime it was read in.

| on the record | where | regime | the third's number |
|---|---|---|---|
| the unified coupling at the tan beta where the top fits: `0.56187`, `0.56735`, `0.57334`, `0.5816` | `conformance/unify/table_rows2/top_closure.txt`, `TABLE_ROWS2_RESULTS.md` | partner scales 500, 1000, 2000 and 5000 GeV; the masses engine's tree-level matching | `0.57735` |
| the factor rank one's coupling needs to close the join: `1.731`, its square `2.996` | `conformance/unify/RANK_JOIN1_RESULTS.md` | tan beta 50, the reader at `0.535`, a cell of one, at the band's edge (horizon ratio two); exact closing there needs `1.961` | `1.73205`, `3` |
| the joining relation's Dirac coupling for the heavy neutral state: `1` | `DERIVE_N_NOTE.md`, chain 2 (`m = v^2 / M`) | the relation's own unit | `3 x 1/3` |
| the pump over the turn at which the cell is one Planck length: `0.590`, `0.579` | `CELL_BEAT2_AMEND1_RESULTS.md` (branch `unify/cell-beat1`), the second pilot | a pilot grid of 32, the turn at `1.5` of the read, at two strengths; the share moves `1.6 %` to `2.0 %` with the strength | `0.57735` |

## What this note states and what is owed

- **The theorem:** the third. One read on three copies gives each copy a third and its class the whole.
- **Owed as a derivation (campaign 130):** which word is read as one copy. KEYSTONE-1's point 3 puts the top, the
  bottom, the tau and the neutral word of the heavy family on one class at one rate. Reading the charged family's
  unified coupling as one copy's share and the heavy neutral state's as the whole needs what in the walk separates the
  neutral word's read from the charged words'.
- **Owed as a read:** THIRD-JOIN-1, frozen. Line T reads the top at the tan beta the tau fixes when the unified coupling
  is `1 / sqrt 3`. Line J reads the closed loop's horizon at that coupling with the unit Dirac coupling, at the two
  edges of campaign 38's cell.

## Prior art

The rank-one, democratic mass matrix and its heavy vector `(1, 1, 1) / sqrt 3`: Harari, Haut and Weyers (1978);
Fritzsch (1978, 1979); Koide (1983). `PRIOR_ART.md` C28b, a convergent finding; the walk supplies where the three and
the one read come from. One Yukawa fixed by the tau at large tan beta: C25 (Ananthanarayan, Lazarides and Shafi; Hall,
Rattazzi and Sarid). A unified third-family coupling of `1 / sqrt 3` is searched for in `PRIOR_ART.md` and the
literature before any page calls it new.
