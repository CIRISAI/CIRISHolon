# ONE-READ-1, G1 to G5 on the referee, at each record's own point

2026-12-07, CPU, through `grace-sched`. **These are referee reads.** No tier has run, and the stake's tier reads still follow
(`ONE_READ1_STAKE.md` section 5; amendment 1 at `46ed5a3c`). Every number was banked before the hypothesis was written
(`ONE_READ1_PRIOR_RECORDS.md`), so each row is a blind reproduction. Records: `records_flavour.txt`, `records_sector.txt`,
`g4_kraus.txt`, `g0.txt`. Code: `examples/one_read1.rs` (`records`, `g4`), `holon-baryo/examples/one_read1_baryo.rs` (`records`).

Columns:
- **instrument**: the record's own code as it stands;
- **carrier form**: `one_read::apply_flavour` or `apply_sector`, which equals the instrument by construction (amendment 1, 2a);
- **operator form**: `bloch`, the Kraus form's image, which is the read that tests one operator (amendment 1, 2b);
- **difference**: operator form against banked, and against the carrier form beside it.

| floor | number | banked | instrument | carrier form | operator form | operator against banked; against carrier | stake's bar |
|---|---|---|---|---|---|---|---|
| 1 | RENT-CUT-1 `rho_ss` | `0.113704892949` | `0.1137048929493396` | same bits | `0.1137048929493394` | `3.4e-13`; `1.7e-16` (derived bound `6.2e-13`) | `1e-12` |
| 1 | RENT-CUT-1 `rent/rho_ss` | `0.07873` | `0.07873430594392` | same bits | `0.07873430594392` | `4.3e-6`; `2.5e-16` (bound `4.8e-13`) | `5e-6` |
| 1 | half, tenth, hundredth | `41, 153, 340` | `41, 153, 340` | same | `41, 153, 340` | equal | EXACT |
| 1 | HELD-READS-1 `F(5)` (three-point on `T = 256, 512, 1024`) | `0.333334` | `0.333333525409` | `0.333333525415` (one sum in index order) | `0.333333525405` | `4.7e-7`; `9.4e-12` (bound `6.2e-7`) | `2e-6` |
| 1 | HELD-READS-1 `F(10)` | `0.666666` | `0.666666249866` | `0.666666249866` | `0.666666249866` | `2.5e-7`; `1.7e-13` (bound `7.8e-7`) | `2e-6` |
| 2 | FRAME-SIXTEEN-1's seven moments over the unit (offsets `1/3` to `2`) | `0.33330, 0.66664, 1, 1, 1.33330, 1.66650, 1.99960` | the carrier's bits | `0.333297510`, ..., `1.999604746` | `0.333297511`, ..., `1.999604754` | largest `4.8e-6` (printed to 5 decimals, half a unit `5e-6`); `1.3e-8` (bounds `2.7e-3` to `6.1e-3`); worst `|op/offset - 1|` `0.020 %` | `0.2 %` |
| 2 | the two sectors at offset 1 | `0` | `0` | `0` | `0` | `0` | EXACT |
| 2 | FRAME-WORDS-1 `A_phys(10|01)` | `+1.152116e-3` | the carrier's bits | `+1.152115974e-3` | `+1.152115975e-3` | `2.2e-8` relative; `1e-12` (bound `2.3e-6`) | `1e-4` relative |
| 2 | FRAME-WORDS-1's printed ratios (A: six word pairs; B: seven words over `X'`) | as printed | | equal to every printed figure | equal to every printed figure | `0` at the printed precision | reported |
| 3 | the 18 nets per decay at `(K, p, kappa) = (10, 0.5, 1), (30, 0.3, 3), (100, 0.15, 0.5)`, 16 to 512 frames per Hubble time | `dilated_read.txt` | `two_sector_ticks` | equal in every bit | | instrument against banked `2.7e-11` relative (printed to 11 figures); operator against carrier at most `3.3e-15` (largest `1.3e-4` of its bound) | reported |
| 3 | the dilated walk through `one_read::dilation`, `reduce` | banked dilated, same file | | | dilated | against the instrument `1.60e-9` relative; against the banked dilated `3.6e-11` | `1.6e-8` relative (G3) |
| 3 | `|Theta U^-1 Theta^-1 - U|`, 18 cases | `0` | | | `0` | `0` | EXACT (`baryo_plants.txt`) |
| 3 | FRAME-DERIVE-1 A4 | `0.0` | `0` | `0` | `0` | `0` | EXACT |
| 3 | FRAME-DERIVE-1 A5 | `-4.390388e-9` against `+3.602721e-5` | `-4.390388e-9`, `+3.602721e-5` | same | `-4.390391e-9`, `+3.602721e-5` | `7e-7` relative; `3e-15` (bound `8.1e-9`, above the value) | `1e-6` relative |
| 4 | MOVING-READ-1 AS1 (iii) at `L = 12`, place 0, `d = +3`: modes with `(Gamma, 0, 0)` | `1296 of 1296` | | | `1296 of 1296` through `kraus(P_on s_n, 2 e^-h - 1)` | equal | EXACT |
| 4 | the read class's `Gamma_1` | `1.194707e-1` | | | `1.194707120e-1` on every mode | `1.2e-8` | `5e-8` absolute |
| 4 | the other two classes, largest `|Gamma|` | `3.248e-13` | | | `3.341e-13` | `0.94` of the bar | `3.543e-13` |
| 5 | NODES-READ-1's eight node rates (`chi = 60°`, `delta = 3/512`, `h = 2/512`) | `4.8895e-3` .. `4.8830e-3` | | equal to the exact cubic to 11 figures | the same | largest `9.6e-6` relative (printed to 5 figures); `2.3e-16` (bound `1.2e-14`) | the record's lines |
| 5 | N1: nodes with `G < 1e-12` | `1` | | | `1` | equal | `1` |
| 5 | N3: smallest of 35 over the `q = 0.05` mean | `3705.7` | | | `3705.7` | equal | `> 700` |
| 5 | N4: `Gamma(0.1)/Gamma(0.05)`, three directions | `15.977, 16.002, 16.010` | | | `15.9770, 16.0020, 16.0104` | equal at the printed precision | `[15, 17]` |
| 5 | N5: spread at `q = 0.05` | `6.9e-4` | | | `6.94e-4` | equal at the printed precision | `< 2.1e-3` |
| 5 | the origin's rate | `0` | | `3.3e-17` | `1.6e-60` | below `1e-15` | `0` (see the note) |

**The worst difference on each floor, operator form against the banked value:**
- floor 1: `4.7e-7` on `F(5)` (bar `2e-6`);
- floor 2: `0.020 %` from the offset line (bar `0.2 %`);
- floor 3: `1.6e-9` relative for the dilated walk (bar `1.6e-8`); A5 `7e-7` relative (bar `1e-6`);
- floor 4: `Gamma_1` `1.2e-8` (bar `5e-8`); the untouched classes `3.341e-13` (bar `3.543e-13`);
- floor 5: `9.6e-6` relative, within the record's printed fifth figure.

Every row is within its bar. On every floor the operator form sits inside its derived bound of the carrier form, by `1.3e-4` of the
bound at most.

**The origin's rate.** NODES-READ-1 printed `0` from its closed form. Through a beat map built from the read applied to basis vectors,
the origin's rate is a rounding residue: `3.3e-17` (carrier) and `1.6e-60` (operator). The stake's G7 bar for the origin is
`1e-15`. Read through a beat map on a tier, G5's "`Gamma = 0` at the origin" needs that bar, not an exact zero. This is set down
for ONE-READ-1's lead.
