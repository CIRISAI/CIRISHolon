# Survey: what fixes the horizon wall's state, and so the cell's length (campaign 38)

2026-12-13. A read-only survey by a fresh agent, asked one question: find what on the record fixes the wall's state
with no free number, so that the cell's length follows, or state exactly which derivation is missing. It changed
nothing and ran only its own arithmetic, marked "(arith)". Its text is below, unchanged, as it was sent to the lead
session. It sits beside `SURVEY_RANK_ONE.md` and `SURVEY_FIRST_FRAME.md`.

**Its answer in one line:** no candidate on the record is forced; the turn against the read can be taken with no free
number from `ReadLeak.beat_leak`; the one missing derivation is the contact's rate on the wall in units of the hop's
turn, which is the same contact as the hand's (campaigns 44, 139).

---

Cell survey (campaign 38): nothing on the record forces the wall's state. The turn-to-read ratio can be fixed with no free number from ReadLeak. The pump against the turn is the one missing derivation, and WordCost already names it as owed (campaign 139). Read-only; I ran arithmetic in scratch and nothing else. "(arith)" marks my own arithmetic.

**1. What the cell's read depends on**
- Algebra `l = 2 sqrt k`: Bekenstein-Hawking A/4 applied cell by cell (`StraightLine.lean:1947-1955`). Proved as algebra; that the wall holds A/4 per cell is assumed.
- Step = 3 cells: derived (`ForcedThree.frame_spans_three_cells`).
- Definition of k: chosen. CELL-1 and CELL-BEAT-1 use the band's cut entropy. CELL-BEAT-2 and -3 use the share `s_on = S(L) - S(2L)/2` (CELL_BEAT2_STAKE §2, "this stake's definition"). ReadEntropy's held entropy, `held r`, is a second definition on the record that no run has read (see 5).
- Count rule: chosen.
  - CELL-1's species rule (`w_F = k1/8`, N_W = 45..48, bosons borrowed) is marked PUT IN (`CELL1_STAKE.md` §5), and CELL1B's computed bosons have no results file. So the "measured 3.25 to 3.71" is a computed fermion term plus borrowed weights, not a measurement.
  - Arm C (`48 k_on`) was picked with the pilot in view (`CELL_BEAT3_STAKE.md` header). Its stated reason is that the origin is the one whole cone (`share_whole_iff_origin`). Yet only 0.1145 (H) and 0.1855 (P) of `k_on` comes from within pi/6 of the origin (`CELL_BEAT2_AMEND1_RESULTS`), so the sum it multiplies is not that cone's.
