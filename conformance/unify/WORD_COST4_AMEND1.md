# WORD-COST-4, amendment 1: the freeze's audit answered

2026-12-12. Committed alone. The stake (`WORD_COST4_STAKE.md`) stays byte-identical as frozen; this amendment
carries the five statements its audit asks for.

**What has been seen.** Everything: the stake was run once at its staked point on 2026-12-11 and read
(`WORD_COST4_RESULTS.md`): A2 (`x = 91.617 %`), B1 (`R4 = 5.2613`, `z = -1.58`), C2 (`|R4 - 16/3| = 0.0720`), D2,
CMP4-BOTH-AT-A-PRICE. Nothing here moves a gate, a plant, a bar, a branch or a reading; each statement below says
what the frozen text already does.

**The fault.** `python3 Audit/prereg_audit.py conformance/unify/WORD_COST4_STAKE.md` refuses the stake on five
items: its witness names a file, not a theorem; it cites `M-REGIME`, which was not in the registry; the word
"sector" is contacted without M-PLANT-SECTOR; no plant states the outcome that counts as its failing; and it cites
theorems without saying which of their hypotheses the run constructs.

**1. The witness, by theorem.** `CIRISHolon.StraightLine.Phi_eq_zero_iff` (a mode's beat turn is zero exactly when
every axis turns whole), `CIRISHolon.Forced.origin_no_turn`, `CIRISHolon.Forced.corner_turns` and
`CIRISHolon.Forced.Phi_corner`. The stake reads the rent of modes round these corners and tests no theorem of either
file.

**2. The regime.** `M-REGIME` is registered in `conformance/gravity/MISFITS.md` with this amendment ("a constant is
a price in a regime"). The stake already answers it: `delta`, `h`, `a` and the width are named as the regime
(section 1, section 3 "What follows from it", section 10), and line D stakes the pump's regime.

**3. The carrier's sector.** Every gate, plant and line runs on WC carrier 0, the beat sector `b = 0` of HALF16
(section 2, "The beat sector"); the `b = 1` sector counts by the tier's own statement and is run by no gate. Each
plant is nonzero in the sector the plant acts on: (i), (ix) the read's place on all 4,096 states of `b = 0`;
(ii), (iii), (vii) the parts of `b = 0`; (iv), (xi) the pump on every state of `b = 0`; (v) the sets over the parts
of `b = 0`; (vi) the CORNERS runs' turn; (viii) the referee's read width on the same carrier; (x) one state of
`Z_3` in `b = 0`.

**4. When a plant fails.** A plant fails when its gate stays green with the plant in. With the gate's own number:
(i) G2 still within `|rent / rho_ss - 0.07873| < 5e-6`; (ii) G3's mean of the parts still within `1e-12` relative
of `wc_rent(0, 4096) / 4096`; (iii) G4 still EXACT on all 4,096 states; (iv) G5's H3 still below `1e-10`; (v) G6
still EXACT in integer ninths; (vi) G7 still EXACT on the 32 RENT values; (vii) G8 still holding the eight
smallest rents at the tip; (viii) G9 still `u_k / R4 <= 9.1e-13`; (ix) G10 still within `5e-10` of `0.070255828`;
(x) G11 still EXACT on the masks; (xi) G12 still below `1e-10` on every state. The run caught all eleven
(`word_cost4/run_plants.txt`).

**5. The hypotheses the run constructs.** `Phi_eq_zero_iff` and `Phi_corner` carry no hypothesis. `corner_turns`
needs `pis n ≠ 0`: the stake constructs it for the seven parts round the corners with a `pi` (bit set on some
axis). `origin_no_turn` is the corner `k = 0` itself, which HALF16 does not hold: on the half-offset grid
`k_a = 2 pi (m_a + 1/2) / 16` no axis has `cos k_a = 1`, so the stake constructs `Phi k ≠ 0` on every mode of every
part, the origin's included (section 1).

misfits: M-REGIME, M-PLANT-SECTOR, M-PLANT-OBS, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET.

- M-REGIME, M-PLANT-SECTOR, M-PLANT-OBS, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET: answered in items 2, 3,
  3, 4 and 5 above.

witness: `CIRISHolon.StraightLine.Phi_eq_zero_iff`, `CIRISHolon.Forced.corner_turns`.
