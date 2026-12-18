# CELL-BEAT-1: the response to the review, item by item

Review: `REVIEW.md` in this directory (one fresh agent, 2026-12-11; one blocking finding, fifteen minor; its checks
stayed off the beat's transverse averages). Every finding is accepted and fixed in one pass, in the stake and in the
instrument, before the freeze.

| finding | answer |
|---|---|
| **B1** plant P8 cannot reach line A | accepted. P8 is now one orbit of the screw scaled by `1 + 10 max(1e-3, 2 p)`, applied after G6 and G7 (stake section 4; driver `read --plant p8`) |
| M1 the header | rewritten: frozen, the first draft's commit, and what was seen before the freeze |
| M2 the pins stop at 96 sites | accepted. Twelve pins added with chains at the cap (128, 144, 192 sites; `M` to 4096); the pins regenerated and G1 rerun with its plant before the freeze; G1's wording follows the pin file |
| M3 G7's bar on the read | accepted: `1e-9 k_B` |
| M4 G7's third link | accepted: three links at each of the three grids, in the driver and the stake |
| M5 P2 is judged by its own test | accepted: the stake states the test the driver makes |
| M6 P7 on the read | accepted: the stake says the planted sum at `G = 64` stands at all three grids |
| M7 P5's escape clause | removed |
| M8 G5 and `N_B` | accepted: G5 compares the search's list with the record's 36 points within `1e-5`; `N_B` is read from the search's file |
| M9 the slow cones' tail | accepted: `Lcap` 96 against 192 at `G = 128` on the axis with the largest step at `G = 64`; a step over the bar at the largest size gives A0 with the trend |
| M10 three targets on one number | accepted: the forecast states it so |
| M11 section 7's B1 | reworded as proposed |
| M12 one start of fifteen | accepted: section 7 says so |
| M13 arm T's citation | accepted: the 27 classes cited to the per-axis placing; arm T reads nothing of the ninefold |
| M14 G7's witness | added: `StraightLine.beat_turn` |
| M15 axis numbering | one sentence added |

After the fixes `Audit/prereg_audit.py` admits the stake.