- Turn delta, read h, ratio 3/2: chosen. They are ABSORB-1's ramp means (`ABSORB1_STAKE.md:19`, Phi = 2, T = 512). CELL_BEAT3_STAKE §0 says the ratio "is neither derived nor staked"; moment by moment it runs from 2/3 to 4.
- Pump a = 0.01 with delta = h = 0.02: chosen in `RENT_CUT1_STAKE.md:14-16`, no ground given.
- 7.873 % a beat: a consequence of that pump, not a rate. It is rent/rho = a(1 - rho)/((1 - a) rho) at rho = 0.1137 (arith).
- Order: chosen. Arm H uses turn then read (`Contact.beat`). Arms P and E use read then turn (RENT-CUT's beat P).
- Beats = 512: chosen (ABSORB's T).
- Read line and turn axis at 60 degrees: inherited from S1R/DIAL-1. I did not trace their ground.
- Start = the beat's start: given a reason (the frame's read sits there). The fifteen sub-step starts give 0.857 to 0.982.
- Axis mean: chosen (line A reads NOT ALIKE).
- Band sign: not free (P -> 1 - P).
- Resolution: gated, p of about 3e-4.

**2. A read with no free number (ReadLeak)**
- `Phi_eq` equals `ReadLaw.G` exactly (4Σ(1-cos) + Σ(1-cos 2k)).
- `beat_leak` is a width-zero read along the colour axis after each of the fifteen hops. In kernel terms that means:
  - `keep = 0` after every hop, not `exp(-h)` once a beat;
  - the turn is the hop itself (Bloch angle `w k_a` about axis a), not `delta Phi` about one fixed axis;
  - no delta, no h, no ratio left to choose.
- Exact per hop (arith): the vector stays on the colour axis, and its length is multiplied by `1 - (2/3)(1 - cos(w k_a))`. The beat factor is `m(k) = Π_15 [1 - (2/3) hopTurn]`, at first order `1 - (2/3) G(k)`. That is twice `G/3` because Bloch length loss is twice weight loss.
- m(k) follows G(k) and is not uniform. G averages 15 and reaches 24, so it is far from HeldRatio's small-strength regime.
- With a pump a along the colour axis: `w(k) = a / (1 - (1 - a) m(k))`, a scalar, equal to 1 at the origin. With no pump, `w = |m|^n -> 0`.
- The instrument cannot run this as it is:
  - `SPEC_CELL_ON.md` §1-3: `keep` is one f64, the turn is one angle about the fixed axis t, and there is one read a beat;
  - kind 2 gives only a uniform `wc`.
  - The share step can run: §6 `on_share` reads an NT "which the host may have written". The host could write `w(q) n(q)` and call `on_share`, replicating `len` and M.
  - That puts w(k) in host arithmetic, off the kernel. Missing: a kind 3 (m(k) and the scalar fixed point) with a SPEC amendment, the twin and pins.
- Exception: if turn, read and pump all scale with Phi(k), then at first order w is uniform and kind 2 runs it, with `wc` from one host solve.

**3. What fixes the pump.** Cells under arm C, interpolated (arith, straight line in `k_on`) on `pilot_ratio_g32_means.txt` rows at turn/read 1.5 (δ 0.015 | 0.03) and turn = read 0.01. Staked G=256 values sit about 0.2 % above the pilot.

| candidate | reason on record | cell | would need proving |
|---|---|---|---|
| none (history) | `Contact.beat_beat_contracts` | depends on beats; →0 as beats→∞ (0.9559 at 512) | a finite age of the wall in beats |
| a = δ (P=T) | none; P=T is CELL-BEAT-3's stated hypothesis | 1.2623, 1.2746, 1.1191; forecast limit 1.250 | contact rate = turn coefficient |
| a = h | none | 1.0600, 1.0697, 0.9079 (pump/turn 2/3) | contact rate = read |
| a = δ/√3 | `ThirdShare.third_coupling`, `OneClass.plane_in_one_class` | 0.9897, 0.9985, 0.8375; one at 0.590, 0.579 | that a pump is a coupling. ThirdShare says a rate takes Γ/3 (`copy_holds_third`), 1/√3 is a coupling, and `WordCost.pump_is_contact` makes a pump a rate |
| a = δ/3 (the rate reading of the same) | `copy_holds_third` | 0.7340, 0.7402, 0.6005 | wall's contact = one copy's rate |
| (n/N)² = 0.685 | none as a per-beat rate. The record's own growth per frame is ~1/n ~ 1e-61, which gives a cell → 0 | as pump/turn 0.685: 1.0739, 1.0838, 0.9216 | a map from a share to a per-beat rate |
| 7.873 % | circular (it is set by a = 0.01) | a=0.0787 at δ=h=0.02: 1.978 | none possible as stated |

- Sibling repo: CIRISOntology has nothing on cell, Planck-length entropy or a horizon pump. The hits are CMB-Planck and an unrelated pump. One caution worth noting: `scratchpad/FLOW_PRICING_PREREG.md:192-197` records in advance that a holographic/de Sitter pairing is a "thermodynamic identity carrying no maintenance content".

**4. The frame's own claims about the cell**
- "One cell is one Planck length" (`OBJECT.md:53-56`): a unit identification. It assumes frame = Planck time and light = one cell per frame. It is a definition, not a derivation.
- "A cell two Planck lengths wide holds one unit" (CLAUDE.md step 11; `STEELMAN.md:529`): `cellWidth 1 = 2` (`cell_of_one`) plus A/4 per cell plus k = 1, which is CELL1's H2. H2 was excluded from below under the staked species rule (1 < k_lo = 2.635, `CELL1_RESULTS`).
- Do they agree? As numbers yes: a 1 l_P cell holds 1/4 nat, a 2 l_P cell holds 1 nat. But they name different cells, and only one can be the walk's.
- "Puts the horizon where measured" is not specific to a width:
  - the capacity πN_P² does not depend on the cell (`CELL1_RESULTS:83`);
  - at a = 2, CELL_WIDTH1 gives r = 0.571 (tan β 50) and 1.203 (tan β 45);
  - the join closes at 1.269 at the Standard Model coefficient and at 1.000 at 1.340 times it (`THIRD_JOIN1_AMEND2:9-10,61`).
- Neither claim is derived.

**5. A count of states**
- Under `held` (not the share), a fully worn mode holds log 2 (`ReadEntropy.held_none`). Sixteen words = five bits with one parity = four free bits, so ln 16 = 4 ln 2.
- `WordCost.two_frames_return`: the sixteen are the walk's own and need no pump. On this reading the infinite no-pump history is free of parameters.
- Cells (arith):

| W | cell | where it falls |
|---|---|---|
| 16 | 1.1101 | inside 1.08333 to 1.23667 |
| 32 | 1.2411 | just above the interval |
| 36 | 1.2620 | near a_J 1.269 / a_M 1.273; but 36 counts nodes, not words |
| 48 | 1.3117 | above U = 1.285 |

- Against: every staked read uses the share, and a worn link shares nothing (`shared_none`). Held entropy at full wear grows with volume, so a per-cell count needs the wall to be one layer. And two orbitals a site give only ln 4, a cell of 0.785.
- Not on record: that a wall cell carries one word's levels, fully worn.
- CELL1's k band corresponds to W = e^k = 13.9 to 31.3.

**6. Shortest path**
- No candidate on the record is forced.
- The derivation that would move the row: the contact rate on the wall in units of the hop's turn. WordCost says "what in the walk fixes the pump's strength ... (campaign 139)", and CELL_BEAT2_AMEND1 owes a/δ. It is the same contact as campaign 44's hand, size h*. Take the turn-to-read ratio from ReadLeak, not from ABSORB's ramp means.
- The other route: prove that a wall cell holds one word's four bits worn to nothing. That gives ln 16 with no pump and needs a ruling that k is held entropy, not the share.
- Smallest staked read: tier CELL kind 3 (per-hop width-zero colour read, `w = a/(1 - (1 - a) m(k))`). Read the share and the held entropy at the history limit and at a/δ ∈ {1/3, 1/√3, 1}. That separates the surviving candidates in one run.
- CELL-BEAT-3 as frozen reads P=T at the chosen 3/2 ratio, so it cannot force anything.

Concern, once: STEELMAN calls 3.25 to 3.71 "measured", but on the record it is CELL1's PUT IN species band.
